// =================================================================================================
// FIVE-DIMENSIONAL HYPERBOLIC {3, 3, 3, 4, 3} DISCRETE HODGE-STAR CALIBRATION, OCTAHEDRAL 4-CYCLE
// PLAQUETTE ACTION, DEEP NEGATIVE-ADJOINT SU(2) PHASE DIAGRAM, AND FOLIATION-FREE O^+(3, 1; Z)
// COVARIANT CAUSAL-LINK ONE-LOOP SELF-ENERGY VERSUS FIXED-CLOCK O_h x Z_t LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript.
// Exact algebraic, geometric, quadrature, and Brillouin-zone analyses use zero random numbers.
// Lattice Monte Carlo ensembles use an explicit deterministic SplitMix32-seeded 53-bit xoshiro128++
// generator for 100% bit-reproducible trajectories across runs.
//
// Part 1: Five-Dimensional Hyperbolic {3, 3, 3, 4, 3} Gauge Calibration and Phase Structure
//   1A. Exact Hyperbolic Geometry and Discrete Exterior Calculus (DEC) Hodge-Star Calibration:
//         - Exact GL(6, Z) Coxeter geometry of the ideal 5-orthoplex cell in H^5 (L_AdS = 1):
//           inradius r_in = arsinh(1/2) = ln(phi), center-to-center step d_cell = 2 ln(phi),
//           cosh(d_cell) = 3/2, 32 facets, 80 tetrahedral ridges (<n_a, n_b> = +2),
//           160 orthogonal facet pairs (<n_a, n_b> = 0) forming 40 octahedral 4-cycles per cell.
//         - Exact hyperbolic areas via Gauss-Bonnet:
//             * Dual ridge triangle: cos(theta_3) = 3/5, A_3 = pi - 3 arccos(3/5) = 0.359707 L_AdS^2
//             * Dual octahedral 4-cycle: cos(theta_4) = 1/5, A_4 = 2 pi - 4 arccos(1/5) = 0.805432 L_AdS^2
//         - Exact primal ideal 3-simplex ridge volume: Vol_3 = 3 Lambda(pi/3) = Cl_2(pi/3) = 1.014942 L_AdS^3
//         - Exact ideal 5-orthoplex hyperbolic 5-volume: Vol_5 = (7/12) zeta(3) = 0.701200 L_AdS^5
//           verified independently by stretched 4D Gauss-Legendre integration in the Klein ball.
//         - Exact W(B_5) isotropy and continuum field-strength probe over all 80 triangles and
//           160 octahedral squares verifying both volume-matched Hodge star star_2^{vol} and
//           naive flat-wedge DEC ratio Vol_3 / A_3, calibrated directly against g_5^2 = 1.3922416.
//   1B. Exact Closed-Quotient Octahedral 4-Cycle vs Triangular 3-Cycle SU(2) Monte Carlo:
//         - Exact enumeration of all 1,920 non-degenerate octahedral 4-cycles on Q_2 (48 cells,
//           768 links, z_plaq^(4) = 10, rho_Bianchi^(4) = 2.6630) and all 3,840 octahedral 4-cycles
//           on V_4 (96 cells, 1,536 links, z_plaq^(4) = 10, rho_Bianchi^(4) = 2.6648).
//         - Head-to-head SU(2) hysteresis, plaquette susceptibility, and Wilson-loop Creutz scan
//           comparing pure 3-cycle, pure 4-cycle, and combined (3-cycle + 4-cycle) actions.
//   1C. Deep Negative-Adjoint Fundamental-Adjoint (beta_F, beta_A) Phase Diagram on Q_2 and V_4:
//         - Ergodic Z_2 center-flip + adaptive multi-hit Metropolis pushing to
//           beta_A in {0.0, -1.2, -1.6, -2.0, -2.4} on Q_2 (48 cells) and V_4 (96 cells), measuring
//           cold/hot hysteresis Delta P, susceptibility peak chi_P, triangular Wilson-loop Creutz
//           ratios, effective continuum coupling beta_eff = beta_F + (8/3) beta_A, and 320-sweep
//           metastability persistence probes.
//
// Part 2: Foliation-Free Gamma < O^+(3, 1; Z) Covariant 1-Loop Self-Energy vs Fixed-Clock O_h x Z_t
//   2A. Direct 1-Loop Electron-Photon Speed Splitting |c_e - c_gamma|:
//         - Gamma-covariant Lorentz-invariant Pauli-Villars 1-loop QED electron self-energy and
//           photon vacuum polarization: verifies |c_e - c_gamma| < 1e-14, exact Ward identity,
//           exact Lambda_xy and Lambda_111 boost covariance, and exact position-space s-invariant
//           Bessel kernel invariance across D_{3, 1} orbits.
//         - Fixed-clock O_h x Z_t Brillouin-zone cutoff (tree-level c_e = c_gamma = 1): verifies
//           clock-rescaling-invariant O(alpha) nonzero |c_e - c_gamma| splitting exceeding the
//           Crab Nebula synchrotron bound by > 10 orders of magnitude even after Chadha-Nielsen RG.
//         - Euclidean D_4 W(F_4)-invariant lattice + Bargmann-Hall-Wightman forward tube T_+:
//           verifies |c_e - c_gamma| < 1e-14 and dim-6 isotropy < 1e-14 with finite degree z = 24.
//   2B. Exact D_{3, 1} Hyperboloid Lattice-Point Counting and Non-Compactness No-Go Audit:
//         - Exact integer enumeration of D_{3, 1} shells s = t^2 - |x|^2 in {0, 2, 4, 8} up to
//           T = 64 quantifying N(s = 0, 1 <= t <= T) ~ C_0 T^2 (slope ~ 2.00).
//         - Exact BigInt Lambda_xy orbit growth proving every non-origin Gamma-orbit is infinite
//           with asymptotic factor 3 + 2 sqrt(2), exact quartic UV divergence of raw hyperboloid
//           second moments ~ T^4, and damped hyperboloid-sum convergence threshold alpha > 1.
// =================================================================================================

export const PHYSICAL_UNIFICATION_G5_SQUARED = (5 * 4 * Math.PI) / 45.13
export const FINE_STRUCTURE_ALPHA_LOW = 1 / 137.035999084
export const CRAB_NEBULA_SYNCHROTRON_BOUND = 1e-15
export const REFERENCE_SU3_V4_THREE_CYCLE_CRITICAL_BETA = 7.4

// =================================================================================================
// SECTION 0. DETERMINISTIC 53-BIT XOSHIRO128++ SEQUENCE (FOR MONTE CARLO ONLY)
// =================================================================================================

export class DeterministicSequence {
  private state0: number
  private state1: number
  private state2: number
  private state3: number

  constructor(seed: number) {
    let state = seed >>> 0
    const nextSplitMix = (): number => {
      state = (state + 0x9e3779b9) >>> 0
      let mixed = state
      mixed = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b) >>> 0
      mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35) >>> 0
      return (mixed ^ (mixed >>> 16)) >>> 0
    }
    this.state0 = nextSplitMix()
    this.state1 = nextSplitMix()
    this.state2 = nextSplitMix()
    this.state3 = nextSplitMix()
    if ((this.state0 | this.state1 | this.state2 | this.state3) === 0) {
      this.state0 = 0x6d2b79f5
    }
  }

  nextUint32(): number {
    const sum = (this.state0 + this.state3) >>> 0
    const rotated = ((sum << 7) | (sum >>> 25)) >>> 0
    const output = (rotated + this.state0) >>> 0
    const shifted = (this.state1 << 9) >>> 0

    this.state2 = (this.state2 ^ this.state0) >>> 0
    this.state3 = (this.state3 ^ this.state1) >>> 0
    this.state1 = (this.state1 ^ this.state2) >>> 0
    this.state0 = (this.state0 ^ this.state3) >>> 0
    this.state2 = (this.state2 ^ shifted) >>> 0
    this.state3 = ((this.state3 << 11) | (this.state3 >>> 21)) >>> 0
    return output
  }

  nextOpenUnit(): number {
    const high = this.nextUint32() >>> 5
    const low = this.nextUint32() >>> 6
    return (high * 67108864 + low + 0.5) / 9007199254740992
  }
}

// =================================================================================================
// SECTION 1. QUADRATURE, SPECIAL FUNCTIONS, AND EXACT SU(2) QUATERNION ENGINE
// =================================================================================================

function buildGaussLegendreRule(nodeCount: number): {
  readonly nodes: Float64Array
  readonly weights: Float64Array
} {
  const nodes = new Float64Array(nodeCount)
  const weights = new Float64Array(nodeCount)
  const half = nodeCount / 2
  for (let i = 0; i < half; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (nodeCount + 0.5))
    let derivative = 0
    for (let iteration = 0; iteration < 32; iteration += 1) {
      let polynomialPrevious = 1
      let polynomialCurrent = x
      for (let k = 2; k <= nodeCount; k += 1) {
        const polynomialNext =
          ((2 * k - 1) * x * polynomialCurrent - (k - 1) * polynomialPrevious) / k
        polynomialPrevious = polynomialCurrent
        polynomialCurrent = polynomialNext
      }
      derivative = (nodeCount * (x * polynomialCurrent - polynomialPrevious)) / (x * x - 1)
      const step = polynomialCurrent / derivative
      x -= step
      if (Math.abs(step) < 1e-15) break
    }
    const weight = 2 / ((1 - x * x) * derivative * derivative)
    nodes[i] = -x
    nodes[nodeCount - 1 - i] = x
    weights[i] = weight
    weights[nodeCount - 1 - i] = weight
  }
  return { nodes, weights }
}

const GAUSS_LEGENDRE_64 = buildGaussLegendreRule(64)

export function evaluateClausenTwo(angleRadians: number): number {
  // Exact integral Cl_2(phi) = -integral_0^phi ln(2 sin(t / 2)) dt via stretched 64-pt Gauss-Legendre
  // Substitution t = phi * u^2 removes the integrable ln(u) endpoint singularity at t = 0.
  let sum = 0
  for (let i = 0; i < GAUSS_LEGENDRE_64.nodes.length; i += 1) {
    const u = 0.5 * (GAUSS_LEGENDRE_64.nodes[i]! + 1)
    const weight = 0.5 * GAUSS_LEGENDRE_64.weights[i]!
    const t = angleRadians * u * u
    const jacobian = 2 * angleRadians * u
    sum += weight * jacobian * -Math.log(2 * Math.sin(0.5 * t))
  }
  return sum
}

export function evaluateZetaThree(): number {
  // Exact Apery zeta(3) via Euler-accelerated fast-converging series:
  // zeta(3) = (5/2) sum_{n=1}^inf (-1)^{n-1} / (n^3 * C(2n, n)) (converges to 16 digits in 26 terms).
  let sum = 0
  let centralBinomial = 1
  for (let n = 1; n <= 30; n += 1) {
    centralBinomial = (centralBinomial * (2 * n - 1) * (2 * n)) / (n * n)
    const sign = (n & 1) === 1 ? 1 : -1
    sum += sign / (n * n * n * centralBinomial)
  }
  return 2.5 * sum
}

export function evaluateBesselK1(argument: number): number {
  // Exact integral K_1(z) = integral_0^inf exp(-z cosh(u)) cosh(u) du via tanh-sinh/mapped quadrature
  const upperLimit = Math.acosh(1 + 42 / Math.max(1e-6, argument))
  let sum = 0
  for (let i = 0; i < GAUSS_LEGENDRE_64.nodes.length; i += 1) {
    const u = 0.5 * upperLimit * (GAUSS_LEGENDRE_64.nodes[i]! + 1)
    const weight = 0.5 * upperLimit * GAUSS_LEGENDRE_64.weights[i]!
    const coshU = Math.cosh(u)
    sum += weight * Math.exp(-argument * coshU) * coshU
  }
  return sum
}

export function evaluateExactBesselRatioI2OverI1(alpha: number): number {
  if (alpha < 1e-12) return 0
  let sum1 = 0
  let sum2 = 0
  const half = 0.5 * alpha
  const halfSquared = half * half
  let term1 = half
  let term2 = 0.5 * halfSquared
  for (let k = 0; k < 64; k += 1) {
    sum1 += term1
    sum2 += term2
    if (term1 < 1e-17 * sum1 && term2 < 1e-17 * sum2) break
    const nextK = k + 1
    term1 *= halfSquared / (nextK * (nextK + 1))
    term2 *= halfSquared / (nextK * (nextK + 2))
  }
  return sum2 / sum1
}

export function evaluateExactSinglePlaquetteFundamentalAdjointMean(
  betaFundamental: number,
  betaAdjoint: number,
): number {
  const { nodes, weights } = GAUSS_LEGENDRE_64
  let maximumExponent = -Infinity
  const exponents = new Float64Array(nodes.length)
  for (let i = 0; i < nodes.length; i += 1) {
    const x = nodes[i]!
    const exponent = betaFundamental * x + (betaAdjoint * (4 * x * x - 1)) / 3
    exponents[i] = exponent
    if (exponent > maximumExponent) maximumExponent = exponent
  }
  let numerator = 0
  let denominator = 0
  for (let i = 0; i < nodes.length; i += 1) {
    const x = nodes[i]!
    const measure =
      weights[i]! * Math.sqrt(Math.max(0, 1 - x * x)) * Math.exp(exponents[i]! - maximumExponent)
    numerator += x * measure
    denominator += measure
  }
  return numerator / denominator
}

export function sampleSu2HeatbathX0(alpha: number, sequence: DeterministicSequence): number {
  if (alpha < 1e-8) {
    for (;;) {
      const x = 2 * sequence.nextOpenUnit() - 1
      const radius = sequence.nextOpenUnit()
      if (radius * radius <= 1 - x * x) return x
    }
  }
  if (alpha < 1.5) {
    const exponentialFactor = Math.exp(-2 * alpha)
    for (;;) {
      const uniform = sequence.nextOpenUnit()
      const x = 1 + Math.log(uniform + (1 - uniform) * exponentialFactor) / alpha
      const radius = sequence.nextOpenUnit()
      if (x >= -1 && x <= 1 && radius * radius <= 1 - x * x) return x
    }
  }
  const inverseTwoAlpha = 1 / (2 * alpha)
  for (;;) {
    const r1 = sequence.nextOpenUnit()
    const r2 = sequence.nextOpenUnit()
    const r3 = sequence.nextOpenUnit()
    const cosine = Math.cos(2 * Math.PI * r2)
    const delta = -inverseTwoAlpha * (Math.log(r1) + cosine * cosine * Math.log(r3))
    if (delta > 1) continue
    const r4 = sequence.nextOpenUnit()
    if (r4 * r4 <= 1 - delta) return 1 - 2 * delta
  }
}

function writeHaarRandomSu2(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSequence,
): void {
  const radius1 = Math.sqrt(-2 * Math.log(sequence.nextOpenUnit()))
  const angle1 = 2 * Math.PI * sequence.nextOpenUnit()
  const radius2 = Math.sqrt(-2 * Math.log(sequence.nextOpenUnit()))
  const angle2 = 2 * Math.PI * sequence.nextOpenUnit()
  const a0 = radius1 * Math.cos(angle1)
  const a1 = radius1 * Math.sin(angle1)
  const a2 = radius2 * Math.cos(angle2)
  const a3 = radius2 * Math.sin(angle2)
  const inverseNorm = 1 / Math.hypot(a0, a1, a2, a3)
  buffer[offset] = a0 * inverseNorm
  buffer[offset + 1] = a1 * inverseNorm
  buffer[offset + 2] = a2 * inverseNorm
  buffer[offset + 3] = a3 * inverseNorm
}

function multiplySu2Quaternions(
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  b0: number,
  b1: number,
  b2: number,
  b3: number,
  output: Float64Array,
  offset = 0,
): void {
  output[offset] = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
  output[offset + 1] = a0 * b1 + a1 * b0 - (a2 * b3 - a3 * b2)
  output[offset + 2] = a0 * b2 + a2 * b0 - (a3 * b1 - a1 * b3)
  output[offset + 3] = a0 * b3 + a3 * b0 - (a1 * b2 - a2 * b1)
}

function multiplySu2ByEncodedLink(
  a0: number,
  a1: number,
  a2: number,
  a3: number,
  links: Float64Array,
  encodedLink: number,
  output: Float64Array,
): void {
  const offset = (encodedLink >>> 1) * 4
  const b0 = links[offset]!
  const sign = (encodedLink & 1) === 0 ? 1 : -1
  const b1 = sign * links[offset + 1]!
  const b2 = sign * links[offset + 2]!
  const b3 = sign * links[offset + 3]!
  output[0] = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
  output[1] = a0 * b1 + a1 * b0 - (a2 * b3 - a3 * b2)
  output[2] = a0 * b2 + a2 * b0 - (a3 * b1 - a1 * b3)
  output[3] = a0 * b3 + a3 * b0 - (a1 * b2 - a2 * b1)
}

// =================================================================================================
// SECTION 2. GENERAL GAUGE 2-COMPLEX, WILSON HEATBATH/OR, AND ERGODIC FUNDAMENTAL-ADJOINT METROPOLIS
// =================================================================================================

export interface PlaquetteSpecification {
  readonly links: readonly number[]
  readonly directions: readonly (1 | -1)[]
  readonly kind: 0 | 1
}

export interface ClosedLoopSpecification {
  readonly encodedLinks: Int32Array
}

export interface GaugeTwoComplex {
  readonly name: string
  readonly vertexCount: number
  readonly linkCount: number
  readonly plaquetteCount: number
  readonly kindZeroPlaquetteCount: number
  readonly kindOnePlaquetteCount: number
  readonly averageVertexDegree: number
  readonly averagePlaquettesPerLink: number
  readonly bianchiRedundancyRatio: number
  readonly linkEndpoints: readonly (readonly [number, number])[]
  readonly plaquetteOffsets: Int32Array
  readonly plaquetteLinks: Int32Array
  readonly plaquetteKind: Uint8Array
  readonly stapleOffsets: Int32Array
  readonly stapleKind: Uint8Array
  readonly stapleLength: Uint8Array
  readonly stapleLink0: Int32Array
  readonly stapleLink1: Int32Array
  readonly stapleLink2: Int32Array
}

export function buildGaugeTwoComplex(
  name: string,
  vertexCount: number,
  linkEndpoints: readonly (readonly [number, number])[],
  plaquettes: readonly PlaquetteSpecification[],
): GaugeTwoComplex {
  const linkCount = linkEndpoints.length
  const plaquetteCount = plaquettes.length
  const plaquetteOffsets = new Int32Array(plaquetteCount + 1)
  let totalPlaquetteLinks = 0
  for (let p = 0; p < plaquetteCount; p += 1) {
    plaquetteOffsets[p] = totalPlaquetteLinks
    totalPlaquetteLinks += plaquettes[p]!.links.length
  }
  plaquetteOffsets[plaquetteCount] = totalPlaquetteLinks

  const plaquetteLinks = new Int32Array(totalPlaquetteLinks)
  const plaquetteKind = new Uint8Array(plaquetteCount)
  let kindZeroPlaquetteCount = 0
  let kindOnePlaquetteCount = 0

  const staplesPerLink: { kind: number; encoded: number[] }[][] = Array.from(
    { length: linkCount },
    () => [],
  )

  for (let p = 0; p < plaquetteCount; p += 1) {
    const plaquette = plaquettes[p]!
    plaquetteKind[p] = plaquette.kind
    if (plaquette.kind === 0) {
      kindZeroPlaquetteCount += 1
    } else {
      kindOnePlaquetteCount += 1
    }
    const length = plaquette.links.length
    const base = plaquetteOffsets[p]!
    for (let k = 0; k < length; k += 1) {
      plaquetteLinks[base + k] = plaquette.links[k]! * 2 + (plaquette.directions[k]! === 1 ? 0 : 1)
    }
    for (let k = 0; k < length; k += 1) {
      const linkIdentifier = plaquette.links[k]!
      const direction = plaquette.directions[k]!
      const encoded: number[] = []
      if (direction === 1) {
        for (let step = 1; step < length; step += 1) {
          const j = (k + step) % length
          encoded.push(plaquette.links[j]! * 2 + (plaquette.directions[j]! === 1 ? 0 : 1))
        }
      } else {
        for (let step = 1; step < length; step += 1) {
          const j = (k - step + length) % length
          encoded.push(plaquette.links[j]! * 2 + (plaquette.directions[j]! === 1 ? 1 : 0))
        }
      }
      staplesPerLink[linkIdentifier]!.push({ kind: plaquette.kind, encoded })
    }
  }

  const stapleOffsets = new Int32Array(linkCount + 1)
  let totalStaples = 0
  for (let e = 0; e < linkCount; e += 1) {
    stapleOffsets[e] = totalStaples
    totalStaples += staplesPerLink[e]!.length
  }
  stapleOffsets[linkCount] = totalStaples

  const stapleKind = new Uint8Array(totalStaples)
  const stapleLength = new Uint8Array(totalStaples)
  const stapleLink0 = new Int32Array(totalStaples)
  const stapleLink1 = new Int32Array(totalStaples)
  const stapleLink2 = new Int32Array(totalStaples)

  for (let e = 0; e < linkCount; e += 1) {
    const entries = staplesPerLink[e]!
    const base = stapleOffsets[e]!
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i]!
      stapleKind[base + i] = entry.kind
      stapleLength[base + i] = entry.encoded.length
      stapleLink0[base + i] = entry.encoded[0] ?? 0
      stapleLink1[base + i] = entry.encoded[1] ?? 0
      stapleLink2[base + i] = entry.encoded[2] ?? 0
    }
  }

  const physicalDegreesOfFreedom = Math.max(1, linkCount - vertexCount + 1)
  return {
    name,
    vertexCount,
    linkCount,
    plaquetteCount,
    kindZeroPlaquetteCount,
    kindOnePlaquetteCount,
    averageVertexDegree: (2 * linkCount) / Math.max(1, vertexCount),
    averagePlaquettesPerLink: totalStaples / Math.max(1, linkCount),
    bianchiRedundancyRatio: plaquetteCount / physicalDegreesOfFreedom,
    linkEndpoints,
    plaquetteOffsets,
    plaquetteLinks,
    plaquetteKind,
    stapleOffsets,
    stapleKind,
    stapleLength,
    stapleLink0,
    stapleLink1,
    stapleLink2,
  }
}

export function initializeSu2Links(
  complex: GaugeTwoComplex,
  coldStart: boolean,
  sequence: DeterministicSequence,
): Float64Array {
  const links = new Float64Array(complex.linkCount * 4)
  for (let e = 0; e < complex.linkCount; e += 1) {
    if (coldStart) {
      links[e * 4] = 1
    } else {
      writeHaarRandomSu2(links, e * 4, sequence)
    }
  }
  return links
}

export function sweepSu2Wilson(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaKindZero: number,
  betaKindOne: number,
  sequence: DeterministicSequence,
  overRelax: boolean,
): void {
  const temporary1 = new Float64Array(4)
  const temporary2 = new Float64Array(4)
  const { stapleOffsets, stapleKind, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = complex

  for (let e = 0; e < complex.linkCount; e += 1) {
    const start = stapleOffsets[e]!
    const end = stapleOffsets[e + 1]!
    if (start === end) continue
    let s0 = 0
    let s1 = 0
    let s2 = 0
    let s3 = 0
    for (let i = start; i < end; i += 1) {
      const beta = stapleKind[i] === 0 ? betaKindZero : betaKindOne
      if (beta === 0) continue
      const firstEncoded = stapleLink0[i]!
      const firstOffset = (firstEncoded >>> 1) * 4
      const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
      multiplySu2ByEncodedLink(
        links[firstOffset]!,
        firstSign * links[firstOffset + 1]!,
        firstSign * links[firstOffset + 2]!,
        firstSign * links[firstOffset + 3]!,
        links,
        stapleLink1[i]!,
        temporary1,
      )
      if (stapleLength[i] === 3) {
        multiplySu2ByEncodedLink(
          temporary1[0]!,
          temporary1[1]!,
          temporary1[2]!,
          temporary1[3]!,
          links,
          stapleLink2[i]!,
          temporary2,
        )
        s0 += beta * temporary2[0]!
        s1 += beta * temporary2[1]!
        s2 += beta * temporary2[2]!
        s3 += beta * temporary2[3]!
      } else {
        s0 += beta * temporary1[0]!
        s1 += beta * temporary1[1]!
        s2 += beta * temporary1[2]!
        s3 += beta * temporary1[3]!
      }
    }
    const norm = Math.hypot(s0, s1, s2, s3)
    const linkOffset = e * 4
    if (norm < 1e-12) {
      if (!overRelax) writeHaarRandomSu2(links, linkOffset, sequence)
      continue
    }
    const inverseNorm = 1 / norm
    const v0 = s0 * inverseNorm
    const v1 = s1 * inverseNorm
    const v2 = s2 * inverseNorm
    const v3 = s3 * inverseNorm
    if (overRelax) {
      const u0 = links[linkOffset]!
      const u1 = links[linkOffset + 1]!
      const u2 = links[linkOffset + 2]!
      const u3 = links[linkOffset + 3]!
      const dot = u0 * v0 - u1 * v1 - u2 * v2 - u3 * v3
      const r0 = 2 * dot * v0 - u0
      const r1 = -2 * dot * v1 - u1
      const r2 = -2 * dot * v2 - u2
      const r3 = -2 * dot * v3 - u3
      const inverseResult = 1 / Math.hypot(r0, r1, r2, r3)
      links[linkOffset] = r0 * inverseResult
      links[linkOffset + 1] = r1 * inverseResult
      links[linkOffset + 2] = r2 * inverseResult
      links[linkOffset + 3] = r3 * inverseResult
    } else {
      const w0 = sampleSu2HeatbathX0(norm, sequence)
      const sinTheta = Math.sqrt(Math.max(0, 1 - w0 * w0))
      const cosPhi = 2 * sequence.nextOpenUnit() - 1
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi))
      const psi = 2 * Math.PI * sequence.nextOpenUnit()
      const w1 = sinTheta * sinPhi * Math.cos(psi)
      const w2 = sinTheta * sinPhi * Math.sin(psi)
      const w3 = sinTheta * cosPhi
      const vd1 = -v1
      const vd2 = -v2
      const vd3 = -v3
      const r0 = w0 * v0 - w1 * vd1 - w2 * vd2 - w3 * vd3
      const r1 = w0 * vd1 + w1 * v0 - (w2 * vd3 - w3 * vd2)
      const r2 = w0 * vd2 + w2 * v0 - (w3 * vd1 - w1 * vd3)
      const r3 = w0 * vd3 + w3 * v0 - (w1 * vd2 - w2 * vd1)
      const inverseResult = 1 / Math.hypot(r0, r1, r2, r3)
      links[linkOffset] = r0 * inverseResult
      links[linkOffset + 1] = r1 * inverseResult
      links[linkOffset + 2] = r2 * inverseResult
      links[linkOffset + 3] = r3 * inverseResult
    }
  }
}

export function sweepSu2FundamentalAdjointErgodic(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaFundamental: number,
  betaAdjoint: number,
  hitsPerLink: number,
  sequence: DeterministicSequence,
): void {
  // Exact detailed-balance SU(2) Metropolis with:
  //   (1) exact Z_2 center-flip proposal U -> -U (flips p -> -p while leaving adjoint p^2 invariant)
  //   (2) symmetric left-multiplication proposals R * U mixing wide and adaptive-width SU(2) steps.
  const temporary1 = new Float64Array(4)
  const temporary2 = new Float64Array(4)
  let maximumStaples = 32
  for (let e = 0; e < complex.linkCount; e += 1) {
    const count = complex.stapleOffsets[e + 1]! - complex.stapleOffsets[e]!
    if (count > maximumStaples) maximumStaples = count
  }
  const stapleBuffer = new Float64Array(maximumStaples * 4)
  const { stapleOffsets, stapleLength, stapleLink0, stapleLink1, stapleLink2 } = complex
  const effectiveScale = Math.max(1.0, Math.abs(betaFundamental) + Math.abs(betaAdjoint))
  const adaptiveWidth = Math.min(0.92, 1.8 / Math.sqrt(effectiveScale))

  for (let e = 0; e < complex.linkCount; e += 1) {
    const start = stapleOffsets[e]!
    const end = stapleOffsets[e + 1]!
    const stapleCount = end - start
    if (stapleCount === 0) continue

    for (let i = 0; i < stapleCount; i += 1) {
      const index = start + i
      const firstEncoded = stapleLink0[index]!
      const firstOffset = (firstEncoded >>> 1) * 4
      const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
      multiplySu2ByEncodedLink(
        links[firstOffset]!,
        firstSign * links[firstOffset + 1]!,
        firstSign * links[firstOffset + 2]!,
        firstSign * links[firstOffset + 3]!,
        links,
        stapleLink1[index]!,
        temporary1,
      )
      const source =
        stapleLength[index] === 3
          ? (multiplySu2ByEncodedLink(
              temporary1[0]!,
              temporary1[1]!,
              temporary1[2]!,
              temporary1[3]!,
              links,
              stapleLink2[index]!,
              temporary2,
            ),
            temporary2)
          : temporary1
      stapleBuffer[i * 4] = source[0]!
      stapleBuffer[i * 4 + 1] = source[1]!
      stapleBuffer[i * 4 + 2] = source[2]!
      stapleBuffer[i * 4 + 3] = source[3]!
    }

    const linkOffset = e * 4
    let u0 = links[linkOffset]!
    let u1 = links[linkOffset + 1]!
    let u2 = links[linkOffset + 2]!
    let u3 = links[linkOffset + 3]!

    const evaluateMinusAction = (x0: number, x1: number, x2: number, x3: number): number => {
      let accumulator = 0
      for (let i = 0; i < stapleCount; i += 1) {
        const offset = i * 4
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

    // Exact Z_2 center-flip proposal U -> -U (self-inverse, symmetric)
    {
      const proposed = evaluateMinusAction(-u0, -u1, -u2, -u3)
      if (proposed >= current || sequence.nextOpenUnit() < Math.exp(proposed - current)) {
        u0 = -u0
        u1 = -u1
        u2 = -u2
        u3 = -u3
        current = proposed
      }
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

export interface PlaquetteMeasurement {
  readonly meanKindZero: number
  readonly meanKindOne: number
  readonly meanAdjointKindZero: number
  readonly meanCombined: number
  readonly totalWilsonAction: number
}

export function measureSu2Plaquettes(
  complex: GaugeTwoComplex,
  links: Float64Array,
  betaKindZero: number,
  betaKindOne: number,
): PlaquetteMeasurement {
  const temporary = new Float64Array(4)
  let sumZero = 0
  let sumAdjointZero = 0
  let countZero = 0
  let sumOne = 0
  let countOne = 0
  let totalWilsonAction = 0

  for (let p = 0; p < complex.plaquetteCount; p += 1) {
    const start = complex.plaquetteOffsets[p]!
    const end = complex.plaquetteOffsets[p + 1]!
    const firstEncoded = complex.plaquetteLinks[start]!
    const firstOffset = (firstEncoded >>> 1) * 4
    const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
    let a0 = links[firstOffset]!
    let a1 = firstSign * links[firstOffset + 1]!
    let a2 = firstSign * links[firstOffset + 2]!
    let a3 = firstSign * links[firstOffset + 3]!
    for (let k = start + 1; k < end; k += 1) {
      multiplySu2ByEncodedLink(a0, a1, a2, a3, links, complex.plaquetteLinks[k]!, temporary)
      a0 = temporary[0]!
      a1 = temporary[1]!
      a2 = temporary[2]!
      a3 = temporary[3]!
    }
    if (complex.plaquetteKind[p] === 0) {
      sumZero += a0
      sumAdjointZero += (4 * a0 * a0 - 1) / 3
      countZero += 1
      totalWilsonAction += betaKindZero * (1 - a0)
    } else {
      sumOne += a0
      countOne += 1
      totalWilsonAction += betaKindOne * (1 - a0)
    }
  }

  return {
    meanKindZero: countZero > 0 ? sumZero / countZero : 0,
    meanKindOne: countOne > 0 ? sumOne / countOne : 0,
    meanAdjointKindZero: countZero > 0 ? sumAdjointZero / countZero : 0,
    meanCombined: (sumZero + sumOne) / Math.max(1, countZero + countOne),
    totalWilsonAction,
  }
}

export function measureSu2Loops(
  loops: readonly ClosedLoopSpecification[],
  links: Float64Array,
): number {
  if (loops.length === 0) return 0
  const temporary = new Float64Array(4)
  let sum = 0
  for (let i = 0; i < loops.length; i += 1) {
    const encoded = loops[i]!.encodedLinks
    const firstEncoded = encoded[0]!
    const firstOffset = (firstEncoded >>> 1) * 4
    const firstSign = (firstEncoded & 1) === 0 ? 1 : -1
    let a0 = links[firstOffset]!
    let a1 = firstSign * links[firstOffset + 1]!
    let a2 = firstSign * links[firstOffset + 2]!
    let a3 = firstSign * links[firstOffset + 3]!
    for (let k = 1; k < encoded.length; k += 1) {
      multiplySu2ByEncodedLink(a0, a1, a2, a3, links, encoded[k]!, temporary)
      a0 = temporary[0]!
      a1 = temporary[1]!
      a2 = temporary[2]!
      a3 = temporary[3]!
    }
    sum += a0
  }
  return sum / loops.length
}

// =================================================================================================
// SECTION 3. EXACT GL(6, Z) {3, 3, 3, 4, 3} COXETER GEOMETRY, DEC HODGE STAR, & CLOSED QUOTIENTS
// =================================================================================================

type BigVector6 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type BigMatrix6 = readonly [
  BigVector6,
  BigVector6,
  BigVector6,
  BigVector6,
  BigVector6,
  BigVector6,
]

const GRAM_33343: BigMatrix6 = [
  [2n, -1n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n],
  [0n, 0n, -1n, 2n, -2n, 0n],
  [0n, 0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, 0n, -2n, 4n],
]

const IDENTITY_6: BigMatrix6 = [
  [1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n],
]

const BASE_CELL_CENTER: BigVector6 = [2n, 4n, 6n, 8n, 5n, 2n]
const BASE_IDEAL_VERTEX: BigVector6 = [0n, 1n, 2n, 3n, 2n, 1n]
const BASE_FACET_NORMAL: BigVector6 = [0n, 0n, 0n, 0n, 0n, 1n]

function multiplyBigMatrix6Vector(matrix: BigMatrix6, vector: BigVector6): BigVector6 {
  const output: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i += 1) {
    const row = matrix[i]!
    output[i] =
      row[0] * vector[0] +
      row[1] * vector[1] +
      row[2] * vector[2] +
      row[3] * vector[3] +
      row[4] * vector[4] +
      row[5] * vector[5]
  }
  return [output[0]!, output[1]!, output[2]!, output[3]!, output[4]!, output[5]!]
}

function multiplyBigMatrix6(left: BigMatrix6, right: BigMatrix6): BigMatrix6 {
  const rows: BigVector6[] = []
  for (let i = 0; i < 6; i += 1) {
    const rowLeft = left[i]!
    const output: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n]
    for (let j = 0; j < 6; j += 1) {
      let sum = 0n
      for (let k = 0; k < 6; k += 1) sum += rowLeft[k]! * right[k]![j]!
      output[j] = sum
    }
    rows.push([output[0]!, output[1]!, output[2]!, output[3]!, output[4]!, output[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function evaluateGramPair6(a: BigVector6, b: BigVector6): bigint {
  const gb = multiplyBigMatrix6Vector(GRAM_33343, b)
  return a[0] * gb[0] + a[1] * gb[1] + a[2] * gb[2] + a[3] * gb[3] + a[4] * gb[4] + a[5] * gb[5]
}

function buildReflection6(root: BigVector6): BigMatrix6 {
  const normSquared = evaluateGramPair6(root, root)
  const gramRoot = multiplyBigMatrix6Vector(GRAM_33343, root)
  const covector: bigint[] = []
  for (let j = 0; j < 6; j += 1) covector.push((2n * gramRoot[j]!) / normSquared)
  const rows: BigVector6[] = []
  for (let i = 0; i < 6; i += 1) {
    const row: bigint[] = []
    for (let j = 0; j < 6; j += 1) row.push((i === j ? 1n : 0n) - root[i]! * covector[j]!)
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!, row[5]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!, rows[5]!]
}

function bigVector6Key(vector: BigVector6): string {
  return `${vector[0]},${vector[1]},${vector[2]},${vector[3]},${vector[4]},${vector[5]}`
}

function bigMatrix6Key(matrix: BigMatrix6): string {
  return matrix.map(bigVector6Key).join(';')
}

export interface OrthoplexCoxeterContext {
  readonly simpleGenerators: readonly BigMatrix6[]
  readonly baseCellFacets: readonly BigVector6[]
  readonly baseFacetReflections: readonly BigMatrix6[]
  readonly baseIdealVertices: readonly BigVector6[]
  readonly ridgeTrianglePairs: readonly (readonly [number, number])[]
  readonly octahedralFourCyclePairs: readonly (readonly [number, number])[]
  readonly wb5Order: number
  readonly facetInnerProductHistogram: Readonly<Record<string, number>>
}

export function buildOrthoplexCoxeterContext(): OrthoplexCoxeterContext {
  const simpleRoots: readonly BigVector6[] = [
    [1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n],
  ]
  const simpleGenerators = simpleRoots.map(buildReflection6)

  const seen = new Set<string>([bigMatrix6Key(IDENTITY_6)])
  const queue: BigMatrix6[] = [IDENTITY_6]
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head]!
    for (let k = 0; k < 5; k += 1) {
      const next = multiplyBigMatrix6(simpleGenerators[k]!, current)
      const key = bigMatrix6Key(next)
      if (!seen.has(key)) {
        seen.add(key)
        queue.push(next)
      }
    }
  }

  const facetMap = new Map<string, BigVector6>()
  const vertexMap = new Map<string, BigVector6>()
  for (const element of queue) {
    const facet = multiplyBigMatrix6Vector(element, BASE_FACET_NORMAL)
    facetMap.set(bigVector6Key(facet), facet)
    const vertex = multiplyBigMatrix6Vector(element, BASE_IDEAL_VERTEX)
    vertexMap.set(bigVector6Key(vertex), vertex)
  }

  const baseCellFacets = Array.from(facetMap.values())
  const baseIdealVertices = Array.from(vertexMap.values())
  const baseFacetReflections = baseCellFacets.map(buildReflection6)

  const ridgeTrianglePairs: [number, number][] = []
  const octahedralFourCyclePairs: [number, number][] = []
  const facetInnerProductHistogram: Record<string, number> = {}
  for (let a = 0; a < baseCellFacets.length; a += 1) {
    for (let b = a + 1; b < baseCellFacets.length; b += 1) {
      const pairing = evaluateGramPair6(baseCellFacets[a]!, baseCellFacets[b]!)
      const key = pairing.toString()
      facetInnerProductHistogram[key] = (facetInnerProductHistogram[key] ?? 0) + 1
      if (pairing === 2n) {
        ridgeTrianglePairs.push([a, b])
      } else if (pairing === 0n) {
        octahedralFourCyclePairs.push([a, b])
      }
    }
  }

  return {
    simpleGenerators,
    baseCellFacets,
    baseFacetReflections,
    baseIdealVertices,
    ridgeTrianglePairs,
    octahedralFourCyclePairs,
    wb5Order: queue.length,
    facetInnerProductHistogram,
  }
}

export interface HyperbolicHodgeStarCalibration {
  readonly goldenRatioPhi: number
  readonly cellInradius: number
  readonly cellCenterDistance: number
  readonly coshCellCenterDistanceExact: number
  readonly coshCellCenterDistanceError: number
  readonly exteriorNormalAngleRadians: number
  readonly interiorDihedralAngleRadians: number
  readonly triangleInteriorCosineExact: number
  readonly triangleHyperbolicArea: number
  readonly triangleEuclideanChordArea: number
  readonly octahedralSquareInteriorCosineExact: number
  readonly octahedralSquareHyperbolicArea: number
  readonly primalIdealRidgeVolume3: number
  readonly idealOrthoplexVolume5ExactFormula: number
  readonly idealOrthoplexVolume5Quadrature: number
  readonly idealOrthoplexVolume5RelativeError: number
  readonly trianglesPerCell: number
  readonly octahedralSquaresPerCell: number
  readonly hodgeStarVolumeMatchedTriangle: number
  readonly hodgeStarNaiveDecRatioTriangle: number
  readonly hyperbolicCurvatureWedgeDefectRatio: number
  readonly hodgeStarEuclideanChordTriangle: number
  readonly hodgeStarVolumeMatchedOctahedralSquare: number
  readonly hodgeStarRatioTriangleOverSquare: number
  readonly continuumActionProbeRelativeErrorTriangle: number
  readonly continuumActionProbeRelativeErrorSquare: number
  readonly wb5PlaneIsotropyMaximumDeviation: number
  readonly physicalG5Squared: number
  readonly su3PhysicalBetaThreeCycleAdSUnits: number
  readonly su3PhysicalBetaThreeCycleCellStepUnits: number
  readonly su3PhysicalBetaThreeCycleNaiveDecAdSUnits: number
  readonly su3PhysicalBetaThreeCycleEuclideanChordAdSUnits: number
  readonly su2PhysicalBetaThreeCycleAdSUnits: number
  readonly su3PhysicalBetaFourCycleAdSUnits: number
  readonly su2PhysicalBetaFourCycleAdSUnits: number
  readonly su3CriticalG5SquaredThreeCycleV4: number
}

export function computeExactOrthoplexHodgeStarCalibration(
  context: OrthoplexCoxeterContext,
): HyperbolicHodgeStarCalibration {
  const goldenRatioPhi = 0.5 * (1 + Math.sqrt(5))
  const cellInradius = Math.asinh(0.5)
  const cellCenterDistance = 2 * Math.log(goldenRatioPhi)
  const coshCellCenterDistanceExact = 1.5
  const coshCellCenterDistanceError = Math.abs(Math.cosh(cellCenterDistance) - 1.5)

  // Verify directly from GL(6, Z) Gram matrix that <c0, c0> = -4, <n0, n0> = 4, <c0, n0> = -2
  const centerNormSquared = Number(evaluateGramPair6(BASE_CELL_CENTER, BASE_CELL_CENTER))
  const facetNormSquared = Number(evaluateGramPair6(BASE_FACET_NORMAL, BASE_FACET_NORMAL))
  const centerFacetPairing = Number(evaluateGramPair6(BASE_CELL_CENTER, BASE_FACET_NORMAL))
  const computedCoshDistance =
    -1 *
    (centerNormSquared -
      (2 * centerFacetPairing * centerFacetPairing) / facetNormSquared) /
    Math.abs(centerNormSquared)
  const gramDistanceCheckError = Math.abs(computedCoshDistance - 1.5)

  const exteriorNormalAngleRadians = Math.PI / 3
  const interiorDihedralAngleRadians = (2 * Math.PI) / 3

  // Exact Gauss-Bonnet hyperbolic areas in H^2 (K = -1, L_AdS = 1):
  //   Dual ridge triangle: side a = d_cell (cosh a = 3/2) => cos(theta_3) = (cosh a)/(cosh a + 1) = 3/5
  //   Dual octahedral equatorial 4-cycle: side a = d_cell, diagonal cosh(c) = 2 => cos(theta_4) = 1/5
  const triangleInteriorCosineExact = 3 / 5
  const triangleHyperbolicArea = Math.PI - 3 * Math.acos(triangleInteriorCosineExact)
  const triangleEuclideanChordArea = (Math.sqrt(3) / 4) * cellCenterDistance * cellCenterDistance

  const octahedralSquareInteriorCosineExact = 1 / 5
  const octahedralSquareHyperbolicArea = 2 * Math.PI - 4 * Math.acos(octahedralSquareInteriorCosineExact)

  // Primal 3-simplex ridge is a regular ideal tetrahedron in H^3: Vol_3 = 3 Lambda(pi/3) = Cl_2(pi/3)
  const primalIdealRidgeVolume3 = evaluateClausenTwo(Math.PI / 3)

  // Exact ideal 5-orthoplex 5-volume: Vol_5(O_5^ideal) = (7 / 12) zeta(3)
  const zetaThree = evaluateZetaThree()
  const idealOrthoplexVolume5ExactFormula = (7 / 12) * zetaThree

  // Independent Klein-ball 4D quadrature over the fundamental orthoscheme R_5 with radial analytic integral I(q)
  const quadratureOrder = 20
  const rule = buildGaussLegendreRule(quadratureOrder)
  const unitNodes = new Float64Array(quadratureOrder)
  const unitWeights = new Float64Array(quadratureOrder)
  for (let i = 0; i < quadratureOrder; i += 1) {
    unitNodes[i] = 0.5 * (rule.nodes[i]! + 1)
    unitWeights[i] = 0.5 * rule.weights[i]!
  }
  let orthoschemeSum = 0
  for (let i1 = 0; i1 < quadratureOrder; i1 += 1) {
    const z1 = unitNodes[i1]!
    const y1 = z1 * z1
    const dy1 = 2 * z1 * unitWeights[i1]!
    const r1 = 1 - y1
    for (let i2 = 0; i2 < quadratureOrder; i2 += 1) {
      const z2 = unitNodes[i2]!
      const y2 = z2 * z2
      const dy2 = 2 * z2 * unitWeights[i2]!
      const r2 = r1 * (1 - y2)
      for (let i3 = 0; i3 < quadratureOrder; i3 += 1) {
        const z3 = unitNodes[i3]!
        const y3 = z3 * z3
        const dy3 = 2 * z3 * unitWeights[i3]!
        const r3 = r2 * (1 - y3)
        for (let i4 = 0; i4 < quadratureOrder; i4 += 1) {
          const z4 = unitNodes[i4]!
          const y4 = z4 * z4
          const dy4 = 2 * z4 * unitWeights[i4]!
          const t5 = y1
          const t4 = r1 * y2
          const t3 = r2 * y3
          const t2 = r3 * y4
          const t1 = r3 * (1 - y4)
          const u5 = t5 / 5
          const u4 = u5 + t4 / 4
          const u3 = u4 + t3 / 3
          const u2 = u3 + t2 / 2
          const u1 = u2 + t1
          const q = u1 * u1 + u2 * u2 + u3 * u3 + u4 * u4 + u5 * u5
          const a = Math.sqrt(q)
          const radialIntegral =
            ((a * (5 * q - 3)) / ((1 - q) * (1 - q)) + 3 * Math.atanh(a)) / (8 * q * q * a)
          const stickBreakingJacobian = r1 * r2 * r3
          orthoschemeSum += dy1 * dy2 * dy3 * dy4 * stickBreakingJacobian * radialIntegral
        }
      }
    }
  }
  const idealOrthoplexVolume5Quadrature = 32 * orthoschemeSum
  const idealOrthoplexVolume5RelativeError =
    Math.abs(idealOrthoplexVolume5Quadrature - idealOrthoplexVolume5ExactFormula) /
    idealOrthoplexVolume5ExactFormula

  const trianglesPerCell = context.ridgeTrianglePairs.length / 3 // 80 / 3
  const octahedralSquaresPerCell = context.octahedralFourCyclePairs.length / 4 // 160 / 4 = 40

  // Volume-matched curved 5D Hodge star: star_2^vol = 10 * Vol_5 / (n_p * A_p^2)
  const hodgeStarVolumeMatchedTriangle =
    (10 * idealOrthoplexVolume5ExactFormula) /
    (trianglesPerCell * triangleHyperbolicArea * triangleHyperbolicArea)
  const hodgeStarNaiveDecRatioTriangle = primalIdealRidgeVolume3 / triangleHyperbolicArea
  const hyperbolicCurvatureWedgeDefectRatio =
    hodgeStarNaiveDecRatioTriangle / hodgeStarVolumeMatchedTriangle
  const hodgeStarEuclideanChordTriangle =
    (10 * idealOrthoplexVolume5ExactFormula) /
    (trianglesPerCell * triangleEuclideanChordArea * triangleEuclideanChordArea)
  const hodgeStarVolumeMatchedOctahedralSquare =
    (10 * idealOrthoplexVolume5ExactFormula) /
    (octahedralSquaresPerCell * octahedralSquareHyperbolicArea * octahedralSquareHyperbolicArea)
  const hodgeStarRatioTriangleOverSquare =
    hodgeStarVolumeMatchedTriangle / hodgeStarVolumeMatchedOctahedralSquare

  // Explicit single-cell W(B_5) isotropy and continuum F_{mu nu}^2 action verification
  // In the orthonormal tangent frame T_{c_0} H^5 = R^5, the 32 outward facet normals are
  // u_sigma = (sigma_1, ..., sigma_5) / sqrt(5) for sigma in {-1, +1}^5.
  const unitFacetTangents: (readonly [number, number, number, number, number])[] = []
  const inverseSqrt5 = 1 / Math.sqrt(5)
  for (let mask = 0; mask < 32; mask += 1) {
    unitFacetTangents.push([
      (mask & 1 ? 1 : -1) * inverseSqrt5,
      (mask & 2 ? 1 : -1) * inverseSqrt5,
      (mask & 4 ? 1 : -1) * inverseSqrt5,
      (mask & 8 ? 1 : -1) * inverseSqrt5,
      (mask & 16 ? 1 : -1) * inverseSqrt5,
    ])
  }

  const buildUnitPlaneBivector = (
    u: readonly [number, number, number, number, number],
    v: readonly [number, number, number, number, number],
  ): Float64Array => {
    // 10 independent components (mu < nu) of unit 2-plane bivector (u ^ v) / ||u ^ v||
    const components = new Float64Array(10)
    let normSquared = 0
    let index = 0
    for (let mu = 0; mu < 5; mu += 1) {
      for (let nu = mu + 1; nu < 5; nu += 1) {
        const value = u[mu]! * v[nu]! - u[nu]! * v[mu]!
        components[index] = value
        normSquared += value * value
        index += 1
      }
    }
    const inverseNorm = 1 / Math.sqrt(normSquared)
    for (let i = 0; i < 10; i += 1) components[i] = components[i]! * inverseNorm
    return components
  }

  const triangleBivectors: Float64Array[] = []
  const squareBivectors: Float64Array[] = []
  for (let a = 0; a < 32; a += 1) {
    for (let b = a + 1; b < 32; b += 1) {
      let hamming = 0
      const difference = a ^ b
      for (let bit = 0; bit < 5; bit += 1) {
        if ((difference & (1 << bit)) !== 0) hamming += 1
      }
      if (hamming === 1) {
        triangleBivectors.push(buildUnitPlaneBivector(unitFacetTangents[a]!, unitFacetTangents[b]!))
      } else if (hamming === 2) {
        squareBivectors.push(buildUnitPlaneBivector(unitFacetTangents[a]!, unitFacetTangents[b]!))
      }
    }
  }

  // Verify exact 10x10 quadratic bivector isotropy tensor M_{IJ} = (1/N) sum_p B_p^I B_p^J = (1/10) delta_{IJ}
  let wb5PlaneIsotropyMaximumDeviation = 0
  for (const bivectors of [triangleBivectors, squareBivectors]) {
    const inverseCount = 1 / bivectors.length
    for (let i = 0; i < 10; i += 1) {
      for (let j = 0; j < 10; j += 1) {
        let sum = 0
        for (const bivector of bivectors) sum += bivector[i]! * bivector[j]!
        const target = i === j ? 0.1 : 0
        const deviation = Math.abs(sum * inverseCount - target)
        if (deviation > wb5PlaneIsotropyMaximumDeviation) {
          wb5PlaneIsotropyMaximumDeviation = deviation
        }
      }
    }
  }

  // Evaluate small-curvature SU(2) Wilson action per cell for an arbitrary non-coordinate field F_{mu nu}
  const fieldScale = 1e-4
  const fieldTenComponents = [0.71, -0.37, 0.53, -0.19, 0.43, -0.61, 0.29, -0.47, 0.31, -0.23]
  let fieldNormSquared = 0
  for (const value of fieldTenComponents) fieldNormSquared += value * value
  const targetContinuumAction =
    (idealOrthoplexVolume5ExactFormula / (2 * PHYSICAL_UNIFICATION_G5_SQUARED)) *
    fieldScale *
    fieldScale *
    fieldNormSquared

  const probeLatticeAction = (
    bivectors: readonly Float64Array[],
    sharingDivisor: number,
    plaquetteArea: number,
    hodgeStar: number,
  ): number => {
    const betaLattice = (4 * hodgeStar) / PHYSICAL_UNIFICATION_G5_SQUARED // SU(2): 2 N_c = 4
    let sum = 0
    for (const bivector of bivectors) {
      let flux = 0
      for (let i = 0; i < 10; i += 1) flux += bivector[i]! * fieldTenComponents[i]!
      const angle = 0.5 * fieldScale * plaquetteArea * flux
      // For U_p = exp(i (phi / 2) sigma_3), 1 - (1/2) Re Tr U_p = 1 - cos(phi / 2) = 2 sin^2(phi / 4)
      const sinHalf = Math.sin(0.5 * angle)
      sum += (2 * sinHalf * sinHalf) / sharingDivisor
    }
    return betaLattice * sum
  }

  const probeTriangleAction = probeLatticeAction(
    triangleBivectors,
    3,
    triangleHyperbolicArea,
    hodgeStarVolumeMatchedTriangle,
  )
  const probeSquareAction = probeLatticeAction(
    squareBivectors,
    4,
    octahedralSquareHyperbolicArea,
    hodgeStarVolumeMatchedOctahedralSquare,
  )
  const continuumActionProbeRelativeErrorTriangle =
    Math.abs(probeTriangleAction - targetContinuumAction) / targetContinuumAction
  const continuumActionProbeRelativeErrorSquare =
    Math.abs(probeSquareAction - targetContinuumAction) / targetContinuumAction

  const su3PhysicalBetaThreeCycleAdSUnits =
    (6 * hodgeStarVolumeMatchedTriangle) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su3PhysicalBetaThreeCycleCellStepUnits =
    (6 * (hodgeStarVolumeMatchedTriangle / cellCenterDistance)) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su3PhysicalBetaThreeCycleNaiveDecAdSUnits =
    (6 * hodgeStarNaiveDecRatioTriangle) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su3PhysicalBetaThreeCycleEuclideanChordAdSUnits =
    (6 * hodgeStarEuclideanChordTriangle) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su2PhysicalBetaThreeCycleAdSUnits =
    (4 * hodgeStarVolumeMatchedTriangle) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su3PhysicalBetaFourCycleAdSUnits =
    (6 * hodgeStarVolumeMatchedOctahedralSquare) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su2PhysicalBetaFourCycleAdSUnits =
    (4 * hodgeStarVolumeMatchedOctahedralSquare) / PHYSICAL_UNIFICATION_G5_SQUARED
  const su3CriticalG5SquaredThreeCycleV4 =
    (6 * hodgeStarVolumeMatchedTriangle) / REFERENCE_SU3_V4_THREE_CYCLE_CRITICAL_BETA

  return {
    goldenRatioPhi,
    cellInradius,
    cellCenterDistance,
    coshCellCenterDistanceExact,
    coshCellCenterDistanceError: Math.max(coshCellCenterDistanceError, gramDistanceCheckError),
    exteriorNormalAngleRadians,
    interiorDihedralAngleRadians,
    triangleInteriorCosineExact,
    triangleHyperbolicArea,
    triangleEuclideanChordArea,
    octahedralSquareInteriorCosineExact,
    octahedralSquareHyperbolicArea,
    primalIdealRidgeVolume3,
    idealOrthoplexVolume5ExactFormula,
    idealOrthoplexVolume5Quadrature,
    idealOrthoplexVolume5RelativeError,
    trianglesPerCell,
    octahedralSquaresPerCell,
    hodgeStarVolumeMatchedTriangle,
    hodgeStarNaiveDecRatioTriangle,
    hyperbolicCurvatureWedgeDefectRatio,
    hodgeStarEuclideanChordTriangle,
    hodgeStarVolumeMatchedOctahedralSquare,
    hodgeStarRatioTriangleOverSquare,
    continuumActionProbeRelativeErrorTriangle,
    continuumActionProbeRelativeErrorSquare,
    wb5PlaneIsotropyMaximumDeviation,
    physicalG5Squared: PHYSICAL_UNIFICATION_G5_SQUARED,
    su3PhysicalBetaThreeCycleAdSUnits,
    su3PhysicalBetaThreeCycleCellStepUnits,
    su3PhysicalBetaThreeCycleNaiveDecAdSUnits,
    su3PhysicalBetaThreeCycleEuclideanChordAdSUnits,
    su2PhysicalBetaThreeCycleAdSUnits,
    su3PhysicalBetaFourCycleAdSUnits,
    su2PhysicalBetaFourCycleAdSUnits,
    su3CriticalG5SquaredThreeCycleV4,
  }
}

export interface TriangularWilsonLoopSet {
  readonly oneTriangleLoops: readonly ClosedLoopSpecification[]
  readonly twoTriangleDiamondLoops: readonly ClosedLoopSpecification[]
  readonly fourTrianglePatchLoops: readonly ClosedLoopSpecification[]
}

function extractTriangularWilsonLoopSet(
  linkCount: number,
  linkEndpoints: readonly (readonly [number, number])[],
  triangles: readonly (readonly [number, number, number])[],
  maximumLoopsPerKind: number,
): TriangularWilsonLoopSet {
  const edgeMap = new Map<string, number>()
  const adjacency: Set<number>[] = []
  for (let e = 0; e < linkCount; e += 1) {
    const [u, v] = linkEndpoints[e]!
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    edgeMap.set(`${a},${b}`, e)
    while (adjacency.length <= b) adjacency.push(new Set<number>())
    adjacency[a]!.add(b)
    adjacency[b]!.add(a)
  }
  const encodeDirectedStep = (u: number, v: number): number => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const e = edgeMap.get(`${a},${b}`)!
    const [startVertex] = linkEndpoints[e]!
    return e * 2 + (startVertex === u ? 0 : 1)
  }

  const edgeToTriangles = new Map<string, (readonly [number, number, number])[]>()
  for (const triangle of triangles) {
    const [a, b, c] = triangle
    for (const [u, v] of [
      [a, b],
      [a, c],
      [b, c],
    ] as [number, number][]) {
      const key = `${Math.min(u, v)},${Math.max(u, v)}`
      if (!edgeToTriangles.has(key)) edgeToTriangles.set(key, [])
      edgeToTriangles.get(key)!.push(triangle)
    }
  }

  const oneTriangleLoops: ClosedLoopSpecification[] = []
  for (let i = 0; i < triangles.length && oneTriangleLoops.length < maximumLoopsPerKind; i += 1) {
    const [a, b, c] = triangles[i]!
    oneTriangleLoops.push({
      encodedLinks: Int32Array.from([
        encodeDirectedStep(a, b),
        encodeDirectedStep(b, c),
        encodeDirectedStep(c, a),
      ]),
    })
  }

  const twoTriangleDiamondLoops: ClosedLoopSpecification[] = []
  const seenDiamonds = new Set<string>()
  for (const [edgeKey, incidentTriangles] of edgeToTriangles) {
    if (twoTriangleDiamondLoops.length >= maximumLoopsPerKind) break
    const [a, b] = edgeKey.split(',').map(Number) as [number, number]
    for (
      let i = 0;
      i < incidentTriangles.length && twoTriangleDiamondLoops.length < maximumLoopsPerKind;
      i += 1
    ) {
      for (
        let j = i + 1;
        j < incidentTriangles.length && twoTriangleDiamondLoops.length < maximumLoopsPerKind;
        j += 1
      ) {
        const c = incidentTriangles[i]!.find((x) => x !== a && x !== b)!
        const d = incidentTriangles[j]!.find((x) => x !== a && x !== b)!
        if (c === d || adjacency[c]!.has(d)) continue
        const key = [a, b, c, d].sort((x, y) => x - y).join(',')
        if (seenDiamonds.has(key)) continue
        seenDiamonds.add(key)
        twoTriangleDiamondLoops.push({
          encodedLinks: Int32Array.from([
            encodeDirectedStep(a, c),
            encodeDirectedStep(c, b),
            encodeDirectedStep(b, d),
            encodeDirectedStep(d, a),
          ]),
        })
      }
    }
  }

  const fourTrianglePatchLoops: ClosedLoopSpecification[] = []
  const seenPatches = new Set<string>()
  for (const [a, b, c] of triangles) {
    if (fourTrianglePatchLoops.length >= maximumLoopsPerKind) break
    const abNeighbors = edgeToTriangles
      .get(`${Math.min(a, b)},${Math.max(a, b)}`)!
      .filter((t) => t[0] !== a || t[1] !== b || t[2] !== c)
    const bcNeighbors = edgeToTriangles
      .get(`${Math.min(b, c)},${Math.max(b, c)}`)!
      .filter((t) => t[0] !== a || t[1] !== b || t[2] !== c)
    const acNeighbors = edgeToTriangles
      .get(`${Math.min(a, c)},${Math.max(a, c)}`)!
      .filter((t) => t[0] !== a || t[1] !== b || t[2] !== c)
    if (abNeighbors.length === 0 || bcNeighbors.length === 0 || acNeighbors.length === 0) continue
    const d = abNeighbors[0]!.find((x) => x !== a && x !== b)!
    const e = bcNeighbors[0]!.find((x) => x !== b && x !== c)!
    const f = acNeighbors[0]!.find((x) => x !== a && x !== c)!
    if (new Set([a, b, c, d, e, f]).size !== 6) continue
    const key = [a, b, c, d, e, f].sort((x, y) => x - y).join(',')
    if (seenPatches.has(key)) continue
    seenPatches.add(key)
    fourTrianglePatchLoops.push({
      encodedLinks: Int32Array.from([
        encodeDirectedStep(a, d),
        encodeDirectedStep(d, b),
        encodeDirectedStep(b, e),
        encodeDirectedStep(e, c),
        encodeDirectedStep(c, f),
        encodeDirectedStep(f, a),
      ]),
    })
  }

  return { oneTriangleLoops, twoTriangleDiamondLoops, fourTrianglePatchLoops }
}

export interface ClosedOrthoplexQuotientSuite {
  readonly label: string
  readonly cellCount: number
  readonly linkCount: number
  readonly threeCycleCount: number
  readonly fourCycleCount: number
  readonly degenerateFourCycleCount: number
  readonly threeCycleComplex: GaugeTwoComplex
  readonly fourCycleComplex: GaugeTwoComplex
  readonly combinedThreePlusFourComplex: GaugeTwoComplex
  readonly wilsonLoopSet: TriangularWilsonLoopSet
}

export function buildClosedOrthoplexQuotientSuite(
  context: OrthoplexCoxeterContext,
  mode: 'Q2' | 'V4',
): ClosedOrthoplexQuotientSuite {
  const modulus = mode === 'Q2' ? 2 : 4
  const modulusBig = BigInt(modulus)
  const bitMask = modulus - 1

  const reduceMatrix = (matrix: BigMatrix6): Int32Array => {
    const flat = new Int32Array(36)
    for (let i = 0; i < 6; i += 1) {
      for (let j = 0; j < 6; j += 1) {
        flat[i * 6 + j] = Number(((matrix[i]![j]! % modulusBig) + modulusBig) % modulusBig)
      }
    }
    return flat
  }

  const generatorsMod = context.simpleGenerators.map(reduceMatrix)
  const facetReflectionsMod = context.baseFacetReflections.map(reduceMatrix)
  const centerMod = BASE_CELL_CENTER.map((value) =>
    Number(((value % modulusBig) + modulusBig) % modulusBig),
  )
  const idealVerticesMod2 = context.baseIdealVertices.map((vertex) =>
    vertex.map((value) => Number(((value % 2n) + 2n) % 2n)),
  )

  const multiplyMatricesMod = (left: Int32Array, right: Int32Array): Int32Array => {
    const output = new Int32Array(36)
    for (let i = 0; i < 6; i += 1) {
      for (let j = 0; j < 6; j += 1) {
        let sum = 0
        for (let k = 0; k < 6; k += 1) sum += left[i * 6 + k]! * right[k * 6 + j]!
        output[i * 6 + j] = sum & bitMask
      }
    }
    return output
  }

  const transformVectorMod = (matrix: Int32Array, vector: readonly number[]): string => {
    let text = ''
    for (let i = 0; i < 6; i += 1) {
      let accumulator = 0
      for (let j = 0; j < 6; j += 1) accumulator += matrix[i * 6 + j]! * vector[j]!
      text += (mode === 'Q2' ? '' : i === 0 ? '' : ',') + (accumulator & bitMask)
    }
    return text
  }

  const quotientKey = (matrix: Int32Array): string =>
    mode === 'Q2'
      ? `${transformVectorMod(matrix, centerMod)}|${idealVerticesMod2
          .map((vertex) => transformVectorMod(matrix, vertex))
          .sort()
          .join(',')}`
      : transformVectorMod(matrix, centerMod)

  const identity = new Int32Array(36)
  for (let i = 0; i < 6; i += 1) identity[i * 7] = 1
  const representativeIndex = new Map<string, number>([[quotientKey(identity), 0]])
  const representatives: Int32Array[] = [identity]
  for (let head = 0; head < representatives.length; head += 1) {
    for (let k = 0; k < 6; k += 1) {
      const candidate = multiplyMatricesMod(generatorsMod[k]!, representatives[head]!)
      const key = quotientKey(candidate)
      if (!representativeIndex.has(key)) {
        representativeIndex.set(key, representatives.length)
        representatives.push(candidate)
      }
    }
  }

  const edgeMap = new Map<string, number>()
  const linkEndpoints: [number, number][] = []
  const getEdge = (u: number, v: number): readonly [number, 1 | -1] => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    const key = `${a},${b}`
    let edgeIdentifier = edgeMap.get(key)
    if (edgeIdentifier === undefined) {
      edgeIdentifier = edgeMap.size
      edgeMap.set(key, edgeIdentifier)
      linkEndpoints.push([a, b])
    }
    return [edgeIdentifier, u < v ? 1 : -1]
  }

  const seenTriangles = new Set<string>()
  const triangles: [number, number, number][] = []
  const threeCyclePlaquettes: PlaquetteSpecification[] = []

  const seenSquares = new Set<string>()
  const fourCyclePlaquettes: PlaquetteSpecification[] = []
  let degenerateFourCycleCount = 0

  for (let i = 0; i < representatives.length; i += 1) {
    const representative = representatives[i]!
    const neighbors = facetReflectionsMod.map(
      (reflection) => representativeIndex.get(quotientKey(multiplyMatricesMod(representative, reflection)))!,
    )

    for (const [a, b] of context.ridgeTrianglePairs) {
      const sorted = [i, neighbors[a]!, neighbors[b]!].sort((x, y) => x - y) as [
        number,
        number,
        number,
      ]
      const triangleKey = `${sorted[0]},${sorted[1]},${sorted[2]}`
      if (!seenTriangles.has(triangleKey)) {
        seenTriangles.add(triangleKey)
        triangles.push(sorted)
        const e0 = getEdge(sorted[0], sorted[1])
        const e1 = getEdge(sorted[1], sorted[2])
        const e2 = getEdge(sorted[2], sorted[0])
        threeCyclePlaquettes.push({
          links: [e0[0], e1[0], e2[0]],
          directions: [e0[1], e1[1], e2[1]],
          kind: 0,
        })
      }
    }

    for (const [a, b] of context.octahedralFourCyclePairs) {
      const u = i
      const v = neighbors[a]!
      const x = neighbors[b]!
      const w = representativeIndex.get(
        quotientKey(
          multiplyMatricesMod(
            multiplyMatricesMod(representative, facetReflectionsMod[a]!),
            facetReflectionsMod[b]!,
          ),
        ),
      )!
      if (new Set([u, v, w, x]).size !== 4) {
        degenerateFourCycleCount += 1
        continue
      }
      const cycle = [u, v, w, x]
      const minimumVertex = Math.min(u, v, w, x)
      const position = cycle.indexOf(minimumVertex)
      const forward = [
        cycle[position]!,
        cycle[(position + 1) & 3]!,
        cycle[(position + 2) & 3]!,
        cycle[(position + 3) & 3]!,
      ]
      const reverse = [
        cycle[position]!,
        cycle[(position + 3) & 3]!,
        cycle[(position + 2) & 3]!,
        cycle[(position + 1) & 3]!,
      ]
      const canonicalKey = (forward[1]! < reverse[1]! ? forward : reverse).join(',')
      if (!seenSquares.has(canonicalKey)) {
        seenSquares.add(canonicalKey)
        const e0 = getEdge(u, v)
        const e1 = getEdge(v, w)
        const e2 = getEdge(w, x)
        const e3 = getEdge(x, u)
        fourCyclePlaquettes.push({
          links: [e0[0], e1[0], e2[0], e3[0]],
          directions: [e0[1], e1[1], e2[1], e3[1]],
          kind: 0,
        })
      }
    }
  }

  const combinedPlaquettes: PlaquetteSpecification[] = [
    ...threeCyclePlaquettes,
    ...fourCyclePlaquettes.map((plaquette) => ({
      links: plaquette.links,
      directions: plaquette.directions,
      kind: 1 as const,
    })),
  ]

  const label = mode === 'Q2' ? 'Q_2 (48 cells)' : 'V_4 (96 cells)'
  const threeCycleComplex = buildGaugeTwoComplex(
    `Closed {3,3,3,4,3} ${label} Triangular 3-Cycles`,
    representatives.length,
    linkEndpoints,
    threeCyclePlaquettes,
  )
  const fourCycleComplex = buildGaugeTwoComplex(
    `Closed {3,3,3,4,3} ${label} Octahedral 4-Cycles`,
    representatives.length,
    linkEndpoints,
    fourCyclePlaquettes,
  )
  const combinedThreePlusFourComplex = buildGaugeTwoComplex(
    `Closed {3,3,3,4,3} ${label} Combined 3+4-Cycles`,
    representatives.length,
    linkEndpoints,
    combinedPlaquettes,
  )

  return {
    label,
    cellCount: representatives.length,
    linkCount: linkEndpoints.length,
    threeCycleCount: threeCyclePlaquettes.length,
    fourCycleCount: fourCyclePlaquettes.length,
    degenerateFourCycleCount,
    threeCycleComplex,
    fourCycleComplex,
    combinedThreePlusFourComplex,
    wilsonLoopSet: extractTriangularWilsonLoopSet(linkEndpoints.length, linkEndpoints, triangles, 180),
  }
}

// =================================================================================================
// SECTION 4. FAIL-CLOSED MONTE CARLO ENGINE VERIFICATION & PHASE-DIAGRAM SCANNERS
// =================================================================================================

export interface EngineAuditReport {
  readonly bitReproducible: boolean
  readonly maximumBesselZScore: number
  readonly fundamentalAdjointCheckAtMinusOnePointSix: {
    readonly exactMean: number
    readonly sampledMean: number
    readonly zScore: number
  }
  readonly fundamentalAdjointCheckAtMinusTwoPointFour: {
    readonly exactMean: number
    readonly sampledMean: number
    readonly zScore: number
  }
  readonly threeCycleGaugeInvarianceActionError: number
  readonly fourCycleGaugeInvarianceActionError: number
  readonly threeCycleOverRelaxationActionDrift: number
  readonly fourCycleOverRelaxationActionDrift: number
  readonly threeCycleEquipartitionRatio: number
  readonly fourCycleEquipartitionRatio: number
}

function runSinglePlaquetteFundamentalAdjointCheck(
  betaFundamental: number,
  betaAdjoint: number,
  seed: number,
): { readonly exactMean: number; readonly sampledMean: number; readonly zScore: number } {
  const exactMean = evaluateExactSinglePlaquetteFundamentalAdjointMean(betaFundamental, betaAdjoint)
  const sequence = new DeterministicSequence(seed)
  let u0 = 1
  let u1 = 0
  let u2 = 0
  let u3 = 0
  const evaluateMinusAction = (x0: number): number =>
    betaFundamental * x0 + (betaAdjoint * (4 * x0 * x0 - 1)) / 3
  let current = evaluateMinusAction(u0)
  const effectiveScale = Math.max(1.0, Math.abs(betaFundamental) + Math.abs(betaAdjoint))
  const adaptiveWidth = Math.min(0.92, 1.8 / Math.sqrt(effectiveScale))

  const thermalization = 2500
  const sampleCount = 24000
  let sum = 0
  let sumSquared = 0
  for (let step = 0; step < thermalization + sampleCount; step += 1) {
    // Exact Z_2 center-flip proposal
    const flipped = evaluateMinusAction(-u0)
    if (flipped >= current || sequence.nextOpenUnit() < Math.exp(flipped - current)) {
      u0 = -u0
      u1 = -u1
      u2 = -u2
      u3 = -u3
      current = flipped
    }
    for (let hit = 0; hit < 4; hit += 1) {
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
      const proposed = evaluateMinusAction(n0)
      if (proposed >= current || sequence.nextOpenUnit() < Math.exp(proposed - current)) {
        const inverseNorm = 1 / Math.hypot(n0, n1, n2, n3)
        u0 = n0 * inverseNorm
        u1 = n1 * inverseNorm
        u2 = n2 * inverseNorm
        u3 = n3 * inverseNorm
        current = proposed
      }
    }
    if (step >= thermalization) {
      sum += u0
      sumSquared += u0 * u0
    }
  }
  const sampledMean = sum / sampleCount
  const standardError = Math.sqrt(
    (2.5 * Math.max(1e-12, sumSquared / sampleCount - sampledMean * sampledMean)) / sampleCount,
  )
  return {
    exactMean,
    sampledMean,
    zScore: Math.abs(sampledMean - exactMean) / standardError,
  }
}

function measureGaugeInvarianceAndOverRelaxation(
  complex: GaugeTwoComplex,
  beta: number,
  seed: number,
): { readonly gaugeActionError: number; readonly overRelaxationDrift: number } {
  const sequence = new DeterministicSequence(seed)
  const links = initializeSu2Links(complex, false, sequence)
  sweepSu2Wilson(complex, links, beta, beta, sequence, false)
  const before = measureSu2Plaquettes(complex, links, beta, beta)

  const overRelaxed = new Float64Array(links)
  sweepSu2Wilson(complex, overRelaxed, beta, beta, sequence, true)
  const afterOverRelaxation = measureSu2Plaquettes(complex, overRelaxed, beta, beta)

  const gaugeTransform = new Float64Array(complex.vertexCount * 4)
  for (let v = 0; v < complex.vertexCount; v += 1) {
    writeHaarRandomSu2(gaugeTransform, v * 4, sequence)
  }
  const gaugedLinks = new Float64Array(links.length)
  const temporary = new Float64Array(4)
  for (let e = 0; e < complex.linkCount; e += 1) {
    const [u, v] = complex.linkEndpoints[e]!
    const uOffset = u * 4
    const vOffset = v * 4
    const eOffset = e * 4
    multiplySu2Quaternions(
      gaugeTransform[uOffset]!,
      gaugeTransform[uOffset + 1]!,
      gaugeTransform[uOffset + 2]!,
      gaugeTransform[uOffset + 3]!,
      links[eOffset]!,
      links[eOffset + 1]!,
      links[eOffset + 2]!,
      links[eOffset + 3]!,
      temporary,
    )
    multiplySu2Quaternions(
      temporary[0]!,
      temporary[1]!,
      temporary[2]!,
      temporary[3]!,
      gaugeTransform[vOffset]!,
      -gaugeTransform[vOffset + 1]!,
      -gaugeTransform[vOffset + 2]!,
      -gaugeTransform[vOffset + 3]!,
      gaugedLinks,
      eOffset,
    )
  }
  const afterGauge = measureSu2Plaquettes(complex, gaugedLinks, beta, beta)
  return {
    gaugeActionError: Math.abs(afterGauge.totalWilsonAction - before.totalWilsonAction),
    overRelaxationDrift: Math.abs(afterOverRelaxation.totalWilsonAction - before.totalWilsonAction),
  }
}

export interface BoundaryCohomologySummary {
  readonly physicalLinkDegreesOfFreedom: number
  readonly boundaryRank: number
  readonly firstBettiNumber: number
}

export function computeBoundaryOperatorRankAndBettiOne(
  complex: GaugeTwoComplex,
): BoundaryCohomologySummary {
  // Exact sparse modular rank over F_P (P = 10^9 + 7) of the oriented plaquette boundary operator d_1:
  // rank(d_1) = (|E| - |V| + 1) - b_1(X; R) determines the exact number of non-flat quadratic gauge modes.
  const prime = 1000000007n
  const modularPower = (base: bigint, exponent: bigint): bigint => {
    let result = 1n
    let factor = base % prime
    let remaining = exponent
    while (remaining > 0n) {
      if ((remaining & 1n) === 1n) result = (result * factor) % prime
      factor = (factor * factor) % prime
      remaining >>= 1n
    }
    return result
  }

  const pivots = new Map<number, Map<number, bigint>>()
  for (let p = 0; p < complex.plaquetteCount; p += 1) {
    const row = new Map<number, bigint>()
    const start = complex.plaquetteOffsets[p]!
    const end = complex.plaquetteOffsets[p + 1]!
    for (let k = start; k < end; k += 1) {
      const encoded = complex.plaquetteLinks[k]!
      const edgeIndex = encoded >>> 1
      const sign = (encoded & 1) === 0 ? 1n : prime - 1n
      const updated = ((row.get(edgeIndex) ?? 0n) + sign) % prime
      if (updated === 0n) {
        row.delete(edgeIndex)
      } else {
        row.set(edgeIndex, updated)
      }
    }
    while (row.size > 0) {
      let leadingColumn = Infinity
      for (const column of row.keys()) {
        if (column < leadingColumn) leadingColumn = column
      }
      const pivotRow = pivots.get(leadingColumn)
      if (!pivotRow) {
        const inverseLead = modularPower(row.get(leadingColumn)!, prime - 2n)
        for (const [column, value] of row.entries()) {
          row.set(column, (value * inverseLead) % prime)
        }
        pivots.set(leadingColumn, row)
        break
      }
      const factor = row.get(leadingColumn)!
      for (const [column, value] of pivotRow.entries()) {
        const nextValue = ((row.get(column) ?? 0n) - ((factor * value) % prime) + prime) % prime
        if (nextValue === 0n) {
          row.delete(column)
        } else {
          row.set(column, nextValue)
        }
      }
    }
  }

  const physicalLinkDegreesOfFreedom = Math.max(1, complex.linkCount - complex.vertexCount + 1)
  const boundaryRank = pivots.size
  return {
    physicalLinkDegreesOfFreedom,
    boundaryRank,
    firstBettiNumber: physicalLinkDegreesOfFreedom - boundaryRank,
  }
}

function measureWeakCouplingEquipartition(
  complex: GaugeTwoComplex,
  cohomology: BoundaryCohomologySummary,
  beta: number,
  seed: number,
): number {
  const sequence = new DeterministicSequence(seed)
  const links = initializeSu2Links(complex, true, sequence)
  for (let sweep = 0; sweep < 25; sweep += 1) {
    sweepSu2Wilson(complex, links, beta, beta, sequence, false)
    sweepSu2Wilson(complex, links, beta, beta, sequence, true)
  }
  let oneMinusPlaquetteSum = 0
  const measurementSweeps = 32
  for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
    sweepSu2Wilson(complex, links, beta, beta, sequence, false)
    sweepSu2Wilson(complex, links, beta, beta, sequence, true)
    oneMinusPlaquetteSum += 1 - measureSu2Plaquettes(complex, links, beta, beta).meanKindZero
  }
  // Exact cohomology-corrected SU(2) weak-coupling equipartition:
  // <S> = (3/2) * rank(d_1) = (3/2) * (|E| - |V| + 1 - b_1)  =>  <1 - P> = 3 * rank(d_1) / (2 * beta * |F|).
  const expectedOneMinusPlaquette = (3 * cohomology.boundaryRank) / (2 * beta * complex.plaquetteCount)
  return oneMinusPlaquetteSum / measurementSweeps / expectedOneMinusPlaquette
}

export function runEngineAudit(
  q2Suite: ClosedOrthoplexQuotientSuite,
  q2ThreeCycleCohomology: BoundaryCohomologySummary,
  q2FourCycleCohomology: BoundaryCohomologySummary,
): EngineAuditReport {
  const besselSequence = new DeterministicSequence(0x41544c41)
  let maximumBesselZScore = 0
  for (const alpha of [0.5, 1.5, 4.0]) {
    const exactMean = evaluateExactBesselRatioI2OverI1(alpha)
    const sampleCount = 20000
    let sum = 0
    let sumSquared = 0
    for (let i = 0; i < sampleCount; i += 1) {
      const value = sampleSu2HeatbathX0(alpha, besselSequence)
      sum += value
      sumSquared += value * value
    }
    const mean = sum / sampleCount
    const standardError = Math.sqrt(
      Math.max(1e-12, (sumSquared / sampleCount - mean * mean) / sampleCount),
    )
    const zScore = Math.abs(mean - exactMean) / standardError
    if (zScore > maximumBesselZScore) maximumBesselZScore = zScore
  }

  const fundamentalAdjointCheckAtMinusOnePointSix = runSinglePlaquetteFundamentalAdjointCheck(
    4.8,
    -1.6,
    0x1601,
  )
  const fundamentalAdjointCheckAtMinusTwoPointFour = runSinglePlaquetteFundamentalAdjointCheck(
    6.4,
    -2.4,
    0x2401,
  )

  const threeCycleChecks = measureGaugeInvarianceAndOverRelaxation(
    q2Suite.threeCycleComplex,
    2.8,
    31415,
  )
  const fourCycleChecks = measureGaugeInvarianceAndOverRelaxation(
    q2Suite.fourCycleComplex,
    1.5,
    27182,
  )

  const threeCycleEquipartitionRatio = measureWeakCouplingEquipartition(
    q2Suite.threeCycleComplex,
    q2ThreeCycleCohomology,
    22.0,
    40404,
  )
  const fourCycleEquipartitionRatio = measureWeakCouplingEquipartition(
    q2Suite.fourCycleComplex,
    q2FourCycleCohomology,
    22.0,
    50505,
  )

  const runA = initializeSu2Links(q2Suite.fourCycleComplex, false, new DeterministicSequence(7001))
  sweepSu2Wilson(q2Suite.fourCycleComplex, runA, 1.5, 1.5, new DeterministicSequence(7002), false)
  const runB = initializeSu2Links(q2Suite.fourCycleComplex, false, new DeterministicSequence(7001))
  sweepSu2Wilson(q2Suite.fourCycleComplex, runB, 1.5, 1.5, new DeterministicSequence(7002), false)
  let bitReproducible = true
  for (let i = 0; i < runA.length; i += 1) {
    if (runA[i] !== runB[i]) {
      bitReproducible = false
      break
    }
  }

  return {
    bitReproducible,
    maximumBesselZScore,
    fundamentalAdjointCheckAtMinusOnePointSix,
    fundamentalAdjointCheckAtMinusTwoPointFour,
    threeCycleGaugeInvarianceActionError: threeCycleChecks.gaugeActionError,
    fourCycleGaugeInvarianceActionError: fourCycleChecks.gaugeActionError,
    threeCycleOverRelaxationActionDrift: threeCycleChecks.overRelaxationDrift,
    fourCycleOverRelaxationActionDrift: fourCycleChecks.overRelaxationDrift,
    threeCycleEquipartitionRatio,
    fourCycleEquipartitionRatio,
  }
}

export interface PlaquetteHysteresisRow {
  readonly betaKindZero: number
  readonly betaKindOne: number
  readonly coldPlaquette: number
  readonly hotPlaquette: number
  readonly hysteresisGap: number
  readonly coldSusceptibility: number
  readonly hotSusceptibility: number
  readonly coldCreutzRatio: number | null
  readonly hotCreutzRatio: number | null
}

function runWilsonActionHysteresisScan(
  complex: GaugeTwoComplex,
  loopSet: TriangularWilsonLoopSet,
  couplingPairs: readonly (readonly [number, number])[],
  thermalizationSweeps: number,
  measurementSweeps: number,
  baseSeed: number,
): PlaquetteHysteresisRow[] {
  const rows: PlaquetteHysteresisRow[] = []
  for (let pointIndex = 0; pointIndex < couplingPairs.length; pointIndex += 1) {
    const [betaKindZero, betaKindOne] = couplingPairs[pointIndex]!
    const runBranch = (coldStart: boolean, seed: number) => {
      const sequence = new DeterministicSequence(seed)
      const links = initializeSu2Links(complex, coldStart, sequence)
      for (let sweep = 0; sweep < thermalizationSweeps; sweep += 1) {
        sweepSu2Wilson(complex, links, betaKindZero, betaKindOne, sequence, false)
        sweepSu2Wilson(complex, links, betaKindZero, betaKindOne, sequence, true)
      }
      let sum = 0
      let sumSquared = 0
      let wilsonOneSum = 0
      let wilsonFourSum = 0
      let wilsonSampleCount = 0
      for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
        sweepSu2Wilson(complex, links, betaKindZero, betaKindOne, sequence, false)
        sweepSu2Wilson(complex, links, betaKindZero, betaKindOne, sequence, true)
        const snapshot = measureSu2Plaquettes(complex, links, betaKindZero, betaKindOne)
        const observable =
          complex.kindOnePlaquetteCount > 0 && betaKindOne > 0
            ? snapshot.meanCombined
            : snapshot.meanKindZero
        sum += observable
        sumSquared += observable * observable
        if ((sweep & 3) === 0) {
          wilsonOneSum += measureSu2Loops(loopSet.oneTriangleLoops, links)
          wilsonFourSum += measureSu2Loops(loopSet.fourTrianglePatchLoops, links)
          wilsonSampleCount += 1
        }
      }
      const mean = sum / measurementSweeps
      const plaquetteDenominator =
        complex.kindOnePlaquetteCount > 0 && betaKindOne > 0
          ? complex.plaquetteCount
          : complex.kindZeroPlaquetteCount
      const susceptibility =
        plaquetteDenominator * Math.max(0, sumSquared / measurementSweeps - mean * mean)
      const wilsonOne = wilsonOneSum / Math.max(1, wilsonSampleCount)
      const wilsonFour = wilsonFourSum / Math.max(1, wilsonSampleCount)
      const creutzRatio =
        wilsonOne > 0.01 && wilsonFour > 0.003
          ? -0.5 * Math.log(wilsonFour / (wilsonOne * wilsonOne))
          : null
      return { mean, susceptibility, creutzRatio }
    }
    const cold = runBranch(true, baseSeed + pointIndex * 37 + 1)
    const hot = runBranch(false, baseSeed + pointIndex * 37 + 8001)
    rows.push({
      betaKindZero,
      betaKindOne,
      coldPlaquette: cold.mean,
      hotPlaquette: hot.mean,
      hysteresisGap: cold.mean - hot.mean,
      coldSusceptibility: cold.susceptibility,
      hotSusceptibility: hot.susceptibility,
      coldCreutzRatio: cold.creutzRatio,
      hotCreutzRatio: hot.creutzRatio,
    })
  }
  return rows
}

export interface FundamentalAdjointPoint {
  readonly betaFundamental: number
  readonly betaAdjoint: number
  readonly effectiveContinuumBeta: number
  readonly coldPlaquette: number
  readonly hotPlaquette: number
  readonly hysteresisGap: number
  readonly coldAdjointPlaquette: number
  readonly hotAdjointPlaquette: number
  readonly coldSusceptibility: number
  readonly hotSusceptibility: number
  readonly coldWilsonOne: number
  readonly coldWilsonTwo: number
  readonly coldWilsonFour: number
  readonly coldCreutzRatio: number | null
  readonly hotCreutzRatio: number | null
}

export interface FundamentalAdjointSlice {
  readonly betaAdjoint: number
  readonly peakHysteresisGap: number
  readonly peakBetaFundamental: number
  readonly peakEffectiveContinuumBeta: number
  readonly peakSusceptibility: number
  readonly rows: readonly FundamentalAdjointPoint[]
}

export interface MetastabilityTrajectoryProbe {
  readonly betaAdjoint: number
  readonly betaFundamental: number
  readonly effectiveContinuumBeta: number
  readonly checkpoints: readonly {
    readonly sweepCount: number
    readonly coldPlaquette: number
    readonly hotPlaquette: number
    readonly hysteresisGap: number
  }[]
}

function runFundamentalAdjointSlice(
  complex: GaugeTwoComplex,
  loopSet: TriangularWilsonLoopSet,
  betaAdjoint: number,
  betaFundamentalList: readonly number[],
  thermalizationSweeps: number,
  measurementSweeps: number,
  baseSeed: number,
): FundamentalAdjointSlice {
  const rows: FundamentalAdjointPoint[] = []
  let peakHysteresisGap = -Infinity
  let peakBetaFundamental = betaFundamentalList[0]!
  let peakEffectiveContinuumBeta = 0
  let peakSusceptibility = 0

  for (let i = 0; i < betaFundamentalList.length; i += 1) {
    const betaFundamental = betaFundamentalList[i]!
    const effectiveContinuumBeta = betaFundamental + (8 * betaAdjoint) / 3

    const runBranch = (coldStart: boolean, seed: number) => {
      const sequence = new DeterministicSequence(seed)
      const links = initializeSu2Links(complex, coldStart, sequence)
      for (let sweep = 0; sweep < thermalizationSweeps; sweep += 1) {
        sweepSu2FundamentalAdjointErgodic(complex, links, betaFundamental, betaAdjoint, 4, sequence)
      }
      let sum = 0
      let sumSquared = 0
      let adjointSum = 0
      let wilsonOneSum = 0
      let wilsonTwoSum = 0
      let wilsonFourSum = 0
      let wilsonSamples = 0
      for (let sweep = 0; sweep < measurementSweeps; sweep += 1) {
        sweepSu2FundamentalAdjointErgodic(complex, links, betaFundamental, betaAdjoint, 4, sequence)
        const snapshot = measureSu2Plaquettes(complex, links, betaFundamental, betaFundamental)
        sum += snapshot.meanKindZero
        sumSquared += snapshot.meanKindZero * snapshot.meanKindZero
        adjointSum += snapshot.meanAdjointKindZero
        if ((sweep & 3) === 0) {
          wilsonOneSum += measureSu2Loops(loopSet.oneTriangleLoops, links)
          wilsonTwoSum += measureSu2Loops(loopSet.twoTriangleDiamondLoops, links)
          wilsonFourSum += measureSu2Loops(loopSet.fourTrianglePatchLoops, links)
          wilsonSamples += 1
        }
      }
      const mean = sum / measurementSweeps
      const susceptibility =
        complex.kindZeroPlaquetteCount * Math.max(0, sumSquared / measurementSweeps - mean * mean)
      const wilsonOne = wilsonOneSum / Math.max(1, wilsonSamples)
      const wilsonTwo = wilsonTwoSum / Math.max(1, wilsonSamples)
      const wilsonFour = wilsonFourSum / Math.max(1, wilsonSamples)
      const creutzRatio =
        wilsonOne > 0.01 && wilsonFour > 0.003
          ? -0.5 * Math.log(wilsonFour / (wilsonOne * wilsonOne))
          : null
      return {
        mean,
        adjointMean: adjointSum / measurementSweeps,
        susceptibility,
        wilsonOne,
        wilsonTwo,
        wilsonFour,
        creutzRatio,
      }
    }

    const cold = runBranch(true, baseSeed + i * 43 + 1)
    const hot = runBranch(false, baseSeed + i * 43 + 9001)
    const hysteresisGap = cold.mean - hot.mean
    if (hysteresisGap > peakHysteresisGap) {
      peakHysteresisGap = hysteresisGap
      peakBetaFundamental = betaFundamental
      peakEffectiveContinuumBeta = effectiveContinuumBeta
    }
    const localMaximumSusceptibility = Math.max(cold.susceptibility, hot.susceptibility)
    if (localMaximumSusceptibility > peakSusceptibility) {
      peakSusceptibility = localMaximumSusceptibility
    }

    rows.push({
      betaFundamental,
      betaAdjoint,
      effectiveContinuumBeta,
      coldPlaquette: cold.mean,
      hotPlaquette: hot.mean,
      hysteresisGap,
      coldAdjointPlaquette: cold.adjointMean,
      hotAdjointPlaquette: hot.adjointMean,
      coldSusceptibility: cold.susceptibility,
      hotSusceptibility: hot.susceptibility,
      coldWilsonOne: cold.wilsonOne,
      coldWilsonTwo: cold.wilsonTwo,
      coldWilsonFour: cold.wilsonFour,
      coldCreutzRatio: cold.creutzRatio,
      hotCreutzRatio: hot.creutzRatio,
    })
  }

  return {
    betaAdjoint,
    peakHysteresisGap,
    peakBetaFundamental,
    peakEffectiveContinuumBeta,
    peakSusceptibility,
    rows,
  }
}

function runMetastabilityPersistenceProbe(
  complex: GaugeTwoComplex,
  betaAdjoint: number,
  betaFundamental: number,
  seed: number,
): MetastabilityTrajectoryProbe {
  const coldSequence = new DeterministicSequence(seed + 1)
  const hotSequence = new DeterministicSequence(seed + 10001)
  const coldLinks = initializeSu2Links(complex, true, coldSequence)
  const hotLinks = initializeSu2Links(complex, false, hotSequence)
  const checkpointSweeps = new Set<number>([40, 80, 160, 240, 320])
  const checkpoints: {
    sweepCount: number
    coldPlaquette: number
    hotPlaquette: number
    hysteresisGap: number
  }[] = []

  for (let sweep = 1; sweep <= 320; sweep += 1) {
    sweepSu2FundamentalAdjointErgodic(complex, coldLinks, betaFundamental, betaAdjoint, 4, coldSequence)
    sweepSu2FundamentalAdjointErgodic(complex, hotLinks, betaFundamental, betaAdjoint, 4, hotSequence)
    if (checkpointSweeps.has(sweep)) {
      const coldPlaquette = measureSu2Plaquettes(
        complex,
        coldLinks,
        betaFundamental,
        betaFundamental,
      ).meanKindZero
      const hotPlaquette = measureSu2Plaquettes(
        complex,
        hotLinks,
        betaFundamental,
        betaFundamental,
      ).meanKindZero
      checkpoints.push({
        sweepCount: sweep,
        coldPlaquette,
        hotPlaquette,
        hysteresisGap: coldPlaquette - hotPlaquette,
      })
    }
  }

  return {
    betaAdjoint,
    betaFundamental,
    effectiveContinuumBeta: betaFundamental + (8 * betaAdjoint) / 3,
    checkpoints,
  }
}

// =================================================================================================
// SECTION 5. FOLIATION-FREE GAMMA < O^+(3, 1; Z) COVARIANT 1-LOOP SELF-ENERGY VS O_h x Z_t & W(F_4)
// =================================================================================================

type BigVector4 = readonly [bigint, bigint, bigint, bigint]
type BigMatrix4 = readonly [BigVector4, BigVector4, BigVector4, BigVector4]

const INTEGER_BOOST_XY_GAMMA3: BigMatrix4 = [
  [3n, 2n, 2n, 0n],
  [2n, 2n, 1n, 0n],
  [2n, 1n, 2n, 0n],
  [0n, 0n, 0n, 1n],
]

const INTEGER_BOOST_YZ_GAMMA3: BigMatrix4 = [
  [3n, 0n, 2n, 2n],
  [0n, 1n, 0n, 0n],
  [2n, 0n, 2n, 1n],
  [2n, 0n, 1n, 2n],
]

const INTEGER_BOOST_ZX_GAMMA3: BigMatrix4 = [
  [3n, 2n, 0n, 2n],
  [2n, 2n, 0n, 1n],
  [0n, 0n, 1n, 0n],
  [2n, 1n, 0n, 2n],
]

const INTEGER_BOOST_111_GAMMA7: BigMatrix4 = [
  [7n, 4n, 4n, 4n],
  [4n, 3n, 2n, 2n],
  [4n, 2n, 3n, 2n],
  [4n, 2n, 2n, 3n],
]

function applyBigMatrix4(matrix: BigMatrix4, vector: BigVector4): BigVector4 {
  const out: bigint[] = [0n, 0n, 0n, 0n]
  for (let i = 0; i < 4; i += 1) {
    const row = matrix[i]!
    out[i] = row[0] * vector[0] + row[1] * vector[1] + row[2] * vector[2] + row[3] * vector[3]
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!]
}

function minkowskiIntervalBig(vector: BigVector4): bigint {
  return (
    vector[0] * vector[0] - vector[1] * vector[1] - vector[2] * vector[2] - vector[3] * vector[3]
  )
}

interface LatticeKineticDerivatives {
  readonly value: number
  readonly first: readonly [number, number, number, number]
  readonly second: readonly [number, number, number, number]
}

function evaluateFixedClockKineticOhZt(
  k0: number,
  k1: number,
  k2: number,
  k3: number,
): LatticeKineticDerivatives {
  // K(k) = 2(1 - cos k0) + (1 - cos k1 cos k2) + (1 - cos k2 cos k3) + (1 - cos k3 cos k1)
  // Tree-level expansion: K(k) = k0^2 + k1^2 + k2^2 + k3^2 + O(k^4) (exact tree-level c = 1).
  const c0 = Math.cos(k0)
  const s0 = Math.sin(k0)
  const c1 = Math.cos(k1)
  const s1 = Math.sin(k1)
  const c2 = Math.cos(k2)
  const s2 = Math.sin(k2)
  const c3 = Math.cos(k3)
  const s3 = Math.sin(k3)
  return {
    value: 2 * (1 - c0) + (1 - c1 * c2) + (1 - c2 * c3) + (1 - c3 * c1),
    first: [2 * s0, s1 * (c2 + c3), s2 * (c1 + c3), s3 * (c1 + c2)],
    second: [2 * c0, c1 * (c2 + c3), c2 * (c1 + c3), c3 * (c1 + c2)],
  }
}

function evaluateFixedClockCubicSpatialOhZt(
  k0: number,
  k1: number,
  k2: number,
  k3: number,
): LatticeKineticDerivatives {
  // Alternate O_h x Z_t spatial stencil (simple cubic spatial hops + 2-hop temporal clock improvement
  // kept at exact tree-level c = 1):
  // K(k) = 2(1 - cos k0) + 2(1 - cos k1) + 2(1 - cos k2) + 2(1 - cos k3)
  // Used alongside D_3 spatial FCC photon to test distinct species stencils with tree c_e = c_gamma = 1.
  return {
    value: 2 * (4 - Math.cos(k0) - Math.cos(k1) - Math.cos(k2) - Math.cos(k3)),
    first: [2 * Math.sin(k0), 2 * Math.sin(k1), 2 * Math.sin(k2), 2 * Math.sin(k3)],
    second: [2 * Math.cos(k0), 2 * Math.cos(k1), 2 * Math.cos(k2), 2 * Math.cos(k3)],
  }
}

function evaluateEuclideanD4KineticWF4(
  k0: number,
  k1: number,
  k2: number,
  k3: number,
): LatticeKineticDerivatives {
  // Exact 24-neighbor W(F_4)-invariant kinetic operator on D_4:
  // K(k) = (2/3) sum_{0 <= mu < nu <= 3} (1 - cos k_mu cos k_nu) = |k|^2 - (1/12) |k|^4 + O(k^6)
  const c0 = Math.cos(k0)
  const s0 = Math.sin(k0)
  const c1 = Math.cos(k1)
  const s1 = Math.sin(k1)
  const c2 = Math.cos(k2)
  const s2 = Math.sin(k2)
  const c3 = Math.cos(k3)
  const s3 = Math.sin(k3)
  const cosineSum = c0 + c1 + c2 + c3
  const twoThirds = 2 / 3
  return {
    value: twoThirds * (6 - (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3)),
    first: [
      twoThirds * s0 * (cosineSum - c0),
      twoThirds * s1 * (cosineSum - c1),
      twoThirds * s2 * (cosineSum - c2),
      twoThirds * s3 * (cosineSum - c3),
    ],
    second: [
      twoThirds * c0 * (cosineSum - c0),
      twoThirds * c1 * (cosineSum - c1),
      twoThirds * c2 * (cosineSum - c2),
      twoThirds * c3 * (cosineSum - c3),
    ],
  }
}

function evaluateEuclideanD4DualShellKineticWF4(
  k0: number,
  k1: number,
  k2: number,
  k3: number,
): LatticeKineticDerivatives {
  // Second-shell 24-vector dual-24-cell W(F_4)-invariant kinetic operator:
  // K_dual(k) = (1/6) sum_mu (1 - cos 2 k_mu) + (4/3)(1 - prod_mu cos k_mu) = |k|^2 - (1/6)|k|^4 + O(k^6)
  const c0 = Math.cos(k0)
  const c1 = Math.cos(k1)
  const c2 = Math.cos(k2)
  const c3 = Math.cos(k3)
  const s0 = Math.sin(k0)
  const s1 = Math.sin(k1)
  const s2 = Math.sin(k2)
  const s3 = Math.sin(k3)
  return {
    value:
      (1 / 6) * (4 - Math.cos(2 * k0) - Math.cos(2 * k1) - Math.cos(2 * k2) - Math.cos(2 * k3)) +
      (4 / 3) * (1 - c0 * c1 * c2 * c3),
    first: [
      (1 / 3) * Math.sin(2 * k0) + (4 / 3) * s0 * c1 * c2 * c3,
      (1 / 3) * Math.sin(2 * k1) + (4 / 3) * s1 * c0 * c2 * c3,
      (1 / 3) * Math.sin(2 * k2) + (4 / 3) * s2 * c0 * c1 * c3,
      (1 / 3) * Math.sin(2 * k3) + (4 / 3) * s3 * c0 * c1 * c2,
    ],
    second: [
      (2 / 3) * Math.cos(2 * k0) + (4 / 3) * c0 * c1 * c2 * c3,
      (2 / 3) * Math.cos(2 * k1) + (4 / 3) * c1 * c0 * c2 * c3,
      (2 / 3) * Math.cos(2 * k2) + (4 / 3) * c2 * c0 * c1 * c3,
      (2 / 3) * Math.cos(2 * k3) + (4 / 3) * c3 * c0 * c1 * c2,
    ],
  }
}

export interface OneLoopSpeedSplittingChannel {
  readonly label: string
  readonly regulatorSymmetry: string
  readonly electronZ2Time: number
  readonly electronZ2Space: number
  readonly photonZ2Time: number
  readonly photonZ2Space: number
  readonly electronDeltaSpeed: number
  readonly photonDeltaSpeed: number
  readonly electronPhotonSpeedSplittingAbsolute: number
  readonly afterChadhaNielsenIrRgSplitting: number
  readonly excessOverCrabBoundOrdersOfMagnitude: number | null
}

function evaluateBrillouinZoneBubbleSecondDerivatives(
  gridPoints: number,
  evenParityOnly: boolean,
  evaluatePropagatorA: (k0: number, k1: number, k2: number, k3: number) => LatticeKineticDerivatives,
  evaluatePropagatorB: (k0: number, k1: number, k2: number, k3: number) => LatticeKineticDerivatives,
  massSquaredA: number,
  massSquaredB: number,
): { readonly z2Time: number; readonly z2Space: number } {
  const step = (2 * Math.PI) / gridPoints
  let count = 0
  let sumTime = 0
  let sumSpace = 0
  for (let n0 = 0; n0 < gridPoints; n0 += 1) {
    const k0 = n0 * step
    for (let n1 = 0; n1 < gridPoints; n1 += 1) {
      const k1 = n1 * step
      for (let n2 = 0; n2 < gridPoints; n2 += 1) {
        const k2 = n2 * step
        for (let n3 = 0; n3 < gridPoints; n3 += 1) {
          if (evenParityOnly && ((n0 + n1 + n2 + n3) & 1) !== 0) continue
          const k3 = n3 * step
          const kineticA = evaluatePropagatorA(k0, k1, k2, k3)
          const propagatorA = 1 / (kineticA.value + massSquaredA)
          const kineticB =
            evaluatePropagatorB === evaluatePropagatorA
              ? kineticA
              : evaluatePropagatorB(k0, k1, k2, k3)
          const denominator = kineticB.value + massSquaredB
          const inverse2 = 1 / (denominator * denominator)
          const inverse3 = inverse2 / denominator
          const d2Time =
            -kineticB.second[0] * inverse2 + 2 * kineticB.first[0] * kineticB.first[0] * inverse3
          const d2Space =
            -kineticB.second[1] * inverse2 + 2 * kineticB.first[1] * kineticB.first[1] * inverse3
          sumTime += propagatorA * d2Time
          sumSpace += propagatorA * d2Space
          count += 1
        }
      }
    }
  }
  return { z2Time: sumTime / count, z2Space: sumSpace / count }
}

function computeChadhaNielsenSmElectronPhotonDamping(): number {
  const mPlanckGeV = 1.2209e19
  const mElectronGeV = 5.1099895e-4
  const totalLogSpan = Math.log(mPlanckGeV / mElectronGeV)
  const stepCount = 2000
  const deltaT = totalLogSpan / stepCount
  let inverseAlpha = 1 / FINE_STRUCTURE_ALPHA_LOW
  let integral = 0
  const thresholds: readonly { readonly massGeV: number; readonly sumChargeSquared: number }[] = [
    { massGeV: 0.000511, sumChargeSquared: 1 },
    { massGeV: 0.10566, sumChargeSquared: 1 },
    { massGeV: 0.2, sumChargeSquared: 3 * (4 / 9 + 1 / 9 + 1 / 9) },
    { massGeV: 1.27, sumChargeSquared: 3 * (4 / 9) },
    { massGeV: 1.7769, sumChargeSquared: 1 },
    { massGeV: 4.18, sumChargeSquared: 3 * (1 / 9) },
    { massGeV: 172.7, sumChargeSquared: 3 * (4 / 9) },
  ]
  for (let step = 0; step < stepCount; step += 1) {
    const scaleGeV = mElectronGeV * Math.exp((step + 0.5) * deltaT)
    let activeChargeSquared = 0
    for (const threshold of thresholds) {
      if (scaleGeV >= threshold.massGeV) activeChargeSquared += threshold.sumChargeSquared
    }
    const alphaHere = 1 / inverseAlpha
    integral += (((4 + 2 * activeChargeSquared) * alphaHere) / (3 * Math.PI)) * deltaT
    inverseAlpha = Math.max(25, inverseAlpha - ((2 / (3 * Math.PI)) * activeChargeSquared) * deltaT)
  }
  return Math.exp(-integral)
}

export interface HyperboloidShellGrowthRow {
  readonly timeCeiling: number
  readonly nullShellCount: number
  readonly nullShellNormalizedByTSquared: number
  readonly timelikeS2Count: number
  readonly timelikeS4Count: number
  readonly timelikeS8Count: number
  readonly nullShellSecondMomentTimeSquared: number
  readonly dampedSumAlphaHalf: number
  readonly dampedSumAlphaOne: number
  readonly dampedSumAlphaTwo: number
  readonly dampedSumAlphaTwoRelativeBoostViolation: number
}

export interface IntegerBoostOrbitWitness {
  readonly initialVector: BigVector4
  readonly initialInterval: bigint
  readonly stepTimeValues: readonly bigint[]
  readonly preservedIntervalAcrossAllSteps: boolean
  readonly asymptoticStepRatio: number
  readonly exactEigenvalueRatio: number
}

export interface FoliationFreeLorentzAuditReport {
  readonly gammaCovariantPauliVillarsChannel: OneLoopSpeedSplittingChannel
  readonly fixedClockSameStencilChannel: OneLoopSpeedSplittingChannel
  readonly fixedClockDistinctStencilChannel: OneLoopSpeedSplittingChannel
  readonly euclideanD4WF4DistinctStencilChannel: OneLoopSpeedSplittingChannel
  readonly pauliVillarsExactWardIdentityResidual: number
  readonly pauliVillarsBoostXyElectronCovarianceError: number
  readonly pauliVillarsBoost111ElectronCovarianceError: number
  readonly pauliVillarsBoostXyPhotonTensorCovarianceError: number
  readonly positionSpaceCausalKernelGammaInvarianceError: number
  readonly positionSpaceCausalKernelTestedVectors: number
  readonly chadhaNielsenSmDampingFactor: number
  readonly hyperboloidGrowthRows: readonly HyperboloidShellGrowthRow[]
  readonly nullShellGrowthLogLogSlope: number
  readonly timelikeS2GrowthLogLogSlope: number
  readonly timelikeS4GrowthLogLogSlope: number
  readonly secondMomentTimeSquaredLogLogSlope: number
  readonly dampedAlphaTwoBoostViolationLogLogSlope: number
  readonly integerBoostOrbitWitnesses: readonly IntegerBoostOrbitWitness[]
}

function computeLogLogSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let sumX = 0
  let sumY = 0
  let sumXX = 0
  let sumXY = 0
  for (let i = 0; i < n; i += 1) {
    const lx = Math.log(xs[i]!)
    const ly = Math.log(ys[i]!)
    sumX += lx
    sumY += ly
    sumXX += lx * lx
    sumXY += lx * ly
  }
  return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
}

export function runFoliationFreeLorentzAndHyperboloidAudit(): FoliationFreeLorentzAuditReport {
  const chadhaNielsenSmDampingFactor = computeChadhaNielsenSmElectronPhotonDamping()
  const qedCouplingSquared = 4 * Math.PI * FINE_STRUCTURE_ALPHA_LOW

  // -----------------------------------------------------------------------------------------------
  // 2A. Exact Gamma-covariant Lorentz-invariant Pauli-Villars 1-loop QED electron + photon loops
  // -----------------------------------------------------------------------------------------------
  // Two Pauli-Villars regulator masses M_1 = 5.0, M_2 = 10.0 satisfying sum C_a = 0, sum C_a M_a^2 = 0.
  const electronMass = 0.5
  const electronMassSquared = electronMass * electronMass
  const photonRegulatorMass = 0.08
  const photonRegulatorMassSquared = photonRegulatorMass * photonRegulatorMass
  const pauliVillarsMass1Squared = 25.0
  const pauliVillarsMass2Squared = 100.0
  const pauliVillarsWeightsElectron: readonly { readonly weight: number; readonly massSquared: number }[] = [
    { weight: 1, massSquared: photonRegulatorMassSquared },
    {
      weight: -(pauliVillarsMass2Squared - photonRegulatorMassSquared) / (pauliVillarsMass2Squared - pauliVillarsMass1Squared),
      massSquared: pauliVillarsMass1Squared,
    },
    {
      weight: (pauliVillarsMass1Squared - photonRegulatorMassSquared) / (pauliVillarsMass2Squared - pauliVillarsMass1Squared),
      massSquared: pauliVillarsMass2Squared,
    },
  ]
  const pauliVillarsWeightsPhoton: readonly { readonly weight: number; readonly massSquared: number }[] = [
    { weight: 1, massSquared: electronMassSquared },
    {
      weight: -(pauliVillarsMass2Squared - electronMassSquared) / (pauliVillarsMass2Squared - pauliVillarsMass1Squared),
      massSquared: pauliVillarsMass1Squared,
    },
    {
      weight: (pauliVillarsMass1Squared - electronMassSquared) / (pauliVillarsMass2Squared - pauliVillarsMass1Squared),
      massSquared: pauliVillarsMass2Squared,
    },
  ]

  // Evaluate exact Lorentzian 1-loop QED electron self-energy scalar function A_e(p^2) and
  // photon vacuum polarization Pi(q^2) where Minkowski invariant is p^2 = -p_0^2 + |p|^2.
  const evaluatePauliVillarsElectronWavefunctionA = (pSquaredMinkowski: number): number => {
    let sum = 0
    for (let i = 0; i < GAUSS_LEGENDRE_64.nodes.length; i += 1) {
      const x = 0.5 * (GAUSS_LEGENDRE_64.nodes[i]! + 1)
      const w = 0.5 * GAUSS_LEGENDRE_64.weights[i]!
      let regulatorCombination = 0
      for (const term of pauliVillarsWeightsElectron) {
        const delta = (1 - x) * electronMassSquared + x * term.massSquared + x * (1 - x) * pSquaredMinkowski
        regulatorCombination += term.weight * Math.log(delta)
      }
      sum += w * (1 - x) * regulatorCombination
    }
    return -(FINE_STRUCTURE_ALPHA_LOW / (2 * Math.PI)) * sum
  }

  const evaluatePauliVillarsPhotonVacuumPolarizationScalar = (qSquaredMinkowski: number): number => {
    let sum = 0
    for (let i = 0; i < GAUSS_LEGENDRE_64.nodes.length; i += 1) {
      const x = 0.5 * (GAUSS_LEGENDRE_64.nodes[i]! + 1)
      const w = 0.5 * GAUSS_LEGENDRE_64.weights[i]!
      let regulatorCombination = 0
      for (const term of pauliVillarsWeightsPhoton) {
        const delta = term.massSquared + x * (1 - x) * qSquaredMinkowski
        regulatorCombination += term.weight * Math.log(delta)
      }
      sum += w * x * (1 - x) * regulatorCombination
    }
    return ((2 * FINE_STRUCTURE_ALPHA_LOW) / Math.PI) * sum
  }

  const etaMetric: readonly [number, number, number, number] = [-1, 1, 1, 1]
  // Takes contravariant 4-momentum q^mu and returns contravariant vacuum polarization Pi^{mu nu}(q)
  const evaluatePhotonTensorPi = (
    qUpper: readonly [number, number, number, number],
  ): number[][] => {
    const qSquared =
      -(qUpper[0] * qUpper[0]) +
      qUpper[1] * qUpper[1] +
      qUpper[2] * qUpper[2] +
      qUpper[3] * qUpper[3]
    const scalarPi = evaluatePauliVillarsPhotonVacuumPolarizationScalar(qSquared)
    return Array.from({ length: 4 }, (_, mu) =>
      Array.from({ length: 4 }, (_, nu) => {
        const metricComponent = mu === nu ? etaMetric[mu]! : 0
        return (qSquared * metricComponent - qUpper[mu]! * qUpper[nu]!) * scalarPi
      }),
    )
  }

  // Verify exact Ward identity q_mu Pi^{mu nu}(q) = sum_mu eta_{mu mu} q^mu Pi^{mu nu}(q) = 0
  const probeQ: readonly [number, number, number, number] = [0.27, 0.39, -0.18, 0.41]
  const piAtProbeQ = evaluatePhotonTensorPi(probeQ)
  let pauliVillarsExactWardIdentityResidual = 0
  for (let nu = 0; nu < 4; nu += 1) {
    let contraction = 0
    for (let mu = 0; mu < 4; mu += 1) {
      contraction += etaMetric[mu]! * probeQ[mu]! * piAtProbeQ[mu]![nu]!
    }
    pauliVillarsExactWardIdentityResidual = Math.max(
      pauliVillarsExactWardIdentityResidual,
      Math.abs(contraction),
    )
  }

  // Verify exact integer boost covariance under Lambda_xy and Lambda_111 in Gamma < O^+(3, 1; Z)
  const applyFloatBoost = (
    boost: BigMatrix4,
    vector: readonly [number, number, number, number],
  ): [number, number, number, number] => [
    Number(boost[0][0]) * vector[0] + Number(boost[0][1]) * vector[1] + Number(boost[0][2]) * vector[2] + Number(boost[0][3]) * vector[3],
    Number(boost[1][0]) * vector[0] + Number(boost[1][1]) * vector[1] + Number(boost[1][2]) * vector[2] + Number(boost[1][3]) * vector[3],
    Number(boost[2][0]) * vector[0] + Number(boost[2][1]) * vector[1] + Number(boost[2][2]) * vector[2] + Number(boost[2][3]) * vector[3],
    Number(boost[3][0]) * vector[0] + Number(boost[3][1]) * vector[1] + Number(boost[3][2]) * vector[2] + Number(boost[3][3]) * vector[3],
  ]

  const probeP: readonly [number, number, number, number] = [0.21, 0.34, 0.15, -0.09]
  const pBoostedXy = applyFloatBoost(INTEGER_BOOST_XY_GAMMA3, probeP)
  const pBoosted111 = applyFloatBoost(INTEGER_BOOST_111_GAMMA7, probeP)
  const momentumSquaredBase =
    -(probeP[0] * probeP[0]) +
    probeP[1] * probeP[1] +
    probeP[2] * probeP[2] +
    probeP[3] * probeP[3]
  const momentumSquaredXy =
    -(pBoostedXy[0] * pBoostedXy[0]) +
    pBoostedXy[1] * pBoostedXy[1] +
    pBoostedXy[2] * pBoostedXy[2] +
    pBoostedXy[3] * pBoostedXy[3]
  const momentumSquared111 =
    -(pBoosted111[0] * pBoosted111[0]) +
    pBoosted111[1] * pBoosted111[1] +
    pBoosted111[2] * pBoosted111[2] +
    pBoosted111[3] * pBoosted111[3]
  const wavefunctionAtBase = evaluatePauliVillarsElectronWavefunctionA(momentumSquaredBase)
  const pauliVillarsBoostXyElectronCovarianceError = Math.abs(
    evaluatePauliVillarsElectronWavefunctionA(momentumSquaredXy) - wavefunctionAtBase,
  )
  const pauliVillarsBoost111ElectronCovarianceError = Math.abs(
    evaluatePauliVillarsElectronWavefunctionA(momentumSquared111) - wavefunctionAtBase,
  )

  const qBoostedXy = applyFloatBoost(INTEGER_BOOST_XY_GAMMA3, probeQ)
  const piBoostedDirect = evaluatePhotonTensorPi(qBoostedXy)
  let pauliVillarsBoostXyPhotonTensorCovarianceError = 0
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = 0; nu < 4; nu += 1) {
      let transformed = 0
      for (let alpha = 0; alpha < 4; alpha += 1) {
        for (let beta = 0; beta < 4; beta += 1) {
          transformed +=
            Number(INTEGER_BOOST_XY_GAMMA3[mu]![alpha]!) *
            Number(INTEGER_BOOST_XY_GAMMA3[nu]![beta]!) *
            piAtProbeQ[alpha]![beta]!
        }
      }
      pauliVillarsBoostXyPhotonTensorCovarianceError = Math.max(
        pauliVillarsBoostXyPhotonTensorCovarianceError,
        Math.abs(piBoostedDirect[mu]![nu]! - transformed),
      )
    }
  }

  // Extract 1-loop electron and photon speeds independently from OPPOSITE sides of the lightcone:
  //   - temporal axis probe p = (omega, 0, 0, 0) -> timelike p^2 = -omega^2 < 0
  //   - spatial axis probe  p = (0, k, 0, 0)     -> spacelike p^2 = +k^2 > 0
  // Richardson extrapolation at step vs step/2 eliminates O(step^2) dim-6 running independently on each axis.
  const probeStep = 1e-3
  const electronCovariantTime =
    (4 * evaluatePauliVillarsElectronWavefunctionA(-0.25 * probeStep * probeStep) -
      evaluatePauliVillarsElectronWavefunctionA(-probeStep * probeStep)) /
    3
  const electronCovariantSpace =
    (4 * evaluatePauliVillarsElectronWavefunctionA(0.25 * probeStep * probeStep) -
      evaluatePauliVillarsElectronWavefunctionA(probeStep * probeStep)) /
    3
  const photonPiAtTime =
    -evaluatePhotonTensorPi([probeStep, 0, 0, 0])[2]![2]! / (probeStep * probeStep)
  const photonPiAtSpace =
    evaluatePhotonTensorPi([0, probeStep, 0, 0])[2]![2]! / (probeStep * probeStep)
  const photonPiTimeZero =
    (4 *
      (-evaluatePhotonTensorPi([0.5 * probeStep, 0, 0, 0])[2]![2]! /
        (0.25 * probeStep * probeStep)) -
      photonPiAtTime) /
    3
  const photonPiSpaceZero =
    (4 *
      (evaluatePhotonTensorPi([0, 0.5 * probeStep, 0, 0])[2]![2]! /
        (0.25 * probeStep * probeStep)) -
      photonPiAtSpace) /
    3

  const electronCovariantSpeed = Math.sqrt(
    (1 + electronCovariantSpace) / (1 + electronCovariantTime),
  )
  const photonCovariantSpeed = Math.sqrt((1 + photonPiSpaceZero) / (1 + photonPiTimeZero))
  const gammaCovariantPauliVillarsChannel: OneLoopSpeedSplittingChannel = {
    label: 'Gamma-covariant s-invariant Pauli-Villars QED',
    regulatorSymmetry: 'Gamma < O^+(3, 1; Z)',
    electronZ2Time: electronCovariantTime,
    electronZ2Space: electronCovariantSpace,
    photonZ2Time: photonPiTimeZero,
    photonZ2Space: photonPiSpaceZero,
    electronDeltaSpeed: electronCovariantSpeed - 1,
    photonDeltaSpeed: photonCovariantSpeed - 1,
    electronPhotonSpeedSplittingAbsolute: Math.abs(electronCovariantSpeed - photonCovariantSpeed),
    afterChadhaNielsenIrRgSplitting:
      Math.abs(electronCovariantSpeed - photonCovariantSpeed) * chadhaNielsenSmDampingFactor,
    excessOverCrabBoundOrdersOfMagnitude: null,
  }

  // Verify exact Gamma-invariance of the position-space Pauli-Villars causal-link kernel
  // K_PV(s) = sum_a C_a (M_a^2 / (4 pi^2 sqrt(s))) K_1(M_a sqrt(s)) on D_{3, 1} timelike vectors
  const evaluatePositionSpaceCausalKernel = (intervalS: number): number => {
    const properTime = Math.sqrt(intervalS)
    let sum = 0
    for (const term of pauliVillarsWeightsPhoton) {
      const mass = Math.sqrt(term.massSquared)
      sum +=
        term.weight *
        (term.massSquared / (4 * Math.PI * Math.PI * properTime)) *
        evaluateBesselK1(mass * properTime)
    }
    return sum
  }

  let positionSpaceCausalKernelGammaInvarianceError = 0
  let positionSpaceCausalKernelTestedVectors = 0
  const boostGenerators: readonly BigMatrix4[] = [
    INTEGER_BOOST_XY_GAMMA3,
    INTEGER_BOOST_YZ_GAMMA3,
    INTEGER_BOOST_ZX_GAMMA3,
    INTEGER_BOOST_111_GAMMA7,
  ]
  for (let t = 2; t <= 8; t += 1) {
    for (let x1 = -t + 1; x1 <= t - 1; x1 += 1) {
      for (let x2 = -t + 1; x2 <= t - 1; x2 += 1) {
        const remainder = t * t - x1 * x1 - x2 * x2
        if (remainder <= 0) continue
        for (let x3 = -Math.floor(Math.sqrt(remainder)); x3 <= Math.floor(Math.sqrt(remainder)); x3 += 1) {
          if (((t + x1 + x2 + x3) & 1) !== 0) continue
          const vector: BigVector4 = [BigInt(t), BigInt(x1), BigInt(x2), BigInt(x3)]
          const sBase = minkowskiIntervalBig(vector)
          if (sBase <= 0n || sBase > 8n) continue
          const kernelBase = evaluatePositionSpaceCausalKernel(Number(sBase))
          for (const boost of boostGenerators) {
            const boosted = applyBigMatrix4(boost, vector)
            const sBoosted = minkowskiIntervalBig(boosted)
            const kernelBoosted = evaluatePositionSpaceCausalKernel(Number(sBoosted))
            const relativeError = Math.abs(kernelBoosted - kernelBase) / Math.max(1e-30, Math.abs(kernelBase))
            if (relativeError > positionSpaceCausalKernelGammaInvarianceError) {
              positionSpaceCausalKernelGammaInvarianceError = relativeError
            }
          }
          positionSpaceCausalKernelTestedVectors += 1
          if (positionSpaceCausalKernelTestedVectors >= 80) break
        }
        if (positionSpaceCausalKernelTestedVectors >= 80) break
      }
      if (positionSpaceCausalKernelTestedVectors >= 80) break
    }
    if (positionSpaceCausalKernelTestedVectors >= 80) break
  }

  // -----------------------------------------------------------------------------------------------
  // 2B. Brillouin-Zone 1-Loop Electron-Photon Splitting: Fixed-Clock O_h x Z_t vs Euclidean D_4 W(F_4)
  // -----------------------------------------------------------------------------------------------
  const buildLatticeChannel = (
    label: string,
    regulatorSymmetry: string,
    gridPoints: number,
    evenParityOnly: boolean,
    electronKinetic: (k0: number, k1: number, k2: number, k3: number) => LatticeKineticDerivatives,
    photonKinetic: (k0: number, k1: number, k2: number, k3: number) => LatticeKineticDerivatives,
  ): OneLoopSpeedSplittingChannel => {
    // Electron 1-loop self-energy: 1 electron (m_e^2 = 0.25) + 1 photon (mu_gamma^2 = 0.02)
    const electronLoop = evaluateBrillouinZoneBubbleSecondDerivatives(
      gridPoints,
      evenParityOnly,
      electronKinetic,
      photonKinetic,
      0.25,
      0.02,
    )
    // Photon 1-loop vacuum polarization: 2 electrons (m_e^2 = 0.25, 0.25)
    const photonLoop = evaluateBrillouinZoneBubbleSecondDerivatives(
      gridPoints,
      evenParityOnly,
      electronKinetic,
      electronKinetic,
      0.25,
      0.25,
    )
    // QED 1-loop speed shift: delta(c^2) = (1/2) e^2 (Z2_time - Z2_space), delta c = (1/2) delta(c^2)
    const electronDeltaSpeed = 0.25 * qedCouplingSquared * (electronLoop.z2Time - electronLoop.z2Space)
    const photonDeltaSpeed = 0.25 * qedCouplingSquared * (photonLoop.z2Time - photonLoop.z2Space)
    const splittingAbsolute = Math.abs(electronDeltaSpeed - photonDeltaSpeed)
    const afterRg = splittingAbsolute * chadhaNielsenSmDampingFactor
    const excessDex =
      afterRg > 1e-14 ? Math.log10(afterRg / CRAB_NEBULA_SYNCHROTRON_BOUND) : null

    return {
      label,
      regulatorSymmetry,
      electronZ2Time: electronLoop.z2Time,
      electronZ2Space: electronLoop.z2Space,
      photonZ2Time: photonLoop.z2Time,
      photonZ2Space: photonLoop.z2Space,
      electronDeltaSpeed,
      photonDeltaSpeed,
      electronPhotonSpeedSplittingAbsolute: splittingAbsolute,
      afterChadhaNielsenIrRgSplitting: afterRg,
      excessOverCrabBoundOrdersOfMagnitude: excessDex,
    }
  }

  const bzGrid = 12
  const fixedClockSameStencilChannel = buildLatticeChannel(
    'Fixed-clock O_h x Z_t (identical D_3xZ_t stencils, m_e != m_gamma)',
    'O_h x Z_t',
    bzGrid,
    false,
    evaluateFixedClockKineticOhZt,
    evaluateFixedClockKineticOhZt,
  )
  const fixedClockDistinctStencilChannel = buildLatticeChannel(
    'Fixed-clock O_h x Z_t (cubic electron + D_3 photon, tree c_e = c_gamma = 1)',
    'O_h x Z_t',
    bzGrid,
    false,
    evaluateFixedClockCubicSpatialOhZt,
    evaluateFixedClockKineticOhZt,
  )
  const euclideanD4WF4DistinctStencilChannel = buildLatticeChannel(
    'Euclidean D_4 W(F_4) + OS T_+ (24-root electron + 24-dual photon, m_e != m_gamma)',
    'W(F_4)',
    bzGrid,
    true,
    evaluateEuclideanD4KineticWF4,
    evaluateEuclideanD4DualShellKineticWF4,
  )

  // -----------------------------------------------------------------------------------------------
  // 2C. Exact D_{3, 1} Hyperboloid Lattice-Point Growth & Non-Compactness No-Go Proof
  // -----------------------------------------------------------------------------------------------
  const timeCeilings = [4, 8, 12, 16, 24, 32, 48, 64] as const
  const maximumTime = 64
  const probeRestP: readonly [number, number, number, number] = [2.2, 0, 0, 0]
  const probeBoostedP: readonly [number, number, number, number] = [6.6, 4.4, 4.4, 0]

  const nullCountByT = new Int32Array(maximumTime + 1)
  const s2CountByT = new Int32Array(maximumTime + 1)
  const s4CountByT = new Int32Array(maximumTime + 1)
  const s8CountByT = new Int32Array(maximumTime + 1)
  const nullSecondMomentByT = new Float64Array(maximumTime + 1)
  const dampedHalfByT = new Float64Array(maximumTime + 1)
  const dampedOneByT = new Float64Array(maximumTime + 1)
  const dampedTwoRestByT = new Float64Array(maximumTime + 1)
  const dampedTwoBoostedByT = new Float64Array(maximumTime + 1)

  for (let t = 1; t <= maximumTime; t += 1) {
    const tSquared = t * t
    let nullCount = 0
    let s2Count = 0
    let s4Count = 0
    let s8Count = 0
    let sumHalf = 0
    let sumOne = 0
    let sumTwoRest = 0
    let sumTwoBoosted = 0

    for (let x1 = -t; x1 <= t; x1 += 1) {
      const rem1 = tSquared - x1 * x1
      if (rem1 < 0) continue
      const maximumX2 = Math.floor(Math.sqrt(rem1))
      for (let x2 = -maximumX2; x2 <= maximumX2; x2 += 1) {
        const rem2 = rem1 - x2 * x2
        if (rem2 < 0) continue

        // s = 0 (null cone: x3^2 = rem2)
        const r0 = Math.round(Math.sqrt(rem2))
        if (r0 * r0 === rem2) {
          const multiplicity = r0 === 0 ? 1 : 2
          // Parity t + x1 + x2 + x3 == t^2 + x1^2 + x2^2 + x3^2 == 2 t^2 == 0 (mod 2) always holds!
          nullCount += multiplicity
        }

        // s = 2 (timelike hyperboloid H_2: x3^2 = rem2 - 2)
        const remS2 = rem2 - 2
        if (remS2 >= 0) {
          const r2 = Math.round(Math.sqrt(remS2))
          if (r2 * r2 === remS2) {
            const values = r2 === 0 ? [0] : [-r2, r2]
            for (const x3 of values) {
              if (((t + x1 + x2 + x3) & 1) !== 0) continue
              s2Count += 1
              const dotRest = -probeRestP[0] * t
              const dotBoosted =
                -probeBoostedP[0] * t + probeBoostedP[1] * x1 + probeBoostedP[2] * x2
              const weightRest = 1 + dotRest * dotRest
              const weightBoosted = 1 + dotBoosted * dotBoosted
              sumHalf += 1 / Math.sqrt(weightRest)
              sumOne += 1 / weightRest
              sumTwoRest += 1 / (weightRest * weightRest)
              sumTwoBoosted += 1 / (weightBoosted * weightBoosted)
            }
          }
        }

        // s = 4 (x3^2 = rem2 - 4)
        const remS4 = rem2 - 4
        if (remS4 >= 0) {
          const r4 = Math.round(Math.sqrt(remS4))
          if (r4 * r4 === remS4) {
            s4Count += r4 === 0 ? 1 : 2
          }
        }

        // s = 8 (x3^2 = rem2 - 8)
        const remS8 = rem2 - 8
        if (remS8 >= 0) {
          const r8 = Math.round(Math.sqrt(remS8))
          if (r8 * r8 === remS8) {
            s8Count += r8 === 0 ? 1 : 2
          }
        }
      }
    }

    nullCountByT[t] = nullCount
    s2CountByT[t] = s2Count
    s4CountByT[t] = s4Count
    s8CountByT[t] = s8Count
    nullSecondMomentByT[t] = nullCount * tSquared
    dampedHalfByT[t] = sumHalf
    dampedOneByT[t] = sumOne
    dampedTwoRestByT[t] = sumTwoRest
    dampedTwoBoostedByT[t] = sumTwoBoosted
  }

  const hyperboloidGrowthRows: HyperboloidShellGrowthRow[] = []
  for (const timeCeiling of timeCeilings) {
    let nullTotal = 0
    let s2Total = 0
    let s4Total = 0
    let s8Total = 0
    let secondMomentTotal = 0
    let alphaHalfTotal = 0
    let alphaOneTotal = 0
    let alphaTwoRestTotal = 0
    let alphaTwoBoostedTotal = 0
    for (let t = 1; t <= timeCeiling; t += 1) {
      nullTotal += nullCountByT[t]!
      s2Total += s2CountByT[t]!
      s4Total += s4CountByT[t]!
      s8Total += s8CountByT[t]!
      secondMomentTotal += nullSecondMomentByT[t]!
      alphaHalfTotal += dampedHalfByT[t]!
      alphaOneTotal += dampedOneByT[t]!
      alphaTwoRestTotal += dampedTwoRestByT[t]!
      alphaTwoBoostedTotal += dampedTwoBoostedByT[t]!
    }
    hyperboloidGrowthRows.push({
      timeCeiling,
      nullShellCount: nullTotal,
      nullShellNormalizedByTSquared: nullTotal / (timeCeiling * timeCeiling),
      timelikeS2Count: s2Total,
      timelikeS4Count: s4Total,
      timelikeS8Count: s8Total,
      nullShellSecondMomentTimeSquared: secondMomentTotal,
      dampedSumAlphaHalf: alphaHalfTotal,
      dampedSumAlphaOne: alphaOneTotal,
      dampedSumAlphaTwo: alphaTwoRestTotal,
      dampedSumAlphaTwoRelativeBoostViolation:
        Math.abs(alphaTwoBoostedTotal - alphaTwoRestTotal) / Math.max(1e-30, alphaTwoRestTotal),
    })
  }

  const asymptoticRows = hyperboloidGrowthRows.filter((row) => row.timeCeiling >= 12)
  const asymptoticTimes = asymptoticRows.map((row) => row.timeCeiling)
  const nullShellGrowthLogLogSlope = computeLogLogSlope(
    asymptoticTimes,
    asymptoticRows.map((row) => row.nullShellCount),
  )
  const timelikeS2GrowthLogLogSlope = computeLogLogSlope(
    asymptoticTimes,
    asymptoticRows.map((row) => row.timelikeS2Count),
  )
  const timelikeS4GrowthLogLogSlope = computeLogLogSlope(
    asymptoticTimes,
    asymptoticRows.map((row) => row.timelikeS4Count),
  )
  const secondMomentTimeSquaredLogLogSlope = computeLogLogSlope(
    asymptoticTimes,
    asymptoticRows.map((row) => row.nullShellSecondMomentTimeSquared),
  )
  const dampedAlphaTwoBoostViolationLogLogSlope = computeLogLogSlope(
    asymptoticTimes,
    asymptoticRows.map((row) => row.dampedSumAlphaTwoRelativeBoostViolation),
  )

  // Exact BigInt Lambda_xy orbit divergence witnesses for minimal causal D_{3, 1} vectors
  const exactEigenvalueRatio = 3 + 2 * Math.SQRT2
  const seedVectors: readonly BigVector4[] = [
    [1n, 1n, 0n, 0n], // null s = 0
    [2n, 1n, 1n, 0n], // timelike s = 2
    [2n, 0n, 0n, 0n], // timelike s = 4
  ]
  const integerBoostOrbitWitnesses: IntegerBoostOrbitWitness[] = seedVectors.map((initialVector) => {
    const initialInterval = minkowskiIntervalBig(initialVector)
    let current = initialVector
    const stepTimeValues: bigint[] = [current[0]]
    let preservedIntervalAcrossAllSteps = true
    for (let step = 0; step < 10; step += 1) {
      current = applyBigMatrix4(INTEGER_BOOST_XY_GAMMA3, current)
      stepTimeValues.push(current[0])
      if (minkowskiIntervalBig(current) !== initialInterval) {
        preservedIntervalAcrossAllSteps = false
      }
    }
    const lastTime = Number(stepTimeValues[stepTimeValues.length - 1]!)
    const previousTime = Number(stepTimeValues[stepTimeValues.length - 2]!)
    return {
      initialVector,
      initialInterval,
      stepTimeValues,
      preservedIntervalAcrossAllSteps,
      asymptoticStepRatio: lastTime / previousTime,
      exactEigenvalueRatio,
    }
  })

  return {
    gammaCovariantPauliVillarsChannel,
    fixedClockSameStencilChannel,
    fixedClockDistinctStencilChannel,
    euclideanD4WF4DistinctStencilChannel,
    pauliVillarsExactWardIdentityResidual,
    pauliVillarsBoostXyElectronCovarianceError,
    pauliVillarsBoost111ElectronCovarianceError,
    pauliVillarsBoostXyPhotonTensorCovarianceError,
    positionSpaceCausalKernelGammaInvarianceError,
    positionSpaceCausalKernelTestedVectors,
    chadhaNielsenSmDampingFactor,
    hyperboloidGrowthRows,
    nullShellGrowthLogLogSlope,
    timelikeS2GrowthLogLogSlope,
    timelikeS4GrowthLogLogSlope,
    secondMomentTimeSquaredLogLogSlope,
    dampedAlphaTwoBoostViolationLogLogSlope,
    integerBoostOrbitWitnesses,
  }
}

// =================================================================================================
// SECTION 6. TOP-LEVEL LABORATORY RUNNER & REPORT
// =================================================================================================

export interface QuotientActionComparisonSummary {
  readonly label: string
  readonly cellCount: number
  readonly linkCount: number
  readonly threeCycleCount: number
  readonly fourCycleCount: number
  readonly degenerateFourCycleCount: number
  readonly threeCyclePlaquettesPerLink: number
  readonly fourCyclePlaquettesPerLink: number
  readonly combinedPlaquettesPerLink: number
  readonly threeCycleBianchiRatio: number
  readonly fourCycleBianchiRatio: number
  readonly combinedBianchiRatio: number
  readonly threeCycleCohomology: BoundaryCohomologySummary
  readonly fourCycleCohomology: BoundaryCohomologySummary
  readonly threeCycleScan: readonly PlaquetteHysteresisRow[]
  readonly fourCycleScan: readonly PlaquetteHysteresisRow[]
  readonly combinedEqualWeightScan: readonly PlaquetteHysteresisRow[]
  readonly threeCyclePeakGap: number
  readonly threeCyclePeakBeta: number
  readonly fourCyclePeakGap: number
  readonly fourCyclePeakBeta: number
  readonly su2CriticalG5SquaredThreeCycle: number
  readonly su2CriticalG5SquaredFourCycle: number
  readonly physicalCoulombWindowRatioThreeOverFour: number
}

export interface FiveDOctahedralAndCausalLorentzReport {
  readonly engineAudit: EngineAuditReport
  readonly hodgeStarCalibration: HyperbolicHodgeStarCalibration
  readonly q2ActionComparison: QuotientActionComparisonSummary
  readonly v4ActionComparison: QuotientActionComparisonSummary
  readonly q2DeepNegativeAdjointScans: readonly FundamentalAdjointSlice[]
  readonly v4DeepNegativeAdjointScans: readonly FundamentalAdjointSlice[]
  readonly v4MetastabilityProbes: readonly MetastabilityTrajectoryProbe[]
  readonly foliationFreeLorentzAudit: FoliationFreeLorentzAuditReport
}

function summarizeQuotientComparison(
  suite: ClosedOrthoplexQuotientSuite,
  threeCycleCohomology: BoundaryCohomologySummary,
  fourCycleCohomology: BoundaryCohomologySummary,
  calibration: HyperbolicHodgeStarCalibration,
  thermalizationSweeps: number,
  measurementSweeps: number,
  baseSeed: number,
): QuotientActionComparisonSummary {
  const threeCycleScan = runWilsonActionHysteresisScan(
    suite.threeCycleComplex,
    suite.wilsonLoopSet,
    [
      [2.2, 2.2],
      [2.7, 2.7],
      [2.84, 2.84],
      [2.9, 2.9],
      [2.98, 2.98],
      [3.3, 3.3],
    ],
    thermalizationSweeps,
    measurementSweeps,
    baseSeed,
  )

  const fourCycleScan = runWilsonActionHysteresisScan(
    suite.fourCycleComplex,
    suite.wilsonLoopSet,
    [
      [1.0, 1.0],
      [1.35, 1.35],
      [1.45, 1.45],
      [1.52, 1.52],
      [1.6, 1.6],
      [1.85, 1.85],
    ],
    thermalizationSweeps,
    measurementSweeps,
    baseSeed + 2000,
  )

  const combinedEqualWeightScan = runWilsonActionHysteresisScan(
    suite.combinedThreePlusFourComplex,
    suite.wilsonLoopSet,
    [
      [0.75, 0.75],
      [0.9, 0.9],
      [0.98, 0.98],
      [1.05, 1.05],
      [1.2, 1.2],
    ],
    thermalizationSweeps,
    measurementSweeps,
    baseSeed + 4000,
  )

  let threeCyclePeakGap = -Infinity
  let threeCyclePeakBeta = 2.88
  for (const row of threeCycleScan) {
    if (row.hysteresisGap > threeCyclePeakGap) {
      threeCyclePeakGap = row.hysteresisGap
      threeCyclePeakBeta = row.betaKindZero
    }
  }
  let fourCyclePeakGap = -Infinity
  let fourCyclePeakBeta = 1.52
  for (const row of fourCycleScan) {
    if (row.hysteresisGap > fourCyclePeakGap) {
      fourCyclePeakGap = row.hysteresisGap
      fourCyclePeakBeta = row.betaKindZero
    }
  }

  const su2CriticalG5SquaredThreeCycle =
    (4 * calibration.hodgeStarVolumeMatchedTriangle) / threeCyclePeakBeta
  const su2CriticalG5SquaredFourCycle =
    (4 * calibration.hodgeStarVolumeMatchedOctahedralSquare) / fourCyclePeakBeta

  return {
    label: suite.label,
    cellCount: suite.cellCount,
    linkCount: suite.linkCount,
    threeCycleCount: suite.threeCycleCount,
    fourCycleCount: suite.fourCycleCount,
    degenerateFourCycleCount: suite.degenerateFourCycleCount,
    threeCyclePlaquettesPerLink: suite.threeCycleComplex.averagePlaquettesPerLink,
    fourCyclePlaquettesPerLink: suite.fourCycleComplex.averagePlaquettesPerLink,
    combinedPlaquettesPerLink: suite.combinedThreePlusFourComplex.averagePlaquettesPerLink,
    threeCycleBianchiRatio: suite.threeCycleComplex.bianchiRedundancyRatio,
    fourCycleBianchiRatio: suite.fourCycleComplex.bianchiRedundancyRatio,
    combinedBianchiRatio: suite.combinedThreePlusFourComplex.bianchiRedundancyRatio,
    threeCycleCohomology,
    fourCycleCohomology,
    threeCycleScan,
    fourCycleScan,
    combinedEqualWeightScan,
    threeCyclePeakGap,
    threeCyclePeakBeta,
    fourCyclePeakGap,
    fourCyclePeakBeta,
    su2CriticalG5SquaredThreeCycle,
    su2CriticalG5SquaredFourCycle,
    physicalCoulombWindowRatioThreeOverFour:
      su2CriticalG5SquaredThreeCycle / su2CriticalG5SquaredFourCycle,
  }
}

export function runFiveDOctahedralAndCausalLorentzLab(): FiveDOctahedralAndCausalLorentzReport {
  // 1. Exact GL(6, Z) {3, 3, 3, 4, 3} geometry, DEC Hodge-star calibration, and closed quotients
  const coxeterContext = buildOrthoplexCoxeterContext()
  const hodgeStarCalibration = computeExactOrthoplexHodgeStarCalibration(coxeterContext)
  const q2Suite = buildClosedOrthoplexQuotientSuite(coxeterContext, 'Q2')
  const v4Suite = buildClosedOrthoplexQuotientSuite(coxeterContext, 'V4')

  const q2ThreeCycleCohomology = computeBoundaryOperatorRankAndBettiOne(q2Suite.threeCycleComplex)
  const q2FourCycleCohomology = computeBoundaryOperatorRankAndBettiOne(q2Suite.fourCycleComplex)
  const v4ThreeCycleCohomology = computeBoundaryOperatorRankAndBettiOne(v4Suite.threeCycleComplex)
  const v4FourCycleCohomology = computeBoundaryOperatorRankAndBettiOne(v4Suite.fourCycleComplex)

  // 2. Fail-closed Monte Carlo engine verification on Q_2 (3-cycles and 4-cycles)
  const engineAudit = runEngineAudit(q2Suite, q2ThreeCycleCohomology, q2FourCycleCohomology)

  // 3. Head-to-head 3-cycle vs octahedral 4-cycle vs combined 3+4-cycle SU(2) scans on Q_2 and V_4
  const q2ActionComparison = summarizeQuotientComparison(
    q2Suite,
    q2ThreeCycleCohomology,
    q2FourCycleCohomology,
    hodgeStarCalibration,
    22,
    18,
    10100,
  )
  const v4ActionComparison = summarizeQuotientComparison(
    v4Suite,
    v4ThreeCycleCohomology,
    v4FourCycleCohomology,
    hodgeStarCalibration,
    22,
    18,
    20100,
  )

  // 4. Deep negative-adjoint (beta_F, beta_A) phase scans on closed Q_2 (48 cells) and V_4 (96 cells)
  const q2AdjointPlan: readonly (readonly [number, readonly number[]])[] = [
    [0.0, [2.75, 2.86, 2.94, 3.05]],
    [-1.2, [3.8, 4.2, 4.6, 5.0, 5.6]],
    [-1.6, [4.6, 5.0, 5.4, 5.8, 6.4]],
    [-2.0, [5.0, 5.4, 5.8, 6.2, 7.0]],
    [-2.4, [5.6, 6.0, 6.4, 6.8, 7.6]],
  ]
  const q2DeepNegativeAdjointScans = q2AdjointPlan.map(([betaAdjoint, betaList], index) =>
    runFundamentalAdjointSlice(
      q2Suite.threeCycleComplex,
      q2Suite.wilsonLoopSet,
      betaAdjoint,
      betaList,
      46,
      32,
      31000 + index * 1000,
    ),
  )

  const v4AdjointPlan: readonly (readonly [number, readonly number[]])[] = [
    [0.0, [2.75, 2.86, 2.94, 3.05]],
    [-1.2, [4.0, 4.4, 4.6, 4.8, 5.2]],
    [-1.6, [4.6, 5.0, 5.2, 5.5, 5.8]],
    [-2.0, [5.0, 5.4, 5.7, 6.0, 6.4]],
    [-2.4, [5.4, 5.8, 6.1, 6.4, 6.8]],
  ]
  const v4DeepNegativeAdjointScans = v4AdjointPlan.map(([betaAdjoint, betaList], index) =>
    runFundamentalAdjointSlice(
      v4Suite.threeCycleComplex,
      v4Suite.wilsonLoopSet,
      betaAdjoint,
      betaList,
      44,
      30,
      41000 + index * 1000,
    ),
  )

  // 5. 320-sweep metastability persistence probes along the V_4 transition ridge
  const v4MetastabilityProbes: MetastabilityTrajectoryProbe[] = [
    runMetastabilityPersistenceProbe(v4Suite.threeCycleComplex, 0.0, 2.9, 51000),
    runMetastabilityPersistenceProbe(v4Suite.threeCycleComplex, -1.2, 4.4, 52000),
    runMetastabilityPersistenceProbe(v4Suite.threeCycleComplex, -1.6, 4.8, 53000),
    runMetastabilityPersistenceProbe(v4Suite.threeCycleComplex, -2.0, 5.5, 54000),
    runMetastabilityPersistenceProbe(v4Suite.threeCycleComplex, -2.4, 5.95, 55000),
  ]

  // 6. Foliation-free Gamma < O^+(3, 1; Z) covariant 1-loop QED self-energy & hyperboloid no-go audit
  const foliationFreeLorentzAudit = runFoliationFreeLorentzAndHyperboloidAudit()

  return {
    engineAudit,
    hodgeStarCalibration,
    q2ActionComparison,
    v4ActionComparison,
    q2DeepNegativeAdjointScans,
    v4DeepNegativeAdjointScans,
    v4MetastabilityProbes,
    foliationFreeLorentzAudit,
  }
}
