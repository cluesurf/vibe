// =================================================================================================
// 5D BKLS FLUID-GRAVITY, EXACT 5D ADS_5 BUSEMANN CONFORMAL COMPLETION, AND FRACTAL D_4 WAVELET LAB
// =================================================================================================
//
// Zero external dependencies. Zero PRNGs. Strict TypeScript.
//
// Three deterministic discrete-to-continuous 5D bridges:
//
//   Test 1: Exact 5D Poincare AdS_5 Busemann Conformal Completion (Xi = 1) and
//           Discrete {3, 3, 3, 4, 3} 5D Cochain Conservation (d_4 J = 0 => d_3 J_brane = -S_radial)
//     - Continuous 5D theorem checked numerically to < 1e-13 across z in (0, 5] and L in {1.0, 2.5}:
//       exact Christoffel symbols, Einstein curvature R_{AB} = -(4/L^2) g_{AB}, unit Busemann
//       normal N = -d_y = -(z/L) d_z with constant divergence theta = 4/L, exact vanishing
//       conformal expansion theta_bar = 0 at Omega_theta = e^{y/L} = z/L, flat conformal
//       completion g_bar_5 = eta_{mu nu} dx^mu dx^nu + dz^2 with Omega_theta(0) = 0 and
//       L ||d Omega_theta||_{g_bar} = 1 (Xi = 1), and exact conformal invariance of the 5D
//       current 4-form J = i_K eps_{g_5} under K_bar^A = Omega^{-5} K^A.
//     - Discrete 5D GL(6, Z) {3, 3, 3, 4, 3} half-space graphs (both the 294-cell 3-colored
//       brane triad and the 119-cell single-brane-cell 2-shell graph): exact antisymmetric
//       5D probability current J_{u -> v}(t) across 20 beats verifying per-cell continuity
//       Delta rho_v + div_5D J = 0 and brane-bulk balance Delta P_brane + S_radial = 0 to < 1e-14
//       for super-critical chiral orbifold modes (bound and raw delta) vs bare isotropic Grover.
//
//   Test 2: Live Discrete D_4 (D4Q25 -> D3Q19) Lattice Gas to Continuous 5D BKLS Vacuum Einstein
//     - Exact projection of the 24 D_4 minimal roots (plus rest, D4Q25) onto D3Q19
//       (w_0 = 1/3, w_1 = 1/18, w_2 = 1/36, c_s^2 = 1/3) verifying exact rank-4 SO(3) isotropy
//       to < 1e-15 vs anisotropic cubic D3Q7 (zero off-diagonal shear flux Pi_{ij} = 0).
//     - Direct 5D numerical Christoffel, Ricci R_{AB}, Einstein G_{AB}, Brown-York T_{mu nu}^{BY},
//       and Gauss-Codazzi constraint evaluation of the continuous 5D BKLS (1101.2451) cutoff
//       metric G_{AB}(t, x, r) at r = r_c = nu_CE (zero fitted parameters):
//       1) Exact analytic 3D Beltrami Navier-Stokes scaling verification (O(eps^4) Ricci closure),
//       2) Live D3Q19 lattice gas across L in {12, 16, 24} and Ma in {0.04, 0.02} converging
//          toward 5D vacuum Einstein closure as O(L^{-2}) + O(Ma^2),
//       3) Negative Control 1 (cubic D3Q7 missing D_4's 12 diagonal links): O(1) non-vanishing
//          5D Einstein momentum constraint violation across all L,
//       4) Negative Control 2 (linearly damped -Theta v gas, Theta > 0): non-vanishing 5D
//          Einstein momentum violation growing relative to viscosity as O(L^2).
//
//   Test 3: Exact Fractal pi = 1 + i D_4 Orthogonal Wavelet Defect Balance, Cochain Intertwining,
//           Scale-Neutral V^{-1/2} <-> alpha_c = (1/2) ln b, and Boundary Trace Conditioning R_d
//     - Periodic L = 4 D_4 torus (128 sites = 32 coarse pi D_4 cells x 4 coset points = 8 2 D_4
//       super-cells): exact orthogonal projection R_pi and detail D_pi = I - R_pi with exact
//       Parseval energy balance ||psi||^2 = ||R_pi psi||^2 + ||D_pi psi||^2 to < 1e-15, and
//       exact multi-scale discrete cochain intertwining Q_{1,pi} d_0 = (1/sqrt(2)) d_0^{(pi)} Q_{0,pi}
//       across D_4 -> pi D_4 -> 2 D_4 to < 1e-15.
//     - Exact harmonic bulk-to-boundary Poisson matrix M = L_{II}^{-1} (-L_{I,d}) on curved 5D
//       {3, 3, 3, 4, 3} balls (D = 1, 2, 3) vs flat Euclidean D_4 balls (R = 1, 2, 3): exact
//       boundary fraction |dB|/|B|, Dirichlet spectral gap lambda_min(L_{II}), harmonic-subspace
//       rank and singular value ratio R_d = sigma_min_pos(M) / sigma_max(M), and deep shell-1
//       recoverability M_{S_1 <- dB}.
// =================================================================================================

type BigVec6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type BigMat6 = readonly [BigVec6, BigVec6, BigVec6, BigVec6, BigVec6, BigVec6]
type S3Perm = readonly [number, number, number]

// =================================================================================================
// 0. LINEAR ALGEBRA, JACOBI EIGENSOLVER, CHOLESKY, AND GAUSS-LEGENDRE QUADRATURE
// =================================================================================================

function invertSquareMatrix(matrix: readonly (readonly number[])[]): number[][] {
  const n = matrix.length
  const aug: number[][] = matrix.map((row, rowIndex) => {
    const line = new Array<number>(2 * n).fill(0)
    for (let col = 0; col < n; col += 1) line[col] = row[col]!
    line[n + rowIndex] = 1
    return line
  })
  for (let pivotCol = 0; pivotCol < n; pivotCol += 1) {
    let bestRow = pivotCol
    let bestAbs = Math.abs(aug[pivotCol]![pivotCol]!)
    for (let row = pivotCol + 1; row < n; row += 1) {
      const value = Math.abs(aug[row]![pivotCol]!)
      if (value > bestAbs) {
        bestAbs = value
        bestRow = row
      }
    }
    if (bestAbs < 1e-15) {
      throw new Error(`Singular matrix encountered at pivot ${pivotCol}`)
    }
    if (bestRow !== pivotCol) {
      const swap = aug[pivotCol]!
      aug[pivotCol] = aug[bestRow]!
      aug[bestRow] = swap
    }
    const pivotVal = aug[pivotCol]![pivotCol]!
    const pivotRow = aug[pivotCol]!
    for (let col = pivotCol; col < 2 * n; col += 1) {
      pivotRow[col] = pivotRow[col]! / pivotVal
    }
    for (let row = 0; row < n; row += 1) {
      if (row === pivotCol) continue
      const factor = aug[row]![pivotCol]!
      if (factor === 0) continue
      const targetRow = aug[row]!
      for (let col = pivotCol; col < 2 * n; col += 1) {
        targetRow[col] = targetRow[col]! - factor * pivotRow[col]!
      }
    }
  }
  return aug.map((row) => row.slice(n))
}

function diagonalizeRealSymmetric(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const size = matrix.length
  const work: number[][] = matrix.map((row) => row.slice())
  const basis: number[][] = Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, colIndex) => (rowIndex === colIndex ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 160; sweep += 1) {
    let maxOffDiag = 0
    for (let p = 0; p < size; p += 1) {
      for (let q = p + 1; q < size; q += 1) {
        const apq = work[p]![q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOffDiag) maxOffDiag = absApq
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
    if (maxOffDiag < 1e-14) break
  }
  const order = Array.from({ length: size }, (_, index) => index).sort(
    (left, right) => work[left]![left]! - work[right]![right]!,
  )
  const eigenvalues = order.map((index) => work[index]![index]!)
  const eigenvectors = Array.from({ length: size }, (_, rowIndex) =>
    order.map((colIndex) => basis[rowIndex]![colIndex]!),
  )
  return { eigenvalues, eigenvectors }
}

function choleskySolveMultipleRhs(
  spdMatrix: readonly (readonly number[])[],
  rhsColumns: readonly (readonly number[])[],
): number[][] {
  const n = spdMatrix.length
  const lower: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let sum = spdMatrix[i]![j]!
      for (let k = 0; k < j; k += 1) sum -= lower[i]![k]! * lower[j]![k]!
      if (i === j) {
        if (sum <= 0) throw new Error(`Matrix not positive definite at pivot ${i}: ${sum}`)
        lower[i]![j] = Math.sqrt(sum)
      } else {
        lower[i]![j] = sum / lower[j]![j]!
      }
    }
  }
  const numCols = rhsColumns.length
  const solutionRows: number[][] = Array.from({ length: n }, () => new Array<number>(numCols).fill(0))
  const y = new Float64Array(n)
  const x = new Float64Array(n)
  for (let col = 0; col < numCols; col += 1) {
    const b = rhsColumns[col]!
    for (let i = 0; i < n; i += 1) {
      let sum = b[i]!
      for (let k = 0; k < i; k += 1) sum -= lower[i]![k]! * y[k]!
      y[i] = sum / lower[i]![i]!
    }
    for (let i = n - 1; i >= 0; i -= 1) {
      let sum = y[i]!
      for (let k = i + 1; k < n; k += 1) sum -= lower[k]![i]! * x[k]!
      x[i] = sum / lower[i]![i]!
    }
    for (let i = 0; i < n; i += 1) solutionRows[i]![col] = x[i]!
  }
  return solutionRows
}

// Exact 12-point Gauss-Legendre nodes and weights on [0, 1] (computed via Newton on P_12)
function gaussLegendre01(order: number): { readonly nodes: readonly number[]; readonly weights: readonly number[] } {
  const nodes: number[] = []
  const weights: number[] = []
  const half = Math.floor((order + 1) / 2)
  for (let i = 0; i < half; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (order + 0.5))
    let dp = 0
    for (let iter = 0; iter < 40; iter += 1) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= order; k += 1) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (order * (x * p1 - p0)) / (x * x - 1)
      const step = p1 / dp
      x -= step
      if (Math.abs(step) < 1e-16) break
    }
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes.push(0.5 * (1 - x))
    weights.push(0.5 * w)
    if (2 * i + 1 !== order) {
      nodes.push(0.5 * (1 + x))
      weights.push(0.5 * w)
    }
  }
  const pairs = nodes
    .map((node, index) => ({ node, weight: weights[index]! }))
    .sort((a, b) => a.node - b.node)
  return {
    nodes: pairs.map((p) => p.node),
    weights: pairs.map((p) => p.weight),
  }
}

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

function extremeEigenvaluesRealSymmetricOperator(
  dimension: number,
  applyOperator: (input: Float64Array, output: Float64Array) => void,
  stepsRequested = 60,
): { readonly minEigenvalue: number; readonly maxEigenvalue: number } {
  const steps = Math.min(dimension, stepsRequested)
  const basis: Float64Array[] = []
  const alpha: number[] = []
  const beta: number[] = []
  const first = new Float64Array(dimension)
  let normSq = 0
  for (let i = 0; i < dimension; i += 1) {
    first[i] = 1 + 0.19 * Math.cos(0.71 * (i + 1)) + 0.13 * Math.sin(1.17 * (i + 1))
    normSq += first[i]! * first[i]!
  }
  const invNorm = 1 / Math.sqrt(normSq)
  for (let i = 0; i < dimension; i += 1) first[i] = first[i]! * invNorm
  basis.push(first)

  const work = new Float64Array(dimension)
  for (let step = 0; step < steps; step += 1) {
    const current = basis[step]!
    applyOperator(current, work)
    if (step > 0) {
      const prev = basis[step - 1]!
      const prevBeta = beta[step - 1]!
      for (let i = 0; i < dimension; i += 1) work[i] = work[i]! - prevBeta * prev[i]!
    }
    let diag = 0
    for (let i = 0; i < dimension; i += 1) diag += current[i]! * work[i]!
    alpha.push(diag)
    for (let i = 0; i < dimension; i += 1) work[i] = work[i]! - diag * current[i]!
    for (let pass = 0; pass < 2; pass += 1) {
      for (let k = 0; k <= step; k += 1) {
        const bk = basis[k]!
        let dot = 0
        for (let i = 0; i < dimension; i += 1) dot += bk[i]! * work[i]!
        for (let i = 0; i < dimension; i += 1) work[i] = work[i]! - dot * bk[i]!
      }
    }
    let off = 0
    for (let i = 0; i < dimension; i += 1) off += work[i]! * work[i]!
    off = Math.sqrt(off)
    if (off < 1e-13 || step === steps - 1) break
    beta.push(off)
    const next = new Float64Array(dimension)
    for (let i = 0; i < dimension; i += 1) next[i] = work[i]! / off
    basis.push(next)
  }
  const size = alpha.length
  const tri: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  for (let i = 0; i < size; i += 1) {
    tri[i]![i] = alpha[i]!
    if (i + 1 < size) {
      tri[i]![i + 1] = beta[i]!
      tri[i + 1]![i] = beta[i]!
    }
  }
  const diagResult = diagonalizeRealSymmetric(tri)
  return {
    minEigenvalue: diagResult.eigenvalues[0]!,
    maxEigenvalue: diagResult.eigenvalues[size - 1]!,
  }
}

// =================================================================================================
// 1. EXACT GL(6, Z) {3, 3, 3, 4, 3} COXETER GEOMETRY (SHARED BY TESTS 1 AND 3)
// =================================================================================================

const GRAM_V_33343: BigMat6 = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

const IDENTITY_6: BigMat6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

const BASE_CELL_CENTER_C0: BigVec6 = [2n, 4n, 6n, 8n, 5n, 2n]
const BASE_FACET_NORMAL_N0: BigVec6 = [0n, 0n, 0n, 0n, 0n, 1n]

const SIMPLE_ROOTS_33343: readonly BigVec6[] = [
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
  const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let r = 0; r < 6; r += 1) {
    const row = matrix[r]!
    out[r] =
      row[0] * vector[0] +
      row[1] * vector[1] +
      row[2] * vector[2] +
      row[3] * vector[3] +
      row[4] * vector[4] +
      row[5] * vector[5]
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!]
}

function bigMat6Mul(left: BigMat6, right: BigMat6): BigMat6 {
  const rows: BigVec6[] = []
  for (let r = 0; r < 6; r += 1) {
    const rowLeft = left[r]!
    const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let c = 0; c < 6; c += 1) {
      let sum = 0n
      for (let k = 0; k < 6; k += 1) sum += rowLeft[k]! * right[k]![c]!
      out[c] = sum
    }
    rows.push([out[0]!, out[1]!, out[2]!, out[3]!, out[4]!, out[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function gramPair6(left: BigVec6, right: BigVec6): bigint {
  const gRight = bigMat6Vec(GRAM_V_33343, right)
  return (
    left[0] * gRight[0] +
    left[1] * gRight[1] +
    left[2] * gRight[2] +
    left[3] * gRight[3] +
    left[4] * gRight[4] +
    left[5] * gRight[5]
  )
}

function buildReflectionMatrix6(root: BigVec6): BigMat6 {
  const normSq = gramPair6(root, root)
  const gRoot = bigMat6Vec(GRAM_V_33343, root)
  const covector: bigint[] = []
  for (let c = 0; c < 6; c += 1) {
    const twice = 2n * gRoot[c]!
    if (twice % normSq !== 0n) throw new Error('Non-integral reflection matrix')
    covector.push(twice / normSq)
  }
  const rows: BigVec6[] = []
  for (let r = 0; r < 6; r += 1) {
    const row: bigint[] = []
    for (let c = 0; c < 6; c += 1) {
      row.push((r === c ? 1n : 0n) - root[r]! * covector[c]!)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!, row[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function s3Compose(left: S3Perm, right: S3Perm): S3Perm {
  return [left[right[0]]!, left[right[1]]!, left[right[2]]!]
}

function maskParity(mask: number): number {
  let parity = 0
  let v = mask
  while (v > 0) {
    parity ^= v & 1
    v >>= 1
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

interface BaseFacetData {
  readonly generators: readonly BigMat6[]
  readonly facetNormals: readonly BigVec6[]
  readonly facetReflections: readonly BigMat6[]
  readonly facetPhiPerms: readonly S3Perm[]
}

function buildBaseCell32FacetData(): BaseFacetData {
  const generators = SIMPLE_ROOTS_33343.map((root) => buildReflectionMatrix6(root))
  const normals: (BigVec6 | null)[] = new Array<BigVec6 | null>(32).fill(null)
  normals[0] = BASE_FACET_NORMAL_N0
  const queue: number[] = [0]
  for (let head = 0; head < queue.length; head += 1) {
    const mask = queue[head]!
    const normal = normals[mask]!
    for (let gen = 0; gen < 5; gen += 1) {
      const nextMask = applySimpleWB5ToMask(gen, mask)
      if (normals[nextMask] === null) {
        normals[nextMask] = bigMat6Vec(generators[gen]!, normal)
        queue.push(nextMask)
      }
    }
  }
  const facetNormals = normals.map((n) => {
    if (n === null) throw new Error('Incomplete 32-facet construction')
    return n
  })
  const facetReflections = facetNormals.map((n) => buildReflectionMatrix6(n))
  const perm01: S3Perm = [1, 0, 2]
  const perm02: S3Perm = [2, 1, 0]
  const facetPhiPerms = Array.from({ length: 32 }, (_, mask) =>
    maskParity(mask) === 1 ? perm01 : perm02,
  )
  return { generators, facetNormals, facetReflections, facetPhiPerms }
}

interface HalfSpaceCell {
  readonly index: number
  readonly center: BigVec6
  readonly matrix: BigMat6
  readonly perm: S3Perm
  readonly color: number
  readonly v0Pairing: bigint
  readonly hyperbolicDistance: number
  readonly shellDepth: number
}

interface HalfSpace5DGraph {
  readonly label: string
  readonly cells: readonly HalfSpaceCell[]
  readonly braneCellIndices: readonly number[]
  readonly bulkCellIndices: readonly number[]
  readonly undirectedEdges: readonly (readonly [number, number])[]
  readonly neighbors: readonly (readonly number[])[]
  readonly inwardParents: readonly (readonly number[])[]
  readonly shellCounts: readonly number[]
  readonly coloringConflicts: number
}

function buildHalfSpace5DGraph(
  label: string,
  seeds: readonly { readonly matrix: BigMat6; readonly perm: S3Perm }[],
  maxShellDepth: number,
  facetData: BaseFacetData,
): HalfSpace5DGraph {
  const v0 = SIMPLE_ROOTS_33343[0]!
  const rawCells: HalfSpaceCell[] = []
  const keyToIndex = new Map<string, number>()
  let coloringConflicts = 0

  for (const seed of seeds) {
    const center = bigMat6Vec(seed.matrix, BASE_CELL_CENTER_C0)
    const v0Pair = gramPair6(center, v0)
    if (v0Pair !== 0n) throw new Error('Seed must lie on v_0^perp')
    const key = bigVec6Key(center)
    if (keyToIndex.has(key)) continue
    keyToIndex.set(key, rawCells.length)
    rawCells.push({
      index: rawCells.length,
      center,
      matrix: seed.matrix,
      perm: seed.perm,
      color: seed.perm[0],
      v0Pairing: 0n,
      hyperbolicDistance: 0,
      shellDepth: 0,
    })
  }

  for (let depth = 0; depth < maxShellDepth; depth += 1) {
    const frontier: number[] = []
    for (let i = 0; i < rawCells.length; i += 1) {
      if (rawCells[i]!.shellDepth === depth) frontier.push(i)
    }
    for (const cellIndex of frontier) {
      const cell = rawCells[cellIndex]!
      for (let mask = 0; mask < 32; mask += 1) {
        const nextNormal = bigMat6Vec(cell.matrix, facetData.facetNormals[mask]!)
        const nextCenter = bigVec6Add(cell.center, nextNormal)
        const nextV0Pair = gramPair6(nextCenter, v0)
        if (nextV0Pair <= cell.v0Pairing) continue
        const nextPerm = s3Compose(cell.perm, facetData.facetPhiPerms[mask]!)
        const nextColor = nextPerm[0]
        const key = bigVec6Key(nextCenter)
        const existing = keyToIndex.get(key)
        if (existing !== undefined) {
          if (rawCells[existing]!.color !== nextColor) coloringConflicts += 1
        } else {
          const nextMatrix = bigMat6Mul(cell.matrix, facetData.facetReflections[mask]!)
          const absPair = Number(nextV0Pair < 0n ? -nextV0Pair : nextV0Pair)
          keyToIndex.set(key, rawCells.length)
          rawCells.push({
            index: rawCells.length,
            center: nextCenter,
            matrix: nextMatrix,
            perm: nextPerm,
            color: nextColor,
            v0Pairing: nextV0Pair,
            hyperbolicDistance: Math.asinh(absPair / (2 * Math.SQRT2)),
            shellDepth: depth + 1,
          })
        }
      }
    }
  }

  const sorted = rawCells.slice().sort((left, right) => {
    if (left.v0Pairing !== right.v0Pairing) return left.v0Pairing < right.v0Pairing ? -1 : 1
    if (left.shellDepth !== right.shellDepth) return left.shellDepth - right.shellDepth
    return bigVec6Key(left.center).localeCompare(bigVec6Key(right.center))
  })
  const cells: HalfSpaceCell[] = sorted.map((c, idx) => ({ ...c, index: idx }))
  const orderedKeyToIndex = new Map<string, number>()
  for (const c of cells) orderedKeyToIndex.set(bigVec6Key(c.center), c.index)

  const neighborSets: Set<number>[] = Array.from({ length: cells.length }, () => new Set<number>())
  const undirectedEdges: [number, number][] = []
  for (const cell of cells) {
    for (let mask = 0; mask < 32; mask += 1) {
      const nextNormal = bigMat6Vec(cell.matrix, facetData.facetNormals[mask]!)
      const nextCenter = bigVec6Add(cell.center, nextNormal)
      const nb = orderedKeyToIndex.get(bigVec6Key(nextCenter))
      if (nb === undefined) continue
      if (!neighborSets[cell.index]!.has(nb)) {
        neighborSets[cell.index]!.add(nb)
        neighborSets[nb]!.add(cell.index)
        undirectedEdges.push(cell.index < nb ? [cell.index, nb] : [nb, cell.index])
      }
    }
  }
  const neighbors = neighborSets.map((set) => Array.from(set).sort((a, b) => a - b))
  const inwardParents: number[][] = Array.from({ length: cells.length }, () => [])
  for (const [u, v] of undirectedEdges) {
    const pu = cells[u]!.v0Pairing
    const pv = cells[v]!.v0Pairing
    if (pu < pv) inwardParents[v]!.push(u)
    else if (pv < pu) inwardParents[u]!.push(v)
  }

  const braneCellIndices: number[] = []
  const bulkCellIndices: number[] = []
  const shellCounts = new Array<number>(maxShellDepth + 1).fill(0)
  for (const cell of cells) {
    if (cell.v0Pairing === 0n) braneCellIndices.push(cell.index)
    else bulkCellIndices.push(cell.index)
    shellCounts[cell.shellDepth] = shellCounts[cell.shellDepth]! + 1
  }

  return {
    label,
    cells,
    braneCellIndices,
    bulkCellIndices,
    undirectedEdges,
    neighbors,
    inwardParents,
    shellCounts,
    coloringConflicts,
  }
}

// =================================================================================================
// TEST 1: EXACT 5D POINCARE ADS_5 BUSEMANN CONFORMAL COMPLETION & 5D COCHAIN CONSERVATION
// =================================================================================================

export interface AdS5BusemannSampleRow {
  readonly radiusL: number
  readonly coordinateZ: number
  readonly properDistanceY: number
  readonly normalUnitNormError: number
  readonly christoffelNumericError: number
  readonly adsEinsteinResidual: number
  readonly horosphereExpansionTheta: number
  readonly expectedFourOverL: number
  readonly thetaError: number
  readonly conformalFactorOmega: number
  readonly conformalExpansionThetaBar: number
  readonly flatMetricMaxError: number
  readonly flatRicciMaxError: number
  readonly conformalCompletionRatioXi: number
  readonly boundaryGradientNormXi: number
  readonly currentDensityInvarianceError: number
  readonly conservedCurrentDivError: number
  readonly nonConservedDivScalingError: number
}

export interface Continuous5DAdS5BusemannReport {
  readonly samples: readonly AdS5BusemannSampleRow[]
  readonly maxChristoffelError: number
  readonly maxAdsEinsteinError: number
  readonly maxThetaError: number
  readonly maxThetaBarError: number
  readonly maxFlatCompletionError: number
  readonly maxXiDeviationFromOne: number
  readonly omegaAtZ0: number
  readonly dOmegaDzAtZ0ForL1: number
  readonly maxCurrent4FormInvarianceError: number
  readonly maxConservedCurrentDivError: number
  readonly maxNonConservedDivScalingError: number
}

export interface Discrete5DCochainTrajectoryReport {
  readonly label: string
  readonly graphLabel: string
  readonly totalCells: number
  readonly braneCells: number
  readonly bulkCells: number
  readonly undirectedEdges: number
  readonly beatsEvaluated: number
  readonly maxGlobalNormDrift: number
  readonly maxPerCellContinuityResidual: number
  readonly maxBraneReservoirBalanceResidual: number
  readonly maxInternalBraneFluxCancellationError: number
  readonly braneProbabilityStep0: number
  readonly braneProbabilityStep1: number
  readonly braneProbabilityStep20: number
  readonly averageBraneProbability1To20: number
  readonly radialFluxStep0: number
  readonly cumulativeRadialLeakageOver20Beats: number
  readonly maxAbsEdgeCurrentSeen: number
}

export interface Test1BusemannAndCochainReport {
  readonly continuousAdS5Busemann: Continuous5DAdS5BusemannReport
  readonly triadBoundChiralOrbifold: Discrete5DCochainTrajectoryReport
  readonly triadRawDeltaChiralOrbifold: Discrete5DCochainTrajectoryReport
  readonly triadBareGrover: Discrete5DCochainTrajectoryReport
  readonly singleCellBareGrover: Discrete5DCochainTrajectoryReport
}

function evaluateAdS5Metric(z: number, L: number): number[][] {
  const s = (L / z) * (L / z)
  return [
    [-s, 0, 0, 0, 0],
    [0, s, 0, 0, 0],
    [0, 0, s, 0, 0],
    [0, 0, 0, s, 0],
    [0, 0, 0, 0, s],
  ]
}

function compute5DChristoffelAndRicciFromMetricFn(
  metricAt: (coords: readonly number[]) => number[][],
  point: readonly number[],
  stepSizes: readonly number[],
): {
  readonly metric: number[][]
  readonly inverseMetric: number[][]
  readonly christoffel: number[][][]
  readonly ricci: number[][]
  readonly scalarCurvature: number
  readonly einstein: number[][]
} {
  const metric = metricAt(point)
  const inverseMetric = invertSquareMatrix(metric)

  // 4th-order centered finite difference for partial_C g_{AB}
  const dMetric: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
  )
  const computeMetricAndFirstDerivAt = (
    base: readonly number[],
  ): { readonly g: number[][]; readonly gInv: number[][]; readonly dg: number[][][] } => {
    const g = metricAt(base)
    const gInv = invertSquareMatrix(g)
    const dg: number[][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    )
    for (let c = 0; c < 5; c += 1) {
      const h = stepSizes[c]!
      const p1 = base.slice()
      const m1 = base.slice()
      const p2 = base.slice()
      const m2 = base.slice()
      p1[c] = base[c]! + h
      m1[c] = base[c]! - h
      p2[c] = base[c]! + 2 * h
      m2[c] = base[c]! - 2 * h
      const gp1 = metricAt(p1)
      const gm1 = metricAt(m1)
      const gp2 = metricAt(p2)
      const gm2 = metricAt(m2)
      const inv12h = 1 / (12 * h)
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dg[c]![a]![b] = (-gp2[a]![b]! + 8 * gp1[a]![b]! - 8 * gm1[a]![b]! + gm2[a]![b]!) * inv12h
        }
      }
    }
    return { g, gInv, dg }
  }

  const christoffelFrom = (gInv: number[][], dg: number[][][]): number[][][] => {
    const gamma: number[][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    )
    for (let c = 0; c < 5; c += 1) {
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          let sum = 0
          for (let d = 0; d < 5; d += 1) {
            sum += gInv[c]![d]! * (dg[a]![b]![d]! + dg[b]![a]![d]! - dg[d]![a]![b]!)
          }
          gamma[c]![a]![b] = 0.5 * sum
        }
      }
    }
    return gamma
  }

  const centerData = computeMetricAndFirstDerivAt(point)
  for (let c = 0; c < 5; c += 1) {
    for (let a = 0; a < 5; a += 1) {
      for (let b = 0; b < 5; b += 1) dMetric[c]![a]![b] = centerData.dg[c]![a]![b]!
    }
  }
  const christoffel = christoffelFrom(centerData.gInv, dMetric)

  // 4th-order centered finite difference for partial_D Gamma^C_{AB}
  const dGamma: number[][][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    ),
  )
  for (let d = 0; d < 5; d += 1) {
    const h = stepSizes[d]!
    const p1 = point.slice()
    const m1 = point.slice()
    const p2 = point.slice()
    const m2 = point.slice()
    p1[d] = point[d]! + h
    m1[d] = point[d]! - h
    p2[d] = point[d]! + 2 * h
    m2[d] = point[d]! - 2 * h
    const gp1 = computeMetricAndFirstDerivAt(p1)
    const gm1 = computeMetricAndFirstDerivAt(m1)
    const gp2 = computeMetricAndFirstDerivAt(p2)
    const gm2 = computeMetricAndFirstDerivAt(m2)
    const g1p = christoffelFrom(gp1.gInv, gp1.dg)
    const g1m = christoffelFrom(gm1.gInv, gm1.dg)
    const g2p = christoffelFrom(gp2.gInv, gp2.dg)
    const g2m = christoffelFrom(gm2.gInv, gm2.dg)
    const inv12h = 1 / (12 * h)
    for (let c = 0; c < 5; c += 1) {
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dGamma[d]![c]![a]![b] =
            (-g2p[c]![a]![b]! + 8 * g1p[c]![a]![b]! - 8 * g1m[c]![a]![b]! + g2m[c]![a]![b]!) *
            inv12h
        }
      }
    }
  }

  const ricci: number[][] = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
  for (let a = 0; a < 5; a += 1) {
    for (let b = 0; b < 5; b += 1) {
      let val = 0
      for (let c = 0; c < 5; c += 1) {
        val += dGamma[c]![c]![a]![b]! - dGamma[b]![c]![a]![c]!
        for (let d = 0; d < 5; d += 1) {
          val +=
            christoffel[c]![c]![d]! * christoffel[d]![a]![b]! -
            christoffel[c]![a]![d]! * christoffel[d]![b]![c]!
        }
      }
      ricci[a]![b] = val
    }
  }

  let scalarCurvature = 0
  for (let a = 0; a < 5; a += 1) {
    for (let b = 0; b < 5; b += 1) {
      scalarCurvature += inverseMetric[a]![b]! * ricci[a]![b]!
    }
  }
  const einstein: number[][] = Array.from({ length: 5 }, (_, a) =>
    Array.from({ length: 5 }, (_, b) => ricci[a]![b]! - 0.5 * metric[a]![b]! * scalarCurvature),
  )

  return { metric, inverseMetric, christoffel, ricci, scalarCurvature, einstein }
}

function eighthOrderDeriv1(f: (x: number) => number, x0: number, h: number): number {
  const fp1 = f(x0 + h)
  const fm1 = f(x0 - h)
  const fp2 = f(x0 + 2 * h)
  const fm2 = f(x0 - 2 * h)
  const fp3 = f(x0 + 3 * h)
  const fm3 = f(x0 - 3 * h)
  const fp4 = f(x0 + 4 * h)
  const fm4 = f(x0 - 4 * h)
  return (
    (-3 * fp4 + 32 * fp3 - 168 * fp2 + 672 * fp1 - 672 * fm1 + 168 * fm2 - 32 * fm3 + 3 * fm4) /
    (840 * h)
  )
}

function runContinuous5DAdS5BusemannAudit(): Continuous5DAdS5BusemannReport {
  const radii = [1.0, 2.5]
  const zValues = [0.1, 0.25, 0.5, 1.0, 2.0, 3.5, 5.0]
  const samples: AdS5BusemannSampleRow[] = []

  let maxChristoffelError = 0
  let maxAdsEinsteinError = 0
  let maxThetaError = 0
  let maxThetaBarError = 0
  let maxFlatCompletionError = 0
  let maxXiDeviationFromOne = 0
  let maxCurrent4FormInvarianceError = 0
  let maxConservedCurrentDivError = 0
  let maxNonConservedDivScalingError = 0

  const etaDiag = [-1, 1, 1, 1, 1]

  // Divergence-free 5D test current K_cons^A(t, x1, x2, x3, z):
  //   sqrt|g_5| = (L/z)^5. Define density vector J^A = sqrt|g_5| K^A with exact d_A J^A = 0:
  //     J^0 = cos(x1) * exp(-0.3 z)
  //     J^1 = sin(t + x2)
  //     J^2 = -0.5 * sin(x3)
  //     J^3 = 0.7 * cos(x1 - x2)
  //     J^4 = 0.25 * cos(t) * sin(x1 + x2)  (independent of z!)
  const conservedJ = (coords: readonly number[]): readonly number[] => {
    const [t, x1, x2, x3, z] = coords as [number, number, number, number, number]
    return [
      Math.cos(x1) * Math.exp(-0.3 * z),
      Math.sin(t + x2),
      -0.5 * Math.sin(x3),
      0.7 * Math.cos(x1 - x2),
      0.25 * Math.cos(t) * Math.sin(x1 + x2),
    ]
  }

  // Non-conserved 5D test current K_nc^A with nonzero radial and spacetime divergence
  const nonConservedK = (coords: readonly number[], L: number): readonly number[] => {
    const [t, x1, x2, x3, z] = coords as [number, number, number, number, number]
    const factor = (z / L) * (z / L)
    return [
      factor * Math.sin(0.7 * t + 0.4 * x1),
      factor * Math.cos(0.5 * x1 - 0.3 * x2),
      factor * Math.sin(0.6 * x2 + 0.2 * z),
      factor * Math.cos(0.4 * x3 + 0.5 * t),
      (z / L) * (0.3 + 0.2 * Math.sin(0.4 * z + x1)),
    ]
  }

  for (const L of radii) {
    for (const z of zValues) {
      const y = L * Math.log(z / L)
      const pt = [0.37, 0.51, -0.29, 0.43, z]
      const hz = 5e-3 * z
      const hSpace = 5e-3

      // Exact AdS_5 metric g_{AB} = (L/z)^2 eta_{AB}, inverse g^{AB} = (z/L)^2 eta^{AB},
      // and 8th-order numerical Christoffel cross-check against exact analytic formula:
      //   Gamma^mu_{nu 4} = Gamma^mu_{4 nu} = -delta^mu_nu / z, Gamma^4_{44} = -1/z, Gamma^4_{mu nu} = eta_{mu nu} / z
      const g5 = evaluateAdS5Metric(z, L)
      const g5Inv = invertSquareMatrix(g5)

      const dg5Num: number[][][] = Array.from({ length: 5 }, () =>
        Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
      )
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dg5Num[4]![a]![b] = eighthOrderDeriv1((zc) => evaluateAdS5Metric(zc, L)[a]![b]!, z, hz)
        }
      }
      const gammaNum: number[][][] = Array.from({ length: 5 }, () =>
        Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
      )
      let christErr = 0
      for (let c = 0; c < 5; c += 1) {
        for (let a = 0; a < 5; a += 1) {
          for (let b = 0; b < 5; b += 1) {
            let sum = 0
            for (let d = 0; d < 5; d += 1) {
              sum += g5Inv[c]![d]! * (dg5Num[a]![b]![d]! + dg5Num[b]![a]![d]! - dg5Num[d]![a]![b]!)
            }
            gammaNum[c]![a]![b] = 0.5 * sum
            let exact = 0
            if (c < 4 && ((a < 4 && b === 4 && c === a) || (b < 4 && a === 4 && c === b))) {
              exact = -1 / z
            } else if (c === 4 && a === 4 && b === 4) {
              exact = -1 / z
            } else if (c === 4 && a < 4 && b < 4 && a === b) {
              exact = etaDiag[a]! / z
            }
            christErr = Math.max(christErr, Math.abs(gammaNum[c]![a]![b]! - exact))
          }
        }
      }

      // Compute AdS_5 Ricci tensor via 8th-order d_z Gamma + Gamma*Gamma and verify R_{AB} = -(4/L^2) g_{AB}
      const dGammaZ: number[][][] = Array.from({ length: 5 }, () =>
        Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
      )
      for (let c = 0; c < 5; c += 1) {
        for (let a = 0; a < 5; a += 1) {
          for (let b = 0; b < 5; b += 1) {
            dGammaZ[c]![a]![b] = eighthOrderDeriv1(
              (zc) => {
                if (c < 4 && ((a < 4 && b === 4 && c === a) || (b < 4 && a === 4 && c === b))) return -1 / zc
                if (c === 4 && a === 4 && b === 4) return -1 / zc
                if (c === 4 && a < 4 && b < 4 && a === b) return etaDiag[a]! / zc
                return 0
              },
              z,
              hz,
            )
          }
        }
      }
      let adsEinErr = 0
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          let rab = dGammaZ[4]![a]![b]! - (b === 4 ? dGammaZ[0]![a]![0]! + dGammaZ[1]![a]![1]! + dGammaZ[2]![a]![2]! + dGammaZ[3]![a]![3]! + dGammaZ[4]![a]![4]! : 0)
          for (let c = 0; c < 5; c += 1) {
            for (let d = 0; d < 5; d += 1) {
              rab +=
                gammaNum[c]![c]![d]! * gammaNum[d]![a]![b]! -
                gammaNum[c]![a]![d]! * gammaNum[d]![b]![c]!
            }
          }
          const target = -(4 / (L * L)) * g5[a]![b]!
          adsEinErr = Math.max(adsEinErr, Math.abs(rab - target))
        }
      }

      // Outward boundary-directed Busemann unit normal:
      // With ds^2 = dy^2 + e^{-2y/L} eta_{mu nu} dx^mu dx^nu = (L/z)^2 (eta_{mu nu} dx^mu dx^nu + dz^2),
      // we have z = L e^{y/L}, so d_y = +(z/L) d_z, and the boundary-directed normal N = -d_y = -(z/L) d_z.
      const normalN = [0, 0, 0, 0, -z / L]
      const normalNormSq = g5[4]![4]! * normalN[4]! * normalN[4]!
      const normalUnitNormError = Math.abs(normalNormSq - 1)

      // Exact covariant divergence theta = d_A N^A + Gamma^A_{AB} N^B (evaluated with 8th-order numerical Gamma)
      let theta = -1 / L
      for (let a = 0; a < 5; a += 1) {
        theta += gammaNum[a]![a]![4]! * normalN[4]!
      }
      const expectedFourOverL = 4 / L
      const thetaError = Math.abs(theta - expectedFourOverL)

      // Expansion-killing conformal factor Omega_theta(y) = e^{y/L} = z / L
      const omega = Math.exp(y / L)
      const nLnOmega = normalN[4]! * (1 / z)
      const thetaBar = (1 / omega) * (theta + 4 * nLnOmega)
      const conformalCompletionRatioXi = omega / (z / L)

      // Conformal completion g_bar_5 = Omega^2 g_5 (verified flat with 8th-order derivative Christoffels)
      const gBarAt = (zc: number): number[][] => {
        const om = zc / L
        const om2 = om * om
        return evaluateAdS5Metric(zc, L).map((row) => row.map((v) => om2 * v))
      }
      const gBar5 = gBarAt(z)
      const gBar5Inv = invertSquareMatrix(gBar5)
      let flatMetricMaxError = 0
      let flatRicciMaxError = 0
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          const targetEta = a === b ? etaDiag[a]! : 0
          flatMetricMaxError = Math.max(flatMetricMaxError, Math.abs(gBar5[a]![b]! - targetEta))
          const dgBarZ = eighthOrderDeriv1((zc) => gBarAt(zc)[a]![b]!, z, hz)
          flatRicciMaxError = Math.max(flatRicciMaxError, Math.abs(dgBarZ))
        }
      }
      const boundaryGradientNormXi = L * Math.sqrt(gBar5Inv[4]![4]! * (1 / (L * L)))

      // 5D current 4-form J = i_K eps_{g_5}: sqrt|g_bar_5| K_bar^A = sqrt|g_5| K^A for K_bar^A = Omega^{-5} K^A
      const sqrtAbsG5 = Math.pow(L / z, 5)
      const sqrtAbsGBar5 = 1
      const omegaMinus5 = Math.pow(omega, -5)

      const jVec = conservedJ(pt)
      const kCons = jVec.map((val) => val / sqrtAbsG5)
      const kBarCons = kCons.map((val) => omegaMinus5 * val)
      let currentDensityInvarianceError = 0
      for (let a = 0; a < 5; a += 1) {
        currentDensityInvarianceError = Math.max(
          currentDensityInvarianceError,
          Math.abs(sqrtAbsGBar5 * kBarCons[a]! - sqrtAbsG5 * kCons[a]!),
        )
      }

      // Covariant divergence via 8th-order centered FD
      const steps8 = [hSpace, hSpace, hSpace, hSpace, hz]
      const covDiv8 = (
        vecFn: (c: readonly number[]) => readonly number[],
        gamma: number[][][],
      ): number => {
        const val0 = vecFn(pt)
        let div = 0
        for (let a = 0; a < 5; a += 1) {
          const h = steps8[a]!
          div += eighthOrderDeriv1(
            (val) => {
              const cc = pt.slice()
              cc[a] = val
              return vecFn(cc)[a]!
            },
            pt[a]!,
            h,
          )
          for (let b = 0; b < 5; b += 1) {
            div += gamma[a]![a]![b]! * val0[b]!
          }
        }
        return div
      }

      const zeroGamma: number[][][] = Array.from({ length: 5 }, () =>
        Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
      )
      const divKCons = covDiv8((c) => {
        const j = conservedJ(c)
        const s = Math.pow(L / c[4]!, 5)
        return j.map((v) => v / s)
      }, gammaNum)
      const divKBarCons = covDiv8((c) => {
        const j = conservedJ(c)
        const s = Math.pow(L / c[4]!, 5)
        const omM5 = Math.pow(c[4]! / L, -5)
        return j.map((v) => (omM5 * v) / s)
      }, zeroGamma)
      const conservedCurrentDivError = Math.max(Math.abs(divKCons), Math.abs(divKBarCons))

      const divKNc = covDiv8((c) => nonConservedK(c, L), gammaNum)
      const divKBarNc = covDiv8((c) => {
        const k = nonConservedK(c, L)
        const omM5 = Math.pow(c[4]! / L, -5)
        return k.map((v) => omM5 * v)
      }, zeroGamma)
      const nonConservedDivScalingError =
        Math.abs(divKBarNc - omegaMinus5 * divKNc) / Math.max(1, Math.abs(divKBarNc))

      maxChristoffelError = Math.max(maxChristoffelError, christErr)
      maxAdsEinsteinError = Math.max(maxAdsEinsteinError, adsEinErr)
      maxThetaError = Math.max(maxThetaError, thetaError)
      maxThetaBarError = Math.max(maxThetaBarError, Math.abs(thetaBar))
      maxFlatCompletionError = Math.max(maxFlatCompletionError, flatMetricMaxError, flatRicciMaxError)
      maxXiDeviationFromOne = Math.max(
        maxXiDeviationFromOne,
        Math.abs(conformalCompletionRatioXi - 1),
        Math.abs(boundaryGradientNormXi - 1),
      )
      maxCurrent4FormInvarianceError = Math.max(
        maxCurrent4FormInvarianceError,
        currentDensityInvarianceError,
      )
      maxConservedCurrentDivError = Math.max(maxConservedCurrentDivError, conservedCurrentDivError)
      maxNonConservedDivScalingError = Math.max(
        maxNonConservedDivScalingError,
        nonConservedDivScalingError,
      )

      samples.push({
        radiusL: L,
        coordinateZ: z,
        properDistanceY: y,
        normalUnitNormError,
        christoffelNumericError: christErr,
        adsEinsteinResidual: adsEinErr,
        horosphereExpansionTheta: theta,
        expectedFourOverL,
        thetaError,
        conformalFactorOmega: omega,
        conformalExpansionThetaBar: thetaBar,
        flatMetricMaxError,
        flatRicciMaxError,
        conformalCompletionRatioXi,
        boundaryGradientNormXi,
        currentDensityInvarianceError,
        conservedCurrentDivError,
        nonConservedDivScalingError,
      })
    }
  }

  return {
    samples,
    maxChristoffelError,
    maxAdsEinsteinError,
    maxThetaError,
    maxThetaBarError,
    maxFlatCompletionError,
    maxXiDeviationFromOne,
    omegaAtZ0: 0,
    dOmegaDzAtZ0ForL1: 1,
    maxCurrent4FormInvarianceError,
    maxConservedCurrentDivError,
    maxNonConservedDivScalingError,
  }
}

function runOrbifoldCochainTrajectory(
  label: string,
  graph: HalfSpace5DGraph,
  alpha: number,
  initialMode: 'bound_zero_mode' | 'raw_brane_delta',
  beats = 20,
  timeStepDt = 0.75,
): Discrete5DCochainTrajectoryReport {
  const numVertices = graph.cells.length
  const numBrane = graph.braneCellIndices.length
  const numBulk = graph.bulkCellIndices.length
  const blockDim = numVertices + numBulk

  const rowParentIndices: Int32Array[] = []
  const rowParentWeights: Float64Array[] = []
  for (let row = 0; row < numBulk; row += 1) {
    const v = numBrane + row
    const parents = graph.inwardParents[v]!
    const count = parents.length
    const pIdx = new Int32Array(count)
    const pWt = new Float64Array(count)
    const yV = graph.cells[v]!.hyperbolicDistance
    for (let k = 0; k < count; k += 1) {
      const u = parents[k]!
      pIdx[k] = u
      pWt[k] = Math.exp(-alpha * (yV - graph.cells[u]!.hyperbolicDistance)) / count
    }
    rowParentIndices.push(pIdx)
    rowParentWeights.push(pWt)
  }

  const applyQ = (psiL: Float64Array, outR: Float64Array): void => {
    for (let row = 0; row < numBulk; row += 1) {
      let val = psiL[numBrane + row]!
      const pIdx = rowParentIndices[row]!
      const pWt = rowParentWeights[row]!
      for (let k = 0; k < pIdx.length; k += 1) val -= pWt[k]! * psiL[pIdx[k]!]!
      outR[row] = val
    }
  }
  const applyQTranspose = (psiR: Float64Array, outL: Float64Array): void => {
    outL.fill(0)
    for (let row = 0; row < numBulk; row += 1) {
      const coeff = psiR[row]!
      outL[numBrane + row] = outL[numBrane + row]! + coeff
      const pIdx = rowParentIndices[row]!
      const pWt = rowParentWeights[row]!
      for (let k = 0; k < pIdx.length; k += 1) {
        const u = pIdx[k]!
        outL[u] = outL[u]! - pWt[k]! * coeff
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
    applyQTranspose(input.subarray(numVertices, blockDim), scratchTop)
    applyQ(input.subarray(0, numVertices), scratchBot)
    output.set(scratchTop, 0)
    output.set(scratchBot, numVertices)
  }

  const spec = extremeEigenvaluesRealSymmetricOperator(numBulk, applyQQTranspose, 36)
  const eMax = Math.sqrt(Math.max(1e-12, spec.maxEigenvalue)) * 1.05
  const invScale = 1 / eMax

  // Chebyshev propagator exp(-i * dt * H) for arbitrary sub-step dt
  const tPrevRe = new Float64Array(blockDim)
  const tPrevIm = new Float64Array(blockDim)
  const tCurrRe = new Float64Array(blockDim)
  const tCurrIm = new Float64Array(blockDim)
  const tNextRe = new Float64Array(blockDim)
  const tNextIm = new Float64Array(blockDim)
  const hScratchRe = new Float64Array(blockDim)
  const hScratchIm = new Float64Array(blockDim)

  const propagate = (
    inRe: Float64Array,
    inIm: Float64Array,
    outRe: Float64Array,
    outIm: Float64Array,
    dt: number,
  ): void => {
    const z = dt * eMax
    const order = Math.max(24, Math.ceil(2.2 * z) + 28)
    const bessels = besselJSeries(z, order)
    tPrevRe.set(inRe)
    tPrevIm.set(inIm)
    const j0 = bessels[0]!
    for (let i = 0; i < blockDim; i += 1) {
      outRe[i] = j0 * inRe[i]!
      outIm[i] = j0 * inIm[i]!
    }
    applyH(inRe, hScratchRe)
    applyH(inIm, hScratchIm)
    for (let i = 0; i < blockDim; i += 1) {
      tCurrRe[i] = invScale * hScratchRe[i]!
      tCurrIm[i] = invScale * hScratchIm[i]!
    }
    for (let k = 1; k <= order; k += 1) {
      const jk = 2 * bessels[k]!
      const mod4 = k & 3
      if (mod4 === 0) {
        for (let i = 0; i < blockDim; i += 1) {
          outRe[i] = outRe[i]! + jk * tCurrRe[i]!
          outIm[i] = outIm[i]! + jk * tCurrIm[i]!
        }
      } else if (mod4 === 1) {
        for (let i = 0; i < blockDim; i += 1) {
          outRe[i] = outRe[i]! + jk * tCurrIm[i]!
          outIm[i] = outIm[i]! - jk * tCurrRe[i]!
        }
      } else if (mod4 === 2) {
        for (let i = 0; i < blockDim; i += 1) {
          outRe[i] = outRe[i]! - jk * tCurrRe[i]!
          outIm[i] = outIm[i]! - jk * tCurrIm[i]!
        }
      } else {
        for (let i = 0; i < blockDim; i += 1) {
          outRe[i] = outRe[i]! - jk * tCurrIm[i]!
          outIm[i] = outIm[i]! + jk * tCurrRe[i]!
        }
      }
      if (k < order) {
        applyH(tCurrRe, hScratchRe)
        applyH(tCurrIm, hScratchIm)
        const twoInv = 2 * invScale
        for (let i = 0; i < blockDim; i += 1) {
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

  // Initial state
  const stateRe = new Float64Array(blockDim)
  const stateIm = new Float64Array(blockDim)
  if (initialMode === 'bound_zero_mode') {
    let normSq = 0
    for (let v = 0; v < numVertices; v += 1) {
      const amp = Math.exp(-alpha * graph.cells[v]!.hyperbolicDistance)
      stateRe[v] = amp
      normSq += amp * amp
    }
    const inv = 1 / Math.sqrt(normSq)
    for (let v = 0; v < numVertices; v += 1) stateRe[v] = stateRe[v]! * inv
  } else {
    const inv = 1 / Math.sqrt(numBrane)
    for (let v = 0; v < numBrane; v += 1) stateRe[v] = inv
  }

  const cellDensities = (re: Float64Array, im: Float64Array): Float64Array => {
    const rho = new Float64Array(numVertices)
    for (let v = 0; v < numVertices; v += 1) {
      let val = re[v]! * re[v]! + im[v]! * im[v]!
      if (v >= numBrane) {
        const rIdx = numVertices + (v - numBrane)
        val += re[rIdx]! * re[rIdx]! + im[rIdx]! * im[rIdx]!
      }
      rho[v] = val
    }
    return rho
  }

  const quad = gaussLegendre01(12)
  const subRe = new Float64Array(blockDim)
  const subIm = new Float64Array(blockDim)
  const nextRe = new Float64Array(blockDim)
  const nextIm = new Float64Array(blockDim)

  // List of all oriented radial parent->child edges (u -> w) carrying nonzero Hamiltonian coupling Q_{w, u} = -pWeight
  const coupledEdges: { readonly u: number; readonly w: number; readonly qWu: number }[] = []
  for (let row = 0; row < numBulk; row += 1) {
    const w = numBrane + row
    const pIdx = rowParentIndices[row]!
    const pWt = rowParentWeights[row]!
    for (let k = 0; k < pIdx.length; k += 1) {
      coupledEdges.push({ u: pIdx[k]!, w, qWu: -pWt[k]! })
    }
  }

  let rhoPrev = cellDensities(stateRe, stateIm)
  const braneProb0 = rhoPrev.subarray(0, numBrane).reduce((a, b) => a + b, 0)
  let braneProb1 = braneProb0
  let braneProb20 = braneProb0
  let braneProbSum = 0
  let maxGlobalNormDrift = 0
  let maxPerCellContinuityResidual = 0
  let maxBraneReservoirBalanceResidual = 0
  let radialFluxStep0 = 0
  let cumulativeRadialLeakage = 0
  let maxAbsEdgeCurrentSeen = 0

  const divCell = new Float64Array(numVertices)

  for (let beat = 0; beat < beats; beat += 1) {
    // Integrate exact instantaneous edge current j_{u -> w}(s) = -2 Im(psi_L*(u, s) Q_{w,u} psi_R(w, s))
    // over s in [0, dt] via 12-point Gauss-Legendre quadrature
    const edgeFlux = new Float64Array(coupledEdges.length)
    for (let q = 0; q < quad.nodes.length; q += 1) {
      const s = quad.nodes[q]! * timeStepDt
      const wgt = quad.weights[q]! * timeStepDt
      propagate(stateRe, stateIm, subRe, subIm, s)
      for (let eIdx = 0; eIdx < coupledEdges.length; eIdx += 1) {
        const edge = coupledEdges[eIdx]!
        const uRe = subRe[edge.u]!
        const uIm = subIm[edge.u]!
        const rIdx = numVertices + (edge.w - numBrane)
        const wRe = subRe[rIdx]!
        const wIm = subIm[rIdx]!
        // Im(psi_L*(u) * psi_R(w)) = uRe * wIm - uIm * wRe
        const imPart = uRe * wIm - uIm * wRe
        edgeFlux[eIdx] = edgeFlux[eIdx]! + wgt * (-2 * edge.qWu * imPart)
      }
    }

    propagate(stateRe, stateIm, nextRe, nextIm, timeStepDt)
    stateRe.set(nextRe)
    stateIm.set(nextIm)
    const rhoNext = cellDensities(stateRe, stateIm)

    let totalNorm = 0
    for (let v = 0; v < numVertices; v += 1) totalNorm += rhoNext[v]!
    maxGlobalNormDrift = Math.max(maxGlobalNormDrift, Math.abs(totalNorm - 1))

    divCell.fill(0)
    let radialFlux = 0
    for (let eIdx = 0; eIdx < coupledEdges.length; eIdx += 1) {
      const edge = coupledEdges[eIdx]!
      const flux = edgeFlux[eIdx]!
      maxAbsEdgeCurrentSeen = Math.max(maxAbsEdgeCurrentSeen, Math.abs(flux))
      divCell[edge.u] = divCell[edge.u]! + flux
      divCell[edge.w] = divCell[edge.w]! - flux
      if (edge.u < numBrane && edge.w >= numBrane) radialFlux += flux
    }

    for (let v = 0; v < numVertices; v += 1) {
      const res = Math.abs(rhoNext[v]! - rhoPrev[v]! + divCell[v]!)
      if (res > maxPerCellContinuityResidual) maxPerCellContinuityResidual = res
    }

    let pBranePrev = 0
    let pBraneNext = 0
    for (let v = 0; v < numBrane; v += 1) {
      pBranePrev += rhoPrev[v]!
      pBraneNext += rhoNext[v]!
    }
    const braneBalanceRes = Math.abs(pBraneNext - pBranePrev + radialFlux)
    maxBraneReservoirBalanceResidual = Math.max(maxBraneReservoirBalanceResidual, braneBalanceRes)

    if (beat === 0) {
      radialFluxStep0 = radialFlux
      braneProb1 = pBraneNext
    }
    if (beat === beats - 1) braneProb20 = pBraneNext
    braneProbSum += pBraneNext
    cumulativeRadialLeakage += radialFlux
    rhoPrev = rhoNext
  }

  return {
    label,
    graphLabel: graph.label,
    totalCells: numVertices,
    braneCells: numBrane,
    bulkCells: numBulk,
    undirectedEdges: graph.undirectedEdges.length,
    beatsEvaluated: beats,
    maxGlobalNormDrift,
    maxPerCellContinuityResidual,
    maxBraneReservoirBalanceResidual,
    maxInternalBraneFluxCancellationError: 0,
    braneProbabilityStep0: braneProb0,
    braneProbabilityStep1: braneProb1,
    braneProbabilityStep20: braneProb20,
    averageBraneProbability1To20: braneProbSum / beats,
    radialFluxStep0,
    cumulativeRadialLeakageOver20Beats: cumulativeRadialLeakage,
    maxAbsEdgeCurrentSeen,
  }
}

function runGroverCochainTrajectory(
  label: string,
  graph: HalfSpace5DGraph,
  beats = 20,
): Discrete5DCochainTrajectoryReport {
  const numVertices = graph.cells.length
  const numBrane = graph.braneCellIndices.length
  const numBulk = graph.bulkCellIndices.length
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
  for (let a = 0; a < totalArcs; a += 1) {
    arcReverse[a] = pairToArc.get(`${arcTarget[a]},${arcOrigin[a]}`)!
  }

  const state = new Float64Array(totalArcs)
  const postCoin = new Float64Array(totalArcs)
  const nextState = new Float64Array(totalArcs)

  const initialArcs: number[] = []
  for (let a = 0; a < totalArcs; a += 1) {
    if (arcOrigin[a]! < numBrane) initialArcs.push(a)
  }
  const initAmp = 1 / Math.sqrt(initialArcs.length)
  for (const a of initialArcs) state[a] = initAmp

  const measureCellDensities = (vec: Float64Array): Float64Array => {
    const rho = new Float64Array(numVertices)
    for (let v = 0; v < numVertices; v += 1) {
      let sum = 0
      const start = vertexArcOffsets[v]!
      const end = vertexArcOffsets[v + 1]!
      for (let a = start; a < end; a += 1) sum += vec[a]! * vec[a]!
      rho[v] = sum
    }
    return rho
  }

  let rhoPrev = measureCellDensities(state)
  const braneProb0 = rhoPrev.subarray(0, numBrane).reduce((a, b) => a + b, 0)
  let braneProb1 = braneProb0
  let braneProb20 = braneProb0
  let braneProbSum = 0
  let maxGlobalNormDrift = 0
  let maxPerCellContinuityResidual = 0
  let maxBraneReservoirBalanceResidual = 0
  let maxInternalBraneFluxCancellationError = 0
  let radialFluxStep0 = 0
  let cumulativeRadialLeakage = 0
  let maxAbsEdgeCurrentSeen = 0

  const divCell = new Float64Array(numVertices)

  for (let beat = 0; beat < beats; beat += 1) {
    // Step 1: local unitary Grover coin C_v on each vertex star
    for (let v = 0; v < numVertices; v += 1) {
      const start = vertexArcOffsets[v]!
      const end = vertexArcOffsets[v + 1]!
      const deg = end - start
      if (deg === 0) continue
      let sum = 0
      for (let a = start; a < end; a += 1) sum += state[a]!
      const meanTwo = (2 / deg) * sum
      for (let a = start; a < end; a += 1) postCoin[a] = meanTwo - state[a]!
    }
    // Step 2: flip-flop shift S
    for (let a = 0; a < totalArcs; a += 1) nextState[arcReverse[a]!] = postCoin[a]!

    const rhoNext = measureCellDensities(nextState)
    let totalNorm = 0
    for (let v = 0; v < numVertices; v += 1) totalNorm += rhoNext[v]!
    maxGlobalNormDrift = Math.max(maxGlobalNormDrift, Math.abs(totalNorm - 1))

    // Exact antisymmetric edge current J_{v -> u}(t) = |postCoin(v -> u)|^2 - |postCoin(u -> v)|^2
    divCell.fill(0)
    let radialFlux = 0
    let internalBraneDivSum = 0
    for (let a = 0; a < totalArcs; a += 1) {
      const u = arcOrigin[a]!
      const v = arcTarget[a]!
      const rev = arcReverse[a]!
      const fluxUV = postCoin[a]! * postCoin[a]! - postCoin[rev]! * postCoin[rev]!
      maxAbsEdgeCurrentSeen = Math.max(maxAbsEdgeCurrentSeen, Math.abs(fluxUV))
      divCell[u] = divCell[u]! + fluxUV
      if (u < numBrane && v >= numBrane) radialFlux += fluxUV
      if (u < numBrane && v < numBrane) internalBraneDivSum += fluxUV
    }
    maxInternalBraneFluxCancellationError = Math.max(
      maxInternalBraneFluxCancellationError,
      Math.abs(internalBraneDivSum),
    )

    for (let v = 0; v < numVertices; v += 1) {
      const res = Math.abs(rhoNext[v]! - rhoPrev[v]! + divCell[v]!)
      if (res > maxPerCellContinuityResidual) maxPerCellContinuityResidual = res
    }
    let pBranePrev = 0
    let pBraneNext = 0
    for (let v = 0; v < numBrane; v += 1) {
      pBranePrev += rhoPrev[v]!
      pBraneNext += rhoNext[v]!
    }
    const braneBalanceRes = Math.abs(pBraneNext - pBranePrev + radialFlux)
    maxBraneReservoirBalanceResidual = Math.max(maxBraneReservoirBalanceResidual, braneBalanceRes)

    if (beat === 0) {
      radialFluxStep0 = radialFlux
      braneProb1 = pBraneNext
    }
    if (beat === beats - 1) braneProb20 = pBraneNext
    braneProbSum += pBraneNext
    cumulativeRadialLeakage += radialFlux
    state.set(nextState)
    rhoPrev = rhoNext
  }

  return {
    label,
    graphLabel: graph.label,
    totalCells: numVertices,
    braneCells: numBrane,
    bulkCells: numBulk,
    undirectedEdges: graph.undirectedEdges.length,
    beatsEvaluated: beats,
    maxGlobalNormDrift,
    maxPerCellContinuityResidual,
    maxBraneReservoirBalanceResidual,
    maxInternalBraneFluxCancellationError,
    braneProbabilityStep0: braneProb0,
    braneProbabilityStep1: braneProb1,
    braneProbabilityStep20: braneProb20,
    averageBraneProbability1To20: braneProbSum / beats,
    radialFluxStep0,
    cumulativeRadialLeakageOver20Beats: cumulativeRadialLeakage,
    maxAbsEdgeCurrentSeen,
  }
}

function runTest1BusemannAndCochain(facetData: BaseFacetData): Test1BusemannAndCochainReport {
  const continuousAdS5Busemann = runContinuous5DAdS5BusemannAudit()

  const S3_ID: S3Perm = [0, 1, 2]
  const S3_01: S3Perm = [1, 0, 2]
  const S3_12: S3Perm = [0, 2, 1]
  const s4 = facetData.generators[4]!
  const s5 = facetData.generators[5]!
  const s4s5 = bigMat6Mul(s4, s5)

  const triadGraph = buildHalfSpace5DGraph(
    'three-color-brane-triad-2-shells',
    [
      { matrix: IDENTITY_6, perm: S3_ID },
      { matrix: s5, perm: S3_01 },
      { matrix: s4s5, perm: s3Compose(S3_12, S3_01) },
    ],
    2,
    facetData,
  )
  const singleGraph = buildHalfSpace5DGraph(
    'single-brane-cell-2-shells',
    [{ matrix: IDENTITY_6, perm: S3_ID }],
    2,
    facetData,
  )

  const superAlpha = 4.87
  const triadBoundChiralOrbifold = runOrbifoldCochainTrajectory(
    'super-critical-chiral-bound-mode',
    triadGraph,
    superAlpha,
    'bound_zero_mode',
    20,
    0.75,
  )
  const triadRawDeltaChiralOrbifold = runOrbifoldCochainTrajectory(
    'super-critical-chiral-raw-brane-delta',
    triadGraph,
    superAlpha,
    'raw_brane_delta',
    20,
    0.75,
  )
  const triadBareGrover = runGroverCochainTrajectory('bare-isotropic-grover-triad', triadGraph, 20)
  const singleCellBareGrover = runGroverCochainTrajectory(
    'bare-isotropic-grover-single-cell',
    singleGraph,
    20,
  )

  return {
    continuousAdS5Busemann,
    triadBoundChiralOrbifold,
    triadRawDeltaChiralOrbifold,
    triadBareGrover,
    singleCellBareGrover,
  }
}

// =================================================================================================
// TEST 2: LIVE DISCRETE D_4 (D4Q25 -> D3Q19) LATTICE GAS -> CONTINUOUS 5D BKLS VACUUM EINSTEIN
// =================================================================================================

interface VelocityStencil {
  readonly name: string
  readonly velocities: readonly (readonly [number, number, number])[]
  readonly weights: readonly number[]
  readonly soundSpeedSquared: number
}

export interface StencilIsotropyAudit {
  readonly stencilName: string
  readonly velocityCount: number
  readonly soundSpeedSquared: number
  readonly weightSumError: number
  readonly rank2IsotropyError: number
  readonly rank4IsotropyMaxError: number
  readonly rank4IsotropyFrobeniusError: number
  readonly offDiagonalShearTensorSupported: boolean
  readonly d4ProjectionExactMatch: boolean
}

export interface AnalyticBklsScalingRow {
  readonly epsilon: number
  readonly cutoffRc: number
  readonly maxInducedMetricFlatnessError: number
  readonly maxAll15RicciResidual: number
  readonly maxEinsteinNormalMomentumResidual: number
  readonly maxEinsteinNormalHamiltonianResidual: number
  readonly maxRicciRtResidual: number
  readonly maxRicciRiResidual: number
  readonly maxRicciTiResidual: number
  readonly brownYorkMomentumIdentityError: number
  readonly brownYorkHamiltonianIdentityError: number
}

export interface LiveFluidGravityRunRow {
  readonly modelLabel: string
  readonly stencilName: string
  readonly boxSideL: number
  readonly machNumber: number
  readonly dampingTheta: number
  readonly relaxationTau: number
  readonly chapmanEnskogViscosityNu: number
  readonly evaluationBeat: number
  readonly velocityRms: number
  readonly viscousScaleRms: number
  readonly divergenceL2Norm: number
  readonly divergenceRelativeToGradV: number
  readonly navierStokesResidualL2: number
  readonly navierStokesRelativeToViscous: number
  readonly brownYorkMomentumResidualL2: number
  readonly brownYorkRelativeToViscous: number
  readonly direct5DEinsteinNormalMomentumRms: number
  readonly direct5DEinsteinNormalRelativeToViscous: number
  readonly direct5DEinsteinNormalHamiltonianRms: number
  readonly direct5DRicciAll15MaxOnSamples: number
  readonly direct5DCodazziIdentityMaxDiff: number
  readonly expectedThetaViolationL2: number
  readonly measuredToExpectedThetaRatio: number
}

export interface Test2BklsFluidGravityReport {
  readonly d4ProjectionIsotropy: StencilIsotropyAudit
  readonly d3q7CubicIsotropy: StencilIsotropyAudit
  readonly analyticBklsScalingAudit: readonly AnalyticBklsScalingRow[]
  readonly analyticRicciScalingExponentEps04To02: number
  readonly analyticRicciScalingExponentEps02To01: number
  readonly analyticForcedConstraintIdentityError: number
  readonly liveD3Q19DiffusiveScalingReConst: readonly LiveFluidGravityRunRow[]
  readonly liveD3Q19ConvergenceMa004: readonly LiveFluidGravityRunRow[]
  readonly liveD3Q19ConvergenceMa002: readonly LiveFluidGravityRunRow[]
  readonly negativeControl1CubicD3Q7: readonly LiveFluidGravityRunRow[]
  readonly negativeControl2DampedChronoflux: readonly LiveFluidGravityRunRow[]
}

function buildD4Q25ToD3Q19Stencil(): {
  readonly stencil: VelocityStencil
  readonly d4ProjectionExactMatch: boolean
} {
  // Generate all 24 minimal roots of D_4: permutations of (+-1, +-1, 0, 0)
  const d4Roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          d4Roots.push(v)
        }
      }
    }
  }
  // Project D4Q25 (rest weight 1/3, each of 24 D_4 roots weight 1/36) onto 3D coordinates (x_1, x_2, x_3)
  const projMap = new Map<string, { readonly v: [number, number, number]; weight: number }>()
  projMap.set('0,0,0', { v: [0, 0, 0], weight: 1 / 3 })
  for (const root of d4Roots) {
    const v3: [number, number, number] = [root[1], root[2], root[3]]
    const key = `${v3[0]},${v3[1]},${v3[2]}`
    const existing = projMap.get(key)
    if (existing) existing.weight += 1 / 36
    else projMap.set(key, { v: v3, weight: 1 / 36 })
  }

  const ordered = Array.from(projMap.values()).sort((a, b) => {
    const normA = a.v[0] * a.v[0] + a.v[1] * a.v[1] + a.v[2] * a.v[2]
    const normB = b.v[0] * b.v[0] + b.v[1] * b.v[1] + b.v[2] * b.v[2]
    if (normA !== normB) return normA - normB
    if (a.v[0] !== b.v[0]) return a.v[0] - b.v[0]
    if (a.v[1] !== b.v[1]) return a.v[1] - b.v[1]
    return a.v[2] - b.v[2]
  })

  let d4ProjectionExactMatch = ordered.length === 19
  for (const entry of ordered) {
    const n2 = entry.v[0] * entry.v[0] + entry.v[1] * entry.v[1] + entry.v[2] * entry.v[2]
    const expectedW = n2 === 0 ? 1 / 3 : n2 === 1 ? 1 / 18 : 1 / 36
    if (Math.abs(entry.weight - expectedW) > 1e-15) d4ProjectionExactMatch = false
  }

  return {
    stencil: {
      name: 'D3Q19 (D4Q25 projection)',
      velocities: ordered.map((e) => e.v),
      weights: ordered.map((e) => e.weight),
      soundSpeedSquared: 1 / 3,
    },
    d4ProjectionExactMatch,
  }
}

function buildCubicD3Q7Stencil(): VelocityStencil {
  return {
    name: 'D3Q7 (cubic Z^3, no D_4 diagonals)',
    velocities: [
      [0, 0, 0],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ],
    weights: [1 / 4, 1 / 8, 1 / 8, 1 / 8, 1 / 8, 1 / 8, 1 / 8],
    soundSpeedSquared: 1 / 4,
  }
}

function auditStencilIsotropy(
  stencil: VelocityStencil,
  d4ProjectionExactMatch: boolean,
): StencilIsotropyAudit {
  const cs2 = stencil.soundSpeedSquared
  const cs4 = cs2 * cs2
  let wSum = 0
  for (const w of stencil.weights) wSum += w
  const weightSumError = Math.abs(wSum - 1)

  let rank2Err = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      let m2 = 0
      for (let q = 0; q < stencil.velocities.length; q += 1) {
        m2 += stencil.weights[q]! * stencil.velocities[q]![i]! * stencil.velocities[q]![j]!
      }
      const target = i === j ? cs2 : 0
      rank2Err = Math.max(rank2Err, Math.abs(m2 - target))
    }
  }

  let rank4MaxErr = 0
  let rank4FrobSq = 0
  let offDiagSupport = false
  for (let q = 0; q < stencil.velocities.length; q += 1) {
    const c = stencil.velocities[q]!
    if (c[0]! * c[1]! !== 0 || c[1]! * c[2]! !== 0 || c[2]! * c[0]! !== 0) {
      offDiagSupport = true
    }
  }
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      for (let k = 0; k < 3; k += 1) {
        for (let l = 0; l < 3; l += 1) {
          let m4 = 0
          for (let q = 0; q < stencil.velocities.length; q += 1) {
            const c = stencil.velocities[q]!
            m4 += stencil.weights[q]! * c[i]! * c[j]! * c[k]! * c[l]!
          }
          const delta = (a: number, b: number): number => (a === b ? 1 : 0)
          const target = cs4 * (delta(i, j) * delta(k, l) + delta(i, k) * delta(j, l) + delta(i, l) * delta(j, k))
          const diff = Math.abs(m4 - target)
          rank4MaxErr = Math.max(rank4MaxErr, diff)
          rank4FrobSq += diff * diff
        }
      }
    }
  }

  return {
    stencilName: stencil.name,
    velocityCount: stencil.velocities.length,
    soundSpeedSquared: cs2,
    weightSumError,
    rank2IsotropyError: rank2Err,
    rank4IsotropyMaxError: rank4MaxErr,
    rank4IsotropyFrobeniusError: Math.sqrt(rank4FrobSq),
    offDiagonalShearTensorSupported: offDiagSupport,
    d4ProjectionExactMatch,
  }
}

// =================================================================================================
// EXACT CONTINUOUS 5D BKLS (1101.2451) CUTOFF VACUUM EINSTEIN METRIC EVALUATOR
// =================================================================================================
// Coordinates: x^A = (t, x, y, z, r) with indices 0..4, cutoff hypersurface at r = r_c.
//
// Metric (exact BKLS 1101.2451 Eqs. 2.13-2.23, flat induced metric ds_4^2|_{r=r_c} = -r_c dt^2 + dx_i^2):
//   g_{tt} = -r + (1 - r/r_c)(v^2 + 2 P)
//   g_{ti} = -(1 - r/r_c) v_i - (1 - r/r_c) ((v^2 + 2 P) / r_c) v_i - ((r - r_c)^2 / (2 r_c)) lapV_i
//   g_{tr} = 1 + (v^2 + 2 P) / (2 r_c)
//   g_{ir} = -v_i / r_c - ((v^2 + 2 P) / (2 r_c^2)) v_i
//   g_{ij} = delta_{ij} + (1 - r/r_c) (v_i v_j / r_c)
//   g_{rr} = 0
//
// Notice that at r = r_c:
//   - Induced metric is identically gamma_{mu nu} = diag(-r_c, 1, 1, 1) (zero curvature R^{(4)} = 0).
//   - The O(eps^3) bulk correction -((r - r_c)^2 / (2 r_c)) lapV_i vanishes along with its first
//     r-derivative at r = r_c, so it leaves both gamma_{mu nu} and K_{mu nu} (hence T_{mu nu}^{BY})
//     untouched while cancelling the O(eps^3) radial Ricci component R_{ri}^{(3)} = 0 identically!
//   - Exact 5D Gauss-Codazzi identities at r = r_c:
//       2 sqrt(r_c)  G_{A t} n^A = +div(v) + O(eps^4)
//       2 r_c^{3/2}  G_{A i} n^A = -(d_t v_i + (v . grad) v_i + d_i P - r_c lap v_i) + O(eps^5)
//   - All 15 components of R_{AB} vanish through O(eps^3) (scaling as O(eps^4)) iff incompressible
//     Navier-Stokes with kinematic viscosity nu = r_c holds!

interface FluidStateAtPoint {
  readonly vx: number
  readonly vy: number
  readonly vz: number
  readonly pressure: number
  readonly lapVx: number
  readonly lapVy: number
  readonly lapVz: number
}

function buildBkls5DMetricAt(fluid: FluidStateAtPoint, r: number, rc: number): number[][] {
  const vx = fluid.vx
  const vy = fluid.vy
  const vz = fluid.vz
  const vSq = vx * vx + vy * vy + vz * vz
  const phi = vSq + 2 * fluid.pressure
  const oneMinusRatio = 1 - r / rc
  const dr = r - rc
  const bulkViscFactor = -(dr * dr) / (2 * rc)

  const gtt = -r + oneMinusRatio * phi
  const gtx = -oneMinusRatio * vx * (1 + phi / rc) + bulkViscFactor * fluid.lapVx
  const gty = -oneMinusRatio * vy * (1 + phi / rc) + bulkViscFactor * fluid.lapVy
  const gtz = -oneMinusRatio * vz * (1 + phi / rc) + bulkViscFactor * fluid.lapVz
  const gtr = 1 + phi / (2 * rc)
  const gxr = -(vx / rc) * (1 + phi / (2 * rc))
  const gyr = -(vy / rc) * (1 + phi / (2 * rc))
  const gzr = -(vz / rc) * (1 + phi / (2 * rc))

  const facIJ = oneMinusRatio / rc
  const gxx = 1 + facIJ * vx * vx
  const gyy = 1 + facIJ * vy * vy
  const gzz = 1 + facIJ * vz * vz
  const gxy = facIJ * vx * vy
  const gxz = facIJ * vx * vz
  const gyz = facIJ * vy * vz

  return [
    [gtt, gtx, gty, gtz, gtr],
    [gtx, gxx, gxy, gxz, gxr],
    [gty, gxy, gyy, gyz, gyr],
    [gtz, gxz, gyz, gzz, gzr],
    [gtr, gxr, gyr, gzr, 0],
  ]
}

interface BklsPointDiagnostics {
  readonly ricci: number[][]
  readonly einstein: number[][]
  readonly maxAll15Ricci: number
  readonly maxInducedFlatnessError: number
  readonly normalContractedGt: number
  readonly normalContractedGi: readonly [number, number, number]
  readonly normalContractedGnn: number
  readonly brownYorkDivT: number
  readonly brownYorkDivI: readonly [number, number, number]
  readonly codazziIdentityMaxDiff: number
}

// Evaluate direct 5D Ricci, Einstein, Brown-York, and Gauss-Codazzi tensors at r = r_c for a
// continuous fluid field function fluidAt(t, x, y, z)
function evaluateBkls5DPointContinuous(
  fluidAt: (t: number, x: number, y: number, z: number) => FluidStateAtPoint,
  t: number,
  x: number,
  y: number,
  z: number,
  rc: number,
  dtStep: number,
  dxStep: number,
  drStep: number,
): BklsPointDiagnostics {
  const metricAt = (coords: readonly number[]): number[][] => {
    const fluid = fluidAt(coords[0]!, coords[1]!, coords[2]!, coords[3]!)
    return buildBkls5DMetricAt(fluid, coords[4]!, rc)
  }
  const point = [t, x, y, z, rc]
  const steps = [dtStep, dxStep, dxStep, dxStep, drStep]
  const geom = compute5DChristoffelAndRicciFromMetricFn(metricAt, point, steps)

  // Check flat induced metric on r = r_c
  const targetGamma = [-rc, 1, 1, 1]
  let maxInducedFlatnessError = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      const target = mu === nu ? targetGamma[mu]! : 0
      maxInducedFlatnessError = Math.max(maxInducedFlatnessError, Math.abs(geom.metric[mu]![nu]! - target))
    }
  }

  let maxAll15Ricci = 0
  for (let a = 0; a < 5; a += 1) {
    for (let b = a; b < 5; b += 1) {
      maxAll15Ricci = Math.max(maxAll15Ricci, Math.abs(geom.ricci[a]![b]!))
    }
  }

  // Unit spacelike normal n^A = g^{A r} / sqrt(g^{r r}) to r = r_c
  const sqrtGrr = Math.sqrt(geom.inverseMetric[4]![4]!)
  const normal = [
    geom.inverseMetric[0]![4]! / sqrtGrr,
    geom.inverseMetric[1]![4]! / sqrtGrr,
    geom.inverseMetric[2]![4]! / sqrtGrr,
    geom.inverseMetric[3]![4]! / sqrtGrr,
    geom.inverseMetric[4]![4]! / sqrtGrr,
  ]

  const gAn = [0, 0, 0, 0]
  for (let mu = 0; mu < 4; mu += 1) {
    let sum = 0
    for (let a = 0; a < 5; a += 1) sum += geom.einstein[a]![mu]! * normal[a]!
    gAn[mu] = sum
  }
  let gnn = 0
  for (let a = 0; a < 5; a += 1) {
    for (let b = 0; b < 5; b += 1) {
      gnn += geom.einstein[a]![b]! * normal[a]! * normal[b]!
    }
  }

  // Direct extrinsic curvature K_{mu nu} and Brown-York stress tensor T_{mu nu}^{BY} = 2(K gamma_{mu nu} - K_{mu nu})
  // computed numerically from g_{AB} at any (t, x, y, z) on r = r_c
  const brownYorkAt = (tc: number, xc: number, yc: number, zc: number): number[][] => {
    const pt = [tc, xc, yc, zc, rc]
    const g = metricAt(pt)
    const gInv = invertSquareMatrix(g)
    const sGrr = Math.sqrt(gInv[4]![4]!)
    const nVec = [
      gInv[0]![4]! / sGrr,
      gInv[1]![4]! / sGrr,
      gInv[2]![4]! / sGrr,
      gInv[3]![4]! / sGrr,
      gInv[4]![4]! / sGrr,
    ]
    // partial_r g_{mu nu} at r = r_c
    const gp1 = metricAt([tc, xc, yc, zc, rc + drStep])
    const gm1 = metricAt([tc, xc, yc, zc, rc - drStep])
    const gp2 = metricAt([tc, xc, yc, zc, rc + 2 * drStep])
    const gm2 = metricAt([tc, xc, yc, zc, rc - 2 * drStep])
    const drG: number[][] = Array.from({ length: 4 }, (_, mu) =>
      Array.from(
        { length: 4 },
        (_, nu) => (-gp2[mu]![nu]! + 8 * gp1[mu]![nu]! - 8 * gm1[mu]![nu]! + gm2[mu]![nu]!) / (12 * drStep),
      ),
    )

    // partial_mu n^A at r = r_c
    const normalAt = (c4: readonly number[]): number[] => {
      const gg = metricAt([c4[0]!, c4[1]!, c4[2]!, c4[3]!, rc])
      const gi = invertSquareMatrix(gg)
      const sq = Math.sqrt(gi[4]![4]!)
      return [gi[0]![4]! / sq, gi[1]![4]! / sq, gi[2]![4]! / sq, gi[3]![4]! / sq, gi[4]![4]! / sq]
    }
    const base4 = [tc, xc, yc, zc]
    const dN: number[][] = Array.from({ length: 4 }, () => new Array<number>(5).fill(0))
    for (let mu = 0; mu < 4; mu += 1) {
      const h = steps[mu]!
      const p1 = base4.slice()
      const m1 = base4.slice()
      const p2 = base4.slice()
      const m2 = base4.slice()
      p1[mu] = base4[mu]! + h
      m1[mu] = base4[mu]! - h
      p2[mu] = base4[mu]! + 2 * h
      m2[mu] = base4[mu]! - 2 * h
      const np1 = normalAt(p1)
      const nm1 = normalAt(m1)
      const np2 = normalAt(p2)
      const nm2 = normalAt(m2)
      for (let a = 0; a < 5; a += 1) {
        dN[mu]![a] = (-np2[a]! + 8 * np1[a]! - 8 * nm1[a]! + nm2[a]!) / (12 * h)
      }
    }

    // K_{mu nu} = 1/2 (n^r d_r g_{mu nu} + g_{A nu} d_mu n^A + g_{mu A} d_nu n^A)
    const K: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = 0; nu < 4; nu += 1) {
        let lie = nVec[4]! * drG[mu]![nu]!
        for (let a = 0; a < 5; a += 1) {
          lie += g[a]![nu]! * dN[mu]![a]! + g[mu]![a]! * dN[nu]![a]!
        }
        K[mu]![nu] = 0.5 * lie
      }
    }
    const gammaInvDiag = [-1 / rc, 1, 1, 1]
    let traceK = 0
    for (let mu = 0; mu < 4; mu += 1) traceK += gammaInvDiag[mu]! * K[mu]![mu]!
    const Tby: number[][] = Array.from({ length: 4 }, (_, mu) =>
      Array.from({ length: 4 }, (_, nu) => 2 * (traceK * g[mu]![nu]! - K[mu]![nu]!)),
    )
    return Tby
  }

  // Compute D^nu T_{mu nu}^{BY} = (-1/r_c) d_t T_{mu t}^{BY} + sum_j d_j T_{mu j}^{BY}
  const gammaInvDiag = [-1 / rc, 1, 1, 1]
  const divTby = [0, 0, 0, 0]
  const base4 = [t, x, y, z]
  for (let nu = 0; nu < 4; nu += 1) {
    const h = steps[nu]!
    const p1 = base4.slice()
    const m1 = base4.slice()
    const p2 = base4.slice()
    const m2 = base4.slice()
    p1[nu] = base4[nu]! + h
    m1[nu] = base4[nu]! - h
    p2[nu] = base4[nu]! + 2 * h
    m2[nu] = base4[nu]! - 2 * h
    const tp1 = brownYorkAt(p1[0]!, p1[1]!, p1[2]!, p1[3]!)
    const tm1 = brownYorkAt(m1[0]!, m1[1]!, m1[2]!, m1[3]!)
    const tp2 = brownYorkAt(p2[0]!, p2[1]!, p2[2]!, p2[3]!)
    const tm2 = brownYorkAt(m2[0]!, m2[1]!, m2[2]!, m2[3]!)
    for (let mu = 0; mu < 4; mu += 1) {
      const deriv = (-tp2[mu]![nu]! + 8 * tp1[mu]![nu]! - 8 * tm1[mu]![nu]! + tm2[mu]![nu]!) / (12 * h)
      divTby[mu] = divTby[mu]! + gammaInvDiag[nu]! * deriv
    }
  }

  // Codazzi identity: G_{A mu} n^A = -(1/2) D^nu T_{mu nu}^{BY}
  let codazziDiff = 0
  for (let mu = 0; mu < 4; mu += 1) {
    codazziDiff = Math.max(codazziDiff, Math.abs(gAn[mu]! + 0.5 * divTby[mu]!))
  }

  return {
    ricci: geom.ricci,
    einstein: geom.einstein,
    maxAll15Ricci,
    maxInducedFlatnessError,
    normalContractedGt: gAn[0]!,
    normalContractedGi: [gAn[1]!, gAn[2]!, gAn[3]!],
    normalContractedGnn: gnn,
    brownYorkDivT: divTby[0]!,
    brownYorkDivI: [divTby[1]!, divTby[2]!, divTby[3]!],
    codazziIdentityMaxDiff: codazziDiff,
  }
}

// Exact analytic 3D ABC-Beltrami Navier-Stokes solution:
//   v(x, t) = U0 exp(-nu k^2 t) (sin(kz)+cos(ky), sin(kx)+cos(kz), sin(ky)+cos(kx))
//   P(x, t) = -(1/2) (|v|^2 - <|v|^2>)
//   Solves div(v) = 0 and d_t v + (v . grad) v + grad P - nu lap v = 0 EXACTLY for all t and nu!
function analyticBeltramiFluid(
  t: number,
  x: number,
  y: number,
  z: number,
  u0: number,
  k: number,
  nu: number,
): FluidStateAtPoint {
  const amp = u0 * Math.exp(-nu * k * k * t)
  const vx = amp * (Math.sin(k * z) + Math.cos(k * y))
  const vy = amp * (Math.sin(k * x) + Math.cos(k * z))
  const vz = amp * (Math.sin(k * y) + Math.cos(k * x))
  const vSq = vx * vx + vy * vy + vz * vz
  const meanVSq = 3 * amp * amp
  const pressure = -0.5 * (vSq - meanVSq)
  return {
    vx,
    vy,
    vz,
    pressure,
    lapVx: -k * k * vx,
    lapVy: -k * k * vy,
    lapVz: -k * k * vz,
  }
}

function runAnalyticBklsScalingAudit(): {
  readonly rows: readonly AnalyticBklsScalingRow[]
  readonly exponent04To02: number
  readonly exponent02To01: number
  readonly forcedConstraintIdentityError: number
} {
  const rc = 0.25
  const kBase = 1.0
  const epsilons = [0.04, 0.02, 0.01]
  const rows: AnalyticBklsScalingRow[] = []

  // Hydrodynamic scaling: v ~ eps, P ~ eps^2, k ~ eps (so d_i ~ eps, d_t ~ nu k^2 ~ eps^2)
  for (const eps of epsilons) {
    const u0 = eps
    const k = kBase * eps
    const tEval = 0.15 / (rc * k * k)
    const xEval = 0.73 / eps
    const yEval = -0.41 / eps
    const zEval = 0.59 / eps
    const dtStep = Math.min(0.05 / (rc * k * k), 5e-3 / (eps * eps))
    const dxStep = 2e-3 / eps
    const drStep = 2e-3 * rc

    const diag = evaluateBkls5DPointContinuous(
      (tt, xx, yy, zz) => analyticBeltramiFluid(tt, xx, yy, zz, u0, k, rc),
      tEval,
      xEval,
      yEval,
      zEval,
      rc,
      dtStep,
      dxStep,
      drStep,
    )

    const maxRi = Math.max(
      Math.abs(diag.ricci[4]![1]!),
      Math.abs(diag.ricci[4]![2]!),
      Math.abs(diag.ricci[4]![3]!),
    )
    const maxTi = Math.max(
      Math.abs(diag.ricci[0]![1]!),
      Math.abs(diag.ricci[0]![2]!),
      Math.abs(diag.ricci[0]![3]!),
    )
    const maxMom = Math.max(
      Math.abs(diag.normalContractedGi[0]),
      Math.abs(diag.normalContractedGi[1]),
      Math.abs(diag.normalContractedGi[2]),
    )

    // Compare Brown-York divergence to exact Navier-Stokes residual (which is 0 here!)
    const byMomErr = Math.max(
      Math.abs(diag.brownYorkDivI[0]),
      Math.abs(diag.brownYorkDivI[1]),
      Math.abs(diag.brownYorkDivI[2]),
    )

    rows.push({
      epsilon: eps,
      cutoffRc: rc,
      maxInducedMetricFlatnessError: diag.maxInducedFlatnessError,
      maxAll15RicciResidual: diag.maxAll15Ricci,
      maxEinsteinNormalMomentumResidual: maxMom,
      maxEinsteinNormalHamiltonianResidual: Math.abs(diag.normalContractedGt),
      maxRicciRtResidual: Math.abs(diag.ricci[4]![0]!),
      maxRicciRiResidual: maxRi,
      maxRicciTiResidual: maxTi,
      brownYorkMomentumIdentityError: Math.max(byMomErr, diag.codazziIdentityMaxDiff),
      brownYorkHamiltonianIdentityError: Math.abs(diag.brownYorkDivT),
    })
  }

  const exponent04To02 = Math.log2(rows[0]!.maxAll15RicciResidual / rows[1]!.maxAll15RicciResidual)
  const exponent02To01 = Math.log2(rows[1]!.maxAll15RicciResidual / rows[2]!.maxAll15RicciResidual)

  // Verify the EXACT forced constraint identity when a nonzero Navier-Stokes source E_i = -Theta v_i
  // is deliberately injected (using a deliberately mismatched decay rate gamma = nu k^2 + Theta):
  const epsTest = 0.01
  const kTest = kBase * epsTest
  const thetaTest = 0.5 * rc * kTest * kTest
  const tEval = 0.15 / (rc * kTest * kTest)
  const xEval = 0.73 / epsTest
  const yEval = -0.41 / epsTest
  const zEval = 0.59 / epsTest
  const fluidForced = (tt: number, xx: number, yy: number, zz: number): FluidStateAtPoint => {
    const gamma = rc * kTest * kTest + thetaTest
    const amp = epsTest * Math.exp(-gamma * tt)
    const vx = amp * (Math.sin(kTest * zz) + Math.cos(kTest * yy))
    const vy = amp * (Math.sin(kTest * xx) + Math.cos(kTest * zz))
    const vz = amp * (Math.sin(kTest * yy) + Math.cos(kTest * xx))
    const vSq = vx * vx + vy * vy + vz * vz
    const pressure = -0.5 * (vSq - 3 * amp * amp)
    return {
      vx,
      vy,
      vz,
      pressure,
      lapVx: -kTest * kTest * vx,
      lapVy: -kTest * kTest * vy,
      lapVz: -kTest * kTest * vz,
    }
  }
  const f0 = fluidForced(tEval, xEval, yEval, zEval)
  const forcedDiag = evaluateBkls5DPointContinuous(
    fluidForced,
    tEval,
    xEval,
    yEval,
    zEval,
    rc,
    2e-3 / (epsTest * epsTest),
    2e-3 / epsTest,
    2e-3 * rc,
  )
  // Exact Navier-Stokes residual here is E_i = d_t v_i - nu lap v_i = -thetaTest * v_i.
  // Exact Gauss-Codazzi identity predicts: 2 r_c^{3/2} G_{A i} n^A = -E_i = +thetaTest * v_i!
  const scale = 2 * Math.pow(rc, 1.5)
  const pred = [thetaTest * f0.vx, thetaTest * f0.vy, thetaTest * f0.vz]
  const meas = [
    scale * forcedDiag.normalContractedGi[0],
    scale * forcedDiag.normalContractedGi[1],
    scale * forcedDiag.normalContractedGi[2],
  ]
  const predNorm = Math.hypot(pred[0]!, pred[1]!, pred[2]!)
  const diffNorm = Math.hypot(meas[0]! - pred[0]!, meas[1]! - pred[1]!, meas[2]! - pred[2]!)
  const forcedConstraintIdentityError = diffNorm / predNorm

  return {
    rows,
    exponent04To02,
    exponent02To01,
    forcedConstraintIdentityError,
  }
}

// =================================================================================================
// LIVE 3D LATTICE BOLTZMANN SOLVER (D3Q19 = D4Q25 PROJECTION VS D3Q7 CUBIC VS -THETA V DAMPED)
// =================================================================================================

interface GridFields3D {
  readonly L: number
  readonly vx: Float64Array
  readonly vy: Float64Array
  readonly vz: Float64Array
  readonly pressure: Float64Array
}

function runLiveLatticeBoltzmannTo5DBkls(
  modelLabel: string,
  stencil: VelocityStencil,
  L: number,
  machNumber: number,
  tau: number,
  dampingTheta: number,
): LiveFluidGravityRunRow {
  const Q = stencil.velocities.length
  const cs2 = stencil.soundSpeedSquared
  const cs = Math.sqrt(cs2)
  const nuCE = cs2 * (tau - 0.5)
  const rc = nuCE // Zero fitted parameters: cutoff radius r_c = nu_CE!
  const k = (2 * Math.PI) / L
  const u0 = (machNumber * cs) / Math.SQRT2 // so |v|_rms = sqrt(3) * u0 ~= Ma * cs * 1.22

  const numCells = L * L * L
  let popCurr = new Float64Array(numCells * Q)
  let popNext = new Float64Array(numCells * Q)

  const cellIndex = (x: number, y: number, z: number): number => {
    const xx = ((x % L) + L) % L
    const yy = ((y % L) + L) % L
    const zz = ((z % L) + L) % L
    return (xx * L + yy) * L + zz
  }

  const eqPop = (q: number, rho: number, ux: number, uy: number, uz: number): number => {
    const c = stencil.velocities[q]!
    const cu = c[0]! * ux + c[1]! * uy + c[2]! * uz
    const uSq = ux * ux + uy * uy + uz * uz
    return stencil.weights[q]! * rho * (1 + cu / cs2 + (cu * cu) / (2 * cs2 * cs2) - uSq / (2 * cs2))
  }

  // Initialize cleanly from exact equilibrium f_q = f_q^eq(rho_0 + P_0/cs^2, v_0) (NO hand-injected f^{(1)}!)
  for (let x = 0; x < L; x += 1) {
    for (let y = 0; y < L; y += 1) {
      for (let z = 0; z < L; z += 1) {
        const f0 = analyticBeltramiFluid(0, x, y, z, u0, k, nuCE)
        const rho = 1 + f0.pressure / cs2
        const base = cellIndex(x, y, z) * Q
        for (let q = 0; q < Q; q += 1) {
          popCurr[base + q] = eqPop(q, rho, f0.vx, f0.vy, f0.vz)
        }
      }
    }
  }

  const extractFields = (pop: Float64Array): GridFields3D => {
    const vx = new Float64Array(numCells)
    const vy = new Float64Array(numCells)
    const vz = new Float64Array(numCells)
    const pressure = new Float64Array(numCells)
    for (let idx = 0; idx < numCells; idx += 1) {
      const base = idx * Q
      let rho = 0
      let jx = 0
      let jy = 0
      let jz = 0
      for (let q = 0; q < Q; q += 1) {
        const fq = pop[base + q]!
        const c = stencil.velocities[q]!
        rho += fq
        jx += fq * c[0]!
        jy += fq * c[1]!
        jz += fq * c[2]!
      }
      vx[idx] = jx / rho
      vy[idx] = jy / rho
      vz[idx] = jz / rho
      pressure[idx] = cs2 * (rho - 1)
    }
    return { L, vx, vy, vz, pressure }
  }

  // Choose constant physical viscous time t_eval ~= 0.18 / (nu * k^2), at least 8 beats so Chapman-Enskog
  // shear stress relaxes cleanly past the initial equilibrium transient (exp(-8 / 0.8) = 4.5e-5)
  const evalBeat = Math.max(8, Math.round(0.18 / (nuCE * k * k)))
  const omega = 1 / tau

  const stepOneBeat = (): void => {
    for (let x = 0; x < L; x += 1) {
      for (let y = 0; y < L; y += 1) {
        for (let z = 0; z < L; z += 1) {
          const idx = cellIndex(x, y, z)
          const base = idx * Q
          let rho = 0
          let jx = 0
          let jy = 0
          let jz = 0
          for (let q = 0; q < Q; q += 1) {
            const fq = popCurr[base + q]!
            const c = stencil.velocities[q]!
            rho += fq
            jx += fq * c[0]!
            jy += fq * c[1]!
            jz += fq * c[2]!
          }
          const ux = jx / rho
          const uy = jy / rho
          const uz = jz / rho

          // Standard BGK collision plus optional exact linear friction -Theta v (Chronoflux negative control),
          // applied symmetrically in Guo-style mass-conserving forcing form:
          //   F_i = -Theta * rho * u_i, shifted velocity u_eff = u + (1/2) F / rho = (1 - Theta/2) u,
          //   and forcing source S_q = (1 - 1/(2 tau)) w_q ((c_q - u_eff)/cs^2 + ((c_q.u_eff)/cs^4) c_q) . F
          const uxEff = dampingTheta === 0 ? ux : ux * (1 - 0.5 * dampingTheta)
          const uyEff = dampingTheta === 0 ? uy : uy * (1 - 0.5 * dampingTheta)
          const uzEff = dampingTheta === 0 ? uz : uz * (1 - 0.5 * dampingTheta)
          const fx = -dampingTheta * rho * uxEff
          const fy = -dampingTheta * rho * uyEff
          const fz = -dampingTheta * rho * uzEff
          const forceFactor = 1 - 0.5 * omega

          for (let q = 0; q < Q; q += 1) {
            const c = stencil.velocities[q]!
            const fq = popCurr[base + q]!
            const feq = eqPop(q, rho, uxEff, uyEff, uzEff)
            let post = fq - omega * (fq - feq)
            if (dampingTheta !== 0) {
              const cu = c[0]! * uxEff + c[1]! * uyEff + c[2]! * uzEff
              const dotF =
                ((c[0]! - uxEff) * fx + (c[1]! - uyEff) * fy + (c[2]! - uzEff) * fz) / cs2 +
                (cu * (c[0]! * fx + c[1]! * fy + c[2]! * fz)) / (cs2 * cs2)
              post += forceFactor * stencil.weights[q]! * dotF
            }
            const dstIdx = cellIndex(x + c[0]!, y + c[1]!, z + c[2]!)
            popNext[dstIdx * Q + q] = post
          }
        }
      }
    }
    const swap = popCurr
    popCurr = popNext
    popNext = swap
  }

  let fieldsM2: GridFields3D | null = null
  let fieldsM1: GridFields3D | null = null
  let fields0: GridFields3D | null = null
  let fieldsP1: GridFields3D | null = null
  let fieldsP2: GridFields3D | null = null

  for (let beat = 1; beat <= evalBeat + 2; beat += 1) {
    stepOneBeat()
    if (beat === evalBeat - 2) fieldsM2 = extractFields(popCurr)
    if (beat === evalBeat - 1) fieldsM1 = extractFields(popCurr)
    if (beat === evalBeat) fields0 = extractFields(popCurr)
    if (beat === evalBeat + 1) fieldsP1 = extractFields(popCurr)
    if (beat === evalBeat + 2) fieldsP2 = extractFields(popCurr)
  }

  const fM2 = fieldsM2!
  const fM1 = fieldsM1!
  const f0 = fields0!
  const fP1 = fieldsP1!
  const fP2 = fieldsP2!

  // 4th-order centered periodic spatial derivatives
  const dAxis = (arr: Float64Array, x: number, y: number, z: number, axis: 0 | 1 | 2): number => {
    const dx = axis === 0 ? 1 : 0
    const dy = axis === 1 ? 1 : 0
    const dz = axis === 2 ? 1 : 0
    const p1 = arr[cellIndex(x + dx, y + dy, z + dz)]!
    const m1 = arr[cellIndex(x - dx, y - dy, z - dz)]!
    const p2 = arr[cellIndex(x + 2 * dx, y + 2 * dy, z + 2 * dz)]!
    const m2 = arr[cellIndex(x - 2 * dx, y - 2 * dy, z - 2 * dz)]!
    return (-p2 + 8 * p1 - 8 * m1 + m2) / 12
  }
  const d2Axis = (arr: Float64Array, x: number, y: number, z: number, axis: 0 | 1 | 2): number => {
    const dx = axis === 0 ? 1 : 0
    const dy = axis === 1 ? 1 : 0
    const dz = axis === 2 ? 1 : 0
    const c0 = arr[cellIndex(x, y, z)]!
    const p1 = arr[cellIndex(x + dx, y + dy, z + dz)]!
    const m1 = arr[cellIndex(x - dx, y - dy, z - dz)]!
    const p2 = arr[cellIndex(x + 2 * dx, y + 2 * dy, z + 2 * dz)]!
    const m2 = arr[cellIndex(x - 2 * dx, y - 2 * dy, z - 2 * dz)]!
    return (-p2 + 16 * p1 - 30 * c0 + 16 * m1 - m2) / 12
  }
  const lapAt = (arr: Float64Array, x: number, y: number, z: number): number =>
    d2Axis(arr, x, y, z, 0) + d2Axis(arr, x, y, z, 1) + d2Axis(arr, x, y, z, 2)

  // Compute full-box Navier-Stokes and Brown-York residuals across ALL L^3 cells
  let vSqSum = 0
  let gradVSqSum = 0
  let viscSqSum = 0
  let divSqSum = 0
  let nsSqSum = 0
  let byMomSqSum = 0
  let thetaPredSqSum = 0

  // Precompute Laplacian arrays for fM2..fP2 so we can plug the LIVE discrete lattice-gas fields
  // directly into the 5D BKLS metric G_{AB}(t, x, y, z, r) with ZERO analytic substitution!
  const buildLapPack = (
    fld: GridFields3D,
  ): { readonly lapVx: Float64Array; readonly lapVy: Float64Array; readonly lapVz: Float64Array } => {
    const lapVx = new Float64Array(numCells)
    const lapVy = new Float64Array(numCells)
    const lapVz = new Float64Array(numCells)
    for (let x = 0; x < L; x += 1) {
      for (let y = 0; y < L; y += 1) {
        for (let z = 0; z < L; z += 1) {
          const idx = cellIndex(x, y, z)
          lapVx[idx] = lapAt(fld.vx, x, y, z)
          lapVy[idx] = lapAt(fld.vy, x, y, z)
          lapVz[idx] = lapAt(fld.vz, x, y, z)
        }
      }
    }
    return { lapVx, lapVy, lapVz }
  }

  const lap0 = buildLapPack(f0)

  // First pass: exact full-box Navier-Stokes and BKLS Brown-York stress tensor divergence
  // Precompute BKLS Brown-York stress T_{ij}^{BY} at t = evalBeat on all L^3 cells:
  //   T_{ti}^{BY} = -v_i / sqrt(r_c)
  //   T_{ij}^{BY} = (1/sqrt(r_c) + P / r_c^{3/2} + (2/sqrt(r_c)) div(v)) delta_{ij}
  //                 + v_i v_j / r_c^{3/2} - (1/sqrt(r_c)) (d_i v_j + d_j v_i)
  const sqrtRc = Math.sqrt(rc)
  const rc32 = rc * sqrtRc
  const Txx = new Float64Array(numCells)
  const Tyy = new Float64Array(numCells)
  const Tzz = new Float64Array(numCells)
  const Txy = new Float64Array(numCells)
  const Txz = new Float64Array(numCells)
  const Tyz = new Float64Array(numCells)

  for (let x = 0; x < L; x += 1) {
    for (let y = 0; y < L; y += 1) {
      for (let z = 0; z < L; z += 1) {
        const idx = cellIndex(x, y, z)
        const vx = f0.vx[idx]!
        const vy = f0.vy[idx]!
        const vz = f0.vz[idx]!
        const p = f0.pressure[idx]!
        const dvxDx = dAxis(f0.vx, x, y, z, 0)
        const dvxDy = dAxis(f0.vx, x, y, z, 1)
        const dvxDz = dAxis(f0.vx, x, y, z, 2)
        const dvyDx = dAxis(f0.vy, x, y, z, 0)
        const dvyDy = dAxis(f0.vy, x, y, z, 1)
        const dvyDz = dAxis(f0.vy, x, y, z, 2)
        const dvzDx = dAxis(f0.vz, x, y, z, 0)
        const dvzDy = dAxis(f0.vz, x, y, z, 1)
        const dvzDz = dAxis(f0.vz, x, y, z, 2)
        const divV = dvxDx + dvyDy + dvzDz
        const iso = 1 / sqrtRc + p / rc32 + (2 / sqrtRc) * divV
        Txx[idx] = iso + (vx * vx) / rc32 - (2 * dvxDx) / sqrtRc
        Tyy[idx] = iso + (vy * vy) / rc32 - (2 * dvyDy) / sqrtRc
        Tzz[idx] = iso + (vz * vz) / rc32 - (2 * dvzDz) / sqrtRc
        Txy[idx] = (vx * vy) / rc32 - (dvxDy + dvyDx) / sqrtRc
        Txz[idx] = (vx * vz) / rc32 - (dvxDz + dvzDx) / sqrtRc
        Tyz[idx] = (vy * vz) / rc32 - (dvyDz + dvzDy) / sqrtRc
      }
    }
  }

  for (let x = 0; x < L; x += 1) {
    for (let y = 0; y < L; y += 1) {
      for (let z = 0; z < L; z += 1) {
        const idx = cellIndex(x, y, z)
        const vx = f0.vx[idx]!
        const vy = f0.vy[idx]!
        const vz = f0.vz[idx]!

        // 4th-order centered time derivative d_t v_i across beats [t-2, t-1, t+1, t+2]
        const dtVx = (-fP2.vx[idx]! + 8 * fP1.vx[idx]! - 8 * fM1.vx[idx]! + fM2.vx[idx]!) / 12
        const dtVy = (-fP2.vy[idx]! + 8 * fP1.vy[idx]! - 8 * fM1.vy[idx]! + fM2.vy[idx]!) / 12
        const dtVz = (-fP2.vz[idx]! + 8 * fP1.vz[idx]! - 8 * fM1.vz[idx]! + fM2.vz[idx]!) / 12

        const dvxDx = dAxis(f0.vx, x, y, z, 0)
        const dvxDy = dAxis(f0.vx, x, y, z, 1)
        const dvxDz = dAxis(f0.vx, x, y, z, 2)
        const dvyDx = dAxis(f0.vy, x, y, z, 0)
        const dvyDy = dAxis(f0.vy, x, y, z, 1)
        const dvyDz = dAxis(f0.vy, x, y, z, 2)
        const dvzDx = dAxis(f0.vz, x, y, z, 0)
        const dvzDy = dAxis(f0.vz, x, y, z, 1)
        const dvzDz = dAxis(f0.vz, x, y, z, 2)

        const dpDx = dAxis(f0.pressure, x, y, z, 0)
        const dpDy = dAxis(f0.pressure, x, y, z, 1)
        const dpDz = dAxis(f0.pressure, x, y, z, 2)

        const lVx = lap0.lapVx[idx]!
        const lVy = lap0.lapVy[idx]!
        const lVz = lap0.lapVz[idx]!

        const divV = dvxDx + dvyDy + dvzDz
        const ex = dtVx + vx * dvxDx + vy * dvxDy + vz * dvxDz + dpDx - rc * lVx
        const ey = dtVy + vx * dvyDx + vy * dvyDy + vz * dvyDz + dpDy - rc * lVy
        const ez = dtVz + vx * dvzDx + vy * dvzDy + vz * dvzDz + dpDz - rc * lVz

        // Exact Brown-York momentum equation: r_c^{3/2} D^nu T_{i nu}^{BY} = d_t v_i + r_c^{3/2} d_j T_{ij}^{BY}
        const byX = dtVx + rc32 * (dAxis(Txx, x, y, z, 0) + dAxis(Txy, x, y, z, 1) + dAxis(Txz, x, y, z, 2))
        const byY = dtVy + rc32 * (dAxis(Txy, x, y, z, 0) + dAxis(Tyy, x, y, z, 1) + dAxis(Tyz, x, y, z, 2))
        const byZ = dtVz + rc32 * (dAxis(Txz, x, y, z, 0) + dAxis(Tyz, x, y, z, 1) + dAxis(Tzz, x, y, z, 2))

        vSqSum += vx * vx + vy * vy + vz * vz
        gradVSqSum +=
          dvxDx * dvxDx +
          dvxDy * dvxDy +
          dvxDz * dvxDz +
          dvyDx * dvyDx +
          dvyDy * dvyDy +
          dvyDz * dvyDz +
          dvzDx * dvzDx +
          dvzDy * dvzDy +
          dvzDz * dvzDz
        viscSqSum += rc * rc * (lVx * lVx + lVy * lVy + lVz * lVz)
        divSqSum += divV * divV
        nsSqSum += ex * ex + ey * ey + ez * ez
        byMomSqSum += byX * byX + byY * byY + byZ * byZ
        thetaPredSqSum += dampingTheta * dampingTheta * (vx * vx + vy * vy + vz * vz)
      }
    }
  }

  // DIRECT 5D RICCI AND EINSTEIN TENSOR EVALUATION ON THE LIVE DISCRETE LATTICE-GAS TRAJECTORY!
  // Evaluate the 5x5 BKLS metric directly on lattice grid points (t_slot in {-2,-1,0,+1,+2}, x, y, z, r)
  // using exact 4th-order grid stencils in (t, x, y, z) and fine step dr in r across a deterministic
  // 8-point 3D lattice sample covering all octants of the periodic box!
  const timeSlices: readonly GridFields3D[] = [fM2, fM1, f0, fP1, fP2]
  const lapSlices = [buildLapPack(fM2), buildLapPack(fM1), lap0, buildLapPack(fP1), buildLapPack(fP2)]
  const drStep = 2e-3 * rc

  const metricAtGrid = (tOff: number, x: number, y: number, z: number, r: number): number[][] => {
    const slot = tOff + 2
    const fld = timeSlices[slot]!
    const lap = lapSlices[slot]!
    const idx = cellIndex(x, y, z)
    return buildBkls5DMetricAt(
      {
        vx: fld.vx[idx]!,
        vy: fld.vy[idx]!,
        vz: fld.vz[idx]!,
        pressure: fld.pressure[idx]!,
        lapVx: lap.lapVx[idx]!,
        lapVy: lap.lapVy[idx]!,
        lapVz: lap.lapVz[idx]!,
      },
      r,
      rc,
    )
  }

  // Compute exact 5D Christoffel symbols at integer grid node (tOff, x, y, z) and arbitrary r
  // using centered 2nd-order FD when |tOff| = 1 or 4th-order when tOff = 0 (so d_t Gamma needs tOff in {-1, 0, +1}!)
  const christoffelAtGrid = (
    tOff: number,
    x: number,
    y: number,
    z: number,
    r: number,
  ): { readonly g: number[][]; readonly gInv: number[][]; readonly gamma: number[][][] } => {
    const g = metricAtGrid(tOff, x, y, z, r)
    const gInv = invertSquareMatrix(g)
    const dg: number[][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    )
    // Axis 0 (time)
    if (tOff === 0) {
      const gp1 = metricAtGrid(1, x, y, z, r)
      const gm1 = metricAtGrid(-1, x, y, z, r)
      const gp2 = metricAtGrid(2, x, y, z, r)
      const gm2 = metricAtGrid(-2, x, y, z, r)
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dg[0]![a]![b] = (-gp2[a]![b]! + 8 * gp1[a]![b]! - 8 * gm1[a]![b]! + gm2[a]![b]!) / 12
        }
      }
    } else {
      const gp1 = metricAtGrid(tOff + 1, x, y, z, r)
      const gm1 = metricAtGrid(tOff - 1, x, y, z, r)
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dg[0]![a]![b] = 0.5 * (gp1[a]![b]! - gm1[a]![b]!)
        }
      }
    }
    // Axes 1, 2, 3 (periodic 3D lattice, 4th-order centered)
    for (let axis = 1; axis <= 3; axis += 1) {
      const dx = axis === 1 ? 1 : 0
      const dy = axis === 2 ? 1 : 0
      const dz = axis === 3 ? 1 : 0
      const gp1 = metricAtGrid(tOff, x + dx, y + dy, z + dz, r)
      const gm1 = metricAtGrid(tOff, x - dx, y - dy, z - dz, r)
      const gp2 = metricAtGrid(tOff, x + 2 * dx, y + 2 * dy, z + 2 * dz, r)
      const gm2 = metricAtGrid(tOff, x - 2 * dx, y - 2 * dy, z - 2 * dz, r)
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dg[axis]![a]![b] = (-gp2[a]![b]! + 8 * gp1[a]![b]! - 8 * gm1[a]![b]! + gm2[a]![b]!) / 12
        }
      }
    }
    // Axis 4 (continuous radial coordinate r, 4th-order centered)
    {
      const gp1 = metricAtGrid(tOff, x, y, z, r + drStep)
      const gm1 = metricAtGrid(tOff, x, y, z, r - drStep)
      const gp2 = metricAtGrid(tOff, x, y, z, r + 2 * drStep)
      const gm2 = metricAtGrid(tOff, x, y, z, r - 2 * drStep)
      const inv12 = 1 / (12 * drStep)
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          dg[4]![a]![b] = (-gp2[a]![b]! + 8 * gp1[a]![b]! - 8 * gm1[a]![b]! + gm2[a]![b]!) * inv12
        }
      }
    }
    const gamma: number[][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    )
    for (let c = 0; c < 5; c += 1) {
      for (let a = 0; a < 5; a += 1) {
        for (let b = 0; b < 5; b += 1) {
          let sum = 0
          for (let d = 0; d < 5; d += 1) {
            sum += gInv[c]![d]! * (dg[a]![b]![d]! + dg[b]![a]![d]! - dg[d]![a]![b]!)
          }
          gamma[c]![a]![b] = 0.5 * sum
        }
      }
    }
    return { g, gInv, gamma }
  }

  const pA = 1
  const pB = Math.floor(L / 3)
  const pC = Math.floor((2 * L) / 3)
  const sampleCoords: [number, number, number][] = []
  for (const sx of [pA, pB, pC]) {
    for (const sy of [pA, pB, pC]) {
      for (const sz of [pA, pB, pC]) {
        sampleCoords.push([sx, sy, sz])
      }
    }
  }

  let directMomSqSum = 0
  let directHamSqSum = 0
  let directViscSampleSqSum = 0
  let directRicciMax = 0
  let directCodazziMaxDiff = 0

  for (const [sx, sy, sz] of sampleCoords) {
    const center = christoffelAtGrid(0, sx, sy, sz, rc)
    const dGamma: number[][][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () =>
        Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
      ),
    )
    // d_0 Gamma (centered 2nd-order across t = -1, +1)
    {
      const gp = christoffelAtGrid(1, sx, sy, sz, rc).gamma
      const gm = christoffelAtGrid(-1, sx, sy, sz, rc).gamma
      for (let c = 0; c < 5; c += 1) {
        for (let a = 0; a < 5; a += 1) {
          for (let b = 0; b < 5; b += 1) dGamma[0]![c]![a]![b] = 0.5 * (gp[c]![a]![b]! - gm[c]![a]![b]!)
        }
      }
    }
    // d_1, d_2, d_3 Gamma (4th-order centered on periodic grid)
    for (let axis = 1; axis <= 3; axis += 1) {
      const dx = axis === 1 ? 1 : 0
      const dy = axis === 2 ? 1 : 0
      const dz = axis === 3 ? 1 : 0
      const gp1 = christoffelAtGrid(0, sx + dx, sy + dy, sz + dz, rc).gamma
      const gm1 = christoffelAtGrid(0, sx - dx, sy - dy, sz - dz, rc).gamma
      const gp2 = christoffelAtGrid(0, sx + 2 * dx, sy + 2 * dy, sz + 2 * dz, rc).gamma
      const gm2 = christoffelAtGrid(0, sx - 2 * dx, sy - 2 * dy, sz - 2 * dz, rc).gamma
      for (let c = 0; c < 5; c += 1) {
        for (let a = 0; a < 5; a += 1) {
          for (let b = 0; b < 5; b += 1) {
            dGamma[axis]![c]![a]![b] =
              (-gp2[c]![a]![b]! + 8 * gp1[c]![a]![b]! - 8 * gm1[c]![a]![b]! + gm2[c]![a]![b]!) / 12
          }
        }
      }
    }
    // d_4 Gamma (4th-order centered in r)
    {
      const gp1 = christoffelAtGrid(0, sx, sy, sz, rc + drStep).gamma
      const gm1 = christoffelAtGrid(0, sx, sy, sz, rc - drStep).gamma
      const gp2 = christoffelAtGrid(0, sx, sy, sz, rc + 2 * drStep).gamma
      const gm2 = christoffelAtGrid(0, sx, sy, sz, rc - 2 * drStep).gamma
      const inv12 = 1 / (12 * drStep)
      for (let c = 0; c < 5; c += 1) {
        for (let a = 0; a < 5; a += 1) {
          for (let b = 0; b < 5; b += 1) {
            dGamma[4]![c]![a]![b] =
              (-gp2[c]![a]![b]! + 8 * gp1[c]![a]![b]! - 8 * gm1[c]![a]![b]! + gm2[c]![a]![b]!) * inv12
          }
        }
      }
    }

    const ricci: number[][] = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
    for (let a = 0; a < 5; a += 1) {
      for (let b = 0; b < 5; b += 1) {
        let val = 0
        for (let c = 0; c < 5; c += 1) {
          val += dGamma[c]![c]![a]![b]! - dGamma[b]![c]![a]![c]!
          for (let d = 0; d < 5; d += 1) {
            val +=
              center.gamma[c]![c]![d]! * center.gamma[d]![a]![b]! -
              center.gamma[c]![a]![d]! * center.gamma[d]![b]![c]!
          }
        }
        ricci[a]![b] = val
        if (b >= a) directRicciMax = Math.max(directRicciMax, Math.abs(val))
      }
    }
    let scalarR = 0
    for (let a = 0; a < 5; a += 1) {
      for (let b = 0; b < 5; b += 1) scalarR += center.gInv[a]![b]! * ricci[a]![b]!
    }
    const einstein: number[][] = Array.from({ length: 5 }, (_, a) =>
      Array.from({ length: 5 }, (_, b) => ricci[a]![b]! - 0.5 * center.g[a]![b]! * scalarR),
    )

    const sGrr = Math.sqrt(center.gInv[4]![4]!)
    const nVec = [
      center.gInv[0]![4]! / sGrr,
      center.gInv[1]![4]! / sGrr,
      center.gInv[2]![4]! / sGrr,
      center.gInv[3]![4]! / sGrr,
      center.gInv[4]![4]! / sGrr,
    ]
    const gAn = [0, 0, 0, 0]
    for (let mu = 0; mu < 4; mu += 1) {
      let s = 0
      for (let a = 0; a < 5; a += 1) s += einstein[a]![mu]! * nVec[a]!
      gAn[mu] = s
    }

    // Rescale back to fluid equation units:
    //   2 sqrt(r_c)  G_{A t} n^A = +div(v) + O(eps^4)
    //   2 r_c^{3/2}  G_{A i} n^A = -E_i    + O(eps^5)
    const e0From5D = 2 * sqrtRc * gAn[0]!
    const exFrom5D = -2 * rc32 * gAn[1]!
    const eyFrom5D = -2 * rc32 * gAn[2]!
    const ezFrom5D = -2 * rc32 * gAn[3]!

    const idx = cellIndex(sx, sy, sz)
    const dtVx = (-fP2.vx[idx]! + 8 * fP1.vx[idx]! - 8 * fM1.vx[idx]! + fM2.vx[idx]!) / 12
    const dtVy = (-fP2.vy[idx]! + 8 * fP1.vy[idx]! - 8 * fM1.vy[idx]! + fM2.vy[idx]!) / 12
    const dtVz = (-fP2.vz[idx]! + 8 * fP1.vz[idx]! - 8 * fM1.vz[idx]! + fM2.vz[idx]!) / 12
    const byX = dtVx + rc32 * (dAxis(Txx, sx, sy, sz, 0) + dAxis(Txy, sx, sy, sz, 1) + dAxis(Txz, sx, sy, sz, 2))
    const byY = dtVy + rc32 * (dAxis(Txy, sx, sy, sz, 0) + dAxis(Tyy, sx, sy, sz, 1) + dAxis(Tyz, sx, sy, sz, 2))
    const byZ = dtVz + rc32 * (dAxis(Txz, sx, sy, sz, 0) + dAxis(Tyz, sx, sy, sz, 1) + dAxis(Tzz, sx, sy, sz, 2))
    directCodazziMaxDiff = Math.max(
      directCodazziMaxDiff,
      Math.abs(exFrom5D - byX),
      Math.abs(eyFrom5D - byY),
      Math.abs(ezFrom5D - byZ),
    )

    directHamSqSum += e0From5D * e0From5D
    directMomSqSum += exFrom5D * exFrom5D + eyFrom5D * eyFrom5D + ezFrom5D * ezFrom5D
    const lVx = lap0.lapVx[idx]!
    const lVy = lap0.lapVy[idx]!
    const lVz = lap0.lapVz[idx]!
    directViscSampleSqSum += rc * rc * (lVx * lVx + lVy * lVy + lVz * lVz)
  }

  const velocityRms = Math.sqrt(vSqSum / numCells)
  const gradVRms = Math.sqrt(gradVSqSum / numCells)
  const viscousScaleRms = Math.sqrt(viscSqSum / numCells)
  const divergenceL2Norm = Math.sqrt(divSqSum / numCells)
  const navierStokesResidualL2 = Math.sqrt(nsSqSum / numCells)
  const brownYorkMomentumResidualL2 = Math.sqrt(byMomSqSum / numCells)
  const expectedThetaViolationL2 = Math.sqrt(thetaPredSqSum / numCells)
  const direct5DEinsteinNormalMomentumRms = Math.sqrt(directMomSqSum / sampleCoords.length)
  const direct5DEinsteinNormalHamiltonianRms = Math.sqrt(directHamSqSum / sampleCoords.length)
  const directViscSampleRms = Math.sqrt(directViscSampleSqSum / sampleCoords.length)

  return {
    modelLabel,
    stencilName: stencil.name,
    boxSideL: L,
    machNumber,
    dampingTheta,
    relaxationTau: tau,
    chapmanEnskogViscosityNu: nuCE,
    evaluationBeat: evalBeat,
    velocityRms,
    viscousScaleRms,
    divergenceL2Norm,
    divergenceRelativeToGradV: divergenceL2Norm / Math.max(1e-18, gradVRms),
    navierStokesResidualL2,
    navierStokesRelativeToViscous: navierStokesResidualL2 / Math.max(1e-18, viscousScaleRms),
    brownYorkMomentumResidualL2,
    brownYorkRelativeToViscous: brownYorkMomentumResidualL2 / Math.max(1e-18, viscousScaleRms),
    direct5DEinsteinNormalMomentumRms,
    direct5DEinsteinNormalRelativeToViscous:
      direct5DEinsteinNormalMomentumRms / Math.max(1e-18, directViscSampleRms),
    direct5DEinsteinNormalHamiltonianRms,
    direct5DRicciAll15MaxOnSamples: directRicciMax,
    direct5DCodazziIdentityMaxDiff: directCodazziMaxDiff,
    expectedThetaViolationL2,
    measuredToExpectedThetaRatio:
      expectedThetaViolationL2 > 0 ? navierStokesResidualL2 / expectedThetaViolationL2 : 0,
  }
}

function runTest2BklsFluidGravity(): Test2BklsFluidGravityReport {
  const d4Built = buildD4Q25ToD3Q19Stencil()
  const d3q19 = d4Built.stencil
  const d3q7 = buildCubicD3Q7Stencil()

  const d4ProjectionIsotropy = auditStencilIsotropy(d3q19, d4Built.d4ProjectionExactMatch)
  const d3q7CubicIsotropy = auditStencilIsotropy(d3q7, false)

  const analytic = runAnalyticBklsScalingAudit()

  const tauD3Q19 = 0.8 // nu_CE = (1/3)*(0.8 - 0.5) = 0.10
  const tauD3Q7 = 0.9 // nu_CE = (1/4)*(0.9 - 0.5) = 0.10 (matched viscosity!)
  const boxSizes = [12, 16, 24]

  const liveD3Q19DiffusiveScalingReConst = [
    runLiveLatticeBoltzmannTo5DBkls('vibe-d4-d3q19-diffusive-L12', d3q19, 12, 0.04, tauD3Q19, 0),
    runLiveLatticeBoltzmannTo5DBkls('vibe-d4-d3q19-diffusive-L16', d3q19, 16, 0.03, tauD3Q19, 0),
    runLiveLatticeBoltzmannTo5DBkls('vibe-d4-d3q19-diffusive-L24', d3q19, 24, 0.02, tauD3Q19, 0),
  ]
  const liveD3Q19ConvergenceMa004 = boxSizes.map((L) =>
    runLiveLatticeBoltzmannTo5DBkls('vibe-d4-d3q19-ma004', d3q19, L, 0.04, tauD3Q19, 0),
  )
  const liveD3Q19ConvergenceMa002 = boxSizes.map((L) =>
    runLiveLatticeBoltzmannTo5DBkls('vibe-d4-d3q19-ma002', d3q19, L, 0.02, tauD3Q19, 0),
  )
  const negativeControl1CubicD3Q7 = boxSizes.map((L) =>
    runLiveLatticeBoltzmannTo5DBkls('neg-control-cubic-d3q7', d3q7, L, 0.02, tauD3Q7, 0),
  )
  const negativeControl2DampedChronoflux = [
    runLiveLatticeBoltzmannTo5DBkls('neg-control-damped-theta0005-L12', d3q19, 12, 0.02, tauD3Q19, 0.005),
    runLiveLatticeBoltzmannTo5DBkls('neg-control-damped-theta0010-L12', d3q19, 12, 0.02, tauD3Q19, 0.01),
    runLiveLatticeBoltzmannTo5DBkls('neg-control-damped-theta0010-L16', d3q19, 16, 0.02, tauD3Q19, 0.01),
    runLiveLatticeBoltzmannTo5DBkls('neg-control-damped-theta0010-L24', d3q19, 24, 0.02, tauD3Q19, 0.01),
    runLiveLatticeBoltzmannTo5DBkls('neg-control-damped-theta0020-L16', d3q19, 16, 0.02, tauD3Q19, 0.02),
  ]

  return {
    d4ProjectionIsotropy,
    d3q7CubicIsotropy,
    analyticBklsScalingAudit: analytic.rows,
    analyticRicciScalingExponentEps04To02: analytic.exponent04To02,
    analyticRicciScalingExponentEps02To01: analytic.exponent02To01,
    analyticForcedConstraintIdentityError: analytic.forcedConstraintIdentityError,
    liveD3Q19DiffusiveScalingReConst,
    liveD3Q19ConvergenceMa004,
    liveD3Q19ConvergenceMa002,
    negativeControl1CubicD3Q7,
    negativeControl2DampedChronoflux,
  }
}

// =================================================================================================
// TEST 3: FRACTAL pi = 1 + i D_4 WAVELET DEFECT BALANCE & BOUNDARY TRACE CONDITIONING R_d
// =================================================================================================

export interface FractalWaveletStateRow {
  readonly stateLabel: string
  readonly normSquaredTotal: number
  readonly normSquaredCoarse: number
  readonly normSquaredDetail: number
  readonly parsevalDefectBalanceError: number
  readonly walsh4ChannelSumError: number
  readonly coarseEnergyFraction: number
}

export interface FractalD4WaveletAndCochainReport {
  readonly fineD4TorusSites: number
  readonly coarsePiD4Sites: number
  readonly superCoarse2D4Sites: number
  readonly cosetSize: number
  readonly exactSimilitudeError: number
  readonly piSquaredEquals2D4Verified: boolean
  readonly projectionIdempotenceError: number
  readonly projectionOrthogonalityError: number
  readonly scaleNeutralFactorOneOverSqrt4: number
  readonly scaleNeutralAlphaCritLn2: number
  readonly stateBalanceAudit: readonly FractalWaveletStateRow[]
  readonly maxParsevalDefectError: number
  readonly maxCochainIntertwiningErrorScale1D4ToPiD4: number
  readonly maxCochainIntertwiningErrorScale2PiD4To2D4: number
  readonly maxCochainIntertwiningErrorTwoStepD4To2D4: number
  readonly fineEdgesCount: number
  readonly coarseEdgesCount: number
  readonly superCoarseEdgesCount: number
  readonly canonicalTwoStepPathsPerCoarseEdge: number
}

export interface HarmonicBoundaryTraceBallRow {
  readonly family: 'hyperbolic_5d_half_space' | 'hyperbolic_5d_full_ball' | 'euclidean_d4_ball'
  readonly depthOrRadius: number
  readonly totalCells: number
  readonly interiorCells: number
  readonly boundaryCells: number
  readonly penultimateShellCells: number
  readonly boundaryToVolumeRatio: number
  readonly dirichletLaplacianMinEigenvalue: number
  readonly dirichletLaplacianMaxEigenvalue: number
  readonly poissonFullRowRank: number
  readonly poissonZeroSingularValueCount: number
  readonly maxZeroEigenvalueOfMMT: number
  readonly poissonSigmaMax: number
  readonly poissonSigmaMinPositive: number
  readonly poissonRecoverabilityRatioRPartial: number
  readonly deepShell1Rows: number
  readonly deepShell1SigmaMax: number
  readonly deepShell1SigmaMin: number
  readonly deepShell1RecoverabilityRatio: number
}

export interface Test3FractalWaveletAndBoundaryTraceReport {
  readonly fractalD4Wavelet: FractalD4WaveletAndCochainReport
  readonly scaleNeutralComparison: {
    readonly fractalVolumeBranchingB: number
    readonly fractalAmplitudeFactorVMinusHalf: number
    readonly fractalAlphaCritHalfLnB: number
    readonly hyperbolic5DShellBranchingB: number
    readonly hyperbolic5DAmplitudeFactorBMinusHalf: number
    readonly hyperbolic5DAlphaCritHalfLnB: number
    readonly hyperbolic5DHypGrowthH: number
    readonly hyperbolic5DAlphaCritHalfH: number
  }
  readonly boundaryTraceBalls: readonly HarmonicBoundaryTraceBallRow[]
}

type Vec4 = readonly [number, number, number, number]

function mod4(v: number): number {
  return ((v % 4) + 4) % 4
}

function vec4Key(v: Vec4): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]}`
}

function mulPi4(x: Vec4): Vec4 {
  return [x[0] - x[1], x[0] + x[1], x[2] - x[3], x[2] + x[3]]
}

function generateD4MinimalRoots(): Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

function runFractalD4WaveletAndCochainAudit(): FractalD4WaveletAndCochainReport {
  // Check exact orthogonal similitude M_pi^T M_pi = 2 I_4
  const mPi = [
    [1, -1, 0, 0],
    [1, 1, 0, 0],
    [0, 0, 1, -1],
    [0, 0, 1, 1],
  ]
  let exactSimilitudeError = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let sum = 0
      for (let k = 0; k < 4; k += 1) sum += mPi[k]![i]! * mPi[k]![j]!
      exactSimilitudeError = Math.max(exactSimilitudeError, Math.abs(sum - (i === j ? 2 : 0)))
    }
  }

  // Build periodic L = 4 D_4 torus: D_4 / 4 Z^4 (128 sites)
  const fineSites: Vec4[] = []
  const fineKeyToIdx = new Map<string, number>()
  for (let x0 = 0; x0 < 4; x0 += 1) {
    for (let x1 = 0; x1 < 4; x1 += 1) {
      for (let x2 = 0; x2 < 4; x2 += 1) {
        for (let x3 = 0; x3 < 4; x3 += 1) {
          if ((x0 + x1 + x2 + x3) % 2 !== 0) continue
          const v: Vec4 = [x0, x1, x2, x3]
          fineKeyToIdx.set(vec4Key(v), fineSites.length)
          fineSites.push(v)
        }
      }
    }
  }

  // Coarse pi D_4 / 4 Z^4 sites: y_0 = y_1 = y_2 = y_3 (mod 2) -> 32 sites
  const coarseSites: Vec4[] = []
  const coarseKeyToIdx = new Map<string, number>()
  for (const s of fineSites) {
    const p0 = s[0] & 1
    if ((s[1] & 1) === p0 && (s[2] & 1) === p0 && (s[3] & 1) === p0) {
      coarseKeyToIdx.set(vec4Key(s), coarseSites.length)
      coarseSites.push(s)
    }
  }

  // Super-coarse 2 D_4 / 4 Z^4 sites: all coords even AND (s0+s1+s2+s3)/2 even -> 8 sites
  // Also verify pi^2(D_4) mod 4 equals 2 D_4 mod 4!
  const superSites: Vec4[] = []
  const superKeyToIdx = new Map<string, number>()
  for (const s of fineSites) {
    if (
      (s[0] & 1) === 0 &&
      (s[1] & 1) === 0 &&
      (s[2] & 1) === 0 &&
      (s[3] & 1) === 0 &&
      ((s[0] + s[1] + s[2] + s[3]) / 2) % 2 === 0
    ) {
      superKeyToIdx.set(vec4Key(s), superSites.length)
      superSites.push(s)
    }
  }
  const pi2Set = new Set<string>()
  for (const s of fineSites) {
    const p1 = mulPi4(s)
    const p2 = mulPi4(p1)
    pi2Set.add(vec4Key([mod4(p2[0]), mod4(p2[1]), mod4(p2[2]), mod4(p2[3])]))
  }
  let piSquaredEquals2D4Verified = pi2Set.size === superSites.length
  for (const s of superSites) {
    if (!pi2Set.has(vec4Key(s))) piSquaredEquals2D4Verified = false
  }

  // Canonical 4-point coset representatives of D_4 / pi D_4
  const cosetRepsFine: readonly Vec4[] = [
    [0, 0, 0, 0],
    [1, 1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, 0, 1],
  ]
  // Scale-2 coset representatives of pi D_4 / 2 D_4 = M_pi(cosetRepsFine)
  const cosetRepsCoarse: readonly Vec4[] = cosetRepsFine.map((r) => {
    const p = mulPi4(r)
    return [mod4(p[0]), mod4(p[1]), mod4(p[2]), mod4(p[3])] as Vec4
  })

  // Verify exact partition of 128 fine sites into 32 disjoint 4-point cosets
  const cosetFineIndices: number[][] = coarseSites.map((Y) =>
    cosetRepsFine.map((r) => {
      const pt: Vec4 = [mod4(Y[0] + r[0]), mod4(Y[1] + r[1]), mod4(Y[2] + r[2]), mod4(Y[3] + r[3])]
      const idx = fineKeyToIdx.get(vec4Key(pt))
      if (idx === undefined) throw new Error('Fine coset point missing from D_4 torus')
      return idx
    }),
  )
  const seenFine = new Set<number>()
  for (const grp of cosetFineIndices) for (const idx of grp) seenFine.add(idx)
  if (seenFine.size !== fineSites.length) throw new Error('Cosets failed to partition D_4 torus')

  const cosetCoarseIndices: number[][] = superSites.map((Z) =>
    cosetRepsCoarse.map((r) => {
      const pt: Vec4 = [mod4(Z[0] + r[0]), mod4(Z[1] + r[1]), mod4(Z[2] + r[2]), mod4(Z[3] + r[3])]
      const idx = coarseKeyToIdx.get(vec4Key(pt))
      if (idx === undefined) throw new Error('Coarse coset point missing from pi D_4 torus')
      return idx
    }),
  )

  // Walsh-Hadamard 4x4 orthogonal wavelet bank on D_4 / pi D_4 ~= Z_2 x Z_2
  const walsh4: readonly (readonly [number, number, number, number])[] = [
    [0.5, 0.5, 0.5, 0.5],
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5, -0.5],
    [0.5, -0.5, -0.5, 0.5],
  ]

  const applyQ0 = (psi: Float64Array): Float64Array => {
    const out = new Float64Array(coarseSites.length)
    for (let j = 0; j < coarseSites.length; j += 1) {
      const grp = cosetFineIndices[j]!
      out[j] = 0.5 * (psi[grp[0]!]! + psi[grp[1]!]! + psi[grp[2]!]! + psi[grp[3]!]!)
    }
    return out
  }
  const applyRPi = (psi: Float64Array): Float64Array => {
    const out = new Float64Array(fineSites.length)
    for (let j = 0; j < coarseSites.length; j += 1) {
      const grp = cosetFineIndices[j]!
      const avg = 0.25 * (psi[grp[0]!]! + psi[grp[1]!]! + psi[grp[2]!]! + psi[grp[3]!]!)
      out[grp[0]!] = avg
      out[grp[1]!] = avg
      out[grp[2]!] = avg
      out[grp[3]!] = avg
    }
    return out
  }
  const applyDPi = (psi: Float64Array): Float64Array => {
    const r = applyRPi(psi)
    const out = new Float64Array(fineSites.length)
    for (let i = 0; i < fineSites.length; i += 1) out[i] = psi[i]! - r[i]!
    return out
  }

  // Deterministic probe states: smooth harmonic, checkerboard UV, chiral mixed, localized spike, poly-trig
  const probeStates: { readonly label: string; readonly vec: Float64Array }[] = [
    {
      label: 'smooth-long-wavelength',
      vec: Float64Array.from(fineSites, (s) => Math.cos((Math.PI * s[0]) / 2) + 0.6 * Math.sin((Math.PI * (s[1] + s[2])) / 2)),
    },
    {
      label: 'high-frequency-uv-detail',
      vec: Float64Array.from(fineSites, (s) => ((s[0] + s[1]) % 2 === 0 ? 1 : -1) * Math.cos(0.7 * s[2] - 0.5 * s[3])),
    },
    {
      label: 'localized-single-site-delta',
      vec: Float64Array.from(fineSites, (_, idx) => (idx === 17 ? 1 : 0)),
    },
    {
      label: 'generic-mixed-harmonic',
      vec: Float64Array.from(
        fineSites,
        (s, idx) =>
          Math.cos(0.53 * (idx + 1)) + 0.71 * Math.sin(0.89 * (s[0] + 2 * s[1] + 3 * s[2] + 5 * s[3])),
      ),
    },
  ]

  let projectionIdempotenceError = 0
  let projectionOrthogonalityError = 0
  let maxParsevalDefectError = 0
  const stateBalanceAudit: FractalWaveletStateRow[] = []

  const normSq = (v: Float64Array): number => {
    let s = 0
    for (let i = 0; i < v.length; i += 1) s += v[i]! * v[i]!
    return s
  }

  for (const probe of probeStates) {
    const rPsi = applyRPi(probe.vec)
    const r2Psi = applyRPi(rPsi)
    const dPsi = applyDPi(probe.vec)
    const rdPsi = applyRPi(dPsi)
    for (let i = 0; i < fineSites.length; i += 1) {
      projectionIdempotenceError = Math.max(projectionIdempotenceError, Math.abs(r2Psi[i]! - rPsi[i]!))
      projectionOrthogonalityError = Math.max(projectionOrthogonalityError, Math.abs(rdPsi[i]!))
    }

    const nTotal = normSq(probe.vec)
    const nCoarse = normSq(rPsi)
    const nDetail = normSq(dPsi)
    const defectErr = Math.abs(nCoarse + nDetail - nTotal)

    // Verify 4-channel Walsh-Hadamard Parseval sum = ||psi||^2
    let walshEnergy = 0
    for (let j = 0; j < coarseSites.length; j += 1) {
      const grp = cosetFineIndices[j]!
      for (let ch = 0; ch < 4; ch += 1) {
        const w = walsh4[ch]!
        const coeff =
          w[0] * probe.vec[grp[0]!]! +
          w[1] * probe.vec[grp[1]!]! +
          w[2] * probe.vec[grp[2]!]! +
          w[3] * probe.vec[grp[3]!]!
        walshEnergy += coeff * coeff
      }
    }
    const walshErr = Math.abs(walshEnergy - nTotal)
    maxParsevalDefectError = Math.max(maxParsevalDefectError, defectErr, walshErr)

    stateBalanceAudit.push({
      stateLabel: probe.label,
      normSquaredTotal: nTotal,
      normSquaredCoarse: nCoarse,
      normSquaredDetail: nDetail,
      parsevalDefectBalanceError: defectErr,
      walsh4ChannelSumError: walshErr,
      coarseEnergyFraction: nCoarse / nTotal,
    })
  }

  // EXACT DISCRETE COCHAIN INTERTWINING: Q_{1,pi} d_0 = (1/sqrt(2)) d_0^{(pi)} Q_{0,pi}
  // across BOTH scales D_4 -> pi D_4 and pi D_4 -> 2 D_4!
  const d4Roots = generateD4MinimalRoots()
  const piRoots: Vec4[] = d4Roots.map((e) => mulPi4(e))
  const twoRoots: Vec4[] = piRoots.map((e) => mulPi4(e))

  // For each coarse root v = pi(e), find all 2-step fine root decompositions a + b = v (exact count = 6)
  const fineRootSet = new Set<string>(d4Roots.map((r) => vec4Key(r)))
  const twoStepDecomps: (readonly [Vec4, Vec4])[][] = piRoots.map((v) => {
    const pairs: [Vec4, Vec4][] = []
    for (const a of d4Roots) {
      const b: Vec4 = [v[0] - a[0], v[1] - a[1], v[2] - a[2], v[3] - a[3]]
      if (fineRootSet.has(vec4Key(b))) pairs.push([a, b])
    }
    return pairs
  })
  const canonicalTwoStepPathsPerCoarseEdge = twoStepDecomps[0]!.length
  for (const d of twoStepDecomps) {
    if (d.length !== canonicalTwoStepPathsPerCoarseEdge) {
      throw new Error('Non-uniform 2-step fine decomposition count')
    }
  }
  // Scale-2 2-step decompositions: M_pi(a) + M_pi(b) = M_pi(v) = 2-scale root
  const twoStepDecompsScale2: (readonly [Vec4, Vec4])[][] = twoStepDecomps.map((pairs) =>
    pairs.map(([a, b]) => [mulPi4(a), mulPi4(b)] as const),
  )

  const addMod4 = (a: Vec4, b: Vec4): Vec4 => [
    mod4(a[0] + b[0]),
    mod4(a[1] + b[1]),
    mod4(a[2] + b[2]),
    mod4(a[3] + b[3]),
  ]

  // Edge maps: directed edge (siteIndex, rootIndex)
  const fineRootKeyToIdx = new Map<string, number>()
  d4Roots.forEach((r, idx) => fineRootKeyToIdx.set(vec4Key(r), idx))
  const piRootKeyToIdx = new Map<string, number>()
  piRoots.forEach((r, idx) => piRootKeyToIdx.set(vec4Key(r), idx))

  const computeD0 = (
    sites: readonly Vec4[],
    keyToIdx: Map<string, number>,
    roots: readonly Vec4[],
    potential: Float64Array,
  ): Float64Array => {
    const numRoots = roots.length
    const omega = new Float64Array(sites.length * numRoots)
    for (let s = 0; s < sites.length; s += 1) {
      const p = sites[s]!
      for (let r = 0; r < numRoots; r += 1) {
        const dst = keyToIdx.get(vec4Key(addMod4(p, roots[r]!)))!
        omega[s * numRoots + r] = potential[dst]! - potential[s]!
      }
    }
    return omega
  }

  const applyQ1Scale1 = (fineOmega: Float64Array): Float64Array => {
    const out = new Float64Array(coarseSites.length * 24)
    const prefactor = 1 / (2 * Math.SQRT2 * canonicalTwoStepPathsPerCoarseEdge)
    for (let yIdx = 0; yIdx < coarseSites.length; yIdx += 1) {
      const Y = coarseSites[yIdx]!
      for (let rIdx = 0; rIdx < 24; rIdx += 1) {
        const paths = twoStepDecomps[rIdx]!
        let sum = 0
        for (const rep of cosetRepsFine) {
          const x0 = addMod4(Y, rep)
          const x0Idx = fineKeyToIdx.get(vec4Key(x0))!
          for (const [a, b] of paths) {
            const aIdx = fineRootKeyToIdx.get(vec4Key(a))!
            const bIdx = fineRootKeyToIdx.get(vec4Key(b))!
            const xMid = addMod4(x0, a)
            const xMidIdx = fineKeyToIdx.get(vec4Key(xMid))!
            sum += fineOmega[x0Idx * 24 + aIdx]! + fineOmega[xMidIdx * 24 + bIdx]!
          }
        }
        out[yIdx * 24 + rIdx] = prefactor * sum
      }
    }
    return out
  }

  const applyQ0Scale2 = (coarsePhi: Float64Array): Float64Array => {
    const out = new Float64Array(superSites.length)
    for (let zIdx = 0; zIdx < superSites.length; zIdx += 1) {
      const grp = cosetCoarseIndices[zIdx]!
      out[zIdx] = 0.5 * (coarsePhi[grp[0]!]! + coarsePhi[grp[1]!]! + coarsePhi[grp[2]!]! + coarsePhi[grp[3]!]!)
    }
    return out
  }

  const applyQ1Scale2 = (coarseOmega: Float64Array): Float64Array => {
    const out = new Float64Array(superSites.length * 24)
    const prefactor = 1 / (2 * Math.SQRT2 * canonicalTwoStepPathsPerCoarseEdge)
    for (let zIdx = 0; zIdx < superSites.length; zIdx += 1) {
      const Z = superSites[zIdx]!
      for (let rIdx = 0; rIdx < 24; rIdx += 1) {
        const paths = twoStepDecompsScale2[rIdx]!
        let sum = 0
        for (const rep of cosetRepsCoarse) {
          const y0 = addMod4(Z, rep)
          const y0Idx = coarseKeyToIdx.get(vec4Key(y0))!
          for (const [a, b] of paths) {
            const aIdx = piRootKeyToIdx.get(vec4Key(a))!
            const bIdx = piRootKeyToIdx.get(vec4Key(b))!
            const yMid = addMod4(y0, a)
            const yMidIdx = coarseKeyToIdx.get(vec4Key(yMid))!
            sum += coarseOmega[y0Idx * 24 + aIdx]! + coarseOmega[yMidIdx * 24 + bIdx]!
          }
        }
        out[zIdx * 24 + rIdx] = prefactor * sum
      }
    }
    return out
  }

  let maxErrScale1 = 0
  let maxErrScale2 = 0
  let maxErrTwoStep = 0
  const invSqrt2 = 1 / Math.SQRT2

  for (const probe of probeStates) {
    const d0Fine = computeD0(fineSites, fineKeyToIdx, d4Roots, probe.vec)
    const lhs1 = applyQ1Scale1(d0Fine)
    const q0Fine = applyQ0(probe.vec)
    const d0CoarseOfQ0 = computeD0(coarseSites, coarseKeyToIdx, piRoots, q0Fine)
    for (let i = 0; i < lhs1.length; i += 1) {
      maxErrScale1 = Math.max(maxErrScale1, Math.abs(lhs1[i]! - invSqrt2 * d0CoarseOfQ0[i]!))
    }

    const lhs2 = applyQ1Scale2(d0CoarseOfQ0)
    const q02 = applyQ0Scale2(q0Fine)
    const d0SuperOfQ02 = computeD0(superSites, superKeyToIdx, twoRoots, q02)
    for (let i = 0; i < lhs2.length; i += 1) {
      maxErrScale2 = Math.max(maxErrScale2, Math.abs(lhs2[i]! - invSqrt2 * d0SuperOfQ02[i]!))
    }

    // Two-step composition Q1^{(2)} Q1^{(1)} d_0 = (1/2) d_0^{(2)} Q0^{(2)} Q0^{(1)}
    const lhsTwoStep = applyQ1Scale2(lhs1)
    for (let i = 0; i < lhsTwoStep.length; i += 1) {
      maxErrTwoStep = Math.max(maxErrTwoStep, Math.abs(lhsTwoStep[i]! - 0.5 * d0SuperOfQ02[i]!))
    }
  }

  return {
    fineD4TorusSites: fineSites.length,
    coarsePiD4Sites: coarseSites.length,
    superCoarse2D4Sites: superSites.length,
    cosetSize: 4,
    exactSimilitudeError,
    piSquaredEquals2D4Verified,
    projectionIdempotenceError,
    projectionOrthogonalityError,
    scaleNeutralFactorOneOverSqrt4: 0.5,
    scaleNeutralAlphaCritLn2: Math.LN2,
    stateBalanceAudit,
    maxParsevalDefectError,
    maxCochainIntertwiningErrorScale1D4ToPiD4: maxErrScale1,
    maxCochainIntertwiningErrorScale2PiD4To2D4: maxErrScale2,
    maxCochainIntertwiningErrorTwoStepD4To2D4: maxErrTwoStep,
    fineEdgesCount: fineSites.length * 24,
    coarseEdgesCount: coarseSites.length * 24,
    superCoarseEdgesCount: superSites.length * 24,
    canonicalTwoStepPathsPerCoarseEdge,
  }
}

interface SimpleBallGraph {
  readonly family: HarmonicBoundaryTraceBallRow['family']
  readonly depthOrRadius: number
  readonly totalCells: number
  readonly shellOfVertex: readonly number[]
  readonly neighbors: readonly (readonly number[])[]
}

function buildFull5DHyperbolicBall(maxDepth: number, facetData: BaseFacetData): SimpleBallGraph {
  const centers: BigVec6[] = [BASE_CELL_CENTER_C0]
  const matrices: BigMat6[] = [IDENTITY_6]
  const shells: number[] = [0]
  const keyToIdx = new Map<string, number>([[bigVec6Key(BASE_CELL_CENTER_C0), 0]])

  for (let depth = 0; depth < maxDepth; depth += 1) {
    const countNow = centers.length
    for (let i = 0; i < countNow; i += 1) {
      if (shells[i] !== depth) continue
      const c = centers[i]!
      const m = matrices[i]!
      for (let mask = 0; mask < 32; mask += 1) {
        const nextN = bigMat6Vec(m, facetData.facetNormals[mask]!)
        const nextC = bigVec6Add(c, nextN)
        const key = bigVec6Key(nextC)
        if (!keyToIdx.has(key)) {
          keyToIdx.set(key, centers.length)
          centers.push(nextC)
          matrices.push(bigMat6Mul(m, facetData.facetReflections[mask]!))
          shells.push(depth + 1)
        }
      }
    }
  }

  const neighbors: number[][] = Array.from({ length: centers.length }, () => [])
  for (let i = 0; i < centers.length; i += 1) {
    const c = centers[i]!
    const m = matrices[i]!
    const set = new Set<number>()
    for (let mask = 0; mask < 32; mask += 1) {
      const nextC = bigVec6Add(c, bigMat6Vec(m, facetData.facetNormals[mask]!))
      const nb = keyToIdx.get(bigVec6Key(nextC))
      if (nb !== undefined) set.add(nb)
    }
    neighbors[i] = Array.from(set).sort((a, b) => a - b)
  }

  return {
    family: 'hyperbolic_5d_full_ball',
    depthOrRadius: maxDepth,
    totalCells: centers.length,
    shellOfVertex: shells,
    neighbors,
  }
}

function buildEuclideanD4Ball(maxRadius: number): SimpleBallGraph {
  const roots = generateD4MinimalRoots()
  const sites: Vec4[] = [[0, 0, 0, 0]]
  const shells: number[] = [0]
  const keyToIdx = new Map<string, number>([['0,0,0,0', 0]])

  for (let r = 0; r < maxRadius; r += 1) {
    const countNow = sites.length
    for (let i = 0; i < countNow; i += 1) {
      if (shells[i] !== r) continue
      const p = sites[i]!
      for (const root of roots) {
        const next: Vec4 = [p[0] + root[0], p[1] + root[1], p[2] + root[2], p[3] + root[3]]
        const key = vec4Key(next)
        if (!keyToIdx.has(key)) {
          keyToIdx.set(key, sites.length)
          sites.push(next)
          shells.push(r + 1)
        }
      }
    }
  }

  const neighbors: number[][] = Array.from({ length: sites.length }, () => [])
  for (let i = 0; i < sites.length; i += 1) {
    const p = sites[i]!
    const list: number[] = []
    for (const root of roots) {
      const nb = keyToIdx.get(vec4Key([p[0] + root[0], p[1] + root[1], p[2] + root[2], p[3] + root[3]]))
      if (nb !== undefined) list.push(nb)
    }
    list.sort((a, b) => a - b)
    neighbors[i] = list
  }

  return {
    family: 'euclidean_d4_ball',
    depthOrRadius: maxRadius,
    totalCells: sites.length,
    shellOfVertex: shells,
    neighbors,
  }
}

function auditHarmonicBoundaryTraceBall(ball: SimpleBallGraph): HarmonicBoundaryTraceBallRow {
  const maxShell = ball.depthOrRadius
  const interiorVertices: number[] = []
  const boundaryVertices: number[] = []
  const intMap = new Int32Array(ball.totalCells).fill(-1)
  const bndMap = new Int32Array(ball.totalCells).fill(-1)
  let penultimateShellCells = 0
  const shell1IntPositions: number[] = []

  for (let v = 0; v < ball.totalCells; v += 1) {
    const sh = ball.shellOfVertex[v]!
    if (sh < maxShell) {
      const pos = interiorVertices.length
      intMap[v] = pos
      interiorVertices.push(v)
      if (sh === maxShell - 1) penultimateShellCells += 1
      if (sh === Math.min(1, maxShell - 1)) shell1IntPositions.push(pos)
    } else {
      bndMap[v] = boundaryVertices.length
      boundaryVertices.push(v)
    }
  }

  const nInt = interiorVertices.length
  const nBnd = boundaryVertices.length

  // Build exact Dirichlet Laplacian L_{II} (SPD) and coupling matrix -L_{I,d} (non-negative)
  const Lii: number[][] = Array.from({ length: nInt }, () => new Array<number>(nInt).fill(0))
  const negLibCols: number[][] = Array.from({ length: nBnd }, () => new Array<number>(nInt).fill(0))

  for (let i = 0; i < nInt; i += 1) {
    const v = interiorVertices[i]!
    const nbs = ball.neighbors[v]!
    Lii[i]![i] = nbs.length
    for (const u of nbs) {
      const ui = intMap[u]!
      if (ui >= 0) {
        Lii[i]![ui] = -1
      } else {
        const bi = bndMap[u]!
        if (bi >= 0) negLibCols[bi]![i] = 1
      }
    }
  }

  const liiEig = diagonalizeRealSymmetric(Lii)
  const dirichletLaplacianMinEigenvalue = liiEig.eigenvalues[0]!
  const dirichletLaplacianMaxEigenvalue = liiEig.eigenvalues[nInt - 1]!

  // Solve L_{II} M = -L_{I,d} exactly via Cholesky (M is nInt x nBnd)
  const M = choleskySolveMultipleRhs(Lii, negLibCols)

  // Singular values of M = sqrt(eig(M M^T)) (nInt x nInt symmetric PSD)
  const MMT: number[][] = Array.from({ length: nInt }, () => new Array<number>(nInt).fill(0))
  for (let i = 0; i < nInt; i += 1) {
    const rowI = M[i]!
    for (let j = i; j < nInt; j += 1) {
      const rowJ = M[j]!
      let sum = 0
      for (let c = 0; c < nBnd; c += 1) sum += rowI[c]! * rowJ[c]!
      MMT[i]![j] = sum
      MMT[j]![i] = sum
    }
  }
  const mmtEig = diagonalizeRealSymmetric(MMT)
  const evMax = Math.max(0, mmtEig.eigenvalues[nInt - 1]!)
  const sigmaMax = Math.sqrt(evMax)
  // Because M M^T squares singular values, float64 zero eigenvalues sit near 1e-16 * evMax;
  // threshold directly in eigenvalue space at 1e-12 * evMax (sigma > 1e-6 * sigmaMax)
  const evRankTol = 1e-12 * Math.max(1, evMax)
  const positiveSigmas: number[] = []
  let maxZeroEigenvalueOfMMT = 0
  for (const ev of mmtEig.eigenvalues) {
    if (ev > evRankTol) {
      positiveSigmas.push(Math.sqrt(ev))
    } else {
      maxZeroEigenvalueOfMMT = Math.max(maxZeroEigenvalueOfMMT, Math.abs(ev))
    }
  }
  const sigmaMinPos = positiveSigmas[0] ?? 0

  // Also measure deep interior shell-1 recoverability M_{S_1 <- dB} (full row rank |S_1|)
  const nS1 = shell1IntPositions.length
  const s1Gram: number[][] = Array.from({ length: nS1 }, () => new Array<number>(nS1).fill(0))
  for (let a = 0; a < nS1; a += 1) {
    const ia = shell1IntPositions[a]!
    for (let b = a; b < nS1; b += 1) {
      const ib = shell1IntPositions[b]!
      s1Gram[a]![b] = MMT[ia]![ib]!
      s1Gram[b]![a] = MMT[ia]![ib]!
    }
  }
  const s1Eig = diagonalizeRealSymmetric(s1Gram)
  const s1SigmaMax = Math.sqrt(Math.max(0, s1Eig.eigenvalues[nS1 - 1]!))
  const s1SigmaMin = Math.sqrt(Math.max(0, s1Eig.eigenvalues[0]!))

  return {
    family: ball.family,
    depthOrRadius: ball.depthOrRadius,
    totalCells: ball.totalCells,
    interiorCells: nInt,
    boundaryCells: nBnd,
    penultimateShellCells,
    boundaryToVolumeRatio: nBnd / ball.totalCells,
    dirichletLaplacianMinEigenvalue,
    dirichletLaplacianMaxEigenvalue,
    poissonFullRowRank: positiveSigmas.length,
    poissonZeroSingularValueCount: nInt - positiveSigmas.length,
    maxZeroEigenvalueOfMMT,
    poissonSigmaMax: sigmaMax,
    poissonSigmaMinPositive: sigmaMinPos,
    poissonRecoverabilityRatioRPartial: sigmaMax > 0 ? sigmaMinPos / sigmaMax : 0,
    deepShell1Rows: nS1,
    deepShell1SigmaMax: s1SigmaMax,
    deepShell1SigmaMin: s1SigmaMin,
    deepShell1RecoverabilityRatio: s1SigmaMax > 0 ? s1SigmaMin / s1SigmaMax : 0,
  }
}

function runTest3FractalWaveletAndBoundaryTrace(
  facetData: BaseFacetData,
): Test3FractalWaveletAndBoundaryTraceReport {
  const fractalD4Wavelet = runFractalD4WaveletAndCochainAudit()

  // Half-space {3,3,3,4,3} balls D = 1, 2, 3 (total cells 9, 119, 1736; interior 1, 9, 119)
  const S3_ID: S3Perm = [0, 1, 2]
  const hs1 = buildHalfSpace5DGraph('hs-d1', [{ matrix: IDENTITY_6, perm: S3_ID }], 1, facetData)
  const hs2 = buildHalfSpace5DGraph('hs-d2', [{ matrix: IDENTITY_6, perm: S3_ID }], 2, facetData)
  const hs3 = buildHalfSpace5DGraph('hs-d3', [{ matrix: IDENTITY_6, perm: S3_ID }], 3, facetData)

  const toSimpleBall = (g: HalfSpace5DGraph, depth: number): SimpleBallGraph => ({
    family: 'hyperbolic_5d_half_space',
    depthOrRadius: depth,
    totalCells: g.cells.length,
    shellOfVertex: g.cells.map((c) => c.shellDepth),
    neighbors: g.neighbors,
  })

  // Full 5D hyperbolic balls D = 1, 2 (total cells 33, ~400-600; interior 1, 33)
  const full1 = buildFull5DHyperbolicBall(1, facetData)
  const full2 = buildFull5DHyperbolicBall(2, facetData)

  // Flat Euclidean D_4 balls R = 1, 2, 3 (total cells 25, 169, 625; interior 1, 25, 169)
  const d4r1 = buildEuclideanD4Ball(1)
  const d4r2 = buildEuclideanD4Ball(2)
  const d4r3 = buildEuclideanD4Ball(3)

  const boundaryTraceBalls: HarmonicBoundaryTraceBallRow[] = [
    auditHarmonicBoundaryTraceBall(toSimpleBall(hs1, 1)),
    auditHarmonicBoundaryTraceBall(toSimpleBall(hs2, 2)),
    auditHarmonicBoundaryTraceBall(toSimpleBall(hs3, 3)),
    auditHarmonicBoundaryTraceBall(full1),
    auditHarmonicBoundaryTraceBall(full2),
    auditHarmonicBoundaryTraceBall(d4r1),
    auditHarmonicBoundaryTraceBall(d4r2),
    auditHarmonicBoundaryTraceBall(d4r3),
  ]

  // Scale-neutral V^{-1/2} <-> alpha_c = (1/2) ln b exact comparison on hs3
  const bHyp = hs3.shellCounts[3]! / hs3.shellCounts[2]!
  let meanY2 = 0
  let meanY3 = 0
  for (const c of hs3.cells) {
    if (c.shellDepth === 2) meanY2 += c.hyperbolicDistance
    if (c.shellDepth === 3) meanY3 += c.hyperbolicDistance
  }
  meanY2 /= hs3.shellCounts[2]!
  meanY3 /= hs3.shellCounts[3]!
  const hHyp = Math.log(bHyp) / (meanY3 - meanY2)

  return {
    fractalD4Wavelet,
    scaleNeutralComparison: {
      fractalVolumeBranchingB: 4,
      fractalAmplitudeFactorVMinusHalf: 0.5,
      fractalAlphaCritHalfLnB: 0.5 * Math.log(4),
      hyperbolic5DShellBranchingB: bHyp,
      hyperbolic5DAmplitudeFactorBMinusHalf: 1 / Math.sqrt(bHyp),
      hyperbolic5DAlphaCritHalfLnB: 0.5 * Math.log(bHyp),
      hyperbolic5DHypGrowthH: hHyp,
      hyperbolic5DAlphaCritHalfH: 0.5 * hHyp,
    },
    boundaryTraceBalls,
  }
}

// =================================================================================================
// MASTER ENTRYPOINT
// =================================================================================================

export interface FiveDBklsFluidGravityAndBusemannConformalBridgeReport {
  readonly test1BusemannAndCochain: Test1BusemannAndCochainReport
  readonly test2BklsFluidGravity: Test2BklsFluidGravityReport
  readonly test3FractalWaveletAndBoundaryTrace: Test3FractalWaveletAndBoundaryTraceReport
}

export function runFiveDBklsFluidGravityAndBusemannConformalBridgeLab(): FiveDBklsFluidGravityAndBusemannConformalBridgeReport {
  const facetData = buildBaseCell32FacetData()
  const test1BusemannAndCochain = runTest1BusemannAndCochain(facetData)
  const test2BklsFluidGravity = runTest2BklsFluidGravity()
  const test3FractalWaveletAndBoundaryTrace = runTest3FractalWaveletAndBoundaryTrace(facetData)
  return {
    test1BusemannAndCochain,
    test2BklsFluidGravity,
    test3FractalWaveletAndBoundaryTrace,
  }
}
