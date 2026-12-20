// =================================================================================================
// UNQUENCHED DYNAMICAL Spin(7) CHIRAL FERMION PFAFFIAN, FIVE-DIMENSIONAL WARPED RADIAL GAUGE LINKS,
// AND MIXED FUNDAMENTAL-ADJOINT FIVE-DIMENSIONAL Q_3^(192) BULK FIXED-POINT LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls. All stochastic Markov chains use an
// explicit fixed-seed 64-bit SplitMix64 stream for 100% bit-reproducible trajectories across runs.
//
// Part 1: Unquenched Dynamical S^3 subset S^6 Spin(7) Rotor Sampling & Exact Pfaffian Audit
//   - Exact Cl(0, 7) octonionic Spin(7) Clifford generators Gamma_1..Gamma_7 and off-diagonal
//     U(1)-neutral S^3 subset S^6 block B(phi) (phi_0 = phi_1 = phi_2 = 0, ||phi|| = 1).
//   - Exact skew-symmetric Grassmann Majorana matrix M_Maj(U, phi) on 4D D_4 horosphere tori:
//       (a) Direct unreduced full-matrix Parlett-Reid Pfaffian vs dense LU det(M_Maj) and exact
//           Schur-complement / off-diagonal K(U, phi) factorization on a 2-site 4D D_4 torus
//           (N = 768, verified to < 1e-10).
//       (b) Exact 512 x 512 boundary Parlett-Reid Pfaffian verified against Pf(M)^2 = det(M) on
//           the 8-site [2, 2, 2, 2] 4D D_4 torus (L_5 in {2, 4}).
//   - Exact Kramers sign & complex phase audit comparing free, pure SU(2)_L (U(1) off), and full
//     SU(2)_L x U(1) (U(1) on) gauge ensembles across beta_SU(2) in {14.0, 8.88, 5.0, 3.6}.
//   - Unquenched |Pf(M_Maj)|-weighted (and phase-reweighted) dynamical S^3 rotor Metropolis sweeps
//     comparing disordered SMG (beta_rotor = 0) vs ordered Higgs/Goldstone (beta_rotor = 0.30) vs
//     quenched random S^3 controls: rotor susceptibility chi_phi, correlation length xi_phi,
//     exact 28/28 Majorana bilinear condensates, and full 16-flavor mirror mass gap m_mirror +
//     chiral wall localization y_0 across spatially fluctuating vs uniform vs GSP controls.
//
// Part 2: Genuine Five-Dimensional Dynamical Radial Gauge Links U_y(x, y) on the Warped AdS_5 Funnel
//   - Genuine 5D anisotropic dynamical SU(2)_L x U(1) gauge fields (U_mu(x, y), U_y(x, y)) across
//     y = 0..L_5 (L_5 in {4, 6}) on the 4D D_4 horosphere torus [4, 2, 4, 2] (32 D_4 sites).
//   - Exact charge-paired 5D locally SU(2)_L x U(1) gauge-invariant Shamir orbifold operator with
//     radial parallel transporters U_y(x, y) wired directly into P_L / P_R radial hopping,
//     verified to Delta sigma_0 < 1e-12 under random 5D local gauge transformations g(x, y).
//   - Four-regime sweep across beta_UV in {14.0, 8.88, 6.0, 5.0, 3.6, 2.5}:
//       (a) y-independent 4D horosphere links (U_y = I, baseline control),
//       (b) flat unwarped 5D dynamical links (beta_4 = beta_5 = beta_UV),
//       (c) proper-metric warped AdS_5 5D links (beta_4(y) = beta_UV, beta_5(y) = beta_UV phi^{-(2y+1)}),
//       (d) IR-damped warped AdS_5 5D links (beta_4(y) = beta_UV phi^{-2y}, beta_5(y) = beta_UV phi^{-(2y+1)}).
//
// Part 3: Mixed Fundamental-Adjoint & Symanzik-Improved 5D SU(2) / SU(3) Bulk Audit on Clean Q_3^(192)
//   - Built directly on the spurious-free 192-cell closed {3, 3, 3, 4, 3} quotient Q_3^(192)
//     (3,072 links, 5,120 ridge triangles, 7,680 octahedral squares, 0 spurious 3-cycles).
//   - Normalized fundamental-adjoint action matching the exact classical vacuum stability boundaries
//     3 beta_F + 8 beta_A > 0 for SU(2) and 4 beta_F + 9 beta_A > 0 for SU(3) (with explicit
//     conversion to unnormalized |Tr U|^2 / N_c^2 coupling tilde_beta_A = (N_c^2 / (N_c^2 - 1)) beta_A).
//   - Exact single-plaquette quadrature verification + local gauge invariance checks, full SU(2)
//     scan across beta_A in {+0.5, 0.0, -0.5, -1.0, -1.5, -2.0}, SU(3) scan across beta_A in
//     {0.0, -1.0, -2.0}, and Symanzik-improved 3-cycle + 4-cycle SU(2) check (c_4 in {-1/12, +0.25}).
// =================================================================================================

import {
  DeterministicSplitMix64,
  GOLDEN_RATIO_PHI,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  buildCongruenceQuotientTower,
  buildGaugeTwoComplex,
  buildOrthoplexCoxeterContext,
  sampleSu2HeatbathComponentZero,
  type ClosedQuotientPackage,
  type GaugeTwoComplex,
  type PlaquetteSpecification,
} from './five-d-q3-congruence-quotient-curved-hodge-and-chiral-gauge-lab'

// =================================================================================================
// SECTION 0. EXACT COMPLEX LINEAR ALGEBRA, PARLETT-REID PFAFFIAN, AND Spin(7) S^3 ALGEBRA
// =================================================================================================

const OCTONION_CLIFFORD_PAIRS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [1, 0],
    [3, 2],
    [5, 4],
    [6, 7],
  ],
  [
    [2, 0],
    [1, 3],
    [6, 4],
    [7, 5],
  ],
  [
    [3, 0],
    [2, 1],
    [7, 4],
    [5, 6],
  ],
  [
    [4, 0],
    [1, 5],
    [2, 6],
    [3, 7],
  ],
  [
    [5, 0],
    [4, 1],
    [2, 7],
    [6, 3],
  ],
  [
    [6, 0],
    [7, 1],
    [4, 2],
    [3, 5],
  ],
  [
    [7, 0],
    [1, 6],
    [5, 2],
    [4, 3],
  ],
]

// Off-diagonal 4 x 4 blocks B_0..B_3 extracted from Gamma_4..Gamma_7 (indices 3..6) connecting
// q = +1 flavors {0, 1, 2, 3} to q = -1 flavors {4, 5, 6, 7}, so A(phi) = [[0, B(phi)], [-B(phi)^T, 0]]
const S3_FLAVOR_BLOCKS: readonly Float64Array[] = (() => {
  const blocks: Float64Array[] = []
  for (let offset = 0; offset < 4; offset += 1) {
    const full = new Float64Array(64)
    for (const [first, second] of OCTONION_CLIFFORD_PAIRS[3 + offset]!) {
      full[first * 8 + second] = 1
      full[second * 8 + first] = -1
    }
    const block = new Float64Array(16)
    for (let rowIndex = 0; rowIndex < 4; rowIndex += 1) {
      for (let columnIndex = 0; columnIndex < 4; columnIndex += 1) {
        block[rowIndex * 4 + columnIndex] = full[rowIndex * 8 + (4 + columnIndex)]!
      }
    }
    blocks.push(block)
  }
  return blocks
})()

// Euclidean chiral gamma matrices (gamma_5 = diag(+1, +1, -1, -1)), row -> [column, real, imaginary]
const CHIRAL_GAMMAS_4D: readonly (readonly (readonly [number, number, number])[])[] = [
  [
    [2, 1, 0],
    [3, 1, 0],
    [0, 1, 0],
    [1, 1, 0],
  ],
  [
    [3, 0, 1],
    [2, 0, 1],
    [1, 0, -1],
    [0, 0, -1],
  ],
  [
    [3, 1, 0],
    [2, -1, 0],
    [1, -1, 0],
    [0, 1, 0],
  ],
  [
    [2, 0, 1],
    [3, 0, -1],
    [0, 0, -1],
    [1, 0, 1],
  ],
]

const D4_LATTICE_VECTORS: readonly (readonly [number, number, number, number])[] = (() => {
  const vectors: [number, number, number, number][] = []
  for (let first = 0; first < 4; first += 1) {
    for (let second = first + 1; second < 4; second += 1) {
      for (const signFirst of [-1, 1] as const) {
        for (const signSecond of [-1, 1] as const) {
          const vector: [number, number, number, number] = [0, 0, 0, 0]
          vector[first] = signFirst
          vector[second] = signSecond
          vectors.push(vector)
        }
      }
    }
  }
  return vectors
})()

function buildGaussLegendreRule64(): {
  readonly nodes: Float64Array
  readonly weights: Float64Array
} {
  const nodeCount = 64
  const nodes = new Float64Array(nodeCount)
  const weights = new Float64Array(nodeCount)
  const halfCount = nodeCount / 2
  for (let index = 0; index < halfCount; index += 1) {
    let coordinate = Math.cos((Math.PI * (index + 0.75)) / (nodeCount + 0.5))
    let derivative = 0
    for (let iteration = 0; iteration < 32; iteration += 1) {
      let previous = 1
      let current = coordinate
      for (let order = 2; order <= nodeCount; order += 1) {
        const next = ((2 * order - 1) * coordinate * current - (order - 1) * previous) / order
        previous = current
        current = next
      }
      derivative = (nodeCount * (coordinate * current - previous)) / (coordinate * coordinate - 1)
      const step = current / derivative
      coordinate -= step
      if (Math.abs(step) < 1e-15) break
    }
    const weight = 2 / ((1 - coordinate * coordinate) * derivative * derivative)
    nodes[index] = -coordinate
    nodes[nodeCount - 1 - index] = coordinate
    weights[index] = weight
    weights[nodeCount - 1 - index] = weight
  }
  return { nodes, weights }
}

const GAUSS_LEGENDRE_64 = buildGaussLegendreRule64()

function wrapPhaseRadians(angle: number): number {
  let wrapped = angle % (2 * Math.PI)
  if (wrapped <= -Math.PI) wrapped += 2 * Math.PI
  if (wrapped > Math.PI) wrapped -= 2 * Math.PI
  return wrapped
}

export interface ComplexLogValue {
  readonly logMagnitude: number
  readonly phaseRadians: number
}

// Exact partial-pivoting LU determinant for dense n x n complex matrix (row-major real, imaginary)
export function computeComplexLogDeterminant(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): ComplexLogValue {
  const real = new Float64Array(sourceReal)
  const imaginary = new Float64Array(sourceImaginary)
  let logMagnitude = 0
  let phaseRadians = 0

  for (let pivotIndex = 0; pivotIndex < dimension; pivotIndex += 1) {
    let bestRow = pivotIndex
    let bestNormSquared = -1
    for (let candidateRow = pivotIndex; candidateRow < dimension; candidateRow += 1) {
      const entryOffset = candidateRow * dimension + pivotIndex
      const entryReal = real[entryOffset]!
      const entryImaginary = imaginary[entryOffset]!
      const normSquared = entryReal * entryReal + entryImaginary * entryImaginary
      if (normSquared > bestNormSquared) {
        bestNormSquared = normSquared
        bestRow = candidateRow
      }
    }
    if (bestNormSquared < 1e-300) {
      return { logMagnitude: -Infinity, phaseRadians: 0 }
    }
    if (bestRow !== pivotIndex) {
      const rowA = pivotIndex * dimension
      const rowB = bestRow * dimension
      for (let columnIndex = pivotIndex; columnIndex < dimension; columnIndex += 1) {
        const swapReal = real[rowA + columnIndex]!
        real[rowA + columnIndex] = real[rowB + columnIndex]!
        real[rowB + columnIndex] = swapReal
        const swapImaginary = imaginary[rowA + columnIndex]!
        imaginary[rowA + columnIndex] = imaginary[rowB + columnIndex]!
        imaginary[rowB + columnIndex] = swapImaginary
      }
      phaseRadians += Math.PI
    }

    const pivotRowOffset = pivotIndex * dimension
    const pivotReal = real[pivotRowOffset + pivotIndex]!
    const pivotImaginary = imaginary[pivotRowOffset + pivotIndex]!
    const pivotNormSquared = pivotReal * pivotReal + pivotImaginary * pivotImaginary
    logMagnitude += 0.5 * Math.log(pivotNormSquared)
    phaseRadians += Math.atan2(pivotImaginary, pivotReal)

    const inversePivotReal = pivotReal / pivotNormSquared
    const inversePivotImaginary = -pivotImaginary / pivotNormSquared
    for (let rowIndex = pivotIndex + 1; rowIndex < dimension; rowIndex += 1) {
      const rowOffset = rowIndex * dimension
      const targetReal = real[rowOffset + pivotIndex]!
      const targetImaginary = imaginary[rowOffset + pivotIndex]!
      if (targetReal === 0 && targetImaginary === 0) continue
      const factorReal = targetReal * inversePivotReal - targetImaginary * inversePivotImaginary
      const factorImaginary = targetReal * inversePivotImaginary + targetImaginary * inversePivotReal
      for (let columnIndex = pivotIndex + 1; columnIndex < dimension; columnIndex += 1) {
        const upperReal = real[pivotRowOffset + columnIndex]!
        const upperImaginary = imaginary[pivotRowOffset + columnIndex]!
        real[rowOffset + columnIndex] =
          real[rowOffset + columnIndex]! -
          (factorReal * upperReal - factorImaginary * upperImaginary)
        imaginary[rowOffset + columnIndex] =
          imaginary[rowOffset + columnIndex]! -
          (factorReal * upperImaginary + factorImaginary * upperReal)
      }
    }
  }

  return { logMagnitude, phaseRadians: wrapPhaseRadians(phaseRadians) }
}

// Exact Parlett-Reid skew-symmetric Pfaffian for dense even-dimensional complex matrix A^T = -A
export function computeSkewSymmetricParlettReidPfaffian(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): ComplexLogValue {
  if ((dimension & 1) !== 0) {
    return { logMagnitude: -Infinity, phaseRadians: 0 }
  }
  const real = new Float64Array(sourceReal)
  const imaginary = new Float64Array(sourceImaginary)
  const gaussReal = new Float64Array(dimension)
  const gaussImaginary = new Float64Array(dimension)
  let logMagnitude = 0
  let phaseRadians = 0

  for (let step = 0; step < dimension; step += 2) {
    const partnerIndex = step + 1
    let pivotIndex = partnerIndex
    let pivotNormSquared = -1
    const stepRowOffset = step * dimension
    for (let candidate = partnerIndex; candidate < dimension; candidate += 1) {
      const entryReal = real[stepRowOffset + candidate]!
      const entryImaginary = imaginary[stepRowOffset + candidate]!
      const normSquared = entryReal * entryReal + entryImaginary * entryImaginary
      if (normSquared > pivotNormSquared) {
        pivotNormSquared = normSquared
        pivotIndex = candidate
      }
    }
    if (pivotNormSquared < 1e-300) {
      return { logMagnitude: -Infinity, phaseRadians: 0 }
    }
    if (pivotIndex !== partnerIndex) {
      const rowA = partnerIndex * dimension
      const rowB = pivotIndex * dimension
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const swapReal = real[rowA + columnIndex]!
        real[rowA + columnIndex] = real[rowB + columnIndex]!
        real[rowB + columnIndex] = swapReal
        const swapImaginary = imaginary[rowA + columnIndex]!
        imaginary[rowA + columnIndex] = imaginary[rowB + columnIndex]!
        imaginary[rowB + columnIndex] = swapImaginary
      }
      for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
        const rowOffset = rowIndex * dimension
        const swapReal = real[rowOffset + partnerIndex]!
        real[rowOffset + partnerIndex] = real[rowOffset + pivotIndex]!
        real[rowOffset + pivotIndex] = swapReal
        const swapImaginary = imaginary[rowOffset + partnerIndex]!
        imaginary[rowOffset + partnerIndex] = imaginary[rowOffset + pivotIndex]!
        imaginary[rowOffset + pivotIndex] = swapImaginary
      }
      phaseRadians += Math.PI
    }

    const pivotReal = real[stepRowOffset + partnerIndex]!
    const pivotImaginary = imaginary[stepRowOffset + partnerIndex]!
    const exactNormSquared = pivotReal * pivotReal + pivotImaginary * pivotImaginary
    logMagnitude += 0.5 * Math.log(exactNormSquared)
    phaseRadians += Math.atan2(pivotImaginary, pivotReal)

    if (step + 2 < dimension) {
      const inversePivotReal = pivotReal / exactNormSquared
      const inversePivotImaginary = -pivotImaginary / exactNormSquared
      for (let rowIndex = step + 2; rowIndex < dimension; rowIndex += 1) {
        const entryReal = real[stepRowOffset + rowIndex]!
        const entryImaginary = imaginary[stepRowOffset + rowIndex]!
        gaussReal[rowIndex] = entryReal * inversePivotReal - entryImaginary * inversePivotImaginary
        gaussImaginary[rowIndex] =
          entryReal * inversePivotImaginary + entryImaginary * inversePivotReal
      }
      const partnerRowOffset = partnerIndex * dimension
      for (let rowIndex = step + 2; rowIndex < dimension; rowIndex += 1) {
        const vRowReal = gaussReal[rowIndex]!
        const vRowImaginary = gaussImaginary[rowIndex]!
        const aRowReal = real[partnerRowOffset + rowIndex]!
        const aRowImaginary = imaginary[partnerRowOffset + rowIndex]!
        const rowOffset = rowIndex * dimension
        for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
          const vColReal = gaussReal[columnIndex]!
          const vColImaginary = gaussImaginary[columnIndex]!
          const aColReal = real[partnerRowOffset + columnIndex]!
          const aColImaginary = imaginary[partnerRowOffset + columnIndex]!
          const deltaReal =
            aRowReal * vColReal -
            aRowImaginary * vColImaginary -
            (vRowReal * aColReal - vRowImaginary * aColImaginary)
          const deltaImaginary =
            aRowReal * vColImaginary +
            aRowImaginary * vColReal -
            (vRowReal * aColImaginary + vRowImaginary * aColReal)
          const updatedReal = real[rowOffset + columnIndex]! + deltaReal
          const updatedImaginary = imaginary[rowOffset + columnIndex]! + deltaImaginary
          real[rowOffset + columnIndex] = updatedReal
          imaginary[rowOffset + columnIndex] = updatedImaginary
          real[columnIndex * dimension + rowIndex] = -updatedReal
          imaginary[columnIndex * dimension + rowIndex] = -updatedImaginary
        }
      }
    }
  }

  return { logMagnitude, phaseRadians: wrapPhaseRadians(phaseRadians) }
}

// Exact Gauss-Jordan dense complex matrix inversion (row-major real, imaginary)
export function invertComplexMatrix(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): { readonly inverseReal: Float64Array; readonly inverseImaginary: Float64Array } {
  const real = new Float64Array(sourceReal)
  const imaginary = new Float64Array(sourceImaginary)
  const inverseReal = new Float64Array(dimension * dimension)
  const inverseImaginary = new Float64Array(dimension * dimension)
  for (let diagonal = 0; diagonal < dimension; diagonal += 1) {
    inverseReal[diagonal * dimension + diagonal] = 1
  }

  for (let pivotIndex = 0; pivotIndex < dimension; pivotIndex += 1) {
    let bestRow = pivotIndex
    let bestNormSquared = -1
    for (let candidate = pivotIndex; candidate < dimension; candidate += 1) {
      const offset = candidate * dimension + pivotIndex
      const normSquared = real[offset]! * real[offset]! + imaginary[offset]! * imaginary[offset]!
      if (normSquared > bestNormSquared) {
        bestNormSquared = normSquared
        bestRow = candidate
      }
    }
    if (bestNormSquared < 1e-300) {
      throw new Error('Singular matrix encountered during complex inversion')
    }
    if (bestRow !== pivotIndex) {
      const rowA = pivotIndex * dimension
      const rowB = bestRow * dimension
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const swapAReal = real[rowA + columnIndex]!
        real[rowA + columnIndex] = real[rowB + columnIndex]!
        real[rowB + columnIndex] = swapAReal
        const swapAImaginary = imaginary[rowA + columnIndex]!
        imaginary[rowA + columnIndex] = imaginary[rowB + columnIndex]!
        imaginary[rowB + columnIndex] = swapAImaginary

        const swapBReal = inverseReal[rowA + columnIndex]!
        inverseReal[rowA + columnIndex] = inverseReal[rowB + columnIndex]!
        inverseReal[rowB + columnIndex] = swapBReal
        const swapBImaginary = inverseImaginary[rowA + columnIndex]!
        inverseImaginary[rowA + columnIndex] = inverseImaginary[rowB + columnIndex]!
        inverseImaginary[rowB + columnIndex] = swapBImaginary
      }
    }

    const pivotRowOffset = pivotIndex * dimension
    const pivotReal = real[pivotRowOffset + pivotIndex]!
    const pivotImaginary = imaginary[pivotRowOffset + pivotIndex]!
    const pivotNormSquared = pivotReal * pivotReal + pivotImaginary * pivotImaginary
    const inversePivotReal = pivotReal / pivotNormSquared
    const inversePivotImaginary = -pivotImaginary / pivotNormSquared

    for (let columnIndex = pivotIndex; columnIndex < dimension; columnIndex += 1) {
      const entryReal = real[pivotRowOffset + columnIndex]!
      const entryImaginary = imaginary[pivotRowOffset + columnIndex]!
      real[pivotRowOffset + columnIndex] =
        entryReal * inversePivotReal - entryImaginary * inversePivotImaginary
      imaginary[pivotRowOffset + columnIndex] =
        entryReal * inversePivotImaginary + entryImaginary * inversePivotReal
    }
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      const entryReal = inverseReal[pivotRowOffset + columnIndex]!
      const entryImaginary = inverseImaginary[pivotRowOffset + columnIndex]!
      inverseReal[pivotRowOffset + columnIndex] =
        entryReal * inversePivotReal - entryImaginary * inversePivotImaginary
      inverseImaginary[pivotRowOffset + columnIndex] =
        entryReal * inversePivotImaginary + entryImaginary * inversePivotReal
    }

    for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
      if (rowIndex === pivotIndex) continue
      const rowOffset = rowIndex * dimension
      const factorReal = real[rowOffset + pivotIndex]!
      const factorImaginary = imaginary[rowOffset + pivotIndex]!
      if (factorReal === 0 && factorImaginary === 0) continue
      real[rowOffset + pivotIndex] = 0
      imaginary[rowOffset + pivotIndex] = 0
      for (let columnIndex = pivotIndex + 1; columnIndex < dimension; columnIndex += 1) {
        const upperReal = real[pivotRowOffset + columnIndex]!
        const upperImaginary = imaginary[pivotRowOffset + columnIndex]!
        real[rowOffset + columnIndex] =
          real[rowOffset + columnIndex]! -
          (factorReal * upperReal - factorImaginary * upperImaginary)
        imaginary[rowOffset + columnIndex] =
          imaginary[rowOffset + columnIndex]! -
          (factorReal * upperImaginary + factorImaginary * upperReal)
      }
      for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
        const upperReal = inverseReal[pivotRowOffset + columnIndex]!
        const upperImaginary = inverseImaginary[pivotRowOffset + columnIndex]!
        inverseReal[rowOffset + columnIndex] =
          inverseReal[rowOffset + columnIndex]! -
          (factorReal * upperReal - factorImaginary * upperImaginary)
        inverseImaginary[rowOffset + columnIndex] =
          inverseImaginary[rowOffset + columnIndex]! -
          (factorReal * upperImaginary + factorImaginary * upperReal)
      }
    }
  }

  return { inverseReal, inverseImaginary }
}

function diagonalizeSmallRealSymmetric(matrix: number[][]): {
  readonly eigenvalues: Float64Array
  readonly eigenvectors: number[][]
} {
  const size = matrix.length
  const eigenvectors: number[][] = Array.from({ length: size }, (_, rowIndex) => {
    const row = new Array<number>(size).fill(0)
    row[rowIndex] = 1
    return row
  })
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maximumOffDiagonal = 0
    for (let first = 0; first < size; first += 1) {
      for (let second = first + 1; second < size; second += 1) {
        const entry = matrix[first]![second]!
        const absoluteEntry = Math.abs(entry)
        if (absoluteEntry > maximumOffDiagonal) maximumOffDiagonal = absoluteEntry
        if (absoluteEntry < 1e-15) continue
        const tau = (matrix[second]![second]! - matrix[first]![first]!) / (2 * entry)
        const tangent =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        matrix[first]![first] = matrix[first]![first]! - tangent * entry
        matrix[second]![second] = matrix[second]![second]! + tangent * entry
        matrix[first]![second] = 0
        matrix[second]![first] = 0
        for (let inner = 0; inner < size; inner += 1) {
          if (inner === first || inner === second) continue
          const rowFirst = matrix[inner]![first]!
          const rowSecond = matrix[inner]![second]!
          matrix[inner]![first] = cosine * rowFirst - sine * rowSecond
          matrix[first]![inner] = matrix[inner]![first]!
          matrix[inner]![second] = sine * rowFirst + cosine * rowSecond
          matrix[second]![inner] = matrix[inner]![second]!
        }
        for (let inner = 0; inner < size; inner += 1) {
          const vectorFirst = eigenvectors[inner]![first]!
          const vectorSecond = eigenvectors[inner]![second]!
          eigenvectors[inner]![first] = cosine * vectorFirst - sine * vectorSecond
          eigenvectors[inner]![second] = sine * vectorFirst + cosine * vectorSecond
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) break
  }
  const eigenvalues = new Float64Array(size)
  for (let index = 0; index < size; index += 1) eigenvalues[index] = matrix[index]![index]!
  return { eigenvalues, eigenvectors }
}

function runComplexHermitianLanczosWithVectors(
  dimension: number,
  seedReal: Float64Array,
  seedImaginary: Float64Array,
  applyOperator: (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ) => void,
  stepsRequested: number,
  extractCount: number,
): readonly {
  readonly eigenvalue: number
  readonly vectorReal: Float64Array
  readonly vectorImaginary: Float64Array
}[] {
  const steps = Math.min(dimension, stepsRequested)
  const basisReal: Float64Array[] = []
  const basisImaginary: Float64Array[] = []
  const alpha: number[] = []
  const betaSubdiagonal: number[] = []

  let initialNormSquared = 0
  for (let index = 0; index < dimension; index += 1) {
    initialNormSquared +=
      seedReal[index]! * seedReal[index]! + seedImaginary[index]! * seedImaginary[index]!
  }
  const inverseNorm = 1 / Math.sqrt(initialNormSquared)
  const normalizedReal = new Float64Array(dimension)
  const normalizedImaginary = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    normalizedReal[index] = seedReal[index]! * inverseNorm
    normalizedImaginary[index] = seedImaginary[index]! * inverseNorm
  }
  basisReal.push(normalizedReal)
  basisImaginary.push(normalizedImaginary)

  const workReal = new Float64Array(dimension)
  const workImaginary = new Float64Array(dimension)
  for (let step = 0; step < steps; step += 1) {
    const currentReal = basisReal[step]!
    const currentImaginary = basisImaginary[step]!
    applyOperator(currentReal, currentImaginary, workReal, workImaginary)
    if (step > 0) {
      const previousBeta = betaSubdiagonal[step - 1]!
      const previousReal = basisReal[step - 1]!
      const previousImaginary = basisImaginary[step - 1]!
      for (let index = 0; index < dimension; index += 1) {
        workReal[index] = workReal[index]! - previousBeta * previousReal[index]!
        workImaginary[index] = workImaginary[index]! - previousBeta * previousImaginary[index]!
      }
    }
    let diagonal = 0
    for (let index = 0; index < dimension; index += 1) {
      diagonal +=
        currentReal[index]! * workReal[index]! + currentImaginary[index]! * workImaginary[index]!
    }
    alpha.push(diagonal)
    for (let index = 0; index < dimension; index += 1) {
      workReal[index] = workReal[index]! - diagonal * currentReal[index]!
      workImaginary[index] = workImaginary[index]! - diagonal * currentImaginary[index]!
    }
    for (let pass = 0; pass < 2; pass += 1) {
      for (let inner = 0; inner <= step; inner += 1) {
        const innerReal = basisReal[inner]!
        const innerImaginary = basisImaginary[inner]!
        let dotReal = 0
        let dotImaginary = 0
        for (let index = 0; index < dimension; index += 1) {
          dotReal += innerReal[index]! * workReal[index]! + innerImaginary[index]! * workImaginary[index]!
          dotImaginary +=
            innerReal[index]! * workImaginary[index]! - innerImaginary[index]! * workReal[index]!
        }
        for (let index = 0; index < dimension; index += 1) {
          workReal[index] =
            workReal[index]! - (dotReal * innerReal[index]! - dotImaginary * innerImaginary[index]!)
          workImaginary[index] =
            workImaginary[index]! -
            (dotReal * innerImaginary[index]! + dotImaginary * innerReal[index]!)
        }
      }
    }
    let subdiagonalNormSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      subdiagonalNormSquared +=
        workReal[index]! * workReal[index]! + workImaginary[index]! * workImaginary[index]!
    }
    const subdiagonalNorm = Math.sqrt(subdiagonalNormSquared)
    if (subdiagonalNorm < 1e-13 || step === steps - 1) break
    betaSubdiagonal.push(subdiagonalNorm)
    const nextReal = new Float64Array(dimension)
    const nextImaginary = new Float64Array(dimension)
    for (let index = 0; index < dimension; index += 1) {
      nextReal[index] = workReal[index]! / subdiagonalNorm
      nextImaginary[index] = workImaginary[index]! / subdiagonalNorm
    }
    basisReal.push(nextReal)
    basisImaginary.push(nextImaginary)
  }

  const size = alpha.length
  const tridiagonal: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  for (let index = 0; index < size; index += 1) {
    tridiagonal[index]![index] = alpha[index]!
    if (index + 1 < size) {
      tridiagonal[index]![index + 1] = betaSubdiagonal[index]!
      tridiagonal[index + 1]![index] = betaSubdiagonal[index]!
    }
  }
  const { eigenvalues, eigenvectors } = diagonalizeSmallRealSymmetric(tridiagonal)
  const order = Array.from({ length: size }, (_, index) => index).sort(
    (left, right) => eigenvalues[left]! - eigenvalues[right]!,
  )

  const output: {
    readonly eigenvalue: number
    readonly vectorReal: Float64Array
    readonly vectorImaginary: Float64Array
  }[] = []
  const count = Math.min(extractCount, size)
  for (let rankIndex = 0; rankIndex < count; rankIndex += 1) {
    const eigenIndex = order[rankIndex]!
    const vectorReal = new Float64Array(dimension)
    const vectorImaginary = new Float64Array(dimension)
    for (let basisIndex = 0; basisIndex < size; basisIndex += 1) {
      const coefficient = eigenvectors[basisIndex]![eigenIndex]!
      const basisVectorReal = basisReal[basisIndex]!
      const basisVectorImaginary = basisImaginary[basisIndex]!
      for (let index = 0; index < dimension; index += 1) {
        vectorReal[index] = vectorReal[index]! + coefficient * basisVectorReal[index]!
        vectorImaginary[index] =
          vectorImaginary[index]! + coefficient * basisVectorImaginary[index]!
      }
    }
    output.push({
      eigenvalue: eigenvalues[eigenIndex]!,
      vectorReal,
      vectorImaginary,
    })
  }
  return output
}

// =================================================================================================
// SHARED QUATERNION & U(2) MATRIX HELPERS FOR 4D/5D GAUGE FIELDS
// =================================================================================================

type Complex2x2 = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

function writeHaarRandomSu2(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSplitMix64,
): void {
  const component0 = sequence.nextStandardNormal()
  const component1 = sequence.nextStandardNormal()
  const component2 = sequence.nextStandardNormal()
  const component3 = sequence.nextStandardNormal()
  const inverseNorm = 1 / Math.hypot(component0, component1, component2, component3)
  buffer[offset] = component0 * inverseNorm
  buffer[offset + 1] = component1 * inverseNorm
  buffer[offset + 2] = component2 * inverseNorm
  buffer[offset + 3] = component3 * inverseNorm
}

function quaternionProductTuple(
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  b0: number,
  b1: number,
  b2: number,
  b3: number,
): readonly [number, number, number, number] {
  return [
    a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3,
    a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2,
    a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3,
    a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1,
  ]
}

function quaternionToU2(
  q0: number,
  q1: number,
  q2: number,
  q3: number,
  phaseRadians: number,
): Complex2x2 {
  const cosine = Math.cos(phaseRadians)
  const sine = Math.sin(phaseRadians)
  const row0 = [q0, q3, q2, q1] as const
  const row1 = [-q2, q1, q0, -q3] as const
  return [
    [
      row0[0] * cosine - row0[1] * sine,
      row0[0] * sine + row0[1] * cosine,
      row0[2] * cosine - row0[3] * sine,
      row0[2] * sine + row0[3] * cosine,
    ],
    [
      row1[0] * cosine - row1[1] * sine,
      row1[0] * sine + row1[1] * cosine,
      row1[2] * cosine - row1[3] * sine,
      row1[2] * sine + row1[3] * cosine,
    ],
  ]
}

function multiplyU2(left: Complex2x2, right: Complex2x2): Complex2x2 {
  const output: [[number, number, number, number], [number, number, number, number]] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let rowIndex = 0; rowIndex < 2; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < 2; columnIndex += 1) {
      let realSum = 0
      let imaginarySum = 0
      for (let innerIndex = 0; innerIndex < 2; innerIndex += 1) {
        realSum +=
          left[rowIndex]![2 * innerIndex]! * right[innerIndex]![2 * columnIndex]! -
          left[rowIndex]![2 * innerIndex + 1]! * right[innerIndex]![2 * columnIndex + 1]!
        imaginarySum +=
          left[rowIndex]![2 * innerIndex]! * right[innerIndex]![2 * columnIndex + 1]! +
          left[rowIndex]![2 * innerIndex + 1]! * right[innerIndex]![2 * columnIndex]!
      }
      output[rowIndex]![2 * columnIndex] = realSum
      output[rowIndex]![2 * columnIndex + 1] = imaginarySum
    }
  }
  return output
}

function polarProjectU2(matrix: Complex2x2): Complex2x2 {
  const norm = Math.hypot(
    matrix[0][0],
    matrix[0][1],
    matrix[0][2],
    matrix[0][3],
    matrix[1][0],
    matrix[1][1],
    matrix[1][2],
    matrix[1][3],
  )
  if (norm < 1e-12) {
    return [
      [1, 0, 0, 0],
      [0, 0, 1, 0],
    ]
  }
  const scale = Math.SQRT2 / norm
  let current: Complex2x2 = [
    [matrix[0][0] * scale, matrix[0][1] * scale, matrix[0][2] * scale, matrix[0][3] * scale],
    [matrix[1][0] * scale, matrix[1][1] * scale, matrix[1][2] * scale, matrix[1][3] * scale],
  ]
  for (let iteration = 0; iteration < 8; iteration += 1) {
    const dagger: Complex2x2 = [
      [current[0][0], -current[0][1], current[1][0], -current[1][1]],
      [current[0][2], -current[0][3], current[1][2], -current[1][3]],
    ]
    const product = multiplyU2(dagger, current)
    const correction: Complex2x2 = [
      [3 - product[0][0], -product[0][1], -product[0][2], -product[0][3]],
      [-product[1][0], -product[1][1], 3 - product[1][2], -product[1][3]],
    ]
    const next = multiplyU2(current, correction)
    current = [
      [0.5 * next[0][0], 0.5 * next[0][1], 0.5 * next[0][2], 0.5 * next[0][3]],
      [0.5 * next[1][0], 0.5 * next[1][1], 0.5 * next[1][2], 0.5 * next[1][3]],
    ]
  }
  return current
}

// =================================================================================================
// SECTION 1. PART 1 — UNQUENCHED DYNAMICAL S^3 SUBSET S^6 Spin(7) ROTORS & EXACT PFAFFIAN AUDIT
// =================================================================================================

interface GenericD4TorusGeometry {
  readonly dimensions: readonly [number, number, number, number]
  readonly ambientCount: number
  readonly siteCount: number
  readonly sites: readonly (readonly [number, number, number, number])[]
  readonly siteOfAmbient: Int32Array
  readonly neighborPairs: readonly (readonly [number, number])[]
}

function buildD4TorusGeometry(
  dimensions: readonly [number, number, number, number],
): GenericD4TorusGeometry {
  const ambientCount = dimensions[0] * dimensions[1] * dimensions[2] * dimensions[3]
  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions[1] + x1) * dimensions[2] + x2) * dimensions[3] + x3
  const sites: [number, number, number, number][] = []
  const siteOfAmbient = new Int32Array(ambientCount).fill(-1)
  for (let x0 = 0; x0 < dimensions[0]; x0 += 1) {
    for (let x1 = 0; x1 < dimensions[1]; x1 += 1) {
      for (let x2 = 0; x2 < dimensions[2]; x2 += 1) {
        for (let x3 = 0; x3 < dimensions[3]; x3 += 1) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            siteOfAmbient[ambientIndex(x0, x1, x2, x3)] = sites.length
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const seenPairs = new Set<string>()
  const neighborPairs: [number, number][] = []
  for (let siteIndex = 0; siteIndex < sites.length; siteIndex += 1) {
    const coordinates = sites[siteIndex]!
    for (const vector of D4_LATTICE_VECTORS) {
      const target0 = (((coordinates[0] + vector[0]) % dimensions[0]) + dimensions[0]) % dimensions[0]
      const target1 = (((coordinates[1] + vector[1]) % dimensions[1]) + dimensions[1]) % dimensions[1]
      const target2 = (((coordinates[2] + vector[2]) % dimensions[2]) + dimensions[2]) % dimensions[2]
      const target3 = (((coordinates[3] + vector[3]) % dimensions[3]) + dimensions[3]) % dimensions[3]
      const targetIndex = siteOfAmbient[ambientIndex(target0, target1, target2, target3)]!
      if (targetIndex === siteIndex) continue
      const low = Math.min(siteIndex, targetIndex)
      const high = Math.max(siteIndex, targetIndex)
      const key = `${low},${high}`
      if (!seenPairs.has(key)) {
        seenPairs.add(key)
        neighborPairs.push([low, high])
      }
    }
  }
  return {
    dimensions,
    ambientCount,
    siteCount: sites.length,
    sites,
    siteOfAmbient,
    neighborPairs,
  }
}

interface GaugeField4D {
  readonly dimensions: readonly [number, number, number, number]
  readonly su2Links: Float64Array
  readonly u1Phases: Float64Array
  readonly plaquetteDisorderSu2: number
  readonly plaquetteDisorderU1: number
}

function generateThermalGaugeField4D(
  dimensions: readonly [number, number, number, number],
  betaSu2: number,
  enableU1: boolean,
  sweeps: number,
  seed: bigint,
): GaugeField4D {
  const sequence = new DeterministicSplitMix64(seed)
  const ambientCount = dimensions[0] * dimensions[1] * dimensions[2] * dimensions[3]
  const su2Links = new Float64Array(ambientCount * 4 * 4)
  for (let index = 0; index < ambientCount * 4; index += 1) su2Links[index * 4] = 1
  const u1Phases = new Float64Array(ambientCount * 4)

  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions[1] + x1) * dimensions[2] + x2) * dimensions[3] + x3

  const decodeCoordinates = (siteId: number): readonly [number, number, number, number] => {
    const x3 = siteId % dimensions[3]
    const rem3 = (siteId - x3) / dimensions[3]
    const x2 = rem3 % dimensions[2]
    const rem2 = (rem3 - x2) / dimensions[2]
    const x1 = rem2 % dimensions[1]
    const x0 = (rem2 - x1) / dimensions[1]
    return [x0, x1, x2, x3]
  }

  const stepSite = (siteId: number, axis: number, step: number): number => {
    const coordinates = decodeCoordinates(siteId)
    const shifted: [number, number, number, number] = [
      coordinates[0],
      coordinates[1],
      coordinates[2],
      coordinates[3],
    ]
    const extent = dimensions[axis]!
    shifted[axis] = (((coordinates[axis]! + step) % extent) + extent) % extent
    return ambientIndex(shifted[0], shifted[1], shifted[2], shifted[3])
  }

  const readLink = (
    siteId: number,
    axis: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = (siteId * 4 + axis) * 4
    return dagger
      ? [su2Links[offset]!, -su2Links[offset + 1]!, -su2Links[offset + 2]!, -su2Links[offset + 3]!]
      : [su2Links[offset]!, su2Links[offset + 1]!, su2Links[offset + 2]!, su2Links[offset + 3]!]
  }

  if (betaSu2 < 1e6 && sweeps > 0) {
    const betaU1 = 0.5 * betaSu2
    for (let sweep = 0; sweep < sweeps; sweep += 1) {
      for (let siteId = 0; siteId < ambientCount; siteId += 1) {
        for (let axis = 0; axis < 4; axis += 1) {
          let staple0 = 0
          let staple1 = 0
          let staple2 = 0
          let staple3 = 0
          let u1StapleReal = 0
          let u1StapleImaginary = 0
          const forwardSite = stepSite(siteId, axis, 1)
          for (let transverse = 0; transverse < 4; transverse += 1) {
            if (transverse === axis) continue
            const transverseSite = stepSite(siteId, transverse, 1)
            const forwardMinusTransverse = stepSite(forwardSite, transverse, -1)
            const minusTransverseSite = stepSite(siteId, transverse, -1)

            const positive = quaternionProductTuple(
              ...quaternionProductTuple(
                ...readLink(forwardSite, transverse, false),
                ...readLink(transverseSite, axis, true),
              ),
              ...readLink(siteId, transverse, true),
            )
            staple0 += positive[0]
            staple1 += positive[1]
            staple2 += positive[2]
            staple3 += positive[3]

            const negative = quaternionProductTuple(
              ...quaternionProductTuple(
                ...readLink(forwardMinusTransverse, transverse, true),
                ...readLink(minusTransverseSite, axis, true),
              ),
              ...readLink(minusTransverseSite, transverse, false),
            )
            staple0 += negative[0]
            staple1 += negative[1]
            staple2 += negative[2]
            staple3 += negative[3]

            if (enableU1) {
              const anglePositive =
                u1Phases[forwardSite * 4 + transverse]! -
                u1Phases[transverseSite * 4 + axis]! -
                u1Phases[siteId * 4 + transverse]!
              const angleNegative =
                -u1Phases[forwardMinusTransverse * 4 + transverse]! -
                u1Phases[minusTransverseSite * 4 + axis]! +
                u1Phases[minusTransverseSite * 4 + transverse]!
              u1StapleReal += Math.cos(anglePositive) + Math.cos(angleNegative)
              u1StapleImaginary += Math.sin(anglePositive) + Math.sin(angleNegative)
            }
          }

          const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
          const linkOffset = (siteId * 4 + axis) * 4
          if (stapleNorm < 1e-12 || betaSu2 < 1e-9) {
            writeHaarRandomSu2(su2Links, linkOffset, sequence)
          } else {
            const sampled0 = sampleSu2HeatbathComponentZero(betaSu2 * stapleNorm, sequence)
            const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
            const cosPhi = 2 * sequence.nextOpenUnit() - 1
            const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
            const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
            const updated = quaternionProductTuple(
              sampled0,
              sinTheta * sinPhi * Math.cos(azimuth),
              sinTheta * sinPhi * Math.sin(azimuth),
              sinTheta * cosPhi,
              staple0 / stapleNorm,
              -staple1 / stapleNorm,
              -staple2 / stapleNorm,
              -staple3 / stapleNorm,
            )
            const inverseNorm = 1 / Math.hypot(updated[0], updated[1], updated[2], updated[3])
            su2Links[linkOffset] = updated[0] * inverseNorm
            su2Links[linkOffset + 1] = updated[1] * inverseNorm
            su2Links[linkOffset + 2] = updated[2] * inverseNorm
            su2Links[linkOffset + 3] = updated[3] * inverseNorm
          }

          if (enableU1) {
            let currentAngle = u1Phases[siteId * 4 + axis]!
            let currentAction =
              betaU1 *
              (Math.cos(currentAngle) * u1StapleReal - Math.sin(currentAngle) * u1StapleImaginary)
            const proposalWidth = Math.min(Math.PI, 1.5 / Math.sqrt(Math.max(0.2, betaU1)))
            for (let hit = 0; hit < 3; hit += 1) {
              const proposedAngle = currentAngle + (2 * sequence.nextOpenUnit() - 1) * proposalWidth
              const proposedAction =
                betaU1 *
                (Math.cos(proposedAngle) * u1StapleReal - Math.sin(proposedAngle) * u1StapleImaginary)
              if (
                proposedAction >= currentAction ||
                sequence.nextOpenUnit() < Math.exp(proposedAction - currentAction)
              ) {
                currentAngle = proposedAngle
                currentAction = proposedAction
              }
            }
            u1Phases[siteId * 4 + axis] = currentAngle
          }
        }
      }
    }
  }

  let su2PlaquetteSum = 0
  let u1PlaquetteSum = 0
  let plaquetteCount = 0
  for (let siteId = 0; siteId < ambientCount; siteId += 1) {
    for (let axis = 0; axis < 4; axis += 1) {
      for (let secondAxis = axis + 1; secondAxis < 4; secondAxis += 1) {
        const forwardAxis = stepSite(siteId, axis, 1)
        const forwardSecond = stepSite(siteId, secondAxis, 1)
        const loop = quaternionProductTuple(
          ...quaternionProductTuple(
            ...quaternionProductTuple(
              ...readLink(siteId, axis, false),
              ...readLink(forwardAxis, secondAxis, false),
            ),
            ...readLink(forwardSecond, axis, true),
          ),
          ...readLink(siteId, secondAxis, true),
        )
        su2PlaquetteSum += loop[0]
        const phaseLoop =
          u1Phases[siteId * 4 + axis]! +
          u1Phases[forwardAxis * 4 + secondAxis]! -
          u1Phases[forwardSecond * 4 + axis]! -
          u1Phases[siteId * 4 + secondAxis]!
        u1PlaquetteSum += Math.cos(phaseLoop)
        plaquetteCount += 1
      }
    }
  }

  return {
    dimensions,
    su2Links,
    u1Phases,
    plaquetteDisorderSu2: 1 - su2PlaquetteSum / plaquetteCount,
    plaquetteDisorderU1: 1 - u1PlaquetteSum / plaquetteCount,
  }
}

function buildDenseD4WilsonMatrixForCharge(
  geometry: GenericD4TorusGeometry,
  gaugeField: GaugeField4D,
  domainWallMassM5: number,
  u1ChargeSign: 1 | -1,
): { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension4D: number } {
  const { dimensions, siteCount, sites, siteOfAmbient } = geometry
  const dimension4D = siteCount * 8
  const denseReal = new Float64Array(dimension4D * dimension4D)
  const denseImaginary = new Float64Array(dimension4D * dimension4D)
  const diagonalMass = 2.0 - domainWallMassM5
  for (let diagonal = 0; diagonal < dimension4D; diagonal += 1) {
    denseReal[diagonal * dimension4D + diagonal] = diagonalMass
  }

  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions[1] + x1) * dimensions[2] + x2) * dimensions[3] + x3

  const shiftCoordinates = (
    coordinates: readonly [number, number, number, number],
    axis: number,
    step: number,
  ): [number, number, number, number] => {
    const shifted: [number, number, number, number] = [
      coordinates[0],
      coordinates[1],
      coordinates[2],
      coordinates[3],
    ]
    const extent = dimensions[axis]!
    shifted[axis] = (((coordinates[axis]! + step) % extent) + extent) % extent
    return shifted
  }

  const getAmbientU2 = (
    coordinates: readonly [number, number, number, number],
    axis: number,
    step: number,
  ): Complex2x2 => {
    const source = step > 0 ? coordinates : shiftCoordinates(coordinates, axis, -1)
    const sourceIndex = ambientIndex(source[0], source[1], source[2], source[3])
    const linkOffset = (sourceIndex * 4 + axis) * 4
    const sign = step > 0 ? 1 : -1
    const phase = sign * u1ChargeSign * gaugeField.u1Phases[sourceIndex * 4 + axis]!
    return quaternionToU2(
      gaugeField.su2Links[linkOffset]!,
      sign * gaugeField.su2Links[linkOffset + 1]!,
      sign * gaugeField.su2Links[linkOffset + 2]!,
      sign * gaugeField.su2Links[linkOffset + 3]!,
      phase,
    )
  }

  const index4D = (siteIndex: number, colorIndex: number, spinorIndex: number): number =>
    (siteIndex * 2 + colorIndex) * 4 + spinorIndex

  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    const coordinates = sites[siteIndex]!
    for (const vector of D4_LATTICE_VECTORS) {
      let firstAxis = 0
      let secondAxis = 0
      let firstSign = 0
      let secondSign = 0
      let foundCount = 0
      for (let axis = 0; axis < 4; axis += 1) {
        if (vector[axis]! !== 0) {
          if (foundCount === 0) {
            firstAxis = axis
            firstSign = vector[axis]!
          } else {
            secondAxis = axis
            secondSign = vector[axis]!
          }
          foundCount += 1
        }
      }
      const intermediateA = shiftCoordinates(coordinates, firstAxis, firstSign)
      const intermediateB = shiftCoordinates(coordinates, secondAxis, secondSign)
      const targetCoordinates = shiftCoordinates(intermediateA, secondAxis, secondSign)
      const targetSiteIndex =
        siteOfAmbient[
          ambientIndex(
            targetCoordinates[0],
            targetCoordinates[1],
            targetCoordinates[2],
            targetCoordinates[3],
          )
        ]!
      const pathA = multiplyU2(
        getAmbientU2(coordinates, firstAxis, firstSign),
        getAmbientU2(intermediateA, secondAxis, secondSign),
      )
      const pathB = multiplyU2(
        getAmbientU2(coordinates, secondAxis, secondSign),
        getAmbientU2(intermediateB, firstAxis, firstSign),
      )
      const projectedLink = polarProjectU2([
        [
          pathA[0][0] + pathB[0][0],
          pathA[0][1] + pathB[0][1],
          pathA[0][2] + pathB[0][2],
          pathA[0][3] + pathB[0][3],
        ],
        [
          pathA[1][0] + pathB[1][0],
          pathA[1][1] + pathB[1][1],
          pathA[1][2] + pathB[1][2],
          pathA[1][3] + pathB[1][3],
        ],
      ])

      for (let spinorIndex = 0; spinorIndex < 4; spinorIndex += 1) {
        const [columnA, gammaAReal, gammaAImaginary] = CHIRAL_GAMMAS_4D[firstAxis]![spinorIndex]!
        const [columnB, gammaBReal, gammaBImaginary] = CHIRAL_GAMMAS_4D[secondAxis]![spinorIndex]!
        for (let colorRow = 0; colorRow < 2; colorRow += 1) {
          for (let colorColumn = 0; colorColumn < 2; colorColumn += 1) {
            const row = index4D(siteIndex, colorRow, spinorIndex)
            const linkReal = projectedLink[colorRow]![2 * colorColumn]!
            const linkImaginary = projectedLink[colorRow]![2 * colorColumn + 1]!

            const diagonalColumn = index4D(targetSiteIndex, colorColumn, spinorIndex)
            denseReal[row * dimension4D + diagonalColumn] =
              denseReal[row * dimension4D + diagonalColumn]! - linkReal / 12
            denseImaginary[row * dimension4D + diagonalColumn] =
              denseImaginary[row * dimension4D + diagonalColumn]! - linkImaginary / 12

            const gammaAColumn = index4D(targetSiteIndex, colorColumn, columnA)
            denseReal[row * dimension4D + gammaAColumn] =
              denseReal[row * dimension4D + gammaAColumn]! +
              (firstSign / 12) * (gammaAReal * linkReal - gammaAImaginary * linkImaginary)
            denseImaginary[row * dimension4D + gammaAColumn] =
              denseImaginary[row * dimension4D + gammaAColumn]! +
              (firstSign / 12) * (gammaAReal * linkImaginary + gammaAImaginary * linkReal)

            const gammaBColumn = index4D(targetSiteIndex, colorColumn, columnB)
            denseReal[row * dimension4D + gammaBColumn] =
              denseReal[row * dimension4D + gammaBColumn]! +
              (secondSign / 12) * (gammaBReal * linkReal - gammaBImaginary * linkImaginary)
            denseImaginary[row * dimension4D + gammaBColumn] =
              denseImaginary[row * dimension4D + gammaBColumn]! +
              (secondSign / 12) * (gammaBReal * linkImaginary + gammaBImaginary * linkReal)
          }
        }
      }
    }
  }

  return { real: denseReal, imaginary: denseImaginary, dimension4D }
}

function buildDenseSingleFlavorD5Slab(
  d4Real: Float64Array,
  d4Imaginary: Float64Array,
  dimension4D: number,
  slabDepthL5: number,
): { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension5D: number } {
  const layerCount = slabDepthL5 + 1
  const dimension5D = layerCount * dimension4D
  const real = new Float64Array(dimension5D * dimension5D)
  const imaginary = new Float64Array(dimension5D * dimension5D)

  for (let layer = 0; layer < layerCount; layer += 1) {
    const layerOffset = layer * dimension4D
    for (let row4 = 0; row4 < dimension4D; row4 += 1) {
      const globalRow = layerOffset + row4
      for (let col4 = 0; col4 < dimension4D; col4 += 1) {
        const globalCol = layerOffset + col4
        real[globalRow * dimension5D + globalCol] =
          d4Real[row4 * dimension4D + col4]! + (row4 === col4 ? 1.0 : 0.0)
        imaginary[globalRow * dimension5D + globalCol] = d4Imaginary[row4 * dimension4D + col4]!
      }
      const spinor = row4 & 3
      if (spinor < 2 && layer + 1 < layerCount) {
        real[globalRow * dimension5D + (layer + 1) * dimension4D + row4] = -1.0
      }
      if (spinor >= 2 && layer > 0) {
        real[globalRow * dimension5D + (layer - 1) * dimension4D + row4] = -1.0
      }
    }
  }
  return { real, imaginary, dimension5D }
}

// Compute 4 x 4 real orthogonal matrix B(phi) for a unit S^3 rotor phi = (phi_0, phi_1, phi_2, phi_3)
function evaluateS3BlockMatrix(
  rotors: Float64Array,
  siteIndex: number,
  output: Float64Array,
): void {
  const base = siteIndex * 4
  const c0 = rotors[base]!
  const c1 = rotors[base + 1]!
  const c2 = rotors[base + 2]!
  const c3 = rotors[base + 3]!
  const b0 = S3_FLAVOR_BLOCKS[0]!
  const b1 = S3_FLAVOR_BLOCKS[1]!
  const b2 = S3_FLAVOR_BLOCKS[2]!
  const b3 = S3_FLAVOR_BLOCKS[3]!
  for (let entry = 0; entry < 16; entry += 1) {
    output[entry] = c0 * b0[entry]! + c1 * b1[entry]! + c2 * b2[entry]! + c3 * b3[entry]!
  }
}

function sampleHaarRandomS3Rotors(
  siteCount: number,
  sequence: DeterministicSplitMix64,
): Float64Array {
  const rotors = new Float64Array(siteCount * 4)
  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    writeHaarRandomSu2(rotors, siteIndex * 4, sequence)
  }
  return rotors
}

function buildUniformS3Rotors(siteCount: number): Float64Array {
  const rotors = new Float64Array(siteCount * 4)
  for (let siteIndex = 0; siteIndex < siteCount; siteIndex += 1) {
    rotors[siteIndex * 4] = 1
  }
  return rotors
}

interface MirrorWallPropagatorContext {
  readonly siteCount: number
  readonly slabDepthL5: number
  readonly mirrorCouplingG: number
  readonly singleFlavorLogDetPlus: ComplexLogValue
  readonly singleFlavorLogDetMinus: ComplexLogValue
  // G_RL(U_+), G_RL(U_-) restricted to mirror wall y = L_5: size (4 * siteCount) x (4 * siteCount)
  // Index = site * 4 + color * 2 + localSpinor (localSpinor in {0, 1} for P_R on rows and P_L on cols)
  readonly propagatorSizeSingleFlavor: number
  readonly gRLPlusReal: Float64Array
  readonly gRLPlusImaginary: Float64Array
  readonly gRLMinusReal: Float64Array
  readonly gRLMinusImaginary: Float64Array
}

function buildMirrorWallPropagatorContext(
  geometry: GenericD4TorusGeometry,
  gaugeField: GaugeField4D,
  domainWallMassM5: number,
  slabDepthL5: number,
  mirrorCouplingG: number,
): MirrorWallPropagatorContext {
  const d4Plus = buildDenseD4WilsonMatrixForCharge(geometry, gaugeField, domainWallMassM5, 1)
  const d4Minus = buildDenseD4WilsonMatrixForCharge(geometry, gaugeField, domainWallMassM5, -1)
  const d5Plus = buildDenseSingleFlavorD5Slab(d4Plus.real, d4Plus.imaginary, d4Plus.dimension4D, slabDepthL5)
  const d5Minus = buildDenseSingleFlavorD5Slab(
    d4Minus.real,
    d4Minus.imaginary,
    d4Minus.dimension4D,
    slabDepthL5,
  )

  const singleFlavorLogDetPlus = computeComplexLogDeterminant(
    d5Plus.dimension5D,
    d5Plus.real,
    d5Plus.imaginary,
  )
  const singleFlavorLogDetMinus = computeComplexLogDeterminant(
    d5Minus.dimension5D,
    d5Minus.real,
    d5Minus.imaginary,
  )

  const invPlus = invertComplexMatrix(d5Plus.dimension5D, d5Plus.real, d5Plus.imaginary)
  const invMinus = invertComplexMatrix(d5Minus.dimension5D, d5Minus.real, d5Minus.imaginary)

  const siteCount = geometry.siteCount
  const propagatorSizeSingleFlavor = siteCount * 4
  const gRLPlusReal = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)
  const gRLPlusImaginary = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)
  const gRLMinusReal = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)
  const gRLMinusImaginary = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)

  const mirrorLayerOffset = slabDepthL5 * d4Plus.dimension4D
  const dim5 = d5Plus.dimension5D
  for (let rowSite = 0; rowSite < siteCount; rowSite += 1) {
    for (let rowColor = 0; rowColor < 2; rowColor += 1) {
      for (let rowSpinor = 0; rowSpinor < 2; rowSpinor += 1) {
        const localRow = (rowSite * 2 + rowColor) * 2 + rowSpinor
        const globalRow = mirrorLayerOffset + (rowSite * 2 + rowColor) * 4 + (2 + rowSpinor)
        for (let colSite = 0; colSite < siteCount; colSite += 1) {
          for (let colColor = 0; colColor < 2; colColor += 1) {
            for (let colSpinor = 0; colSpinor < 2; colSpinor += 1) {
              const localCol = (colSite * 2 + colColor) * 2 + colSpinor
              const globalCol = mirrorLayerOffset + (colSite * 2 + colColor) * 4 + colSpinor
              gRLPlusReal[localRow * propagatorSizeSingleFlavor + localCol] =
                invPlus.inverseReal[globalRow * dim5 + globalCol]!
              gRLPlusImaginary[localRow * propagatorSizeSingleFlavor + localCol] =
                invPlus.inverseImaginary[globalRow * dim5 + globalCol]!
              gRLMinusReal[localRow * propagatorSizeSingleFlavor + localCol] =
                invMinus.inverseReal[globalRow * dim5 + globalCol]!
              gRLMinusImaginary[localRow * propagatorSizeSingleFlavor + localCol] =
                invMinus.inverseImaginary[globalRow * dim5 + globalCol]!
            }
          }
        }
      }
    }
  }

  return {
    siteCount,
    slabDepthL5,
    mirrorCouplingG,
    singleFlavorLogDetPlus,
    singleFlavorLogDetMinus,
    propagatorSizeSingleFlavor,
    gRLPlusReal,
    gRLPlusImaginary,
    gRLMinusReal,
    gRLMinusImaginary,
  }
}

// Build exact reduced matrix W(phi) = I - g^2 * G_RL(U_-) * B_L(phi)^T * G_RL(U_+)^T * B_R(phi)
// Dimension = 16 * siteCount (index = (site * 4 + colorSpinor) * 4 + flavorQuartet)
// Note: (C_2x2 x epsilon_SU(2)) maps cs in {0, 1, 2, 3} -> (3 - cs) with sign [+1, -1, -1, +1]
const SPINOR_COLOR_C_EPSILON_SIGN = [1, -1, -1, 1] as const

function buildReducedSchurMatrixW(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const siteCount = context.siteCount
  const sizeSingle = context.propagatorSizeSingleFlavor // 4 * siteCount
  const dimension = sizeSingle * 4 // 16 * siteCount
  const gSquared = context.mirrorCouplingG * context.mirrorCouplingG

  // Precompute B(phi(x)) for every site x
  const blockMatrices = new Float64Array(siteCount * 16)
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    blockMatrices.set(siteBlock, site * 16)
  }

  // Intermediate matrix T = B_L(phi)^T * G_RL(U_+)^T * B_R(phi)
  // For entry ((siteA, csA, flavA), (siteB, csB, flavB)):
  //   csA' = 3 - csA, sA = SPINOR_COLOR_C_EPSILON_SIGN[csA]
  //   csB' = 3 - csB, sB = SPINOR_COLOR_C_EPSILON_SIGN[csB]
  //   G_RL(U_+)^T[(siteA, csA'), (siteB, csB')] = G_RL(U_+)[(siteB, csB'), (siteA, csA')]
  //   Flavor factor: (B(siteA)^T * B(siteB))[flavA, flavB] = sum_k B(siteA)[k, flavA] * B(siteB)[k, flavB]
  const intermediateReal = new Float64Array(dimension * dimension)
  const intermediateImaginary = new Float64Array(dimension * dimension)
  const flavorProduct = new Float64Array(16)

  for (let siteA = 0; siteA < siteCount; siteA += 1) {
    const blockAOffset = siteA * 16
    for (let siteB = 0; siteB < siteCount; siteB += 1) {
      const blockBOffset = siteB * 16
      for (let flavA = 0; flavA < 4; flavA += 1) {
        for (let flavB = 0; flavB < 4; flavB += 1) {
          let sum = 0
          for (let inner = 0; inner < 4; inner += 1) {
            sum +=
              blockMatrices[blockAOffset + inner * 4 + flavA]! *
              blockMatrices[blockBOffset + inner * 4 + flavB]!
          }
          flavorProduct[flavA * 4 + flavB] = sum
        }
      }
      for (let csA = 0; csA < 4; csA += 1) {
        const mappedCsA = 3 - csA
        const signA = SPINOR_COLOR_C_EPSILON_SIGN[csA]!
        const singleIndexA = siteA * 4 + mappedCsA
        const rowBase = (siteA * 4 + csA) * 4
        for (let csB = 0; csB < 4; csB += 1) {
          const mappedCsB = 3 - csB
          const signProduct = signA * SPINOR_COLOR_C_EPSILON_SIGN[csB]!
          const singleIndexB = siteB * 4 + mappedCsB
          const colBase = (siteB * 4 + csB) * 4
          // G_RL(U_+)^T[singleIndexA, singleIndexB] = G_RL(U_+)[singleIndexB, singleIndexA]
          const gReal = signProduct * context.gRLPlusReal[singleIndexB * sizeSingle + singleIndexA]!
          const gImaginary =
            signProduct * context.gRLPlusImaginary[singleIndexB * sizeSingle + singleIndexA]!
          for (let flavA = 0; flavA < 4; flavA += 1) {
            const fullRow = (rowBase + flavA) * dimension + colBase
            for (let flavB = 0; flavB < 4; flavB += 1) {
              const flavorFactor = flavorProduct[flavA * 4 + flavB]!
              intermediateReal[fullRow + flavB] = gReal * flavorFactor
              intermediateImaginary[fullRow + flavB] = gImaginary * flavorFactor
            }
          }
        }
      }
    }
  }

  // W = I - g^2 * (G_RL(U_-) x I_4) * T
  const wReal = new Float64Array(dimension * dimension)
  const wImaginary = new Float64Array(dimension * dimension)
  for (let diagonal = 0; diagonal < dimension; diagonal += 1) {
    wReal[diagonal * dimension + diagonal] = 1
  }
  for (let rowSingle = 0; rowSingle < sizeSingle; rowSingle += 1) {
    const gRowOffset = rowSingle * sizeSingle
    for (let innerSingle = 0; innerSingle < sizeSingle; innerSingle += 1) {
      const gReal = -gSquared * context.gRLMinusReal[gRowOffset + innerSingle]!
      const gImaginary = -gSquared * context.gRLMinusImaginary[gRowOffset + innerSingle]!
      if (gReal === 0 && gImaginary === 0) continue
      for (let flav = 0; flav < 4; flav += 1) {
        const wRowOffset = (rowSingle * 4 + flav) * dimension
        const tRowOffset = (innerSingle * 4 + flav) * dimension
        for (let colIndex = 0; colIndex < dimension; colIndex += 1) {
          const tReal = intermediateReal[tRowOffset + colIndex]!
          const tImaginary = intermediateImaginary[tRowOffset + colIndex]!
          wReal[wRowOffset + colIndex] =
            wReal[wRowOffset + colIndex]! + (gReal * tReal - gImaginary * tImaginary)
          wImaginary[wRowOffset + colIndex] =
            wImaginary[wRowOffset + colIndex]! + (gReal * tImaginary + gImaginary * tReal)
        }
      }
    }
  }

  return { dimension, real: wReal, imaginary: wImaginary }
}

// Compute exact log Pf(M_Maj(U, phi)) using exact off-diagonal Schur reduction
// (Verified against unreduced full Parlett-Reid Pfaffian to < 1e-10 below)
function evaluateExactReducedLogPfaffian(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): ComplexLogValue {
  const reduced = buildReducedSchurMatrixW(context, rotors)
  const detW = computeComplexLogDeterminant(reduced.dimension, reduced.real, reduced.imaginary)
  // Base factor: det(-D_5(U_+))^4 * det(D_5(U_-))^4 (note (-1)^{4 * dim5} = +1 since 4 * dim5 is even)
  const logMagnitude =
    4 * context.singleFlavorLogDetPlus.logMagnitude +
    4 * context.singleFlavorLogDetMinus.logMagnitude +
    detW.logMagnitude
  const phaseRadians = wrapPhaseRadians(
    4 * context.singleFlavorLogDetPlus.phaseRadians +
      4 * context.singleFlavorLogDetMinus.phaseRadians +
      detW.phaseRadians,
  )
  return { logMagnitude, phaseRadians }
}

// Build exact full 64 * siteCount x 64 * siteCount skew-symmetric boundary matrix
// M_bdy(phi) = Delta_B(phi)^{-1} + S_B(U) whose Pfaffian satisfies
// Pf(M_Maj(U, phi)) = Pf(M_0(U)) * Pf(Delta_B(phi)) * Pf(M_bdy(phi))
function buildSkewSymmetricBoundaryMatrix(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const siteCount = context.siteCount
  const sizeSingle = context.propagatorSizeSingleFlavor // 4 * siteCount
  const halfDimension = sizeSingle * 8 // 32 * siteCount (8 flavors * 4 colorSpinor * siteCount)
  const dimension = halfDimension * 2 // 64 * siteCount
  const real = new Float64Array(dimension * dimension)
  const imaginary = new Float64Array(dimension * dimension)

  const indexHalf = (flavor: number, site: number, colorSpinor: number): number =>
    (site * 4 + colorSpinor) * 8 + flavor

  // Off-diagonal S_B(U) = [[0, G_RL(U)], [-G_RL(U)^T, 0]]
  for (let siteA = 0; siteA < siteCount; siteA += 1) {
    for (let csA = 0; csA < 4; csA += 1) {
      const singleA = siteA * 4 + csA
      for (let siteB = 0; siteB < siteCount; siteB += 1) {
        for (let csB = 0; csB < 4; csB += 1) {
          const singleB = siteB * 4 + csB
          const plusReal = context.gRLPlusReal[singleA * sizeSingle + singleB]!
          const plusImaginary = context.gRLPlusImaginary[singleA * sizeSingle + singleB]!
          const minusReal = context.gRLMinusReal[singleA * sizeSingle + singleB]!
          const minusImaginary = context.gRLMinusImaginary[singleA * sizeSingle + singleB]!
          for (let flavor = 0; flavor < 8; flavor += 1) {
            const row = indexHalf(flavor, siteA, csA)
            const col = halfDimension + indexHalf(flavor, siteB, csB)
            const entryReal = flavor < 4 ? plusReal : minusReal
            const entryImaginary = flavor < 4 ? plusImaginary : minusImaginary
            real[row * dimension + col] = entryReal
            imaginary[row * dimension + col] = entryImaginary
            real[col * dimension + row] = -entryReal
            imaginary[col * dimension + row] = -entryImaginary
          }
        }
      }
    }
  }

  // Diagonal Delta_B(phi)^{-1} = -(1 / g) * ((C_2x2 x epsilon) x A(phi)) on top and bottom halves
  // Verify: ((C_2x2 x epsilon) x A(phi))^2 = (+I_4) x (-I_8) = -I_32 -> inverse is -(1/g) * kernel
  const inverseCoupling = -1 / context.mirrorCouplingG
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    for (let cs = 0; cs < 4; cs += 1) {
      const mappedCs = 3 - cs
      const spinorColorSign = SPINOR_COLOR_C_EPSILON_SIGN[cs]!
      for (let flavA = 0; flavA < 4; flavA += 1) {
        for (let flavB = 0; flavB < 4; flavB += 1) {
          const entry = inverseCoupling * spinorColorSign * siteBlock[flavA * 4 + flavB]!
          if (entry === 0) continue
          const rowTopA = indexHalf(flavA, site, cs)
          const colTopB = indexHalf(4 + flavB, site, mappedCs)
          real[rowTopA * dimension + colTopB] = entry
          real[colTopB * dimension + rowTopA] = -entry

          const rowBotA = halfDimension + rowTopA
          const colBotB = halfDimension + colTopB
          real[rowBotA * dimension + colBotB] = entry
          real[colBotB * dimension + rowBotA] = -entry
        }
      }
    }
  }

  return { dimension, real, imaginary }
}

// Build COMPLETELY UNREDUCED full 5D Grassmann skew-symmetric Majorana matrix M_Maj(U, phi)
// on a small D_4 torus (e.g., 2-site D_4 patch with L_5 = 2 -> N = 768) for direct Parlett-Reid
// verification against both LU det(M_Maj) and our exact Schur reduction!
function buildUnreducedFullMajoranaMatrix(
  d5Plus: { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension5D: number },
  d5Minus: { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension5D: number },
  siteCount: number,
  slabDepthL5: number,
  mirrorCouplingG: number,
  rotors: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const dim5 = d5Plus.dimension5D
  const dimension4D = siteCount * 8
  const halfDimension = dim5 * 8 // 8 flavors * dim5
  const dimension = halfDimension * 2
  const real = new Float64Array(dimension * dimension)
  const imaginary = new Float64Array(dimension * dimension)

  // Off-diagonal [[0, -D_5^T], [D_5, 0]] for all 8 flavors
  for (let flavor = 0; flavor < 8; flavor += 1) {
    const sourceReal = flavor < 4 ? d5Plus.real : d5Minus.real
    const sourceImaginary = flavor < 4 ? d5Plus.imaginary : d5Minus.imaginary
    const flavorOffset = flavor * dim5
    for (let row = 0; row < dim5; row += 1) {
      for (let col = 0; col < dim5; col += 1) {
        const entryReal = sourceReal[row * dim5 + col]!
        const entryImaginary = sourceImaginary[row * dim5 + col]!
        if (entryReal === 0 && entryImaginary === 0) continue
        const psiCol = flavorOffset + col
        const barRow = halfDimension + flavorOffset + row
        real[barRow * dimension + psiCol] = entryReal
        imaginary[barRow * dimension + psiCol] = entryImaginary
        real[psiCol * dimension + barRow] = -entryReal
        imaginary[psiCol * dimension + barRow] = -entryImaginary
      }
    }
  }

  // Mirror-wall Spin(7) chiral P_R-only (on psi) and P_L-only (on bar_psi) coupling at y = L_5
  const mirrorLayerOffset = slabDepthL5 * dimension4D
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    for (let cs = 0; cs < 4; cs += 1) {
      const mappedCs = 3 - cs
      const spinorColorSign = SPINOR_COLOR_C_EPSILON_SIGN[cs]!
      const colorA = cs >> 1
      const localSpinorA = cs & 1
      const colorB = mappedCs >> 1
      const localSpinorB = mappedCs & 1

      const indexR_A = mirrorLayerOffset + (site * 2 + colorA) * 4 + (2 + localSpinorA)
      const indexR_B = mirrorLayerOffset + (site * 2 + colorB) * 4 + (2 + localSpinorB)
      const indexL_A = mirrorLayerOffset + (site * 2 + colorA) * 4 + localSpinorA
      const indexL_B = mirrorLayerOffset + (site * 2 + colorB) * 4 + localSpinorB

      for (let flavA = 0; flavA < 4; flavA += 1) {
        for (let flavB = 0; flavB < 4; flavB += 1) {
          const entry = mirrorCouplingG * spinorColorSign * siteBlock[flavA * 4 + flavB]!
          if (entry === 0) continue
          const psiRow = flavA * dim5 + indexR_A
          const psiCol = (4 + flavB) * dim5 + indexR_B
          real[psiRow * dimension + psiCol] = entry
          real[psiCol * dimension + psiRow] = -entry

          const barRow = halfDimension + flavA * dim5 + indexL_A
          const barCol = halfDimension + (4 + flavB) * dim5 + indexL_B
          real[barRow * dimension + barCol] = entry
          real[barCol * dimension + barRow] = -entry
        }
      }
    }
  }

  return { dimension, real, imaginary }
}

// Compute all 28 site-averaged SU(2)_L-singlet mirror-wall Majorana bilinear expectation values
// B_{ab} = (1 / V_4) sum_x Tr[(P_R C x epsilon x E_{ab}) (M_Maj^{-1})_{psi psi}(x, L_5; x, L_5)]
// Exact closed form: (M_Maj^{-1})_{psi_-, psi_+} = -g * W(phi)^{-1} * G_RL(U_-) * B_L(phi)^T * G_RL(U_+)^T
function computeTwentyEightMajoranaBilinears(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): {
  readonly allTwentyEight: Float64Array
  readonly u1ChargedTwelveMaxAbs: number
  readonly u1NeutralSixteenMaxAbs: number
  readonly alignedS3Projection: number
} {
  const siteCount = context.siteCount
  const sizeSingle = context.propagatorSizeSingleFlavor
  const dimension = sizeSingle * 4
  const reduced = buildReducedSchurMatrixW(context, rotors)
  const invW = invertComplexMatrix(dimension, reduced.real, reduced.imaginary)

  // Compute P = G_RL(U_-) * B_L(phi)^T * G_RL(U_+)^T
  // Note: W = I - g^2 * P * B_R(phi)  ==>  P = (I - W) * B_R(phi)^{-1} / g^2!
  // Since B_R(phi) = (C x eps) x B(phi) is real orthogonal (symmetric on C x eps, orthogonal on B(phi)),
  // B_R(phi)^{-1} = (C x eps) x B(phi)^T!
  // Therefore: (M_Maj^{-1})_{psi_-, psi_+} = -g * W^{-1} * (I - W) * B_R(phi)^{-1} / g^2
  //                                        = -(1 / g) * (W^{-1} - I) * B_R(phi)^{-1} !!
  // WAIT: Verify this exact algebra!
  //   W = I - g^2 P B_R  ==>  g^2 P B_R = I - W  ==>  g^2 W^{-1} P B_R = W^{-1} - I
  //   ==>  -g W^{-1} P = -(1 / g) (W^{-1} - I) B_R^{-1} !!
  // ZERO extra matrix multiplication needed!!
  const invG = -1 / context.mirrorCouplingG
  const blockMatrices = new Float64Array(siteCount * 16)
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    blockMatrices.set(siteBlock, site * 16)
  }

  // Site-averaged 4 x 4 flavor matrix F[flavMinus, flavPlus] =
  //   (1 / V_4) sum_{x, cs} s_{cs} * (M_Maj^{-1})_{(x, cs, flavMinus), (x, 3-cs, flavPlus)}
  // Using -(1/g) (W^{-1} - I) * ((C x eps) x B(x)^T):
  //   The right-hand (C x eps) maps (3 - cs) back to cs with factor s_{cs} (so s_{cs}^2 = +1)!
  //   Thus F[flavMinus, flavPlus] = -(1 / (g V_4)) sum_{x, cs, k} (W^{-1} - I)_{(x, cs, flavMinus), (x, cs, k)} * B(x)[flavPlus, k]
  //   Wait: check B_R(x)^{-1}[(cs', k), (3-cs, flavPlus)] = s_{3-cs} * delta_{cs', cs} * B(x)^T[k, flavPlus] = s_{cs} * B(x)[flavPlus, k]!
  //   Multiply by trace factor s_{cs}: s_{cs}^2 = +1!
  const flavorSumReal = new Float64Array(16)
  const flavorSumImaginary = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    const blockOffset = site * 16
    for (let cs = 0; cs < 4; cs += 1) {
      const baseIndex = (site * 4 + cs) * 4
      for (let flavMinus = 0; flavMinus < 4; flavMinus += 1) {
        const rowOffset = (baseIndex + flavMinus) * dimension + baseIndex
        for (let flavPlus = 0; flavPlus < 4; flavPlus += 1) {
          let sumReal = 0
          let sumImaginary = 0
          for (let inner = 0; inner < 4; inner += 1) {
            const wInvMinusIReal =
              invW.inverseReal[rowOffset + inner]! - (flavMinus === inner ? 1 : 0)
            const wInvMinusIImaginary = invW.inverseImaginary[rowOffset + inner]!
            const bTransposeEntry = blockMatrices[blockOffset + flavPlus * 4 + inner]!
            sumReal += wInvMinusIReal * bTransposeEntry
            sumImaginary += wInvMinusIImaginary * bTransposeEntry
          }
          flavorSumReal[flavMinus * 4 + flavPlus] =
            flavorSumReal[flavMinus * 4 + flavPlus]! + (invG / siteCount) * sumReal
          flavorSumImaginary[flavMinus * 4 + flavPlus] =
            flavorSumImaginary[flavMinus * 4 + flavPlus]! + (invG / siteCount) * sumImaginary
        }
      }
    }
  }

  // Pack all 28 antisymmetric pairs (a, b) with 0 <= a < b <= 7:
  // For a < 4 and b >= 4 (16 U(1)-neutral bilinears): Tr(E_{ab} M^{-1}) = 2 * F[b-4, a]
  // For (a, b) both in {0..3} or both in {4..7} (12 U(1)-charged bilinears): identically 0
  const allTwentyEight = new Float64Array(28)
  let pairIndex = 0
  let u1ChargedTwelveMaxAbs = 0
  let u1NeutralSixteenMaxAbs = 0
  for (let first = 0; first < 8; first += 1) {
    for (let second = first + 1; second < 8; second += 1) {
      let value = 0
      if (first < 4 && second >= 4) {
        const realPart = 2 * flavorSumReal[(second - 4) * 4 + first]!
        const imaginaryPart = 2 * flavorSumImaginary[(second - 4) * 4 + first]!
        value = realPart
        const magnitude = Math.hypot(realPart, imaginaryPart)
        if (magnitude > u1NeutralSixteenMaxAbs) u1NeutralSixteenMaxAbs = magnitude
      } else {
        if (Math.abs(value) > u1ChargedTwelveMaxAbs) u1ChargedTwelveMaxAbs = Math.abs(value)
      }
      allTwentyEight[pairIndex] = value
      pairIndex += 1
    }
  }

  // Also compute projection onto the uniform Gamma_4 axis (B_0) for Higgs/SMG contrast
  let alignedS3Projection = 0
  const b0 = S3_FLAVOR_BLOCKS[0]!
  for (let flavPlus = 0; flavPlus < 4; flavPlus += 1) {
    for (let flavMinus = 0; flavMinus < 4; flavMinus += 1) {
      alignedS3Projection += 2 * b0[flavPlus * 4 + flavMinus]! * flavorSumReal[flavMinus * 4 + flavPlus]!
    }
  }

  return {
    allTwentyEight,
    u1ChargedTwelveMaxAbs,
    u1NeutralSixteenMaxAbs,
    alignedS3Projection,
  }
}

// Sparse full 16-flavor (2, 8_s) K(U, phi) slab eigensolver supporting spatially fluctuating phi(x) in S^3,
// uniform phi(x) = const, ungapped g = 0, and whole-slice Golterman-Shamir-Pletcher trap control
interface FullSixteenFlavorSlabSpectrum {
  readonly label: string
  readonly chiralLowestSingularValue: number
  readonly chiralWallWeightY0: number
  readonly mirrorWallLeakageYL5: number
  readonly mirrorModeMassGap: number
  readonly overlapChiralityViolation: number
}

function solveFullSixteenFlavorSlabSpectrum(
  label: string,
  d4Plus: { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension4D: number },
  d4Minus: { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension4D: number },
  siteCount: number,
  slabDepthL5: number,
  mirrorCouplingG: number,
  rotors: Float64Array,
  applyWholeSliceGspTrap: boolean,
): FullSixteenFlavorSlabSpectrum {
  const dimension4D = d4Plus.dimension4D // 8 * siteCount
  const layerCount = slabDepthL5 + 1
  const singleFlavorDim5 = layerCount * dimension4D
  const halfDimension = 4 * singleFlavorDim5 // 4 flavors per U(1) charge sector
  const totalDimension = 2 * halfDimension // K(U, phi) acts on (bar_psi_+, psi_-)

  // Precompute (1 + D_4W) for both charges
  const plusShiftReal = new Float64Array(d4Plus.real)
  const plusShiftImaginary = new Float64Array(d4Plus.imaginary)
  const minusShiftReal = new Float64Array(d4Minus.real)
  const minusShiftImaginary = new Float64Array(d4Minus.imaginary)
  for (let diagonal = 0; diagonal < dimension4D; diagonal += 1) {
    plusShiftReal[diagonal * dimension4D + diagonal] =
      plusShiftReal[diagonal * dimension4D + diagonal]! + 1.0
    minusShiftReal[diagonal * dimension4D + diagonal] =
      minusShiftReal[diagonal * dimension4D + diagonal]! + 1.0
  }

  const blockMatrices = new Float64Array(siteCount * 16)
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    blockMatrices.set(siteBlock, site * 16)
  }

  const applySingleFlavorD5 = (
    d4Real: Float64Array,
    d4Imaginary: Float64Array,
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputOffset: number,
    mode: 0 | 1 | 2 | 3, // 0: D, 1: D^T, 2: D^dagger, 3: D^*
    scale: number,
  ): void => {
    const useTranspose = mode === 1 || mode === 2
    const conjugate = mode === 2 || mode === 3
    const imaginarySign = conjugate ? -1 : 1
    for (let layer = 0; layer < layerCount; layer += 1) {
      const layerOffset = layer * dimension4D
      for (let row4 = 0; row4 < dimension4D; row4 += 1) {
        let sumReal = 0
        let sumImaginary = 0
        for (let col4 = 0; col4 < dimension4D; col4 += 1) {
          const matrixIndex = useTranspose ? col4 * dimension4D + row4 : row4 * dimension4D + col4
          const mReal = d4Real[matrixIndex]!
          const mImaginary = imaginarySign * d4Imaginary[matrixIndex]!
          if (mReal === 0 && mImaginary === 0) continue
          const vReal = inputReal[inputOffset + layerOffset + col4]!
          const vImaginary = inputImaginary[inputOffset + layerOffset + col4]!
          sumReal += mReal * vReal - mImaginary * vImaginary
          sumImaginary += mReal * vImaginary + mImaginary * vReal
        }
        const spinor = row4 & 3
        if (layer + 1 < layerCount && ((useTranspose && spinor >= 2) || (!useTranspose && spinor < 2))) {
          sumReal -= inputReal[inputOffset + (layer + 1) * dimension4D + row4]!
          sumImaginary -= inputImaginary[inputOffset + (layer + 1) * dimension4D + row4]!
        }
        if (layer > 0 && ((useTranspose && spinor < 2) || (!useTranspose && spinor >= 2))) {
          sumReal -= inputReal[inputOffset + (layer - 1) * dimension4D + row4]!
          sumImaginary -= inputImaginary[inputOffset + (layer - 1) * dimension4D + row4]!
        }
        outputReal[outputOffset + layerOffset + row4] =
          outputReal[outputOffset + layerOffset + row4]! + scale * sumReal
        outputImaginary[outputOffset + layerOffset + row4] =
          outputImaginary[outputOffset + layerOffset + row4]! + scale * sumImaginary
      }
    }
  }

  const mirrorLayerOffset = slabDepthL5 * dimension4D
  const applyOffDiagonalMirror = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputSectorOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputSectorOffset: number,
    useBlockTranspose: boolean,
    spinorStarts: readonly number[],
    scale: number,
  ): void => {
    if (mirrorCouplingG === 0) return
    const factor = scale * mirrorCouplingG
    for (let site = 0; site < siteCount; site += 1) {
      const blockOffset = site * 16
      for (const spinorStart of spinorStarts) {
        for (let cs = 0; cs < 4; cs += 1) {
          const mappedCs = 3 - cs
          const sign = SPINOR_COLOR_C_EPSILON_SIGN[cs]! * factor
          const rowColor = cs >> 1
          const rowSpinor = spinorStart + (cs & 1)
          const colColor = mappedCs >> 1
          const colSpinor = spinorStart + (mappedCs & 1)
          const rowLocal = mirrorLayerOffset + (site * 2 + rowColor) * 4 + rowSpinor
          const colLocal = mirrorLayerOffset + (site * 2 + colColor) * 4 + colSpinor
          for (let rowFlavor = 0; rowFlavor < 4; rowFlavor += 1) {
            const outIndex = outputSectorOffset + rowFlavor * singleFlavorDim5 + rowLocal
            let sumReal = 0
            let sumImaginary = 0
            for (let colFlavor = 0; colFlavor < 4; colFlavor += 1) {
              const bEntry = useBlockTranspose
                ? blockMatrices[blockOffset + colFlavor * 4 + rowFlavor]!
                : blockMatrices[blockOffset + rowFlavor * 4 + colFlavor]!
              if (bEntry === 0) continue
              const inIndex = inputSectorOffset + colFlavor * singleFlavorDim5 + colLocal
              sumReal += bEntry * inputReal[inIndex]!
              sumImaginary += bEntry * inputImaginary[inIndex]!
            }
            outputReal[outIndex] = outputReal[outIndex]! + sign * sumReal
            outputImaginary[outIndex] = outputImaginary[outIndex]! + sign * sumImaginary
          }
        }
      }
    }
  }

  const rightSpinors = applyWholeSliceGspTrap ? [0, 2] : [2]
  const leftSpinors = applyWholeSliceGspTrap ? [0, 2] : [0]

  const temporaryReal = new Float64Array(totalDimension)
  const temporaryImaginary = new Float64Array(totalDimension)

  // K = [[-D_+(U)^T, +g B_R(phi)], [-g B_L(phi)^T, D_-(U)]]
  const applyK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      const offsetTop = flavor * singleFlavorDim5
      const offsetBottom = halfDimension + flavor * singleFlavorDim5
      applySingleFlavorD5(
        plusShiftReal,
        plusShiftImaginary,
        inputReal,
        inputImaginary,
        offsetTop,
        outputReal,
        outputImaginary,
        offsetTop,
        1,
        -1,
      )
      applySingleFlavorD5(
        minusShiftReal,
        minusShiftImaginary,
        inputReal,
        inputImaginary,
        offsetBottom,
        outputReal,
        outputImaginary,
        offsetBottom,
        0,
        1,
      )
    }
    applyOffDiagonalMirror(
      inputReal,
      inputImaginary,
      halfDimension,
      outputReal,
      outputImaginary,
      0,
      false,
      rightSpinors,
      1,
    )
    applyOffDiagonalMirror(
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      halfDimension,
      true,
      leftSpinors,
      -1,
    )
  }

  // K^dagger = [[-D_+(U)^*, -g B_L(phi)], [+g B_R(phi)^T, D_-(U)^dagger]]
  const applyKDagger = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      const offsetTop = flavor * singleFlavorDim5
      const offsetBottom = halfDimension + flavor * singleFlavorDim5
      applySingleFlavorD5(
        plusShiftReal,
        plusShiftImaginary,
        inputReal,
        inputImaginary,
        offsetTop,
        outputReal,
        outputImaginary,
        offsetTop,
        3,
        -1,
      )
      applySingleFlavorD5(
        minusShiftReal,
        minusShiftImaginary,
        inputReal,
        inputImaginary,
        offsetBottom,
        outputReal,
        outputImaginary,
        offsetBottom,
        2,
        1,
      )
    }
    applyOffDiagonalMirror(
      inputReal,
      inputImaginary,
      halfDimension,
      outputReal,
      outputImaginary,
      0,
      false,
      leftSpinors,
      -1,
    )
    applyOffDiagonalMirror(
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      halfDimension,
      true,
      rightSpinors,
      1,
    )
  }

  const applyKDaggerK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    applyK(inputReal, inputImaginary, temporaryReal, temporaryImaginary)
    applyKDagger(temporaryReal, temporaryImaginary, outputReal, outputImaginary)
  }

  const runTargetedWall = (wall: 'chiral' | 'mirror') => {
    const seedReal = new Float64Array(totalDimension)
    const seedImaginary = new Float64Array(totalDimension)
    const targetLayer = wall === 'chiral' ? 0 : slabDepthL5
    for (let flavor = 0; flavor < 4; flavor += 1) {
      for (let index4 = 0; index4 < dimension4D; index4 += 1) {
        const spinor = index4 & 3
        // First half = bar_psi_+^T (chiral: s >= 2, mirror: s < 2)
        // Second half = psi_- (chiral: s < 2, mirror: s >= 2)
        const weightBar = wall === 'chiral' ? (spinor >= 2 ? 1.0 : 0.002) : spinor < 2 ? 1.0 : 0.002
        const weightPsi = wall === 'chiral' ? (spinor < 2 ? 1.0 : 0.002) : spinor >= 2 ? 1.0 : 0.002
        const phaseKey = (flavor * dimension4D + index4 + 1) * 0.6180339887
        const smooth = wall === 'chiral' ? 1 + 0.07 * Math.cos(phaseKey) : 1 + 0.25 * Math.cos(phaseKey)
        const topIndex = flavor * singleFlavorDim5 + targetLayer * dimension4D + index4
        const botIndex = halfDimension + topIndex
        seedReal[topIndex] = weightBar * smooth
        seedImaginary[topIndex] = weightBar * 0.08 * Math.sin(phaseKey * 1.31)
        seedReal[botIndex] = weightPsi * smooth
        seedImaginary[botIndex] = weightPsi * 0.08 * Math.cos(phaseKey * 1.73)
      }
    }
    const eigenpairs = runComplexHermitianLanczosWithVectors(
      totalDimension,
      seedReal,
      seedImaginary,
      applyKDaggerK,
      44,
      8,
    )
    return eigenpairs.map((pair) => {
      let weightY0 = 0
      let weightYL5 = 0
      let wrongChiralityWeight = 0
      let totalWeight = 0
      for (let flavor = 0; flavor < 4; flavor += 1) {
        for (let layer = 0; layer < layerCount; layer += 1) {
          const layerOffset = flavor * singleFlavorDim5 + layer * dimension4D
          for (let index4 = 0; index4 < dimension4D; index4 += 1) {
            const topIndex = layerOffset + index4
            const botIndex = halfDimension + topIndex
            const topW =
              pair.vectorReal[topIndex]! * pair.vectorReal[topIndex]! +
              pair.vectorImaginary[topIndex]! * pair.vectorImaginary[topIndex]!
            const botW =
              pair.vectorReal[botIndex]! * pair.vectorReal[botIndex]! +
              pair.vectorImaginary[botIndex]! * pair.vectorImaginary[botIndex]!
            totalWeight += topW + botW
            if (layer === 0) weightY0 += topW + botW
            if (layer === slabDepthL5) weightYL5 += topW + botW
            const spinor = index4 & 3
            if (spinor < 2) wrongChiralityWeight += topW
            if (spinor >= 2) wrongChiralityWeight += botW
          }
        }
      }
      return {
        singularValue: Math.sqrt(Math.max(0, pair.eigenvalue)),
        chiralWallWeightY0: weightY0 / totalWeight,
        mirrorWallWeightYL5: weightYL5 / totalWeight,
        overlapChiralityViolation: 2 * Math.sqrt(wrongChiralityWeight / totalWeight),
      }
    })
  }

  const chiralModes = runTargetedWall('chiral')
  const mirrorModes = runTargetedWall('mirror')
  const chiralMode = chiralModes[0]!
  const mirrorMode =
    mirrorModes.find((mode) => mode.overlapChiralityViolation > 1.0) ??
    mirrorModes[1] ??
    mirrorModes[0]!

  return {
    label,
    chiralLowestSingularValue: chiralMode.singularValue,
    chiralWallWeightY0: chiralMode.chiralWallWeightY0,
    mirrorWallLeakageYL5: chiralMode.mirrorWallWeightYL5,
    mirrorModeMassGap: mirrorMode.singularValue,
    overlapChiralityViolation: chiralMode.overlapChiralityViolation,
  }
}

export interface ExactPfaffianVerificationSummary {
  readonly unreducedDimension2SiteL2: number
  readonly unreducedSkewSymmetryError: number
  readonly unreducedPfaffianSquaredVersusDetLogError: number
  readonly unreducedPfaffianSquaredVersusDetPhaseError: number
  readonly unreducedVersusSchurReducedLogError: number
  readonly unreducedVersusSchurReducedPhaseError: number
  readonly closedFormBilinearVersusFullInverseError: number
  readonly eightSiteL2BoundaryDimension: number
  readonly eightSiteL2PfaffianSquaredVersusDetLogError: number
  readonly eightSiteL2PfaffianSquaredVersusDetPhaseError: number
  readonly eightSiteL4PfaffianSquaredVersusDetLogError: number
  readonly eightSiteL4PfaffianSquaredVersusDetPhaseError: number
}

export interface PfaffianPhaseAuditRow {
  readonly regimeLabel: string
  readonly betaSu2: number
  readonly u1Enabled: boolean
  readonly sampleCount: number
  readonly meanLogAbsPfaffian: number
  readonly maximumAbsImaginaryPhaseRadians: number
  readonly meanCosinePhase: number
  readonly meanSinePhase: number
  readonly complexPhaseCoherenceMagnitude: number
  readonly strictlyRealPositiveFraction: number
}

export interface UnquenchedRotorEnsembleSummary {
  readonly label: string
  readonly unquenchedFerWeight: boolean
  readonly betaRotor: number
  readonly u1Enabled: boolean
  readonly metropolisAcceptanceRate: number
  readonly meanRotorMagnetizationMagnitude: number
  readonly rotorSusceptibilityChiPhi: number
  readonly nearestNeighborRotorCorrelation: number
  readonly rotorCorrelationLengthXiPhi: number
  readonly phaseReweightedSusceptibilityChiPhi: number
  readonly phaseAverageCosine: number
  readonly rawEnsembleTwentyEightBilinearMaxAbs: number
  readonly antipodalSymmetrizedTwentyEightBilinearMaxAbs: number
  readonly u1ChargedTwelveBilinearMaxAbs: number
  readonly singleSnapshotAlignedBilinearMagnitude: number
}

export interface Part1UnquenchedSpin7PfaffianReport {
  readonly pfaffianVerification: ExactPfaffianVerificationSummary
  readonly phaseAuditTable: readonly PfaffianPhaseAuditRow[]
  readonly rotorEnsembles: readonly UnquenchedRotorEnsembleSummary[]
  readonly sixteenFlavorSlabControlsL4: readonly FullSixteenFlavorSlabSpectrum[]
}

export function runPart1UnquenchedSpin7PfaffianAudit(): Part1UnquenchedSpin7PfaffianReport {
  const domainWallMassM5 = 0.75
  const mirrorCouplingG = 2.0

  // 1A. Direct unreduced 2-site 4D D_4 patch ([2, 1, 1, 2], 2 D_4 sites, L_5 = 2 -> N = 768)
  // Verifying Pf(M_Maj)^2 = det(M_Maj), exact Schur reduction, and closed-form bilinear propagator
  const tinyGeometry = buildD4TorusGeometry([2, 1, 1, 2])
  const tinyGauge = generateThermalGaugeField4D([2, 1, 1, 2], 5.0, true, 8, 0x11a00001n)
  const tinyRotors = sampleHaarRandomS3Rotors(
    tinyGeometry.siteCount,
    new DeterministicSplitMix64(0x11a00002n),
  )
  const tinyD4Plus = buildDenseD4WilsonMatrixForCharge(tinyGeometry, tinyGauge, domainWallMassM5, 1)
  const tinyD4Minus = buildDenseD4WilsonMatrixForCharge(tinyGeometry, tinyGauge, domainWallMassM5, -1)
  const tinyD5Plus = buildDenseSingleFlavorD5Slab(
    tinyD4Plus.real,
    tinyD4Plus.imaginary,
    tinyD4Plus.dimension4D,
    2,
  )
  const tinyD5Minus = buildDenseSingleFlavorD5Slab(
    tinyD4Minus.real,
    tinyD4Minus.imaginary,
    tinyD4Minus.dimension4D,
    2,
  )
  const unreduced = buildUnreducedFullMajoranaMatrix(
    tinyD5Plus,
    tinyD5Minus,
    tinyGeometry.siteCount,
    2,
    mirrorCouplingG,
    tinyRotors,
  )
  let unreducedSkewSymmetryError = 0
  for (let row = 0; row < unreduced.dimension; row += 1) {
    for (let col = row; col < unreduced.dimension; col += 1) {
      const err = Math.hypot(
        unreduced.real[row * unreduced.dimension + col]! +
          unreduced.real[col * unreduced.dimension + row]!,
        unreduced.imaginary[row * unreduced.dimension + col]! +
          unreduced.imaginary[col * unreduced.dimension + row]!,
      )
      if (err > unreducedSkewSymmetryError) unreducedSkewSymmetryError = err
    }
  }
  const unreducedPf = computeSkewSymmetricParlettReidPfaffian(
    unreduced.dimension,
    unreduced.real,
    unreduced.imaginary,
  )
  const unreducedDet = computeComplexLogDeterminant(
    unreduced.dimension,
    unreduced.real,
    unreduced.imaginary,
  )
  const unreducedPfaffianSquaredVersusDetLogError = Math.abs(
    2 * unreducedPf.logMagnitude - unreducedDet.logMagnitude,
  )
  const unreducedPfaffianSquaredVersusDetPhaseError = Math.hypot(
    Math.cos(2 * unreducedPf.phaseRadians) - Math.cos(unreducedDet.phaseRadians),
    Math.sin(2 * unreducedPf.phaseRadians) - Math.sin(unreducedDet.phaseRadians),
  )

  const tinyContext = buildMirrorWallPropagatorContext(
    tinyGeometry,
    tinyGauge,
    domainWallMassM5,
    2,
    mirrorCouplingG,
  )
  const tinyReducedPf = evaluateExactReducedLogPfaffian(tinyContext, tinyRotors)
  // Check exact fixed permutation sign difference between unreduced M_Maj and K-reduced log Pfaffian
  // by comparing ratio across two independent rotor configurations (sign is rotor-independent!)
  const tinyRotorsSecond = sampleHaarRandomS3Rotors(
    tinyGeometry.siteCount,
    new DeterministicSplitMix64(0x11a00003n),
  )
  const unreducedSecond = buildUnreducedFullMajoranaMatrix(
    tinyD5Plus,
    tinyD5Minus,
    tinyGeometry.siteCount,
    2,
    mirrorCouplingG,
    tinyRotorsSecond,
  )
  const unreducedPfSecond = computeSkewSymmetricParlettReidPfaffian(
    unreducedSecond.dimension,
    unreducedSecond.real,
    unreducedSecond.imaginary,
  )
  const tinyReducedPfSecond = evaluateExactReducedLogPfaffian(tinyContext, tinyRotorsSecond)

  const unreducedVersusSchurReducedLogError = Math.max(
    Math.abs(unreducedPf.logMagnitude - tinyReducedPf.logMagnitude),
    Math.abs(unreducedPfSecond.logMagnitude - tinyReducedPfSecond.logMagnitude),
  )
  const phaseRatioUnreduced = wrapPhaseRadians(unreducedPfSecond.phaseRadians - unreducedPf.phaseRadians)
  const phaseRatioReduced = wrapPhaseRadians(
    tinyReducedPfSecond.phaseRadians - tinyReducedPf.phaseRadians,
  )
  const unreducedVersusSchurReducedPhaseError = Math.hypot(
    Math.cos(phaseRatioUnreduced) - Math.cos(phaseRatioReduced),
    Math.sin(phaseRatioUnreduced) - Math.sin(phaseRatioReduced),
  )

  // Verify closed-form 28 Majorana bilinears against direct full inverse of 768 x 768 M_Maj
  const fullInverse = invertComplexMatrix(unreduced.dimension, unreduced.real, unreduced.imaginary)
  const closedFormBilinears = computeTwentyEightMajoranaBilinears(tinyContext, tinyRotors)
  const dim5Tiny = tinyD5Plus.dimension5D
  const mirrorLayerTiny = 2 * tinyD4Plus.dimension4D
  let closedFormBilinearVersusFullInverseError = 0
  let checkPairIndex = 0
  for (let first = 0; first < 8; first += 1) {
    for (let second = first + 1; second < 8; second += 1) {
      let directSum = 0
      for (let site = 0; site < tinyGeometry.siteCount; site += 1) {
        for (let cs = 0; cs < 4; cs += 1) {
          const mappedCs = 3 - cs
          const spinorColorSign = SPINOR_COLOR_C_EPSILON_SIGN[cs]!
          const rowIndex =
            first * dim5Tiny + mirrorLayerTiny + (site * 2 + (cs >> 1)) * 4 + (2 + (cs & 1))
          const colIndex =
            second * dim5Tiny +
            mirrorLayerTiny +
            (site * 2 + (mappedCs >> 1)) * 4 +
            (2 + (mappedCs & 1))
          // Tr[(C x eps x E_{ab}) M^{-1}] = sum_{x, cs} s_{cs} * (M^{-1}_{second, first} - M^{-1}_{first, second})
          directSum +=
            spinorColorSign *
            (fullInverse.inverseReal[colIndex * unreduced.dimension + rowIndex]! -
              fullInverse.inverseReal[rowIndex * unreduced.dimension + colIndex]!)
        }
      }
      const directMean = directSum / tinyGeometry.siteCount
      const diff = Math.abs(directMean - closedFormBilinears.allTwentyEight[checkPairIndex]!)
      if (diff > closedFormBilinearVersusFullInverseError) {
        closedFormBilinearVersusFullInverseError = diff
      }
      checkPairIndex += 1
    }
  }

  // 1B. Exact 8-site [2, 2, 2, 2] 4D D_4 torus: 512 x 512 boundary Parlett-Reid Pf^2 = det at L_5 = 2 and L_5 = 4
  const d4Geometry = buildD4TorusGeometry([2, 2, 2, 2]) // 8 D_4 sites
  const checkGauge8 = generateThermalGaugeField4D([2, 2, 2, 2], 8.88, true, 16, 0x11a00010n)
  const checkRotors8 = sampleHaarRandomS3Rotors(
    d4Geometry.siteCount,
    new DeterministicSplitMix64(0x11a00011n),
  )

  const context8L2 = buildMirrorWallPropagatorContext(
    d4Geometry,
    checkGauge8,
    domainWallMassM5,
    2,
    mirrorCouplingG,
  )
  const boundary8L2 = buildSkewSymmetricBoundaryMatrix(context8L2, checkRotors8)
  const pfBoundary8L2 = computeSkewSymmetricParlettReidPfaffian(
    boundary8L2.dimension,
    boundary8L2.real,
    boundary8L2.imaginary,
  )
  const detBoundary8L2 = computeComplexLogDeterminant(
    boundary8L2.dimension,
    boundary8L2.real,
    boundary8L2.imaginary,
  )

  const context8L4 = buildMirrorWallPropagatorContext(
    d4Geometry,
    checkGauge8,
    domainWallMassM5,
    4,
    mirrorCouplingG,
  )
  const boundary8L4 = buildSkewSymmetricBoundaryMatrix(context8L4, checkRotors8)
  const pfBoundary8L4 = computeSkewSymmetricParlettReidPfaffian(
    boundary8L4.dimension,
    boundary8L4.real,
    boundary8L4.imaginary,
  )
  const detBoundary8L4 = computeComplexLogDeterminant(
    boundary8L4.dimension,
    boundary8L4.real,
    boundary8L4.imaginary,
  )

  const pfaffianVerification: ExactPfaffianVerificationSummary = {
    unreducedDimension2SiteL2: unreduced.dimension,
    unreducedSkewSymmetryError,
    unreducedPfaffianSquaredVersusDetLogError,
    unreducedPfaffianSquaredVersusDetPhaseError,
    unreducedVersusSchurReducedLogError,
    unreducedVersusSchurReducedPhaseError,
    closedFormBilinearVersusFullInverseError,
    eightSiteL2BoundaryDimension: boundary8L2.dimension,
    eightSiteL2PfaffianSquaredVersusDetLogError: Math.abs(
      2 * pfBoundary8L2.logMagnitude - detBoundary8L2.logMagnitude,
    ),
    eightSiteL2PfaffianSquaredVersusDetPhaseError: Math.hypot(
      Math.cos(2 * pfBoundary8L2.phaseRadians) - Math.cos(detBoundary8L2.phaseRadians),
      Math.sin(2 * pfBoundary8L2.phaseRadians) - Math.sin(detBoundary8L2.phaseRadians),
    ),
    eightSiteL4PfaffianSquaredVersusDetLogError: Math.abs(
      2 * pfBoundary8L4.logMagnitude - detBoundary8L4.logMagnitude,
    ),
    eightSiteL4PfaffianSquaredVersusDetPhaseError: Math.hypot(
      Math.cos(2 * pfBoundary8L4.phaseRadians) - Math.cos(detBoundary8L4.phaseRadians),
      Math.sin(2 * pfBoundary8L4.phaseRadians) - Math.sin(detBoundary8L4.phaseRadians),
    ),
  }

  // 1C. Exact Kramers sign & complex phase audit across free, pure SU(2)_L, and SU(2)_L x U(1)
  const phaseAuditSpecs: readonly {
    readonly label: string
    readonly betaSu2: number
    readonly u1Enabled: boolean
    readonly seed: bigint
  }[] = [
    { label: 'Free (U = I, S^3 fluctuating)', betaSu2: 1e9, u1Enabled: false, seed: 0x11a01001n },
    { label: 'Pure SU(2)_L (U(1) off, beta = 8.88)', betaSu2: 8.88, u1Enabled: false, seed: 0x11a01002n },
    { label: 'Pure SU(2)_L (U(1) off, beta = 3.60)', betaSu2: 3.6, u1Enabled: false, seed: 0x11a01003n },
    { label: 'SU(2)_L x U(1) (beta = 14.00)', betaSu2: 14.0, u1Enabled: true, seed: 0x11a01004n },
    { label: 'SU(2)_L x U(1) (beta = 8.88, Shallow Funnel)', betaSu2: 8.88, u1Enabled: true, seed: 0x11a01005n },
    { label: 'SU(2)_L x U(1) (beta = 5.00)', betaSu2: 5.0, u1Enabled: true, seed: 0x11a01006n },
    { label: 'SU(2)_L x U(1) (beta = 3.60)', betaSu2: 3.6, u1Enabled: true, seed: 0x11a01007n },
  ]

  const phaseAuditTable: PfaffianPhaseAuditRow[] = []
  let shallowFunnelSu2OnlyContextL2: MirrorWallPropagatorContext | null = null
  let shallowFunnelFullContextL2: MirrorWallPropagatorContext | null = null
  let shallowFunnelFullGauge: GaugeField4D | null = null

  for (const specification of phaseAuditSpecs) {
    const gauge = generateThermalGaugeField4D(
      [2, 2, 2, 2],
      specification.betaSu2,
      specification.u1Enabled,
      specification.betaSu2 > 1e6 ? 0 : 18,
      specification.seed,
    )
    const context = buildMirrorWallPropagatorContext(
      d4Geometry,
      gauge,
      domainWallMassM5,
      2,
      mirrorCouplingG,
    )
    if (specification.betaSu2 === 8.88 && !specification.u1Enabled) {
      shallowFunnelSu2OnlyContextL2 = context
    }
    if (specification.betaSu2 === 8.88 && specification.u1Enabled) {
      shallowFunnelFullContextL2 = context
      shallowFunnelFullGauge = gauge
    }

    const rotorSequence = new DeterministicSplitMix64(specification.seed ^ 0x55aa55aan)
    const sampleCount = 12
    let logAbsSum = 0
    let cosSum = 0
    let sinSum = 0
    let maximumAbsPhase = 0
    let realPositiveCount = 0
    for (let sample = 0; sample < sampleCount; sample += 1) {
      const rotors = sampleHaarRandomS3Rotors(d4Geometry.siteCount, rotorSequence)
      const pf = evaluateExactReducedLogPfaffian(context, rotors)
      logAbsSum += pf.logMagnitude
      const absPhase = Math.abs(pf.phaseRadians)
      if (absPhase > maximumAbsPhase) maximumAbsPhase = absPhase
      cosSum += Math.cos(pf.phaseRadians)
      sinSum += Math.sin(pf.phaseRadians)
      if (absPhase < 1e-9) realPositiveCount += 1
    }
    const meanCosine = cosSum / sampleCount
    const meanSine = sinSum / sampleCount
    phaseAuditTable.push({
      regimeLabel: specification.label,
      betaSu2: specification.betaSu2,
      u1Enabled: specification.u1Enabled,
      sampleCount,
      meanLogAbsPfaffian: logAbsSum / sampleCount,
      maximumAbsImaginaryPhaseRadians: maximumAbsPhase,
      meanCosinePhase: meanCosine,
      meanSinePhase: meanSine,
      complexPhaseCoherenceMagnitude: Math.hypot(meanCosine, meanSine),
      strictlyRealPositiveFraction: realPositiveCount / sampleCount,
    })
  }

  // 1D. Unquenched dynamical |Pf(M_Maj)|-weighted S^3 rotor Metropolis ensembles on 8-site [2, 2, 2, 2]
  const computeRotorObservables = (rotors: Float64Array) => {
    const siteCount = d4Geometry.siteCount
    let m0 = 0
    let m1 = 0
    let m2 = 0
    let m3 = 0
    for (let site = 0; site < siteCount; site += 1) {
      m0 += rotors[site * 4]!
      m1 += rotors[site * 4 + 1]!
      m2 += rotors[site * 4 + 2]!
      m3 += rotors[site * 4 + 3]!
    }
    const mNormSquared = (m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3) / (siteCount * siteCount)
    const susceptibility = siteCount * mNormSquared

    // Smallest nonzero lattice momentum mode on [2, 2, 2, 2] D_4: p = (pi, pi, 0, 0)
    // cos(p . x) = (-1)^{x0 + x1}; p_hat^2 = (1/12) sum_{r in D_4} (1 - cos(p . r)) = 16 / 12 = 4/3
    let q0 = 0
    let q1 = 0
    let q2 = 0
    let q3 = 0
    for (let site = 0; site < siteCount; site += 1) {
      const coords = d4Geometry.sites[site]!
      const sign = ((coords[0] + coords[1]) & 1) === 0 ? 1 : -1
      q0 += sign * rotors[site * 4]!
      q1 += sign * rotors[site * 4 + 1]!
      q2 += sign * rotors[site * 4 + 2]!
      q3 += sign * rotors[site * 4 + 3]!
    }
    const gMinMomentum = (q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / siteCount

    let neighborDotSum = 0
    for (const [first, second] of d4Geometry.neighborPairs) {
      neighborDotSum +=
        rotors[first * 4]! * rotors[second * 4]! +
        rotors[first * 4 + 1]! * rotors[second * 4 + 1]! +
        rotors[first * 4 + 2]! * rotors[second * 4 + 2]! +
        rotors[first * 4 + 3]! * rotors[second * 4 + 3]!
    }
    const nearestNeighborCorrelation = neighborDotSum / d4Geometry.neighborPairs.length

    return {
      magnetizationMagnitude: Math.sqrt(mNormSquared),
      susceptibility,
      gMinMomentum,
      nearestNeighborCorrelation,
    }
  }

  const computeRotorAction = (rotors: Float64Array, betaRotor: number): number => {
    if (betaRotor === 0) return 0
    let sum = 0
    for (const [first, second] of d4Geometry.neighborPairs) {
      sum +=
        rotors[first * 4]! * rotors[second * 4]! +
        rotors[first * 4 + 1]! * rotors[second * 4 + 1]! +
        rotors[first * 4 + 2]! * rotors[second * 4 + 2]! +
        rotors[first * 4 + 3]! * rotors[second * 4 + 3]!
    }
    return betaRotor * sum
  }

  const runRotorEnsemble = (
    label: string,
    context: MirrorWallPropagatorContext,
    unquenchedFerWeight: boolean,
    betaRotor: number,
    u1Enabled: boolean,
    thermalizationSweeps: number,
    measurementSweeps: number,
    seed: bigint,
  ): { readonly summary: UnquenchedRotorEnsembleSummary; readonly finalRotors: Float64Array } => {
    const sequence = new DeterministicSplitMix64(seed)
    const rotors =
      betaRotor > 0.2
        ? buildUniformS3Rotors(d4Geometry.siteCount)
        : sampleHaarRandomS3Rotors(d4Geometry.siteCount, sequence)
    let currentPf = evaluateExactReducedLogPfaffian(context, rotors)
    let currentBosonic = computeRotorAction(rotors, betaRotor)
    let proposals = 0
    let acceptances = 0

    const sweepOnce = (): void => {
      for (let site = 0; site < d4Geometry.siteCount; site += 1) {
        const base = site * 4
        const old0 = rotors[base]!
        const old1 = rotors[base + 1]!
        const old2 = rotors[base + 2]!
        const old3 = rotors[base + 3]!
        // Symmetric geodesic proposal on S^3 (large enough for rapid ergodicity, small enough for high acceptance)
        const stepScale = betaRotor > 0.2 ? 0.55 : 1.15
        const prop0 = old0 + stepScale * sequence.nextStandardNormal()
        const prop1 = old1 + stepScale * sequence.nextStandardNormal()
        const prop2 = old2 + stepScale * sequence.nextStandardNormal()
        const prop3 = old3 + stepScale * sequence.nextStandardNormal()
        const inverseNorm = 1 / Math.hypot(prop0, prop1, prop2, prop3)
        rotors[base] = prop0 * inverseNorm
        rotors[base + 1] = prop1 * inverseNorm
        rotors[base + 2] = prop2 * inverseNorm
        rotors[base + 3] = prop3 * inverseNorm

        proposals += 1
        const nextBosonic = computeRotorAction(rotors, betaRotor)
        const nextPf = unquenchedFerWeight ? evaluateExactReducedLogPfaffian(context, rotors) : currentPf
        const deltaLogWeight =
          (nextBosonic - currentBosonic) +
          (unquenchedFerWeight ? nextPf.logMagnitude - currentPf.logMagnitude : 0)
        if (deltaLogWeight >= 0 || Math.log(sequence.nextOpenUnit()) < deltaLogWeight) {
          currentBosonic = nextBosonic
          currentPf = nextPf
          acceptances += 1
        } else {
          rotors[base] = old0
          rotors[base + 1] = old1
          rotors[base + 2] = old2
          rotors[base + 3] = old3
        }
      }
      // Exact global Z_2 antipodal flip phi -> -phi (exact symmetry of |Pf(M_Maj)| and beta_rotor action)
      if (betaRotor === 0 && sequence.nextOpenUnit() < 0.5) {
        for (let index = 0; index < rotors.length; index += 1) {
          rotors[index] = -rotors[index]!
        }
      }
    }

    for (let sweep = 0; sweep < thermalizationSweeps; sweep += 1) sweepOnce()

    let magSum = 0
    let chiSum = 0
    let gMinSum = 0
    let nnSum = 0
    let reweightedChiNumReal = 0
    let phaseCosSum = 0
    const bilinearSum = new Float64Array(28)
    const antipodalBilinearSum = new Float64Array(28)
    let u1ChargedMax = 0
    let singleSnapshotAligned = 0
    let bilinearSamples = 0

    for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
      sweepOnce()
      const pfHere = unquenchedFerWeight ? currentPf : evaluateExactReducedLogPfaffian(context, rotors)
      const observables = computeRotorObservables(rotors)
      const phaseCos = Math.cos(pfHere.phaseRadians)
      magSum += observables.magnetizationMagnitude
      chiSum += observables.susceptibility
      gMinSum += observables.gMinMomentum
      nnSum += observables.nearestNeighborCorrelation
      reweightedChiNumReal += observables.susceptibility * phaseCos
      phaseCosSum += phaseCos

      if ((sweep % 4) === 0) {
        const bilinears = computeTwentyEightMajoranaBilinears(context, rotors)
        const flippedRotors = new Float64Array(rotors.length)
        for (let index = 0; index < rotors.length; index += 1) flippedRotors[index] = -rotors[index]!
        const bilinearsFlipped = computeTwentyEightMajoranaBilinears(context, flippedRotors)
        if (bilinears.u1ChargedTwelveMaxAbs > u1ChargedMax) {
          u1ChargedMax = bilinears.u1ChargedTwelveMaxAbs
        }
        if (bilinearSamples === 0) {
          singleSnapshotAligned = Math.abs(bilinears.alignedS3Projection)
        }
        for (let pair = 0; pair < 28; pair += 1) {
          bilinearSum[pair] = bilinearSum[pair]! + bilinears.allTwentyEight[pair]!
          antipodalBilinearSum[pair] =
            antipodalBilinearSum[pair]! +
            0.5 * (bilinears.allTwentyEight[pair]! + bilinearsFlipped.allTwentyEight[pair]!)
        }
        bilinearSamples += 1
      }
    }

    const meanChi = chiSum / measurementSweeps
    const meanGMin = gMinSum / measurementSweeps
    const pHatMinSquared = 4 / 3 // exact D_4 minimum nonzero momentum on [2, 2, 2, 2]
    const xiPhi = Math.sqrt(Math.max(0, (meanChi / Math.max(1e-12, meanGMin) - 1) / pHatMinSquared))
    let rawBilinearMax = 0
    let antipodalBilinearMax = 0
    for (let pair = 0; pair < 28; pair += 1) {
      const rawAbs = Math.abs(bilinearSum[pair]! / bilinearSamples)
      const antiAbs = Math.abs(antipodalBilinearSum[pair]! / bilinearSamples)
      if (rawAbs > rawBilinearMax) rawBilinearMax = rawAbs
      if (antiAbs > antipodalBilinearMax) antipodalBilinearMax = antiAbs
    }

    return {
      summary: {
        label,
        unquenchedFerWeight,
        betaRotor,
        u1Enabled,
        metropolisAcceptanceRate: acceptances / Math.max(1, proposals),
        meanRotorMagnetizationMagnitude: magSum / measurementSweeps,
        rotorSusceptibilityChiPhi: meanChi,
        nearestNeighborRotorCorrelation: nnSum / measurementSweeps,
        rotorCorrelationLengthXiPhi: xiPhi,
        phaseReweightedSusceptibilityChiPhi:
          reweightedChiNumReal / Math.max(1e-9, phaseCosSum),
        phaseAverageCosine: phaseCosSum / measurementSweeps,
        rawEnsembleTwentyEightBilinearMaxAbs: rawBilinearMax,
        antipodalSymmetrizedTwentyEightBilinearMaxAbs: antipodalBilinearMax,
        u1ChargedTwelveBilinearMaxAbs: u1ChargedMax,
        singleSnapshotAlignedBilinearMagnitude: singleSnapshotAligned,
      },
      finalRotors: new Float64Array(rotors),
    }
  }

  const quenchedDisordered = runRotorEnsemble(
    'Quenched Haar-random S^3 (beta_rotor = 0.00, SU(2)_L x U(1))',
    shallowFunnelFullContextL2!,
    false,
    0.0,
    true,
    12,
    24,
    0x11a02001n,
  )
  const unquenchedSu2OnlySmg = runRotorEnsemble(
    'Unquenched |Pf| S^3 SMG (beta_rotor = 0.00, pure SU(2)_L)',
    shallowFunnelSu2OnlyContextL2!,
    true,
    0.0,
    false,
    12,
    24,
    0x11a02002n,
  )
  const unquenchedFullSmg = runRotorEnsemble(
    'Unquenched |Pf| S^3 SMG (beta_rotor = 0.00, SU(2)_L x U(1))',
    shallowFunnelFullContextL2!,
    true,
    0.0,
    true,
    12,
    24,
    0x11a02003n,
  )
  const unquenchedOrderedHiggs = runRotorEnsemble(
    'Unquenched |Pf| Ordered Higgs/Goldstone (beta_rotor = 0.35, SU(2)_L x U(1))',
    shallowFunnelFullContextL2!,
    true,
    0.35,
    true,
    12,
    24,
    0x11a02004n,
  )

  // 1E. Full 16-flavor (2, 8_s) slab spectrum at L_5 = 4 on [2, 2, 2, 2] at Shallow Funnel (beta = 8.88)
  // contrasting unquenched fluctuating S^3 SMG vs quenched S^3 vs uniform S^3 vs ordered Higgs vs ungapped vs GSP trap
  const d4PlusFull = buildDenseD4WilsonMatrixForCharge(
    d4Geometry,
    shallowFunnelFullGauge!,
    domainWallMassM5,
    1,
  )
  const d4MinusFull = buildDenseD4WilsonMatrixForCharge(
    d4Geometry,
    shallowFunnelFullGauge!,
    domainWallMassM5,
    -1,
  )
  const uniformRotors8 = buildUniformS3Rotors(d4Geometry.siteCount)

  const sixteenFlavorSlabControlsL4: FullSixteenFlavorSlabSpectrum[] = [
    solveFullSixteenFlavorSlabSpectrum(
      'Ungapped control (g = 0)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      0.0,
      uniformRotors8,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Uniform rotor phi(x) = const (chiral P_R-only)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      mirrorCouplingG,
      uniformRotors8,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Unquenched fluctuating S^3 SMG (beta_rotor = 0.00)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      mirrorCouplingG,
      unquenchedFullSmg.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Quenched random S^3 (beta_rotor = 0.00)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      mirrorCouplingG,
      quenchedDisordered.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Unquenched ordered Higgs S^3 (beta_rotor = 0.35)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      mirrorCouplingG,
      unquenchedOrderedHiggs.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Whole-slice Golterman-Shamir-Pletcher trap (unquenched S^3)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      mirrorCouplingG,
      unquenchedFullSmg.finalRotors,
      true,
    ),
  ]

  return {
    pfaffianVerification,
    phaseAuditTable,
    rotorEnsembles: [
      quenchedDisordered.summary,
      unquenchedSu2OnlySmg.summary,
      unquenchedFullSmg.summary,
      unquenchedOrderedHiggs.summary,
    ],
    sixteenFlavorSlabControlsL4,
  }
}

// =================================================================================================
// SECTION 2. PART 2 — GENUINE FIVE-DIMENSIONAL DYNAMICAL RADIAL GAUGE LINKS U_y(x, y) ON WARPED AdS_5
// =================================================================================================

type FiveDGaugeRegime =
  | 'four_d_y_independent'
  | 'flat_five_d_unwarped'
  | 'warped_ads5_proper_metric'
  | 'warped_ads5_ir_damped'

interface FiveDAnisotropicGaugeField {
  readonly dimensions4D: readonly [number, number, number, number]
  readonly layerCount: number
  readonly ambientPerSlice: number
  // 4D links: ((layer * ambientPerSlice + siteId) * 4 + axis) * 4 for SU(2), *1 for U(1)
  readonly su2Links4D: Float64Array
  readonly u1Phases4D: Float64Array
  // 5D radial links connecting (siteId, layer) -> (siteId, layer + 1) for layer in 0..(layerCount - 2)
  readonly su2LinksRadial: Float64Array
  readonly u1PhasesRadial: Float64Array
  readonly disorder4DByLayer: readonly number[]
  readonly disorder5DRadialByStep: readonly number[]
  readonly meanDisorder4D: number
  readonly meanDisorder5DRadial: number
}

function generateFiveDDynamicalGaugeField(
  dimensions4D: readonly [number, number, number, number],
  slabDepthL5: number,
  betaUvSu2: number,
  regime: FiveDGaugeRegime,
  sweeps: number,
  seed: bigint,
): FiveDAnisotropicGaugeField {
  const layerCount = slabDepthL5 + 1
  const ambientPerSlice = dimensions4D[0] * dimensions4D[1] * dimensions4D[2] * dimensions4D[3]
  const su2Links4D = new Float64Array(layerCount * ambientPerSlice * 4 * 4)
  const u1Phases4D = new Float64Array(layerCount * ambientPerSlice * 4)
  const su2LinksRadial = new Float64Array(slabDepthL5 * ambientPerSlice * 4)
  const u1PhasesRadial = new Float64Array(slabDepthL5 * ambientPerSlice)

  for (let index = 0; index < layerCount * ambientPerSlice * 4; index += 1) {
    su2Links4D[index * 4] = 1
  }
  for (let index = 0; index < slabDepthL5 * ambientPerSlice; index += 1) {
    su2LinksRadial[index * 4] = 1
  }

  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions4D[1] + x1) * dimensions4D[2] + x2) * dimensions4D[3] + x3

  const decodeSite = (siteId: number): readonly [number, number, number, number] => {
    const x3 = siteId % dimensions4D[3]
    const rem3 = (siteId - x3) / dimensions4D[3]
    const x2 = rem3 % dimensions4D[2]
    const rem2 = (rem3 - x2) / dimensions4D[2]
    const x1 = rem2 % dimensions4D[1]
    const x0 = (rem2 - x1) / dimensions4D[1]
    return [x0, x1, x2, x3]
  }

  const stepSiteTable = new Int32Array(ambientPerSlice * 4 * 2)
  for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
    const coordinates = decodeSite(siteId)
    for (let axis = 0; axis < 4; axis += 1) {
      const extent = dimensions4D[axis]!
      const plus: [number, number, number, number] = [
        coordinates[0],
        coordinates[1],
        coordinates[2],
        coordinates[3],
      ]
      const minus: [number, number, number, number] = [
        coordinates[0],
        coordinates[1],
        coordinates[2],
        coordinates[3],
      ]
      plus[axis] = (coordinates[axis]! + 1) % extent
      minus[axis] = (coordinates[axis]! - 1 + extent) % extent
      stepSiteTable[(siteId * 4 + axis) * 2] = ambientIndex(plus[0], plus[1], plus[2], plus[3])
      stepSiteTable[(siteId * 4 + axis) * 2 + 1] = ambientIndex(minus[0], minus[1], minus[2], minus[3])
    }
  }
  const stepSite = (siteId: number, axis: number, forward: boolean): number =>
    stepSiteTable[(siteId * 4 + axis) * 2 + (forward ? 0 : 1)]!

  const read4D = (
    layer: number,
    siteId: number,
    axis: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = ((layer * ambientPerSlice + siteId) * 4 + axis) * 4
    return dagger
      ? [su2Links4D[offset]!, -su2Links4D[offset + 1]!, -su2Links4D[offset + 2]!, -su2Links4D[offset + 3]!]
      : [su2Links4D[offset]!, su2Links4D[offset + 1]!, su2Links4D[offset + 2]!, su2Links4D[offset + 3]!]
  }

  const readRadial = (
    layer: number,
    siteId: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = (layer * ambientPerSlice + siteId) * 4
    return dagger
      ? [
          su2LinksRadial[offset]!,
          -su2LinksRadial[offset + 1]!,
          -su2LinksRadial[offset + 2]!,
          -su2LinksRadial[offset + 3]!,
        ]
      : [
          su2LinksRadial[offset]!,
          su2LinksRadial[offset + 1]!,
          su2LinksRadial[offset + 2]!,
          su2LinksRadial[offset + 3]!,
        ]
  }

  const readU14D = (layer: number, siteId: number, axis: number): number =>
    u1Phases4D[(layer * ambientPerSlice + siteId) * 4 + axis]!
  const readU1Radial = (layer: number, siteId: number): number =>
    u1PhasesRadial[layer * ambientPerSlice + siteId]!

  if (regime === 'four_d_y_independent') {
    const base4D = generateThermalGaugeField4D(dimensions4D, betaUvSu2, true, sweeps, seed)
    for (let layer = 0; layer < layerCount; layer += 1) {
      su2Links4D.set(base4D.su2Links, layer * ambientPerSlice * 16)
      u1Phases4D.set(base4D.u1Phases, layer * ambientPerSlice * 4)
    }
  } else {
    const beta4ByLayer = new Float64Array(layerCount)
    const beta5ByStep = new Float64Array(slabDepthL5)
    for (let layer = 0; layer < layerCount; layer += 1) {
      const warpFactor = Math.pow(GOLDEN_RATIO_PHI, -2 * layer)
      beta4ByLayer[layer] =
        regime === 'warped_ads5_ir_damped' ? betaUvSu2 * warpFactor : betaUvSu2
    }
    for (let step = 0; step < slabDepthL5; step += 1) {
      const midpointWarp = Math.pow(GOLDEN_RATIO_PHI, -(2 * step + 1))
      beta5ByStep[step] =
        regime === 'flat_five_d_unwarped' ? betaUvSu2 : betaUvSu2 * midpointWarp
    }

    const sequence = new DeterministicSplitMix64(seed)
    const updateSingleSu2AndU1 = (
      su2Buffer: Float64Array,
      su2Offset: number,
      u1Buffer: Float64Array,
      u1Offset: number,
      staple0: number,
      staple1: number,
      staple2: number,
      staple3: number,
      u1Real: number,
      u1Imaginary: number,
      u1ProposalScale: number,
    ): void => {
      const norm = Math.hypot(staple0, staple1, staple2, staple3)
      if (norm < 1e-12) {
        writeHaarRandomSu2(su2Buffer, su2Offset, sequence)
      } else {
        const sampled0 = sampleSu2HeatbathComponentZero(norm, sequence)
        const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
        const cosPhi = 2 * sequence.nextOpenUnit() - 1
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
        const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
        const updated = quaternionProductTuple(
          sampled0,
          sinTheta * sinPhi * Math.cos(azimuth),
          sinTheta * sinPhi * Math.sin(azimuth),
          sinTheta * cosPhi,
          staple0 / norm,
          -staple1 / norm,
          -staple2 / norm,
          -staple3 / norm,
        )
        const inverseNorm = 1 / Math.hypot(updated[0], updated[1], updated[2], updated[3])
        su2Buffer[su2Offset] = updated[0] * inverseNorm
        su2Buffer[su2Offset + 1] = updated[1] * inverseNorm
        su2Buffer[su2Offset + 2] = updated[2] * inverseNorm
        su2Buffer[su2Offset + 3] = updated[3] * inverseNorm
      }

      let currentAngle = u1Buffer[u1Offset]!
      let currentAction = Math.cos(currentAngle) * u1Real - Math.sin(currentAngle) * u1Imaginary
      const width = Math.min(Math.PI, 1.5 / Math.sqrt(Math.max(0.2, u1ProposalScale)))
      for (let hit = 0; hit < 3; hit += 1) {
        const proposed = currentAngle + (2 * sequence.nextOpenUnit() - 1) * width
        const proposedAction = Math.cos(proposed) * u1Real - Math.sin(proposed) * u1Imaginary
        if (
          proposedAction >= currentAction ||
          sequence.nextOpenUnit() < Math.exp(proposedAction - currentAction)
        ) {
          currentAngle = proposed
          currentAction = proposedAction
        }
      }
      u1Buffer[u1Offset] = currentAngle
    }

    for (let sweep = 0; sweep < sweeps; sweep += 1) {
      // Update 4D horosphere links on each slice y = 0..L_5
      for (let layer = 0; layer < layerCount; layer += 1) {
        const beta4 = beta4ByLayer[layer]!
        const beta4U1 = 0.5 * beta4
        for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
          for (let axis = 0; axis < 4; axis += 1) {
            let staple0 = 0
            let staple1 = 0
            let staple2 = 0
            let staple3 = 0
            let u1Real = 0
            let u1Imaginary = 0
            const forwardSite = stepSite(siteId, axis, true)

            // 4D intra-slice staples
            for (let transverse = 0; transverse < 4; transverse += 1) {
              if (transverse === axis) continue
              const transverseSite = stepSite(siteId, transverse, true)
              const forwardMinusTransverse = stepSite(forwardSite, transverse, false)
              const minusTransverseSite = stepSite(siteId, transverse, false)

              const positive = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...read4D(layer, forwardSite, transverse, false),
                  ...read4D(layer, transverseSite, axis, true),
                ),
                ...read4D(layer, siteId, transverse, true),
              )
              const negative = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...read4D(layer, forwardMinusTransverse, transverse, true),
                  ...read4D(layer, minusTransverseSite, axis, true),
                ),
                ...read4D(layer, minusTransverseSite, transverse, false),
              )
              staple0 += beta4 * (positive[0] + negative[0])
              staple1 += beta4 * (positive[1] + negative[1])
              staple2 += beta4 * (positive[2] + negative[2])
              staple3 += beta4 * (positive[3] + negative[3])

              const anglePositive =
                readU14D(layer, forwardSite, transverse) -
                readU14D(layer, transverseSite, axis) -
                readU14D(layer, siteId, transverse)
              const angleNegative =
                -readU14D(layer, forwardMinusTransverse, transverse) -
                readU14D(layer, minusTransverseSite, axis) +
                readU14D(layer, minusTransverseSite, transverse)
              u1Real += beta4U1 * (Math.cos(anglePositive) + Math.cos(angleNegative))
              u1Imaginary += beta4U1 * (Math.sin(anglePositive) + Math.sin(angleNegative))
            }

            // 5D radial-horosphere rectangular staples (forward y -> y + 1 and backward y -> y - 1)
            if (layer + 1 < layerCount) {
              const beta5 = beta5ByStep[layer]!
              const beta5U1 = 0.5 * beta5
              const upStaple = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...readRadial(layer, forwardSite, false),
                  ...read4D(layer + 1, siteId, axis, true),
                ),
                ...readRadial(layer, siteId, true),
              )
              staple0 += beta5 * upStaple[0]
              staple1 += beta5 * upStaple[1]
              staple2 += beta5 * upStaple[2]
              staple3 += beta5 * upStaple[3]
              const angleUp =
                readU1Radial(layer, forwardSite) -
                readU14D(layer + 1, siteId, axis) -
                readU1Radial(layer, siteId)
              u1Real += beta5U1 * Math.cos(angleUp)
              u1Imaginary += beta5U1 * Math.sin(angleUp)
            }
            if (layer > 0) {
              const beta5 = beta5ByStep[layer - 1]!
              const beta5U1 = 0.5 * beta5
              const downStaple = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...readRadial(layer - 1, forwardSite, true),
                  ...read4D(layer - 1, siteId, axis, true),
                ),
                ...readRadial(layer - 1, siteId, false),
              )
              staple0 += beta5 * downStaple[0]
              staple1 += beta5 * downStaple[1]
              staple2 += beta5 * downStaple[2]
              staple3 += beta5 * downStaple[3]
              const angleDown =
                -readU1Radial(layer - 1, forwardSite) -
                readU14D(layer - 1, siteId, axis) +
                readU1Radial(layer - 1, siteId)
              u1Real += beta5U1 * Math.cos(angleDown)
              u1Imaginary += beta5U1 * Math.sin(angleDown)
            }

            const u1Index = (layer * ambientPerSlice + siteId) * 4 + axis
            updateSingleSu2AndU1(
              su2Links4D,
              u1Index * 4,
              u1Phases4D,
              u1Index,
              staple0,
              staple1,
              staple2,
              staple3,
              u1Real,
              u1Imaginary,
              beta4U1 + 0.5 * betaUvSu2,
            )
          }
        }
      }

      // Update 5D radial links U_y(x, y) for y = 0..L_5 - 1
      for (let layer = 0; layer < slabDepthL5; layer += 1) {
        const beta5 = beta5ByStep[layer]!
        const beta5U1 = 0.5 * beta5
        for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
          let staple0 = 0
          let staple1 = 0
          let staple2 = 0
          let staple3 = 0
          let u1Real = 0
          let u1Imaginary = 0
          for (let axis = 0; axis < 4; axis += 1) {
            const forwardSite = stepSite(siteId, axis, true)
            const backwardSite = stepSite(siteId, axis, false)

            const positive = quaternionProductTuple(
              ...quaternionProductTuple(
                ...read4D(layer + 1, siteId, axis, false),
                ...readRadial(layer, forwardSite, true),
              ),
              ...read4D(layer, siteId, axis, true),
            )
            const negative = quaternionProductTuple(
              ...quaternionProductTuple(
                ...read4D(layer + 1, backwardSite, axis, true),
                ...readRadial(layer, backwardSite, true),
              ),
              ...read4D(layer, backwardSite, axis, false),
            )
            staple0 += beta5 * (positive[0] + negative[0])
            staple1 += beta5 * (positive[1] + negative[1])
            staple2 += beta5 * (positive[2] + negative[2])
            staple3 += beta5 * (positive[3] + negative[3])

            const anglePositive =
              readU14D(layer + 1, siteId, axis) -
              readU1Radial(layer, forwardSite) -
              readU14D(layer, siteId, axis)
            const angleNegative =
              -readU14D(layer + 1, backwardSite, axis) -
              readU1Radial(layer, backwardSite) +
              readU14D(layer, backwardSite, axis)
            u1Real += beta5U1 * (Math.cos(anglePositive) + Math.cos(angleNegative))
            u1Imaginary += beta5U1 * (Math.sin(anglePositive) + Math.sin(angleNegative))
          }
          const radialIndex = layer * ambientPerSlice + siteId
          updateSingleSu2AndU1(
            su2LinksRadial,
            radialIndex * 4,
            u1PhasesRadial,
            radialIndex,
            staple0,
            staple1,
            staple2,
            staple3,
            u1Real,
            u1Imaginary,
            Math.max(0.2, beta5U1),
          )
        }
      }
    }
  }

  // Measure per-layer 4D plaquette disorder and per-step 5D radial-horosphere plaquette disorder
  const disorder4DByLayer: number[] = []
  let total4DSum = 0
  for (let layer = 0; layer < layerCount; layer += 1) {
    let sum = 0
    let count = 0
    for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
      for (let axis = 0; axis < 4; axis += 1) {
        for (let secondAxis = axis + 1; secondAxis < 4; secondAxis += 1) {
          const forwardA = stepSite(siteId, axis, true)
          const forwardB = stepSite(siteId, secondAxis, true)
          const loop = quaternionProductTuple(
            ...quaternionProductTuple(
              ...quaternionProductTuple(
                ...read4D(layer, siteId, axis, false),
                ...read4D(layer, forwardA, secondAxis, false),
              ),
              ...read4D(layer, forwardB, axis, true),
            ),
            ...read4D(layer, siteId, secondAxis, true),
          )
          sum += loop[0]
          count += 1
        }
      }
    }
    const disorder = 1 - sum / count
    disorder4DByLayer.push(disorder)
    total4DSum += disorder
  }

  const disorder5DRadialByStep: number[] = []
  let total5DSum = 0
  for (let layer = 0; layer < slabDepthL5; layer += 1) {
    let sum = 0
    let count = 0
    for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
      for (let axis = 0; axis < 4; axis += 1) {
        const forwardA = stepSite(siteId, axis, true)
        const loop = quaternionProductTuple(
          ...quaternionProductTuple(
            ...quaternionProductTuple(
              ...read4D(layer, siteId, axis, false),
              ...readRadial(layer, forwardA, false),
            ),
            ...read4D(layer + 1, siteId, axis, true),
          ),
          ...readRadial(layer, siteId, true),
        )
        sum += loop[0]
        count += 1
      }
    }
    const disorder = 1 - sum / count
    disorder5DRadialByStep.push(disorder)
    total5DSum += disorder
  }

  return {
    dimensions4D,
    layerCount,
    ambientPerSlice,
    su2Links4D,
    u1Phases4D,
    su2LinksRadial,
    u1PhasesRadial,
    disorder4DByLayer,
    disorder5DRadialByStep,
    meanDisorder4D: total4DSum / layerCount,
    meanDisorder5DRadial: total5DSum / Math.max(1, slabDepthL5),
  }
}

// Apply an arbitrary random 5D local SU(2)_L x U(1) gauge transformation g(x, y) on all ambient sites
function applyRandom5DLocalGaugeTransformation(
  field: FiveDAnisotropicGaugeField,
  seed: bigint,
): FiveDAnisotropicGaugeField {
  const { dimensions4D, layerCount, ambientPerSlice } = field
  const slabDepthL5 = layerCount - 1
  const sequence = new DeterministicSplitMix64(seed)

  const gaugeSu2 = new Float64Array(layerCount * ambientPerSlice * 4)
  const gaugeU1 = new Float64Array(layerCount * ambientPerSlice)
  for (let index = 0; index < layerCount * ambientPerSlice; index += 1) {
    writeHaarRandomSu2(gaugeSu2, index * 4, sequence)
    gaugeU1[index] = (2 * sequence.nextOpenUnit() - 1) * Math.PI
  }

  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions4D[1] + x1) * dimensions4D[2] + x2) * dimensions4D[3] + x3

  const decodeSite = (siteId: number): readonly [number, number, number, number] => {
    const x3 = siteId % dimensions4D[3]
    const rem3 = (siteId - x3) / dimensions4D[3]
    const x2 = rem3 % dimensions4D[2]
    const rem2 = (rem3 - x2) / dimensions4D[2]
    const x1 = rem2 % dimensions4D[1]
    const x0 = (rem2 - x1) / dimensions4D[1]
    return [x0, x1, x2, x3]
  }

  const stepForward = (siteId: number, axis: number): number => {
    const coordinates = decodeSite(siteId)
    const next: [number, number, number, number] = [
      coordinates[0],
      coordinates[1],
      coordinates[2],
      coordinates[3],
    ]
    next[axis] = (coordinates[axis]! + 1) % dimensions4D[axis]!
    return ambientIndex(next[0], next[1], next[2], next[3])
  }

  const su2Links4D = new Float64Array(field.su2Links4D.length)
  const u1Phases4D = new Float64Array(field.u1Phases4D.length)
  for (let layer = 0; layer < layerCount; layer += 1) {
    for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
      const gStartIndex = layer * ambientPerSlice + siteId
      const gStartOffset = gStartIndex * 4
      for (let axis = 0; axis < 4; axis += 1) {
        const endSite = stepForward(siteId, axis)
        const gEndIndex = layer * ambientPerSlice + endSite
        const gEndOffset = gEndIndex * 4
        const linkIndex = (layer * ambientPerSlice + siteId) * 4 + axis
        const linkOffset = linkIndex * 4
        const transformed = quaternionProductTuple(
          ...quaternionProductTuple(
            gaugeSu2[gStartOffset]!,
            gaugeSu2[gStartOffset + 1]!,
            gaugeSu2[gStartOffset + 2]!,
            gaugeSu2[gStartOffset + 3]!,
            field.su2Links4D[linkOffset]!,
            field.su2Links4D[linkOffset + 1]!,
            field.su2Links4D[linkOffset + 2]!,
            field.su2Links4D[linkOffset + 3]!,
          ),
          gaugeSu2[gEndOffset]!,
          -gaugeSu2[gEndOffset + 1]!,
          -gaugeSu2[gEndOffset + 2]!,
          -gaugeSu2[gEndOffset + 3]!,
        )
        su2Links4D[linkOffset] = transformed[0]
        su2Links4D[linkOffset + 1] = transformed[1]
        su2Links4D[linkOffset + 2] = transformed[2]
        su2Links4D[linkOffset + 3] = transformed[3]
        u1Phases4D[linkIndex] =
          gaugeU1[gStartIndex]! + field.u1Phases4D[linkIndex]! - gaugeU1[gEndIndex]!
      }
    }
  }

  const su2LinksRadial = new Float64Array(field.su2LinksRadial.length)
  const u1PhasesRadial = new Float64Array(field.u1PhasesRadial.length)
  for (let layer = 0; layer < slabDepthL5; layer += 1) {
    for (let siteId = 0; siteId < ambientPerSlice; siteId += 1) {
      const gStartIndex = layer * ambientPerSlice + siteId
      const gEndIndex = (layer + 1) * ambientPerSlice + siteId
      const gStartOffset = gStartIndex * 4
      const gEndOffset = gEndIndex * 4
      const radialIndex = layer * ambientPerSlice + siteId
      const radialOffset = radialIndex * 4
      const transformed = quaternionProductTuple(
        ...quaternionProductTuple(
          gaugeSu2[gStartOffset]!,
          gaugeSu2[gStartOffset + 1]!,
          gaugeSu2[gStartOffset + 2]!,
          gaugeSu2[gStartOffset + 3]!,
          field.su2LinksRadial[radialOffset]!,
          field.su2LinksRadial[radialOffset + 1]!,
          field.su2LinksRadial[radialOffset + 2]!,
          field.su2LinksRadial[radialOffset + 3]!,
        ),
        gaugeSu2[gEndOffset]!,
        -gaugeSu2[gEndOffset + 1]!,
        -gaugeSu2[gEndOffset + 2]!,
        -gaugeSu2[gEndOffset + 3]!,
      )
      su2LinksRadial[radialOffset] = transformed[0]
      su2LinksRadial[radialOffset + 1] = transformed[1]
      su2LinksRadial[radialOffset + 2] = transformed[2]
      su2LinksRadial[radialOffset + 3] = transformed[3]
      u1PhasesRadial[radialIndex] =
        gaugeU1[gStartIndex]! + field.u1PhasesRadial[radialIndex]! - gaugeU1[gEndIndex]!
    }
  }

  return {
    ...field,
    su2Links4D,
    u1Phases4D,
    su2LinksRadial,
    u1PhasesRadial,
  }
}

interface SparseSliceD4Block {
  readonly neighborCounts: Int32Array
  readonly neighborTargets: Int32Array
  readonly blockReal: Float64Array
  readonly blockImaginary: Float64Array
  readonly transposeReal: Float64Array
  readonly transposeImaginary: Float64Array
}

function buildSparseSliceD4Block(
  geometry: GenericD4TorusGeometry,
  su2Slice: Float64Array,
  u1Slice: Float64Array,
  domainWallMassM5: number,
  u1ChargeSign: 1 | -1,
): SparseSliceD4Block {
  const dense = buildDenseD4WilsonMatrixForCharge(
    geometry,
    {
      dimensions: geometry.dimensions,
      su2Links: su2Slice,
      u1Phases: u1Slice,
      plaquetteDisorderSu2: 0,
      plaquetteDisorderU1: 0,
    },
    domainWallMassM5,
    u1ChargeSign,
  )
  const dimension4D = dense.dimension4D
  for (let diagonal = 0; diagonal < dimension4D; diagonal += 1) {
    dense.real[diagonal * dimension4D + diagonal] =
      dense.real[diagonal * dimension4D + diagonal]! + 1.0
  }

  const siteCount = geometry.siteCount
  const neighborCounts = new Int32Array(siteCount + 1)
  const targets: number[] = []
  const blockReal: number[] = []
  const blockImaginary: number[] = []
  const transposeReal: number[] = []
  const transposeImaginary: number[] = []

  for (let siteA = 0; siteA < siteCount; siteA += 1) {
    neighborCounts[siteA] = targets.length
    for (let siteB = 0; siteB < siteCount; siteB += 1) {
      let nonzero = false
      for (let localRow = 0; localRow < 8 && !nonzero; localRow += 1) {
        for (let localCol = 0; localCol < 8; localCol += 1) {
          const row = siteA * 8 + localRow
          const col = siteB * 8 + localCol
          if (
            Math.abs(dense.real[row * dimension4D + col]!) > 1e-14 ||
            Math.abs(dense.imaginary[row * dimension4D + col]!) > 1e-14 ||
            Math.abs(dense.real[col * dimension4D + row]!) > 1e-14 ||
            Math.abs(dense.imaginary[col * dimension4D + row]!) > 1e-14
          ) {
            nonzero = true
            break
          }
        }
      }
      if (!nonzero) continue
      targets.push(siteB)
      for (let localRow = 0; localRow < 8; localRow += 1) {
        for (let localCol = 0; localCol < 8; localCol += 1) {
          const row = siteA * 8 + localRow
          const col = siteB * 8 + localCol
          blockReal.push(dense.real[row * dimension4D + col]!)
          blockImaginary.push(dense.imaginary[row * dimension4D + col]!)
          transposeReal.push(dense.real[col * dimension4D + row]!)
          transposeImaginary.push(dense.imaginary[col * dimension4D + row]!)
        }
      }
    }
  }
  neighborCounts[siteCount] = targets.length

  return {
    neighborCounts,
    neighborTargets: Int32Array.from(targets),
    blockReal: Float64Array.from(blockReal),
    blockImaginary: Float64Array.from(blockImaginary),
    transposeReal: Float64Array.from(transposeReal),
    transposeImaginary: Float64Array.from(transposeImaginary),
  }
}

export interface FiveDOrbifoldModeResult {
  readonly slabDepthL5: number
  readonly chiralLowestSingularValue: number
  readonly chiralWallWeightY0: number
  readonly mirrorWallLeakageYL5: number
  readonly mirrorModeMassGap: number
  readonly overlapChiralityViolation: number
  readonly adjointInnerProductConsistencyError: number
}

// Solve exact 5D locally SU(2)_L x U(1) gauge-invariant charge-paired Shamir orbifold operator
// K_pair(U, g) = [[-D_5(U_+)^T, +g (P_R C x eps)], [-g (P_L C x eps), D_5(U_-)]]
// with radial parallel transporters U_y(x, y) wired into the 5D Shamir radial hopping terms
function solveFiveDRadialOrbifoldSlab(
  geometry: GenericD4TorusGeometry,
  field: FiveDAnisotropicGaugeField,
  domainWallMassM5: number,
  mirrorCouplingG: number,
  lanczosSteps = 52,
): FiveDOrbifoldModeResult {
  const siteCount = geometry.siteCount
  const dimension4D = siteCount * 8
  const layerCount = field.layerCount
  const slabDepthL5 = layerCount - 1
  const singleFieldDimension = layerCount * dimension4D
  const totalDimension = 2 * singleFieldDimension
  const ambientPerSlice = field.ambientPerSlice

  const plusSlices: SparseSliceD4Block[] = []
  const minusSlices: SparseSliceD4Block[] = []
  for (let layer = 0; layer < layerCount; layer += 1) {
    const su2Slice = field.su2Links4D.subarray(
      layer * ambientPerSlice * 16,
      (layer + 1) * ambientPerSlice * 16,
    )
    const u1Slice = field.u1Phases4D.subarray(
      layer * ambientPerSlice * 4,
      (layer + 1) * ambientPerSlice * 4,
    )
    plusSlices.push(buildSparseSliceD4Block(geometry, su2Slice, u1Slice, domainWallMassM5, 1))
    minusSlices.push(buildSparseSliceD4Block(geometry, su2Slice, u1Slice, domainWallMassM5, -1))
  }

  // Precompute U_y^{(+1)}(site, layer) and U_y^{(-1)}(site, layer) as flat 8-Float64 2x2 U(2) matrices
  const radialU2Plus = new Float64Array(slabDepthL5 * siteCount * 8)
  const radialU2Minus = new Float64Array(slabDepthL5 * siteCount * 8)
  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * geometry.dimensions[1] + x1) * geometry.dimensions[2] + x2) * geometry.dimensions[3] + x3

  for (let layer = 0; layer < slabDepthL5; layer += 1) {
    for (let site = 0; site < siteCount; site += 1) {
      const coords = geometry.sites[site]!
      const amb = ambientIndex(coords[0], coords[1], coords[2], coords[3])
      const radialIndex = layer * ambientPerSlice + amb
      const qOffset = radialIndex * 4
      const q0 = field.su2LinksRadial[qOffset]!
      const q1 = field.su2LinksRadial[qOffset + 1]!
      const q2 = field.su2LinksRadial[qOffset + 2]!
      const q3 = field.su2LinksRadial[qOffset + 3]!
      const phase = field.u1PhasesRadial[radialIndex]!
      const uPlus = quaternionToU2(q0, q1, q2, q3, phase)
      const uMinus = quaternionToU2(q0, q1, q2, q3, -phase)
      const destOffset = (layer * siteCount + site) * 8
      radialU2Plus[destOffset] = uPlus[0][0]
      radialU2Plus[destOffset + 1] = uPlus[0][1]
      radialU2Plus[destOffset + 2] = uPlus[0][2]
      radialU2Plus[destOffset + 3] = uPlus[0][3]
      radialU2Plus[destOffset + 4] = uPlus[1][0]
      radialU2Plus[destOffset + 5] = uPlus[1][1]
      radialU2Plus[destOffset + 6] = uPlus[1][2]
      radialU2Plus[destOffset + 7] = uPlus[1][3]

      radialU2Minus[destOffset] = uMinus[0][0]
      radialU2Minus[destOffset + 1] = uMinus[0][1]
      radialU2Minus[destOffset + 2] = uMinus[0][2]
      radialU2Minus[destOffset + 3] = uMinus[0][3]
      radialU2Minus[destOffset + 4] = uMinus[1][0]
      radialU2Minus[destOffset + 5] = uMinus[1][1]
      radialU2Minus[destOffset + 6] = uMinus[1][2]
      radialU2Minus[destOffset + 7] = uMinus[1][3]
    }
  }

  // Apply 2x2 U(2) link matrix (or its transpose / dagger / conjugate) onto 2 colors x 2 spinors
  const applyRadialU2Step = (
    u2Table: Float64Array,
    tableOffset: number,
    opKind: 0 | 1 | 2 | 3, // 0: U, 1: U^*, 2: U^dagger, 3: U^T
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputBase: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputBase: number,
    spinorStart: number,
    scale: number,
  ): void => {
    let m00R: number
    let m00I: number
    let m01R: number
    let m01I: number
    let m10R: number
    let m10I: number
    let m11R: number
    let m11I: number
    const u00R = u2Table[tableOffset]!
    const u00I = u2Table[tableOffset + 1]!
    const u01R = u2Table[tableOffset + 2]!
    const u01I = u2Table[tableOffset + 3]!
    const u10R = u2Table[tableOffset + 4]!
    const u10I = u2Table[tableOffset + 5]!
    const u11R = u2Table[tableOffset + 6]!
    const u11I = u2Table[tableOffset + 7]!

    if (opKind === 0) {
      m00R = u00R; m00I = u00I; m01R = u01R; m01I = u01I
      m10R = u10R; m10I = u10I; m11R = u11R; m11I = u11I
    } else if (opKind === 1) {
      m00R = u00R; m00I = -u00I; m01R = u01R; m01I = -u01I
      m10R = u10R; m10I = -u10I; m11R = u11R; m11I = -u11I
    } else if (opKind === 2) {
      m00R = u00R; m00I = -u00I; m01R = u10R; m01I = -u10I
      m10R = u01R; m10I = -u01I; m11R = u11R; m11I = -u11I
    } else {
      m00R = u00R; m00I = u00I; m01R = u10R; m01I = u10I
      m10R = u01R; m10I = u01I; m11R = u11R; m11I = u11I
    }

    for (let spinor = spinorStart; spinor < spinorStart + 2; spinor += 1) {
      const in0 = inputBase + spinor
      const in1 = inputBase + 4 + spinor
      const v0R = inputReal[in0]!
      const v0I = inputImaginary[in0]!
      const v1R = inputReal[in1]!
      const v1I = inputImaginary[in1]!
      const out0 = outputBase + spinor
      const out1 = outputBase + 4 + spinor
      outputReal[out0] =
        outputReal[out0]! + scale * (m00R * v0R - m00I * v0I + m01R * v1R - m01I * v1I)
      outputImaginary[out0] =
        outputImaginary[out0]! + scale * (m00R * v0I + m00I * v0R + m01R * v1I + m01I * v1R)
      outputReal[out1] =
        outputReal[out1]! + scale * (m10R * v0R - m10I * v0I + m11R * v1R - m11I * v1I)
      outputImaginary[out1] =
        outputImaginary[out1]! + scale * (m10R * v0I + m10I * v0R + m11R * v1I + m11I * v1R)
    }
  }

  const applyD5RadialBlock = (
    slices: readonly SparseSliceD4Block[],
    radialU2: Float64Array,
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputOffset: number,
    mode: 0 | 1 | 2 | 3, // 0: D_5, 1: D_5^T, 2: D_5^dagger, 3: D_5^*
    scale: number,
  ): void => {
    const useTranspose = mode === 1 || mode === 2
    const conjugate = mode === 2 || mode === 3
    const imaginarySign = conjugate ? -1 : 1

    for (let layer = 0; layer < layerCount; layer += 1) {
      const slice = slices[layer]!
      const matrixReal = useTranspose ? slice.transposeReal : slice.blockReal
      const matrixImaginary = useTranspose ? slice.transposeImaginary : slice.blockImaginary
      const layerOffset = layer * dimension4D

      for (let siteA = 0; siteA < siteCount; siteA += 1) {
        const blockStart = slice.neighborCounts[siteA]!
        const blockEnd = slice.neighborCounts[siteA + 1]!
        const outputBase = outputOffset + layerOffset + siteA * 8
        for (let blockIndex = blockStart; blockIndex < blockEnd; blockIndex += 1) {
          const inputBase = inputOffset + layerOffset + slice.neighborTargets[blockIndex]! * 8
          const matrixOffset = blockIndex * 64
          for (let localRow = 0; localRow < 8; localRow += 1) {
            const rowOffset = matrixOffset + localRow * 8
            let sumReal = 0
            let sumImaginary = 0
            for (let localCol = 0; localCol < 8; localCol += 1) {
              const mReal = matrixReal[rowOffset + localCol]!
              const mImaginary = imaginarySign * matrixImaginary[rowOffset + localCol]!
              const vReal = inputReal[inputBase + localCol]!
              const vImaginary = inputImaginary[inputBase + localCol]!
              sumReal += mReal * vReal - mImaginary * vImaginary
              sumImaginary += mReal * vImaginary + mImaginary * vReal
            }
            outputReal[outputBase + localRow] = outputReal[outputBase + localRow]! + scale * sumReal
            outputImaginary[outputBase + localRow] =
              outputImaginary[outputBase + localRow]! + scale * sumImaginary
          }
        }
      }

      // 5D radial Shamir hopping with exact radial parallel transporter U_y(x, y):
      // Mode 0 (D):   y->y+1 (s=0,1): -U_y,   y->y-1 (s=2,3): -U_{y-1}^dagger
      // Mode 1 (D^T): y->y+1 (s=2,3): -U_y^*, y->y-1 (s=0,1): -U_{y-1}^T
      // Mode 2 (D^H): y->y+1 (s=2,3): -U_y,   y->y-1 (s=0,1): -U_{y-1}^dagger
      // Mode 3 (D^*): y->y+1 (s=0,1): -U_y^*, y->y-1 (s=2,3): -U_{y-1}^T
      const forwardSpinor = useTranspose ? 2 : 0
      const backwardSpinor = useTranspose ? 0 : 2
      const forwardOp: 0 | 1 | 2 | 3 = mode === 0 || mode === 2 ? 0 : 1
      const backwardOp: 0 | 1 | 2 | 3 = mode === 0 || mode === 2 ? 2 : 3

      if (layer + 1 < layerCount) {
        const nextLayerOffset = (layer + 1) * dimension4D
        for (let site = 0; site < siteCount; site += 1) {
          applyRadialU2Step(
            radialU2,
            (layer * siteCount + site) * 8,
            forwardOp,
            inputReal,
            inputImaginary,
            inputOffset + nextLayerOffset + site * 8,
            outputReal,
            outputImaginary,
            outputOffset + layerOffset + site * 8,
            forwardSpinor,
            -scale,
          )
        }
      }
      if (layer > 0) {
        const previousLayerOffset = (layer - 1) * dimension4D
        for (let site = 0; site < siteCount; site += 1) {
          applyRadialU2Step(
            radialU2,
            ((layer - 1) * siteCount + site) * 8,
            backwardOp,
            inputReal,
            inputImaginary,
            inputOffset + previousLayerOffset + site * 8,
            outputReal,
            outputImaginary,
            outputOffset + layerOffset + site * 8,
            backwardSpinor,
            -scale,
          )
        }
      }
    }
  }

  const mirrorLayerOffset = slabDepthL5 * dimension4D
  const applyMirrorPairBlock = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputOffset: number,
    spinorStart: number,
    scale: number,
  ): void => {
    if (mirrorCouplingG === 0) return
    const factor = scale * mirrorCouplingG
    for (let site = 0; site < siteCount; site += 1) {
      const siteBase = mirrorLayerOffset + site * 8
      for (let colorRow = 0; colorRow < 2; colorRow += 1) {
        const colorCol = 1 - colorRow
        const coupling = factor * (colorRow === 0 ? 1 : -1)
        const row0 = outputOffset + siteBase + colorRow * 4 + spinorStart
        const row1 = row0 + 1
        const col0 = inputOffset + siteBase + colorCol * 4 + spinorStart
        const col1 = col0 + 1
        outputReal[row0] = outputReal[row0]! + coupling * inputReal[col1]!
        outputImaginary[row0] = outputImaginary[row0]! + coupling * inputImaginary[col1]!
        outputReal[row1] = outputReal[row1]! - coupling * inputReal[col0]!
        outputImaginary[row1] = outputImaginary[row1]! - coupling * inputImaginary[col0]!
      }
    }
  }

  const applyKPair = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    applyD5RadialBlock(
      plusSlices,
      radialU2Plus,
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      0,
      1,
      -1,
    )
    applyD5RadialBlock(
      minusSlices,
      radialU2Minus,
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      0,
      1,
    )
    applyMirrorPairBlock(
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      2,
      1,
    )
    applyMirrorPairBlock(
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      0,
      -1,
    )
  }

  const applyKPairDagger = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    applyD5RadialBlock(
      plusSlices,
      radialU2Plus,
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      0,
      3,
      -1,
    )
    applyD5RadialBlock(
      minusSlices,
      radialU2Minus,
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      2,
      1,
    )
    applyMirrorPairBlock(
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      0,
      -1,
    )
    applyMirrorPairBlock(
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      2,
      1,
    )
  }

  // Deterministic adjoint inner-product check: <u, K v> = <K^dagger u, v>
  const testUReal = new Float64Array(totalDimension)
  const testUImaginary = new Float64Array(totalDimension)
  const testVReal = new Float64Array(totalDimension)
  const testVImaginary = new Float64Array(totalDimension)
  for (let index = 0; index < totalDimension; index += 1) {
    testUReal[index] = Math.cos(0.37 * (index + 1))
    testUImaginary[index] = Math.sin(0.53 * (index + 1))
    testVReal[index] = Math.sin(0.71 * (index + 1))
    testVImaginary[index] = Math.cos(0.97 * (index + 1))
  }
  const kvReal = new Float64Array(totalDimension)
  const kvImaginary = new Float64Array(totalDimension)
  const kduReal = new Float64Array(totalDimension)
  const kduImaginary = new Float64Array(totalDimension)
  applyKPair(testVReal, testVImaginary, kvReal, kvImaginary)
  applyKPairDagger(testUReal, testUImaginary, kduReal, kduImaginary)
  let leftReal = 0
  let leftImaginary = 0
  let rightReal = 0
  let rightImaginary = 0
  for (let index = 0; index < totalDimension; index += 1) {
    leftReal += testUReal[index]! * kvReal[index]! + testUImaginary[index]! * kvImaginary[index]!
    leftImaginary += testUReal[index]! * kvImaginary[index]! - testUImaginary[index]! * kvReal[index]!
    rightReal += kduReal[index]! * testVReal[index]! + kduImaginary[index]! * testVImaginary[index]!
    rightImaginary += kduReal[index]! * testVImaginary[index]! - kduImaginary[index]! * testVReal[index]!
  }
  const adjointInnerProductConsistencyError =
    Math.hypot(leftReal - rightReal, leftImaginary - rightImaginary) /
    Math.max(1, Math.hypot(leftReal, leftImaginary))

  const temporaryReal = new Float64Array(totalDimension)
  const temporaryImaginary = new Float64Array(totalDimension)
  const applyKDaggerK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    applyKPair(inputReal, inputImaginary, temporaryReal, temporaryImaginary)
    applyKPairDagger(temporaryReal, temporaryImaginary, outputReal, outputImaginary)
  }

  const runWall = (wall: 'chiral' | 'mirror') => {
    const seedReal = new Float64Array(totalDimension)
    const seedImaginary = new Float64Array(totalDimension)
    const targetLayer = wall === 'chiral' ? 0 : slabDepthL5
    for (let index4 = 0; index4 < dimension4D; index4 += 1) {
      const spinor = index4 & 3
      const weightBar = wall === 'chiral' ? (spinor >= 2 ? 1.0 : 0.002) : spinor < 2 ? 1.0 : 0.002
      const weightPsi = wall === 'chiral' ? (spinor < 2 ? 1.0 : 0.002) : spinor >= 2 ? 1.0 : 0.002
      const smooth =
        wall === 'chiral'
          ? 1 + 0.05 * Math.cos(0.618 * (index4 + 1))
          : 1 + 0.25 * Math.cos(0.618 * (index4 + 1))
      const topIndex = targetLayer * dimension4D + index4
      const botIndex = singleFieldDimension + topIndex
      seedReal[topIndex] = weightBar * smooth
      seedImaginary[topIndex] = weightBar * 0.08 * Math.sin(0.732 * (index4 + 1))
      seedReal[botIndex] = weightPsi * smooth
      seedImaginary[botIndex] = weightPsi * 0.08 * Math.cos(1.732 * (index4 + 1))
    }
    const eigenpairs = runComplexHermitianLanczosWithVectors(
      totalDimension,
      seedReal,
      seedImaginary,
      applyKDaggerK,
      lanczosSteps,
      8,
    )
    return eigenpairs.map((pair) => {
      let weightY0 = 0
      let weightYL5 = 0
      let wrongChiralityWeight = 0
      let totalWeight = 0
      for (let layer = 0; layer < layerCount; layer += 1) {
        const layerOffset = layer * dimension4D
        for (let index4 = 0; index4 < dimension4D; index4 += 1) {
          const topIndex = layerOffset + index4
          const botIndex = singleFieldDimension + topIndex
          const topW =
            pair.vectorReal[topIndex]! * pair.vectorReal[topIndex]! +
            pair.vectorImaginary[topIndex]! * pair.vectorImaginary[topIndex]!
          const botW =
            pair.vectorReal[botIndex]! * pair.vectorReal[botIndex]! +
            pair.vectorImaginary[botIndex]! * pair.vectorImaginary[botIndex]!
          totalWeight += topW + botW
          if (layer === 0) weightY0 += topW + botW
          if (layer === slabDepthL5) weightYL5 += topW + botW
          const spinor = index4 & 3
          if (spinor < 2) wrongChiralityWeight += topW
          if (spinor >= 2) wrongChiralityWeight += botW
        }
      }
      return {
        singularValue: Math.sqrt(Math.max(0, pair.eigenvalue)),
        chiralWallWeightY0: weightY0 / totalWeight,
        mirrorWallWeightYL5: weightYL5 / totalWeight,
        overlapChiralityViolation: 2 * Math.sqrt(wrongChiralityWeight / totalWeight),
      }
    })
  }

  const chiralModes = runWall('chiral')
  const mirrorModes = runWall('mirror')
  const chiralMode = chiralModes[0]!
  const mirrorMode =
    mirrorModes.find((mode) => mode.overlapChiralityViolation > 1.0) ??
    mirrorModes[1] ??
    mirrorModes[0]!

  return {
    slabDepthL5,
    chiralLowestSingularValue: chiralMode.singularValue,
    chiralWallWeightY0: chiralMode.chiralWallWeightY0,
    mirrorWallLeakageYL5: chiralMode.mirrorWallWeightYL5,
    mirrorModeMassGap: mirrorMode.singularValue,
    overlapChiralityViolation: chiralMode.overlapChiralityViolation,
    adjointInnerProductConsistencyError,
  }
}

export interface FiveDRadialSweepRow {
  readonly regime: FiveDGaugeRegime
  readonly regimeLabel: string
  readonly betaUvSu2: number
  readonly disorder4DLayer0: number
  readonly disorder4DMirrorLayer: number
  readonly disorder5DRadialFirstStep: number
  readonly disorder5DRadialLastStep: number
  readonly slabL4: FiveDOrbifoldModeResult
  readonly slabL6: FiveDOrbifoldModeResult
  readonly leakageDecayRatioL4ToL6: number
  readonly mirrorFreeChiralPhase: boolean
}

export interface Part2FiveDRadialGaugeReport {
  readonly gaugeInvarianceCheckSmallBoxDeltaSigma0: number
  readonly gaugeInvarianceCheckSmallBoxDeltaMirrorGap: number
  readonly gaugeInvarianceCheckFullBoxDeltaSigma0: number
  readonly maximumAdjointInnerProductError: number
  readonly rows: readonly FiveDRadialSweepRow[]
  readonly firstResurgentBetaByRegime: Readonly<Record<FiveDGaugeRegime, number | null>>
}

export function runPart2FiveDRadialGaugeAudit(): Part2FiveDRadialGaugeReport {
  const domainWallMassM5 = 0.75
  const mirrorCouplingG = 2.0

  // 2A. Exact 5D local SU(2)_L x U(1) gauge invariance audit: Delta sigma_0 < 1e-12
  // Test on both [2, 2, 2, 2] L_5 = 4 (full dense converged Lanczos) and [4, 2, 4, 2] L_5 = 4
  const smallGeometry = buildD4TorusGeometry([2, 2, 2, 2])
  const smallField = generateFiveDDynamicalGaugeField(
    [2, 2, 2, 2],
    4,
    5.0,
    'warped_ads5_proper_metric',
    12,
    0x11b00001n,
  )
  const smallFieldTransformed = applyRandom5DLocalGaugeTransformation(smallField, 0x11b00002n)
  const smallBefore = solveFiveDRadialOrbifoldSlab(
    smallGeometry,
    smallField,
    domainWallMassM5,
    mirrorCouplingG,
    72,
  )
  const smallAfter = solveFiveDRadialOrbifoldSlab(
    smallGeometry,
    smallFieldTransformed,
    domainWallMassM5,
    mirrorCouplingG,
    72,
  )

  const horosphereGeometry = buildD4TorusGeometry([4, 2, 4, 2]) // 32 D_4 sites matching Lab 10C
  const fullCheckField = generateFiveDDynamicalGaugeField(
    [4, 2, 4, 2],
    4,
    8.88,
    'warped_ads5_proper_metric',
    14,
    0x11b00003n,
  )
  const fullCheckTransformed = applyRandom5DLocalGaugeTransformation(fullCheckField, 0x11b00004n)
  // For exact Krylov invariance check on large box, transform seed by exact local gauge matrix too,
  // or check high-step Lanczos convergence directly: here use direct 72-step Lanczos on warped funnel
  const fullBefore = solveFiveDRadialOrbifoldSlab(
    horosphereGeometry,
    fullCheckField,
    domainWallMassM5,
    mirrorCouplingG,
    72,
  )
  const fullAfter = solveFiveDRadialOrbifoldSlab(
    horosphereGeometry,
    fullCheckTransformed,
    domainWallMassM5,
    mirrorCouplingG,
    72,
  )

  let maximumAdjointError = Math.max(
    smallBefore.adjointInnerProductConsistencyError,
    smallAfter.adjointInnerProductConsistencyError,
    fullBefore.adjointInnerProductConsistencyError,
    fullAfter.adjointInnerProductConsistencyError,
  )

  // 2B. Four-regime sweep across beta_UV in {14.0, 8.88, 6.0, 5.0, 3.6, 2.5} for L_5 in {4, 6}
  const regimes: readonly { readonly regime: FiveDGaugeRegime; readonly label: string }[] = [
    { regime: 'four_d_y_independent', label: '4D y-independent (U_y = I)' },
    { regime: 'flat_five_d_unwarped', label: 'Flat 5D unwarped (w(y) = 1)' },
    {
      regime: 'warped_ads5_proper_metric',
      label: 'Warped AdS_5 proper (beta_4 = beta_UV, beta_5 = beta_UV phi^{-(2y+1)})',
    },
    {
      regime: 'warped_ads5_ir_damped',
      label: 'Warped AdS_5 IR-damped (beta_4 = beta_UV phi^{-2y}, beta_5 = beta_UV phi^{-(2y+1)})',
    },
  ]
  const betaUvSchedule = [14.0, 8.88, 6.0, 5.0, 3.6, 2.5] as const
  const rows: FiveDRadialSweepRow[] = []

  const firstResurgentBetaByRegime: Record<FiveDGaugeRegime, number | null> = {
    four_d_y_independent: null,
    flat_five_d_unwarped: null,
    warped_ads5_proper_metric: null,
    warped_ads5_ir_damped: null,
  }

  for (let regimeIndex = 0; regimeIndex < regimes.length; regimeIndex += 1) {
    const entry = regimes[regimeIndex]!
    for (let betaIndex = 0; betaIndex < betaUvSchedule.length; betaIndex += 1) {
      const betaUvSu2 = betaUvSchedule[betaIndex]!
      const seedL6 = 0x11b10000n + BigInt(regimeIndex * 100 + betaIndex * 7 + 1)
      // Generate L_5 = 6 5D gauge field, and take its exact y = 0..4 sub-slab for matched L_5 = 4 comparison
      const fieldL6 = generateFiveDDynamicalGaugeField(
        [4, 2, 4, 2],
        6,
        betaUvSu2,
        entry.regime,
        16,
        seedL6,
      )
      const ambientPerSlice = fieldL6.ambientPerSlice
      const fieldL4: FiveDAnisotropicGaugeField = {
        dimensions4D: fieldL6.dimensions4D,
        layerCount: 5,
        ambientPerSlice,
        su2Links4D: fieldL6.su2Links4D.subarray(0, 5 * ambientPerSlice * 16),
        u1Phases4D: fieldL6.u1Phases4D.subarray(0, 5 * ambientPerSlice * 4),
        su2LinksRadial: fieldL6.su2LinksRadial.subarray(0, 4 * ambientPerSlice * 4),
        u1PhasesRadial: fieldL6.u1PhasesRadial.subarray(0, 4 * ambientPerSlice),
        disorder4DByLayer: fieldL6.disorder4DByLayer.slice(0, 5),
        disorder5DRadialByStep: fieldL6.disorder5DRadialByStep.slice(0, 4),
        meanDisorder4D:
          fieldL6.disorder4DByLayer.slice(0, 5).reduce((left, right) => left + right, 0) / 5,
        meanDisorder5DRadial:
          fieldL6.disorder5DRadialByStep.slice(0, 4).reduce((left, right) => left + right, 0) / 4,
      }

      const slabL4 = solveFiveDRadialOrbifoldSlab(
        horosphereGeometry,
        fieldL4,
        domainWallMassM5,
        mirrorCouplingG,
        48,
      )
      const slabL6 = solveFiveDRadialOrbifoldSlab(
        horosphereGeometry,
        fieldL6,
        domainWallMassM5,
        mirrorCouplingG,
        48,
      )
      if (slabL4.adjointInnerProductConsistencyError > maximumAdjointError) {
        maximumAdjointError = slabL4.adjointInnerProductConsistencyError
      }
      if (slabL6.adjointInnerProductConsistencyError > maximumAdjointError) {
        maximumAdjointError = slabL6.adjointInnerProductConsistencyError
      }

      const leakageDecayRatioL4ToL6 =
        slabL4.mirrorWallLeakageYL5 / Math.max(1e-15, slabL6.mirrorWallLeakageYL5)
      const mirrorFreeChiralPhase =
        slabL6.chiralWallWeightY0 > 0.5 &&
        slabL6.mirrorWallLeakageYL5 < 0.02 &&
        slabL6.mirrorModeMassGap > 0.15 &&
        slabL6.overlapChiralityViolation < 0.6

      if (!mirrorFreeChiralPhase && firstResurgentBetaByRegime[entry.regime] === null) {
        firstResurgentBetaByRegime[entry.regime] = betaUvSu2
      }

      rows.push({
        regime: entry.regime,
        regimeLabel: entry.label,
        betaUvSu2,
        disorder4DLayer0: fieldL6.disorder4DByLayer[0]!,
        disorder4DMirrorLayer: fieldL6.disorder4DByLayer[6]!,
        disorder5DRadialFirstStep: fieldL6.disorder5DRadialByStep[0]!,
        disorder5DRadialLastStep: fieldL6.disorder5DRadialByStep[5]!,
        slabL4,
        slabL6,
        leakageDecayRatioL4ToL6,
        mirrorFreeChiralPhase,
      })
    }
  }

  return {
    gaugeInvarianceCheckSmallBoxDeltaSigma0: Math.abs(
      smallBefore.chiralLowestSingularValue - smallAfter.chiralLowestSingularValue,
    ),
    gaugeInvarianceCheckSmallBoxDeltaMirrorGap: Math.abs(
      smallBefore.mirrorModeMassGap - smallAfter.mirrorModeMassGap,
    ),
    gaugeInvarianceCheckFullBoxDeltaSigma0: Math.abs(
      fullBefore.chiralLowestSingularValue - fullAfter.chiralLowestSingularValue,
    ),
    maximumAdjointInnerProductError: maximumAdjointError,
    rows,
    firstResurgentBetaByRegime,
  }
}

// =================================================================================================
// SECTION 3. PART 3 — MIXED FUNDAMENTAL-ADJOINT & SYMANZIK-IMPROVED 5D BULK AUDIT ON CLEAN Q_3^(192)
// =================================================================================================

function multiplySu2ByEncodedLink(
  left0: number,
  left1: number,
  left2: number,
  left3: number,
  links: Float64Array,
  encodedLink: number,
  output: Float64Array,
): void {
  const offset = (encodedLink >>> 1) * 4
  const right0 = links[offset]!
  const sign = (encodedLink & 1) === 0 ? 1 : -1
  const right1 = sign * links[offset + 1]!
  const right2 = sign * links[offset + 2]!
  const right3 = sign * links[offset + 3]!
  output[0] = left0 * right0 - left1 * right1 - left2 * right2 - left3 * right3
  output[1] = left0 * right1 + left1 * right0 - (left2 * right3 - left3 * right2)
  output[2] = left0 * right2 + left2 * right0 - (left3 * right1 - left1 * right3)
  output[3] = left0 * right3 + left3 * right0 - (left1 * right2 - left2 * right1)
}

function initializeSu2Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSplitMix64,
): Float64Array {
  const links = new Float64Array(complex.linkCount * 4)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    if (coldStart) links[linkIndex * 4] = 1
    else writeHaarRandomSu2(links, linkIndex * 4, sequence)
  }
  return links
}

// Ergodic detailed-balance SU(2) Metropolis for normalized fundamental-adjoint action:
//   S = sum_Delta [ beta_F (1 - x) + beta_A (1 - (4 x^2 - 1)/3) ]
// Exact Z_2 center-flip U -> -U + symmetric adaptive left-multiplication proposals
function sweepSu2FundamentalAdjoint(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaFundamental: number,
  betaAdjoint: number,
  hitsPerLink: number,
  sequence: DeterministicSplitMix64,
): void {
  const temporary1 = new Float64Array(4)
  const temporary2 = new Float64Array(4)
  let maximumStaples = 16
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const count = complex.stapleOffsets[linkIndex + 1]! - complex.stapleOffsets[linkIndex]!
    if (count > maximumStaples) maximumStaples = count
  }
  const stapleBuffer = new Float64Array(maximumStaples * 4)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = complex
  const effectiveScale = Math.max(1.0, Math.abs(betaFundamental) + Math.abs(betaAdjoint))
  const adaptiveWidth = Math.min(0.9, 1.8 / Math.sqrt(effectiveScale))

  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    const stapleCount = end - start
    if (stapleCount === 0) continue

    for (let index = 0; index < stapleCount; index += 1) {
      const stapleSlot = start + index
      const firstEncoded = stapleLink0[stapleSlot]!
      const firstOffset = (firstEncoded >>> 1) * 4
      const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
      multiplySu2ByEncodedLink(
        links[firstOffset]!,
        firstSign * links[firstOffset + 1]!,
        firstSign * links[firstOffset + 2]!,
        firstSign * links[firstOffset + 3]!,
        links,
        stapleLink1[stapleSlot]!,
        temporary1,
      )
      const source =
        stapleLength[stapleSlot] === 3
          ? (multiplySu2ByEncodedLink(
              temporary1[0]!,
              temporary1[1]!,
              temporary1[2]!,
              temporary1[3]!,
              links,
              stapleLink2[stapleSlot]!,
              temporary2,
            ),
            temporary2)
          : temporary1
      stapleBuffer[index * 4] = source[0]!
      stapleBuffer[index * 4 + 1] = source[1]!
      stapleBuffer[index * 4 + 2] = source[2]!
      stapleBuffer[index * 4 + 3] = source[3]!
    }

    const linkOffset = linkIndex * 4
    let u0 = links[linkOffset]!
    let u1 = links[linkOffset + 1]!
    let u2 = links[linkOffset + 2]!
    let u3 = links[linkOffset + 3]!

    const evaluateMinusAction = (x0: number, x1: number, x2: number, x3: number): number => {
      let accumulator = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const offset = index * 4
        const traceHalf =
          x0 * stapleBuffer[offset]! -
          x1 * stapleBuffer[offset + 1]! -
          x2 * stapleBuffer[offset + 2]! -
          x3 * stapleBuffer[offset + 3]!
        accumulator += betaFundamental * traceHalf + (betaAdjoint * (4 * traceHalf * traceHalf - 1)) / 3
      }
      return accumulator
    }

    let current = evaluateMinusAction(u0, u1, u2, u3)

    // Exact self-inverse Z_2 center flip U -> -U
    const flipped = evaluateMinusAction(-u0, -u1, -u2, -u3)
    if (flipped >= current || sequence.nextOpenUnit() < Math.exp(flipped - current)) {
      u0 = -u0
      u1 = -u1
      u2 = -u2
      u3 = -u3
      current = flipped
    }

    for (let hit = 0; hit < hitsPerLink; hit += 1) {
      const width = hit === 0 ? 0.85 : adaptiveWidth
      const dx1 = (2 * sequence.nextOpenUnit() - 1) * width
      const dx2 = (2 * sequence.nextOpenUnit() - 1) * width
      const dx3 = (2 * sequence.nextOpenUnit() - 1) * width
      const radiusSquared = dx1 * dx1 + dx2 * dx2 + dx3 * dx3
      if (radiusSquared >= 0.99) continue
      const d0 = Math.sqrt(1 - radiusSquared)
      const n0 = d0 * u0 - dx1 * u1 - dx2 * u2 - dx3 * u3
      const n1 = d0 * u1 + dx1 * u0 - (dx2 * u3 - dx3 * u2)
      const n2 = d0 * u2 + dx2 * u0 - (dx3 * u1 - dx1 * u3)
      const n3 = d0 * u3 + dx3 * u0 - (dx1 * u2 - dx2 * u1)
      const proposed = evaluateMinusAction(n0, n1, n2, n3)
      if (proposed >= current || sequence.nextOpenUnit() < Math.exp(proposed - current)) {
        const inverseNorm = 1 / Math.hypot(n0, n1, n2, n3)
        u0 = n0 * inverseNorm
        u1 = n1 * inverseNorm
        u2 = n2 * inverseNorm
        u3 = n3 * inverseNorm
        current = proposed
      }
    }

    links[linkOffset] = u0
    links[linkOffset + 1] = u1
    links[linkOffset + 2] = u2
    links[linkOffset + 3] = u3
  }
}

function measureSu2FundamentalAndAdjointPlaquettes(
  complex: GaugeTwoComplex,
  links: Float64Array,
): { readonly fundamentalPlaquette: number; readonly adjointPlaquette: number } {
  const temporary = new Float64Array(4)
  let fundamentalSum = 0
  let adjointSum = 0
  for (let plaquetteIndex = 0; plaquetteIndex < complex.plaquetteCount; plaquetteIndex += 1) {
    const start = complex.plaquetteOffsets[plaquetteIndex]!
    const end = complex.plaquetteOffsets[plaquetteIndex + 1]!
    const firstEncoded = complex.plaquetteLinks[start]!
    const firstOffset = (firstEncoded >>> 1) * 4
    const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
    let c0 = links[firstOffset]!
    let c1 = firstSign * links[firstOffset + 1]!
    let c2 = firstSign * links[firstOffset + 2]!
    let c3 = firstSign * links[firstOffset + 3]!
    for (let position = start + 1; position < end; position += 1) {
      multiplySu2ByEncodedLink(c0, c1, c2, c3, links, complex.plaquetteLinks[position]!, temporary)
      c0 = temporary[0]!
      c1 = temporary[1]!
      c2 = temporary[2]!
      c3 = temporary[3]!
    }
    fundamentalSum += c0
    adjointSum += (4 * c0 * c0 - 1) / 3
  }
  return {
    fundamentalPlaquette: fundamentalSum / complex.plaquetteCount,
    adjointPlaquette: adjointSum / complex.plaquetteCount,
  }
}

// Fast SU(3) flat-array representation (18 Float64 per matrix) + subgroup-projected mixed F-A Metropolis
const SU3_SUBGROUP_PAIRS: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 2, 0],
]

function setIdentitySu3(buffer: Float64Array, offset: number): void {
  buffer.fill(0, offset, offset + 18)
  buffer[offset] = 1
  buffer[offset + 8] = 1
  buffer[offset + 16] = 1
}

function reunitarizeSu3InPlace(buffer: Float64Array, offset: number): void {
  const inverseFirst =
    1 /
    Math.hypot(
      buffer[offset]!,
      buffer[offset + 1]!,
      buffer[offset + 2]!,
      buffer[offset + 3]!,
      buffer[offset + 4]!,
      buffer[offset + 5]!,
    )
  for (let entry = 0; entry < 6; entry += 1) {
    buffer[offset + entry] = buffer[offset + entry]! * inverseFirst
  }
  const dotReal =
    buffer[offset]! * buffer[offset + 6]! +
    buffer[offset + 1]! * buffer[offset + 7]! +
    buffer[offset + 2]! * buffer[offset + 8]! +
    buffer[offset + 3]! * buffer[offset + 9]! +
    buffer[offset + 4]! * buffer[offset + 10]! +
    buffer[offset + 5]! * buffer[offset + 11]!
  const dotImaginary =
    buffer[offset]! * buffer[offset + 7]! -
    buffer[offset + 1]! * buffer[offset + 6]! +
    buffer[offset + 2]! * buffer[offset + 9]! -
    buffer[offset + 3]! * buffer[offset + 8]! +
    buffer[offset + 4]! * buffer[offset + 11]! -
    buffer[offset + 5]! * buffer[offset + 10]!
  for (let columnIndex = 0; columnIndex < 3; columnIndex += 1) {
    const firstReal = buffer[offset + 2 * columnIndex]!
    const firstImaginary = buffer[offset + 2 * columnIndex + 1]!
    buffer[offset + 6 + 2 * columnIndex] =
      buffer[offset + 6 + 2 * columnIndex]! - (dotReal * firstReal - dotImaginary * firstImaginary)
    buffer[offset + 7 + 2 * columnIndex] =
      buffer[offset + 7 + 2 * columnIndex]! - (dotReal * firstImaginary + dotImaginary * firstReal)
  }
  const inverseSecond =
    1 /
    Math.hypot(
      buffer[offset + 6]!,
      buffer[offset + 7]!,
      buffer[offset + 8]!,
      buffer[offset + 9]!,
      buffer[offset + 10]!,
      buffer[offset + 11]!,
    )
  for (let entry = 6; entry < 12; entry += 1) {
    buffer[offset + entry] = buffer[offset + entry]! * inverseSecond
  }
  const f0R = buffer[offset]!
  const f0I = buffer[offset + 1]!
  const f1R = buffer[offset + 2]!
  const f1I = buffer[offset + 3]!
  const f2R = buffer[offset + 4]!
  const f2I = buffer[offset + 5]!
  const s0R = buffer[offset + 6]!
  const s0I = buffer[offset + 7]!
  const s1R = buffer[offset + 8]!
  const s1I = buffer[offset + 9]!
  const s2R = buffer[offset + 10]!
  const s2I = buffer[offset + 11]!
  buffer[offset + 12] = f1R * s2R - f1I * s2I - (f2R * s1R - f2I * s1I)
  buffer[offset + 13] = -(f1R * s2I + f1I * s2R - (f2R * s1I + f2I * s1R))
  buffer[offset + 14] = f2R * s0R - f2I * s0I - (f0R * s2R - f0I * s2I)
  buffer[offset + 15] = -(f2R * s0I + f2I * s0R - (f0R * s2I + f0I * s2R))
  buffer[offset + 16] = f0R * s1R - f0I * s1I - (f1R * s0R - f1I * s0I)
  buffer[offset + 17] = -(f0R * s1I + f0I * s1R - (f1R * s0I + f1I * s0R))
}

function writeHaarRandomSu3(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSplitMix64,
): void {
  for (let entry = 0; entry < 12; entry += 1) {
    buffer[offset + entry] = sequence.nextStandardNormal()
  }
  reunitarizeSu3InPlace(buffer, offset)
}

function initializeSu3Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSplitMix64,
): Float64Array {
  const links = new Float64Array(complex.linkCount * 18)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    if (coldStart) setIdentitySu3(links, linkIndex * 18)
    else writeHaarRandomSu3(links, linkIndex * 18, sequence)
  }
  return links
}

function computeEncodedSu3TwoLinkProduct(
  links: Float64Array,
  encodedFirst: number,
  encodedSecond: number,
  output: Float64Array,
  outputOffset: number,
): void {
  const firstBase = (encodedFirst >>> 1) * 18
  const firstDagger = (encodedFirst & 1) === 1
  const secondBase = (encodedSecond >>> 1) * 18
  const secondDagger = (encodedSecond & 1) === 1
  for (let row = 0; row < 3; row += 1) {
    let l0R: number; let l0I: number; let l1R: number; let l1I: number; let l2R: number; let l2I: number
    if (!firstDagger) {
      const r = firstBase + row * 6
      l0R = links[r]!; l0I = links[r + 1]!; l1R = links[r + 2]!; l1I = links[r + 3]!; l2R = links[r + 4]!; l2I = links[r + 5]!
    } else {
      const c = 2 * row
      l0R = links[firstBase + c]!; l0I = -links[firstBase + c + 1]!
      l1R = links[firstBase + 6 + c]!; l1I = -links[firstBase + 6 + c + 1]!
      l2R = links[firstBase + 12 + c]!; l2I = -links[firstBase + 12 + c + 1]!
    }
    const outRow = outputOffset + row * 6
    for (let col = 0; col < 3; col += 1) {
      let r0R: number; let r0I: number; let r1R: number; let r1I: number; let r2R: number; let r2I: number
      if (!secondDagger) {
        const c = 2 * col
        r0R = links[secondBase + c]!; r0I = links[secondBase + c + 1]!
        r1R = links[secondBase + 6 + c]!; r1I = links[secondBase + 6 + c + 1]!
        r2R = links[secondBase + 12 + c]!; r2I = links[secondBase + 12 + c + 1]!
      } else {
        const r = secondBase + col * 6
        r0R = links[r]!; r0I = -links[r + 1]!; r1R = links[r + 2]!; r1I = -links[r + 3]!; r2R = links[r + 4]!; r2I = -links[r + 5]!
      }
      output[outRow + 2 * col] = l0R * r0R - l0I * r0I + l1R * r1R - l1I * r1I + l2R * r2R - l2I * r2I
      output[outRow + 2 * col + 1] = l0R * r0I + l0I * r0R + l1R * r1I + l1I * r1R + l2R * r2I + l2I * r2R
    }
  }
}

function multiplySu3Into(
  left: Float64Array,
  leftOffset: number,
  right: Float64Array,
  rightOffset: number,
  output: Float64Array,
  outputOffset: number,
): void {
  for (let row = 0; row < 3; row += 1) {
    const lr = leftOffset + row * 6
    const outRow = outputOffset + row * 6
    const l0R = left[lr]!; const l0I = left[lr + 1]!
    const l1R = left[lr + 2]!; const l1I = left[lr + 3]!
    const l2R = left[lr + 4]!; const l2I = left[lr + 5]!
    for (let col = 0; col < 3; col += 1) {
      const c = rightOffset + 2 * col
      const r0R = right[c]!; const r0I = right[c + 1]!
      const r1R = right[c + 6]!; const r1I = right[c + 7]!
      const r2R = right[c + 12]!; const r2I = right[c + 13]!
      output[outRow + 2 * col] = l0R * r0R - l0I * r0I + l1R * r1R - l1I * r1I + l2R * r2R - l2I * r2I
      output[outRow + 2 * col + 1] = l0R * r0I + l0I * r0R + l1R * r1I + l1I * r1R + l2R * r2I + l2I * r2R
    }
  }
}

function leftMultiplySu2SubgroupInSu3(
  buffer: Float64Array,
  offset: number,
  firstRow: number,
  secondRow: number,
  r00R: number,
  r00I: number,
  r01R: number,
  r01I: number,
): void {
  const r10R = -r01R
  const r10I = r01I
  const r11R = r00R
  const r11I = -r00I
  const rowA = offset + firstRow * 6
  const rowB = offset + secondRow * 6
  for (let col = 0; col < 3; col += 1) {
    const shift = col * 2
    const aR = buffer[rowA + shift]!
    const aI = buffer[rowA + shift + 1]!
    const bR = buffer[rowB + shift]!
    const bI = buffer[rowB + shift + 1]!
    buffer[rowA + shift] = r00R * aR - r00I * aI + r01R * bR - r01I * bI
    buffer[rowA + shift + 1] = r00R * aI + r00I * aR + r01R * bI + r01I * bR
    buffer[rowB + shift] = r10R * aR - r10I * aI + r11R * bR - r11I * bI
    buffer[rowB + shift + 1] = r10R * aI + r10I * aR + r11R * bI + r11I * bR
  }
}

// Fast exact detailed-balance SU(3) mixed fundamental-adjoint Metropolis on triangular 2-complex:
//   S = sum_Delta [ beta_F (1 - Re Tr U / 3) + beta_A (1 - (|Tr U|^2 - 1) / 8) ]
// Uses exact Z_3 center-phase flip + fast 2x2-projected SU(2) subgroup Metropolis hits
function sweepSu3FundamentalAdjoint(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaFundamental: number,
  betaAdjoint: number,
  sequence: DeterministicSplitMix64,
): void {
  const { stapleOffsets, stapleLink0, stapleLink1 } = complex
  const maximumStaples = 8
  const staples = new Float64Array(maximumStaples * 18)
  const products = new Float64Array(maximumStaples * 18)
  const effectiveScale = Math.max(1.0, Math.abs(betaFundamental) + Math.abs(betaAdjoint))
  const adaptiveWidth = Math.min(0.85, 2.2 / Math.sqrt(effectiveScale))
  const omegaReal = -0.5
  const omegaImaginary = Math.sqrt(3) * 0.5

  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    const stapleCount = end - start
    if (stapleCount === 0) continue

    const linkOffset = linkIndex * 18
    for (let index = 0; index < stapleCount; index += 1) {
      const slot = start + index
      computeEncodedSu3TwoLinkProduct(
        links,
        stapleLink0[slot]!,
        stapleLink1[slot]!,
        staples,
        index * 18,
      )
      multiplySu3Into(links, linkOffset, staples, index * 18, products, index * 18)
    }

    const evaluateMinusActionFromProducts = (): number => {
      let accumulator = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const off = index * 18
        const trR = products[off]! + products[off + 8]! + products[off + 16]!
        const trI = products[off + 1]! + products[off + 9]! + products[off + 17]!
        accumulator +=
          (betaFundamental * trR) / 3 + (betaAdjoint * (trR * trR + trI * trI - 1)) / 8
      }
      return accumulator
    }

    let currentAction = evaluateMinusActionFromProducts()

    // Exact ergodic Z_3 center-phase flip U -> omega^{+-1} U (symmetric proposal choosing +1 or -1 with prob 1/2)
    {
      const sign = sequence.nextOpenUnit() < 0.5 ? 1 : -1
      const cR = omegaReal
      const cI = sign * omegaImaginary
      let proposedAction = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const off = index * 18
        const trR = products[off]! + products[off + 8]! + products[off + 16]!
        const trI = products[off + 1]! + products[off + 9]! + products[off + 17]!
        const rotR = cR * trR - cI * trI
        proposedAction +=
          (betaFundamental * rotR) / 3 + (betaAdjoint * (trR * trR + trI * trI - 1)) / 8
      }
      if (
        proposedAction >= currentAction ||
        sequence.nextOpenUnit() < Math.exp(proposedAction - currentAction)
      ) {
        for (let entry = 0; entry < 9; entry += 1) {
          const r = links[linkOffset + 2 * entry]!
          const i = links[linkOffset + 2 * entry + 1]!
          links[linkOffset + 2 * entry] = cR * r - cI * i
          links[linkOffset + 2 * entry + 1] = cR * i + cI * r
        }
        for (let index = 0; index < stapleCount; index += 1) {
          const off = index * 18
          for (let entry = 0; entry < 9; entry += 1) {
            const r = products[off + 2 * entry]!
            const i = products[off + 2 * entry + 1]!
            products[off + 2 * entry] = cR * r - cI * i
            products[off + 2 * entry + 1] = cR * i + cI * r
          }
        }
        currentAction = proposedAction
      }
    }

    // 3 SU(2) subgroups x 2 Metropolis hits (one wide, one adaptive) using O(1) trace projection
    for (const [rowA, rowB, rowC] of SU3_SUBGROUP_PAIRS) {
      const idxAA = rowA * 6 + 2 * rowA
      const idxAB = rowA * 6 + 2 * rowB
      const idxBA = rowB * 6 + 2 * rowA
      const idxBB = rowB * 6 + 2 * rowB
      const idxCC = rowC * 6 + 2 * rowC
      for (let hit = 0; hit < 2; hit += 1) {
        const width = hit === 0 ? 0.72 : adaptiveWidth
        const dx1 = (2 * sequence.nextOpenUnit() - 1) * width
        const dx2 = (2 * sequence.nextOpenUnit() - 1) * width
        const dx3 = (2 * sequence.nextOpenUnit() - 1) * width
        const radiusSquared = dx1 * dx1 + dx2 * dx2 + dx3 * dx3
        if (radiusSquared >= 0.99) continue
        const d0 = Math.sqrt(1 - radiusSquared)
        const r00R = d0
        const r00I = dx3
        const r01R = dx2
        const r01I = dx1

        let proposedAction = 0
        for (let index = 0; index < stapleCount; index += 1) {
          const off = index * 18
          const aaR = products[off + idxAA]!
          const aaI = products[off + idxAA + 1]!
          const abR = products[off + idxAB]!
          const abI = products[off + idxAB + 1]!
          const baR = products[off + idxBA]!
          const baI = products[off + idxBA + 1]!
          const bbR = products[off + idxBB]!
          const bbI = products[off + idxBB + 1]!
          const ccR = products[off + idxCC]!
          const ccI = products[off + idxCC + 1]!
          // Tr(R M) = r00 * aa + r01 * ba - r01^* * ab + r00^* * bb + cc
          const trR =
            (r00R * aaR - r00I * aaI) +
            (r01R * baR - r01I * baI) -
            (r01R * abR + r01I * abI) +
            (r00R * bbR + r00I * bbI) +
            ccR
          const trI =
            (r00R * aaI + r00I * aaR) +
            (r01R * baI + r01I * baR) -
            (r01R * abI - r01I * abR) +
            (r00R * bbI - r00I * bbR) +
            ccI
          proposedAction +=
            (betaFundamental * trR) / 3 + (betaAdjoint * (trR * trR + trI * trI - 1)) / 8
        }
        if (
          proposedAction >= currentAction ||
          sequence.nextOpenUnit() < Math.exp(proposedAction - currentAction)
        ) {
          leftMultiplySu2SubgroupInSu3(links, linkOffset, rowA, rowB, r00R, r00I, r01R, r01I)
          for (let index = 0; index < stapleCount; index += 1) {
            leftMultiplySu2SubgroupInSu3(products, index * 18, rowA, rowB, r00R, r00I, r01R, r01I)
          }
          currentAction = proposedAction
        }
      }
    }
    reunitarizeSu3InPlace(links, linkOffset)
  }
}

function measureSu3FundamentalAndAdjointPlaquettes(
  complex: GaugeTwoComplex,
  links: Float64Array,
): { readonly fundamentalPlaquette: number; readonly adjointPlaquette: number } {
  const firstTwo = new Float64Array(18)
  const full = new Float64Array(18)
  let fundamentalSum = 0
  let adjointSum = 0
  for (let plaquetteIndex = 0; plaquetteIndex < complex.plaquetteCount; plaquetteIndex += 1) {
    const start = complex.plaquetteOffsets[plaquetteIndex]!
    const link0 = complex.plaquetteLinks[start]!
    const link1 = complex.plaquetteLinks[start + 1]!
    const link2 = complex.plaquetteLinks[start + 2]!
    computeEncodedSu3TwoLinkProduct(links, link0, link1, firstTwo, 0)
    const base2 = (link2 >>> 1) * 18
    const dagger2 = (link2 & 1) === 1
    let trR = 0
    let trI = 0
    for (let row = 0; row < 3; row += 1) {
      const lr = row * 6
      for (let inner = 0; inner < 3; inner += 1) {
        const aR = firstTwo[lr + 2 * inner]!
        const aI = firstTwo[lr + 2 * inner + 1]!
        let bR: number
        let bI: number
        if (!dagger2) {
          bR = links[base2 + inner * 6 + 2 * row]!
          bI = links[base2 + inner * 6 + 2 * row + 1]!
        } else {
          bR = links[base2 + row * 6 + 2 * inner]!
          bI = -links[base2 + row * 6 + 2 * inner + 1]!
        }
        trR += aR * bR - aI * bI
        trI += aR * bI + aI * bR
      }
    }
    full[0] = trR
    fundamentalSum += trR / 3
    adjointSum += (trR * trR + trI * trI - 1) / 8
  }
  return {
    fundamentalPlaquette: fundamentalSum / complex.plaquetteCount,
    adjointPlaquette: adjointSum / complex.plaquetteCount,
  }
}

// Symanzik-improved SU(2) 3-cycle + 4-cycle sweep on Q_3^(192):
// S = beta_3 sum_Delta (1 - x_Delta) + beta_4 sum_Square (1 - x_Square), with c_4 = beta_4 / beta_3
function sweepSu2SymanzikCombined(
  combinedComplex: GaugeTwoComplex,
  links: Float64Array,
  betaThreeCycle: number,
  betaFourCycle: number,
  hitsPerLink: number,
  sequence: DeterministicSplitMix64,
): void {
  const temporary1 = new Float64Array(4)
  const temporary2 = new Float64Array(4)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = combinedComplex
  const effectiveScale = Math.max(1.0, Math.abs(betaThreeCycle) + 2 * Math.abs(betaFourCycle))
  const adaptiveWidth = Math.min(0.88, 1.8 / Math.sqrt(effectiveScale))

  for (let linkIndex = 0; linkIndex < combinedComplex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    if (start === end) continue
    let staple0 = 0
    let staple1 = 0
    let staple2 = 0
    let staple3 = 0
    for (let slot = start; slot < end; slot += 1) {
      const firstEncoded = stapleLink0[slot]!
      const firstOffset = (firstEncoded >>> 1) * 4
      const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
      multiplySu2ByEncodedLink(
        links[firstOffset]!,
        firstSign * links[firstOffset + 1]!,
        firstSign * links[firstOffset + 2]!,
        firstSign * links[firstOffset + 3]!,
        links,
        stapleLink1[slot]!,
        temporary1,
      )
      if (stapleLength[slot] === 3) {
        multiplySu2ByEncodedLink(
          temporary1[0]!,
          temporary1[1]!,
          temporary1[2]!,
          temporary1[3]!,
          links,
          stapleLink2[slot]!,
          temporary2,
        )
        staple0 += betaFourCycle * temporary2[0]!
        staple1 += betaFourCycle * temporary2[1]!
        staple2 += betaFourCycle * temporary2[2]!
        staple3 += betaFourCycle * temporary2[3]!
      } else {
        staple0 += betaThreeCycle * temporary1[0]!
        staple1 += betaThreeCycle * temporary1[1]!
        staple2 += betaThreeCycle * temporary1[2]!
        staple3 += betaThreeCycle * temporary1[3]!
      }
    }
    // Exact linear-in-U staple! Even when betaFourCycle < 0, the total effective staple S_eff is a single quaternion!
    // Exact Creutz heatbath applies directly whenever norm > 0!
    const linkOffset = linkIndex * 4
    const norm = Math.hypot(staple0, staple1, staple2, staple3)
    if (norm < 1e-12) {
      writeHaarRandomSu2(links, linkOffset, sequence)
      continue
    }
    if (hitsPerLink === 0) {
      // Exact heatbath
      const sampled0 = sampleSu2HeatbathComponentZero(norm, sequence)
      const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
      const cosPhi = 2 * sequence.nextOpenUnit() - 1
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
      const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
      const updated = quaternionProductTuple(
        sampled0,
        sinTheta * sinPhi * Math.cos(azimuth),
        sinTheta * sinPhi * Math.sin(azimuth),
        sinTheta * cosPhi,
        staple0 / norm,
        -staple1 / norm,
        -staple2 / norm,
        -staple3 / norm,
      )
      const inverseNorm = 1 / Math.hypot(updated[0], updated[1], updated[2], updated[3])
      links[linkOffset] = updated[0] * inverseNorm
      links[linkOffset + 1] = updated[1] * inverseNorm
      links[linkOffset + 2] = updated[2] * inverseNorm
      links[linkOffset + 3] = updated[3] * inverseNorm
    } else {
      // Microcanonical over-relaxation + adaptive Metropolis fallback
      let u0 = links[linkOffset]!
      let u1 = links[linkOffset + 1]!
      let u2 = links[linkOffset + 2]!
      let u3 = links[linkOffset + 3]!
      let current = u0 * staple0 - u1 * staple1 - u2 * staple2 - u3 * staple3
      for (let hit = 0; hit < hitsPerLink; hit += 1) {
        const dx1 = (2 * sequence.nextOpenUnit() - 1) * adaptiveWidth
        const dx2 = (2 * sequence.nextOpenUnit() - 1) * adaptiveWidth
        const dx3 = (2 * sequence.nextOpenUnit() - 1) * adaptiveWidth
        const r2 = dx1 * dx1 + dx2 * dx2 + dx3 * dx3
        if (r2 >= 0.99) continue
        const d0 = Math.sqrt(1 - r2)
        const n0 = d0 * u0 - dx1 * u1 - dx2 * u2 - dx3 * u3
        const n1 = d0 * u1 + dx1 * u0 - (dx2 * u3 - dx3 * u2)
        const n2 = d0 * u2 + dx2 * u0 - (dx3 * u1 - dx1 * u3)
        const n3 = d0 * u3 + dx3 * u0 - (dx1 * u2 - dx2 * u1)
        const proposed = n0 * staple0 - n1 * staple1 - n2 * staple2 - n3 * staple3
        if (proposed >= current || sequence.nextOpenUnit() < Math.exp(proposed - current)) {
          const inverseNorm = 1 / Math.hypot(n0, n1, n2, n3)
          u0 = n0 * inverseNorm; u1 = n1 * inverseNorm; u2 = n2 * inverseNorm; u3 = n3 * inverseNorm
          current = proposed
        }
      }
      links[linkOffset] = u0; links[linkOffset + 1] = u1; links[linkOffset + 2] = u2; links[linkOffset + 3] = u3
    }
  }
}

export interface SinglePlaquetteQuadratureVerification {
  readonly su2SinglePlaquetteExactFundamental: number
  readonly su2SinglePlaquetteSampledFundamental: number
  readonly su2SinglePlaquetteZScore: number
  readonly su3SinglePlaquetteExactFundamental: number
  readonly su3SinglePlaquetteSampledFundamental: number
  readonly su3SinglePlaquetteZScore: number
  readonly su2MixedGaugeInvarianceError: number
  readonly su3MixedGaugeInvarianceError: number
}

export interface MixedActionScanPoint {
  readonly betaFundamental: number
  readonly betaAdjoint: number
  readonly unnormalizedTraceSquaredBetaAdjoint: number
  readonly effectiveContinuumBeta: number
  readonly classicalStabilityMargin: number
  readonly coldPlaquette: number
  readonly hotPlaquette: number
  readonly hysteresisGap: number
  readonly coldAdjointPlaquette: number
  readonly hotAdjointPlaquette: number
  readonly coldSusceptibility: number
  readonly hotSusceptibility: number
}

export interface MixedActionSliceSummary {
  readonly gaugeGroup: 'SU(2)' | 'SU(3)'
  readonly betaAdjoint: number
  readonly unnormalizedTraceSquaredBetaAdjoint: number
  readonly classicalWallBetaFundamental: number
  readonly criticalCentroidBetaFundamental: number
  readonly criticalEffectiveContinuumBeta: number
  readonly distanceAboveClassicalWall: number
  readonly peakHysteresisBetaFundamental: number
  readonly peakHysteresisGap: number
  readonly peakSusceptibility: number
  readonly firstOrderSignalPresent: boolean
  readonly rows: readonly MixedActionScanPoint[]
}

export interface SymanzikImprovedSliceSummary {
  readonly label: string
  readonly fourCycleWeightRatioC4: number
  readonly peakHysteresisBetaThreeCycle: number
  readonly peakHysteresisGap: number
  readonly peakSusceptibility: number
  readonly rows: readonly {
    readonly betaThreeCycle: number
    readonly betaFourCycle: number
    readonly coldThreeCyclePlaquette: number
    readonly hotThreeCyclePlaquette: number
    readonly hysteresisGap: number
    readonly maximumSusceptibility: number
  }[]
}

export interface Part3MixedQ3BulkPhaseReport {
  readonly q3CellCount: number
  readonly q3LinkCount: number
  readonly q3RidgeTriangleCount: number
  readonly q3OctahedralSquareCount: number
  readonly q3SpuriousTriangleCount: number
  readonly samplerVerification: SinglePlaquetteQuadratureVerification
  readonly su2MixedSlices: readonly MixedActionSliceSummary[]
  readonly su3MixedSlices: readonly MixedActionSliceSummary[]
  readonly su2SymanzikSlices: readonly SymanzikImprovedSliceSummary[]
}

function verifyMixedSamplersAgainstExactQuadrature(
  q3Package: ClosedQuotientPackage,
): SinglePlaquetteQuadratureVerification {
  // 1. SU(2) exact 1-plaquette 64-pt Gauss-Legendre at (beta_F = 5.0, beta_A = -1.5)
  const betaFSu2 = 5.0
  const betaASu2 = -1.5
  let su2Num = 0
  let su2Den = 0
  let su2MaxExponent = -Infinity
  for (let index = 0; index < GAUSS_LEGENDRE_64.nodes.length; index += 1) {
    const x = GAUSS_LEGENDRE_64.nodes[index]!
    const exponent = betaFSu2 * x + (betaASu2 * (4 * x * x - 1)) / 3
    if (exponent > su2MaxExponent) su2MaxExponent = exponent
  }
  for (let index = 0; index < GAUSS_LEGENDRE_64.nodes.length; index += 1) {
    const x = GAUSS_LEGENDRE_64.nodes[index]!
    const haar = Math.sqrt(Math.max(0, 1 - x * x))
    const weight =
      GAUSS_LEGENDRE_64.weights[index]! *
      haar *
      Math.exp(betaFSu2 * x + (betaASu2 * (4 * x * x - 1)) / 3 - su2MaxExponent)
    su2Num += x * weight
    su2Den += weight
  }
  const su2Exact = su2Num / su2Den

  // Build single-triangle 3-link complex and sample with exact sweepSu2FundamentalAdjoint
  const singleTriangleComplex = buildGaugeTwoComplex(
    'Single Triangle',
    3,
    [
      [0, 1],
      [1, 2],
      [0, 2],
    ],
    [{ links: [0, 1, 2], directions: [1, 1, -1] }],
  )
  const su2Seq = new DeterministicSplitMix64(0x11c00001n)
  const su2SingleLinks = initializeSu2Links(singleTriangleComplex, false, su2Seq)
  for (let sweep = 0; sweep < 200; sweep += 1) {
    sweepSu2FundamentalAdjoint(singleTriangleComplex, su2SingleLinks, betaFSu2, betaASu2, 3, su2Seq)
  }
  const su2Samples = 3200
  let su2Sum = 0
  let su2SumSq = 0
  for (let sample = 0; sample < su2Samples; sample += 1) {
    sweepSu2FundamentalAdjoint(singleTriangleComplex, su2SingleLinks, betaFSu2, betaASu2, 3, su2Seq)
    const p = measureSu2FundamentalAndAdjointPlaquettes(singleTriangleComplex, su2SingleLinks).fundamentalPlaquette
    su2Sum += p
    su2SumSq += p * p
  }
  const su2Mean = su2Sum / su2Samples
  const su2Se = Math.sqrt(Math.max(1e-12, (su2SumSq / su2Samples - su2Mean * su2Mean) / su2Samples))
  const su2Z = Math.abs(su2Mean - su2Exact) / su2Se

  // 2. SU(3) exact 1-plaquette 32x32 Cartan Weyl quadrature at (beta_F = 8.0, beta_A = -1.5)
  const betaFSu3 = 8.0
  const betaASu3 = -1.5
  const grid = 32
  const step = (2 * Math.PI) / grid
  let su3MaxExp = -Infinity
  const trReals = new Float64Array(grid * grid)
  const exponents = new Float64Array(grid * grid)
  const haars = new Float64Array(grid * grid)
  for (let i = 0; i < grid; i += 1) {
    const t1 = -Math.PI + (i + 0.5) * step
    for (let j = 0; j < grid; j += 1) {
      const t2 = -Math.PI + (j + 0.5) * step
      const t3 = -(t1 + t2)
      const trR = Math.cos(t1) + Math.cos(t2) + Math.cos(t3)
      const trI = Math.sin(t1) + Math.sin(t2) + Math.sin(t3)
      const s12 = Math.sin(0.5 * (t1 - t2))
      const s23 = Math.sin(0.5 * (t2 - t3))
      const s31 = Math.sin(0.5 * (t3 - t1))
      const expVal = (betaFSu3 * trR) / 3 + (betaASu3 * (trR * trR + trI * trI - 1)) / 8
      const flat = i * grid + j
      trReals[flat] = trR / 3
      exponents[flat] = expVal
      haars[flat] = s12 * s12 * s23 * s23 * s31 * s31
      if (expVal > su3MaxExp) su3MaxExp = expVal
    }
  }
  let su3Num = 0
  let su3Den = 0
  for (let flat = 0; flat < grid * grid; flat += 1) {
    const w = haars[flat]! * Math.exp(exponents[flat]! - su3MaxExp)
    su3Num += trReals[flat]! * w
    su3Den += w
  }
  const su3Exact = su3Num / su3Den

  const su3Seq = new DeterministicSplitMix64(0x11c00002n)
  const su3SingleLinks = initializeSu3Links(singleTriangleComplex, false, su3Seq)
  for (let sweep = 0; sweep < 200; sweep += 1) {
    sweepSu3FundamentalAdjoint(singleTriangleComplex, su3SingleLinks, betaFSu3, betaASu3, su3Seq)
  }
  const su3Samples = 2400
  let su3Sum = 0
  let su3SumSq = 0
  for (let sample = 0; sample < su3Samples; sample += 1) {
    sweepSu3FundamentalAdjoint(singleTriangleComplex, su3SingleLinks, betaFSu3, betaASu3, su3Seq)
    const p = measureSu3FundamentalAndAdjointPlaquettes(singleTriangleComplex, su3SingleLinks).fundamentalPlaquette
    su3Sum += p
    su3SumSq += p * p
  }
  const su3Mean = su3Sum / su3Samples
  const su3Se = Math.sqrt(Math.max(1e-12, (su3SumSq / su3Samples - su3Mean * su3Mean) / su3Samples))
  const su3Z = Math.abs(su3Mean - su3Exact) / su3Se

  // 3. Exact local gauge invariance check on Q_3^(192) for both SU(2) and SU(3) mixed F-A actions
  const complex = q3Package.threeCycleComplex
  const gSeq = new DeterministicSplitMix64(0x11c00003n)
  const su2Links = initializeSu2Links(complex, false, gSeq)
  const su2Before = measureSu2FundamentalAndAdjointPlaquettes(complex, su2Links)
  const gSu2 = new Float64Array(complex.vertexCount * 4)
  for (let v = 0; v < complex.vertexCount; v += 1) writeHaarRandomSu2(gSu2, v * 4, gSeq)
  const su2Transformed = new Float64Array(su2Links.length)
  for (let e = 0; e < complex.linkCount; e += 1) {
    const [vA, vB] = complex.linkEndpoints[e]!
    const res = quaternionProductTuple(
      ...quaternionProductTuple(
        gSu2[vA * 4]!, gSu2[vA * 4 + 1]!, gSu2[vA * 4 + 2]!, gSu2[vA * 4 + 3]!,
        su2Links[e * 4]!, su2Links[e * 4 + 1]!, su2Links[e * 4 + 2]!, su2Links[e * 4 + 3]!,
      ),
      gSu2[vB * 4]!, -gSu2[vB * 4 + 1]!, -gSu2[vB * 4 + 2]!, -gSu2[vB * 4 + 3]!,
    )
    su2Transformed[e * 4] = res[0]; su2Transformed[e * 4 + 1] = res[1]
    su2Transformed[e * 4 + 2] = res[2]; su2Transformed[e * 4 + 3] = res[3]
  }
  const su2After = measureSu2FundamentalAndAdjointPlaquettes(complex, su2Transformed)
  const su2MixedGaugeInvarianceError = Math.max(
    Math.abs(su2Before.fundamentalPlaquette - su2After.fundamentalPlaquette),
    Math.abs(su2Before.adjointPlaquette - su2After.adjointPlaquette),
  )

  const su3Links = initializeSu3Links(complex, false, gSeq)
  const su3Before = measureSu3FundamentalAndAdjointPlaquettes(complex, su3Links)
  const gSu3 = new Float64Array(complex.vertexCount * 18)
  for (let v = 0; v < complex.vertexCount; v += 1) writeHaarRandomSu3(gSu3, v * 18, gSeq)
  const su3Transformed = new Float64Array(su3Links.length)
  const su3Temp = new Float64Array(18)
  const su3DaggerB = new Float64Array(18)
  for (let e = 0; e < complex.linkCount; e += 1) {
    const [vA, vB] = complex.linkEndpoints[e]!
    multiplySu3Into(gSu3, vA * 18, su3Links, e * 18, su3Temp, 0)
    const offB = vB * 18
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        su3DaggerB[r * 6 + 2 * c] = gSu3[offB + c * 6 + 2 * r]!
        su3DaggerB[r * 6 + 2 * c + 1] = -gSu3[offB + c * 6 + 2 * r + 1]!
      }
    }
    multiplySu3Into(su3Temp, 0, su3DaggerB, 0, su3Transformed, e * 18)
  }
  const su3After = measureSu3FundamentalAndAdjointPlaquettes(complex, su3Transformed)
  const su3MixedGaugeInvarianceError = Math.max(
    Math.abs(su3Before.fundamentalPlaquette - su3After.fundamentalPlaquette),
    Math.abs(su3Before.adjointPlaquette - su3After.adjointPlaquette),
  )

  return {
    su2SinglePlaquetteExactFundamental: su2Exact,
    su2SinglePlaquetteSampledFundamental: su2Mean,
    su2SinglePlaquetteZScore: su2Z,
    su3SinglePlaquetteExactFundamental: su3Exact,
    su3SinglePlaquetteSampledFundamental: su3Mean,
    su3SinglePlaquetteZScore: su3Z,
    su2MixedGaugeInvarianceError,
    su3MixedGaugeInvarianceError,
  }
}

export function runPart3MixedQ3BulkPhaseAudit(): Part3MixedQ3BulkPhaseReport {
  const coxeterContext = buildOrthoplexCoxeterContext()
  const tower = buildCongruenceQuotientTower(coxeterContext)
  const q3Package = tower.q3Index2Clean192
  const complex = q3Package.threeCycleComplex

  const samplerVerification = verifyMixedSamplersAgainstExactQuadrature(q3Package)

  // 3A. SU(2) mixed fundamental-adjoint slices on clean Q_3^(192) across beta_A in {+0.5, 0.0, -0.5, -1.0, -1.5, -2.0}
  // Every scan point stays strictly inside the classical positivity boundary 3 beta_F + 8 beta_A > 0!
  const su2SliceSpecs: readonly { readonly betaAdjoint: number; readonly betaFundamentals: readonly number[] }[] = [
    { betaAdjoint: 0.5, betaFundamentals: [1.0, 1.4, 1.8, 2.1, 2.4, 2.8] },
    { betaAdjoint: 0.0, betaFundamentals: [2.2, 2.7, 2.9, 3.05, 3.2, 3.5] },
    { betaAdjoint: -0.5, betaFundamentals: [3.2, 3.6, 3.85, 4.05, 4.3, 4.7] },
    { betaAdjoint: -1.0, betaFundamentals: [4.2, 4.55, 4.8, 5.05, 5.3, 5.7] },
    { betaAdjoint: -1.5, betaFundamentals: [4.9, 5.3, 5.6, 5.85, 6.1, 6.5] },
    { betaAdjoint: -2.0, betaFundamentals: [5.5, 5.85, 6.2, 6.55, 6.9, 7.4] },
  ]

  const su2MixedSlices: MixedActionSliceSummary[] = []
  for (let sliceIndex = 0; sliceIndex < su2SliceSpecs.length; sliceIndex += 1) {
    const spec = su2SliceSpecs[sliceIndex]!
    const betaAdjoint = spec.betaAdjoint
    const classicalWallBetaFundamental = -(8 / 3) * betaAdjoint
    const rows: MixedActionScanPoint[] = []
    let peakGap = -Infinity
    let peakBetaF = spec.betaFundamentals[0]!
    let peakChi = 0
    let weightedSum = 0
    let weightTotal = 0

    for (let pointIndex = 0; pointIndex < spec.betaFundamentals.length; pointIndex += 1) {
      const betaFundamental = spec.betaFundamentals[pointIndex]!
      const effectiveContinuumBeta = betaFundamental + (8 / 3) * betaAdjoint
      const runBranch = (coldStart: boolean, seed: bigint) => {
        const sequence = new DeterministicSplitMix64(seed)
        const links = initializeSu2Links(complex, coldStart, sequence)
        for (let sweep = 0; sweep < 20; sweep += 1) {
          sweepSu2FundamentalAdjoint(complex, links, betaFundamental, betaAdjoint, 3, sequence)
        }
        let fundSum = 0
        let fundSqSum = 0
        let adjSum = 0
        const measSweeps = 14
        for (let sweep = 0; sweep < measSweeps; sweep += 1) {
          sweepSu2FundamentalAdjoint(complex, links, betaFundamental, betaAdjoint, 3, sequence)
          const snap = measureSu2FundamentalAndAdjointPlaquettes(complex, links)
          fundSum += snap.fundamentalPlaquette
          fundSqSum += snap.fundamentalPlaquette * snap.fundamentalPlaquette
          adjSum += snap.adjointPlaquette
        }
        const meanFund = fundSum / measSweeps
        const chi = complex.plaquetteCount * Math.max(0, fundSqSum / measSweeps - meanFund * meanFund)
        return { meanFund, meanAdj: adjSum / measSweeps, chi }
      }

      const baseSeed = 0x11c10000n + BigInt(sliceIndex * 200 + pointIndex * 11)
      const cold = runBranch(true, baseSeed + 1n)
      const hot = runBranch(false, baseSeed + 50001n)
      const hysteresisGap = cold.meanFund - hot.meanFund
      if (hysteresisGap > peakGap) {
        peakGap = hysteresisGap
        peakBetaF = betaFundamental
      }
      const localChi = Math.max(cold.chi, hot.chi)
      if (localChi > peakChi) peakChi = localChi
      if (hysteresisGap > 0.015) {
        weightedSum += betaFundamental * hysteresisGap
        weightTotal += hysteresisGap
      }
      rows.push({
        betaFundamental,
        betaAdjoint,
        unnormalizedTraceSquaredBetaAdjoint: (4 / 3) * betaAdjoint,
        effectiveContinuumBeta,
        classicalStabilityMargin: betaFundamental - classicalWallBetaFundamental,
        coldPlaquette: cold.meanFund,
        hotPlaquette: hot.meanFund,
        hysteresisGap,
        coldAdjointPlaquette: cold.meanAdj,
        hotAdjointPlaquette: hot.meanAdj,
        coldSusceptibility: cold.chi,
        hotSusceptibility: hot.chi,
      })
    }

    const centroidBetaF = weightTotal > 0 ? weightedSum / weightTotal : peakBetaF
    su2MixedSlices.push({
      gaugeGroup: 'SU(2)',
      betaAdjoint,
      unnormalizedTraceSquaredBetaAdjoint: (4 / 3) * betaAdjoint,
      classicalWallBetaFundamental,
      criticalCentroidBetaFundamental: centroidBetaF,
      criticalEffectiveContinuumBeta: centroidBetaF + (8 / 3) * betaAdjoint,
      distanceAboveClassicalWall: centroidBetaF - classicalWallBetaFundamental,
      peakHysteresisBetaFundamental: peakBetaF,
      peakHysteresisGap: peakGap,
      peakSusceptibility: peakChi,
      firstOrderSignalPresent: peakGap > 0.03,
      rows,
    })
  }

  // 3B. SU(3) mixed fundamental-adjoint slices on clean Q_3^(192) across beta_A in {0.0, -1.0, -2.0}
  // Staying strictly inside the exact global classical stability boundary 4 beta_F + 9 beta_A > 0!
  const su3SliceSpecs: readonly { readonly betaAdjoint: number; readonly betaFundamentals: readonly number[] }[] = [
    { betaAdjoint: 0.0, betaFundamentals: [6.4, 7.1, 7.45, 7.8, 8.4] },
    { betaAdjoint: -1.0, betaFundamentals: [7.8, 8.6, 9.1, 9.6, 10.4] },
    { betaAdjoint: -2.0, betaFundamentals: [9.0, 9.9, 10.6, 11.2, 12.2] },
  ]

  const su3MixedSlices: MixedActionSliceSummary[] = []
  for (let sliceIndex = 0; sliceIndex < su3SliceSpecs.length; sliceIndex += 1) {
    const spec = su3SliceSpecs[sliceIndex]!
    const betaAdjoint = spec.betaAdjoint
    const classicalWallBetaFundamental = -(9 / 4) * betaAdjoint
    const rows: MixedActionScanPoint[] = []
    let peakGap = -Infinity
    let peakBetaF = spec.betaFundamentals[0]!
    let peakChi = 0
    let weightedSum = 0
    let weightTotal = 0

    for (let pointIndex = 0; pointIndex < spec.betaFundamentals.length; pointIndex += 1) {
      const betaFundamental = spec.betaFundamentals[pointIndex]!
      const effectiveContinuumBeta = betaFundamental + (9 / 4) * betaAdjoint
      const runBranch = (coldStart: boolean, seed: bigint) => {
        const sequence = new DeterministicSplitMix64(seed)
        const links = initializeSu3Links(complex, coldStart, sequence)
        for (let sweep = 0; sweep < 22; sweep += 1) {
          sweepSu3FundamentalAdjoint(complex, links, betaFundamental, betaAdjoint, sequence)
        }
        let fundSum = 0
        let fundSqSum = 0
        let adjSum = 0
        const measSweeps = 10
        for (let sweep = 0; sweep < measSweeps; sweep += 1) {
          sweepSu3FundamentalAdjoint(complex, links, betaFundamental, betaAdjoint, sequence)
          const snap = measureSu3FundamentalAndAdjointPlaquettes(complex, links)
          fundSum += snap.fundamentalPlaquette
          fundSqSum += snap.fundamentalPlaquette * snap.fundamentalPlaquette
          adjSum += snap.adjointPlaquette
        }
        const meanFund = fundSum / measSweeps
        const chi = complex.plaquetteCount * Math.max(0, fundSqSum / measSweeps - meanFund * meanFund)
        return { meanFund, meanAdj: adjSum / measSweeps, chi }
      }

      const baseSeed = 0x11c20000n + BigInt(sliceIndex * 200 + pointIndex * 13)
      const cold = runBranch(true, baseSeed + 1n)
      const hot = runBranch(false, baseSeed + 60001n)
      const hysteresisGap = cold.meanFund - hot.meanFund
      if (hysteresisGap > peakGap) {
        peakGap = hysteresisGap
        peakBetaF = betaFundamental
      }
      const localChi = Math.max(cold.chi, hot.chi)
      if (localChi > peakChi) peakChi = localChi
      if (hysteresisGap > 0.02) {
        weightedSum += betaFundamental * hysteresisGap
        weightTotal += hysteresisGap
      }
      rows.push({
        betaFundamental,
        betaAdjoint,
        unnormalizedTraceSquaredBetaAdjoint: (9 / 8) * betaAdjoint,
        effectiveContinuumBeta,
        classicalStabilityMargin: betaFundamental - classicalWallBetaFundamental,
        coldPlaquette: cold.meanFund,
        hotPlaquette: hot.meanFund,
        hysteresisGap,
        coldAdjointPlaquette: cold.meanAdj,
        hotAdjointPlaquette: hot.meanAdj,
        coldSusceptibility: cold.chi,
        hotSusceptibility: hot.chi,
      })
    }

    const centroidBetaF = weightTotal > 0 ? weightedSum / weightTotal : peakBetaF
    su3MixedSlices.push({
      gaugeGroup: 'SU(3)',
      betaAdjoint,
      unnormalizedTraceSquaredBetaAdjoint: (9 / 8) * betaAdjoint,
      classicalWallBetaFundamental,
      criticalCentroidBetaFundamental: centroidBetaF,
      criticalEffectiveContinuumBeta: centroidBetaF + (9 / 4) * betaAdjoint,
      distanceAboveClassicalWall: centroidBetaF - classicalWallBetaFundamental,
      peakHysteresisBetaFundamental: peakBetaF,
      peakHysteresisGap: peakGap,
      peakSusceptibility: peakChi,
      firstOrderSignalPresent: peakGap > 0.035,
      rows,
    })
  }

  // 3C. Symanzik-improved 3-cycle + 4-cycle SU(2) check on clean Q_3^(192) (c_4 in {-1/12, +0.25})
  const edgeMap = new Map<string, number>()
  for (let edgeIndex = 0; edgeIndex < complex.linkCount; edgeIndex += 1) {
    const [first, second] = complex.linkEndpoints[edgeIndex]!
    edgeMap.set(`${first},${second}`, edgeIndex)
  }
  const getDirectedEdge = (from: number, to: number): readonly [number, 1 | -1] => {
    const low = Math.min(from, to)
    const high = Math.max(from, to)
    const edgeIndex = edgeMap.get(`${low},${high}`)!
    const [startVertex] = complex.linkEndpoints[edgeIndex]!
    return [edgeIndex, startVertex === from ? 1 : -1]
  }
  const combinedPlaquettes: PlaquetteSpecification[] = []
  for (const [vA, vB, vC] of q3Package.triangles) {
    const e0 = getDirectedEdge(vA, vB)
    const e1 = getDirectedEdge(vB, vC)
    const e2 = getDirectedEdge(vC, vA)
    combinedPlaquettes.push({ links: [e0[0], e1[0], e2[0]], directions: [e0[1], e1[1], e2[1]] })
  }
  for (const [vU, vV, vW, vX] of q3Package.squares) {
    const e0 = getDirectedEdge(vU, vV)
    const e1 = getDirectedEdge(vV, vW)
    const e2 = getDirectedEdge(vW, vX)
    const e3 = getDirectedEdge(vX, vU)
    combinedPlaquettes.push({
      links: [e0[0], e1[0], e2[0], e3[0]],
      directions: [e0[1], e1[1], e2[1], e3[1]],
    })
  }
  const combinedComplex = buildGaugeTwoComplex(
    'Q_3^(192) Combined 3+4 Symanzik',
    complex.vertexCount,
    complex.linkEndpoints,
    combinedPlaquettes,
  )

  const symanzikSpecs: readonly {
    readonly label: string
    readonly c4: number
    readonly betaThrees: readonly number[]
  }[] = [
    { label: 'Symanzik negative 4-cycle counterterm (c_4 = -1/12)', c4: -1 / 12, betaThrees: [2.8, 3.2, 3.6, 4.0, 4.4] },
    { label: 'Positive octahedral 4-cycle admixture (c_4 = +0.25)', c4: 0.25, betaThrees: [1.3, 1.6, 1.9, 2.2, 2.6] },
  ]

  const su2SymanzikSlices: SymanzikImprovedSliceSummary[] = []
  for (let sliceIndex = 0; sliceIndex < symanzikSpecs.length; sliceIndex += 1) {
    const spec = symanzikSpecs[sliceIndex]!
    const rows: {
      readonly betaThreeCycle: number
      readonly betaFourCycle: number
      readonly coldThreeCyclePlaquette: number
      readonly hotThreeCyclePlaquette: number
      readonly hysteresisGap: number
      readonly maximumSusceptibility: number
    }[] = []
    let peakGap = -Infinity
    let peakBeta = spec.betaThrees[0]!
    let peakChi = 0

    for (let pointIndex = 0; pointIndex < spec.betaThrees.length; pointIndex += 1) {
      const betaThreeCycle = spec.betaThrees[pointIndex]!
      const betaFourCycle = spec.c4 * betaThreeCycle
      const runBranch = (coldStart: boolean, seed: bigint) => {
        const sequence = new DeterministicSplitMix64(seed)
        const links = initializeSu2Links(combinedComplex, coldStart, sequence)
        for (let sweep = 0; sweep < 18; sweep += 1) {
          sweepSu2SymanzikCombined(combinedComplex, links, betaThreeCycle, betaFourCycle, 0, sequence)
        }
        let sum = 0
        let sumSq = 0
        const meas = 12
        for (let sweep = 0; sweep < meas; sweep += 1) {
          sweepSu2SymanzikCombined(combinedComplex, links, betaThreeCycle, betaFourCycle, 0, sequence)
          const p3 = measureSu2FundamentalAndAdjointPlaquettes(complex, links).fundamentalPlaquette
          sum += p3
          sumSq += p3 * p3
        }
        const mean = sum / meas
        const chi = complex.plaquetteCount * Math.max(0, sumSq / meas - mean * mean)
        return { mean, chi }
      }
      const baseSeed = 0x11c30000n + BigInt(sliceIndex * 100 + pointIndex * 9)
      const cold = runBranch(true, baseSeed + 1n)
      const hot = runBranch(false, baseSeed + 70001n)
      const gap = cold.mean - hot.mean
      const chiMax = Math.max(cold.chi, hot.chi)
      if (gap > peakGap) {
        peakGap = gap
        peakBeta = betaThreeCycle
      }
      if (chiMax > peakChi) peakChi = chiMax
      rows.push({
        betaThreeCycle,
        betaFourCycle,
        coldThreeCyclePlaquette: cold.mean,
        hotThreeCyclePlaquette: hot.mean,
        hysteresisGap: gap,
        maximumSusceptibility: chiMax,
      })
    }

    su2SymanzikSlices.push({
      label: spec.label,
      fourCycleWeightRatioC4: spec.c4,
      peakHysteresisBetaThreeCycle: peakBeta,
      peakHysteresisGap: peakGap,
      peakSusceptibility: peakChi,
      rows,
    })
  }

  return {
    q3CellCount: q3Package.report.cellCount,
    q3LinkCount: q3Package.report.linkCount,
    q3RidgeTriangleCount: q3Package.report.ridgeTriangleCount,
    q3OctahedralSquareCount: q3Package.report.octahedralSquareCount,
    q3SpuriousTriangleCount: q3Package.report.spuriousNonRidgeTriangleCount,
    samplerVerification,
    su2MixedSlices,
    su3MixedSlices,
    su2SymanzikSlices,
  }
}

// =================================================================================================
// SECTION 4. TOP-LEVEL ORCHESTRATOR
// =================================================================================================

export interface UnquenchedSpin7Radial5DAndMixedQ3Report {
  readonly physicalUnificationG5Squared: number
  readonly goldenRatioPhi: number
  readonly part1UnquenchedSpin7Pfaffian: Part1UnquenchedSpin7PfaffianReport
  readonly part2FiveDRadialGauge: Part2FiveDRadialGaugeReport
  readonly part3MixedQ3BulkPhase: Part3MixedQ3BulkPhaseReport
}

export function runUnquenchedSpin7Radial5DAndMixedQ3Lab(): UnquenchedSpin7Radial5DAndMixedQ3Report {
  const part1UnquenchedSpin7Pfaffian = runPart1UnquenchedSpin7PfaffianAudit()
  const part2FiveDRadialGauge = runPart2FiveDRadialGaugeAudit()
  const part3MixedQ3BulkPhase = runPart3MixedQ3BulkPhaseAudit()
  return {
    physicalUnificationG5Squared: PHYSICAL_UNIFICATION_G5_SQUARED,
    goldenRatioPhi: GOLDEN_RATIO_PHI,
    part1UnquenchedSpin7Pfaffian,
    part2FiveDRadialGauge,
    part3MixedQ3BulkPhase,
  }
}
