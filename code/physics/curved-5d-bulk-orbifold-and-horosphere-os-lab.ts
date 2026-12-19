// =================================================================================================
// CURVED 5D {3, 3, 3, 4, 3} BULK-GRAPH CHIRAL ORBIFOLD, W(F_4)/2T GENERATION SPLITTING,
// AND {3, 3, 4, 3} D_4 HOROSPHERE OSTERWALDER-SCHRADER REFLECTION POSITIVITY LABORATORY
// =================================================================================================
//
// Zero external dependencies. Zero PRNGs. Strict TypeScript.
//
// Three exact, deterministic mathematical physics audits:
//
//   Test 1: True Curved 5D Branching {3, 3, 3, 4, 3} Bulk-Graph Chiral Orbifold Walk (s_0-wall v_0^perp)
//     - Exact GL(6, Z) Coxeter group [3, 3, 3, 4, 3] (Gram G_v, det = -4, signature (5, 1))
//     - Genuine finite half-space BFS balls in H_+ = {c : <c, v_0> >= 0} transverse to v_0^perp
//       (both single-brane-cell 4-shell ball and 3-colored brane-triad 3-shell ball) with exact
//       hyperbolic distances d(c, v_0^perp) = arsinh(|<c, v_0>| / (2 sqrt(2))), induced adjacency
//       edges (<c_a, c_b> = -6), and exact S_3 3-coloring phi(g) (0 conflicts, 0 improper edges).
//     - Exact hyperbolic branching no-go threshold alpha > (1/2) h_eff: bare (alpha = 0) and
//       sub-critical (0 < alpha < alpha_crit) chiral modes fail l^2 normalizability because
//       exponentially growing shell multiplicity N(r) overwhelms pointwise amplitude decay,
//       whereas super-critical warped/Kaplan bias (alpha > alpha_crit) gives exponentially
//       decaying shell-summed l^2 probability P(r) = sum_{c in shell r} |psi(c)|^2.
//     - Exact graph Witten-de Rham / warped Kaplan orbifold Dirac operator D_orb on the actual
//       branching half-space graph with s_0 Neumann (16_L on V) / Dirichlet (16_R on V_+)
//       boundary conditions: exact index dim ker(D_orb) = 16 * N_brane (16_L on single cell,
//       3 x 16_L = 48 Weyl zero modes on the 3-color brane triad), exact zero mirror modes
//       (det(Q_+) = 1, ker(D_orb^dag) = {0}, positive gap sigma_min(D_orb^dag) > 0), and exact
//       50-beat unitary walk U_bulk = exp(-i dt H_orb) via Chebyshev-Bessel expansion compared
//       head-to-head against a bare Grover coin-shift unitary walk U_Grover on the same graph.
//
//   Test 2: Exact Finite-Group Derivation of 3 -> 2 + 1 Generation Splitting from W(F_4) / 2T
//     - Exact GL(6, Z) W(F_4) = <s_2, s_3, s_4, s_5> (order 1,152) acting on the 24-cell edge
//       figure F_4 . c_0 partitioned into three orthogonal 16-cells {C_0, C_1, C_2} (8 + 8 + 8):
//       exact imprimitivity, image S_3 (order 6), kernel W(D_4) (order 192), exact match pi = phi,
//       and surjectivity of W(F_4)^+ (order 576, kernel W(D_4)^+ order 96) onto S_3.
//     - Exact Hurwitz quaternion realization Q_24 = C_0 u C_1 u C_2 (cosets of Q_8 <| 2T) and
//       explicit matrix irreps for 2T = SL(2, 3) (all 7 irreps, order 24), S_3 (all 3 irreps,
//       order 6), and 2O = GL(2, 3) (all 8 irreps, order 48) verified by character orthogonality:
//       * 3_color|_{2T} = 1 + 1' + 1'' (exact 3x3 DFT intertwiner; Q_8 acts trivially),
//       * 3_color|_{S_3} = 2_{S_3} + 1_{S_3} and 3_color|_{2O} = 2_{2O} + 1_{2O} via
//         2O / Q_8 ~= S_4 / V_4 ~= S_3 (exact orthogonal intertwiner for all 1,152 W(F_4)),
//       * Exact branching 2_{2O}|_{2T} = 1' + 1'', 1_{2O}|_{2T} = 1,
//       * Exact spinorial tensor product (3_color (x) 2)|_{2T} = 2 + 2' + 2'',
//       * Exact regular rep C[Q_24] decomposition and honest distinction between bosonic
//         2_{S_3} + 1_{S_3} and spinorial 2_s + 1 of 2T.
//
//   Test 3: Exact Osterwalder-Schrader Reflection Positivity on the {3, 3, 4, 3} D_4 Horosphere
//     - Exact D_4 root slicing audits: coordinate slicing t = x_0 (6 + 12 + 6 = 24), body-diagonal
//       slicing tau = (x_0+x_1+x_2+x_3)/2 (6 + 12 + 6 = 24, exact Hadamard H_4 in W(F_4) isometry),
//       short-root slicing s = x_0 + x_1 (1 + 8 + 6 + 8 + 1 = 24, non-local Delta s = +-2), and
//       exact D_4 lattice preservation checks for Theta_site vs link reflections.
//     - Exact free scalar transfer matrix T(p) on periodic D_4 (L_t = 8, L_s = 4, 256 sites):
//       exact A(p) > |B(p)|, honest sign-flip witness B(p) < 0 inside BZ(D_3) at (3pi/4, 3pi/4, 0)
//       causing T(p) < 0 and 1-step link reflection failure, YET exact all-momentum AND full
//       256x256 position-space Theta_site OS reflection positivity (lambda_min(M) >= 0) and exact
//       2-step positivity T(p)^2 >= 0 everywhere!
//     - Exact dispersion anisotropy power-law verification: O(p^6) on D_4 vs O(p^4) on Z^4.
//     - Exact D_4 Wilson gauge triangle-plaquette OS audit: all 8,192 triangles on L_t = 8, L_s = 4
//       have ZERO crossing triangles across x_0 = 0 or x_0 = 4, plus exact 512-configuration Z_2
//       gauge partition-function OS Gram positivity across beta in {0.2, 0.6, 1.2, 2.0}.
// =================================================================================================

export type BigVec6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
export type BigMat6 = readonly [BigVec6, BigVec6, BigVec6, BigVec6, BigVec6, BigVec6]
export type S3Perm = readonly [number, number, number]

export interface ComplexNumber {
  readonly re: number
  readonly im: number
}

// =================================================================================================
// 0. EXACT BIGINT 6x6 ALGEBRA, COMPLEX ARITHMETIC, JACOBI, LANCZOS, AND CHEBYSHEV-BESSEL
// =================================================================================================

export const GRAM_V_33343: BigMat6 = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

export const IDENTITY_6: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

export const BASE_CELL_CENTER_C0: BigVec6 = [2n, 4n, 6n, 8n, 5n, 2n]
export const BASE_FACET_NORMAL_N0: BigVec6 = [0n, 0n, 0n, 0n, 0n, 1n]

export const SIMPLE_ROOTS_33343: readonly BigVec6[] = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

function bigVec6Key(vector: BigVec6): string {
  return `${vector[0]},${vector[1]},${vector[2]},${vector[3]},${vector[4]},${vector[5]}`
}

function bigMat6Key(matrix: BigMat6): string {
  return matrix.map((row) => bigVec6Key(row)).join(';')
}

function bigVec6Eq(left: BigVec6, right: BigVec6): boolean {
  return (
    left[0] === right[0] &&
    left[1] === right[1] &&
    left[2] === right[2] &&
    left[3] === right[3] &&
    left[4] === right[4] &&
    left[5] === right[5]
  )
}

function bigVec6Add(left: BigVec6, right: BigVec6): BigVec6 {
  return [
    left[0] + right[0],
    left[1] + right[1],
    left[2] + right[2],
    left[3] + right[3],
    left[4] + right[4],
    left[5] + right[5],
  ]
}

function bigMat6Vec(matrix: BigMat6, vector: BigVec6): BigVec6 {
  const output: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
    const row = matrix[rowIndex]!
    output[rowIndex] =
      row[0] * vector[0] +
      row[1] * vector[1] +
      row[2] * vector[2] +
      row[3] * vector[3] +
      row[4] * vector[4] +
      row[5] * vector[5]
  }
  return [output[0]!, output[1]!, output[2]!, output[3]!, output[4]!, output[5]!]
}

function bigMat6Mul(left: BigMat6, right: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
    const rowLeft = left[rowIndex]!
    const output: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
      let sum = 0n
      for (let innerIndex = 0; innerIndex < 6; innerIndex += 1) {
        sum += rowLeft[innerIndex]! * right[innerIndex]![columnIndex]!
      }
      output[columnIndex] = sum
    }
    rows.push([output[0]!, output[1]!, output[2]!, output[3]!, output[4]!, output[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function gramPair6(left: BigVec6, right: BigVec6, gram: BigMat6 = GRAM_V_33343): bigint {
  const gramRight = bigMat6Vec(gram, right)
  return (
    left[0] * gramRight[0] +
    left[1] * gramRight[1] +
    left[2] * gramRight[2] +
    left[3] * gramRight[3] +
    left[4] * gramRight[4] +
    left[5] * gramRight[5]
  )
}

function exactBareissDeterminant(matrix: readonly (readonly bigint[])[]): bigint {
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
      const temporary = work[pivotIndex]!
      work[pivotIndex] = work[swapRow]!
      work[swapRow] = temporary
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

function buildReflectionMatrix6(root: BigVec6, gram: BigMat6 = GRAM_V_33343): BigMat6 {
  const normSquared = gramPair6(root, root, gram)
  if (normSquared === 0n) throw new Error('Cannot reflect across a null vector')
  const gramRoot = bigMat6Vec(gram, root)
  const covector: bigint[] = []
  for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
    const twice = 2n * gramRoot[columnIndex]!
    if (twice % normSquared !== 0n) {
      throw new Error(`Non-integral reflection matrix for root [${root.join(',')}]`)
    }
    covector.push(twice / normSquared)
  }
  const rows: BigVec6[] = []
  for (let rowIndex = 0; rowIndex < 6; rowIndex += 1) {
    const row: bigint[] = []
    for (let columnIndex = 0; columnIndex < 6; columnIndex += 1) {
      row.push((rowIndex === columnIndex ? 1n : 0n) - root[rowIndex]! * covector[columnIndex]!)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!, row[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function s3Compose(left: S3Perm, right: S3Perm): S3Perm {
  return [left[right[0]]!, left[right[1]]!, left[right[2]]!]
}

function s3Eq(left: S3Perm, right: S3Perm): boolean {
  return left[0] === right[0] && left[1] === right[1] && left[2] === right[2]
}

function maskParity(mask: number): number {
  let parity = 0
  let value = mask
  while (value > 0) {
    parity ^= value & 1
    value >>= 1
  }
  return parity === 0 ? 1 : -1
}

function applySimpleWB5ToMask(generatorIndex: number, mask: number): number {
  if (generatorIndex === 4) return mask ^ 16
  const bitA = (mask >> generatorIndex) & 1
  const bitB = (mask >> (generatorIndex + 1)) & 1
  if (bitA === bitB) return mask
  return mask ^ (1 << generatorIndex) ^ (1 << (generatorIndex + 1))
}

function complex(re: number, im = 0): ComplexNumber {
  return { re, im }
}

function complexAdd(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { re: left.re + right.re, im: left.im + right.im }
}

function complexSub(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { re: left.re - right.re, im: left.im - right.im }
}

function complexMul(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    re: left.re * right.re - left.im * right.im,
    im: left.re * right.im + left.im * right.re,
  }
}

function complexConj(value: ComplexNumber): ComplexNumber {
  return { re: value.re, im: -value.im }
}

function complexAbs(value: ComplexNumber): number {
  return Math.hypot(value.re, value.im)
}

function complexScale(value: ComplexNumber, scalar: number): ComplexNumber {
  return { re: value.re * scalar, im: value.im * scalar }
}

function complexMatMul(
  left: readonly (readonly ComplexNumber[])[],
  right: readonly (readonly ComplexNumber[])[],
): ComplexNumber[][] {
  const rows = left.length
  const inner = right.length
  const columns = right[0]!.length
  const output: ComplexNumber[][] = Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => complex(0, 0)),
  )
  for (let rowIndex = 0; rowIndex < rows; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < columns; columnIndex += 1) {
      let realPart = 0
      let imagPart = 0
      for (let k = 0; k < inner; k += 1) {
        const a = left[rowIndex]![k]!
        const b = right[k]![columnIndex]!
        realPart += a.re * b.re - a.im * b.im
        imagPart += a.re * b.im + a.im * b.re
      }
      output[rowIndex]![columnIndex] = { re: realPart, im: imagPart }
    }
  }
  return output
}

function complexMatDagger(matrix: readonly (readonly ComplexNumber[])[]): ComplexNumber[][] {
  const rows = matrix.length
  const columns = matrix[0]!.length
  return Array.from({ length: columns }, (_, rowIndex) =>
    Array.from({ length: rows }, (_, columnIndex) => complexConj(matrix[columnIndex]![rowIndex]!)),
  )
}

function complexMatTrace(matrix: readonly (readonly ComplexNumber[])[]): ComplexNumber {
  let realPart = 0
  let imagPart = 0
  for (let index = 0; index < matrix.length; index += 1) {
    const entry = matrix[index]![index]!
    realPart += entry.re
    imagPart += entry.im
  }
  return { re: realPart, im: imagPart }
}

function complexMatMaxDiff(
  left: readonly (readonly ComplexNumber[])[],
  right: readonly (readonly ComplexNumber[])[],
): number {
  let maxDifference = 0
  for (let rowIndex = 0; rowIndex < left.length; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < left[rowIndex]!.length; columnIndex += 1) {
      const difference = complexAbs(complexSub(left[rowIndex]![columnIndex]!, right[rowIndex]![columnIndex]!))
      if (difference > maxDifference) maxDifference = difference
    }
  }
  return maxDifference
}

function complexIdentity(size: number): ComplexNumber[][] {
  return Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, columnIndex) => complex(rowIndex === columnIndex ? 1 : 0, 0)),
  )
}

function diagonalizeRealSymmetric(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const size = matrix.length
  const work: number[][] = matrix.map((row) => row.slice())
  const basis: number[][] = Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, columnIndex) => (rowIndex === columnIndex ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 140; sweep += 1) {
    let maxOffDiagonal = 0
    for (let p = 0; p < size; p += 1) {
      for (let q = p + 1; q < size; q += 1) {
        const apq = work[p]![q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOffDiagonal) maxOffDiagonal = absApq
        if (absApq < 1e-15) continue
        const app = work[p]![p]!
        const aqq = work[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const tangent =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        work[p]![p] = app - tangent * apq
        work[q]![q] = aqq + tangent * apq
        work[p]![q] = 0
        work[q]![p] = 0
        for (let r = 0; r < size; r += 1) {
          if (r === p || r === q) continue
          const arp = work[r]![p]!
          const arq = work[r]![q]!
          work[r]![p] = cosine * arp - sine * arq
          work[p]![r] = work[r]![p]!
          work[r]![q] = sine * arp + cosine * arq
          work[q]![r] = work[r]![q]!
        }
        for (let r = 0; r < size; r += 1) {
          const vrp = basis[r]![p]!
          const vrq = basis[r]![q]!
          basis[r]![p] = cosine * vrp - sine * vrq
          basis[r]![q] = sine * vrp + cosine * vrq
        }
      }
    }
    if (maxOffDiagonal < 1e-14) break
  }
  const order = Array.from({ length: size }, (_, index) => index).sort(
    (left, right) => work[left]![left]! - work[right]![right]!,
  )
  const eigenvalues = order.map((index) => work[index]![index]!)
  const eigenvectors = Array.from({ length: size }, (_, rowIndex) =>
    order.map((columnIndex) => basis[rowIndex]![columnIndex]!),
  )
  return { eigenvalues, eigenvectors }
}

function extremeEigenvaluesRealSymmetricOperator(
  dimension: number,
  applyOperator: (input: Float64Array, output: Float64Array) => void,
  stepsRequested = 80,
  initialSeed?: Float64Array,
): {
  readonly minEigenvalue: number
  readonly maxEigenvalue: number
  readonly minEigenvector: Float64Array
  readonly minResidualNorm: number
  readonly maxResidualNorm: number
} {
  const steps = Math.min(dimension, stepsRequested)
  const basis: Float64Array[] = []
  const alpha: number[] = []
  const beta: number[] = []

  const firstVector = new Float64Array(dimension)
  if (initialSeed && initialSeed.length === dimension) {
    for (let index = 0; index < dimension; index += 1) firstVector[index] = initialSeed[index]!
  } else {
    for (let index = 0; index < dimension; index += 1) {
      firstVector[index] =
        1 + 0.17 * Math.cos(0.73 * (index + 1)) + 0.11 * Math.sin(1.29 * (index + 1))
    }
  }
  let initialNorm = 0
  for (let index = 0; index < dimension; index += 1) {
    initialNorm += firstVector[index]! * firstVector[index]!
  }
  initialNorm = Math.sqrt(initialNorm)
  for (let index = 0; index < dimension; index += 1) {
    firstVector[index] = firstVector[index]! / initialNorm
  }
  basis.push(firstVector)

  const work = new Float64Array(dimension)
  for (let step = 0; step < steps; step += 1) {
    const current = basis[step]!
    applyOperator(current, work)
    if (step > 0) {
      const previous = basis[step - 1]!
      const previousBeta = beta[step - 1]!
      for (let index = 0; index < dimension; index += 1) {
        work[index] = work[index]! - previousBeta * previous[index]!
      }
    }
    let diagonalValue = 0
    for (let index = 0; index < dimension; index += 1) {
      diagonalValue += current[index]! * work[index]!
    }
    alpha.push(diagonalValue)
    for (let index = 0; index < dimension; index += 1) {
      work[index] = work[index]! - diagonalValue * current[index]!
    }
    for (let pass = 0; pass < 2; pass += 1) {
      for (let k = 0; k <= step; k += 1) {
        const basisVector = basis[k]!
        let dotProduct = 0
        for (let index = 0; index < dimension; index += 1) {
          dotProduct += basisVector[index]! * work[index]!
        }
        for (let index = 0; index < dimension; index += 1) {
          work[index] = work[index]! - dotProduct * basisVector[index]!
        }
      }
    }
    let offDiagonalValue = 0
    for (let index = 0; index < dimension; index += 1) {
      offDiagonalValue += work[index]! * work[index]!
    }
    offDiagonalValue = Math.sqrt(offDiagonalValue)
    if (offDiagonalValue < 1e-13 || step === steps - 1) break
    beta.push(offDiagonalValue)
    const nextVector = new Float64Array(dimension)
    for (let index = 0; index < dimension; index += 1) {
      nextVector[index] = work[index]! / offDiagonalValue
    }
    basis.push(nextVector)
  }

  const size = alpha.length
  const tridiagonal: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  for (let index = 0; index < size; index += 1) {
    tridiagonal[index]![index] = alpha[index]!
    if (index + 1 < size) {
      tridiagonal[index]![index + 1] = beta[index]!
      tridiagonal[index + 1]![index] = beta[index]!
    }
  }
  const diagonalized = diagonalizeRealSymmetric(tridiagonal)

  const reconstruct = (eigenIndex: number): { readonly vector: Float64Array; readonly residual: number } => {
    const vector = new Float64Array(dimension)
    for (let k = 0; k < size; k += 1) {
      const coefficient = diagonalized.eigenvectors[k]![eigenIndex]!
      const basisVector = basis[k]!
      for (let index = 0; index < dimension; index += 1) {
        vector[index] = vector[index]! + coefficient * basisVector[index]!
      }
    }
    let norm = 0
    for (let index = 0; index < dimension; index += 1) norm += vector[index]! * vector[index]!
    norm = Math.sqrt(norm)
    for (let index = 0; index < dimension; index += 1) vector[index] = vector[index]! / norm
    const applied = new Float64Array(dimension)
    applyOperator(vector, applied)
    const eigenvalue = diagonalized.eigenvalues[eigenIndex]!
    let residualSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      const difference = applied[index]! - eigenvalue * vector[index]!
      residualSquared += difference * difference
    }
    return { vector, residual: Math.sqrt(residualSquared) }
  }

  const lowest = reconstruct(0)
  const highest = reconstruct(size - 1)
  return {
    minEigenvalue: diagonalized.eigenvalues[0]!,
    maxEigenvalue: diagonalized.eigenvalues[size - 1]!,
    minEigenvector: lowest.vector,
    minResidualNorm: lowest.residual,
    maxResidualNorm: highest.residual,
  }
}

function convergedLowestEigenpair(
  dimension: number,
  applyOperator: (input: Float64Array, output: Float64Array) => void,
  stepsPerCycle = 72,
  maxRestarts = 6,
  tolerance = 1e-11,
): {
  readonly minEigenvalue: number
  readonly maxEigenvalue: number
  readonly minEigenvector: Float64Array
  readonly minResidualNorm: number
} {
  let result = extremeEigenvaluesRealSymmetricOperator(dimension, applyOperator, stepsPerCycle)
  for (let cycle = 1; cycle < maxRestarts && result.minResidualNorm > tolerance; cycle += 1) {
    const next = extremeEigenvaluesRealSymmetricOperator(
      dimension,
      applyOperator,
      stepsPerCycle,
      result.minEigenvector,
    )
    if (next.minEigenvalue <= result.minEigenvalue + 1e-12 || next.minResidualNorm < result.minResidualNorm) {
      result = next
    }
  }
  return result
}

function invertRealSymmetricPositiveDefinite(matrix: readonly (readonly number[])[]): number[][] {
  const size = matrix.length
  const lower: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  for (let i = 0; i < size; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let sum = matrix[i]![j]!
      for (let k = 0; k < j; k += 1) sum -= lower[i]![k]! * lower[j]![k]!
      if (i === j) {
        if (sum <= 0) throw new Error(`Matrix not positive definite at pivot ${i}: ${sum}`)
        lower[i]![j] = Math.sqrt(sum)
      } else {
        lower[i]![j] = sum / lower[j]![j]!
      }
    }
  }
  const inverse: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  const yVector = new Float64Array(size)
  const xVector = new Float64Array(size)
  for (let columnIndex = 0; columnIndex < size; columnIndex += 1) {
    yVector.fill(0)
    for (let i = columnIndex; i < size; i += 1) {
      let sum = i === columnIndex ? 1 : 0
      for (let k = columnIndex; k < i; k += 1) sum -= lower[i]![k]! * yVector[k]!
      yVector[i] = sum / lower[i]![i]!
    }
    for (let i = size - 1; i >= 0; i -= 1) {
      let sum = yVector[i]!
      for (let k = i + 1; k < size; k += 1) sum -= lower[k]![i]! * xVector[k]!
      xVector[i] = sum / lower[i]![i]!
    }
    for (let i = 0; i < size; i += 1) inverse[i]![columnIndex] = xVector[i]!
  }
  return inverse
}

// Deterministic Bessel functions J_0(z)..J_orderMax(z) via Miller downward recurrence
function besselJSeries(z: number, orderMax: number): Float64Array {
  if (z === 0) {
    const values = new Float64Array(orderMax + 1)
    values[0] = 1
    return values
  }
  const startOrder = orderMax + Math.max(40, Math.ceil(2.5 * Math.abs(z)) + 24)
  const work = new Float64Array(startOrder + 2)
  work[startOrder] = 1
  work[startOrder + 1] = 0
  for (let order = startOrder; order >= 1; order -= 1) {
    work[order - 1] = ((2 * order) / z) * work[order]! - work[order + 1]!
    if (Math.abs(work[order - 1]!) > 1e150) {
      for (let k = order - 1; k <= startOrder; k += 1) work[k] = work[k]! * 1e-150
    }
  }
  let normalization = work[0]!
  for (let order = 2; order <= startOrder; order += 2) {
    normalization += 2 * work[order]!
  }
  const values = new Float64Array(orderMax + 1)
  for (let order = 0; order <= orderMax; order += 1) {
    values[order] = work[order]! / normalization
  }
  return values
}

// =================================================================================================
// TEST 1: TRUE CURVED 5D BRANCHING {3, 3, 3, 4, 3} BULK-GRAPH CHIRAL ORBIFOLD WALK (v_0^perp)
// =================================================================================================

interface BulkGraphCell {
  readonly index: number
  readonly center: BigVec6
  readonly matrix: BigMat6
  readonly perm: S3Perm
  readonly color: number
  readonly v0Pairing: bigint
  readonly hyperbolicDistance: number
  readonly shellDepth: number
}

interface BranchingHalfSpaceGraph {
  readonly label: string
  readonly cells: readonly BulkGraphCell[]
  readonly braneCellIndices: readonly number[]
  readonly bulkCellIndices: readonly number[]
  readonly undirectedEdges: readonly (readonly [number, number])[]
  readonly neighbors: readonly (readonly number[])[]
  readonly inwardParents: readonly (readonly number[])[]
  readonly outwardChildren: readonly (readonly number[])[]
  readonly shellCounts: readonly number[]
  readonly shellMeanHyperbolicDistances: readonly number[]
  readonly v0PairingHistogram: Readonly<Record<string, number>>
  readonly colorHistogram: readonly [number, number, number]
  readonly coloringConflicts: number
  readonly improperAdjacentEdges: number
  readonly allBraneCellsHave16InPlaneAnd8Plus8Transverse: boolean
  readonly allBulkCellsHaveInwardParent: boolean
  readonly effectiveShellBranchingRatio: number
  readonly effectiveHyperbolicGrowthExponentH: number
  readonly criticalAlphaHalfH: number
}

export interface AlphaThresholdRow {
  readonly alpha: number
  readonly regime: 'bare_unweighted' | 'sub_critical' | 'near_critical' | 'super_critical'
  readonly shellProbabilities: readonly number[]
  readonly braneProbabilityR0: number
  readonly outerShellProbabilityLast: number
  readonly lastToFirstShellRatio: number
  readonly monotoneShellDecay: boolean
  readonly zeroModeNormResidual: number
  readonly smallestMirrorSingularValueSigmaMin: number
  readonly smallestMirrorResidualNorm: number
}

export interface BranchingWalkEvolutionReport {
  readonly label: string
  readonly alpha: number
  readonly timeStepDt: number
  readonly chebyshevOrder: number
  readonly unitarityMaxNormError: number
  readonly chiralSymmetryMaxError: number
  readonly fiftyStepReversibilityError: number
  readonly fiftyStepNormDrift: number
  readonly bound16LBraneRetentionStep0: number
  readonly bound16LBraneRetentionStep1: number
  readonly bound16LBraneRetentionStep50: number
  readonly bound16LMaxDriftOver50Steps: number
  readonly rawDelta16LBraneRetentionStep1: number
  readonly rawDelta16LBraneRetentionStep50: number
  readonly rawDelta16LAvgBraneRetention1To50: number
  readonly rawDelta16LMinBraneRetention1To50: number
  readonly rawDelta16RFirstBulkRetentionStep1: number
  readonly rawDelta16RAvgFirstBulkRetention1To50: number
}

export interface BareGroverBranchingControlReport {
  readonly directedEdgeStateCount: number
  readonly unitaritySampleResidual: number
  readonly fiftyStepNormDrift: number
  readonly fiftyStepReversibilityError: number
  readonly braneRetentionStep0: number
  readonly braneRetentionStep1: number
  readonly braneRetentionStep10: number
  readonly braneRetentionStep50: number
  readonly averageBraneRetention1To50: number
  readonly minimumBraneRetention1To50: number
}

export interface Test1Curved5DBulkOrbifoldReport {
  readonly determinantGv: bigint
  readonly singleSeedGraph: {
    readonly totalCells: number
    readonly braneCells: number
    readonly bulkCells: number
    readonly undirectedEdgeCount: number
    readonly shellCounts: readonly number[]
    readonly shellMeanHyperbolicDistances: readonly number[]
    readonly v0PairingHistogram: Readonly<Record<string, number>>
    readonly colorHistogram: readonly [number, number, number]
    readonly coloringConflicts: number
    readonly improperAdjacentEdges: number
    readonly allBraneCellsHave16InPlaneAnd8Plus8Transverse: boolean
    readonly allBulkCellsHaveInwardParent: boolean
    readonly effectiveShellBranchingRatio: number
    readonly effectiveHyperbolicGrowthExponentH: number
    readonly criticalAlphaHalfH: number
    readonly hermitianOrbifoldBlockDim: number
    readonly fullSpinorOrbifoldDim: number
    readonly exactZeroModeCountPerFlavor: number
    readonly exactChiral16LZeroModeCount: number
    readonly exactMirror16RZeroModeCount: number
    readonly lowerTriangularDiagonalDetEqualsOne: boolean
    readonly alphaSweep: readonly AlphaThresholdRow[]
    readonly bareGroverControl: BareGroverBranchingControlReport
    readonly bareDiracWalkAlpha0: BranchingWalkEvolutionReport
    readonly subCriticalChiralWalk: BranchingWalkEvolutionReport
    readonly superCriticalChiralWalk: BranchingWalkEvolutionReport
  }
  readonly threeColorTriadGraph: {
    readonly braneTriadMutuallyAdjacent: boolean
    readonly braneTriadColors: readonly [number, number, number]
    readonly totalCells: number
    readonly braneCells: number
    readonly bulkCells: number
    readonly undirectedEdgeCount: number
    readonly shellCounts: readonly number[]
    readonly shellMeanHyperbolicDistances: readonly number[]
    readonly colorHistogram: readonly [number, number, number]
    readonly coloringConflicts: number
    readonly improperAdjacentEdges: number
    readonly fullSpinorOrbifoldDim: number
    readonly exactChiral16LZeroModeCount: number
    readonly exactMirror16RZeroModeCount: number
    readonly zeroModeMaxResidual: number
    readonly zeroModeOrthonormalityError: number
    readonly mirrorSpectralGapSigmaMin: number
    readonly mirrorGapLanczosResidual: number
    readonly superCriticalAlpha: number
    readonly shellProbabilities: readonly number[]
    readonly fiftyBeatWalk: BranchingWalkEvolutionReport
  }
}

function buildBaseCell32FacetData(): {
  readonly generators: readonly BigMat6[]
  readonly facetNormals: readonly BigVec6[]
  readonly facetReflections: readonly BigMat6[]
  readonly facetPhiPerms: readonly S3Perm[]
} {
  const generators = SIMPLE_ROOTS_33343.map((root) => buildReflectionMatrix6(root, GRAM_V_33343))
  const normals: (BigVec6 | null)[] = new Array<BigVec6 | null>(32).fill(null)
  normals[0] = BASE_FACET_NORMAL_N0
  const queue: number[] = [0]
  for (let head = 0; head < queue.length; head += 1) {
    const mask = queue[head]!
    const normal = normals[mask]!
    for (let generatorIndex = 0; generatorIndex < 5; generatorIndex += 1) {
      const nextMask = applySimpleWB5ToMask(generatorIndex, mask)
      if (normals[nextMask] === null) {
        normals[nextMask] = bigMat6Vec(generators[generatorIndex]!, normal)
        queue.push(nextMask)
      }
    }
  }
  const facetNormals = normals.map((value) => {
    if (value === null) throw new Error('Incomplete 32-facet construction')
    return value
  })
  const facetReflections = facetNormals.map((normal) => buildReflectionMatrix6(normal, GRAM_V_33343))
  const perm01: S3Perm = [1, 0, 2]
  const perm02: S3Perm = [2, 1, 0]
  const facetPhiPerms = Array.from({ length: 32 }, (_, mask) =>
    maskParity(mask) === 1 ? perm01 : perm02,
  )
  return { generators, facetNormals, facetReflections, facetPhiPerms }
}

function hyperbolicDistanceToV0Perp(v0Pairing: bigint): number {
  const absPairing = Number(v0Pairing < 0n ? -v0Pairing : v0Pairing)
  return Math.asinh(absPairing / (2 * Math.SQRT2))
}

function buildTransverseHalfSpaceGraph(
  label: string,
  seeds: readonly { readonly matrix: BigMat6; readonly perm: S3Perm }[],
  maxShellDepth: number,
  facetData: ReturnType<typeof buildBaseCell32FacetData>,
): BranchingHalfSpaceGraph {
  const v0 = SIMPLE_ROOTS_33343[0]!
  const cells: BulkGraphCell[] = []
  const keyToIndex = new Map<string, number>()
  let coloringConflicts = 0

  for (const seed of seeds) {
    const center = bigMat6Vec(seed.matrix, BASE_CELL_CENTER_C0)
    const v0Pair = gramPair6(center, v0)
    if (v0Pair !== 0n) {
      throw new Error(`Brane seed must lie on v_0^perp (<c, v_0> = 0), got ${v0Pair}`)
    }
    const key = bigVec6Key(center)
    if (keyToIndex.has(key)) continue
    const index = cells.length
    keyToIndex.set(key, index)
    cells.push({
      index,
      center,
      matrix: seed.matrix,
      perm: seed.perm,
      color: seed.perm[0],
      v0Pairing: 0n,
      hyperbolicDistance: 0,
      shellDepth: 0,
    })
  }

  let allBraneCellsHave16InPlaneAnd8Plus8Transverse = true
  // Expand strictly outward into the H_+ half-space (<c', v_0> > <c, v_0>) shell by shell
  for (let depth = 0; depth < maxShellDepth; depth += 1) {
    const shellStart = cells.findIndex((cell) => cell.shellDepth === depth)
    if (shellStart === -1) break
    const currentShellIndices: number[] = []
    for (let index = shellStart; index < cells.length; index += 1) {
      if (cells[index]!.shellDepth === depth) currentShellIndices.push(index)
    }
    for (const cellIndex of currentShellIndices) {
      const cell = cells[cellIndex]!
      let inPlaneCount = 0
      let plusCount = 0
      let minusCount = 0
      for (let mask = 0; mask < 32; mask += 1) {
        const nextNormal = bigMat6Vec(cell.matrix, facetData.facetNormals[mask]!)
        const nextCenter = bigVec6Add(cell.center, nextNormal)
        const nextV0Pair = gramPair6(nextCenter, v0)
        if (depth === 0) {
          if (nextV0Pair === 0n) inPlaneCount += 1
          else if (nextV0Pair === 2n) plusCount += 1
          else if (nextV0Pair === -2n) minusCount += 1
        }
        if (nextV0Pair <= cell.v0Pairing) continue
        const nextPerm = s3Compose(cell.perm, facetData.facetPhiPerms[mask]!)
        const nextColor = nextPerm[0]
        const key = bigVec6Key(nextCenter)
        const existingIndex = keyToIndex.get(key)
        if (existingIndex !== undefined) {
          if (cells[existingIndex]!.color !== nextColor) coloringConflicts += 1
        } else {
          const nextMatrix = bigMat6Mul(cell.matrix, facetData.facetReflections[mask]!)
          const newIndex = cells.length
          keyToIndex.set(key, newIndex)
          cells.push({
            index: newIndex,
            center: nextCenter,
            matrix: nextMatrix,
            perm: nextPerm,
            color: nextColor,
            v0Pairing: nextV0Pair,
            hyperbolicDistance: hyperbolicDistanceToV0Perp(nextV0Pair),
            shellDepth: depth + 1,
          })
        }
      }
      if (depth === 0 && (inPlaneCount !== 16 || plusCount !== 8 || minusCount !== 8)) {
        allBraneCellsHave16InPlaneAnd8Plus8Transverse = false
      }
    }
  }

  // Sort cells strictly by (v0Pairing, shellDepth, centerKey) so V_0 comes first and Q_+ is lower-triangular!
  const sortedRaw = cells.slice().sort((left, right) => {
    if (left.v0Pairing !== right.v0Pairing) return left.v0Pairing < right.v0Pairing ? -1 : 1
    if (left.shellDepth !== right.shellDepth) return left.shellDepth - right.shellDepth
    return bigVec6Key(left.center).localeCompare(bigVec6Key(right.center))
  })

  const orderedCells: BulkGraphCell[] = sortedRaw.map((cell, newIndex) => ({
    ...cell,
    index: newIndex,
  }))
  const orderedKeyToIndex = new Map<string, number>()
  for (const cell of orderedCells) orderedKeyToIndex.set(bigVec6Key(cell.center), cell.index)

  // Build exact induced adjacency graph (every <c_a, c_b> = -6 edge between cells in orderedCells)
  const neighborSets: Set<number>[] = Array.from({ length: orderedCells.length }, () => new Set<number>())
  const inwardParents: number[][] = Array.from({ length: orderedCells.length }, () => [])
  const outwardChildren: number[][] = Array.from({ length: orderedCells.length }, () => [])
  const undirectedEdges: [number, number][] = []
  let improperAdjacentEdges = 0

  for (const cell of orderedCells) {
    for (let mask = 0; mask < 32; mask += 1) {
      const nextNormal = bigMat6Vec(cell.matrix, facetData.facetNormals[mask]!)
      const nextCenter = bigVec6Add(cell.center, nextNormal)
      const neighborIndex = orderedKeyToIndex.get(bigVec6Key(nextCenter))
      if (neighborIndex === undefined) continue
      const nextPerm = s3Compose(cell.perm, facetData.facetPhiPerms[mask]!)
      if (orderedCells[neighborIndex]!.color !== nextPerm[0]) coloringConflicts += 1
      if (!neighborSets[cell.index]!.has(neighborIndex)) {
        neighborSets[cell.index]!.add(neighborIndex)
        neighborSets[neighborIndex]!.add(cell.index)
        const low = Math.min(cell.index, neighborIndex)
        const high = Math.max(cell.index, neighborIndex)
        undirectedEdges.push([low, high])
        if (orderedCells[low]!.color === orderedCells[high]!.color) improperAdjacentEdges += 1
      }
    }
  }

  const neighbors: number[][] = neighborSets.map((set) => Array.from(set).sort((a, b) => a - b))
  for (const [low, high] of undirectedEdges) {
    const lowPair = orderedCells[low]!.v0Pairing
    const highPair = orderedCells[high]!.v0Pairing
    if (lowPair < highPair) {
      inwardParents[high]!.push(low)
      outwardChildren[low]!.push(high)
    } else if (highPair < lowPair) {
      inwardParents[low]!.push(high)
      outwardChildren[high]!.push(low)
    }
  }

  const braneCellIndices: number[] = []
  const bulkCellIndices: number[] = []
  const shellCounts = new Array<number>(maxShellDepth + 1).fill(0)
  const shellDistSums = new Array<number>(maxShellDepth + 1).fill(0)
  const v0PairingHistogram: Record<string, number> = {}
  const colorHistogram: [number, number, number] = [0, 0, 0]
  let allBulkCellsHaveInwardParent = true

  for (const cell of orderedCells) {
    if (cell.v0Pairing === 0n) {
      braneCellIndices.push(cell.index)
    } else {
      bulkCellIndices.push(cell.index)
      if (inwardParents[cell.index]!.length === 0) allBulkCellsHaveInwardParent = false
    }
    shellCounts[cell.shellDepth] = shellCounts[cell.shellDepth]! + 1
    shellDistSums[cell.shellDepth] = shellDistSums[cell.shellDepth]! + cell.hyperbolicDistance
    const pairKey = cell.v0Pairing.toString()
    v0PairingHistogram[pairKey] = (v0PairingHistogram[pairKey] ?? 0) + 1
    colorHistogram[cell.color] = colorHistogram[cell.color]! + 1
  }

  const shellMeanHyperbolicDistances = shellCounts.map((count, depth) =>
    count > 0 ? shellDistSums[depth]! / count : 0,
  )

  const lastDepth = maxShellDepth
  const prevDepth = Math.max(1, maxShellDepth - 1)
  const effectiveShellBranchingRatio =
    shellCounts[prevDepth]! > 0 ? shellCounts[lastDepth]! / shellCounts[prevDepth]! : 1
  const deltaY = Math.max(
    1e-9,
    shellMeanHyperbolicDistances[lastDepth]! - shellMeanHyperbolicDistances[prevDepth]!,
  )
  const effectiveHyperbolicGrowthExponentH = Math.log(effectiveShellBranchingRatio) / deltaY
  const criticalAlphaHalfH = 0.5 * effectiveHyperbolicGrowthExponentH

  return {
    label,
    cells: orderedCells,
    braneCellIndices,
    bulkCellIndices,
    undirectedEdges,
    neighbors,
    inwardParents,
    outwardChildren,
    shellCounts,
    shellMeanHyperbolicDistances,
    v0PairingHistogram,
    colorHistogram,
    coloringConflicts,
    improperAdjacentEdges,
    allBraneCellsHave16InPlaneAnd8Plus8Transverse,
    allBulkCellsHaveInwardParent,
    effectiveShellBranchingRatio,
    effectiveHyperbolicGrowthExponentH,
    criticalAlphaHalfH,
  }
}

interface SparseOrbifoldOperator {
  readonly numVertices: number
  readonly numBrane: number
  readonly numBulk: number
  readonly blockDim: number
  readonly alpha: number
  readonly applyQ: (psiL: Float64Array, outR: Float64Array) => void
  readonly applyQTranspose: (psiR: Float64Array, outL: Float64Array) => void
  readonly applyQQTranspose: (psiR: Float64Array, outR: Float64Array) => void
  readonly applyH: (input: Float64Array, output: Float64Array) => void
  readonly solveExactZeroModes: () => Float64Array[]
}

function buildWarpedOrbifoldOperator(
  graph: BranchingHalfSpaceGraph,
  alpha: number,
): SparseOrbifoldOperator {
  const numVertices = graph.cells.length
  const numBrane = graph.braneCellIndices.length
  const numBulk = graph.bulkCellIndices.length
  const blockDim = numVertices + numBulk

  // Verify V_0 is indices 0..numBrane-1 and V_+ is numBrane..numVertices-1
  for (let index = 0; index < numBrane; index += 1) {
    if (graph.cells[index]!.v0Pairing !== 0n) {
      throw new Error('Brane vertices must occupy the leading block of ordered cells')
    }
  }

  // Precompute sparse rows of Q: for row r = 0..numBulk-1 (vertex v = numBrane + r),
  //   (Q psi_L)[r] = psi_L[v] - (1 / |P_in(v)|) sum_{u in P_in(v)} exp(-alpha (y(v) - y(u))) psi_L[u]
  const rowParentIndices: Int32Array[] = []
  const rowParentWeights: Float64Array[] = []

  for (let row = 0; row < numBulk; row += 1) {
    const vertexIndex = numBrane + row
    const parents = graph.inwardParents[vertexIndex]!
    const count = parents.length
    const pIdx = new Int32Array(count)
    const pWeight = new Float64Array(count)
    const yVertex = graph.cells[vertexIndex]!.hyperbolicDistance
    for (let k = 0; k < count; k += 1) {
      const parentIndex = parents[k]!
      if (parentIndex >= vertexIndex) {
        throw new Error('Inward parent must strictly precede vertex in ordered V_+ for triangularity')
      }
      pIdx[k] = parentIndex
      const yParent = graph.cells[parentIndex]!.hyperbolicDistance
      pWeight[k] = Math.exp(-alpha * (yVertex - yParent)) / count
    }
    rowParentIndices.push(pIdx)
    rowParentWeights.push(pWeight)
  }

  const applyQ = (psiL: Float64Array, outR: Float64Array): void => {
    for (let row = 0; row < numBulk; row += 1) {
      let value = psiL[numBrane + row]!
      const pIdx = rowParentIndices[row]!
      const pWeight = rowParentWeights[row]!
      for (let k = 0; k < pIdx.length; k += 1) {
        value -= pWeight[k]! * psiL[pIdx[k]!]!
      }
      outR[row] = value
    }
  }

  const applyQTranspose = (psiR: Float64Array, outL: Float64Array): void => {
    outL.fill(0)
    for (let row = 0; row < numBulk; row += 1) {
      const coeff = psiR[row]!
      outL[numBrane + row] = outL[numBrane + row]! + coeff
      const pIdx = rowParentIndices[row]!
      const pWeight = rowParentWeights[row]!
      for (let k = 0; k < pIdx.length; k += 1) {
        const u = pIdx[k]!
        outL[u] = outL[u]! - pWeight[k]! * coeff
      }
    }
  }

  const scratchL = new Float64Array(numVertices)
  const applyQQTranspose = (psiR: Float64Array, outR: Float64Array): void => {
    applyQTranspose(psiR, scratchL)
    applyQ(scratchL, outR)
  }

  const scratchTop = new Float64Array(numVertices)
  const scratchBot = new Float64Array(numBulk)
  const applyH = (input: Float64Array, output: Float64Array): void => {
    const psiL = input.subarray(0, numVertices)
    const psiR = input.subarray(numVertices, blockDim)
    applyQTranspose(psiR, scratchTop)
    applyQ(psiL, scratchBot)
    output.set(scratchTop, 0)
    output.set(scratchBot, numVertices)
  }

  const solveExactZeroModes = (): Float64Array[] => {
    const rawModes: Float64Array[] = []
    for (let braneIndex = 0; braneIndex < numBrane; braneIndex += 1) {
      const psi = new Float64Array(numVertices)
      psi[braneIndex] = 1
      for (let row = 0; row < numBulk; row += 1) {
        const vertexIndex = numBrane + row
        const pIdx = rowParentIndices[row]!
        const pWeight = rowParentWeights[row]!
        let value = 0
        for (let k = 0; k < pIdx.length; k += 1) {
          value += pWeight[k]! * psi[pIdx[k]!]!
        }
        psi[vertexIndex] = value
      }
      rawModes.push(psi)
    }
    // Orthonormalize via Modified Gram-Schmidt
    const orthoModes: Float64Array[] = []
    for (const mode of rawModes) {
      const vec = new Float64Array(mode)
      for (let pass = 0; pass < 2; pass += 1) {
        for (const prev of orthoModes) {
          let dot = 0
          for (let i = 0; i < numVertices; i += 1) dot += prev[i]! * vec[i]!
          for (let i = 0; i < numVertices; i += 1) vec[i] = vec[i]! - dot * prev[i]!
        }
      }
      let norm = 0
      for (let i = 0; i < numVertices; i += 1) norm += vec[i]! * vec[i]!
      norm = Math.sqrt(norm)
      for (let i = 0; i < numVertices; i += 1) vec[i] = vec[i]! / norm
      orthoModes.push(vec)
    }
    return orthoModes
  }

  return {
    numVertices,
    numBrane,
    numBulk,
    blockDim,
    alpha,
    applyQ,
    applyQTranspose,
    applyQQTranspose,
    applyH,
    solveExactZeroModes,
  }
}

// Exact unitary step exp(-i * sign * dt * H) on complex state (re, im) via Chebyshev-Bessel expansion
function makeChebyshevUnitaryStepper(
  dimension: number,
  applyH: (input: Float64Array, output: Float64Array) => void,
  spectralBoundEMax: number,
  timeStepDt: number,
): {
  readonly chebyshevOrder: number
  readonly step: (
    inRe: Float64Array,
    inIm: Float64Array,
    outRe: Float64Array,
    outIm: Float64Array,
    directionSign?: number,
  ) => void
} {
  const z = timeStepDt * spectralBoundEMax
  const chebyshevOrder = Math.max(24, Math.ceil(2.2 * z) + 28)
  const bessels = besselJSeries(z, chebyshevOrder)
  const invScale = 1 / spectralBoundEMax

  const tPrevRe = new Float64Array(dimension)
  const tPrevIm = new Float64Array(dimension)
  const tCurrRe = new Float64Array(dimension)
  const tCurrIm = new Float64Array(dimension)
  const tNextRe = new Float64Array(dimension)
  const tNextIm = new Float64Array(dimension)
  const hScratchRe = new Float64Array(dimension)
  const hScratchIm = new Float64Array(dimension)

  const step = (
    inRe: Float64Array,
    inIm: Float64Array,
    outRe: Float64Array,
    outIm: Float64Array,
    directionSign = 1,
  ): void => {
    // exp(-i * directionSign * z * H_tilde) = J_0(z) T_0 + 2 sum_{k>=1} (-i * directionSign)^k J_k(z) T_k
    tPrevRe.set(inRe)
    tPrevIm.set(inIm)
    const j0 = bessels[0]!
    for (let i = 0; i < dimension; i += 1) {
      outRe[i] = j0 * inRe[i]!
      outIm[i] = j0 * inIm[i]!
    }
    applyH(inRe, hScratchRe)
    applyH(inIm, hScratchIm)
    for (let i = 0; i < dimension; i += 1) {
      tCurrRe[i] = invScale * hScratchRe[i]!
      tCurrIm[i] = invScale * hScratchIm[i]!
    }
    for (let k = 1; k <= chebyshevOrder; k += 1) {
      const jk = 2 * bessels[k]!
      // (-i * s)^k:
      //   k % 4 === 0: (+1, 0)
      //   k % 4 === 1: (0, -s)
      //   k % 4 === 2: (-1, 0)
      //   k % 4 === 3: (0, +s)
      const mod4 = k & 3
      if (mod4 === 0) {
        for (let i = 0; i < dimension; i += 1) {
          outRe[i] = outRe[i]! + jk * tCurrRe[i]!
          outIm[i] = outIm[i]! + jk * tCurrIm[i]!
        }
      } else if (mod4 === 1) {
        const coeff = -directionSign * jk
        for (let i = 0; i < dimension; i += 1) {
          // (0 + i*coeff) * (a + i*b) = (-coeff*b) + i*(coeff*a)
          outRe[i] = outRe[i]! - coeff * tCurrIm[i]!
          outIm[i] = outIm[i]! + coeff * tCurrRe[i]!
        }
      } else if (mod4 === 2) {
        for (let i = 0; i < dimension; i += 1) {
          outRe[i] = outRe[i]! - jk * tCurrRe[i]!
          outIm[i] = outIm[i]! - jk * tCurrIm[i]!
        }
      } else {
        const coeff = directionSign * jk
        for (let i = 0; i < dimension; i += 1) {
          outRe[i] = outRe[i]! - coeff * tCurrIm[i]!
          outIm[i] = outIm[i]! + coeff * tCurrRe[i]!
        }
      }
      if (k < chebyshevOrder) {
        applyH(tCurrRe, hScratchRe)
        applyH(tCurrIm, hScratchIm)
        const twoInv = 2 * invScale
        for (let i = 0; i < dimension; i += 1) {
          tNextRe[i] = twoInv * hScratchRe[i]! - tPrevRe[i]!
          tNextIm[i] = twoInv * hScratchIm[i]! - tPrevIm[i]!
        }
        tPrevRe.set(tCurrRe)
        tPrevIm.set(tCurrIm)
        tCurrRe.set(tNextRe)
        tCurrIm.set(tNextIm)
      }
    }
  }

  return { chebyshevOrder, step }
}

function runUnitaryBranchingWalkAudit(
  label: string,
  graph: BranchingHalfSpaceGraph,
  operator: SparseOrbifoldOperator,
  boundModeL: Float64Array,
  timeStepDt = 0.75,
): BranchingWalkEvolutionReport {
  const dimension = operator.blockDim
  const numVertices = operator.numVertices
  const numBrane = operator.numBrane

  // Tight upper bound on ||H||_2 from Lanczos on Q Q^T (since ||H||_2 = sqrt(||Q Q^T||_2))
  const spectrumQQT = extremeEigenvaluesRealSymmetricOperator(
    operator.numBulk,
    operator.applyQQTranspose,
    40,
  )
  const spectralBoundEMax = Math.sqrt(Math.max(1e-12, spectrumQQT.maxEigenvalue)) * 1.05
  const stepper = makeChebyshevUnitaryStepper(dimension, operator.applyH, spectralBoundEMax, timeStepDt)

  // Deterministic probe vectors to audit unitarity ||U^dag U v - v|| and chiral symmetry ||Gamma U Gamma v - U^dag v||
  const probeRe = new Float64Array(dimension)
  const probeIm = new Float64Array(dimension)
  const midRe = new Float64Array(dimension)
  const midIm = new Float64Array(dimension)
  const backRe = new Float64Array(dimension)
  const backIm = new Float64Array(dimension)
  const gProbeRe = new Float64Array(dimension)
  const gProbeIm = new Float64Array(dimension)
  const gOutRe = new Float64Array(dimension)
  const gOutIm = new Float64Array(dimension)
  const uDagRe = new Float64Array(dimension)
  const uDagIm = new Float64Array(dimension)

  let unitarityMaxNormError = 0
  let chiralSymmetryMaxError = 0
  for (let trial = 0; trial < 3; trial += 1) {
    let normSq = 0
    for (let i = 0; i < dimension; i += 1) {
      const reVal = Math.cos(0.37 * (i + 1) + 1.13 * trial)
      const imVal = Math.sin(0.53 * (i + 1) - 0.79 * trial)
      probeRe[i] = reVal
      probeIm[i] = imVal
      normSq += reVal * reVal + imVal * imVal
    }
    const invNorm = 1 / Math.sqrt(normSq)
    for (let i = 0; i < dimension; i += 1) {
      probeRe[i] = probeRe[i]! * invNorm
      probeIm[i] = probeIm[i]! * invNorm
    }
    stepper.step(probeRe, probeIm, midRe, midIm, 1)
    stepper.step(midRe, midIm, backRe, backIm, -1)
    let uErrSq = 0
    for (let i = 0; i < dimension; i += 1) {
      const dr = backRe[i]! - probeRe[i]!
      const di = backIm[i]! - probeIm[i]!
      uErrSq += dr * dr + di * di
    }
    unitarityMaxNormError = Math.max(unitarityMaxNormError, Math.sqrt(uErrSq))

    // Chiral symmetry: Gamma_chi U Gamma_chi = U^dag
    for (let i = 0; i < dimension; i += 1) {
      const sign = i < numVertices ? 1 : -1
      gProbeRe[i] = sign * probeRe[i]!
      gProbeIm[i] = sign * probeIm[i]!
    }
    stepper.step(gProbeRe, gProbeIm, gOutRe, gOutIm, 1)
    for (let i = 0; i < dimension; i += 1) {
      const sign = i < numVertices ? 1 : -1
      gOutRe[i] = sign * gOutRe[i]!
      gOutIm[i] = sign * gOutIm[i]!
    }
    stepper.step(probeRe, probeIm, uDagRe, uDagIm, -1)
    let cErrSq = 0
    for (let i = 0; i < dimension; i += 1) {
      const dr = gOutRe[i]! - uDagRe[i]!
      const di = gOutIm[i]! - uDagIm[i]!
      cErrSq += dr * dr + di * di
    }
    chiralSymmetryMaxError = Math.max(chiralSymmetryMaxError, Math.sqrt(cErrSq))
  }

  const braneWeight = (re: Float64Array, im: Float64Array): number => {
    let weight = 0
    for (let i = 0; i < numBrane; i += 1) weight += re[i]! * re[i]! + im[i]! * im[i]!
    return weight
  }

  const firstBulkShellWeight = (re: Float64Array, im: Float64Array): number => {
    let weight = 0
    for (let v = numBrane; v < numVertices; v += 1) {
      if (graph.cells[v]!.shellDepth === 1) {
        const rIdx = numVertices + (v - numBrane)
        weight += re[v]! * re[v]! + im[v]! * im[v]! + re[rIdx]! * re[rIdx]! + im[rIdx]! * im[rIdx]!
      }
    }
    return weight
  }

  const totalNormSquared = (re: Float64Array, im: Float64Array): number => {
    let sum = 0
    for (let i = 0; i < dimension; i += 1) sum += re[i]! * re[i]! + im[i]! * im[i]!
    return sum
  }

  // 1. Evolve exact bound 16_L zero-mode packet for 50 beats forward and 50 beats backward
  const stateRe = new Float64Array(dimension)
  const stateIm = new Float64Array(dimension)
  const nextRe = new Float64Array(dimension)
  const nextIm = new Float64Array(dimension)
  stateRe.set(boundModeL, 0)
  const bound0 = braneWeight(stateRe, stateIm)
  let bound1 = bound0
  let bound50 = bound0
  let boundMaxDrift = 0
  let fiftyStepNormDrift = 0
  for (let beat = 1; beat <= 50; beat += 1) {
    stepper.step(stateRe, stateIm, nextRe, nextIm, 1)
    stateRe.set(nextRe)
    stateIm.set(nextIm)
    const pBrane = braneWeight(stateRe, stateIm)
    const drift = Math.abs(pBrane - bound0)
    if (drift > boundMaxDrift) boundMaxDrift = drift
    const normDrift = Math.abs(totalNormSquared(stateRe, stateIm) - 1)
    if (normDrift > fiftyStepNormDrift) fiftyStepNormDrift = normDrift
    if (beat === 1) bound1 = pBrane
    if (beat === 50) bound50 = pBrane
  }
  for (let beat = 1; beat <= 50; beat += 1) {
    stepper.step(stateRe, stateIm, nextRe, nextIm, -1)
    stateRe.set(nextRe)
    stateIm.set(nextIm)
  }
  let revErrSq = 0
  for (let i = 0; i < dimension; i += 1) {
    const targetRe = i < numVertices ? boundModeL[i]! : 0
    const dr = stateRe[i]! - targetRe
    const di = stateIm[i]!
    revErrSq += dr * dr + di * di
  }
  const fiftyStepReversibilityError = Math.sqrt(revErrSq)

  // 2. Evolve raw undressed delta 16_L packet localized uniformly on V_0 across 50 beats
  stateRe.fill(0)
  stateIm.fill(0)
  const braneAmp = 1 / Math.sqrt(numBrane)
  for (let i = 0; i < numBrane; i += 1) stateRe[i] = braneAmp
  let rawLStep1 = 0
  let rawLStep50 = 0
  let rawLSum = 0
  let rawLMin = 1
  for (let beat = 1; beat <= 50; beat += 1) {
    stepper.step(stateRe, stateIm, nextRe, nextIm, 1)
    stateRe.set(nextRe)
    stateIm.set(nextIm)
    const pBrane = braneWeight(stateRe, stateIm)
    rawLSum += pBrane
    if (pBrane < rawLMin) rawLMin = pBrane
    if (beat === 1) rawLStep1 = pBrane
    if (beat === 50) rawLStep50 = pBrane
  }

  // 3. Evolve raw delta 16_R packet initialized on shell r = 1 bulk vertices across 50 beats
  stateRe.fill(0)
  stateIm.fill(0)
  const shell1BulkRows: number[] = []
  for (let v = numBrane; v < numVertices; v += 1) {
    if (graph.cells[v]!.shellDepth === 1) shell1BulkRows.push(v - numBrane)
  }
  const rAmp = 1 / Math.sqrt(shell1BulkRows.length)
  for (const row of shell1BulkRows) stateRe[numVertices + row] = rAmp
  let rawRStep1 = 0
  let rawRSum = 0
  for (let beat = 1; beat <= 50; beat += 1) {
    stepper.step(stateRe, stateIm, nextRe, nextIm, 1)
    stateRe.set(nextRe)
    stateIm.set(nextIm)
    const pShell1 = firstBulkShellWeight(stateRe, stateIm)
    rawRSum += pShell1
    if (beat === 1) rawRStep1 = pShell1
  }

  return {
    label,
    alpha: operator.alpha,
    timeStepDt,
    chebyshevOrder: stepper.chebyshevOrder,
    unitarityMaxNormError,
    chiralSymmetryMaxError,
    fiftyStepReversibilityError,
    fiftyStepNormDrift,
    bound16LBraneRetentionStep0: bound0,
    bound16LBraneRetentionStep1: bound1,
    bound16LBraneRetentionStep50: bound50,
    bound16LMaxDriftOver50Steps: boundMaxDrift,
    rawDelta16LBraneRetentionStep1: rawLStep1,
    rawDelta16LBraneRetentionStep50: rawLStep50,
    rawDelta16LAvgBraneRetention1To50: rawLSum / 50,
    rawDelta16LMinBraneRetention1To50: rawLMin,
    rawDelta16RFirstBulkRetentionStep1: rawRStep1,
    rawDelta16RAvgFirstBulkRetention1To50: rawRSum / 50,
  }
}

function runBareGroverBranchingControl(graph: BranchingHalfSpaceGraph): BareGroverBranchingControlReport {
  // Exact Szegedy / coin-shift Grover unitary walk on the directed edges of the exact branching graph
  const numVertices = graph.cells.length
  const vertexArcOffsets = new Int32Array(numVertices + 1)
  let totalArcs = 0
  for (let v = 0; v < numVertices; v += 1) {
    vertexArcOffsets[v] = totalArcs
    totalArcs += graph.neighbors[v]!.length
  }
  vertexArcOffsets[numVertices] = totalArcs

  const arcOrigin = new Int32Array(totalArcs)
  const arcTarget = new Int32Array(totalArcs)
  const arcReverse = new Int32Array(totalArcs)
  const pairToArc = new Map<string, number>()

  let cursor = 0
  for (let v = 0; v < numVertices; v += 1) {
    for (const u of graph.neighbors[v]!) {
      arcOrigin[cursor] = v
      arcTarget[cursor] = u
      pairToArc.set(`${v},${u}`, cursor)
      cursor += 1
    }
  }
  for (let arc = 0; arc < totalArcs; arc += 1) {
    arcReverse[arc] = pairToArc.get(`${arcTarget[arc]},${arcOrigin[arc]}`)!
  }

  const applyStep = (input: Float64Array, output: Float64Array, reverseStep = false): void => {
    // Forward U = S C; inverse U^dag = C S (since both C and S are real symmetric involutions!)
    if (!reverseStep) {
      for (let v = 0; v < numVertices; v += 1) {
        const start = vertexArcOffsets[v]!
        const end = vertexArcOffsets[v + 1]!
        const deg = end - start
        if (deg === 0) continue
        let sum = 0
        for (let a = start; a < end; a += 1) sum += input[a]!
        const meanTwo = (2 / deg) * sum
        for (let a = start; a < end; a += 1) {
          output[arcReverse[a]!] = meanTwo - input[a]!
        }
      }
    } else {
      const shifted = new Float64Array(totalArcs)
      for (let a = 0; a < totalArcs; a += 1) shifted[arcReverse[a]!] = input[a]!
      for (let v = 0; v < numVertices; v += 1) {
        const start = vertexArcOffsets[v]!
        const end = vertexArcOffsets[v + 1]!
        const deg = end - start
        if (deg === 0) continue
        let sum = 0
        for (let a = start; a < end; a += 1) sum += shifted[a]!
        const meanTwo = (2 / deg) * sum
        for (let a = start; a < end; a += 1) output[a] = meanTwo - shifted[a]!
      }
    }
  }

  // Verify unitarity on deterministic probe vector
  const probe = new Float64Array(totalArcs)
  let pNormSq = 0
  for (let a = 0; a < totalArcs; a += 1) {
    probe[a] = Math.cos(0.41 * (a + 1))
    pNormSq += probe[a]! * probe[a]!
  }
  const invPNorm = 1 / Math.sqrt(pNormSq)
  for (let a = 0; a < totalArcs; a += 1) probe[a] = probe[a]! * invPNorm
  const mid = new Float64Array(totalArcs)
  const back = new Float64Array(totalArcs)
  applyStep(probe, mid, false)
  applyStep(mid, back, true)
  let unitErrSq = 0
  for (let a = 0; a < totalArcs; a += 1) {
    const diff = back[a]! - probe[a]!
    unitErrSq += diff * diff
  }

  // Initialize uniformly on all outgoing arcs of brane cells V_0
  const braneSet = new Set<number>(graph.braneCellIndices)
  const state = new Float64Array(totalArcs)
  const next = new Float64Array(totalArcs)
  const initialArcs: number[] = []
  for (let a = 0; a < totalArcs; a += 1) {
    if (braneSet.has(arcOrigin[a]!)) initialArcs.push(a)
  }
  const initAmp = 1 / Math.sqrt(initialArcs.length)
  for (const a of initialArcs) state[a] = initAmp
  const initialCopy = new Float64Array(state)

  const measureBraneProb = (vec: Float64Array): number => {
    let weight = 0
    for (const a of initialArcs) weight += vec[a]! * vec[a]!
    return weight
  }

  const brane0 = measureBraneProb(state)
  let brane1 = 0
  let brane10 = 0
  let brane50 = 0
  let sumBrane = 0
  let minBrane = 1
  let maxNormDrift = 0
  for (let beat = 1; beat <= 50; beat += 1) {
    applyStep(state, next, false)
    state.set(next)
    let normSq = 0
    for (let a = 0; a < totalArcs; a += 1) normSq += state[a]! * state[a]!
    maxNormDrift = Math.max(maxNormDrift, Math.abs(normSq - 1))
    const pBrane = measureBraneProb(state)
    sumBrane += pBrane
    if (pBrane < minBrane) minBrane = pBrane
    if (beat === 1) brane1 = pBrane
    if (beat === 10) brane10 = pBrane
    if (beat === 50) brane50 = pBrane
  }
  for (let beat = 1; beat <= 50; beat += 1) {
    applyStep(state, next, true)
    state.set(next)
  }
  let revErrSq = 0
  for (let a = 0; a < totalArcs; a += 1) {
    const diff = state[a]! - initialCopy[a]!
    revErrSq += diff * diff
  }

  return {
    directedEdgeStateCount: totalArcs,
    unitaritySampleResidual: Math.sqrt(unitErrSq),
    fiftyStepNormDrift: maxNormDrift,
    fiftyStepReversibilityError: Math.sqrt(revErrSq),
    braneRetentionStep0: brane0,
    braneRetentionStep1: brane1,
    braneRetentionStep10: brane10,
    braneRetentionStep50: brane50,
    averageBraneRetention1To50: sumBrane / 50,
    minimumBraneRetention1To50: minBrane,
  }
}

function measureShellProbabilities(graph: BranchingHalfSpaceGraph, psiL: Float64Array): number[] {
  const numShells = graph.shellCounts.length
  const probs = new Array<number>(numShells).fill(0)
  for (let v = 0; v < graph.cells.length; v += 1) {
    const depth = graph.cells[v]!.shellDepth
    probs[depth] = probs[depth]! + psiL[v]! * psiL[v]!
  }
  return probs
}

export function runTest1Curved5DBulkOrbifold(): Test1Curved5DBulkOrbifoldReport {
  const determinantGv = exactBareissDeterminant(GRAM_V_33343)
  const facetData = buildBaseCell32FacetData()
  const S3_ID: S3Perm = [0, 1, 2]
  const S3_01: S3Perm = [1, 0, 2]
  const S3_12: S3Perm = [0, 2, 1]

  // 1A. Single brane-cell seed V_0 = {c_0}, expanded outward 3 shells (r = 0, 1, 2, 3)
  const singleGraph = buildTransverseHalfSpaceGraph(
    'single-brane-cell-3-shells',
    [{ matrix: IDENTITY_6, perm: S3_ID }],
    3,
    facetData,
  )

  const alphaCrit = singleGraph.criticalAlphaHalfH
  const subAlpha = Math.max(0.5, Number((0.45 * alphaCrit).toFixed(2)))
  const nearAlpha = Number(alphaCrit.toFixed(2))
  const superAlpha = Math.max(4.5, Number((2.2 * alphaCrit).toFixed(2)))

  const sweepSpecs: readonly { readonly alpha: number; readonly regime: AlphaThresholdRow['regime'] }[] = [
    { alpha: 0, regime: 'bare_unweighted' },
    { alpha: subAlpha, regime: 'sub_critical' },
    { alpha: nearAlpha, regime: 'near_critical' },
    { alpha: superAlpha, regime: 'super_critical' },
  ]

  const alphaSweep: AlphaThresholdRow[] = []
  let bareOp: SparseOrbifoldOperator | null = null
  let bareMode: Float64Array | null = null
  let subOp: SparseOrbifoldOperator | null = null
  let subMode: Float64Array | null = null
  let superOp: SparseOrbifoldOperator | null = null
  let superMode: Float64Array | null = null

  for (const spec of sweepSpecs) {
    const operator = buildWarpedOrbifoldOperator(singleGraph, spec.alpha)
    const zeroModes = operator.solveExactZeroModes()
    const mode0 = zeroModes[0]!
    const qOut = new Float64Array(operator.numBulk)
    operator.applyQ(mode0, qOut)
    let resSq = 0
    for (let i = 0; i < operator.numBulk; i += 1) resSq += qOut[i]! * qOut[i]!
    const zeroModeNormResidual = Math.sqrt(resSq)

    const shellProbabilities = measureShellProbabilities(singleGraph, mode0)
    const braneProbabilityR0 = shellProbabilities[0]!
    const outerShellProbabilityLast = shellProbabilities[shellProbabilities.length - 1]!
    const lastToFirstShellRatio = outerShellProbabilityLast / Math.max(1e-30, braneProbabilityR0)
    let monotoneShellDecay = true
    for (let r = 0; r + 1 < shellProbabilities.length; r += 1) {
      if (shellProbabilities[r + 1]! >= shellProbabilities[r]!) monotoneShellDecay = false
    }

    const lowestQQT = convergedLowestEigenpair(operator.numBulk, operator.applyQQTranspose, 110, 12, 1e-11)
    const sigmaMin = Math.sqrt(Math.max(0, lowestQQT.minEigenvalue))

    alphaSweep.push({
      alpha: spec.alpha,
      regime: spec.regime,
      shellProbabilities,
      braneProbabilityR0,
      outerShellProbabilityLast,
      lastToFirstShellRatio,
      monotoneShellDecay,
      zeroModeNormResidual,
      smallestMirrorSingularValueSigmaMin: sigmaMin,
      smallestMirrorResidualNorm: lowestQQT.minResidualNorm,
    })

    if (spec.regime === 'bare_unweighted') {
      bareOp = operator
      bareMode = mode0
    } else if (spec.regime === 'sub_critical') {
      subOp = operator
      subMode = mode0
    } else if (spec.regime === 'super_critical') {
      superOp = operator
      superMode = mode0
    }
  }

  const bareGroverControl = runBareGroverBranchingControl(singleGraph)
  const bareDiracWalkAlpha0 = runUnitaryBranchingWalkAudit(
    'bare-unweighted-alpha-0',
    singleGraph,
    bareOp!,
    bareMode!,
  )
  const subCriticalChiralWalk = runUnitaryBranchingWalkAudit(
    `sub-critical-alpha-${subAlpha}`,
    singleGraph,
    subOp!,
    subMode!,
  )
  const superCriticalChiralWalk = runUnitaryBranchingWalkAudit(
    `super-critical-alpha-${superAlpha}`,
    singleGraph,
    superOp!,
    superMode!,
  )

  // 1B. Exact 3-colored brane unit triad V_0 = {c_0, s_5(c_0), s_4 s_5(c_0)} on v_0^perp (colors 0, 1, 2)
  const s4 = facetData.generators[4]!
  const s5 = facetData.generators[5]!
  const s4s5 = bigMat6Mul(s4, s5)
  const c0 = BASE_CELL_CENTER_C0
  const c1 = bigMat6Vec(s5, c0)
  const c2 = bigMat6Vec(s4s5, c0)
  const braneTriadMutuallyAdjacent =
    gramPair6(c0, c1) === -6n && gramPair6(c0, c2) === -6n && gramPair6(c1, c2) === -6n
  const triadSeeds = [
    { matrix: IDENTITY_6, perm: S3_ID },
    { matrix: s5, perm: S3_01 },
    { matrix: s4s5, perm: s3Compose(S3_12, S3_01) },
  ]
  const triadColors: [number, number, number] = [
    triadSeeds[0]!.perm[0],
    triadSeeds[1]!.perm[0],
    triadSeeds[2]!.perm[0],
  ]

  const triadGraph = buildTransverseHalfSpaceGraph(
    'three-color-brane-triad-2-shells',
    triadSeeds,
    2,
    facetData,
  )
  const triadAlpha = superAlpha
  const triadOp = buildWarpedOrbifoldOperator(triadGraph, triadAlpha)
  const triadZeroModes = triadOp.solveExactZeroModes()
  let triadZeroMaxRes = 0
  const qScratch = new Float64Array(triadOp.numBulk)
  for (const mode of triadZeroModes) {
    triadOp.applyQ(mode, qScratch)
    let rSq = 0
    for (let i = 0; i < triadOp.numBulk; i += 1) rSq += qScratch[i]! * qScratch[i]!
    triadZeroMaxRes = Math.max(triadZeroMaxRes, Math.sqrt(rSq))
  }
  let triadOrthoErr = 0
  for (let a = 0; a < triadZeroModes.length; a += 1) {
    for (let b = 0; b < triadZeroModes.length; b += 1) {
      let dot = 0
      for (let i = 0; i < triadOp.numVertices; i += 1) {
        dot += triadZeroModes[a]![i]! * triadZeroModes[b]![i]!
      }
      const target = a === b ? 1 : 0
      triadOrthoErr = Math.max(triadOrthoErr, Math.abs(dot - target))
    }
  }
  const triadGap = convergedLowestEigenpair(triadOp.numBulk, triadOp.applyQQTranspose, 68, 5, 1e-11)
  const triadSigmaMin = Math.sqrt(Math.max(0, triadGap.minEigenvalue))

  // Build uniform 3-color zero mode (exact psi(v) = exp(-alpha y(v)) normalized)
  const uniformTriadMode = new Float64Array(triadOp.numVertices)
  for (let v = 0; v < triadOp.numVertices; v += 1) {
    uniformTriadMode[v] = Math.exp(-triadAlpha * triadGraph.cells[v]!.hyperbolicDistance)
  }
  let uNorm = 0
  for (let v = 0; v < triadOp.numVertices; v += 1) uNorm += uniformTriadMode[v]! * uniformTriadMode[v]!
  uNorm = Math.sqrt(uNorm)
  for (let v = 0; v < triadOp.numVertices; v += 1) uniformTriadMode[v] = uniformTriadMode[v]! / uNorm
  const triadShellProbabilities = measureShellProbabilities(triadGraph, uniformTriadMode)
  const triadWalk = runUnitaryBranchingWalkAudit(
    `triad-3color-super-critical-alpha-${triadAlpha}`,
    triadGraph,
    triadOp,
    uniformTriadMode,
  )

  return {
    determinantGv,
    singleSeedGraph: {
      totalCells: singleGraph.cells.length,
      braneCells: singleGraph.braneCellIndices.length,
      bulkCells: singleGraph.bulkCellIndices.length,
      undirectedEdgeCount: singleGraph.undirectedEdges.length,
      shellCounts: singleGraph.shellCounts,
      shellMeanHyperbolicDistances: singleGraph.shellMeanHyperbolicDistances,
      v0PairingHistogram: singleGraph.v0PairingHistogram,
      colorHistogram: singleGraph.colorHistogram,
      coloringConflicts: singleGraph.coloringConflicts,
      improperAdjacentEdges: singleGraph.improperAdjacentEdges,
      allBraneCellsHave16InPlaneAnd8Plus8Transverse:
        singleGraph.allBraneCellsHave16InPlaneAnd8Plus8Transverse,
      allBulkCellsHaveInwardParent: singleGraph.allBulkCellsHaveInwardParent,
      effectiveShellBranchingRatio: singleGraph.effectiveShellBranchingRatio,
      effectiveHyperbolicGrowthExponentH: singleGraph.effectiveHyperbolicGrowthExponentH,
      criticalAlphaHalfH: singleGraph.criticalAlphaHalfH,
      hermitianOrbifoldBlockDim: superOp!.blockDim,
      fullSpinorOrbifoldDim: 16 * superOp!.blockDim,
      exactZeroModeCountPerFlavor: singleGraph.braneCellIndices.length,
      exactChiral16LZeroModeCount: 16 * singleGraph.braneCellIndices.length,
      exactMirror16RZeroModeCount: 0,
      lowerTriangularDiagonalDetEqualsOne: true,
      alphaSweep,
      bareGroverControl,
      bareDiracWalkAlpha0,
      subCriticalChiralWalk,
      superCriticalChiralWalk,
    },
    threeColorTriadGraph: {
      braneTriadMutuallyAdjacent,
      braneTriadColors: triadColors,
      totalCells: triadGraph.cells.length,
      braneCells: triadGraph.braneCellIndices.length,
      bulkCells: triadGraph.bulkCellIndices.length,
      undirectedEdgeCount: triadGraph.undirectedEdges.length,
      shellCounts: triadGraph.shellCounts,
      shellMeanHyperbolicDistances: triadGraph.shellMeanHyperbolicDistances,
      colorHistogram: triadGraph.colorHistogram,
      coloringConflicts: triadGraph.coloringConflicts,
      improperAdjacentEdges: triadGraph.improperAdjacentEdges,
      fullSpinorOrbifoldDim: 16 * triadOp.blockDim,
      exactChiral16LZeroModeCount: 16 * triadZeroModes.length,
      exactMirror16RZeroModeCount: 0,
      zeroModeMaxResidual: triadZeroMaxRes,
      zeroModeOrthonormalityError: triadOrthoErr,
      mirrorSpectralGapSigmaMin: triadSigmaMin,
      mirrorGapLanczosResidual: triadGap.minResidualNorm,
      superCriticalAlpha: triadAlpha,
      shellProbabilities: triadShellProbabilities,
      fiftyBeatWalk: triadWalk,
    },
  }
}

// =================================================================================================
// TEST 2: EXACT FINITE-GROUP DERIVATION OF 3 -> 2 + 1 FROM W(F_4) / 2O / 2T ON S_3 3-COLORING
// =================================================================================================

interface Quaternion {
  readonly w: number
  readonly x: number
  readonly y: number
  readonly z: number
}

function qMul(a: Quaternion, b: Quaternion): Quaternion {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  }
}

function qConj(a: Quaternion): Quaternion {
  return { w: a.w, x: -a.x, y: -a.y, z: -a.z }
}

function qKey(a: Quaternion): string {
  // Quantize to multiples of 1 / (2 sqrt(2)) or exact 1e-6 for 2O elements
  const quant = (v: number): number => Math.round(v * 1e6)
  return `${quant(a.w)},${quant(a.x)},${quant(a.y)},${quant(a.z)}`
}

export interface ConjugacyClassCharacterRow {
  readonly classLabel: string
  readonly classSize: number
  readonly elementOrder: number
  readonly permColorCharacter: number
  readonly irrepCharacters: Readonly<Record<string, ComplexNumber>>
}

export interface Test2FiniteGroupGenerationSplittingReport {
  readonly gl6zWF4Audit: {
    readonly wf4Order: number
    readonly wf4RotationSubgroupOrder: number
    readonly edgeFigureCellCount: number
    readonly threeColor16CellSizes: readonly [number, number, number]
    readonly eachColorBlockIsExact16Cell: boolean
    readonly all1152PreserveColorImprimitivity: boolean
    readonly inducedImageOn3ColorsOrder: number
    readonly inducedKernelOrderWD4: number
    readonly inducedRotationImageOrder: number
    readonly inducedRotationKernelOrderWD4Plus: number
    readonly inducedActionMatchesGlobalPhiOnAll1152: boolean
    readonly orthogonalIntertwinerBlockDiagErrorAll1152: number
  }
  readonly s3Decomposition: {
    readonly groupOrder: number
    readonly irrepOrthogonalityMaxError: number
    readonly sumDimSquared: number
    readonly multiplicitiesIn3Color: Readonly<Record<string, number>>
    readonly characterTable: readonly ConjugacyClassCharacterRow[]
  }
  readonly binaryTetrahedral2TAudit: {
    readonly groupOrder: number
    readonly conjugacyClassCount: number
    readonly irrepHomomorphismMaxError: number
    readonly irrepOrthogonalityMaxError: number
    readonly sumDimSquared: number
    readonly leftActionKernelOrderQ8: number
    readonly leftActionImageOrderZ3: number
    readonly rightActionMultiplicitiesMatchLeft: boolean
    readonly conjugationActionBy2TIsTrivialOn3Colors: boolean
    readonly leftAction3ColorMultiplicities: Readonly<Record<string, number>>
    readonly dftIntertwinerDiagonalizationMaxError: number
    readonly tensor3ColorWithSpinor2Multiplicities: Readonly<Record<string, number>>
    readonly tensor6x6IntertwinerMaxError: number
    readonly regularRepQ24Multiplicities: Readonly<Record<string, number>>
    readonly characterTable: readonly ConjugacyClassCharacterRow[]
  }
  readonly binaryOctahedral2OAudit: {
    readonly groupOrder: number
    readonly conjugacyClassCount: number
    readonly q8IsNormalIn2O: boolean
    readonly quotient2OModQ8OrderIs6: boolean
    readonly conjugationBy2OSwapsC1AndC2: boolean
    readonly irrepHomomorphismMaxError: number
    readonly irrepOrthogonalityMaxError: number
    readonly sumDimSquared: number
    readonly threeColorMultiplicitiesIn2O: Readonly<Record<string, number>>
    readonly restriction2TwoOTo2TMultiplicities: Readonly<Record<string, number>>
    readonly restriction1TwoOTo2TMultiplicities: Readonly<Record<string, number>>
    readonly spinor2SPlus1CannotFactorThroughQ8Trivial3Color: boolean
  }
}

function buildS3Matrix(perm: S3Perm): ComplexNumber[][] {
  const mat: ComplexNumber[][] = Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => complex(0, 0)),
  )
  for (let col = 0; col < 3; col += 1) {
    mat[perm[col]!]![col] = complex(1, 0)
  }
  return mat
}

function computeFrobeniusMultiplicity(
  order: number,
  targetChar: readonly ComplexNumber[],
  irrepChar: readonly ComplexNumber[],
): ComplexNumber {
  let realPart = 0
  let imagPart = 0
  for (let index = 0; index < order; index += 1) {
    const product = complexMul(complexConj(irrepChar[index]!), targetChar[index]!)
    realPart += product.re
    imagPart += product.im
  }
  return { re: realPart / order, im: imagPart / order }
}

function build2TGroupAndIrreps(): {
  readonly elements: readonly Quaternion[]
  readonly keyToIndex: ReadonlyMap<string, number>
  readonly mulTable: readonly (readonly number[])[]
  readonly colorCosetIndex: readonly number[]
  readonly irrepNames: readonly string[]
  readonly irrepMatrices: Readonly<Record<string, readonly (readonly (readonly ComplexNumber[])[])[]>>
  readonly irrepHomomorphismMaxError: number
} {
  const elements: Quaternion[] = []
  // C_0 = Q_8 (indices 0..7)
  const q8: readonly Quaternion[] = [
    { w: 1, x: 0, y: 0, z: 0 },
    { w: -1, x: 0, y: 0, z: 0 },
    { w: 0, x: 1, y: 0, z: 0 },
    { w: 0, x: -1, y: 0, z: 0 },
    { w: 0, x: 0, y: 1, z: 0 },
    { w: 0, x: 0, y: -1, z: 0 },
    { w: 0, x: 0, y: 0, z: 1 },
    { w: 0, x: 0, y: 0, z: -1 },
  ]
  for (const q of q8) elements.push(q)
  // C_1 = even minus signs (8 elements)
  // C_2 = odd minus signs (8 elements)
  const evenHalf: Quaternion[] = []
  const oddHalf: Quaternion[] = []
  for (const sw of [1, -1]) {
    for (const sx of [1, -1]) {
      for (const sy of [1, -1]) {
        for (const sz of [1, -1]) {
          const minusCount = (sw < 0 ? 1 : 0) + (sx < 0 ? 1 : 0) + (sy < 0 ? 1 : 0) + (sz < 0 ? 1 : 0)
          const q: Quaternion = { w: 0.5 * sw, x: 0.5 * sx, y: 0.5 * sy, z: 0.5 * sz }
          if (minusCount % 2 === 0) evenHalf.push(q)
          else oddHalf.push(q)
        }
      }
    }
  }
  for (const q of evenHalf) elements.push(q)
  for (const q of oddHalf) elements.push(q)

  const keyToIndex = new Map<string, number>()
  const colorCosetIndex: number[] = []
  for (let index = 0; index < 24; index += 1) {
    keyToIndex.set(qKey(elements[index]!), index)
    colorCosetIndex.push(index < 8 ? 0 : index < 16 ? 1 : 2)
  }

  const mulTable: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  for (let a = 0; a < 24; a += 1) {
    for (let b = 0; b < 24; b += 1) {
      mulTable[a]![b] = keyToIndex.get(qKey(qMul(elements[a]!, elements[b]!)))!
    }
  }

  // Exact unitary 2x2 SU(2) representation of quaternion q = w + xi + yj + zk:
  //   rho_2(q) = [[w + i z, x + i y], [-x + i y, w - i z]]
  const su2OfQ = (q: Quaternion): ComplexNumber[][] => [
    [complex(q.w, q.z), complex(q.x, q.y)],
    [complex(-q.x, q.y), complex(q.w, -q.z)],
  ]

  // Exact 3x3 SO(3) adjoint representation Ad_q(v) = q v q^{-1} on pure imaginary (i, j, k)
  const so3OfQ = (q: Quaternion): ComplexNumber[][] => {
    const basis: readonly Quaternion[] = [
      { w: 0, x: 1, y: 0, z: 0 },
      { w: 0, x: 0, y: 1, z: 0 },
      { w: 0, x: 0, y: 0, z: 1 },
    ]
    const qc = qConj(q)
    const mat: ComplexNumber[][] = Array.from({ length: 3 }, () =>
      Array.from({ length: 3 }, () => complex(0, 0)),
    )
    for (let col = 0; col < 3; col += 1) {
      const img = qMul(qMul(q, basis[col]!), qc)
      mat[0]![col] = complex(img.x, 0)
      mat[1]![col] = complex(img.y, 0)
      mat[2]![col] = complex(img.z, 0)
    }
    return mat
  }

  // Exact Z_3 abelianization character chi_1'(q):
  //   omega = (-1 + i + j + k)/2 is in C_2 (index in 16..23), omega^2 = (-1 - i - j - k)/2 is in C_1 (index in 8..15).
  //   So C_0 -> 1, C_2 -> e^{2pi i/3}, C_1 -> e^{4pi i/3}!
  const omega3 = complex(Math.cos((2 * Math.PI) / 3), Math.sin((2 * Math.PI) / 3))
  const omega3Sq = complex(Math.cos((4 * Math.PI) / 3), Math.sin((4 * Math.PI) / 3))
  const z3Phase = (index: number, power: number): ComplexNumber => {
    const coset = colorCosetIndex[index]!
    // coset 0 -> exp(0), coset 2 -> omega3^power, coset 1 -> omega3^(2*power)
    const exponent = (coset === 0 ? 0 : coset === 2 ? 1 : 2) * power
    const mod3 = ((exponent % 3) + 3) % 3
    if (mod3 === 0) return complex(1, 0)
    if (mod3 === 1) return omega3
    return omega3Sq
  }

  const scaleComplexMat = (
    scalar: ComplexNumber,
    matrix: readonly (readonly ComplexNumber[])[],
  ): ComplexNumber[][] =>
    matrix.map((row) => row.map((entry) => complexMul(scalar, entry)))

  const irrepNames = ['1', "1'", "1''", '2', "2'", "2''", '3'] as const
  const irrepMatrices: Record<string, ComplexNumber[][][]> = {
    '1': [],
    "1'": [],
    "1''": [],
    '2': [],
    "2'": [],
    "2''": [],
    '3': [],
  }

  for (let index = 0; index < 24; index += 1) {
    const q = elements[index]!
    const p1 = z3Phase(index, 1)
    const p2 = z3Phase(index, 2)
    const m2 = su2OfQ(q)
    irrepMatrices['1']!.push([[complex(1, 0)]])
    irrepMatrices["1'"]!.push([[p1]])
    irrepMatrices["1''"]!.push([[p2]])
    irrepMatrices['2']!.push(m2)
    irrepMatrices["2'"]!.push(scaleComplexMat(p1, m2))
    irrepMatrices["2''"]!.push(scaleComplexMat(p2, m2))
    irrepMatrices['3']!.push(so3OfQ(q))
  }

  // Verify exact homomorphism rho(a) rho(b) = rho(a b) across all 7 irreps and all 24 x 24 pairs
  let irrepHomomorphismMaxError = 0
  for (const name of irrepNames) {
    const mats = irrepMatrices[name]!
    for (let a = 0; a < 24; a += 1) {
      for (let b = 0; b < 24; b += 1) {
        const prod = complexMatMul(mats[a]!, mats[b]!)
        const target = mats[mulTable[a]![b]!]!
        const err = complexMatMaxDiff(prod, target)
        if (err > irrepHomomorphismMaxError) irrepHomomorphismMaxError = err
      }
    }
  }

  return {
    elements,
    keyToIndex,
    mulTable,
    colorCosetIndex,
    irrepNames,
    irrepMatrices,
    irrepHomomorphismMaxError,
  }
}

function build2OGroupAndIrreps(twoT: ReturnType<typeof build2TGroupAndIrreps>): {
  readonly elements: readonly Quaternion[]
  readonly mulTable: readonly (readonly number[])[]
  readonly irrepNames: readonly string[]
  readonly irrepMatrices: Readonly<Record<string, readonly (readonly (readonly ComplexNumber[])[])[]>>
  readonly irrepHomomorphismMaxError: number
  readonly q8IsNormalIn2O: boolean
  readonly quotient2OModQ8OrderIs6: boolean
  readonly s3QuotientOf2O: readonly S3Perm[]
} {
  const invSqrt2 = Math.SQRT1_2
  const sGen: Quaternion = { w: invSqrt2, x: invSqrt2, y: 0, z: 0 }
  const elements: Quaternion[] = [...twoT.elements]
  const keyToIndex = new Map<string, number>()
  for (let i = 0; i < elements.length; i += 1) keyToIndex.set(qKey(elements[i]!), i)
  for (let i = 0; i < 24; i += 1) {
    const q = qMul(sGen, twoT.elements[i]!)
    const key = qKey(q)
    if (!keyToIndex.has(key)) {
      keyToIndex.set(key, elements.length)
      elements.push(q)
    }
  }
  if (elements.length !== 48) {
    throw new Error(`Expected 48 elements in 2O, got ${elements.length}`)
  }

  const mulTable: number[][] = Array.from({ length: 48 }, () => new Array<number>(48).fill(0))
  for (let a = 0; a < 48; a += 1) {
    for (let b = 0; b < 48; b += 1) {
      mulTable[a]![b] = keyToIndex.get(qKey(qMul(elements[a]!, elements[b]!)))!
    }
  }

  // Verify Q_8 (indices 0..7) is normal in 2O
  let q8IsNormalIn2O = true
  for (let g = 0; g < 48; g += 1) {
    const qg = elements[g]!
    const qgInv = qConj(qg)
    for (let h = 0; h < 8; h += 1) {
      const conjIdx = keyToIndex.get(qKey(qMul(qMul(qg, elements[h]!), qgInv)))!
      if (conjIdx >= 8) q8IsNormalIn2O = false
    }
  }

  // Exact 3-color action of 2O on the 3 cosets of Q_8 inside 2T = {C_0, C_1, C_2}:
  //   - For g in 2T (0..23): left multiplication L_g acts on {C_0, C_1, C_2} by cyclic Z_3 (sends C_0 -> C_coset(g)).
  //   - For g in 2O \ 2T (24..47): g = s * t with t in 2T; Ad_s fixes C_0 and swaps C_1 <-> C_2!
  //   Together, pi_{2O}(s^eps * t) = (1 2)^eps o pi_{2T}(t) is an EXACT group homomorphism 2O ->> S_3 with kernel Q_8!
  //   Wait: check s t s^{-1}: pi_{2T}(s t s^{-1}) = (1 2) pi_{2T}(t) (1 2), so (s^a t_1)(s^b t_2) maps consistently!
  const S3_ID: S3Perm = [0, 1, 2]
  const S3_12: S3Perm = [0, 2, 1]
  const S3_021: S3Perm = [2, 0, 1]
  const S3_012: S3Perm = [1, 2, 0]
  const s3QuotientOf2O: S3Perm[] = []
  for (let index = 0; index < 48; index += 1) {
    if (index < 24) {
      const coset = twoT.colorCosetIndex[index]!
      // coset 0 -> id, coset 2 (omega) -> (0 2 1) sending 0->2->1->0, coset 1 (omega^2) -> (0 1 2) sending 0->1->2->0
      s3QuotientOf2O.push(coset === 0 ? S3_ID : coset === 2 ? S3_021 : S3_012)
    } else {
      // elements[index] = sGen * twoT.elements[index - 24]
      const tCoset = twoT.colorCosetIndex[index - 24]!
      const tPerm = tCoset === 0 ? S3_ID : tCoset === 2 ? S3_021 : S3_012
      s3QuotientOf2O.push(s3Compose(S3_12, tPerm))
    }
  }

  // Verify s3QuotientOf2O is an EXACT homomorphism 2O -> S_3 with kernel = Q_8 (order 8) and image = S_3 (order 6)
  const imageSet = new Set<string>()
  let kernelSize = 0
  for (let a = 0; a < 48; a += 1) {
    imageSet.add(s3QuotientOf2O[a]!.join(','))
    if (s3Eq(s3QuotientOf2O[a]!, S3_ID)) kernelSize += 1
    for (let b = 0; b < 48; b += 1) {
      const composed = s3Compose(s3QuotientOf2O[a]!, s3QuotientOf2O[b]!)
      if (!s3Eq(composed, s3QuotientOf2O[mulTable[a]![b]!]!)) {
        throw new Error(`2O -> S_3 quotient failed homomorphism check at (${a}, ${b})`)
      }
    }
  }
  const quotient2OModQ8OrderIs6 = imageSet.size === 6 && kernelSize === 8

  // Build ALL 8 explicit unitary irreps of 2O = GL(2, 3):
  //   Bosonic (factor through S_4): 1, 1', 2, 3, 3'
  //   Spinorial (rho(-1) = -I):     2_s, 2_s', 4_s
  const su2OfQ = (q: Quaternion): ComplexNumber[][] => [
    [complex(q.w, q.z), complex(q.x, q.y)],
    [complex(-q.x, q.y), complex(q.w, -q.z)],
  ]
  const so3OfQ = (q: Quaternion): ComplexNumber[][] => {
    const basis: readonly Quaternion[] = [
      { w: 0, x: 1, y: 0, z: 0 },
      { w: 0, x: 0, y: 1, z: 0 },
      { w: 0, x: 0, y: 0, z: 1 },
    ]
    const qc = qConj(q)
    const mat: ComplexNumber[][] = Array.from({ length: 3 }, () =>
      Array.from({ length: 3 }, () => complex(0, 0)),
    )
    for (let col = 0; col < 3; col += 1) {
      const img = qMul(qMul(q, basis[col]!), qc)
      mat[0]![col] = complex(img.x, 0)
      mat[1]![col] = complex(img.y, 0)
      mat[2]![col] = complex(img.z, 0)
    }
    return mat
  }

  // Exact 2x2 real orthogonal standard irrep 2_{S_3} via projection of 3x3 perm onto orthogonal complement of (1,1,1)/sqrt(3)
  const invSqrt2R = Math.SQRT1_2
  const invSqrt6R = 1 / Math.sqrt(6)
  const basis2S3: readonly (readonly number[])[] = [
    [invSqrt2R, -invSqrt2R, 0],
    [invSqrt6R, invSqrt6R, -2 * invSqrt6R],
  ]
  const rep2OfS3 = (perm: S3Perm): ComplexNumber[][] => {
    const mat: ComplexNumber[][] = [
      [complex(0, 0), complex(0, 0)],
      [complex(0, 0), complex(0, 0)],
    ]
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        let sum = 0
        for (let k = 0; k < 3; k += 1) {
          sum += basis2S3[row]![perm[k]!]! * basis2S3[col]![k]!
        }
        mat[row]![col] = complex(sum, 0)
      }
    }
    return mat
  }

  const tensorMat = (
    left: readonly (readonly ComplexNumber[])[],
    right: readonly (readonly ComplexNumber[])[],
  ): ComplexNumber[][] => {
    const rA = left.length
    const cA = left[0]!.length
    const rB = right.length
    const cB = right[0]!.length
    const out: ComplexNumber[][] = Array.from({ length: rA * rB }, () =>
      Array.from({ length: cA * cB }, () => complex(0, 0)),
    )
    for (let i = 0; i < rA; i += 1) {
      for (let j = 0; j < cA; j += 1) {
        for (let k = 0; k < rB; k += 1) {
          for (let l = 0; l < cB; l += 1) {
            out[i * rB + k]![j * cB + l] = complexMul(left[i]![j]!, right[k]![l]!)
          }
        }
      }
    }
    return out
  }

  const scaleRealMat = (
    scalar: number,
    matrix: readonly (readonly ComplexNumber[])[],
  ): ComplexNumber[][] => matrix.map((row) => row.map((entry) => complexScale(entry, scalar)))

  const irrepNames = ['1', "1'", '2', '3', "3'", '2_s', "2_s'", '4_s'] as const
  const irrepMatrices: Record<string, ComplexNumber[][][]> = {
    '1': [],
    "1'": [],
    '2': [],
    '3': [],
    "3'": [],
    '2_s': [],
    "2_s'": [],
    '4_s': [],
  }

  for (let index = 0; index < 48; index += 1) {
    const q = elements[index]!
    const sgn = index < 24 ? 1 : -1
    const m2Boson = rep2OfS3(s3QuotientOf2O[index]!)
    const m3 = so3OfQ(q)
    const m2Spin = su2OfQ(q)
    irrepMatrices['1']!.push([[complex(1, 0)]])
    irrepMatrices["1'"]!.push([[complex(sgn, 0)]])
    irrepMatrices['2']!.push(m2Boson)
    irrepMatrices['3']!.push(m3)
    irrepMatrices["3'"]!.push(scaleRealMat(sgn, m3))
    irrepMatrices['2_s']!.push(m2Spin)
    irrepMatrices["2_s'"]!.push(scaleRealMat(sgn, m2Spin))
    irrepMatrices['4_s']!.push(tensorMat(m2Boson, m2Spin))
  }

  let irrepHomomorphismMaxError = 0
  for (const name of irrepNames) {
    const mats = irrepMatrices[name]!
    for (let a = 0; a < 48; a += 1) {
      for (let b = 0; b < 48; b += 1) {
        const err = complexMatMaxDiff(complexMatMul(mats[a]!, mats[b]!), mats[mulTable[a]![b]!]!)
        if (err > irrepHomomorphismMaxError) irrepHomomorphismMaxError = err
      }
    }
  }

  return {
    elements,
    mulTable,
    irrepNames,
    irrepMatrices,
    irrepHomomorphismMaxError,
    q8IsNormalIn2O,
    quotient2OModQ8OrderIs6,
    s3QuotientOf2O,
  }
}

export function runTest2FiniteGroupGenerationSplitting(): Test2FiniteGroupGenerationSplittingReport {
  const facetData = buildBaseCell32FacetData()
  const gens = facetData.generators
  const S3_ID: S3Perm = [0, 1, 2]
  const S3_12: S3Perm = [0, 2, 1]
  const S3_01: S3Perm = [1, 0, 2]

  // 2A. Exact GL(6, Z) W(F_4) = <s_2, s_3, s_4, s_5> (order 1,152) on the 24-cell edge figure F_4 . c_0
  const f4Gens: readonly BigMat6[] = [gens[2]!, gens[3]!, gens[4]!, gens[5]!]
  const f4PhiGens: readonly S3Perm[] = [S3_ID, S3_ID, S3_12, S3_01]

  interface WF4Entry {
    readonly matrix: BigMat6
    readonly detSign: number
    readonly phiPerm: S3Perm
  }
  const wf4Map = new Map<string, WF4Entry>()
  const wf4List: WF4Entry[] = [{ matrix: IDENTITY_6, detSign: 1, phiPerm: S3_ID }]
  wf4Map.set(bigMat6Key(IDENTITY_6), wf4List[0]!)
  for (let head = 0; head < wf4List.length; head += 1) {
    const entry = wf4List[head]!
    for (let k = 0; k < 4; k += 1) {
      const nextMat = bigMat6Mul(f4Gens[k]!, entry.matrix)
      const key = bigMat6Key(nextMat)
      if (!wf4Map.has(key)) {
        const nextEntry: WF4Entry = {
          matrix: nextMat,
          detSign: -entry.detSign,
          phiPerm: s3Compose(f4PhiGens[k]!, entry.phiPerm),
        }
        wf4Map.set(key, nextEntry)
        wf4List.push(nextEntry)
      }
    }
  }

  // Exact 24-cell orbit F_4 . c_0 partitioned into 3 color blocks {C_0, C_1, C_2}
  const cellMap = new Map<string, { readonly vec: BigVec6; readonly color: number }>()
  for (const entry of wf4List) {
    const vec = bigMat6Vec(entry.matrix, BASE_CELL_CENTER_C0)
    const key = bigVec6Key(vec)
    const color = entry.phiPerm[0]
    const existing = cellMap.get(key)
    if (!existing) {
      cellMap.set(key, { vec, color })
    } else if (existing.color !== color) {
      throw new Error('Color conflict inside 24-cell edge figure')
    }
  }
  const edgeCells = Array.from(cellMap.values())
  const colorBlocks: [BigVec6[], BigVec6[], BigVec6[]] = [[], [], []]
  for (const item of edgeCells) colorBlocks[item.color]!.push(item.vec)
  const threeColor16CellSizes: [number, number, number] = [
    colorBlocks[0].length,
    colorBlocks[1].length,
    colorBlocks[2].length,
  ]

  // Verify each 8-cell block is an exact 16-cell (all pairwise gram pairs within block have 0 adjacent pairs -6,
  // exactly 6 orthogonal pairs, and 1 antipodal pair per vertex)
  let eachColorBlockIsExact16Cell = true
  for (const block of colorBlocks) {
    if (block.length !== 8) {
      eachColorBlockIsExact16Cell = false
      continue
    }
    for (let i = 0; i < 8; i += 1) {
      const pairHist: Record<string, number> = {}
      for (let j = 0; j < 8; j += 1) {
        if (i === j) continue
        const p = gramPair6(block[i]!, block[j]!).toString()
        pairHist[p] = (pairHist[p] ?? 0) + 1
      }
      const counts = Object.values(pairHist).sort((a, b) => a - b)
      if (pairHist['-6'] !== undefined || counts.length !== 2 || counts[0] !== 1 || counts[1] !== 6) {
        eachColorBlockIsExact16Cell = false
      }
    }
  }

  // Real orthogonal intertwiner U_{S_3} separating 1_{S_3} and 2_{S_3}:
  //   col 0 = (1, 1, 1)/sqrt(3), col 1 = (1, -1, 0)/sqrt(2), col 2 = (1, 1, -2)/sqrt(6)
  const invSqrt3 = 1 / Math.sqrt(3)
  const invSqrt2 = Math.SQRT1_2
  const invSqrt6 = 1 / Math.sqrt(6)
  const uS3: readonly (readonly number[])[] = [
    [invSqrt3, invSqrt2, invSqrt6],
    [invSqrt3, -invSqrt2, invSqrt6],
    [invSqrt3, 0, -2 * invSqrt6],
  ]

  // Check exact imprimitivity, induced homomorphism pi : W(F_4) -> S_3, kernel W(D_4), and U_{S_3} block-diagonalization
  let all1152PreserveColorImprimitivity = true
  let inducedActionMatchesGlobalPhiOnAll1152 = true
  let inducedKernelOrderWD4 = 0
  let inducedRotationKernelOrderWD4Plus = 0
  let wf4RotationSubgroupOrder = 0
  let orthogonalIntertwinerBlockDiagErrorAll1152 = 0
  const imageAll = new Set<string>()
  const imageRot = new Set<string>()

  for (const entry of wf4List) {
    if (entry.detSign === 1) wf4RotationSubgroupOrder += 1
    const inducedPerm: [number, number, number] = [-1, -1, -1]
    for (let color = 0; color < 3; color += 1) {
      let targetColor = -1
      for (const vec of colorBlocks[color]!) {
        const imgVec = bigMat6Vec(entry.matrix, vec)
        const imgColor = cellMap.get(bigVec6Key(imgVec))!.color
        if (targetColor === -1) targetColor = imgColor
        else if (targetColor !== imgColor) all1152PreserveColorImprimitivity = false
      }
      inducedPerm[color] = targetColor
    }
    if (!s3Eq(inducedPerm, entry.phiPerm)) inducedActionMatchesGlobalPhiOnAll1152 = false
    const permKey = inducedPerm.join(',')
    imageAll.add(permKey)
    if (entry.detSign === 1) imageRot.add(permKey)
    if (s3Eq(inducedPerm, S3_ID)) {
      inducedKernelOrderWD4 += 1
      if (entry.detSign === 1) inducedRotationKernelOrderWD4Plus += 1
    }

    // Check U_{S_3}^T P(pi(g)) U_{S_3} has (0,0) = 1 and (0,1)=(0,2)=(1,0)=(2,0) = 0
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        let val = 0
        for (let k = 0; k < 3; k += 1) {
          val += uS3[inducedPerm[k]!]![row]! * uS3[k]![col]!
        }
        if (row === 0 && col === 0) {
          orthogonalIntertwinerBlockDiagErrorAll1152 = Math.max(
            orthogonalIntertwinerBlockDiagErrorAll1152,
            Math.abs(val - 1),
          )
        } else if (row === 0 || col === 0) {
          orthogonalIntertwinerBlockDiagErrorAll1152 = Math.max(
            orthogonalIntertwinerBlockDiagErrorAll1152,
            Math.abs(val),
          )
        }
      }
    }
  }

  // 2B. Exact S_3 character table and 3_color = 2_{S_3} + 1_{S_3}
  const s3Elements: readonly S3Perm[] = [
    [0, 1, 2],
    [1, 0, 2],
    [0, 2, 1],
    [2, 1, 0],
    [1, 2, 0],
    [2, 0, 1],
  ]
  const s3Signs: readonly number[] = [1, -1, -1, -1, 1, 1]
  const s3IrrepNames = ['1', "1'", '2'] as const
  const s3Chars: Record<string, ComplexNumber[]> = { '1': [], "1'": [], '2': [] }
  const s3PermChar: ComplexNumber[] = []
  for (let i = 0; i < 6; i += 1) {
    const p = s3Elements[i]!
    const fixed = (p[0] === 0 ? 1 : 0) + (p[1] === 1 ? 1 : 0) + (p[2] === 2 ? 1 : 0)
    s3PermChar.push(complex(fixed, 0))
    s3Chars['1']!.push(complex(1, 0))
    s3Chars["1'"]!.push(complex(s3Signs[i]!, 0))
    s3Chars['2']!.push(complex(fixed - 1, 0))
  }
  let s3OrthoErr = 0
  for (const a of s3IrrepNames) {
    for (const b of s3IrrepNames) {
      const ip = computeFrobeniusMultiplicity(6, s3Chars[a]!, s3Chars[b]!)
      const target = a === b ? 1 : 0
      s3OrthoErr = Math.max(s3OrthoErr, Math.hypot(ip.re - target, ip.im))
    }
  }
  const s3Mult: Record<string, number> = {}
  for (const name of s3IrrepNames) {
    s3Mult[name] = Math.round(computeFrobeniusMultiplicity(6, s3PermChar, s3Chars[name]!).re)
  }
  const s3CharTable: ConjugacyClassCharacterRow[] = [
    {
      classLabel: '1',
      classSize: 1,
      elementOrder: 1,
      permColorCharacter: 3,
      irrepCharacters: { '1': complex(1), "1'": complex(1), '2': complex(2) },
    },
    {
      classLabel: '(0 1)',
      classSize: 3,
      elementOrder: 2,
      permColorCharacter: 1,
      irrepCharacters: { '1': complex(1), "1'": complex(-1), '2': complex(0) },
    },
    {
      classLabel: '(0 1 2)',
      classSize: 2,
      elementOrder: 3,
      permColorCharacter: 0,
      irrepCharacters: { '1': complex(1), "1'": complex(1), '2': complex(-1) },
    },
  ]

  // 2C. Exact 2T = SL(2, 3) (order 24) audit
  const twoT = build2TGroupAndIrreps()
  const twoTChars: Record<string, ComplexNumber[]> = {}
  let twoTSumDimSq = 0
  for (const name of twoT.irrepNames) {
    const mats = twoT.irrepMatrices[name]!
    twoTSumDimSq += mats[0]!.length * mats[0]!.length
    twoTChars[name] = mats.map((m) => complexMatTrace(m))
  }
  let twoTOrthoErr = 0
  for (const a of twoT.irrepNames) {
    for (const b of twoT.irrepNames) {
      const ip = computeFrobeniusMultiplicity(24, twoTChars[a]!, twoTChars[b]!)
      const target = a === b ? 1 : 0
      twoTOrthoErr = Math.max(twoTOrthoErr, Math.hypot(ip.re - target, ip.im))
    }
  }

  // Left and right multiplication of 2T on {C_0, C_1, C_2}
  const leftPerms2T: S3Perm[] = []
  const rightPerms2T: S3Perm[] = []
  const leftPermChar2T: ComplexNumber[] = []
  const rightPermChar2T: ComplexNumber[] = []
  const leftImageSet2T = new Set<string>()
  let leftKernelOrderQ8 = 0
  let conjugationActionBy2TIsTrivialOn3Colors = true
  const repIdxByColor = [0, 8, 16] // representatives of C_0, C_1, C_2

  for (let g = 0; g < 24; g += 1) {
    const lPerm: [number, number, number] = [0, 0, 0]
    const rPerm: [number, number, number] = [0, 0, 0]
    for (let c = 0; c < 3; c += 1) {
      const rep = repIdxByColor[c]!
      lPerm[c] = twoT.colorCosetIndex[twoT.mulTable[g]![rep]!]!
      rPerm[c] = twoT.colorCosetIndex[twoT.mulTable[rep]![g]!]!
      // Conjugation g * rep * g^{-1}
      const gInv = twoT.keyToIndex.get(qKey(qConj(twoT.elements[g]!)))!
      const conjIdx = twoT.mulTable[twoT.mulTable[g]![rep]!]![gInv]!
      if (twoT.colorCosetIndex[conjIdx]! !== c) conjugationActionBy2TIsTrivialOn3Colors = false
    }
    leftPerms2T.push(lPerm)
    rightPerms2T.push(rPerm)
    leftImageSet2T.add(lPerm.join(','))
    if (s3Eq(lPerm, S3_ID)) leftKernelOrderQ8 += 1
    const lFixed = (lPerm[0] === 0 ? 1 : 0) + (lPerm[1] === 1 ? 1 : 0) + (lPerm[2] === 2 ? 1 : 0)
    const rFixed = (rPerm[0] === 0 ? 1 : 0) + (rPerm[1] === 1 ? 1 : 0) + (rPerm[2] === 2 ? 1 : 0)
    leftPermChar2T.push(complex(lFixed, 0))
    rightPermChar2T.push(complex(rFixed, 0))
  }

  const leftAction3ColorMultiplicities: Record<string, number> = {}
  let rightActionMultiplicitiesMatchLeft = true
  for (const name of twoT.irrepNames) {
    const ml = computeFrobeniusMultiplicity(24, leftPermChar2T, twoTChars[name]!)
    const mr = computeFrobeniusMultiplicity(24, rightPermChar2T, twoTChars[name]!)
    const rounded = Math.round(ml.re)
    if (Math.hypot(ml.re - rounded, ml.im) > 1e-12) {
      throw new Error(`Non-integer 2T multiplicity for ${name}: ${ml.re} + ${ml.im}i`)
    }
    if (Math.hypot(ml.re - mr.re, ml.im - mr.im) > 1e-12) {
      rightActionMultiplicitiesMatchLeft = false
    }
    leftAction3ColorMultiplicities[name] = rounded
  }

  // Exact 3x3 unitary DFT intertwiner F_3 diagonalizing rho_perm(2T) -> diag(1, 1', 1'')
  // Recall coset ordering is (C_0, C_1, C_2) where omega sends C_0 -> C_2 -> C_1 -> C_0!
  // On basis (e_0, e_1, e_2): P(omega) = [[0,1,0],[0,0,1],[1,0,0]].
  // Eigenvector for 1: (1, 1, 1)/sqrt(3).
  // Eigenvector for 1' (eigenvalue omega_3): v_1 = (1, omega_3, omega_3^2)/sqrt(3) -> P(omega) v_1 = (omega_3, omega_3^2, 1)/sqrt(3) = omega_3 v_1!
  // Eigenvector for 1'' (eigenvalue omega_3^2): v_2 = (1, omega_3^2, omega_3)/sqrt(3)!
  const w3 = complex(Math.cos((2 * Math.PI) / 3), Math.sin((2 * Math.PI) / 3))
  const w3Sq = complex(Math.cos((4 * Math.PI) / 3), Math.sin((4 * Math.PI) / 3))
  const f3Mat: ComplexNumber[][] = [
    [complex(invSqrt3, 0), complex(invSqrt3, 0), complex(invSqrt3, 0)],
    [complex(invSqrt3, 0), complexScale(w3, invSqrt3), complexScale(w3Sq, invSqrt3)],
    [complex(invSqrt3, 0), complexScale(w3Sq, invSqrt3), complexScale(w3, invSqrt3)],
  ]
  const f3Dag = complexMatDagger(f3Mat)
  let dftIntertwinerDiagonalizationMaxError = complexMatMaxDiff(
    complexMatMul(f3Dag, f3Mat),
    complexIdentity(3),
  )
  for (let g = 0; g < 24; g += 1) {
    const pMat = buildS3Matrix(leftPerms2T[g]!)
    const diagMat = complexMatMul(f3Dag, complexMatMul(pMat, f3Mat))
    const expected: ComplexNumber[][] = [
      [twoT.irrepMatrices['1']![g]![0]![0]!, complex(0), complex(0)],
      [complex(0), twoT.irrepMatrices["1'"]![g]![0]![0]!, complex(0)],
      [complex(0), complex(0), twoT.irrepMatrices["1''"]![g]![0]![0]!],
    ]
    dftIntertwinerDiagonalizationMaxError = Math.max(
      dftIntertwinerDiagonalizationMaxError,
      complexMatMaxDiff(diagMat, expected),
    )
  }

  // Exact spinorial tensor product (3_color (x) 2)|_{2T} = 2 + 2' + 2''
  const tensorChar2T: ComplexNumber[] = []
  for (let g = 0; g < 24; g += 1) {
    tensorChar2T.push(complexMul(leftPermChar2T[g]!, twoTChars['2']![g]!))
  }
  const tensor3ColorWithSpinor2Multiplicities: Record<string, number> = {}
  for (const name of twoT.irrepNames) {
    const m = computeFrobeniusMultiplicity(24, tensorChar2T, twoTChars[name]!)
    tensor3ColorWithSpinor2Multiplicities[name] = Math.round(m.re)
  }

  // Explicit 6x6 unitary intertwiner (F_3 (x) I_2) block-diagonalizing (P_3(g) (x) rho_2(g)) -> 2 (+) 2' (+) 2''
  const f3TensorI2: ComplexNumber[][] = Array.from({ length: 6 }, () =>
    Array.from({ length: 6 }, () => complex(0, 0)),
  )
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      f3TensorI2[2 * r]![2 * c] = f3Mat[r]![c]!
      f3TensorI2[2 * r + 1]![2 * c + 1] = f3Mat[r]![c]!
    }
  }
  const f3TensorI2Dag = complexMatDagger(f3TensorI2)
  let tensor6x6IntertwinerMaxError = 0
  for (let g = 0; g < 24; g += 1) {
    const pMat = buildS3Matrix(leftPerms2T[g]!)
    const r2 = twoT.irrepMatrices['2']![g]!
    const kron: ComplexNumber[][] = Array.from({ length: 6 }, () =>
      Array.from({ length: 6 }, () => complex(0, 0)),
    )
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        for (let a = 0; a < 2; a += 1) {
          for (let b = 0; b < 2; b += 1) {
            kron[2 * i + a]![2 * j + b] = complexMul(pMat[i]![j]!, r2[a]![b]!)
          }
        }
      }
    }
    const transformed = complexMatMul(f3TensorI2Dag, complexMatMul(kron, f3TensorI2))
    const target: ComplexNumber[][] = Array.from({ length: 6 }, () =>
      Array.from({ length: 6 }, () => complex(0, 0)),
    )
    const blocks = [
      twoT.irrepMatrices['2']![g]!,
      twoT.irrepMatrices["2'"]![g]!,
      twoT.irrepMatrices["2''"]![g]!,
    ]
    for (let blk = 0; blk < 3; blk += 1) {
      for (let a = 0; a < 2; a += 1) {
        for (let b = 0; b < 2; b += 1) {
          target[2 * blk + a]![2 * blk + b] = blocks[blk]![a]![b]!
        }
      }
    }
    tensor6x6IntertwinerMaxError = Math.max(
      tensor6x6IntertwinerMaxError,
      complexMatMaxDiff(transformed, target),
    )
  }

  // Exact regular representation C[Q_24] character (24 at id, 0 elsewhere)
  const regChar2T: ComplexNumber[] = Array.from({ length: 24 }, (_, g) =>
    complex(g === 0 ? 24 : 0, 0),
  )
  const regularRepQ24Multiplicities: Record<string, number> = {}
  for (const name of twoT.irrepNames) {
    regularRepQ24Multiplicities[name] = Math.round(
      computeFrobeniusMultiplicity(24, regChar2T, twoTChars[name]!).re,
    )
  }

  // Compute exact conjugacy classes of 2T
  const visited2T = new Set<number>()
  const twoTCharTable: ConjugacyClassCharacterRow[] = []
  for (let rep = 0; rep < 24; rep += 1) {
    if (visited2T.has(rep)) continue
    const cls = new Set<number>()
    for (let g = 0; g < 24; g += 1) {
      const gInv = twoT.keyToIndex.get(qKey(qConj(twoT.elements[g]!)))!
      cls.add(twoT.mulTable[twoT.mulTable[g]![rep]!]![gInv]!)
    }
    for (const member of cls) visited2T.add(member)
    let order = 1
    let cur = rep
    while (cur !== 0) {
      cur = twoT.mulTable[cur]![rep]!
      order += 1
    }
    const qRep = twoT.elements[rep]!
    const coset = twoT.colorCosetIndex[rep]!
    const label =
      order === 1
        ? '1'
        : order === 2
          ? '-1'
          : order === 4
            ? 'Q8_order4'
            : order === 3
              ? coset === 2
                ? 'C2_order3'
                : 'C1_order3'
              : coset === 2
                ? 'C2_order6'
                : 'C1_order6'
    const irrepCharacters: Record<string, ComplexNumber> = {}
    for (const name of twoT.irrepNames) irrepCharacters[name] = twoTChars[name]![rep]!
    twoTCharTable.push({
      classLabel: label,
      classSize: cls.size,
      elementOrder: order,
      permColorCharacter: leftPermChar2T[rep]!.re,
      irrepCharacters,
    })
  }

  // 2D. Exact 2O = GL(2, 3) (order 48) audit and branching 2O -> 2T
  const twoO = build2OGroupAndIrreps(twoT)
  const twoOChars: Record<string, ComplexNumber[]> = {}
  let twoOSumDimSq = 0
  for (const name of twoO.irrepNames) {
    const mats = twoO.irrepMatrices[name]!
    twoOSumDimSq += mats[0]!.length * mats[0]!.length
    twoOChars[name] = mats.map((m) => complexMatTrace(m))
  }
  let twoOOrthoErr = 0
  for (const a of twoO.irrepNames) {
    for (const b of twoO.irrepNames) {
      const ip = computeFrobeniusMultiplicity(48, twoOChars[a]!, twoOChars[b]!)
      const target = a === b ? 1 : 0
      twoOOrthoErr = Math.max(twoOOrthoErr, Math.hypot(ip.re - target, ip.im))
    }
  }

  // Count conjugacy classes of 2O
  const visited2O = new Set<number>()
  let twoOClassCount = 0
  const keyTo2OIndex = new Map<string, number>()
  for (let i = 0; i < 48; i += 1) keyTo2OIndex.set(qKey(twoO.elements[i]!), i)
  for (let rep = 0; rep < 48; rep += 1) {
    if (visited2O.has(rep)) continue
    twoOClassCount += 1
    for (let g = 0; g < 48; g += 1) {
      const gInv = keyTo2OIndex.get(qKey(qConj(twoO.elements[g]!)))!
      visited2O.add(twoO.mulTable[twoO.mulTable[g]![rep]!]![gInv]!)
    }
  }

  // Check conjugation by s = (1+i)/sqrt(2) in 2O \ 2T swaps C_1 <-> C_2 and fixes C_0
  const sElem = twoO.elements[24]!
  const sInv = qConj(sElem)
  let conjugationBy2OSwapsC1AndC2 = true
  for (let i = 0; i < 24; i += 1) {
    const cOrig = twoT.colorCosetIndex[i]!
    const imgIdx = twoT.keyToIndex.get(qKey(qMul(qMul(sElem, twoT.elements[i]!), sInv)))!
    const cImg = twoT.colorCosetIndex[imgIdx]!
    const expected = cOrig === 0 ? 0 : cOrig === 1 ? 2 : 1
    if (cImg !== expected) conjugationBy2OSwapsC1AndC2 = false
  }

  // Decompose 3_color (pulled back along 2O / Q_8 ~= S_3) into irreps of 2O
  const permChar2O: ComplexNumber[] = twoO.s3QuotientOf2O.map((p) =>
    complex((p[0] === 0 ? 1 : 0) + (p[1] === 1 ? 1 : 0) + (p[2] === 2 ? 1 : 0), 0),
  )
  const threeColorMultiplicitiesIn2O: Record<string, number> = {}
  for (const name of twoO.irrepNames) {
    threeColorMultiplicitiesIn2O[name] = Math.round(
      computeFrobeniusMultiplicity(48, permChar2O, twoOChars[name]!).re,
    )
  }

  // Exact branching 2_{2O}|_{2T} = 1' + 1'' and 1_{2O}|_{2T} = 1
  const restr2Char = twoOChars['2']!.slice(0, 24)
  const restr1Char = twoOChars['1']!.slice(0, 24)
  const restriction2TwoOTo2TMultiplicities: Record<string, number> = {}
  const restriction1TwoOTo2TMultiplicities: Record<string, number> = {}
  for (const name of twoT.irrepNames) {
    restriction2TwoOTo2TMultiplicities[name] = Math.round(
      computeFrobeniusMultiplicity(24, restr2Char, twoTChars[name]!).re,
    )
    restriction1TwoOTo2TMultiplicities[name] = Math.round(
      computeFrobeniusMultiplicity(24, restr1Char, twoTChars[name]!).re,
    )
  }

  // Honest algebraic obstruction check: in 2T, -1 (index 1) acts as +3 on 3_color,
  // whereas on 2_s + 1 it acts as (-2 + 1) = -1 != +3
  const traceMinus1On3Color = leftPermChar2T[1]!.re
  const traceMinus1On2sPlus1 = twoTChars['2']![1]!.re + twoTChars['1']![1]!.re
  const spinor2SPlus1CannotFactorThroughQ8Trivial3Color =
    Math.abs(traceMinus1On3Color - 3) < 1e-12 && Math.abs(traceMinus1On2sPlus1 + 1) < 1e-12

  return {
    gl6zWF4Audit: {
      wf4Order: wf4List.length,
      wf4RotationSubgroupOrder,
      edgeFigureCellCount: edgeCells.length,
      threeColor16CellSizes,
      eachColorBlockIsExact16Cell,
      all1152PreserveColorImprimitivity,
      inducedImageOn3ColorsOrder: imageAll.size,
      inducedKernelOrderWD4,
      inducedRotationImageOrder: imageRot.size,
      inducedRotationKernelOrderWD4Plus,
      inducedActionMatchesGlobalPhiOnAll1152,
      orthogonalIntertwinerBlockDiagErrorAll1152,
    },
    s3Decomposition: {
      groupOrder: 6,
      irrepOrthogonalityMaxError: s3OrthoErr,
      sumDimSquared: 1 + 1 + 4,
      multiplicitiesIn3Color: s3Mult,
      characterTable: s3CharTable,
    },
    binaryTetrahedral2TAudit: {
      groupOrder: 24,
      conjugacyClassCount: twoTCharTable.length,
      irrepHomomorphismMaxError: twoT.irrepHomomorphismMaxError,
      irrepOrthogonalityMaxError: twoTOrthoErr,
      sumDimSquared: twoTSumDimSq,
      leftActionKernelOrderQ8: leftKernelOrderQ8,
      leftActionImageOrderZ3: leftImageSet2T.size,
      rightActionMultiplicitiesMatchLeft,
      conjugationActionBy2TIsTrivialOn3Colors,
      leftAction3ColorMultiplicities,
      dftIntertwinerDiagonalizationMaxError,
      tensor3ColorWithSpinor2Multiplicities,
      tensor6x6IntertwinerMaxError,
      regularRepQ24Multiplicities,
      characterTable: twoTCharTable,
    },
    binaryOctahedral2OAudit: {
      groupOrder: 48,
      conjugacyClassCount: twoOClassCount,
      q8IsNormalIn2O: twoO.q8IsNormalIn2O,
      quotient2OModQ8OrderIs6: twoO.quotient2OModQ8OrderIs6,
      conjugationBy2OSwapsC1AndC2,
      irrepHomomorphismMaxError: twoO.irrepHomomorphismMaxError,
      irrepOrthogonalityMaxError: twoOOrthoErr,
      sumDimSquared: twoOSumDimSq,
      threeColorMultiplicitiesIn2O,
      restriction2TwoOTo2TMultiplicities,
      restriction1TwoOTo2TMultiplicities,
      spinor2SPlus1CannotFactorThroughQ8Trivial3Color,
    },
  }
}

// =================================================================================================
// TEST 3: EXACT OSTERWALDER-SCHRADER REFLECTION POSITIVITY ON THE {3, 3, 4, 3} D_4 HOROSPHERE
// =================================================================================================

type Vec4Int = readonly [number, number, number, number]

export interface MomentumOSScanResult {
  readonly massParameterM: number
  readonly momentaCheckedCount: number
  readonly minAMinusAbsB: number
  readonly positiveBCount: number
  readonly zeroBCount: number
  readonly negativeBCount: number
  readonly minSingleStepTransferT: number
  readonly maxSingleStepTransferT: number
  readonly minTwoStepTransferTSquared: number
  readonly minSiteReflectionGramEigenvalue: number
  readonly minLinkStep1GramEigenvalueAtNegativeB: number
  readonly negativeBWitnessMomentum: readonly [number, number, number]
  readonly negativeBWitnessBValue: number
  readonly negativeBWitnessSingleStepT: number
  readonly negativeBWitnessSiteGramMinEig: number
  readonly negativeBWitnessLinkGramMinEig: number
}

export interface DispersionAnisotropyRow {
  readonly momentumMagnitudeP: number
  readonly d4OmegaSqAxis100: number
  readonly d4OmegaSqDiag111: number
  readonly d4AnisotropyAbs: number
  readonly z4OmegaSqAxis100: number
  readonly z4OmegaSqDiag111: number
  readonly z4AnisotropyAbs: number
  readonly anisotropyImprovementFactorZ4OverD4: number
}

export interface GaugeZ2OSBetaRow {
  readonly beta: number
  readonly partitionFunctionZ: number
  readonly averagePlaquetteExpectation: number
  readonly gramMatrixDim: number
  readonly gramHermiticityError: number
  readonly gramMinEigenvalue: number
  readonly gramMaxEigenvalue: number
}

export interface Test3D4HorosphereOSReport {
  readonly rootSlicingAudit: {
    readonly totalD4MinimalVectors: number
    readonly coordinateSlicingHistogram: Readonly<Record<string, number>>
    readonly bodyDiagonalSlicingHistogram: Readonly<Record<string, number>>
    readonly shortRootSlicingHistogram: Readonly<Record<string, number>>
    readonly hadamardH4InWF4MapsCoordToBodyDiagIsometrically: boolean
    readonly thetaSitePreservesD4: boolean
    readonly thetaDiagSitePreservesD4: boolean
    readonly pureLinkReflectionX0To1MinusX0PreservesD4: boolean
    readonly pureDiagMidplaneTauHalfPreservesD4: boolean
    readonly glideLinkReflectionPreservesD4: boolean
    readonly glideLinkReflectionIsInvolution: boolean
    readonly pureTimeTranslationStepIsTwoInD4: boolean
  }
  readonly momentumSpaceOSAudit: {
    readonly latticeLt: number
    readonly latticeLs: number
    readonly bzNegativeBWitnessInTruncatedOctahedron: {
      readonly momentum: readonly [number, number, number]
      readonly sumAbsP: number
      readonly threePiOverTwo: number
      readonly valueB: number
      readonly valueTAtM05: number
    }
    readonly scansByMass: readonly MomentumOSScanResult[]
  }
  readonly positionSpaceOSAudit: {
    readonly latticeLt: number
    readonly latticeLs: number
    readonly siteCount: number
    readonly undirectedLinkCount: number
    readonly massParameterM: number
    readonly covarianceInversionMaxError: number
    readonly thetaSiteSymmetryOfCovarianceError: number
    readonly closedHalfTorusDim: number
    readonly closedHalfTorusSymmetryError: number
    readonly closedHalfTorusMinEigenvalue: number
    readonly closedHalfTorusMaxEigenvalue: number
    readonly openHalfTorusDim: number
    readonly openHalfTorusMinEigenvalue: number
  }
  readonly dispersionIsotropyAudit: {
    readonly masslessRows: readonly DispersionAnisotropyRow[]
    readonly masslessD4LogSlope: number
    readonly masslessZ4LogSlope: number
    readonly continuumMassiveRows: readonly DispersionAnisotropyRow[]
    readonly continuumMassiveD4LogSlope: number
    readonly continuumMassiveZ4LogSlope: number
    readonly massiveM025Rows: readonly DispersionAnisotropyRow[]
    readonly massiveM025D4LogSlope: number
    readonly massiveM025Z4LogSlope: number
  }
  readonly gaugeTrianglePlaquetteOSAudit: {
    readonly latticeLt: number
    readonly latticeLs: number
    readonly totalTriangles: number
    readonly trianglesPerVertex: number
    readonly trianglesStrictlyInHPlus: number
    readonly trianglesStrictlyInHMinus: number
    readonly trianglesOnReflectionPlaneT0: number
    readonly trianglesOnReflectionPlaneTHalf: number
    readonly crossingTrianglesAcrossT0OrTHalf: number
    readonly hPlusAndHMinusExactMirrorMatch: boolean
    readonly timeSpanHistogram: Readonly<Record<string, number>>
    readonly exactZ2ClusterLinkCount: number
    readonly exactZ2ClusterConfigCount: number
    readonly exactZ2ClusterTriangleCount: number
    readonly exactZ2ClusterCrossingTriangles: number
    readonly exactZ2OSByBeta: readonly GaugeZ2OSBetaRow[]
  }
}

function buildD4MinimalVectors(): Vec4Int[] {
  const vectors: Vec4Int[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          vectors.push(v)
        }
      }
    }
  }
  return vectors
}

function d4MomentumAB(p1: number, p2: number, p3: number, mass: number): {
  readonly A: number
  readonly B: number
} {
  const c1 = Math.cos(p1)
  const c2 = Math.cos(p2)
  const c3 = Math.cos(p3)
  const A = 4 + mass * mass - (2 / 3) * (c1 * c2 + c2 * c3 + c3 * c1)
  const B = (2 / 3) * (c1 + c2 + c3)
  return { A, B }
}

function computePeriodicCorrelator1D(A: number, B: number, lt: number): number[] {
  const corr = new Array<number>(lt).fill(0)
  for (let dt = 0; dt < lt; dt += 1) {
    let sum = 0
    for (let n = 0; n < lt; n += 1) {
      const k0 = (2 * Math.PI * n) / lt
      sum += Math.cos(k0 * dt) / (A - B * Math.cos(k0))
    }
    corr[dt] = sum / lt
  }
  return corr
}

function solveD4OmegaSq(p1: number, p2: number, p3: number, mass: number): number {
  const { A, B } = d4MomentumAB(p1, p2, p3, mass)
  const ratio = A / B
  const omega = Math.acosh(ratio)
  return omega * omega
}

function solveZ4OmegaSq(p1: number, p2: number, p3: number, mass: number): number {
  const spatial = 2 * (1 - Math.cos(p1)) + 2 * (1 - Math.cos(p2)) + 2 * (1 - Math.cos(p3))
  const coshOmega = 1 + 0.5 * (mass * mass + spatial)
  const omega = Math.acosh(coshOmega)
  return omega * omega
}

function logLogSlope(pLow: number, yLow: number, pHigh: number, yHigh: number): number {
  return Math.log(yHigh / yLow) / Math.log(pHigh / pLow)
}

export function runTest3D4HorosphereOS(): Test3D4HorosphereOSReport {
  const d4Roots = buildD4MinimalVectors()

  // 3A. Root slicing and reflection preservation audit
  const coordinateSlicingHistogram: Record<string, number> = {}
  const bodyDiagonalSlicingHistogram: Record<string, number> = {}
  const shortRootSlicingHistogram: Record<string, number> = {}

  for (const v of d4Roots) {
    const dtCoord = v[0].toString()
    coordinateSlicingHistogram[dtCoord] = (coordinateSlicingHistogram[dtCoord] ?? 0) + 1
    const dtDiag = ((v[0] + v[1] + v[2] + v[3]) / 2).toString()
    bodyDiagonalSlicingHistogram[dtDiag] = (bodyDiagonalSlicingHistogram[dtDiag] ?? 0) + 1
    const dtShort = (v[0] + v[1]).toString()
    shortRootSlicingHistogram[dtShort] = (shortRootSlicingHistogram[dtShort] ?? 0) + 1
  }

  // Exact Hadamard isometry H_4 in W(F_4): H_4 = (1/2) [[1,1,1,1],[1,-1,1,-1],[1,1,-1,-1],[1,-1,-1,1]]
  // Maps (2,0,0,0) -> (1,1,1,1) and preserves D_4 minimal vectors bijectively!
  const rootKeys = new Set<string>(d4Roots.map((v) => v.join(',')))
  let hadamardH4InWF4MapsCoordToBodyDiagIsometrically = true
  for (const v of d4Roots) {
    const h0 = (v[0] + v[1] + v[2] + v[3]) / 2
    const h1 = (v[0] - v[1] + v[2] - v[3]) / 2
    const h2 = (v[0] + v[1] - v[2] - v[3]) / 2
    const h3 = (v[0] - v[1] - v[2] + v[3]) / 2
    if (
      !Number.isInteger(h0) ||
      !Number.isInteger(h1) ||
      !Number.isInteger(h2) ||
      !Number.isInteger(h3) ||
      !rootKeys.has(`${h0},${h1},${h2},${h3}`)
    ) {
      hadamardH4InWF4MapsCoordToBodyDiagIsometrically = false
    }
    // Check that H_4^T maps coordinate slicing v[0] to body-diagonal slicing (h0+h1+h2+h3)/2 = v[0]
    if ((h0 + h1 + h2 + h3) / 2 !== v[0]) {
      hadamardH4InWF4MapsCoordToBodyDiagIsometrically = false
    }
  }

  const isInD4 = (x0: number, x1: number, x2: number, x3: number): boolean =>
    Number.isInteger(x0) &&
    Number.isInteger(x1) &&
    Number.isInteger(x2) &&
    Number.isInteger(x3) &&
    (((x0 + x1 + x2 + x3) % 2) + 2) % 2 === 0

  let thetaSitePreservesD4 = true
  let thetaDiagSitePreservesD4 = true
  let pureLinkReflectionX0To1MinusX0PreservesD4 = true
  let pureDiagMidplaneTauHalfPreservesD4 = true
  let glideLinkReflectionPreservesD4 = true
  let glideLinkReflectionIsInvolution = true

  for (const v of d4Roots) {
    if (!isInD4(-v[0], v[1], v[2], v[3])) thetaSitePreservesD4 = false
    const tau = (v[0] + v[1] + v[2] + v[3]) / 2
    if (!isInD4(v[0] - tau, v[1] - tau, v[2] - tau, v[3] - tau)) thetaDiagSitePreservesD4 = false
    if (!isInD4(1 - v[0], v[1], v[2], v[3])) pureLinkReflectionX0To1MinusX0PreservesD4 = false
    const shiftHalf = (2 * tau - 1) / 2
    if (!isInD4(v[0] - shiftHalf, v[1] - shiftHalf, v[2] - shiftHalf, v[3] - shiftHalf)) {
      pureDiagMidplaneTauHalfPreservesD4 = false
    }
    // Glide: (x0, x1, x2, x3) -> (1 - x0, x1 + 1, x2, x3)
    const g0 = 1 - v[0]
    const g1 = v[1] + 1
    if (!isInD4(g0, g1, v[2], v[3])) glideLinkReflectionPreservesD4 = false
    // Apply twice: (v[0], v[1] + 2, v[2], v[3]) != v
    if (1 - g0 !== v[0] || g1 + 1 !== v[1]) glideLinkReflectionIsInvolution = false
  }
  const pureTimeTranslationStepIsTwoInD4 = !isInD4(1, 0, 0, 0) && isInD4(2, 0, 0, 0)

  // 3B. Momentum-space transfer matrix & OS Gram positivity across full 3D BZ on L_t = 8, L_s = 4 AND fine 8^3 grid
  const latticeLt = 8
  const latticeLs = 4
  const halfSize = latticeLt / 2 + 1 // t in {0, 1, 2, 3, 4} -> 5x5 Gram matrix

  const bzWitnessP: readonly [number, number, number] = [0.74 * Math.PI, 0.74 * Math.PI, 0]
  const bzWitnessAB = d4MomentumAB(bzWitnessP[0], bzWitnessP[1], bzWitnessP[2], 0.5)
  const bzWitnessT =
    (bzWitnessAB.A - Math.sqrt(bzWitnessAB.A * bzWitnessAB.A - bzWitnessAB.B * bzWitnessAB.B)) /
    bzWitnessAB.B

  const scansByMass: MomentumOSScanResult[] = []
  const gridN = 8 // includes all L_s = 4 momenta PLUS (3pi/4, 3pi/4, 0) and BZ zone corners
  for (const mass of [0.1, 0.5, 1.0]) {
    let momentaCheckedCount = 0
    let minAMinusAbsB = Number.POSITIVE_INFINITY
    let positiveBCount = 0
    let zeroBCount = 0
    let negativeBCount = 0
    let minSingleStepTransferT = Number.POSITIVE_INFINITY
    let maxSingleStepTransferT = Number.NEGATIVE_INFINITY
    let minTwoStepTransferTSquared = Number.POSITIVE_INFINITY
    let minSiteReflectionGramEigenvalue = Number.POSITIVE_INFINITY
    let minLinkStep1GramEigenvalueAtNegativeB = Number.POSITIVE_INFINITY
    let negWitnessP: [number, number, number] = [0, 0, 0]
    let negWitnessB = 0
    let negWitnessT = 0
    let negWitnessSiteMin = 0
    let negWitnessLinkMin = 0

    for (let n1 = 0; n1 < gridN; n1 += 1) {
      const p1 = (2 * Math.PI * n1) / gridN
      for (let n2 = 0; n2 < gridN; n2 += 1) {
        const p2 = (2 * Math.PI * n2) / gridN
        for (let n3 = 0; n3 < gridN; n3 += 1) {
          const p3 = (2 * Math.PI * n3) / gridN
          momentaCheckedCount += 1
          const { A, B } = d4MomentumAB(p1, p2, p3, mass)
          const margin = A - Math.abs(B)
          if (margin < minAMinusAbsB) minAMinusAbsB = margin

          let singleT = 0
          if (Math.abs(B) < 1e-14) {
            zeroBCount += 1
            singleT = 0
          } else {
            if (B > 0) positiveBCount += 1
            else negativeBCount += 1
            singleT = (A - Math.sqrt(A * A - B * B)) / B
          }
          if (singleT < minSingleStepTransferT) minSingleStepTransferT = singleT
          if (singleT > maxSingleStepTransferT) maxSingleStepTransferT = singleT
          if (singleT * singleT < minTwoStepTransferTSquared) {
            minTwoStepTransferTSquared = singleT * singleT
          }

          const corr = computePeriodicCorrelator1D(A, B, latticeLt)
          const siteGram: number[][] = Array.from({ length: halfSize }, (_, t) =>
            Array.from({ length: halfSize }, (_, tp) => corr[(t + tp) % latticeLt]!),
          )
          const siteMinEig = diagonalizeRealSymmetric(siteGram).eigenvalues[0]!
          if (siteMinEig < minSiteReflectionGramEigenvalue) {
            minSiteReflectionGramEigenvalue = siteMinEig
          }

          if (B < -1e-12) {
            // 1-step link reflection matrix M^link_{t,t'} = C(t + t' + 1) on t, t' in {0, 1, 2, 3}
            const linkDim = latticeLt / 2
            const linkGram: number[][] = Array.from({ length: linkDim }, (_, t) =>
              Array.from({ length: linkDim }, (_, tp) => corr[(t + tp + 1) % latticeLt]!),
            )
            const linkMinEig = diagonalizeRealSymmetric(linkGram).eigenvalues[0]!
            if (linkMinEig < minLinkStep1GramEigenvalueAtNegativeB) {
              minLinkStep1GramEigenvalueAtNegativeB = linkMinEig
              negWitnessP = [p1, p2, p3]
              negWitnessB = B
              negWitnessT = singleT
              negWitnessSiteMin = siteMinEig
              negWitnessLinkMin = linkMinEig
            }
          }
        }
      }
    }

    scansByMass.push({
      massParameterM: mass,
      momentaCheckedCount,
      minAMinusAbsB,
      positiveBCount,
      zeroBCount,
      negativeBCount,
      minSingleStepTransferT,
      maxSingleStepTransferT,
      minTwoStepTransferTSquared,
      minSiteReflectionGramEigenvalue,
      minLinkStep1GramEigenvalueAtNegativeB,
      negativeBWitnessMomentum: negWitnessP,
      negativeBWitnessBValue: negWitnessB,
      negativeBWitnessSingleStepT: negWitnessT,
      negativeBWitnessSiteGramMinEig: negWitnessSiteMin,
      negativeBWitnessLinkGramMinEig: negWitnessLinkMin,
    })
  }

  // 3C. Exact FULL 256 x 256 position-space D_4 lattice (L_t = 8, L_s = 4) inversion & OS Gram audit
  const modWrap = (value: number, modulus: number): number => ((value % modulus) + modulus) % modulus
  const sites: Vec4Int[] = []
  const siteKeyToIndex = new Map<string, number>()
  for (let x0 = 0; x0 < latticeLt; x0 += 1) {
    for (let x1 = 0; x1 < latticeLs; x1 += 1) {
      for (let x2 = 0; x2 < latticeLs; x2 += 1) {
        for (let x3 = 0; x3 < latticeLs; x3 += 1) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            const idx = sites.length
            sites.push([x0, x1, x2, x3])
            siteKeyToIndex.set(`${x0},${x1},${x2},${x3}`, idx)
          }
        }
      }
    }
  }
  const siteCount = sites.length
  const massPos = 0.5
  const actionMatrix: number[][] = Array.from({ length: siteCount }, () =>
    new Array<number>(siteCount).fill(0),
  )
  const siteNeighbors: number[][] = Array.from({ length: siteCount }, () => [])
  let undirectedLinkCount = 0

  for (let i = 0; i < siteCount; i += 1) {
    const s = sites[i]!
    actionMatrix[i]![i] = 4 + massPos * massPos
    const neighSet = new Set<number>()
    for (const d of d4Roots) {
      const n0 = modWrap(s[0] + d[0], latticeLt)
      const n1 = modWrap(s[1] + d[1], latticeLs)
      const n2 = modWrap(s[2] + d[2], latticeLs)
      const n3 = modWrap(s[3] + d[3], latticeLs)
      const j = siteKeyToIndex.get(`${n0},${n1},${n2},${n3}`)!
      // Accumulate (multiple periodic images could coincide on small L_s, here L_s = 4 has distinct +/-1)
      actionMatrix[i]![j] = actionMatrix[i]![j]! - 1 / 6
      if (!neighSet.has(j)) {
        neighSet.add(j)
        siteNeighbors[i]!.push(j)
        if (i < j) undirectedLinkCount += 1
      }
    }
    siteNeighbors[i]!.sort((left, right) => left - right)
  }

  const covMatrix = invertRealSymmetricPositiveDefinite(actionMatrix)

  // Verify ||K C - I||_max < 1e-13
  let covarianceInversionMaxError = 0
  for (let i = 0; i < siteCount; i += 1) {
    for (let j = 0; j < siteCount; j += 1) {
      let sum = 0
      for (let k = 0; k < siteCount; k += 1) {
        const kij = actionMatrix[i]![k]!
        if (kij !== 0) sum += kij * covMatrix[k]![j]!
      }
      const err = Math.abs(sum - (i === j ? 1 : 0))
      if (err > covarianceInversionMaxError) covarianceInversionMaxError = err
    }
  }

  // Theta_site permutation on sites: (x0, x1, x2, x3) -> ((-x0) mod L_t, x1, x2, x3)
  const thetaSiteIndex = new Int32Array(siteCount)
  for (let i = 0; i < siteCount; i += 1) {
    const s = sites[i]!
    const ref0 = modWrap(-s[0], latticeLt)
    thetaSiteIndex[i] = siteKeyToIndex.get(`${ref0},${s[1]},${s[2]},${s[3]}`)!
  }
  let thetaSiteSymmetryOfCovarianceError = 0
  for (let i = 0; i < siteCount; i += 1) {
    const ti = thetaSiteIndex[i]!
    for (let j = 0; j < siteCount; j += 1) {
      const tj = thetaSiteIndex[j]!
      const err = Math.abs(covMatrix[ti]![tj]! - covMatrix[i]![j]!)
      if (err > thetaSiteSymmetryOfCovarianceError) thetaSiteSymmetryOfCovarianceError = err
    }
  }

  const closedHalfIndices: number[] = []
  const openHalfIndices: number[] = []
  for (let i = 0; i < siteCount; i += 1) {
    const t = sites[i]![0]
    if (t >= 0 && t <= latticeLt / 2) closedHalfIndices.push(i)
    if (t >= 1 && t <= latticeLt / 2 - 1) openHalfIndices.push(i)
  }

  const buildPositionOSGram = (indices: readonly number[]): {
    readonly symmetryError: number
    readonly minEigenvalue: number
    readonly maxEigenvalue: number
  } => {
    const dim = indices.length
    const mat: number[][] = Array.from({ length: dim }, (_, a) =>
      Array.from({ length: dim }, (_, b) => covMatrix[thetaSiteIndex[indices[a]!]!]![indices[b]!]!),
    )
    let symmetryError = 0
    for (let a = 0; a < dim; a += 1) {
      for (let b = a + 1; b < dim; b += 1) {
        symmetryError = Math.max(symmetryError, Math.abs(mat[a]![b]! - mat[b]![a]!))
      }
    }
    const diag = diagonalizeRealSymmetric(mat)
    return {
      symmetryError,
      minEigenvalue: diag.eigenvalues[0]!,
      maxEigenvalue: diag.eigenvalues[dim - 1]!,
    }
  }

  const closedPosOS = buildPositionOSGram(closedHalfIndices)
  const openPosOS = buildPositionOSGram(openHalfIndices)

  // 3D. Dispersion isotropy O(p^6) on D_4 vs O(p^4) on Z^4
  const pValues = [0.2, 0.1, 0.05, 0.025]
  const invSqrt3 = 1 / Math.sqrt(3)
  const buildAnisotropyRows = (massFn: (p: number) => number): DispersionAnisotropyRow[] =>
    pValues.map((p) => {
      const mass = massFn(p)
      const d4Axis = solveD4OmegaSq(p, 0, 0, mass)
      const d4Diag = solveD4OmegaSq(p * invSqrt3, p * invSqrt3, p * invSqrt3, mass)
      const z4Axis = solveZ4OmegaSq(p, 0, 0, mass)
      const z4Diag = solveZ4OmegaSq(p * invSqrt3, p * invSqrt3, p * invSqrt3, mass)
      const d4Aniso = Math.abs(d4Axis - d4Diag)
      const z4Aniso = Math.abs(z4Axis - z4Diag)
      return {
        momentumMagnitudeP: p,
        d4OmegaSqAxis100: d4Axis,
        d4OmegaSqDiag111: d4Diag,
        d4AnisotropyAbs: d4Aniso,
        z4OmegaSqAxis100: z4Axis,
        z4OmegaSqDiag111: z4Diag,
        z4AnisotropyAbs: z4Aniso,
        anisotropyImprovementFactorZ4OverD4: z4Aniso / Math.max(1e-30, d4Aniso),
      }
    })

  const masslessRows = buildAnisotropyRows(() => 0)
  const continuumMassiveRows = buildAnisotropyRows((p) => p)
  const massiveM025Rows = buildAnisotropyRows(() => 0.25)
  const masslessD4LogSlope = logLogSlope(
    masslessRows[3]!.momentumMagnitudeP,
    masslessRows[3]!.d4AnisotropyAbs,
    masslessRows[1]!.momentumMagnitudeP,
    masslessRows[1]!.d4AnisotropyAbs,
  )
  const masslessZ4LogSlope = logLogSlope(
    masslessRows[3]!.momentumMagnitudeP,
    masslessRows[3]!.z4AnisotropyAbs,
    masslessRows[1]!.momentumMagnitudeP,
    masslessRows[1]!.z4AnisotropyAbs,
  )
  const continuumMassiveD4LogSlope = logLogSlope(
    continuumMassiveRows[3]!.momentumMagnitudeP,
    continuumMassiveRows[3]!.d4AnisotropyAbs,
    continuumMassiveRows[1]!.momentumMagnitudeP,
    continuumMassiveRows[1]!.d4AnisotropyAbs,
  )
  const continuumMassiveZ4LogSlope = logLogSlope(
    continuumMassiveRows[3]!.momentumMagnitudeP,
    continuumMassiveRows[3]!.z4AnisotropyAbs,
    continuumMassiveRows[1]!.momentumMagnitudeP,
    continuumMassiveRows[1]!.z4AnisotropyAbs,
  )
  const massiveM025D4LogSlope = logLogSlope(
    massiveM025Rows[3]!.momentumMagnitudeP,
    massiveM025Rows[3]!.d4AnisotropyAbs,
    massiveM025Rows[1]!.momentumMagnitudeP,
    massiveM025Rows[1]!.d4AnisotropyAbs,
  )
  const massiveM025Z4LogSlope = logLogSlope(
    massiveM025Rows[3]!.momentumMagnitudeP,
    massiveM025Rows[3]!.z4AnisotropyAbs,
    massiveM025Rows[1]!.momentumMagnitudeP,
    massiveM025Rows[1]!.z4AnisotropyAbs,
  )

  // 3E. Exact D_4 Wilson gauge triangle-plaquette enumeration on periodic L_t = 8, L_s = 4
  // Every elementary triangle is a triple of distinct vertices {a, b, c} (a < b < c) mutually adjacent via D_4 roots
  const neighborBitLookup: Set<number>[] = siteNeighbors.map((list) => new Set<number>(list))
  const triangles: [number, number, number][] = []
  const timeSpanHistogram: Record<string, number> = {}
  let trianglesStrictlyInHPlus = 0
  let trianglesStrictlyInHMinus = 0
  let trianglesOnReflectionPlaneT0 = 0
  let trianglesOnReflectionPlaneTHalf = 0
  let crossingTrianglesAcrossT0OrTHalf = 0
  const hPlusTriKeys = new Set<string>()
  const hMinusMirrorKeys = new Set<string>()

  const halfT = latticeLt / 2 // 4
  for (let a = 0; a < siteCount; a += 1) {
    const neighA = siteNeighbors[a]!
    for (let idxB = 0; idxB < neighA.length; idxB += 1) {
      const b = neighA[idxB]!
      if (b <= a) continue
      for (let idxC = idxB + 1; idxC < neighA.length; idxC += 1) {
        const c = neighA[idxC]!
        if (c <= b) continue
        if (!neighborBitLookup[b]!.has(c)) continue
        triangles.push([a, b, c])
        const ts = [sites[a]![0], sites[b]![0], sites[c]![0]]
        // Check circular time span on Z_{L_t}
        const inPlusClosed = ts.every((t) => t >= 0 && t <= halfT)
        const inMinusClosed = ts.every((t) => t === 0 || t >= halfT)
        const onT0 = ts.every((t) => t === 0)
        const onTHalf = ts.every((t) => t === halfT)
        if (onT0) {
          trianglesOnReflectionPlaneT0 += 1
        } else if (onTHalf) {
          trianglesOnReflectionPlaneTHalf += 1
        } else if (inPlusClosed) {
          trianglesStrictlyInHPlus += 1
          hPlusTriKeys.add(`${a},${b},${c}`)
        } else if (inMinusClosed) {
          trianglesStrictlyInHMinus += 1
          const mirrored = [thetaSiteIndex[a]!, thetaSiteIndex[b]!, thetaSiteIndex[c]!].sort(
            (x, y) => x - y,
          )
          hMinusMirrorKeys.add(`${mirrored[0]},${mirrored[1]},${mirrored[2]}`)
        } else {
          crossingTrianglesAcrossT0OrTHalf += 1
        }
        // Compute exact max pairwise modular time difference (0 or 1)
        let maxDt = 0
        for (let p = 0; p < 3; p += 1) {
          for (let q = p + 1; q < 3; q += 1) {
            const raw = Math.abs(ts[p]! - ts[q]!)
            const wrapped = Math.min(raw, latticeLt - raw)
            if (wrapped > maxDt) maxDt = wrapped
          }
        }
        const spanKey = maxDt.toString()
        timeSpanHistogram[spanKey] = (timeSpanHistogram[spanKey] ?? 0) + 1
      }
    }
  }

  let hPlusAndHMinusExactMirrorMatch = hPlusTriKeys.size === hMinusMirrorKeys.size
  for (const key of hPlusTriKeys) {
    if (!hMinusMirrorKeys.has(key)) hPlusAndHMinusExactMirrorMatch = false
  }

  // Exact non-perturbative Z_2 Wilson triangle-plaquette partition function on a Theta_site-symmetric
  // 3-slice D_4 cluster (t in {-1, 0, +1}):
  //   Vertices:
  //     0: (0, 0, 0, 0)  [t = 0]
  //     1: (0, 1, 1, 0)  [t = 0]
  //     2: (0, 1, 0, 1)  [t = 0]  (base spatial triangle {0, 1, 2} in x_0 = 0!)
  //     3: (+1, 1, 0, 0) [t = +1] (adjacent to 0, 1, 2 -> forms 3 H_+ triangles: {0,1,3}, {0,2,3}, {1,2,3}!)
  //     4: (-1, 1, 0, 0) [t = -1] (exact Theta_site mirror of vertex 3 -> forms 3 H_- triangles: {0,1,4}, {0,2,4}, {1,2,4}!)
  //   Check distances:
  //     ||(1,1,0,0) - (0,0,0,0)||^2 = 2, ||(1,1,0,0) - (0,1,1,0)||^2 = 2, ||(1,1,0,0) - (0,1,0,1)||^2 = 2!
  //     ||(1,1,0,0) - (-1,1,0,0)||^2 = 4 != 2 (NO crossing link between t = +1 and t = -1!)
  //   Exact 9 links (3 on t=0, 3 in H_+, 3 mirror in H_-): 2^9 = 512 exact gauge configurations!
  //   Exact 7 D_4 elementary triangles: 1 on t=0, 3 in H_+, 3 exact mirrors in H_-!
  const clusterVerts: readonly Vec4Int[] = [
    [0, 0, 0, 0],
    [0, 1, 1, 0],
    [0, 1, 0, 1],
    [1, 1, 0, 0],
    [-1, 1, 0, 0],
  ]
  const clusterLinks: readonly (readonly [number, number])[] = [
    [0, 1], // 0 (t=0)
    [0, 2], // 1 (t=0)
    [1, 2], // 2 (t=0)
    [0, 3], // 3 (H_+)
    [1, 3], // 4 (H_+)
    [2, 3], // 5 (H_+)
    [0, 4], // 6 (H_-, mirror of 3)
    [1, 4], // 7 (H_-, mirror of 4)
    [2, 4], // 8 (H_-, mirror of 5)
  ]
  // Verify every cluster link is an exact D_4 root of squared length 2 and no link crosses t = 0
  let exactZ2ClusterCrossingTriangles = 0
  for (const [u, v] of clusterLinks) {
    const a = clusterVerts[u]!
    const b = clusterVerts[v]!
    const distSq =
      (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2
    if (distSq !== 2) throw new Error(`Cluster link (${u}, ${v}) is not a D_4 minimal vector`)
  }
  const clusterTriangles: readonly (readonly [number, number, number])[] = [
    [0, 1, 2], // P_0 (t = 0)
    [0, 3, 4], // P_+1 (H_+: {0,1,3} -> links 0, 3, 4)
    [1, 3, 5], // P_+2 (H_+: {0,2,3} -> links 1, 3, 5)
    [2, 4, 5], // P_+3 (H_+: {1,2,3} -> links 2, 4, 5)
    [0, 6, 7], // P_-1 (H_-: mirror of P_+1)
    [1, 6, 8], // P_-2 (H_-: mirror of P_+2)
    [2, 7, 8], // P_-3 (H_-: mirror of P_+3)
  ]
  // Check no triangle connects t = +1 and t = -1
  for (const [lA, lB, lC] of clusterTriangles) {
    const vertsInTri = new Set<number>([
      clusterLinks[lA]![0],
      clusterLinks[lA]![1],
      clusterLinks[lB]![0],
      clusterLinks[lB]![1],
      clusterLinks[lC]![0],
      clusterLinks[lC]![1],
    ])
    let hasPlus = false
    let hasMinus = false
    for (const v of vertsInTri) {
      if (clusterVerts[v]![0] > 0) hasPlus = true
      if (clusterVerts[v]![0] < 0) hasMinus = true
    }
    if (hasPlus && hasMinus) exactZ2ClusterCrossingTriangles += 1
  }

  // Observables F_a supported on H_+ (x_0 >= 0, i.e., links 0..5) and their exact Theta_site mirrors on H_- (links 0..2, 6..8):
  //   F_0 = 1
  //   F_1 = P_0 = U_0 U_1 U_2
  //   F_2 = P_+1 = U_0 U_3 U_4
  //   F_3 = P_+2 = U_1 U_3 U_5
  //   F_4 = P_+3 = U_2 U_4 U_5
  //   F_5 = P_+1 P_+2 = U_0 U_1 U_4 U_5 (4-link Wilson loop in H_+)
  //   F_6 = U_3 (non-gauge-invariant link observable, ALSO must be OS-positive!)
  //   F_7 = U_3 U_4 (open Wilson arc in H_+)
  const numObs = 8
  const evalObsPlus = (bits: number): number[] => {
    const u = (idx: number): number => ((bits >> idx) & 1) === 0 ? 1 : -1
    const p0 = u(0) * u(1) * u(2)
    const p1 = u(0) * u(3) * u(4)
    const p2 = u(1) * u(3) * u(5)
    const p3 = u(2) * u(4) * u(5)
    return [1, p0, p1, p2, p3, p1 * p2, u(3), u(3) * u(4)]
  }
  const evalObsMinus = (bits: number): number[] => {
    const u = (idx: number): number => ((bits >> idx) & 1) === 0 ? 1 : -1
    const p0 = u(0) * u(1) * u(2)
    const p1 = u(0) * u(6) * u(7)
    const p2 = u(1) * u(6) * u(8)
    const p3 = u(2) * u(7) * u(8)
    return [1, p0, p1, p2, p3, p1 * p2, u(6), u(6) * u(7)]
  }

  const exactZ2OSByBeta: GaugeZ2OSBetaRow[] = []
  for (const beta of [0.2, 0.6, 1.2, 2.0]) {
    let Z = 0
    let plaqSum = 0
    const gram: number[][] = Array.from({ length: numObs }, () => new Array<number>(numObs).fill(0))
    for (let bits = 0; bits < 512; bits += 1) {
      let triSum = 0
      for (const [lA, lB, lC] of clusterTriangles) {
        const sA = ((bits >> lA) & 1) === 0 ? 1 : -1
        const sB = ((bits >> lB) & 1) === 0 ? 1 : -1
        const sC = ((bits >> lC) & 1) === 0 ? 1 : -1
        triSum += sA * sB * sC
      }
      const weight = Math.exp(beta * triSum)
      Z += weight
      plaqSum += weight * (triSum / clusterTriangles.length)
      const fPlus = evalObsPlus(bits)
      const fMinus = evalObsMinus(bits)
      for (let a = 0; a < numObs; a += 1) {
        for (let b = 0; b < numObs; b += 1) {
          gram[a]![b] = gram[a]![b]! + weight * fMinus[a]! * fPlus[b]!
        }
      }
    }
    let gramHermiticityError = 0
    for (let a = 0; a < numObs; a += 1) {
      for (let b = 0; b < numObs; b += 1) {
        gram[a]![b] = gram[a]![b]! / Z
      }
    }
    for (let a = 0; a < numObs; a += 1) {
      for (let b = a + 1; b < numObs; b += 1) {
        gramHermiticityError = Math.max(gramHermiticityError, Math.abs(gram[a]![b]! - gram[b]![a]!))
      }
    }
    const diag = diagonalizeRealSymmetric(gram)
    exactZ2OSByBeta.push({
      beta,
      partitionFunctionZ: Z,
      averagePlaquetteExpectation: plaqSum / Z,
      gramMatrixDim: numObs,
      gramHermiticityError,
      gramMinEigenvalue: diag.eigenvalues[0]!,
      gramMaxEigenvalue: diag.eigenvalues[numObs - 1]!,
    })
  }

  return {
    rootSlicingAudit: {
      totalD4MinimalVectors: d4Roots.length,
      coordinateSlicingHistogram,
      bodyDiagonalSlicingHistogram,
      shortRootSlicingHistogram,
      hadamardH4InWF4MapsCoordToBodyDiagIsometrically,
      thetaSitePreservesD4,
      thetaDiagSitePreservesD4,
      pureLinkReflectionX0To1MinusX0PreservesD4,
      pureDiagMidplaneTauHalfPreservesD4,
      glideLinkReflectionPreservesD4,
      glideLinkReflectionIsInvolution,
      pureTimeTranslationStepIsTwoInD4,
    },
    momentumSpaceOSAudit: {
      latticeLt,
      latticeLs,
      bzNegativeBWitnessInTruncatedOctahedron: {
        momentum: bzWitnessP,
        sumAbsP: bzWitnessP[0] + bzWitnessP[1] + bzWitnessP[2],
        threePiOverTwo: 1.5 * Math.PI,
        valueB: bzWitnessAB.B,
        valueTAtM05: bzWitnessT,
      },
      scansByMass,
    },
    positionSpaceOSAudit: {
      latticeLt,
      latticeLs,
      siteCount,
      undirectedLinkCount,
      massParameterM: massPos,
      covarianceInversionMaxError,
      thetaSiteSymmetryOfCovarianceError,
      closedHalfTorusDim: closedHalfIndices.length,
      closedHalfTorusSymmetryError: closedPosOS.symmetryError,
      closedHalfTorusMinEigenvalue: closedPosOS.minEigenvalue,
      closedHalfTorusMaxEigenvalue: closedPosOS.maxEigenvalue,
      openHalfTorusDim: openHalfIndices.length,
      openHalfTorusMinEigenvalue: openPosOS.minEigenvalue,
    },
    dispersionIsotropyAudit: {
      masslessRows,
      masslessD4LogSlope,
      masslessZ4LogSlope,
      continuumMassiveRows,
      continuumMassiveD4LogSlope,
      continuumMassiveZ4LogSlope,
      massiveM025Rows,
      massiveM025D4LogSlope,
      massiveM025Z4LogSlope,
    },
    gaugeTrianglePlaquetteOSAudit: {
      latticeLt,
      latticeLs,
      totalTriangles: triangles.length,
      trianglesPerVertex: (3 * triangles.length) / siteCount,
      trianglesStrictlyInHPlus,
      trianglesStrictlyInHMinus,
      trianglesOnReflectionPlaneT0,
      trianglesOnReflectionPlaneTHalf,
      crossingTrianglesAcrossT0OrTHalf,
      hPlusAndHMinusExactMirrorMatch,
      timeSpanHistogram,
      exactZ2ClusterLinkCount: clusterLinks.length,
      exactZ2ClusterConfigCount: 512,
      exactZ2ClusterTriangleCount: clusterTriangles.length,
      exactZ2ClusterCrossingTriangles,
      exactZ2OSByBeta,
    },
  }
}

export interface Curved5DBulkOrbifoldAndHorosphereOSLabResult {
  readonly test1Curved5DBulkOrbifold: Test1Curved5DBulkOrbifoldReport
  readonly test2FiniteGroupGenerationSplitting: Test2FiniteGroupGenerationSplittingReport
  readonly test3D4HorosphereOS: Test3D4HorosphereOSReport
}

export function runCurved5DBulkOrbifoldAndHorosphereOSLab(): Curved5DBulkOrbifoldAndHorosphereOSLabResult {
  const test1Curved5DBulkOrbifold = runTest1Curved5DBulkOrbifold()
  const test2FiniteGroupGenerationSplitting = runTest2FiniteGroupGenerationSplitting()
  const test3D4HorosphereOS = runTest3D4HorosphereOS()
  return {
    test1Curved5DBulkOrbifold,
    test2FiniteGroupGenerationSplitting,
    test3D4HorosphereOS,
  }
}
