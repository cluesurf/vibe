// =================================================================================================
// ISOMETRIC {3, 3, 3, 4, 3} HYPERBOLIC GAUGE TRANSFER, THERMODYNAMIC D_4 Spin(7) SMG WITH
// DYNAMICAL SU(2)_L GAUGE LINKS, AND GENERIC U(1)_Y PFAFFIAN PHASE DISPERSION LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls and zero wall-clock seeds.
// All Monte Carlo ensembles use pinned 64-bit SplitMix64 seeds with 4 independent seed blocks.
// Zero silent clamp sentinels: singular matrices and out-of-domain inputs fail closed explicitly.
//
// Part A: Isometric {3, 3, 3, 4, 3} Hyperbolic Gauge Transfer vs Input b^y Ansatz
//   - Compares three regimes on rooted b-ary radial shells (b in {1, 2, 3, 4}, depth L_5 = 6) with
//     golden-ratio warp factor w = phi^-2 and UV anchor beta_UV = 8.88:
//       (i) Pure radial tree strips with free leaves (beta_IR_hol = 0, beta_horiz = 0) and
//           isometric warping beta_rad(y) = beta_UV * w^y, solved by exact Peter-Weyl transfer
//           matrix and cross-checked against independent finite-tree SU(2) heat-bath MC.
//       (ii) Isometric radial branching coupled to horizontal D_4 horosphere sibling plaquettes
//            beta_horiz across sibling shells, solved by coupled radial-horosphere Bethe-Peierls
//            transfer equations (for both z_h = 4 and full D_4 coordination z_h = 24) and
//            cross-checked against explicit finite-horosphere SU(2) heat-bath MC (b = 3, L_5 = 6,
//            z_h = 4) with verified local SU(2) gauge invariance.
//       (iii) Side-by-side comparison against the prior input effective-coupling ansatz
//             beta_eff(y, b) = (beta_UV / phi) * (b / phi^2)^y and congruent unwarped cells,
//             plus paired negative controls (b = 1 unbranched chain, beta_horiz = 0 free-leaf tree).
//
// Part B: Finite-Size Scaling (N = 8, 16, 32) of D_4 Spin(7) SMG + Dynamical SU(2)_L Gauge Links
//   - Exact 14-quartet Spin(7) Cayley 4-form operator W_Spin(7) with single-site spectrum
//     {-2 (7x), 0 (8x), +14 (1x)} and exact 256-state (128 even + 128 odd) 2-site cluster profiles
//     at fixed y_Yuk = 1.0, beta_T = 2.0 (N_q = 16 vs 24 Gauss-Legendre convergence verified).
//   - (i) Genuine periodic 4D D_4 sublattices of sizes N = 8 ([2,2,2,2]), N = 16 (D_4 / 2 D_4),
//         and N = 32 ([4,4,2,2]) with consistent 24-root-vector per-site normalization and exact
//         global-minimum D_4 antiferromagnetic eigenvalue -8 on all six q* = (pi, pi, 0, 0) modes,
//         measuring finite-size scaling of both chi_phi(N) and chi_stag(N) with 4-block SE across
//         unfrustrated (beta_rotor = 0, g_4f in {0, 0.5, 1, 2, 3}), frustrated (beta_rotor < 0,
//         g_4f >= 1), ordered Higgs (+0.5, 0), and deep-frustrated AF probe (-4.0, 2.0) controls.
//   - (ii) Dynamical SU(2)_L gauge links U_{x, y} on N = 16 D_4 / 2 D_4 (96 links, 256 equilateral
//          D_4 triangles) updated via exact Kennedy-Pendleton heat-bath proposal + exact Metropolis
//          fermion reweighting across beta_gauge in {0.0, 0.5, 1.5, 3.0, Infinity}, verified for
//          exact local SU(2)_L gauge invariance (< 1e-13) and exact beta_gauge = 0 analytical
//          single-link dual-method agreement.
//
// Part C: Generic U(1)_Y Hypercharge Pfaffian Phase Dispersion & Anomaly-Matched Cancellation Audit
//   - Evaluates exact complex Pfaffians Pf(J M(U_+, U_-)) via Parlett-Reid skew-symmetric
//     tridiagonalization cross-checked against complex LU and QR determinants (|Pf|^2 = |det|
//     to < 1e-12) on 4D [2, 2, 1, 1] lattice SU(2)_L x U(1)_Y chiral operators (2n = 16 singlets,
//     2n = 32 doublets, plus 2n = 16 singlet and 2n = 32 SU(2)_L doublet non-block-diagonal coupled
//     Majorana-Weyl operators).
//   - Measures phase angle theta = arg Pf, <cos theta>, and phase variance across smooth U(1)
//     coupling strength g_1 in {0.03, 0.08, 0.16, 0.32, 0.64} and rough Haar U(1) backgrounds in
//     both pure U(1)_Y and realistic SU(2)_L x U(1)_Y ensembles, comparing anomaly-free 1-gen SM
//     16_L (sum Y = 0, sum Y^3 = 0) against pure-cubic anomalous (sum Y = 0, sum Y^3 != 0),
//     linear+cubic anomalous (sum Y != 0, sum Y^3 != 0), and vector-like U_+ = U_- Kramers-exact
//     controls (Im Pf = 0, arg Pf = 0 to < 1e-13).
// =================================================================================================

import {
  CLUSTER_HOPPING_AMPLITUDE,
  CLUSTER_INVERSE_TEMPERATURE_BETA,
  CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED,
  DeterministicSplitMix64,
  GOLDEN_RATIO_PHI,
  RADIAL_IR_HOLONOMY_BETA,
  RADIAL_SLAB_DEPTH_L5,
  RADIAL_UV_HOLONOMY_BETA,
  SHALLOW_FUNNEL_UV_BETA,
  type Su2CharacterTables,
  buildGaussLegendreRule,
  buildSu2CharacterTables,
  computeComplexHermitianEigenvalues,
  computeComplexLuDeterminant,
  computeComplexQrDeterminant,
  computeParlettReidPfaffianWithFactorization,
  evaluateScaledModifiedBesselI,
  sampleSu2HeatbathComponentZero,
  solveBranchingTreeExactTransferMatrix,
} from './branching-orthoplex-chiral-smg-lab'

// =================================================================================================
// SECTION 0. SINGLE-SOURCE CONSTANTS AND SHARED QUATERNION / STATISTICS HELPERS
// =================================================================================================

export const ISOMETRIC_WARP_FACTOR_W = 1 / CRITICAL_HYPERBOLIC_BRANCHING_PHI_SQUARED
export const YUKAWA_COUPLING_FIXED = 1.0
export const CHIRAL_WILSON_MASS_M0 = 1.2
export const CHIRAL_WILSON_PARAMETER_R = 0.5
export const COUPLED_MAJORANA_PAIRING_KAPPA = 0.35

export interface BlockStatistic {
  readonly mean: number
  readonly standardError: number
}

function computeBlockStatistic(values: readonly number[]): BlockStatistic {
  if (values.length < 2) {
    throw new Error(`Block statistic requires at least 2 blocks, received ${values.length}`)
  }
  let sum = 0
  for (let index = 0; index < values.length; index += 1) {
    sum += values[index]!
  }
  const mean = sum / values.length
  let varianceSum = 0
  for (let index = 0; index < values.length; index += 1) {
    const delta = values[index]! - mean
    varianceSum += delta * delta
  }
  const standardError = Math.sqrt(varianceSum / (values.length * (values.length - 1)))
  return { mean, standardError }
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

function readQuaternionFromBuffer(
  buffer: Float64Array,
  index: number,
  conjugate: boolean,
): readonly [number, number, number, number] {
  const offset = index * 4
  return conjugate
    ? [buffer[offset]!, -buffer[offset + 1]!, -buffer[offset + 2]!, -buffer[offset + 3]!]
    : [buffer[offset]!, buffer[offset + 1]!, buffer[offset + 2]!, buffer[offset + 3]!]
}

function writeHaarSu2Quaternion(
  buffer: Float64Array,
  offset: number,
  sequence: DeterministicSplitMix64,
): void {
  const c0 = sequence.nextStandardNormal()
  const c1 = sequence.nextStandardNormal()
  const c2 = sequence.nextStandardNormal()
  const c3 = sequence.nextStandardNormal()
  const norm = Math.hypot(c0, c1, c2, c3)
  if (!(norm > 0)) {
    throw new Error('Zero-norm Gaussian vector encountered while sampling SU(2)')
  }
  const inverseNorm = 1 / norm
  buffer[offset] = c0 * inverseNorm
  buffer[offset + 1] = c1 * inverseNorm
  buffer[offset + 2] = c2 * inverseNorm
  buffer[offset + 3] = c3 * inverseNorm
}

function sampleSu2QuaternionFromStaple(
  staple0: number,
  staple1: number,
  staple2: number,
  staple3: number,
  sequence: DeterministicSplitMix64,
): readonly [number, number, number, number] {
  const stapleNorm = Math.hypot(staple0, staple1, staple2, staple3)
  if (stapleNorm < 1e-13) {
    const c0 = sequence.nextStandardNormal()
    const c1 = sequence.nextStandardNormal()
    const c2 = sequence.nextStandardNormal()
    const c3 = sequence.nextStandardNormal()
    const inverseNorm = 1 / Math.hypot(c0, c1, c2, c3)
    return [c0 * inverseNorm, c1 * inverseNorm, c2 * inverseNorm, c3 * inverseNorm]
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
  return [
    updated[0] * inverseNorm,
    updated[1] * inverseNorm,
    updated[2] * inverseNorm,
    updated[3] * inverseNorm,
  ]
}

function wrapAngleRadians(angle: number): number {
  let wrapped = angle % (2 * Math.PI)
  if (wrapped <= -Math.PI) wrapped += 2 * Math.PI
  if (wrapped > Math.PI) wrapped -= 2 * Math.PI
  return wrapped
}

function circularPhaseDistance(angleA: number, angleB: number): number {
  return Math.hypot(Math.cos(angleA) - Math.cos(angleB), Math.sin(angleA) - Math.sin(angleB))
}

function requireValidCosine(value: number, context: string): number {
  if (!Number.isFinite(value) || value < -1 - 1e-11 || value > 1 + 1e-11) {
    throw new Error(`Out-of-domain cosine ${value} in ${context}`)
  }
  if (value > 1) return 1
  if (value < -1) return -1
  return value
}

// =================================================================================================
// SECTION 1. PART A: ISOMETRIC {3, 3, 3, 4, 3} HYPERBOLIC GAUGE TRANSFER VS INPUT b^y ANSATZ
// =================================================================================================

interface PlaquetteCharacterExpansion {
  readonly beta: number
  readonly characterRatios: Float64Array // u_j(beta) = c_j(beta) / c_0(beta)
  readonly derivativeRatios: Float64Array // c_j'(beta) / c_0(beta)
  readonly singlePlaquetteExpectation: number // I_2(beta) / I_1(beta)
}

function evaluatePlaquetteCharacterExpansion(
  tables: Su2CharacterTables,
  beta: number,
): PlaquetteCharacterExpansion {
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
    throw new Error(`Invalid SU(2) character normalization c_0 at beta = ${beta}: ${scaledC0}`)
  }

  const characterRatios = new Float64Array(irrepCount)
  const derivativeRatios = new Float64Array(irrepCount)
  for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
    characterRatios[doubleSpin] = scaledCoefficients[doubleSpin]! / scaledC0
    derivativeRatios[doubleSpin] = scaledDerivatives[doubleSpin]! / scaledC0
  }

  const singlePlaquetteExpectation =
    beta === 0 ? 0 : evaluateScaledModifiedBesselI(2, beta) / evaluateScaledModifiedBesselI(1, beta)

  return {
    beta,
    characterRatios,
    derivativeRatios,
    singlePlaquetteExpectation,
  }
}

export function computeIsometricRadialBeta(betaUv: number, shellStepY: number): number {
  return betaUv * Math.pow(ISOMETRIC_WARP_FACTOR_W, shellStepY)
}

// Exact Bethe-Peierls critical horosphere coupling solving (z_h - 1) * [I_2(beta_c) / I_1(beta_c)]^2 = 1.
export function solveCriticalHorosphereBeta(horosphereCoordination: number): number {
  if (horosphereCoordination <= 2) {
    return Infinity
  }
  const targetRatio = 1 / Math.sqrt(horosphereCoordination - 1)
  let lower = 1e-6
  let upper = 40.0
  for (let iteration = 0; iteration < 90; iteration += 1) {
    const midpoint = 0.5 * (lower + upper)
    const ratio = evaluateScaledModifiedBesselI(2, midpoint) / evaluateScaledModifiedBesselI(1, midpoint)
    if (ratio < targetRatio) {
      lower = midpoint
    } else {
      upper = midpoint
    }
  }
  return 0.5 * (lower + upper)
}

interface CoupledBethePeierlsSolution {
  readonly branchingFactor: number
  readonly horosphereCoordination: number
  readonly betaHoriz: number
  readonly fixedPointResidual: number
  readonly convergedIterations: number
  readonly horizontalStabilityEigenvalue: number // (z_h - 1) * u_{1/2}(beta_horiz)^2
  readonly horizontalCorrelationLength: number // -1 / ln(lambda_1) if lambda_1 < 1, else Infinity
  readonly radialPlaquetteU: Float64Array // length L_5
  readonly horizontalPlaquetteU: Float64Array // length L_5 + 1 (0 at root y=0)
  readonly lateralHolonomyW: Float64Array // length L_5 + 1
}

function projectOntoSu2Characters(
  tables: Su2CharacterTables,
  density: Float64Array,
): Float64Array {
  const irrepCount = tables.maximumDoubleSpin + 1
  const pointCount = tables.nodeCount
  const projections = new Float64Array(irrepCount)
  for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
    const rowOffset = doubleSpin * pointCount
    let integral = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      integral +=
        tables.haarWeights[pointIndex]! *
        density[pointIndex]! *
        tables.characters[rowOffset + pointIndex]!
    }
    projections[doubleSpin] = integral
  }
  return projections
}

function applyCylinderTransferKernel(
  tables: Su2CharacterTables,
  expansion: PlaquetteCharacterExpansion,
  density: Float64Array,
): Float64Array {
  const irrepCount = tables.maximumDoubleSpin + 1
  const pointCount = tables.nodeCount
  const projections = projectOntoSu2Characters(tables, density)
  const output = new Float64Array(pointCount)
  for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
    const ratio = expansion.characterRatios[doubleSpin]!
    const coefficient = projections[doubleSpin]! * ratio * ratio
    if (coefficient === 0) continue
    const rowOffset = doubleSpin * pointCount
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      output[pointIndex] = output[pointIndex]! + coefficient * tables.characters[rowOffset + pointIndex]!
    }
  }
  return output
}

function normalizePositiveFunction(values: Float64Array, context: string): Float64Array {
  let maximumValue = 0
  for (let index = 0; index < values.length; index += 1) {
    const entry = values[index]!
    if (!Number.isFinite(entry) || entry < -1e-11) {
      throw new Error(`Invalid density entry ${entry} in ${context}`)
    }
    if (entry > maximumValue) maximumValue = entry
  }
  if (!(maximumValue > 0)) {
    throw new Error(`Zero maximum density in ${context}`)
  }
  const normalized = new Float64Array(values.length)
  for (let index = 0; index < values.length; index += 1) {
    const cleaned = values[index]! > 0 ? values[index]! : 0
    normalized[index] = cleaned / maximumValue
  }
  return normalized
}

function computeTwoNodeEdgePlaquetteExpectation(
  tables: Su2CharacterTables,
  leftEnvironment: Float64Array,
  rightEnvironment: Float64Array,
  expansion: PlaquetteCharacterExpansion,
): number {
  const leftProj = projectOntoSu2Characters(tables, leftEnvironment)
  const rightProj = projectOntoSu2Characters(tables, rightEnvironment)
  const irrepCount = tables.maximumDoubleSpin + 1
  let numerator = 0
  let denominator = 0
  for (let doubleSpin = 0; doubleSpin < irrepCount; doubleSpin += 1) {
    const overlap = leftProj[doubleSpin]! * rightProj[doubleSpin]!
    const ratio = expansion.characterRatios[doubleSpin]!
    // Exact derivative of [c_j(beta)^2] / [2 * c_0(beta)^2] = u_j(beta) * (c_j'(beta) / c_0(beta))
    numerator += overlap * ratio * expansion.derivativeRatios[doubleSpin]!
    denominator += overlap * ratio * ratio
  }
  if (!(denominator > 0) || !Number.isFinite(denominator)) {
    throw new Error(`Invalid two-node edge denominator ${denominator} at beta = ${expansion.beta}`)
  }
  return numerator / denominator
}

// Solves the coupled radial-tree + horizontal-horosphere Bethe-Peierls cavity equations on
// depth L_5 = 6 with free IR leaves (beta_IR_hol = 0), UV root holonomy beta_UV_hol, arbitrary
// radial couplings beta_rad(y), and uniform horosphere coupling beta_horiz of coordination z_h.
function solveCoupledRadialHorosphereBethePeierls(
  tables: Su2CharacterTables,
  branchingFactor: number,
  radialBetas: Float64Array,
  horosphereCoordination: number,
  betaHoriz: number,
  betaUvHolonomy: number,
  betaIrHolonomy: number,
  useOrderedHorosphereSeed: boolean,
): CoupledBethePeierlsSolution {
  const slabDepth = radialBetas.length
  const pointCount = tables.nodeCount
  const radialExpansions: PlaquetteCharacterExpansion[] = []
  for (let step = 0; step < slabDepth; step += 1) {
    radialExpansions.push(evaluatePlaquetteCharacterExpansion(tables, radialBetas[step]!))
  }
  const horizExpansion = evaluatePlaquetteCharacterExpansion(tables, betaHoriz)

  // Effective horosphere coordination per depth: root y = 0 has single node (z = 0).
  // For b = 1 (unbranched chain), every shell has 1 node so no horizontal siblings exist (z = 0).
  const shellHorizDegree = (depth: number): number => {
    if (depth === 0 || branchingFactor <= 1 || betaHoriz <= 0) return 0
    return horosphereCoordination
  }

  const rootBoundary = new Float64Array(pointCount)
  const leafBoundary = new Float64Array(pointCount)
  for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
    rootBoundary[pointIndex] = Math.exp(betaUvHolonomy * (tables.cosines[pointIndex]! - 1))
    leafBoundary[pointIndex] = Math.exp(betaIrHolonomy * (tables.cosines[pointIndex]! - 1))
  }

  const messageUp: Float64Array[] = []
  const messageDown: Float64Array[] = []
  const messageHoriz: Float64Array[] = []

  for (let depth = 0; depth <= slabDepth; depth += 1) {
    const initial = new Float64Array(pointCount)
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      if (useOrderedHorosphereSeed && depth > 0 && betaHoriz > 0 && branchingFactor > 1) {
        // Gentle symmetry-breaking positive seed aligned with UV root so above-critical
        // Z_2 spontaneous center breaking selects the positive branch deterministically.
        initial[pointIndex] = Math.exp(0.6 * (tables.cosines[pointIndex]! - 1))
      } else {
        initial[pointIndex] = 1
      }
    }
    messageUp.push(new Float64Array(initial))
    messageDown.push(depth === 0 ? new Float64Array(rootBoundary) : new Float64Array(initial))
    messageHoriz.push(new Float64Array(initial))
  }

  const maxIterations = 2400
  const damping = 0.8
  let fixedPointResidual = Infinity
  let convergedIterations = maxIterations

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    let maxChange = 0

    // Precompute transferred child messages T_rad(y) * M_up[y+1] and horizontal messages T_h * H_cav[y]
    const transferredUp: Float64Array[] = new Array(slabDepth)
    for (let step = 0; step < slabDepth; step += 1) {
      transferredUp[step] = normalizePositiveFunction(
        applyCylinderTransferKernel(tables, radialExpansions[step]!, messageUp[step + 1]!),
        `transferredUp[${step}]`,
      )
    }

    const transferredHoriz: Float64Array[] = new Array(slabDepth + 1)
    for (let depth = 0; depth <= slabDepth; depth += 1) {
      if (shellHorizDegree(depth) > 0) {
        transferredHoriz[depth] = normalizePositiveFunction(
          applyCylinderTransferKernel(tables, horizExpansion, messageHoriz[depth]!),
          `transferredHoriz[${depth}]`,
        )
      } else {
        const flat = new Float64Array(pointCount)
        flat.fill(1)
        transferredHoriz[depth] = flat
      }
    }

    // 1. Update upward messages M_up[depth] from leaves toward root
    for (let depth = slabDepth; depth >= 1; depth -= 1) {
      const zShell = shellHorizDegree(depth)
      const hTrans = transferredHoriz[depth]!
      const childTrans = depth < slabDepth ? transferredUp[depth]! : null
      const rawUp = new Float64Array(pointCount)
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        let value = depth === slabDepth ? leafBoundary[pointIndex]! : 1
        if (childTrans !== null) {
          value *= Math.pow(childTrans[pointIndex]!, branchingFactor)
        }
        if (zShell > 0) {
          value *= Math.pow(hTrans[pointIndex]!, zShell)
        }
        rawUp[pointIndex] = value
      }
      const nextUp = normalizePositiveFunction(rawUp, `messageUp[${depth}]`)
      const currentUp = messageUp[depth]!
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        const blended = damping * nextUp[pointIndex]! + (1 - damping) * currentUp[pointIndex]!
        const diff = Math.abs(blended - currentUp[pointIndex]!)
        if (diff > maxChange) maxChange = diff
        currentUp[pointIndex] = blended
      }
    }

    // 2. Update downward messages M_down[depth] from root toward leaves
    for (let depth = 1; depth <= slabDepth; depth += 1) {
      const parentDepth = depth - 1
      const zParent = shellHorizDegree(parentDepth)
      const parentDown = messageDown[parentDepth]!
      const siblingUp = transferredUp[parentDepth]!
      const parentHoriz = transferredHoriz[parentDepth]!
      const parentMinusChild = new Float64Array(pointCount)
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        let value = parentDown[pointIndex]!
        if (branchingFactor > 1) {
          value *= Math.pow(siblingUp[pointIndex]!, branchingFactor - 1)
        }
        if (zParent > 0) {
          value *= Math.pow(parentHoriz[pointIndex]!, zParent)
        }
        parentMinusChild[pointIndex] = value
      }
      const nextDown = normalizePositiveFunction(
        applyCylinderTransferKernel(
          tables,
          radialExpansions[parentDepth]!,
          normalizePositiveFunction(parentMinusChild, `parentMinusChild[${parentDepth}]`),
        ),
        `messageDown[${depth}]`,
      )
      const currentDown = messageDown[depth]!
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        const blended = damping * nextDown[pointIndex]! + (1 - damping) * currentDown[pointIndex]!
        const diff = Math.abs(blended - currentDown[pointIndex]!)
        if (diff > maxChange) maxChange = diff
        currentDown[pointIndex] = blended
      }
    }

    // 3. Update horizontal cavity messages H_cav[depth] on each horosphere shell
    for (let depth = 1; depth <= slabDepth; depth += 1) {
      const zShell = shellHorizDegree(depth)
      if (zShell === 0) continue
      const downHere = messageDown[depth]!
      const childTrans = depth < slabDepth ? transferredUp[depth]! : null
      const hTrans = transferredHoriz[depth]!
      const rawHoriz = new Float64Array(pointCount)
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        let value = downHere[pointIndex]! * (depth === slabDepth ? leafBoundary[pointIndex]! : 1)
        if (childTrans !== null) {
          value *= Math.pow(childTrans[pointIndex]!, branchingFactor)
        }
        if (zShell > 1) {
          value *= Math.pow(hTrans[pointIndex]!, zShell - 1)
        }
        rawHoriz[pointIndex] = value
      }
      const nextHoriz = normalizePositiveFunction(rawHoriz, `messageHoriz[${depth}]`)
      const currentHoriz = messageHoriz[depth]!
      for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
        const blended = damping * nextHoriz[pointIndex]! + (1 - damping) * currentHoriz[pointIndex]!
        const diff = Math.abs(blended - currentHoriz[pointIndex]!)
        if (diff > maxChange) maxChange = diff
        currentHoriz[pointIndex] = blended
      }
    }

    fixedPointResidual = maxChange
    if (maxChange < 1e-12) {
      convergedIterations = iteration + 1
      break
    }
  }

  // Evaluate exact node marginals, radial edge plaquettes, and horizontal horosphere plaquettes
  const transferredUpFinal: Float64Array[] = new Array(slabDepth)
  for (let step = 0; step < slabDepth; step += 1) {
    transferredUpFinal[step] = normalizePositiveFunction(
      applyCylinderTransferKernel(tables, radialExpansions[step]!, messageUp[step + 1]!),
      `transferredUpFinal[${step}]`,
    )
  }
  const transferredHorizFinal: Float64Array[] = new Array(slabDepth + 1)
  for (let depth = 0; depth <= slabDepth; depth += 1) {
    if (shellHorizDegree(depth) > 0) {
      transferredHorizFinal[depth] = normalizePositiveFunction(
        applyCylinderTransferKernel(tables, horizExpansion, messageHoriz[depth]!),
        `transferredHorizFinal[${depth}]`,
      )
    } else {
      const flat = new Float64Array(pointCount)
      flat.fill(1)
      transferredHorizFinal[depth] = flat
    }
  }

  const lateralHolonomyW = new Float64Array(slabDepth + 1)
  const horizontalPlaquetteU = new Float64Array(slabDepth + 1)
  for (let depth = 0; depth <= slabDepth; depth += 1) {
    const zShell = shellHorizDegree(depth)
    const downHere = messageDown[depth]!
    const childTrans = depth < slabDepth ? transferredUpFinal[depth]! : null
    const hTrans = transferredHorizFinal[depth]!
    let normSum = 0
    let cosSum = 0
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      let value = downHere[pointIndex]! * (depth === slabDepth ? leafBoundary[pointIndex]! : 1)
      if (childTrans !== null) value *= Math.pow(childTrans[pointIndex]!, branchingFactor)
      if (zShell > 0) value *= Math.pow(hTrans[pointIndex]!, zShell)
      const weight = tables.haarWeights[pointIndex]! * value
      normSum += weight
      cosSum += weight * tables.cosines[pointIndex]!
    }
    lateralHolonomyW[depth] = cosSum / normSum

    if (zShell > 0) {
      horizontalPlaquetteU[depth] = computeTwoNodeEdgePlaquetteExpectation(
        tables,
        messageHoriz[depth]!,
        messageHoriz[depth]!,
        horizExpansion,
      )
    } else {
      horizontalPlaquetteU[depth] = 0
    }
  }

  const radialPlaquetteU = new Float64Array(slabDepth)
  for (let step = 0; step < slabDepth; step += 1) {
    const zParent = shellHorizDegree(step)
    const parentDown = messageDown[step]!
    const siblingUp = transferredUpFinal[step]!
    const parentHoriz = transferredHorizFinal[step]!
    const parentEnv = new Float64Array(pointCount)
    for (let pointIndex = 0; pointIndex < pointCount; pointIndex += 1) {
      let value = parentDown[pointIndex]!
      if (branchingFactor > 1) value *= Math.pow(siblingUp[pointIndex]!, branchingFactor - 1)
      if (zParent > 0) value *= Math.pow(parentHoriz[pointIndex]!, zParent)
      parentEnv[pointIndex] = value
    }
    radialPlaquetteU[step] = computeTwoNodeEdgePlaquetteExpectation(
      tables,
      normalizePositiveFunction(parentEnv, `parentEnv[${step}]`),
      messageUp[step + 1]!,
      radialExpansions[step]!,
    )
  }

  const uHalfHoriz = horizExpansion.characterRatios[1]!
  const effectiveDegree = branchingFactor <= 1 ? 0 : horosphereCoordination
  const horizontalStabilityEigenvalue =
    effectiveDegree > 1 && betaHoriz > 0 ? (effectiveDegree - 1) * uHalfHoriz * uHalfHoriz : 0
  const horizontalCorrelationLength =
    horizontalStabilityEigenvalue <= 0
      ? 0
      : horizontalStabilityEigenvalue < 1
        ? -1 / Math.log(horizontalStabilityEigenvalue)
        : Infinity

  return {
    branchingFactor,
    horosphereCoordination: effectiveDegree,
    betaHoriz,
    fixedPointResidual,
    convergedIterations,
    horizontalStabilityEigenvalue,
    horizontalCorrelationLength,
    radialPlaquetteU,
    horizontalPlaquetteU,
    lateralHolonomyW,
  }
}

// Explicit finite branching tree + optional horizontal horosphere shell graph for independent
// Creutz-Kennedy-Pendleton SU(2) heat-bath Monte Carlo verification.
interface BranchingHorosphereGaugeComplex {
  readonly branchingFactor: number
  readonly slabDepth: number
  readonly nodeCount: number
  readonly radialEdgeCount: number
  readonly horizontalEdgeCount: number
  readonly nodeDepth: Int32Array
  readonly nodesByDepth: readonly Int32Array[]
  readonly radialEdgeParent: Int32Array
  readonly radialEdgeChild: Int32Array
  readonly radialEdgeDepth: Int32Array
  readonly horizontalEdgeA: Int32Array
  readonly horizontalEdgeB: Int32Array
  readonly horizontalEdgeDepth: Int32Array
  readonly incidentRadialEdgesOfNode: readonly Int32Array[]
  readonly incidentHorizontalEdgesOfNode: readonly Int32Array[]
}

function computeGreatestCommonDivisor(first: number, second: number): number {
  let a = Math.abs(first)
  let b = Math.abs(second)
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function selectCoprimeHorosphereStride(count: number): number {
  // For count === 6, no stride in [2..4] is coprime to 6; stride = 2 still yields a 4-regular simple graph.
  if (count === 6) return 2
  const initial = count >= 9 ? Math.max(3, Math.floor(Math.sqrt(count))) : 2
  for (let stride = initial; stride <= count - 2; stride += 1) {
    if (computeGreatestCommonDivisor(stride, count) === 1) return stride
  }
  for (let stride = 2; stride < initial; stride += 1) {
    if (computeGreatestCommonDivisor(stride, count) === 1) return stride
  }
  throw new Error(`No coprime horosphere stride found for shell size ${count}`)
}

function buildDeterministicRegularHorosphereEdges(
  shellNodes: Int32Array,
  targetDegree: number,
  seed: bigint,
): readonly (readonly [number, number])[] {
  const count = shellNodes.length
  if (count <= 1 || targetDegree <= 0) return []
  if (count === 2) return [[shellNodes[0]!, shellNodes[1]!]]
  if (count === 3) {
    return [
      [shellNodes[0]!, shellNodes[1]!],
      [shellNodes[1]!, shellNodes[2]!],
      [shellNodes[2]!, shellNodes[0]!],
    ]
  }
  const edges: [number, number][] = []
  const edgeSet = new Set<string>()
  const addUndirected = (indexA: number, indexB: number): boolean => {
    if (indexA === indexB) return false
    const lo = indexA < indexB ? indexA : indexB
    const hi = indexA < indexB ? indexB : indexA
    const key = `${lo}:${hi}`
    if (edgeSet.has(key)) return false
    edgeSet.add(key)
    edges.push([shellNodes[lo]!, shellNodes[hi]!])
    return true
  }

  // First Hamiltonian cycle (gives degree 2 on every node)
  for (let index = 0; index < count; index += 1) {
    addUndirected(index, (index + 1) % count)
  }

  if (targetDegree >= 4 && count >= 5) {
    // Second deterministic non-commuting Hamiltonian cycle generated by pinned SplitMix64 shuffle
    // avoiding edges already in cycle 1 so the 4-regular graph is locally tree-like (high girth).
    const sequence = new DeterministicSplitMix64(seed)
    const perm = Int32Array.from({ length: count }, (_, index) => index)
    for (let attempt = 0; attempt < 32; attempt += 1) {
      for (let index = count - 1; index > 0; index -= 1) {
        const swapIndex = Number(sequence.nextUint64() % BigInt(index + 1))
        const tmp = perm[index]!
        perm[index] = perm[swapIndex]!
        perm[swapIndex] = tmp
      }
      let conflictFound = false
      for (let index = 0; index < count; index += 1) {
        const a = perm[index]!
        const b = perm[(index + 1) % count]!
        const lo = a < b ? a : b
        const hi = a < b ? b : a
        if (edgeSet.has(`${lo}:${hi}`)) {
          conflictFound = true
          break
        }
      }
      if (!conflictFound) {
        for (let index = 0; index < count; index += 1) {
          addUndirected(perm[index]!, perm[(index + 1) % count]!)
        }
        break
      }
      if (attempt === 31) {
        // Fallback deterministic stride genuinely coprime to count (except count === 6 -> stride = 2)
        const stride = selectCoprimeHorosphereStride(count)
        for (let index = 0; index < count; index += 1) {
          addUndirected(index, (index + stride) % count)
        }
      }
    }
  }
  return edges
}

function buildBranchingHorosphereComplex(
  branchingFactor: number,
  slabDepth: number,
  horosphereDegree: number,
): BranchingHorosphereGaugeComplex {
  const nodeDepthList: number[] = [0]
  const radialParentList: number[] = []
  const radialChildList: number[] = []
  const radialDepthList: number[] = []

  let levelStart = 0
  let levelEnd = 1
  for (let depth = 0; depth < slabDepth; depth += 1) {
    const nextStart = nodeDepthList.length
    for (let parentNode = levelStart; parentNode < levelEnd; parentNode += 1) {
      for (let slot = 0; slot < branchingFactor; slot += 1) {
        const childNode = nodeDepthList.length
        nodeDepthList.push(depth + 1)
        radialParentList.push(parentNode)
        radialChildList.push(childNode)
        radialDepthList.push(depth)
      }
    }
    levelStart = nextStart
    levelEnd = nodeDepthList.length
  }

  const nodeCount = nodeDepthList.length
  const nodesByDepth: Int32Array[] = []
  for (let depth = 0; depth <= slabDepth; depth += 1) {
    const list: number[] = []
    for (let node = 0; node < nodeCount; node += 1) {
      if (nodeDepthList[node] === depth) list.push(node)
    }
    nodesByDepth.push(Int32Array.from(list))
  }

  const horizAList: number[] = []
  const horizBList: number[] = []
  const horizDepthList: number[] = []
  if (horosphereDegree > 0 && branchingFactor > 1) {
    for (let depth = 1; depth <= slabDepth; depth += 1) {
      const shellEdges = buildDeterministicRegularHorosphereEdges(
        nodesByDepth[depth]!,
        horosphereDegree,
        0x710a0000n + BigInt(branchingFactor * 100 + depth),
      )
      for (const [nodeA, nodeB] of shellEdges) {
        horizAList.push(nodeA)
        horizBList.push(nodeB)
        horizDepthList.push(depth)
      }
    }
  }

  const incidentRadialLists: number[][] = Array.from({ length: nodeCount }, () => [])
  for (let edge = 0; edge < radialParentList.length; edge += 1) {
    incidentRadialLists[radialParentList[edge]!]!.push(edge)
    incidentRadialLists[radialChildList[edge]!]!.push(edge)
  }
  const incidentHorizLists: number[][] = Array.from({ length: nodeCount }, () => [])
  for (let edge = 0; edge < horizAList.length; edge += 1) {
    incidentHorizLists[horizAList[edge]!]!.push(edge)
    incidentHorizLists[horizBList[edge]!]!.push(edge)
  }

  return {
    branchingFactor,
    slabDepth,
    nodeCount,
    radialEdgeCount: radialParentList.length,
    horizontalEdgeCount: horizAList.length,
    nodeDepth: Int32Array.from(nodeDepthList),
    nodesByDepth,
    radialEdgeParent: Int32Array.from(radialParentList),
    radialEdgeChild: Int32Array.from(radialChildList),
    radialEdgeDepth: Int32Array.from(radialDepthList),
    horizontalEdgeA: Int32Array.from(horizAList),
    horizontalEdgeB: Int32Array.from(horizBList),
    horizontalEdgeDepth: Int32Array.from(horizDepthList),
    incidentRadialEdgesOfNode: incidentRadialLists.map((list) => Int32Array.from(list)),
    incidentHorizontalEdgesOfNode: incidentHorizLists.map((list) => Int32Array.from(list)),
  }
}

interface HorosphereGaugeLinks {
  readonly lateralLinks: Float64Array // nodeCount * 2 * 4 (V_{v, 0}, V_{v, 1})
  readonly radialLinks: Float64Array // radialEdgeCount * 2 * 4 (U_{e, 0}, U_{e, 1})
  readonly horizontalLinks: Float64Array // horizontalEdgeCount * 2 * 4 (H_{h, 0}, H_{h, 1})
}

function createHorosphereGaugeLinks(
  complex: BranchingHorosphereGaugeComplex,
  hotStart: boolean,
  sequence: DeterministicSplitMix64,
): HorosphereGaugeLinks {
  const lateralLinks = new Float64Array(complex.nodeCount * 8)
  const radialLinks = new Float64Array(complex.radialEdgeCount * 8)
  const horizontalLinks = new Float64Array(complex.horizontalEdgeCount * 8)
  if (hotStart) {
    for (let index = 0; index < complex.nodeCount * 2; index += 1) {
      writeHaarSu2Quaternion(lateralLinks, index * 4, sequence)
    }
    for (let index = 0; index < complex.radialEdgeCount * 2; index += 1) {
      writeHaarSu2Quaternion(radialLinks, index * 4, sequence)
    }
    for (let index = 0; index < complex.horizontalEdgeCount * 2; index += 1) {
      writeHaarSu2Quaternion(horizontalLinks, index * 4, sequence)
    }
  } else {
    for (let index = 0; index < complex.nodeCount * 2; index += 1) lateralLinks[index * 4] = 1
    for (let index = 0; index < complex.radialEdgeCount * 2; index += 1) radialLinks[index * 4] = 1
    for (let index = 0; index < complex.horizontalEdgeCount * 2; index += 1) {
      horizontalLinks[index * 4] = 1
    }
  }
  return { lateralLinks, radialLinks, horizontalLinks }
}

function computeStripPlaquetteTraceSum(
  linkBuffer: Float64Array,
  edgeIndex: number,
  lateralLinks: Float64Array,
  nodeA: number,
  nodeB: number,
): readonly [number, number] {
  const p0 = quaternionMultiply(
    ...quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternionFromBuffer(linkBuffer, edgeIndex * 2, false),
        ...readQuaternionFromBuffer(lateralLinks, nodeB * 2, false),
      ),
      ...readQuaternionFromBuffer(linkBuffer, edgeIndex * 2 + 1, true),
    ),
    ...readQuaternionFromBuffer(lateralLinks, nodeA * 2, true),
  )
  const p1 = quaternionMultiply(
    ...quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternionFromBuffer(linkBuffer, edgeIndex * 2 + 1, false),
        ...readQuaternionFromBuffer(lateralLinks, nodeB * 2 + 1, false),
      ),
      ...readQuaternionFromBuffer(linkBuffer, edgeIndex * 2, true),
    ),
    ...readQuaternionFromBuffer(lateralLinks, nodeA * 2 + 1, true),
  )
  return [p0[0], p1[0]]
}

function computeHorosphereComplexAction(
  complex: BranchingHorosphereGaugeComplex,
  links: HorosphereGaugeLinks,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
): number {
  let action = 0
  const rootLoop = quaternionMultiply(
    ...readQuaternionFromBuffer(links.lateralLinks, 0, false),
    ...readQuaternionFromBuffer(links.lateralLinks, 1, false),
  )
  action -= betaUvHolonomy * rootLoop[0]

  for (let edge = 0; edge < complex.radialEdgeCount; edge += 1) {
    const beta = radialBetas[complex.radialEdgeDepth[edge]!]!
    const [t0, t1] = computeStripPlaquetteTraceSum(
      links.radialLinks,
      edge,
      links.lateralLinks,
      complex.radialEdgeParent[edge]!,
      complex.radialEdgeChild[edge]!,
    )
    action -= beta * (t0 + t1)
  }

  if (betaHoriz > 0) {
    for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
      const [t0, t1] = computeStripPlaquetteTraceSum(
        links.horizontalLinks,
        edge,
        links.lateralLinks,
        complex.horizontalEdgeA[edge]!,
        complex.horizontalEdgeB[edge]!,
      )
      action -= betaHoriz * (t0 + t1)
    }
  }
  return action
}

function verifyHorosphereLocalGaugeInvariance(
  complex: BranchingHorosphereGaugeComplex,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
  seed: bigint,
): number {
  const sequence = new DeterministicSplitMix64(seed)
  const links = createHorosphereGaugeLinks(complex, true, sequence)
  const actionBefore = computeHorosphereComplexAction(
    complex,
    links,
    radialBetas,
    betaHoriz,
    betaUvHolonomy,
  )

  // Random local SU(2) gauge transformation g_{v, x} at every site (node, x in {0, 1})
  const gauge = new Float64Array(complex.nodeCount * 8)
  for (let index = 0; index < complex.nodeCount * 2; index += 1) {
    writeHaarSu2Quaternion(gauge, index * 4, sequence)
  }

  const transformed: HorosphereGaugeLinks = {
    lateralLinks: new Float64Array(links.lateralLinks.length),
    radialLinks: new Float64Array(links.radialLinks.length),
    horizontalLinks: new Float64Array(links.horizontalLinks.length),
  }

  // V_{v, 0}' = g_{v, 0} V_{v, 0} g_{v, 1}^dag ; V_{v, 1}' = g_{v, 1} V_{v, 1} g_{v, 0}^dag
  for (let node = 0; node < complex.nodeCount; node += 1) {
    const g0 = readQuaternionFromBuffer(gauge, node * 2, false)
    const g1 = readQuaternionFromBuffer(gauge, node * 2 + 1, false)
    const g0d = readQuaternionFromBuffer(gauge, node * 2, true)
    const g1d = readQuaternionFromBuffer(gauge, node * 2 + 1, true)
    const v0p = quaternionMultiply(
      ...quaternionMultiply(...g0, ...readQuaternionFromBuffer(links.lateralLinks, node * 2, false)),
      ...g1d,
    )
    const v1p = quaternionMultiply(
      ...quaternionMultiply(
        ...g1,
        ...readQuaternionFromBuffer(links.lateralLinks, node * 2 + 1, false),
      ),
      ...g0d,
    )
    transformed.lateralLinks.set(v0p, node * 8)
    transformed.lateralLinks.set(v1p, node * 8 + 4)
  }

  const transformStrip = (
    sourceBuffer: Float64Array,
    destBuffer: Float64Array,
    edgeCount: number,
    nodeAArray: Int32Array,
    nodeBArray: Int32Array,
  ): void => {
    for (let edge = 0; edge < edgeCount; edge += 1) {
      const nodeA = nodeAArray[edge]!
      const nodeB = nodeBArray[edge]!
      for (let x = 0; x < 2; x += 1) {
        const uPrime = quaternionMultiply(
          ...quaternionMultiply(
            ...readQuaternionFromBuffer(gauge, nodeA * 2 + x, false),
            ...readQuaternionFromBuffer(sourceBuffer, edge * 2 + x, false),
          ),
          ...readQuaternionFromBuffer(gauge, nodeB * 2 + x, true),
        )
        destBuffer.set(uPrime, (edge * 2 + x) * 4)
      }
    }
  }

  transformStrip(
    links.radialLinks,
    transformed.radialLinks,
    complex.radialEdgeCount,
    complex.radialEdgeParent,
    complex.radialEdgeChild,
  )
  transformStrip(
    links.horizontalLinks,
    transformed.horizontalLinks,
    complex.horizontalEdgeCount,
    complex.horizontalEdgeA,
    complex.horizontalEdgeB,
  )

  const actionAfter = computeHorosphereComplexAction(
    complex,
    transformed,
    radialBetas,
    betaHoriz,
    betaUvHolonomy,
  )
  return Math.abs(actionAfter - actionBefore) / Math.max(1, Math.abs(actionBefore))
}

function sweepHorosphereHeatbath(
  complex: BranchingHorosphereGaugeComplex,
  links: HorosphereGaugeLinks,
  radialBetas: Float64Array,
  betaHoriz: number,
  betaUvHolonomy: number,
  sequence: DeterministicSplitMix64,
): void {
  const { lateralLinks, radialLinks, horizontalLinks } = links

  const updateStripLinks = (
    buffer: Float64Array,
    edgeIndex: number,
    nodeA: number,
    nodeB: number,
    beta: number,
  ): void => {
    // P_0 = U_0 V_{B,0} U_1^dag V_{A,0}^dag => staple for U_0 is V_{B,0} U_1^dag V_{A,0}^dag
    // P_1 = U_1 V_{B,1} U_0^dag V_{A,1}^dag => U_0^dag * (V_{A,1}^dag U_1 V_{B,1}) => staple for U_0 is (V_{A,1}^dag U_1 V_{B,1})^dag = V_{B,1}^dag U_1^dag V_{A,1}
    const vB0 = readQuaternionFromBuffer(lateralLinks, nodeB * 2, false)
    const vB1d = readQuaternionFromBuffer(lateralLinks, nodeB * 2 + 1, true)
    const vA0d = readQuaternionFromBuffer(lateralLinks, nodeA * 2, true)
    const vA1 = readQuaternionFromBuffer(lateralLinks, nodeA * 2 + 1, false)

    const u1d = readQuaternionFromBuffer(buffer, edgeIndex * 2 + 1, true)
    const st0a = quaternionMultiply(...quaternionMultiply(...vB0, ...u1d), ...vA0d)
    const st0b = quaternionMultiply(...quaternionMultiply(...vB1d, ...u1d), ...vA1)
    const newU0 = sampleSu2QuaternionFromStaple(
      beta * (st0a[0] + st0b[0]),
      beta * (st0a[1] + st0b[1]),
      beta * (st0a[2] + st0b[2]),
      beta * (st0a[3] + st0b[3]),
      sequence,
    )
    buffer.set(newU0, edgeIndex * 8)

    // For U_1:
    // P_0: U_1^dag * (V_{A,0}^dag U_0 V_{B,0}) => staple for U_1 is V_{B,0}^dag U_0^dag V_{A,0}
    // P_1: U_1 * (V_{B,1} U_0^dag V_{A,1}^dag)
    const vB0d = readQuaternionFromBuffer(lateralLinks, nodeB * 2, true)
    const vB1 = readQuaternionFromBuffer(lateralLinks, nodeB * 2 + 1, false)
    const vA0 = readQuaternionFromBuffer(lateralLinks, nodeA * 2, false)
    const vA1d = readQuaternionFromBuffer(lateralLinks, nodeA * 2 + 1, true)
    const u0d = readQuaternionFromBuffer(buffer, edgeIndex * 2, true)
    const st1a = quaternionMultiply(...quaternionMultiply(...vB0d, ...u0d), ...vA0)
    const st1b = quaternionMultiply(...quaternionMultiply(...vB1, ...u0d), ...vA1d)
    const newU1 = sampleSu2QuaternionFromStaple(
      beta * (st1a[0] + st1b[0]),
      beta * (st1a[1] + st1b[1]),
      beta * (st1a[2] + st1b[2]),
      beta * (st1a[3] + st1b[3]),
      sequence,
    )
    buffer.set(newU1, edgeIndex * 8 + 4)
  }

  // 1. Update radial links
  for (let edge = 0; edge < complex.radialEdgeCount; edge += 1) {
    updateStripLinks(
      radialLinks,
      edge,
      complex.radialEdgeParent[edge]!,
      complex.radialEdgeChild[edge]!,
      radialBetas[complex.radialEdgeDepth[edge]!]!,
    )
  }

  // 2. Update horizontal horosphere links (at betaHoriz === 0, Haar-sample directly so cold starts are ergodic)
  if (betaHoriz > 0) {
    for (let edge = 0; edge < complex.horizontalEdgeCount; edge += 1) {
      updateStripLinks(
        horizontalLinks,
        edge,
        complex.horizontalEdgeA[edge]!,
        complex.horizontalEdgeB[edge]!,
        betaHoriz,
      )
    }
  } else if (complex.horizontalEdgeCount > 0) {
    for (let index = 0; index < complex.horizontalEdgeCount * 2; index += 1) {
      writeHaarSu2Quaternion(horizontalLinks, index * 4, sequence)
    }
  }

  // 3. Update lateral links V_{node, 0} and V_{node, 1}
  for (let node = 0; node < complex.nodeCount; node += 1) {
    for (let x = 0; x < 2; x += 1) {
      let s0 = 0
      let s1 = 0
      let s2 = 0
      let s3 = 0

      // UV root holonomy term: Re Tr(V_{0, 0} V_{0, 1}) / 2
      if (node === 0 && betaUvHolonomy > 0) {
        const other = readQuaternionFromBuffer(lateralLinks, 1 - x, false)
        s0 += betaUvHolonomy * other[0]
        s1 += betaUvHolonomy * other[1]
        s2 += betaUvHolonomy * other[2]
        s3 += betaUvHolonomy * other[3]
      }

      const addStripContribution = (
        buffer: Float64Array,
        edge: number,
        isNodeA: boolean,
        otherNode: number,
        beta: number,
      ): void => {
        // P_x = U_x V_{B, x} U_{1-x}^dag V_{A, x}^dag
        // If node === A: P_x = V_{A, x}^dag * (U_x V_{B, x} U_{1-x}^dag) => staple for V_{A, x} is (U_x V_{B, x} U_{1-x}^dag)^dag = U_{1-x} V_{B, x}^dag U_x^dag
        // If node === B: P_x = V_{B, x} * (U_{1-x}^dag V_{A, x}^dag U_x) => staple for V_{B, x} is U_{1-x}^dag V_{A, x}^dag U_x
        if (isNodeA) {
          const st = quaternionMultiply(
            ...quaternionMultiply(
              ...readQuaternionFromBuffer(buffer, edge * 2 + (1 - x), false),
              ...readQuaternionFromBuffer(lateralLinks, otherNode * 2 + x, true),
            ),
            ...readQuaternionFromBuffer(buffer, edge * 2 + x, true),
          )
          s0 += beta * st[0]
          s1 += beta * st[1]
          s2 += beta * st[2]
          s3 += beta * st[3]
        } else {
          const st = quaternionMultiply(
            ...quaternionMultiply(
              ...readQuaternionFromBuffer(buffer, edge * 2 + (1 - x), true),
              ...readQuaternionFromBuffer(lateralLinks, otherNode * 2 + x, true),
            ),
            ...readQuaternionFromBuffer(buffer, edge * 2 + x, false),
          )
          s0 += beta * st[0]
          s1 += beta * st[1]
          s2 += beta * st[2]
          s3 += beta * st[3]
        }
      }

      const incidentRadial = complex.incidentRadialEdgesOfNode[node]!
      for (let idx = 0; idx < incidentRadial.length; idx += 1) {
        const edge = incidentRadial[idx]!
        const parentNode = complex.radialEdgeParent[edge]!
        const childNode = complex.radialEdgeChild[edge]!
        const beta = radialBetas[complex.radialEdgeDepth[edge]!]!
        if (node === parentNode) {
          addStripContribution(radialLinks, edge, true, childNode, beta)
        } else {
          addStripContribution(radialLinks, edge, false, parentNode, beta)
        }
      }

      if (betaHoriz > 0) {
        const incidentHoriz = complex.incidentHorizontalEdgesOfNode[node]!
        for (let idx = 0; idx < incidentHoriz.length; idx += 1) {
          const edge = incidentHoriz[idx]!
          const nodeA = complex.horizontalEdgeA[edge]!
          const nodeB = complex.horizontalEdgeB[edge]!
          if (node === nodeA) {
            addStripContribution(horizontalLinks, edge, true, nodeB, betaHoriz)
          } else {
            addStripContribution(horizontalLinks, edge, false, nodeA, betaHoriz)
          }
        }
      }

      const updated = sampleSu2QuaternionFromStaple(s0, s1, s2, s3, sequence)
      lateralLinks.set(updated, (node * 2 + x) * 4)
    }
  }
}

export interface IsometricPureTreeRow {
  readonly branchingFactor: number
  readonly treeNodeCount: number
  readonly localGaugeInvarianceError: number
  readonly irStep5BetaRad: number
  readonly irStep5BesselDisorder: number
  readonly irStep5ExactDisorder: number
  readonly irStep5MonteCarloDisorder: number
  readonly irStep5MonteCarloStandardError: number
  readonly exactVsMonteCarloDiff: number
  readonly zScore: number
  readonly irLeafExactHolonomyW: number
  readonly irLeafMonteCarloHolonomyW: number
  readonly priorAnsatzIrStep5ExactDisorder: number
}

export interface HorosphereSweepRow {
  readonly horosphereCoordination: number
  readonly betaHoriz: number
  readonly horizontalStabilityLambda1: number
  readonly horizontalCorrelationLength: number
  readonly fixedPointResidual: number
  readonly irShellExactHolonomyW: number
  readonly irShellExactHorizontalPlaquetteU: number
  readonly irStep5ExactRadialPlaquetteU: number
  readonly irStep5ExactRadialDisorder: number
  readonly phaseRegime: 'DISORDERED_HOROSPHERE' | 'ORDERED_HOROSPHERE'
}

export interface HorosphereMonteCarloCrossCheckRow {
  readonly betaHoriz: number
  readonly localGaugeInvarianceError: number
  readonly bethePeierlsHolonomyW: number
  readonly monteCarloAbsHolonomyM: number
  readonly monteCarloAbsHolonomyStandardError: number
  readonly bethePeierlsHorizPlaquetteU: number
  readonly monteCarloHorizPlaquetteU: number
  readonly monteCarloHorizPlaquetteStandardError: number
  readonly horizPlaquetteDiff: number
  readonly bethePeierlsRadialDisorderIr5: number
  readonly monteCarloRadialDisorderIr5: number
  readonly monteCarloRadialDisorderStandardError: number
  readonly radialDisorderDiff: number
  readonly radialDisorderZScore: number
}

export interface PartAIsometricHyperbolicResult {
  readonly betaUv: number
  readonly warpFactorW: number
  readonly slabDepthL5: number
  readonly criticalHorosphereBetaZ4: number
  readonly criticalHorosphereBetaD4Z24: number
  readonly quadratureConvergenceError64Vs96: number
  readonly zeroBetaHorizReductionError: number
  readonly pureRadialFreeLeafRows: readonly IsometricPureTreeRow[]
  readonly horosphereSweepZ4: readonly HorosphereSweepRow[]
  readonly horosphereSweepD4Z24: readonly HorosphereSweepRow[]
  readonly horosphereMonteCarloCrossCheckZ4: readonly HorosphereMonteCarloCrossCheckRow[]
  readonly congruentUnwarpedCellReference: {
    readonly betaCell: number
    readonly irShellExactHolonomyW: number
    readonly irShellExactHorizontalPlaquetteU: number
    readonly irStep5ExactRadialDisorder: number
  }
  readonly unbranchedChainNegativeControl: {
    readonly branchingFactor: number
    readonly betaHorizAttempted: number
    readonly effectiveHorosphereCoordination: number
    readonly irStep5ExactRadialDisorder: number
    readonly irLeafExactHolonomyW: number
  }
}

export function runPartAIsometricHyperbolicGauge(): PartAIsometricHyperbolicResult {
  const tablesCoarse = buildSu2CharacterTables(28, 64)
  const tablesFine = buildSu2CharacterTables(36, 96)

  const isometricRadialBetas = new Float64Array(RADIAL_SLAB_DEPTH_L5)
  for (let step = 0; step < RADIAL_SLAB_DEPTH_L5; step += 1) {
    isometricRadialBetas[step] = computeIsometricRadialBeta(SHALLOW_FUNNEL_UV_BETA, step)
  }

  const criticalHorosphereBetaZ4 = solveCriticalHorosphereBeta(4)
  const criticalHorosphereBetaD4Z24 = solveCriticalHorosphereBeta(24)

  // Quadrature convergence check N_q = 64 vs N_q = 96 on ordered horosphere regime (b = 3, z_h = 4, beta_horiz = 4.5)
  const convCoarse = solveCoupledRadialHorosphereBethePeierls(
    tablesCoarse,
    3,
    isometricRadialBetas,
    4,
    4.5,
    RADIAL_UV_HOLONOMY_BETA,
    0,
    true,
  )
  const convFine = solveCoupledRadialHorosphereBethePeierls(
    tablesFine,
    3,
    isometricRadialBetas,
    4,
    4.5,
    RADIAL_UV_HOLONOMY_BETA,
    0,
    true,
  )
  const quadratureConvergenceError64Vs96 = Math.max(
    Math.abs(
      convCoarse.radialPlaquetteU[RADIAL_SLAB_DEPTH_L5 - 1]! -
        convFine.radialPlaquetteU[RADIAL_SLAB_DEPTH_L5 - 1]!,
    ),
    Math.abs(
      convCoarse.horizontalPlaquetteU[RADIAL_SLAB_DEPTH_L5]! -
        convFine.horizontalPlaquetteU[RADIAL_SLAB_DEPTH_L5]!,
    ),
    Math.abs(
      convCoarse.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]! -
        convFine.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]!,
    ),
  )

  // Verify coupled Bethe-Peierls reduces identically to single-plaquette Bessel on free-leaf beta_horiz = 0
  const zeroCheck = solveCoupledRadialHorosphereBethePeierls(
    tablesFine,
    3,
    isometricRadialBetas,
    4,
    0.0,
    RADIAL_UV_HOLONOMY_BETA,
    0,
    false,
  )
  const ir5Bessel =
    evaluateScaledModifiedBesselI(2, isometricRadialBetas[RADIAL_SLAB_DEPTH_L5 - 1]!) /
    evaluateScaledModifiedBesselI(1, isometricRadialBetas[RADIAL_SLAB_DEPTH_L5 - 1]!)
  const zeroBetaHorizReductionError = Math.abs(
    zeroCheck.radialPlaquetteU[RADIAL_SLAB_DEPTH_L5 - 1]! - ir5Bessel,
  )

  // Regime (i) + (iii): Pure isometric radial tree with free leaves vs prior input b^y ansatz
  const pureRadialFreeLeafRows: IsometricPureTreeRow[] = []
  const pureSpecs: readonly {
    readonly branchingFactor: number
    readonly thermSweeps: number
    readonly measSweeps: number
    readonly seed: bigint
  }[] = [
    { branchingFactor: 1, thermSweeps: 60, measSweeps: 240, seed: 0xa1000001n },
    { branchingFactor: 2, thermSweeps: 36, measSweeps: 110, seed: 0xa1000002n },
    { branchingFactor: 3, thermSweeps: 20, measSweeps: 44, seed: 0xa1000003n },
    { branchingFactor: 4, thermSweeps: 10, measSweeps: 18, seed: 0xa1000004n },
  ]

  for (const spec of pureSpecs) {
    const b = spec.branchingFactor
    const exactPure = solveCoupledRadialHorosphereBethePeierls(
      tablesFine,
      b,
      isometricRadialBetas,
      0,
      0,
      RADIAL_UV_HOLONOMY_BETA,
      0,
      false,
    )
    const priorAnsatz = solveBranchingTreeExactTransferMatrix(
      tablesFine,
      SHALLOW_FUNNEL_UV_BETA,
      RADIAL_SLAB_DEPTH_L5,
      b,
      2,
      RADIAL_UV_HOLONOMY_BETA,
      RADIAL_IR_HOLONOMY_BETA,
      true,
    )

    const complex = buildBranchingHorosphereComplex(b, RADIAL_SLAB_DEPTH_L5, 0)
    const localGaugeInvarianceError = verifyHorosphereLocalGaugeInvariance(
      complex,
      isometricRadialBetas,
      0,
      RADIAL_UV_HOLONOMY_BETA,
      spec.seed + 0x55n,
    )

    const irStepIndex = RADIAL_SLAB_DEPTH_L5 - 1
    const irEdges: number[] = []
    for (let edge = 0; edge < complex.radialEdgeCount; edge += 1) {
      if (complex.radialEdgeDepth[edge] === irStepIndex) irEdges.push(edge)
    }
    const leafNodes = complex.nodesByDepth[RADIAL_SLAB_DEPTH_L5]!

    const blockDisorders: number[] = []
    const blockHolonomies: number[] = []
    for (let blockIndex = 0; blockIndex < 4; blockIndex += 1) {
      const sequence = new DeterministicSplitMix64(spec.seed + BigInt((blockIndex + 1) * 65537))
      const links = createHorosphereGaugeLinks(complex, (blockIndex & 1) === 1, sequence)
      for (let sweep = 0; sweep < spec.thermSweeps; sweep += 1) {
        sweepHorosphereHeatbath(complex, links, isometricRadialBetas, 0, RADIAL_UV_HOLONOMY_BETA, sequence)
      }
      let disorderSum = 0
      let holonomySum = 0
      for (let sweep = 0; sweep < spec.measSweeps; sweep += 1) {
        sweepHorosphereHeatbath(complex, links, isometricRadialBetas, 0, RADIAL_UV_HOLONOMY_BETA, sequence)
        let uSum = 0
        for (let idx = 0; idx < irEdges.length; idx += 1) {
          const edge = irEdges[idx]!
          const [t0, t1] = computeStripPlaquetteTraceSum(
            links.radialLinks,
            edge,
            links.lateralLinks,
            complex.radialEdgeParent[edge]!,
            complex.radialEdgeChild[edge]!,
          )
          uSum += 0.5 * (t0 + t1)
        }
        disorderSum += 1 - uSum / irEdges.length

        let wSum = 0
        for (let idx = 0; idx < leafNodes.length; idx += 1) {
          const leaf = leafNodes[idx]!
          const loop = quaternionMultiply(
            ...readQuaternionFromBuffer(links.lateralLinks, leaf * 2, false),
            ...readQuaternionFromBuffer(links.lateralLinks, leaf * 2 + 1, false),
          )
          wSum += loop[0]
        }
        holonomySum += wSum / leafNodes.length
      }
      blockDisorders.push(disorderSum / spec.measSweeps)
      blockHolonomies.push(holonomySum / spec.measSweeps)
    }

    const disorderStats = computeBlockStatistic(blockDisorders)
    const holonomyStats = computeBlockStatistic(blockHolonomies)
    const exactDisorder = 1 - exactPure.radialPlaquetteU[irStepIndex]!
    const diff = Math.abs(exactDisorder - disorderStats.mean)
    const zScore = disorderStats.standardError > 0 ? diff / disorderStats.standardError : 0

    pureRadialFreeLeafRows.push({
      branchingFactor: b,
      treeNodeCount: complex.nodeCount,
      localGaugeInvarianceError,
      irStep5BetaRad: isometricRadialBetas[irStepIndex]!,
      irStep5BesselDisorder: 1 - ir5Bessel,
      irStep5ExactDisorder: exactDisorder,
      irStep5MonteCarloDisorder: disorderStats.mean,
      irStep5MonteCarloStandardError: disorderStats.standardError,
      exactVsMonteCarloDiff: diff,
      zScore,
      irLeafExactHolonomyW: exactPure.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]!,
      irLeafMonteCarloHolonomyW: holonomyStats.mean,
      priorAnsatzIrStep5ExactDisorder: priorAnsatz.exactPlaquetteDisorders[irStepIndex]!,
    })
  }

  // Regime (ii): Coupled radial + horizontal horosphere Bethe-Peierls sweeps (z_h = 4 and D_4 z_h = 24)
  const buildHorosphereSweep = (
    horosphereCoordination: number,
    betaHorizValues: readonly number[],
  ): HorosphereSweepRow[] => {
    const rows: HorosphereSweepRow[] = []
    for (const betaHoriz of betaHorizValues) {
      const solution = solveCoupledRadialHorosphereBethePeierls(
        tablesCoarse,
        3,
        isometricRadialBetas,
        horosphereCoordination,
        betaHoriz,
        RADIAL_UV_HOLONOMY_BETA,
        0,
        true,
      )
      const irRadU = solution.radialPlaquetteU[RADIAL_SLAB_DEPTH_L5 - 1]!
      rows.push({
        horosphereCoordination,
        betaHoriz,
        horizontalStabilityLambda1: solution.horizontalStabilityEigenvalue,
        horizontalCorrelationLength: solution.horizontalCorrelationLength,
        fixedPointResidual: solution.fixedPointResidual,
        irShellExactHolonomyW: solution.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]!,
        irShellExactHorizontalPlaquetteU: solution.horizontalPlaquetteU[RADIAL_SLAB_DEPTH_L5]!,
        irStep5ExactRadialPlaquetteU: irRadU,
        irStep5ExactRadialDisorder: 1 - irRadU,
        phaseRegime:
          solution.horizontalStabilityEigenvalue >= 1
            ? 'ORDERED_HOROSPHERE'
            : 'DISORDERED_HOROSPHERE',
      })
    }
    return rows
  }

  const horosphereSweepZ4 = buildHorosphereSweep(4, [0.0, 1.0, 2.0, 2.8, 3.25, 3.5, 4.5, 6.0])
  const horosphereSweepD4Z24 = buildHorosphereSweep(24, [0.0, 0.4, 0.75, 0.95, 1.5, 2.5, 4.0, 6.0])

  // Independent explicit finite-horosphere SU(2) heat-bath MC cross-check on b = 3, L_5 = 6, z_h = 4
  const horosphereComplex = buildBranchingHorosphereComplex(3, RADIAL_SLAB_DEPTH_L5, 4)
  const irStepIndex = RADIAL_SLAB_DEPTH_L5 - 1
  const irRadialEdges: number[] = []
  for (let edge = 0; edge < horosphereComplex.radialEdgeCount; edge += 1) {
    if (horosphereComplex.radialEdgeDepth[edge] === irStepIndex) irRadialEdges.push(edge)
  }
  const irHorizEdges: number[] = []
  for (let edge = 0; edge < horosphereComplex.horizontalEdgeCount; edge += 1) {
    if (horosphereComplex.horizontalEdgeDepth[edge] === RADIAL_SLAB_DEPTH_L5) {
      irHorizEdges.push(edge)
    }
  }
  const irLeafNodes = horosphereComplex.nodesByDepth[RADIAL_SLAB_DEPTH_L5]!

  const horosphereMcTargets = [0.0, 1.5, 3.5, 5.0] as const
  const horosphereMonteCarloCrossCheckZ4: HorosphereMonteCarloCrossCheckRow[] = []

  for (let targetIndex = 0; targetIndex < horosphereMcTargets.length; targetIndex += 1) {
    const betaHoriz = horosphereMcTargets[targetIndex]!
    const bpSolution = solveCoupledRadialHorosphereBethePeierls(
      tablesFine,
      3,
      isometricRadialBetas,
      4,
      betaHoriz,
      RADIAL_UV_HOLONOMY_BETA,
      0,
      true,
    )
    const gaugeSeed = 0xa2000000n + BigInt(targetIndex * 997)
    const localGaugeInvarianceError = verifyHorosphereLocalGaugeInvariance(
      horosphereComplex,
      isometricRadialBetas,
      betaHoriz,
      RADIAL_UV_HOLONOMY_BETA,
      gaugeSeed,
    )

    const blockAbsHolonomy: number[] = []
    const blockHorizU: number[] = []
    const blockRadialDisorder: number[] = []
    const thermSweeps = betaHoriz === 3.5 ? 48 : betaHoriz > 2.5 ? 16 : 8
    const measSweeps = betaHoriz === 3.5 ? 32 : 18

    for (let blockIndex = 0; blockIndex < 4; blockIndex += 1) {
      const sequence = new DeterministicSplitMix64(
        0xa2100000n + BigInt(targetIndex * 1000003 + (blockIndex + 1) * 65537),
      )
      // Cold starts on even blocks, hot starts on odd blocks to verify ergodicity across phase transition
      const links = createHorosphereGaugeLinks(horosphereComplex, (blockIndex & 1) === 1, sequence)
      for (let sweep = 0; sweep < thermSweeps; sweep += 1) {
        sweepHorosphereHeatbath(
          horosphereComplex,
          links,
          isometricRadialBetas,
          betaHoriz,
          RADIAL_UV_HOLONOMY_BETA,
          sequence,
        )
      }
      let absHolSum = 0
      let horizUSum = 0
      let radDisSum = 0
      for (let sweep = 0; sweep < measSweeps; sweep += 1) {
        sweepHorosphereHeatbath(
          horosphereComplex,
          links,
          isometricRadialBetas,
          betaHoriz,
          RADIAL_UV_HOLONOMY_BETA,
          sequence,
        )
        let leafWMean = 0
        for (let idx = 0; idx < irLeafNodes.length; idx += 1) {
          const leaf = irLeafNodes[idx]!
          const loop = quaternionMultiply(
            ...readQuaternionFromBuffer(links.lateralLinks, leaf * 2, false),
            ...readQuaternionFromBuffer(links.lateralLinks, leaf * 2 + 1, false),
          )
          leafWMean += loop[0]
        }
        absHolSum += Math.abs(leafWMean / irLeafNodes.length)

        let hSum = 0
        for (let idx = 0; idx < irHorizEdges.length; idx += 1) {
          const edge = irHorizEdges[idx]!
          const [t0, t1] = computeStripPlaquetteTraceSum(
            links.horizontalLinks,
            edge,
            links.lateralLinks,
            horosphereComplex.horizontalEdgeA[edge]!,
            horosphereComplex.horizontalEdgeB[edge]!,
          )
          hSum += 0.5 * (t0 + t1)
        }
        horizUSum += hSum / irHorizEdges.length

        let rSum = 0
        for (let idx = 0; idx < irRadialEdges.length; idx += 1) {
          const edge = irRadialEdges[idx]!
          const [t0, t1] = computeStripPlaquetteTraceSum(
            links.radialLinks,
            edge,
            links.lateralLinks,
            horosphereComplex.radialEdgeParent[edge]!,
            horosphereComplex.radialEdgeChild[edge]!,
          )
          rSum += 0.5 * (t0 + t1)
        }
        radDisSum += 1 - rSum / irRadialEdges.length
      }
      blockAbsHolonomy.push(absHolSum / measSweeps)
      blockHorizU.push(horizUSum / measSweeps)
      blockRadialDisorder.push(radDisSum / measSweeps)
    }

    const absHolStats = computeBlockStatistic(blockAbsHolonomy)
    const horizUStats = computeBlockStatistic(blockHorizU)
    const radDisStats = computeBlockStatistic(blockRadialDisorder)
    const bpHorizU = bpSolution.horizontalPlaquetteU[RADIAL_SLAB_DEPTH_L5]!
    const bpRadDis = 1 - bpSolution.radialPlaquetteU[irStepIndex]!
    const radDiff = Math.abs(bpRadDis - radDisStats.mean)
    const radZ =
      radDisStats.standardError > 0 ? radDiff / radDisStats.standardError : 0

    horosphereMonteCarloCrossCheckZ4.push({
      betaHoriz,
      localGaugeInvarianceError,
      bethePeierlsHolonomyW: bpSolution.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]!,
      monteCarloAbsHolonomyM: absHolStats.mean,
      monteCarloAbsHolonomyStandardError: absHolStats.standardError,
      bethePeierlsHorizPlaquetteU: bpHorizU,
      monteCarloHorizPlaquetteU: horizUStats.mean,
      monteCarloHorizPlaquetteStandardError: horizUStats.standardError,
      horizPlaquetteDiff: Math.abs(bpHorizU - horizUStats.mean),
      bethePeierlsRadialDisorderIr5: bpRadDis,
      monteCarloRadialDisorderIr5: radDisStats.mean,
      monteCarloRadialDisorderStandardError: radDisStats.standardError,
      radialDisorderDiff: radDiff,
      radialDisorderZScore: radZ,
    })
  }

  // Congruent unwarped isometric cell reference (every bulk 2-face has local coupling beta_UV = 8.88)
  const congruentBetas = new Float64Array(RADIAL_SLAB_DEPTH_L5)
  congruentBetas.fill(SHALLOW_FUNNEL_UV_BETA)
  const congruentSolution = solveCoupledRadialHorosphereBethePeierls(
    tablesFine,
    3,
    congruentBetas,
    24,
    SHALLOW_FUNNEL_UV_BETA,
    RADIAL_UV_HOLONOMY_BETA,
    0,
    true,
  )

  // Paired negative control: b = 1 unbranched chain cannot form sibling horosphere plaquettes
  const unbranchedControl = solveCoupledRadialHorosphereBethePeierls(
    tablesFine,
    1,
    isometricRadialBetas,
    24,
    6.0,
    RADIAL_UV_HOLONOMY_BETA,
    0,
    true,
  )

  return {
    betaUv: SHALLOW_FUNNEL_UV_BETA,
    warpFactorW: ISOMETRIC_WARP_FACTOR_W,
    slabDepthL5: RADIAL_SLAB_DEPTH_L5,
    criticalHorosphereBetaZ4,
    criticalHorosphereBetaD4Z24,
    quadratureConvergenceError64Vs96,
    zeroBetaHorizReductionError,
    pureRadialFreeLeafRows,
    horosphereSweepZ4,
    horosphereSweepD4Z24,
    horosphereMonteCarloCrossCheckZ4,
    congruentUnwarpedCellReference: {
      betaCell: SHALLOW_FUNNEL_UV_BETA,
      irShellExactHolonomyW: congruentSolution.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]!,
      irShellExactHorizontalPlaquetteU: congruentSolution.horizontalPlaquetteU[RADIAL_SLAB_DEPTH_L5]!,
      irStep5ExactRadialDisorder: 1 - congruentSolution.radialPlaquetteU[RADIAL_SLAB_DEPTH_L5 - 1]!,
    },
    unbranchedChainNegativeControl: {
      branchingFactor: 1,
      betaHorizAttempted: 6.0,
      effectiveHorosphereCoordination: unbranchedControl.horosphereCoordination,
      irStep5ExactRadialDisorder: 1 - unbranchedControl.radialPlaquetteU[RADIAL_SLAB_DEPTH_L5 - 1]!,
      irLeafExactHolonomyW: unbranchedControl.lateralHolonomyW[RADIAL_SLAB_DEPTH_L5]!,
    },
  }
}

// =================================================================================================
// SECTION 2. PART B: FINITE-SIZE SCALING (N = 8, 16, 32) OF D_4 Spin(7) SMG + DYNAMICAL SU(2)_L
// =================================================================================================

// Exact Cl(0, 7) octonionic generators Gamma_1..Gamma_7 on R^8 matching branching-orthoplex-chiral-smg-lab.ts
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

function applyMajoranaProductToState(
  indices: readonly number[],
  state: number,
): { readonly nextState: number; readonly real: number; readonly imaginary: number } {
  let currentState = state
  let real = 1
  let imaginary = 0
  for (let position = indices.length - 1; position >= 0; position -= 1) {
    const majoranaIndex = indices[position]!
    const mode = majoranaIndex >> 1
    const isY = (majoranaIndex & 1) === 1
    const lowerMask = (1 << mode) - 1
    const jordanWignerSign = (popcount8(currentState & lowerMask) & 1) === 0 ? 1 : -1
    const bit = (currentState >> mode) & 1
    const stepReal = isY ? 0 : jordanWignerSign
    const stepImag = isY ? (bit === 0 ? jordanWignerSign : -jordanWignerSign) : 0
    const nextReal = real * stepReal - imaginary * stepImag
    const nextImag = real * stepImag + imaginary * stepReal
    currentState ^= 1 << mode
    real = nextReal
    imaginary = nextImag
  }
  return { nextState: currentState, real, imaginary }
}

interface Spin7TwoSiteBasis {
  readonly hoppingEvenReal: Float64Array
  readonly hoppingEvenImaginary: Float64Array
  readonly hoppingOddReal: Float64Array
  readonly hoppingOddImaginary: Float64Array
  readonly cayleyEvenReal: Float64Array
  readonly cayleyEvenImaginary: Float64Array
  readonly cayleyOddReal: Float64Array
  readonly cayleyOddImaginary: Float64Array
  readonly yukawaSite0EvenReal: readonly Float64Array[]
  readonly yukawaSite0EvenImaginary: readonly Float64Array[]
  readonly yukawaSite0OddReal: readonly Float64Array[]
  readonly yukawaSite0OddImaginary: readonly Float64Array[]
  readonly yukawaSite1EvenReal: readonly Float64Array[]
  readonly yukawaSite1EvenImaginary: readonly Float64Array[]
  readonly yukawaSite1OddReal: readonly Float64Array[]
  readonly yukawaSite1OddImaginary: readonly Float64Array[]
}

function buildSpin7TwoSiteBasis(): Spin7TwoSiteBasis {
  const paritySlot = new Int32Array(256)
  let evenCount = 0
  let oddCount = 0
  for (let state = 0; state < 256; state += 1) {
    if ((popcount8(state) & 1) === 0) {
      paritySlot[state] = evenCount
      evenCount += 1
    } else {
      paritySlot[state] = oddCount
      oddCount += 1
    }
  }
  const sectorSize = 128

  const addTerm = (
    evenReal: Float64Array,
    evenImag: Float64Array,
    oddReal: Float64Array,
    oddImag: Float64Array,
    indices: readonly number[],
    coeffReal: number,
    coeffImag: number,
  ): void => {
    for (let state = 0; state < 256; state += 1) {
      const applied = applyMajoranaProductToState(indices, state)
      const valReal = coeffReal * applied.real - coeffImag * applied.imaginary
      const valImag = coeffReal * applied.imaginary + coeffImag * applied.real
      if (valReal === 0 && valImag === 0) continue
      const row = paritySlot[applied.nextState]!
      const column = paritySlot[state]!
      if ((popcount8(state) & 1) === 0) {
        evenReal[row * sectorSize + column] = evenReal[row * sectorSize + column]! + valReal
        evenImag[row * sectorSize + column] = evenImag[row * sectorSize + column]! + valImag
      } else {
        oddReal[row * sectorSize + column] = oddReal[row * sectorSize + column]! + valReal
        oddImag[row * sectorSize + column] = oddImag[row * sectorSize + column]! + valImag
      }
    }
  }

  const hoppingEvenReal = new Float64Array(sectorSize * sectorSize)
  const hoppingEvenImaginary = new Float64Array(sectorSize * sectorSize)
  const hoppingOddReal = new Float64Array(sectorSize * sectorSize)
  const hoppingOddImaginary = new Float64Array(sectorSize * sectorSize)
  for (let flavor = 0; flavor < 8; flavor += 1) {
    addTerm(
      hoppingEvenReal,
      hoppingEvenImaginary,
      hoppingOddReal,
      hoppingOddImaginary,
      [flavor, 8 + flavor],
      0,
      1,
    )
  }

  const cayleyEvenReal = new Float64Array(sectorSize * sectorSize)
  const cayleyEvenImaginary = new Float64Array(sectorSize * sectorSize)
  const cayleyOddReal = new Float64Array(sectorSize * sectorSize)
  const cayleyOddImaginary = new Float64Array(sectorSize * sectorSize)
  for (const siteOffset of [0, 8]) {
    for (const quartet of SPIN7_CAYLEY_QUARTETS) {
      addTerm(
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

  const yukawaSite0EvenReal: Float64Array[] = []
  const yukawaSite0EvenImaginary: Float64Array[] = []
  const yukawaSite0OddReal: Float64Array[] = []
  const yukawaSite0OddImaginary: Float64Array[] = []
  const yukawaSite1EvenReal: Float64Array[] = []
  const yukawaSite1EvenImaginary: Float64Array[] = []
  const yukawaSite1OddReal: Float64Array[] = []
  const yukawaSite1OddImaginary: Float64Array[] = []

  for (let component = 0; component < 4; component += 1) {
    const pairs = OCTONION_CLIFFORD_PAIRS[3 + component]!
    const s0ER = new Float64Array(sectorSize * sectorSize)
    const s0EI = new Float64Array(sectorSize * sectorSize)
    const s0OR = new Float64Array(sectorSize * sectorSize)
    const s0OI = new Float64Array(sectorSize * sectorSize)
    const s1ER = new Float64Array(sectorSize * sectorSize)
    const s1EI = new Float64Array(sectorSize * sectorSize)
    const s1OR = new Float64Array(sectorSize * sectorSize)
    const s1OI = new Float64Array(sectorSize * sectorSize)
    for (const [first, second] of pairs) {
      addTerm(s0ER, s0EI, s0OR, s0OI, [first, second], 0, 1)
      addTerm(s1ER, s1EI, s1OR, s1OI, [8 + first, 8 + second], 0, 1)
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

function verifySingleSiteCayleySpectrumError(): number {
  const real = new Float64Array(16 * 16)
  const imag = new Float64Array(16 * 16)
  for (const quartet of SPIN7_CAYLEY_QUARTETS) {
    for (let state = 0; state < 16; state += 1) {
      const applied = applyMajoranaProductToState(
        [quartet.index0, quartet.index1, quartet.index2, quartet.index3],
        state,
      )
      real[applied.nextState * 16 + state] =
        real[applied.nextState * 16 + state]! + quartet.sign * applied.real
      imag[applied.nextState * 16 + state] =
        imag[applied.nextState * 16 + state]! + quartet.sign * applied.imaginary
    }
  }
  const eigenvalues = computeComplexHermitianEigenvalues(16, real, imag)
  let maxError = 0
  for (let index = 0; index < 7; index += 1) {
    maxError = Math.max(maxError, Math.abs(eigenvalues[index]! + 2))
  }
  for (let index = 7; index < 15; index += 1) {
    maxError = Math.max(maxError, Math.abs(eigenvalues[index]!))
  }
  maxError = Math.max(maxError, Math.abs(eigenvalues[15]! - 14))
  return maxError
}

interface Spin7ThetaProfile {
  readonly fourFermionCoupling: number
  readonly nodeCount: number
  readonly angles: Float64Array
  readonly cosines: Float64Array
  readonly haarWeights: Float64Array
  readonly logTracePartition: Float64Array
  readonly mirrorGap: Float64Array
  readonly deltaSmg: Float64Array
  readonly interpolationNodeCount: number
  readonly interpolationAngles: Float64Array
  readonly interpolationLogTracePartition: Float64Array
  readonly interpolationMirrorGap: Float64Array
  readonly interpolationDeltaSmg: Float64Array
  readonly ferromagneticEnergyGain: number
}

function solveTwoSiteClusterAtAngle(
  basis: Spin7TwoSiteBasis,
  cosine: number,
  sine: number,
  yukawaCoupling: number,
  fourFermionCoupling: number,
): {
  readonly groundEnergy: number
  readonly mirrorGap: number
  readonly deltaSmg: number
  readonly logTracePartition: number
} {
  const sectorSize = 128
  const length = sectorSize * sectorSize
  const evenReal = new Float64Array(length)
  const evenImag = new Float64Array(length)
  const oddReal = new Float64Array(length)
  const oddImag = new Float64Array(length)

  const y0ER = basis.yukawaSite0EvenReal[0]!
  const y0EI = basis.yukawaSite0EvenImaginary[0]!
  const y0OR = basis.yukawaSite0OddReal[0]!
  const y0OI = basis.yukawaSite0OddImaginary[0]!
  const y1cER = basis.yukawaSite1EvenReal[0]!
  const y1cEI = basis.yukawaSite1EvenImaginary[0]!
  const y1cOR = basis.yukawaSite1OddReal[0]!
  const y1cOI = basis.yukawaSite1OddImaginary[0]!
  const y1sER = basis.yukawaSite1EvenReal[1]!
  const y1sEI = basis.yukawaSite1EvenImaginary[1]!
  const y1sOR = basis.yukawaSite1OddReal[1]!
  const y1sOI = basis.yukawaSite1OddImaginary[1]!

  const c1Cos = -yukawaCoupling * cosine
  const c1Sin = -yukawaCoupling * sine

  for (let index = 0; index < length; index += 1) {
    evenReal[index] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hoppingEvenReal[index]! -
      fourFermionCoupling * basis.cayleyEvenReal[index]! +
      yukawaCoupling * y0ER[index]! +
      c1Cos * y1cER[index]! +
      c1Sin * y1sER[index]!
    evenImag[index] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hoppingEvenImaginary[index]! -
      fourFermionCoupling * basis.cayleyEvenImaginary[index]! +
      yukawaCoupling * y0EI[index]! +
      c1Cos * y1cEI[index]! +
      c1Sin * y1sEI[index]!
    oddReal[index] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hoppingOddReal[index]! -
      fourFermionCoupling * basis.cayleyOddReal[index]! +
      yukawaCoupling * y0OR[index]! +
      c1Cos * y1cOR[index]! +
      c1Sin * y1sOR[index]!
    oddImag[index] =
      CLUSTER_HOPPING_AMPLITUDE * basis.hoppingOddImaginary[index]! -
      fourFermionCoupling * basis.cayleyOddImaginary[index]! +
      yukawaCoupling * y0OI[index]! +
      c1Cos * y1cOI[index]! +
      c1Sin * y1sOI[index]!
  }

  const evenEigenvalues = computeComplexHermitianEigenvalues(sectorSize, evenReal, evenImag)
  const oddEigenvalues = computeComplexHermitianEigenvalues(sectorSize, oddReal, oddImag)
  const groundEnergy = Math.min(evenEigenvalues[0]!, oddEigenvalues[0]!)
  const mirrorGap = oddEigenvalues[0]! - evenEigenvalues[0]!
  const deltaSmg = evenEigenvalues[1]! - evenEigenvalues[0]!

  let traceSum = 0
  for (let index = 0; index < sectorSize; index += 1) {
    traceSum += Math.exp(-CLUSTER_INVERSE_TEMPERATURE_BETA * (evenEigenvalues[index]! - groundEnergy))
    traceSum += Math.exp(-CLUSTER_INVERSE_TEMPERATURE_BETA * (oddEigenvalues[index]! - groundEnergy))
  }
  const logTracePartition = -CLUSTER_INVERSE_TEMPERATURE_BETA * groundEnergy + Math.log(traceSum)
  return { groundEnergy, mirrorGap, deltaSmg, logTracePartition }
}

function buildSpin7ThetaProfile(
  basis: Spin7TwoSiteBasis,
  fourFermionCoupling: number,
  quadratureNodeCount: number,
): Spin7ThetaProfile {
  const rule = buildGaussLegendreRule(quadratureNodeCount)
  const angles = new Float64Array(quadratureNodeCount)
  const cosines = new Float64Array(quadratureNodeCount)
  const haarWeights = new Float64Array(quadratureNodeCount)
  const logTracePartition = new Float64Array(quadratureNodeCount)
  const mirrorGap = new Float64Array(quadratureNodeCount)
  const deltaSmg = new Float64Array(quadratureNodeCount)

  for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
    const theta = 0.5 * Math.PI * (rule.nodes[pointIndex]! + 1)
    const cosine = Math.cos(theta)
    const sine = Math.sin(theta)
    angles[pointIndex] = theta
    cosines[pointIndex] = cosine
    haarWeights[pointIndex] = rule.weights[pointIndex]! * sine * sine
    const result = solveTwoSiteClusterAtAngle(
      basis,
      cosine,
      sine,
      YUKAWA_COUPLING_FIXED,
      fourFermionCoupling,
    )
    logTracePartition[pointIndex] = result.logTracePartition
    mirrorGap[pointIndex] = result.mirrorGap
    deltaSmg[pointIndex] = result.deltaSmg
  }

  const aligned = solveTwoSiteClusterAtAngle(
    basis,
    1,
    0,
    YUKAWA_COUPLING_FIXED,
    fourFermionCoupling,
  )
  const antiAligned = solveTwoSiteClusterAtAngle(
    basis,
    -1,
    0,
    YUKAWA_COUPLING_FIXED,
    fourFermionCoupling,
  )

  const interpolationNodeCount = quadratureNodeCount + 2
  const interpolationAngles = new Float64Array(interpolationNodeCount)
  const interpolationLogTracePartition = new Float64Array(interpolationNodeCount)
  const interpolationMirrorGap = new Float64Array(interpolationNodeCount)
  const interpolationDeltaSmg = new Float64Array(interpolationNodeCount)

  interpolationAngles[0] = 0
  interpolationLogTracePartition[0] = aligned.logTracePartition
  interpolationMirrorGap[0] = aligned.mirrorGap
  interpolationDeltaSmg[0] = aligned.deltaSmg

  for (let pointIndex = 0; pointIndex < quadratureNodeCount; pointIndex += 1) {
    interpolationAngles[pointIndex + 1] = angles[pointIndex]!
    interpolationLogTracePartition[pointIndex + 1] = logTracePartition[pointIndex]!
    interpolationMirrorGap[pointIndex + 1] = mirrorGap[pointIndex]!
    interpolationDeltaSmg[pointIndex + 1] = deltaSmg[pointIndex]!
  }

  interpolationAngles[interpolationNodeCount - 1] = Math.PI
  interpolationLogTracePartition[interpolationNodeCount - 1] = antiAligned.logTracePartition
  interpolationMirrorGap[interpolationNodeCount - 1] = antiAligned.mirrorGap
  interpolationDeltaSmg[interpolationNodeCount - 1] = antiAligned.deltaSmg

  return {
    fourFermionCoupling,
    nodeCount: quadratureNodeCount,
    angles,
    cosines,
    haarWeights,
    logTracePartition,
    mirrorGap,
    deltaSmg,
    interpolationNodeCount,
    interpolationAngles,
    interpolationLogTracePartition,
    interpolationMirrorGap,
    interpolationDeltaSmg,
    ferromagneticEnergyGain: antiAligned.groundEnergy - aligned.groundEnergy,
  }
}

function interpolateSpin7Profile(
  profile: Spin7ThetaProfile,
  cosineValue: number,
): { readonly logTrace: number; readonly mirrorGap: number; readonly deltaSmg: number } {
  const validCosine = requireValidCosine(cosineValue, 'interpolateSpin7Profile')
  const theta = Math.acos(validCosine)
  const count = profile.interpolationNodeCount
  if (theta <= 0) {
    return {
      logTrace: profile.interpolationLogTracePartition[0]!,
      mirrorGap: profile.interpolationMirrorGap[0]!,
      deltaSmg: profile.interpolationDeltaSmg[0]!,
    }
  }
  if (theta >= Math.PI) {
    return {
      logTrace: profile.interpolationLogTracePartition[count - 1]!,
      mirrorGap: profile.interpolationMirrorGap[count - 1]!,
      deltaSmg: profile.interpolationDeltaSmg[count - 1]!,
    }
  }
  let low = 0
  let high = count - 1
  while (high - low > 1) {
    const mid = (low + high) >> 1
    if (profile.interpolationAngles[mid]! <= theta) low = mid
    else high = mid
  }
  const start = Math.max(0, Math.min(count - 4, low - 1))
  let logTrace = 0
  let mirrorGap = 0
  let deltaSmg = 0
  for (let i = 0; i < 4; i += 1) {
    const idxI = start + i
    const xI = profile.interpolationAngles[idxI]!
    let basisWeight = 1
    for (let j = 0; j < 4; j += 1) {
      if (i === j) continue
      const xJ = profile.interpolationAngles[start + j]!
      basisWeight *= (theta - xJ) / (xI - xJ)
    }
    logTrace += basisWeight * profile.interpolationLogTracePartition[idxI]!
    mirrorGap += basisWeight * profile.interpolationMirrorGap[idxI]!
    deltaSmg += basisWeight * profile.interpolationDeltaSmg[idxI]!
  }
  return { logTrace, mirrorGap, deltaSmg }
}

// Genuine periodic 4D D_4 sublattices (N = 8, 16, 32) constructed directly from the 24 D_4 roots
const D4_ROOT_VECTORS: readonly (readonly [number, number, number, number])[] = (() => {
  const roots: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const sMu of [-1, 1]) {
        for (const sNu of [-1, 1]) {
          const vector: [number, number, number, number] = [0, 0, 0, 0]
          vector[mu] = sMu
          vector[nu] = sNu
          roots.push(vector)
        }
      }
    }
  }
  return roots
})()

interface PeriodicD4Lattice {
  readonly label: string
  readonly siteCount: number
  readonly simpleEdgeCount: number
  readonly simpleCoordination: number
  readonly triangleCount: number
  readonly rootMultiplicitySumPerSite: number
  readonly minimumAfModeEigenvalue: number
  readonly sites: readonly (readonly [number, number, number, number])[]
  readonly edges: readonly {
    readonly siteA: number
    readonly siteB: number
    readonly rootMultiplicity: number
  }[]
  readonly neighborsOfSite: readonly (readonly {
    readonly neighbor: number
    readonly edgeIndex: number
    readonly rootMultiplicity: number
  }[])[]
  readonly triangles: readonly {
    readonly edgeAB: number
    readonly dirAB: 1 | -1
    readonly edgeBC: number
    readonly dirBC: 1 | -1
    readonly edgeCA: number
    readonly dirCA: 1 | -1
  }[]
  readonly incidentTrianglesOfEdge: readonly Int32Array[]
  // Exact 6 D_4 staggered sign patterns (-1)^(x_mu + x_nu) achieving global min eigenvalue -8
  readonly staggeredSignModes: readonly Int8Array[]
}

function buildPeriodicD4Lattice(siteCount: 8 | 16 | 32): PeriodicD4Lattice {
  const sites: [number, number, number, number][] = []
  const indexByKey = new Map<string, number>()

  let label: string
  let canonicalize: (x: readonly [number, number, number, number]) => readonly [number, number, number, number]

  if (siteCount === 8) {
    label = '[2,2,2,2] D_4 torus (N=8)'
    canonicalize = (x) => [
      ((x[0] % 2) + 2) % 2,
      ((x[1] % 2) + 2) % 2,
      ((x[2] % 2) + 2) % 2,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 2; x0 += 1) {
      for (let x1 = 0; x1 < 2; x1 += 1) {
        for (let x2 = 0; x2 < 2; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else if (siteCount === 16) {
    // Isotropic quotient D_4 / (2 D_4): coset representatives in {0,1,2,3}x{0,1}x{0,1}x{0,1} with sum even.
    // Two vectors u, v in D_4 satisfy u - v in 2 D_4 iff u_mu === v_mu (mod 2) for all mu AND
    // sum((u_mu - v_mu) / 2) is even. Thus we reduce each coordinate mod 2 and track parity of
    // half-sum overflow into x_0 in {0, 1, 2, 3}.
    label = 'D_4 / (2 D_4) isotropic quotient (N=16)'
    canonicalize = (x) => {
      const r0 = ((x[0] % 2) + 2) % 2
      const r1 = ((x[1] % 2) + 2) % 2
      const r2 = ((x[2] % 2) + 2) % 2
      const r3 = ((x[3] % 2) + 2) % 2
      const q0 = (x[0] - r0) / 2
      const q1 = (x[1] - r1) / 2
      const q2 = (x[2] - r2) / 2
      const q3 = (x[3] - r3) / 2
      const halfSumParity = (((q0 + q1 + q2 + q3) % 2) + 2) % 2
      return [r0 + 2 * halfSumParity, r1, r2, r3]
    }
    for (let halfBit = 0; halfBit < 2; halfBit += 1) {
      for (let r0 = 0; r0 < 2; r0 += 1) {
        for (let r1 = 0; r1 < 2; r1 += 1) {
          for (let r2 = 0; r2 < 2; r2 += 1) {
            for (let r3 = 0; r3 < 2; r3 += 1) {
              if (((r0 + r1 + r2 + r3) & 1) === 0) {
                const coords: [number, number, number, number] = [r0 + 2 * halfBit, r1, r2, r3]
                indexByKey.set(coords.join(','), sites.length)
                sites.push(coords)
              }
            }
          }
        }
      }
    }
  } else {
    label = '[4,4,2,2] D_4 torus (N=32)'
    canonicalize = (x) => [
      ((x[0] % 4) + 4) % 4,
      ((x[1] % 4) + 4) % 4,
      ((x[2] % 2) + 2) % 2,
      ((x[3] % 2) + 2) % 2,
    ]
    for (let x0 = 0; x0 < 4; x0 += 1) {
      for (let x1 = 0; x1 < 4; x1 += 1) {
        for (let x2 = 0; x2 < 2; x2 += 1) {
          for (let x3 = 0; x3 < 2; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  }

  if (sites.length !== siteCount) {
    throw new Error(`Expected ${siteCount} D_4 sites, built ${sites.length}`)
  }

  // Build undirected edges with exact root-vector multiplicity (sum over incident edges = 24 per site)
  const edgeIndexByPair = new Map<string, number>()
  const edgeMultList: { siteA: number; siteB: number; directedCount: number }[] = []

  for (let site = 0; site < siteCount; site += 1) {
    const coord = sites[site]!
    for (const root of D4_ROOT_VECTORS) {
      const targetCoord = canonicalize([
        coord[0] + root[0],
        coord[1] + root[1],
        coord[2] + root[2],
        coord[3] + root[3],
      ])
      const neighbor = indexByKey.get(targetCoord.join(','))
      if (neighbor === undefined || neighbor === site) {
        throw new Error(`Invalid D_4 neighbor mapping on ${label} from site ${site}`)
      }
      const lo = site < neighbor ? site : neighbor
      const hi = site < neighbor ? neighbor : site
      const key = `${lo}:${hi}`
      const existing = edgeIndexByPair.get(key)
      if (existing === undefined) {
        edgeIndexByPair.set(key, edgeMultList.length)
        edgeMultList.push({ siteA: lo, siteB: hi, directedCount: 1 })
      } else {
        edgeMultList[existing]!.directedCount += 1
      }
    }
  }

  const edges = edgeMultList.map((entry) => {
    if ((entry.directedCount & 1) !== 0) {
      throw new Error(`Odd directed count ${entry.directedCount} on undirected edge`)
    }
    return {
      siteA: entry.siteA,
      siteB: entry.siteB,
      rootMultiplicity: entry.directedCount / 2,
    }
  })

  const neighborsOfSite: { neighbor: number; edgeIndex: number; rootMultiplicity: number }[][] =
    Array.from({ length: siteCount }, () => [])
  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
    const edge = edges[edgeIndex]!
    neighborsOfSite[edge.siteA]!.push({
      neighbor: edge.siteB,
      edgeIndex,
      rootMultiplicity: edge.rootMultiplicity,
    })
    neighborsOfSite[edge.siteB]!.push({
      neighbor: edge.siteA,
      edgeIndex,
      rootMultiplicity: edge.rootMultiplicity,
    })
  }

  const rootMultiplicitySumPerSite = neighborsOfSite[0]!.reduce(
    (sum, item) => sum + item.rootMultiplicity,
    0,
  )
  for (let site = 0; site < siteCount; site += 1) {
    const siteSum = neighborsOfSite[site]!.reduce((sum, item) => sum + item.rootMultiplicity, 0)
    if (siteSum !== 24) {
      throw new Error(`Expected 24 D_4 roots at site ${site} of ${label}, got ${siteSum}`)
    }
  }

  // Enumerate all elementary equilateral triangles (a < b < c)
  const triangles: {
    readonly edgeAB: number
    readonly dirAB: 1 | -1
    readonly edgeBC: number
    readonly dirBC: 1 | -1
    readonly edgeCA: number
    readonly dirCA: 1 | -1
  }[] = []
  const incidentTriangleLists: number[][] = Array.from({ length: edges.length }, () => [])

  for (let a = 0; a < siteCount; a += 1) {
    for (let b = a + 1; b < siteCount; b += 1) {
      const edgeAB = edgeIndexByPair.get(`${a}:${b}`)
      if (edgeAB === undefined) continue
      for (let c = b + 1; c < siteCount; c += 1) {
        const edgeBC = edgeIndexByPair.get(`${b}:${c}`)
        const edgeAC = edgeIndexByPair.get(`${a}:${c}`)
        if (edgeBC === undefined || edgeAC === undefined) continue
        const triangleId = triangles.length
        // Oriented loop a -> b -> c -> a:
        // edgeAB is (a, b) => +1; edgeBC is (b, c) => +1; edgeAC is (a, c) so c -> a is -1
        triangles.push({
          edgeAB,
          dirAB: 1,
          edgeBC,
          dirBC: 1,
          edgeCA: edgeAC,
          dirCA: -1,
        })
        incidentTriangleLists[edgeAB]!.push(triangleId)
        incidentTriangleLists[edgeBC]!.push(triangleId)
        incidentTriangleLists[edgeAC]!.push(triangleId)
      }
    }
  }

  // Construct all 6 exact D_4 antiferromagnetic staggered sign patterns (-1)^(x_mu + x_nu)
  // and verify exact eigenvalue -8 under the 24-root-vector adjacency operator.
  const staggeredSignModes: Int8Array[] = []
  let minimumAfModeEigenvalue = Infinity
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      const pattern = new Int8Array(siteCount)
      for (let site = 0; site < siteCount; site += 1) {
        const coord = sites[site]!
        pattern[site] = (((coord[mu]! + coord[nu]!) & 1) === 0 ? 1 : -1) as 1 | -1
      }
      // Verify exact Rayleigh eigenvalue across all sites
      let rayleighNumerator = 0
      for (let site = 0; site < siteCount; site += 1) {
        const sA = pattern[site]!
        let neighborSum = 0
        for (const item of neighborsOfSite[site]!) {
          neighborSum += item.rootMultiplicity * pattern[item.neighbor]!
        }
        rayleighNumerator += sA * neighborSum
      }
      const eigenvalue = rayleighNumerator / siteCount
      if (eigenvalue < minimumAfModeEigenvalue) minimumAfModeEigenvalue = eigenvalue
      staggeredSignModes.push(pattern)
    }
  }

  return {
    label,
    siteCount,
    simpleEdgeCount: edges.length,
    simpleCoordination: neighborsOfSite[0]!.length,
    triangleCount: triangles.length,
    rootMultiplicitySumPerSite,
    minimumAfModeEigenvalue,
    sites,
    edges,
    neighborsOfSite,
    triangles,
    incidentTrianglesOfEdge: incidentTriangleLists.map((list) => Int32Array.from(list)),
    staggeredSignModes,
  }
}

export interface D4FiniteSizeVolumePoint {
  readonly siteCount: number
  readonly simpleCoordination: number
  readonly triangleCount: number
  readonly meanAbsPhi: number
  readonly meanAbsPhiStandardError: number
  readonly chiPhi: number
  readonly chiPhiStandardError: number
  readonly chiStag: number
  readonly chiStagStandardError: number
  readonly nearestNeighborDot: number
  readonly nearestNeighborDotStandardError: number
  readonly bondAveragedMirrorGapProxy: number
  readonly bondAveragedDeltaSmgProxy: number
  readonly acceptanceRate: number
}

export interface D4FiniteSizeScalingRow {
  readonly label: string
  readonly betaRotor: number
  readonly fourFermionCoupling: number
  readonly volume8: D4FiniteSizeVolumePoint
  readonly volume16: D4FiniteSizeVolumePoint
  readonly volume32: D4FiniteSizeVolumePoint
  readonly chiPhiScalingExponent8To32: number
  readonly chiStagScalingExponent8To32: number
  readonly thermodynamicPhaseVerdict:
    | 'FERROMAGNETIC_ORDERED_HIGGS'
    | 'SMIT_SWIFT_FM_GROWING'
    | 'PARAMAGNETIC_SMG_O1_BOUNDED'
    | 'ANTIFERROMAGNETIC_NEEL_GROWING'
    | 'CROSSOVER'
}

export interface DynamicalSu2GaugeRow {
  readonly regimeLabel: string
  readonly betaRotor: number
  readonly fourFermionCoupling: number
  readonly betaGauge: number // Infinity for quenched control
  readonly meanWilsonTrianglePlaquette: number
  readonly meanWilsonTrianglePlaquetteStandardError: number
  readonly gaugeInvariantLinkHiggsOverlap: number
  readonly gaugeInvariantLinkHiggsOverlapStandardError: number
  readonly gaugeInvariantLinkSusceptibility: number
  readonly gaugeInvariantLinkSusceptibilityStandardError: number
  readonly bondAveragedMirrorGapProxy: number
  readonly bondAveragedDeltaSmgProxy: number
  readonly gaugeLinkAcceptanceRate: number
  readonly rotorAcceptanceRate: number
  readonly exactZeroBetaGaugeLinkOverlap: number | null
  readonly zeroBetaGaugeZScore: number | null
  readonly smgSurvivesDynamicalGauge: boolean
}

export interface PartBThermodynamicD4SmgResult {
  readonly yukawaCoupling: number
  readonly inverseTemperatureBeta: number
  readonly cayleyQuartetCount: number
  readonly singleSiteCayleySpectrumError: number
  readonly quadratureConvergenceError16Vs24: number
  readonly latticeGeometryAudit: readonly {
    readonly label: string
    readonly siteCount: number
    readonly simpleEdgeCount: number
    readonly simpleCoordination: number
    readonly triangleCount: number
    readonly rootMultiplicitySumPerSite: number
    readonly minimumAfModeEigenvalue: number
  }[]
  readonly finiteSizeScalingRows: readonly D4FiniteSizeScalingRow[]
  readonly dynamicalSu2LocalGaugeInvarianceError: number
  readonly dynamicalSu2LinkOverlapGaugeInvarianceError: number
  readonly dynamicalSu2PlaquetteGaugeInvarianceError: number
  readonly dynamicalSu2GaugeRows: readonly DynamicalSu2GaugeRow[]
}

function simulateUngaugedD4Lattice(
  lattice: PeriodicD4Lattice,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  seed: bigint,
  thermSweeps: number,
  measSweeps: number,
): D4FiniteSizeVolumePoint {
  const blockCount = 4
  const blockAbsPhi: number[] = []
  const blockChiPhi: number[] = []
  const blockChiStag: number[] = []
  const blockDot: number[] = []
  const blockMirrorGap: number[] = []
  const blockDeltaSmg: number[] = []
  let totalProposals = 0
  let totalAcceptances = 0

  const totalRootEdges = (lattice.siteCount * 24) / 2

  for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
    const sequence = new DeterministicSplitMix64(seed + BigInt((blockIndex + 1) * 65537))
    const rotors = new Float64Array(lattice.siteCount * 4)
    if ((blockIndex & 1) === 0) {
      for (let site = 0; site < lattice.siteCount; site += 1) rotors[site * 4] = 1
    } else {
      for (let site = 0; site < lattice.siteCount; site += 1) {
        writeHaarSu2Quaternion(rotors, site * 4, sequence)
      }
    }

    const bondWeight = (siteA: number, siteB: number, rootMult: number): number => {
      const dot =
        rotors[siteA * 4]! * rotors[siteB * 4]! +
        rotors[siteA * 4 + 1]! * rotors[siteB * 4 + 1]! +
        rotors[siteA * 4 + 2]! * rotors[siteB * 4 + 2]! +
        rotors[siteA * 4 + 3]! * rotors[siteB * 4 + 3]!
      const evaluated = interpolateSpin7Profile(profile, dot)
      // Consistent 24-root-vector normalization across N = 8, 16, 32:
      // At N = 8 (rootMult = 4): betaRotor * dot + (1/6) * logTrace (matches prior lab 1:1).
      return (rootMult / 4) * betaRotor * dot + (rootMult / 24) * evaluated.logTrace
    }

    const proposalScale = Math.abs(betaRotor) > 1.5 ? 0.65 : betaRotor > 0.2 ? 0.8 : 1.4
    const sweepOnce = (): void => {
      for (let site = 0; site < lattice.siteCount; site += 1) {
        const neighbors = lattice.neighborsOfSite[site]!
        let oldWeight = 0
        for (let idx = 0; idx < neighbors.length; idx += 1) {
          const item = neighbors[idx]!
          oldWeight += bondWeight(site, item.neighbor, item.rootMultiplicity)
        }
        const base = site * 4
        const old0 = rotors[base]!
        const old1 = rotors[base + 1]!
        const old2 = rotors[base + 2]!
        const old3 = rotors[base + 3]!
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
        for (let idx = 0; idx < neighbors.length; idx += 1) {
          const item = neighbors[idx]!
          newWeight += bondWeight(site, item.neighbor, item.rootMultiplicity)
        }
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

    for (let sweep = 0; sweep < thermSweeps; sweep += 1) sweepOnce()

    let absPhiSum = 0
    let chiPhiSum = 0
    let chiStagSum = 0
    let dotSum = 0
    let mirrorGapSum = 0
    let smgGapSum = 0

    for (let sweep = 0; sweep < measSweeps; sweep += 1) {
      sweepOnce()
      let m0 = 0
      let m1 = 0
      let m2 = 0
      let m3 = 0
      for (let site = 0; site < lattice.siteCount; site += 1) {
        m0 += rotors[site * 4]!
        m1 += rotors[site * 4 + 1]!
        m2 += rotors[site * 4 + 2]!
        m3 += rotors[site * 4 + 3]!
      }
      const magSq = (m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3) / (lattice.siteCount * lattice.siteCount)
      absPhiSum += Math.sqrt(magSq)
      chiPhiSum += lattice.siteCount * magSq

      let sixModeChiStag = 0
      for (let mode = 0; mode < 6; mode += 1) {
        const pattern = lattice.staggeredSignModes[mode]!
        let q0 = 0
        let q1 = 0
        let q2 = 0
        let q3 = 0
        for (let site = 0; site < lattice.siteCount; site += 1) {
          const sign = pattern[site]!
          q0 += sign * rotors[site * 4]!
          q1 += sign * rotors[site * 4 + 1]!
          q2 += sign * rotors[site * 4 + 2]!
          q3 += sign * rotors[site * 4 + 3]!
        }
        sixModeChiStag += (q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3) / lattice.siteCount
      }
      chiStagSum += sixModeChiStag / 6

      let sweepDot = 0
      let sweepMirror = 0
      let sweepSmg = 0
      for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
        const edge = lattice.edges[edgeIndex]!
        const dot =
          rotors[edge.siteA * 4]! * rotors[edge.siteB * 4]! +
          rotors[edge.siteA * 4 + 1]! * rotors[edge.siteB * 4 + 1]! +
          rotors[edge.siteA * 4 + 2]! * rotors[edge.siteB * 4 + 2]! +
          rotors[edge.siteA * 4 + 3]! * rotors[edge.siteB * 4 + 3]!
        const evaluated = interpolateSpin7Profile(profile, dot)
        sweepDot += edge.rootMultiplicity * dot
        sweepMirror += edge.rootMultiplicity * evaluated.mirrorGap
        sweepSmg += edge.rootMultiplicity * evaluated.deltaSmg
      }
      dotSum += sweepDot / totalRootEdges
      mirrorGapSum += sweepMirror / totalRootEdges
      smgGapSum += sweepSmg / totalRootEdges
    }

    blockAbsPhi.push(absPhiSum / measSweeps)
    blockChiPhi.push(chiPhiSum / measSweeps)
    blockChiStag.push(chiStagSum / measSweeps)
    blockDot.push(dotSum / measSweeps)
    blockMirrorGap.push(mirrorGapSum / measSweeps)
    blockDeltaSmg.push(smgGapSum / measSweeps)
  }

  const absPhiStats = computeBlockStatistic(blockAbsPhi)
  const chiPhiStats = computeBlockStatistic(blockChiPhi)
  const chiStagStats = computeBlockStatistic(blockChiStag)
  const dotStats = computeBlockStatistic(blockDot)
  const mirrorGapStats = computeBlockStatistic(blockMirrorGap)
  const smgGapStats = computeBlockStatistic(blockDeltaSmg)

  return {
    siteCount: lattice.siteCount,
    simpleCoordination: lattice.simpleCoordination,
    triangleCount: lattice.triangleCount,
    meanAbsPhi: absPhiStats.mean,
    meanAbsPhiStandardError: absPhiStats.standardError,
    chiPhi: chiPhiStats.mean,
    chiPhiStandardError: chiPhiStats.standardError,
    chiStag: chiStagStats.mean,
    chiStagStandardError: chiStagStats.standardError,
    nearestNeighborDot: dotStats.mean,
    nearestNeighborDotStandardError: dotStats.standardError,
    bondAveragedMirrorGapProxy: mirrorGapStats.mean,
    bondAveragedDeltaSmgProxy: smgGapStats.mean,
    acceptanceRate: totalAcceptances / totalProposals,
  }
}

function evaluateExactSingleLinkZeroBetaGaugeOverlap(
  profile: Spin7ThetaProfile,
  betaBond: number,
  fermionWeight: number,
): number {
  let maxLog = -Infinity
  const logWeights = new Float64Array(profile.nodeCount)
  for (let index = 0; index < profile.nodeCount; index += 1) {
    const value = betaBond * profile.cosines[index]! + fermionWeight * profile.logTracePartition[index]!
    logWeights[index] = value
    if (value > maxLog) maxLog = value
  }
  let zSum = 0
  let cosSum = 0
  for (let index = 0; index < profile.nodeCount; index += 1) {
    const weight = profile.haarWeights[index]! * Math.exp(logWeights[index]! - maxLog)
    zSum += weight
    cosSum += weight * profile.cosines[index]!
  }
  return cosSum / zSum
}

function computeDynamicalSu2D4Observables(
  lattice: PeriodicD4Lattice,
  rotors: Float64Array,
  gaugeLinks: Float64Array,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  betaGauge: number,
): {
  readonly totalAction: number
  readonly meanTrianglePlaquette: number
  readonly meanLinkHiggsOverlap: number
  readonly meanMirrorGap: number
  readonly meanDeltaSmg: number
} {
  let plaquetteSum = 0
  for (let triIndex = 0; triIndex < lattice.triangles.length; triIndex += 1) {
    const tri = lattice.triangles[triIndex]!
    const oA = tri.edgeAB * 4
    const sA = tri.dirAB
    const a0 = gaugeLinks[oA]!
    const a1 = sA * gaugeLinks[oA + 1]!
    const a2 = sA * gaugeLinks[oA + 2]!
    const a3 = sA * gaugeLinks[oA + 3]!
    const oB = tri.edgeBC * 4
    const sB = tri.dirBC
    const b0 = gaugeLinks[oB]!
    const b1 = sB * gaugeLinks[oB + 1]!
    const b2 = sB * gaugeLinks[oB + 2]!
    const b3 = sB * gaugeLinks[oB + 3]!
    const m0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
    const m1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
    const m2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
    const m3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
    const oC = tri.edgeCA * 4
    const sC = tri.dirCA
    const c0 = gaugeLinks[oC]!
    const c1 = sC * gaugeLinks[oC + 1]!
    const c2 = sC * gaugeLinks[oC + 2]!
    const c3 = sC * gaugeLinks[oC + 3]!
    plaquetteSum += m0 * c0 - m1 * c1 - m2 * c2 - m3 * c3
  }
  const meanTrianglePlaquette = plaquetteSum / lattice.triangles.length

  let totalAction = Number.isFinite(betaGauge) ? -betaGauge * plaquetteSum : 0
  let overlapSum = 0
  let mirrorSum = 0
  let smgSum = 0
  for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
    const edge = lattice.edges[edgeIndex]!
    const uOff = edgeIndex * 4
    const aOff = edge.siteA * 4
    const bOff = edge.siteB * 4
    const u0 = gaugeLinks[uOff]!
    const u1 = gaugeLinks[uOff + 1]!
    const u2 = gaugeLinks[uOff + 2]!
    const u3 = gaugeLinks[uOff + 3]!
    const b0 = rotors[bOff]!
    const b1 = rotors[bOff + 1]!
    const b2 = rotors[bOff + 2]!
    const b3 = rotors[bOff + 3]!
    const p0 = u0 * b0 - u1 * b1 - u2 * b2 - u3 * b3
    const p1 = u0 * b1 + u1 * b0 - u2 * b3 + u3 * b2
    const p2 = u0 * b2 + u2 * b0 - u3 * b1 + u1 * b3
    const p3 = u0 * b3 + u3 * b0 - u1 * b2 + u2 * b1
    const overlap =
      rotors[aOff]! * p0 + rotors[aOff + 1]! * p1 + rotors[aOff + 2]! * p2 + rotors[aOff + 3]! * p3
    const evaluated = interpolateSpin7Profile(profile, overlap)
    totalAction -=
      (edge.rootMultiplicity / 4) * betaRotor * overlap +
      (edge.rootMultiplicity / 24) * evaluated.logTrace
    overlapSum += overlap
    mirrorSum += evaluated.mirrorGap
    smgSum += evaluated.deltaSmg
  }
  return {
    totalAction,
    meanTrianglePlaquette,
    meanLinkHiggsOverlap: overlapSum / lattice.edges.length,
    meanMirrorGap: mirrorSum / lattice.edges.length,
    meanDeltaSmg: smgSum / lattice.edges.length,
  }
}

function verifyDynamicalSu2LocalGaugeInvariance(
  lattice: PeriodicD4Lattice,
  profile: Spin7ThetaProfile,
  betaRotor: number,
  betaGauge: number,
  seed: bigint,
): {
  readonly actionError: number
  readonly linkOverlapError: number
  readonly plaquetteError: number
} {
  const sequence = new DeterministicSplitMix64(seed)
  const rotors = new Float64Array(lattice.siteCount * 4)
  const links = new Float64Array(lattice.edges.length * 4)
  const gauge = new Float64Array(lattice.siteCount * 4)
  for (let site = 0; site < lattice.siteCount; site += 1) {
    writeHaarSu2Quaternion(rotors, site * 4, sequence)
    writeHaarSu2Quaternion(gauge, site * 4, sequence)
  }
  for (let edge = 0; edge < lattice.edges.length; edge += 1) {
    writeHaarSu2Quaternion(links, edge * 4, sequence)
  }

  const before = computeDynamicalSu2D4Observables(
    lattice,
    rotors,
    links,
    profile,
    betaRotor,
    betaGauge,
  )

  const rotorsPrime = new Float64Array(rotors.length)
  const linksPrime = new Float64Array(links.length)
  for (let site = 0; site < lattice.siteCount; site += 1) {
    const transformed = quaternionMultiply(
      ...readQuaternionFromBuffer(gauge, site, false),
      ...readQuaternionFromBuffer(rotors, site, false),
    )
    rotorsPrime.set(transformed, site * 4)
  }
  for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
    const edge = lattice.edges[edgeIndex]!
    const transformed = quaternionMultiply(
      ...quaternionMultiply(
        ...readQuaternionFromBuffer(gauge, edge.siteA, false),
        ...readQuaternionFromBuffer(links, edgeIndex, false),
      ),
      ...readQuaternionFromBuffer(gauge, edge.siteB, true),
    )
    linksPrime.set(transformed, edgeIndex * 4)
  }

  const after = computeDynamicalSu2D4Observables(
    lattice,
    rotorsPrime,
    linksPrime,
    profile,
    betaRotor,
    betaGauge,
  )

  return {
    actionError:
      Math.abs(after.totalAction - before.totalAction) / Math.max(1, Math.abs(before.totalAction)),
    linkOverlapError: Math.abs(after.meanLinkHiggsOverlap - before.meanLinkHiggsOverlap),
    plaquetteError: Math.abs(after.meanTrianglePlaquette - before.meanTrianglePlaquette),
  }
}

function simulateDynamicalSu2D4Mirror(
  lattice: PeriodicD4Lattice,
  profile: Spin7ThetaProfile,
  regimeLabel: string,
  betaRotor: number,
  betaGauge: number,
  seed: bigint,
): DynamicalSu2GaugeRow {
  const blockCount = 4
  const isQuenched = !Number.isFinite(betaGauge)
  const thermSweeps = 48
  const measSweeps = 110

  const blockPlaquette: number[] = []
  const blockOverlap: number[] = []
  const blockLinkChi: number[] = []
  const blockMirror: number[] = []
  const blockSmg: number[] = []
  let linkProposals = 0
  let linkAcceptances = 0
  let rotorProposals = 0
  let rotorAcceptances = 0

  for (let blockIndex = 0; blockIndex < blockCount; blockIndex += 1) {
    const sequence = new DeterministicSplitMix64(seed + BigInt((blockIndex + 1) * 65537))
    const rotors = new Float64Array(lattice.siteCount * 4)
    const links = new Float64Array(lattice.edges.length * 4)
    if ((blockIndex & 1) === 0) {
      for (let site = 0; site < lattice.siteCount; site += 1) rotors[site * 4] = 1
      for (let edge = 0; edge < lattice.edges.length; edge += 1) links[edge * 4] = 1
    } else {
      for (let site = 0; site < lattice.siteCount; site += 1) {
        writeHaarSu2Quaternion(rotors, site * 4, sequence)
      }
      if (isQuenched) {
        for (let edge = 0; edge < lattice.edges.length; edge += 1) links[edge * 4] = 1
      } else {
        for (let edge = 0; edge < lattice.edges.length; edge += 1) {
          writeHaarSu2Quaternion(links, edge * 4, sequence)
        }
      }
    }

    const edgeOverlap = (edgeIndex: number): number => {
      const edge = lattice.edges[edgeIndex]!
      const uOff = edgeIndex * 4
      const aOff = edge.siteA * 4
      const bOff = edge.siteB * 4
      const u0 = links[uOff]!
      const u1 = links[uOff + 1]!
      const u2 = links[uOff + 2]!
      const u3 = links[uOff + 3]!
      const b0 = rotors[bOff]!
      const b1 = rotors[bOff + 1]!
      const b2 = rotors[bOff + 2]!
      const b3 = rotors[bOff + 3]!
      const p0 = u0 * b0 - u1 * b1 - u2 * b2 - u3 * b3
      const p1 = u0 * b1 + u1 * b0 - u2 * b3 + u3 * b2
      const p2 = u0 * b2 + u2 * b0 - u3 * b1 + u1 * b3
      const p3 = u0 * b3 + u3 * b0 - u1 * b2 + u2 * b1
      return rotors[aOff]! * p0 + rotors[aOff + 1]! * p1 + rotors[aOff + 2]! * p2 + rotors[aOff + 3]! * p3
    }

    const sweepOnce = (): void => {
      // 1. Dynamical SU(2)_L gauge link updates via exact Kennedy-Pendleton heat-bath proposal
      //    from the exact linear staple (Yang-Mills + bare rotor) + exact Metropolis acceptance
      //    for the Spin(7) fermion free-energy weight.
      if (!isQuenched) {
        for (let edgeIndex = 0; edgeIndex < lattice.edges.length; edgeIndex += 1) {
          const edge = lattice.edges[edgeIndex]!
          const betaBond = (edge.rootMultiplicity / 4) * betaRotor
          const fermionWeight = edge.rootMultiplicity / 24

          let s0 = 0
          let s1 = 0
          let s2 = 0
          let s3 = 0

          // Pure Yang-Mills triangle staples: allocation-free scalar quaternion product
          if (betaGauge > 0) {
            const incident = lattice.incidentTrianglesOfEdge[edgeIndex]!
            for (let tIdx = 0; tIdx < incident.length; tIdx += 1) {
              const tri = lattice.triangles[incident[tIdx]!]!
              let firstEdge: number
              let firstSign: number
              let secondEdge: number
              let secondSign: number
              let selfSign: number
              if (tri.edgeAB === edgeIndex) {
                firstEdge = tri.edgeBC
                firstSign = tri.dirBC
                secondEdge = tri.edgeCA
                secondSign = tri.dirCA
                selfSign = tri.dirAB
              } else if (tri.edgeBC === edgeIndex) {
                firstEdge = tri.edgeCA
                firstSign = tri.dirCA
                secondEdge = tri.edgeAB
                secondSign = tri.dirAB
                selfSign = tri.dirBC
              } else {
                firstEdge = tri.edgeAB
                firstSign = tri.dirAB
                secondEdge = tri.edgeBC
                secondSign = tri.dirBC
                selfSign = tri.dirCA
              }
              const fOff = firstEdge * 4
              const a0 = links[fOff]!
              const a1 = firstSign * links[fOff + 1]!
              const a2 = firstSign * links[fOff + 2]!
              const a3 = firstSign * links[fOff + 3]!
              const secOff = secondEdge * 4
              const b0 = links[secOff]!
              const b1 = secondSign * links[secOff + 1]!
              const b2 = secondSign * links[secOff + 2]!
              const b3 = secondSign * links[secOff + 3]!
              const r0 = a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3
              const r1 = a0 * b1 + a1 * b0 - a2 * b3 + a3 * b2
              const r2 = a0 * b2 + a2 * b0 - a3 * b1 + a1 * b3
              const r3 = a0 * b3 + a3 * b0 - a1 * b2 + a2 * b1
              s0 += betaGauge * r0
              s1 += betaGauge * selfSign * r1
              s2 += betaGauge * selfSign * r2
              s3 += betaGauge * selfSign * r3
            }
          }

          // Bare rotor linear coupling: betaBond * Re Tr(phi_A^dag U phi_B) / 2 = betaBond * Re Tr(U * (phi_B phi_A^dag)) / 2
          if (betaBond !== 0) {
            const rotorStaple = quaternionMultiply(
              ...readQuaternionFromBuffer(rotors, edge.siteB, false),
              ...readQuaternionFromBuffer(rotors, edge.siteA, true),
            )
            s0 += betaBond * rotorStaple[0]
            s1 += betaBond * rotorStaple[1]
            s2 += betaBond * rotorStaple[2]
            s3 += betaBond * rotorStaple[3]
          }

          const oldOverlap = edgeOverlap(edgeIndex)
          const oldFermionLog = fermionWeight * interpolateSpin7Profile(profile, oldOverlap).logTrace

          const proposed = sampleSu2QuaternionFromStaple(s0, s1, s2, s3, sequence)
          const old0 = links[edgeIndex * 4]!
          const old1 = links[edgeIndex * 4 + 1]!
          const old2 = links[edgeIndex * 4 + 2]!
          const old3 = links[edgeIndex * 4 + 3]!
          links.set(proposed, edgeIndex * 4)

          const newOverlap = edgeOverlap(edgeIndex)
          const newFermionLog = fermionWeight * interpolateSpin7Profile(profile, newOverlap).logTrace
          linkProposals += 1
          const deltaFermion = newFermionLog - oldFermionLog
          if (deltaFermion >= 0 || Math.log(sequence.nextOpenUnit()) < deltaFermion) {
            linkAcceptances += 1
          } else {
            links[edgeIndex * 4] = old0
            links[edgeIndex * 4 + 1] = old1
            links[edgeIndex * 4 + 2] = old2
            links[edgeIndex * 4 + 3] = old3
          }
        }
      }

      // 2. S^3 rotor updates coupled gauge-covariantly to incident links
      for (let site = 0; site < lattice.siteCount; site += 1) {
        const neighbors = lattice.neighborsOfSite[site]!
        let oldWeight = 0
        for (let idx = 0; idx < neighbors.length; idx += 1) {
          const item = neighbors[idx]!
          const overlap = edgeOverlap(item.edgeIndex)
          oldWeight +=
            (item.rootMultiplicity / 4) * betaRotor * overlap +
            (item.rootMultiplicity / 24) * interpolateSpin7Profile(profile, overlap).logTrace
        }
        const base = site * 4
        const old0 = rotors[base]!
        const old1 = rotors[base + 1]!
        const old2 = rotors[base + 2]!
        const old3 = rotors[base + 3]!
        const p0 = old0 + 1.4 * sequence.nextStandardNormal()
        const p1 = old1 + 1.4 * sequence.nextStandardNormal()
        const p2 = old2 + 1.4 * sequence.nextStandardNormal()
        const p3 = old3 + 1.4 * sequence.nextStandardNormal()
        const invNorm = 1 / Math.hypot(p0, p1, p2, p3)
        rotors[base] = p0 * invNorm
        rotors[base + 1] = p1 * invNorm
        rotors[base + 2] = p2 * invNorm
        rotors[base + 3] = p3 * invNorm

        let newWeight = 0
        for (let idx = 0; idx < neighbors.length; idx += 1) {
          const item = neighbors[idx]!
          const overlap = edgeOverlap(item.edgeIndex)
          newWeight +=
            (item.rootMultiplicity / 4) * betaRotor * overlap +
            (item.rootMultiplicity / 24) * interpolateSpin7Profile(profile, overlap).logTrace
        }
        rotorProposals += 1
        const delta = newWeight - oldWeight
        if (delta >= 0 || Math.log(sequence.nextOpenUnit()) < delta) {
          rotorAcceptances += 1
        } else {
          rotors[base] = old0
          rotors[base + 1] = old1
          rotors[base + 2] = old2
          rotors[base + 3] = old3
        }
      }
    }

    for (let sweep = 0; sweep < thermSweeps; sweep += 1) sweepOnce()

    let plaqSum = 0
    let overlapSum = 0
    const overlapSamples = new Float64Array(measSweeps)
    let mirrorSum = 0
    let smgSum = 0
    for (let sweep = 0; sweep < measSweeps; sweep += 1) {
      sweepOnce()
      const obs = computeDynamicalSu2D4Observables(
        lattice,
        rotors,
        links,
        profile,
        betaRotor,
        betaGauge,
      )
      plaqSum += obs.meanTrianglePlaquette
      overlapSum += obs.meanLinkHiggsOverlap
      overlapSamples[sweep] = obs.meanLinkHiggsOverlap
      mirrorSum += obs.meanMirrorGap
      smgSum += obs.meanDeltaSmg
    }
    const meanOv = overlapSum / measSweeps
    let overlapDiffSqSum = 0
    for (let sweep = 0; sweep < measSweeps; sweep += 1) {
      const deltaOv = overlapSamples[sweep]! - meanOv
      overlapDiffSqSum += deltaOv * deltaOv
    }
    const varOv = overlapDiffSqSum / measSweeps
    blockPlaquette.push(plaqSum / measSweeps)
    blockOverlap.push(meanOv)
    blockLinkChi.push(lattice.edges.length * varOv)
    blockMirror.push(mirrorSum / measSweeps)
    blockSmg.push(smgSum / measSweeps)
  }

  const plaqStats = computeBlockStatistic(blockPlaquette)
  const overlapStats = computeBlockStatistic(blockOverlap)
  const chiStats = computeBlockStatistic(blockLinkChi)
  const mirrorStats = computeBlockStatistic(blockMirror)
  const smgStats = computeBlockStatistic(blockSmg)

  let exactZeroBetaGaugeLinkOverlap: number | null = null
  let zeroBetaGaugeZScore: number | null = null
  if (betaGauge === 0.0) {
    // On isotropic N = 16 D_4 / (2 D_4), every simple edge has rootMultiplicity = 2
    exactZeroBetaGaugeLinkOverlap = evaluateExactSingleLinkZeroBetaGaugeOverlap(
      profile,
      (2 / 4) * betaRotor,
      2 / 24,
    )
    zeroBetaGaugeZScore =
      overlapStats.standardError > 0
        ? Math.abs(overlapStats.mean - exactZeroBetaGaugeLinkOverlap) / overlapStats.standardError
        : 0
  }

  const smgSurvivesDynamicalGauge =
    profile.fourFermionCoupling >= 1.0 &&
    Math.abs(overlapStats.mean) < 0.15 &&
    mirrorStats.mean >= 10.0 &&
    smgStats.mean >= 14.0

  return {
    regimeLabel,
    betaRotor,
    fourFermionCoupling: profile.fourFermionCoupling,
    betaGauge,
    meanWilsonTrianglePlaquette: plaqStats.mean,
    meanWilsonTrianglePlaquetteStandardError: plaqStats.standardError,
    gaugeInvariantLinkHiggsOverlap: overlapStats.mean,
    gaugeInvariantLinkHiggsOverlapStandardError: overlapStats.standardError,
    gaugeInvariantLinkSusceptibility: chiStats.mean,
    gaugeInvariantLinkSusceptibilityStandardError: chiStats.standardError,
    bondAveragedMirrorGapProxy: mirrorStats.mean,
    bondAveragedDeltaSmgProxy: smgStats.mean,
    gaugeLinkAcceptanceRate: isQuenched ? 1 : linkAcceptances / linkProposals,
    rotorAcceptanceRate: rotorAcceptances / rotorProposals,
    exactZeroBetaGaugeLinkOverlap,
    zeroBetaGaugeZScore,
    smgSurvivesDynamicalGauge,
  }
}

export function runPartBThermodynamicD4Smg(): PartBThermodynamicD4SmgResult {
  const basis = buildSpin7TwoSiteBasis()
  const singleSiteCayleySpectrumError = verifySingleSiteCayleySpectrumError()

  // Step-convergence audit on Gauss-Legendre S^3 quadrature: N_q = 16 vs N_q = 24 at g_4f = 1.0
  const profile16Check = buildSpin7ThetaProfile(basis, 1.0, 16)
  const profile24Check = buildSpin7ThetaProfile(basis, 1.0, 24)
  const exactOverlap16 = evaluateExactSingleLinkZeroBetaGaugeOverlap(profile16Check, -0.25, 1 / 12)
  const exactOverlap24 = evaluateExactSingleLinkZeroBetaGaugeOverlap(profile24Check, -0.25, 1 / 12)
  const quadratureConvergenceError16Vs24 = Math.abs(exactOverlap16 - exactOverlap24)

  const profiles = new Map<number, Spin7ThetaProfile>()
  profiles.set(0.0, buildSpin7ThetaProfile(basis, 0.0, 16))
  profiles.set(0.5, buildSpin7ThetaProfile(basis, 0.5, 16))
  profiles.set(1.0, profile24Check)
  profiles.set(2.0, buildSpin7ThetaProfile(basis, 2.0, 16))
  profiles.set(3.0, buildSpin7ThetaProfile(basis, 3.0, 16))

  const lattice8 = buildPeriodicD4Lattice(8)
  const lattice16 = buildPeriodicD4Lattice(16)
  const lattice32 = buildPeriodicD4Lattice(32)

  const latticeGeometryAudit = [lattice8, lattice16, lattice32].map((lattice) => ({
    label: lattice.label,
    siteCount: lattice.siteCount,
    simpleEdgeCount: lattice.simpleEdgeCount,
    simpleCoordination: lattice.simpleCoordination,
    triangleCount: lattice.triangleCount,
    rootMultiplicitySumPerSite: lattice.rootMultiplicitySumPerSite,
    minimumAfModeEigenvalue: lattice.minimumAfModeEigenvalue,
  }))

  // Part B(i): Finite-Size Scaling across N = 8 -> 16 -> 32
  const fssSpecs: readonly {
    readonly label: string
    readonly betaRotor: number
    readonly fourFermionCoupling: number
    readonly seed: bigint
  }[] = [
    { label: 'Ordered Higgs control (beta=+0.5, g_4f=0.0)', betaRotor: 0.5, fourFermionCoupling: 0.0, seed: 0xb1000001n },
    { label: 'Smit-Swift Yukawa control (beta=0.0, g_4f=0.0)', betaRotor: 0.0, fourFermionCoupling: 0.0, seed: 0xb1000002n },
    { label: 'Unfrustrated crossover (beta=0.0, g_4f=0.5)', betaRotor: 0.0, fourFermionCoupling: 0.5, seed: 0xb1000003n },
    { label: 'Unfrustrated SMG (beta=0.0, g_4f=1.0)', betaRotor: 0.0, fourFermionCoupling: 1.0, seed: 0xb1000004n },
    { label: 'Unfrustrated SMG (beta=0.0, g_4f=2.0)', betaRotor: 0.0, fourFermionCoupling: 2.0, seed: 0xb1000005n },
    { label: 'Unfrustrated SMG (beta=0.0, g_4f=3.0)', betaRotor: 0.0, fourFermionCoupling: 3.0, seed: 0xb1000006n },
    { label: 'Frustrated SMG (beta=-0.5, g_4f=1.0)', betaRotor: -0.5, fourFermionCoupling: 1.0, seed: 0xb1000007n },
    { label: 'Frustrated SMG (beta=-1.0, g_4f=2.0)', betaRotor: -1.0, fourFermionCoupling: 2.0, seed: 0xb1000008n },
    { label: 'Deep frustrated SMG (beta=-2.0, g_4f=3.0)', betaRotor: -2.0, fourFermionCoupling: 3.0, seed: 0xb1000009n },
    { label: 'Extreme frustration AF probe (beta=-4.0, g_4f=2.0)', betaRotor: -4.0, fourFermionCoupling: 2.0, seed: 0xb100000an },
  ]

  const finiteSizeScalingRows: D4FiniteSizeScalingRow[] = []
  for (const spec of fssSpecs) {
    const profile = profiles.get(spec.fourFermionCoupling)!
    const v8 = simulateUngaugedD4Lattice(lattice8, profile, spec.betaRotor, spec.seed + 0x10n, 80, 240)
    const v16 = simulateUngaugedD4Lattice(lattice16, profile, spec.betaRotor, spec.seed + 0x20n, 75, 190)
    const v32 = simulateUngaugedD4Lattice(lattice32, profile, spec.betaRotor, spec.seed + 0x30n, 65, 150)

    const alphaPhi = Math.log(v32.chiPhi / v8.chiPhi) / Math.log(4)
    const alphaStag = Math.log(v32.chiStag / v8.chiStag) / Math.log(4)

    let verdict: D4FiniteSizeScalingRow['thermodynamicPhaseVerdict']
    if (spec.betaRotor > 0.2 && alphaPhi > 0.5) {
      verdict = 'FERROMAGNETIC_ORDERED_HIGGS'
    } else if (spec.fourFermionCoupling < 0.25 && v32.chiPhi > 1.5 && alphaPhi > 0.15) {
      verdict = 'SMIT_SWIFT_FM_GROWING'
    } else if (alphaStag > 0.35 && v32.chiStag > 2.5) {
      verdict = 'ANTIFERROMAGNETIC_NEEL_GROWING'
    } else if (
      spec.fourFermionCoupling >= 1.0 &&
      v32.chiPhi < 1.2 &&
      v32.chiStag < 2.2 &&
      Math.abs(alphaPhi) < 0.2 &&
      alphaStag < 0.25
    ) {
      verdict = 'PARAMAGNETIC_SMG_O1_BOUNDED'
    } else {
      verdict = 'CROSSOVER'
    }

    finiteSizeScalingRows.push({
      label: spec.label,
      betaRotor: spec.betaRotor,
      fourFermionCoupling: spec.fourFermionCoupling,
      volume8: v8,
      volume16: v16,
      volume32: v32,
      chiPhiScalingExponent8To32: alphaPhi,
      chiStagScalingExponent8To32: alphaStag,
      thermodynamicPhaseVerdict: verdict,
    })
  }

  // Part B(ii): Dynamical SU(2)_L gauge links on N = 16 D_4 / (2 D_4) (96 links, 256 triangles)
  const gaugeCheck = verifyDynamicalSu2LocalGaugeInvariance(
    lattice16,
    profiles.get(1.0)!,
    -0.5,
    1.5,
    0xb2000099n,
  )

  const dynamicalSpecs: readonly {
    readonly regimeLabel: string
    readonly betaRotor: number
    readonly fourFermionCoupling: number
    readonly betaGaugeValues: readonly number[]
    readonly seedBase: bigint
  }[] = [
    {
      regimeLabel: 'Smit-Swift Yukawa control (beta=0.0, g_4f=0.0)',
      betaRotor: 0.0,
      fourFermionCoupling: 0.0,
      betaGaugeValues: [0.0, 0.5, 1.5, 3.0, Infinity],
      seedBase: 0xb2100000n,
    },
    {
      regimeLabel: 'Unfrustrated SMG (beta=0.0, g_4f=1.0)',
      betaRotor: 0.0,
      fourFermionCoupling: 1.0,
      betaGaugeValues: [0.0, 0.5, 1.5, 3.0, Infinity],
      seedBase: 0xb2200000n,
    },
    {
      regimeLabel: 'Frustrated SMG (beta=-0.5, g_4f=1.0)',
      betaRotor: -0.5,
      fourFermionCoupling: 1.0,
      betaGaugeValues: [0.0, 0.5, 1.5, 3.0, Infinity],
      seedBase: 0xb2300000n,
    },
    {
      regimeLabel: 'Strong frustrated SMG (beta=-0.5, g_4f=2.0)',
      betaRotor: -0.5,
      fourFermionCoupling: 2.0,
      betaGaugeValues: [0.5, 1.5, 3.0, Infinity],
      seedBase: 0xb2400000n,
    },
  ]

  const dynamicalSu2GaugeRows: DynamicalSu2GaugeRow[] = []
  for (const spec of dynamicalSpecs) {
    const profile = profiles.get(spec.fourFermionCoupling)!
    for (let index = 0; index < spec.betaGaugeValues.length; index += 1) {
      const betaGauge = spec.betaGaugeValues[index]!
      dynamicalSu2GaugeRows.push(
        simulateDynamicalSu2D4Mirror(
          lattice16,
          profile,
          spec.regimeLabel,
          spec.betaRotor,
          betaGauge,
          spec.seedBase + BigInt(index * 4099),
        ),
      )
    }
  }

  return {
    yukawaCoupling: YUKAWA_COUPLING_FIXED,
    inverseTemperatureBeta: CLUSTER_INVERSE_TEMPERATURE_BETA,
    cayleyQuartetCount: SPIN7_CAYLEY_QUARTETS.length,
    singleSiteCayleySpectrumError,
    quadratureConvergenceError16Vs24,
    latticeGeometryAudit,
    finiteSizeScalingRows,
    dynamicalSu2LocalGaugeInvarianceError: gaugeCheck.actionError,
    dynamicalSu2LinkOverlapGaugeInvarianceError: gaugeCheck.linkOverlapError,
    dynamicalSu2PlaquetteGaugeInvarianceError: gaugeCheck.plaquetteError,
    dynamicalSu2GaugeRows,
  }
}

// =================================================================================================
// SECTION 3. PART C: GENERIC U(1)_Y PFAFFIAN PHASE DISPERSION & ANOMALY-MATCHED CANCELLATION AUDIT
// =================================================================================================

// 4D Euclidean periodic [2, 2, 1, 1] lattice (V = 4 sites, 4 directions mu = 0..3, 16 directed links)
const CHIRAL_LATTICE_SITES = 4
const CHIRAL_LATTICE_DIMS = [2, 2, 1, 1] as const

function chiralSiteNeighbor(site: number, direction: number, step: 1 | -1): number {
  const x0 = site & 1
  const x1 = (site >> 1) & 1
  if (direction === 0) return ((x0 + step + 2) & 1) | (x1 << 1)
  if (direction === 1) return x0 | (((x1 + step + 2) & 1) << 1)
  return site
}

// Euclidean Weyl matrices sigma_0 = I, sigma_1 = i tau_1, sigma_2 = i tau_2, sigma_3 = i tau_3
const WEYL_SIGMA_REAL: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 1],
  [0, 0, 0, 0],
  [0, 1, -1, 0],
  [0, 0, 0, 0],
]
const WEYL_SIGMA_IMAG: readonly (readonly [number, number, number, number])[] = [
  [0, 0, 0, 0],
  [0, 1, 1, 0],
  [0, 0, 0, 0],
  [1, 0, 0, -1],
]

interface Su2U1GaugeBackground {
  // su2Links[(site * 4 + mu) * 4 + c] quaternion (a0, a1, a2, a3) -> U = a0 I + i (a1 tau_1 + a2 tau_2 + a3 tau_3)
  readonly su2Links: Float64Array
  // u1Angles[site * 4 + mu] fundamental U(1)_Y angle phi_{x, mu}; species of integer charge q = 6Y sees exp(i q phi_{x, mu})
  readonly u1Angles: Float64Array
}

function generateSu2U1GaugeBackground(
  su2FluctuationStrength: number, // 0 => U_{SU(2)} = I_2; > 0 => non-Abelian SU(2)_L links
  u1CouplingG1: number, // for smooth mode; ignored when roughHaarU1 = true
  roughHaarU1: boolean,
  sequence: DeterministicSplitMix64,
): Su2U1GaugeBackground {
  const linkCount = CHIRAL_LATTICE_SITES * 4
  const su2Links = new Float64Array(linkCount * 4)
  const u1Angles = new Float64Array(linkCount)

  // Construct smooth low-momentum U(1) background with spatially varying + nonzero Polyakov loop flux
  // or exact Haar-uniform U(1) angles on (-pi, pi].
  const baseMode = new Float64Array(4)
  const altMode0 = new Float64Array(4)
  const altMode1 = new Float64Array(4)
  for (let mu = 0; mu < 4; mu += 1) {
    baseMode[mu] = 0.65 * (2 * sequence.nextOpenUnit() - 1)
    altMode0[mu] = 0.25 * (2 * sequence.nextOpenUnit() - 1)
    altMode1[mu] = 0.25 * (2 * sequence.nextOpenUnit() - 1)
  }

  for (let site = 0; site < CHIRAL_LATTICE_SITES; site += 1) {
    const s0 = (site & 1) === 0 ? 1 : -1
    const s1 = ((site >> 1) & 1) === 0 ? 1 : -1
    for (let mu = 0; mu < 4; mu += 1) {
      const linkIndex = site * 4 + mu
      if (su2FluctuationStrength <= 0) {
        su2Links[linkIndex * 4] = 1
      } else {
        const g1 = su2FluctuationStrength * sequence.nextStandardNormal()
        const g2 = su2FluctuationStrength * sequence.nextStandardNormal()
        const g3 = su2FluctuationStrength * sequence.nextStandardNormal()
        const angle = Math.hypot(g1, g2, g3)
        if (angle < 1e-15) {
          su2Links[linkIndex * 4] = 1
        } else {
          const sinOverAngle = Math.sin(angle) / angle
          su2Links[linkIndex * 4] = Math.cos(angle)
          su2Links[linkIndex * 4 + 1] = g1 * sinOverAngle
          su2Links[linkIndex * 4 + 2] = g2 * sinOverAngle
          su2Links[linkIndex * 4 + 3] = g3 * sinOverAngle
        }
      }

      if (roughHaarU1) {
        u1Angles[linkIndex] = (2 * sequence.nextOpenUnit() - 1) * Math.PI
      } else {
        const rawField = baseMode[mu]! + s0 * altMode0[mu]! + s1 * altMode1[mu]!
        u1Angles[linkIndex] = u1CouplingG1 * rawField
      }
    }
  }
  return { su2Links, u1Angles }
}

function quaternionToSu2Matrix2x2(
  q0: number,
  q1: number,
  q2: number,
  q3: number,
): {
  readonly real: readonly [number, number, number, number]
  readonly imag: readonly [number, number, number, number]
} {
  // U = q0 I + i (q1 tau_1 + q2 tau_2 + q3 tau_3) = [[q0 + i q3, q2 + i q1], [-q2 + i q1, q0 - i q3]]
  return {
    real: [q0, q2, -q2, q0],
    imag: [q3, q1, q1, -q3],
  }
}

// Build exact 4D Euclidean Weyl-Wilson operator D_W(U, q) of dimension n = 2 * colorDim * V:
//   D_W = m_0 I + (r/2) sum_mu (2 I - T_mu - T_mu^dag) + (1/2) sum_mu sigma_mu (T_mu - T_mu^dag)
// Locally SU(2)_L x U(1)_Y gauge-covariant: D_W(U^g) = g D_W(U) g^dag.
function build4DWeylWilsonMatrix(
  background: Su2U1GaugeBackground,
  isSu2Doublet: boolean,
  integerHypercharge6Y: number,
  u1ScaleFactor: number, // +1 for U_+, -1 for U_-, 0 for Y=0 control
): {
  readonly dimension: number
  readonly real: Float64Array
  readonly imaginary: Float64Array
} {
  const colorDim = isSu2Doublet ? 2 : 1
  const n = CHIRAL_LATTICE_SITES * 2 * colorDim
  const real = new Float64Array(n * n)
  const imaginary = new Float64Array(n * n)

  const indexOf = (site: number, spin: number, color: number): number =>
    (site * 2 + spin) * colorDim + color

  // Diagonal mass + 4D Wilson diagonal term: m_0 + 4 * r
  const diagMass = CHIRAL_WILSON_MASS_M0 + 4 * CHIRAL_WILSON_PARAMETER_R
  for (let index = 0; index < n; index += 1) {
    real[index * n + index] = diagMass
  }

  for (let site = 0; site < CHIRAL_LATTICE_SITES; site += 1) {
    for (let mu = 0; mu < 4; mu += 1) {
      const target = chiralSiteNeighbor(site, mu, 1)
      const linkIndex = site * 4 + mu
      const thetaU1 = u1ScaleFactor * integerHypercharge6Y * background.u1Angles[linkIndex]!
      const cosU1 = Math.cos(thetaU1)
      const sinU1 = Math.sin(thetaU1)

      // Link matrix L = U_{SU(2)} * exp(i thetaU1)
      const linkR = new Float64Array(colorDim * colorDim)
      const linkI = new Float64Array(colorDim * colorDim)
      if (isSu2Doublet) {
        const su2 = quaternionToSu2Matrix2x2(
          background.su2Links[linkIndex * 4]!,
          background.su2Links[linkIndex * 4 + 1]!,
          background.su2Links[linkIndex * 4 + 2]!,
          background.su2Links[linkIndex * 4 + 3]!,
        )
        for (let k = 0; k < 4; k += 1) {
          linkR[k] = su2.real[k]! * cosU1 - su2.imag[k]! * sinU1
          linkI[k] = su2.real[k]! * sinU1 + su2.imag[k]! * cosU1
        }
      } else {
        linkR[0] = cosU1
        linkI[0] = sinU1
      }

      const sigR = WEYL_SIGMA_REAL[mu]!
      const sigI = WEYL_SIGMA_IMAG[mu]!

      // Forward hop (site -> target): (-r/2 I + 1/2 sigma_mu) * L
      // Backward hop (target -> site): (-r/2 I - 1/2 sigma_mu) * L^dag
      for (let spinRow = 0; spinRow < 2; spinRow += 1) {
        for (let spinCol = 0; spinCol < 2; spinCol += 1) {
          const sIdx = spinRow * 2 + spinCol
          const deltaSpin = spinRow === spinCol ? 1 : 0
          const fwdSpinR = -0.5 * CHIRAL_WILSON_PARAMETER_R * deltaSpin + 0.5 * sigR[sIdx]!
          const fwdSpinI = 0.5 * sigI[sIdx]!
          const bwdSpinR = -0.5 * CHIRAL_WILSON_PARAMETER_R * deltaSpin - 0.5 * sigR[sIdx]!
          const bwdSpinI = -0.5 * sigI[sIdx]!

          for (let colRow = 0; colRow < colorDim; colRow += 1) {
            for (let colCol = 0; colCol < colorDim; colCol += 1) {
              // Forward: L_{colRow, colCol}
              const fLR = linkR[colRow * colorDim + colCol]!
              const fLI = linkI[colRow * colorDim + colCol]!
              const fRow = indexOf(site, spinRow, colRow)
              const fCol = indexOf(target, spinCol, colCol)
              real[fRow * n + fCol] =
                real[fRow * n + fCol]! + (fwdSpinR * fLR - fwdSpinI * fLI)
              imaginary[fRow * n + fCol] =
                imaginary[fRow * n + fCol]! + (fwdSpinR * fLI + fwdSpinI * fLR)

              // Backward: (L^dag)_{colRow, colCol} = conj(L_{colCol, colRow})
              const bLR = linkR[colCol * colorDim + colRow]!
              const bLI = -linkI[colCol * colorDim + colRow]!
              const bRow = indexOf(target, spinRow, colRow)
              const bCol = indexOf(site, spinCol, colCol)
              real[bRow * n + bCol] =
                real[bRow * n + bCol]! + (bwdSpinR * bLR - bwdSpinI * bLI)
              imaginary[bRow * n + bCol] =
                imaginary[bRow * n + bCol]! + (bwdSpinR * bLI + bwdSpinI * bLR)
            }
          }
        }
      }
    }
  }

  return { dimension: n, real, imaginary }
}

// Assemble exact 2n x 2n skew-symmetric operator K_Weyl(U) = [[0, -D_W^T], [D_W, 0]] (where n in {8, 16}
// has n(n-1)/2 even, so Pf(K_Weyl) = +det(D_W) and |Pf|^2 = |det(K_Weyl)|).
function buildWeylSkewMatrix(
  n: number,
  dReal: Float64Array,
  dImag: Float64Array,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const twoN = 2 * n
  const real = new Float64Array(twoN * twoN)
  const imaginary = new Float64Array(twoN * twoN)
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      const r = dReal[row * n + col]!
      const im = dImag[row * n + col]!
      // Bottom-left: +D_W[row, col]
      real[(n + row) * twoN + col] = r
      imaginary[(n + row) * twoN + col] = im
      // Top-right: -D_W^T[row, col] = -D_W[col, row]
      real[col * twoN + (n + row)] = -r
      imaginary[col * twoN + (n + row)] = -im
    }
  }
  return { dimension: twoN, real, imaginary }
}

// Build non-block-diagonal coupled Majorana-Weyl skew matrix K(U_+, U_-) = [[-B(U_+), -A^T], [A, -B(U_-)^*]]
// where A(U_+, U_-) = (1/2) [D_W(U_+) + D_W(U_-)^dag] and B(U) is strictly skew-symmetric (B^T = -B).
// Supports both SU(2)_L singlets (isSu2Doublet = false, 2n = 16) and genuine SU(2)_L doublets
// (isSu2Doublet = true, 2n = 32) coupling background.su2Links U_mu covariantly via (i tau_2) U_mu
// with exact Kramers conjugation (i tau_2) U_mu^* (-i tau_2) = U_mu.
// Exact properties:
//   - Local SU(2)_L gauge invariance (isSu2Doublet = true): K(U^g) = diag(g^*, g) K(U) diag(g^*, g)^T => Pf invariant!
//   - Vector-like control (U_+ = U_-): A = A^dag Hermitian and B_+ = B_-, so S K S^T = K^* => Pf(K) in R!
//   - Chiral U(1)_Y (U_+ != U_-): C K(U, +Y)^* C^T = K(U, -Y) => arg Pf(-Y) = -arg Pf(+Y) identically!
function buildCoupledMajoranaWeylSkewMatrix(
  background: Su2U1GaugeBackground,
  isSu2Doublet: boolean,
  integerHypercharge6Y: number,
  vectorLikeControl: boolean,
): { readonly dimension: number; readonly real: Float64Array; readonly imaginary: Float64Array } {
  const dPlus = build4DWeylWilsonMatrix(background, isSu2Doublet, integerHypercharge6Y, 1)
  const dMinus = build4DWeylWilsonMatrix(
    background,
    isSu2Doublet,
    integerHypercharge6Y,
    vectorLikeControl ? 1 : -1,
  )
  const colorDim = isSu2Doublet ? 2 : 1
  const n = dPlus.dimension // 8 (singlet) or 16 (SU(2)_L doublet)
  const twoN = 2 * n // 16 (singlet) or 32 (SU(2)_L doublet)
  const aReal = new Float64Array(n * n)
  const aImag = new Float64Array(n * n)
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      // A = (1/2) (D_+ + D_-^dag)
      aReal[row * n + col] = 0.5 * (dPlus.real[row * n + col]! + dMinus.real[col * n + row]!)
      aImag[row * n + col] = 0.5 * (dPlus.imaginary[row * n + col]! - dMinus.imaginary[col * n + row]!)
    }
  }

  const indexOf = (site: number, spin: number, color: number): number =>
    (site * 2 + spin) * colorDim + color

  // Skew-symmetric Majorana pairing B(U):
  //   - Singlet (colorDim = 1): on-site kappa * (i tau_2)_spin + link hopping 0.25*kappa*e^{i q phi} (i tau_2)_spin
  //   - Doublet (colorDim = 2): on-site kappa * I_spin (x) (i tau_2)_color (SU(2)_L invariant & skew-symmetric)
  //     + link hopping 0.25*kappa*e^{i q phi} (i tau_2)_spin (x) ((i tau_2) U_mu)_color (SU(2)_L covariant & Kramers-exact)
  const buildPairingB = (u1Scale: number): { readonly real: Float64Array; readonly imag: Float64Array } => {
    const bReal = new Float64Array(n * n)
    const bImag = new Float64Array(n * n)
    for (let site = 0; site < CHIRAL_LATTICE_SITES; site += 1) {
      if (!isSu2Doublet) {
        // On-site antisymmetric spin pairing kappa * (i tau_2)_spin
        const i0 = indexOf(site, 0, 0)
        const i1 = indexOf(site, 1, 0)
        bReal[i0 * n + i1] = bReal[i0 * n + i1]! + COUPLED_MAJORANA_PAIRING_KAPPA
        bReal[i1 * n + i0] = bReal[i1 * n + i0]! - COUPLED_MAJORANA_PAIRING_KAPPA

        // Link-dressed antisymmetric hopping pairing along mu = 0, 1
        for (let mu = 0; mu < 2; mu += 1) {
          const target = chiralSiteNeighbor(site, mu, 1)
          const angle = u1Scale * integerHypercharge6Y * background.u1Angles[site * 4 + mu]!
          const c = 0.25 * COUPLED_MAJORANA_PAIRING_KAPPA * Math.cos(angle)
          const s = 0.25 * COUPLED_MAJORANA_PAIRING_KAPPA * Math.sin(angle)
          const a0 = indexOf(site, 0, 0)
          const a1 = indexOf(site, 1, 0)
          const b0 = indexOf(target, 0, 0)
          const b1 = indexOf(target, 1, 0)
          // Antisymmetric entry (a0, b1) = +(c + i s), (b1, a0) = -(c + i s)
          bReal[a0 * n + b1] = bReal[a0 * n + b1]! + c
          bImag[a0 * n + b1] = bImag[a0 * n + b1]! + s
          bReal[b1 * n + a0] = bReal[b1 * n + a0]! - c
          bImag[b1 * n + a0] = bImag[b1 * n + a0]! - s
          // Antisymmetric entry (a1, b0) = -(c + i s), (b0, a1) = +(c + i s)
          bReal[a1 * n + b0] = bReal[a1 * n + b0]! - c
          bImag[a1 * n + b0] = bImag[a1 * n + b0]! - s
          bReal[b0 * n + a1] = bReal[b0 * n + a1]! + c
          bImag[b0 * n + a1] = bImag[b0 * n + a1]! + s
        }
      } else {
        // On-site SU(2)_L-invariant antisymmetric color pairing kappa * I_spin (x) (i tau_2)_color
        for (let spin = 0; spin < 2; spin += 1) {
          const i0 = indexOf(site, spin, 0)
          const i1 = indexOf(site, spin, 1)
          bReal[i0 * n + i1] = bReal[i0 * n + i1]! + COUPLED_MAJORANA_PAIRING_KAPPA
          bReal[i1 * n + i0] = bReal[i1 * n + i0]! - COUPLED_MAJORANA_PAIRING_KAPPA
        }

        // Link-dressed SU(2)_L-covariant hopping pairing along mu = 0, 1:
        //   M_{site, target} = 0.25 * kappa * e^{i q phi} * (i tau_2)_spin (x) ((i tau_2) U_mu)_color
        //   B_{target, site} = -M_{site, target}^T so B^T = -B identically.
        for (let mu = 0; mu < 2; mu += 1) {
          const target = chiralSiteNeighbor(site, mu, 1)
          const linkIndex = site * 4 + mu
          const angle = u1Scale * integerHypercharge6Y * background.u1Angles[linkIndex]!
          const cosU1 = Math.cos(angle)
          const sinU1 = Math.sin(angle)
          const su2 = quaternionToSu2Matrix2x2(
            background.su2Links[linkIndex * 4]!,
            background.su2Links[linkIndex * 4 + 1]!,
            background.su2Links[linkIndex * 4 + 2]!,
            background.su2Links[linkIndex * 4 + 3]!,
          )
          // C = (i tau_2) U = [[U_10, U_11], [-U_00, -U_01]]
          const cReal = [su2.real[2]!, su2.real[3]!, -su2.real[0]!, -su2.real[1]!] as const
          const cImag = [su2.imag[2]!, su2.imag[3]!, -su2.imag[0]!, -su2.imag[1]!] as const
          const scale = 0.25 * COUPLED_MAJORANA_PAIRING_KAPPA

          for (let colRow = 0; colRow < 2; colRow += 1) {
            for (let colCol = 0; colCol < 2; colCol += 1) {
              const cIdx = colRow * 2 + colCol
              const mReal = scale * (cReal[cIdx]! * cosU1 - cImag[cIdx]! * sinU1)
              const mImag = scale * (cReal[cIdx]! * sinU1 + cImag[cIdx]! * cosU1)

              const a0 = indexOf(site, 0, colRow)
              const a1 = indexOf(site, 1, colRow)
              const b0 = indexOf(target, 0, colCol)
              const b1 = indexOf(target, 1, colCol)

              // Spin (0, 1) entry +m and transpose -m
              bReal[a0 * n + b1] = bReal[a0 * n + b1]! + mReal
              bImag[a0 * n + b1] = bImag[a0 * n + b1]! + mImag
              bReal[b1 * n + a0] = bReal[b1 * n + a0]! - mReal
              bImag[b1 * n + a0] = bImag[b1 * n + a0]! - mImag

              // Spin (1, 0) entry -m and transpose +m
              bReal[a1 * n + b0] = bReal[a1 * n + b0]! - mReal
              bImag[a1 * n + b0] = bImag[a1 * n + b0]! - mImag
              bReal[b0 * n + a1] = bReal[b0 * n + a1]! + mReal
              bImag[b0 * n + a1] = bImag[b0 * n + a1]! + mImag
            }
          }
        }
      }
    }
    return { real: bReal, imag: bImag }
  }

  const bPlus = buildPairingB(1)
  const bMinus = buildPairingB(vectorLikeControl ? 1 : -1)

  const kReal = new Float64Array(twoN * twoN)
  const kImag = new Float64Array(twoN * twoN)
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      // Top-left: -B(U_+)
      kReal[row * twoN + col] = -bPlus.real[row * n + col]!
      kImag[row * twoN + col] = -bPlus.imag[row * n + col]!
      // Bottom-right: -B(U_-)^*
      kReal[(n + row) * twoN + (n + col)] = -bMinus.real[row * n + col]!
      kImag[(n + row) * twoN + (n + col)] = bMinus.imag[row * n + col]!
      // Bottom-left: +A
      kReal[(n + row) * twoN + col] = aReal[row * n + col]!
      kImag[(n + row) * twoN + col] = aImag[row * n + col]!
      // Top-right: -A^T
      kReal[col * twoN + (n + row)] = -aReal[row * n + col]!
      kImag[col * twoN + (n + row)] = -aImag[row * n + col]!
    }
  }
  return { dimension: twoN, real: kReal, imaginary: kImag }
}

interface PfaffianVerificationStats {
  readonly phaseRadians: number
  readonly pfSquaredVsLuLogError: number
  readonly pfSquaredVsLuPhaseError: number
  readonly reconstructionResidual: number
}

function evaluateAndCrossCheckSkewPfaffian(
  dimension: number,
  real: Float64Array,
  imaginary: Float64Array,
): PfaffianVerificationStats {
  const pf = computeParlettReidPfaffianWithFactorization(dimension, real, imaginary)
  const lu = computeComplexLuDeterminant(dimension, real, imaginary)
  if (pf.isSingular || lu.isSingular) {
    throw new Error(`Unexpected singular skew matrix of dimension ${dimension} in Part C`)
  }
  const pfSquaredVsLuLogError = Math.abs(2 * pf.logMagnitude - lu.logMagnitude)
  const pfSquaredVsLuPhaseError = circularPhaseDistance(2 * pf.phaseRadians, lu.phaseRadians)
  return {
    phaseRadians: pf.phaseRadians,
    pfSquaredVsLuLogError,
    pfSquaredVsLuPhaseError,
    reconstructionResidual: pf.reconstructionResidual,
  }
}

export interface HyperchargePhaseDispersionRow {
  readonly backgroundEnsemble: 'PURE_U1' | 'REALISTIC_SU2_X_U1'
  readonly couplingLabel: string
  readonly u1CouplingG1: number
  readonly isRoughHaar: boolean
  readonly sm16MeanCosTheta: number
  readonly sm16PhaseVariance: number
  readonly sm16RmsPhase: number
  readonly anomalousCubicOnlyMeanCosTheta: number
  readonly anomalousCubicOnlyPhaseVariance: number
  readonly anomalousCubicOnlyRmsPhase: number
  readonly anomalousLinearCubicMeanCosTheta: number
  readonly anomalousLinearCubicPhaseVariance: number
  readonly anomalousLinearCubicRmsPhase: number
  readonly coupledMajoranaU1RmsPhase: number
  readonly coupledMajoranaU1MeanCosTheta: number
}

export interface PartCU1PfaffianPhaseResult {
  readonly latticeShape: string
  readonly samplesPerEnsemble: number
  readonly maximumPfaffianSquaredVsLuLogError: number
  readonly maximumPfaffianSquaredVsLuPhaseError: number
  readonly maximumParlettReidReconstructionResidual: number
  readonly qrDeterminantSpotCheckError: number
  readonly localSu2U1GaugeInvarianceError: number
  readonly coupledDoubletLocalSu2GaugeInvarianceError: number
  readonly coupledDoubletChargeConjugationOddPhaseError: number
  readonly coupledDoubletSu2LinkSensitivity: number
  readonly doubletVsTwiceSingletAtIdentityError: number
  readonly chargeConjugationOddPhaseError: number
  readonly vectorLikeKramersMaxImSinArg: number
  readonly vectorLikeKramersMeanCosTheta: number
  readonly vectorLikeKramersPhaseVariance: number
  readonly pureU1Rows: readonly HyperchargePhaseDispersionRow[]
  readonly realisticSu2U1Rows: readonly HyperchargePhaseDispersionRow[]
  readonly pureU1Sm16ScalingExponentSmallG1: number
  readonly pureU1CubicAnomalousScalingExponentSmallG1: number
  readonly pureU1LinearAnomalousScalingExponentSmallG1: number
  readonly realisticSu2U1Sm16ScalingExponentSmallG1: number
}

export function runPartCU1HyperchargePfaffianAudit(): PartCU1PfaffianPhaseResult {
  const sampleCount = 24
  let maxLogError = 0
  let maxPhaseError = 0
  let maxReconResidual = 0

  const trackCrossCheck = (stats: PfaffianVerificationStats): number => {
    if (stats.pfSquaredVsLuLogError > maxLogError) maxLogError = stats.pfSquaredVsLuLogError
    if (stats.pfSquaredVsLuPhaseError > maxPhaseError) maxPhaseError = stats.pfSquaredVsLuPhaseError
    if (stats.reconstructionResidual > maxReconResidual) {
      maxReconResidual = stats.reconstructionResidual
    }
    return stats.phaseRadians
  }

  // Calibration checks:
  // 1. Local SU(2)_L x U(1)_Y gauge invariance of 4D Weyl-Wilson Pfaffian
  // 2. Doublet at U_{SU(2)} = I equals 2 * singlet phase
  // 3. Exact charge conjugation oddness theta(-Y) = -theta(+Y)
  // 4. Independent Householder QR determinant cross-check
  // 5. Vector-like U_+ = U_- Kramers-exact control (Im Pf = 0, arg Pf = 0 to < 1e-13)
  const calSeq = new DeterministicSplitMix64(0xc3000001n)
  const calBg = generateSu2U1GaugeBackground(0.45, 0.25, false, calSeq)
  const calDoublet = build4DWeylWilsonMatrix(calBg, true, -3, 1)
  const calDoubletSkew = buildWeylSkewMatrix(calDoublet.dimension, calDoublet.real, calDoublet.imaginary)
  const calPfBefore = computeParlettReidPfaffianWithFactorization(
    calDoubletSkew.dimension,
    calDoubletSkew.real,
    calDoubletSkew.imaginary,
  )
  const calQr = computeComplexQrDeterminant(
    calDoubletSkew.dimension,
    calDoubletSkew.real,
    calDoubletSkew.imaginary,
  )
  const qrDeterminantSpotCheckError = Math.max(
    Math.abs(2 * calPfBefore.logMagnitude - calQr.logMagnitude),
    circularPhaseDistance(2 * calPfBefore.phaseRadians, calQr.phaseRadians),
  )

  // Apply arbitrary local SU(2)_L x U(1)_Y gauge transformation to calBg
  const gaugeSu2 = new Float64Array(CHIRAL_LATTICE_SITES * 4)
  const gaugeU1 = new Float64Array(CHIRAL_LATTICE_SITES)
  for (let site = 0; site < CHIRAL_LATTICE_SITES; site += 1) {
    writeHaarSu2Quaternion(gaugeSu2, site * 4, calSeq)
    gaugeU1[site] = (2 * calSeq.nextOpenUnit() - 1) * Math.PI
  }
  const transformedSu2 = new Float64Array(calBg.su2Links.length)
  const transformedU1 = new Float64Array(calBg.u1Angles.length)
  for (let site = 0; site < CHIRAL_LATTICE_SITES; site += 1) {
    for (let mu = 0; mu < 4; mu += 1) {
      const target = chiralSiteNeighbor(site, mu, 1)
      const linkIndex = site * 4 + mu
      const uPrime = quaternionMultiply(
        ...quaternionMultiply(
          ...readQuaternionFromBuffer(gaugeSu2, site, false),
          ...readQuaternionFromBuffer(calBg.su2Links, linkIndex, false),
        ),
        ...readQuaternionFromBuffer(gaugeSu2, target, true),
      )
      transformedSu2.set(uPrime, linkIndex * 4)
      transformedU1[linkIndex] = calBg.u1Angles[linkIndex]! + gaugeU1[site]! - gaugeU1[target]!
    }
  }
  const calDoubletAfter = build4DWeylWilsonMatrix(
    { su2Links: transformedSu2, u1Angles: transformedU1 },
    true,
    -3,
    1,
  )
  const calDoubletSkewAfter = buildWeylSkewMatrix(
    calDoubletAfter.dimension,
    calDoubletAfter.real,
    calDoubletAfter.imaginary,
  )
  const calPfAfter = computeParlettReidPfaffianWithFactorization(
    calDoubletSkewAfter.dimension,
    calDoubletSkewAfter.real,
    calDoubletSkewAfter.imaginary,
  )
  const localSu2U1GaugeInvarianceError = Math.max(
    Math.abs(calPfAfter.logMagnitude - calPfBefore.logMagnitude),
    circularPhaseDistance(calPfAfter.phaseRadians, calPfBefore.phaseRadians),
  )

  // Verify coupled SU(2)_L doublet Majorana-Weyl operator (2n = 32):
  //   (a) exact local SU(2)_L gauge invariance under g_x in SU(2)
  //   (b) exact Kramers charge-conjugation oddness arg Pf(U, -Y) = -arg Pf(U, +Y)
  //   (c) genuine sensitivity to non-Abelian background.su2Links (vs U_{SU(2)} = I_2 on same u1Angles)
  const calCoupledBefore = buildCoupledMajoranaWeylSkewMatrix(calBg, true, 6, false)
  const calCoupledAfter = buildCoupledMajoranaWeylSkewMatrix(
    { su2Links: transformedSu2, u1Angles: calBg.u1Angles },
    true,
    6,
    false,
  )
  const calCoupledNeg = buildCoupledMajoranaWeylSkewMatrix(calBg, true, -6, false)
  const identitySu2Links = new Float64Array(calBg.su2Links.length)
  for (let linkIndex = 0; linkIndex < CHIRAL_LATTICE_SITES * 4; linkIndex += 1) {
    identitySu2Links[linkIndex * 4] = 1
  }
  const calCoupledIdSu2 = buildCoupledMajoranaWeylSkewMatrix(
    { su2Links: identitySu2Links, u1Angles: calBg.u1Angles },
    true,
    6,
    false,
  )
  const calCoupledPfBefore = computeParlettReidPfaffianWithFactorization(
    calCoupledBefore.dimension,
    calCoupledBefore.real,
    calCoupledBefore.imaginary,
  )
  const calCoupledPfAfter = computeParlettReidPfaffianWithFactorization(
    calCoupledAfter.dimension,
    calCoupledAfter.real,
    calCoupledAfter.imaginary,
  )
  const calCoupledPfNeg = computeParlettReidPfaffianWithFactorization(
    calCoupledNeg.dimension,
    calCoupledNeg.real,
    calCoupledNeg.imaginary,
  )
  const calCoupledPfIdSu2 = computeParlettReidPfaffianWithFactorization(
    calCoupledIdSu2.dimension,
    calCoupledIdSu2.real,
    calCoupledIdSu2.imaginary,
  )
  const coupledDoubletLocalSu2GaugeInvarianceError = Math.max(
    Math.abs(calCoupledPfAfter.logMagnitude - calCoupledPfBefore.logMagnitude),
    circularPhaseDistance(calCoupledPfAfter.phaseRadians, calCoupledPfBefore.phaseRadians),
  )
  const coupledDoubletChargeConjugationOddPhaseError = circularPhaseDistance(
    calCoupledPfNeg.phaseRadians,
    -calCoupledPfBefore.phaseRadians,
  )
  const coupledDoubletSu2LinkSensitivity = Math.max(
    Math.abs(calCoupledPfBefore.logMagnitude - calCoupledPfIdSu2.logMagnitude),
    circularPhaseDistance(calCoupledPfBefore.phaseRadians, calCoupledPfIdSu2.phaseRadians),
  )

  // Check doublet(I_2, q) == 2 * singlet(q) and oddness theta(-q) == -theta(+q)
  const pureCalBg = generateSu2U1GaugeBackground(0, 0.25, false, calSeq)
  const singPos = build4DWeylWilsonMatrix(pureCalBg, false, 6, 1)
  const singNeg = build4DWeylWilsonMatrix(pureCalBg, false, -6, 1)
  const doubIdPos = build4DWeylWilsonMatrix(pureCalBg, true, 6, 1)
  const thetaSingPos = trackCrossCheck(
    evaluateAndCrossCheckSkewPfaffian(
      2 * singPos.dimension,
      buildWeylSkewMatrix(singPos.dimension, singPos.real, singPos.imaginary).real,
      buildWeylSkewMatrix(singPos.dimension, singPos.real, singPos.imaginary).imaginary,
    ),
  )
  const thetaSingNeg = trackCrossCheck(
    evaluateAndCrossCheckSkewPfaffian(
      2 * singNeg.dimension,
      buildWeylSkewMatrix(singNeg.dimension, singNeg.real, singNeg.imaginary).real,
      buildWeylSkewMatrix(singNeg.dimension, singNeg.real, singNeg.imaginary).imaginary,
    ),
  )
  const thetaDoubIdPos = trackCrossCheck(
    evaluateAndCrossCheckSkewPfaffian(
      2 * doubIdPos.dimension,
      buildWeylSkewMatrix(doubIdPos.dimension, doubIdPos.real, doubIdPos.imaginary).real,
      buildWeylSkewMatrix(doubIdPos.dimension, doubIdPos.real, doubIdPos.imaginary).imaginary,
    ),
  )
  const doubletVsTwiceSingletAtIdentityError = circularPhaseDistance(
    thetaDoubIdPos,
    2 * thetaSingPos,
  )
  const chargeConjugationOddPhaseError = circularPhaseDistance(thetaSingNeg, -thetaSingPos)

  // Vector-like Kramers-exact control (U_+ = U_-) on non-block-diagonal 2n = 32 SU(2)_L doublet
  // coupled Majorana-Weyl operator over genuine SU(2)_L x U(1)_Y backgrounds
  let vectorLikeKramersMaxImSinArg = 0
  let vecCosSum = 0
  let vecThetaSum = 0
  const vecThetas = new Float64Array(sampleCount)
  const vecSeq = new DeterministicSplitMix64(0xc3100001n)
  for (let sample = 0; sample < sampleCount; sample += 1) {
    const bg = generateSu2U1GaugeBackground(0.5, 0.35, sample >= sampleCount / 2, vecSeq)
    const coupledVec = buildCoupledMajoranaWeylSkewMatrix(bg, true, 6, true)
    const theta = trackCrossCheck(
      evaluateAndCrossCheckSkewPfaffian(coupledVec.dimension, coupledVec.real, coupledVec.imaginary),
    )
    const sinAbs = Math.abs(Math.sin(theta))
    if (sinAbs > vectorLikeKramersMaxImSinArg) vectorLikeKramersMaxImSinArg = sinAbs
    // Also verify angle itself (for massive m_0 = 1.2 > 0, Pf > 0 so arg Pf = 0 modulo 2pi)
    const wrapped = wrapAngleRadians(theta)
    vecCosSum += Math.cos(wrapped)
    vecThetaSum += wrapped
    vecThetas[sample] = wrapped
  }
  const vecMeanTheta = vecThetaSum / sampleCount
  const vectorLikeKramersMeanCosTheta = vecCosSum / sampleCount
  let vecDiffSqSum = 0
  for (let sample = 0; sample < sampleCount; sample += 1) {
    const delta = vecThetas[sample]! - vecMeanTheta
    vecDiffSqSum += delta * delta
  }
  const vectorLikeKramersPhaseVariance = vecDiffSqSum / sampleCount

  // Sweep helper for PURE_U1 and REALISTIC_SU2_X_U1 ensembles
  const runEnsembleSweep = (
    ensemble: 'PURE_U1' | 'REALISTIC_SU2_X_U1',
    su2Strength: number,
    seedBase: bigint,
  ): HyperchargePhaseDispersionRow[] => {
    const couplingSpecs: readonly {
      readonly label: string
      readonly g1: number
      readonly roughHaar: boolean
    }[] = [
      { label: 'Smooth g_1 = 0.03', g1: 0.03, roughHaar: false },
      { label: 'Smooth g_1 = 0.08', g1: 0.08, roughHaar: false },
      { label: 'Smooth g_1 = 0.16', g1: 0.16, roughHaar: false },
      { label: 'Smooth g_1 = 0.32', g1: 0.32, roughHaar: false },
      { label: 'Smooth g_1 = 0.64', g1: 0.64, roughHaar: false },
      { label: 'Rough Haar U(1)', g1: Math.PI, roughHaar: true },
    ]

    const rows: HyperchargePhaseDispersionRow[] = []
    for (let cIdx = 0; cIdx < couplingSpecs.length; cIdx += 1) {
      const cSpec = couplingSpecs[cIdx]!
      // Use common deterministic base fields across all smooth g_1 slices (eliminating inter-slice
      // sampling jitter on Taylor power-law scaling) and an independent seed for rough Haar U(1).
      const sequence = new DeterministicSplitMix64(
        cSpec.roughHaar ? seedBase + 0x99999n : seedBase,
      )

      const sm16Thetas: number[] = []
      const anomCubicThetas: number[] = []
      const anomLinearThetas: number[] = []
      const coupledChiralThetas: number[] = []

      for (let sample = 0; sample < sampleCount; sample += 1) {
        const bg = generateSu2U1GaugeBackground(su2Strength, cSpec.g1, cSpec.roughHaar, sequence)

        const evalSpeciesPhase = (isDoublet: boolean, q6Y: number): number => {
          const dw = build4DWeylWilsonMatrix(bg, isDoublet, q6Y, 1)
          const skew = buildWeylSkewMatrix(dw.dimension, dw.real, dw.imaginary)
          return trackCrossCheck(
            evaluateAndCrossCheckSkewPfaffian(skew.dimension, skew.real, skew.imaginary),
          )
        }

        // Anomaly-free 1-gen SM 16_L:
        //   3 x Q_L (doublet, 6Y = +1)
        //   3 x u_R^c (singlet, 6Y = -4)
        //   3 x d_R^c (singlet, 6Y = +2)
        //   1 x L_L (doublet, 6Y = -3)
        //   1 x e_R^c (singlet, 6Y = +6)
        //   1 x nu_R^c (singlet, 6Y = 0 -> exact zero phase)
        // Check: sum(6Y) = 6(+1)+3(-4)+3(+2)+2(-3)+1(+6) = 0; sum(6Y)^3 = 6-192+24-54+216 = 0.
        const thetaQL = evalSpeciesPhase(true, 1)
        const thetaURc = evalSpeciesPhase(false, -4)
        const thetaDRc = evalSpeciesPhase(false, 2)
        const thetaLL = evalSpeciesPhase(true, -3)
        const thetaERc = evalSpeciesPhase(false, 6)

        // Extra singlet 6Y = +3 for pure-cubic anomalous control (sum 6Y = 0, sum (6Y)^3 = -132)
        const thetaSingPlus3 = evalSpeciesPhase(false, 3)

        const thetaSm16 = wrapAngleRadians(
          3 * thetaQL + 3 * thetaURc + 3 * thetaDRc + thetaLL + thetaERc,
        )
        const thetaAnomCubic = wrapAngleRadians(
          3 * thetaQL + 3 * thetaURc + thetaLL + 4 * thetaSingPlus3,
        )
        // Linear + cubic anomalous control: flip e_R^c to 6Y = -6 (sum 6Y = -12, sum (6Y)^3 = -432)
        const thetaAnomLinear = wrapAngleRadians(
          3 * thetaQL + 3 * thetaURc + 3 * thetaDRc + thetaLL - thetaERc,
        )

        const coupledChiral = buildCoupledMajoranaWeylSkewMatrix(
          bg,
          ensemble === 'REALISTIC_SU2_X_U1',
          6,
          false,
        )
        const thetaCoupled = wrapAngleRadians(
          trackCrossCheck(
            evaluateAndCrossCheckSkewPfaffian(
              coupledChiral.dimension,
              coupledChiral.real,
              coupledChiral.imaginary,
            ),
          ),
        )

        sm16Thetas.push(thetaSm16)
        anomCubicThetas.push(thetaAnomCubic)
        anomLinearThetas.push(thetaAnomLinear)
        coupledChiralThetas.push(thetaCoupled)
      }

      const summarizePhases = (
        thetas: readonly number[],
      ): { readonly meanCos: number; readonly variance: number; readonly rms: number } => {
        let cosSum = 0
        let sum = 0
        let sqSum = 0
        for (let idx = 0; idx < thetas.length; idx += 1) {
          const t = thetas[idx]!
          cosSum += Math.cos(t)
          sum += t
          sqSum += t * t
        }
        const mean = sum / thetas.length
        let diffSqSum = 0
        for (let idx = 0; idx < thetas.length; idx += 1) {
          const delta = thetas[idx]! - mean
          diffSqSum += delta * delta
        }
        const variance = diffSqSum / thetas.length
        return {
          meanCos: cosSum / thetas.length,
          variance,
          rms: Math.sqrt(sqSum / thetas.length),
        }
      }

      const sm16Stats = summarizePhases(sm16Thetas)
      const anomCubicStats = summarizePhases(anomCubicThetas)
      const anomLinearStats = summarizePhases(anomLinearThetas)
      const coupledStats = summarizePhases(coupledChiralThetas)

      rows.push({
        backgroundEnsemble: ensemble,
        couplingLabel: cSpec.label,
        u1CouplingG1: cSpec.g1,
        isRoughHaar: cSpec.roughHaar,
        sm16MeanCosTheta: sm16Stats.meanCos,
        sm16PhaseVariance: sm16Stats.variance,
        sm16RmsPhase: sm16Stats.rms,
        anomalousCubicOnlyMeanCosTheta: anomCubicStats.meanCos,
        anomalousCubicOnlyPhaseVariance: anomCubicStats.variance,
        anomalousCubicOnlyRmsPhase: anomCubicStats.rms,
        anomalousLinearCubicMeanCosTheta: anomLinearStats.meanCos,
        anomalousLinearCubicPhaseVariance: anomLinearStats.variance,
        anomalousLinearCubicRmsPhase: anomLinearStats.rms,
        coupledMajoranaU1RmsPhase: coupledStats.rms,
        coupledMajoranaU1MeanCosTheta: coupledStats.meanCos,
      })
    }
    return rows
  }

  const pureU1Rows = runEnsembleSweep('PURE_U1', 0.0, 0xc3200000n)
  const realisticSu2U1Rows = runEnsembleSweep('REALISTIC_SU2_X_U1', 0.45, 0xc3300000n)

  // Extract small-g_1 log-log power-law exponents between g_1 = 0.03 and g_1 = 0.08
  const logRatioG1 = Math.log(0.08 / 0.03)
  const pureU1Sm16ScalingExponentSmallG1 =
    Math.log(pureU1Rows[1]!.sm16RmsPhase / pureU1Rows[0]!.sm16RmsPhase) / logRatioG1
  const pureU1CubicAnomalousScalingExponentSmallG1 =
    Math.log(
      pureU1Rows[1]!.anomalousCubicOnlyRmsPhase / pureU1Rows[0]!.anomalousCubicOnlyRmsPhase,
    ) / logRatioG1
  const pureU1LinearAnomalousScalingExponentSmallG1 =
    Math.log(
      pureU1Rows[1]!.anomalousLinearCubicRmsPhase / pureU1Rows[0]!.anomalousLinearCubicRmsPhase,
    ) / logRatioG1
  const realisticSu2U1Sm16ScalingExponentSmallG1 =
    Math.log(realisticSu2U1Rows[1]!.sm16RmsPhase / realisticSu2U1Rows[0]!.sm16RmsPhase) / logRatioG1

  return {
    latticeShape: `[${CHIRAL_LATTICE_DIMS.join(',')}] (V=${CHIRAL_LATTICE_SITES}, 2n=16 singlets / 32 doublets)`,
    samplesPerEnsemble: sampleCount,
    maximumPfaffianSquaredVsLuLogError: maxLogError,
    maximumPfaffianSquaredVsLuPhaseError: maxPhaseError,
    maximumParlettReidReconstructionResidual: maxReconResidual,
    qrDeterminantSpotCheckError,
    localSu2U1GaugeInvarianceError,
    coupledDoubletLocalSu2GaugeInvarianceError,
    coupledDoubletChargeConjugationOddPhaseError,
    coupledDoubletSu2LinkSensitivity,
    doubletVsTwiceSingletAtIdentityError,
    chargeConjugationOddPhaseError,
    vectorLikeKramersMaxImSinArg,
    vectorLikeKramersMeanCosTheta,
    vectorLikeKramersPhaseVariance,
    pureU1Rows,
    realisticSu2U1Rows,
    pureU1Sm16ScalingExponentSmallG1,
    pureU1CubicAnomalousScalingExponentSmallG1,
    pureU1LinearAnomalousScalingExponentSmallG1,
    realisticSu2U1Sm16ScalingExponentSmallG1,
  }
}

// =================================================================================================
// SECTION 4. UNIFIED LAB ENTRYPOINT & PARAMETER / REGULATOR DISCLOSURE
// =================================================================================================

export interface ParameterAndRegulatorDisclosure {
  readonly fittedContinuousParameterCount: number
  readonly fittedDiscreteChoiceCount: number
  readonly deterministicPrngSpecification: string
  readonly modelContinuousControlParameters: readonly string[]
  readonly modelDiscreteControlChoices: readonly string[]
  readonly regulatorsAndTolerances: readonly string[]
}

export interface IsometricBranchingAndThermodynamicD4SmgLabResult {
  readonly disclosure: ParameterAndRegulatorDisclosure
  readonly partA: PartAIsometricHyperbolicResult
  readonly partB: PartBThermodynamicD4SmgResult
  readonly partC: PartCU1PfaffianPhaseResult
}

export function runIsometricBranchingAndThermodynamicD4SmgLab(): IsometricBranchingAndThermodynamicD4SmgLabResult {
  const disclosure: ParameterAndRegulatorDisclosure = {
    fittedContinuousParameterCount: 0,
    fittedDiscreteChoiceCount: 0,
    deterministicPrngSpecification:
      '64-bit SplitMix64 with pinned hexadecimal seeds (0xa1000001..4, 0xa2100000+, 0xb1000001..a, 0xb2100000+, 0xc3000001..c3300000+); zero ambient RNG or wall-clock calls',
    modelContinuousControlParameters: [
      `beta_UV = ${SHALLOW_FUNNEL_UV_BETA}, golden ratio phi = ${GOLDEN_RATIO_PHI.toFixed(12)}, warp factor w = phi^-2 = ${ISOMETRIC_WARP_FACTOR_W.toFixed(12)}`,
      `Part A horosphere beta_horiz sweeps: z_h = 4 -> {0, 1, 2, 2.8, 3.25, 3.5, 4.5, 6}, z_h = 24 -> {0, 0.4, 0.75, 0.95, 1.5, 2.5, 4, 6}; UV root beta_UV_hol = ${RADIAL_UV_HOLONOMY_BETA}, free leaves beta_IR_hol = 0`,
      `Part B Spin(7) fixed controls: y_Yuk = ${YUKAWA_COUPLING_FIXED}, beta_T = ${CLUSTER_INVERSE_TEMPERATURE_BETA}, t_hop = ${CLUSTER_HOPPING_AMPLITUDE}; beta_rotor in {-4.0, -2.0, -1.0, -0.5, 0.0, +0.5}, g_4f in {0.0, 0.5, 1.0, 2.0, 3.0}, beta_gauge in {0.0, 0.5, 1.5, 3.0, Infinity}`,
      `Part C chiral Weyl-Wilson controls: m_0 = ${CHIRAL_WILSON_MASS_M0}, r = ${CHIRAL_WILSON_PARAMETER_R}, Majorana pairing kappa = ${COUPLED_MAJORANA_PAIRING_KAPPA}, smooth g_1 in {0.03, 0.08, 0.16, 0.32, 0.64} + rough Haar U(1), SU(2)_L width = 0.45`,
    ],
    modelDiscreteControlChoices: [
      `Part A: radial depth L_5 = ${RADIAL_SLAB_DEPTH_L5}, branching b in {1, 2, 3, 4}, horosphere coordination z_h in {4, 24}`,
      'Part B: periodic 4D D_4 sublattices N = 8 ([2,2,2,2]), N = 16 (D_4 / 2 D_4), N = 32 ([4,4,2,2]) with 24-root-vector normalization and 14-quartet Spin(7) 256-state cluster',
      'Part C: 4D periodic [2,2,1,1] lattice (V = 4), 1-gen SM 16_L hypercharge assignment (6Y in {+1, -4, +2, -3, +6, 0}) vs cubic-only anomalous and linear+cubic anomalous controls, 2n in {16, 32}',
    ],
    regulatorsAndTolerances: [
      'Part A SU(2) character truncation 2j <= 28 (N_q = 64) vs 2j <= 36 (N_q = 96) convergence checked; Bethe-Peierls fixed-point residual tolerance 1e-12; 4 independent hot/cold MC blocks',
      'Part B S^3 theta-quadrature N_q = 16 vs N_q = 24 convergence checked; 4 independent hot/cold MC blocks per lattice size and beta_gauge',
      'Part C Parlett-Reid / LU / QR singularity cutoff 1e-14 * ||A||_inf (fail-closed, zero silent clamps); 24 independent gauge backgrounds per coupling slice',
    ],
  }

  const partA = runPartAIsometricHyperbolicGauge()
  const partB = runPartBThermodynamicD4Smg()
  const partC = runPartCU1HyperchargePfaffianAudit()

  return { disclosure, partA, partB, partC }
}
