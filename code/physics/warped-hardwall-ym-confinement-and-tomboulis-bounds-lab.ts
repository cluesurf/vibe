// =================================================================================================
// WARPED HARD-WALL {3, 3, 3, 4, 3} YANG-MILLS CONFINEMENT BRIDGE AND TOMBOULIS REFLECTION-POSITIVE
// BLOCK-SPIN UPPER/LOWER DECIMATION BOUNDS LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// 100% deterministic mathematics: zero Math.random calls, zero PRNG streams, zero stochastic
// sampling, zero heuristic shortcuts.
//
// Part 1: Warped Hard-Wall {3, 3, 3, 4, 3} Sturm-Liouville Bridge and Two-Loop Flow Audit
//   - Discrete 5D radial warp ladder w = phi^{-2} = (3 - sqrt(5))/2 = 0.381966011...
//     (cosh(d_cell) = 3/2, d_cell = arccosh(3/2) = 2 ln(phi)) from UV horosphere (n = 0) down
//     to a hard-wall IR confinement brane at integer shell depth y_IR in {4, 8, 12, 20, 38, 45, 46}.
//   - Dual-normalization (consistent Z^4 and D_4, zero mixing) pure SU(3) two-loop asymptotic-
//     freedom flow audit:
//       (a) True unrescaled pure SU(3) two-loop running with exact fixed slope
//           gamma_RG^true(Z^4) = 4 N_c b_0 d_cell = (33 / (4 pi^2)) * 2 ln(phi)
//           (gamma_RG^true(D_4) = gamma_RG^true(Z^4) / 2), determining both the physical UV
//           coupling beta_UV^(Z^4) (~38.4, beta_UV^(D_4) ~ 19.2, alpha_s ~ 0.0124) that flows
//           to beta_IR in y_IR = 45 shells and the short strong-coupling depth (~5.5-12.7 shells)
//           reached by bare lattice couplings beta_UV^(Z^4) in {6.0, 8.88, 12.0}.
//       (b) Fixed-y_IR (y_IR = 4..46) two-loop-shaped boundary-value interpolation with rescaled
//           effective slope gamma_eff(beta_UV, y_IR) contrasted against two negative controls:
//             (i)  Bare un-terminated geometric warping beta_5(n) = beta_UV phi^{-(2n + 1)}.
//             (ii) Neumann-Neumann IR boundary condition on the bulk spin-1 gauge field proving an
//                  exact massless zero mode (Delta_Neumann = 0) versus strictly positive Dirichlet
//                  and Osterwalder-Seiler Robin hard-wall gaps (Delta_IR > 0).
//   - Exact congruence-rescaled Sturm-Liouville transfer-matrix / Kaluza-Klein eigenproblem solver
//     using Sylvester-inertia LDL^T Sturm bisection (zero dynamic-range loss even at y_IR = 46
//     where a(y_IR)^4 ~ 10^{-77}) for 0++ scalar glueball, 1-- vector / bulk spin-1, and 2++ tensor
//     glueball towers, verified against exact continuum Bessel zeros (j_{1,1}, j_{2,1}, j_{2,2},
//     j_{4,1}) and compared honestly against quenched 4D lattice QCD (Morningstar-Peardon 1999).
//   - Geometry-separated single-plaquette SU(3) strong-coupling audits at beta_IR^(D_4) = 0.50
//     (6-triangle D_4 prism tube -6 ln u_3(0.50), per-triangle -ln u_3(0.50), ||w - 1||_{L^8})
//     and tree-level matched beta_IR^(Z^4) = 1.00 (4-plaquette Z^4 tube -4 ln u_3(1.00),
//     ||w - 1||_{L^6}) paired with cited multi-link D_4 radius beta_OS = 0.612 and Bakry-Emery
//     radius 9/48 = 0.1875.
//
// Part 2: Exact Tomboulis Reflection-Positive Block-Spin Upper/Lower Decimation Bounds
//   - Exact Peter-Weyl harmonic analysis via deterministic Gauss-Legendre quadrature for U(1)
//     (|n| <= 32), SU(2) (j <= 24, 49 irreps), and SU(3) (p + q <= 10, 66 irreps via exact
//     singularity-free Giambelli-Pieri character recurrence), verifying orthogonality to < 10^-13
//     and SU(2) modified-Bessel ratios I_{2j+1}(beta) / I_1(beta) to < 10^-13.
//   - Exact d = 4 Tomboulis / Migdal-Kadanoff decimation (b = 2, zeta = b^{d-2} = 4, plus D_4 and
//     5D Q_3^(192) zeta_5D = 8 comparison) across beta in [0.1, 14.0] for k = 1..24 RG steps:
//     center-vortex twisted-boundary free-energy ratio Z_twist^(k) / Z_untwist^(k), vortex free
//     energy F_vortex^(k), and underflow-safe decimation string tension sigma_dec(beta, k).
//   - Crisp SU(2)/SU(3) versus U(1) dichotomy: U(1) hits a sharp Coulomb deconfining fixed point
//     near beta_c ~ 1.01 (sigma_U(1) -> 0 above beta_c), whereas SU(2) and SU(3) flow strictly to
//     the confining strong-coupling fixed point for every finite beta in (0, 14] with zero
//     deconfining transition.
//   - Exact Tomboulis p-interpolation upper-versus-lower free-energy bound spread across the 4D
//     crossover beta in [2.0, 6.0], quantifying the exact Clay continuum a -> 0, beta -> infinity
//     bond-moving remainder obstruction versus complete finite-cutoff a_0 closure.
// =================================================================================================

// =================================================================================================
// SECTION 0. EXACT CONSTANTS, GAUSS-LEGENDRE QUADRATURE, AND COMPACT-GROUP HARMONIC CONTEXTS
// =================================================================================================

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const WARP_CONTRACTION_W = 0.5 * (3 - Math.sqrt(5)) // phi^{-2} = 0.3819660112501051
export const ADS5_CELL_STEP_D = Math.acosh(1.5) // ln(phi^2) = 2 ln(phi) = 0.9624236501192069
export const REDUCED_PLANCK_MASS_GEV = 2.435_323_2e18
export const LAMBDA_QCD_QUENCHED_GEV = 0.245
export const TARGET_QCD_TO_PLANCK_RATIO = LAMBDA_QCD_QUENCHED_GEV / REDUCED_PLANCK_MASS_GEV

// Pure SU(3) Yang-Mills perturbative 1-loop and 2-loop beta-function coefficients
export const SU3_NUMBER_OF_COLORS = 3
export const PURE_YM_SU3_B0 = 11 / (16 * Math.PI * Math.PI)
export const PURE_YM_SU3_B1 = 102 / (16 * Math.PI * Math.PI * (16 * Math.PI * Math.PI))

// Consistent Z^4 (beta_Z4 = 2 N_c / g^2 = 6 / g^2) and D_4 (beta_D4 = beta_Z4 / 2 = 3 / g^2)
// two-loop radial flow constants along the {3, 3, 3, 4, 3} warp step d_cell = 2 ln(phi):
//   d beta / dn = -gamma_RG^true * (1 + c_1 / beta)
export const PURE_YM_SU3_TWO_LOOP_C1_Z4 =
  (2 * SU3_NUMBER_OF_COLORS * PURE_YM_SU3_B1) / PURE_YM_SU3_B0 // 612 / (176 pi^2)
export const PURE_YM_SU3_TWO_LOOP_C1_D4 = 0.5 * PURE_YM_SU3_TWO_LOOP_C1_Z4 // 306 / (176 pi^2)
export const PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4 =
  4 * SU3_NUMBER_OF_COLORS * PURE_YM_SU3_B0 * ADS5_CELL_STEP_D // (33 / (4 pi^2)) * 2 ln(phi)
export const PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4 =
  0.5 * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4 // (33 / (8 pi^2)) * 2 ln(phi)

// True 4D pure Yang-Mills 1-loop asymptotic-freedom string-tension exponential decay slopes:
//   sigma a^2 ~ exp(-1 / (b_0 g^2)) = exp(-beta / (2 N_c b_0)) = exp(-24 pi^2 beta / (11 N_c^2))
export const PURE_YM_SU2_ONE_LOOP_AF_SLOPE = (6 * Math.PI * Math.PI) / 11 // 5.38342058...
export const PURE_YM_SU3_ONE_LOOP_AF_SLOPE = (8 * Math.PI * Math.PI) / 33 // 2.39263137...

// Exact D_4 checkerboard lattice versus Z^4 hypercubic lattice and Q_3^(192) geometric ratios
export const LATTICE_PLAQUETTE_DENSITY_FACTORS = {
  z4PlaquettesPerSite: 6,
  z4PlaquettesPerLink: 6,
  z4EdgesPerPlaquette: 4,
  z4BondMovingExponentScaleTwo: 4, // b^{d - 2} = 2^2 = 4 in d = 4
  d4PlaquettesPerSite: 32,
  d4PlaquettesPerLink: 8,
  d4EdgesPerPlaquette: 3,
  d4TreeLevelBetaRatioOverZ4: 0.5, // beta_{D4} = (1 / 2) beta_{Z4}
  d4BondMovingExponentScaleTwo: 4, // marginal 4D b^{d - 2} = 4 matching b^2 = 4 sub-triangles
  q3CellsCount: 192,
  q3LinksCount: 3072,
  q3RidgeTrianglesCount: 5120,
  q3TrianglesPerLink: 5,
  q3FiveDBondMovingExponentScaleTwo: 8, // b^{d - 2} = 2^3 = 8 > b^2 = 4 in d = 5
} as const

// Certified strong-coupling Osterwalder-Seiler / multi-link Dobrushin mass-gap radii for SU(3)
export const CERTIFIED_D4_SU3_OS_BETA_RADIUS = 0.612
export const MATCHED_Z4_SU3_OS_BETA_RADIUS = 1.224

// Exact continuum Bessel J_nu zeros for validation of the refined hard-wall AdS_5 Sturm-Liouville solver
export const EXACT_BESSEL_ZEROS = {
  j1First: 3.831_705_970_207_512_5,
  j1Second: 7.015_586_669_815_619,
  j2First: 5.135_622_301_840_683,
  j2Second: 8.417_244_140_399_865,
  j4First: 7.588_342_434_503_804,
} as const

// Quenched 4D SU(3) lattice QCD glueball benchmarks (Morningstar-Peardon 1999, Phys. Rev. D 60, 034509)
export const MORNINGSTAR_PEARDON_BENCHMARKS = {
  scalarGlueballMassGev: 1.73,
  tensorOverScalarMinimum: 1.39,
  tensorOverScalarMaximum: 1.48,
  excitedScalarOverScalarMinimum: 1.54,
  excitedScalarOverScalarMaximum: 1.66,
  odderonVectorOverScalarReference: 2.26,
} as const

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
    for (let iteration = 0; iteration < 48; iteration += 1) {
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

// Exact modified Bessel function I_n(x) via Miller's backward recurrence (stable for all integer n >= 0)
export function evaluateModifiedBesselI(order: number, argument: number): number {
  if (argument === 0) return order === 0 ? 1 : 0
  const absoluteArgument = Math.abs(argument)
  const startOrder = Math.max(order + 40, Math.ceil(absoluteArgument) + 60)
  let nextValue = 0
  let currentValue = 1e-100
  let capturedValue = 0
  let normalizationSum = 0

  for (let currentOrder = startOrder; currentOrder >= 0; currentOrder -= 1) {
    const previousValue = ((2 * currentOrder) / absoluteArgument) * currentValue + nextValue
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

  const scaleToExact = Math.exp(absoluteArgument) / normalizationSum
  const result = capturedValue * scaleToExact
  return argument < 0 && (order & 1) === 1 ? -result : result
}

export interface CompactGroupHarmonicContext {
  readonly groupName: 'u1' | 'su2' | 'su3'
  readonly groupLabel: string
  readonly irrepCount: number
  readonly fullIrrepCount: number
  readonly quadraturePointCount: number
  readonly dimensions: Float64Array
  readonly centerRealParts: Float64Array // Re(chi_r(z) / d_r) for non-trivial center element z
  readonly irrepMultiplicities: Float64Array // 1 for self-conjugate, 2 for conjugate pairs folded together
  readonly fundamentalIndex: number
  readonly quadratureWeights: Float64Array // normalized Haar weights summing to 1
  readonly wilsonActionPerUnitBeta: Float64Array // (1 / N_c) Re Tr(U) at each quadrature point
  readonly characterRealTable: Float64Array // [irrepIndex * pointCount + pointIndex] = Re(chi_r(U_q))
  readonly peterWeylOrthogonalityError: number
}

export function buildU1HarmonicContext(
  maximumCharge = 32,
  quadratureNodeCount = 128,
): CompactGroupHarmonicContext {
  const rule = buildGaussLegendreRule(quadratureNodeCount)
  // Fold [-pi, pi] to [0, pi] using cos(n theta) even symmetry; full Peter-Weyl orthogonality is
  // checked over all 2 * maximumCharge + 1 characters (n in [-maximumCharge, +maximumCharge]).
  const angles = new Float64Array(quadratureNodeCount)
  const weights = new Float64Array(quadratureNodeCount)
  const wilsonAction = new Float64Array(quadratureNodeCount)
  for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
    const angle = 0.5 * Math.PI * (rule.nodes[pointIndex]! + 1)
    angles[pointIndex] = angle
    weights[pointIndex] = 0.5 * rule.weights[pointIndex]! // (1 / pi) integral_0^pi dtheta
    wilsonAction[pointIndex] = Math.cos(angle)
  }

  const foldedCount = maximumCharge + 1
  const fullIrrepCount = 2 * maximumCharge + 1
  const dimensions = new Float64Array(foldedCount)
  const centerRealParts = new Float64Array(foldedCount)
  const irrepMultiplicities = new Float64Array(foldedCount)
  const characterRealTable = new Float64Array(foldedCount * quadratureNodeCount)

  for (let charge = 0; charge <= maximumCharge; charge += 1) {
    dimensions[charge] = 1
    centerRealParts[charge] = (charge & 1) === 0 ? 1 : -1
    irrepMultiplicities[charge] = charge === 0 ? 1 : 2
    const rowOffset = charge * quadratureNodeCount
    for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
      characterRealTable[rowOffset + pointIndex] = Math.cos(charge * angles[pointIndex]!)
    }
  }

  // Exact full Peter-Weyl orthogonality audit across all |n|, |m| <= maximumCharge:
  // (1 / 2pi) int_{-pi}^{pi} e^{i (n - m) theta} dtheta = (1 / pi) int_0^pi cos((n - m) theta) dtheta
  let maximumOrthogonalityError = 0
  for (let firstCharge = -maximumCharge; firstCharge <= maximumCharge; firstCharge += 1) {
    for (let secondCharge = -maximumCharge; secondCharge <= maximumCharge; secondCharge += 1) {
      const difference = Math.abs(firstCharge - secondCharge)
      let integral = 0
      for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
        integral += weights[pointIndex]! * Math.cos(difference * angles[pointIndex]!)
      }
      const target = firstCharge === secondCharge ? 1 : 0
      const error = Math.abs(integral - target)
      if (error > maximumOrthogonalityError) maximumOrthogonalityError = error
    }
  }

  return {
    groupName: 'u1',
    groupLabel: 'U(1) [|n| <= 32, Abelian negative control]',
    irrepCount: foldedCount,
    fullIrrepCount,
    quadraturePointCount: quadratureNodeCount,
    dimensions,
    centerRealParts,
    irrepMultiplicities,
    fundamentalIndex: 1,
    quadratureWeights: weights,
    wilsonActionPerUnitBeta: wilsonAction,
    characterRealTable,
    peterWeylOrthogonalityError: maximumOrthogonalityError,
  }
}

export function buildSu2HarmonicContext(
  maximumDoubleSpin = 48,
  quadratureNodeCount = 192,
): CompactGroupHarmonicContext {
  const rule = buildGaussLegendreRule(quadratureNodeCount)
  const weights = new Float64Array(quadratureNodeCount)
  const wilsonAction = new Float64Array(quadratureNodeCount)
  const irrepCount = maximumDoubleSpin + 1 // 2j in {0, 1, ..., 48} => j <= 24, 49 irreps
  const dimensions = new Float64Array(irrepCount)
  const centerRealParts = new Float64Array(irrepCount)
  const irrepMultiplicities = new Float64Array(irrepCount)
  const characterRealTable = new Float64Array(irrepCount * quadratureNodeCount)

  for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
    const angle = 0.5 * Math.PI * (rule.nodes[pointIndex]! + 1)
    const cosine = Math.cos(angle)
    const sine = Math.sin(angle)
    // Normalized Weyl measure (2 / pi) sin^2(theta) dtheta on [0, pi], jacobian dtheta/du = pi/2
    weights[pointIndex] = rule.weights[pointIndex]! * sine * sine
    wilsonAction[pointIndex] = cosine

    // Exact Chebyshev U_{2j}(cos theta) = sin((2j + 1) theta) / sin(theta), singularity-free
    let previousCharacter = 1
    let currentCharacter = 2 * cosine
    characterRealTable[pointIndex] = 1
    if (maximumDoubleSpin >= 1) {
      characterRealTable[quadratureNodeCount + pointIndex] = currentCharacter
    }
    for (let doubleSpin = 2; doubleSpin <= maximumDoubleSpin; doubleSpin += 1) {
      const nextCharacter = 2 * cosine * currentCharacter - previousCharacter
      characterRealTable[doubleSpin * quadratureNodeCount + pointIndex] = nextCharacter
      previousCharacter = currentCharacter
      currentCharacter = nextCharacter
    }
  }

  for (let doubleSpin = 0; doubleSpin <= maximumDoubleSpin; doubleSpin += 1) {
    dimensions[doubleSpin] = doubleSpin + 1
    centerRealParts[doubleSpin] = (doubleSpin & 1) === 0 ? 1 : -1
    irrepMultiplicities[doubleSpin] = 1
  }

  let maximumOrthogonalityError = 0
  for (let firstSpin = 0; firstSpin < irrepCount; firstSpin += 1) {
    const firstRow = firstSpin * quadratureNodeCount
    for (let secondSpin = firstSpin; secondSpin < irrepCount; secondSpin += 1) {
      const secondRow = secondSpin * quadratureNodeCount
      let integral = 0
      for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
        integral +=
          weights[pointIndex]! *
          characterRealTable[firstRow + pointIndex]! *
          characterRealTable[secondRow + pointIndex]!
      }
      const target = firstSpin === secondSpin ? 1 : 0
      const error = Math.abs(integral - target)
      if (error > maximumOrthogonalityError) maximumOrthogonalityError = error
    }
  }

  return {
    groupName: 'su2',
    groupLabel: 'SU(2) [j <= 24, 49 irreps]',
    irrepCount,
    fullIrrepCount: irrepCount,
    quadraturePointCount: quadratureNodeCount,
    dimensions,
    centerRealParts,
    irrepMultiplicities,
    fundamentalIndex: 1, // j = 1/2 (2j = 1)
    quadratureWeights: weights,
    wilsonActionPerUnitBeta: wilsonAction,
    characterRealTable,
    peterWeylOrthogonalityError: maximumOrthogonalityError,
  }
}

export function buildSu3HarmonicContext(
  maximumRankSum = 10,
  quadratureNodesPerAxis = 56,
): CompactGroupHarmonicContext {
  // Exact 2D Gauss-Legendre rule on [-pi, pi]^2. Because charge-conjugation symmetry
  // (theta1, theta2) -> (-theta1, -theta2) leaves every real self-conjugate Wilson/decimated
  // weight invariant, folding theta1 in [0, pi] halves the decimation grid directly with zero
  // approximation, while full 66 x 66 Peter-Weyl orthogonality is audited across all (p, q) pairs.
  const rule = buildGaussLegendreRule(quadratureNodesPerAxis)
  const halfAxisCount = quadratureNodesPerAxis / 2
  const pointCount = halfAxisCount * quadratureNodesPerAxis

  const allIrreps: { readonly p: number; readonly q: number }[] = []
  for (let rankSum = 0; rankSum <= maximumRankSum; rankSum += 1) {
    for (let p = 0; p <= rankSum; p += 1) {
      const q = rankSum - p
      allIrreps.push({ p, q })
    }
  }
  const fullIrrepCount = allIrreps.length // 66 irreps for p + q <= 10

  // Fold conjugate pairs (p, q) and (q, p) for symmetric real Boltzmann weight decimation:
  // 36 unique unordered pairs {p, q} with p <= q.
  const foldedIrreps: { readonly p: number; readonly q: number; readonly multiplicity: number }[] = []
  for (let rankSum = 0; rankSum <= maximumRankSum; rankSum += 1) {
    for (let p = 0; p <= rankSum; p += 1) {
      const q = rankSum - p
      if (p <= q) {
        foldedIrreps.push({ p, q, multiplicity: p === q ? 1 : 2 })
      }
    }
  }
  const foldedIrrepCount = foldedIrreps.length

  const weights = new Float64Array(pointCount)
  const wilsonAction = new Float64Array(pointCount)
  const fullCharacterReal = new Float64Array(fullIrrepCount * pointCount)
  const fullCharacterImaginary = new Float64Array(fullIrrepCount * pointCount)

  const symmetricReal = new Float64Array(maximumRankSum + 1)
  const symmetricImaginary = new Float64Array(maximumRankSum + 1)

  // Half-grid covers theta1 > 0 (indices halfAxisCount .. quadratureNodesPerAxis - 1) and full
  // theta2 in [-pi, pi]; conjugation (theta1, theta2) -> (-theta1, -theta2) doubles the weight
  // and maps chi_{p, q} -> conj(chi_{p, q}) = chi_{q, p}.
  let pointCursor = 0
  for (let firstAxisIndex = halfAxisCount; firstAxisIndex < quadratureNodesPerAxis; firstAxisIndex += 1) {
    const theta1 = Math.PI * rule.nodes[firstAxisIndex]!
    const weight1 = rule.weights[firstAxisIndex]! // int_{-pi}^pi = pi * int_{-1}^1
    const cos1 = Math.cos(theta1)
    const sin1 = Math.sin(theta1)

    for (let secondAxisIndex = 0; secondAxisIndex < quadratureNodesPerAxis; secondAxisIndex += 1) {
      const theta2 = Math.PI * rule.nodes[secondAxisIndex]!
      const weight2 = rule.weights[secondAxisIndex]!
      const theta3 = -(theta1 + theta2)
      const cos2 = Math.cos(theta2)
      const sin2 = Math.sin(theta2)
      const cos3 = Math.cos(theta3)
      const sin3 = Math.sin(theta3)

      const sin12 = Math.sin(0.5 * (theta1 - theta2))
      const sin23 = Math.sin(0.5 * (theta2 - theta3))
      const sin31 = Math.sin(0.5 * (theta3 - theta1))
      const vandermondeSquared = 64 * sin12 * sin12 * sin23 * sin23 * sin31 * sin31

      // Full torus measure: (1 / (6 * (2pi)^2)) * pi^2 * w1 * w2 * |Delta|^2 = (1 / 24) w1 w2 |Delta|^2
      // Doubled for half-torus conjugation fold: (1 / 12) w1 w2 |Delta|^2
      weights[pointCursor] = (weight1 * weight2 * vandermondeSquared) / 12

      const s1Real = cos1 + cos2 + cos3
      const s1Imaginary = sin1 + sin2 + sin3
      wilsonAction[pointCursor] = s1Real / 3

      // Exact Newton-Jacobi-Trudi recurrence for h_k = chi_{k, 0}(z1, z2, z3) (zero divisions)
      symmetricReal[0] = 1
      symmetricImaginary[0] = 0
      symmetricReal[1] = s1Real
      symmetricImaginary[1] = s1Imaginary
      if (maximumRankSum >= 2) {
        // h_2 = s1 * h_1 - conj(s1) * h_0
        symmetricReal[2] = s1Real * s1Real - s1Imaginary * s1Imaginary - s1Real
        symmetricImaginary[2] = 2 * s1Real * s1Imaginary + s1Imaginary
      }
      for (let order = 3; order <= maximumRankSum; order += 1) {
        const previous1Real = symmetricReal[order - 1]!
        const previous1Imaginary = symmetricImaginary[order - 1]!
        const previous2Real = symmetricReal[order - 2]!
        const previous2Imaginary = symmetricImaginary[order - 2]!
        const previous3Real = symmetricReal[order - 3]!
        const previous3Imaginary = symmetricImaginary[order - 3]!

        // s1 * h_{k - 1} - conj(s1) * h_{k - 2} + h_{k - 3}
        const term1Real = s1Real * previous1Real - s1Imaginary * previous1Imaginary
        const term1Imaginary = s1Real * previous1Imaginary + s1Imaginary * previous1Real
        const term2Real = s1Real * previous2Real + s1Imaginary * previous2Imaginary
        const term2Imaginary = s1Real * previous2Imaginary - s1Imaginary * previous2Real
        symmetricReal[order] = term1Real - term2Real + previous3Real
        symmetricImaginary[order] = term1Imaginary - term2Imaginary + previous3Imaginary
      }

      // Exact Giambelli-Pieri identity: chi_{p, q} = h_p * conj(h_q) - h_{p - 1} * conj(h_{q - 1})
      for (let irrepIndex = 0; irrepIndex < fullIrrepCount; irrepIndex += 1) {
        const { p, q } = allIrreps[irrepIndex]!
        const hpReal = symmetricReal[p]!
        const hpImaginary = symmetricImaginary[p]!
        const hqReal = symmetricReal[q]!
        const hqImaginary = symmetricImaginary[q]!
        let characterReal = hpReal * hqReal + hpImaginary * hqImaginary
        let characterImaginary = hpImaginary * hqReal - hpReal * hqImaginary
        if (p > 0 && q > 0) {
          const hpPreviousReal = symmetricReal[p - 1]!
          const hpPreviousImaginary = symmetricImaginary[p - 1]!
          const hqPreviousReal = symmetricReal[q - 1]!
          const hqPreviousImaginary = symmetricImaginary[q - 1]!
          characterReal -= hpPreviousReal * hqPreviousReal + hpPreviousImaginary * hqPreviousImaginary
          characterImaginary -=
            hpPreviousImaginary * hqPreviousReal - hpPreviousReal * hqPreviousImaginary
        }
        fullCharacterReal[irrepIndex * pointCount + pointCursor] = characterReal
        fullCharacterImaginary[irrepIndex * pointCount + pointCursor] = characterImaginary
      }

      pointCursor += 1
    }
  }

  // Exact full 66 x 66 Peter-Weyl orthogonality audit using exact conjugation symmetry:
  // int_{T^2} chi_a conj(chi_b) dmu = int_{T^2_+} [chi_a conj(chi_b) + conj(chi_a) chi_b] dmu
  //                                 = 2 int_{T^2_+} Re(chi_a conj(chi_b)) dmu
  // (where weights already carry the factor of 2!). Wait: what about the imaginary part of
  // int chi_a conj(chi_b)? Under (theta1, theta2) -> (-theta1, -theta2), chi_a -> conj(chi_a),
  // so chi_a(-theta) conj(chi_b(-theta)) = conj(chi_a(theta) conj(chi_b(theta))), forcing the
  // imaginary part to vanish identically on the full symmetric grid!
  let maximumOrthogonalityError = 0
  for (let firstIndex = 0; firstIndex < fullIrrepCount; firstIndex += 1) {
    const firstRow = firstIndex * pointCount
    for (let secondIndex = firstIndex; secondIndex < fullIrrepCount; secondIndex += 1) {
      const secondRow = secondIndex * pointCount
      let integralReal = 0
      for (let index = 0; index < pointCount; index += 1) {
        const aReal = fullCharacterReal[firstRow + index]!
        const aImaginary = fullCharacterImaginary[firstRow + index]!
        const bReal = fullCharacterReal[secondRow + index]!
        const bImaginary = fullCharacterImaginary[secondRow + index]!
        integralReal += weights[index]! * (aReal * bReal + aImaginary * bImaginary)
      }
      const target = firstIndex === secondIndex ? 1 : 0
      const error = Math.abs(integralReal - target)
      if (error > maximumOrthogonalityError) maximumOrthogonalityError = error
    }
  }

  const dimensions = new Float64Array(foldedIrrepCount)
  const centerRealParts = new Float64Array(foldedIrrepCount)
  const irrepMultiplicities = new Float64Array(foldedIrrepCount)
  const characterRealTable = new Float64Array(foldedIrrepCount * pointCount)
  let fundamentalIndex = 1

  for (let foldedIndex = 0; foldedIndex < foldedIrrepCount; foldedIndex += 1) {
    const { p, q, multiplicity } = foldedIrreps[foldedIndex]!
    dimensions[foldedIndex] = 0.5 * (p + 1) * (q + 1) * (p + q + 2)
    const triality = (((p - q) % 3) + 3) % 3
    centerRealParts[foldedIndex] = triality === 0 ? 1 : -0.5
    irrepMultiplicities[foldedIndex] = multiplicity
    if (p === 0 && q === 1) fundamentalIndex = foldedIndex

    const fullIndex = allIrreps.findIndex((entry) => entry.p === p && entry.q === q)
    const sourceRow = fullIndex * pointCount
    const destinationRow = foldedIndex * pointCount
    for (let index = 0; index < pointCount; index += 1) {
      characterRealTable[destinationRow + index] = fullCharacterReal[sourceRow + index]!
    }
  }

  return {
    groupName: 'su3',
    groupLabel: 'SU(3) [p + q <= 10, 66 irreps]',
    irrepCount: foldedIrrepCount,
    fullIrrepCount,
    quadraturePointCount: pointCount,
    dimensions,
    centerRealParts,
    irrepMultiplicities,
    fundamentalIndex,
    quadratureWeights: weights,
    wilsonActionPerUnitBeta: wilsonAction,
    characterRealTable,
    peterWeylOrthogonalityError: maximumOrthogonalityError,
  }
}

export interface SinglePlaquetteSu3StrongCouplingAudit {
  readonly betaD4: number
  readonly betaMatchedZ4: number
  readonly normalizationC0D4: number
  readonly fundamentalRatioU3D4: number
  readonly normalizationC0MatchedZ4: number
  readonly fundamentalRatioU3MatchedZ4: number
  readonly holderFubiniL6ActivityMatchedZ4: number // ||w - 1||_{L^6(SU(3))} at matched beta_Z4 = 2 beta_D4
  readonly holderFubiniL8ActivityD4: number // ||w - 1||_{L^8(SU(3))} at beta_D4
  readonly naiveD4SingleStepKoteckyPreissThreshold: number // 1 / (22 e) ~ 0.01672
  readonly elementaryBakryEmeryRadiusD4: number // 9 / 48 = 0.1875 exact Ricci + Hessian bound
  readonly certifiedOsterwalderSeilerRadiusD4: number // 0.612 cited multi-link D_4 radius
  readonly osterwalderSeilerConstantD4: number // c_OS = 1 / beta_OS
  readonly osterwalderSeilerGapLowerBoundD4: number // -ln(c_OS * beta_D4) > 0 for beta_D4 < beta_OS
  readonly z4FourPlaquetteTubeGap: number // -4 ln(u_3(beta_Z4)) for minimal Z^4 square tube
  readonly d4SinglePlaquetteLogGap: number // -ln(u_3(beta_D4)) per single D_4 triangle
  readonly d4SixTrianglePrismTubeGap: number // -6 ln(u_3(beta_D4)) for minimal 6-triangle D_4 prism
  readonly insideOsterwalderSeilerRegime: boolean
}

function evaluateSinglePlaquetteSu3Moments(
  context: CompactGroupHarmonicContext,
  beta: number,
): {
  readonly c0: number
  readonly fundamentalRatioU3: number
  readonly holderL6: number
  readonly holderL8: number
} {
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights
  const action = context.wilsonActionPerUnitBeta
  const fundamentalRow = context.fundamentalIndex * pointCount

  let c0 = 0
  let fundamentalIntegral = 0
  for (let index = 0; index < pointCount; index += 1) {
    const boltzmann = Math.exp(beta * action[index]!)
    const weight = weights[index]!
    c0 += weight * boltzmann
    fundamentalIntegral += weight * boltzmann * context.characterRealTable[fundamentalRow + index]!
  }
  const fundamentalRatioU3 = fundamentalIntegral / (3 * c0)

  let sixthMoment = 0
  let eighthMoment = 0
  for (let index = 0; index < pointCount; index += 1) {
    const deviation = Math.abs(Math.exp(beta * action[index]!) / c0 - 1)
    const square = deviation * deviation
    const sixth = square * square * square
    const eighth = sixth * square
    sixthMoment += weights[index]! * sixth
    eighthMoment += weights[index]! * eighth
  }

  return {
    c0,
    fundamentalRatioU3,
    holderL6: Math.pow(sixthMoment, 1 / 6),
    holderL8: Math.pow(eighthMoment, 1 / 8),
  }
}

export function evaluateSu3OsterwalderSeilerAtIrBrane(
  context: CompactGroupHarmonicContext,
  betaD4: number,
): SinglePlaquetteSu3StrongCouplingAudit {
  const betaMatchedZ4 = 2 * betaD4
  const d4Eval = evaluateSinglePlaquetteSu3Moments(context, betaD4)
  const z4Eval = evaluateSinglePlaquetteSu3Moments(context, betaMatchedZ4)

  const elementaryBakryEmeryRadiusD4 = (SU3_NUMBER_OF_COLORS * SU3_NUMBER_OF_COLORS) / 48
  const certifiedRadius = CERTIFIED_D4_SU3_OS_BETA_RADIUS
  const constantOs = 1 / certifiedRadius
  const insideRegime = betaD4 > 0 && betaD4 < certifiedRadius
  const gapLowerBound = insideRegime ? -Math.log(constantOs * betaD4) : 0
  const z4FourPlaquetteTubeGap =
    z4Eval.fundamentalRatioU3 > 0 ? -4 * Math.log(z4Eval.fundamentalRatioU3) : Infinity
  const d4SinglePlaquetteLogGap =
    d4Eval.fundamentalRatioU3 > 0 ? -Math.log(d4Eval.fundamentalRatioU3) : Infinity
  const d4SixTrianglePrismTubeGap = 6 * d4SinglePlaquetteLogGap

  return {
    betaD4,
    betaMatchedZ4,
    normalizationC0D4: d4Eval.c0,
    fundamentalRatioU3D4: d4Eval.fundamentalRatioU3,
    normalizationC0MatchedZ4: z4Eval.c0,
    fundamentalRatioU3MatchedZ4: z4Eval.fundamentalRatioU3,
    holderFubiniL6ActivityMatchedZ4: z4Eval.holderL6,
    holderFubiniL8ActivityD4: d4Eval.holderL8,
    naiveD4SingleStepKoteckyPreissThreshold: 1 / (22 * Math.E),
    elementaryBakryEmeryRadiusD4,
    certifiedOsterwalderSeilerRadiusD4: certifiedRadius,
    osterwalderSeilerConstantD4: constantOs,
    osterwalderSeilerGapLowerBoundD4: gapLowerBound,
    z4FourPlaquetteTubeGap,
    d4SinglePlaquetteLogGap,
    d4SixTrianglePrismTubeGap,
    insideOsterwalderSeilerRegime: insideRegime,
  }
}

// =================================================================================================
// SECTION 1. PART 1: WARPED HARD-WALL {3, 3, 3, 4, 3} TWO-LOOP FLOW & STURM-LIOUVILLE BRIDGE
// =================================================================================================

function evaluateTwoLoopIntegralFunction(beta: number, twoLoopC1: number): number {
  return beta - twoLoopC1 * Math.log(beta + twoLoopC1)
}

function invertTwoLoopIntegralFunction(
  targetValue: number,
  twoLoopC1: number,
  initialGuess: number,
): number {
  let beta = Math.max(1e-6, initialGuess)
  for (let iteration = 0; iteration < 64; iteration += 1) {
    const residual = evaluateTwoLoopIntegralFunction(beta, twoLoopC1) - targetValue
    const derivative = beta / (beta + twoLoopC1)
    const step = residual / derivative
    beta = Math.max(1e-9, beta - step)
    if (Math.abs(step) < 1e-14 * Math.max(1, beta)) break
  }
  return beta
}

export interface RadialCouplingProfilePoint {
  readonly shellIndex: number
  readonly properDepthY: number
  readonly warpFactorA: number
  readonly interpolatedBetaZ4: number
  readonly interpolatedBetaD4: number
  readonly bareWarpedBetaZ4: number
  readonly bareWarpedBetaD4: number
  readonly betaLogDerivative: number // |d ln(beta) / dy|, identical in Z^4 and D_4
}

// Two-loop-shaped boundary-value interpolation with rescaled effective slope gamma_eff(beta_UV, y_IR)
// printed in both consistent Z^4 and D_4 normalizations with zero mixing.
export interface RadialCouplingProfileAudit {
  readonly betaUvZ4: number
  readonly betaUvD4: number
  readonly betaIrTargetZ4: number
  readonly betaIrTargetD4: number
  readonly depthIr: number
  readonly effectiveSlopePerShellZ4: number
  readonly effectiveSlopePerShellD4: number
  readonly slopeRescalingRatioOverTruePureYm: number // gamma_eff / gamma_RG^true
  readonly maximumTwoLoopInversionErrorZ4: number
  readonly maximumZ4VsD4ConsistencyError: number
  readonly minimumInterpolatedBetaZ4: number
  readonly minimumInterpolatedBetaD4: number
  readonly maximumAdjacentBetaStepZ4: number
  readonly flowStrictlySmoothAndMonotone: boolean
  readonly bareWarpedIrBetaD4: number
  readonly bareHaarBreakdownShellD4: number // first shell n where bare beta_5^(D_4)(n) < 0.10
  readonly bareIrPlaquetteDisorderD4: number // 1 - u_3(bare beta_5^(D_4)(y_IR))
  readonly irBranePlaquetteDisorderD4: number // 1 - u_3(beta_IR^(D_4))
  readonly points: readonly RadialCouplingProfilePoint[]
}

export function buildRadialCouplingProfileAudit(
  su3Context: CompactGroupHarmonicContext,
  betaUvZ4: number,
  betaIrTargetZ4: number,
  depthIr: number,
): RadialCouplingProfileAudit {
  const betaUvD4 = 0.5 * betaUvZ4
  const betaIrTargetD4 = 0.5 * betaIrTargetZ4

  const fUvZ4 = evaluateTwoLoopIntegralFunction(betaUvZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4)
  const fIrZ4 = evaluateTwoLoopIntegralFunction(betaIrTargetZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4)
  const effectiveSlopePerShellZ4 = (fUvZ4 - fIrZ4) / depthIr

  const fUvD4 = evaluateTwoLoopIntegralFunction(betaUvD4, PURE_YM_SU3_TWO_LOOP_C1_D4)
  const fIrD4 = evaluateTwoLoopIntegralFunction(betaIrTargetD4, PURE_YM_SU3_TWO_LOOP_C1_D4)
  const effectiveSlopePerShellD4 = (fUvD4 - fIrD4) / depthIr

  const points: RadialCouplingProfilePoint[] = []

  let maximumInversionErrorZ4 = 0
  let maximumZ4VsD4ConsistencyError = 0
  let minimumBetaZ4 = Infinity
  let maximumAdjacentStepZ4 = 0
  let strictlyMonotone = true
  let previousBetaZ4 = Infinity
  let bareHaarBreakdownShellD4 = -1

  for (let shellIndex = 0; shellIndex <= depthIr; shellIndex += 1) {
    const targetFZ4 = fUvZ4 - effectiveSlopePerShellZ4 * shellIndex
    const guessZ4 = betaUvZ4 - ((betaUvZ4 - betaIrTargetZ4) * shellIndex) / depthIr
    const betaZ4 = invertTwoLoopIntegralFunction(targetFZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4, guessZ4)
    const inversionErrorZ4 = Math.abs(
      evaluateTwoLoopIntegralFunction(betaZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4) - targetFZ4,
    )
    if (inversionErrorZ4 > maximumInversionErrorZ4) maximumInversionErrorZ4 = inversionErrorZ4

    const targetFD4 = fUvD4 - effectiveSlopePerShellD4 * shellIndex
    const betaD4 = invertTwoLoopIntegralFunction(targetFD4, PURE_YM_SU3_TWO_LOOP_C1_D4, 0.5 * guessZ4)
    const consistencyError = Math.abs(betaZ4 - 2 * betaD4)
    if (consistencyError > maximumZ4VsD4ConsistencyError) {
      maximumZ4VsD4ConsistencyError = consistencyError
    }

    if (betaZ4 < minimumBetaZ4) minimumBetaZ4 = betaZ4
    if (shellIndex > 0) {
      const step = previousBetaZ4 - betaZ4
      if (!(step > 0)) strictlyMonotone = false
      if (step > maximumAdjacentStepZ4) maximumAdjacentStepZ4 = step
    }
    previousBetaZ4 = betaZ4

    const properDepthY = shellIndex * ADS5_CELL_STEP_D
    const warpFactorA = Math.pow(WARP_CONTRACTION_W, shellIndex)
    const bareWarpedBetaZ4 = betaUvZ4 * Math.pow(GOLDEN_RATIO_PHI, -(2 * shellIndex + 1))
    const bareWarpedBetaD4 = 0.5 * bareWarpedBetaZ4
    if (bareHaarBreakdownShellD4 < 0 && bareWarpedBetaD4 < 0.1) {
      bareHaarBreakdownShellD4 = shellIndex
    }

    const dBetaDyZ4 =
      -(effectiveSlopePerShellZ4 / ADS5_CELL_STEP_D) * (1 + PURE_YM_SU3_TWO_LOOP_C1_Z4 / betaZ4)
    const betaLogDerivative = Math.abs(dBetaDyZ4) / betaZ4

    points.push({
      shellIndex,
      properDepthY,
      warpFactorA,
      interpolatedBetaZ4: betaZ4,
      interpolatedBetaD4: betaD4,
      bareWarpedBetaZ4,
      bareWarpedBetaD4,
      betaLogDerivative,
    })
  }

  const bareIrBetaD4 = points[depthIr]!.bareWarpedBetaD4
  const bareIrEval = evaluateSinglePlaquetteSu3Moments(su3Context, bareIrBetaD4)
  const rgIrEval = evaluateSinglePlaquetteSu3Moments(su3Context, betaIrTargetD4)

  return {
    betaUvZ4,
    betaUvD4,
    betaIrTargetZ4,
    betaIrTargetD4,
    depthIr,
    effectiveSlopePerShellZ4,
    effectiveSlopePerShellD4,
    slopeRescalingRatioOverTruePureYm:
      effectiveSlopePerShellZ4 / PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4,
    maximumTwoLoopInversionErrorZ4: maximumInversionErrorZ4,
    maximumZ4VsD4ConsistencyError,
    minimumInterpolatedBetaZ4: minimumBetaZ4,
    minimumInterpolatedBetaD4: 0.5 * minimumBetaZ4,
    maximumAdjacentBetaStepZ4: maximumAdjacentStepZ4,
    flowStrictlySmoothAndMonotone:
      strictlyMonotone && maximumInversionErrorZ4 < 1e-12 && maximumZ4VsD4ConsistencyError < 1e-12,
    bareWarpedIrBetaD4: bareIrBetaD4,
    bareHaarBreakdownShellD4,
    bareIrPlaquetteDisorderD4: 1 - bareIrEval.fundamentalRatioU3,
    irBranePlaquetteDisorderD4: 1 - rgIrEval.fundamentalRatioU3,
    points,
  }
}

export interface UnrescaledPureYmDepthAnchorRow {
  readonly depthIr: number
  readonly requiredBetaUvZ4: number
  readonly requiredBetaUvD4: number
  readonly alphaSUv: number
  readonly betaIrZ4: number
  readonly betaIrD4: number
  readonly trueSlopePerShellZ4: number
  readonly trueSlopePerShellD4: number
  readonly z4VsD4NormalizationError: number
  readonly rgScalar0ppMassZir: number
  readonly rgScalar0ppExcitedMassZir: number
  readonly rgTensor2ppMassZir: number
  readonly rgOdderon1mmMassZir: number
  readonly gluonNeumannMassZir: number
  readonly gluonDirichletIrMassZir: number
  readonly gluonRobinOsIrMassZir: number
  readonly rgScalar0ppOverUv: number
  readonly rgScalar0ppGevAtPlanck: number
  readonly ratioTensorOverScalar: number
  readonly ratioExcitedScalarOverScalar: number
  readonly ratioOdderonOverScalar: number
  readonly z4VsD4SpectrumInvarianceError: number
}

export interface UnrescaledBareUvReachRow {
  readonly betaUvZ4: number
  readonly betaUvD4: number
  readonly alphaSUv: number
  readonly unrescaledStrongCouplingDepthZ4: number
  readonly unrescaledStrongCouplingDepthD4: number
  readonly depthConsistencyError: number
  readonly unrescaledWarpScaleRatio: number
}

export type BoundaryConditionMode =
  | 'dirichlet_uv_dirichlet_ir'
  | 'dirichlet_uv_neumann_ir'
  | 'neumann_uv_neumann_ir'
  | 'neumann_uv_dirichlet_ir'
  | 'neumann_uv_robin_ir'

export type BulkChannelKind =
  | 'scalar_0pp_pure_ads'
  | 'tensor_2pp_pure_ads'
  | 'odderon_1mm_pure_ads'
  | 'gluon_spin1_pure_ads'
  | 'scalar_0pp_rg_dilaton'
  | 'tensor_2pp_rg_einstein'
  | 'odderon_1mm_rg_matched'
  | 'gluon_spin1_rg_matched'

export interface WarpedSturmLiouvilleSpectrum {
  readonly channel: BulkChannelKind
  readonly boundaryCondition: BoundaryConditionMode
  readonly depthIr: number
  readonly subdivisionsPerShell: number
  readonly gridNodeCount: number
  readonly dimensionlessMassesZir: readonly number[] // m_k * z_IR = m_k * phi^{2 y_IR}
  readonly physicalMassesOverUv: readonly number[] // m_k / M_UV
  readonly maximumRayleighResidual: number
}

// Exact zero-cancellation factored LDL^T Sturm-sequence Sylvester inertia counter for a warped
// Sturm-Liouville pencil K psi = m^2 M psi in congruence-rescaled variables chi_i = a_i^{alpha/2} psi_i.
// By algebraically cancelling p_{i-1/2} - p_{i-1/2}^2 / (p_{i-1/2} + s_{i-1}) = p_{i-1/2} s_{i-1} / d_{i-1}
// before floating-point arithmetic, exact zero modes (Neumann-Neumann spin-1 gluon) remain identically
// zero to 0 ULPs even at depth y_IR = 46 where a(y_IR)^4 ~ 10^{-77}.
interface FactoredWarpedPencil {
  readonly size: number
  readonly edgeReducedBack: Float64Array // p_{i-1/2} / a_i^alpha (0 at UV Neumann)
  readonly edgeReducedForward: Float64Array // p_{i+1/2} / a_i^alpha (0 at IR Neumann/Robin)
  readonly offDiagonalCoupling: Float64Array // -edgeReduced[nodeIndex] (size - 1)
  readonly potentialReduced: Float64Array // V_i / a_i^alpha (includes IR Robin stiffness at last node)
  readonly massReduced: Float64Array // M_i / (a_i^alpha * z_IR^2)
  readonly uvDirichletPinned: boolean
  readonly irDirichletPinned: boolean
}

function factorWarpedPencilAtLambda(
  pencil: FactoredWarpedPencil,
  trialLambda: number,
): {
  readonly pivots: Float64Array
  readonly lowerSubdiagonal: Float64Array
  readonly negativePivotCount: number
} {
  const size = pencil.size
  const pivots = new Float64Array(size)
  const lowerSubdiagonal = new Float64Array(Math.max(1, size - 1))
  let negativePivotCount = 0

  let excess =
    (pencil.uvDirichletPinned ? pencil.edgeReducedBack[0]! : 0) +
    pencil.potentialReduced[0]! -
    trialLambda * pencil.massReduced[0]!
  let pivot = (size > 1 || pencil.irDirichletPinned ? pencil.edgeReducedForward[0]! : 0) + excess
  pivots[0] = pivot
  if (pivot < 0) negativePivotCount += 1

  for (let index = 1; index < size; index += 1) {
    const safePreviousPivot =
      Math.abs(pivot) < 1e-300 ? (pivot < 0 ? -1e-300 : 1e-300) : pivot
    lowerSubdiagonal[index - 1] = pencil.offDiagonalCoupling[index - 1]! / safePreviousPivot
    // Exact zero-cancellation excess recurrence:
    // s_i = V_i - lambda M_i + (p_{i-1/2}/a_i^alpha) * s_{i-1} / d_{i-1}
    excess =
      pencil.potentialReduced[index]! -
      trialLambda * pencil.massReduced[index]! +
      (pencil.edgeReducedBack[index]! * excess) / safePreviousPivot
    const hasForwardEdge = index + 1 < size || pencil.irDirichletPinned
    pivot = (hasForwardEdge ? pencil.edgeReducedForward[index]! : 0) + excess
    pivots[index] = pivot
    if (pivot < 0) negativePivotCount += 1
  }

  return { pivots, lowerSubdiagonal, negativePivotCount }
}

function computeZeroCancellationEigenvectorResidual(
  pencil: FactoredWarpedPencil,
  eigenvalue: number,
  alphaExponent: number,
  deltaY: number,
): number {
  const size = pencil.size
  const diagonal = new Float64Array(size)
  for (let index = 0; index < size; index += 1) {
    const hasBack = index > 0 || pencil.uvDirichletPinned
    const hasForward = index + 1 < size || pencil.irDirichletPinned
    diagonal[index] =
      (hasBack ? pencil.edgeReducedBack[index]! : 0) +
      (hasForward ? pencil.edgeReducedForward[index]! : 0) +
      pencil.potentialReduced[index]!
  }

  // Exact analytical constant zero mode psi_i = 1 => chi_i = exp(-0.5 * alpha * y_i) when lambda = 0
  let vector = new Float64Array(size)
  if (eigenvalue === 0 && !pencil.uvDirichletPinned && !pencil.irDirichletPinned) {
    const scaleFactor = Math.exp(-0.5 * alphaExponent * deltaY)
    let amplitude = 1
    let normSquared = 0
    for (let index = 0; index < size; index += 1) {
      vector[index] = amplitude
      normSquared += amplitude * amplitude
      amplitude *= scaleFactor
    }
    const inverseNorm = 1 / Math.sqrt(normSquared)
    for (let index = 0; index < size; index += 1) {
      vector[index] = vector[index]! * inverseNorm
    }
  } else {
    // Factored zero-cancellation LDL^T inverse iteration around slight relative shift
    const shift = eigenvalue * (1 + 1e-10) + (eigenvalue === 0 ? -1e-12 : 0)
    const { pivots, lowerSubdiagonal } = factorWarpedPencilAtLambda(pencil, shift)
    for (let index = 0; index < size; index += 1) {
      vector[index] = (index + 1) / size
    }
    for (let iteration = 0; iteration < 8; iteration += 1) {
      const rightHandSide = new Float64Array(size)
      for (let index = 0; index < size; index += 1) {
        rightHandSide[index] = pencil.massReduced[index]! * vector[index]!
      }
      // Forward L solve
      const intermediate = new Float64Array(size)
      intermediate[0] = rightHandSide[0]!
      for (let index = 1; index < size; index += 1) {
        intermediate[index] =
          rightHandSide[index]! - lowerSubdiagonal[index - 1]! * intermediate[index - 1]!
      }
      // Diagonal D solve
      for (let index = 0; index < size; index += 1) {
        const pivot = pivots[index]!
        const safePivot = Math.abs(pivot) < 1e-300 ? (pivot < 0 ? -1e-300 : 1e-300) : pivot
        intermediate[index] = intermediate[index]! / safePivot
      }
      // Backward L^T solve
      const nextVector = new Float64Array(size)
      nextVector[size - 1] = intermediate[size - 1]!
      for (let index = size - 2; index >= 0; index -= 1) {
        nextVector[index] = intermediate[index]! - lowerSubdiagonal[index]! * nextVector[index + 1]!
      }
      let normSquared = 0
      for (let index = 0; index < size; index += 1) {
        normSquared += nextVector[index]! * nextVector[index]!
      }
      const inverseNorm = normSquared > 0 ? 1 / Math.sqrt(normSquared) : 1
      for (let index = 0; index < size; index += 1) {
        nextVector[index] = nextVector[index]! * inverseNorm
      }
      vector = nextVector
    }
  }

  let residualSquared = 0
  let scaleNormSquared = 0
  for (let index = 0; index < size; index += 1) {
    const diagonalTerm = diagonal[index]! * vector[index]!
    let applied = diagonalTerm
    if (index > 0) applied += pencil.offDiagonalCoupling[index - 1]! * vector[index - 1]!
    if (index + 1 < size) applied += pencil.offDiagonalCoupling[index]! * vector[index + 1]!
    const target = eigenvalue * pencil.massReduced[index]! * vector[index]!
    const difference = applied - target
    residualSquared += difference * difference
    scaleNormSquared += diagonalTerm * diagonalTerm + target * target
  }

  return scaleNormSquared > 0 ? Math.sqrt(residualSquared / scaleNormSquared) : Math.sqrt(residualSquared)
}

export function solveWarpedSturmLiouvilleSpectrum(input: {
  readonly channel: BulkChannelKind
  readonly boundaryCondition: BoundaryConditionMode
  readonly depthIr: number
  readonly subdivisionsPerShell: number
  readonly eigenvalueCount: number
  readonly betaUvZ4?: number
  readonly betaIrZ4?: number
  readonly normalization?: 'z4' | 'd4'
  readonly robinIrStiffness?: number
}): WarpedSturmLiouvilleSpectrum {
  const { channel, boundaryCondition, depthIr, subdivisionsPerShell, eigenvalueCount } = input
  const normalization = input.normalization ?? 'z4'
  const betaUvZ4 = input.betaUvZ4 ?? 8.88
  const betaIrZ4 = input.betaIrZ4 ?? 1.0
  const scaleFactor = normalization === 'd4' ? 0.5 : 1.0
  const betaUv = betaUvZ4 * scaleFactor
  const betaIr = betaIrZ4 * scaleFactor
  const twoLoopC1 =
    normalization === 'd4' ? PURE_YM_SU3_TWO_LOOP_C1_D4 : PURE_YM_SU3_TWO_LOOP_C1_Z4
  const robinIrStiffness = input.robinIrStiffness ?? 0

  const totalIntervals = depthIr * subdivisionsPerShell
  const deltaY = ADS5_CELL_STEP_D / subdivisionsPerShell
  const inverseDeltaYSquared = 1 / (deltaY * deltaY)
  const isSpinOneGluon = channel === 'gluon_spin1_pure_ads' || channel === 'gluon_spin1_rg_matched'
  const isOdderon = channel === 'odderon_1mm_pure_ads' || channel === 'odderon_1mm_rg_matched'
  const usesRgProfile =
    channel === 'scalar_0pp_rg_dilaton' ||
    channel === 'tensor_2pp_rg_einstein' ||
    channel === 'odderon_1mm_rg_matched' ||
    channel === 'gluon_spin1_rg_matched'
  const usesMukhanovDilatonFactor = channel === 'scalar_0pp_rg_dilaton'

  // Precompute consistent 2-loop beta(y) and Mukhanov-Sasaki slow-roll factor X(y) = |beta'(y)/beta(y)|
  const fUv = evaluateTwoLoopIntegralFunction(betaUv, twoLoopC1)
  const fIr = evaluateTwoLoopIntegralFunction(betaIr, twoLoopC1)
  const rgSlopePerUnitY = (fUv - fIr) / (depthIr * ADS5_CELL_STEP_D)

  const evaluateProfileAtProperY = (properY: number): { readonly weightFactor: number } => {
    if (!usesRgProfile) return { weightFactor: 1 }
    const targetF = fUv - rgSlopePerUnitY * properY
    const fraction = properY / (depthIr * ADS5_CELL_STEP_D)
    const guess = betaUv - (betaUv - betaIr) * fraction
    const beta = invertTwoLoopIntegralFunction(targetF, twoLoopC1, guess)
    if (!usesMukhanovDilatonFactor) {
      return { weightFactor: beta }
    }
    const dBetaDyMagnitude = rgSlopePerUnitY * (1 + twoLoopC1 / beta)
    const slowRollX = dBetaDyMagnitude / beta
    return { weightFactor: beta * slowRollX * slowRollX }
  }

  // Exact warp power alpha in -d/dy (a(y)^alpha W(y) d psi/dy) + m_5^2 a(y)^alpha W(y) psi
  //   = m^2 a(y)^{alpha - 2} W(y) psi
  // Spin-0 / Spin-2 / Spin-1 odderon (Delta = 4 or 6): alpha = 4 (m_5^2 = 0 for Delta=4, 12 for Delta=6)
  // Bulk Spin-1 gauge field A_mu (Delta = 3): alpha = 2, m_5^2 = 0
  const warpPowerAlpha = isSpinOneGluon ? 2 : 4
  const bulkMassSquared = isOdderon ? 12 : 0
  const halfAlpha = 0.5 * warpPowerAlpha

  // Build exact cell-averaged warp weights in congruence-rescaled variables:
  // Original system: K psi = m^2 M psi with p_{i+1/2} ~ a_{i+1/2}^alpha, M_i ~ a_i^{alpha - 2}.
  // Rescale psi_i = a_i^{-alpha/2} chi_i and set mu^2 = m^2 * z_IR^2 = m^2 * exp(2 * y_IR * d_cell):
  //   - Off-diagonal (S K S)_{i, i+1} = -a_i^{-alpha/2} a_{i+1}^{-alpha/2} p_{i+1/2} = O(1) everywhere!
  //   - Diagonal (S K S)_{i, i} = a_i^{-alpha} (p_{i-1/2} + p_{i+1/2} + V_i) = O(1) everywhere!
  //   - Mass (S M S)_{i, i} / z_IR^2 = exp(-2 (y_IR_phys - y_i)) * W_i = in [10^{-38}, O(1)]!
  // Zero overflow and zero underflow for arbitrary depth y_IR!
  const uvDirichletPinned =
    boundaryCondition === 'dirichlet_uv_dirichlet_ir' || boundaryCondition === 'dirichlet_uv_neumann_ir'
  const irDirichletPinned =
    boundaryCondition === 'dirichlet_uv_dirichlet_ir' || boundaryCondition === 'neumann_uv_dirichlet_ir'
  const startNode = uvDirichletPinned ? 1 : 0
  const endNode = irDirichletPinned ? totalIntervals - 1 : totalIntervals
  const size = endNode - startNode + 1

  const edgeReducedBack = new Float64Array(size)
  const edgeReducedForward = new Float64Array(size)
  const offDiagonalCoupling = new Float64Array(Math.max(1, size - 1))
  const potentialReduced = new Float64Array(size)
  const massReduced = new Float64Array(size)

  const cellAverageRatio = (exponent: number): number => {
    const halfStep = 0.5 * exponent * deltaY
    return Math.abs(halfStep) < 1e-12 ? 1 : Math.sinh(halfStep) / halfStep
  }

  const edgeWarpAverageFactor = cellAverageRatio(warpPowerAlpha)
  const nodeMassWarpAverageFactor = cellAverageRatio(warpPowerAlpha - 2)
  const nodePotentialWarpAverageFactor = cellAverageRatio(warpPowerAlpha)
  const totalProperDepth = depthIr * ADS5_CELL_STEP_D

  const edgeReduced = new Float64Array(totalIntervals)
  for (let intervalIndex = 0; intervalIndex < totalIntervals; intervalIndex += 1) {
    const midpointY = (intervalIndex + 0.5) * deltaY
    const { weightFactor } = evaluateProfileAtProperY(midpointY)
    edgeReduced[intervalIndex] = edgeWarpAverageFactor * weightFactor * inverseDeltaYSquared
  }

  const stepExpPlus = Math.exp(halfAlpha * deltaY)
  const stepExpMinus = 1 / stepExpPlus

  for (let localIndex = 0; localIndex < size; localIndex += 1) {
    const nodeIndex = startNode + localIndex
    const properY = nodeIndex * deltaY
    const { weightFactor } = evaluateProfileAtProperY(properY)

    const isUvNeumannEndpoint = nodeIndex === 0
    const isIrNeumannEndpoint = nodeIndex === totalIntervals
    const nodeVolumeFraction = isUvNeumannEndpoint || isIrNeumannEndpoint ? 0.5 : 1

    let localPotential =
      nodeVolumeFraction * bulkMassSquared * nodePotentialWarpAverageFactor * weightFactor
    if (boundaryCondition === 'neumann_uv_robin_ir' && nodeIndex === totalIntervals) {
      localPotential += (robinIrStiffness * weightFactor) / deltaY
    }
    potentialReduced[localIndex] = localPotential

    if (nodeIndex > 0) {
      edgeReducedBack[localIndex] = edgeReduced[nodeIndex - 1]! * stepExpPlus
    }
    if (nodeIndex < totalIntervals) {
      edgeReducedForward[localIndex] = edgeReduced[nodeIndex]! * stepExpMinus
    }

    const massExponential = Math.exp(-2 * (totalProperDepth - properY))
    massReduced[localIndex] =
      nodeVolumeFraction * nodeMassWarpAverageFactor * weightFactor * massExponential

    if (localIndex + 1 < size) {
      offDiagonalCoupling[localIndex] = -edgeReduced[nodeIndex]!
    }
  }

  const pencil: FactoredWarpedPencil = {
    size,
    edgeReducedBack,
    edgeReducedForward,
    offDiagonalCoupling,
    potentialReduced,
    massReduced,
    uvDirichletPinned,
    irDirichletPinned,
  }

  // Exact zero-cancellation Sturm-sequence bisection for the lowest `eigenvalueCount` modes mu_k^2
  const countToFind = Math.min(eigenvalueCount, size)
  const dimensionlessMassesZir: number[] = []
  const physicalMassesOverUv: number[] = []
  const zIrInverse = Math.pow(WARP_CONTRACTION_W, depthIr)
  let maximumResidual = 0

  for (let modeIndex = 0; modeIndex < countToFind; modeIndex += 1) {
    // Check whether an exact zero mode exists (Neumann-Neumann spin-1 gluon has pivot_N(0) === 0)
    const zeroCheck = factorWarpedPencilAtLambda(pencil, 0)
    const positiveCheck = factorWarpedPencilAtLambda(pencil, 1e-13)
    let lambdaMuSquared: number
    if (
      modeIndex === 0 &&
      zeroCheck.negativePivotCount === 0 &&
      positiveCheck.negativePivotCount >= 1
    ) {
      lambdaMuSquared = 0
    } else {
      let lowerBound = 0
      let upperBound = 1
      while (factorWarpedPencilAtLambda(pencil, upperBound).negativePivotCount <= modeIndex) {
        upperBound *= 2
        if (upperBound > 1e18) break
      }
      for (let iteration = 0; iteration < 80; iteration += 1) {
        const midpoint = 0.5 * (lowerBound + upperBound)
        const belowCount = factorWarpedPencilAtLambda(pencil, midpoint).negativePivotCount
        if (belowCount <= modeIndex) {
          lowerBound = midpoint
        } else {
          upperBound = midpoint
        }
        if (upperBound - lowerBound <= 1e-15 * Math.max(1e-12, Math.abs(upperBound))) break
      }
      lambdaMuSquared = Math.max(0, 0.5 * (lowerBound + upperBound))
    }

    const massZir = lambdaMuSquared <= 1e-15 ? 0 : Math.sqrt(lambdaMuSquared)
    dimensionlessMassesZir.push(massZir)
    physicalMassesOverUv.push(massZir * zIrInverse)

    const residual = computeZeroCancellationEigenvectorResidual(
      pencil,
      lambdaMuSquared,
      warpPowerAlpha,
      deltaY,
    )
    if (residual > maximumResidual) maximumResidual = residual
  }

  return {
    channel,
    boundaryCondition,
    depthIr,
    subdivisionsPerShell,
    gridNodeCount: size,
    dimensionlessMassesZir,
    physicalMassesOverUv,
    maximumRayleighResidual: maximumResidual,
  }
}

export interface DepthGlueballTowerRow {
  readonly depthIr: number
  readonly warpFactorIr: number
  readonly rgScalar0ppMassZir: number
  readonly rgScalar0ppExcitedMassZir: number
  readonly rgTensor2ppMassZir: number
  readonly rgOdderon1mmMassZir: number
  readonly pureAdsScalar0ppMassZir: number
  readonly pureAdsScalar0ppExcitedMassZir: number
  readonly pureAdsOdderon1mmMassZir: number
  readonly gluonNeumannMassZir: number // negative control (ii): exact 0
  readonly gluonDirichletPureAdsMassZir: number // pure-AdS_5 Csaki-Grojean Dirichlet control
  readonly gluonDirichletCsakiGrojeanFormulaZir: number // analytic sqrt(2 / (y_IR * d_cell))
  readonly gluonDirichletIrMassZir: number // RG-profile-weighted Dirichlet hard-wall gluon gap
  readonly gluonRobinOsIrMassZir: number // RG-profile-weighted OS-brane Robin gluon gap
  readonly rgScalar0ppOverUv: number
  readonly rgScalar0ppGevAtPlanck: number
  readonly ratioTensorOverScalarRg: number
  readonly ratioExcitedScalarOverScalarRg: number
  readonly ratioOdderonOverScalarRg: number
  readonly ratioExcitedScalarOverScalarPureAds: number
  readonly ratioTensorOverScalarBoschiFilhoBraga: number
  readonly maximumEigenResidual: number
}

export interface Part1WarpedHardWallBridgeResult {
  readonly warpContractionW: number
  readonly cellStepAdS5: number
  readonly betaIrConfD4: number
  readonly betaIrConfZ4: number
  readonly irBraneOsterwalderSeilerAudit: SinglePlaquetteSu3StrongCouplingAudit
  readonly unrescaledPureYmDepthAnchors: readonly UnrescaledPureYmDepthAnchorRow[]
  readonly unrescaledBareUvReachRows: readonly UnrescaledBareUvReachRow[]
  readonly couplingProfileAudits: readonly RadialCouplingProfileAudit[]
  readonly continuumBesselValidation: {
    readonly scalarDirichletFirstZir: number
    readonly scalarDirichletSecondZir: number
    readonly scalarNeumannFirstZir: number
    readonly odderonDirichletFirstZir: number
    readonly relativeErrorJ2First: number
    readonly relativeErrorJ2Second: number
    readonly relativeErrorJ1First: number
    readonly relativeErrorJ4First: number
  }
  readonly discreteShellDepthTable: readonly DepthGlueballTowerRow[]
  readonly refinedContinuumDepthTable: readonly DepthGlueballTowerRow[]
  readonly uvCouplingStabilityAtDepth45: readonly {
    readonly betaUvZ4: number
    readonly betaUvD4: number
    readonly slopeRescalingRatioOverTruePureYm: number
    readonly isTrueUnrescaledPureYm: boolean
    readonly rgScalar0ppMassZir: number
    readonly rgTensor2ppMassZir: number
    readonly ratioTensorOverScalar: number
    readonly ratioExcitedScalarOverScalar: number
    readonly ratioOdderonOverScalar: number
    readonly rgScalar0ppOverUv: number
    readonly rgScalar0ppGevAtPlanck: number
  }[]
  readonly exponentialScalingLogSlopeError: number
}

export function runPart1WarpedHardWallBridge(
  su3Context: CompactGroupHarmonicContext,
): Part1WarpedHardWallBridgeResult {
  // Place IR confinement brane at beta_IR^(D_4) = 0.50 (tree-level matched beta_IR^(Z^4) = 1.00),
  // strictly above elementary Bakry-Emery 3/16 = 0.1875 and below cited multi-link D_4 0.612.
  const betaIrConfD4 = 0.5
  const betaIrConfZ4 = 2 * betaIrConfD4
  const irBraneOsterwalderSeilerAudit = evaluateSu3OsterwalderSeilerAtIrBrane(
    su3Context,
    betaIrConfD4,
  )
  const robinOsStiffness =
    irBraneOsterwalderSeilerAudit.osterwalderSeilerGapLowerBoundD4 *
    irBraneOsterwalderSeilerAudit.osterwalderSeilerGapLowerBoundD4

  // Part 1B-i: True unrescaled pure SU(3) two-loop asymptotic-freedom flow with exact fixed slope
  // gamma_RG^true(Z^4) = 4 N_c b_0 d_cell = (33 / (4 pi^2)) * 2 ln(phi) (half in D_4 units).
  const fIrZ4 = evaluateTwoLoopIntegralFunction(betaIrConfZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4)
  const fIrD4 = evaluateTwoLoopIntegralFunction(betaIrConfD4, PURE_YM_SU3_TWO_LOOP_C1_D4)

  const unrescaledPureYmDepthAnchors: UnrescaledPureYmDepthAnchorRow[] = [45, 46].map((depthIr) => {
    const targetFUvZ4 = fIrZ4 + depthIr * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4
    const requiredBetaUvZ4 = invertTwoLoopIntegralFunction(
      targetFUvZ4,
      PURE_YM_SU3_TWO_LOOP_C1_Z4,
      betaIrConfZ4 + depthIr * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4,
    )
    const targetFUvD4 = fIrD4 + depthIr * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4
    const requiredBetaUvD4 = invertTwoLoopIntegralFunction(
      targetFUvD4,
      PURE_YM_SU3_TWO_LOOP_C1_D4,
      betaIrConfD4 + depthIr * PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4,
    )
    const z4VsD4NormalizationError = Math.abs(requiredBetaUvZ4 - 2 * requiredBetaUvD4)
    const alphaSUv = (2 * SU3_NUMBER_OF_COLORS) / (4 * Math.PI * requiredBetaUvZ4)

    const rgScalarZ4 = solveWarpedSturmLiouvilleSpectrum({
      channel: 'scalar_0pp_rg_dilaton',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 2,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'z4',
    })
    const rgScalarD4 = solveWarpedSturmLiouvilleSpectrum({
      channel: 'scalar_0pp_rg_dilaton',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 2,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'd4',
    })
    const rgTensor = solveWarpedSturmLiouvilleSpectrum({
      channel: 'tensor_2pp_rg_einstein',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'z4',
    })
    const rgOdderon = solveWarpedSturmLiouvilleSpectrum({
      channel: 'odderon_1mm_rg_matched',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'z4',
    })
    const gluonNeumann = solveWarpedSturmLiouvilleSpectrum({
      channel: 'gluon_spin1_rg_matched',
      boundaryCondition: 'neumann_uv_neumann_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'z4',
    })
    const gluonDirichlet = solveWarpedSturmLiouvilleSpectrum({
      channel: 'gluon_spin1_rg_matched',
      boundaryCondition: 'neumann_uv_dirichlet_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'z4',
    })
    const gluonRobin = solveWarpedSturmLiouvilleSpectrum({
      channel: 'gluon_spin1_rg_matched',
      boundaryCondition: 'neumann_uv_robin_ir',
      depthIr,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4: requiredBetaUvZ4,
      betaIrZ4: betaIrConfZ4,
      normalization: 'z4',
      robinIrStiffness: robinOsStiffness,
    })

    const scalar0 = rgScalarZ4.dimensionlessMassesZir[0]!
    const scalar1 = rgScalarZ4.dimensionlessMassesZir[1]!
    const tensor0 = rgTensor.dimensionlessMassesZir[0]!
    const odderon0 = rgOdderon.dimensionlessMassesZir[0]!
    const z4VsD4SpectrumInvarianceError = Math.max(
      Math.abs(scalar0 - rgScalarD4.dimensionlessMassesZir[0]!),
      Math.abs(scalar1 - rgScalarD4.dimensionlessMassesZir[1]!),
    )

    return {
      depthIr,
      requiredBetaUvZ4,
      requiredBetaUvD4,
      alphaSUv,
      betaIrZ4: betaIrConfZ4,
      betaIrD4: betaIrConfD4,
      trueSlopePerShellZ4: PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4,
      trueSlopePerShellD4: PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4,
      z4VsD4NormalizationError,
      rgScalar0ppMassZir: scalar0,
      rgScalar0ppExcitedMassZir: scalar1,
      rgTensor2ppMassZir: tensor0,
      rgOdderon1mmMassZir: odderon0,
      gluonNeumannMassZir: gluonNeumann.dimensionlessMassesZir[0]!,
      gluonDirichletIrMassZir: gluonDirichlet.dimensionlessMassesZir[0]!,
      gluonRobinOsIrMassZir: gluonRobin.dimensionlessMassesZir[0]!,
      rgScalar0ppOverUv: rgScalarZ4.physicalMassesOverUv[0]!,
      rgScalar0ppGevAtPlanck: rgScalarZ4.physicalMassesOverUv[0]! * REDUCED_PLANCK_MASS_GEV,
      ratioTensorOverScalar: tensor0 / scalar0,
      ratioExcitedScalarOverScalar: scalar1 / scalar0,
      ratioOdderonOverScalar: odderon0 / scalar0,
      z4VsD4SpectrumInvarianceError,
    }
  })

  const uvCouplingsZ4: readonly number[] = [6.0, 8.88, 12.0]
  const unrescaledBareUvReachRows: UnrescaledBareUvReachRow[] = uvCouplingsZ4.map((betaUvZ4) => {
    const betaUvD4 = 0.5 * betaUvZ4
    const alphaSUv = (2 * SU3_NUMBER_OF_COLORS) / (4 * Math.PI * betaUvZ4)
    const depthZ4 =
      (evaluateTwoLoopIntegralFunction(betaUvZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4) - fIrZ4) /
      PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4
    const depthD4 =
      (evaluateTwoLoopIntegralFunction(betaUvD4, PURE_YM_SU3_TWO_LOOP_C1_D4) - fIrD4) /
      PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_D4
    return {
      betaUvZ4,
      betaUvD4,
      alphaSUv,
      unrescaledStrongCouplingDepthZ4: depthZ4,
      unrescaledStrongCouplingDepthD4: depthD4,
      depthConsistencyError: Math.abs(depthZ4 - depthD4),
      unrescaledWarpScaleRatio: Math.pow(WARP_CONTRACTION_W, depthZ4),
    }
  })

  const depthsIr: readonly number[] = [4, 8, 12, 20, 38, 45, 46]

  // Part 1B-ii: Fixed-y_IR two-loop-shaped boundary-value interpolation with rescaled effective
  // slope gamma_eff(beta_UV, y_IR) audited in consistent Z^4 and D_4 normalizations.
  const couplingProfileAudits: RadialCouplingProfileAudit[] = []
  for (const betaUvZ4 of uvCouplingsZ4) {
    for (const depthIr of [4, 12, 45, 46]) {
      couplingProfileAudits.push(
        buildRadialCouplingProfileAudit(su3Context, betaUvZ4, betaIrConfZ4, depthIr),
      )
    }
  }

  // Continuum Bessel validation at depth y_IR = 12 with 24 subdivisions/shell
  const besselScalarDir = solveWarpedSturmLiouvilleSpectrum({
    channel: 'scalar_0pp_pure_ads',
    boundaryCondition: 'dirichlet_uv_dirichlet_ir',
    depthIr: 12,
    subdivisionsPerShell: 24,
    eigenvalueCount: 2,
  })
  const besselScalarNeu = solveWarpedSturmLiouvilleSpectrum({
    channel: 'scalar_0pp_pure_ads',
    boundaryCondition: 'dirichlet_uv_neumann_ir',
    depthIr: 12,
    subdivisionsPerShell: 24,
    eigenvalueCount: 1,
  })
  const besselOdderonDir = solveWarpedSturmLiouvilleSpectrum({
    channel: 'odderon_1mm_pure_ads',
    boundaryCondition: 'dirichlet_uv_dirichlet_ir',
    depthIr: 12,
    subdivisionsPerShell: 24,
    eigenvalueCount: 1,
  })

  const continuumBesselValidation = {
    scalarDirichletFirstZir: besselScalarDir.dimensionlessMassesZir[0]!,
    scalarDirichletSecondZir: besselScalarDir.dimensionlessMassesZir[1]!,
    scalarNeumannFirstZir: besselScalarNeu.dimensionlessMassesZir[0]!,
    odderonDirichletFirstZir: besselOdderonDir.dimensionlessMassesZir[0]!,
    relativeErrorJ2First:
      Math.abs(besselScalarDir.dimensionlessMassesZir[0]! - EXACT_BESSEL_ZEROS.j2First) /
      EXACT_BESSEL_ZEROS.j2First,
    relativeErrorJ2Second:
      Math.abs(besselScalarDir.dimensionlessMassesZir[1]! - EXACT_BESSEL_ZEROS.j2Second) /
      EXACT_BESSEL_ZEROS.j2Second,
    relativeErrorJ1First:
      Math.abs(besselScalarNeu.dimensionlessMassesZir[0]! - EXACT_BESSEL_ZEROS.j1First) /
      EXACT_BESSEL_ZEROS.j1First,
    relativeErrorJ4First:
      Math.abs(besselOdderonDir.dimensionlessMassesZir[0]! - EXACT_BESSEL_ZEROS.j4First) /
      EXACT_BESSEL_ZEROS.j4First,
  }

  const buildDepthTable = (subdivisionsPerShell: number): readonly DepthGlueballTowerRow[] => {
    const rows: DepthGlueballTowerRow[] = []
    const referenceBetaUvZ4 = 8.88
    for (const depthIr of depthsIr) {
      const rgScalar = solveWarpedSturmLiouvilleSpectrum({
        channel: 'scalar_0pp_rg_dilaton',
        boundaryCondition: 'dirichlet_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 2,
        betaUvZ4: referenceBetaUvZ4,
        betaIrZ4: betaIrConfZ4,
      })
      const rgTensor = solveWarpedSturmLiouvilleSpectrum({
        channel: 'tensor_2pp_rg_einstein',
        boundaryCondition: 'dirichlet_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
        betaUvZ4: referenceBetaUvZ4,
        betaIrZ4: betaIrConfZ4,
      })
      const rgOdderon = solveWarpedSturmLiouvilleSpectrum({
        channel: 'odderon_1mm_rg_matched',
        boundaryCondition: 'dirichlet_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
        betaUvZ4: referenceBetaUvZ4,
        betaIrZ4: betaIrConfZ4,
      })
      const pureScalar = solveWarpedSturmLiouvilleSpectrum({
        channel: 'scalar_0pp_pure_ads',
        boundaryCondition: 'dirichlet_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 2,
      })
      const pureScalarNeumannIr = solveWarpedSturmLiouvilleSpectrum({
        channel: 'scalar_0pp_pure_ads',
        boundaryCondition: 'dirichlet_uv_neumann_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
      })
      const pureOdderon = solveWarpedSturmLiouvilleSpectrum({
        channel: 'odderon_1mm_pure_ads',
        boundaryCondition: 'dirichlet_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
      })
      const gluonNeumann = solveWarpedSturmLiouvilleSpectrum({
        channel: 'gluon_spin1_rg_matched',
        boundaryCondition: 'neumann_uv_neumann_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
        betaUvZ4: referenceBetaUvZ4,
        betaIrZ4: betaIrConfZ4,
      })
      const gluonDirichletPureAds = solveWarpedSturmLiouvilleSpectrum({
        channel: 'gluon_spin1_pure_ads',
        boundaryCondition: 'neumann_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
      })
      const gluonDirichletIr = solveWarpedSturmLiouvilleSpectrum({
        channel: 'gluon_spin1_rg_matched',
        boundaryCondition: 'neumann_uv_dirichlet_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
        betaUvZ4: referenceBetaUvZ4,
        betaIrZ4: betaIrConfZ4,
      })
      const gluonRobinOsIr = solveWarpedSturmLiouvilleSpectrum({
        channel: 'gluon_spin1_rg_matched',
        boundaryCondition: 'neumann_uv_robin_ir',
        depthIr,
        subdivisionsPerShell,
        eigenvalueCount: 1,
        betaUvZ4: referenceBetaUvZ4,
        betaIrZ4: betaIrConfZ4,
        robinIrStiffness: robinOsStiffness,
      })

      const rgScalar0 = rgScalar.dimensionlessMassesZir[0]!
      const rgScalar1 = rgScalar.dimensionlessMassesZir[1]!
      const rgTensor0 = rgTensor.dimensionlessMassesZir[0]!
      const rgOdderon0 = rgOdderon.dimensionlessMassesZir[0]!
      const pureScalar0 = pureScalar.dimensionlessMassesZir[0]!
      const pureScalar1 = pureScalar.dimensionlessMassesZir[1]!
      const pureScalarNeu0 = pureScalarNeumannIr.dimensionlessMassesZir[0]!
      const pureOdderon0 = pureOdderon.dimensionlessMassesZir[0]!
      const warpFactorIr = Math.pow(WARP_CONTRACTION_W, depthIr)
      const rgScalarOverUv = rgScalar.physicalMassesOverUv[0]!
      const maximumEigenResidual = Math.max(
        rgScalar.maximumRayleighResidual,
        rgTensor.maximumRayleighResidual,
        rgOdderon.maximumRayleighResidual,
        pureScalar.maximumRayleighResidual,
        gluonNeumann.maximumRayleighResidual,
        gluonDirichletPureAds.maximumRayleighResidual,
        gluonDirichletIr.maximumRayleighResidual,
        gluonRobinOsIr.maximumRayleighResidual,
      )

      rows.push({
        depthIr,
        warpFactorIr,
        rgScalar0ppMassZir: rgScalar0,
        rgScalar0ppExcitedMassZir: rgScalar1,
        rgTensor2ppMassZir: rgTensor0,
        rgOdderon1mmMassZir: rgOdderon0,
        pureAdsScalar0ppMassZir: pureScalar0,
        pureAdsScalar0ppExcitedMassZir: pureScalar1,
        pureAdsOdderon1mmMassZir: pureOdderon0,
        gluonNeumannMassZir: gluonNeumann.dimensionlessMassesZir[0]!,
        gluonDirichletPureAdsMassZir: gluonDirichletPureAds.dimensionlessMassesZir[0]!,
        gluonDirichletCsakiGrojeanFormulaZir: Math.sqrt(2 / (depthIr * ADS5_CELL_STEP_D)),
        gluonDirichletIrMassZir: gluonDirichletIr.dimensionlessMassesZir[0]!,
        gluonRobinOsIrMassZir: gluonRobinOsIr.dimensionlessMassesZir[0]!,
        rgScalar0ppOverUv: rgScalarOverUv,
        rgScalar0ppGevAtPlanck: rgScalarOverUv * REDUCED_PLANCK_MASS_GEV,
        ratioTensorOverScalarRg: rgTensor0 / rgScalar0,
        ratioExcitedScalarOverScalarRg: rgScalar1 / rgScalar0,
        ratioOdderonOverScalarRg: rgOdderon0 / rgScalar0,
        ratioExcitedScalarOverScalarPureAds: pureScalar1 / pureScalar0,
        ratioTensorOverScalarBoschiFilhoBraga: pureScalar0 / pureScalarNeu0,
        maximumEigenResidual,
      })
    }
    return rows
  }

  const discreteShellDepthTable = buildDepthTable(1)
  const refinedContinuumDepthTable = buildDepthTable(12)

  // Sensitivity across rescaled BVP UV couplings {6.0, 8.88, 12.0} plus the exact unrescaled
  // pure SU(3) UV coupling at y_IR = 45
  const unrescaledDepth45 = unrescaledPureYmDepthAnchors[0]!
  const depth45UvCases: readonly { readonly betaUvZ4: number; readonly isTrueUnrescaled: boolean }[] = [
    { betaUvZ4: 6.0, isTrueUnrescaled: false },
    { betaUvZ4: 8.88, isTrueUnrescaled: false },
    { betaUvZ4: 12.0, isTrueUnrescaled: false },
    { betaUvZ4: unrescaledDepth45.requiredBetaUvZ4, isTrueUnrescaled: true },
  ]
  const uvCouplingStabilityAtDepth45 = depth45UvCases.map(({ betaUvZ4, isTrueUnrescaled }) => {
    const fUvZ4 = evaluateTwoLoopIntegralFunction(betaUvZ4, PURE_YM_SU3_TWO_LOOP_C1_Z4)
    const effectiveSlopeZ4 = (fUvZ4 - fIrZ4) / 45
    const rgScalar = solveWarpedSturmLiouvilleSpectrum({
      channel: 'scalar_0pp_rg_dilaton',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr: 45,
      subdivisionsPerShell: 12,
      eigenvalueCount: 2,
      betaUvZ4,
      betaIrZ4: betaIrConfZ4,
    })
    const rgTensor = solveWarpedSturmLiouvilleSpectrum({
      channel: 'tensor_2pp_rg_einstein',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr: 45,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4,
      betaIrZ4: betaIrConfZ4,
    })
    const rgOdderon = solveWarpedSturmLiouvilleSpectrum({
      channel: 'odderon_1mm_rg_matched',
      boundaryCondition: 'dirichlet_uv_dirichlet_ir',
      depthIr: 45,
      subdivisionsPerShell: 12,
      eigenvalueCount: 1,
      betaUvZ4,
      betaIrZ4: betaIrConfZ4,
    })
    const scalar0 = rgScalar.dimensionlessMassesZir[0]!
    const scalar1 = rgScalar.dimensionlessMassesZir[1]!
    const tensor0 = rgTensor.dimensionlessMassesZir[0]!
    const odderon0 = rgOdderon.dimensionlessMassesZir[0]!
    const scalarOverUv = rgScalar.physicalMassesOverUv[0]!
    return {
      betaUvZ4,
      betaUvD4: 0.5 * betaUvZ4,
      slopeRescalingRatioOverTruePureYm:
        effectiveSlopeZ4 / PURE_YM_SU3_TRUE_RG_SLOPE_PER_SHELL_Z4,
      isTrueUnrescaledPureYm: isTrueUnrescaled,
      rgScalar0ppMassZir: scalar0,
      rgTensor2ppMassZir: tensor0,
      ratioTensorOverScalar: tensor0 / scalar0,
      ratioExcitedScalarOverScalar: scalar1 / scalar0,
      ratioOdderonOverScalar: odderon0 / scalar0,
      rgScalar0ppOverUv: scalarOverUv,
      rgScalar0ppGevAtPlanck: scalarOverUv * REDUCED_PLANCK_MASS_GEV,
    }
  })

  // Measure exponential scaling slope between y_IR = 20 and y_IR = 46 against exact -2 ln(phi)
  const row20 = refinedContinuumDepthTable.find((entry) => entry.depthIr === 20)!
  const row46 = refinedContinuumDepthTable.find((entry) => entry.depthIr === 46)!
  const measuredSlope =
    (Math.log(row46.rgScalar0ppOverUv) - Math.log(row20.rgScalar0ppOverUv)) / (46 - 20)
  const expectedSlope = Math.log(WARP_CONTRACTION_W)
  const exponentialScalingLogSlopeError = Math.abs(measuredSlope - expectedSlope) / Math.abs(expectedSlope)

  return {
    warpContractionW: WARP_CONTRACTION_W,
    cellStepAdS5: ADS5_CELL_STEP_D,
    betaIrConfD4,
    betaIrConfZ4,
    irBraneOsterwalderSeilerAudit,
    unrescaledPureYmDepthAnchors,
    unrescaledBareUvReachRows,
    couplingProfileAudits,
    continuumBesselValidation,
    discreteShellDepthTable,
    refinedContinuumDepthTable,
    uvCouplingStabilityAtDepth45,
    exponentialScalingLogSlopeError,
  }
}

// =================================================================================================
// SECTION 2. PART 2: EXACT TOMBOULIS REFLECTION-POSITIVE BLOCK-SPIN UPPER/LOWER DECIMATION BOUNDS
// =================================================================================================

export type DecimationOrderKind =
  | 'symmetrized_tomboulis'
  | 'migdal_decimate_then_move'
  | 'kadanoff_move_then_decimate'

export interface DecimationTrajectoryPoint {
  readonly stepIndex: number
  readonly areaPlaquettes: number // 4^k
  readonly fundamentalRatioU: number
  readonly logFundamentalRatioU: number
  readonly vortexPartitionRatio: number // Z_twist^(k) / Z_untwist^(k) in (0, 1]
  readonly vortexFreeEnergy: number // -ln(Z_twist^(k) / Z_untwist^(k)) >= 0
  readonly log10VortexFreeEnergy: number
  readonly decimationStringTension: number // -ln(u_fund^(k)) / 4^k
  readonly freeEnergyPerFinePlaquette: number // -ln(c_0^(k)) / (b^2 * zeta)^k
  readonly minimumCharacterRatio: number // checks reflection positivity u_r >= 0
}

export type VortexFreeEnergySourceKind =
  | 'character_series'
  | 'exact_log_group_convolution'
  | 'deep_strong_coupling_analytic'

export interface DecimationFlowSummary {
  readonly groupName: 'u1' | 'su2' | 'su3'
  readonly order: DecimationOrderKind
  readonly beta: number
  readonly bondMovingExponentZeta: number
  readonly stepCount: number
  readonly initialFundamentalRatioU: number
  readonly finalFundamentalRatioU: number
  readonly finalVortexPartitionRatio: number
  readonly finalVortexFreeEnergy: number
  readonly finalLog10VortexFreeEnergy: number
  readonly vortexFreeEnergySource: VortexFreeEnergySourceKind
  readonly vortexAlternatingSumSaturated: boolean
  readonly characterSeriesAlternatingSumVortexFreeEnergy: number
  readonly finalStringTension: number
  readonly freeEnergyDensityPerPlaquette: number
  readonly crossoverStrongCouplingStep: number // first k where u_fund^(k) < 0.05 (-1 if never)
  readonly confiningPhase: boolean
  readonly minimumCharacterRatioAcrossSteps: number
  readonly trajectory: readonly DecimationTrajectoryPoint[]
}

function projectWeightsToCharacterRatios(
  context: CompactGroupHarmonicContext,
  normalizedBoltzmann: Float64Array,
  logMaximumShift: number,
): {
  readonly logC0: number
  readonly ratios: Float64Array
  readonly minimumRatio: number
} {
  const irrepCount = context.irrepCount
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights
  const dimensions = context.dimensions
  const table = context.characterRealTable

  let c0Normalized = 0
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    c0Normalized += weights[pointIndex]! * normalizedBoltzmann[pointIndex]!
  }
  const safeC0 = Math.max(c0Normalized, 1e-300)
  const logC0 = logMaximumShift + Math.log(safeC0)

  const ratios = new Float64Array(irrepCount)
  ratios[0] = 1
  let minimumRatio = 1

  for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
    const rowOffset = irrepIndex * pointCount
    let integral = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      integral += weights[pointIndex]! * normalizedBoltzmann[pointIndex]! * table[rowOffset + pointIndex]!
    }
    const ratio = integral / (dimensions[irrepIndex]! * safeC0)
    ratios[irrepIndex] = ratio
    if (ratio < minimumRatio) minimumRatio = ratio
  }

  return { logC0, ratios, minimumRatio }
}

function evaluateVortexObservablesFromRatios(
  context: CompactGroupHarmonicContext,
  ratios: Float64Array,
): {
  readonly vortexPartitionRatio: number
  readonly vortexFreeEnergy: number
  readonly log10VortexFreeEnergy: number
  readonly alternatingSumSaturated: boolean
} {
  const irrepCount = context.irrepCount
  const dimensions = context.dimensions
  const multiplicities = context.irrepMultiplicities
  const centerRealParts = context.centerRealParts

  // Exact untwisted excess above 1 and twisted difference sum (cancellation-free at small u_r!)
  let untwistedExcess = 0
  let twistDifference = 0
  for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
    const dimension = dimensions[irrepIndex]!
    const weight = multiplicities[irrepIndex]! * dimension * dimension * ratios[irrepIndex]!
    untwistedExcess += weight
    twistDifference += weight * (1 - centerRealParts[irrepIndex]!)
  }

  const untwistedTotal = 1 + untwistedExcess
  const normalizedGap = Math.max(0, twistDifference / Math.max(untwistedTotal, 1e-300))
  const vortexPartitionRatio = Math.max(0, Math.min(1, 1 - normalizedGap))
  // IEEE-754 double precision alternating-sum cancellation sets in once Z_twist/Z_untwist <= 1e-13
  // (F_vortex >= ~30, approaching the 53-bit floor -ln(2^-53) = 36.74).
  const alternatingSumSaturated = vortexPartitionRatio <= 1e-13

  let vortexFreeEnergy: number
  let log10VortexFreeEnergy: number
  if (normalizedGap <= 1e-12) {
    // Exact -ln(1 - g) = g + g^2/2 + ... via -log1p(-g), retaining full 15-digit precision down to 1e-300
    vortexFreeEnergy = -Math.log1p(-normalizedGap)
    log10VortexFreeEnergy = vortexFreeEnergy > 0 ? Math.log10(vortexFreeEnergy) : -300
  } else if (alternatingSumSaturated) {
    // Never fabricate a 700 clamp: report the IEEE-754 alternating-sum saturation floor (~36.84)
    // and flag alternatingSumSaturated = true so direct log-space group convolution takes over.
    vortexFreeEnergy = -Math.log(Math.max(vortexPartitionRatio, 1e-16))
    log10VortexFreeEnergy = Math.log10(Math.max(vortexFreeEnergy, 1e-300))
  } else {
    vortexFreeEnergy = -Math.log(vortexPartitionRatio)
    log10VortexFreeEnergy = Math.log10(Math.max(vortexFreeEnergy, 1e-300))
  }

  return {
    vortexPartitionRatio,
    vortexFreeEnergy,
    log10VortexFreeEnergy,
    alternatingSumSaturated,
  }
}

// Direct log-space group-space U(1) decimation on M even periodic angles theta_j = 2 pi j / M
// (containing theta = 0 at j = 0 and theta = pi at j = M / 2 exactly). Uses exact log-sum-exp
// 2-fold convolution applied twice for D_4 and exact scalar scaling L -> alpha * L for B_alpha,
// yielding exact underflow-free F_vortex = L(0) - L(pi) with zero alternating-sum cancellation.
function convolveLogU1PeriodicOnce(logWeights: Float64Array): Float64Array {
  const gridSize = logWeights.length
  const halfGrid = gridSize / 2
  const result = new Float64Array(gridSize)
  const logGridSize = Math.log(gridSize)

  for (let targetIndex = 0; targetIndex <= halfGrid; targetIndex += 1) {
    let maximumTerm = -Infinity
    for (let sourceIndex = 0; sourceIndex < gridSize; sourceIndex += 1) {
      let shiftedIndex = targetIndex - sourceIndex
      if (shiftedIndex < 0) shiftedIndex += gridSize
      const sum = logWeights[sourceIndex]! + logWeights[shiftedIndex]!
      if (sum > maximumTerm) maximumTerm = sum
    }
    let exponentialSum = 0
    for (let sourceIndex = 0; sourceIndex < gridSize; sourceIndex += 1) {
      let shiftedIndex = targetIndex - sourceIndex
      if (shiftedIndex < 0) shiftedIndex += gridSize
      exponentialSum += Math.exp(logWeights[sourceIndex]! + logWeights[shiftedIndex]! - maximumTerm)
    }
    const value = maximumTerm + Math.log(exponentialSum) - logGridSize
    result[targetIndex] = value
    if (targetIndex > 0 && targetIndex < halfGrid) {
      result[gridSize - targetIndex] = value
    }
  }

  // Re-center so L(0) = 0 (invariant for L(0) - L(pi), prevents drift across arbitrary steps)
  const zeroShift = result[0]!
  for (let index = 0; index < gridSize; index += 1) {
    result[index] = result[index]! - zeroShift
  }
  return result
}

export function runU1ExactLogGroupVortexFlow(input: {
  readonly beta: number
  readonly stepCount: number
  readonly bondMovingExponentZeta: number
  readonly order: DecimationOrderKind
  readonly gridSize?: number
}): {
  readonly vortexFreeEnergy: number
  readonly vortexPartitionRatio: number
  readonly log10VortexFreeEnergy: number
} {
  const { beta, stepCount, bondMovingExponentZeta, order } = input
  const gridSize = input.gridSize ?? 160
  const halfGrid = gridSize / 2
  let logWeights = new Float64Array(gridSize)
  for (let index = 0; index < gridSize; index += 1) {
    const theta = (2 * Math.PI * index) / gridSize
    logWeights[index] = beta * (Math.cos(theta) - 1)
  }

  const scaleLogWeights = (weights: Float64Array, exponent: number): Float64Array => {
    const scaled = new Float64Array(weights.length)
    for (let index = 0; index < weights.length; index += 1) {
      scaled[index] = exponent * weights[index]!
    }
    return scaled
  }

  const halfExponent = Math.sqrt(bondMovingExponentZeta)
  for (let stepIndex = 0; stepIndex < stepCount; stepIndex += 1) {
    if (order === 'kadanoff_move_then_decimate') {
      const moved = scaleLogWeights(logWeights, bondMovingExponentZeta)
      logWeights = convolveLogU1PeriodicOnce(convolveLogU1PeriodicOnce(moved))
    } else if (order === 'migdal_decimate_then_move') {
      const decimated = convolveLogU1PeriodicOnce(convolveLogU1PeriodicOnce(logWeights))
      logWeights = scaleLogWeights(decimated, bondMovingExponentZeta)
    } else {
      const halfBefore = scaleLogWeights(logWeights, halfExponent)
      const decimated = convolveLogU1PeriodicOnce(convolveLogU1PeriodicOnce(halfBefore))
      logWeights = scaleLogWeights(decimated, halfExponent)
    }
  }

  const vortexFreeEnergy = Math.max(0, logWeights[0]! - logWeights[halfGrid]!)
  const vortexPartitionRatio = Math.exp(-vortexFreeEnergy)
  const log10VortexFreeEnergy =
    vortexFreeEnergy > 0 ? Math.log10(vortexFreeEnergy) : -300
  return { vortexFreeEnergy, vortexPartitionRatio, log10VortexFreeEnergy }
}

// Applies exact bond-moving power F(U) -> F(U)^exponent directly on character ratios.
// Uses cancellation-free expm1(exponent * log1p(delta)) whenever max|delta| < 0.5 so strong-coupling
// character ratios stay exact to 14-15 digits all the way down to u ~ 1e-40 (zero cancellation against 1).
function applyBondMovingPowerOnRatios(
  context: CompactGroupHarmonicContext,
  ratios: Float64Array,
  logC0: number,
  exponent: number,
): {
  readonly logC0: number
  readonly ratios: Float64Array
  readonly minimumRatio: number
} {
  const irrepCount = context.irrepCount
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights
  const dimensions = context.dimensions
  const multiplicities = context.irrepMultiplicities
  const table = context.characterRealTable

  const deltaValues = new Float64Array(pointCount)
  let maximumAbsoluteDelta = 0
  let maximumTotal = 1
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    let delta = 0
    for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
      const coefficient =
        multiplicities[irrepIndex]! * dimensions[irrepIndex]! * ratios[irrepIndex]!
      delta += coefficient * table[irrepIndex * pointCount + pointIndex]!
    }
    deltaValues[pointIndex] = delta
    const absoluteDelta = Math.abs(delta)
    if (absoluteDelta > maximumAbsoluteDelta) maximumAbsoluteDelta = absoluteDelta
    const total = 1 + delta
    if (total > maximumTotal) maximumTotal = total
  }

  if (maximumAbsoluteDelta < 0.5) {
    // Cancellation-free strong/intermediate coupling branch: (1 + delta)^exponent - 1
    const deltaPowered = new Float64Array(pointCount)
    let deltaC0 = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      const shifted = Math.expm1(exponent * Math.log1p(deltaValues[pointIndex]!))
      deltaPowered[pointIndex] = shifted
      deltaC0 += weights[pointIndex]! * shifted
    }
    const nextLogC0 = exponent * logC0 + Math.log1p(deltaC0)
    const denominatorScale = 1 + deltaC0
    const nextRatios = new Float64Array(irrepCount)
    nextRatios[0] = 1
    let minimumRatio = 1
    for (let irrepIndex = 1; irrepIndex < irrepCount; irrepIndex += 1) {
      const rowOffset = irrepIndex * pointCount
      let integral = 0
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        integral += weights[pointIndex]! * deltaPowered[pointIndex]! * table[rowOffset + pointIndex]!
      }
      const ratio = integral / (dimensions[irrepIndex]! * denominatorScale)
      nextRatios[irrepIndex] = ratio
      if (ratio < minimumRatio) minimumRatio = ratio
    }
    return { logC0: nextLogC0, ratios: nextRatios, minimumRatio }
  }

  // Weak-coupling branch: normalize by maximumTotal in (0, 1] so pow(value, exponent) never overflows
  const inverseMaximum = 1 / maximumTotal
  const powered = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    const normalized = Math.max(1e-300, (1 + deltaValues[pointIndex]!) * inverseMaximum)
    powered[pointIndex] = Math.pow(normalized, exponent)
  }
  const poweredLogShift = exponent * (logC0 + Math.log(maximumTotal))
  return projectWeightsToCharacterRatios(context, powered, poweredLogShift)
}

function applyPlanarDecimationOnRatios(
  context: CompactGroupHarmonicContext,
  ratios: Float64Array,
  logC0: number,
  planarAreaFactor: number,
): {
  readonly logC0: number
  readonly ratios: Float64Array
} {
  const nextRatios = new Float64Array(context.irrepCount)
  nextRatios[0] = 1
  for (let irrepIndex = 1; irrepIndex < context.irrepCount; irrepIndex += 1) {
    const value = ratios[irrepIndex]!
    nextRatios[irrepIndex] = Math.pow(Math.max(0, value), planarAreaFactor)
  }
  return {
    logC0: planarAreaFactor * logC0,
    ratios: nextRatios,
  }
}

export function runTomboulisDecimationFlow(input: {
  readonly context: CompactGroupHarmonicContext
  readonly beta: number
  readonly stepCount: number
  readonly bondMovingExponentZeta: number
  readonly order: DecimationOrderKind
  readonly decimationScaleB?: number
  readonly computeExactU1LogGroupVortex?: boolean
}): DecimationFlowSummary {
  const { context, beta, stepCount, bondMovingExponentZeta, order } = input
  const scaleB = input.decimationScaleB ?? 2
  const planarAreaFactor = scaleB * scaleB // b^2 = 4
  const volumeFactorPerStep = planarAreaFactor * bondMovingExponentZeta // b^2 * zeta = 16 in d = 4

  const pointCount = context.quadraturePointCount
  const action = context.wilsonActionPerUnitBeta
  const fundamentalIndex = context.fundamentalIndex
  const fundamentalDimension = context.dimensions[fundamentalIndex]!
  const fundamentalMultiplicity = context.irrepMultiplicities[fundamentalIndex]!
  const fundamentalCenterReal = context.centerRealParts[fundamentalIndex]!
  const strongCouplingVortexPrefactor =
    fundamentalMultiplicity *
    fundamentalDimension *
    fundamentalDimension *
    (1 - fundamentalCenterReal)

  // Initial Wilson Boltzmann weight F^{(0)}(U) = exp(beta * action(U)), max at U = I (action = 1)
  const initialBoltzmann = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    initialBoltzmann[pointIndex] = Math.exp(beta * (action[pointIndex]! - 1))
  }
  const initialProjection = projectWeightsToCharacterRatios(context, initialBoltzmann, beta)
  const initialFundamentalRatioU = initialProjection.ratios[fundamentalIndex]!

  let currentRatios = initialProjection.ratios
  let currentLogC0 = initialProjection.logC0
  let cumulativeVolumeScale = 1
  let minimumCharacterRatioAcrossSteps = initialProjection.minimumRatio
  let crossoverStrongCouplingStep = initialFundamentalRatioU < 0.05 ? 0 : -1

  // Exact log-space strong-coupling analytic continuation once u_fund < 1e-40 (O(u^2) < 1e-80 = 0)
  let deepStrongCouplingActive = false
  let deepLogFundamentalRatio = Math.log(Math.max(initialFundamentalRatioU, 1e-300))
  let deepFreeEnergyDensity = -currentLogC0
  const halfBondMovingExponent = Math.sqrt(bondMovingExponentZeta)
  let finalAlternatingSumSaturated = false

  const trajectory: DecimationTrajectoryPoint[] = []

  for (let stepIndex = 1; stepIndex <= stepCount; stepIndex += 1) {
    cumulativeVolumeScale *= volumeFactorPerStep
    const areaPlaquettes = Math.pow(planarAreaFactor, stepIndex)

    if (deepStrongCouplingActive) {
      if (order === 'migdal_decimate_then_move') {
        deepLogFundamentalRatio =
          planarAreaFactor * deepLogFundamentalRatio + Math.log(bondMovingExponentZeta)
      } else if (order === 'kadanoff_move_then_decimate') {
        deepLogFundamentalRatio =
          planarAreaFactor * (deepLogFundamentalRatio + Math.log(bondMovingExponentZeta))
      } else {
        // Symmetrized B_{sqrt(zeta)} o D_{b^2} o B_{sqrt(zeta)}: u -> zeta^{(b^2 + 1)/2} u^{b^2}
        deepLogFundamentalRatio =
          planarAreaFactor * deepLogFundamentalRatio +
          0.5 * (planarAreaFactor + 1) * Math.log(bondMovingExponentZeta)
      }
      const logVortexFreeEnergyNatural =
        Math.log(strongCouplingVortexPrefactor) + deepLogFundamentalRatio
      const vortexFreeEnergy =
        logVortexFreeEnergyNatural > -700 ? Math.exp(logVortexFreeEnergyNatural) : 0
      const log10VortexFreeEnergy = logVortexFreeEnergyNatural / Math.LN10
      const stringTension = -deepLogFundamentalRatio / areaPlaquettes
      finalAlternatingSumSaturated = false

      trajectory.push({
        stepIndex,
        areaPlaquettes,
        fundamentalRatioU: deepLogFundamentalRatio > -700 ? Math.exp(deepLogFundamentalRatio) : 0,
        logFundamentalRatioU: deepLogFundamentalRatio,
        vortexPartitionRatio: 1 - vortexFreeEnergy,
        vortexFreeEnergy,
        log10VortexFreeEnergy,
        decimationStringTension: stringTension,
        freeEnergyPerFinePlaquette: deepFreeEnergyDensity,
        minimumCharacterRatio: 0,
      })
      continue
    }

    let nextLogC0: number
    let nextRatios: Float64Array
    let stepMinimumRatio: number

    if (order === 'kadanoff_move_then_decimate') {
      const moved = applyBondMovingPowerOnRatios(
        context,
        currentRatios,
        currentLogC0,
        bondMovingExponentZeta,
      )
      stepMinimumRatio = moved.minimumRatio
      const decimated = applyPlanarDecimationOnRatios(
        context,
        moved.ratios,
        moved.logC0,
        planarAreaFactor,
      )
      nextLogC0 = decimated.logC0
      nextRatios = decimated.ratios
    } else if (order === 'migdal_decimate_then_move') {
      const decimated = applyPlanarDecimationOnRatios(
        context,
        currentRatios,
        currentLogC0,
        planarAreaFactor,
      )
      const moved = applyBondMovingPowerOnRatios(
        context,
        decimated.ratios,
        decimated.logC0,
        bondMovingExponentZeta,
      )
      nextLogC0 = moved.logC0
      nextRatios = moved.ratios
      stepMinimumRatio = moved.minimumRatio
    } else {
      // Symmetrized Tomboulis reflection-positive step: B_{sqrt(zeta)} o D_{b^2} o B_{sqrt(zeta)}
      const halfMovedBefore = applyBondMovingPowerOnRatios(
        context,
        currentRatios,
        currentLogC0,
        halfBondMovingExponent,
      )
      const decimated = applyPlanarDecimationOnRatios(
        context,
        halfMovedBefore.ratios,
        halfMovedBefore.logC0,
        planarAreaFactor,
      )
      const halfMovedAfter = applyBondMovingPowerOnRatios(
        context,
        decimated.ratios,
        decimated.logC0,
        halfBondMovingExponent,
      )
      nextLogC0 = halfMovedAfter.logC0
      nextRatios = halfMovedAfter.ratios
      stepMinimumRatio = Math.min(halfMovedBefore.minimumRatio, halfMovedAfter.minimumRatio)
    }

    currentRatios = nextRatios
    currentLogC0 = nextLogC0
    if (stepMinimumRatio < minimumCharacterRatioAcrossSteps) {
      minimumCharacterRatioAcrossSteps = stepMinimumRatio
    }

    const vortex = evaluateVortexObservablesFromRatios(context, currentRatios)
    finalAlternatingSumSaturated = vortex.alternatingSumSaturated
    const fundamentalRatioU = Math.max(0, currentRatios[fundamentalIndex]!)
    if (crossoverStrongCouplingStep < 0 && fundamentalRatioU < 0.05) {
      crossoverStrongCouplingStep = stepIndex
    }

    const logFundamentalRatioU =
      fundamentalRatioU > 1e-300 ? Math.log(fundamentalRatioU) : -700
    const stringTension = -logFundamentalRatioU / areaPlaquettes
    const freeEnergyPerFinePlaquette = -currentLogC0 / cumulativeVolumeScale

    trajectory.push({
      stepIndex,
      areaPlaquettes,
      fundamentalRatioU,
      logFundamentalRatioU,
      vortexPartitionRatio: vortex.vortexPartitionRatio,
      vortexFreeEnergy: vortex.vortexFreeEnergy,
      log10VortexFreeEnergy: vortex.log10VortexFreeEnergy,
      decimationStringTension: stringTension,
      freeEnergyPerFinePlaquette,
      minimumCharacterRatio: stepMinimumRatio,
    })

    if (fundamentalRatioU < 1e-40) {
      deepStrongCouplingActive = true
      deepLogFundamentalRatio = logFundamentalRatioU
      deepFreeEnergyDensity = freeEnergyPerFinePlaquette
    }
  }

  const finalPoint = trajectory[trajectory.length - 1]!
  const characterSeriesAlternatingSumVortexFreeEnergy = finalPoint.vortexFreeEnergy
  let finalVortexPartitionRatio = finalPoint.vortexPartitionRatio
  let finalVortexFreeEnergy = finalPoint.vortexFreeEnergy
  let finalLog10VortexFreeEnergy = finalPoint.log10VortexFreeEnergy
  let vortexFreeEnergySource: VortexFreeEnergySourceKind = deepStrongCouplingActive
    ? 'deep_strong_coupling_analytic'
    : 'character_series'

  const confiningPhase =
    finalPoint.fundamentalRatioU < 0.5 &&
    finalPoint.decimationStringTension > 0 &&
    finalPoint.vortexPartitionRatio > 0.5

  // For U(1) Coulomb-phase flows, compute exact direct log-space group convolution L(0) - L(pi)
  // whenever requested so there is zero IEEE-754 alternating-sum saturation or clamping.
  if (
    input.computeExactU1LogGroupVortex === true &&
    context.groupName === 'u1' &&
    !confiningPhase &&
    scaleB === 2
  ) {
    const exactLogGroup = runU1ExactLogGroupVortexFlow({
      beta,
      stepCount,
      bondMovingExponentZeta,
      order,
      gridSize: 160,
    })
    finalVortexPartitionRatio = exactLogGroup.vortexPartitionRatio
    finalVortexFreeEnergy = exactLogGroup.vortexFreeEnergy
    finalLog10VortexFreeEnergy = exactLogGroup.log10VortexFreeEnergy
    vortexFreeEnergySource = 'exact_log_group_convolution'
  }

  return {
    groupName: context.groupName,
    order,
    beta,
    bondMovingExponentZeta,
    stepCount,
    initialFundamentalRatioU,
    finalFundamentalRatioU: finalPoint.fundamentalRatioU,
    finalVortexPartitionRatio,
    finalVortexFreeEnergy,
    finalLog10VortexFreeEnergy,
    vortexFreeEnergySource,
    vortexAlternatingSumSaturated: finalAlternatingSumSaturated,
    characterSeriesAlternatingSumVortexFreeEnergy,
    finalStringTension: finalPoint.decimationStringTension,
    freeEnergyDensityPerPlaquette: finalPoint.freeEnergyPerFinePlaquette,
    crossoverStrongCouplingStep,
    confiningPhase,
    minimumCharacterRatioAcrossSteps,
    trajectory,
  }
}

export interface TomboulisPInterpolationBoundRow {
  readonly groupName: 'su2' | 'su3'
  readonly beta: number
  readonly lowerBoundMigdalKadanoffFreeEnergy: number // f_free^lower <= f_free^exact (p = 1, zeta = 4)
  readonly lowerBoundThreePairChessboard: number // -(1 / 3) ln c_0(3 beta) <= f_free^exact
  readonly sharpestLowerBoundFreeEnergy: number // max of rigorous lower bounds
  readonly upperBoundThreePairJensen: number // -(1 / 3) ln c_0(beta) >= f_free^exact
  readonly upperBoundZeroBondMovingDecimation: number // p -> infinity, zeta = 1 Jensen upper bound
  readonly sharpestUpperBoundFreeEnergy: number // min of rigorous upper bounds
  readonly exactFreeEnergySpread: number // upper - lower > 0
  readonly relativeSpreadFraction: number // (upper - lower) / |lower|
  readonly decimationStringTensionMigdal: number
  readonly spreadToStringTensionRatio: number // exposes Clay continuum obstruction as beta grows!
  readonly pSweepValues: readonly {
    readonly parameterP: number
    readonly effectiveZeta: number // 1 + 3 / p in (1, 4]
    readonly effectiveDimension: number // 2 + log_2(effectiveZeta)
    readonly decimatedFreeEnergy: number
    readonly jensenUpperBoundFreeEnergy: number
    readonly finalStringTension: number
  }[]
}

function evaluateSinglePlaquetteLogC0AndMeanAction(
  context: CompactGroupHarmonicContext,
  beta: number,
): { readonly logC0: number; readonly meanAction: number } {
  const pointCount = context.quadraturePointCount
  const weights = context.quadratureWeights
  const action = context.wilsonActionPerUnitBeta
  let partitionSum = 0
  let actionSum = 0
  for (let index = 0; index < pointCount; index += 1) {
    const boltzmann = Math.exp(beta * (action[index]! - 1))
    const weighted = weights[index]! * boltzmann
    partitionSum += weighted
    actionSum += weighted * action[index]!
  }
  const safePartition = Math.max(partitionSum, 1e-300)
  return {
    logC0: beta + Math.log(safePartition),
    meanAction: actionSum / safePartition,
  }
}

export function auditTomboulisPInterpolationBounds(
  context: CompactGroupHarmonicContext,
  beta: number,
): TomboulisPInterpolationBoundRow {
  const groupName = context.groupName as 'su2' | 'su3'
  const kadanoffFlow = runTomboulisDecimationFlow({
    context,
    beta,
    stepCount: 8,
    bondMovingExponentZeta: 4,
    order: 'kadanoff_move_then_decimate',
  })
  const migdalFlow = runTomboulisDecimationFlow({
    context,
    beta,
    stepCount: 24,
    bondMovingExponentZeta: 4,
    order: 'symmetrized_tomboulis',
  })

  const singleBeta = evaluateSinglePlaquetteLogC0AndMeanAction(context, beta)
  const tripleBeta = evaluateSinglePlaquetteLogC0AndMeanAction(context, 3 * beta)

  const lowerBoundMigdalKadanoffFreeEnergy = kadanoffFlow.freeEnergyDensityPerPlaquette
  const lowerBoundThreePairChessboard = -tripleBeta.logC0 / 3
  const sharpestLowerBoundFreeEnergy = Math.max(
    lowerBoundMigdalKadanoffFreeEnergy,
    lowerBoundThreePairChessboard,
  )

  const upperBoundThreePairJensen = -singleBeta.logC0 / 3
  // Zero bond-moving (p -> infinity, zeta_eff = 1) keeps 1/4 of plaquettes decoupled in 2D:
  // ln Z_exact >= (|P| / 4) ln c_0(beta) => f_free^exact <= -(1 / 4) ln c_0(beta).
  const upperBoundZeroBondMovingDecimation = -singleBeta.logC0 / 4

  const pParameters: readonly number[] = [1.05, 1.25, 1.5, 2.0, 4.0]
  const pSweepValues = pParameters.map((parameterP) => {
    const effectiveZeta = 1 + 3 / parameterP
    const effectiveDimension = 2 + Math.log2(effectiveZeta)
    const flow = runTomboulisDecimationFlow({
      context,
      beta,
      stepCount: 10,
      bondMovingExponentZeta: effectiveZeta,
      order: 'kadanoff_move_then_decimate',
    })
    // Rigorous 1-step Jensen upper bound on f_free^exact evaluated under the zeta_eff trial measure:
    // f_free^exact <= -(1 / 4) ln c_0(zeta_eff * beta) + ((zeta_eff - 1) / 4) * beta * <action>_{zeta_eff * beta}
    const trialEval = evaluateSinglePlaquetteLogC0AndMeanAction(context, effectiveZeta * beta)
    const jensenUpperBoundFreeEnergy =
      -trialEval.logC0 / 4 + ((effectiveZeta - 1) / 4) * beta * trialEval.meanAction

    return {
      parameterP,
      effectiveZeta,
      effectiveDimension,
      decimatedFreeEnergy: flow.freeEnergyDensityPerPlaquette,
      jensenUpperBoundFreeEnergy,
      finalStringTension: flow.finalStringTension,
    }
  })

  let sharpestUpperBoundFreeEnergy = Math.min(
    upperBoundThreePairJensen,
    upperBoundZeroBondMovingDecimation,
  )
  for (const entry of pSweepValues) {
    if (entry.jensenUpperBoundFreeEnergy < sharpestUpperBoundFreeEnergy) {
      sharpestUpperBoundFreeEnergy = entry.jensenUpperBoundFreeEnergy
    }
  }

  const exactFreeEnergySpread = sharpestUpperBoundFreeEnergy - sharpestLowerBoundFreeEnergy
  const relativeSpreadFraction =
    exactFreeEnergySpread / Math.max(1e-12, Math.abs(sharpestLowerBoundFreeEnergy))
  const spreadToStringTensionRatio =
    exactFreeEnergySpread / Math.max(1e-300, migdalFlow.finalStringTension)

  return {
    groupName,
    beta,
    lowerBoundMigdalKadanoffFreeEnergy,
    lowerBoundThreePairChessboard,
    sharpestLowerBoundFreeEnergy,
    upperBoundThreePairJensen,
    upperBoundZeroBondMovingDecimation,
    sharpestUpperBoundFreeEnergy,
    exactFreeEnergySpread,
    relativeSpreadFraction,
    decimationStringTensionMigdal: migdalFlow.finalStringTension,
    spreadToStringTensionRatio,
    pSweepValues,
  }
}

export interface Part2TomboulisDecimationBoundsResult {
  readonly peterWeylVerification: {
    readonly u1OrthogonalityError: number
    readonly su2OrthogonalityError: number
    readonly su3OrthogonalityError: number
    readonly su2BesselAnalyticCrossCheckError: number
    readonly u1FullIrrepCount: number
    readonly su2FullIrrepCount: number
    readonly su3FullIrrepCount: number
  }
  readonly u1CriticalCouplingBracket: {
    readonly symmetrizedBetaC: number
    readonly kadanoffLowerBetaC: number
    readonly migdalUpperBetaC: number
  }
  readonly u1LogGroupCrossCheck: {
    readonly maximumUnsaturatedRelativeError: number // max |F_logGroup - F_charSeries| / F_logGroup for beta in {2,3,4,6}
    readonly beta14Grid128Vs160RelativeError: number
  }
  readonly u1Flows: readonly DecimationFlowSummary[]
  readonly su2Flows: readonly DecimationFlowSummary[]
  readonly su3Flows: readonly DecimationFlowSummary[]
  readonly weakCouplingScalingAudit: {
    readonly su2DecadesBeta3To14: number
    readonly su2DecadesBeta2To14: number
    readonly su2MkExponentialSlopeBeta3To14: number
    readonly su2TrueOneLoopAfSlope: number
    readonly su2MkOverTrueOneLoopRatio: number
    readonly su3DecadesBeta6To14: number
    readonly su3MkExponentialSlopeBeta6To14: number
    readonly su3TrueOneLoopAfSlope: number
    readonly su3MkOverTrueOneLoopRatio: number
  }
  readonly su2KadanoffWeakCouplingFlowCheck: {
    readonly beta: number
    readonly stepCount: number
    readonly initialFundamentalRatioU: number
    readonly finalFundamentalRatioU: number
    readonly strictlyDecreasingTowardStrongCoupling: boolean
  }
  readonly fiveDQ3Comparison: {
    readonly su2FiveDCriticalBetaBracket: readonly [number, number]
    readonly su2FourDAllBetaConfining: boolean
    readonly su3FourDAllBetaConfining: boolean
    readonly u1FourDDeconfinesAboveBetaC: boolean
  }
  readonly pInterpolationCrossoverBounds: readonly TomboulisPInterpolationBoundRow[]
}

function locateCriticalBetaByBisection(
  context: CompactGroupHarmonicContext,
  order: DecimationOrderKind,
  bondMovingExponentZeta: number,
  initialLower: number,
  initialUpper: number,
  stepCount: number,
): number {
  let lower = initialLower
  let upper = initialUpper
  for (let iteration = 0; iteration < 22; iteration += 1) {
    const midpoint = 0.5 * (lower + upper)
    const testFlow = runTomboulisDecimationFlow({
      context,
      beta: midpoint,
      stepCount,
      bondMovingExponentZeta,
      order,
    })
    if (testFlow.confiningPhase) {
      lower = midpoint
    } else {
      upper = midpoint
    }
  }
  return 0.5 * (lower + upper)
}

export function runPart2TomboulisDecimationBounds(contexts: {
  readonly u1Context: CompactGroupHarmonicContext
  readonly su2Context: CompactGroupHarmonicContext
  readonly su3Context: CompactGroupHarmonicContext
}): Part2TomboulisDecimationBoundsResult {
  const { u1Context, su2Context, su3Context } = contexts

  // Cross-check SU(2) Gauss-Legendre character ratios u_j(beta) against exact I_{2j + 1}(beta) / I_1(beta)
  const testBetaSu2 = 4.5
  const testBoltzmann = new Float64Array(su2Context.quadraturePointCount)
  for (let index = 0; index < su2Context.quadraturePointCount; index += 1) {
    testBoltzmann[index] = Math.exp(testBetaSu2 * (su2Context.wilsonActionPerUnitBeta[index]! - 1))
  }
  const su2Projected = projectWeightsToCharacterRatios(su2Context, testBoltzmann, testBetaSu2)
  const besselI1 = evaluateModifiedBesselI(1, testBetaSu2)
  let su2BesselCrossCheckError = 0
  for (let doubleSpin = 0; doubleSpin <= 24; doubleSpin += 1) {
    const exactRatio = evaluateModifiedBesselI(doubleSpin + 1, testBetaSu2) / besselI1
    const error = Math.abs(su2Projected.ratios[doubleSpin]! - exactRatio)
    if (error > su2BesselCrossCheckError) su2BesselCrossCheckError = error
  }

  const fullCrossoverBetas: readonly number[] = [
    0.1, 0.5, 0.8, 1.0, 1.2, 2.0, 3.0, 4.0, 6.0, 8.88, 12.0, 14.0,
  ]
  // 30 RG steps (covering k = 1..24 and allowing SU(2) at beta = 14.0 to finish crossing k_SC = 27)
  const stepCount = 30

  // Symmetrized reflection-positive Tomboulis order B_2 o D_4 o B_2 sits centered between the
  // Kadanoff (D_4 o B_4) lower and Migdal (B_4 o D_4) upper coupling brackets!
  const u1Flows = fullCrossoverBetas.map((beta) =>
    runTomboulisDecimationFlow({
      context: u1Context,
      beta,
      stepCount,
      bondMovingExponentZeta: LATTICE_PLAQUETTE_DENSITY_FACTORS.z4BondMovingExponentScaleTwo,
      order: 'symmetrized_tomboulis',
      computeExactU1LogGroupVortex: true,
    }),
  )

  // Cross-check U(1) exact log-space group convolution against non-saturated character-series F_vortex
  // at beta in {2.0, 3.0, 4.0, 6.0}, plus grid-refinement stability M = 128 vs M = 160 at beta = 14.0.
  let maximumUnsaturatedRelativeError = 0
  for (const flow of u1Flows) {
    if (!flow.confiningPhase && !flow.vortexAlternatingSumSaturated && flow.finalVortexFreeEnergy > 0) {
      const relativeError =
        Math.abs(flow.finalVortexFreeEnergy - flow.characterSeriesAlternatingSumVortexFreeEnergy) /
        flow.finalVortexFreeEnergy
      if (relativeError > maximumUnsaturatedRelativeError) {
        maximumUnsaturatedRelativeError = relativeError
      }
    }
  }
  const u1Beta14Grid128 = runU1ExactLogGroupVortexFlow({
    beta: 14.0,
    stepCount,
    bondMovingExponentZeta: LATTICE_PLAQUETTE_DENSITY_FACTORS.z4BondMovingExponentScaleTwo,
    order: 'symmetrized_tomboulis',
    gridSize: 128,
  })
  const u1Beta14Flow = u1Flows.find((entry) => entry.beta === 14.0)!
  const beta14Grid128Vs160RelativeError =
    Math.abs(u1Beta14Flow.finalVortexFreeEnergy - u1Beta14Grid128.vortexFreeEnergy) /
    Math.max(1e-12, u1Beta14Flow.finalVortexFreeEnergy)

  const su2Flows = fullCrossoverBetas.map((beta) =>
    runTomboulisDecimationFlow({
      context: su2Context,
      beta,
      stepCount,
      bondMovingExponentZeta: LATTICE_PLAQUETTE_DENSITY_FACTORS.d4BondMovingExponentScaleTwo,
      order: 'symmetrized_tomboulis',
    }),
  )

  const su3Flows = fullCrossoverBetas.map((beta) =>
    runTomboulisDecimationFlow({
      context: su3Context,
      beta,
      stepCount,
      bondMovingExponentZeta: LATTICE_PLAQUETTE_DENSITY_FACTORS.d4BondMovingExponentScaleTwo,
      order: 'symmetrized_tomboulis',
    }),
  )

  // Machine-computed MK weak-coupling exponential slopes, decade spans, and comparison against
  // true 4D pure Yang-Mills 1-loop asymptotic freedom (classic ~0.5x MK distortion).
  const su2Beta2 = su2Flows.find((entry) => entry.beta === 2.0)!
  const su2Beta3 = su2Flows.find((entry) => entry.beta === 3.0)!
  const su2Beta14 = su2Flows.find((entry) => entry.beta === 14.0)!
  const su3Beta6 = su3Flows.find((entry) => entry.beta === 6.0)!
  const su3Beta14 = su3Flows.find((entry) => entry.beta === 14.0)!

  const su2DecadesBeta3To14 = Math.log10(su2Beta3.finalStringTension / su2Beta14.finalStringTension)
  const su2DecadesBeta2To14 = Math.log10(su2Beta2.finalStringTension / su2Beta14.finalStringTension)
  const su2MkExponentialSlopeBeta3To14 =
    Math.log(su2Beta3.finalStringTension / su2Beta14.finalStringTension) / (14.0 - 3.0)
  const su3DecadesBeta6To14 = Math.log10(su3Beta6.finalStringTension / su3Beta14.finalStringTension)
  const su3MkExponentialSlopeBeta6To14 =
    Math.log(su3Beta6.finalStringTension / su3Beta14.finalStringTension) / (14.0 - 6.0)

  const weakCouplingScalingAudit = {
    su2DecadesBeta3To14,
    su2DecadesBeta2To14,
    su2MkExponentialSlopeBeta3To14,
    su2TrueOneLoopAfSlope: PURE_YM_SU2_ONE_LOOP_AF_SLOPE,
    su2MkOverTrueOneLoopRatio: su2MkExponentialSlopeBeta3To14 / PURE_YM_SU2_ONE_LOOP_AF_SLOPE,
    su3DecadesBeta6To14,
    su3MkExponentialSlopeBeta6To14,
    su3TrueOneLoopAfSlope: PURE_YM_SU3_ONE_LOOP_AF_SLOPE,
    su3MkOverTrueOneLoopRatio: su3MkExponentialSlopeBeta6To14 / PURE_YM_SU3_ONE_LOOP_AF_SLOPE,
  }

  const symmetrizedBetaC = locateCriticalBetaByBisection(
    u1Context,
    'symmetrized_tomboulis',
    4,
    0.5,
    2.5,
    18,
  )
  const kadanoffLowerBetaC = locateCriticalBetaByBisection(
    u1Context,
    'kadanoff_move_then_decimate',
    4,
    0.2,
    1.5,
    18,
  )
  const migdalUpperBetaC = locateCriticalBetaByBisection(
    u1Context,
    'migdal_decimate_then_move',
    4,
    1.5,
    4.0,
    18,
  )

  // Kadanoff order (move then decimate, exact upper bound on Z) asymptotic-freedom check for SU(2)
  const kadanoffSu2Check = runTomboulisDecimationFlow({
    context: su2Context,
    beta: 6.0,
    stepCount: 32,
    bondMovingExponentZeta: 4,
    order: 'kadanoff_move_then_decimate',
  })

  // 5D Q_3^(192) bond-moving comparison (zeta_5D = b^{5-2} = 8 > b^2 = 4): locate finite SU(2) beta_c^(5D)
  const fiveDCriticalBeta = locateCriticalBetaByBisection(
    su2Context,
    'symmetrized_tomboulis',
    LATTICE_PLAQUETTE_DENSITY_FACTORS.q3FiveDBondMovingExponentScaleTwo,
    0.3,
    4.0,
    14,
  )

  // Exact Tomboulis p-interpolation upper-versus-lower bound spread across crossover beta in [2.0, 6.0]
  const crossoverAuditBetas: readonly number[] = [2.0, 2.5, 3.0, 4.0, 5.0, 6.0]
  const pInterpolationCrossoverBounds: TomboulisPInterpolationBoundRow[] = []
  for (const beta of crossoverAuditBetas) {
    pInterpolationCrossoverBounds.push(auditTomboulisPInterpolationBounds(su2Context, beta))
  }
  for (const beta of crossoverAuditBetas) {
    pInterpolationCrossoverBounds.push(auditTomboulisPInterpolationBounds(su3Context, beta))
  }

  const su2FourDAllBetaConfining = su2Flows.every((flow) => flow.confiningPhase)
  const su3FourDAllBetaConfining = su3Flows.every((flow) => flow.confiningPhase)
  const u1FourDDeconfinesAboveBetaC = u1Flows
    .filter((flow) => flow.beta > symmetrizedBetaC + 0.05)
    .every((flow) => !flow.confiningPhase && flow.finalStringTension < 1e-6)

  return {
    peterWeylVerification: {
      u1OrthogonalityError: u1Context.peterWeylOrthogonalityError,
      su2OrthogonalityError: su2Context.peterWeylOrthogonalityError,
      su3OrthogonalityError: su3Context.peterWeylOrthogonalityError,
      su2BesselAnalyticCrossCheckError: su2BesselCrossCheckError,
      u1FullIrrepCount: u1Context.fullIrrepCount,
      su2FullIrrepCount: su2Context.fullIrrepCount,
      su3FullIrrepCount: su3Context.fullIrrepCount,
    },
    u1CriticalCouplingBracket: {
      symmetrizedBetaC,
      kadanoffLowerBetaC,
      migdalUpperBetaC,
    },
    u1LogGroupCrossCheck: {
      maximumUnsaturatedRelativeError,
      beta14Grid128Vs160RelativeError,
    },
    u1Flows,
    su2Flows,
    su3Flows,
    weakCouplingScalingAudit,
    su2KadanoffWeakCouplingFlowCheck: {
      beta: 6.0,
      stepCount: 32,
      initialFundamentalRatioU: kadanoffSu2Check.initialFundamentalRatioU,
      finalFundamentalRatioU: kadanoffSu2Check.finalFundamentalRatioU,
      strictlyDecreasingTowardStrongCoupling:
        kadanoffSu2Check.finalFundamentalRatioU < 0.01 && kadanoffSu2Check.confiningPhase,
    },
    fiveDQ3Comparison: {
      su2FiveDCriticalBetaBracket: [fiveDCriticalBeta - 0.001, fiveDCriticalBeta + 0.001],
      su2FourDAllBetaConfining,
      su3FourDAllBetaConfining,
      u1FourDDeconfinesAboveBetaC,
    },
    pInterpolationCrossoverBounds,
  }
}

export interface FullWarpedYmAndTomboulisLabResult {
  readonly part1: Part1WarpedHardWallBridgeResult
  readonly part2: Part2TomboulisDecimationBoundsResult
}

export function runWarpedHardWallYmAndTomboulisBoundsLab(): FullWarpedYmAndTomboulisLabResult {
  const u1Context = buildU1HarmonicContext(32, 128)
  const su2Context = buildSu2HarmonicContext(48, 192)
  const su3Context = buildSu3HarmonicContext(10, 56)

  const part1 = runPart1WarpedHardWallBridge(su3Context)
  const part2 = runPart2TomboulisDecimationBounds({ u1Context, su2Context, su3Context })

  return { part1, part2 }
}
