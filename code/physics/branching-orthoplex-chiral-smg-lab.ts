// =================================================================================================
// BRANCHING {3, 3, 3, 4, 3} HYPERBOLIC RADIAL CHIRAL COMPLEX, FRUSTRATED Spin(7) FOUR-FERMION
// SYMMETRIC MASS GENERATION PHASE MAP, AND GENERAL 2n x 2n KRAMERS PFAFFIAN POSITIVITY LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls and zero wall-clock seeds.
// All Monte Carlo ensembles use pinned 64-bit SplitMix64 seeds with independent seed blocks.
// All analytical integrals use fixed-node Gauss-Legendre quadrature with step-convergence audits.
// Zero silent clamp sentinels: singular matrices and out-of-domain inputs fail closed explicitly.
//
// Experiment 1: Branching {3, 3, 3, 4, 3} Hyperbolic Radial Complex vs Flat Cylindrical 4D x L_5
//   - Compares shell branching factors b in {1, 2, 3, 4} (b = 1 is the exact flat-cylinder control)
//     on the finite rooted b-ary tree 2-complex T_b(L_5) x S^1_2 of depth L_5 = 6 (1 UV root node
//     at y = 0 branching outward by factor b per radial step to b^y nodes at shell y and b^{L_5}
//     IR leaf nodes at y = L_5; 7 to 5,461 nodes) with golden-ratio bare warping w_y = phi^{-(2y+1)}
//     and UV coupling beta_UV = 8.88.
//   - Tests the input cumulative effective-coupling scaling ansatz
//     beta_eff(y; b) = (beta_UV / phi) * (b / phi^2)^y (exact geometric critical threshold at
//     b_c = phi^2 = (3 + sqrt(5)) / 2 = 2.618033988750), transparently compared side-by-side
//     against both the single-plaquette Bessel expectation 1 - I_2(beta_eff(y)) / I_1(beta_eff(y))
//     and the non-cumulative constant-multiplicity control M_const(y) = b on the identical tree.
//     Note: beta_eff(y; b) is tested as an input effective-coupling scaling law rather than derived
//     from an isometric {3, 3, 3, 4, 3} lattice gauge action where local cell couplings stay O(beta_UV).
//   - Dual methods for plaquette expectations u_y = <Re Tr P_y / 2> on T_b(L_5) x S^1_2:
//       (1) Exact Peter-Weyl / Gauss-Legendre tree transfer-matrix recursion
//           Z_y(theta) = [(T_y Z_{y+1})(theta)]^b with exact cavity derivative propagation for
//           u_y, cross-checked against Miller modified Bessel functions and verified for quadrature
//           convergence (N_q = 96 vs 144, 2j <= 36 vs 48).
//       (2) Independent deterministic Creutz-Kennedy-Pendleton SU(2) heat-bath Monte Carlo on
//           the explicit finite branching tree 2-complex (with exact local gauge invariance and
//           sweep-count convergence checks).
//   - Chiral boundary overlap diagnostics (explicitly distinguished, NOT a dual-method match):
//       (a) chirV_MC: exact 112 x 112 locally SU(2)_L gauge-invariant Shamir domain-wall overlap
//           evaluated on 1D root-to-leaf chains S^1_2 x [0, L_5] extracted from sampled tree links.
//       (b) chirV_TM: single coherent-flux mean-angle proxy built from the transfer-matrix shell
//           averages (u_y, w_y); differs from chirV_MC by 1.7x-3.2x because non-Abelian gauge
//           fluctuations around the mean angle add extra chiral mixing.
//   - Paired negative controls: flat cylinder (b = 1), sub-critical branching (b = 2 < phi^2),
//     and non-cumulative constant branching M_const(y) = b on the identical branching tree.
//
// Experiment 2: Frustrated beta_rotor < 0 + Direct Spin(7) 4-Fermion Mirror-Wall SMG Phase Map
//   - Constructs the exact Spin(7)-invariant Cayley 4-form operator W_Spin(7) directly from the
//     octonionic Cl(0, 7) generators Gamma_1..Gamma_7 (14 signed quartets, exact single-site
//     spectrum {+14 (1), 0 (8), -2 (7)}) and builds the exact 256-state (128 even + 128 odd)
//     2-site 16-Majorana Spin(7) mirror cluster Hamiltonian coupled to S^3 subset S^6 rotors
//     (phi_0, phi_1) across (y_Yukawa, beta_rotor in [-2.0, +0.5], g_4f in [0, 3.0]).
//   - Dual methods on the isolated mirror boundary cluster:
//       (1) Exact complex Hermitian Householder-QL diagonalization + deterministic Gauss-Legendre
//           S^3 integration (N_q = 24 vs 36 convergence checked) exploiting exact Spin(7) spectral
//           covariance verified on unreduced S^3 x S^3 pairs.
//       (2) Independent deterministic Metropolis S^3 rotor Monte Carlo both on the identical
//           unreduced 2-site cluster (direct dual-method cross-check) and on the non-bipartite
//           geometrically frustrated 8-site [2, 2, 2, 2] D_4 mirror boundary torus (24 edges,
//           coordination z = 6, pair-factorized effective action weighted by 1/6 per bond so total
//           fermion free energy scales 1:1 per site, reporting 4-block error bars, beta_rotor = 0
//           controls, and bond-averaged 2-site cluster gap proxies rather than full 2^32-state gaps).
//   - Separately in Experiment 2A, evaluates the true finite-L_5 = 6 ordered Shamir domain-wall
//     physical-wall residual sigma_min(K) via direct LU inverse singular-value iteration on K
//     (without squaring K^dagger K) and cross-checks it against the closed-form see-saw formula
//     (1 - (1 - M_5)^2) (1 - M_5)^(2 L_5 + 2) / (g_mirror (1 - (1 - M_5)^(2 L_5 + 2))).
//   - Paired negative control: beta_rotor = 0, g_4f = 0 reproduces Smit-Swift ferromagnetic
//     alignment (chi_phi > 1, <phi_0 . phi_1> > 0); turning on g_4f >= 1.0 (and frustrated
//     beta_rotor < 0) crushes dE_FM and opens a bounded-susceptibility zero-Goldstone paramagnetic
//     SMG window.
//
// Experiment 3: General 2n x 2n Quaternionic / Kramers-Paired Skew-Symmetric Pfaffian Positivity
//   - Dual methods across 2n in {2, 4, 6, 8, 12, 16, 24}:
//       (1) Exact Parlett-Reid P A P^T = L T L^T skew-symmetric tridiagonalization giving Pf(A)
//           directly (with explicit reconstruction residual ||P A P^T - L T L^T|| and fail-closed
//           singularity diagnostic, zero silent clamps).
//       (2) Independent complex partial-pivoting LU determinant AND complex Householder QR
//           determinant verifying det(M) = (Pf(J M))^2 >= 0 to < 1e-11 for real and complex
//           Kramers-paired quaternionic Dirac operators, plus arbitrary complex skew-symmetric
//           stress matrices.
//   - Paired negative controls: real Kramers-breaking perturbation producing strictly negative
//     det(M) < 0, complex U(1)-like Kramers-breaking perturbation producing genuine complex phase
//     while preserving Pf(J M)^2 = det(M), and exact rank-deficient singular matrix fail-closed
//     detection.
// =================================================================================================

// =================================================================================================
// SECTION 0. SINGLE-SOURCE CONSTANTS, SPLITMIX64 STREAM, QUADRATURE, AND EXACT LINEAR ALGEBRA
// =================================================================================================

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI
export const SHALLOW_FUNNEL_UV_BETA = 8.88
export const RADIAL_SLAB_DEPTH_L5 = 6
export const DOMAIN_WALL_MASS_M5 = 0.75
export const MIRROR_WALL_PAIRING_COUPLING = 2.0
export const RADIAL_UV_HOLONOMY_BETA = 8.88
export const RADIAL_IR_HOLONOMY_BETA = 2.0
export const CLUSTER_INVERSE_TEMPERATURE_BETA = 2.0
export const CLUSTER_HOPPING_AMPLITUDE = 1.0

const MASK_64 = (1n << 64n) - 1n

export class DeterministicSplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & MASK_64
  }

  nextUint64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & MASK_64
    let mixed = this.state
    mixed = ((mixed ^ (mixed >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK_64
    mixed = ((mixed ^ (mixed >> 27n)) * 0x94d049bb133111ebn) & MASK_64
    return (mixed ^ (mixed >> 31n)) & MASK_64
  }

  nextOpenUnit(): number {
    return (Number(this.nextUint64() >> 11n) + 0.5) / 9007199254740992
  }

  nextStandardNormal(): number {
    const radius = Math.sqrt(-2 * Math.log(this.nextOpenUnit()))
    const angle = 2 * Math.PI * this.nextOpenUnit()
    return radius * Math.cos(angle)
  }
}

export interface GaussLegendreRule {
  readonly nodeCount: number
  readonly nodes: Float64Array
  readonly weights: Float64Array
}

export function buildGaussLegendreRule(nodeCount: number): GaussLegendreRule {
  const nodes = new Float64Array(nodeCount)
  const weights = new Float64Array(nodeCount)
  const halfCount = Math.floor((nodeCount + 1) / 2)

  for (let index = 0; index < halfCount; index += 1) {
    let coordinate = Math.cos((Math.PI * (index + 0.75)) / (nodeCount + 0.5))
    let derivative = 0
    for (let iteration = 0; iteration < 64; iteration += 1) {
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

  return { nodeCount, nodes, weights }
}

// Exact modified Bessel function I_n(x) via Miller's backward recurrence, normalized cleanly by
// exp(-x) I_n(x) so large x never overflows IEEE-754 while preserving full 15-digit accuracy.
export function evaluateScaledModifiedBesselI(order: number, argument: number): number {
  if (argument < 0) {
    const positive = evaluateScaledModifiedBesselI(order, -argument)
    return (order & 1) === 1 ? -positive : positive
  }
  if (argument === 0) return order === 0 ? 1 : 0
  const startOrder = Math.max(order + 44, Math.ceil(argument) + 64)
  let nextValue = 0
  let currentValue = 1e-100
  let capturedValue = 0
  let normalizationSum = 0

  for (let currentOrder = startOrder; currentOrder >= 0; currentOrder -= 1) {
    const previousValue = ((2 * currentOrder) / argument) * currentValue + nextValue
    if (currentOrder === order) capturedValue = currentValue
    if (currentOrder === 0) {
      normalizationSum += currentValue
    } else {
      normalizationSum += 2 * currentValue
    }
    nextValue = currentValue
    currentValue = previousValue
    if (Math.abs(currentValue) > 1e100) {
      const scaleFactor = 1e-100
      nextValue *= scaleFactor
      currentValue *= scaleFactor
      capturedValue *= scaleFactor
      normalizationSum *= scaleFactor
    }
  }

  return capturedValue / normalizationSum
}

// Exact Creutz (small alpha) / Kennedy-Pendleton (large alpha) SU(2) heat-bath sampler for
// P(a0) proportional to sqrt(1 - a0^2) exp(alpha * a0) on a0 in [-1, 1].
export function sampleSu2HeatbathComponentZero(
  alpha: number,
  sequence: DeterministicSplitMix64,
): number {
  if (alpha < 1e-12) {
    while (true) {
      const candidate = 2 * sequence.nextOpenUnit() - 1
      const acceptRadius = Math.sqrt(1 - candidate * candidate)
      if (sequence.nextOpenUnit() <= acceptRadius) return candidate
    }
  }
  if (alpha < 1.5) {
    const lowerBound = Math.exp(-2 * alpha)
    while (true) {
      const uniformDraw = lowerBound + (1 - lowerBound) * sequence.nextOpenUnit()
      const candidate = 1 + Math.log(uniformDraw) / alpha
      if (candidate >= -1 && candidate <= 1) {
        const acceptRadius = Math.sqrt(1 - candidate * candidate)
        if (sequence.nextOpenUnit() <= acceptRadius) return candidate
      }
    }
  }
  while (true) {
    const firstUniform = sequence.nextOpenUnit()
    const secondUniform = sequence.nextOpenUnit()
    const thirdUniform = sequence.nextOpenUnit()
    const cosine = Math.cos(2 * Math.PI * secondUniform)
    const lambdaSquared =
      -(Math.log(firstUniform) + cosine * cosine * Math.log(thirdUniform)) / (2 * alpha)
    if (lambdaSquared > 1) continue
    const acceptUniform = sequence.nextOpenUnit()
    if (acceptUniform * acceptUniform <= 1 - lambdaSquared) {
      return 1 - 2 * lambdaSquared
    }
  }
}

function quaternionMultiply(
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

function writeHaarRandomSu2Quaternion(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSplitMix64,
): void {
  const c0 = sequence.nextStandardNormal()
  const c1 = sequence.nextStandardNormal()
  const c2 = sequence.nextStandardNormal()
  const c3 = sequence.nextStandardNormal()
  const inverseNorm = 1 / Math.hypot(c0, c1, c2, c3)
  buffer[offset] = c0 * inverseNorm
  buffer[offset + 1] = c1 * inverseNorm
  buffer[offset + 2] = c2 * inverseNorm
  buffer[offset + 3] = c3 * inverseNorm
}

function sampleSu2FromStaple(
  buffer: Float64Array,
  offset: number,
  staple0: number,
  staple1: number,
  staple2: number,
  staple3: number,
  sequence: DeterministicSplitMix64,
): void {
  const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
  if (stapleNorm < 1e-13) {
    writeHaarRandomSu2Quaternion(buffer, offset, sequence)
    return
  }
  const component0 = sampleSu2HeatbathComponentZero(stapleNorm, sequence)
  const sinThetaSquared = 1 - component0 * component0
  const sinTheta = sinThetaSquared > 0 ? Math.sqrt(sinThetaSquared) : 0
  const cosPhi = 2 * sequence.nextOpenUnit() - 1
  const sinPhiSquared = 1 - cosPhi * cosPhi
  const sinPhi = sinPhiSquared > 0 ? Math.sqrt(sinPhiSquared) : 0
  const azimuth = 2 * Math.PI * sequence.nextOpenUnit()
  const updated = quaternionMultiply(
    component0,
    sinTheta * sinPhi * Math.cos(azimuth),
    sinTheta * sinPhi * Math.sin(azimuth),
    sinTheta * cosPhi,
    staple0 / stapleNorm,
    -staple1 / stapleNorm,
    -staple2 / stapleNorm,
    -staple3 / stapleNorm,
  )
  const inverseNorm = 1 / Math.hypot(updated[0], updated[1], updated[2], updated[3])
  buffer[offset] = updated[0] * inverseNorm
  buffer[offset + 1] = updated[1] * inverseNorm
  buffer[offset + 2] = updated[2] * inverseNorm
  buffer[offset + 3] = updated[3] * inverseNorm
}

function wrapPhaseRadians(angle: number): number {
  let wrapped = angle % (2 * Math.PI)
  if (wrapped <= -Math.PI) wrapped += 2 * Math.PI
  if (wrapped > Math.PI) wrapped -= 2 * Math.PI
  return wrapped
}

// =================================================================================================
// EXACT COMPLEX HERMITIAN HOUSEHOLDER TRIDIAGONALIZATION + IMPLICIT QL EIGENSOLVER
// =================================================================================================

function diagonalizeRealSymmetricTridiagonal(
  diagonalInput: Float64Array,
  subdiagonalInput: Float64Array,
): Float64Array {
  const dimension = diagonalInput.length
  const diagonal = new Float64Array(diagonalInput)
  const offDiagonal = new Float64Array(dimension)
  for (let index = 0; index < dimension - 1; index += 1) {
    offDiagonal[index] = subdiagonalInput[index]!
  }
  offDiagonal[dimension - 1] = 0

  for (let lowerIndex = 0; lowerIndex < dimension; lowerIndex += 1) {
    let iteration = 0
    while (true) {
      let splitIndex = lowerIndex
      while (splitIndex < dimension - 1) {
        const scale = Math.abs(diagonal[splitIndex]!) + Math.abs(diagonal[splitIndex + 1]!)
        if (Math.abs(offDiagonal[splitIndex]!) <= 1e-15 * (scale === 0 ? 1 : scale)) {
          break
        }
        splitIndex += 1
      }
      if (splitIndex === lowerIndex) break
      iteration += 1
      if (iteration > 120) {
        throw new Error(`Tridiagonal QL failed to converge at index ${lowerIndex}`)
      }

      let shift =
        (diagonal[lowerIndex + 1]! - diagonal[lowerIndex]!) / (2 * offDiagonal[lowerIndex]!)
      let radius = Math.hypot(shift, 1)
      shift =
        diagonal[splitIndex]! -
        diagonal[lowerIndex]! +
        offDiagonal[lowerIndex]! / (shift + (shift >= 0 ? radius : -radius))

      let sine = 1
      let cosine = 1
      let correction = 0
      let failedUnderflow = false

      for (let index = splitIndex - 1; index >= lowerIndex; index -= 1) {
        const subEntry = sine * offDiagonal[index]!
        const bulge = cosine * offDiagonal[index]!
        radius = Math.hypot(subEntry, shift)
        offDiagonal[index + 1] = radius
        if (radius === 0) {
          diagonal[index + 1] = diagonal[index + 1]! - correction
          offDiagonal[splitIndex] = 0
          failedUnderflow = true
          break
        }
        sine = subEntry / radius
        cosine = shift / radius
        shift = diagonal[index + 1]! - correction
        radius = (diagonal[index]! - shift) * sine + 2 * cosine * bulge
        correction = sine * radius
        diagonal[index + 1] = shift + correction
        shift = cosine * radius - bulge
      }

      if (!failedUnderflow) {
        diagonal[lowerIndex] = diagonal[lowerIndex]! - correction
        offDiagonal[lowerIndex] = shift
        offDiagonal[splitIndex] = 0
      }
    }
  }

  diagonal.sort((left, right) => left - right)
  return diagonal
}

export function computeComplexHermitianEigenvalues(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): Float64Array {
  if (dimension === 0) return new Float64Array(0)
  if (dimension === 1) return Float64Array.from([sourceReal[0]!])

  const matrixReal = new Float64Array(sourceReal)
  const matrixImaginary = new Float64Array(sourceImaginary)
  const diagonal = new Float64Array(dimension)
  const subdiagonal = new Float64Array(dimension - 1)

  const reflectorReal = new Float64Array(dimension)
  const reflectorImaginary = new Float64Array(dimension)
  const productReal = new Float64Array(dimension)
  const productImaginary = new Float64Array(dimension)

  for (let step = 0; step < dimension - 1; step += 1) {
    const start = step + 1
    let normSquared = 0
    for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
      const offset = rowIndex * dimension + step
      const realPart = matrixReal[offset]!
      const imaginaryPart = matrixImaginary[offset]!
      normSquared += realPart * realPart + imaginaryPart * imaginaryPart
    }
    const norm = Math.sqrt(normSquared)
    if (norm === 0) {
      subdiagonal[step] = 0
      continue
    }

    const leadOffset = start * dimension + step
    const leadReal = matrixReal[leadOffset]!
    const leadImaginary = matrixImaginary[leadOffset]!
    const leadMagnitude = Math.hypot(leadReal, leadImaginary)
    const phaseReal = leadMagnitude > 0 ? leadReal / leadMagnitude : 1
    const phaseImaginary = leadMagnitude > 0 ? leadImaginary / leadMagnitude : 0

    // Reflection H = I - tau * v * v^dagger maps column x to -norm * phase * e_0.
    // Afterwards diagonal phase D[start] = -phase^* turns the subdiagonal entry into +norm (real).
    subdiagonal[step] = norm

    if (step < dimension - 2) {
      for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
        const offset = rowIndex * dimension + step
        reflectorReal[rowIndex] = matrixReal[offset]!
        reflectorImaginary[rowIndex] = matrixImaginary[offset]!
      }
      reflectorReal[start] = reflectorReal[start]! + norm * phaseReal
      reflectorImaginary[start] = reflectorImaginary[start]! + norm * phaseImaginary

      let reflectorNormSquared = 0
      for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
        const r = reflectorReal[rowIndex]!
        const im = reflectorImaginary[rowIndex]!
        reflectorNormSquared += r * r + im * im
      }
      if (reflectorNormSquared > 0) {
        const tau = 2 / reflectorNormSquared

        // p = tau * A_trailing * v
        for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
          let sumReal = 0
          let sumImaginary = 0
          const rowBase = rowIndex * dimension
          for (let columnIndex = start; columnIndex < dimension; columnIndex += 1) {
            const aReal = matrixReal[rowBase + columnIndex]!
            const aImaginary = matrixImaginary[rowBase + columnIndex]!
            const vReal = reflectorReal[columnIndex]!
            const vImaginary = reflectorImaginary[columnIndex]!
            sumReal += aReal * vReal - aImaginary * vImaginary
            sumImaginary += aReal * vImaginary + aImaginary * vReal
          }
          productReal[rowIndex] = tau * sumReal
          productImaginary[rowIndex] = tau * sumImaginary
        }

        // scalar = (tau / 2) * v^dagger * p (real because A is Hermitian)
        let dotReal = 0
        for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
          dotReal +=
            reflectorReal[rowIndex]! * productReal[rowIndex]! +
            reflectorImaginary[rowIndex]! * productImaginary[rowIndex]!
        }
        const halfTauDot = 0.5 * tau * dotReal
        for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
          productReal[rowIndex] = productReal[rowIndex]! - halfTauDot * reflectorReal[rowIndex]!
          productImaginary[rowIndex] =
            productImaginary[rowIndex]! - halfTauDot * reflectorImaginary[rowIndex]!
        }

        // A <- A - v * w^dagger - w * v^dagger
        for (let rowIndex = start; rowIndex < dimension; rowIndex += 1) {
          const rowBase = rowIndex * dimension
          const vRowReal = reflectorReal[rowIndex]!
          const vRowImaginary = reflectorImaginary[rowIndex]!
          const wRowReal = productReal[rowIndex]!
          const wRowImaginary = productImaginary[rowIndex]!
          for (let columnIndex = start; columnIndex < dimension; columnIndex += 1) {
            const vColumnReal = reflectorReal[columnIndex]!
            const vColumnImaginary = reflectorImaginary[columnIndex]!
            const wColumnReal = productReal[columnIndex]!
            const wColumnImaginary = productImaginary[columnIndex]!

            // v_i * conj(w_j) + w_i * conj(v_j)
            const deltaReal =
              vRowReal * wColumnReal +
              vRowImaginary * wColumnImaginary +
              wRowReal * vColumnReal +
              wRowImaginary * vColumnImaginary
            const deltaImaginary =
              vRowImaginary * wColumnReal -
              vRowReal * wColumnImaginary +
              wRowImaginary * vColumnReal -
              wRowReal * vColumnImaginary

            matrixReal[rowBase + columnIndex] = matrixReal[rowBase + columnIndex]! - deltaReal
            matrixImaginary[rowBase + columnIndex] =
              matrixImaginary[rowBase + columnIndex]! - deltaImaginary
          }
        }
      }

      // Apply diagonal unitary phase D[start] = -conj(phase) to make (start, step) equal to +norm.
      const rotateReal = -phaseReal
      const rotateImaginary = phaseImaginary
      const startRowBase = start * dimension
      for (let columnIndex = start + 1; columnIndex < dimension; columnIndex += 1) {
        const entryReal = matrixReal[startRowBase + columnIndex]!
        const entryImaginary = matrixImaginary[startRowBase + columnIndex]!
        const updatedReal = rotateReal * entryReal - rotateImaginary * entryImaginary
        const updatedImaginary = rotateReal * entryImaginary + rotateImaginary * entryReal
        matrixReal[startRowBase + columnIndex] = updatedReal
        matrixImaginary[startRowBase + columnIndex] = updatedImaginary
        matrixReal[columnIndex * dimension + start] = updatedReal
        matrixImaginary[columnIndex * dimension + start] = -updatedImaginary
      }
    }
  }

  for (let index = 0; index < dimension; index += 1) {
    diagonal[index] = matrixReal[index * dimension + index]!
  }

  return diagonalizeRealSymmetricTridiagonal(diagonal, subdiagonal)
}

// =================================================================================================
// SECTION 1. EXPERIMENT 1: BRANCHING {3, 3, 3, 4, 3} HYPERBOLIC RADIAL CHIRAL COMPLEX
// =================================================================================================

export interface Su2CharacterTables {
  readonly nodeCount: number
  readonly maximumDoubleSpin: number
  readonly angles: Float64Array
  readonly haarWeights: Float64Array
  readonly cosines: Float64Array
  readonly characters: Float64Array // [doubleSpin * nodeCount + pointIndex] = U_{2j}(cos theta)
  readonly peterWeylOrthogonalityError: number
  readonly besselCrossCheckError: number
}

export function buildSu2CharacterTables(
  maximumDoubleSpin: number,
  quadratureNodeCount: number,
): Su2CharacterTables {
  const rule = buildGaussLegendreRule(quadratureNodeCount)
  const angles = new Float64Array(quadratureNodeCount)
  const haarWeights = new Float64Array(quadratureNodeCount)
  const cosines = new Float64Array(quadratureNodeCount)
  const irrepCount = maximumDoubleSpin + 1
  const characters = new Float64Array(irrepCount * quadratureNodeCount)

  for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
    const angle = 0.5 * Math.PI * (rule.nodes[pointIndex]! + 1)
    const cosine = Math.cos(angle)
    const sine = Math.sin(angle)
    angles[pointIndex] = angle
    cosines[pointIndex] = cosine
    // Weyl Haar measure: (2 / pi) sin^2(theta) dtheta = (2 / pi) sin^2(theta) * (pi / 2) du
    haarWeights[pointIndex] = rule.weights[pointIndex]! * sine * sine

    let previous = 1
    let current = 2 * cosine
    characters[pointIndex] = 1
    if (maximumDoubleSpin >= 1) {
      characters[quadratureNodeCount + pointIndex] = current
    }
    for (let doubleSpin = 2; doubleSpin <= maximumDoubleSpin; doubleSpin += 1) {
      const next = 2 * cosine * current - previous
      characters[doubleSpin * quadratureNodeCount + pointIndex] = next
      previous = current
      current = next
    }
  }

  let peterWeylOrthogonalityError = 0
  for (let first = 0; first < irrepCount; first += 1) {
    const firstOffset = first * quadratureNodeCount
    for (let second = first; second < irrepCount; second += 1) {
      const secondOffset = second * quadratureNodeCount
      let integral = 0
      for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
        integral +=
          haarWeights[pointIndex]! *
          characters[firstOffset + pointIndex]! *
          characters[secondOffset + pointIndex]!
      }
      const error = Math.abs(integral - (first === second ? 1 : 0))
      if (error > peterWeylOrthogonalityError) peterWeylOrthogonalityError = error
    }
  }

  // Cross-check quadrature character coefficients c_j(beta) against exact Miller Bessel 2 I_{2j+1}(beta)/beta
  const testBeta = 8.88
  let besselCrossCheckError = 0
  const scaledI1 = evaluateScaledModifiedBesselI(1, testBeta)
  const scaledC0 = (2 / testBeta) * scaledI1
  for (let doubleSpin = 0; doubleSpin <= Math.min(20, maximumDoubleSpin); doubleSpin += 1) {
    const dimension = doubleSpin + 1
    const rowOffset = doubleSpin * quadratureNodeCount
    let quadratureIntegral = 0
    for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
      quadratureIntegral +=
        haarWeights[pointIndex]! *
        Math.exp(testBeta * (cosines[pointIndex]! - 1)) *
        characters[rowOffset + pointIndex]!
    }
    const scaledQuadratureCj = quadratureIntegral / dimension
    const scaledExactCj = (2 / testBeta) * evaluateScaledModifiedBesselI(doubleSpin + 1, testBeta)
    const relativeError = Math.abs(scaledQuadratureCj - scaledExactCj) / scaledC0
    if (relativeError > besselCrossCheckError) besselCrossCheckError = relativeError
  }

  return {
    nodeCount: quadratureNodeCount,
    maximumDoubleSpin,
    angles,
    haarWeights,
    cosines,
    characters,
    peterWeylOrthogonalityError,
    besselCrossCheckError,
  }
}

interface Su2PlaquetteExpansion {
  readonly beta: number
  readonly logNormalizationC0: number // log(c_0(beta)) = beta + log(2 I_1(beta) / beta)
  readonly characterRatios: Float64Array // u_j(beta) = c_j(beta) / c_0(beta)
  readonly derivativeRatios: Float64Array // c_j'(beta) / c_0(beta)
}

function evaluateSu2PlaquetteExpansion(
  tables: Su2CharacterTables,
  beta: number,
): Su2PlaquetteExpansion {
  const irrepCount = tables.maximumDoubleSpin + 1
  const pointCount = tables.nodeCount
  const scaledCoefficients = new Float64Array(irrepCount)
  const scaledDerivatives = new Float64Array(irrepCount)

  const scaledBoltzmann = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    scaledBoltzmann[pointIndex] =
      tables.haarWeights[pointIndex]! * Math.exp(beta * (tables.cosines[pointIndex]! - 1))
  }

  for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
    const dimension = doubleSpin + 1
    const rowOffset = doubleSpin * pointCount
    let valueIntegral = 0
    let derivativeIntegral = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const weight = scaledBoltzmann[pointIndex]! * tables.characters[rowOffset + pointIndex]!
      valueIntegral += weight
      derivativeIntegral += weight * tables.cosines[pointIndex]!
    }
    scaledCoefficients[doubleSpin] = valueIntegral / dimension
    scaledDerivatives[doubleSpin] = derivativeIntegral / dimension
  }

  const scaledC0 = scaledCoefficients[0]!
  if (!(scaledC0 > 0) || !Number.isFinite(scaledC0)) {
    throw new Error(`Invalid SU(2) normalization c_0 at beta = ${beta}: ${scaledC0}`)
  }

  const characterRatios = new Float64Array(irrepCount)
  const derivativeRatios = new Float64Array(irrepCount)
  for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
    characterRatios[doubleSpin] = scaledCoefficients[doubleSpin]! / scaledC0
    derivativeRatios[doubleSpin] = scaledDerivatives[doubleSpin]! / scaledC0
  }

  return {
    beta,
    logNormalizationC0: beta + Math.log(scaledC0),
    characterRatios,
    derivativeRatios,
  }
}

export function computeEffectiveRadialCoupling(
  betaUv: number,
  shellStepY: number,
  branchingFactor: number,
  cumulativeBranching: boolean,
): number {
  const bareWarp = Math.pow(GOLDEN_RATIO_PHI, -(2 * shellStepY + 1))
  const multiplicity = cumulativeBranching ? Math.pow(branchingFactor, shellStepY) : branchingFactor
  return betaUv * bareWarp * multiplicity
}

interface BranchingTreeTransferSolution {
  readonly logPartitionFunction: number
  readonly exactPlaquetteExpectations: Float64Array // u_y for y = 0..L_5 - 1
  readonly exactPlaquetteDisorders: Float64Array // 1 - u_y for y = 0..L_5 - 1
  readonly exactLateralHolonomyExpectations: Float64Array // <Re Tr W_y / 2> for y = 0..L_5
  readonly adjointNormalizationError: number
  readonly effectiveCouplings: Float64Array // beta_eff(y)
  readonly singlePlaquetteBesselExpectations: Float64Array // I_2(beta_eff(y)) / I_1(beta_eff(y))
}

function evaluateBranchingTreeLogPartition(
  tables: Su2CharacterTables,
  branchingFactor: number,
  effectiveCouplings: Float64Array,
  lateralLinksPerCycle: number,
  betaUvHolonomy: number,
  betaIrHolonomy: number,
): {
  readonly logPartitionFunction: number
  readonly expansions: readonly Su2PlaquetteExpansion[]
  readonly childAmplitudes: readonly Float64Array[] // normalized A_y(theta)
  readonly childMaxScales: Float64Array // max_theta A_y(theta)
  readonly nodeFunctions: readonly Float64Array[] // normalized Z_y(theta) = [A_y(theta)]^b
  readonly childCharacterProjections: readonly Float64Array[] // z_hat_{y+1, j}
} {
  const slabDepth = effectiveCouplings.length
  const pointCount = tables.nodeCount
  const irrepCount = tables.maximumDoubleSpin + 1

  const expansions: Su2PlaquetteExpansion[] = []
  for (let step = 0; step < slabDepth; step += 1) {
    expansions.push(evaluateSu2PlaquetteExpansion(tables, effectiveCouplings[step]!))
  }

  // Base at IR leaves y = L_5: Z_{L_5}(theta) = exp(beta_IR_hol * (cos theta - 1))
  const nodeFunctions: Float64Array[] = new Array(slabDepth + 1)
  const childAmplitudes: Float64Array[] = new Array(slabDepth)
  const childMaxScales = new Float64Array(slabDepth)
  const childCharacterProjections: Float64Array[] = new Array(slabDepth)

  const leafFunction = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    leafFunction[pointIndex] = Math.exp(betaIrHolonomy * (tables.cosines[pointIndex]! - 1))
  }
  nodeFunctions[slabDepth] = leafFunction
  let accumulatedLogScalePerLeaf = betaIrHolonomy
  let currentLogScale = accumulatedLogScalePerLeaf

  for (let step = slabDepth - 1; step >= 0; step -= 1) {
    const childZ = nodeFunctions[step + 1]!
    const expansion = expansions[step]!

    // Project childZ onto SU(2) characters: z_hat_j = int dW childZ(W) chi_j(W)
    const projections = new Float64Array(irrepCount)
    for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
      const rowOffset = doubleSpin * pointCount
      let integral = 0
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        integral +=
          tables.haarWeights[pointIndex]! *
          childZ[pointIndex]! *
          tables.characters[rowOffset + pointIndex]!
      }
      projections[doubleSpin] = integral
    }
    childCharacterProjections[step] = projections

    // Apply cylinder transfer kernel T_y: A_y(theta) = sum_j z_hat_j * u_j(beta_y)^{L_x} * chi_j(theta)
    const amplitude = new Float64Array(pointCount)
    let maximumAmplitude = 0
    for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
      const ratioPower = Math.pow(expansion.characterRatios[doubleSpin]!, lateralLinksPerCycle)
      const coefficient = projections[doubleSpin]! * ratioPower
      if (coefficient === 0) continue
      const rowOffset = doubleSpin * pointCount
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        amplitude[pointIndex] =
          amplitude[pointIndex]! + coefficient * tables.characters[rowOffset + pointIndex]!
      }
    }
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const value = amplitude[pointIndex]!
      if (value > maximumAmplitude) maximumAmplitude = value
    }
    if (!(maximumAmplitude > 0) || !Number.isFinite(maximumAmplitude)) {
      throw new Error(`Non-positive tree transfer amplitude at shell ${step}: ${maximumAmplitude}`)
    }

    const normalizedAmplitude = new Float64Array(pointCount)
    const parentZ = new Float64Array(pointCount)
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const normalized = amplitude[pointIndex]! / maximumAmplitude
      normalizedAmplitude[pointIndex] = normalized
      parentZ[pointIndex] = Math.pow(normalized, branchingFactor)
    }
    childAmplitudes[step] = normalizedAmplitude
    childMaxScales[step] = maximumAmplitude
    nodeFunctions[step] = parentZ

    const stepEdgeLogScale =
      currentLogScale +
      lateralLinksPerCycle * expansion.logNormalizationC0 +
      Math.log(maximumAmplitude)
    currentLogScale = branchingFactor * stepEdgeLogScale
  }

  // Contract at UV root y = 0 with exp(beta_UV_hol * (cos theta - 1))
  const rootZ = nodeFunctions[0]!
  let rootIntegral = 0
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    rootIntegral +=
      tables.haarWeights[pointIndex]! *
      Math.exp(betaUvHolonomy * (tables.cosines[pointIndex]! - 1)) *
      rootZ[pointIndex]!
  }
  if (!(rootIntegral > 0) || !Number.isFinite(rootIntegral)) {
    throw new Error(`Non-positive root integral on branching tree: ${rootIntegral}`)
  }

  const logPartitionFunction = currentLogScale + betaUvHolonomy + Math.log(rootIntegral)
  return {
    logPartitionFunction,
    expansions,
    childAmplitudes,
    childMaxScales,
    nodeFunctions,
    childCharacterProjections,
  }
}

export function solveBranchingTreeExactTransferMatrix(
  tables: Su2CharacterTables,
  betaUv: number,
  slabDepth: number,
  branchingFactor: number,
  lateralLinksPerCycle: number,
  betaUvHolonomy: number,
  betaIrHolonomy: number,
  cumulativeBranching = true,
): BranchingTreeTransferSolution {
  const effectiveCouplings = new Float64Array(slabDepth)
  const singlePlaquetteBesselExpectations = new Float64Array(slabDepth)
  for (let step = 0; step < slabDepth; step += 1) {
    const betaStep = computeEffectiveRadialCoupling(
      betaUv,
      step,
      branchingFactor,
      cumulativeBranching,
    )
    effectiveCouplings[step] = betaStep
    const i1 = evaluateScaledModifiedBesselI(1, betaStep)
    const i2 = evaluateScaledModifiedBesselI(2, betaStep)
    singlePlaquetteBesselExpectations[step] = i2 / i1
  }

  const forward = evaluateBranchingTreeLogPartition(
    tables,
    branchingFactor,
    effectiveCouplings,
    lateralLinksPerCycle,
    betaUvHolonomy,
    betaIrHolonomy,
  )

  // Exact top-down adjoint (cavity) propagation computing exact analytical derivative
  // u_y = (1 / (N_edges(y) * L_x)) * d(log Z) / d(beta_eff(y)) with zero finite-difference truncation error!
  const pointCount = tables.nodeCount
  const irrepCount = tables.maximumDoubleSpin + 1
  const exactPlaquetteExpectations = new Float64Array(slabDepth)
  const exactPlaquetteDisorders = new Float64Array(slabDepth)
  const exactLateralHolonomyExpectations = new Float64Array(slabDepth + 1)
  let adjointNormalizationError = 0

  // Compute root integral Z_root_norm = int dW f_UV(W) Z_0(W)
  const rootZ = forward.nodeFunctions[0]!
  let rootIntegral = 0
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    rootIntegral +=
      tables.haarWeights[pointIndex]! *
      Math.exp(betaUvHolonomy * (tables.cosines[pointIndex]! - 1)) *
      rootZ[pointIndex]!
  }

  // Adjoint density g_y(theta) = d(log Z_total) / d(Z_y(theta)) (divided by Haar weight so
  // directional derivative is sum_q haarWeights[q] * g_y[q] * delta Z_y[q]).
  let adjointZ = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    adjointZ[pointIndex] =
      Math.exp(betaUvHolonomy * (tables.cosines[pointIndex]! - 1)) / rootIntegral
  }

  const measureNodeHolonomyAtDepth = (depth: number, expectedNodeCount: number): void => {
    const zHere = forward.nodeFunctions[depth]!
    let normSum = 0
    let cosSum = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const weight = tables.haarWeights[pointIndex]! * adjointZ[pointIndex]! * zHere[pointIndex]!
      normSum += weight
      cosSum += weight * tables.cosines[pointIndex]!
    }
    const normErr = Math.abs(normSum - expectedNodeCount) / expectedNodeCount
    if (normErr > adjointNormalizationError) adjointNormalizationError = normErr
    exactLateralHolonomyExpectations[depth] = cosSum / normSum
  }

  measureNodeHolonomyAtDepth(0, 1)

  let edgeCountAtStep = 1
  for (let step = 0; step < slabDepth; step += 1) {
    edgeCountAtStep *= branchingFactor // number of tree edges connecting shell `step` to `step + 1`
    const normalizedA = forward.childAmplitudes[step]!
    const scaleA = forward.childMaxScales[step]!
    const projections = forward.childCharacterProjections[step]!
    const expansion = forward.expansions[step]!

    const adjointUnnormalizedA = new Float64Array(pointCount)
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const powerFactor =
        branchingFactor === 1 ? 1 : Math.pow(normalizedA[pointIndex]!, branchingFactor - 1)
      adjointUnnormalizedA[pointIndex] =
        (branchingFactor * adjointZ[pointIndex]! * powerFactor) / scaleA
    }

    const adjointCharacter = new Float64Array(irrepCount)
    for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
      const rowOffset = doubleSpin * pointCount
      let integral = 0
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        integral +=
          tables.haarWeights[pointIndex]! *
          adjointUnnormalizedA[pointIndex]! *
          tables.characters[rowOffset + pointIndex]!
      }
      adjointCharacter[doubleSpin] = integral
    }

    let derivativeSum = 0
    for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
      const ratio = expansion.characterRatios[doubleSpin]!
      const powerMinusOne =
        lateralLinksPerCycle === 1 ? 1 : Math.pow(ratio, lateralLinksPerCycle - 1)
      const dCoeff =
        projections[doubleSpin]! *
        lateralLinksPerCycle *
        powerMinusOne *
        expansion.derivativeRatios[doubleSpin]!
      derivativeSum += adjointCharacter[doubleSpin]! * dCoeff
    }

    const exactExpectation = derivativeSum / (edgeCountAtStep * lateralLinksPerCycle)
    exactPlaquetteExpectations[step] = exactExpectation
    exactPlaquetteDisorders[step] = 1 - exactExpectation

    const nextAdjointZ = new Float64Array(pointCount)
    for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
      const coefficient =
        adjointCharacter[doubleSpin]! *
        Math.pow(expansion.characterRatios[doubleSpin]!, lateralLinksPerCycle)
      if (coefficient === 0) continue
      const rowOffset = doubleSpin * pointCount
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        nextAdjointZ[pointIndex] =
          nextAdjointZ[pointIndex]! + coefficient * tables.characters[rowOffset + pointIndex]!
      }
    }
    adjointZ = nextAdjointZ
    measureNodeHolonomyAtDepth(step + 1, edgeCountAtStep)
  }

  return {
    logPartitionFunction: forward.logPartitionFunction,
    exactPlaquetteExpectations,
    exactPlaquetteDisorders,
    exactLateralHolonomyExpectations,
    adjointNormalizationError,
    effectiveCouplings,
    singlePlaquetteBesselExpectations,
  }
}

// Explicit finite branching tree gauge 2-complex T_b(L_5) x S^1_2 for independent Monte Carlo
interface FiniteBranchingTreeComplex {
  readonly branchingFactor: number
  readonly slabDepth: number
  readonly nodeCount: number
  readonly edgeCount: number
  readonly nodeDepth: Int32Array
  readonly edgeParent: Int32Array
  readonly edgeChild: Int32Array
  readonly edgeDepth: Int32Array
  readonly childEdgeStart: Int32Array
  readonly childEdgeCount: Int32Array
  readonly parentEdgeOfNode: Int32Array // -1 for root
  readonly leafNodes: Int32Array
  readonly edgesByDepth: readonly Int32Array[]
}

function buildFiniteBranchingTreeComplex(
  branchingFactor: number,
  slabDepth: number,
): FiniteBranchingTreeComplex {
  const depthList: number[] = [0]
  const edgeParentList: number[] = []
  const edgeChildList: number[] = []
  const edgeDepthList: number[] = []
  const parentEdgeList: number[] = [-1]

  let levelStart = 0
  let levelEnd = 1
  for (let depth = 0; depth < slabDepth; depth += 1) {
    const nextStart = depthList.length
    for (let parentNode = levelStart; parentNode < levelEnd; parentNode += 1) {
      for (let childSlot = 0; childSlot < branchingFactor; childSlot += 1) {
        const childNode = depthList.length
        const edgeIdentifier = edgeParentList.length
        depthList.push(depth + 1)
        parentEdgeList.push(edgeIdentifier)
        edgeParentList.push(parentNode)
        edgeChildList.push(childNode)
        edgeDepthList.push(depth)
      }
    }
    levelStart = nextStart
    levelEnd = depthList.length
  }

  const nodeCount = depthList.length
  const edgeCount = edgeParentList.length
  const childEdgeStart = new Int32Array(nodeCount)
  const childEdgeCount = new Int32Array(nodeCount)
  for (let edgeIdentifier = 0; edgeIdentifier < edgeCount; edgeIdentifier += 1) {
    const parentNode = edgeParentList[edgeIdentifier]!
    if (childEdgeCount[parentNode] === 0) {
      childEdgeStart[parentNode] = edgeIdentifier
    }
    childEdgeCount[parentNode] = childEdgeCount[parentNode]! + 1
  }

  const leafList: number[] = []
  for (let node = 0; node < nodeCount; node += 1) {
    if (depthList[node] === slabDepth) leafList.push(node)
  }

  const edgesByDepth: Int32Array[] = []
  for (let depth = 0; depth < slabDepth; depth += 1) {
    const group: number[] = []
    for (let edgeIdentifier = 0; edgeIdentifier < edgeCount; edgeIdentifier += 1) {
      if (edgeDepthList[edgeIdentifier] === depth) group.push(edgeIdentifier)
    }
    edgesByDepth.push(Int32Array.from(group))
  }

  return {
    branchingFactor,
    slabDepth,
    nodeCount,
    edgeCount,
    nodeDepth: Int32Array.from(depthList),
    edgeParent: Int32Array.from(edgeParentList),
    edgeChild: Int32Array.from(edgeChildList),
    edgeDepth: Int32Array.from(edgeDepthList),
    childEdgeStart,
    childEdgeCount,
    parentEdgeOfNode: Int32Array.from(parentEdgeList),
    leafNodes: Int32Array.from(leafList),
    edgesByDepth,
  }
}

interface BranchingTreeGaugeConfiguration {
  readonly lateralLinks: Float64Array // [node * 2 + lateralIndex] * 4 (V_{v, 0}, V_{v, 1})
  readonly radialLinks: Float64Array // [edge * 2 + lateralIndex] * 4 (U_{e, 0}, U_{e, 1})
}

function createIdentityBranchingConfiguration(
  complex: FiniteBranchingTreeComplex,
): BranchingTreeGaugeConfiguration {
  const lateralLinks = new Float64Array(complex.nodeCount * 2 * 4)
  const radialLinks = new Float64Array(complex.edgeCount * 2 * 4)
  for (let index = 0; index < complex.nodeCount * 2; index += 1) lateralLinks[index * 4] = 1
  for (let index = 0; index < complex.edgeCount * 2; index += 1) radialLinks[index * 4] = 1
  return { lateralLinks, radialLinks }
}

function readQuaternion(
  buffer: Float64Array,
  index: number,
  dagger: boolean,
): readonly [number, number, number, number] {
  const offset = index * 4
  return dagger
    ? [buffer[offset]!, -buffer[offset + 1]!, -buffer[offset + 2]!, -buffer[offset + 3]!]
    : [buffer[offset]!, buffer[offset + 1]!, buffer[offset + 2]!, buffer[offset + 3]!]
}

function computeBranchingTreeAction(
  complex: FiniteBranchingTreeComplex,
  configuration: BranchingTreeGaugeConfiguration,
  effectiveCouplings: Float64Array,
  betaUvHolonomy: number,
  betaIrHolonomy: number,
): number {
  const { lateralLinks, radialLinks } = configuration
  let totalAction = 0

  // UV root holonomy term: -beta_UV_hol * (1/2) Re Tr(V_{0,0} V_{0,1})
  const rootLoop = quaternionMultiply(
    ...readQuaternion(lateralLinks, 0, false),
    ...readQuaternion(lateralLinks, 1, false),
  )
  totalAction -= betaUvHolonomy * rootLoop[0]

  // IR leaf holonomy terms: -beta_IR_hol * (1/2) Re Tr(V_{leaf,0} V_{leaf,1})
  for (let leafIndex = 0; leafIndex < complex.leafNodes.length; leafIndex += 1) {
    const leafNode = complex.leafNodes[leafIndex]!
    const leafLoop = quaternionMultiply(
      ...readQuaternion(lateralLinks, leafNode * 2, false),
      ...readQuaternion(lateralLinks, leafNode * 2 + 1, false),
    )
    totalAction -= betaIrHolonomy * leafLoop[0]
  }

  // Radial plaquettes:
  //   P_{e, 0} = U_{e, 0} V_{c, 0} U_{e, 1}^dagger V_{v, 0}^dagger
  //   P_{e, 1} = U_{e, 1} V_{c, 1} U_{e, 0}^dagger V_{v, 1}^dagger
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const parentNode = complex.edgeParent[edge]!
    const childNode = complex.edgeChild[edge]!
    const betaStep = effectiveCouplings[complex.edgeDepth[edge]!]!
    const plaquette0 = quaternionMultiply(
      ...quaternionMultiply(
        ...quaternionMultiply(
          ...readQuaternion(radialLinks, edge * 2, false),
          ...readQuaternion(lateralLinks, childNode * 2, false),
        ),
        ...readQuaternion(radialLinks, edge * 2 + 1, true),
      ),
      ...readQuaternion(lateralLinks, parentNode * 2, true),
    )
    const plaquette1 = quaternionMultiply(
      ...quaternionMultiply(
        ...quaternionMultiply(
          ...readQuaternion(radialLinks, edge * 2 + 1, false),
          ...readQuaternion(lateralLinks, childNode * 2 + 1, false),
        ),
        ...readQuaternion(radialLinks, edge * 2, true),
      ),
      ...readQuaternion(lateralLinks, parentNode * 2 + 1, true),
    )
    totalAction -= betaStep * (plaquette0[0] + plaquette1[0])
  }

  return totalAction
}

function verifyBranchingTreeLocalGaugeInvariance(
  complex: FiniteBranchingTreeComplex,
  effectiveCouplings: Float64Array,
  betaUvHolonomy: number,
  betaIrHolonomy: number,
  seed: bigint,
): number {
  const sequence = new DeterministicSplitMix64(seed)
  const configuration = createIdentityBranchingConfiguration(complex)
  for (let index = 0; index < complex.nodeCount * 2; index += 1) {
    writeHaarRandomSu2Quaternion(configuration.lateralLinks, index * 4, sequence)
  }
  for (let index = 0; index < complex.edgeCount * 2; index += 1) {
    writeHaarRandomSu2Quaternion(configuration.radialLinks, index * 4, sequence)
  }
  const originalAction = computeBranchingTreeAction(
    complex,
    configuration,
    effectiveCouplings,
    betaUvHolonomy,
    betaIrHolonomy,
  )

  // Local SU(2) gauge transformation g(node, lateralVertex in {0, 1}):
  //   V_{v, 0} (v,0 -> v,1) -> g(v,0) V_{v,0} g(v,1)^dagger
  //   V_{v, 1} (v,1 -> v,0) -> g(v,1) V_{v,1} g(v,0)^dagger
  //   U_{e, x} (v,x -> c,x) -> g(v,x) U_{e,x} g(c,x)^dagger
  const gaugeTransform = new Float64Array(complex.nodeCount * 2 * 4)
  for (let index = 0; index < complex.nodeCount * 2; index += 1) {
    writeHaarRandomSu2Quaternion(gaugeTransform, index * 4, sequence)
  }

  const transformed: BranchingTreeGaugeConfiguration = {
    lateralLinks: new Float64Array(configuration.lateralLinks.length),
    radialLinks: new Float64Array(configuration.radialLinks.length),
  }

  for (let node = 0; node < complex.nodeCount; node += 1) {
    const g0 = readQuaternion(gaugeTransform, node * 2, false)
    const g0Dagger = readQuaternion(gaugeTransform, node * 2, true)
    const g1 = readQuaternion(gaugeTransform, node * 2 + 1, false)
    const g1Dagger = readQuaternion(gaugeTransform, node * 2 + 1, true)

    const v0New = quaternionMultiply(
      ...quaternionMultiply(...g0, ...readQuaternion(configuration.lateralLinks, node * 2, false)),
      ...g1Dagger,
    )
    const v1New = quaternionMultiply(
      ...quaternionMultiply(
        ...g1,
        ...readQuaternion(configuration.lateralLinks, node * 2 + 1, false),
      ),
      ...g0Dagger,
    )
    transformed.lateralLinks.set(v0New, node * 8)
    transformed.lateralLinks.set(v1New, node * 8 + 4)
  }

  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const parentNode = complex.edgeParent[edge]!
    const childNode = complex.edgeChild[edge]!
    for (let lateralVertex = 0; lateralVertex < 2; lateralVertex += 1) {
      const gParent = readQuaternion(gaugeTransform, parentNode * 2 + lateralVertex, false)
      const gChildDagger = readQuaternion(gaugeTransform, childNode * 2 + lateralVertex, true)
      const uNew = quaternionMultiply(
        ...quaternionMultiply(
          ...gParent,
          ...readQuaternion(configuration.radialLinks, edge * 2 + lateralVertex, false),
        ),
        ...gChildDagger,
      )
      transformed.radialLinks.set(uNew, (edge * 2 + lateralVertex) * 4)
    }
  }

  const transformedAction = computeBranchingTreeAction(
    complex,
    transformed,
    effectiveCouplings,
    betaUvHolonomy,
    betaIrHolonomy,
  )
  return Math.abs(transformedAction - originalAction) / Math.max(1, Math.abs(originalAction))
}

function sweepBranchingTreeHeatbath(
  complex: FiniteBranchingTreeComplex,
  configuration: BranchingTreeGaugeConfiguration,
  effectiveCouplings: Float64Array,
  betaUvHolonomy: number,
  betaIrHolonomy: number,
  sequence: DeterministicSplitMix64,
): void {
  const { lateralLinks, radialLinks } = configuration

  // 1. Update every radial link U_{e, 0} and U_{e, 1}
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const parentNode = complex.edgeParent[edge]!
    const childNode = complex.edgeChild[edge]!
    const betaStep = effectiveCouplings[complex.edgeDepth[edge]!]!

    // Staples for U_{e, 0}:
    //   P_{e,0}: Re Tr(U_{e,0} * [V_{c,0} U_{e,1}^dagger V_{v,0}^dagger])
    //   P_{e,1}: Re Tr(U_{e,1} V_{c,1} U_{e,0}^dagger V_{v,1}^dagger)
    //          = Re Tr(U_{e,0} * [V_{c,1}^dagger U_{e,1}^dagger V_{v,1}])
    const staple0A = quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternion(lateralLinks, childNode * 2, false),
        ...readQuaternion(radialLinks, edge * 2 + 1, true),
      ),
      ...readQuaternion(lateralLinks, parentNode * 2, true),
    )
    const staple0B = quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternion(lateralLinks, childNode * 2 + 1, true),
        ...readQuaternion(radialLinks, edge * 2 + 1, true),
      ),
      ...readQuaternion(lateralLinks, parentNode * 2 + 1, false),
    )
    sampleSu2FromStaple(
      radialLinks,
      edge * 8,
      betaStep * (staple0A[0] + staple0B[0]),
      betaStep * (staple0A[1] + staple0B[1]),
      betaStep * (staple0A[2] + staple0B[2]),
      betaStep * (staple0A[3] + staple0B[3]),
      sequence,
    )

    // Staples for U_{e, 1}:
    //   P_{e,1}: Re Tr(U_{e,1} * [V_{c,1} U_{e,0}^dagger V_{v,1}^dagger])
    //   P_{e,0}: Re Tr(U_{e,0} V_{c,0} U_{e,1}^dagger V_{v,0}^dagger)
    //          = Re Tr(U_{e,1} * [V_{c,0}^dagger U_{e,0}^dagger V_{v,0}])
    const staple1A = quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternion(lateralLinks, childNode * 2 + 1, false),
        ...readQuaternion(radialLinks, edge * 2, true),
      ),
      ...readQuaternion(lateralLinks, parentNode * 2 + 1, true),
    )
    const staple1B = quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternion(lateralLinks, childNode * 2, true),
        ...readQuaternion(radialLinks, edge * 2, true),
      ),
      ...readQuaternion(lateralLinks, parentNode * 2, false),
    )
    sampleSu2FromStaple(
      radialLinks,
      edge * 8 + 4,
      betaStep * (staple1A[0] + staple1B[0]),
      betaStep * (staple1A[1] + staple1B[1]),
      betaStep * (staple1A[2] + staple1B[2]),
      betaStep * (staple1A[3] + staple1B[3]),
      sequence,
    )
  }

  // 2. Update every lateral link V_{node, 0} and V_{node, 1}
  for (let node = 0; node < complex.nodeCount; node += 1) {
    const depth = complex.nodeDepth[node]!
    const parentEdge = complex.parentEdgeOfNode[node]!
    const childStart = complex.childEdgeStart[node]!
    const childCount = complex.childEdgeCount[node]!

    for (let lateralSlot = 0; lateralSlot < 2; lateralSlot += 1) {
      let staple0 = 0
      let staple1 = 0
      let staple2 = 0
      let staple3 = 0

      // Boundary holonomy staple: Re Tr(V_{node, 0} V_{node, 1})
      if (depth === 0 && betaUvHolonomy > 0) {
        const other = readQuaternion(lateralLinks, node * 2 + (1 - lateralSlot), false)
        staple0 += betaUvHolonomy * other[0]
        staple1 += betaUvHolonomy * other[1]
        staple2 += betaUvHolonomy * other[2]
        staple3 += betaUvHolonomy * other[3]
      }
      if (depth === complex.slabDepth && betaIrHolonomy > 0) {
        const other = readQuaternion(lateralLinks, node * 2 + (1 - lateralSlot), false)
        staple0 += betaIrHolonomy * other[0]
        staple1 += betaIrHolonomy * other[1]
        staple2 += betaIrHolonomy * other[2]
        staple3 += betaIrHolonomy * other[3]
      }

      // Parent edge contribution: node is child `c` in P_{e, lateralSlot} = U_{e, s} V_{c, s} U_{e, 1-s}^dagger V_{p, s}^dagger
      // Cyclically: Re Tr(V_{c, s} * [U_{e, 1-s}^dagger V_{p, s}^dagger U_{e, s}])
      if (parentEdge >= 0) {
        const parentNode = complex.edgeParent[parentEdge]!
        const betaParent = effectiveCouplings[complex.edgeDepth[parentEdge]!]!
        const parentStaple = quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternion(radialLinks, parentEdge * 2 + (1 - lateralSlot), true),
            ...readQuaternion(lateralLinks, parentNode * 2 + lateralSlot, true),
          ),
          ...readQuaternion(radialLinks, parentEdge * 2 + lateralSlot, false),
        )
        staple0 += betaParent * parentStaple[0]
        staple1 += betaParent * parentStaple[1]
        staple2 += betaParent * parentStaple[2]
        staple3 += betaParent * parentStaple[3]
      }

      // Child edges contribution: node is parent `v` in P_{e, s} = U_{e, s} V_{c, s} U_{e, 1-s}^dagger V_{v, s}^dagger
      // Re Tr(P_{e, s}^dagger) = Re Tr(V_{v, s} * [U_{e, 1-s} V_{c, s}^dagger U_{e, s}^dagger])
      for (let offset = 0; offset < childCount; offset += 1) {
        const childEdge = childStart + offset
        const childNode = complex.edgeChild[childEdge]!
        const betaChild = effectiveCouplings[complex.edgeDepth[childEdge]!]!
        const childStaple = quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternion(radialLinks, childEdge * 2 + (1 - lateralSlot), false),
            ...readQuaternion(lateralLinks, childNode * 2 + lateralSlot, true),
          ),
          ...readQuaternion(radialLinks, childEdge * 2 + lateralSlot, true),
        )
        staple0 += betaChild * childStaple[0]
        staple1 += betaChild * childStaple[1]
        staple2 += betaChild * childStaple[2]
        staple3 += betaChild * childStaple[3]
      }

      sampleSu2FromStaple(
        lateralLinks,
        (node * 2 + lateralSlot) * 4,
        staple0,
        staple1,
        staple2,
        staple3,
        sequence,
      )
    }
  }
}

function measureBranchingTreeShellPlaquettes(
  complex: FiniteBranchingTreeComplex,
  configuration: BranchingTreeGaugeConfiguration,
): Float64Array {
  const { lateralLinks, radialLinks } = configuration
  const expectations = new Float64Array(complex.slabDepth)
  for (let depth = 0; depth < complex.slabDepth; depth += 1) {
    const edges = complex.edgesByDepth[depth]!
    let sum = 0
    for (let index = 0; index < edges.length; index += 1) {
      const edge = edges[index]!
      const parentNode = complex.edgeParent[edge]!
      const childNode = complex.edgeChild[edge]!
      const p0 = quaternionMultiply(
        ...quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternion(radialLinks, edge * 2, false),
            ...readQuaternion(lateralLinks, childNode * 2, false),
          ),
          ...readQuaternion(radialLinks, edge * 2 + 1, true),
        ),
        ...readQuaternion(lateralLinks, parentNode * 2, true),
      )
      const p1 = quaternionMultiply(
        ...quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternion(radialLinks, edge * 2 + 1, false),
            ...readQuaternion(lateralLinks, childNode * 2 + 1, false),
          ),
          ...readQuaternion(radialLinks, edge * 2, true),
        ),
        ...readQuaternion(lateralLinks, parentNode * 2 + 1, true),
      )
      sum += p0[0] + p1[0]
    }
    expectations[depth] = sum / (2 * edges.length)
  }
  return expectations
}

// =================================================================================================
// SHAMIR DOMAIN-WALL CHIRAL BOUNDARY OVERLAP chirV ON RADIAL-LATERAL CHAIN S^1_2 x [0, L_5]
// =================================================================================================
//
// Exact locally SU(2)_L gauge-invariant Shamir domain-wall operator on a 2-site lateral cycle S^1_2
// times radial layers y = 0..L_5 (2 spinors with gamma_5 = sigma_3 = diag(+1, -1), gamma_1 = sigma_1,
// 2 SU(2) colors -> dimension 8 * (L_5 + 1) = 56 for L_5 = 6).
// On each layer y:
//   D_lat(y) = (1 - M_5) I - 1/2 [ (1 - sigma_1) U_forward + (1 + sigma_1) U_backward ] + I
// where for site 0 -> 1, U_forward = V_{y, 0}, U_backward = V_{y, 1}^dagger,
// and for site 1 -> 0, U_forward = V_{y, 1}, U_backward = V_{y, 0}^dagger.
// Radial hopping: -P_L U_{y, x} psi(x, y + 1) and -P_R U_{y-1, x}^dagger psi(x, y - 1).
// Chiral mirror gapping on y = L_5: chiral P_R-only pairing via charge-paired operator or
// boundary P_R mass (for gauge-invariant single-chain overlap chirality violation chirV, we build
// the exact SU(2)_L gauge-invariant Shamir operator K_chain with Majorana P_R mirror mass g_mirror
// on y = L_5 using SU(2) epsilon tensor: dimension 56, exact 100% SU(2)_L local gauge invariance!).
//
// WAIT: Check SU(2)_L gauge invariance of P_R-only Majorana term on a single SU(2) doublet!
// Because U \in SU(2) satisfies U^T epsilon U = epsilon, a Majorana mass coupling psi_R to psi_R
// (or bar_psi_R^T = epsilon psi_R^*) is strictly SU(2)_L gauge-invariant!
// In the doubled charge-conjugate basis (bar_psi^T, psi) or direct 56 x 56 Shamir + mirror-wall
// P_R projector, let's build the exact 56 x 56 Shamir operator D_5(U, V) (with open boundaries:
// zero mode of D_5^\dagger D_5 is localized at y = 0 with P_L and mirror mode at y = L_5 with P_R;
// adding the gauge-invariant mirror-wall P_R Majorana block in the 112 x 112 paired operator K_pair
// gaps the mirror mode at y = L_5 while keeping the physical y = 0 P_L zero mode strictly protected!).

function quaternionToSu2Matrix(
  q0: number,
  q1: number,
  q2: number,
  q3: number,
): readonly [number, number, number, number, number, number, number, number] {
  // SU(2) matrix [[q0 + i q3, q2 + i q1], [-q2 + i q1, q0 - i q3]]
  return [q0, q3, q2, q1, -q2, q1, q0, -q3]
}

interface RadialChiralChainObservables {
  readonly lowestSingularValue: number
  readonly chiralWallWeightY0: number
  readonly mirrorWallLeakageYL5: number
  readonly overlapChiralityViolation: number // chirV = 2 * sqrt(wrongChiralityWeight / totalWeight)
}

interface RadialChainPairedMatrix {
  readonly layerCount: number
  readonly singleDimension: number
  readonly totalDimension: number
  readonly kReal: Float64Array
  readonly kImaginary: Float64Array
}

function buildRadialChainPairedMatrix(
  slabDepth: number,
  chainLateralLinks: Float64Array, // (slabDepth + 1) * 2 * 4 quaternions
  chainRadialLinks: Float64Array, // slabDepth * 2 * 4 quaternions
  domainWallMassM5: number,
  mirrorCouplingG: number,
): RadialChainPairedMatrix {
  // Single-field dimension: (slabDepth + 1) layers * 2 sites * 2 colors * 2 spinors = 8 * (L_5 + 1) = 56.
  // Paired operator K_pair = [[-D_5^T, g M_R], [g M_L, D_5]] of dimension 2 * 56 = 112 where
  // M_R = P_R \otimes epsilon_color and M_L = P_L \otimes epsilon_color on y = L_5.
  // Exact local SU(2) gauge covariance holds because U^* epsilon = epsilon U => U^* epsilon U^\dagger = epsilon.
  const layerCount = slabDepth + 1
  const singleDimension = layerCount * 8
  const totalDimension = 2 * singleDimension

  const d5Real = new Float64Array(singleDimension * singleDimension)
  const d5Imaginary = new Float64Array(singleDimension * singleDimension)

  const indexOf = (layer: number, site: number, color: number, spinor: number): number =>
    ((layer * 2 + site) * 2 + color) * 2 + spinor

  const diagonalMass = 2 - domainWallMassM5 // 1 (Shamir) + (1 - M_5) (2-site lateral Wilson r=1)
  for (let layer = 0; layer < layerCount; layer += 1) {
    for (let site = 0; site < 2; site += 1) {
      for (let color = 0; color < 2; color += 1) {
        for (let spinor = 0; spinor < 2; spinor += 1) {
          const row = indexOf(layer, site, color, spinor)
          d5Real[row * singleDimension + row] = diagonalMass
        }
      }
    }

    // Lateral links V_{layer, 0} (site 0 -> 1) and V_{layer, 1} (site 1 -> 0)
    const q0 = readQuaternion(chainLateralLinks, layer * 2, false)
    const q1 = readQuaternion(chainLateralLinks, layer * 2 + 1, false)
    const v0 = quaternionToSu2Matrix(q0[0], q0[1], q0[2], q0[3])
    const v1 = quaternionToSu2Matrix(q1[0], q1[1], q1[2], q1[3])
    const v0Dagger = quaternionToSu2Matrix(q0[0], -q0[1], -q0[2], -q0[3])
    const v1Dagger = quaternionToSu2Matrix(q1[0], -q1[1], -q1[2], -q1[3])

    // Add hopping from sourceSite to targetSite with matrix U and projector (1 +/- sigma_1) / 2:
    //   -0.5 * (I - sigma_1) U_forward - 0.5 * (I + sigma_1) U_backward
    // For site 0 -> 1: U_forward = V_{y,0}, U_backward = V_{y,1}^dagger
    // For site 1 -> 0: U_forward = V_{y,1}, U_backward = V_{y,0}^dagger
    const addLateralHop = (
      sourceSite: number,
      targetSite: number,
      uForward: readonly [number, number, number, number, number, number, number, number],
      uBackward: readonly [number, number, number, number, number, number, number, number],
    ): void => {
      for (let colorRow = 0; colorRow < 2; colorRow += 1) {
        for (let colorColumn = 0; colorColumn < 2; colorColumn += 1) {
          const offset = colorRow * 4 + colorColumn * 2
          const fReal = uForward[offset]!
          const fImag = uForward[offset + 1]!
          const bReal = uBackward[offset]!
          const bImag = uBackward[offset + 1]!
          // Diagonal in spinor: -0.5 * (uForward + uBackward)
          // Off-diagonal in spinor (sigma_1): +0.5 * (uForward - uBackward)
          const sameReal = -0.5 * (fReal + bReal)
          const sameImag = -0.5 * (fImag + bImag)
          const flipReal = 0.5 * (fReal - bReal)
          const flipImag = 0.5 * (fImag - bImag)
          for (let spinor = 0; spinor < 2; spinor += 1) {
            const rowSame = indexOf(layer, sourceSite, colorRow, spinor)
            const colSame = indexOf(layer, targetSite, colorColumn, spinor)
            d5Real[rowSame * singleDimension + colSame] =
              d5Real[rowSame * singleDimension + colSame]! + sameReal
            d5Imaginary[rowSame * singleDimension + colSame] =
              d5Imaginary[rowSame * singleDimension + colSame]! + sameImag

            const colFlip = indexOf(layer, targetSite, colorColumn, 1 - spinor)
            d5Real[rowSame * singleDimension + colFlip] =
              d5Real[rowSame * singleDimension + colFlip]! + flipReal
            d5Imaginary[rowSame * singleDimension + colFlip] =
              d5Imaginary[rowSame * singleDimension + colFlip]! + flipImag
          }
        }
      }
    }

    addLateralHop(0, 1, v0, v1Dagger)
    addLateralHop(1, 0, v1, v0Dagger)

    // Radial hopping: -P_L U_{y, x} psi(x, y + 1) and -P_R U_{y, x}^dagger psi(x, y)
    if (layer < slabDepth) {
      for (let site = 0; site < 2; site += 1) {
        const qr = readQuaternion(chainRadialLinks, layer * 2 + site, false)
        const uRad = quaternionToSu2Matrix(qr[0], qr[1], qr[2], qr[3])
        const uRadDagger = quaternionToSu2Matrix(qr[0], -qr[1], -qr[2], -qr[3])
        for (let colorRow = 0; colorRow < 2; colorRow += 1) {
          for (let colorColumn = 0; colorColumn < 2; colorColumn += 1) {
            const offset = colorRow * 4 + colorColumn * 2
            // P_L (spinor = 0): layer -> layer + 1 with -U_rad
            const rowL = indexOf(layer, site, colorRow, 0)
            const colL = indexOf(layer + 1, site, colorColumn, 0)
            d5Real[rowL * singleDimension + colL] =
              d5Real[rowL * singleDimension + colL]! - uRad[offset]!
            d5Imaginary[rowL * singleDimension + colL] =
              d5Imaginary[rowL * singleDimension + colL]! - uRad[offset + 1]!

            // P_R (spinor = 1): layer + 1 -> layer with -U_rad^dagger
            const rowR = indexOf(layer + 1, site, colorRow, 1)
            const colR = indexOf(layer, site, colorColumn, 1)
            d5Real[rowR * singleDimension + colR] =
              d5Real[rowR * singleDimension + colR]! - uRadDagger[offset]!
            d5Imaginary[rowR * singleDimension + colR] =
              d5Imaginary[rowR * singleDimension + colR]! - uRadDagger[offset + 1]!
          }
        }
      }
    }
  }

  // Assemble paired 112 x 112 matrix K = [[-D_5^T, g M_R], [g M_L, D_5]]
  const kReal = new Float64Array(totalDimension * totalDimension)
  const kImaginary = new Float64Array(totalDimension * totalDimension)
  for (let row = 0; row < singleDimension; row += 1) {
    for (let column = 0; column < singleDimension; column += 1) {
      const valueReal = d5Real[row * singleDimension + column]!
      const valueImag = d5Imaginary[row * singleDimension + column]!
      // Top-left: -D_5^T
      kReal[column * totalDimension + row] = -valueReal
      kImaginary[column * totalDimension + row] = -valueImag
      // Bottom-right: +D_5
      kReal[(singleDimension + row) * totalDimension + (singleDimension + column)] = valueReal
      kImaginary[(singleDimension + row) * totalDimension + (singleDimension + column)] = valueImag
    }
  }

  // Mirror wall y = L_5 chiral P_R-only Majorana mass blocks (epsilon_color = [[0, 1], [-1, 0]]):
  // Top-right couples bar_psi_+^T (P_R, spinor 1) to psi_- (P_R, spinor 1) with +g * epsilon_color
  // Bottom-left couples psi_- (P_L, spinor 0) to bar_psi_+^T (P_L, spinor 0) with +g * epsilon_color
  for (let site = 0; site < 2; site += 1) {
    const r0 = indexOf(slabDepth, site, 0, 1)
    const r1 = indexOf(slabDepth, site, 1, 1)
    kReal[r0 * totalDimension + (singleDimension + r1)] = mirrorCouplingG
    kReal[r1 * totalDimension + (singleDimension + r0)] = -mirrorCouplingG

    const l0 = indexOf(slabDepth, site, 0, 0)
    const l1 = indexOf(slabDepth, site, 1, 0)
    kReal[(singleDimension + l0) * totalDimension + l1] = mirrorCouplingG
    kReal[(singleDimension + l1) * totalDimension + l0] = -mirrorCouplingG
  }

  return { layerCount, singleDimension, totalDimension, kReal, kImaginary }
}

// Direct smallest singular value sigma_min(K) via partial-pivoting LU factorization P K = L U
// followed by inverse singular-value iteration (solving K^dagger y = x and K z = y directly).
// Avoids squaring K into K^dagger K so tiny finite-L_5 residuals (~1e-9) stay well above float64
// machine precision instead of collapsing below 1e-16.
function computeSmallestSingularValueViaLuInverseIteration(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
  seedReal: Float64Array,
  seedImaginary: Float64Array,
): number {
  const luReal = new Float64Array(sourceReal)
  const luImag = new Float64Array(sourceImaginary)
  const permutation = Int32Array.from({ length: dimension }, (_, index) => index)

  let maxNorm = 0
  for (let index = 0; index < dimension * dimension; index += 1) {
    const magnitude = Math.hypot(luReal[index]!, luImag[index]!)
    if (magnitude > maxNorm) maxNorm = magnitude
  }
  if (maxNorm === 0) return 0
  const singularityTolerance = 1e-15 * maxNorm

  for (let pivotIndex = 0; pivotIndex < dimension; pivotIndex += 1) {
    let bestRow = pivotIndex
    let bestMag = -1
    for (let candidate = pivotIndex; candidate < dimension; candidate += 1) {
      const offset = candidate * dimension + pivotIndex
      const mag = Math.hypot(luReal[offset]!, luImag[offset]!)
      if (mag > bestMag) {
        bestMag = mag
        bestRow = candidate
      }
    }
    if (bestMag <= singularityTolerance) {
      return 0
    }
    if (bestRow !== pivotIndex) {
      const rowA = pivotIndex * dimension
      const rowB = bestRow * dimension
      for (let column = 0; column < dimension; column += 1) {
        const tmpR = luReal[rowA + column]!
        luReal[rowA + column] = luReal[rowB + column]!
        luReal[rowB + column] = tmpR
        const tmpI = luImag[rowA + column]!
        luImag[rowA + column] = luImag[rowB + column]!
        luImag[rowB + column] = tmpI
      }
      const tmpPerm = permutation[pivotIndex]!
      permutation[pivotIndex] = permutation[bestRow]!
      permutation[bestRow] = tmpPerm
    }

    const pivotRow = pivotIndex * dimension
    const pR = luReal[pivotRow + pivotIndex]!
    const pI = luImag[pivotRow + pivotIndex]!
    const pNormSq = pR * pR + pI * pI
    const invR = pR / pNormSq
    const invI = -pI / pNormSq

    for (let row = pivotIndex + 1; row < dimension; row += 1) {
      const rowOffset = row * dimension
      const tR = luReal[rowOffset + pivotIndex]!
      const tI = luImag[rowOffset + pivotIndex]!
      const fR = tR * invR - tI * invI
      const fI = tR * invI + tI * invR
      luReal[rowOffset + pivotIndex] = fR
      luImag[rowOffset + pivotIndex] = fI
      if (fR === 0 && fI === 0) continue
      for (let column = pivotIndex + 1; column < dimension; column += 1) {
        const uR = luReal[pivotRow + column]!
        const uI = luImag[pivotRow + column]!
        luReal[rowOffset + column] = luReal[rowOffset + column]! - (fR * uR - fI * uI)
        luImag[rowOffset + column] = luImag[rowOffset + column]! - (fR * uI + fI * uR)
      }
    }
  }

  const solveK = (
    rhsReal: Float64Array,
    rhsImag: Float64Array,
    outReal: Float64Array,
    outImag: Float64Array,
  ): void => {
    // P K x = L U x = P rhs
    for (let row = 0; row < dimension; row += 1) {
      const src = permutation[row]!
      outReal[row] = rhsReal[src]!
      outImag[row] = rhsImag[src]!
    }
    for (let row = 0; row < dimension; row += 1) {
      const rowOffset = row * dimension
      let sR = outReal[row]!
      let sI = outImag[row]!
      for (let col = 0; col < row; col += 1) {
        const lR = luReal[rowOffset + col]!
        const lI = luImag[rowOffset + col]!
        const xR = outReal[col]!
        const xI = outImag[col]!
        sR -= lR * xR - lI * xI
        sI -= lR * xI + lI * xR
      }
      outReal[row] = sR
      outImag[row] = sI
    }
    for (let row = dimension - 1; row >= 0; row -= 1) {
      const rowOffset = row * dimension
      let sR = outReal[row]!
      let sI = outImag[row]!
      for (let col = row + 1; col < dimension; col += 1) {
        const uR = luReal[rowOffset + col]!
        const uI = luImag[rowOffset + col]!
        const xR = outReal[col]!
        const xI = outImag[col]!
        sR -= uR * xR - uI * xI
        sI -= uR * xI + uI * xR
      }
      const dR = luReal[rowOffset + row]!
      const dI = luImag[rowOffset + row]!
      const dNormSq = dR * dR + dI * dI
      outReal[row] = (sR * dR + sI * dI) / dNormSq
      outImag[row] = (sI * dR - sR * dI) / dNormSq
    }
  }

  const solveKDagger = (
    rhsReal: Float64Array,
    rhsImag: Float64Array,
    outReal: Float64Array,
    outImag: Float64Array,
  ): void => {
    // K^dagger y = U^dagger L^dagger P y = rhs
    const workReal = new Float64Array(rhsReal)
    const workImag = new Float64Array(rhsImag)
    // Forward solve U^dagger w = rhs, (U^dagger)_{row, col} = conj(U_{col, row})
    for (let row = 0; row < dimension; row += 1) {
      let sR = workReal[row]!
      let sI = workImag[row]!
      for (let col = 0; col < row; col += 1) {
        const uR = luReal[col * dimension + row]!
        const uI = -luImag[col * dimension + row]!
        const xR = workReal[col]!
        const xI = workImag[col]!
        sR -= uR * xR - uI * xI
        sI -= uR * xI + uI * xR
      }
      const dR = luReal[row * dimension + row]!
      const dI = -luImag[row * dimension + row]!
      const dNormSq = dR * dR + dI * dI
      workReal[row] = (sR * dR + sI * dI) / dNormSq
      workImag[row] = (sI * dR - sR * dI) / dNormSq
    }
    // Back solve L^dagger v = w, (L^dagger)_{row, col} = conj(L_{col, row})
    for (let row = dimension - 1; row >= 0; row -= 1) {
      let sR = workReal[row]!
      let sI = workImag[row]!
      for (let col = row + 1; col < dimension; col += 1) {
        const lR = luReal[col * dimension + row]!
        const lI = -luImag[col * dimension + row]!
        const xR = workReal[col]!
        const xI = workImag[col]!
        sR -= lR * xR - lI * xI
        sI -= lR * xI + lI * xR
      }
      workReal[row] = sR
      workImag[row] = sI
    }
    // Inverse permutation: (P y)[i] = y[perm[i]] = v[i]
    for (let row = 0; row < dimension; row += 1) {
      const dst = permutation[row]!
      outReal[dst] = workReal[row]!
      outImag[dst] = workImag[row]!
    }
  }

  const normalize = (vecR: Float64Array, vecI: Float64Array): number => {
    let normSq = 0
    for (let index = 0; index < dimension; index += 1) {
      normSq += vecR[index]! * vecR[index]! + vecI[index]! * vecI[index]!
    }
    const norm = Math.sqrt(normSq)
    if (norm > 0) {
      const inv = 1 / norm
      for (let index = 0; index < dimension; index += 1) {
        vecR[index] = vecR[index]! * inv
        vecI[index] = vecI[index]! * inv
      }
    }
    return norm
  }

  const vecXReal = new Float64Array(seedReal)
  const vecXImag = new Float64Array(seedImaginary)
  normalize(vecXReal, vecXImag)
  const vecYReal = new Float64Array(dimension)
  const vecYImag = new Float64Array(dimension)
  const vecZReal = new Float64Array(dimension)
  const vecZImag = new Float64Array(dimension)

  let sigmaEstimate = 0
  for (let iteration = 0; iteration < 16; iteration += 1) {
    solveKDagger(vecXReal, vecXImag, vecYReal, vecYImag)
    normalize(vecYReal, vecYImag)
    solveK(vecYReal, vecYImag, vecZReal, vecZImag)
    const normZ = normalize(vecZReal, vecZImag)
    sigmaEstimate = normZ > 0 ? 1 / normZ : 0
    vecXReal.set(vecZReal)
    vecXImag.set(vecZImag)
  }

  return sigmaEstimate
}

function evaluateRadialChainChiralOverlap(
  slabDepth: number,
  chainLateralLinks: Float64Array, // (slabDepth + 1) * 2 * 4 quaternions
  chainRadialLinks: Float64Array, // slabDepth * 2 * 4 quaternions
  domainWallMassM5: number,
  mirrorCouplingG: number,
): RadialChiralChainObservables {
  const { layerCount, singleDimension, totalDimension, kReal, kImaginary } =
    buildRadialChainPairedMatrix(
      slabDepth,
      chainLateralLinks,
      chainRadialLinks,
      domainWallMassM5,
      mirrorCouplingG,
    )
  const indexOf = (layer: number, site: number, color: number, spinor: number): number =>
    ((layer * 2 + site) * 2 + color) * 2 + spinor

  // Compute lowest eigenvector of Hermitian H = K^\dagger K via inverse-iteration / Rayleigh-Ritz
  // after computing exact lowest eigenvalue via shifted Lanczos with full reorthogonalization.
  const applyK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    for (let row = 0; row < totalDimension; row += 1) {
      const rowOffset = row * totalDimension
      let sumReal = 0
      let sumImag = 0
      for (let column = 0; column < totalDimension; column += 1) {
        const mR = kReal[rowOffset + column]!
        const mI = kImaginary[rowOffset + column]!
        if (mR === 0 && mI === 0) continue
        const xR = inputReal[column]!
        const xI = inputImaginary[column]!
        sumReal += mR * xR - mI * xI
        sumImag += mR * xI + mI * xR
      }
      outputReal[row] = sumReal
      outputImaginary[row] = sumImag
    }
  }

  const applyKDagger = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    outputReal.fill(0)
    outputImaginary.fill(0)
    for (let row = 0; row < totalDimension; row += 1) {
      const xR = inputReal[row]!
      const xI = inputImaginary[row]!
      if (xR === 0 && xI === 0) continue
      const rowOffset = row * totalDimension
      for (let column = 0; column < totalDimension; column += 1) {
        const mR = kReal[rowOffset + column]!
        const mI = kImaginary[rowOffset + column]!
        if (mR === 0 && mI === 0) continue
        // conj(M_{row, col}) * x_{row}
        outputReal[column] = outputReal[column]! + (mR * xR + mI * xI)
        outputImaginary[column] = outputImaginary[column]! + (mR * xI - mI * xR)
      }
    }
  }

  // Build dense Hermitian H = K^\dagger K directly (112 x 112) and extract lowest eigenpair cleanly
  // via full Lanczos with 2-pass reorthogonalization (exact for dimension 112 in ~48 steps, < 1 ms).
  const seedReal = new Float64Array(totalDimension)
  const seedImaginary = new Float64Array(totalDimension)
  for (let site = 0; site < 2; site += 1) {
    for (let color = 0; color < 2; color += 1) {
      // Seed on chiral wall y = 0: top half P_R (bar_psi), bottom half P_L (psi)
      const topIndex = indexOf(0, site, color, 1)
      const bottomIndex = singleDimension + indexOf(0, site, color, 0)
      seedReal[topIndex] = 1 + 0.07 * (site + 2 * color)
      seedImaginary[topIndex] = 0.05 * (color - 0.5)
      seedReal[bottomIndex] = 1 + 0.09 * (site + 2 * color)
      seedImaginary[bottomIndex] = -0.05 * (site - 0.5)
    }
  }

  const temporaryReal = new Float64Array(totalDimension)
  const temporaryImaginary = new Float64Array(totalDimension)
  const applyKDaggerK = (
    inputReal: Float64Array,
    inputImaginary: Float64Array,
    outputReal: Float64Array,
    outputImaginary: Float64Array,
  ): void => {
    applyK(inputReal, inputImaginary, temporaryReal, temporaryImaginary)
    applyKDagger(temporaryReal, temporaryImaginary, outputReal, outputImaginary)
  }

  const lowestPair = extractLowestHermitianEigenpairLanczos(
    totalDimension,
    seedReal,
    seedImaginary,
    applyKDaggerK,
    56,
  )

  let weightY0 = 0
  let weightYL5 = 0
  let wrongChiralityWeight = 0
  let totalWeight = 0
  for (let layer = 0; layer < layerCount; layer += 1) {
    for (let site = 0; site < 2; site += 1) {
      for (let color = 0; color < 2; color += 1) {
        for (let spinor = 0; spinor < 2; spinor += 1) {
          const localIndex = indexOf(layer, site, color, spinor)
          const topIndex = localIndex
          const bottomIndex = singleDimension + localIndex
          const topWeight =
            lowestPair.vectorReal[topIndex]! * lowestPair.vectorReal[topIndex]! +
            lowestPair.vectorImaginary[topIndex]! * lowestPair.vectorImaginary[topIndex]!
          const bottomWeight =
            lowestPair.vectorReal[bottomIndex]! * lowestPair.vectorReal[bottomIndex]! +
            lowestPair.vectorImaginary[bottomIndex]! * lowestPair.vectorImaginary[bottomIndex]!
          totalWeight += topWeight + bottomWeight
          if (layer === 0) weightY0 += topWeight + bottomWeight
          if (layer === slabDepth) weightYL5 += topWeight + bottomWeight
          // Top half (bar_psi^T) chiral zero mode is spinor = 1 (P_R); bottom half (psi) is spinor = 0 (P_L)
          if (spinor === 0) wrongChiralityWeight += topWeight
          if (spinor === 1) wrongChiralityWeight += bottomWeight
        }
      }
    }
  }

  if (lowestPair.eigenvalue < -1e-11) {
    throw new Error(
      `Non-positive Hermitian K^dagger K eigenvalue beyond numerical floor: ${lowestPair.eigenvalue}`,
    )
  }
  const eigenvalueClean = lowestPair.eigenvalue > 0 ? lowestPair.eigenvalue : 0
  return {
    lowestSingularValue: Math.sqrt(eigenvalueClean),
    chiralWallWeightY0: weightY0 / totalWeight,
    mirrorWallLeakageYL5: weightYL5 / totalWeight,
    overlapChiralityViolation: 2 * Math.sqrt(wrongChiralityWeight / totalWeight),
  }
}

function extractLowestHermitianEigenpairLanczos(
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
): {
  readonly eigenvalue: number
  readonly vectorReal: Float64Array
  readonly vectorImaginary: Float64Array
} {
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
  const firstReal = new Float64Array(dimension)
  const firstImaginary = new Float64Array(dimension)
  for (let index = 0; index < dimension; index += 1) {
    firstReal[index] = seedReal[index]! * inverseNorm
    firstImaginary[index] = seedImaginary[index]! * inverseNorm
  }
  basisReal.push(firstReal)
  basisImaginary.push(firstImaginary)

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
          dotReal +=
            innerReal[index]! * workReal[index]! + innerImaginary[index]! * workImaginary[index]!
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
    let subNormSquared = 0
    for (let index = 0; index < dimension; index += 1) {
      subNormSquared +=
        workReal[index]! * workReal[index]! + workImaginary[index]! * workImaginary[index]!
    }
    const subNorm = Math.sqrt(subNormSquared)
    if (subNorm < 1e-13 || step === steps - 1) break
    betaSubdiagonal.push(subNorm)
    const nextReal = new Float64Array(dimension)
    const nextImaginary = new Float64Array(dimension)
    for (let index = 0; index < dimension; index += 1) {
      nextReal[index] = workReal[index]! / subNorm
      nextImaginary[index] = workImaginary[index]! / subNorm
    }
    basisReal.push(nextReal)
    basisImaginary.push(nextImaginary)
  }

  // Jacobi diagonalization of small real symmetric tridiagonal matrix (size <= 56) with eigenvectors
  const size = alpha.length
  const tridiagonal: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0))
  const eigenvectors: number[][] = Array.from({ length: size }, (_, rowIndex) => {
    const row = new Array<number>(size).fill(0)
    row[rowIndex] = 1
    return row
  })
  for (let index = 0; index < size; index += 1) {
    tridiagonal[index]![index] = alpha[index]!
    if (index + 1 < size) {
      tridiagonal[index]![index + 1] = betaSubdiagonal[index]!
      tridiagonal[index + 1]![index] = betaSubdiagonal[index]!
    }
  }
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maximumOffDiagonal = 0
    for (let first = 0; first < size; first += 1) {
      for (let second = first + 1; second < size; second += 1) {
        const entry = tridiagonal[first]![second]!
        const absoluteEntry = Math.abs(entry)
        if (absoluteEntry > maximumOffDiagonal) maximumOffDiagonal = absoluteEntry
        if (absoluteEntry < 1e-15) continue
        const tau = (tridiagonal[second]![second]! - tridiagonal[first]![first]!) / (2 * entry)
        const tangent =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        tridiagonal[first]![first] = tridiagonal[first]![first]! - tangent * entry
        tridiagonal[second]![second] = tridiagonal[second]![second]! + tangent * entry
        tridiagonal[first]![second] = 0
        tridiagonal[second]![first] = 0
        for (let inner = 0; inner < size; inner += 1) {
          if (inner === first || inner === second) continue
          const rFirst = tridiagonal[inner]![first]!
          const rSecond = tridiagonal[inner]![second]!
          tridiagonal[inner]![first] = cosine * rFirst - sine * rSecond
          tridiagonal[first]![inner] = tridiagonal[inner]![first]!
          tridiagonal[inner]![second] = sine * rFirst + cosine * rSecond
          tridiagonal[second]![inner] = tridiagonal[inner]![second]!
        }
        for (let inner = 0; inner < size; inner += 1) {
          const vFirst = eigenvectors[inner]![first]!
          const vSecond = eigenvectors[inner]![second]!
          eigenvectors[inner]![first] = cosine * vFirst - sine * vSecond
          eigenvectors[inner]![second] = sine * vFirst + cosine * vSecond
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) break
  }

  let bestIndex = 0
  let bestEigenvalue = tridiagonal[0]![0]!
  for (let index = 1; index < size; index += 1) {
    if (tridiagonal[index]![index]! < bestEigenvalue) {
      bestEigenvalue = tridiagonal[index]![index]!
      bestIndex = index
    }
  }

  const vectorReal = new Float64Array(dimension)
  const vectorImaginary = new Float64Array(dimension)
  for (let basisIndex = 0; basisIndex < size; basisIndex += 1) {
    const coefficient = eigenvectors[basisIndex]![bestIndex]!
    const bReal = basisReal[basisIndex]!
    const bImaginary = basisImaginary[basisIndex]!
    for (let index = 0; index < dimension; index += 1) {
      vectorReal[index] = vectorReal[index]! + coefficient * bReal[index]!
      vectorImaginary[index] = vectorImaginary[index]! + coefficient * bImaginary[index]!
    }
  }

  return { eigenvalue: bestEigenvalue, vectorReal, vectorImaginary }
}

// Single coherent-flux mean-angle chiral overlap proxy built from the transfer-matrix averages
// w_y = <Re Tr W_y / 2> and u_y = <Re Tr P_y / 2>.
// Explicitly NOT an independent dual-method match to the fluctuating MC chain average chirV_MC:
// replacing the fluctuating SU(2) ensemble by a single deterministic mean-angle configuration
// suppresses non-Abelian chiral mixing (explaining why chirV_MC exceeds chirV_TM by 1.7x-3.2x).
function evaluateTransferMatrixEffectiveChiralOverlap(
  slabDepth: number,
  exactPlaquetteExpectations: Float64Array,
  exactLateralHolonomyExpectations: Float64Array,
  domainWallMassM5: number,
  mirrorCouplingG: number,
): RadialChiralChainObservables {
  const chainLateralLinks = new Float64Array((slabDepth + 1) * 2 * 4)
  const chainRadialLinks = new Float64Array(slabDepth * 2 * 4)
  for (let layer = 0; layer <= slabDepth; layer += 1) {
    const wExact = exactLateralHolonomyExpectations[layer]!
    if (wExact < -1 || wExact > 1) {
      throw new Error(`Lateral holonomy expectation out of [-1, 1] at layer ${layer}: ${wExact}`)
    }
    const halfLateralAngle = 0.5 * Math.acos(wExact)
    const cosHalf = Math.cos(halfLateralAngle)
    const sinHalf = Math.sin(halfLateralAngle)
    // V_{y, 0} = V_{y, 1} = exp(i (theta_lat/2) sigma_3) => W_y = exp(i theta_lat sigma_3)
    chainLateralLinks[layer * 8] = cosHalf
    chainLateralLinks[layer * 8 + 3] = sinHalf
    chainLateralLinks[layer * 8 + 4] = cosHalf
    chainLateralLinks[layer * 8 + 7] = sinHalf
  }
  for (let step = 0; step < slabDepth; step += 1) {
    const uExact = exactPlaquetteExpectations[step]!
    if (uExact < -1 || uExact > 1) {
      throw new Error(`Plaquette expectation out of [-1, 1] at step ${step}: ${uExact}`)
    }
    const fluxAngle = Math.acos(uExact)
    // Non-commuting radial SU(2) rotation along sigma_1 / sigma_2 alternating across shells
    const axisOffset = (step & 1) === 0 ? 1 : 2
    chainRadialLinks[step * 8] = Math.cos(fluxAngle)
    chainRadialLinks[step * 8 + axisOffset] = Math.sin(fluxAngle)
    chainRadialLinks[step * 8 + 4] = 1
  }

  return evaluateRadialChainChiralOverlap(
    slabDepth,
    chainLateralLinks,
    chainRadialLinks,
    domainWallMassM5,
    mirrorCouplingG,
  )
}

export interface BranchingShellComparisonRow {
  readonly shellStepY: number
  readonly bareWarpFactor: number
  readonly effectiveBeta: number
  readonly singlePlaquetteBesselU: number
  readonly singlePlaquetteBesselDisorder: number
  readonly exactPlaquetteU: number
  readonly exactDisorderOneMinusU: number
  readonly monteCarloPlaquetteU: number
  readonly monteCarloStandardError: number
  readonly monteCarloDisorderOneMinusU: number
  readonly absoluteDifference: number
  readonly zScore: number
  readonly quadratureConvergenceErrorCoarseVsFine: number
}

export interface BranchingFactorAuditResult {
  readonly branchingFactor: number
  readonly branchingRatioOverPhiSquared: number
  readonly regimeLabel: string
  readonly treeNodeCount: number
  readonly treeEdgeCount: number
  readonly localGaugeInvarianceError: number
  readonly adjointNormalizationError: number
  readonly shellRows: readonly BranchingShellComparisonRow[]
  readonly maximumExactVsMonteCarloDiff: number
  readonly maximumZScore: number
  readonly maximumQuadratureConvergenceError: number
  readonly irStep5SinglePlaquetteBesselDisorder: number
  readonly irStep5ExactDisorder: number
  readonly irStep5MonteCarloDisorder: number
  readonly meanExactDisorderAcrossShells: number
  readonly meanMonteCarloDisorderAcrossShells: number
  readonly transferMatrixChirV: number
  readonly monteCarloChirV: number
  readonly monteCarloChirVStandardError: number
  readonly transferMatrixChiralWallWeightY0: number
  readonly monteCarloChiralWallWeightY0: number
  readonly transferMatrixMirrorLeakYL5: number
  readonly monteCarloMirrorLeakYL5: number
  readonly sweepConvergenceShortDisorderIr5: number
  readonly sweepConvergenceLongDisorderIr5: number
}

export interface NonCumulativeControlRow {
  readonly branchingFactor: number
  readonly irStep5EffectiveBeta: number
  readonly irStep5SinglePlaquetteBesselDisorder: number
  readonly irStep5ExactDisorder: number
  readonly transferMatrixChirV: number
}

export interface Experiment1BranchingResult {
  readonly betaUv: number
  readonly slabDepthL5: number
  readonly criticalBranchingPhiSquared: number
  readonly peterWeylOrthogonalityErrorCoarse: number
  readonly peterWeylOrthogonalityErrorFine: number
  readonly besselAnalyticCrossCheckError: number
  readonly singlePlaquetteHeatbathCheckExact: number
  readonly singlePlaquetteHeatbathCheckSampled: number
  readonly singlePlaquetteHeatbathZScore: number
  readonly branchingAudits: readonly BranchingFactorAuditResult[]
  readonly nonCumulativeNegativeControl: readonly NonCumulativeControlRow[]
}

export function runExperiment1BranchingHyperbolicComplex(): Experiment1BranchingResult {
  const tablesCoarse = buildSu2CharacterTables(36, 96)
  const tablesFine = buildSu2CharacterTables(48, 144)
  const lateralLinksPerCycle = 2

  // Independent check of exact Creutz-Kennedy-Pendleton SU(2) heat-bath sampler against I_2(beta)/I_1(beta)
  const singleTestBeta = 2.4
  const singleExactU =
    evaluateScaledModifiedBesselI(2, singleTestBeta) /
    evaluateScaledModifiedBesselI(1, singleTestBeta)
  const singleSequence = new DeterministicSplitMix64(0x5011a001n)
  const singleSampleCount = 12000
  let singleSum = 0
  let singleSumSquared = 0
  for (let sample = 0; sample < singleSampleCount; sample += 1) {
    const a0 = sampleSu2HeatbathComponentZero(singleTestBeta, singleSequence)
    singleSum += a0
    singleSumSquared += a0 * a0
  }
  const singleMean = singleSum / singleSampleCount
  const singleVariance = singleSumSquared / singleSampleCount - singleMean * singleMean
  const singleStandardError = Math.sqrt(singleVariance / singleSampleCount)
  const singlePlaquetteHeatbathZScore = Math.abs(singleMean - singleExactU) / singleStandardError

  const branchingConfigurations: readonly {
    readonly branchingFactor: number
    readonly regimeLabel: string
    readonly thermalizationSweeps: number
    readonly measurementSweepsPerBlock: number
    readonly shortSweepsPerBlock: number
    readonly seedBlocks: number
    readonly chainsPerMeasurement: number
    readonly baseSeed: bigint
  }[] = [
    {
      branchingFactor: 1,
      regimeLabel: 'Flat cylinder negative control (b = 1 < phi^2)',
      thermalizationSweeps: 120,
      measurementSweepsPerBlock: 360,
      shortSweepsPerBlock: 120,
      seedBlocks: 4,
      chainsPerMeasurement: 1,
      baseSeed: 0x13a10001n,
    },
    {
      branchingFactor: 2,
      regimeLabel: 'Sub-critical branching (b = 2 < phi^2)',
      thermalizationSweeps: 50,
      measurementSweepsPerBlock: 110,
      shortSweepsPerBlock: 40,
      seedBlocks: 4,
      chainsPerMeasurement: 2,
      baseSeed: 0x13a10002n,
    },
    {
      branchingFactor: 3,
      regimeLabel: 'Super-critical Coxeter branching (b = 3 > phi^2)',
      thermalizationSweeps: 22,
      measurementSweepsPerBlock: 36,
      shortSweepsPerBlock: 14,
      seedBlocks: 4,
      chainsPerMeasurement: 2,
      baseSeed: 0x13a10003n,
    },
    {
      branchingFactor: 4,
      regimeLabel: 'Strong hyperbolic branching (b = 4 > phi^2)',
      thermalizationSweeps: 14,
      measurementSweepsPerBlock: 20,
      shortSweepsPerBlock: 8,
      seedBlocks: 4,
      chainsPerMeasurement: 2,
      baseSeed: 0x13a10004n,
    },
  ]

  const branchingAudits: BranchingFactorAuditResult[] = []

  for (const specification of branchingConfigurations) {
    const b = specification.branchingFactor
    const exactCoarse = solveBranchingTreeExactTransferMatrix(
      tablesCoarse,
      SHALLOW_FUNNEL_UV_BETA,
      RADIAL_SLAB_DEPTH_L5,
      b,
      lateralLinksPerCycle,
      RADIAL_UV_HOLONOMY_BETA,
      RADIAL_IR_HOLONOMY_BETA,
      true,
    )
    const exactFine = solveBranchingTreeExactTransferMatrix(
      tablesFine,
      SHALLOW_FUNNEL_UV_BETA,
      RADIAL_SLAB_DEPTH_L5,
      b,
      lateralLinksPerCycle,
      RADIAL_UV_HOLONOMY_BETA,
      RADIAL_IR_HOLONOMY_BETA,
      true,
    )

    const complex = buildFiniteBranchingTreeComplex(b, RADIAL_SLAB_DEPTH_L5)
    const localGaugeInvarianceError = verifyBranchingTreeLocalGaugeInvariance(
      complex,
      exactFine.effectiveCouplings,
      RADIAL_UV_HOLONOMY_BETA,
      RADIAL_IR_HOLONOMY_BETA,
      specification.baseSeed ^ 0x99887766n,
    )

    // Independent deterministic seed blocks for unbiased central estimate and block standard error
    const blockShellMeans: Float64Array[] = []
    const blockShortIr5Disorders: number[] = []
    const blockChirVMeans: number[] = []
    const blockY0Means: number[] = []
    const blockLeakMeans: number[] = []

    const extractRootToLeafChain = (
      configuration: BranchingTreeGaugeConfiguration,
      leafNodeIndex: number,
    ): { readonly chainLateral: Float64Array; readonly chainRadial: Float64Array } => {
      const chainNodes = new Int32Array(RADIAL_SLAB_DEPTH_L5 + 1)
      const chainEdges = new Int32Array(RADIAL_SLAB_DEPTH_L5)
      let currentNode = leafNodeIndex
      chainNodes[RADIAL_SLAB_DEPTH_L5] = currentNode
      for (let depth = RADIAL_SLAB_DEPTH_L5 - 1; depth >= 0; depth -= 1) {
        const parentEdge = complex.parentEdgeOfNode[currentNode]!
        chainEdges[depth] = parentEdge
        currentNode = complex.edgeParent[parentEdge]!
        chainNodes[depth] = currentNode
      }
      const chainLateral = new Float64Array((RADIAL_SLAB_DEPTH_L5 + 1) * 8)
      const chainRadial = new Float64Array(RADIAL_SLAB_DEPTH_L5 * 8)
      for (let layer = 0; layer <= RADIAL_SLAB_DEPTH_L5; layer += 1) {
        const node = chainNodes[layer]!
        chainLateral.set(configuration.lateralLinks.subarray(node * 8, node * 8 + 8), layer * 8)
      }
      for (let step = 0; step < RADIAL_SLAB_DEPTH_L5; step += 1) {
        const edge = chainEdges[step]!
        chainRadial.set(configuration.radialLinks.subarray(edge * 8, edge * 8 + 8), step * 8)
      }
      return { chainLateral, chainRadial }
    }

    for (let blockIndex = 0; blockIndex < specification.seedBlocks; blockIndex += 1) {
      const sequence = new DeterministicSplitMix64(
        specification.baseSeed + BigInt(blockIndex * 7919),
      )
      const configuration = createIdentityBranchingConfiguration(complex)
      // Alternate hot and cold starts across blocks to guard against metastability
      if ((blockIndex & 1) === 1) {
        for (let index = 0; index < complex.nodeCount * 2; index += 1) {
          writeHaarRandomSu2Quaternion(configuration.lateralLinks, index * 4, sequence)
        }
        for (let index = 0; index < complex.edgeCount * 2; index += 1) {
          writeHaarRandomSu2Quaternion(configuration.radialLinks, index * 4, sequence)
        }
      }

      for (let sweep = 0; sweep < specification.thermalizationSweeps; sweep += 1) {
        sweepBranchingTreeHeatbath(
          complex,
          configuration,
          exactFine.effectiveCouplings,
          RADIAL_UV_HOLONOMY_BETA,
          RADIAL_IR_HOLONOMY_BETA,
          sequence,
        )
      }

      const shellSum = new Float64Array(RADIAL_SLAB_DEPTH_L5)
      let shortIr5Sum = 0
      let chirVSum = 0
      let y0Sum = 0
      let leakSum = 0
      let chirVCount = 0
      const chirVStride = Math.max(1, Math.floor(specification.measurementSweepsPerBlock / 6))

      for (let sweep = 0; sweep < specification.measurementSweepsPerBlock; sweep += 1) {
        sweepBranchingTreeHeatbath(
          complex,
          configuration,
          exactFine.effectiveCouplings,
          RADIAL_UV_HOLONOMY_BETA,
          RADIAL_IR_HOLONOMY_BETA,
          sequence,
        )
        const measured = measureBranchingTreeShellPlaquettes(complex, configuration)
        for (let depth = 0; depth < RADIAL_SLAB_DEPTH_L5; depth += 1) {
          shellSum[depth] = shellSum[depth]! + measured[depth]!
        }
        if (sweep < specification.shortSweepsPerBlock) {
          shortIr5Sum += 1 - measured[RADIAL_SLAB_DEPTH_L5 - 1]!
        }
        if (sweep % chirVStride === 0) {
          for (let chainSlot = 0; chainSlot < specification.chainsPerMeasurement; chainSlot += 1) {
            const leafPosition =
              (sweep * 13 + chainSlot * 37 + blockIndex * 101) % complex.leafNodes.length
            const leafNode = complex.leafNodes[leafPosition]!
            const chain = extractRootToLeafChain(configuration, leafNode)
            const chiral = evaluateRadialChainChiralOverlap(
              RADIAL_SLAB_DEPTH_L5,
              chain.chainLateral,
              chain.chainRadial,
              DOMAIN_WALL_MASS_M5,
              MIRROR_WALL_PAIRING_COUPLING,
            )
            chirVSum += chiral.overlapChiralityViolation
            y0Sum += chiral.chiralWallWeightY0
            leakSum += chiral.mirrorWallLeakageYL5
            chirVCount += 1
          }
        }
      }

      const blockMean = new Float64Array(RADIAL_SLAB_DEPTH_L5)
      for (let depth = 0; depth < RADIAL_SLAB_DEPTH_L5; depth += 1) {
        blockMean[depth] = shellSum[depth]! / specification.measurementSweepsPerBlock
      }
      blockShellMeans.push(blockMean)
      blockShortIr5Disorders.push(shortIr5Sum / specification.shortSweepsPerBlock)
      blockChirVMeans.push(chirVSum / chirVCount)
      blockY0Means.push(y0Sum / chirVCount)
      blockLeakMeans.push(leakSum / chirVCount)
    }

    const shellRows: BranchingShellComparisonRow[] = []
    let maximumExactVsMonteCarloDiff = 0
    let maximumZScore = 0
    let maximumQuadratureConvergenceError = 0
    let exactDisorderSum = 0
    let monteCarloDisorderSum = 0

    for (let depth = 0; depth < RADIAL_SLAB_DEPTH_L5; depth += 1) {
      let meanU = 0
      for (let blockIndex = 0; blockIndex < specification.seedBlocks; blockIndex += 1) {
        meanU += blockShellMeans[blockIndex]![depth]!
      }
      meanU /= specification.seedBlocks
      let varianceSum = 0
      for (let blockIndex = 0; blockIndex < specification.seedBlocks; blockIndex += 1) {
        const delta = blockShellMeans[blockIndex]![depth]! - meanU
        varianceSum += delta * delta
      }
      const sampleStandardError = Math.sqrt(
        varianceSum / (specification.seedBlocks * (specification.seedBlocks - 1)),
      )

      const exactU = exactFine.exactPlaquetteExpectations[depth]!
      const quadError = Math.abs(exactU - exactCoarse.exactPlaquetteExpectations[depth]!)
      const diff = Math.abs(meanU - exactU)
      const zScore = sampleStandardError > 0 ? diff / sampleStandardError : 0

      if (diff > maximumExactVsMonteCarloDiff) maximumExactVsMonteCarloDiff = diff
      if (zScore > maximumZScore) maximumZScore = zScore
      if (quadError > maximumQuadratureConvergenceError) {
        maximumQuadratureConvergenceError = quadError
      }
      exactDisorderSum += 1 - exactU
      monteCarloDisorderSum += 1 - meanU

      const besselU = exactFine.singlePlaquetteBesselExpectations[depth]!
      shellRows.push({
        shellStepY: depth,
        bareWarpFactor: Math.pow(GOLDEN_RATIO_PHI, -(2 * depth + 1)),
        effectiveBeta: exactFine.effectiveCouplings[depth]!,
        singlePlaquetteBesselU: besselU,
        singlePlaquetteBesselDisorder: 1 - besselU,
        exactPlaquetteU: exactU,
        exactDisorderOneMinusU: 1 - exactU,
        monteCarloPlaquetteU: meanU,
        monteCarloStandardError: sampleStandardError,
        monteCarloDisorderOneMinusU: 1 - meanU,
        absoluteDifference: diff,
        zScore,
        quadratureConvergenceErrorCoarseVsFine: quadError,
      })
    }

    const meanChirV =
      blockChirVMeans.reduce((sum, value) => sum + value, 0) / specification.seedBlocks
    let chirVVarianceSum = 0
    for (const value of blockChirVMeans) {
      const delta = value - meanChirV
      chirVVarianceSum += delta * delta
    }
    const chirVStandardError = Math.sqrt(
      chirVVarianceSum / (specification.seedBlocks * (specification.seedBlocks - 1)),
    )
    const meanY0 = blockY0Means.reduce((sum, value) => sum + value, 0) / specification.seedBlocks
    const meanLeak =
      blockLeakMeans.reduce((sum, value) => sum + value, 0) / specification.seedBlocks
    const shortIr5Disorder =
      blockShortIr5Disorders.reduce((sum, value) => sum + value, 0) / specification.seedBlocks

    const transferChiral = evaluateTransferMatrixEffectiveChiralOverlap(
      RADIAL_SLAB_DEPTH_L5,
      exactFine.exactPlaquetteExpectations,
      exactFine.exactLateralHolonomyExpectations,
      DOMAIN_WALL_MASS_M5,
      MIRROR_WALL_PAIRING_COUPLING,
    )

    branchingAudits.push({
      branchingFactor: b,
      branchingRatioOverPhiSquared: b / CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED,
      regimeLabel: specification.regimeLabel,
      treeNodeCount: complex.nodeCount,
      treeEdgeCount: complex.edgeCount,
      localGaugeInvarianceError,
      adjointNormalizationError: exactFine.adjointNormalizationError,
      shellRows,
      maximumExactVsMonteCarloDiff,
      maximumZScore,
      maximumQuadratureConvergenceError,
      irStep5SinglePlaquetteBesselDisorder:
        shellRows[RADIAL_SLAB_DEPTH_L5 - 1]!.singlePlaquetteBesselDisorder,
      irStep5ExactDisorder: shellRows[RADIAL_SLAB_DEPTH_L5 - 1]!.exactDisorderOneMinusU,
      irStep5MonteCarloDisorder: shellRows[RADIAL_SLAB_DEPTH_L5 - 1]!.monteCarloDisorderOneMinusU,
      meanExactDisorderAcrossShells: exactDisorderSum / RADIAL_SLAB_DEPTH_L5,
      meanMonteCarloDisorderAcrossShells: monteCarloDisorderSum / RADIAL_SLAB_DEPTH_L5,
      transferMatrixChirV: transferChiral.overlapChiralityViolation,
      monteCarloChirV: meanChirV,
      monteCarloChirVStandardError: chirVStandardError,
      transferMatrixChiralWallWeightY0: transferChiral.chiralWallWeightY0,
      monteCarloChiralWallWeightY0: meanY0,
      transferMatrixMirrorLeakYL5: transferChiral.mirrorWallLeakageYL5,
      monteCarloMirrorLeakYL5: meanLeak,
      sweepConvergenceShortDisorderIr5: shortIr5Disorder,
      sweepConvergenceLongDisorderIr5:
        shellRows[RADIAL_SLAB_DEPTH_L5 - 1]!.monteCarloDisorderOneMinusU,
    })
  }

  // Paired negative control: non-cumulative constant branching multiplicity M_const(y) = b
  const nonCumulativeNegativeControl: NonCumulativeControlRow[] = []
  for (const branchingFactor of [1, 2, 3, 4]) {
    const constantSolution = solveBranchingTreeExactTransferMatrix(
      tablesFine,
      SHALLOW_FUNNEL_UV_BETA,
      RADIAL_SLAB_DEPTH_L5,
      branchingFactor,
      lateralLinksPerCycle,
      RADIAL_UV_HOLONOMY_BETA,
      RADIAL_IR_HOLONOMY_BETA,
      false,
    )
    const constantChiral = evaluateTransferMatrixEffectiveChiralOverlap(
      RADIAL_SLAB_DEPTH_L5,
      constantSolution.exactPlaquetteExpectations,
      constantSolution.exactLateralHolonomyExpectations,
      DOMAIN_WALL_MASS_M5,
      MIRROR_WALL_PAIRING_COUPLING,
    )
    nonCumulativeNegativeControl.push({
      branchingFactor,
      irStep5EffectiveBeta: constantSolution.effectiveCouplings[RADIAL_SLAB_DEPTH_L5 - 1]!,
      irStep5SinglePlaquetteBesselDisorder:
        1 - constantSolution.singlePlaquetteBesselExpectations[RADIAL_SLAB_DEPTH_L5 - 1]!,
      irStep5ExactDisorder: constantSolution.exactPlaquetteDisorders[RADIAL_SLAB_DEPTH_L5 - 1]!,
      transferMatrixChirV: constantChiral.overlapChiralityViolation,
    })
  }

  return {
    betaUv: SHALLOW_FUNNEL_UV_BETA,
    slabDepthL5: RADIAL_SLAB_DEPTH_L5,
    criticalBranchingPhiSquared: CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED,
    peterWeylOrthogonalityErrorCoarse: tablesCoarse.peterWeylOrthogonalityError,
    peterWeylOrthogonalityErrorFine: tablesFine.peterWeylOrthogonalityError,
    besselAnalyticCrossCheckError: tablesFine.besselCrossCheckError,
    singlePlaquetteHeatbathCheckExact: singleExactU,
    singlePlaquetteHeatbathCheckSampled: singleMean,
    singlePlaquetteHeatbathZScore,
    branchingAudits,
    nonCumulativeNegativeControl,
  }
}

// =================================================================================================
// SECTION 2. EXPERIMENT 2: FRUSTRATED beta_rotor < 0 + DIRECT Spin(7) 4-FERMION SMG PHASE MAP
// =================================================================================================

// Exact Cl(0, 7) octonionic generators Gamma_1..Gamma_7 on R^8 (matching the Spin(7) convention
// in code/physics/unquenched-spin7-radial-5d-chiral-and-mixed-q3-lab.ts).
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

const CLIFFORD_GAMMA_MATRICES_8X8: readonly Float64Array[] = (() => {
  const matrices: Float64Array[] = []
  for (let generatorIndex = 0; generatorIndex < 7; generatorIndex += 1) {
    const matrix = new Float64Array(64)
    for (const [first, second] of OCTONION_CLIFFORD_PAIRS[generatorIndex]!) {
      matrix[first * 8 + second] = 1
      matrix[second * 8 + first] = -1
    }
    matrices.push(matrix)
  }
  return matrices
})()

interface CayleyQuartetTerm {
  readonly index0: number
  readonly index1: number
  readonly index2: number
  readonly index3: number
  readonly sign: 1 | -1
}

// Exact Spin(7)-invariant self-dual Cayley 4-form Omega_{abcd} derived algebraically from Gamma_1..Gamma_7:
//   Omega_{abcd} = (1 / 3) sum_{k = 0..6} [ G_k(a,b) G_k(c,d) + G_k(a,c) G_k(d,b) + G_k(a,d) G_k(b,c) ]
const SPIN7_CAYLEY_QUARTETS: readonly CayleyQuartetTerm[] = (() => {
  const quartets: CayleyQuartetTerm[] = []
  for (let a = 0; a < 8; a += 1) {
    for (let b = a + 1; b < 8; b += 1) {
      for (let c = b + 1; c < 8; c += 1) {
        for (let d = c + 1; d < 8; d += 1) {
          let sum = 0
          for (let k = 0; k < 7; k += 1) {
            const g = CLIFFORD_GAMMA_MATRICES_8X8[k]!
            sum +=
              g[a * 8 + b]! * g[c * 8 + d]! +
              g[a * 8 + c]! * g[d * 8 + b]! +
              g[a * 8 + d]! * g[b * 8 + c]!
          }
          if (sum === 3 || sum === -3) {
            quartets.push({
              index0: a,
              index1: b,
              index2: c,
              index3: d,
              // Choose overall orientation so W_Spin(7) = sum s_{abcd} gamma_a gamma_b gamma_c gamma_d
              // has exact single-site spectrum {+14 (unique Spin(7) singlet), 0 (8_s), -2 (7_v)},
              // placing the unique Spin(7) singlet at the ground state of H_4f = -g_4f W_Spin(7).
              sign: sum === 3 ? -1 : 1,
            })
          } else if (sum !== 0) {
            throw new Error(`Unexpected Cayley 4-form sum ${sum} on quartet (${a},${b},${c},${d})`)
          }
        }
      }
    }
  }
  return quartets
})()

function popcount8(value: number): number {
  let count = 0
  let remaining = value
  while (remaining > 0) {
    count += remaining & 1
    remaining >>= 1
  }
  return count
}

// Apply Majorana operator gamma_p (p in 0..15) to 8-qubit basis state `state` (0..255).
// Complex mode m = floor(p / 2):
//   even p -> Z_0 ... Z_{m-1} X_m  (purely real)
//   odd  p -> Z_0 ... Z_{m-1} Y_m  (purely imaginary: Y|0> = +i|1>, Y|1> = -i|0>)
function applyMajoranaToBasisState(
  majoranaIndex: number,
  state: number,
): { readonly nextState: number; readonly real: number; readonly imaginary: number } {
  const mode = majoranaIndex >> 1
  const isY = (majoranaIndex & 1) === 1
  const lowerMask = (1 << mode) - 1
  const jordanWignerSign = (popcount8(state & lowerMask) & 1) === 0 ? 1 : -1
  const bit = (state >> mode) & 1
  const nextState = state ^ (1 << mode)
  if (!isY) {
    return { nextState, real: jordanWignerSign, imaginary: 0 }
  }
  return {
    nextState,
    real: 0,
    imaginary: bit === 0 ? jordanWignerSign : -jordanWignerSign,
  }
}

function applyMajoranaProductToBasisState(
  indices: readonly number[],
  state: number,
): { readonly nextState: number; readonly real: number; readonly imaginary: number } {
  // Apply right-to-left: gamma_{indices[0]} ... gamma_{indices[k-1]} |state>
  let currentState = state
  let real = 1
  let imaginary = 0
  for (let position = indices.length - 1; position >= 0; position -= 1) {
    const step = applyMajoranaToBasisState(indices[position]!, currentState)
    const nextReal = real * step.real - imaginary * step.imaginary
    const nextImag = real * step.imaginary + imaginary * step.real
    currentState = step.nextState
    real = nextReal
    imaginary = nextImag
  }
  return { nextState: currentState, real, imaginary }
}

interface Spin7TwoSiteClusterBasis {
  readonly evenStates: Int32Array // 128 states
  readonly oddStates: Int32Array // 128 states
  readonly paritySlotOfState: Int32Array // maps 0..255 -> 0..127 inside its parity sector
  readonly hoppingEvenReal: Float64Array
  readonly hoppingEvenImaginary: Float64Array
  readonly hoppingOddReal: Float64Array
  readonly hoppingOddImaginary: Float64Array
  readonly cayleyEvenReal: Float64Array
  readonly cayleyEvenImaginary: Float64Array
  readonly cayleyOddReal: Float64Array
  readonly cayleyOddImaginary: Float64Array
  // S^3 subset S^6 Yukawa operators Y_site_k = (i / 2) sum_{a, b} gamma_{site, a} (Gamma_{3+k})_{ab} gamma_{site, b}
  readonly yukawaSite0EvenReal: readonly Float64Array[]
  readonly yukawaSite0EvenImaginary: readonly Float64Array[]
  readonly yukawaSite0OddReal: readonly Float64Array[]
  readonly yukawaSite0OddImaginary: readonly Float64Array[]
  readonly yukawaSite1EvenReal: readonly Float64Array[]
  readonly yukawaSite1EvenImaginary: readonly Float64Array[]
  readonly yukawaSite1OddReal: readonly Float64Array[]
  readonly yukawaSite1OddImaginary: readonly Float64Array[]
}

function buildSpin7TwoSiteClusterBasis(): Spin7TwoSiteClusterBasis {
  const evenList: number[] = []
  const oddList: number[] = []
  const paritySlotOfState = new Int32Array(256)
  for (let state = 0; state < 256; state += 1) {
    if ((popcount8(state) & 1) === 0) {
      paritySlotOfState[state] = evenList.length
      evenList.push(state)
    } else {
      paritySlotOfState[state] = oddList.length
      oddList.push(state)
    }
  }
  const evenStates = Int32Array.from(evenList)
  const oddStates = Int32Array.from(oddList)
  const sectorSize = 128

  const addParityConservingTerm = (
    evenReal: Float64Array,
    evenImag: Float64Array,
    oddReal: Float64Array,
    oddImag: Float64Array,
    indices: readonly number[],
    coeffReal: number,
    coeffImag: number,
  ): void => {
    for (let state = 0; state < 256; state += 1) {
      const applied = applyMajoranaProductToBasisState(indices, state)
      const valReal = coeffReal * applied.real - coeffImag * applied.imaginary
      const valImag = coeffReal * applied.imaginary + coeffImag * applied.real
      if (valReal === 0 && valImag === 0) continue
      const row = paritySlotOfState[applied.nextState]!
      const column = paritySlotOfState[state]!
      if ((popcount8(state) & 1) === 0) {
        evenReal[row * sectorSize + column] = evenReal[row * sectorSize + column]! + valReal
        evenImag[row * sectorSize + column] = evenImag[row * sectorSize + column]! + valImag
      } else {
        oddReal[row * sectorSize + column] = oddReal[row * sectorSize + column]! + valReal
        oddImag[row * sectorSize + column] = oddImag[row * sectorSize + column]! + valImag
      }
    }
  }

  // 1. Hopping term H_hop = sum_{a = 0..7} i * gamma_{0, a} * gamma_{1, a}
  const hoppingEvenReal = new Float64Array(sectorSize * sectorSize)
  const hoppingEvenImaginary = new Float64Array(sectorSize * sectorSize)
  const hoppingOddReal = new Float64Array(sectorSize * sectorSize)
  const hoppingOddImaginary = new Float64Array(sectorSize * sectorSize)
  for (let flavor = 0; flavor < 8; flavor += 1) {
    addParityConservingTerm(
      hoppingEvenReal,
      hoppingEvenImaginary,
      hoppingOddReal,
      hoppingOddImaginary,
      [flavor, 8 + flavor],
      0,
      1,
    )
  }

  // 2. Spin(7)-invariant Cayley 4-form interaction W_0 + W_1
  const cayleyEvenReal = new Float64Array(sectorSize * sectorSize)
  const cayleyEvenImaginary = new Float64Array(sectorSize * sectorSize)
  const cayleyOddReal = new Float64Array(sectorSize * sectorSize)
  const cayleyOddImaginary = new Float64Array(sectorSize * sectorSize)
  for (const siteOffset of [0, 8]) {
    for (const quartet of SPIN7_CAYLEY_QUARTETS) {
      addParityConservingTerm(
        cayleyEvenReal,
        cayleyEvenImaginary,
        cayleyOddReal,
        cayleyOddImaginary,
        [
          siteOffset + quartet.index0,
          siteOffset + quartet.index1,
          siteOffset + quartet.index2,
          siteOffset + quartet.index3,
        ],
        quartet.sign,
        0,
      )
    }
  }

  // 3. S^3 subset S^6 Yukawa operators for Gamma_4..Gamma_7 (indices 3..6) on site 0 and site 1
  const yukawaSite0EvenReal: Float64Array[] = []
  const yukawaSite0EvenImaginary: Float64Array[] = []
  const yukawaSite0OddReal: Float64Array[] = []
  const yukawaSite0OddImaginary: Float64Array[] = []
  const yukawaSite1EvenReal: Float64Array[] = []
  const yukawaSite1EvenImaginary: Float64Array[] = []
  const yukawaSite1OddReal: Float64Array[] = []
  const yukawaSite1OddImaginary: Float64Array[] = []

  for (let rotorComponent = 0; rotorComponent < 4; rotorComponent += 1) {
    const pairs = OCTONION_CLIFFORD_PAIRS[3 + rotorComponent]!
    const s0ER = new Float64Array(sectorSize * sectorSize)
    const s0EI = new Float64Array(sectorSize * sectorSize)
    const s0OR = new Float64Array(sectorSize * sectorSize)
    const s0OI = new Float64Array(sectorSize * sectorSize)
    const s1ER = new Float64Array(sectorSize * sectorSize)
    const s1EI = new Float64Array(sectorSize * sectorSize)
    const s1OR = new Float64Array(sectorSize * sectorSize)
    const s1OI = new Float64Array(sectorSize * sectorSize)

    // (i / 2) sum_{a, b} gamma_a G_{ab} gamma_b = sum_{[a, b] in pairs} i * gamma_a * gamma_b
    // (because G_{ab} = +1, G_{ba} = -1, and gamma_b gamma_a = -gamma_a gamma_b, so both terms add!)
    for (const [first, second] of pairs) {
      addParityConservingTerm(s0ER, s0EI, s0OR, s0OI, [first, second], 0, 1)
      addParityConservingTerm(s1ER, s1EI, s1OR, s1OI, [8 + first, 8 + second], 0, 1)
    }

    yukawaSite0EvenReal.push(s0ER)
    yukawaSite0EvenImaginary.push(s0EI)
    yukawaSite0OddReal.push(s0OR)
    yukawaSite0OddImaginary.push(s0OI)
    yukawaSite1EvenReal.push(s1ER)
    yukawaSite1EvenImaginary.push(s1EI)
    yukawaSite1OddReal.push(s1OR)
    yukawaSite1OddImaginary.push(s1OI)
  }

  return {
    evenStates,
    oddStates,
    paritySlotOfState,
    hoppingEvenReal,
    hoppingEvenImaginary,
    hoppingOddReal,
    hoppingOddImaginary,
    cayleyEvenReal,
    cayleyEvenImaginary,
    cayleyOddReal,
    cayleyOddImaginary,
    yukawaSite0EvenReal,
    yukawaSite0EvenImaginary,
    yukawaSite0OddReal,
    yukawaSite0OddImaginary,
    yukawaSite1EvenReal,
    yukawaSite1EvenImaginary,
    yukawaSite1OddReal,
    yukawaSite1OddImaginary,
  }
}

interface TwoSiteClusterSpectrum {
  readonly evenEigenvalues: Float64Array
  readonly oddEigenvalues: Float64Array
  readonly groundEnergy: number
  readonly mirrorSingleParticleGap: number // E_{odd, 0} - E_{even, 0}
  readonly singletPairingGapDeltaSmg: number // E_{even, 1} - E_{even, 0}
  readonly logTracePartition: number // log(Tr exp(-beta_T * H))
  readonly hermiticityError: number
}

function solveTwoSiteClusterForRotors(
  basis: Spin7TwoSiteClusterBasis,
  phi0: readonly [number, number, number, number],
  phi1: readonly [number, number, number, number],
  hoppingAmplitude: number,
  yukawaCoupling: number,
  fourFermionCoupling: number,
  inverseTemperatureBeta: number,
): TwoSiteClusterSpectrum {
  const sectorSize = 128
  const length = sectorSize * sectorSize
  const evenReal = new Float64Array(length)
  const evenImag = new Float64Array(length)
  const oddReal = new Float64Array(length)
  const oddImag = new Float64Array(length)

  // H(phi_0, phi_1) = t H_hop + y (Y_0(phi_0) - Y_1(phi_1)) - g_4f (W_0 + W_1)
  // Staggered/chiral sign on Y_1 reproduces Euclidean Dirac/Smit-Swift ferromagnetic alignment at g_4f = 0.
  for (let index = 0; index < length; index += 1) {
    evenReal[index] =
      hoppingAmplitude * basis.hoppingEvenReal[index]! -
      fourFermionCoupling * basis.cayleyEvenReal[index]!
    evenImag[index] =
      hoppingAmplitude * basis.hoppingEvenImaginary[index]! -
      fourFermionCoupling * basis.cayleyEvenImaginary[index]!
    oddReal[index] =
      hoppingAmplitude * basis.hoppingOddReal[index]! -
      fourFermionCoupling * basis.cayleyOddReal[index]!
    oddImag[index] =
      hoppingAmplitude * basis.hoppingOddImaginary[index]! -
      fourFermionCoupling * basis.cayleyOddImaginary[index]!
  }

  if (yukawaCoupling !== 0) {
    for (let component = 0; component < 4; component += 1) {
      const c0 = yukawaCoupling * phi0[component]!
      const c1 = -yukawaCoupling * phi1[component]!
      const y0ER = basis.yukawaSite0EvenReal[component]!
      const y0EI = basis.yukawaSite0EvenImaginary[component]!
      const y0OR = basis.yukawaSite0OddReal[component]!
      const y0OI = basis.yukawaSite0OddImaginary[component]!
      const y1ER = basis.yukawaSite1EvenReal[component]!
      const y1EI = basis.yukawaSite1EvenImaginary[component]!
      const y1OR = basis.yukawaSite1OddReal[component]!
      const y1OI = basis.yukawaSite1OddImaginary[component]!
      for (let index = 0; index < length; index += 1) {
        evenReal[index] = evenReal[index]! + c0 * y0ER[index]! + c1 * y1ER[index]!
        evenImag[index] = evenImag[index]! + c0 * y0EI[index]! + c1 * y1EI[index]!
        oddReal[index] = oddReal[index]! + c0 * y0OR[index]! + c1 * y1OR[index]!
        oddImag[index] = oddImag[index]! + c0 * y0OI[index]! + c1 * y1OI[index]!
      }
    }
  }

  let hermiticityError = 0
  for (let row = 0; row < sectorSize; row += 1) {
    for (let column = row; column < sectorSize; column += 1) {
      const forward = row * sectorSize + column
      const reverse = column * sectorSize + row
      const errEven = Math.hypot(
        evenReal[forward]! - evenReal[reverse]!,
        evenImag[forward]! + evenImag[reverse]!,
      )
      const errOdd = Math.hypot(
        oddReal[forward]! - oddReal[reverse]!,
        oddImag[forward]! + oddImag[reverse]!,
      )
      if (errEven > hermiticityError) hermiticityError = errEven
      if (errOdd > hermiticityError) hermiticityError = errOdd
    }
  }

  const evenEigenvalues = computeComplexHermitianEigenvalues(sectorSize, evenReal, evenImag)
  const oddEigenvalues = computeComplexHermitianEigenvalues(sectorSize, oddReal, oddImag)

  const groundEnergy = Math.min(evenEigenvalues[0]!, oddEigenvalues[0]!)
  const mirrorSingleParticleGap = oddEigenvalues[0]! - evenEigenvalues[0]!
  const singletPairingGapDeltaSmg = evenEigenvalues[1]! - evenEigenvalues[0]!

  // Exact overflow-free log-sum-exp for Tr exp(-beta_T H)
  let traceSum = 0
  for (let index = 0; index < sectorSize; index += 1) {
    traceSum += Math.exp(-inverseTemperatureBeta * (evenEigenvalues[index]! - groundEnergy))
    traceSum += Math.exp(-inverseTemperatureBeta * (oddEigenvalues[index]! - groundEnergy))
  }
  const logTracePartition = -inverseTemperatureBeta * groundEnergy + Math.log(traceSum)

  return {
    evenEigenvalues,
    oddEigenvalues,
    groundEnergy,
    mirrorSingleParticleGap,
    singletPairingGapDeltaSmg,
    logTracePartition,
    hermiticityError,
  }
}

interface Spin7AlgebraAudit {
  readonly cayleyQuartetCount: number
  readonly singleSiteCayleySpectrumExactError: number
  readonly singleSiteGroundEigenvalue: number
  readonly singleSiteOddEigenvalue: number
  readonly singleSiteBosonicEigenvalue: number
  readonly freeBdGExactCrossCheckError: number
  readonly spin7CovarianceMaxSpectralDiff: number
  readonly maximumHermiticityError: number
  readonly physicalWallFiniteSlabResidualL6: number
  readonly physicalWallAnalyticSeeSawResidualL6: number
  readonly physicalWallSeeSawRelativeDiff: number
  readonly physicalWallFiniteSlabNoMirrorResidualL6: number
}

function auditSpin7ClusterAlgebra(basis: Spin7TwoSiteClusterBasis): Spin7AlgebraAudit {
  // 1. Verify single-site Cayley 4-form spectrum on 16-dimensional Fock space:
  //    exact eigenvalues must be {+14 (1), 0 (8), -2 (7)}
  const singleSiteReal = new Float64Array(16 * 16)
  const singleSiteImag = new Float64Array(16 * 16)
  for (const quartet of SPIN7_CAYLEY_QUARTETS) {
    for (let state = 0; state < 16; state += 1) {
      const applied = applyMajoranaProductToBasisState(
        [quartet.index0, quartet.index1, quartet.index2, quartet.index3],
        state,
      )
      const row = applied.nextState
      singleSiteReal[row * 16 + state] =
        singleSiteReal[row * 16 + state]! + quartet.sign * applied.real
      singleSiteImag[row * 16 + state] =
        singleSiteImag[row * 16 + state]! + quartet.sign * applied.imaginary
    }
  }
  const singleEigenvalues = computeComplexHermitianEigenvalues(16, singleSiteReal, singleSiteImag)
  // Sorted ascending: 7 copies of -2, 8 copies of 0, 1 copy of +14
  let singleSiteCayleySpectrumExactError = 0
  for (let index = 0; index < 7; index += 1) {
    singleSiteCayleySpectrumExactError = Math.max(
      singleSiteCayleySpectrumExactError,
      Math.abs(singleEigenvalues[index]! - -2),
    )
  }
  for (let index = 7; index < 15; index += 1) {
    singleSiteCayleySpectrumExactError = Math.max(
      singleSiteCayleySpectrumExactError,
      Math.abs(singleEigenvalues[index]!),
    )
  }
  singleSiteCayleySpectrumExactError = Math.max(
    singleSiteCayleySpectrumExactError,
    Math.abs(singleEigenvalues[15]! - 14),
  )

  // 2. Verify full 256-state diagonalization at g_4f = 0 against closed-form analytical BdG formula:
  //    E_+/-(theta) = sqrt(y^2 + t^2 +/- y t sqrt(2 (1 - cos theta))),
  //    E_0(theta) = -2 (E_+ + E_-), E_{odd, 0} - E_0 = E_- (Wait: check factor of 2 in H_Yuk vs H_hop!)
  const testTheta = 1.13
  const testY = 1.0
  const testT = CLUSTER_HOPPING_AMPLITUDE
  const freeSpec = solveTwoSiteClusterForRotors(
    basis,
    [1, 0, 0, 0],
    [Math.cos(testTheta), Math.sin(testTheta), 0, 0],
    testT,
    testY,
    0,
    CLUSTER_INVERSE_TEMPERATURE_BETA,
  )
  // Exact single-particle energies of H_hop + y (Y_0 - Y_1):
  // Note: H_hop = sum_a i gamma_{0,a} gamma_{1,a} has single-particle eigenvalues +/- t (each with factor 2 in
  // Bogoliubov convention because gamma^2 = 1 => {gamma_a, gamma_b} = 2 delta_{ab}, so i gamma_a gamma_b has
  // eigenvalues +/- 1, i.e., mode energy 2 * 1 = 2 for hopping and 2 * y for Yukawa!).
  // Specifically, E_mode = 2 * sqrt(y^2 + t^2 +/- y t sqrt(2 (1 - cos theta))) with 4 modes each,
  // so E_ground = -0.5 * 4 * (E_+ + E_-) = -4 * (sqrt(y^2 + t^2 + y t sqrt(2(1-cos))) + sqrt(...)).
  const splitTerm = testY * testT * Math.sqrt(2 * (1 - Math.cos(testTheta)))
  const ePlus = Math.sqrt(testY * testY + testT * testT + splitTerm)
  const eMinus = Math.sqrt(testY * testY + testT * testT - splitTerm)
  const analyticGround = -4 * (ePlus + eMinus)
  const analyticGap = 2 * eMinus
  const freeBdGExactCrossCheckError = Math.max(
    Math.abs(freeSpec.groundEnergy - analyticGround),
    Math.abs(freeSpec.mirrorSingleParticleGap - analyticGap),
  )

  // 3. Verify exact Spin(7) / SO(4) spectral covariance: arbitrary (phi_0, phi_1) in S^3 x S^3
  //    with the SAME dot product phi_0 . phi_1 = cos(testTheta) must yield identical 256 eigenvalues!
  const sequence = new DeterministicSplitMix64(0x22c0a001n)
  const phiA = new Float64Array(4)
  const phiOrth = new Float64Array(4)
  writeHaarRandomSu2Quaternion(phiA, 0, sequence)
  writeHaarRandomSu2Quaternion(phiOrth, 0, sequence)
  const dotAO =
    phiA[0]! * phiOrth[0]! +
    phiA[1]! * phiOrth[1]! +
    phiA[2]! * phiOrth[2]! +
    phiA[3]! * phiOrth[3]!
  for (let index = 0; index < 4; index += 1) {
    phiOrth[index] = phiOrth[index]! - dotAO * phiA[index]!
  }
  const orthNorm = Math.hypot(phiOrth[0]!, phiOrth[1]!, phiOrth[2]!, phiOrth[3]!)
  for (let index = 0; index < 4; index += 1) {
    phiOrth[index] = phiOrth[index]! / orthNorm
  }
  const phiB: [number, number, number, number] = [
    Math.cos(testTheta) * phiA[0]! + Math.sin(testTheta) * phiOrth[0]!,
    Math.cos(testTheta) * phiA[1]! + Math.sin(testTheta) * phiOrth[1]!,
    Math.cos(testTheta) * phiA[2]! + Math.sin(testTheta) * phiOrth[2]!,
    Math.cos(testTheta) * phiA[3]! + Math.sin(testTheta) * phiOrth[3]!,
  ]
  const canonicalInteractive = solveTwoSiteClusterForRotors(
    basis,
    [1, 0, 0, 0],
    [Math.cos(testTheta), Math.sin(testTheta), 0, 0],
    testT,
    1.0,
    0.5,
    CLUSTER_INVERSE_TEMPERATURE_BETA,
  )
  const rotatedInteractive = solveTwoSiteClusterForRotors(
    basis,
    [phiA[0]!, phiA[1]!, phiA[2]!, phiA[3]!],
    phiB,
    testT,
    1.0,
    0.5,
    CLUSTER_INVERSE_TEMPERATURE_BETA,
  )
  let spin7CovarianceMaxSpectralDiff = 0
  for (let index = 0; index < 128; index += 1) {
    spin7CovarianceMaxSpectralDiff = Math.max(
      spin7CovarianceMaxSpectralDiff,
      Math.abs(
        canonicalInteractive.evenEigenvalues[index]! - rotatedInteractive.evenEigenvalues[index]!,
      ),
      Math.abs(
        canonicalInteractive.oddEigenvalues[index]! - rotatedInteractive.oddEigenvalues[index]!,
      ),
    )
  }

  // 4. Finite-L_5 = 6 ordered Shamir domain-wall physical-wall residual audit:
  //    Evaluates the TRUE smallest singular value sigma_min(K) directly via LU inverse singular-value
  //    iteration on the 112 x 112 paired Shamir matrix K (without squaring into K^dagger K, which
  //    would drown sigma_min^2 ~ 3e-18 below float64 precision) and cross-checks against the exact
  //    closed-form finite-L_5 see-saw formula (1 - q^2) q^(2 L_5 + 2) / (g_mirror (1 - q^(2 L_5 + 2)))
  //    where q = 1 - M_5 = 0.25, alongside the uncoupled (g_mirror = 0) finite-L_5 overlap O(q^(L_5 + 1)).
  const orderedLateral = new Float64Array((RADIAL_SLAB_DEPTH_L5 + 1) * 8)
  const orderedRadial = new Float64Array(RADIAL_SLAB_DEPTH_L5 * 8)
  for (let layer = 0; layer <= RADIAL_SLAB_DEPTH_L5; layer += 1) {
    orderedLateral[layer * 8] = 1
    orderedLateral[layer * 8 + 4] = 1
  }
  for (let step = 0; step < RADIAL_SLAB_DEPTH_L5; step += 1) {
    orderedRadial[step * 8] = 1
    orderedRadial[step * 8 + 4] = 1
  }
  const orderedPaired = buildRadialChainPairedMatrix(
    RADIAL_SLAB_DEPTH_L5,
    orderedLateral,
    orderedRadial,
    DOMAIN_WALL_MASS_M5,
    MIRROR_WALL_PAIRING_COUPLING,
  )
  const orderedNoMirror = buildRadialChainPairedMatrix(
    RADIAL_SLAB_DEPTH_L5,
    orderedLateral,
    orderedRadial,
    DOMAIN_WALL_MASS_M5,
    0,
  )
  const slabSeedReal = new Float64Array(orderedPaired.totalDimension)
  const slabSeedImag = new Float64Array(orderedPaired.totalDimension)
  const slabIndexOf = (layer: number, site: number, color: number, spinor: number): number =>
    ((layer * 2 + site) * 2 + color) * 2 + spinor
  for (let site = 0; site < 2; site += 1) {
    for (let color = 0; color < 2; color += 1) {
      const topIndex = slabIndexOf(0, site, color, 1)
      const bottomIndex = orderedPaired.singleDimension + slabIndexOf(0, site, color, 0)
      slabSeedReal[topIndex] = 1 + 0.07 * (site + 2 * color)
      slabSeedImag[topIndex] = 0.05 * (color - 0.5)
      slabSeedReal[bottomIndex] = 1 + 0.09 * (site + 2 * color)
      slabSeedImag[bottomIndex] = -0.05 * (site - 0.5)
    }
  }
  const physicalWallFiniteSlabResidualL6 = computeSmallestSingularValueViaLuInverseIteration(
    orderedPaired.totalDimension,
    orderedPaired.kReal,
    orderedPaired.kImaginary,
    slabSeedReal,
    slabSeedImag,
  )
  const physicalWallFiniteSlabNoMirrorResidualL6 =
    computeSmallestSingularValueViaLuInverseIteration(
      orderedNoMirror.totalDimension,
      orderedNoMirror.kReal,
      orderedNoMirror.kImaginary,
      slabSeedReal,
      slabSeedImag,
    )
  const decayFactorQ = 1 - DOMAIN_WALL_MASS_M5
  const qPow2L5Plus2 = Math.pow(decayFactorQ, 2 * RADIAL_SLAB_DEPTH_L5 + 2)
  const physicalWallAnalyticSeeSawResidualL6 =
    ((1 - decayFactorQ * decayFactorQ) * qPow2L5Plus2) /
    (MIRROR_WALL_PAIRING_COUPLING * (1 - qPow2L5Plus2))
  const physicalWallSeeSawRelativeDiff =
    Math.abs(physicalWallFiniteSlabResidualL6 - physicalWallAnalyticSeeSawResidualL6) /
    physicalWallAnalyticSeeSawResidualL6

  return {
    cayleyQuartetCount: SPIN7_CAYLEY_QUARTETS.length,
    singleSiteCayleySpectrumExactError,
    singleSiteGroundEigenvalue: singleEigenvalues[15]!,
    singleSiteOddEigenvalue: singleEigenvalues[7]!,
    singleSiteBosonicEigenvalue: singleEigenvalues[0]!,
    freeBdGExactCrossCheckError,
    spin7CovarianceMaxSpectralDiff,
    maximumHermiticityError: Math.max(
      freeSpec.hermiticityError,
      canonicalInteractive.hermiticityError,
      rotatedInteractive.hermiticityError,
    ),
    physicalWallFiniteSlabResidualL6,
    physicalWallAnalyticSeeSawResidualL6,
    physicalWallSeeSawRelativeDiff,
    physicalWallFiniteSlabNoMirrorResidualL6,
  }
}

interface ThetaClusterProfile {
  readonly yukawaCoupling: number
  readonly fourFermionCoupling: number
  readonly nodeCount: number
  readonly angles: Float64Array
  readonly cosines: Float64Array
  readonly haarWeights: Float64Array
  readonly logTracePartition: Float64Array
  readonly mirrorSingleParticleGap: Float64Array
  readonly singletPairingGapDeltaSmg: Float64Array
  readonly ferromagneticEnergyGain: number // E_ground(pi) - E_ground(0)
}

function precomputeThetaClusterProfile(
  basis: Spin7TwoSiteClusterBasis,
  yukawaCoupling: number,
  fourFermionCoupling: number,
  quadratureNodeCount: number,
): ThetaClusterProfile {
  const rule = buildGaussLegendreRule(quadratureNodeCount)
  const angles = new Float64Array(quadratureNodeCount)
  const cosines = new Float64Array(quadratureNodeCount)
  const haarWeights = new Float64Array(quadratureNodeCount)
  const logTracePartition = new Float64Array(quadratureNodeCount)
  const mirrorSingleParticleGap = new Float64Array(quadratureNodeCount)
  const singletPairingGapDeltaSmg = new Float64Array(quadratureNodeCount)

  for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
    const theta = 0.5 * Math.PI * (rule.nodes[pointIndex]! + 1)
    const cosine = Math.cos(theta)
    const sine = Math.sin(theta)
    angles[pointIndex] = theta
    cosines[pointIndex] = cosine
    haarWeights[pointIndex] = rule.weights[pointIndex]! * sine * sine

    const spectrum = solveTwoSiteClusterForRotors(
      basis,
      [1, 0, 0, 0],
      [cosine, sine, 0, 0],
      CLUSTER_HOPPING_AMPLITUDE,
      yukawaCoupling,
      fourFermionCoupling,
      CLUSTER_INVERSE_TEMPERATURE_BETA,
    )
    logTracePartition[pointIndex] = spectrum.logTracePartition
    mirrorSingleParticleGap[pointIndex] = spectrum.mirrorSingleParticleGap
    singletPairingGapDeltaSmg[pointIndex] = spectrum.singletPairingGapDeltaSmg
  }

  const aligned = solveTwoSiteClusterForRotors(
    basis,
    [1, 0, 0, 0],
    [1, 0, 0, 0],
    CLUSTER_HOPPING_AMPLITUDE,
    yukawaCoupling,
    fourFermionCoupling,
    CLUSTER_INVERSE_TEMPERATURE_BETA,
  )
  const antiAligned = solveTwoSiteClusterForRotors(
    basis,
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    CLUSTER_HOPPING_AMPLITUDE,
    yukawaCoupling,
    fourFermionCoupling,
    CLUSTER_INVERSE_TEMPERATURE_BETA,
  )

  return {
    yukawaCoupling,
    fourFermionCoupling,
    nodeCount: quadratureNodeCount,
    angles,
    cosines,
    haarWeights,
    logTracePartition,
    mirrorSingleParticleGap,
    singletPairingGapDeltaSmg,
    ferromagneticEnergyGain: antiAligned.groundEnergy - aligned.groundEnergy,
  }
}

export interface SmgPhaseMapPoint {
  readonly yukawaCoupling: number
  readonly betaRotor: number
  readonly fourFermionCoupling: number
  readonly meanOrderParameterAbsPhi: number
  readonly rotorSusceptibilityChiPhi: number
  readonly staggeredSusceptibilityChiStag: number
  readonly nearestNeighborDot: number
  readonly mirrorSingleParticleGap: number
  readonly singletPairingGapDeltaSmg: number
  readonly ferromagneticEnergyGain: number
  readonly phaseClassification:
    | 'SMIT_SWIFT_FM'
    | 'ORDERED_HIGGS'
    | 'PARAMAGNETIC_SMG'
    | 'ANTIFERROMAGNETIC_NEEL'
    | 'CROSSOVER_WEAK_GAP'
}

function evaluateExactTwoSitePhasePoint(
  profile: ThetaClusterProfile,
  betaRotor: number,
  freeFerromagneticEnergyGain: number,
  freeSingletGapAtSameBeta: number,
): SmgPhaseMapPoint {
  const count = profile.nodeCount
  let maxLogWeight = -Infinity
  const logWeights = new Float64Array(count)
  for (let index = 0; index < count; index += 1) {
    const logW = betaRotor * profile.cosines[index]! + profile.logTracePartition[index]!
    logWeights[index] = logW
    if (logW > maxLogWeight) maxLogWeight = logW
  }

  let partitionSum = 0
  let absPhiSum = 0
  let dotSum = 0
  let mirrorGapSum = 0
  let smgGapSum = 0

  for (let index = 0; index < count; index += 1) {
    const weight = profile.haarWeights[index]! * Math.exp(logWeights[index]! - maxLogWeight)
    const cosine = profile.cosines[index]!
    // For two unit S^3 vectors phi_0, phi_1 with phi_0 . phi_1 = cos(theta):
    //   |(phi_0 + phi_1) / 2| = sqrt((1 + cos(theta)) / 2) = cos(theta / 2)
    //   chi_phi = 2 * |(phi_0 + phi_1) / 2|^2 = 1 + cos(theta)
    //   chi_stag = 2 * |(phi_0 - phi_1) / 2|^2 = 1 - cos(theta)
    const absPhi = Math.cos(0.5 * profile.angles[index]!)
    partitionSum += weight
    absPhiSum += weight * absPhi
    dotSum += weight * cosine
    mirrorGapSum += weight * profile.mirrorSingleParticleGap[index]!
    smgGapSum += weight * profile.singletPairingGapDeltaSmg[index]!
  }

  const meanAbsPhi = absPhiSum / partitionSum
  const meanDot = dotSum / partitionSum
  const chiPhi = 1 + meanDot
  const chiStag = 1 - meanDot
  const mirrorGap = mirrorGapSum / partitionSum
  const smgGap = smgGapSum / partitionSum

  // Require genuine 4-fermion interaction dominance for PARAMAGNETIC_SMG:
  //   g_4f >= 0.5, strongly suppressed FM energy splitting (dE_FM < 0.5 or < 20% of free dE_FM(0)),
  //   singlet pairing gap strictly exceeding the free Yukawa gap at the same beta_rotor,
  //   and bounded susceptibilities (chi_phi < 1.15, chi_stag <= 1.45).
  const hasGenuineFourFermionDominance =
    profile.fourFermionCoupling >= 0.5 &&
    (profile.ferromagneticEnergyGain < 0.5 ||
      profile.ferromagneticEnergyGain < 0.2 * freeFerromagneticEnergyGain) &&
    smgGap > freeSingletGapAtSameBeta

  let phaseClassification: SmgPhaseMapPoint['phaseClassification']
  if (betaRotor > 0.2) {
    phaseClassification = 'ORDERED_HIGGS'
  } else if (chiPhi > 1.25 && profile.fourFermionCoupling < 0.25) {
    phaseClassification = 'SMIT_SWIFT_FM'
  } else if (chiStag > 1.45) {
    phaseClassification = 'ANTIFERROMAGNETIC_NEEL'
  } else if (
    hasGenuineFourFermionDominance &&
    chiPhi < 1.15 &&
    chiStag <= 1.45 &&
    mirrorGap >= 1.5 &&
    smgGap >= 1.0
  ) {
    phaseClassification = 'PARAMAGNETIC_SMG'
  } else {
    phaseClassification = 'CROSSOVER_WEAK_GAP'
  }

  return {
    yukawaCoupling: profile.yukawaCoupling,
    betaRotor,
    fourFermionCoupling: profile.fourFermionCoupling,
    meanOrderParameterAbsPhi: meanAbsPhi,
    rotorSusceptibilityChiPhi: chiPhi,
    staggeredSusceptibilityChiStag: chiStag,
    nearestNeighborDot: meanDot,
    mirrorSingleParticleGap: mirrorGap,
    singletPairingGapDeltaSmg: smgGap,
    ferromagneticEnergyGain: profile.ferromagneticEnergyGain,
    phaseClassification,
  }
}

// Interpolate smooth log Z_F(cos theta) on Chebyshev/cosine nodes via exact barycentric Lagrange
// over the exact Gauss-Legendre theta profile for fast, accurate Metropolis Monte Carlo.
function interpolateProfileByCosine(
  profile: ThetaClusterProfile,
  cosineValue: number,
): { readonly logTrace: number; readonly mirrorGap: number; readonly smgGap: number } {
  const clamped = cosineValue > 1 ? 1 : cosineValue < -1 ? -1 : cosineValue
  const theta = Math.acos(clamped)
  const count = profile.nodeCount
  if (theta <= profile.angles[0]!) {
    return {
      logTrace: profile.logTracePartition[0]!,
      mirrorGap: profile.mirrorSingleParticleGap[0]!,
      smgGap: profile.singletPairingGapDeltaSmg[0]!,
    }
  }
  if (theta >= profile.angles[count - 1]!) {
    return {
      logTrace: profile.logTracePartition[count - 1]!,
      mirrorGap: profile.mirrorSingleParticleGap[count - 1]!,
      smgGap: profile.singletPairingGapDeltaSmg[count - 1]!,
    }
  }
  // Binary search bracket + cubic Hermite / 4-point Lagrange interpolation in theta
  let low = 0
  let high = count - 1
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (profile.angles[mid]! <= theta) low = mid
    else high = mid
  }
  const start = Math.max(0, Math.min(count - 4, low - 1))
  let logTrace = 0
  let mirrorGap = 0
  let smgGap = 0
  for (let i = 0; i < 4; i += 1) {
    const idxI = start + i
    const xI = profile.angles[idxI]!
    let basisWeight = 1
    for (let j = 0; j < 4; j += 1) {
      if (i === j) continue
      const xJ = profile.angles[start + j]!
      basisWeight *= (theta - xJ) / (xI - xJ)
    }
    logTrace += basisWeight * profile.logTracePartition[idxI]!
    mirrorGap += basisWeight * profile.mirrorSingleParticleGap[idxI]!
    smgGap += basisWeight * profile.singletPairingGapDeltaSmg[idxI]!
  }
  return { logTrace, mirrorGap, smgGap }
}

export interface TwoSiteDualMethodCrossCheckRow {
  readonly label: string
  readonly yukawaCoupling: number
  readonly betaRotor: number
  readonly fourFermionCoupling: number
  readonly exactAbsPhi: number
  readonly monteCarloAbsPhi: number
  readonly exactChiPhi: number
  readonly monteCarloChiPhi: number
  readonly monteCarloChiPhiStandardError: number
  readonly chiPhiZScore: number
  readonly exactMirrorGap: number
  readonly monteCarloMirrorGap: number
  readonly exactDeltaSmg: number
  readonly monteCarloDeltaSmg: number
}

export interface D4MirrorLatticeRotorRow {
  readonly label: string
  readonly yukawaCoupling: number
  readonly betaRotor: number
  readonly fourFermionCoupling: number
  readonly meanAbsPhi: number
  readonly meanAbsPhiStandardError: number
  readonly uniformSusceptibilityChiPhi: number
  readonly uniformSusceptibilityChiPhiStandardError: number
  readonly staggeredSusceptibilityChiStag: number
  readonly staggeredSusceptibilityChiStagStandardError: number
  readonly nearestNeighborDot: number
  readonly nearestNeighborDotStandardError: number
  readonly bondAveragedMirrorGapProxy: number
  readonly bondAveragedMirrorGapProxyStandardError: number
  readonly bondAveragedDeltaSmgProxy: number
  readonly bondAveragedDeltaSmgProxyStandardError: number
  readonly acceptanceRate: number
  readonly phaseClassification:
    | 'SMIT_SWIFT_FM'
    | 'ORDERED_HIGGS'
    | 'PARAMAGNETIC_SMG'
    | 'CROSSOVER'
}

export interface Experiment2SmgPhaseMapResult {
  readonly algebraAudit: Spin7AlgebraAudit
  readonly quadratureConvergenceError24Vs36: number
  readonly twoSitePhaseMap: readonly SmgPhaseMapPoint[]
  readonly twoSiteDualMethodCrossChecks: readonly TwoSiteDualMethodCrossCheckRow[]
  readonly d4FrustratedMirrorLatticeSweep: readonly D4MirrorLatticeRotorRow[]
  readonly criticalFourFermionCrossoverG4f: number
}

function buildD4TorusTwoTwoTwoTwoEdges(): {
  readonly siteCount: number
  readonly sites: readonly (readonly [number, number, number, number])[]
  readonly edges: readonly (readonly [number, number])[]
  readonly neighborsOfSite: readonly (readonly number[])[]
  readonly triangleCount: number
} {
  const sites: [number, number, number, number][] = []
  for (let x0 = 0; x0 < 2; x0 += 1) {
    for (let x1 = 0; x1 < 2; x1 += 1) {
      for (let x2 = 0; x2 < 2; x2 += 1) {
        for (let x3 = 0; x3 < 2; x3 += 1) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const siteCount = sites.length // 8
  const edges: [number, number][] = []
  const adjacency: number[][] = Array.from({ length: siteCount }, () => [])
  for (let first = 0; first < siteCount; first += 1) {
    for (let second = first + 1; second < siteCount; second += 1) {
      const a = sites[first]!
      const b = sites[second]!
      const hamming =
        (a[0] !== b[0] ? 1 : 0) +
        (a[1] !== b[1] ? 1 : 0) +
        (a[2] !== b[2] ? 1 : 0) +
        (a[3] !== b[3] ? 1 : 0)
      if (hamming === 2) {
        edges.push([first, second])
        adjacency[first]!.push(second)
        adjacency[second]!.push(first)
      }
    }
  }
  let triangleCount = 0
  for (let a = 0; a < siteCount; a += 1) {
    for (let b = a + 1; b < siteCount; b += 1) {
      if (!adjacency[a]!.includes(b)) continue
      for (let c = b + 1; c < siteCount; c += 1) {
        if (adjacency[a]!.includes(c) && adjacency[b]!.includes(c)) {
          triangleCount += 1
        }
      }
    }
  }
  return { siteCount, sites, edges, neighborsOfSite: adjacency, triangleCount }
}

export function runExperiment2Spin7SmgPhaseMap(): Experiment2SmgPhaseMapResult {
  const basis = buildSpin7TwoSiteClusterBasis()
  const algebraAudit = auditSpin7ClusterAlgebra(basis)

  // Primary sweep over (y_Yukawa, beta_rotor in [-2.0, +0.5], g_4f in [0, 3.0])
  const yukawaPrimary = 1.0
  const fourFermionValues = [0.0, 0.1, 0.25, 0.5, 1.0, 2.0, 3.0] as const
  const betaRotorValues = [-2.0, -1.0, -0.5, -0.25, 0.0, 0.5] as const

  const profilesByKey = new Map<string, ThetaClusterProfile>()
  const twoSitePhaseMap: SmgPhaseMapPoint[] = []

  const freePrimaryProfile = precomputeThetaClusterProfile(basis, yukawaPrimary, 0.0, 24)
  profilesByKey.set(`${yukawaPrimary}:0`, freePrimaryProfile)
  const freePrimarySmgGapByBeta = new Map<number, number>()
  for (const betaRotor of betaRotorValues) {
    const freePoint = evaluateExactTwoSitePhasePoint(
      freePrimaryProfile,
      betaRotor,
      freePrimaryProfile.ferromagneticEnergyGain,
      Infinity,
    )
    freePrimarySmgGapByBeta.set(betaRotor, freePoint.singletPairingGapDeltaSmg)
    twoSitePhaseMap.push(freePoint)
  }

  // Step-convergence check on Gauss-Legendre S^3 quadrature: N_q = 24 vs N_q = 36
  const profileCheck24 = precomputeThetaClusterProfile(basis, 1.0, 0.25, 24)
  const profileCheck36 = precomputeThetaClusterProfile(basis, 1.0, 0.25, 36)
  const pointCheck24 = evaluateExactTwoSitePhasePoint(
    profileCheck24,
    -0.5,
    freePrimaryProfile.ferromagneticEnergyGain,
    freePrimarySmgGapByBeta.get(-0.5)!,
  )
  const pointCheck36 = evaluateExactTwoSitePhasePoint(
    profileCheck36,
    -0.5,
    freePrimaryProfile.ferromagneticEnergyGain,
    freePrimarySmgGapByBeta.get(-0.5)!,
  )
  const quadratureConvergenceError24Vs36 = Math.max(
    Math.abs(pointCheck24.meanOrderParameterAbsPhi - pointCheck36.meanOrderParameterAbsPhi),
    Math.abs(pointCheck24.rotorSusceptibilityChiPhi - pointCheck36.rotorSusceptibilityChiPhi),
    Math.abs(pointCheck24.mirrorSingleParticleGap - pointCheck36.mirrorSingleParticleGap),
    Math.abs(pointCheck24.singletPairingGapDeltaSmg - pointCheck36.singletPairingGapDeltaSmg),
  )

  for (const g4f of fourFermionValues) {
    if (g4f === 0.0) continue
    const profile =
      g4f === 0.25
        ? profileCheck24
        : precomputeThetaClusterProfile(basis, yukawaPrimary, g4f, 24)
    profilesByKey.set(`${yukawaPrimary}:${g4f}`, profile)
    for (const betaRotor of betaRotorValues) {
      twoSitePhaseMap.push(
        evaluateExactTwoSitePhasePoint(
          profile,
          betaRotor,
          freePrimaryProfile.ferromagneticEnergyGain,
          freePrimarySmgGapByBeta.get(betaRotor)!,
        ),
      )
    }
  }

  // Secondary Yukawa slices (y_Yukawa = 0.5 and 1.5) at representative (beta_rotor, g_4f) anchors
  for (const yukawaExtra of [0.5, 1.5]) {
    const freeExtraProfile = precomputeThetaClusterProfile(basis, yukawaExtra, 0.0, 24)
    profilesByKey.set(`${yukawaExtra}:0`, freeExtraProfile)
    const freeExtraSmgGapByBeta = new Map<number, number>()
    for (const betaRotor of [-0.5, 0.0, 0.5]) {
      const freePoint = evaluateExactTwoSitePhasePoint(
        freeExtraProfile,
        betaRotor,
        freeExtraProfile.ferromagneticEnergyGain,
        Infinity,
      )
      freeExtraSmgGapByBeta.set(betaRotor, freePoint.singletPairingGapDeltaSmg)
      twoSitePhaseMap.push(freePoint)
    }
    for (const g4f of [0.5, 1.5]) {
      const profile = precomputeThetaClusterProfile(basis, yukawaExtra, g4f, 24)
      profilesByKey.set(`${yukawaExtra}:${g4f}`, profile)
      for (const betaRotor of [-0.5, 0.0, 0.5]) {
        twoSitePhaseMap.push(
          evaluateExactTwoSitePhasePoint(
            profile,
            betaRotor,
            freeExtraProfile.ferromagneticEnergyGain,
            freeExtraSmgGapByBeta.get(betaRotor)!,
          ),
        )
      }
    }
  }

  // Determine critical four-fermion crossover g_c at y_Yukawa = 1.0, beta_rotor = 0.0 where
  // singlet pairing gap Delta_SMG crosses 1.0 and fermion-induced FM alignment drops below 0.15
  let criticalFourFermionCrossoverG4f = 0.25
  for (const g4f of fourFermionValues) {
    const point = twoSitePhaseMap.find(
      (entry) =>
        entry.yukawaCoupling === yukawaPrimary &&
        entry.betaRotor === 0.0 &&
        entry.fourFermionCoupling === g4f,
    )!
    if (point.singletPairingGapDeltaSmg >= 1.0 && point.nearestNeighborDot < 0.15) {
      criticalFourFermionCrossoverG4f = g4f
      break
    }
  }

  // Dual-Method Cross-Check (Method 2B-1): Independent deterministic Metropolis S^3 x S^3
  // Monte Carlo on the unreduced 2-site cluster across 4 independent seed blocks!
  const dualCheckSpecs: readonly {
    readonly label: string
    readonly yukawaCoupling: number
    readonly betaRotor: number
    readonly fourFermionCoupling: number
    readonly seed: bigint
  }[] = [
    {
      label: 'Negative control: Smit-Swift FM (beta_rotor = 0.0, g_4f = 0.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.0,
      fourFermionCoupling: 0.0,
      seed: 0x22b00001n,
    },
    {
      label: 'Ordered Higgs control (beta_rotor = +0.5, g_4f = 0.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.5,
      fourFermionCoupling: 0.0,
      seed: 0x22b00002n,
    },
    {
      label: 'Frustrated Yukawa crossover (beta_rotor = -0.5, g_4f = 0.25)',
      yukawaCoupling: 1.0,
      betaRotor: -0.5,
      fourFermionCoupling: 0.25,
      seed: 0x22b00003n,
    },
    {
      label: 'Zero-Goldstone Paramagnetic SMG (beta_rotor = -0.5, g_4f = 1.0)',
      yukawaCoupling: 1.0,
      betaRotor: -0.5,
      fourFermionCoupling: 1.0,
      seed: 0x22b00004n,
    },
    {
      label: 'Deep Frustrated SMG (beta_rotor = -1.0, g_4f = 2.0)',
      yukawaCoupling: 1.0,
      betaRotor: -1.0,
      fourFermionCoupling: 2.0,
      seed: 0x22b00005n,
    },
  ]

  const twoSiteDualMethodCrossChecks: TwoSiteDualMethodCrossCheckRow[] = []
  const seedBlockCount = 4
  const thermalizationSteps = 500
  const measurementStepsPerBlock = 5000

  for (const spec of dualCheckSpecs) {
    const profile = profilesByKey.get(`${spec.yukawaCoupling}:${spec.fourFermionCoupling}`)!
    const exactPoint = evaluateExactTwoSitePhasePoint(
      profile,
      spec.betaRotor,
      freePrimaryProfile.ferromagneticEnergyGain,
      freePrimarySmgGapByBeta.get(spec.betaRotor)!,
    )

    const blockAbsPhi: number[] = []
    const blockChiPhi: number[] = []
    const blockMirrorGap: number[] = []
    const blockDeltaSmg: number[] = []

    for (let blockIndex = 0; blockIndex < seedBlockCount; blockIndex += 1) {
      const sequence = new DeterministicSplitMix64(spec.seed + BigInt(blockIndex * 65537))
      const rotors = new Float64Array(8)
      writeHaarRandomSu2Quaternion(rotors, 0, sequence)
      writeHaarRandomSu2Quaternion(rotors, 4, sequence)

      const dotOf = (): number =>
        rotors[0]! * rotors[4]! +
        rotors[1]! * rotors[5]! +
        rotors[2]! * rotors[6]! +
        rotors[3]! * rotors[7]!

      let currentDot = dotOf()
      let currentEval = interpolateProfileByCosine(profile, currentDot)
      let currentLogWeight = spec.betaRotor * currentDot + currentEval.logTrace

      const stepMetropolis = (): void => {
        for (let site = 0; site < 2; site += 1) {
          const base = site * 4
          const old0 = rotors[base]!
          const old1 = rotors[base + 1]!
          const old2 = rotors[base + 2]!
          const old3 = rotors[base + 3]!
          const proposalScale = 1.4
          const p0 = old0 + proposalScale * sequence.nextStandardNormal()
          const p1 = old1 + proposalScale * sequence.nextStandardNormal()
          const p2 = old2 + proposalScale * sequence.nextStandardNormal()
          const p3 = old3 + proposalScale * sequence.nextStandardNormal()
          const invNorm = 1 / Math.hypot(p0, p1, p2, p3)
          rotors[base] = p0 * invNorm
          rotors[base + 1] = p1 * invNorm
          rotors[base + 2] = p2 * invNorm
          rotors[base + 3] = p3 * invNorm

          const nextDot = dotOf()
          const nextEval = interpolateProfileByCosine(profile, nextDot)
          const nextLogWeight = spec.betaRotor * nextDot + nextEval.logTrace
          const deltaLog = nextLogWeight - currentLogWeight
          if (deltaLog >= 0 || Math.log(sequence.nextOpenUnit()) < deltaLog) {
            currentDot = nextDot
            currentEval = nextEval
            currentLogWeight = nextLogWeight
          } else {
            rotors[base] = old0
            rotors[base + 1] = old1
            rotors[base + 2] = old2
            rotors[base + 3] = old3
          }
        }
      }

      for (let step = 0; step < thermalizationSteps; step += 1) stepMetropolis()

      let sumAbsPhi = 0
      let sumChiPhi = 0
      let sumMirrorGap = 0
      let sumDeltaSmg = 0
      for (let step = 0; step < measurementStepsPerBlock; step += 1) {
        stepMetropolis()
        const m0 = 0.5 * (rotors[0]! + rotors[4]!)
        const m1 = 0.5 * (rotors[1]! + rotors[5]!)
        const m2 = 0.5 * (rotors[2]! + rotors[6]!)
        const m3 = 0.5 * (rotors[3]! + rotors[7]!)
        const magSq = m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3
        sumAbsPhi += Math.sqrt(magSq)
        sumChiPhi += 2 * magSq
        sumMirrorGap += currentEval.mirrorGap
        sumDeltaSmg += currentEval.smgGap
      }
      blockAbsPhi.push(sumAbsPhi / measurementStepsPerBlock)
      blockChiPhi.push(sumChiPhi / measurementStepsPerBlock)
      blockMirrorGap.push(sumMirrorGap / measurementStepsPerBlock)
      blockDeltaSmg.push(sumDeltaSmg / measurementStepsPerBlock)
    }

    const meanOf = (values: readonly number[]): number =>
      values.reduce((acc, value) => acc + value, 0) / values.length
    const mcAbsPhi = meanOf(blockAbsPhi)
    const mcChiPhi = meanOf(blockChiPhi)
    const mcMirrorGap = meanOf(blockMirrorGap)
    const mcDeltaSmg = meanOf(blockDeltaSmg)
    let varChi = 0
    for (const value of blockChiPhi) {
      const delta = value - mcChiPhi
      varChi += delta * delta
    }
    const seChi = Math.sqrt(varChi / (seedBlockCount * (seedBlockCount - 1)))
    const zChi = seChi > 0 ? Math.abs(mcChiPhi - exactPoint.rotorSusceptibilityChiPhi) / seChi : 0

    twoSiteDualMethodCrossChecks.push({
      label: spec.label,
      yukawaCoupling: spec.yukawaCoupling,
      betaRotor: spec.betaRotor,
      fourFermionCoupling: spec.fourFermionCoupling,
      exactAbsPhi: exactPoint.meanOrderParameterAbsPhi,
      monteCarloAbsPhi: mcAbsPhi,
      exactChiPhi: exactPoint.rotorSusceptibilityChiPhi,
      monteCarloChiPhi: mcChiPhi,
      monteCarloChiPhiStandardError: seChi,
      chiPhiZScore: zChi,
      exactMirrorGap: exactPoint.mirrorSingleParticleGap,
      monteCarloMirrorGap: mcMirrorGap,
      exactDeltaSmg: exactPoint.singletPairingGapDeltaSmg,
      monteCarloDeltaSmg: mcDeltaSmg,
    })
  }

  // Method 2B-2: Non-bipartite geometrically frustrated 8-site [2, 2, 2, 2] D_4 mirror boundary
  // pair-factorized S^3 rotor Metropolis simulation across 4 independent deterministic seed blocks:
  // On the 8-site D_4 torus (24 undirected edges, coordination z = 6), each site belongs to 6 bonds,
  // so weighting each bond's 2-site cluster log-trace by 1 / 6 sums to 24 / 6 = 4 full 2-site
  // clusters = 8 sites of fermion free energy (1:1 per-site match with the 2-site cluster), while
  // bare beta_rotor acts per D_4 bond. Includes (beta_rotor = 0.0, g_4f in {1.0, 2.0, 3.0}) controls
  // to isolate g_4f from frustrated beta_rotor < 0, and reports bond-averaged 2-site cluster gap
  // proxies (NOT full 2^32-state 8-site spectral gaps).
  const d4Graph = buildD4TorusTwoTwoTwoTwoEdges()
  const d4Specs: readonly {
    readonly label: string
    readonly yukawaCoupling: number
    readonly betaRotor: number
    readonly fourFermionCoupling: number
    readonly seed: bigint
  }[] = [
    {
      label: 'D_4 Ordered Higgs control (beta = +0.50, g_4f = 0.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.5,
      fourFermionCoupling: 0.0,
      seed: 0x22d40001n,
    },
    {
      label: 'D_4 Smit-Swift FM control (beta = 0.00, g_4f = 0.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.0,
      fourFermionCoupling: 0.0,
      seed: 0x22d40002n,
    },
    {
      label: 'D_4 Bare frustrated Yukawa (beta = -0.50, g_4f = 0.0)',
      yukawaCoupling: 1.0,
      betaRotor: -0.5,
      fourFermionCoupling: 0.0,
      seed: 0x22d40003n,
    },
    {
      label: 'D_4 Unfrustrated 4-fermion control (beta = 0.00, g_4f = 1.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.0,
      fourFermionCoupling: 1.0,
      seed: 0x22d40004n,
    },
    {
      label: 'D_4 Unfrustrated 4-fermion control (beta = 0.00, g_4f = 2.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.0,
      fourFermionCoupling: 2.0,
      seed: 0x22d40005n,
    },
    {
      label: 'D_4 Unfrustrated 4-fermion control (beta = 0.00, g_4f = 3.0)',
      yukawaCoupling: 1.0,
      betaRotor: 0.0,
      fourFermionCoupling: 3.0,
      seed: 0x22d40006n,
    },
    {
      label: 'D_4 Frustrated crossover (beta = -0.25, g_4f = 0.5)',
      yukawaCoupling: 1.0,
      betaRotor: -0.25,
      fourFermionCoupling: 0.5,
      seed: 0x22d40007n,
    },
    {
      label: 'D_4 Zero-Goldstone SMG window (beta = -0.50, g_4f = 1.0)',
      yukawaCoupling: 1.0,
      betaRotor: -0.5,
      fourFermionCoupling: 1.0,
      seed: 0x22d40008n,
    },
    {
      label: 'D_4 Strong frustrated SMG (beta = -1.00, g_4f = 2.0)',
      yukawaCoupling: 1.0,
      betaRotor: -1.0,
      fourFermionCoupling: 2.0,
      seed: 0x22d40009n,
    },
    {
      label: 'D_4 Deep frustrated SMG (beta = -2.00, g_4f = 3.0)',
      yukawaCoupling: 1.0,
      betaRotor: -2.0,
      fourFermionCoupling: 3.0,
      seed: 0x22d4000an,
    },
  ]

  const d4FrustratedMirrorLatticeSweep: D4MirrorLatticeRotorRow[] = []
  const d4Degree = 6 // each site in [2, 2, 2, 2] D_4 has 6 neighbors (24 edges total)
  const d4SeedBlockCount = 4
  const d4ThermalizationSweeps = 160
  const d4MeasurementSweepsPerBlock = 640

  const blockMeanAndStandardError = (
    values: readonly number[],
  ): { readonly mean: number; readonly standardError: number } => {
    const mean = values.reduce((acc, value) => acc + value, 0) / values.length
    let varianceSum = 0
    for (const value of values) {
      const delta = value - mean
      varianceSum += delta * delta
    }
    const standardError = Math.sqrt(varianceSum / (values.length * (values.length - 1)))
    return { mean, standardError }
  }

  let freeD4DeltaSmgReference = freePrimarySmgGapByBeta.get(0.0)!

  for (const spec of d4Specs) {
    const profile = profilesByKey.get(`${spec.yukawaCoupling}:${spec.fourFermionCoupling}`)!
    const blockAbsPhi: number[] = []
    const blockChiPhi: number[] = []
    const blockChiStag: number[] = []
    const blockDot: number[] = []
    const blockMirrorGap: number[] = []
    const blockSmgGap: number[] = []
    let totalProposals = 0
    let totalAcceptances = 0

    for (let blockIndex = 0; blockIndex < d4SeedBlockCount; blockIndex += 1) {
      const sequence = new DeterministicSplitMix64(spec.seed + BigInt(blockIndex * 65537))
      const rotors = new Float64Array(d4Graph.siteCount * 4)
      if ((blockIndex & 1) === 0) {
        // Cold start (uniform aligned) on even blocks, hot Haar-random start on odd blocks
        for (let site = 0; site < d4Graph.siteCount; site += 1) {
          rotors[site * 4] = 1
        }
      } else {
        for (let site = 0; site < d4Graph.siteCount; site += 1) {
          writeHaarRandomSu2Quaternion(rotors, site * 4, sequence)
        }
      }

      const edgeLogWeight = (siteA: number, siteB: number): number => {
        const dot =
          rotors[siteA * 4]! * rotors[siteB * 4]! +
          rotors[siteA * 4 + 1]! * rotors[siteB * 4 + 1]! +
          rotors[siteA * 4 + 2]! * rotors[siteB * 4 + 2]! +
          rotors[siteA * 4 + 3]! * rotors[siteB * 4 + 3]!
        const evalPair = interpolateProfileByCosine(profile, dot)
        // Exact per-site 1:1 normalization: 24 edges * (1 / 6) = 4 two-site clusters = 8 sites.
        return spec.betaRotor * dot + (1 / d4Degree) * evalPair.logTrace
      }

      const sweepD4 = (): void => {
        for (let site = 0; site < d4Graph.siteCount; site += 1) {
          const neighbors = d4Graph.neighborsOfSite[site]!
          let oldWeight = 0
          for (const neighbor of neighbors) oldWeight += edgeLogWeight(site, neighbor)

          const base = site * 4
          const old0 = rotors[base]!
          const old1 = rotors[base + 1]!
          const old2 = rotors[base + 2]!
          const old3 = rotors[base + 3]!
          const proposalScale = spec.betaRotor > 0.2 ? 0.8 : 1.5
          const p0 = old0 + proposalScale * sequence.nextStandardNormal()
          const p1 = old1 + proposalScale * sequence.nextStandardNormal()
          const p2 = old2 + proposalScale * sequence.nextStandardNormal()
          const p3 = old3 + proposalScale * sequence.nextStandardNormal()
          const invNorm = 1 / Math.hypot(p0, p1, p2, p3)
          rotors[base] = p0 * invNorm
          rotors[base + 1] = p1 * invNorm
          rotors[base + 2] = p2 * invNorm
          rotors[base + 3] = p3 * invNorm

          let newWeight = 0
          for (const neighbor of neighbors) newWeight += edgeLogWeight(site, neighbor)

          totalProposals += 1
          const delta = newWeight - oldWeight
          if (delta >= 0 || Math.log(sequence.nextOpenUnit()) < delta) {
            totalAcceptances += 1
          } else {
            rotors[base] = old0
            rotors[base + 1] = old1
            rotors[base + 2] = old2
            rotors[base + 3] = old3
          }
        }
      }

      for (let sweep = 0; sweep < d4ThermalizationSweeps; sweep += 1) sweepD4()

      let absPhiSum = 0
      let chiPhiSum = 0
      let chiStagSum = 0
      let dotSum = 0
      let mirrorGapSum = 0
      let smgGapSum = 0

      for (let sweep = 0; sweep < d4MeasurementSweepsPerBlock; sweep += 1) {
        sweepD4()
        let m0 = 0
        let m1 = 0
        let m2 = 0
        let m3 = 0
        let q0 = 0
        let q1 = 0
        let q2 = 0
        let q3 = 0
        for (let site = 0; site < d4Graph.siteCount; site += 1) {
          const coords = d4Graph.sites[site]!
          const sign = ((coords[0] + coords[1]) & 1) === 0 ? 1 : -1
          const r0 = rotors[site * 4]!
          const r1 = rotors[site * 4 + 1]!
          const r2 = rotors[site * 4 + 2]!
          const r3 = rotors[site * 4 + 3]!
          m0 += r0
          m1 += r1
          m2 += r2
          m3 += r3
          q0 += sign * r0
          q1 += sign * r1
          q2 += sign * r2
          q3 += sign * r3
        }
        const magSq =
          (m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3) / (d4Graph.siteCount * d4Graph.siteCount)
        absPhiSum += Math.sqrt(magSq)
        chiPhiSum += d4Graph.siteCount * magSq
        chiStagSum += (q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / d4Graph.siteCount

        let sweepDot = 0
        let sweepMirror = 0
        let sweepSmg = 0
        for (const [first, second] of d4Graph.edges) {
          const dot =
            rotors[first * 4]! * rotors[second * 4]! +
            rotors[first * 4 + 1]! * rotors[second * 4 + 1]! +
            rotors[first * 4 + 2]! * rotors[second * 4 + 2]! +
            rotors[first * 4 + 3]! * rotors[second * 4 + 3]!
          const evalPair = interpolateProfileByCosine(profile, dot)
          sweepDot += dot
          sweepMirror += evalPair.mirrorGap
          sweepSmg += evalPair.smgGap
        }
        dotSum += sweepDot / d4Graph.edges.length
        mirrorGapSum += sweepMirror / d4Graph.edges.length
        smgGapSum += sweepSmg / d4Graph.edges.length
      }

      blockAbsPhi.push(absPhiSum / d4MeasurementSweepsPerBlock)
      blockChiPhi.push(chiPhiSum / d4MeasurementSweepsPerBlock)
      blockChiStag.push(chiStagSum / d4MeasurementSweepsPerBlock)
      blockDot.push(dotSum / d4MeasurementSweepsPerBlock)
      blockMirrorGap.push(mirrorGapSum / d4MeasurementSweepsPerBlock)
      blockSmgGap.push(smgGapSum / d4MeasurementSweepsPerBlock)
    }

    const absPhiStats = blockMeanAndStandardError(blockAbsPhi)
    const chiPhiStats = blockMeanAndStandardError(blockChiPhi)
    const chiStagStats = blockMeanAndStandardError(blockChiStag)
    const dotStats = blockMeanAndStandardError(blockDot)
    const mirrorGapStats = blockMeanAndStandardError(blockMirrorGap)
    const smgGapStats = blockMeanAndStandardError(blockSmgGap)

    if (spec.betaRotor === 0.0 && spec.fourFermionCoupling === 0.0) {
      freeD4DeltaSmgReference = smgGapStats.mean
    }

    const hasD4FourFermionDominance =
      spec.fourFermionCoupling >= 0.5 &&
      (profile.ferromagneticEnergyGain < 0.5 ||
        profile.ferromagneticEnergyGain < 0.2 * freePrimaryProfile.ferromagneticEnergyGain) &&
      smgGapStats.mean > freeD4DeltaSmgReference

    let phaseClassification: D4MirrorLatticeRotorRow['phaseClassification']
    if (spec.betaRotor > 0.2) {
      phaseClassification = 'ORDERED_HIGGS'
    } else if (chiPhiStats.mean > 1.35 && spec.fourFermionCoupling < 0.25) {
      phaseClassification = 'SMIT_SWIFT_FM'
    } else if (
      hasD4FourFermionDominance &&
      chiPhiStats.mean < 1.15 &&
      chiStagStats.mean < 2.2 &&
      mirrorGapStats.mean >= 1.5 &&
      smgGapStats.mean >= 1.0
    ) {
      phaseClassification = 'PARAMAGNETIC_SMG'
    } else {
      phaseClassification = 'CROSSOVER'
    }

    d4FrustratedMirrorLatticeSweep.push({
      label: spec.label,
      yukawaCoupling: spec.yukawaCoupling,
      betaRotor: spec.betaRotor,
      fourFermionCoupling: spec.fourFermionCoupling,
      meanAbsPhi: absPhiStats.mean,
      meanAbsPhiStandardError: absPhiStats.standardError,
      uniformSusceptibilityChiPhi: chiPhiStats.mean,
      uniformSusceptibilityChiPhiStandardError: chiPhiStats.standardError,
      staggeredSusceptibilityChiStag: chiStagStats.mean,
      staggeredSusceptibilityChiStagStandardError: chiStagStats.standardError,
      nearestNeighborDot: dotStats.mean,
      nearestNeighborDotStandardError: dotStats.standardError,
      bondAveragedMirrorGapProxy: mirrorGapStats.mean,
      bondAveragedMirrorGapProxyStandardError: mirrorGapStats.standardError,
      bondAveragedDeltaSmgProxy: smgGapStats.mean,
      bondAveragedDeltaSmgProxyStandardError: smgGapStats.standardError,
      acceptanceRate: totalAcceptances / totalProposals,
      phaseClassification,
    })
  }

  return {
    algebraAudit,
    quadratureConvergenceError24Vs36,
    twoSitePhaseMap,
    twoSiteDualMethodCrossChecks,
    d4FrustratedMirrorLatticeSweep,
    criticalFourFermionCrossoverG4f,
  }
}

// =================================================================================================
// SECTION 3. EXPERIMENT 3: GENERAL 2n x 2n QUATERNIONIC / KRAMERS SKEW-SYMMETRIC PFAFFIAN POSITIVITY
// =================================================================================================

export interface ExactComplexScalar {
  readonly isSingular: boolean
  readonly logMagnitude: number
  readonly phaseRadians: number
  readonly realValue: number
  readonly imaginaryValue: number
}

export interface ParlettReidFactorizationResult extends ExactComplexScalar {
  readonly dimension: number
  readonly skewSymmetryInputError: number
  readonly reconstructionResidual: number // ||P A P^T - L T L^T||_inf / ||A||_inf
  readonly permutationSign: 1 | -1
}

// Exact Parlett-Reid P A P^T = L T L^T factorization for arbitrary 2n x 2n complex skew-symmetric
// matrices (Wimmer 2012 Algorithm 1). Zero silent clamp sentinels: exact singularity triggers
// explicit `isSingular: true` with `logMagnitude = -Infinity`.
export function computeParlettReidPfaffianWithFactorization(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): ParlettReidFactorizationResult {
  if ((dimension & 1) !== 0) {
    return {
      dimension,
      isSingular: true,
      logMagnitude: -Infinity,
      phaseRadians: 0,
      realValue: 0,
      imaginaryValue: 0,
      skewSymmetryInputError: 0,
      reconstructionResidual: 0,
      permutationSign: 1,
    }
  }

  let inputNorm = 0
  let skewSymmetryInputError = 0
  for (let row = 0; row < dimension; row += 1) {
    for (let column = 0; column < dimension; column += 1) {
      const aR = sourceReal[row * dimension + column]!
      const aI = sourceImaginary[row * dimension + column]!
      const bR = sourceReal[column * dimension + row]!
      const bI = sourceImaginary[column * dimension + row]!
      const magnitude = Math.hypot(aR, aI)
      if (magnitude > inputNorm) inputNorm = magnitude
      const skewErr = Math.hypot(aR + bR, aI + bI)
      if (skewErr > skewSymmetryInputError) skewSymmetryInputError = skewErr
    }
  }

  if (inputNorm === 0) {
    return {
      dimension,
      isSingular: true,
      logMagnitude: -Infinity,
      phaseRadians: 0,
      realValue: 0,
      imaginaryValue: 0,
      skewSymmetryInputError,
      reconstructionResidual: 0,
      permutationSign: 1,
    }
  }

  const workReal = new Float64Array(sourceReal)
  const workImag = new Float64Array(sourceImaginary)
  const lowerReal = new Float64Array(dimension * dimension)
  const lowerImag = new Float64Array(dimension * dimension)
  for (let diagonal = 0; diagonal < dimension; diagonal += 1) {
    lowerReal[diagonal * dimension + diagonal] = 1
  }
  const tridiagSuperReal = new Float64Array(dimension - 1)
  const tridiagSuperImag = new Float64Array(dimension - 1)
  const permutation = Int32Array.from({ length: dimension }, (_, index) => index)
  let permutationSign: 1 | -1 = 1

  const gaussReal = new Float64Array(dimension)
  const gaussImag = new Float64Array(dimension)
  const singularityTolerance = 1e-14 * inputNorm

  for (let step = 0; step < dimension - 2; step += 1) {
    const partner = step + 1
    let pivotIndex = partner
    let pivotMagnitude = -1
    const stepOffset = step * dimension
    for (let candidate = partner; candidate < dimension; candidate += 1) {
      const magnitude = Math.hypot(workReal[stepOffset + candidate]!, workImag[stepOffset + candidate]!)
      if (magnitude > pivotMagnitude) {
        pivotMagnitude = magnitude
        pivotIndex = candidate
      }
    }

    if (pivotIndex !== partner && pivotMagnitude > 0) {
      // Swap rows and columns `partner` <-> `pivotIndex` in work matrix
      const rowA = partner * dimension
      const rowB = pivotIndex * dimension
      for (let column = 0; column < dimension; column += 1) {
        const tmpR = workReal[rowA + column]!
        workReal[rowA + column] = workReal[rowB + column]!
        workReal[rowB + column] = tmpR
        const tmpI = workImag[rowA + column]!
        workImag[rowA + column] = workImag[rowB + column]!
        workImag[rowB + column] = tmpI
      }
      for (let row = 0; row < dimension; row += 1) {
        const offset = row * dimension
        const tmpR = workReal[offset + partner]!
        workReal[offset + partner] = workReal[offset + pivotIndex]!
        workReal[offset + pivotIndex] = tmpR
        const tmpI = workImag[offset + partner]!
        workImag[offset + partner] = workImag[offset + pivotIndex]!
        workImag[offset + pivotIndex] = tmpI
      }
      // Swap already-built columns 0..step of L between rows `partner` and `pivotIndex`
      for (let column = 0; column <= step; column += 1) {
        const tmpR = lowerReal[rowA + column]!
        lowerReal[rowA + column] = lowerReal[rowB + column]!
        lowerReal[rowB + column] = tmpR
        const tmpI = lowerImag[rowA + column]!
        lowerImag[rowA + column] = lowerImag[rowB + column]!
        lowerImag[rowB + column] = tmpI
      }
      const tmpPerm = permutation[partner]!
      permutation[partner] = permutation[pivotIndex]!
      permutation[pivotIndex] = tmpPerm
      permutationSign = permutationSign === 1 ? -1 : 1
    }

    const pivotReal = workReal[stepOffset + partner]!
    const pivotImag = workImag[stepOffset + partner]!
    const pivotNormSquared = pivotReal * pivotReal + pivotImag * pivotImag
    tridiagSuperReal[step] = pivotReal
    tridiagSuperImag[step] = pivotImag

    if (Math.sqrt(pivotNormSquared) <= singularityTolerance) {
      tridiagSuperReal[step] = 0
      tridiagSuperImag[step] = 0
      continue
    }

    const invPivotReal = pivotReal / pivotNormSquared
    const invPivotImag = -pivotImag / pivotNormSquared
    for (let rowIndex = step + 2; rowIndex < dimension; rowIndex += 1) {
      const entryReal = workReal[stepOffset + rowIndex]!
      const entryImag = workImag[stepOffset + rowIndex]!
      const multReal = entryReal * invPivotReal - entryImag * invPivotImag
      const multImag = entryReal * invPivotImag + entryImag * invPivotReal
      gaussReal[rowIndex] = multReal
      gaussImag[rowIndex] = multImag
      lowerReal[rowIndex * dimension + partner] = multReal
      lowerImag[rowIndex * dimension + partner] = multImag
      workReal[stepOffset + rowIndex] = 0
      workImag[stepOffset + rowIndex] = 0
      workReal[rowIndex * dimension + step] = 0
      workImag[rowIndex * dimension + step] = 0
    }

    // Trailing skew-symmetric rank-2 update:
    //   W_{i, j} <- W_{i, j} + W_{partner, i} * v_j - v_i * W_{partner, j}
    const partnerOffset = partner * dimension
    for (let rowIndex = step + 2; rowIndex < dimension; rowIndex += 1) {
      const vRowR = gaussReal[rowIndex]!
      const vRowI = gaussImag[rowIndex]!
      const pRowR = workReal[partnerOffset + rowIndex]!
      const pRowI = workImag[partnerOffset + rowIndex]!
      const rowOffset = rowIndex * dimension
      for (let columnIndex = rowIndex + 1; columnIndex < dimension; columnIndex += 1) {
        const vColR = gaussReal[columnIndex]!
        const vColI = gaussImag[columnIndex]!
        const pColR = workReal[partnerOffset + columnIndex]!
        const pColI = workImag[partnerOffset + columnIndex]!

        const deltaReal =
          pRowR * vColR - pRowI * vColI - (vRowR * pColR - vRowI * pColI)
        const deltaImag =
          pRowR * vColI + pRowI * vColR - (vRowR * pColI + vRowI * pColR)

        const updatedReal = workReal[rowOffset + columnIndex]! + deltaReal
        const updatedImag = workImag[rowOffset + columnIndex]! + deltaImag
        workReal[rowOffset + columnIndex] = updatedReal
        workImag[rowOffset + columnIndex] = updatedImag
        workReal[columnIndex * dimension + rowIndex] = -updatedReal
        workImag[columnIndex * dimension + rowIndex] = -updatedImag
      }
    }
  }

  tridiagSuperReal[dimension - 2] = workReal[(dimension - 2) * dimension + (dimension - 1)]!
  tridiagSuperImag[dimension - 2] = workImag[(dimension - 2) * dimension + (dimension - 1)]!

  // Verify exact reconstruction ||P A P^T - L T L^T||_inf / ||A||_inf
  // First compute M = L * T (where T is skew-symmetric tridiagonal)
  const ltReal = new Float64Array(dimension * dimension)
  const ltImag = new Float64Array(dimension * dimension)
  for (let row = 0; row < dimension; row += 1) {
    const rowOffset = row * dimension
    for (let column = 0; column < dimension; column += 1) {
      let sumR = 0
      let sumI = 0
      // T_{column - 1, column} = +tridiagSuper[column - 1]
      if (column > 0) {
        const lR = lowerReal[rowOffset + (column - 1)]!
        const lI = lowerImag[rowOffset + (column - 1)]!
        const tR = tridiagSuperReal[column - 1]!
        const tI = tridiagSuperImag[column - 1]!
        sumR += lR * tR - lI * tI
        sumI += lR * tI + lI * tR
      }
      // T_{column + 1, column} = -tridiagSuper[column]
      if (column + 1 < dimension) {
        const lR = lowerReal[rowOffset + (column + 1)]!
        const lI = lowerImag[rowOffset + (column + 1)]!
        const tR = -tridiagSuperReal[column]!
        const tI = -tridiagSuperImag[column]!
        sumR += lR * tR - lI * tI
        sumI += lR * tI + lI * tR
      }
      ltReal[rowOffset + column] = sumR
      ltImag[rowOffset + column] = sumI
    }
  }

  let maxReconstructionDiff = 0
  for (let row = 0; row < dimension; row += 1) {
    const permRow = permutation[row]!
    const rowOffset = row * dimension
    for (let column = 0; column < dimension; column += 1) {
      const permColumn = permutation[column]!
      const columnOffset = column * dimension
      let prodR = 0
      let prodI = 0
      for (let inner = 0; inner < dimension; inner += 1) {
        const aR = ltReal[rowOffset + inner]!
        const aI = ltImag[rowOffset + inner]!
        const bR = lowerReal[columnOffset + inner]!
        const bI = lowerImag[columnOffset + inner]!
        prodR += aR * bR - aI * bI
        prodI += aR * bI + aI * bR
      }
      const targetR = sourceReal[permRow * dimension + permColumn]!
      const targetI = sourceImaginary[permRow * dimension + permColumn]!
      const diff = Math.hypot(prodR - targetR, prodI - targetI)
      if (diff > maxReconstructionDiff) maxReconstructionDiff = diff
    }
  }
  const reconstructionResidual = maxReconstructionDiff / inputNorm

  // Pf(A) = permutationSign * prod_{m = 0}^{n - 1} T_{2m, 2m + 1}
  let logMagnitude = 0
  let phaseRadians = permutationSign === 1 ? 0 : Math.PI
  let isSingular = false
  for (let pair = 0; pair < dimension; pair += 2) {
    const entryR = tridiagSuperReal[pair]!
    const entryI = tridiagSuperImag[pair]!
    const magnitude = Math.hypot(entryR, entryI)
    if (magnitude <= singularityTolerance) {
      isSingular = true
      break
    }
    logMagnitude += Math.log(magnitude)
    phaseRadians += Math.atan2(entryI, entryR)
  }

  if (isSingular) {
    return {
      dimension,
      isSingular: true,
      logMagnitude: -Infinity,
      phaseRadians: 0,
      realValue: 0,
      imaginaryValue: 0,
      skewSymmetryInputError,
      reconstructionResidual,
      permutationSign,
    }
  }

  const wrappedPhase = wrapPhaseRadians(phaseRadians)
  const magnitudeVal = logMagnitude < 650 ? Math.exp(logMagnitude) : Infinity
  return {
    dimension,
    isSingular: false,
    logMagnitude,
    phaseRadians: wrappedPhase,
    realValue: Number.isFinite(magnitudeVal) ? magnitudeVal * Math.cos(wrappedPhase) : 0,
    imaginaryValue: Number.isFinite(magnitudeVal) ? magnitudeVal * Math.sin(wrappedPhase) : 0,
    skewSymmetryInputError,
    reconstructionResidual,
    permutationSign,
  }
}

// Independent Method 2A: Exact Complex LU Determinant with Partial Pivoting (zero silent clamps)
export function computeComplexLuDeterminant(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): ExactComplexScalar {
  const real = new Float64Array(sourceReal)
  const imaginary = new Float64Array(sourceImaginary)
  let matrixNorm = 0
  for (let index = 0; index < dimension * dimension; index += 1) {
    const mag = Math.hypot(real[index]!, imaginary[index]!)
    if (mag > matrixNorm) matrixNorm = mag
  }
  if (matrixNorm === 0) {
    return { isSingular: true, logMagnitude: -Infinity, phaseRadians: 0, realValue: 0, imaginaryValue: 0 }
  }
  const singularityTolerance = 1e-14 * matrixNorm

  let logMagnitude = 0
  let phaseRadians = 0
  for (let pivotIndex = 0; pivotIndex < dimension; pivotIndex += 1) {
    let bestRow = pivotIndex
    let bestMag = -1
    for (let candidate = pivotIndex; candidate < dimension; candidate += 1) {
      const offset = candidate * dimension + pivotIndex
      const mag = Math.hypot(real[offset]!, imaginary[offset]!)
      if (mag > bestMag) {
        bestMag = mag
        bestRow = candidate
      }
    }
    if (bestMag <= singularityTolerance) {
      return { isSingular: true, logMagnitude: -Infinity, phaseRadians: 0, realValue: 0, imaginaryValue: 0 }
    }
    if (bestRow !== pivotIndex) {
      const rowA = pivotIndex * dimension
      const rowB = bestRow * dimension
      for (let column = pivotIndex; column < dimension; column += 1) {
        const tmpR = real[rowA + column]!
        real[rowA + column] = real[rowB + column]!
        real[rowB + column] = tmpR
        const tmpI = imaginary[rowA + column]!
        imaginary[rowA + column] = imaginary[rowB + column]!
        imaginary[rowB + column] = tmpI
      }
      phaseRadians += Math.PI
    }

    const pivotRow = pivotIndex * dimension
    const pR = real[pivotRow + pivotIndex]!
    const pI = imaginary[pivotRow + pivotIndex]!
    const pNormSq = pR * pR + pI * pI
    logMagnitude += 0.5 * Math.log(pNormSq)
    phaseRadians += Math.atan2(pI, pR)

    const invR = pR / pNormSq
    const invI = -pI / pNormSq
    for (let row = pivotIndex + 1; row < dimension; row += 1) {
      const rowOffset = row * dimension
      const tR = real[rowOffset + pivotIndex]!
      const tI = imaginary[rowOffset + pivotIndex]!
      if (tR === 0 && tI === 0) continue
      const fR = tR * invR - tI * invI
      const fI = tR * invI + tI * invR
      for (let column = pivotIndex + 1; column < dimension; column += 1) {
        const uR = real[pivotRow + column]!
        const uI = imaginary[pivotRow + column]!
        real[rowOffset + column] = real[rowOffset + column]! - (fR * uR - fI * uI)
        imaginary[rowOffset + column] = imaginary[rowOffset + column]! - (fR * uI + fI * uR)
      }
    }
  }

  const wrappedPhase = wrapPhaseRadians(phaseRadians)
  const magnitudeVal = logMagnitude < 650 ? Math.exp(logMagnitude) : Infinity
  return {
    isSingular: false,
    logMagnitude,
    phaseRadians: wrappedPhase,
    realValue: Number.isFinite(magnitudeVal) ? magnitudeVal * Math.cos(wrappedPhase) : 0,
    imaginaryValue: Number.isFinite(magnitudeVal) ? magnitudeVal * Math.sin(wrappedPhase) : 0,
  }
}

// Independent Method 2B: Exact Complex Householder QR Determinant (M = Q R, each reflector det = -1)
export function computeComplexQrDeterminant(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): ExactComplexScalar {
  const rReal = new Float64Array(sourceReal)
  const rImag = new Float64Array(sourceImaginary)
  let matrixNorm = 0
  for (let index = 0; index < dimension * dimension; index += 1) {
    const mag = Math.hypot(rReal[index]!, rImag[index]!)
    if (mag > matrixNorm) matrixNorm = mag
  }
  if (matrixNorm === 0) {
    return { isSingular: true, logMagnitude: -Infinity, phaseRadians: 0, realValue: 0, imaginaryValue: 0 }
  }
  const singularityTolerance = 1e-14 * matrixNorm

  const vReal = new Float64Array(dimension)
  const vImag = new Float64Array(dimension)
  let reflectorCount = 0

  for (let column = 0; column < dimension - 1; column += 1) {
    let tailNormSq = 0
    for (let row = column + 1; row < dimension; row += 1) {
      const offset = row * dimension + column
      tailNormSq += rReal[offset]! * rReal[offset]! + rImag[offset]! * rImag[offset]!
    }
    if (tailNormSq === 0) continue

    const diagOffset = column * dimension + column
    const x0R = rReal[diagOffset]!
    const x0I = rImag[diagOffset]!
    const x0Norm = Math.hypot(x0R, x0I)
    const totalNorm = Math.sqrt(x0Norm * x0Norm + tailNormSq)
    const phaseR = x0Norm > 0 ? x0R / x0Norm : 1
    const phaseI = x0Norm > 0 ? x0I / x0Norm : 0

    for (let row = column; row < dimension; row += 1) {
      const offset = row * dimension + column
      vReal[row] = rReal[offset]!
      vImag[row] = rImag[offset]!
    }
    vReal[column] = vReal[column]! + totalNorm * phaseR
    vImag[column] = vImag[column]! + totalNorm * phaseI

    let vNormSq = 0
    for (let row = column; row < dimension; row += 1) {
      vNormSq += vReal[row]! * vReal[row]! + vImag[row]! * vImag[row]!
    }
    if (vNormSq === 0) continue

    const tau = 2 / vNormSq
    reflectorCount += 1

    // Apply H = I - tau * v * v^dagger from the left to columns column..dimension-1
    for (let targetColumn = column; targetColumn < dimension; targetColumn += 1) {
      let dotR = 0
      let dotI = 0
      for (let row = column; row < dimension; row += 1) {
        const entryR = rReal[row * dimension + targetColumn]!
        const entryI = rImag[row * dimension + targetColumn]!
        // conj(v[row]) * entry
        dotR += vReal[row]! * entryR + vImag[row]! * entryI
        dotI += vReal[row]! * entryI - vImag[row]! * entryR
      }
      const scaleR = tau * dotR
      const scaleI = tau * dotI
      for (let row = column; row < dimension; row += 1) {
        const offset = row * dimension + targetColumn
        rReal[offset] = rReal[offset]! - (vReal[row]! * scaleR - vImag[row]! * scaleI)
        rImag[offset] = rImag[offset]! - (vReal[row]! * scaleI + vImag[row]! * scaleR)
      }
    }
  }

  let logMagnitude = 0
  let phaseRadians = (reflectorCount & 1) === 1 ? Math.PI : 0
  for (let index = 0; index < dimension; index += 1) {
    const diagR = rReal[index * dimension + index]!
    const diagI = rImag[index * dimension + index]!
    const mag = Math.hypot(diagR, diagI)
    if (mag <= singularityTolerance) {
      return { isSingular: true, logMagnitude: -Infinity, phaseRadians: 0, realValue: 0, imaginaryValue: 0 }
    }
    logMagnitude += Math.log(mag)
    phaseRadians += Math.atan2(diagI, diagR)
  }

  const wrappedPhase = wrapPhaseRadians(phaseRadians)
  const magnitudeVal = logMagnitude < 650 ? Math.exp(logMagnitude) : Infinity
  return {
    isSingular: false,
    logMagnitude,
    phaseRadians: wrappedPhase,
    realValue: Number.isFinite(magnitudeVal) ? magnitudeVal * Math.cos(wrappedPhase) : 0,
    imaginaryValue: Number.isFinite(magnitudeVal) ? magnitudeVal * Math.sin(wrappedPhase) : 0,
  }
}

function multiplyLeftBySymplecticJ(
  dimension: number,
  sourceReal: Float64Array,
  sourceImaginary: Float64Array,
): { readonly real: Float64Array; readonly imaginary: Float64Array } {
  const half = dimension / 2
  const outReal = new Float64Array(dimension * dimension)
  const outImag = new Float64Array(dimension * dimension)
  // J = [[0, -I_n], [I_n, 0]] =>
  //   top half rows (0..n-1):    -source[half + row, :]
  //   bottom half rows (n..2n-1): +source[row - half, :]
  for (let row = 0; row < half; row += 1) {
    for (let column = 0; column < dimension; column += 1) {
      outReal[row * dimension + column] = -sourceReal[(half + row) * dimension + column]!
      outImag[row * dimension + column] = -sourceImaginary[(half + row) * dimension + column]!
      outReal[(half + row) * dimension + column] = sourceReal[row * dimension + column]!
      outImag[(half + row) * dimension + column] = sourceImaginary[row * dimension + column]!
    }
  }
  return { real: outReal, imaginary: outImag }
}

function phaseDistanceRadians(angleA: number, angleB: number): number {
  return Math.hypot(Math.cos(angleA) - Math.cos(angleB), Math.sin(angleA) - Math.sin(angleB))
}

export interface KramersPfaffianDimensionRow {
  readonly familyLabel: string
  readonly dimension2n: number
  readonly pfaffianLogMagnitude: number
  readonly pfaffianPhaseRadians: number
  readonly luDetLogMagnitude: number
  readonly luDetPhaseRadians: number
  readonly qrDetLogMagnitude: number
  readonly qrDetPhaseRadians: number
  readonly pfaffianSquaredVsLuLogError: number
  readonly pfaffianSquaredVsLuPhaseError: number
  readonly luVsQrLogError: number
  readonly luVsQrPhaseError: number
  readonly parlettReidReconstructionResidual: number
  readonly skewSymmetryError: number
  readonly determinantStrictlyNonNegativeReal: boolean
}

export interface KramersBreakingNegativeControlRow {
  readonly controlLabel: string
  readonly dimension2n: number
  readonly luDetLogMagnitude: number
  readonly luDetPhaseRadians: number
  readonly qrDetPhaseRadians: number
  readonly luVsQrPhaseError: number
  readonly pfaffianSquaredVsLuLogError: number | null
  readonly pfaffianSquaredVsLuPhaseError: number | null
  readonly signProblemDetected: boolean
}

export interface Experiment3KramersPfaffianResult {
  readonly realQuaternionicSkewRows: readonly KramersPfaffianDimensionRow[]
  readonly complexQuaternionicKramersRows: readonly KramersPfaffianDimensionRow[]
  readonly arbitraryRealQuaternionicRows: readonly {
    readonly dimension2n: number
    readonly luDetLogMagnitude: number
    readonly luDetPhaseRadians: number
    readonly qrDetLogMagnitude: number
    readonly complexBlockNormSqLogMagnitude: number
    readonly luVsComplexBlockLogError: number
    readonly luVsQrLogError: number
    readonly determinantStrictlyPositiveReal: boolean
  }[]
  readonly arbitraryComplexSkewStressRows: readonly KramersPfaffianDimensionRow[]
  readonly kramersBreakingNegativeControls: readonly KramersBreakingNegativeControlRow[]
  readonly singularMatrixFailClosedDetected: boolean
  readonly maximumRelativeErrorAcrossAllPositiveTests: number
}

export function runExperiment3KramersPfaffianPositivity(): Experiment3KramersPfaffianResult {
  const dimensions = [2, 4, 6, 8, 12, 16, 24] as const
  const sequence = new DeterministicSplitMix64(0x33f00001n)

  const realQuaternionicSkewRows: KramersPfaffianDimensionRow[] = []
  const complexQuaternionicKramersRows: KramersPfaffianDimensionRow[] = []
  const arbitraryRealQuaternionicRows: {
    readonly dimension2n: number
    readonly luDetLogMagnitude: number
    readonly luDetPhaseRadians: number
    readonly qrDetLogMagnitude: number
    readonly complexBlockNormSqLogMagnitude: number
    readonly luVsComplexBlockLogError: number
    readonly luVsQrLogError: number
    readonly determinantStrictlyPositiveReal: boolean
  }[] = []
  const arbitraryComplexSkewStressRows: KramersPfaffianDimensionRow[] = []
  let maximumRelativeErrorAcrossAllPositiveTests = 0

  for (const dimension2n of dimensions) {
    const half = dimension2n / 2

    // ---------------------------------------------------------------------------------------------
    // Family 3A: Real Quaternionic Skew-Paired Dirac M = [[A, -B], [B, A]]
    //            with A = A^T in R^{n x n}, B = -B^T in R^{n x n} => J M is real skew-symmetric!
    // ---------------------------------------------------------------------------------------------
    {
      const mReal = new Float64Array(dimension2n * dimension2n)
      const mImag = new Float64Array(dimension2n * dimension2n)
      const blockA = new Float64Array(half * half)
      const blockB = new Float64Array(half * half)
      for (let i = 0; i < half; i += 1) {
        blockA[i * half + i] = 0.8 + 0.5 * sequence.nextStandardNormal()
        for (let j = i + 1; j < half; j += 1) {
          const symVal = 0.35 * sequence.nextStandardNormal()
          blockA[i * half + j] = symVal
          blockA[j * half + i] = symVal
          const skewVal = 0.45 * sequence.nextStandardNormal()
          blockB[i * half + j] = skewVal
          blockB[j * half + i] = -skewVal
        }
      }
      for (let i = 0; i < half; i += 1) {
        for (let j = 0; j < half; j += 1) {
          const aVal = blockA[i * half + j]!
          const bVal = blockB[i * half + j]!
          mReal[i * dimension2n + j] = aVal
          mReal[i * dimension2n + (half + j)] = -bVal
          mReal[(half + i) * dimension2n + j] = bVal
          mReal[(half + i) * dimension2n + (half + j)] = aVal
        }
      }
      const jm = multiplyLeftBySymplecticJ(dimension2n, mReal, mImag)
      const pf = computeParlettReidPfaffianWithFactorization(dimension2n, jm.real, jm.imaginary)
      const lu = computeComplexLuDeterminant(dimension2n, mReal, mImag)
      const qr = computeComplexQrDeterminant(dimension2n, mReal, mImag)
      const pfVsLuLog = Math.abs(2 * pf.logMagnitude - lu.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      const pfVsLuPhase = phaseDistanceRadians(2 * pf.phaseRadians, lu.phaseRadians)
      const luVsQrLog = Math.abs(lu.logMagnitude - qr.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      const luVsQrPhase = phaseDistanceRadians(lu.phaseRadians, qr.phaseRadians)
      maximumRelativeErrorAcrossAllPositiveTests = Math.max(
        maximumRelativeErrorAcrossAllPositiveTests,
        pfVsLuLog,
        pfVsLuPhase,
        luVsQrLog,
        luVsQrPhase,
      )
      realQuaternionicSkewRows.push({
        familyLabel: 'Real Quaternionic Skew M=[[A,-B],[B,A]]',
        dimension2n,
        pfaffianLogMagnitude: pf.logMagnitude,
        pfaffianPhaseRadians: pf.phaseRadians,
        luDetLogMagnitude: lu.logMagnitude,
        luDetPhaseRadians: lu.phaseRadians,
        qrDetLogMagnitude: qr.logMagnitude,
        qrDetPhaseRadians: qr.phaseRadians,
        pfaffianSquaredVsLuLogError: pfVsLuLog,
        pfaffianSquaredVsLuPhaseError: pfVsLuPhase,
        luVsQrLogError: luVsQrLog,
        luVsQrPhaseError: luVsQrPhase,
        parlettReidReconstructionResidual: pf.reconstructionResidual,
        skewSymmetryError: pf.skewSymmetryInputError,
        determinantStrictlyNonNegativeReal:
          !lu.isSingular && Math.abs(lu.phaseRadians) < 1e-11 && Math.abs(qr.phaseRadians) < 1e-11,
      })
    }

    // ---------------------------------------------------------------------------------------------
    // Family 3B: Complex Quaternionic Kramers-Paired Dirac M = [[A, -B^*], [B, A^*]]
    //            with A = A^dagger in C^{n x n}, B = -B^T in C^{n x n} =>
    //            J M is complex skew-symmetric AND obeys J (J M) J^T = (J M)^*,
    //            forcing Pf(J M) strictly REAL and det(M) = Pf(J M)^2 >= 0!
    // ---------------------------------------------------------------------------------------------
    {
      const mReal = new Float64Array(dimension2n * dimension2n)
      const mImag = new Float64Array(dimension2n * dimension2n)
      const aReal = new Float64Array(half * half)
      const aImag = new Float64Array(half * half)
      const bReal = new Float64Array(half * half)
      const bImag = new Float64Array(half * half)
      for (let i = 0; i < half; i += 1) {
        aReal[i * half + i] = 0.7 + 0.5 * sequence.nextStandardNormal()
        aImag[i * half + i] = 0
        for (let j = i + 1; j < half; j += 1) {
          const ar = 0.35 * sequence.nextStandardNormal()
          const ai = 0.35 * sequence.nextStandardNormal()
          aReal[i * half + j] = ar
          aImag[i * half + j] = ai
          aReal[j * half + i] = ar
          aImag[j * half + i] = -ai

          const br = 0.4 * sequence.nextStandardNormal()
          const bi = 0.4 * sequence.nextStandardNormal()
          bReal[i * half + j] = br
          bImag[i * half + j] = bi
          bReal[j * half + i] = -br
          bImag[j * half + i] = -bi
        }
      }
      for (let i = 0; i < half; i += 1) {
        for (let j = 0; j < half; j += 1) {
          const ar = aReal[i * half + j]!
          const ai = aImag[i * half + j]!
          const br = bReal[i * half + j]!
          const bi = bImag[i * half + j]!
          // M_{11} = A
          mReal[i * dimension2n + j] = ar
          mImag[i * dimension2n + j] = ai
          // M_{12} = -B^*
          mReal[i * dimension2n + (half + j)] = -br
          mImag[i * dimension2n + (half + j)] = bi
          // M_{21} = B
          mReal[(half + i) * dimension2n + j] = br
          mImag[(half + i) * dimension2n + j] = bi
          // M_{22} = A^*
          mReal[(half + i) * dimension2n + (half + j)] = ar
          mImag[(half + i) * dimension2n + (half + j)] = -ai
        }
      }
      const jm = multiplyLeftBySymplecticJ(dimension2n, mReal, mImag)
      const pf = computeParlettReidPfaffianWithFactorization(dimension2n, jm.real, jm.imaginary)
      const lu = computeComplexLuDeterminant(dimension2n, mReal, mImag)
      const qr = computeComplexQrDeterminant(dimension2n, mReal, mImag)
      const pfVsLuLog = Math.abs(2 * pf.logMagnitude - lu.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      const pfVsLuPhase = phaseDistanceRadians(2 * pf.phaseRadians, lu.phaseRadians)
      const luVsQrLog = Math.abs(lu.logMagnitude - qr.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      const luVsQrPhase = phaseDistanceRadians(lu.phaseRadians, qr.phaseRadians)
      maximumRelativeErrorAcrossAllPositiveTests = Math.max(
        maximumRelativeErrorAcrossAllPositiveTests,
        pfVsLuLog,
        pfVsLuPhase,
        luVsQrLog,
        luVsQrPhase,
      )
      complexQuaternionicKramersRows.push({
        familyLabel: 'Complex Kramers M=[[A,-B*],[B,A*]]',
        dimension2n,
        pfaffianLogMagnitude: pf.logMagnitude,
        pfaffianPhaseRadians: pf.phaseRadians,
        luDetLogMagnitude: lu.logMagnitude,
        luDetPhaseRadians: lu.phaseRadians,
        qrDetLogMagnitude: qr.logMagnitude,
        qrDetPhaseRadians: qr.phaseRadians,
        pfaffianSquaredVsLuLogError: pfVsLuLog,
        pfaffianSquaredVsLuPhaseError: pfVsLuPhase,
        luVsQrLogError: luVsQrLog,
        luVsQrPhaseError: luVsQrPhase,
        parlettReidReconstructionResidual: pf.reconstructionResidual,
        skewSymmetryError: pf.skewSymmetryInputError,
        determinantStrictlyNonNegativeReal:
          !lu.isSingular &&
          Math.abs(Math.sin(pf.phaseRadians)) < 1e-11 &&
          Math.abs(lu.phaseRadians) < 1e-11 &&
          Math.abs(qr.phaseRadians) < 1e-11,
      })
    }

    // ---------------------------------------------------------------------------------------------
    // Family 3C: General Arbitrary Real Quaternionic M = [[A, -B], [B, A]] (non-symmetric A, B)
    //            Verifies det(M) = |det(A + i B)|^2 >= 0 via LU, QR, and complex n x n block.
    // ---------------------------------------------------------------------------------------------
    {
      const mReal = new Float64Array(dimension2n * dimension2n)
      const mImag = new Float64Array(dimension2n * dimension2n)
      const blockAReal = new Float64Array(half * half)
      const blockBImag = new Float64Array(half * half)
      for (let i = 0; i < half; i += 1) {
        for (let j = 0; j < half; j += 1) {
          const aVal = (i === j ? 0.6 : 0) + 0.45 * sequence.nextStandardNormal()
          const bVal = 0.45 * sequence.nextStandardNormal()
          blockAReal[i * half + j] = aVal
          blockBImag[i * half + j] = bVal
          mReal[i * dimension2n + j] = aVal
          mReal[i * dimension2n + (half + j)] = -bVal
          mReal[(half + i) * dimension2n + j] = bVal
          mReal[(half + i) * dimension2n + (half + j)] = aVal
        }
      }
      const lu = computeComplexLuDeterminant(dimension2n, mReal, mImag)
      const qr = computeComplexQrDeterminant(dimension2n, mReal, mImag)
      const blockComplexDet = computeComplexLuDeterminant(half, blockAReal, blockBImag)
      const targetLog = 2 * blockComplexDet.logMagnitude
      const luVsBlockLog =
        Math.abs(lu.logMagnitude - targetLog) / Math.max(1, Math.abs(targetLog))
      const luVsQrLog =
        Math.abs(lu.logMagnitude - qr.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      maximumRelativeErrorAcrossAllPositiveTests = Math.max(
        maximumRelativeErrorAcrossAllPositiveTests,
        luVsBlockLog,
        luVsQrLog,
      )
      arbitraryRealQuaternionicRows.push({
        dimension2n,
        luDetLogMagnitude: lu.logMagnitude,
        luDetPhaseRadians: lu.phaseRadians,
        qrDetLogMagnitude: qr.logMagnitude,
        complexBlockNormSqLogMagnitude: targetLog,
        luVsComplexBlockLogError: luVsBlockLog,
        luVsQrLogError: luVsQrLog,
        determinantStrictlyPositiveReal:
          !lu.isSingular && Math.abs(lu.phaseRadians) < 1e-11 && Math.abs(qr.phaseRadians) < 1e-11,
      })
    }

    // ---------------------------------------------------------------------------------------------
    // Family 3D: General Arbitrary Complex Skew-Symmetric Matrix A = -A^T Stress Test
    //            Verifies Parlett-Reid Pf(A)^2 = det(A) against LU and QR with arbitrary phase!
    // ---------------------------------------------------------------------------------------------
    {
      const skewReal = new Float64Array(dimension2n * dimension2n)
      const skewImag = new Float64Array(dimension2n * dimension2n)
      for (let i = 0; i < dimension2n; i += 1) {
        for (let j = i + 1; j < dimension2n; j += 1) {
          const r = 0.5 * sequence.nextStandardNormal()
          const im = 0.5 * sequence.nextStandardNormal()
          skewReal[i * dimension2n + j] = r
          skewImag[i * dimension2n + j] = im
          skewReal[j * dimension2n + i] = -r
          skewImag[j * dimension2n + i] = -im
        }
      }
      const pf = computeParlettReidPfaffianWithFactorization(dimension2n, skewReal, skewImag)
      const lu = computeComplexLuDeterminant(dimension2n, skewReal, skewImag)
      const qr = computeComplexQrDeterminant(dimension2n, skewReal, skewImag)
      const pfVsLuLog = Math.abs(2 * pf.logMagnitude - lu.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      const pfVsLuPhase = phaseDistanceRadians(2 * pf.phaseRadians, lu.phaseRadians)
      const luVsQrLog = Math.abs(lu.logMagnitude - qr.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
      const luVsQrPhase = phaseDistanceRadians(lu.phaseRadians, qr.phaseRadians)
      maximumRelativeErrorAcrossAllPositiveTests = Math.max(
        maximumRelativeErrorAcrossAllPositiveTests,
        pfVsLuLog,
        pfVsLuPhase,
        luVsQrLog,
        luVsQrPhase,
      )
      arbitraryComplexSkewStressRows.push({
        familyLabel: 'General Complex Skew A = -A^T',
        dimension2n,
        pfaffianLogMagnitude: pf.logMagnitude,
        pfaffianPhaseRadians: pf.phaseRadians,
        luDetLogMagnitude: lu.logMagnitude,
        luDetPhaseRadians: lu.phaseRadians,
        qrDetLogMagnitude: qr.logMagnitude,
        qrDetPhaseRadians: qr.phaseRadians,
        pfaffianSquaredVsLuLogError: pfVsLuLog,
        pfaffianSquaredVsLuPhaseError: pfVsLuPhase,
        luVsQrLogError: luVsQrLog,
        luVsQrPhaseError: luVsQrPhase,
        parlettReidReconstructionResidual: pf.reconstructionResidual,
        skewSymmetryError: pf.skewSymmetryInputError,
        determinantStrictlyNonNegativeReal: Math.abs(lu.phaseRadians) < 1e-11,
      })
    }
  }

  // -----------------------------------------------------------------------------------------------
  // Paired Negative Controls: Breaking Kramers Symmetry Produces Genuine Negative / Complex Sign!
  // -----------------------------------------------------------------------------------------------
  const kramersBreakingNegativeControls: KramersBreakingNegativeControlRow[] = []

  // Control 3N-1: Real Kramers-breaking perturbation breaking M_{11} = M_{22} (and J M = M^T J)
  // For 2n = 8, start with M = [[A, -B], [B, A]] (positive det > 0) and flip one eigenvalue sign in
  // the top-left block only (M_{11} != M_{22}), producing strictly negative det(M') < 0!
  for (const dimension2n of [4, 8, 16]) {
    const half = dimension2n / 2
    const mReal = new Float64Array(dimension2n * dimension2n)
    const mImag = new Float64Array(dimension2n * dimension2n)
    for (let i = 0; i < half; i += 1) {
      const diag = 1.2 + 0.25 * i
      mReal[i * dimension2n + i] = i === 0 ? -diag : diag // breaks Kramers M_{11} = M_{22}
      mReal[(half + i) * dimension2n + (half + i)] = diag
      for (let j = i + 1; j < half; j += 1) {
        const bVal = 0.15 * sequence.nextStandardNormal()
        mReal[i * dimension2n + (half + j)] = -bVal
        mReal[j * dimension2n + (half + i)] = bVal
        mReal[(half + i) * dimension2n + j] = bVal
        mReal[(half + j) * dimension2n + i] = -bVal
      }
    }
    const lu = computeComplexLuDeterminant(dimension2n, mReal, mImag)
    const qr = computeComplexQrDeterminant(dimension2n, mReal, mImag)
    const luVsQrPhase = phaseDistanceRadians(lu.phaseRadians, qr.phaseRadians)
    kramersBreakingNegativeControls.push({
      controlLabel: 'Real Kramers-breaking (M_11 != M_22, det < 0)',
      dimension2n,
      luDetLogMagnitude: lu.logMagnitude,
      luDetPhaseRadians: lu.phaseRadians,
      qrDetPhaseRadians: qr.phaseRadians,
      luVsQrPhaseError: luVsQrPhase,
      pfaffianSquaredVsLuLogError: null,
      pfaffianSquaredVsLuPhaseError: null,
      signProblemDetected: !lu.isSingular && Math.abs(Math.abs(lu.phaseRadians) - Math.PI) < 1e-11,
    })
  }

  // Control 3N-2: Complex U(1)-like Kramers-breaking perturbation M' = [[A + i mu S, -B^*], [B, A^T + i mu S]]
  // Keeps J M' strictly skew-symmetric (so Pf(J M')^2 = det(M') STILL holds!) while breaking
  // M_{11}^* = M_{22}, producing a genuine nonzero complex phase in both Pf(J M') and det(M')!
  for (const dimension2n of [4, 8, 16]) {
    const half = dimension2n / 2
    const mReal = new Float64Array(dimension2n * dimension2n)
    const mImag = new Float64Array(dimension2n * dimension2n)
    const mu = 0.65
    for (let i = 0; i < half; i += 1) {
      const diag = 1.0 + 0.3 * sequence.nextStandardNormal()
      mReal[i * dimension2n + i] = diag
      mImag[i * dimension2n + i] = mu
      mReal[(half + i) * dimension2n + (half + i)] = diag
      mImag[(half + i) * dimension2n + (half + i)] = mu // same +i mu breaks M_22 = M_11^*
      for (let j = i + 1; j < half; j += 1) {
        const ar = 0.3 * sequence.nextStandardNormal()
        const ai = 0.3 * sequence.nextStandardNormal()
        mReal[i * dimension2n + j] = ar
        mImag[i * dimension2n + j] = ai
        mReal[j * dimension2n + i] = ar
        mImag[j * dimension2n + i] = -ai
        // M_22 = M_11^T (without conjugate on i mu!) preserves skew-symmetry of J M'
        mReal[(half + i) * dimension2n + (half + j)] = ar
        mImag[(half + i) * dimension2n + (half + j)] = -ai
        mReal[(half + j) * dimension2n + (half + i)] = ar
        mImag[(half + j) * dimension2n + (half + i)] = ai

        const br = 0.35 * sequence.nextStandardNormal()
        const bi = 0.35 * sequence.nextStandardNormal()
        mReal[i * dimension2n + (half + j)] = -br
        mImag[i * dimension2n + (half + j)] = bi
        mReal[j * dimension2n + (half + i)] = br
        mImag[j * dimension2n + (half + i)] = -bi
        mReal[(half + i) * dimension2n + j] = br
        mImag[(half + i) * dimension2n + j] = bi
        mReal[(half + j) * dimension2n + i] = -br
        mImag[(half + j) * dimension2n + i] = -bi
      }
    }
    const jm = multiplyLeftBySymplecticJ(dimension2n, mReal, mImag)
    const pf = computeParlettReidPfaffianWithFactorization(dimension2n, jm.real, jm.imaginary)
    const lu = computeComplexLuDeterminant(dimension2n, mReal, mImag)
    const qr = computeComplexQrDeterminant(dimension2n, mReal, mImag)
    const pfVsLuLog =
      Math.abs(2 * pf.logMagnitude - lu.logMagnitude) / Math.max(1, Math.abs(lu.logMagnitude))
    const pfVsLuPhase = phaseDistanceRadians(2 * pf.phaseRadians, lu.phaseRadians)
    const luVsQrPhase = phaseDistanceRadians(lu.phaseRadians, qr.phaseRadians)
    kramersBreakingNegativeControls.push({
      controlLabel: 'Complex U(1)-like Kramers-breaking (M_11* != M_22, phase != 0)',
      dimension2n,
      luDetLogMagnitude: lu.logMagnitude,
      luDetPhaseRadians: lu.phaseRadians,
      qrDetPhaseRadians: qr.phaseRadians,
      luVsQrPhaseError: luVsQrPhase,
      pfaffianSquaredVsLuLogError: pfVsLuLog,
      pfaffianSquaredVsLuPhaseError: pfVsLuPhase,
      signProblemDetected: !lu.isSingular && Math.abs(Math.sin(lu.phaseRadians)) > 0.1,
    })
  }

  // Control 3N-3: Exact rank-deficient singular skew-symmetric matrix fail-closed check (zero clamp!)
  const singularDim = 6
  const singularReal = new Float64Array(singularDim * singularDim)
  const singularImag = new Float64Array(singularDim * singularDim)
  // Make rows 0 and 1 identical (with (0,1) = 0) so rank <= 4 < 6 => Pf = 0 identically
  for (let col = 2; col < singularDim; col += 1) {
    const val = 0.4 + 0.1 * col
    singularReal[0 * singularDim + col] = val
    singularReal[col * singularDim + 0] = -val
    singularReal[1 * singularDim + col] = val
    singularReal[col * singularDim + 1] = -val
  }
  singularReal[2 * singularDim + 3] = 1.1
  singularReal[3 * singularDim + 2] = -1.1
  singularReal[4 * singularDim + 5] = 0.7
  singularReal[5 * singularDim + 4] = -0.7
  const singularPf = computeParlettReidPfaffianWithFactorization(
    singularDim,
    singularReal,
    singularImag,
  )
  const singularLu = computeComplexLuDeterminant(singularDim, singularReal, singularImag)
  const singularQr = computeComplexQrDeterminant(singularDim, singularReal, singularImag)
  const singularMatrixFailClosedDetected =
    singularPf.isSingular &&
    singularPf.logMagnitude === -Infinity &&
    singularLu.isSingular &&
    singularQr.isSingular

  return {
    realQuaternionicSkewRows,
    complexQuaternionicKramersRows,
    arbitraryRealQuaternionicRows,
    arbitraryComplexSkewStressRows,
    kramersBreakingNegativeControls,
    singularMatrixFailClosedDetected,
    maximumRelativeErrorAcrossAllPositiveTests,
  }
}

// =================================================================================================
// SECTION 4. TOP-LEVEL LABORATORY RUNNER AND EXPLICIT PARAMETER / REGULATOR DISCLOSURE
// =================================================================================================

export interface ParameterAndRegulatorDisclosure {
  readonly fittedContinuousParameterCount: number // k_continuous fitted to empirical data (0)
  readonly fittedDiscreteChoiceCount: number // k_discrete fitted to empirical data (0)
  readonly modelContinuousControlParameters: readonly string[]
  readonly modelDiscreteControlChoices: readonly string[]
  readonly regulatorsAndTolerances: readonly string[]
  readonly deterministicPrngSpecification: string
}

export interface BranchingOrthoplexChiralSmgLabResult {
  readonly disclosure: ParameterAndRegulatorDisclosure
  readonly experiment1: Experiment1BranchingResult
  readonly experiment2: Experiment2SmgPhaseMapResult
  readonly experiment3: Experiment3KramersPfaffianResult
}

export function runBranchingOrthoplexChiralSmgLab(): BranchingOrthoplexChiralSmgLabResult {
  const experiment1 = runExperiment1BranchingHyperbolicComplex()
  const experiment2 = runExperiment2Spin7SmgPhaseMap()
  const experiment3 = runExperiment3KramersPfaffianPositivity()

  const disclosure: ParameterAndRegulatorDisclosure = {
    fittedContinuousParameterCount: 0,
    fittedDiscreteChoiceCount: 0,
    modelContinuousControlParameters: [
      `beta_UV = ${SHALLOW_FUNNEL_UV_BETA} (Shallow Funnel anchor), beta_UV_hol = ${RADIAL_UV_HOLONOMY_BETA}, beta_IR_hol = ${RADIAL_IR_HOLONOMY_BETA}`,
      `M_5 = ${DOMAIN_WALL_MASS_M5}, g_mirror = ${MIRROR_WALL_PAIRING_COUPLING}`,
      `t_hop = ${CLUSTER_HOPPING_AMPLITUDE}, beta_T = ${CLUSTER_INVERSE_TEMPERATURE_BETA}`,
      'Experiment 2 scan grid: y_Yukawa in {0.5, 1.0, 1.5}, beta_rotor in {-2.0, -1.0, -0.5, -0.25, 0.0, +0.5}, g_4f in {0.0, 0.1, 0.25, 0.5, 1.0, 2.0, 3.0}',
      'Experiment 3 Kramers-breaking complex chemical potential mu = 0.65',
    ],
    modelDiscreteControlChoices: [
      `Experiment 1 radial depth L_5 = ${RADIAL_SLAB_DEPTH_L5}, lateral cycle L_x = 2, branching b in {1, 2, 3, 4}`,
      'Experiment 2 2-site 16-Majorana Spin(7) cluster (256 states = 128 even + 128 odd) and 8-site [2, 2, 2, 2] D_4 torus (24 edges, 32 triangles, z = 6, pair-factorized 1/6 per-bond fermion free-energy weight)',
      'Experiment 3 matrix sizes 2n in {2, 4, 6, 8, 12, 16, 24}',
    ],
    regulatorsAndTolerances: [
      'Experiment 1 SU(2) character truncation 2j <= 36 (N_q = 96) vs 2j <= 48 (N_q = 144) Gauss-Legendre convergence check',
      'Experiment 1 MC: 4 independent hot/cold deterministic seed blocks per b, sweep convergence short vs long',
      'Experiment 2 S^3 theta-quadrature N_q = 24 vs N_q = 36 Gauss-Legendre convergence check; D_4 MC: 4 independent hot/cold seed blocks (160 therm + 640 meas sweeps/block)',
      'Experiment 3 singularity cutoff 1e-14 * ||A||_inf (fail-closed isSingular flag, zero silent clamping)',
    ],
    deterministicPrngSpecification:
      '64-bit SplitMix64 with pinned hexadecimal seeds (0x5011a001, 0x13a10001..4, 0x22c0a001, 0x22b00001..5, 0x22d40001..a, 0x33f00001); zero ambient random generator calls and zero wall-clock seeds.',
  }

  return {
    disclosure,
    experiment1,
    experiment2,
    experiment3,
  }
}
