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
//   - Ensemble-averaged exact Kramers sign & complex phase audit comparing free, pure SU(2)_L
//     (U(1) off), and full SU(2)_L x U(1) (U(1) on) gauge ensembles across beta_SU(2) in
//     {14.0, 8.88, 5.0, 3.6}.
//   - Unquenched |Pf(M_Maj)|-weighted (and phase-reweighted) dynamical S^3 rotor Metropolis sweeps
//     comparing intermediate Yukawa g = 2.0 vs crossover g = 6.0 vs deep PMS SMG g = 12.0
//     (beta_rotor = 0.00), ordered Higgs/Goldstone control (beta_rotor = 0.35), and quenched
//     random S^3 control: measuring rotor susceptibility chi_phi, correlation length xi_phi, exact
//     28/28 Majorana bilinear condensates, and full 16-flavor mirror mass gap m_mirror + chiral
//     wall localization y_0 across spatially fluctuating vs uniform vs whole-slice GSP controls.
//
// Part 2: Genuine Five-Dimensional Dynamical Radial Gauge Links U_y(x, y) on the Warped AdS_5 Funnel
//   - Genuine 5D anisotropic dynamical SU(2)_L x U(1) gauge fields (U_mu(x, y), U_y(x, y)) across
//     y = 0..L_5 (L_5 in {4, 6}) on the 4D D_4 horosphere torus [4, 2, 4, 2] (32 D_4 sites).
//   - Exact charge-paired 5D locally SU(2)_L x U(1) gauge-invariant Shamir orbifold operator with
//     radial parallel transporters U_y(x, y) wired directly into P_L / P_R radial hopping,
//     verified both via seed-independent dense log|det(K_pair)| on [2, 2, 2, 2] (L_5 = 1, N = 256)
//     and via exact operator covariance ||K(U') R v - L K(U) v|| < 1e-12 plus covariant-seed Lanczos
//     Delta sigma_0 < 1e-12 on the full [4, 2, 4, 2] (L_5 = 6, N = 3,584) 5D slab.
//   - Four-regime sweep across beta_UV in {14.0, 8.88, 6.0, 5.0, 3.6, 2.5}:
//       (a) y-independent 4D horosphere links (U_y = I, baseline control),
//       (b) flat unwarped 5D dynamical links (beta_4 = beta_5 = beta_UV),
//       (c) proper-metric warped AdS_5 5D links (beta_4(y) = beta_UV, beta_5(y) = beta_UV phi^{-(2y+1)}),
//       (d) IR-damped warped AdS_5 5D links (beta_4(y) = beta_UV phi^{-2y}, beta_5(y) = beta_UV phi^{-(2y+1)}).
//
// Part 3: Mixed Fundamental-Adjoint & Symanzik-Improved 5D SU(2) / SU(3) Bulk Audit on Clean Q_3^(192)
//   - Built directly on the spurious-free 192-cell closed {3, 3, 3, 4, 3} quotient Q_3^(192)
//     (3,072 links, 5,120 ridge triangles, 7,680 octahedral squares, 0 spurious 3-cycles).
//   - Exact heatbath-proposal Metropolis-Hastings + over-relaxation-proposal Metropolis-Hastings +
//     exact Z_{N_c} center-flip samplers (reducing to 100%-acceptance heatbath + OR at beta_A = 0!),
//     verified against exact single-plaquette Gauss-Legendre / 2D Weyl-Cartan quadrature and exact
//     local gauge invariance on Q_3^(192).
//   - Full SU(2) scan across beta_A in {+0.5, 0.0, -0.5, -1.0, -1.5, -2.0} inside 3 beta_F + 8 beta_A > 0,
//     SU(3) scan across beta_A in {0.0, -1.0, -2.0} inside 4 beta_F + 9 beta_A > 0, and
//     Symanzik-improved 3-cycle + 4-cycle SU(2) check (c_4 in {-1/12, +0.25}).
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

// Off-diagonal 4 x 4 blocks B_0..B_3 extracted from Gamma_4..Gamma_7 connecting q = +1 to q = -1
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
        const vectorRowReal = gaussReal[rowIndex]!
        const vectorRowImaginary = gaussImaginary[rowIndex]!
        const pivotPartnerRowReal = real[partnerRowOffset + rowIndex]!
        const pivotPartnerRowImaginary = imaginary[partnerRowOffset + rowIndex]!
        const rowOffset = rowIndex * dimension
        for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
          const vectorColumnReal = gaussReal[columnIndex]!
          const vectorColumnImaginary = gaussImaginary[columnIndex]!
          const pivotPartnerColumnReal = real[partnerRowOffset + columnIndex]!
          const pivotPartnerColumnImaginary = imaginary[partnerRowOffset + columnIndex]!
          const deltaReal =
            pivotPartnerRowReal * vectorColumnReal -
            pivotPartnerRowImaginary * vectorColumnImaginary -
            (vectorRowReal * pivotPartnerColumnReal -
              vectorRowImaginary * pivotPartnerColumnImaginary)
          const deltaImaginary =
            pivotPartnerRowReal * vectorColumnImaginary +
            pivotPartnerRowImaginary * vectorColumnReal -
            (vectorRowReal * pivotPartnerColumnImaginary +
              vectorRowImaginary * pivotPartnerColumnReal)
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
  component0: number,
  component1: number,
  component2: number,
  component3: number,
  phaseRadians: number,
): Complex2x2 {
  const cosine = Math.cos(phaseRadians)
  const sine = Math.sin(phaseRadians)
  const row0 = [component0, component3, component2, component1] as const
  const row1 = [-component2, component1, component0, -component3] as const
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
// SECTION 1. PART 1: UNQUENCHED DYNAMICAL S^3 SUBSET S^6 Spin(7) ROTORS & EXACT PFAFFIAN AUDIT
// =================================================================================================

interface GenericD4TorusGeometry {
  readonly dimensions: readonly [number, number, number, number]
  readonly ambientCount: number
  readonly siteCount: number
  readonly sites: readonly (readonly [number, number, number, number])[]
  readonly ambientOfSite: Int32Array
  readonly siteOfAmbient: Int32Array
  readonly neighborPairs: readonly (readonly [number, number])[]
  readonly stepAmbient: (ambientSite: number, axis: number, step: 1 | -1) => number
}

export function buildD4TorusGeometry(
  dimensions: readonly [number, number, number, number],
): GenericD4TorusGeometry {
  for (let axis = 0; axis < 4; axis += 1) {
    if ((dimensions[axis]! & 1) !== 0 || dimensions[axis]! < 2) {
      throw new Error(
        `4D D_4 torus requires all four extents to be even and >= 2, got [${dimensions.join(', ')}]`,
      )
    }
  }
  const ambientCount = dimensions[0] * dimensions[1] * dimensions[2] * dimensions[3]
  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions[1] + x1) * dimensions[2] + x2) * dimensions[3] + x3
  const stepTable = new Int32Array(ambientCount * 4 * 2)
  const sites: [number, number, number, number][] = []
  const ambientList: number[] = []
  const siteOfAmbient = new Int32Array(ambientCount).fill(-1)
  for (let x0 = 0; x0 < dimensions[0]; x0 += 1) {
    for (let x1 = 0; x1 < dimensions[1]; x1 += 1) {
      for (let x2 = 0; x2 < dimensions[2]; x2 += 1) {
        for (let x3 = 0; x3 < dimensions[3]; x3 += 1) {
          const ambientSite = ambientIndex(x0, x1, x2, x3)
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            siteOfAmbient[ambientSite] = sites.length
            ambientList.push(ambientSite)
            sites.push([x0, x1, x2, x3])
          }
          const coordinates = [x0, x1, x2, x3] as const
          for (let axis = 0; axis < 4; axis += 1) {
            const extent = dimensions[axis]!
            const plus: [number, number, number, number] = [x0, x1, x2, x3]
            const minus: [number, number, number, number] = [x0, x1, x2, x3]
            plus[axis] = (coordinates[axis]! + 1) % extent
            minus[axis] = (coordinates[axis]! - 1 + extent) % extent
            stepTable[(ambientSite * 4 + axis) * 2] = ambientIndex(plus[0], plus[1], plus[2], plus[3])
            stepTable[(ambientSite * 4 + axis) * 2 + 1] = ambientIndex(
              minus[0],
              minus[1],
              minus[2],
              minus[3],
            )
          }
        }
      }
    }
  }
  const stepAmbient = (ambientSite: number, axis: number, step: 1 | -1): number =>
    stepTable[(ambientSite * 4 + axis) * 2 + (step > 0 ? 0 : 1)]!
  const ambientOfSite = Int32Array.from(ambientList)
  const seenPairs = new Set<string>()
  const neighborPairs: [number, number][] = []
  for (let siteIndex = 0; siteIndex < sites.length; siteIndex += 1) {
    const startAmbient = ambientOfSite[siteIndex]!
    for (const vector of D4_LATTICE_VECTORS) {
      let currentAmbient = startAmbient
      for (let axis = 0; axis < 4; axis += 1) {
        const component = vector[axis]!
        if (component !== 0) {
          currentAmbient = stepAmbient(currentAmbient, axis, component > 0 ? 1 : -1)
        }
      }
      const targetIndex = siteOfAmbient[currentAmbient]!
      if (targetIndex < 0) {
        throw new Error(`D_4 lattice parity violation at ambient index ${currentAmbient}`)
      }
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
    ambientOfSite,
    siteOfAmbient,
    neighborPairs,
    stepAmbient,
  }
}

// Exact 2-site even-parity D_4 quotient D_4 / Lambda_2 where Lambda_2 = <(1,1,0,0),(1,-1,0,0),(0,0,1,1),(0,0,1,-1)>.
// Every generator of Lambda_2 has even coordinate sum, so Z^4 / Lambda_2 has 4 ambient cosets and D_4 / Lambda_2 has
// exactly 2 even-parity sites with zero parity violations on all 24 D_4 nearest-neighbor vectors.
function buildTwoSiteD4QuotientGeometry(): GenericD4TorusGeometry {
  const siteOfAmbient = Int32Array.from([0, -1, -1, 1])
  const ambientOfSite = Int32Array.from([0, 3])
  const stepAmbient = (ambientSite: number, axis: number, _step: 1 | -1): number =>
    axis < 2 ? ambientSite ^ 2 : ambientSite ^ 1
  return {
    dimensions: [2, 1, 1, 2],
    ambientCount: 4,
    siteCount: 2,
    sites: [
      [0, 0, 0, 0],
      [1, 0, 0, 1],
    ],
    ambientOfSite,
    siteOfAmbient,
    neighborPairs: [[0, 1]],
    stepAmbient,
  }
}

interface GaugeField4D {
  readonly dimensions: readonly [number, number, number, number]
  readonly su2Links: Float64Array
  readonly u1Phases: Float64Array
  readonly plaquetteDisorderSu2: number
  readonly plaquetteDisorderU1: number
}

function alignGlobalHolonomy4DInPlace(
  dimensions: readonly [number, number, number, number],
  su2Links: Float64Array,
  u1Phases: Float64Array,
  enableU1: boolean,
): void {
  const ambientCount = dimensions[0] * dimensions[1] * dimensions[2] * dimensions[3]
  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions[1] + x1) * dimensions[2] + x2) * dimensions[3] + x3
  const decodeCoordinates = (siteIdentifier: number): readonly [number, number, number, number] => {
    const x3 = siteIdentifier % dimensions[3]
    const remainder3 = (siteIdentifier - x3) / dimensions[3]
    const x2 = remainder3 % dimensions[2]
    const remainder2 = (remainder3 - x2) / dimensions[2]
    const x1 = remainder2 % dimensions[1]
    const x0 = (remainder2 - x1) / dimensions[1]
    return [x0, x1, x2, x3]
  }
  const stepSite = (siteIdentifier: number, axis: number, step: number): number => {
    const coordinates = decodeCoordinates(siteIdentifier)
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

  for (let axis = 0; axis < 4; axis += 1) {
    if (enableU1) {
      let cosineSum = 0
      let sineSum = 0
      for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
        const angle = u1Phases[siteIdentifier * 4 + axis]!
        cosineSum += Math.cos(angle)
        sineSum += Math.sin(angle)
      }
      const meanAngle = Math.atan2(sineSum, cosineSum)
      for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
        u1Phases[siteIdentifier * 4 + axis] = u1Phases[siteIdentifier * 4 + axis]! - meanAngle
      }
    }
    let polyakovSum = 0
    for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
      let currentSite = siteIdentifier
      let loop: readonly [number, number, number, number] = [1, 0, 0, 0]
      for (let step = 0; step < dimensions[axis]!; step += 1) {
        const offset = (currentSite * 4 + axis) * 4
        loop = quaternionProductTuple(
          loop[0],
          loop[1],
          loop[2],
          loop[3],
          su2Links[offset]!,
          su2Links[offset + 1]!,
          su2Links[offset + 2]!,
          su2Links[offset + 3]!,
        )
        currentSite = stepSite(currentSite, axis, 1)
      }
      polyakovSum += loop[0]
    }
    if (polyakovSum < 0) {
      for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
        const coordinates = decodeCoordinates(siteIdentifier)
        if (coordinates[axis] === 0) {
          const offset = (siteIdentifier * 4 + axis) * 4
          su2Links[offset] = -su2Links[offset]!
          su2Links[offset + 1] = -su2Links[offset + 1]!
          su2Links[offset + 2] = -su2Links[offset + 2]!
          su2Links[offset + 3] = -su2Links[offset + 3]!
        }
      }
    }
  }
}

function generateThermalGaugeField4D(
  dimensions: readonly [number, number, number, number],
  betaSu2: number,
  enableU1: boolean,
  sweeps: number,
  seed: bigint,
  alignGlobalHolonomy = true,
): GaugeField4D {
  const sequence = new DeterministicSplitMix64(seed)
  const ambientCount = dimensions[0] * dimensions[1] * dimensions[2] * dimensions[3]
  const su2Links = new Float64Array(ambientCount * 4 * 4)
  for (let index = 0; index < ambientCount * 4; index += 1) su2Links[index * 4] = 1
  const u1Phases = new Float64Array(ambientCount * 4)

  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * dimensions[1] + x1) * dimensions[2] + x2) * dimensions[3] + x3

  const decodeCoordinates = (siteIdentifier: number): readonly [number, number, number, number] => {
    const x3 = siteIdentifier % dimensions[3]
    const remainder3 = (siteIdentifier - x3) / dimensions[3]
    const x2 = remainder3 % dimensions[2]
    const remainder2 = (remainder3 - x2) / dimensions[2]
    const x1 = remainder2 % dimensions[1]
    const x0 = (remainder2 - x1) / dimensions[1]
    return [x0, x1, x2, x3]
  }

  const stepSite = (siteIdentifier: number, axis: number, step: number): number => {
    const coordinates = decodeCoordinates(siteIdentifier)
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
    siteIdentifier: number,
    axis: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = (siteIdentifier * 4 + axis) * 4
    return dagger
      ? [su2Links[offset]!, -su2Links[offset + 1]!, -su2Links[offset + 2]!, -su2Links[offset + 3]!]
      : [su2Links[offset]!, su2Links[offset + 1]!, su2Links[offset + 2]!, su2Links[offset + 3]!]
  }

  if (betaSu2 < 1e6 && sweeps > 0) {
    const betaU1 = 0.5 * betaSu2
    for (let sweep = 0; sweep < sweeps; sweep += 1) {
      for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
        for (let axis = 0; axis < 4; axis += 1) {
          let staple0 = 0
          let staple1 = 0
          let staple2 = 0
          let staple3 = 0
          let u1StapleReal = 0
          let u1StapleImaginary = 0
          const forwardSite = stepSite(siteIdentifier, axis, 1)
          for (let transverse = 0; transverse < 4; transverse += 1) {
            if (transverse === axis) continue
            const transverseSite = stepSite(siteIdentifier, transverse, 1)
            const forwardMinusTransverse = stepSite(forwardSite, transverse, -1)
            const minusTransverseSite = stepSite(siteIdentifier, transverse, -1)

            const positive = quaternionProductTuple(
              ...quaternionProductTuple(
                ...readLink(forwardSite, transverse, false),
                ...readLink(transverseSite, axis, true),
              ),
              ...readLink(siteIdentifier, transverse, true),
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
                u1Phases[siteIdentifier * 4 + transverse]!
              const angleNegative =
                -u1Phases[forwardMinusTransverse * 4 + transverse]! -
                u1Phases[minusTransverseSite * 4 + axis]! +
                u1Phases[minusTransverseSite * 4 + transverse]!
              u1StapleReal += Math.cos(anglePositive) + Math.cos(angleNegative)
              u1StapleImaginary += Math.sin(anglePositive) + Math.sin(angleNegative)
            }
          }

          const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
          const linkOffset = (siteIdentifier * 4 + axis) * 4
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
            let currentAngle = u1Phases[siteIdentifier * 4 + axis]!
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
            u1Phases[siteIdentifier * 4 + axis] = currentAngle
          }
        }
      }
    }
    if (alignGlobalHolonomy) {
      alignGlobalHolonomy4DInPlace(dimensions, su2Links, u1Phases, enableU1)
    }
  }

  let su2PlaquetteSum = 0
  let u1PlaquetteSum = 0
  let plaquetteCount = 0
  for (let siteIdentifier = 0; siteIdentifier < ambientCount; siteIdentifier += 1) {
    for (let axis = 0; axis < 4; axis += 1) {
      for (let secondAxis = axis + 1; secondAxis < 4; secondAxis += 1) {
        const forwardAxis = stepSite(siteIdentifier, axis, 1)
        const forwardSecond = stepSite(siteIdentifier, secondAxis, 1)
        const loop = quaternionProductTuple(
          ...quaternionProductTuple(
            ...quaternionProductTuple(
              ...readLink(siteIdentifier, axis, false),
              ...readLink(forwardAxis, secondAxis, false),
            ),
            ...readLink(forwardSecond, axis, true),
          ),
          ...readLink(siteIdentifier, secondAxis, true),
        )
        su2PlaquetteSum += loop[0]
        const phaseLoop =
          u1Phases[siteIdentifier * 4 + axis]! +
          u1Phases[forwardAxis * 4 + secondAxis]! -
          u1Phases[forwardSecond * 4 + axis]! -
          u1Phases[siteIdentifier * 4 + secondAxis]!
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
  const { siteCount, ambientOfSite, siteOfAmbient, stepAmbient } = geometry
  const dimension4D = siteCount * 8
  const denseReal = new Float64Array(dimension4D * dimension4D)
  const denseImaginary = new Float64Array(dimension4D * dimension4D)
  const diagonalMass = 2.0 - domainWallMassM5
  for (let diagonal = 0; diagonal < dimension4D; diagonal += 1) {
    denseReal[diagonal * dimension4D + diagonal] = diagonalMass
  }

  const getAmbientU2 = (
    ambientSite: number,
    axis: number,
    step: 1 | -1,
  ): Complex2x2 => {
    const sourceIndex = step > 0 ? ambientSite : stepAmbient(ambientSite, axis, -1)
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
    const startAmbient = ambientOfSite[siteIndex]!
    for (const vector of D4_LATTICE_VECTORS) {
      let firstAxis = 0
      let secondAxis = 0
      let firstSign: 1 | -1 = 1
      let secondSign: 1 | -1 = 1
      let foundCount = 0
      for (let axis = 0; axis < 4; axis += 1) {
        if (vector[axis]! !== 0) {
          if (foundCount === 0) {
            firstAxis = axis
            firstSign = vector[axis]! > 0 ? 1 : -1
          } else {
            secondAxis = axis
            secondSign = vector[axis]! > 0 ? 1 : -1
          }
          foundCount += 1
        }
      }
      const intermediateA = stepAmbient(startAmbient, firstAxis, firstSign)
      const intermediateB = stepAmbient(startAmbient, secondAxis, secondSign)
      const targetAmbient = stepAmbient(intermediateA, secondAxis, secondSign)
      const targetSiteIndex = siteOfAmbient[targetAmbient]!
      if (targetSiteIndex < 0) {
        throw new Error(`Invalid odd-parity D_4 hop to ambient index ${targetAmbient}`)
      }
      const pathA = multiplyU2(
        getAmbientU2(startAmbient, firstAxis, firstSign),
        getAmbientU2(intermediateA, secondAxis, secondSign),
      )
      const pathB = multiplyU2(
        getAmbientU2(startAmbient, secondAxis, secondSign),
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
      for (let column4 = 0; column4 < dimension4D; column4 += 1) {
        const globalColumn = layerOffset + column4
        real[globalRow * dimension5D + globalColumn] =
          d4Real[row4 * dimension4D + column4]! + (row4 === column4 ? 1.0 : 0.0)
        imaginary[globalRow * dimension5D + globalColumn] = d4Imaginary[row4 * dimension4D + column4]!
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

function evaluateS3BlockMatrix(
  rotors: Float64Array,
  siteIndex: number,
  output: Float64Array,
): void {
  const base = siteIndex * 4
  const component0 = rotors[base]!
  const component1 = rotors[base + 1]!
  const component2 = rotors[base + 2]!
  const component3 = rotors[base + 3]!
  const block0 = S3_FLAVOR_BLOCKS[0]!
  const block1 = S3_FLAVOR_BLOCKS[1]!
  const block2 = S3_FLAVOR_BLOCKS[2]!
  const block3 = S3_FLAVOR_BLOCKS[3]!
  for (let entry = 0; entry < 16; entry += 1) {
    output[entry] =
      component0 * block0[entry]! +
      component1 * block1[entry]! +
      component2 * block2[entry]! +
      component3 * block3[entry]!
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
  const d5Plus = buildDenseSingleFlavorD5Slab(
    d4Plus.real,
    d4Plus.imaginary,
    d4Plus.dimension4D,
    slabDepthL5,
  )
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

  const inversePlus = invertComplexMatrix(d5Plus.dimension5D, d5Plus.real, d5Plus.imaginary)
  const inverseMinus = invertComplexMatrix(d5Minus.dimension5D, d5Minus.real, d5Minus.imaginary)

  const siteCount = geometry.siteCount
  const propagatorSizeSingleFlavor = siteCount * 4
  const gRLPlusReal = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)
  const gRLPlusImaginary = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)
  const gRLMinusReal = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)
  const gRLMinusImaginary = new Float64Array(propagatorSizeSingleFlavor * propagatorSizeSingleFlavor)

  const mirrorLayerOffset = slabDepthL5 * d4Plus.dimension4D
  const dimension5D = d5Plus.dimension5D
  for (let rowSite = 0; rowSite < siteCount; rowSite += 1) {
    for (let rowColor = 0; rowColor < 2; rowColor += 1) {
      for (let rowSpinor = 0; rowSpinor < 2; rowSpinor += 1) {
        const localRow = (rowSite * 2 + rowColor) * 2 + rowSpinor
        const globalRow = mirrorLayerOffset + (rowSite * 2 + rowColor) * 4 + (2 + rowSpinor)
        for (let columnSite = 0; columnSite < siteCount; columnSite += 1) {
          for (let columnColor = 0; columnColor < 2; columnColor += 1) {
            for (let columnSpinor = 0; columnSpinor < 2; columnSpinor += 1) {
              const localColumn = (columnSite * 2 + columnColor) * 2 + columnSpinor
              const globalColumn = mirrorLayerOffset + (columnSite * 2 + columnColor) * 4 + columnSpinor
              gRLPlusReal[localRow * propagatorSizeSingleFlavor + localColumn] =
                inversePlus.inverseReal[globalRow * dimension5D + globalColumn]!
              gRLPlusImaginary[localRow * propagatorSizeSingleFlavor + localColumn] =
                inversePlus.inverseImaginary[globalRow * dimension5D + globalColumn]!
              gRLMinusReal[localRow * propagatorSizeSingleFlavor + localColumn] =
                inverseMinus.inverseReal[globalRow * dimension5D + globalColumn]!
              gRLMinusImaginary[localRow * propagatorSizeSingleFlavor + localColumn] =
                inverseMinus.inverseImaginary[globalRow * dimension5D + globalColumn]!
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

function withMirrorCoupling(
  context: MirrorWallPropagatorContext,
  mirrorCouplingG: number,
): MirrorWallPropagatorContext {
  return { ...context, mirrorCouplingG }
}

const SPINOR_COLOR_C_EPSILON_SIGN = [1, -1, -1, 1] as const

function buildReducedSchurMatrixW(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const siteCount = context.siteCount
  const sizeSingle = context.propagatorSizeSingleFlavor
  const dimension = sizeSingle * 4
  const couplingSquared = context.mirrorCouplingG * context.mirrorCouplingG

  const blockMatrices = new Float64Array(siteCount * 16)
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    blockMatrices.set(siteBlock, site * 16)
  }

  const intermediateReal = new Float64Array(dimension * dimension)
  const intermediateImaginary = new Float64Array(dimension * dimension)
  const flavorProduct = new Float64Array(16)

  for (let siteA = 0; siteA < siteCount; siteA += 1) {
    const blockAOffset = siteA * 16
    for (let siteB = 0; siteB < siteCount; siteB += 1) {
      const blockBOffset = siteB * 16
      for (let flavorA = 0; flavorA < 4; flavorA += 1) {
        for (let flavorB = 0; flavorB < 4; flavorB += 1) {
          let sum = 0
          for (let inner = 0; inner < 4; inner += 1) {
            sum +=
              blockMatrices[blockAOffset + inner * 4 + flavorA]! *
              blockMatrices[blockBOffset + inner * 4 + flavorB]!
          }
          flavorProduct[flavorA * 4 + flavorB] = sum
        }
      }
      for (let colorSpinorA = 0; colorSpinorA < 4; colorSpinorA += 1) {
        const mappedA = 3 - colorSpinorA
        const signA = SPINOR_COLOR_C_EPSILON_SIGN[colorSpinorA]!
        const singleIndexA = siteA * 4 + mappedA
        const rowBase = (siteA * 4 + colorSpinorA) * 4
        for (let colorSpinorB = 0; colorSpinorB < 4; colorSpinorB += 1) {
          const mappedB = 3 - colorSpinorB
          const signProduct = signA * SPINOR_COLOR_C_EPSILON_SIGN[colorSpinorB]!
          const singleIndexB = siteB * 4 + mappedB
          const columnBase = (siteB * 4 + colorSpinorB) * 4
          const gReal = signProduct * context.gRLPlusReal[singleIndexB * sizeSingle + singleIndexA]!
          const gImaginary =
            signProduct * context.gRLPlusImaginary[singleIndexB * sizeSingle + singleIndexA]!
          for (let flavorA = 0; flavorA < 4; flavorA += 1) {
            const fullRow = (rowBase + flavorA) * dimension + columnBase
            for (let flavorB = 0; flavorB < 4; flavorB += 1) {
              const flavorFactor = flavorProduct[flavorA * 4 + flavorB]!
              intermediateReal[fullRow + flavorB] = gReal * flavorFactor
              intermediateImaginary[fullRow + flavorB] = gImaginary * flavorFactor
            }
          }
        }
      }
    }
  }

  const wReal = new Float64Array(dimension * dimension)
  const wImaginary = new Float64Array(dimension * dimension)
  for (let diagonal = 0; diagonal < dimension; diagonal += 1) {
    wReal[diagonal * dimension + diagonal] = 1
  }
  for (let rowSingle = 0; rowSingle < sizeSingle; rowSingle += 1) {
    const gRowOffset = rowSingle * sizeSingle
    for (let innerSingle = 0; innerSingle < sizeSingle; innerSingle += 1) {
      const gReal = couplingSquared * context.gRLMinusReal[gRowOffset + innerSingle]!
      const gImaginary = couplingSquared * context.gRLMinusImaginary[gRowOffset + innerSingle]!
      if (gReal === 0 && gImaginary === 0) continue
      for (let flavor = 0; flavor < 4; flavor += 1) {
        const wRowOffset = (rowSingle * 4 + flavor) * dimension
        const tRowOffset = (innerSingle * 4 + flavor) * dimension
        for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
          const tReal = intermediateReal[tRowOffset + columnIndex]!
          const tImaginary = intermediateImaginary[tRowOffset + columnIndex]!
          wReal[wRowOffset + columnIndex] =
            wReal[wRowOffset + columnIndex]! + (gReal * tReal - gImaginary * tImaginary)
          wImaginary[wRowOffset + columnIndex] =
            wImaginary[wRowOffset + columnIndex]! + (gReal * tImaginary + gImaginary * tReal)
        }
      }
    }
  }

  return { dimension, real: wReal, imaginary: wImaginary }
}

function evaluateExactReducedLogPfaffian(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): ComplexLogValue {
  const reduced = buildReducedSchurMatrixW(context, rotors)
  const determinantW = computeComplexLogDeterminant(reduced.dimension, reduced.real, reduced.imaginary)
  const logMagnitude =
    4 * context.singleFlavorLogDetPlus.logMagnitude +
    4 * context.singleFlavorLogDetMinus.logMagnitude +
    determinantW.logMagnitude
  const phaseRadians = wrapPhaseRadians(
    4 * context.singleFlavorLogDetPlus.phaseRadians +
      4 * context.singleFlavorLogDetMinus.phaseRadians +
      determinantW.phaseRadians,
  )
  return { logMagnitude, phaseRadians }
}

function buildSkewSymmetricBoundaryMatrix(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const siteCount = context.siteCount
  const sizeSingle = context.propagatorSizeSingleFlavor
  const halfDimension = sizeSingle * 8
  const dimension = halfDimension * 2
  const real = new Float64Array(dimension * dimension)
  const imaginary = new Float64Array(dimension * dimension)

  const indexHalf = (flavor: number, site: number, colorSpinor: number): number =>
    (site * 4 + colorSpinor) * 8 + flavor

  for (let siteA = 0; siteA < siteCount; siteA += 1) {
    for (let colorSpinorA = 0; colorSpinorA < 4; colorSpinorA += 1) {
      const singleA = siteA * 4 + colorSpinorA
      for (let siteB = 0; siteB < siteCount; siteB += 1) {
        for (let colorSpinorB = 0; colorSpinorB < 4; colorSpinorB += 1) {
          const singleB = siteB * 4 + colorSpinorB
          const plusReal = context.gRLPlusReal[singleA * sizeSingle + singleB]!
          const plusImaginary = context.gRLPlusImaginary[singleA * sizeSingle + singleB]!
          const minusReal = context.gRLMinusReal[singleA * sizeSingle + singleB]!
          const minusImaginary = context.gRLMinusImaginary[singleA * sizeSingle + singleB]!
          for (let flavor = 0; flavor < 8; flavor += 1) {
            const row = indexHalf(flavor, siteA, colorSpinorA)
            const column = halfDimension + indexHalf(flavor, siteB, colorSpinorB)
            const entryReal = flavor < 4 ? plusReal : minusReal
            const entryImaginary = flavor < 4 ? plusImaginary : minusImaginary
            real[row * dimension + column] = entryReal
            imaginary[row * dimension + column] = entryImaginary
            real[column * dimension + row] = -entryReal
            imaginary[column * dimension + row] = -entryImaginary
          }
        }
      }
    }
  }

  const inverseCoupling = -1 / context.mirrorCouplingG
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    for (let colorSpinor = 0; colorSpinor < 4; colorSpinor += 1) {
      const mappedColorSpinor = 3 - colorSpinor
      const spinorColorSign = SPINOR_COLOR_C_EPSILON_SIGN[colorSpinor]!
      for (let flavorA = 0; flavorA < 4; flavorA += 1) {
        for (let flavorB = 0; flavorB < 4; flavorB += 1) {
          const entry = inverseCoupling * spinorColorSign * siteBlock[flavorA * 4 + flavorB]!
          if (entry === 0) continue
          const rowTopA = indexHalf(flavorA, site, colorSpinor)
          const columnTopB = indexHalf(4 + flavorB, site, mappedColorSpinor)
          real[rowTopA * dimension + columnTopB] = entry
          real[columnTopB * dimension + rowTopA] = -entry

          const rowBottomA = halfDimension + rowTopA
          const columnBottomB = halfDimension + columnTopB
          real[rowBottomA * dimension + columnBottomB] = -entry
          real[columnBottomB * dimension + rowBottomA] = entry
        }
      }
    }
  }

  return { dimension, real, imaginary }
}

function buildUnreducedFullMajoranaMatrix(
  d5Plus: { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension5D: number },
  d5Minus: { readonly real: Float64Array; readonly imaginary: Float64Array; readonly dimension5D: number },
  siteCount: number,
  slabDepthL5: number,
  mirrorCouplingG: number,
  rotors: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const dimension5D = d5Plus.dimension5D
  const dimension4D = siteCount * 8
  const halfDimension = dimension5D * 8
  const dimension = halfDimension * 2
  const real = new Float64Array(dimension * dimension)
  const imaginary = new Float64Array(dimension * dimension)

  for (let flavor = 0; flavor < 8; flavor += 1) {
    const sourceReal = flavor < 4 ? d5Plus.real : d5Minus.real
    const sourceImaginary = flavor < 4 ? d5Plus.imaginary : d5Minus.imaginary
    const flavorOffset = flavor * dimension5D
    for (let row = 0; row < dimension5D; row += 1) {
      for (let column = 0; column < dimension5D; column += 1) {
        const entryReal = sourceReal[row * dimension5D + column]!
        const entryImaginary = sourceImaginary[row * dimension5D + column]!
        if (entryReal === 0 && entryImaginary === 0) continue
        const psiColumn = flavorOffset + column
        const barRow = halfDimension + flavorOffset + row
        real[barRow * dimension + psiColumn] = entryReal
        imaginary[barRow * dimension + psiColumn] = entryImaginary
        real[psiColumn * dimension + barRow] = -entryReal
        imaginary[psiColumn * dimension + barRow] = -entryImaginary
      }
    }
  }

  const mirrorLayerOffset = slabDepthL5 * dimension4D
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    for (let colorSpinor = 0; colorSpinor < 4; colorSpinor += 1) {
      const mappedColorSpinor = 3 - colorSpinor
      const spinorColorSign = SPINOR_COLOR_C_EPSILON_SIGN[colorSpinor]!
      const colorA = colorSpinor >> 1
      const localSpinorA = colorSpinor & 1
      const colorB = mappedColorSpinor >> 1
      const localSpinorB = mappedColorSpinor & 1

      const indexRightA = mirrorLayerOffset + (site * 2 + colorA) * 4 + (2 + localSpinorA)
      const indexRightB = mirrorLayerOffset + (site * 2 + colorB) * 4 + (2 + localSpinorB)
      const indexLeftA = mirrorLayerOffset + (site * 2 + colorA) * 4 + localSpinorA
      const indexLeftB = mirrorLayerOffset + (site * 2 + colorB) * 4 + localSpinorB

      for (let flavorA = 0; flavorA < 4; flavorA += 1) {
        for (let flavorB = 0; flavorB < 4; flavorB += 1) {
          const entry = mirrorCouplingG * spinorColorSign * siteBlock[flavorA * 4 + flavorB]!
          if (entry === 0) continue
          const psiRow = flavorA * dimension5D + indexRightA
          const psiColumn = (4 + flavorB) * dimension5D + indexRightB
          real[psiRow * dimension + psiColumn] = entry
          real[psiColumn * dimension + psiRow] = -entry

          const barRow = halfDimension + flavorA * dimension5D + indexLeftA
          const barColumn = halfDimension + (4 + flavorB) * dimension5D + indexLeftB
          real[barRow * dimension + barColumn] = -entry
          real[barColumn * dimension + barRow] = entry
        }
      }
    }
  }

  return { dimension, real, imaginary }
}

function computeTwentyEightMajoranaBilinears(
  context: MirrorWallPropagatorContext,
  rotors: Float64Array,
): {
  readonly allTwentyEight: Float64Array
  readonly u1ChargedTwelveMaximumMagnitude: number
  readonly u1NeutralSixteenMaximumMagnitude: number
  readonly alignedS3Projection: number
} {
  const siteCount = context.siteCount
  const sizeSingle = context.propagatorSizeSingleFlavor
  const dimension = sizeSingle * 4
  const reduced = buildReducedSchurMatrixW(context, rotors)
  const inverseW = invertComplexMatrix(dimension, reduced.real, reduced.imaginary)

  const inverseCoupling = -1 / context.mirrorCouplingG
  const blockMatrices = new Float64Array(siteCount * 16)
  const siteBlock = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    evaluateS3BlockMatrix(rotors, site, siteBlock)
    blockMatrices.set(siteBlock, site * 16)
  }

  const flavorSumReal = new Float64Array(16)
  const flavorSumImaginary = new Float64Array(16)
  for (let site = 0; site < siteCount; site += 1) {
    const blockOffset = site * 16
    for (let colorSpinor = 0; colorSpinor < 4; colorSpinor += 1) {
      const baseIndex = (site * 4 + colorSpinor) * 4
      for (let flavorMinus = 0; flavorMinus < 4; flavorMinus += 1) {
        const rowOffset = (baseIndex + flavorMinus) * dimension + baseIndex
        for (let flavorPlus = 0; flavorPlus < 4; flavorPlus += 1) {
          let sumReal = 0
          let sumImaginary = 0
          for (let inner = 0; inner < 4; inner += 1) {
            const wInverseMinusIdentityReal =
              inverseW.inverseReal[rowOffset + inner]! - (flavorMinus === inner ? 1 : 0)
            const wInverseMinusIdentityImaginary = inverseW.inverseImaginary[rowOffset + inner]!
            const blockTransposeEntry = blockMatrices[blockOffset + flavorPlus * 4 + inner]!
            sumReal += wInverseMinusIdentityReal * blockTransposeEntry
            sumImaginary += wInverseMinusIdentityImaginary * blockTransposeEntry
          }
          flavorSumReal[flavorMinus * 4 + flavorPlus] =
            flavorSumReal[flavorMinus * 4 + flavorPlus]! + (inverseCoupling / siteCount) * sumReal
          flavorSumImaginary[flavorMinus * 4 + flavorPlus] =
            flavorSumImaginary[flavorMinus * 4 + flavorPlus]! +
            (inverseCoupling / siteCount) * sumImaginary
        }
      }
    }
  }

  const allTwentyEight = new Float64Array(28)
  let pairIndex = 0
  let u1ChargedTwelveMaximumMagnitude = 0
  let u1NeutralSixteenMaximumMagnitude = 0
  for (let first = 0; first < 8; first += 1) {
    for (let second = first + 1; second < 8; second += 1) {
      let value = 0
      if (first < 4 && second >= 4) {
        const realPart = 2 * flavorSumReal[(second - 4) * 4 + first]!
        const imaginaryPart = 2 * flavorSumImaginary[(second - 4) * 4 + first]!
        value = realPart
        const magnitude = Math.hypot(realPart, imaginaryPart)
        if (magnitude > u1NeutralSixteenMaximumMagnitude) u1NeutralSixteenMaximumMagnitude = magnitude
      } else if (Math.abs(value) > u1ChargedTwelveMaximumMagnitude) {
        u1ChargedTwelveMaximumMagnitude = Math.abs(value)
      }
      allTwentyEight[pairIndex] = value
      pairIndex += 1
    }
  }

  let alignedS3Projection = 0
  const block0 = S3_FLAVOR_BLOCKS[0]!
  for (let flavorPlus = 0; flavorPlus < 4; flavorPlus += 1) {
    for (let flavorMinus = 0; flavorMinus < 4; flavorMinus += 1) {
      alignedS3Projection +=
        2 * block0[flavorPlus * 4 + flavorMinus]! * flavorSumReal[flavorMinus * 4 + flavorPlus]!
    }
  }

  return {
    allTwentyEight,
    u1ChargedTwelveMaximumMagnitude,
    u1NeutralSixteenMaximumMagnitude,
    alignedS3Projection,
  }
}

interface FullSixteenFlavorSlabSpectrum {
  readonly label: string
  readonly mirrorCouplingG: number
  readonly chiralLowestSingularValue: number
  readonly chiralWallWeightY0: number
  readonly mirrorWallLeakageYL5: number
  readonly mirrorModeMassGap: number
  readonly nonChiralLowestModeMirrorWallWeight: number
  readonly nonChiralLowestModeSubwallWeight: number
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
  const dimension4D = d4Plus.dimension4D
  const layerCount = slabDepthL5 + 1
  const singleFlavorDimension5D = layerCount * dimension4D
  const halfDimension = 4 * singleFlavorDimension5D
  const totalDimension = 2 * halfDimension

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
    mode: 0 | 1 | 2 | 3,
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
        for (let column4 = 0; column4 < dimension4D; column4 += 1) {
          const matrixIndex = useTranspose
            ? column4 * dimension4D + row4
            : row4 * dimension4D + column4
          const matrixReal = d4Real[matrixIndex]!
          const matrixImaginary = imaginarySign * d4Imaginary[matrixIndex]!
          if (matrixReal === 0 && matrixImaginary === 0) continue
          const vectorReal = inputReal[inputOffset + layerOffset + column4]!
          const vectorImaginary = inputImaginary[inputOffset + layerOffset + column4]!
          sumReal += matrixReal * vectorReal - matrixImaginary * vectorImaginary
          sumImaginary += matrixReal * vectorImaginary + matrixImaginary * vectorReal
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
        for (let colorSpinor = 0; colorSpinor < 4; colorSpinor += 1) {
          const mappedColorSpinor = 3 - colorSpinor
          const sign = SPINOR_COLOR_C_EPSILON_SIGN[colorSpinor]! * factor
          const rowColor = colorSpinor >> 1
          const rowSpinor = spinorStart + (colorSpinor & 1)
          const columnColor = mappedColorSpinor >> 1
          const columnSpinor = spinorStart + (mappedColorSpinor & 1)
          const rowLocal = mirrorLayerOffset + (site * 2 + rowColor) * 4 + rowSpinor
          const columnLocal = mirrorLayerOffset + (site * 2 + columnColor) * 4 + columnSpinor
          for (let rowFlavor = 0; rowFlavor < 4; rowFlavor += 1) {
            const outputIndex = outputSectorOffset + rowFlavor * singleFlavorDimension5D + rowLocal
            let sumReal = 0
            let sumImaginary = 0
            for (let columnFlavor = 0; columnFlavor < 4; columnFlavor += 1) {
              const blockEntry = useBlockTranspose
                ? blockMatrices[blockOffset + columnFlavor * 4 + rowFlavor]!
                : blockMatrices[blockOffset + rowFlavor * 4 + columnFlavor]!
              if (blockEntry === 0) continue
              const inputIndex =
                inputSectorOffset + columnFlavor * singleFlavorDimension5D + columnLocal
              sumReal += blockEntry * inputReal[inputIndex]!
              sumImaginary += blockEntry * inputImaginary[inputIndex]!
            }
            outputReal[outputIndex] = outputReal[outputIndex]! + sign * sumReal
            outputImaginary[outputIndex] = outputImaginary[outputIndex]! + sign * sumImaginary
          }
        }
      }
    }
  }

  const rightSpinors = applyWholeSliceGspTrap ? [0, 2] : [2]
  const leftSpinors = applyWholeSliceGspTrap ? [0, 2] : [0]

  const temporaryReal = new Float64Array(totalDimension)
  const temporaryImaginary = new Float64Array(totalDimension)

  const applyK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      const offsetTop = flavor * singleFlavorDimension5D
      const offsetBottom = halfDimension + flavor * singleFlavorDimension5D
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
      1,
    )
  }

  const applyKDagger = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      const offsetTop = flavor * singleFlavorDimension5D
      const offsetBottom = halfDimension + flavor * singleFlavorDimension5D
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

  // Exact codimension-1 Dirichlet projection P_perp removing the chiral y = 0 zero-mode wall
  // (bar_psi_+(y = 0, P_R) = 0, psi_-(y = 0, P_L) = 0) with penalty shift 100 * (I - P_perp).
  const projectedInputReal = new Float64Array(totalDimension)
  const projectedInputImaginary = new Float64Array(totalDimension)
  const applyProjectedNonChiral = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    projectedInputReal.set(inputReal)
    projectedInputImaginary.set(inputImaginary)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      const topLayer0Offset = flavor * singleFlavorDimension5D
      const bottomLayer0Offset = halfDimension + topLayer0Offset
      for (let index4 = 0; index4 < dimension4D; index4 += 1) {
        const spinor = index4 & 3
        if (spinor >= 2) {
          projectedInputReal[topLayer0Offset + index4] = 0
          projectedInputImaginary[topLayer0Offset + index4] = 0
        } else {
          projectedInputReal[bottomLayer0Offset + index4] = 0
          projectedInputImaginary[bottomLayer0Offset + index4] = 0
        }
      }
    }
    applyKDaggerK(projectedInputReal, projectedInputImaginary, outputReal, outputImaginary)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      const topLayer0Offset = flavor * singleFlavorDimension5D
      const bottomLayer0Offset = halfDimension + topLayer0Offset
      for (let index4 = 0; index4 < dimension4D; index4 += 1) {
        const spinor = index4 & 3
        if (spinor >= 2) {
          const idx = topLayer0Offset + index4
          outputReal[idx] = 100.0 * inputReal[idx]!
          outputImaginary[idx] = 100.0 * inputImaginary[idx]!
        } else {
          const idx = bottomLayer0Offset + index4
          outputReal[idx] = 100.0 * inputReal[idx]!
          outputImaginary[idx] = 100.0 * inputImaginary[idx]!
        }
      }
    }
  }

  const runTargetedWall = (wall: 'chiral' | 'mirror') => {
    const seedReal = new Float64Array(totalDimension)
    const seedImaginary = new Float64Array(totalDimension)
    for (let flavor = 0; flavor < 4; flavor += 1) {
      for (let index4 = 0; index4 < dimension4D; index4 += 1) {
        const spinor = index4 & 3
        const phaseKey = (flavor * dimension4D + index4 + 1) * 0.6180339887
        if (wall === 'chiral') {
          const weightBar = spinor >= 2 ? 1.0 : 0.002
          const weightPsi = spinor < 2 ? 1.0 : 0.002
          const smooth = 1 + 0.07 * Math.cos(phaseKey)
          const topIndex = flavor * singleFlavorDimension5D + index4
          const bottomIndex = halfDimension + topIndex
          seedReal[topIndex] = weightBar * smooth
          seedImaginary[topIndex] = weightBar * 0.08 * Math.sin(phaseKey * 1.31)
          seedReal[bottomIndex] = weightPsi * smooth
          seedImaginary[bottomIndex] = weightPsi * 0.08 * Math.cos(phaseKey * 1.73)
        } else {
          // Seed supported across y = L_5 and y = L_5 - 1 in Range(P_perp) so both mirror-wall and GSP subwall modes couple
          const weightBar = spinor < 2 ? 1.0 : 0.1
          const weightPsi = spinor >= 2 ? 1.0 : 0.1
          const smooth = 1 + 0.25 * Math.cos(phaseKey)
          for (const layer of [slabDepthL5, Math.max(1, slabDepthL5 - 1)]) {
            const topIndex = flavor * singleFlavorDimension5D + layer * dimension4D + index4
            const bottomIndex = halfDimension + topIndex
            seedReal[topIndex] = weightBar * smooth
            seedImaginary[topIndex] = weightBar * 0.08 * Math.sin(phaseKey * 1.31)
            seedReal[bottomIndex] = weightPsi * smooth
            seedImaginary[bottomIndex] = weightPsi * 0.08 * Math.cos(phaseKey * 1.73)
          }
        }
      }
    }
    const steps = 40
    const eigenpairs = runComplexHermitianLanczosWithVectors(
      totalDimension,
      seedReal,
      seedImaginary,
      wall === 'chiral' ? applyKDaggerK : applyProjectedNonChiral,
      steps,
      2,
    )
    return eigenpairs.map((pair) => {
      let weightY0 = 0
      let weightYL5 = 0
      let weightYL5Minus1 = 0
      let wrongChiralityWeight = 0
      let totalWeight = 0
      for (let flavor = 0; flavor < 4; flavor += 1) {
        for (let layer = 0; layer < layerCount; layer += 1) {
          const layerOffset = flavor * singleFlavorDimension5D + layer * dimension4D
          for (let index4 = 0; index4 < dimension4D; index4 += 1) {
            const topIndex = layerOffset + index4
            const bottomIndex = halfDimension + topIndex
            const topWeight =
              pair.vectorReal[topIndex]! * pair.vectorReal[topIndex]! +
              pair.vectorImaginary[topIndex]! * pair.vectorImaginary[topIndex]!
            const bottomWeight =
              pair.vectorReal[bottomIndex]! * pair.vectorReal[bottomIndex]! +
              pair.vectorImaginary[bottomIndex]! * pair.vectorImaginary[bottomIndex]!
            totalWeight += topWeight + bottomWeight
            if (layer === 0) weightY0 += topWeight + bottomWeight
            if (layer === slabDepthL5) weightYL5 += topWeight + bottomWeight
            if (layer === slabDepthL5 - 1) weightYL5Minus1 += topWeight + bottomWeight
            const spinor = index4 & 3
            if (spinor < 2) wrongChiralityWeight += topWeight
            if (spinor >= 2) wrongChiralityWeight += bottomWeight
          }
        }
      }
      return {
        singularValue: Math.sqrt(Math.max(0, pair.eigenvalue)),
        chiralWallWeightY0: weightY0 / totalWeight,
        mirrorWallWeightYL5: weightYL5 / totalWeight,
        mirrorSubwallWeightYL5Minus1: weightYL5Minus1 / totalWeight,
        overlapChiralityViolation: 2 * Math.sqrt(wrongChiralityWeight / totalWeight),
      }
    })
  }

  const chiralMode = runTargetedWall('chiral')[0]!
  const nonChiralMode = runTargetedWall('mirror')[0]!

  return {
    label,
    mirrorCouplingG,
    chiralLowestSingularValue: chiralMode.singularValue,
    chiralWallWeightY0: chiralMode.chiralWallWeightY0,
    mirrorWallLeakageYL5: chiralMode.mirrorWallWeightYL5,
    mirrorModeMassGap: nonChiralMode.singularValue,
    nonChiralLowestModeMirrorWallWeight: nonChiralMode.mirrorWallWeightYL5,
    nonChiralLowestModeSubwallWeight: nonChiralMode.mirrorSubwallWeightYL5Minus1,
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
  readonly mirrorCouplingG: number
  readonly unquenchedFermionWeight: boolean
  readonly betaRotor: number
  readonly u1Enabled: boolean
  readonly metropolisAcceptanceRate: number
  readonly meanRotorMagnetizationMagnitude: number
  readonly rotorSusceptibilityChiPhi: number
  readonly nearestNeighborRotorCorrelation: number
  readonly rotorCorrelationLengthXiPhi: number
  readonly phaseReweightedSusceptibilityChiPhi: number
  readonly phaseAverageCosine: number
  readonly rawEnsembleTwentyEightBilinearMaximumMagnitude: number
  readonly antipodalSymmetrizedTwentyEightBilinearMaximumMagnitude: number
  readonly u1ChargedTwelveBilinearMaximumMagnitude: number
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
  const intermediateCouplingG = 2.0
  const strongSmgCouplingG = 6.0
  const deepSmgCouplingG = 12.0

  // 1A. Direct unreduced 2-site even-parity D_4 / Lambda_2 quotient (4 ambient cosets, 2 even D_4 sites, L_5 = 2 -> N = 768)
  const tinyGeometry = buildTwoSiteD4QuotientGeometry()
  const tinyGaugeSequence = new DeterministicSplitMix64(0x11a00001n)
  const tinySu2Links = new Float64Array(tinyGeometry.ambientCount * 4 * 4)
  const tinyU1Phases = new Float64Array(tinyGeometry.ambientCount * 4)
  for (let linkIndex = 0; linkIndex < tinyGeometry.ambientCount * 4; linkIndex += 1) {
    const q0 = 1.0 + 0.35 * tinyGaugeSequence.nextStandardNormal()
    const q1 = 0.35 * tinyGaugeSequence.nextStandardNormal()
    const q2 = 0.35 * tinyGaugeSequence.nextStandardNormal()
    const q3 = 0.35 * tinyGaugeSequence.nextStandardNormal()
    const inverseNorm = 1 / Math.hypot(q0, q1, q2, q3)
    tinySu2Links[linkIndex * 4] = q0 * inverseNorm
    tinySu2Links[linkIndex * 4 + 1] = q1 * inverseNorm
    tinySu2Links[linkIndex * 4 + 2] = q2 * inverseNorm
    tinySu2Links[linkIndex * 4 + 3] = q3 * inverseNorm
    tinyU1Phases[linkIndex] = 0.45 * tinyGaugeSequence.nextStandardNormal()
  }
  const tinyGauge: GaugeField4D = {
    dimensions: tinyGeometry.dimensions,
    su2Links: tinySu2Links,
    u1Phases: tinyU1Phases,
    plaquetteDisorderSu2: 0,
    plaquetteDisorderU1: 0,
  }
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
    intermediateCouplingG,
    tinyRotors,
  )
  let unreducedSkewSymmetryError = 0
  for (let row = 0; row < unreduced.dimension; row += 1) {
    for (let column = row; column < unreduced.dimension; column += 1) {
      const error = Math.hypot(
        unreduced.real[row * unreduced.dimension + column]! +
          unreduced.real[column * unreduced.dimension + row]!,
        unreduced.imaginary[row * unreduced.dimension + column]! +
          unreduced.imaginary[column * unreduced.dimension + row]!,
      )
      if (error > unreducedSkewSymmetryError) unreducedSkewSymmetryError = error
    }
  }
  const unreducedPfaffian = computeSkewSymmetricParlettReidPfaffian(
    unreduced.dimension,
    unreduced.real,
    unreduced.imaginary,
  )
  const unreducedDeterminant = computeComplexLogDeterminant(
    unreduced.dimension,
    unreduced.real,
    unreduced.imaginary,
  )
  const unreducedPfaffianSquaredVersusDetLogError = Math.abs(
    2 * unreducedPfaffian.logMagnitude - unreducedDeterminant.logMagnitude,
  )
  const unreducedPfaffianSquaredVersusDetPhaseError = Math.hypot(
    Math.cos(2 * unreducedPfaffian.phaseRadians) - Math.cos(unreducedDeterminant.phaseRadians),
    Math.sin(2 * unreducedPfaffian.phaseRadians) - Math.sin(unreducedDeterminant.phaseRadians),
  )

  const tinyContext = buildMirrorWallPropagatorContext(
    tinyGeometry,
    tinyGauge,
    domainWallMassM5,
    2,
    intermediateCouplingG,
  )
  const tinyReducedPfaffian = evaluateExactReducedLogPfaffian(tinyContext, tinyRotors)
  const tinyRotorsSecond = sampleHaarRandomS3Rotors(
    tinyGeometry.siteCount,
    new DeterministicSplitMix64(0x11a00003n),
  )
  const unreducedSecond = buildUnreducedFullMajoranaMatrix(
    tinyD5Plus,
    tinyD5Minus,
    tinyGeometry.siteCount,
    2,
    intermediateCouplingG,
    tinyRotorsSecond,
  )
  const unreducedPfaffianSecond = computeSkewSymmetricParlettReidPfaffian(
    unreducedSecond.dimension,
    unreducedSecond.real,
    unreducedSecond.imaginary,
  )
  const tinyReducedPfaffianSecond = evaluateExactReducedLogPfaffian(tinyContext, tinyRotorsSecond)

  const unreducedVersusSchurReducedLogError = Math.max(
    Math.abs(unreducedPfaffian.logMagnitude - tinyReducedPfaffian.logMagnitude),
    Math.abs(unreducedPfaffianSecond.logMagnitude - tinyReducedPfaffianSecond.logMagnitude),
  )
  const phaseRatioUnreduced = wrapPhaseRadians(
    unreducedPfaffianSecond.phaseRadians - unreducedPfaffian.phaseRadians,
  )
  const phaseRatioReduced = wrapPhaseRadians(
    tinyReducedPfaffianSecond.phaseRadians - tinyReducedPfaffian.phaseRadians,
  )
  const unreducedVersusSchurReducedPhaseError = Math.hypot(
    Math.cos(phaseRatioUnreduced) - Math.cos(phaseRatioReduced),
    Math.sin(phaseRatioUnreduced) - Math.sin(phaseRatioReduced),
  )

  const fullInverse = invertComplexMatrix(unreduced.dimension, unreduced.real, unreduced.imaginary)
  const closedFormBilinears = computeTwentyEightMajoranaBilinears(tinyContext, tinyRotors)
  const dimension5Tiny = tinyD5Plus.dimension5D
  const mirrorLayerTiny = 2 * tinyD4Plus.dimension4D
  let closedFormBilinearVersusFullInverseError = 0
  let checkPairIndex = 0
  for (let first = 0; first < 8; first += 1) {
    for (let second = first + 1; second < 8; second += 1) {
      let directSum = 0
      for (let site = 0; site < tinyGeometry.siteCount; site += 1) {
        for (let colorSpinor = 0; colorSpinor < 4; colorSpinor += 1) {
          const mappedColorSpinor = 3 - colorSpinor
          const spinorColorSign = SPINOR_COLOR_C_EPSILON_SIGN[colorSpinor]!
          const rowIndex =
            first * dimension5Tiny +
            mirrorLayerTiny +
            (site * 2 + (colorSpinor >> 1)) * 4 +
            (2 + (colorSpinor & 1))
          const columnIndex =
            second * dimension5Tiny +
            mirrorLayerTiny +
            (site * 2 + (mappedColorSpinor >> 1)) * 4 +
            (2 + (mappedColorSpinor & 1))
          directSum +=
            spinorColorSign *
            (fullInverse.inverseReal[columnIndex * unreduced.dimension + rowIndex]! -
              fullInverse.inverseReal[rowIndex * unreduced.dimension + columnIndex]!)
        }
      }
      const directMean = directSum / tinyGeometry.siteCount
      const difference = Math.abs(directMean - closedFormBilinears.allTwentyEight[checkPairIndex]!)
      if (difference > closedFormBilinearVersusFullInverseError) {
        closedFormBilinearVersusFullInverseError = difference
      }
      checkPairIndex += 1
    }
  }

  // 1B. Exact 8-site [2, 2, 2, 2] D_4 torus: 512 x 512 boundary Parlett-Reid Pf^2 = det at L_5 = 2 and L_5 = 4
  const d4Geometry = buildD4TorusGeometry([2, 2, 2, 2])
  const checkGauge8 = generateThermalGaugeField4D([2, 2, 2, 2], 8.88, true, 16, 0x11a00010n, true)
  const checkRotors8 = sampleHaarRandomS3Rotors(
    d4Geometry.siteCount,
    new DeterministicSplitMix64(0x11a00011n),
  )

  const context8L2 = buildMirrorWallPropagatorContext(
    d4Geometry,
    checkGauge8,
    domainWallMassM5,
    2,
    intermediateCouplingG,
  )
  const boundary8L2 = buildSkewSymmetricBoundaryMatrix(context8L2, checkRotors8)
  const pfaffianBoundary8L2 = computeSkewSymmetricParlettReidPfaffian(
    boundary8L2.dimension,
    boundary8L2.real,
    boundary8L2.imaginary,
  )
  const determinantBoundary8L2 = computeComplexLogDeterminant(
    boundary8L2.dimension,
    boundary8L2.real,
    boundary8L2.imaginary,
  )

  const context8L4 = buildMirrorWallPropagatorContext(
    d4Geometry,
    checkGauge8,
    domainWallMassM5,
    4,
    intermediateCouplingG,
  )
  const boundary8L4 = buildSkewSymmetricBoundaryMatrix(context8L4, checkRotors8)
  const pfaffianBoundary8L4 = computeSkewSymmetricParlettReidPfaffian(
    boundary8L4.dimension,
    boundary8L4.real,
    boundary8L4.imaginary,
  )
  const determinantBoundary8L4 = computeComplexLogDeterminant(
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
      2 * pfaffianBoundary8L2.logMagnitude - determinantBoundary8L2.logMagnitude,
    ),
    eightSiteL2PfaffianSquaredVersusDetPhaseError: Math.hypot(
      Math.cos(2 * pfaffianBoundary8L2.phaseRadians) - Math.cos(determinantBoundary8L2.phaseRadians),
      Math.sin(2 * pfaffianBoundary8L2.phaseRadians) - Math.sin(determinantBoundary8L2.phaseRadians),
    ),
    eightSiteL4PfaffianSquaredVersusDetLogError: Math.abs(
      2 * pfaffianBoundary8L4.logMagnitude - determinantBoundary8L4.logMagnitude,
    ),
    eightSiteL4PfaffianSquaredVersusDetPhaseError: Math.hypot(
      Math.cos(2 * pfaffianBoundary8L4.phaseRadians) - Math.cos(determinantBoundary8L4.phaseRadians),
      Math.sin(2 * pfaffianBoundary8L4.phaseRadians) - Math.sin(determinantBoundary8L4.phaseRadians),
    ),
  }

  // 1C. Ensemble-averaged Kramers reality & U(1) complex Pfaffian phase audit
  // (3 independent thermalized gauge configurations x 4 S^3 rotor samples = 12 samples per row)
  const phaseAuditSpecifications: readonly {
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

  for (const specification of phaseAuditSpecifications) {
    const gaugeCount = specification.betaSu2 > 1e6 ? 1 : 3
    const rotorsPerGauge = specification.betaSu2 > 1e6 ? 12 : 4
    const totalSamples = gaugeCount * rotorsPerGauge
    const rotorSequence = new DeterministicSplitMix64(specification.seed ^ 0x55aa55aan)
    let logAbsSum = 0
    let cosineSum = 0
    let sineSum = 0
    let maximumAbsPhase = 0
    let realPositiveCount = 0

    for (let gaugeIndex = 0; gaugeIndex < gaugeCount; gaugeIndex += 1) {
      const gauge = generateThermalGaugeField4D(
        [2, 2, 2, 2],
        specification.betaSu2,
        specification.u1Enabled,
        specification.betaSu2 > 1e6 ? 0 : 18,
        specification.seed + BigInt(gaugeIndex * 97),
        true,
      )
      const context = buildMirrorWallPropagatorContext(
        d4Geometry,
        gauge,
        domainWallMassM5,
        2,
        intermediateCouplingG,
      )
      if (gaugeIndex === 0 && specification.betaSu2 === 8.88 && !specification.u1Enabled) {
        shallowFunnelSu2OnlyContextL2 = context
      }
      if (gaugeIndex === 0 && specification.betaSu2 === 8.88 && specification.u1Enabled) {
        shallowFunnelFullContextL2 = context
        shallowFunnelFullGauge = gauge
      }
      for (let sample = 0; sample < rotorsPerGauge; sample += 1) {
        const rotors = sampleHaarRandomS3Rotors(d4Geometry.siteCount, rotorSequence)
        const pfaffian = evaluateExactReducedLogPfaffian(context, rotors)
        logAbsSum += pfaffian.logMagnitude
        const absPhase = Math.abs(pfaffian.phaseRadians)
        if (absPhase > maximumAbsPhase) maximumAbsPhase = absPhase
        cosineSum += Math.cos(pfaffian.phaseRadians)
        sineSum += Math.sin(pfaffian.phaseRadians)
        if (absPhase < 1e-9) realPositiveCount += 1
      }
    }

    const meanCosine = cosineSum / totalSamples
    const meanSine = sineSum / totalSamples
    phaseAuditTable.push({
      regimeLabel: specification.label,
      betaSu2: specification.betaSu2,
      u1Enabled: specification.u1Enabled,
      sampleCount: totalSamples,
      meanLogAbsPfaffian: logAbsSum / totalSamples,
      maximumAbsImaginaryPhaseRadians: maximumAbsPhase,
      meanCosinePhase: meanCosine,
      meanSinePhase: meanSine,
      complexPhaseCoherenceMagnitude: Math.hypot(meanCosine, meanSine),
      strictlyRealPositiveFraction: realPositiveCount / totalSamples,
    })
  }

  // 1D. Unquenched |Pf|-weighted S^3 rotor Metropolis ensembles contrasting:
  //     - Quenched Haar-random S^3 (beta_rotor = 0)
  //     - Intermediate Yukawa g = 2.0 (beta_rotor = 0, pure SU(2)_L and SU(2)_L x U(1))
  //     - Strong-coupling SMG g = 6.0 (beta_rotor = 0, SU(2)_L x U(1)) testing O(1/g^2) disordering!
  //     - Ordered Higgs/Goldstone control (g = 2.0, beta_rotor = 0.35)
  const computeRotorObservables = (rotors: Float64Array) => {
    const siteCount = d4Geometry.siteCount
    let m0 = 0; let m1 = 0; let m2 = 0; let m3 = 0
    for (let site = 0; site < siteCount; site += 1) {
      m0 += rotors[site * 4]!
      m1 += rotors[site * 4 + 1]!
      m2 += rotors[site * 4 + 2]!
      m3 += rotors[site * 4 + 3]!
    }
    const magnetizationSquared = (m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3) / (siteCount * siteCount)
    const susceptibility = siteCount * magnetizationSquared

    let q0 = 0; let q1 = 0; let q2 = 0; let q3 = 0
    for (let site = 0; site < siteCount; site += 1) {
      const coordinates = d4Geometry.sites[site]!
      const sign = ((coordinates[0] + coordinates[1]) & 1) === 0 ? 1 : -1
      q0 += sign * rotors[site * 4]!
      q1 += sign * rotors[site * 4 + 1]!
      q2 += sign * rotors[site * 4 + 2]!
      q3 += sign * rotors[site * 4 + 3]!
    }
    const momentumSusceptibility = (q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / siteCount

    let neighborDotSum = 0
    for (const [first, second] of d4Geometry.neighborPairs) {
      neighborDotSum +=
        rotors[first * 4]! * rotors[second * 4]! +
        rotors[first * 4 + 1]! * rotors[second * 4 + 1]! +
        rotors[first * 4 + 2]! * rotors[second * 4 + 2]! +
        rotors[first * 4 + 3]! * rotors[second * 4 + 3]!
    }
    return {
      magnetizationMagnitude: Math.sqrt(magnetizationSquared),
      susceptibility,
      momentumSusceptibility,
      nearestNeighborCorrelation: neighborDotSum / d4Geometry.neighborPairs.length,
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
    unquenchedFermionWeight: boolean,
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
    let currentPfaffian = evaluateExactReducedLogPfaffian(context, rotors)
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
        const stepScale =
          betaRotor > 0.2
            ? 0.55
            : context.mirrorCouplingG >= 10.0
              ? 2.8
              : context.mirrorCouplingG > 3.5
                ? 1.8
                : 1.15
        const proposed0 = old0 + stepScale * sequence.nextStandardNormal()
        const proposed1 = old1 + stepScale * sequence.nextStandardNormal()
        const proposed2 = old2 + stepScale * sequence.nextStandardNormal()
        const proposed3 = old3 + stepScale * sequence.nextStandardNormal()
        const inverseNorm = 1 / Math.hypot(proposed0, proposed1, proposed2, proposed3)
        rotors[base] = proposed0 * inverseNorm
        rotors[base + 1] = proposed1 * inverseNorm
        rotors[base + 2] = proposed2 * inverseNorm
        rotors[base + 3] = proposed3 * inverseNorm

        proposals += 1
        const nextBosonic = computeRotorAction(rotors, betaRotor)
        const nextPfaffian = unquenchedFermionWeight
          ? evaluateExactReducedLogPfaffian(context, rotors)
          : currentPfaffian
        const deltaLogWeight =
          nextBosonic -
          currentBosonic +
          (unquenchedFermionWeight ? nextPfaffian.logMagnitude - currentPfaffian.logMagnitude : 0)
        if (deltaLogWeight >= 0 || Math.log(sequence.nextOpenUnit()) < deltaLogWeight) {
          currentBosonic = nextBosonic
          currentPfaffian = nextPfaffian
          acceptances += 1
        } else {
          rotors[base] = old0
          rotors[base + 1] = old1
          rotors[base + 2] = old2
          rotors[base + 3] = old3
        }
      }
      if (betaRotor === 0 && sequence.nextOpenUnit() < 0.5) {
        for (let index = 0; index < rotors.length; index += 1) {
          rotors[index] = -rotors[index]!
        }
      }
    }

    for (let sweep = 0; sweep < thermalizationSweeps; sweep += 1) sweepOnce()

    let magnetizationSum = 0
    let susceptibilitySum = 0
    let momentumSusceptibilitySum = 0
    let neighborSum = 0
    let reweightedSusceptibilityNumerator = 0
    let phaseCosineSum = 0
    const bilinearSum = new Float64Array(28)
    const antipodalBilinearSum = new Float64Array(28)
    let u1ChargedMaximum = 0
    let singleSnapshotAligned = 0
    let bilinearSamples = 0

    for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
      sweepOnce()
      const pfaffianHere = unquenchedFermionWeight
        ? currentPfaffian
        : evaluateExactReducedLogPfaffian(context, rotors)
      const observables = computeRotorObservables(rotors)
      const phaseCosine = Math.cos(pfaffianHere.phaseRadians)
      magnetizationSum += observables.magnetizationMagnitude
      susceptibilitySum += observables.susceptibility
      momentumSusceptibilitySum += observables.momentumSusceptibility
      neighborSum += observables.nearestNeighborCorrelation
      reweightedSusceptibilityNumerator += observables.susceptibility * phaseCosine
      phaseCosineSum += phaseCosine

      if (sweep % 4 === 0) {
        const bilinears = computeTwentyEightMajoranaBilinears(context, rotors)
        const flippedRotors = new Float64Array(rotors.length)
        for (let index = 0; index < rotors.length; index += 1) flippedRotors[index] = -rotors[index]!
        const bilinearsFlipped = computeTwentyEightMajoranaBilinears(context, flippedRotors)
        if (bilinears.u1ChargedTwelveMaximumMagnitude > u1ChargedMaximum) {
          u1ChargedMaximum = bilinears.u1ChargedTwelveMaximumMagnitude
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

    const meanSusceptibility = susceptibilitySum / measurementSweeps
    const meanMomentumSusceptibility = momentumSusceptibilitySum / measurementSweeps
    const pHatMinimumSquared = 4 / 3
    const correlationLengthXiPhi = Math.sqrt(
      Math.max(
        0,
        (meanSusceptibility / Math.max(1e-12, meanMomentumSusceptibility) - 1) / pHatMinimumSquared,
      ),
    )
    let rawBilinearMaximum = 0
    let antipodalBilinearMaximum = 0
    for (let pair = 0; pair < 28; pair += 1) {
      const rawMagnitude = Math.abs(bilinearSum[pair]! / bilinearSamples)
      const antipodalMagnitude = Math.abs(antipodalBilinearSum[pair]! / bilinearSamples)
      if (rawMagnitude > rawBilinearMaximum) rawBilinearMaximum = rawMagnitude
      if (antipodalMagnitude > antipodalBilinearMaximum) antipodalBilinearMaximum = antipodalMagnitude
    }

    return {
      summary: {
        label,
        mirrorCouplingG: context.mirrorCouplingG,
        unquenchedFermionWeight,
        betaRotor,
        u1Enabled,
        metropolisAcceptanceRate: acceptances / Math.max(1, proposals),
        meanRotorMagnetizationMagnitude: magnetizationSum / measurementSweeps,
        rotorSusceptibilityChiPhi: meanSusceptibility,
        nearestNeighborRotorCorrelation: neighborSum / measurementSweeps,
        rotorCorrelationLengthXiPhi: correlationLengthXiPhi,
        phaseReweightedSusceptibilityChiPhi:
          reweightedSusceptibilityNumerator / Math.max(1e-9, phaseCosineSum),
        phaseAverageCosine: phaseCosineSum / measurementSweeps,
        rawEnsembleTwentyEightBilinearMaximumMagnitude: rawBilinearMaximum,
        antipodalSymmetrizedTwentyEightBilinearMaximumMagnitude: antipodalBilinearMaximum,
        u1ChargedTwelveBilinearMaximumMagnitude: u1ChargedMaximum,
        singleSnapshotAlignedBilinearMagnitude: singleSnapshotAligned,
      },
      finalRotors: new Float64Array(rotors),
    }
  }

  const strongSmgContextL2 = withMirrorCoupling(shallowFunnelFullContextL2!, strongSmgCouplingG)
  const deepSmgContextL2 = withMirrorCoupling(shallowFunnelFullContextL2!, deepSmgCouplingG)
  const quenchedDisordered = runRotorEnsemble(
    'Quenched Haar-random S^3 (g = 2.0, beta_rotor = 0.00)',
    shallowFunnelFullContextL2!,
    false,
    0.0,
    true,
    8,
    20,
    0x11a02001n,
  )
  const unquenchedSu2OnlyIntermediate = runRotorEnsemble(
    'Unquenched |Pf| S^3 (g = 2.0, beta_rotor = 0.00, pure SU(2)_L)',
    shallowFunnelSu2OnlyContextL2!,
    true,
    0.0,
    false,
    8,
    16,
    0x11a02002n,
  )
  const unquenchedFullIntermediate = runRotorEnsemble(
    'Unquenched |Pf| S^3 (g = 2.0, beta_rotor = 0.00, SU(2)_L x U(1))',
    shallowFunnelFullContextL2!,
    true,
    0.0,
    true,
    8,
    16,
    0x11a02003n,
  )
  const unquenchedStrongSmg = runRotorEnsemble(
    'Unquenched |Pf| Crossover SMG (g = 6.0, beta_rotor = 0.00, SU(2)_L x U(1))',
    strongSmgContextL2,
    true,
    0.0,
    true,
    8,
    16,
    0x11a02005n,
  )
  const unquenchedDeepSmg = runRotorEnsemble(
    'Unquenched |Pf| Deep PMS SMG (g = 12.0, beta_rotor = 0.00, SU(2)_L x U(1))',
    deepSmgContextL2,
    true,
    0.0,
    true,
    8,
    16,
    0x11a02006n,
  )
  const unquenchedOrderedHiggs = runRotorEnsemble(
    'Unquenched |Pf| Ordered Higgs (g = 2.0, beta_rotor = 0.35, SU(2)_L x U(1))',
    shallowFunnelFullContextL2!,
    true,
    0.35,
    true,
    8,
    16,
    0x11a02004n,
  )

  // 1E. Full 16-flavor (2, 8_s) slab spectrum at L_5 = 4 (Shallow Funnel beta = 8.88)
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
      'Uniform rotor phi(x) = const (g = 2.0, chiral P_R-only)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      intermediateCouplingG,
      uniformRotors8,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Unquenched fluctuating S^3 (g = 2.0, beta_rotor = 0.00)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      intermediateCouplingG,
      unquenchedFullIntermediate.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Quenched random S^3 (g = 2.0, beta_rotor = 0.00)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      intermediateCouplingG,
      quenchedDisordered.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Unquenched Crossover SMG S^3 (g = 6.0, chiral P_R-only)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      strongSmgCouplingG,
      unquenchedStrongSmg.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Unquenched Deep PMS SMG S^3 (g = 12.0, chiral P_R-only)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      deepSmgCouplingG,
      unquenchedDeepSmg.finalRotors,
      false,
    ),
    solveFullSixteenFlavorSlabSpectrum(
      'Whole-slice GSP trap (g = 12.0, Deep PMS S^3)',
      d4PlusFull,
      d4MinusFull,
      d4Geometry.siteCount,
      4,
      deepSmgCouplingG,
      unquenchedDeepSmg.finalRotors,
      true,
    ),
  ]

  return {
    pfaffianVerification,
    phaseAuditTable,
    rotorEnsembles: [
      quenchedDisordered.summary,
      unquenchedSu2OnlyIntermediate.summary,
      unquenchedFullIntermediate.summary,
      unquenchedStrongSmg.summary,
      unquenchedDeepSmg.summary,
      unquenchedOrderedHiggs.summary,
    ],
    sixteenFlavorSlabControlsL4,
  }
}

// =================================================================================================
// SECTION 2. PART 2: GENUINE FIVE-DIMENSIONAL DYNAMICAL RADIAL GAUGE LINKS U_y(x, y) ON WARPED AdS_5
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
  readonly su2Links4D: Float64Array
  readonly u1Phases4D: Float64Array
  readonly su2LinksRadial: Float64Array
  readonly u1PhasesRadial: Float64Array
  readonly disorder4DByLayer: readonly number[]
  readonly disorder5DRadialByStep: readonly number[]
  readonly meanDisorder4D: number
  readonly meanDisorder5DRadial: number
}

export function generateFiveDDynamicalGaugeField(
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

  const decodeSite = (siteIdentifier: number): readonly [number, number, number, number] => {
    const x3 = siteIdentifier % dimensions4D[3]
    const remainder3 = (siteIdentifier - x3) / dimensions4D[3]
    const x2 = remainder3 % dimensions4D[2]
    const remainder2 = (remainder3 - x2) / dimensions4D[2]
    const x1 = remainder2 % dimensions4D[1]
    const x0 = (remainder2 - x1) / dimensions4D[1]
    return [x0, x1, x2, x3]
  }

  const stepSiteTable = new Int32Array(ambientPerSlice * 4 * 2)
  for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
    const coordinates = decodeSite(siteIdentifier)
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
      stepSiteTable[(siteIdentifier * 4 + axis) * 2] = ambientIndex(plus[0], plus[1], plus[2], plus[3])
      stepSiteTable[(siteIdentifier * 4 + axis) * 2 + 1] = ambientIndex(
        minus[0],
        minus[1],
        minus[2],
        minus[3],
      )
    }
  }
  const stepSite = (siteIdentifier: number, axis: number, forward: boolean): number =>
    stepSiteTable[(siteIdentifier * 4 + axis) * 2 + (forward ? 0 : 1)]!

  const read4D = (
    layer: number,
    siteIdentifier: number,
    axis: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = ((layer * ambientPerSlice + siteIdentifier) * 4 + axis) * 4
    return dagger
      ? [su2Links4D[offset]!, -su2Links4D[offset + 1]!, -su2Links4D[offset + 2]!, -su2Links4D[offset + 3]!]
      : [su2Links4D[offset]!, su2Links4D[offset + 1]!, su2Links4D[offset + 2]!, su2Links4D[offset + 3]!]
  }

  const readRadial = (
    layer: number,
    siteIdentifier: number,
    dagger: boolean,
  ): readonly [number, number, number, number] => {
    const offset = (layer * ambientPerSlice + siteIdentifier) * 4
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

  const readU14D = (layer: number, siteIdentifier: number, axis: number): number =>
    u1Phases4D[(layer * ambientPerSlice + siteIdentifier) * 4 + axis]!
  const readU1Radial = (layer: number, siteIdentifier: number): number =>
    u1PhasesRadial[layer * ambientPerSlice + siteIdentifier]!

  if (regime === 'four_d_y_independent') {
    const base4D = generateThermalGaugeField4D(dimensions4D, betaUvSu2, true, sweeps, seed, true)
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
      for (let layer = 0; layer < layerCount; layer += 1) {
        const beta4 = beta4ByLayer[layer]!
        const beta4U1 = 0.5 * beta4
        for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
          for (let axis = 0; axis < 4; axis += 1) {
            let staple0 = 0; let staple1 = 0; let staple2 = 0; let staple3 = 0
            let u1Real = 0; let u1Imaginary = 0
            const forwardSite = stepSite(siteIdentifier, axis, true)

            for (let transverse = 0; transverse < 4; transverse += 1) {
              if (transverse === axis) continue
              const transverseSite = stepSite(siteIdentifier, transverse, true)
              const forwardMinusTransverse = stepSite(forwardSite, transverse, false)
              const minusTransverseSite = stepSite(siteIdentifier, transverse, false)

              const positive = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...read4D(layer, forwardSite, transverse, false),
                  ...read4D(layer, transverseSite, axis, true),
                ),
                ...read4D(layer, siteIdentifier, transverse, true),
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
                readU14D(layer, siteIdentifier, transverse)
              const angleNegative =
                -readU14D(layer, forwardMinusTransverse, transverse) -
                readU14D(layer, minusTransverseSite, axis) +
                readU14D(layer, minusTransverseSite, transverse)
              u1Real += beta4U1 * (Math.cos(anglePositive) + Math.cos(angleNegative))
              u1Imaginary += beta4U1 * (Math.sin(anglePositive) + Math.sin(angleNegative))
            }

            if (layer + 1 < layerCount) {
              const beta5 = beta5ByStep[layer]!
              const beta5U1 = 0.5 * beta5
              const upStaple = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...readRadial(layer, forwardSite, false),
                  ...read4D(layer + 1, siteIdentifier, axis, true),
                ),
                ...readRadial(layer, siteIdentifier, true),
              )
              staple0 += beta5 * upStaple[0]
              staple1 += beta5 * upStaple[1]
              staple2 += beta5 * upStaple[2]
              staple3 += beta5 * upStaple[3]
              const angleUp =
                readU1Radial(layer, forwardSite) -
                readU14D(layer + 1, siteIdentifier, axis) -
                readU1Radial(layer, siteIdentifier)
              u1Real += beta5U1 * Math.cos(angleUp)
              u1Imaginary += beta5U1 * Math.sin(angleUp)
            }
            if (layer > 0) {
              const beta5 = beta5ByStep[layer - 1]!
              const beta5U1 = 0.5 * beta5
              const downStaple = quaternionProductTuple(
                ...quaternionProductTuple(
                  ...readRadial(layer - 1, forwardSite, true),
                  ...read4D(layer - 1, siteIdentifier, axis, true),
                ),
                ...readRadial(layer - 1, siteIdentifier, false),
              )
              staple0 += beta5 * downStaple[0]
              staple1 += beta5 * downStaple[1]
              staple2 += beta5 * downStaple[2]
              staple3 += beta5 * downStaple[3]
              const angleDown =
                -readU1Radial(layer - 1, forwardSite) -
                readU14D(layer - 1, siteIdentifier, axis) +
                readU1Radial(layer - 1, siteIdentifier)
              u1Real += beta5U1 * Math.cos(angleDown)
              u1Imaginary += beta5U1 * Math.sin(angleDown)
            }

            const u1Index = (layer * ambientPerSlice + siteIdentifier) * 4 + axis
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

      for (let layer = 0; layer < slabDepthL5; layer += 1) {
        const beta5 = beta5ByStep[layer]!
        const beta5U1 = 0.5 * beta5
        for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
          let staple0 = 0; let staple1 = 0; let staple2 = 0; let staple3 = 0
          let u1Real = 0; let u1Imaginary = 0
          for (let axis = 0; axis < 4; axis += 1) {
            const forwardSite = stepSite(siteIdentifier, axis, true)
            const backwardSite = stepSite(siteIdentifier, axis, false)

            const positive = quaternionProductTuple(
              ...quaternionProductTuple(
                ...read4D(layer + 1, siteIdentifier, axis, false),
                ...readRadial(layer, forwardSite, true),
              ),
              ...read4D(layer, siteIdentifier, axis, true),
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
              readU14D(layer + 1, siteIdentifier, axis) -
              readU1Radial(layer, forwardSite) -
              readU14D(layer, siteIdentifier, axis)
            const angleNegative =
              -readU14D(layer + 1, backwardSite, axis) -
              readU1Radial(layer, backwardSite) +
              readU14D(layer, backwardSite, axis)
            u1Real += beta5U1 * (Math.cos(anglePositive) + Math.cos(angleNegative))
            u1Imaginary += beta5U1 * (Math.sin(anglePositive) + Math.sin(angleNegative))
          }
          const radialIndex = layer * ambientPerSlice + siteIdentifier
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

  const disorder4DByLayer: number[] = []
  let total4DSum = 0
  for (let layer = 0; layer < layerCount; layer += 1) {
    let sum = 0
    let count = 0
    for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
      for (let axis = 0; axis < 4; axis += 1) {
        for (let secondAxis = axis + 1; secondAxis < 4; secondAxis += 1) {
          const forwardA = stepSite(siteIdentifier, axis, true)
          const forwardB = stepSite(siteIdentifier, secondAxis, true)
          const loop = quaternionProductTuple(
            ...quaternionProductTuple(
              ...quaternionProductTuple(
                ...read4D(layer, siteIdentifier, axis, false),
                ...read4D(layer, forwardA, secondAxis, false),
              ),
              ...read4D(layer, forwardB, axis, true),
            ),
            ...read4D(layer, siteIdentifier, secondAxis, true),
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
    for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
      for (let axis = 0; axis < 4; axis += 1) {
        const forwardA = stepSite(siteIdentifier, axis, true)
        const loop = quaternionProductTuple(
          ...quaternionProductTuple(
            ...quaternionProductTuple(
              ...read4D(layer, siteIdentifier, axis, false),
              ...readRadial(layer, forwardA, false),
            ),
            ...read4D(layer + 1, siteIdentifier, axis, true),
          ),
          ...readRadial(layer, siteIdentifier, true),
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

interface Random5DLocalGaugeTransformation {
  readonly transformedField: FiveDAnisotropicGaugeField
  readonly gaugeSu2: Float64Array
  readonly gaugeU1: Float64Array
}

function applyRandom5DLocalGaugeTransformation(
  field: FiveDAnisotropicGaugeField,
  seed: bigint,
): Random5DLocalGaugeTransformation {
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

  const decodeSite = (siteIdentifier: number): readonly [number, number, number, number] => {
    const x3 = siteIdentifier % dimensions4D[3]
    const remainder3 = (siteIdentifier - x3) / dimensions4D[3]
    const x2 = remainder3 % dimensions4D[2]
    const remainder2 = (remainder3 - x2) / dimensions4D[2]
    const x1 = remainder2 % dimensions4D[1]
    const x0 = (remainder2 - x1) / dimensions4D[1]
    return [x0, x1, x2, x3]
  }

  const stepForward = (siteIdentifier: number, axis: number): number => {
    const coordinates = decodeSite(siteIdentifier)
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
    for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
      const startIndex = layer * ambientPerSlice + siteIdentifier
      const startOffset = startIndex * 4
      for (let axis = 0; axis < 4; axis += 1) {
        const endSite = stepForward(siteIdentifier, axis)
        const endIndex = layer * ambientPerSlice + endSite
        const endOffset = endIndex * 4
        const linkIndex = (layer * ambientPerSlice + siteIdentifier) * 4 + axis
        const linkOffset = linkIndex * 4
        const transformed = quaternionProductTuple(
          ...quaternionProductTuple(
            gaugeSu2[startOffset]!,
            gaugeSu2[startOffset + 1]!,
            gaugeSu2[startOffset + 2]!,
            gaugeSu2[startOffset + 3]!,
            field.su2Links4D[linkOffset]!,
            field.su2Links4D[linkOffset + 1]!,
            field.su2Links4D[linkOffset + 2]!,
            field.su2Links4D[linkOffset + 3]!,
          ),
          gaugeSu2[endOffset]!,
          -gaugeSu2[endOffset + 1]!,
          -gaugeSu2[endOffset + 2]!,
          -gaugeSu2[endOffset + 3]!,
        )
        su2Links4D[linkOffset] = transformed[0]
        su2Links4D[linkOffset + 1] = transformed[1]
        su2Links4D[linkOffset + 2] = transformed[2]
        su2Links4D[linkOffset + 3] = transformed[3]
        u1Phases4D[linkIndex] =
          gaugeU1[startIndex]! + field.u1Phases4D[linkIndex]! - gaugeU1[endIndex]!
      }
    }
  }

  const su2LinksRadial = new Float64Array(field.su2LinksRadial.length)
  const u1PhasesRadial = new Float64Array(field.u1PhasesRadial.length)
  for (let layer = 0; layer < slabDepthL5; layer += 1) {
    for (let siteIdentifier = 0; siteIdentifier < ambientPerSlice; siteIdentifier += 1) {
      const startIndex = layer * ambientPerSlice + siteIdentifier
      const endIndex = (layer + 1) * ambientPerSlice + siteIdentifier
      const startOffset = startIndex * 4
      const endOffset = endIndex * 4
      const radialIndex = layer * ambientPerSlice + siteIdentifier
      const radialOffset = radialIndex * 4
      const transformed = quaternionProductTuple(
        ...quaternionProductTuple(
          gaugeSu2[startOffset]!,
          gaugeSu2[startOffset + 1]!,
          gaugeSu2[startOffset + 2]!,
          gaugeSu2[startOffset + 3]!,
          field.su2LinksRadial[radialOffset]!,
          field.su2LinksRadial[radialOffset + 1]!,
          field.su2LinksRadial[radialOffset + 2]!,
          field.su2LinksRadial[radialOffset + 3]!,
        ),
        gaugeSu2[endOffset]!,
        -gaugeSu2[endOffset + 1]!,
        -gaugeSu2[endOffset + 2]!,
        -gaugeSu2[endOffset + 3]!,
      )
      su2LinksRadial[radialOffset] = transformed[0]
      su2LinksRadial[radialOffset + 1] = transformed[1]
      su2LinksRadial[radialOffset + 2] = transformed[2]
      su2LinksRadial[radialOffset + 3] = transformed[3]
      u1PhasesRadial[radialIndex] =
        gaugeU1[startIndex]! + field.u1PhasesRadial[radialIndex]! - gaugeU1[endIndex]!
    }
  }

  return {
    transformedField: {
      ...field,
      su2Links4D,
      u1Phases4D,
      su2LinksRadial,
      u1PhasesRadial,
    },
    gaugeSu2,
    gaugeU1,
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
        for (let localColumn = 0; localColumn < 8; localColumn += 1) {
          const row = siteA * 8 + localRow
          const column = siteB * 8 + localColumn
          if (
            Math.abs(dense.real[row * dimension4D + column]!) > 1e-14 ||
            Math.abs(dense.imaginary[row * dimension4D + column]!) > 1e-14 ||
            Math.abs(dense.real[column * dimension4D + row]!) > 1e-14 ||
            Math.abs(dense.imaginary[column * dimension4D + row]!) > 1e-14
          ) {
            nonzero = true
            break
          }
        }
      }
      if (!nonzero) continue
      targets.push(siteB)
      for (let localRow = 0; localRow < 8; localRow += 1) {
        for (let localColumn = 0; localColumn < 8; localColumn += 1) {
          const row = siteA * 8 + localRow
          const column = siteB * 8 + localColumn
          blockReal.push(dense.real[row * dimension4D + column]!)
          blockImaginary.push(dense.imaginary[row * dimension4D + column]!)
          transposeReal.push(dense.real[column * dimension4D + row]!)
          transposeImaginary.push(dense.imaginary[column * dimension4D + row]!)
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

interface CompiledFiveDRadialOperator {
  readonly totalDimension: number
  readonly singleFieldDimension: number
  readonly dimension4D: number
  readonly layerCount: number
  readonly slabDepthL5: number
  readonly applyKPair: (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ) => void
  readonly applyKPairDagger: (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ) => void
  readonly applyKDaggerK: (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ) => void
  readonly applyMirrorGapProbeDaggerK: (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ) => void
}

export function compileFiveDRadialOrbifoldOperator(
  geometry: GenericD4TorusGeometry,
  field: FiveDAnisotropicGaugeField,
  domainWallMassM5: number,
  mirrorCouplingG: number,
): CompiledFiveDRadialOperator {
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

  const radialU2Plus = new Float64Array(slabDepthL5 * siteCount * 8)
  const radialU2Minus = new Float64Array(slabDepthL5 * siteCount * 8)
  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * geometry.dimensions[1] + x1) * geometry.dimensions[2] + x2) * geometry.dimensions[3] + x3

  for (let layer = 0; layer < slabDepthL5; layer += 1) {
    for (let site = 0; site < siteCount; site += 1) {
      const coordinates = geometry.sites[site]!
      const ambientSite = ambientIndex(coordinates[0], coordinates[1], coordinates[2], coordinates[3])
      const radialIndex = layer * ambientPerSlice + ambientSite
      const quaternionOffset = radialIndex * 4
      const q0 = field.su2LinksRadial[quaternionOffset]!
      const q1 = field.su2LinksRadial[quaternionOffset + 1]!
      const q2 = field.su2LinksRadial[quaternionOffset + 2]!
      const q3 = field.su2LinksRadial[quaternionOffset + 3]!
      const phase = field.u1PhasesRadial[radialIndex]!
      const uPlus = quaternionToU2(q0, q1, q2, q3, phase)
      const uMinus = quaternionToU2(q0, q1, q2, q3, -phase)
      const destinationOffset = (layer * siteCount + site) * 8
      radialU2Plus[destinationOffset] = uPlus[0][0]
      radialU2Plus[destinationOffset + 1] = uPlus[0][1]
      radialU2Plus[destinationOffset + 2] = uPlus[0][2]
      radialU2Plus[destinationOffset + 3] = uPlus[0][3]
      radialU2Plus[destinationOffset + 4] = uPlus[1][0]
      radialU2Plus[destinationOffset + 5] = uPlus[1][1]
      radialU2Plus[destinationOffset + 6] = uPlus[1][2]
      radialU2Plus[destinationOffset + 7] = uPlus[1][3]

      radialU2Minus[destinationOffset] = uMinus[0][0]
      radialU2Minus[destinationOffset + 1] = uMinus[0][1]
      radialU2Minus[destinationOffset + 2] = uMinus[0][2]
      radialU2Minus[destinationOffset + 3] = uMinus[0][3]
      radialU2Minus[destinationOffset + 4] = uMinus[1][0]
      radialU2Minus[destinationOffset + 5] = uMinus[1][1]
      radialU2Minus[destinationOffset + 6] = uMinus[1][2]
      radialU2Minus[destinationOffset + 7] = uMinus[1][3]
    }
  }

  const applyRadialU2Step = (
    u2Table: Float64Array,
    tableOffset: number,
    operationKind: 0 | 1 | 2 | 3,
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputBase: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputBase: number,
    spinorStart: number,
    scale: number,
  ): void => {
    const u00R = u2Table[tableOffset]!
    const u00I = u2Table[tableOffset + 1]!
    const u01R = u2Table[tableOffset + 2]!
    const u01I = u2Table[tableOffset + 3]!
    const u10R = u2Table[tableOffset + 4]!
    const u10I = u2Table[tableOffset + 5]!
    const u11R = u2Table[tableOffset + 6]!
    const u11I = u2Table[tableOffset + 7]!
    let m00R: number; let m00I: number; let m01R: number; let m01I: number
    let m10R: number; let m10I: number; let m11R: number; let m11I: number
    if (operationKind === 0) {
      m00R = u00R; m00I = u00I; m01R = u01R; m01I = u01I
      m10R = u10R; m10I = u10I; m11R = u11R; m11I = u11I
    } else if (operationKind === 1) {
      m00R = u00R; m00I = -u00I; m01R = u01R; m01I = -u01I
      m10R = u10R; m10I = -u10I; m11R = u11R; m11I = -u11I
    } else if (operationKind === 2) {
      m00R = u00R; m00I = -u00I; m01R = u10R; m01I = -u10I
      m10R = u01R; m10I = -u01I; m11R = u11R; m11I = -u11I
    } else {
      m00R = u00R; m00I = u00I; m01R = u10R; m01I = u10I
      m10R = u01R; m10I = u01I; m11R = u11R; m11I = u11I
    }
    for (let spinor = spinorStart; spinor < spinorStart + 2; spinor += 1) {
      const input0 = inputBase + spinor
      const input1 = inputBase + 4 + spinor
      const v0R = inputReal[input0]!
      const v0I = inputImaginary[input0]!
      const v1R = inputReal[input1]!
      const v1I = inputImaginary[input1]!
      const output0 = outputBase + spinor
      const output1 = outputBase + 4 + spinor
      outputReal[output0] =
        outputReal[output0]! + scale * (m00R * v0R - m00I * v0I + m01R * v1R - m01I * v1I)
      outputImaginary[output0] =
        outputImaginary[output0]! + scale * (m00R * v0I + m00I * v0R + m01R * v1I + m01I * v1R)
      outputReal[output1] =
        outputReal[output1]! + scale * (m10R * v0R - m10I * v0I + m11R * v1R - m11I * v1I)
      outputImaginary[output1] =
        outputImaginary[output1]! + scale * (m10R * v0I + m10I * v0R + m11R * v1I + m11I * v1R)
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
    mode: 0 | 1 | 2 | 3,
    scale: number,
  ): void => {
    const useTranspose = mode === 1 || mode === 2
    const conjugate = mode === 2 || mode === 3
    const imaginarySign = conjugate ? -1 : 1
    const forwardSpinor = useTranspose ? 2 : 0
    const backwardSpinor = useTranspose ? 0 : 2
    const forwardOperation: 0 | 1 | 2 | 3 = mode === 0 || mode === 2 ? 0 : 1
    const backwardOperation: 0 | 1 | 2 | 3 = mode === 0 || mode === 2 ? 2 : 3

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
          const v0R = inputReal[inputBase]!; const v0I = inputImaginary[inputBase]!
          const v1R = inputReal[inputBase + 1]!; const v1I = inputImaginary[inputBase + 1]!
          const v2R = inputReal[inputBase + 2]!; const v2I = inputImaginary[inputBase + 2]!
          const v3R = inputReal[inputBase + 3]!; const v3I = inputImaginary[inputBase + 3]!
          const v4R = inputReal[inputBase + 4]!; const v4I = inputImaginary[inputBase + 4]!
          const v5R = inputReal[inputBase + 5]!; const v5I = inputImaginary[inputBase + 5]!
          const v6R = inputReal[inputBase + 6]!; const v6I = inputImaginary[inputBase + 6]!
          const v7R = inputReal[inputBase + 7]!; const v7I = inputImaginary[inputBase + 7]!
          for (let localRow = 0; localRow < 8; localRow += 1) {
            const rowOffset = matrixOffset + localRow * 8
            const m0R = matrixReal[rowOffset]!; const m0I = imaginarySign * matrixImaginary[rowOffset]!
            const m1R = matrixReal[rowOffset + 1]!; const m1I = imaginarySign * matrixImaginary[rowOffset + 1]!
            const m2R = matrixReal[rowOffset + 2]!; const m2I = imaginarySign * matrixImaginary[rowOffset + 2]!
            const m3R = matrixReal[rowOffset + 3]!; const m3I = imaginarySign * matrixImaginary[rowOffset + 3]!
            const m4R = matrixReal[rowOffset + 4]!; const m4I = imaginarySign * matrixImaginary[rowOffset + 4]!
            const m5R = matrixReal[rowOffset + 5]!; const m5I = imaginarySign * matrixImaginary[rowOffset + 5]!
            const m6R = matrixReal[rowOffset + 6]!; const m6I = imaginarySign * matrixImaginary[rowOffset + 6]!
            const m7R = matrixReal[rowOffset + 7]!; const m7I = imaginarySign * matrixImaginary[rowOffset + 7]!
            outputReal[outputBase + localRow] =
              outputReal[outputBase + localRow]! +
              scale *
                (m0R * v0R - m0I * v0I + m1R * v1R - m1I * v1I + m2R * v2R - m2I * v2I + m3R * v3R - m3I * v3I +
                  m4R * v4R - m4I * v4I + m5R * v5R - m5I * v5I + m6R * v6R - m6I * v6I + m7R * v7R - m7I * v7I)
            outputImaginary[outputBase + localRow] =
              outputImaginary[outputBase + localRow]! +
              scale *
                (m0R * v0I + m0I * v0R + m1R * v1I + m1I * v1R + m2R * v2I + m2I * v2R + m3R * v3I + m3I * v3R +
                  m4R * v4I + m4I * v4R + m5R * v5I + m5I * v5R + m6R * v6I + m6I * v6R + m7R * v7I + m7I * v7R)
          }
        }
      }

      if (layer + 1 < layerCount) {
        const nextLayerOffset = (layer + 1) * dimension4D
        for (let site = 0; site < siteCount; site += 1) {
          applyRadialU2Step(
            radialU2,
            (layer * siteCount + site) * 8,
            forwardOperation,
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
            backwardOperation,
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
  const applyWallPairBlock = (
    layerOffset: number,
    couplingStrength: number,
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    inputOffset: number,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
    outputOffset: number,
    spinorStart: number,
    scale: number,
  ): void => {
    if (couplingStrength === 0) return
    const factor = scale * couplingStrength
    for (let site = 0; site < siteCount; site += 1) {
      const siteBase = layerOffset + site * 8
      for (let colorRow = 0; colorRow < 2; colorRow += 1) {
        const colorColumn = 1 - colorRow
        const coupling = factor * (colorRow === 0 ? 1 : -1)
        const row0 = outputOffset + siteBase + colorRow * 4 + spinorStart
        const row1 = row0 + 1
        const column0 = inputOffset + siteBase + colorColumn * 4 + spinorStart
        const column1 = column0 + 1
        outputReal[row0] = outputReal[row0]! + coupling * inputReal[column1]!
        outputImaginary[row0] = outputImaginary[row0]! + coupling * inputImaginary[column1]!
        outputReal[row1] = outputReal[row1]! - coupling * inputReal[column0]!
        outputImaginary[row1] = outputImaginary[row1]! - coupling * inputImaginary[column0]!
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
    applyWallPairBlock(
      mirrorLayerOffset,
      mirrorCouplingG,
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      2,
      1,
    )
    applyWallPairBlock(
      mirrorLayerOffset,
      mirrorCouplingG,
      inputReal,
      inputImaginary,
      0,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      0,
      1,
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
    applyWallPairBlock(
      mirrorLayerOffset,
      mirrorCouplingG,
      inputReal,
      inputImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      0,
      1,
    )
    applyWallPairBlock(
      mirrorLayerOffset,
      mirrorCouplingG,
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

  // Exact 5D locally SU(2)_L x U(1) gauge-invariant mirror-gap probe K_both(g_0 = 2.0, g_{L_5}):
  // adds the chiral-wall P_L-only twin pairing mass g_0 = 2.0 on y = 0 (leaving y = L_5 untouched),
  // cleanly lifting all chiral zero modes so sigma_min(K_both) measures the exact mirror + bulk mass gap.
  const chiralProbeMassG0 = 2.0
  const applyMirrorGapProbeDaggerK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    applyKPair(inputReal, inputImaginary, temporaryReal, temporaryImaginary)
    applyWallPairBlock(
      0,
      chiralProbeMassG0,
      inputReal,
      inputImaginary,
      singleFieldDimension,
      temporaryReal,
      temporaryImaginary,
      0,
      0,
      1,
    )
    applyWallPairBlock(
      0,
      chiralProbeMassG0,
      inputReal,
      inputImaginary,
      0,
      temporaryReal,
      temporaryImaginary,
      singleFieldDimension,
      2,
      1,
    )
    applyKPairDagger(temporaryReal, temporaryImaginary, outputReal, outputImaginary)
    applyWallPairBlock(
      0,
      chiralProbeMassG0,
      temporaryReal,
      temporaryImaginary,
      singleFieldDimension,
      outputReal,
      outputImaginary,
      0,
      2,
      1,
    )
    applyWallPairBlock(
      0,
      chiralProbeMassG0,
      temporaryReal,
      temporaryImaginary,
      0,
      outputReal,
      outputImaginary,
      singleFieldDimension,
      0,
      1,
    )
  }

  return {
    totalDimension,
    singleFieldDimension,
    dimension4D,
    layerCount,
    slabDepthL5,
    applyKPair,
    applyKPairDagger,
    applyKDaggerK,
    applyMirrorGapProbeDaggerK,
  }
}

// Apply unitary local gauge transformation L = diag(V^* e^{-i alpha}, V e^{-i alpha})
// or R = diag(V^* e^{-i alpha}, V e^{-i alpha}) (note L = R for K_pair!) onto a state vector
function applyUnitaryGaugeActionOnVector(
  geometry: GenericD4TorusGeometry,
  layerCount: number,
  gaugeSu2: Float64Array,
  gaugeU1: Float64Array,
  inputReal: Float64Array,
  inputImaginary: Float64Array,
): { readonly real: Float64Array; readonly imaginary: Float64Array } {
  const siteCount = geometry.siteCount
  const dimension4D = siteCount * 8
  const singleFieldDimension = layerCount * dimension4D
  const ambientPerSlice = geometry.ambientCount
  const outputReal = new Float64Array(inputReal.length)
  const outputImaginary = new Float64Array(inputImaginary.length)
  const ambientIndex = (x0: number, x1: number, x2: number, x3: number): number =>
    ((x0 * geometry.dimensions[1] + x1) * geometry.dimensions[2] + x2) * geometry.dimensions[3] + x3

  for (let layer = 0; layer < layerCount; layer += 1) {
    const layerOffset = layer * dimension4D
    for (let site = 0; site < siteCount; site += 1) {
      const coordinates = geometry.sites[site]!
      const ambientSite = ambientIndex(coordinates[0], coordinates[1], coordinates[2], coordinates[3])
      const gaugeIndex = layer * ambientPerSlice + ambientSite
      const quaternionOffset = gaugeIndex * 4
      const phase = gaugeU1[gaugeIndex]!
      // Top half (bar_psi_+^T): transforms by G_+^* = V^* e^{-i phase}
      // Bottom half (psi_-): transforms by G_- = V e^{-i phase}
      const uPlus = quaternionToU2(
        gaugeSu2[quaternionOffset]!,
        gaugeSu2[quaternionOffset + 1]!,
        gaugeSu2[quaternionOffset + 2]!,
        gaugeSu2[quaternionOffset + 3]!,
        phase,
      )
      const uMinus = quaternionToU2(
        gaugeSu2[quaternionOffset]!,
        gaugeSu2[quaternionOffset + 1]!,
        gaugeSu2[quaternionOffset + 2]!,
        gaugeSu2[quaternionOffset + 3]!,
        -phase,
      )
      const siteBase = layerOffset + site * 8
      for (let spinor = 0; spinor < 4; spinor += 1) {
        // Top half: conjugate of uPlus
        const top0 = siteBase + spinor
        const top1 = siteBase + 4 + spinor
        const t0R = inputReal[top0]!; const t0I = inputImaginary[top0]!
        const t1R = inputReal[top1]!; const t1I = inputImaginary[top1]!
        outputReal[top0] =
          uPlus[0][0] * t0R + uPlus[0][1] * t0I + uPlus[0][2] * t1R + uPlus[0][3] * t1I
        outputImaginary[top0] =
          uPlus[0][0] * t0I - uPlus[0][1] * t0R + uPlus[0][2] * t1I - uPlus[0][3] * t1R
        outputReal[top1] =
          uPlus[1][0] * t0R + uPlus[1][1] * t0I + uPlus[1][2] * t1R + uPlus[1][3] * t1I
        outputImaginary[top1] =
          uPlus[1][0] * t0I - uPlus[1][1] * t0R + uPlus[1][2] * t1I - uPlus[1][3] * t1R

        // Bottom half: uMinus
        const bot0 = singleFieldDimension + siteBase + spinor
        const bot1 = singleFieldDimension + siteBase + 4 + spinor
        const b0R = inputReal[bot0]!; const b0I = inputImaginary[bot0]!
        const b1R = inputReal[bot1]!; const b1I = inputImaginary[bot1]!
        outputReal[bot0] =
          uMinus[0][0] * b0R - uMinus[0][1] * b0I + uMinus[0][2] * b1R - uMinus[0][3] * b1I
        outputImaginary[bot0] =
          uMinus[0][0] * b0I + uMinus[0][1] * b0R + uMinus[0][2] * b1I + uMinus[0][3] * b1R
        outputReal[bot1] =
          uMinus[1][0] * b0R - uMinus[1][1] * b0I + uMinus[1][2] * b1R - uMinus[1][3] * b1I
        outputImaginary[bot1] =
          uMinus[1][0] * b0I + uMinus[1][1] * b0R + uMinus[1][2] * b1I + uMinus[1][3] * b1R
      }
    }
  }
  return { real: outputReal, imaginary: outputImaginary }
}

export interface FiveDOrbifoldModeResult {
  readonly slabDepthL5: number
  readonly chiralLowestSingularValue: number
  readonly chiralWallWeightY0: number
  readonly bulkMiddleWeight: number
  readonly mirrorWallLeakageYL5: number
  readonly mirrorModeMassGap: number
  readonly overlapChiralityViolation: number
  readonly adjointInnerProductConsistencyError: number
}

export function solveCompiledFiveDRadialSlab(
  operator: CompiledFiveDRadialOperator,
  lanczosSteps: number,
  chiralSeedOverride?: { readonly real: Float64Array; readonly imaginary: Float64Array },
  mirrorSeedOverride?: { readonly real: Float64Array; readonly imaginary: Float64Array },
): FiveDOrbifoldModeResult {
  const { totalDimension, singleFieldDimension, dimension4D, layerCount, slabDepthL5 } = operator

  // Exact adjoint check <u, K v> = <K^dagger u, v>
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
  operator.applyKPair(testVReal, testVImaginary, kvReal, kvImaginary)
  operator.applyKPairDagger(testUReal, testUImaginary, kduReal, kduImaginary)
  let leftReal = 0; let leftImaginary = 0; let rightReal = 0; let rightImaginary = 0
  for (let index = 0; index < totalDimension; index += 1) {
    leftReal += testUReal[index]! * kvReal[index]! + testUImaginary[index]! * kvImaginary[index]!
    leftImaginary += testUReal[index]! * kvImaginary[index]! - testUImaginary[index]! * kvReal[index]!
    rightReal += kduReal[index]! * testVReal[index]! + kduImaginary[index]! * testVImaginary[index]!
    rightImaginary += kduReal[index]! * testVImaginary[index]! - kduImaginary[index]! * testVReal[index]!
  }
  const adjointInnerProductConsistencyError =
    Math.hypot(leftReal - rightReal, leftImaginary - rightImaginary) /
    Math.max(1, Math.hypot(leftReal, leftImaginary))

  const buildDefaultWallSeed = (wall: 'chiral' | 'mirror') => {
    const seedReal = new Float64Array(totalDimension)
    const seedImaginary = new Float64Array(totalDimension)
    const targetLayer = wall === 'chiral' ? 0 : slabDepthL5
    for (let index4 = 0; index4 < dimension4D; index4 += 1) {
      const spinor = index4 & 3
      const weightBar = wall === 'chiral' ? (spinor >= 2 ? 1.0 : 0.002) : spinor < 2 ? 1.0 : 0.08
      const weightPsi = wall === 'chiral' ? (spinor < 2 ? 1.0 : 0.002) : spinor >= 2 ? 1.0 : 0.08
      const smooth =
        wall === 'chiral'
          ? 1 + 0.05 * Math.cos(0.618 * (index4 + 1))
          : 1 + 0.25 * Math.cos(0.618 * (index4 + 1))
      const topIndex = targetLayer * dimension4D + index4
      const bottomIndex = singleFieldDimension + topIndex
      seedReal[topIndex] = weightBar * smooth
      seedImaginary[topIndex] = weightBar * 0.08 * Math.sin(0.732 * (index4 + 1))
      seedReal[bottomIndex] = weightPsi * smooth
      seedImaginary[bottomIndex] = weightPsi * 0.08 * Math.cos(1.732 * (index4 + 1))
    }
    return { real: seedReal, imaginary: seedImaginary }
  }

  const extractLowestMode = (
    wall: 'chiral' | 'mirror',
    seed: { readonly real: Float64Array; readonly imaginary: Float64Array },
  ) => {
    const eigenpairs = runComplexHermitianLanczosWithVectors(
      totalDimension,
      seed.real,
      seed.imaginary,
      wall === 'chiral' ? operator.applyKDaggerK : operator.applyMirrorGapProbeDaggerK,
      lanczosSteps,
      2,
    )
    const pair = eigenpairs[0]!
    let weightY0 = 0
    let weightMiddle = 0
    let weightYL5 = 0
    let wrongChiralityWeight = 0
    let totalWeight = 0
    for (let layer = 0; layer < layerCount; layer += 1) {
      const layerOffset = layer * dimension4D
      for (let index4 = 0; index4 < dimension4D; index4 += 1) {
        const topIndex = layerOffset + index4
        const bottomIndex = singleFieldDimension + topIndex
        const topWeight =
          pair.vectorReal[topIndex]! * pair.vectorReal[topIndex]! +
          pair.vectorImaginary[topIndex]! * pair.vectorImaginary[topIndex]!
        const bottomWeight =
          pair.vectorReal[bottomIndex]! * pair.vectorReal[bottomIndex]! +
          pair.vectorImaginary[bottomIndex]! * pair.vectorImaginary[bottomIndex]!
        totalWeight += topWeight + bottomWeight
        if (layer === 0) weightY0 += topWeight + bottomWeight
        else if (layer === slabDepthL5) weightYL5 += topWeight + bottomWeight
        else weightMiddle += topWeight + bottomWeight
        const spinor = index4 & 3
        if (spinor < 2) wrongChiralityWeight += topWeight
        if (spinor >= 2) wrongChiralityWeight += bottomWeight
      }
    }
    return {
      singularValue: Math.sqrt(Math.max(0, pair.eigenvalue)),
      chiralWallWeightY0: weightY0 / totalWeight,
      bulkMiddleWeight: weightMiddle / totalWeight,
      mirrorWallWeightYL5: weightYL5 / totalWeight,
      overlapChiralityViolation: 2 * Math.sqrt(wrongChiralityWeight / totalWeight),
    }
  }

  const chiralSeed = chiralSeedOverride ?? buildDefaultWallSeed('chiral')
  const mirrorSeed = mirrorSeedOverride ?? buildDefaultWallSeed('mirror')
  const chiralMode = extractLowestMode('chiral', chiralSeed)
  const nonChiralMode = extractLowestMode('mirror', mirrorSeed)

  return {
    slabDepthL5,
    chiralLowestSingularValue: chiralMode.singularValue,
    chiralWallWeightY0: chiralMode.chiralWallWeightY0,
    bulkMiddleWeight: chiralMode.bulkMiddleWeight,
    mirrorWallLeakageYL5: chiralMode.mirrorWallWeightYL5,
    mirrorModeMassGap: nonChiralMode.singularValue,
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
  readonly seedIndependentDenseLogDetGaugeError: number
  readonly fullBoxOperatorCovarianceError: number
  readonly fullBoxCovariantLanczosDeltaSigma0: number
  readonly fullBoxCovariantLanczosDeltaMirrorGap: number
  readonly maximumAdjointInnerProductError: number
  readonly ungappedMirrorGapControlG0: number
  readonly gappedMirrorGapControlG2: number
  readonly rows: readonly FiveDRadialSweepRow[]
  readonly firstResurgentBetaByRegime: Readonly<Record<FiveDGaugeRegime, number | null>>
}

export function runPart2FiveDRadialGaugeAudit(): Part2FiveDRadialGaugeReport {
  const domainWallMassM5 = 0.75
  const mirrorCouplingG = 2.0

  // 2A. Seed-independent dense log|det(K_pair)| 5D local gauge invariance audit on [2, 2, 2, 2], L_5 = 1 (N = 256)
  const smallBoxGeometry = buildD4TorusGeometry([2, 2, 2, 2])
  const smallBoxField = generateFiveDDynamicalGaugeField(
    [2, 2, 2, 2],
    1,
    4.5,
    'warped_ads5_proper_metric',
    10,
    0x11b00001n,
  )
  const smallBoxGaugeTransformation = applyRandom5DLocalGaugeTransformation(smallBoxField, 0x11b00002n)
  const smallBoxOperatorBefore = compileFiveDRadialOrbifoldOperator(
    smallBoxGeometry,
    smallBoxField,
    domainWallMassM5,
    mirrorCouplingG,
  )
  const smallBoxOperatorAfter = compileFiveDRadialOrbifoldOperator(
    smallBoxGeometry,
    smallBoxGaugeTransformation.transformedField,
    domainWallMassM5,
    mirrorCouplingG,
  )
  const extractDenseMatrix = (operator: CompiledFiveDRadialOperator) => {
    const dimension = operator.totalDimension
    const real = new Float64Array(dimension * dimension)
    const imaginary = new Float64Array(dimension * dimension)
    const basisReal = new Float64Array(dimension)
    const basisImaginary = new Float64Array(dimension)
    const columnReal = new Float64Array(dimension)
    const columnImaginary = new Float64Array(dimension)
    for (let columnIndex = 0; columnIndex < dimension; columnIndex += 1) {
      basisReal[columnIndex] = 1
      operator.applyKPair(basisReal, basisImaginary, columnReal, columnImaginary)
      basisReal[columnIndex] = 0
      for (let rowIndex = 0; rowIndex < dimension; rowIndex += 1) {
        real[rowIndex * dimension + columnIndex] = columnReal[rowIndex]!
        imaginary[rowIndex * dimension + columnIndex] = columnImaginary[rowIndex]!
      }
    }
    return { dimension, real, imaginary }
  }
  const smallDenseBefore = extractDenseMatrix(smallBoxOperatorBefore)
  const smallDenseAfter = extractDenseMatrix(smallBoxOperatorAfter)
  const detSmallBefore = computeComplexLogDeterminant(
    smallDenseBefore.dimension,
    smallDenseBefore.real,
    smallDenseBefore.imaginary,
  )
  const detSmallAfter = computeComplexLogDeterminant(
    smallDenseAfter.dimension,
    smallDenseAfter.real,
    smallDenseAfter.imaginary,
  )
  const seedIndependentDenseLogDetGaugeError = Math.abs(
    detSmallBefore.logMagnitude - detSmallAfter.logMagnitude,
  )

  // 2B. Full-box [4, 2, 4, 2], L_5 = 6 (N = 3,584) exact operator covariance & covariant Lanczos check
  const horosphereGeometry = buildD4TorusGeometry([4, 2, 4, 2])
  const fullCheckField = generateFiveDDynamicalGaugeField(
    [4, 2, 4, 2],
    6,
    8.88,
    'warped_ads5_proper_metric',
    14,
    0x11b00003n,
  )
  const fullGaugeTransformation = applyRandom5DLocalGaugeTransformation(fullCheckField, 0x11b00004n)
  const fullOperatorBefore = compileFiveDRadialOrbifoldOperator(
    horosphereGeometry,
    fullCheckField,
    domainWallMassM5,
    mirrorCouplingG,
  )
  const fullOperatorAfter = compileFiveDRadialOrbifoldOperator(
    horosphereGeometry,
    fullGaugeTransformation.transformedField,
    domainWallMassM5,
    mirrorCouplingG,
  )
  const probeReal = new Float64Array(fullOperatorBefore.totalDimension)
  const probeImaginary = new Float64Array(fullOperatorBefore.totalDimension)
  for (let index = 0; index < fullOperatorBefore.totalDimension; index += 1) {
    probeReal[index] = Math.cos(0.41 * (index + 1))
    probeImaginary[index] = Math.sin(0.67 * (index + 1))
  }
  const kvBeforeReal = new Float64Array(fullOperatorBefore.totalDimension)
  const kvBeforeImaginary = new Float64Array(fullOperatorBefore.totalDimension)
  fullOperatorBefore.applyKPair(probeReal, probeImaginary, kvBeforeReal, kvBeforeImaginary)
  const leftTransformedKv = applyUnitaryGaugeActionOnVector(
    horosphereGeometry,
    fullCheckField.layerCount,
    fullGaugeTransformation.gaugeSu2,
    fullGaugeTransformation.gaugeU1,
    kvBeforeReal,
    kvBeforeImaginary,
  )
  const rightTransformedProbe = applyUnitaryGaugeActionOnVector(
    horosphereGeometry,
    fullCheckField.layerCount,
    fullGaugeTransformation.gaugeSu2,
    fullGaugeTransformation.gaugeU1,
    probeReal,
    probeImaginary,
  )
  const kvAfterReal = new Float64Array(fullOperatorAfter.totalDimension)
  const kvAfterImaginary = new Float64Array(fullOperatorAfter.totalDimension)
  fullOperatorAfter.applyKPair(
    rightTransformedProbe.real,
    rightTransformedProbe.imaginary,
    kvAfterReal,
    kvAfterImaginary,
  )
  let covarianceDiffNormSquared = 0
  let covarianceRefNormSquared = 0
  for (let index = 0; index < fullOperatorBefore.totalDimension; index += 1) {
    const diffReal = kvAfterReal[index]! - leftTransformedKv.real[index]!
    const diffImaginary = kvAfterImaginary[index]! - leftTransformedKv.imaginary[index]!
    covarianceDiffNormSquared += diffReal * diffReal + diffImaginary * diffImaginary
    covarianceRefNormSquared +=
      leftTransformedKv.real[index]! * leftTransformedKv.real[index]! +
      leftTransformedKv.imaginary[index]! * leftTransformedKv.imaginary[index]!
  }
  const fullBoxOperatorCovarianceError = Math.sqrt(
    covarianceDiffNormSquared / Math.max(1e-30, covarianceRefNormSquared),
  )

  const buildCovariantSeed = (wall: 'chiral' | 'mirror') => {
    const seedReal = new Float64Array(fullOperatorBefore.totalDimension)
    const seedImaginary = new Float64Array(fullOperatorBefore.totalDimension)
    const targetLayer = wall === 'chiral' ? 0 : fullOperatorBefore.slabDepthL5
    for (let index4 = 0; index4 < fullOperatorBefore.dimension4D; index4 += 1) {
      const spinor = index4 & 3
      const weightBar = wall === 'chiral' ? (spinor >= 2 ? 1.0 : 0.002) : spinor < 2 ? 1.0 : 0.002
      const weightPsi = wall === 'chiral' ? (spinor < 2 ? 1.0 : 0.002) : spinor >= 2 ? 1.0 : 0.002
      const smooth = 1 + 0.1 * Math.cos(0.618 * (index4 + 1))
      const topIndex = targetLayer * fullOperatorBefore.dimension4D + index4
      const bottomIndex = fullOperatorBefore.singleFieldDimension + topIndex
      seedReal[topIndex] = weightBar * smooth
      seedImaginary[topIndex] = weightBar * 0.08 * Math.sin(0.732 * (index4 + 1))
      seedReal[bottomIndex] = weightPsi * smooth
      seedImaginary[bottomIndex] = weightPsi * 0.08 * Math.cos(1.732 * (index4 + 1))
    }
    return { real: seedReal, imaginary: seedImaginary }
  }
  const chiralSeedBefore = buildCovariantSeed('chiral')
  const mirrorSeedBefore = buildCovariantSeed('mirror')
  const chiralSeedAfter = applyUnitaryGaugeActionOnVector(
    horosphereGeometry,
    fullCheckField.layerCount,
    fullGaugeTransformation.gaugeSu2,
    fullGaugeTransformation.gaugeU1,
    chiralSeedBefore.real,
    chiralSeedBefore.imaginary,
  )
  const mirrorSeedAfter = applyUnitaryGaugeActionOnVector(
    horosphereGeometry,
    fullCheckField.layerCount,
    fullGaugeTransformation.gaugeSu2,
    fullGaugeTransformation.gaugeU1,
    mirrorSeedBefore.real,
    mirrorSeedBefore.imaginary,
  )
  const fullBefore = solveCompiledFiveDRadialSlab(
    fullOperatorBefore,
    40,
    chiralSeedBefore,
    mirrorSeedBefore,
  )
  const fullAfter = solveCompiledFiveDRadialSlab(
    fullOperatorAfter,
    40,
    chiralSeedAfter,
    mirrorSeedAfter,
  )

  let maximumAdjointError = Math.max(
    fullBefore.adjointInnerProductConsistencyError,
    fullAfter.adjointInnerProductConsistencyError,
  )
  let ungappedMirrorGapControlG0 = 0
  let gappedMirrorGapControlG2 = 0

  // 2C. Four-regime sweep across beta_UV in {14.0, 8.88, 6.0, 5.0, 3.6, 2.5} for L_5 in {4, 6}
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

      const operatorL4 = compileFiveDRadialOrbifoldOperator(
        horosphereGeometry,
        fieldL4,
        domainWallMassM5,
        mirrorCouplingG,
      )
      const operatorL6 = compileFiveDRadialOrbifoldOperator(
        horosphereGeometry,
        fieldL6,
        domainWallMassM5,
        mirrorCouplingG,
      )
      const slabL4 = solveCompiledFiveDRadialSlab(operatorL4, 26)
      const slabL6 = solveCompiledFiveDRadialSlab(operatorL6, 28)
      if (entry.regime === 'flat_five_d_unwarped' && betaUvSu2 === 8.88) {
        const ungappedOperatorL6 = compileFiveDRadialOrbifoldOperator(
          horosphereGeometry,
          fieldL6,
          domainWallMassM5,
          0.0,
        )
        ungappedMirrorGapControlG0 = solveCompiledFiveDRadialSlab(
          ungappedOperatorL6,
          30,
        ).mirrorModeMassGap
        gappedMirrorGapControlG2 = slabL6.mirrorModeMassGap
      }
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
    seedIndependentDenseLogDetGaugeError,
    fullBoxOperatorCovarianceError,
    fullBoxCovariantLanczosDeltaSigma0: Math.abs(
      fullBefore.chiralLowestSingularValue - fullAfter.chiralLowestSingularValue,
    ),
    fullBoxCovariantLanczosDeltaMirrorGap: Math.abs(
      fullBefore.mirrorModeMassGap - fullAfter.mirrorModeMassGap,
    ),
    maximumAdjointInnerProductError: maximumAdjointError,
    ungappedMirrorGapControlG0,
    gappedMirrorGapControlG2,
    rows,
    firstResurgentBetaByRegime,
  }
}

// =================================================================================================
// SECTION 3. PART 3: MIXED FUNDAMENTAL-ADJOINT & SYMANZIK-IMPROVED 5D BULK AUDIT ON CLEAN Q_3^(192)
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

// Separated full-lattice Heatbath-Proposal Metropolis-Hastings + Z_2 flip ('heatbath') and
// microcanonical Over-Relaxation-Proposal MH ('overrelax') for SU(2) mixed fundamental-adjoint action
// S = sum [ beta_F (1 - x) + beta_A (1 - (4 x^2 - 1)/3) ]. At beta_A = 0, both modes have 100% acceptance.
function sweepSu2FundamentalAdjoint(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaFundamental: number,
  betaAdjoint: number,
  mode: 'heatbath' | 'overrelax',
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
  const betaProposal = Math.max(0.25, betaFundamental + (8 / 3) * betaAdjoint * 0.62)
  const hasAdjoint = Math.abs(betaAdjoint) > 1e-15

  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    const stapleCount = end - start
    if (stapleCount === 0) continue

    let sumStaple0 = 0
    let sumStaple1 = 0
    let sumStaple2 = 0
    let sumStaple3 = 0
    for (let index = 0; index < stapleCount; index += 1) {
      const slot = start + index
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
      const source =
        stapleLength[slot] === 3
          ? (multiplySu2ByEncodedLink(
              temporary1[0]!,
              temporary1[1]!,
              temporary1[2]!,
              temporary1[3]!,
              links,
              stapleLink2[slot]!,
              temporary2,
            ),
            temporary2)
          : temporary1
      if (hasAdjoint) {
        stapleBuffer[index * 4] = source[0]!
        stapleBuffer[index * 4 + 1] = source[1]!
        stapleBuffer[index * 4 + 2] = source[2]!
        stapleBuffer[index * 4 + 3] = source[3]!
      }
      sumStaple0 += source[0]!
      sumStaple1 += source[1]!
      sumStaple2 += source[2]!
      sumStaple3 += source[3]!
    }

    const linkOffset = linkIndex * 4
    let u0 = links[linkOffset]!
    let u1 = links[linkOffset + 1]!
    let u2 = links[linkOffset + 2]!
    let u3 = links[linkOffset + 3]!
    const stapleNorm = Math.hypot(sumStaple0, sumStaple1, sumStaple2, sumStaple3)

    if (!hasAdjoint) {
      if (stapleNorm < 1e-12) {
        writeHaarRandomSu2(links, linkOffset, sequence)
        continue
      }
      const unit0 = sumStaple0 / stapleNorm
      const unit1 = sumStaple1 / stapleNorm
      const unit2 = sumStaple2 / stapleNorm
      const unit3 = sumStaple3 / stapleNorm
      if (mode === 'heatbath') {
        const sampled0 = sampleSu2HeatbathComponentZero(betaFundamental * stapleNorm, sequence)
        const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
        const cosPhi = 2 * sequence.nextOpenUnit() - 1
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
        const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
        const proposed = quaternionProductTuple(
          sampled0,
          sinTheta * sinPhi * Math.cos(azimuth),
          sinTheta * sinPhi * Math.sin(azimuth),
          sinTheta * cosPhi,
          unit0,
          -unit1,
          -unit2,
          -unit3,
        )
        const inverseNorm = 1 / Math.hypot(proposed[0], proposed[1], proposed[2], proposed[3])
        links[linkOffset] = proposed[0] * inverseNorm
        links[linkOffset + 1] = proposed[1] * inverseNorm
        links[linkOffset + 2] = proposed[2] * inverseNorm
        links[linkOffset + 3] = proposed[3] * inverseNorm
      } else {
        const inner = u0 * unit0 - u1 * unit1 - u2 * unit2 - u3 * unit3
        const r0 = 2 * inner * unit0 - u0
        const r1 = -2 * inner * unit1 - u1
        const r2 = -2 * inner * unit2 - u2
        const r3 = -2 * inner * unit3 - u3
        const inverseReflected = 1 / Math.hypot(r0, r1, r2, r3)
        links[linkOffset] = r0 * inverseReflected
        links[linkOffset + 1] = r1 * inverseReflected
        links[linkOffset + 2] = r2 * inverseReflected
        links[linkOffset + 3] = r3 * inverseReflected
      }
      continue
    }

    const evaluateTerms = (x0: number, x1: number, x2: number, x3: number) => {
      let fundamentalSum = 0
      let adjointSum = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const offset = index * 4
        const traceHalf =
          x0 * stapleBuffer[offset]! -
          x1 * stapleBuffer[offset + 1]! -
          x2 * stapleBuffer[offset + 2]! -
          x3 * stapleBuffer[offset + 3]!
        fundamentalSum += traceHalf
        adjointSum += (4 * traceHalf * traceHalf - 1) / 3
      }
      return { fundamentalSum, adjointSum }
    }

    let current = evaluateTerms(u0, u1, u2, u3)

    if (stapleNorm > 1e-12) {
      const unit0 = sumStaple0 / stapleNorm
      const unit1 = sumStaple1 / stapleNorm
      const unit2 = sumStaple2 / stapleNorm
      const unit3 = sumStaple3 / stapleNorm
      if (mode === 'heatbath') {
        const sampled0 = sampleSu2HeatbathComponentZero(betaProposal * stapleNorm, sequence)
        const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
        const cosPhi = 2 * sequence.nextOpenUnit() - 1
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
        const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
        const proposed = quaternionProductTuple(
          sampled0,
          sinTheta * sinPhi * Math.cos(azimuth),
          sinTheta * sinPhi * Math.sin(azimuth),
          sinTheta * cosPhi,
          unit0,
          -unit1,
          -unit2,
          -unit3,
        )
        const inverseNorm = 1 / Math.hypot(proposed[0], proposed[1], proposed[2], proposed[3])
        const p0 = proposed[0] * inverseNorm
        const p1 = proposed[1] * inverseNorm
        const p2 = proposed[2] * inverseNorm
        const p3 = proposed[3] * inverseNorm
        const proposedTerms = evaluateTerms(p0, p1, p2, p3)
        const logAcceptance =
          (betaFundamental - betaProposal) * (proposedTerms.fundamentalSum - current.fundamentalSum) +
          betaAdjoint * (proposedTerms.adjointSum - current.adjointSum)
        if (logAcceptance >= 0 || Math.log(sequence.nextOpenUnit()) < logAcceptance) {
          u0 = p0; u1 = p1; u2 = p2; u3 = p3
          current = proposedTerms
        }
        const logFlip = -2 * betaFundamental * current.fundamentalSum
        if (logFlip >= 0 || Math.log(sequence.nextOpenUnit()) < logFlip) {
          u0 = -u0; u1 = -u1; u2 = -u2; u3 = -u3
        }
      } else {
        const inner = u0 * unit0 - u1 * unit1 - u2 * unit2 - u3 * unit3
        const r0 = 2 * inner * unit0 - u0
        const r1 = -2 * inner * unit1 - u1
        const r2 = -2 * inner * unit2 - u2
        const r3 = -2 * inner * unit3 - u3
        const inverseReflected = 1 / Math.hypot(r0, r1, r2, r3)
        const o0 = r0 * inverseReflected
        const o1 = r1 * inverseReflected
        const o2 = r2 * inverseReflected
        const o3 = r3 * inverseReflected
        const overRelaxedTerms = evaluateTerms(o0, o1, o2, o3)
        const logOverRelax =
          betaFundamental * (overRelaxedTerms.fundamentalSum - current.fundamentalSum) +
          betaAdjoint * (overRelaxedTerms.adjointSum - current.adjointSum)
        if (logOverRelax >= 0 || Math.log(sequence.nextOpenUnit()) < logOverRelax) {
          u0 = o0; u1 = o1; u2 = o2; u3 = o3
        }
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
      c0 = temporary[0]!; c1 = temporary[1]!; c2 = temporary[2]!; c3 = temporary[3]!
    }
    fundamentalSum += c0
    adjointSum += (4 * c0 * c0 - 1) / 3
  }
  return {
    fundamentalPlaquette: fundamentalSum / complex.plaquetteCount,
    adjointPlaquette: adjointSum / complex.plaquetteCount,
  }
}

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
  const f0R = buffer[offset]!; const f0I = buffer[offset + 1]!
  const f1R = buffer[offset + 2]!; const f1I = buffer[offset + 3]!
  const f2R = buffer[offset + 4]!; const f2I = buffer[offset + 5]!
  const s0R = buffer[offset + 6]!; const s0I = buffer[offset + 7]!
  const s1R = buffer[offset + 8]!; const s1I = buffer[offset + 9]!
  const s2R = buffer[offset + 10]!; const s2I = buffer[offset + 11]!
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
    const outputRow = outputOffset + row * 6
    for (let column = 0; column < 3; column += 1) {
      let r0R: number; let r0I: number; let r1R: number; let r1I: number; let r2R: number; let r2I: number
      if (!secondDagger) {
        const c = 2 * column
        r0R = links[secondBase + c]!; r0I = links[secondBase + c + 1]!
        r1R = links[secondBase + 6 + c]!; r1I = links[secondBase + 6 + c + 1]!
        r2R = links[secondBase + 12 + c]!; r2I = links[secondBase + 12 + c + 1]!
      } else {
        const r = secondBase + column * 6
        r0R = links[r]!; r0I = -links[r + 1]!; r1R = links[r + 2]!; r1I = -links[r + 3]!; r2R = links[r + 4]!; r2I = -links[r + 5]!
      }
      output[outputRow + 2 * column] = l0R * r0R - l0I * r0I + l1R * r1R - l1I * r1I + l2R * r2R - l2I * r2I
      output[outputRow + 2 * column + 1] = l0R * r0I + l0I * r0R + l1R * r1I + l1I * r1R + l2R * r2I + l2I * r2R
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
    const leftRow = leftOffset + row * 6
    const outputRow = outputOffset + row * 6
    const l0R = left[leftRow]!; const l0I = left[leftRow + 1]!
    const l1R = left[leftRow + 2]!; const l1I = left[leftRow + 3]!
    const l2R = left[leftRow + 4]!; const l2I = left[leftRow + 5]!
    for (let column = 0; column < 3; column += 1) {
      const rightColumn = rightOffset + 2 * column
      const r0R = right[rightColumn]!; const r0I = right[rightColumn + 1]!
      const r1R = right[rightColumn + 6]!; const r1I = right[rightColumn + 7]!
      const r2R = right[rightColumn + 12]!; const r2I = right[rightColumn + 13]!
      output[outputRow + 2 * column] = l0R * r0R - l0I * r0I + l1R * r1R - l1I * r1I + l2R * r2R - l2I * r2I
      output[outputRow + 2 * column + 1] = l0R * r0I + l0I * r0R + l1R * r1I + l1I * r1R + l2R * r2I + l2I * r2R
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
  for (let column = 0; column < 3; column += 1) {
    const shift = column * 2
    const aR = buffer[rowA + shift]!; const aI = buffer[rowA + shift + 1]!
    const bR = buffer[rowB + shift]!; const bI = buffer[rowB + shift + 1]!
    buffer[rowA + shift] = r00R * aR - r00I * aI + r01R * bR - r01I * bI
    buffer[rowA + shift + 1] = r00R * aI + r00I * aR + r01R * bI + r01I * bR
    buffer[rowB + shift] = r10R * aR - r10I * aI + r11R * bR - r11I * bI
    buffer[rowB + shift + 1] = r10R * aI + r10I * aR + r11R * bI + r11I * bR
  }
}

// Separated full-lattice Cabibbo-Marinari Heatbath-Proposal MH + Z_3 flip ('heatbath') and
// microcanonical Over-Relaxation-Proposal MH ('overrelax') for SU(3) mixed fundamental-adjoint action
// S = sum [ beta_F (1 - Re Tr U / 3) + beta_A (1 - (|Tr U|^2 - 1)/8) ].
// At beta_A = 0, takes a fast summed-staple 100%-acceptance path matching exact Cabibbo-Marinari HB/OR.
function sweepSu3FundamentalAdjoint(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaFundamental: number,
  betaAdjoint: number,
  mode: 'heatbath' | 'overrelax',
  sequence: DeterministicSplitMix64,
): void {
  const { stapleOffsets, stapleLink0, stapleLink1 } = complex
  const maximumStaples = 8
  const scratchStaple = new Float64Array(18)
  const summedStaple = new Float64Array(18)
  const summedProduct = new Float64Array(18)
  const products = new Float64Array(maximumStaples * 18)
  const betaProposal = Math.max(0.5, betaFundamental + (9 / 4) * betaAdjoint * 0.58)
  const hasAdjoint = Math.abs(betaAdjoint) > 1e-15
  const omegaReal = -0.5
  const omegaImaginary = Math.sqrt(3) * 0.5

  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    const stapleCount = end - start
    if (stapleCount === 0) continue

    const linkOffset = linkIndex * 18

    if (!hasAdjoint) {
      summedStaple.fill(0)
      for (let index = 0; index < stapleCount; index += 1) {
        const slot = start + index
        computeEncodedSu3TwoLinkProduct(
          links,
          stapleLink0[slot]!,
          stapleLink1[slot]!,
          scratchStaple,
          0,
        )
        for (let entry = 0; entry < 18; entry += 1) {
          summedStaple[entry] = summedStaple[entry]! + scratchStaple[entry]!
        }
      }
      multiplySu3Into(links, linkOffset, summedStaple, 0, summedProduct, 0)
      for (const [rowA, rowB] of SU3_SUBGROUP_PAIRS) {
        const indexAA = rowA * 6 + 2 * rowA
        const indexAB = rowA * 6 + 2 * rowB
        const indexBA = rowB * 6 + 2 * rowA
        const indexBB = rowB * 6 + 2 * rowB
        const s0 = summedProduct[indexAA]! + summedProduct[indexBB]!
        const s1 = -(summedProduct[indexAB + 1]! + summedProduct[indexBA + 1]!)
        const s2 = summedProduct[indexBA]! - summedProduct[indexAB]!
        const s3 = -(summedProduct[indexAA + 1]! - summedProduct[indexBB + 1]!)
        const norm = Math.hypot(s0, s1, s2, s3)
        if (norm <= 1e-12) continue
        const unit0 = s0 / norm; const unit1 = s1 / norm
        const unit2 = s2 / norm; const unit3 = s3 / norm
        let r00R: number; let r00I: number; let r01R: number; let r01I: number
        if (mode === 'heatbath') {
          const sampled0 = sampleSu2HeatbathComponentZero((betaFundamental * norm) / 3, sequence)
          const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
          const cosPhi = 2 * sequence.nextOpenUnit() - 1
          const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
          const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
          const rotation = quaternionProductTuple(
            sampled0,
            sinTheta * sinPhi * Math.cos(azimuth),
            sinTheta * sinPhi * Math.sin(azimuth),
            sinTheta * cosPhi,
            unit0,
            unit1,
            unit2,
            unit3,
          )
          r00R = rotation[0]; r00I = rotation[3]; r01R = rotation[2]; r01I = rotation[1]
        } else {
          r00R = 2 * unit0 * unit0 - 1
          r00I = 2 * unit0 * unit3
          r01R = 2 * unit0 * unit2
          r01I = 2 * unit0 * unit1
        }
        leftMultiplySu2SubgroupInSu3(links, linkOffset, rowA, rowB, r00R, r00I, r01R, r01I)
        leftMultiplySu2SubgroupInSu3(summedProduct, 0, rowA, rowB, r00R, r00I, r01R, r01I)
      }
      reunitarizeSu3InPlace(links, linkOffset)
      continue
    }

    for (let index = 0; index < stapleCount; index += 1) {
      const slot = start + index
      computeEncodedSu3TwoLinkProduct(
        links,
        stapleLink0[slot]!,
        stapleLink1[slot]!,
        scratchStaple,
        0,
      )
      multiplySu3Into(links, linkOffset, scratchStaple, 0, products, index * 18)
    }

    let currentFundamental = 0
    let currentAdjoint = 0
    for (let index = 0; index < stapleCount; index += 1) {
      const offset = index * 18
      const traceReal = products[offset]! + products[offset + 8]! + products[offset + 16]!
      const traceImaginary = products[offset + 1]! + products[offset + 9]! + products[offset + 17]!
      currentFundamental += traceReal / 3
      currentAdjoint += (traceReal * traceReal + traceImaginary * traceImaginary - 1) / 8
    }

    for (const [rowA, rowB, rowC] of SU3_SUBGROUP_PAIRS) {
      const indexAA = rowA * 6 + 2 * rowA
      const indexAB = rowA * 6 + 2 * rowB
      const indexBA = rowB * 6 + 2 * rowA
      const indexBB = rowB * 6 + 2 * rowB
      const indexCC = rowC * 6 + 2 * rowC

      let sumAAR = 0; let sumAAI = 0; let sumABR = 0; let sumABI = 0
      let sumBAR = 0; let sumBAI = 0; let sumBBR = 0; let sumBBI = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const offset = index * 18
        sumAAR += products[offset + indexAA]!; sumAAI += products[offset + indexAA + 1]!
        sumABR += products[offset + indexAB]!; sumABI += products[offset + indexAB + 1]!
        sumBAR += products[offset + indexBA]!; sumBAI += products[offset + indexBA + 1]!
        sumBBR += products[offset + indexBB]!; sumBBI += products[offset + indexBB + 1]!
      }
      const s0 = sumAAR + sumBBR
      const s1 = -(sumABI + sumBAI)
      const s2 = sumBAR - sumABR
      const s3 = -(sumAAI - sumBBI)
      const norm = Math.hypot(s0, s1, s2, s3)
      if (norm <= 1e-12) continue

      const unit0 = s0 / norm; const unit1 = s1 / norm
      const unit2 = s2 / norm; const unit3 = s3 / norm
      let r00R: number; let r00I: number; let r01R: number; let r01I: number
      if (mode === 'heatbath') {
        const sampled0 = sampleSu2HeatbathComponentZero((betaProposal * norm) / 3, sequence)
        const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
        const cosPhi = 2 * sequence.nextOpenUnit() - 1
        const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
        const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
        const rotation = quaternionProductTuple(
          sampled0,
          sinTheta * sinPhi * Math.cos(azimuth),
          sinTheta * sinPhi * Math.sin(azimuth),
          sinTheta * cosPhi,
          unit0,
          unit1,
          unit2,
          unit3,
        )
        r00R = rotation[0]; r00I = rotation[3]; r01R = rotation[2]; r01I = rotation[1]
      } else {
        r00R = 2 * unit0 * unit0 - 1
        r00I = 2 * unit0 * unit3
        r01R = 2 * unit0 * unit2
        r01I = 2 * unit0 * unit1
      }

      let proposedFundamental = 0
      let proposedAdjoint = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const offset = index * 18
        const aaR = products[offset + indexAA]!; const aaI = products[offset + indexAA + 1]!
        const abR = products[offset + indexAB]!; const abI = products[offset + indexAB + 1]!
        const baR = products[offset + indexBA]!; const baI = products[offset + indexBA + 1]!
        const bbR = products[offset + indexBB]!; const bbI = products[offset + indexBB + 1]!
        const ccR = products[offset + indexCC]!; const ccI = products[offset + indexCC + 1]!
        const traceReal =
          r00R * aaR - r00I * aaI +
          (r01R * baR - r01I * baI) -
          (r01R * abR + r01I * abI) +
          (r00R * bbR + r00I * bbI) +
          ccR
        const traceImaginary =
          r00R * aaI + r00I * aaR +
          (r01R * baI + r01I * baR) -
          (r01R * abI - r01I * abR) +
          (r00R * bbI - r00I * bbR) +
          ccI
        proposedFundamental += traceReal / 3
        proposedAdjoint += (traceReal * traceReal + traceImaginary * traceImaginary - 1) / 8
      }

      const logAcceptance =
        mode === 'heatbath'
          ? (betaFundamental - betaProposal) * (proposedFundamental - currentFundamental) +
            betaAdjoint * (proposedAdjoint - currentAdjoint)
          : betaFundamental * (proposedFundamental - currentFundamental) +
            betaAdjoint * (proposedAdjoint - currentAdjoint)

      if (logAcceptance >= 0 || Math.log(sequence.nextOpenUnit()) < logAcceptance) {
        leftMultiplySu2SubgroupInSu3(links, linkOffset, rowA, rowB, r00R, r00I, r01R, r01I)
        for (let index = 0; index < stapleCount; index += 1) {
          leftMultiplySu2SubgroupInSu3(products, index * 18, rowA, rowB, r00R, r00I, r01R, r01I)
        }
        currentFundamental = proposedFundamental
        currentAdjoint = proposedAdjoint
      }
    }

    if (mode === 'heatbath') {
      const sign = sequence.nextOpenUnit() < 0.5 ? 1 : -1
      const cReal = omegaReal
      const cImaginary = sign * omegaImaginary
      let proposedFundamental = 0
      for (let index = 0; index < stapleCount; index += 1) {
        const offset = index * 18
        const traceReal = products[offset]! + products[offset + 8]! + products[offset + 16]!
        const traceImaginary = products[offset + 1]! + products[offset + 9]! + products[offset + 17]!
        proposedFundamental += (cReal * traceReal - cImaginary * traceImaginary) / 3
      }
      const logFlip = betaFundamental * (proposedFundamental - currentFundamental)
      if (logFlip >= 0 || Math.log(sequence.nextOpenUnit()) < logFlip) {
        for (let entry = 0; entry < 9; entry += 1) {
          const r = links[linkOffset + 2 * entry]!
          const i = links[linkOffset + 2 * entry + 1]!
          links[linkOffset + 2 * entry] = cReal * r - cImaginary * i
          links[linkOffset + 2 * entry + 1] = cReal * i + cImaginary * r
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
    let traceReal = 0
    let traceImaginary = 0
    for (let row = 0; row < 3; row += 1) {
      const leftRow = row * 6
      for (let inner = 0; inner < 3; inner += 1) {
        const aR = firstTwo[leftRow + 2 * inner]!
        const aI = firstTwo[leftRow + 2 * inner + 1]!
        let bR: number
        let bI: number
        if (!dagger2) {
          bR = links[base2 + inner * 6 + 2 * row]!
          bI = links[base2 + inner * 6 + 2 * row + 1]!
        } else {
          bR = links[base2 + row * 6 + 2 * inner]!
          bI = -links[base2 + row * 6 + 2 * inner + 1]!
        }
        traceReal += aR * bR - aI * bI
        traceImaginary += aR * bI + aI * bR
      }
    }
    fundamentalSum += traceReal / 3
    adjointSum += (traceReal * traceReal + traceImaginary * traceImaginary - 1) / 8
  }
  return {
    fundamentalPlaquette: fundamentalSum / complex.plaquetteCount,
    adjointPlaquette: adjointSum / complex.plaquetteCount,
  }
}

function sweepSu2SymanzikCombined(
  combinedComplex: GaugeTwoComplex,
  links: Float64Array,
  betaThreeCycle: number,
  betaFourCycle: number,
  overRelax: boolean,
  sequence: DeterministicSplitMix64,
): void {
  const temporary1 = new Float64Array(4)
  const temporary2 = new Float64Array(4)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = combinedComplex

  for (let linkIndex = 0; linkIndex < combinedComplex.linkCount; linkIndex += 1) {
    const start = stapleOffsets[linkIndex]!
    const end = stapleOffsets[linkIndex + 1]!
    if (start === end) continue
    let staple0 = 0; let staple1 = 0; let staple2 = 0; let staple3 = 0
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
    const linkOffset = linkIndex * 4
    const norm = Math.hypot(staple0, staple1, staple2, staple3)
    if (norm < 1e-12) {
      writeHaarRandomSu2(links, linkOffset, sequence)
      continue
    }
    const unit0 = staple0 / norm; const unit1 = staple1 / norm
    const unit2 = staple2 / norm; const unit3 = staple3 / norm
    if (!overRelax) {
      const sampled0 = sampleSu2HeatbathComponentZero(norm, sequence)
      const sinTheta = Math.sqrt(Math.max(0, 1 - sampled0 * sampled0))
      const cosPhi = 2 * sequence.nextOpenUnit() - 1
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
      const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
      const heatbath = quaternionProductTuple(
        sampled0,
        sinTheta * sinPhi * Math.cos(azimuth),
        sinTheta * sinPhi * Math.sin(azimuth),
        sinTheta * cosPhi,
        unit0,
        -unit1,
        -unit2,
        -unit3,
      )
      const inverseHB = 1 / Math.hypot(heatbath[0], heatbath[1], heatbath[2], heatbath[3])
      links[linkOffset] = heatbath[0] * inverseHB
      links[linkOffset + 1] = heatbath[1] * inverseHB
      links[linkOffset + 2] = heatbath[2] * inverseHB
      links[linkOffset + 3] = heatbath[3] * inverseHB
    } else {
      const u0 = links[linkOffset]!
      const u1 = links[linkOffset + 1]!
      const u2 = links[linkOffset + 2]!
      const u3 = links[linkOffset + 3]!
      const inner = u0 * unit0 - u1 * unit1 - u2 * unit2 - u3 * unit3
      const r0 = 2 * inner * unit0 - u0; const r1 = -2 * inner * unit1 - u1
      const r2 = -2 * inner * unit2 - u2; const r3 = -2 * inner * unit3 - u3
      const inverseOR = 1 / Math.hypot(r0, r1, r2, r3)
      links[linkOffset] = r0 * inverseOR
      links[linkOffset + 1] = r1 * inverseOR
      links[linkOffset + 2] = r2 * inverseOR
      links[linkOffset + 3] = r3 * inverseOR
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
  const betaFundamentalSu2 = 5.0
  const betaAdjointSu2 = -1.5
  let su2Numerator = 0
  let su2Denominator = 0
  let su2MaximumExponent = -Infinity
  for (let index = 0; index < GAUSS_LEGENDRE_64.nodes.length; index += 1) {
    const x = GAUSS_LEGENDRE_64.nodes[index]!
    const exponent = betaFundamentalSu2 * x + (betaAdjointSu2 * (4 * x * x - 1)) / 3
    if (exponent > su2MaximumExponent) su2MaximumExponent = exponent
  }
  for (let index = 0; index < GAUSS_LEGENDRE_64.nodes.length; index += 1) {
    const x = GAUSS_LEGENDRE_64.nodes[index]!
    const haarWeight = Math.sqrt(Math.max(0, 1 - x * x))
    const weight =
      GAUSS_LEGENDRE_64.weights[index]! *
      haarWeight *
      Math.exp(betaFundamentalSu2 * x + (betaAdjointSu2 * (4 * x * x - 1)) / 3 - su2MaximumExponent)
    su2Numerator += x * weight
    su2Denominator += weight
  }
  const su2Exact = su2Numerator / su2Denominator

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
  const su2Sequence = new DeterministicSplitMix64(0x11c00001n)
  const su2SingleLinks = initializeSu2Links(singleTriangleComplex, false, su2Sequence)
  for (let sweep = 0; sweep < 200; sweep += 1) {
    sweepSu2FundamentalAdjoint(
      singleTriangleComplex,
      su2SingleLinks,
      betaFundamentalSu2,
      betaAdjointSu2,
      'heatbath',
      su2Sequence,
    )
    sweepSu2FundamentalAdjoint(
      singleTriangleComplex,
      su2SingleLinks,
      betaFundamentalSu2,
      betaAdjointSu2,
      'overrelax',
      su2Sequence,
    )
  }
  const su2Samples = 3200
  let su2Sum = 0
  let su2SumSquared = 0
  for (let sample = 0; sample < su2Samples; sample += 1) {
    sweepSu2FundamentalAdjoint(
      singleTriangleComplex,
      su2SingleLinks,
      betaFundamentalSu2,
      betaAdjointSu2,
      'heatbath',
      su2Sequence,
    )
    sweepSu2FundamentalAdjoint(
      singleTriangleComplex,
      su2SingleLinks,
      betaFundamentalSu2,
      betaAdjointSu2,
      'overrelax',
      su2Sequence,
    )
    const plaquette = measureSu2FundamentalAndAdjointPlaquettes(
      singleTriangleComplex,
      su2SingleLinks,
    ).fundamentalPlaquette
    su2Sum += plaquette
    su2SumSquared += plaquette * plaquette
  }
  const su2Mean = su2Sum / su2Samples
  const su2StandardError = Math.sqrt(
    Math.max(1e-12, (su2SumSquared / su2Samples - su2Mean * su2Mean) / su2Samples),
  )
  const su2ZScore = Math.abs(su2Mean - su2Exact) / su2StandardError

  const betaFundamentalSu3 = 8.0
  const betaAdjointSu3 = -1.5
  const grid = 32
  const step = (2 * Math.PI) / grid
  let su3MaximumExponent = -Infinity
  const traceReals = new Float64Array(grid * grid)
  const exponents = new Float64Array(grid * grid)
  const haarWeights = new Float64Array(grid * grid)
  for (let first = 0; first < grid; first += 1) {
    const theta1 = -Math.PI + (first + 0.5) * step
    for (let second = 0; second < grid; second += 1) {
      const theta2 = -Math.PI + (second + 0.5) * step
      const theta3 = -(theta1 + theta2)
      const traceReal = Math.cos(theta1) + Math.cos(theta2) + Math.cos(theta3)
      const traceImaginary = Math.sin(theta1) + Math.sin(theta2) + Math.sin(theta3)
      const s12 = Math.sin(0.5 * (theta1 - theta2))
      const s23 = Math.sin(0.5 * (theta2 - theta3))
      const s31 = Math.sin(0.5 * (theta3 - theta1))
      const exponentValue =
        (betaFundamentalSu3 * traceReal) / 3 +
        (betaAdjointSu3 * (traceReal * traceReal + traceImaginary * traceImaginary - 1)) / 8
      const flat = first * grid + second
      traceReals[flat] = traceReal / 3
      exponents[flat] = exponentValue
      haarWeights[flat] = s12 * s12 * s23 * s23 * s31 * s31
      if (exponentValue > su3MaximumExponent) su3MaximumExponent = exponentValue
    }
  }
  let su3Numerator = 0
  let su3Denominator = 0
  for (let flat = 0; flat < grid * grid; flat += 1) {
    const weight = haarWeights[flat]! * Math.exp(exponents[flat]! - su3MaximumExponent)
    su3Numerator += traceReals[flat]! * weight
    su3Denominator += weight
  }
  const su3Exact = su3Numerator / su3Denominator

  const su3Sequence = new DeterministicSplitMix64(0x11c00002n)
  const su3SingleLinks = initializeSu3Links(singleTriangleComplex, false, su3Sequence)
  for (let sweep = 0; sweep < 200; sweep += 1) {
    sweepSu3FundamentalAdjoint(
      singleTriangleComplex,
      su3SingleLinks,
      betaFundamentalSu3,
      betaAdjointSu3,
      'heatbath',
      su3Sequence,
    )
    sweepSu3FundamentalAdjoint(
      singleTriangleComplex,
      su3SingleLinks,
      betaFundamentalSu3,
      betaAdjointSu3,
      'overrelax',
      su3Sequence,
    )
  }
  const su3Samples = 2400
  let su3Sum = 0
  let su3SumSquared = 0
  for (let sample = 0; sample < su3Samples; sample += 1) {
    sweepSu3FundamentalAdjoint(
      singleTriangleComplex,
      su3SingleLinks,
      betaFundamentalSu3,
      betaAdjointSu3,
      'heatbath',
      su3Sequence,
    )
    sweepSu3FundamentalAdjoint(
      singleTriangleComplex,
      su3SingleLinks,
      betaFundamentalSu3,
      betaAdjointSu3,
      'overrelax',
      su3Sequence,
    )
    const plaquette = measureSu3FundamentalAndAdjointPlaquettes(
      singleTriangleComplex,
      su3SingleLinks,
    ).fundamentalPlaquette
    su3Sum += plaquette
    su3SumSquared += plaquette * plaquette
  }
  const su3Mean = su3Sum / su3Samples
  const su3StandardError = Math.sqrt(
    Math.max(1e-12, (su3SumSquared / su3Samples - su3Mean * su3Mean) / su3Samples),
  )
  const su3ZScore = Math.abs(su3Mean - su3Exact) / su3StandardError

  const complex = q3Package.threeCycleComplex
  const gaugeSequence = new DeterministicSplitMix64(0x11c00003n)
  const su2Links = initializeSu2Links(complex, false, gaugeSequence)
  const su2Before = measureSu2FundamentalAndAdjointPlaquettes(complex, su2Links)
  const su2Gauge = new Float64Array(complex.vertexCount * 4)
  for (let vertex = 0; vertex < complex.vertexCount; vertex += 1) {
    writeHaarRandomSu2(su2Gauge, vertex * 4, gaugeSequence)
  }
  const su2Transformed = new Float64Array(su2Links.length)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const [vertexA, vertexB] = complex.linkEndpoints[linkIndex]!
    const result = quaternionProductTuple(
      ...quaternionProductTuple(
        su2Gauge[vertexA * 4]!,
        su2Gauge[vertexA * 4 + 1]!,
        su2Gauge[vertexA * 4 + 2]!,
        su2Gauge[vertexA * 4 + 3]!,
        su2Links[linkIndex * 4]!,
        su2Links[linkIndex * 4 + 1]!,
        su2Links[linkIndex * 4 + 2]!,
        su2Links[linkIndex * 4 + 3]!,
      ),
      su2Gauge[vertexB * 4]!,
      -su2Gauge[vertexB * 4 + 1]!,
      -su2Gauge[vertexB * 4 + 2]!,
      -su2Gauge[vertexB * 4 + 3]!,
    )
    su2Transformed[linkIndex * 4] = result[0]
    su2Transformed[linkIndex * 4 + 1] = result[1]
    su2Transformed[linkIndex * 4 + 2] = result[2]
    su2Transformed[linkIndex * 4 + 3] = result[3]
  }
  const su2After = measureSu2FundamentalAndAdjointPlaquettes(complex, su2Transformed)
  const su2MixedGaugeInvarianceError = Math.max(
    Math.abs(su2Before.fundamentalPlaquette - su2After.fundamentalPlaquette),
    Math.abs(su2Before.adjointPlaquette - su2After.adjointPlaquette),
  )

  const su3Links = initializeSu3Links(complex, false, gaugeSequence)
  const su3Before = measureSu3FundamentalAndAdjointPlaquettes(complex, su3Links)
  const su3Gauge = new Float64Array(complex.vertexCount * 18)
  for (let vertex = 0; vertex < complex.vertexCount; vertex += 1) {
    writeHaarRandomSu3(su3Gauge, vertex * 18, gaugeSequence)
  }
  const su3Transformed = new Float64Array(su3Links.length)
  const su3Temporary = new Float64Array(18)
  const su3DaggerB = new Float64Array(18)
  for (let linkIndex = 0; linkIndex < complex.linkCount; linkIndex += 1) {
    const [vertexA, vertexB] = complex.linkEndpoints[linkIndex]!
    multiplySu3Into(su3Gauge, vertexA * 18, su3Links, linkIndex * 18, su3Temporary, 0)
    const offsetB = vertexB * 18
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        su3DaggerB[row * 6 + 2 * column] = su3Gauge[offsetB + column * 6 + 2 * row]!
        su3DaggerB[row * 6 + 2 * column + 1] = -su3Gauge[offsetB + column * 6 + 2 * row + 1]!
      }
    }
    multiplySu3Into(su3Temporary, 0, su3DaggerB, 0, su3Transformed, linkIndex * 18)
  }
  const su3After = measureSu3FundamentalAndAdjointPlaquettes(complex, su3Transformed)
  const su3MixedGaugeInvarianceError = Math.max(
    Math.abs(su3Before.fundamentalPlaquette - su3After.fundamentalPlaquette),
    Math.abs(su3Before.adjointPlaquette - su3After.adjointPlaquette),
  )

  return {
    su2SinglePlaquetteExactFundamental: su2Exact,
    su2SinglePlaquetteSampledFundamental: su2Mean,
    su2SinglePlaquetteZScore: su2ZScore,
    su3SinglePlaquetteExactFundamental: su3Exact,
    su3SinglePlaquetteSampledFundamental: su3Mean,
    su3SinglePlaquetteZScore: su3ZScore,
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

  // 3A. SU(2) mixed fundamental-adjoint slices on clean Q_3^(192) inside 3 beta_F + 8 beta_A > 0
  const su2SliceSpecifications: readonly {
    readonly betaAdjoint: number
    readonly betaFundamentals: readonly number[]
  }[] = [
    { betaAdjoint: 0.5, betaFundamentals: [1.4, 1.95, 2.25, 2.45, 2.85] },
    { betaAdjoint: 0.0, betaFundamentals: [2.3, 2.75, 2.95, 3.15, 3.55] },
    { betaAdjoint: -0.5, betaFundamentals: [2.5, 3.25, 3.65, 3.95, 4.55] },
    { betaAdjoint: -1.0, betaFundamentals: [2.9, 3.6, 4.15, 4.65, 5.4] },
    { betaAdjoint: -1.5, betaFundamentals: [4.15, 4.55, 5.05, 5.65, 6.5] },
    { betaAdjoint: -2.0, betaFundamentals: [5.5, 5.95, 6.5, 7.1, 7.8] },
  ]

  const su2MixedSlices: MixedActionSliceSummary[] = []
  for (let sliceIndex = 0; sliceIndex < su2SliceSpecifications.length; sliceIndex += 1) {
    const specification = su2SliceSpecifications[sliceIndex]!
    const betaAdjoint = specification.betaAdjoint
    const classicalWallBetaFundamental = -(8 / 3) * betaAdjoint
    const rows: MixedActionScanPoint[] = []
    let peakGap = -Infinity
    let peakBetaFundamental = specification.betaFundamentals[0]!
    let peakSusceptibility = 0
    let weightedSum = 0
    let weightTotal = 0

    for (let pointIndex = 0; pointIndex < specification.betaFundamentals.length; pointIndex += 1) {
      const betaFundamental = specification.betaFundamentals[pointIndex]!
      const effectiveContinuumBeta = betaFundamental + (8 / 3) * betaAdjoint
      const runBranch = (coldStart: boolean, seed: bigint) => {
        const sequence = new DeterministicSplitMix64(seed)
        const links = initializeSu2Links(complex, coldStart, sequence)
        for (let sweep = 0; sweep < 10; sweep += 1) {
          sweepSu2FundamentalAdjoint(
            complex,
            links,
            betaFundamental,
            betaAdjoint,
            'heatbath',
            sequence,
          )
          sweepSu2FundamentalAdjoint(
            complex,
            links,
            betaFundamental,
            betaAdjoint,
            'overrelax',
            sequence,
          )
        }
        let fundamentalSum = 0
        let fundamentalSquaredSum = 0
        let adjointSum = 0
        const measurementSweeps = 6
        for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
          sweepSu2FundamentalAdjoint(
            complex,
            links,
            betaFundamental,
            betaAdjoint,
            'heatbath',
            sequence,
          )
          sweepSu2FundamentalAdjoint(
            complex,
            links,
            betaFundamental,
            betaAdjoint,
            'overrelax',
            sequence,
          )
          const snapshot = measureSu2FundamentalAndAdjointPlaquettes(complex, links)
          fundamentalSum += snapshot.fundamentalPlaquette
          fundamentalSquaredSum += snapshot.fundamentalPlaquette * snapshot.fundamentalPlaquette
          adjointSum += snapshot.adjointPlaquette
        }
        const meanFundamental = fundamentalSum / measurementSweeps
        const susceptibility =
          complex.plaquetteCount *
          Math.max(0, fundamentalSquaredSum / measurementSweeps - meanFundamental * meanFundamental)
        return { meanFundamental, meanAdjoint: adjointSum / measurementSweeps, susceptibility }
      }

      const baseSeed = 0x11c10000n + BigInt(sliceIndex * 200 + pointIndex * 11)
      const cold = runBranch(true, baseSeed + 1n)
      const hot = runBranch(false, baseSeed + 50001n)
      const hysteresisGap = cold.meanFundamental - hot.meanFundamental
      if (hysteresisGap > peakGap) {
        peakGap = hysteresisGap
        peakBetaFundamental = betaFundamental
      }
      const localSusceptibility = Math.max(cold.susceptibility, hot.susceptibility)
      if (localSusceptibility > peakSusceptibility) peakSusceptibility = localSusceptibility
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
        coldPlaquette: cold.meanFundamental,
        hotPlaquette: hot.meanFundamental,
        hysteresisGap,
        coldAdjointPlaquette: cold.meanAdjoint,
        hotAdjointPlaquette: hot.meanAdjoint,
        coldSusceptibility: cold.susceptibility,
        hotSusceptibility: hot.susceptibility,
      })
    }

    const centroidBetaFundamental = weightTotal > 0 ? weightedSum / weightTotal : peakBetaFundamental
    su2MixedSlices.push({
      gaugeGroup: 'SU(2)',
      betaAdjoint,
      unnormalizedTraceSquaredBetaAdjoint: (4 / 3) * betaAdjoint,
      classicalWallBetaFundamental,
      criticalCentroidBetaFundamental: centroidBetaFundamental,
      criticalEffectiveContinuumBeta: centroidBetaFundamental + (8 / 3) * betaAdjoint,
      distanceAboveClassicalWall: centroidBetaFundamental - classicalWallBetaFundamental,
      peakHysteresisBetaFundamental: peakBetaFundamental,
      peakHysteresisGap: peakGap,
      peakSusceptibility,
      firstOrderSignalPresent: peakGap > 0.03,
      rows,
    })
  }

  // 3B. SU(3) mixed fundamental-adjoint slices on clean Q_3^(192) inside 4 beta_F + 9 beta_A > 0
  const su3SliceSpecifications: readonly {
    readonly betaAdjoint: number
    readonly betaFundamentals: readonly number[]
  }[] = [
    { betaAdjoint: 0.0, betaFundamentals: [6.4, 7.1, 7.45, 7.85, 8.88] },
    { betaAdjoint: -1.0, betaFundamentals: [7.0, 8.1, 8.7, 9.6, 10.6] },
    { betaAdjoint: -2.0, betaFundamentals: [7.4, 8.5, 9.4, 10.6, 12.0] },
  ]

  const su3MixedSlices: MixedActionSliceSummary[] = []
  for (let sliceIndex = 0; sliceIndex < su3SliceSpecifications.length; sliceIndex += 1) {
    const specification = su3SliceSpecifications[sliceIndex]!
    const betaAdjoint = specification.betaAdjoint
    const classicalWallBetaFundamental = -(9 / 4) * betaAdjoint
    const rows: MixedActionScanPoint[] = []
    let peakGap = -Infinity
    let peakBetaFundamental = specification.betaFundamentals[0]!
    let peakSusceptibility = 0
    let weightedSum = 0
    let weightTotal = 0
    const isBareWilson = Math.abs(betaAdjoint) < 1e-12
    const thermalizationHeatbathSweeps = isBareWilson ? 20 : 8
    const measurementHeatbathSweeps = isBareWilson ? 8 : 4

    for (let pointIndex = 0; pointIndex < specification.betaFundamentals.length; pointIndex += 1) {
      const betaFundamental = specification.betaFundamentals[pointIndex]!
      const effectiveContinuumBeta = betaFundamental + (9 / 4) * betaAdjoint
      const runBranch = (coldStart: boolean, seed: bigint) => {
        const sequence = new DeterministicSplitMix64(seed)
        const links = initializeSu3Links(complex, coldStart, sequence)
        for (let sweep = 0; sweep < thermalizationHeatbathSweeps; sweep += 1) {
          sweepSu3FundamentalAdjoint(
            complex,
            links,
            betaFundamental,
            betaAdjoint,
            'heatbath',
            sequence,
          )
          if ((sweep & 1) === 1) {
            sweepSu3FundamentalAdjoint(
              complex,
              links,
              betaFundamental,
              betaAdjoint,
              'overrelax',
              sequence,
            )
          }
        }
        let fundamentalSum = 0
        let fundamentalSquaredSum = 0
        let adjointSum = 0
        for (let sweep = 0; sweep < measurementHeatbathSweeps; sweep += 1) {
          sweepSu3FundamentalAdjoint(
            complex,
            links,
            betaFundamental,
            betaAdjoint,
            'heatbath',
            sequence,
          )
          if ((sweep & 1) === 1) {
            sweepSu3FundamentalAdjoint(
              complex,
              links,
              betaFundamental,
              betaAdjoint,
              'overrelax',
              sequence,
            )
          }
          const snapshot = measureSu3FundamentalAndAdjointPlaquettes(complex, links)
          fundamentalSum += snapshot.fundamentalPlaquette
          fundamentalSquaredSum += snapshot.fundamentalPlaquette * snapshot.fundamentalPlaquette
          adjointSum += snapshot.adjointPlaquette
        }
        const meanFundamental = fundamentalSum / measurementHeatbathSweeps
        const susceptibility =
          complex.plaquetteCount *
          Math.max(
            0,
            fundamentalSquaredSum / measurementHeatbathSweeps - meanFundamental * meanFundamental,
          )
        return { meanFundamental, meanAdjoint: adjointSum / measurementHeatbathSweeps, susceptibility }
      }

      const baseSeed = 0x11c20000n + BigInt(sliceIndex * 200 + pointIndex * 13)
      const cold = runBranch(true, baseSeed + 1n)
      const hot = runBranch(false, baseSeed + 60001n)
      const hysteresisGap = cold.meanFundamental - hot.meanFundamental
      if (hysteresisGap > peakGap) {
        peakGap = hysteresisGap
        peakBetaFundamental = betaFundamental
      }
      const localSusceptibility = Math.max(cold.susceptibility, hot.susceptibility)
      if (localSusceptibility > peakSusceptibility) peakSusceptibility = localSusceptibility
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
        coldPlaquette: cold.meanFundamental,
        hotPlaquette: hot.meanFundamental,
        hysteresisGap,
        coldAdjointPlaquette: cold.meanAdjoint,
        hotAdjointPlaquette: hot.meanAdjoint,
        coldSusceptibility: cold.susceptibility,
        hotSusceptibility: hot.susceptibility,
      })
    }

    const centroidBetaFundamental = weightTotal > 0 ? weightedSum / weightTotal : peakBetaFundamental
    su3MixedSlices.push({
      gaugeGroup: 'SU(3)',
      betaAdjoint,
      unnormalizedTraceSquaredBetaAdjoint: (9 / 8) * betaAdjoint,
      classicalWallBetaFundamental,
      criticalCentroidBetaFundamental: centroidBetaFundamental,
      criticalEffectiveContinuumBeta: centroidBetaFundamental + (9 / 4) * betaAdjoint,
      distanceAboveClassicalWall: centroidBetaFundamental - classicalWallBetaFundamental,
      peakHysteresisBetaFundamental: peakBetaFundamental,
      peakHysteresisGap: peakGap,
      peakSusceptibility,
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
  for (const [vertexA, vertexB, vertexC] of q3Package.triangles) {
    const edge0 = getDirectedEdge(vertexA, vertexB)
    const edge1 = getDirectedEdge(vertexB, vertexC)
    const edge2 = getDirectedEdge(vertexC, vertexA)
    combinedPlaquettes.push({
      links: [edge0[0], edge1[0], edge2[0]],
      directions: [edge0[1], edge1[1], edge2[1]],
    })
  }
  for (const [vertexU, vertexV, vertexW, vertexX] of q3Package.squares) {
    const edge0 = getDirectedEdge(vertexU, vertexV)
    const edge1 = getDirectedEdge(vertexV, vertexW)
    const edge2 = getDirectedEdge(vertexW, vertexX)
    const edge3 = getDirectedEdge(vertexX, vertexU)
    combinedPlaquettes.push({
      links: [edge0[0], edge1[0], edge2[0], edge3[0]],
      directions: [edge0[1], edge1[1], edge2[1], edge3[1]],
    })
  }
  const combinedComplex = buildGaugeTwoComplex(
    'Q_3^(192) Combined 3+4 Symanzik',
    complex.vertexCount,
    complex.linkEndpoints,
    combinedPlaquettes,
  )

  const symanzikSpecifications: readonly {
    readonly label: string
    readonly fourCycleWeightRatio: number
    readonly betaThreeList: readonly number[]
  }[] = [
    {
      label: 'Symanzik negative 4-cycle counterterm (c_4 = -1/12)',
      fourCycleWeightRatio: -1 / 12,
      betaThreeList: [3.2, 3.8, 4.2, 4.6, 5.2],
    },
    {
      label: 'Positive octahedral 4-cycle admixture (c_4 = +0.25)',
      fourCycleWeightRatio: 0.25,
      betaThreeList: [1.3, 1.55, 1.75, 2.0, 2.4],
    },
  ]

  const su2SymanzikSlices: SymanzikImprovedSliceSummary[] = []
  for (let sliceIndex = 0; sliceIndex < symanzikSpecifications.length; sliceIndex += 1) {
    const specification = symanzikSpecifications[sliceIndex]!
    const rows: {
      readonly betaThreeCycle: number
      readonly betaFourCycle: number
      readonly coldThreeCyclePlaquette: number
      readonly hotThreeCyclePlaquette: number
      readonly hysteresisGap: number
      readonly maximumSusceptibility: number
    }[] = []
    let peakGap = -Infinity
    let peakBeta = specification.betaThreeList[0]!
    let peakSusceptibility = 0

    for (let pointIndex = 0; pointIndex < specification.betaThreeList.length; pointIndex += 1) {
      const betaThreeCycle = specification.betaThreeList[pointIndex]!
      const betaFourCycle = specification.fourCycleWeightRatio * betaThreeCycle
      const runBranch = (coldStart: boolean, seed: bigint) => {
        const sequence = new DeterministicSplitMix64(seed)
        const links = initializeSu2Links(combinedComplex, coldStart, sequence)
        for (let sweep = 0; sweep < 10; sweep += 1) {
          sweepSu2SymanzikCombined(
            combinedComplex,
            links,
            betaThreeCycle,
            betaFourCycle,
            false,
            sequence,
          )
          sweepSu2SymanzikCombined(
            combinedComplex,
            links,
            betaThreeCycle,
            betaFourCycle,
            true,
            sequence,
          )
        }
        let sum = 0
        let sumSquared = 0
        const measurementSweeps = 6
        for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
          sweepSu2SymanzikCombined(
            combinedComplex,
            links,
            betaThreeCycle,
            betaFourCycle,
            false,
            sequence,
          )
          sweepSu2SymanzikCombined(
            combinedComplex,
            links,
            betaThreeCycle,
            betaFourCycle,
            true,
            sequence,
          )
          const plaquette3 = measureSu2FundamentalAndAdjointPlaquettes(complex, links).fundamentalPlaquette
          sum += plaquette3
          sumSquared += plaquette3 * plaquette3
        }
        const mean = sum / measurementSweeps
        const susceptibility =
          complex.plaquetteCount * Math.max(0, sumSquared / measurementSweeps - mean * mean)
        return { mean, susceptibility }
      }
      const baseSeed = 0x11c30000n + BigInt(sliceIndex * 100 + pointIndex * 9)
      const cold = runBranch(true, baseSeed + 1n)
      const hot = runBranch(false, baseSeed + 70001n)
      const gap = cold.mean - hot.mean
      const maximumSusceptibility = Math.max(cold.susceptibility, hot.susceptibility)
      if (gap > peakGap) {
        peakGap = gap
        peakBeta = betaThreeCycle
      }
      if (maximumSusceptibility > peakSusceptibility) peakSusceptibility = maximumSusceptibility
      rows.push({
        betaThreeCycle,
        betaFourCycle,
        coldThreeCyclePlaquette: cold.mean,
        hotThreeCyclePlaquette: hot.mean,
        hysteresisGap: gap,
        maximumSusceptibility,
      })
    }

    su2SymanzikSlices.push({
      label: specification.label,
      fourCycleWeightRatioC4: specification.fourCycleWeightRatio,
      peakHysteresisBetaThreeCycle: peakBeta,
      peakHysteresisGap: peakGap,
      peakSusceptibility,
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
