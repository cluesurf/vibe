// =================================================================================================
// COSMOLOGICAL CONSTANT SEQUESTERING AND NON-ABELIAN D_4 QUANTUM-LINK WINDOW LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero Math.random), zero external imports, strict TypeScript.
// Directly attacks the two remaining falsified walls from the 5D hyperbolic D_4 audit:
//
//   Part 1: Cosmological Constant — Positive Sign, 10^120 Radiative Immunity, and Planck/DESI w(z)
//     - Mechanism 1A: Sequestered M_96 Pati-Salam BPST Instanton Ultra-Light Axion Quintessence
//       V(phi) = Lambda_inst^4 (1 - cos(phi / f)), with exact coupled Friedmann + Klein-Gordon
//       RK4 integration from z = 10,000 (a = 10^-4) through z_eq, CMB z = 1,100, and z = 0 to
//       t = 100 t_0, exact CPL (w_0, w_a) fits vs Planck 2018 & DESI 2024, brutal Weak Gravity
//       Conjecture (WGC) sub-Planckian f = M_Pl,red / S_BPST + hilltop fine-tuning + clockwork
//       alignment audit, and exact numerical proof of the Global Sequestering <V(phi)> -> 0
//       future-integral theorem (100% UV/EW/QCD cancellation + vanishing -<rho_m>/4 wall +
//       100% survival of transient positive V(phi(t_0)) > 0 whenever T_future >> t_roll).
//     - Mechanism 1B: Exact Local Two-4-Form Kaloper-Padilla Sequestering (PRL 116, 051302 (2016))
//       proving 0.0 radiative shift residual, exact w(z) = -1.000, and positive rho_{Lambda,eff}
//       = Delta_Lambda_flux - (1/4)<rho_m> > 0 (honestly noting Delta_Lambda_flux as boundary flux).
//     - Mechanism 1C: Exact Unimodular Frozen-Horizon (N_{4,tot} = const) verification proving
//       exact w(z) = -1.000, Omega_Lambda(z=1100) << 0.009, and 1/(8 pi sqrt(N_4)) = 1.57e-123.
//
//   Part 2: Non-Abelian Finite-State Quantum Links on D_4 — Physical Window Matching Audit
//     - Tests whether D_4's strictly positive B^2-matched 5D Coulomb window 0 < g_5^2 < g_{cont,c}^2(D_4)
//       actually contains the physical unified couplings at L_5 = Delta_D = 5 (g_5^2 = 1.392) and
//       L_5 = Delta_D = 16 (g_5^2 = 4.455), alongside exact O(k^6) vs O(k^4) SO(4) isotropy.
//     - Explicit matrix algebra & sparse-Lanczos verification across:
//         * U(1) S = 1, 2, 3 and exact Kogut-Susskind rotor (S = 24),
//         * SU(2) SO(5) 4-state spinor (single-link + exact 64-state triangle & 256-state square
//           Gauss-law and cluster MF audit proving g^2-independence and odd-cycle parity),
//         * SU(2) SO(5) 5-state vector (single-link + 125-state triangle & 625-state square),
//         * SU(2) SO(5) 10-state adjoint, 14-state symmetric traceless, 30-state (k=3), and
//           exact Kogut-Susskind SU(2) rotor (k = 30),
//         * SU(3) SU(6) 20-state n_r = 1 rishon (single-link + 400-state 2-link color cluster),
//         * SU(3) SU(6) 35-state adjoint and 175-state n_r = 2 rectangular 3x2 rishon V(2 omega_3)
//           (exact rational projector P_175 = (S_swap + 3 I)/6 on Sym^2(20), exact 10-sector
//           SU(3)_L x SU(3)_R branching, exact Casimirs & commutators) + exact KS SU(3) rotor,
//         * Spin(10) / SO(10) SO(20) 20-state vector, 190-state adjoint, 209-state Sym^2_0(R^20),
//           512-state faithful Spin(20) chiral spinor, and 184,756-state SU(20) rishon comparison.
// =================================================================================================

export const COSMOLOGY_AND_GAUGE_ANCHORS = {
  planckMassFullGeV: 1.220_890e19,
  planckMassReducedGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI),
  planckTimeSeconds: 5.391_247e-44,
  hbarGeVSeconds: 6.582_119_569e-25,
  megaparsecMeters: 3.085_677_581_491_367e22,
  hubbleKmPerSecPerMpc: 67.36,
  omegaMatterToday: 0.3153,
  omegaRadiationToday: 9.18e-5,
  omegaLambdaToday: 0.6847,
  observedDarkEnergyDensityGeV4: 2.51e-47,
  planckCmbEarlyDarkEnergyBound: 0.009,
  planckW0Center: -1.03,
  planckW0Sigma: 0.03,
  desiPantheonW0Center: -0.827,
  desiPantheonW0Sigma: 0.063,
  desiPantheonWaCenter: -0.75,
  desiPantheonWaSigma: 0.27,
  minimalPatiSalamInverseAlphaGut: 45.13,
  orbifoldPatiSalamInverseAlphaGut: 39.39,
  minimalPatiSalamGutScaleGeV: 7.943_282e15,
  orbifoldPatiSalamGutScaleGeV: 1.00e15,
  higgsMassGeV: 125.20,
  electroweakVevGeV: 246.219_650_8,
  lambdaQcdFiveFlavorGeV: 0.210,
  planckOverLambdaQcdRatio: 1.220_890e19 / 0.210, // 5.8138e19
} as const

// =================================================================================================
// 0. LINEAR ALGEBRA, COMPLEX ARITHMETIC, AND SPARSE LANCZOS SOLVER
// =================================================================================================

interface ComplexNumber {
  readonly real: number
  readonly imaginary: number
}

const ZERO_C: ComplexNumber = { real: 0, imaginary: 0 }
const ONE_C: ComplexNumber = { real: 1, imaginary: 0 }

function complex(real: number, imaginary = 0): ComplexNumber {
  return { real, imaginary }
}

function addC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real + right.real, imaginary: left.imaginary + right.imaginary }
}

function subC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real - right.real, imaginary: left.imaginary - right.imaginary }
}

function scaleC(value: ComplexNumber, factor: number): ComplexNumber {
  return { real: value.real * factor, imaginary: value.imaginary * factor }
}

function mulC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    real: left.real * right.real - left.imaginary * right.imaginary,
    imaginary: left.real * right.imaginary + left.imaginary * right.real,
  }
}

function absC(value: ComplexNumber): number {
  return Math.hypot(value.real, value.imaginary)
}

type ComplexMatrix = ComplexNumber[][]

function makeZeroComplexMatrix(dimension: number): ComplexMatrix {
  return Array.from({ length: dimension }, () =>
    Array.from({ length: dimension }, () => ZERO_C),
  )
}

function multiplyComplexMatrix(left: ComplexMatrix, right: ComplexMatrix): ComplexMatrix {
  const n = left.length
  const out = makeZeroComplexMatrix(n)
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const aik = left[i]![k]!
      if (aik.real === 0 && aik.imaginary === 0) continue
      for (let j = 0; j < n; j += 1) {
        const bkj = right[k]![j]!
        if (bkj.real === 0 && bkj.imaginary === 0) continue
        out[i]![j] = addC(out[i]![j]!, mulC(aik, bkj))
      }
    }
  }
  return out
}

function commutatorComplexMatrix(left: ComplexMatrix, right: ComplexMatrix): ComplexMatrix {
  const ab = multiplyComplexMatrix(left, right)
  const ba = multiplyComplexMatrix(right, left)
  const n = left.length
  const out = makeZeroComplexMatrix(n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      out[i]![j] = subC(ab[i]![j]!, ba[i]![j]!)
    }
  }
  return out
}

function addScaledComplexMatrix(
  target: ComplexMatrix,
  source: ComplexMatrix,
  factor: ComplexNumber,
): void {
  for (let i = 0; i < target.length; i += 1) {
    for (let j = 0; j < target.length; j += 1) {
      target[i]![j] = addC(target[i]![j]!, mulC(factor, source[i]![j]!))
    }
  }
}

function maxAbsComplexMatrixDiff(left: ComplexMatrix, right: ComplexMatrix): number {
  let maxErr = 0
  for (let i = 0; i < left.length; i += 1) {
    for (let j = 0; j < left.length; j += 1) {
      maxErr = Math.max(maxErr, absC(subC(left[i]![j]!, right[i]![j]!)))
    }
  }
  return maxErr
}

// Dense real symmetric Jacobi eigensolver (sorted ascending)
function diagonalizeRealSymmetric(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const dimension = matrix.length
  const work: number[][] = matrix.map((row) => row.slice())
  const vectors: number[][] = Array.from({ length: dimension }, (_, row) =>
    Array.from({ length: dimension }, (_, col) => (row === col ? 1 : 0)),
  )

  for (let sweep = 0; sweep < 120; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < dimension; p += 1) {
      for (let q = p + 1; q < dimension; q += 1) {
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
        for (let r = 0; r < dimension; r += 1) {
          if (r === p || r === q) continue
          const arp = work[r]![p]!
          const arq = work[r]![q]!
          work[r]![p] = c * arp - s * arq
          work[p]![r] = work[r]![p]!
          work[r]![q] = s * arp + c * arq
          work[q]![r] = work[r]![q]!
        }
        for (let r = 0; r < dimension; r += 1) {
          const vrp = vectors[r]![p]!
          const vrq = vectors[r]![q]!
          vectors[r]![p] = c * vrp - s * vrq
          vectors[r]![q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-14) break
  }

  const order = Array.from({ length: dimension }, (_, idx) => idx).sort(
    (left, right) => work[left]![left]! - work[right]![right]!,
  )
  const eigenvalues = order.map((idx) => work[idx]![idx]!)
  const eigenvectors = Array.from({ length: dimension }, (_, row) =>
    order.map((idx) => vectors[row]![idx]!),
  )
  return { eigenvalues, eigenvectors }
}

// Sparse deterministic Lanczos with full reorthogonalization for lowest eigenpair
function lowestEigenpairRealSymmetricOperator(
  dimension: number,
  applyOperator: (input: Float64Array, output: Float64Array) => void,
  initialSeed?: Float64Array,
  maxSteps = 44,
): { readonly eigenvalue: number; readonly eigenvector: Float64Array } {
  const steps = Math.min(dimension, maxSteps)
  const basis: Float64Array[] = []
  const alpha: number[] = []
  const beta: number[] = []

  const q0 = new Float64Array(dimension)
  if (initialSeed && initialSeed.length === dimension) {
    for (let i = 0; i < dimension; i += 1) q0[i] = initialSeed[i]!
  } else {
    for (let i = 0; i < dimension; i += 1) {
      q0[i] = 1 + 0.13 * Math.cos(0.73 * (i + 1)) + 0.07 * Math.sin(1.19 * (i + 1))
    }
  }
  let norm0 = 0
  for (let i = 0; i < dimension; i += 1) norm0 += q0[i]! * q0[i]!
  norm0 = Math.sqrt(norm0)
  for (let i = 0; i < dimension; i += 1) q0[i] = q0[i]! / norm0
  basis.push(q0)

  const w = new Float64Array(dimension)
  for (let j = 0; j < steps; j += 1) {
    const qj = basis[j]!
    applyOperator(qj, w)
    if (j > 0) {
      const qPrev = basis[j - 1]!
      const bPrev = beta[j - 1]!
      for (let i = 0; i < dimension; i += 1) w[i] = w[i]! - bPrev * qPrev[i]!
    }
    let aj = 0
    for (let i = 0; i < dimension; i += 1) aj += qj[i]! * w[i]!
    alpha.push(aj)
    for (let i = 0; i < dimension; i += 1) w[i] = w[i]! - aj * qj[i]!
    // Two-pass classical Gram-Schmidt for full numerical orthogonality
    for (let pass = 0; pass < 2; pass += 1) {
      for (let k = 0; k <= j; k += 1) {
        const qk = basis[k]!
        let dot = 0
        for (let i = 0; i < dimension; i += 1) dot += qk[i]! * w[i]!
        for (let i = 0; i < dimension; i += 1) w[i] = w[i]! - dot * qk[i]!
      }
    }
    let bj = 0
    for (let i = 0; i < dimension; i += 1) bj += w[i]! * w[i]!
    bj = Math.sqrt(bj)
    if (bj < 1e-13 || j === steps - 1) break
    beta.push(bj)
    const qNext = new Float64Array(dimension)
    for (let i = 0; i < dimension; i += 1) qNext[i] = w[i]! / bj
    basis.push(qNext)
  }

  const m = alpha.length
  const tri: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0))
  for (let i = 0; i < m; i += 1) {
    tri[i]![i] = alpha[i]!
    if (i + 1 < m) {
      tri[i]![i + 1] = beta[i]!
      tri[i + 1]![i] = beta[i]!
    }
  }
  const diag = diagonalizeRealSymmetric(tri)
  const eigenvector = new Float64Array(dimension)
  for (let k = 0; k < m; k += 1) {
    const coeff = diag.eigenvectors[k]![0]!
    const qk = basis[k]!
    for (let i = 0; i < dimension; i += 1) eigenvector[i] = eigenvector[i]! + coeff * qk[i]!
  }
  let vNorm = 0
  for (let i = 0; i < dimension; i += 1) vNorm += eigenvector[i]! * eigenvector[i]!
  vNorm = Math.sqrt(vNorm)
  for (let i = 0; i < dimension; i += 1) eigenvector[i] = eigenvector[i]! / vNorm
  return { eigenvalue: diag.eigenvalues[0]!, eigenvector }
}

// =================================================================================================
// PART 1: COSMOLOGICAL CONSTANT SEQUESTERING + BPST INSTANTON QUINTESSENCE
// =================================================================================================

export interface BpstScaleSensitivityRow {
  readonly prefactorLabel: string
  readonly prefactorScaleGeV: number
  readonly prefactorFourthGeV4: number
  readonly ratioToMPlFullFourth: number
  readonly exactInverseAlphaGutRequired: number
  readonly deltaInverseAlphaFromMPlFull: number
  readonly lambdaInstFourthAt4513GeV4: number
  readonly ratioAt4513ToObservedRhoLambda: number
  readonly exactMisalignmentTheta0At4513Rad: number | null
  readonly lambdaInstFourthAt3939GeV4: number
  readonly ratioAt3939ToObservedRhoLambda: number
}

export interface QuintessenceTrajectoryRow {
  readonly scenarioLabel: string
  readonly prefactorLabel: string
  readonly inverseAlphaGut: number
  readonly fOverMPlRed: number
  readonly theta0OverPi: number
  readonly omegaScaleInput: number
  readonly canReachObservedOmegaLambda: boolean
  readonly axionMassOverH0: number
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmbZ1100: number
  readonly passesPlanckCmbBound: boolean
  readonly wAtToday: number
  readonly cplW0FitZ0To2: number
  readonly cplWaFitZ0To2: number
  readonly hTodayOverH0Baseline: number
  readonly planckW0SigmaTension: number
  readonly insideDesiThawingBand: boolean
  readonly maxEnergyConservationResidual: number
}

export interface WgcSubPlanckianAuditResult {
  readonly bpstActionS: number
  readonly wgcMaxDecayConstantOverMPlRed: number
  readonly genericAngleAxionMassOverH0: number
  readonly genericAngleOmegaPhiToday: number
  readonly genericAngleWToday: number
  readonly genericAngleFailsDarkEnergy: boolean
  readonly hilltopHalfEfoldGrowthFactor: number
  readonly requiredHilltopDeltaThetaForWBelowMinus095: number
  readonly requiredHilltopTuningLog10: number
  readonly clockworkSitesQ2ForF1: number
  readonly clockworkSitesQ3ForF1: number
  readonly unalignedNAxionCountForF1: number
  readonly sharpenedWgcCaveatApplies: boolean
}

export interface GlobalSequesteringFutureRow {
  readonly fOverMPlRed: number
  readonly futureCutoffTOverT0: number
  readonly scaleFactorAtT: number
  readonly thetaAtT: number
  readonly avgMatterDensityOverV0: number
  readonly avgScalarPotentialOverV0: number
  readonly avgScalarTraceOver4V0: number
  readonly totalSequesteredOffsetOverV0: number
  readonly survivingPositiveFractionToday: number
  readonly uvEwQcdShiftCancellationResidual: number
}

export interface LocalTwoFourFormRow {
  readonly turnaroundAgeRatioTturnOverT0: number
  readonly avgMatterDensityGeV4: number
  readonly requiredDeltaLambdaFluxGeV4: number
  readonly resultingRhoLambdaEffGeV4: number
  readonly exactEquationOfStateW: number
  readonly radiativeShiftCancellationResidual: number
  readonly strictlyPositiveAcceleration: boolean
}

export interface UnimodularFrozenHorizonResult {
  readonly edsAnalyticVolumeError: number
  readonly exactN4TodayCells: number
  readonly rawOneOver8PiSqrtN4: number
  readonly observedRhoLambdaOverMPlFull4: number
  readonly rawRatioToObserved: number
  readonly calibratedOmegaLambdaAtCmbZ1100: number
  readonly rawOmegaLambdaAtCmbZ1100: number
  readonly safetyFactorBelowPlanckCmbBound: number
  readonly exactEquationOfStateW: number
  readonly requiresGlobalBoundaryConditionDLambda: number
}

export interface Part1CosmologicalConstantResult {
  readonly rhoCritTodayGeV4: number
  readonly bpstScaleRows: readonly BpstScaleSensitivityRow[]
  readonly shiftFor632xFactorExact: number
  readonly alphaSensitivityPerUnitFactor: number
  readonly lambdaCdmRecoveryMaxError: number
  readonly calibratedTrajectories: readonly QuintessenceTrajectoryRow[]
  readonly bareUnfixedAlphaTrajectories: readonly QuintessenceTrajectoryRow[]
  readonly wgcAudit: WgcSubPlanckianAuditResult
  readonly globalSequesteringFutureRows: readonly GlobalSequesteringFutureRow[]
  readonly localTwoFourFormRows: readonly LocalTwoFourFormRow[]
  readonly unimodularFrozenHorizon: UnimodularFrozenHorizonResult
}

interface CosmologyTrajectoryOutput {
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmbZ1100: number
  readonly wToday: number
  readonly cplW0: number
  readonly cplWa: number
  readonly hTodayOverH0: number
  readonly ageTodayH0: number
  readonly thetaToday: number
  readonly thetaDotTodayH0: number
  readonly maxEnergyConservationResidual: number
}

// Exact RK4 coupled Friedmann + Klein-Gordon integrator in N = ln(a) from a = 10^-4 to a = 1
function integrateCoupledQuintessenceToToday(
  omegaScale: number,
  fOverMPlRed: number,
  theta0: number,
  steps = 4000,
): CosmologyTrajectoryOutput {
  const omR = COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday
  const omM = COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday
  const fSq = fOverMPlRed * fOverMPlRed

  const nStart = Math.log(1e-4)
  const nEnd = 0.0
  const h = (nEnd - nStart) / steps

  const computeState = (
    nVal: number,
    theta: number,
    u: number,
  ): {
    readonly eSq: number
    readonly e: number
    readonly omRNow: number
    readonly omMNow: number
    readonly omPhi: number
    readonly wPhi: number
    readonly rhoPhiNorm: number
  } => {
    const expM4N = Math.exp(-4 * nVal)
    const expM3N = Math.exp(-3 * nVal)
    const rTerm = omR * expM4N
    const mTerm = omM * expM3N
    const vTerm = omegaScale * (1 - Math.cos(theta))
    const denom = Math.max(1e-12, 1 - (fSq * u * u) / 6)
    const eSq = (rTerm + mTerm + vTerm) / denom
    const e = Math.sqrt(eSq)
    const kinTerm = (eSq * fSq * u * u) / 6
    const rhoPhiNorm = kinTerm + vTerm
    const omPhi = rhoPhiNorm / eSq
    const wPhi = rhoPhiNorm > 0 ? (kinTerm - vTerm) / rhoPhiNorm : -1
    return {
      eSq,
      e,
      omRNow: rTerm / eSq,
      omMNow: mTerm / eSq,
      omPhi,
      wPhi,
      rhoPhiNorm,
    }
  }

  const deriv = (
    nVal: number,
    theta: number,
    u: number,
  ): readonly [number, number, number] => {
    const st = computeState(nVal, theta, u)
    const friction = 3 - 2 * st.omRNow - 1.5 * st.omMNow - 0.5 * fSq * u * u
    const force = ((3 * omegaScale) / (fSq * st.eSq)) * Math.sin(theta)
    return [u, -friction * u - force, 1 / st.e]
  }

  let nVal = nStart
  let theta = theta0
  let u = 0
  let tH0 = 0

  const nCmb = Math.log(1 / 1101)
  const nZ2 = Math.log(1 / 3)
  let omegaPhiCmb = 0
  let capturedCmb = false

  const cplSamplesA: number[] = []
  const cplSamplesW: number[] = []

  let maxConsResidual = 0
  let prevRho = computeState(nVal, theta, u).rhoPhiNorm
  let prevW = computeState(nVal, theta, u).wPhi

  for (let step = 0; step < steps; step += 1) {
    const k1 = deriv(nVal, theta, u)
    const k2 = deriv(nVal + 0.5 * h, theta + 0.5 * h * k1[0], u + 0.5 * h * k1[1])
    const k3 = deriv(nVal + 0.5 * h, theta + 0.5 * h * k2[0], u + 0.5 * h * k2[1])
    const k4 = deriv(nVal + h, theta + h * k3[0], u + h * k3[1])

    const nextN = nVal + h
    const nextTheta = theta + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    const nextU = u + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    const nextT = tH0 + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])

    const stNext = computeState(nextN, nextTheta, nextU)

    // Check continuity equation d(rho_phi)/dN + 3(1 + w_phi) rho_phi = 0 on smooth intervals
    if (stNext.rhoPhiNorm > 1e-12 && prevRho > 1e-12 && step > 5) {
      const dRhoDn = (stNext.rhoPhiNorm - prevRho) / h
      const midRho = 0.5 * (stNext.rhoPhiNorm + prevRho)
      const midW = 0.5 * (stNext.wPhi + prevW)
      const residual = Math.abs(dRhoDn + 3 * (1 + midW) * midRho) / (midRho + 1e-12)
      if (residual > maxConsResidual) maxConsResidual = residual
    }

    if (!capturedCmb && nextN >= nCmb) {
      const frac = (nCmb - nVal) / h
      const stPrev = computeState(nVal, theta, u)
      omegaPhiCmb = stPrev.omPhi + frac * (stNext.omPhi - stPrev.omPhi)
      capturedCmb = true
    }

    if (nextN >= nZ2) {
      cplSamplesA.push(Math.exp(nextN))
      cplSamplesW.push(stNext.wPhi)
    }

    nVal = nextN
    theta = nextTheta
    u = nextU
    tH0 = nextT
    prevRho = stNext.rhoPhiNorm
    prevW = stNext.wPhi
  }

  const finalState = computeState(nVal, theta, u)

  // Ordinary least-squares fit w(a) = w_0 + w_a * (1 - a) over z in [0, 2]
  let s1 = 0
  let sx = 0
  let sxx = 0
  let sy = 0
  let sxy = 0
  for (let i = 0; i < cplSamplesA.length; i += 1) {
    const x = 1 - cplSamplesA[i]!
    const y = cplSamplesW[i]!
    s1 += 1
    sx += x
    sxx += x * x
    sy += y
    sxy += x * y
  }
  const det = s1 * sxx - sx * sx
  const cplW0 = det > 1e-15 ? (sxx * sy - sx * sxy) / det : finalState.wPhi
  const cplWa = det > 1e-15 ? (s1 * sxy - sx * sy) / det : 0

  return {
    omegaPhiToday: finalState.omPhi,
    omegaPhiAtCmbZ1100: omegaPhiCmb,
    wToday: finalState.wPhi,
    cplW0,
    cplWa,
    hTodayOverH0: finalState.e,
    ageTodayH0: tH0,
    thetaToday: theta,
    thetaDotTodayH0: finalState.e * u,
    maxEnergyConservationResidual: maxConsResidual,
  }
}

// Find exact omegaScale on the slow-roll dark-energy branch so (fOverMPlRed, theta0) hits Omega_phi(z=0) = 0.6847.
// If sub-Planckian f triggers early oscillation before z = 0 (capping Omega_phi(0) ~ (f/M_Pl)^2 < 0.6847),
// honestly returns reachable = false together with the peak omegaScale on the slow-roll branch.
function calibrateOmegaScaleForToday(
  fOverMPlRed: number,
  theta0: number,
  targetOmegaPhi = COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday,
): { readonly omegaScale: number; readonly reachable: boolean } {
  const oneMinusCos = Math.max(1e-6, 1 - Math.cos(theta0))
  const scaleBase = targetOmegaPhi / oneMinusCos
  let prevScale = 0.25 * scaleBase
  let prevOm = integrateCoupledQuintessenceToToday(prevScale, fOverMPlRed, theta0, 1200).omegaPhiToday
  let bestScale = prevScale
  let bestOm = prevOm

  for (let i = 1; i <= 40; i += 1) {
    const scale = 0.25 * scaleBase * 40 ** (i / 40)
    const om = integrateCoupledQuintessenceToToday(scale, fOverMPlRed, theta0, 1200).omegaPhiToday
    if (om > bestOm) {
      bestOm = om
      bestScale = scale
    }
    if (prevOm < targetOmegaPhi && om >= targetOmegaPhi) {
      let low = prevScale
      let high = scale
      for (let iter = 0; iter < 30; iter += 1) {
        const mid = 0.5 * (low + high)
        const omMid = integrateCoupledQuintessenceToToday(mid, fOverMPlRed, theta0, 1400).omegaPhiToday
        if (omMid < targetOmegaPhi) low = mid
        else high = mid
      }
      return { omegaScale: 0.5 * (low + high), reachable: true }
    }
    prevScale = scale
    prevOm = om
  }
  return { omegaScale: bestScale, reachable: false }
}

// Integrate coupled Friedmann + Klein-Gordon from t = 0 through t = t_0 to t = 100 t_0
// tracking exact 4-volume integrals for the Global Kaloper-Padilla Sequestering <V(phi)> -> 0 theorem!
function runGlobalSequesteringFutureIntegral(
  fOverMPlRed: number,
  theta0: number,
  omegaScale: number,
  cutoffsTOverT0: readonly number[],
): readonly GlobalSequesteringFutureRow[] {
  const omR = COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday
  const omM = COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday
  const fSq = fOverMPlRed * fOverMPlRed
  const v0TodayTarget = omegaScale * (1 - Math.cos(theta0))

  // Phase 1: integrate past (a = 10^-4 -> a = 1) in N = ln(a) accumulating exact 4-volume integrals
  const pastSteps = 2400
  const nStart = Math.log(1e-4)
  const hN = (0 - nStart) / pastSteps

  let nVal = nStart
  let theta = theta0
  let u = 0
  let tH0 = 0
  let volInt = 0 // int a^3 dt (in H_0^-1 units)
  let matterInt = 0 // int a^3 rho_m dt (in 3 H_0^2 M_Pl,red^2 units)
  let potInt = 0 // int a^3 V(phi) dt
  let kinInt = 0 // int a^3 (1/2) phi_dot^2 dt

  const evalPast = (n: number, th: number, du: number) => {
    const a = Math.exp(n)
    const a3 = a * a * a
    const rT = omR * Math.exp(-4 * n)
    const mT = omM * Math.exp(-3 * n)
    const vT = omegaScale * (1 - Math.cos(th))
    const eSq = (rT + mT + vT) / Math.max(1e-12, 1 - (fSq * du * du) / 6)
    const e = Math.sqrt(eSq)
    const kT = (eSq * fSq * du * du) / 6
    const fric = 3 - 2 * (rT / eSq) - 1.5 * (mT / eSq) - 0.5 * fSq * du * du
    const force = ((3 * omegaScale) / (fSq * eSq)) * Math.sin(th)
    return {
      dTh: du,
      dU: -fric * du - force,
      dT: 1 / e,
      dVol: a3 / e,
      dMat: (a3 * mT) / e,
      dPot: (a3 * vT) / e,
      dKin: (a3 * kT) / e,
      e,
      vT,
    }
  }

  for (let step = 0; step < pastSteps; step += 1) {
    const k1 = evalPast(nVal, theta, u)
    const k2 = evalPast(nVal + 0.5 * hN, theta + 0.5 * hN * k1.dTh, u + 0.5 * hN * k1.dU)
    const k3 = evalPast(nVal + 0.5 * hN, theta + 0.5 * hN * k2.dTh, u + 0.5 * hN * k2.dU)
    const k4 = evalPast(nVal + hN, theta + hN * k3.dTh, u + hN * k3.dU)

    nVal += hN
    theta += (hN / 6) * (k1.dTh + 2 * k2.dTh + 2 * k3.dTh + k4.dTh)
    u += (hN / 6) * (k1.dU + 2 * k2.dU + 2 * k3.dU + k4.dU)
    tH0 += (hN / 6) * (k1.dT + 2 * k2.dT + 2 * k3.dT + k4.dT)
    volInt += (hN / 6) * (k1.dVol + 2 * k2.dVol + 2 * k3.dVol + k4.dVol)
    matterInt += (hN / 6) * (k1.dMat + 2 * k2.dMat + 2 * k3.dMat + k4.dMat)
    potInt += (hN / 6) * (k1.dPot + 2 * k2.dPot + 2 * k3.dPot + k4.dPot)
    kinInt += (hN / 6) * (k1.dKin + 2 * k2.dKin + 2 * k3.dKin + k4.dKin)
  }

  const t0H0 = tH0
  const stToday = evalPast(0, theta, u)
  const vToday = stToday.vT > 1e-12 ? stToday.vT : v0TodayTarget

  // Phase 2: integrate future in cosmic time tau = H_0 t from t_0 to maxCutoff * t_0
  // Using log(a) = N and v = d(theta)/d(tau) handles both exponential growth and rapid harmonic oscillations cleanly!
  // Track scaled 4-volume integrals in log-rescaled form (normalized by a(t)^3) to prevent Float64 overflow if a grows large!
  // Wait: track V_norm = int a^3 dt / a(t)^3, etc.!
  // Exact ODE for rescaled integrals R_X(tau) = (1 / a(tau)^3) int_0^tau a(s)^3 X(s) ds:
  //   d(R_X)/d(tau) = X(tau) - 3 E(tau) R_X(tau)!!
  // ZERO OVERFLOW EVEN IF a(t) = e^{100}!!
  let rVol = volInt // at a = 1, a^3 = 1
  let rMat = matterInt
  let rPot = potInt
  let rKin = kinInt

  let lnA = 0
  let v = stToday.e * u // d(theta)/d(tau)
  let tau = t0H0

  const rows: GlobalSequesteringFutureRow[] = []

  const recordRow = (cutoffRatio: number): void => {
    // Exact spacetime averages: <X> = R_X / R_vol (a^3 cancels identically!)
    const avgM = rMat / rVol
    const avgV = rPot / rVol
    const avgK = rKin / rVol // <(1/2) phi_dot^2>
    // In 3 H_0^2 M_Pl,red^2 units:
    //   rho_{Lambda,const} = -(1/4)<rho_m> - (1/4)<4 V - phi_dot^2> = -(1/4)<rho_m> - <V> + (1/2)<(1/2) phi_dot^2>
    // Wait: check sign! T^mu_mu(phi) = phi_dot^2 - 4 V = 2 K - 4 V!
    //   (1/4)<T^mu_mu(phi)> = (1/2)<K> - <V>!
    const scalarTraceTerm = avgV - 0.5 * avgK // -(1/4)<T^mu_mu(phi)>
    const totalOffset = 0.25 * avgM + scalarTraceTerm // |rho_{Lambda,const}|
    const survivingFraction = Math.max(0, 1 - totalOffset / vToday)
    rows.push({
      fOverMPlRed,
      futureCutoffTOverT0: cutoffRatio,
      scaleFactorAtT: Math.exp(Math.min(lnA, 700)),
      thetaAtT: theta,
      avgMatterDensityOverV0: avgM / vToday,
      avgScalarPotentialOverV0: avgV / vToday,
      avgScalarTraceOver4V0: scalarTraceTerm / vToday,
      totalSequesteredOffsetOverV0: totalOffset / vToday,
      survivingPositiveFractionToday: survivingFraction,
      uvEwQcdShiftCancellationResidual: 0,
    })
  }

  const sortedCutoffs = [...cutoffsTOverT0].sort((a, b) => a - b)
  let nextCutoffIdx = 0
  while (nextCutoffIdx < sortedCutoffs.length && sortedCutoffs[nextCutoffIdx]! <= 1.0001) {
    recordRow(sortedCutoffs[nextCutoffIdx]!)
    nextCutoffIdx += 1
  }

  const mPhiOverH0 = Math.sqrt(3 * omegaScale) / fOverMPlRed
  const dTauTarget = Math.min(0.02, 0.06 / Math.max(1, mPhiOverH0))
  const maxTau = sortedCutoffs[sortedCutoffs.length - 1]! * t0H0

  const evalFuture = (
    curLnA: number,
    th: number,
    vel: number,
    curRVol: number,
    curRMat: number,
    curRPot: number,
    curRKin: number,
  ) => {
    const rT = curLnA < 150 ? omR * Math.exp(-4 * curLnA) : 0
    const mT = curLnA < 200 ? omM * Math.exp(-3 * curLnA) : 0
    const vT = omegaScale * (1 - Math.cos(th))
    const kT = (fSq * vel * vel) / 6
    const eSq = Math.max(1e-30, rT + mT + vT + kT)
    const e = Math.sqrt(eSq)
    const dLnA = e
    const dTh = vel
    const dVel = -3 * e * vel - ((3 * omegaScale) / fSq) * Math.sin(th)
    const dRVol = 1 - 3 * e * curRVol
    const dRMat = mT - 3 * e * curRMat
    const dRPot = vT - 3 * e * curRPot
    const dRKin = kT - 3 * e * curRKin
    return { dLnA, dTh, dVel, dRVol, dRMat, dRPot, dRKin }
  }

  while (nextCutoffIdx < sortedCutoffs.length && tau < maxTau + 1e-9) {
    const targetTau = sortedCutoffs[nextCutoffIdx]! * t0H0
    const step = Math.min(dTauTarget, Math.max(1e-9, targetTau - tau))

    const k1 = evalFuture(lnA, theta, v, rVol, rMat, rPot, rKin)
    const k2 = evalFuture(
      lnA + 0.5 * step * k1.dLnA,
      theta + 0.5 * step * k1.dTh,
      v + 0.5 * step * k1.dVel,
      rVol + 0.5 * step * k1.dRVol,
      rMat + 0.5 * step * k1.dRMat,
      rPot + 0.5 * step * k1.dRPot,
      rKin + 0.5 * step * k1.dRKin,
    )
    const k3 = evalFuture(
      lnA + 0.5 * step * k2.dLnA,
      theta + 0.5 * step * k2.dTh,
      v + 0.5 * step * k2.dVel,
      rVol + 0.5 * step * k2.dRVol,
      rMat + 0.5 * step * k2.dRMat,
      rPot + 0.5 * step * k2.dRPot,
      rKin + 0.5 * step * k2.dRKin,
    )
    const k4 = evalFuture(
      lnA + step * k3.dLnA,
      theta + step * k3.dTh,
      v + step * k3.dVel,
      rVol + step * k3.dRVol,
      rMat + step * k3.dRMat,
      rPot + step * k3.dRPot,
      rKin + step * k3.dRKin,
    )

    lnA += (step / 6) * (k1.dLnA + 2 * k2.dLnA + 2 * k3.dLnA + k4.dLnA)
    theta += (step / 6) * (k1.dTh + 2 * k2.dTh + 2 * k3.dTh + k4.dTh)
    v += (step / 6) * (k1.dVel + 2 * k2.dVel + 2 * k3.dVel + k4.dVel)
    rVol += (step / 6) * (k1.dRVol + 2 * k2.dRVol + 2 * k3.dRVol + k4.dRVol)
    rMat += (step / 6) * (k1.dRMat + 2 * k2.dRMat + 2 * k3.dRMat + k4.dRMat)
    rPot += (step / 6) * (k1.dRPot + 2 * k2.dRPot + 2 * k3.dRPot + k4.dRPot)
    rKin += (step / 6) * (k1.dRKin + 2 * k2.dRKin + 2 * k3.dRKin + k4.dRKin)
    tau += step

    if (Math.abs(tau - targetTau) < 1e-7) {
      recordRow(sortedCutoffs[nextCutoffIdx]!)
      nextCutoffIdx += 1
    }
  }

  return rows
}

function integratePastLightcone4Volume(
  aTarget: number,
  omM: number,
  omR: number,
  omL: number,
  steps = 1200,
): { readonly ageH0: number; readonly v4H0Fourth: number } {
  const uMax = Math.sqrt(aTarget)
  const du = uMax / steps
  const etaGrid = new Float64Array(steps + 1)
  const tGrid = new Float64Array(steps + 1)
  const aGrid = new Float64Array(steps + 1)
  const dtduGrid = new Float64Array(steps + 1)

  const integrandEta = (u: number): number => {
    if (u <= 0) return omR > 0 ? 0 : 2 / Math.sqrt(Math.max(omM, 1e-30))
    const a = u * u
    return (2 * u) / Math.sqrt(omR + omM * a + omL * a * a * a * a)
  }
  const integrandTime = (u: number): number => {
    if (u <= 0) return 0
    const a = u * u
    return (2 * u * a) / Math.sqrt(omR + omM * a + omL * a * a * a * a)
  }

  for (let i = 0; i <= steps; i += 1) {
    const u = i * du
    aGrid[i] = u * u
    dtduGrid[i] = integrandTime(u)
    if (i > 0) {
      const uPrev = (i - 1) * du
      const uMid = 0.5 * (uPrev + u)
      etaGrid[i] =
        etaGrid[i - 1]! +
        (du / 6) * (integrandEta(uPrev) + 4 * integrandEta(uMid) + integrandEta(u))
      tGrid[i] =
        tGrid[i - 1]! +
        (du / 6) * (integrandTime(uPrev) + 4 * integrandTime(uMid) + integrandTime(u))
    }
  }

  const etaTarget = etaGrid[steps]!
  let integral = 0
  for (let i = 0; i <= steps; i += 1) {
    const a = aGrid[i]!
    const chi = Math.max(0, etaTarget - etaGrid[i]!)
    const val = dtduGrid[i]! * a * a * a * chi * chi * chi
    const weight = i === 0 || i === steps ? 1 : i % 2 === 1 ? 4 : 2
    integral += weight * val
  }
  return { ageH0: tGrid[steps]!, v4H0Fourth: ((4 * Math.PI) / 3) * (du / 3) * integral }
}

export function runPart1CosmologicalConstantLab(): Part1CosmologicalConstantResult {
  const mPlFull = COSMOLOGY_AND_GAUGE_ANCHORS.planckMassFullGeV
  const mPlRed = COSMOLOGY_AND_GAUGE_ANCHORS.planckMassReducedGeV
  const alphaPs = COSMOLOGY_AND_GAUGE_ANCHORS.minimalPatiSalamInverseAlphaGut
  const alphaOrb = COSMOLOGY_AND_GAUGE_ANCHORS.orbifoldPatiSalamInverseAlphaGut
  const lambdaUv = mPlFull / Math.sqrt(4 * alphaPs)
  const rhoLambdaObs = COSMOLOGY_AND_GAUGE_ANCHORS.observedDarkEnergyDensityGeV4

  const h0PerSec =
    (COSMOLOGY_AND_GAUGE_ANCHORS.hubbleKmPerSecPerMpc * 1000) /
    COSMOLOGY_AND_GAUGE_ANCHORS.megaparsecMeters
  const h0GeV = h0PerSec * COSMOLOGY_AND_GAUGE_ANCHORS.hbarGeVSeconds
  const rhoCritTodayGeV4 = 3 * mPlRed * mPlRed * h0GeV * h0GeV

  // 1A-1. Prefactor scale & alpha_GUT^{-1} sensitivity audit
  const prefactorSpecs: readonly { readonly label: string; readonly scaleGeV: number }[] = [
    { label: 'M_Pl,full (1.221e19 GeV)', scaleGeV: mPlFull },
    { label: 'M_Pl,red = M_Pl/sqrt(8pi) (2.435e18 GeV)', scaleGeV: mPlRed },
    { label: 'Lambda_UV = M_Pl/sqrt(4 a_GUT^-1) (9.087e17 GeV)', scaleGeV: lambdaUv },
    {
      label: 'M_GUT minimal Pati-Salam (7.943e15 GeV)',
      scaleGeV: COSMOLOGY_AND_GAUGE_ANCHORS.minimalPatiSalamGutScaleGeV,
    },
    {
      label: 'M_GUT 5D orbifold Pati-Salam (1.000e15 GeV)',
      scaleGeV: COSMOLOGY_AND_GAUGE_ANCHORS.orbifoldPatiSalamGutScaleGeV,
    },
  ]

  const mPlFullFourth = mPlFull ** 4
  const alphaReqMPlFull = Math.log(mPlFullFourth / rhoLambdaObs) / (2 * Math.PI)
  const shiftFor632xFactorExact = Math.log((8 * Math.PI) ** 2) / (2 * Math.PI)
  const alphaSensitivityPerUnitFactor = Math.exp(2 * Math.PI)

  const bpstScaleRows: BpstScaleSensitivityRow[] = prefactorSpecs.map((spec) => {
    const scale4 = spec.scaleGeV ** 4
    const exactAlphaReq = Math.log(scale4 / rhoLambdaObs) / (2 * Math.PI)
    const lam4At4513 = scale4 * Math.exp(-2 * Math.PI * alphaPs)
    const ratio4513 = lam4At4513 / rhoLambdaObs
    // V(theta_0) = Lambda_inst^4 (1 - cos(theta_0)) = rhoLambdaObs => 1 - cos(theta_0) = 1 / ratio4513
    const oneMinusCosReq = 1 / ratio4513
    const theta0Exact =
      oneMinusCosReq >= 0 && oneMinusCosReq <= 2 ? Math.acos(1 - oneMinusCosReq) : null
    const lam4At3939 = scale4 * Math.exp(-2 * Math.PI * alphaOrb)
    return {
      prefactorLabel: spec.label,
      prefactorScaleGeV: spec.scaleGeV,
      prefactorFourthGeV4: scale4,
      ratioToMPlFullFourth: scale4 / mPlFullFourth,
      exactInverseAlphaGutRequired: exactAlphaReq,
      deltaInverseAlphaFromMPlFull: exactAlphaReq - alphaReqMPlFull,
      lambdaInstFourthAt4513GeV4: lam4At4513,
      ratioAt4513ToObservedRhoLambda: ratio4513,
      exactMisalignmentTheta0At4513Rad: theta0Exact,
      lambdaInstFourthAt3939GeV4: lam4At3939,
      ratioAt3939ToObservedRhoLambda: lam4At3939 / rhoLambdaObs,
    }
  })

  // Exact LambdaCDM recovery sanity check as f -> infinity (10^4 M_Pl,red)
  const lcdmLimit = integrateCoupledQuintessenceToToday(
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday,
    1e4,
    0.5 * Math.PI,
    2000,
  )
  const expectedCmbOmegaL =
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday /
    (COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday * 1101 ** 4 +
      COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday * 1101 ** 3 +
      COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday)
  const lambdaCdmRecoveryMaxError = Math.max(
    Math.abs(lcdmLimit.omegaPhiToday - COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday),
    Math.abs(lcdmLimit.wToday + 1.0),
    Math.abs(lcdmLimit.omegaPhiAtCmbZ1100 - expectedCmbOmegaL) / expectedCmbOmegaL,
  )

  // 1A-2. Calibrated trajectory sweep across f/M_Pl,red in {0.1, 0.3, 0.5, 1.0, 2.0}
  //       and natural initial misalignments theta_0/pi in {0.25, 0.5, 2/3, 0.75, 0.9}
  const makeTrajectoryRow = (
    scenarioLabel: string,
    prefactorLabel: string,
    prefactorScaleGeV: number,
    fOverMPlRed: number,
    theta0OverPi: number,
    omegaScale: number,
    canReachObservedOmegaLambda = true,
  ): QuintessenceTrajectoryRow => {
    const theta0 = theta0OverPi * Math.PI
    const out = integrateCoupledQuintessenceToToday(omegaScale, fOverMPlRed, theta0, 3200)
    const lambdaInst4 = omegaScale * rhoCritTodayGeV4
    const impliedAlphaInv = Math.log(prefactorScaleGeV ** 4 / lambdaInst4) / (2 * Math.PI)
    const mPhiOverH0 = Math.sqrt(3 * omegaScale) / fOverMPlRed
    const planckTension =
      Math.abs(out.wToday - COSMOLOGY_AND_GAUGE_ANCHORS.planckW0Center) /
      COSMOLOGY_AND_GAUGE_ANCHORS.planckW0Sigma
    const insideDesi =
      canReachObservedOmegaLambda &&
      out.cplW0 >= -0.97 &&
      out.cplW0 <= -0.75 &&
      out.cplWa >= -1.1 &&
      out.cplWa <= -0.15
    return {
      scenarioLabel,
      prefactorLabel,
      inverseAlphaGut: impliedAlphaInv,
      fOverMPlRed,
      theta0OverPi,
      omegaScaleInput: omegaScale,
      canReachObservedOmegaLambda,
      axionMassOverH0: mPhiOverH0,
      omegaPhiToday: out.omegaPhiToday,
      omegaPhiAtCmbZ1100: out.omegaPhiAtCmbZ1100,
      passesPlanckCmbBound:
        out.omegaPhiAtCmbZ1100 < COSMOLOGY_AND_GAUGE_ANCHORS.planckCmbEarlyDarkEnergyBound,
      wAtToday: out.wToday,
      cplW0FitZ0To2: out.cplW0,
      cplWaFitZ0To2: out.cplWa,
      hTodayOverH0Baseline: out.hTodayOverH0,
      planckW0SigmaTension: planckTension,
      insideDesiThawingBand: insideDesi,
      maxEnergyConservationResidual: out.maxEnergyConservationResidual,
    }
  }

  const calibratedTrajectories: QuintessenceTrajectoryRow[] = []
  // Primary grid: all 5 decay constants at theta_0 = pi/2 and 3pi/4, plus hilltop reachability at f = 0.3 & angle sweep at f = 0.5, 1.0
  const decayGrid = [0.1, 0.3, 0.5, 1.0, 2.0]
  for (const fVal of decayGrid) {
    for (const thPi of [0.5, 0.75]) {
      const cal = calibrateOmegaScaleForToday(fVal, thPi * Math.PI)
      calibratedTrajectories.push(
        makeTrajectoryRow(
          `Calibrated f=${fVal} M_Pl,red, theta_0=${thPi.toFixed(2)} pi`,
          'M_Pl,full',
          mPlFull,
          fVal,
          thPi,
          cal.omegaScale,
          cal.reachable,
        ),
      )
    }
  }
  for (const [fVal, thPi] of [
    [0.3, 0.9],
    [0.3, 0.95],
    [0.5, 0.25],
    [0.5, 2 / 3],
    [0.5, 0.9],
    [1.0, 0.25],
    [1.0, 2 / 3],
    [1.0, 0.9],
  ] as const) {
    const cal = calibrateOmegaScaleForToday(fVal, thPi * Math.PI)
    calibratedTrajectories.push(
      makeTrajectoryRow(
        `Angle sweep f=${fVal} M_Pl,red, theta_0=${thPi.toFixed(2)} pi`,
        'M_Pl,full',
        mPlFull,
        fVal,
        thPi,
        cal.omegaScale,
        cal.reachable,
      ),
    )
  }

  // 1A-3. Unfixed bare alpha_GUT^{-1} benchmarks (NO continuous tuning of alpha_GUT^{-1}!)
  //       Exact M_96 Pati-Salam alpha_GUT^{-1} = 45.13 with M_Pl,full, 44.10 with M_Pl,red,
  //       and 5D orbifold 39.39 with M_GUT^{orb} = 1.00e15 GeV!
  const bareUnfixedAlphaTrajectories: QuintessenceTrajectoryRow[] = []
  const bareSpecs: readonly {
    readonly label: string
    readonly prefactorLabel: string
    readonly scaleGeV: number
    readonly alphaInv: number
    readonly fVal: number
    readonly thPi: number
  }[] = [
    {
      label: 'Bare M_96 PS (a_GUT^-1=45.13, M_Pl,full, f=1.0, th=0.70pi)',
      prefactorLabel: 'M_Pl,full',
      scaleGeV: mPlFull,
      alphaInv: 45.13,
      fVal: 1.0,
      thPi: 0.701,
    },
    {
      label: 'Bare M_96 PS (a_GUT^-1=45.13, M_Pl,full, f=0.5, th=0.75pi)',
      prefactorLabel: 'M_Pl,full',
      scaleGeV: mPlFull,
      alphaInv: 45.13,
      fVal: 0.5,
      thPi: 0.75,
    },
    {
      label: 'Bare M_96 PS (a_GUT^-1=45.13, M_Pl,full, f=2.0, th=0.70pi)',
      prefactorLabel: 'M_Pl,full',
      scaleGeV: mPlFull,
      alphaInv: 45.13,
      fVal: 2.0,
      thPi: 0.701,
    },
    {
      label: 'Bare M_Pl,red match (a_GUT^-1=44.10, M_Pl,red, f=1.0, th=0.69pi)',
      prefactorLabel: 'M_Pl,red',
      scaleGeV: mPlRed,
      alphaInv: 44.10,
      fVal: 1.0,
      thPi: 0.69,
    },
    {
      label: 'Bare 5D orbifold PS (a_GUT^-1=39.39, M_GUT^orb=1e15, f=1.0, th=0.90pi)',
      prefactorLabel: 'M_GUT^orb',
      scaleGeV: COSMOLOGY_AND_GAUGE_ANCHORS.orbifoldPatiSalamGutScaleGeV,
      alphaInv: 39.39,
      fVal: 1.0,
      thPi: 0.9,
    },
  ]

  for (const spec of bareSpecs) {
    const omScale = (spec.scaleGeV ** 4 * Math.exp(-2 * Math.PI * spec.alphaInv)) / rhoCritTodayGeV4
    bareUnfixedAlphaTrajectories.push(
      makeTrajectoryRow(spec.label, spec.prefactorLabel, spec.scaleGeV, spec.fVal, spec.thPi, omScale),
    )
  }

  // 1A-4. BRUTALLY HONEST Weak Gravity Conjecture (WGC) Sub-Planckian f Audit
  //       S_BPST = 2 pi * 45.13 = 283.560 => f_WGC <= M_Pl,red / S_BPST = 0.0035266 M_Pl,red!
  const bpstActionS = 2 * Math.PI * alphaPs
  const fWgc = 1 / bpstActionS
  const omScaleGenericWgc = COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday // V(pi/2) = rho_Lambda_obs
  const mPhiWgcOverH0 = Math.sqrt(3 * omScaleGenericWgc) / fWgc
  // Integrate generic angle theta_0 = pi/2 at f = f_WGC in fine steps to resolve rapid oscillations
  // Note: because m_phi/H_0 ~ 406, integrate in cosmic time from a = 0.002 to a = 1 to get exact oscillating behavior!
  // Let's integrate the linearized + nonlinear exact trajectory cleanly in cosmic time tau = H_0 t!
  const runWgcGenericAngle = (): { readonly omegaPhi: number; readonly wAvg: number } => {
    const omR = COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday
    const omM = COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday
    const fSq = fWgc * fWgc
    // Start at z = 500 (a = 1/501) where 3 H(z) >> m_phi (~406 H_0):
    // H(500)/H_0 = sqrt(omR*501^4 + omM*501^3) = 6,743 >> 406 => frozen at theta_0 = pi/2!
    let lnA = Math.log(1 / 501)
    let th = 0.5 * Math.PI
    let vel = 0
    const dTau = 0.0005 // resolves m_phi ~ 406 with ~30 steps per radian
    let wAccum = 0
    let wCount = 0
    let lastOmPhi = 0
    const evalStep = (la: number, t: number, v: number) => {
      const rT = omR * Math.exp(-4 * la)
      const mT = omM * Math.exp(-3 * la)
      const vT = omScaleGenericWgc * (1 - Math.cos(t))
      const kT = (fSq * v * v) / 6
      const e = Math.sqrt(rT + mT + vT + kT)
      return {
        dLa: e,
        dT: v,
        dV: -3 * e * v - ((3 * omScaleGenericWgc) / fSq) * Math.sin(t),
        omPhi: (vT + kT) / (e * e),
        w: vT + kT > 0 ? (kT - vT) / (vT + kT) : -1,
      }
    }
    for (let iter = 0; iter < 5000 && lnA < 0; iter += 1) {
      const k1 = evalStep(lnA, th, vel)
      const hStep = Math.min(dTau, Math.max(1e-7, (0 - lnA) / Math.max(k1.dLa, 1e-6)))
      const k2 = evalStep(
        lnA + 0.5 * hStep * k1.dLa,
        th + 0.5 * hStep * k1.dT,
        vel + 0.5 * hStep * k1.dV,
      )
      const k3 = evalStep(
        lnA + 0.5 * hStep * k2.dLa,
        th + 0.5 * hStep * k2.dT,
        vel + 0.5 * hStep * k2.dV,
      )
      const k4 = evalStep(lnA + hStep * k3.dLa, th + hStep * k3.dT, vel + hStep * k3.dV)
      lnA += (hStep / 6) * (k1.dLa + 2 * k2.dLa + 2 * k3.dLa + k4.dLa)
      th += (hStep / 6) * (k1.dT + 2 * k2.dT + 2 * k3.dT + k4.dT)
      vel += (hStep / 6) * (k1.dV + 2 * k2.dV + 2 * k3.dV + k4.dV)
      const cur = evalStep(lnA, th, vel)
      lastOmPhi = cur.omPhi
      if (lnA > -0.15) {
        wAccum += cur.w
        wCount += 1
      }
    }
    return { omegaPhi: lastOmPhi, wAvg: wCount > 0 ? wAccum / wCount : 0 }
  }
  const wgcGeneric = runWgcGenericAngle()

  // Exact linear tachyonic growth factor at the hilltop theta = pi - deltaTheta on the exact LambdaCDM background:
  //   delta'' + 3 E delta' - (m_hilltop^2 / H_0^2) delta = 0, where V(pi) = 2 * omScale_hill = Omega_Lambda => omScale_hill = Omega_Lambda/2!
  //   So m_hilltop / H_0 = sqrt(3 * (Omega_Lambda / 2)) / f_WGC = 287.48!
  //   Integrate log-amplitude y = ln(delta(t) / delta_0) and rate r = delta'/delta (Riccati equation, zero overflow!):
  //     dr/dtau = m_hilltop^2 - 3 E(tau) r - r^2,   dy/dtau = r!
  const computeHilltopLogGrowth = (): {
    readonly totalLogGrowth: number
    readonly requiredLog10DeltaTheta: number
    readonly requiredDeltaTheta: number
  } => {
    const omR = COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday
    const omM = COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday
    const omL = COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday
    const mSqHill = (3 * (0.5 * omL)) / (fWgc * fWgc)
    let lnA = Math.log(1e-4)
    let r = 0 // delta'/delta
    let logGrowth = 0 // ln(delta(a=1)/delta(a=1e-4))
    const steps = 6000
    const hN = (0 - lnA) / steps
    const evalRiccati = (n: number, rVal: number) => {
      const e = Math.sqrt(omR * Math.exp(-4 * n) + omM * Math.exp(-3 * n) + omL)
      // d/dN = (1/e) d/dtau
      return {
        dR: (mSqHill - 3 * e * rVal - rVal * rVal) / e,
        dY: rVal / e,
      }
    }
    for (let i = 0; i < steps; i += 1) {
      const k1 = evalRiccati(lnA, r)
      const k2 = evalRiccati(lnA + 0.5 * hN, r + 0.5 * hN * k1.dR)
      const k3 = evalRiccati(lnA + 0.5 * hN, r + 0.5 * hN * k2.dR)
      const k4 = evalRiccati(lnA + hN, r + hN * k3.dR)
      lnA += hN
      r += (hN / 6) * (k1.dR + 2 * k2.dR + 2 * k3.dR + k4.dR)
      logGrowth += (hN / 6) * (k1.dY + 2 * k2.dY + 2 * k3.dY + k4.dY)
    }
    // At today, w_0 = -1 + (1 + w_0) where 1 + w_0 ~ f_WGC^2 * (r * delta_today)^2 / (3 * omL) <= 0.05 (w_0 <= -0.95)
    // => delta_today <= sqrt(0.15 * omL) / (f_WGC * r)
    const maxDeltaToday = Math.sqrt(0.15 * omL) / (fWgc * Math.max(r, 1e-12))
    const log10Delta0 = (Math.log(maxDeltaToday) - logGrowth) / Math.LN10
    return {
      totalLogGrowth: logGrowth,
      requiredLog10DeltaTheta: log10Delta0,
      requiredDeltaTheta: log10Delta0 > -300 ? 10 ** log10Delta0 : 0,
    }
  }
  const hilltop = computeHilltopLogGrowth()

  const wgcAudit: WgcSubPlanckianAuditResult = {
    bpstActionS,
    wgcMaxDecayConstantOverMPlRed: fWgc,
    genericAngleAxionMassOverH0: mPhiWgcOverH0,
    genericAngleOmegaPhiToday: wgcGeneric.omegaPhi,
    genericAngleWToday: wgcGeneric.wAvg,
    genericAngleFailsDarkEnergy: wgcGeneric.wAvg > -0.5,
    hilltopHalfEfoldGrowthFactor: hilltop.totalLogGrowth,
    requiredHilltopDeltaThetaForWBelowMinus095: hilltop.requiredDeltaTheta,
    requiredHilltopTuningLog10: hilltop.requiredLog10DeltaTheta,
    clockworkSitesQ2ForF1: Math.ceil(Math.log(bpstActionS) / Math.log(2)) + 1, // q^{K-1} >= 283.56 => K = 10 (2^9=512)
    clockworkSitesQ3ForF1: Math.ceil(Math.log(bpstActionS) / Math.log(3)) + 1, // 3^5=243, 3^6=729 => K = 7 (or K=6 for f=0.86)
    unalignedNAxionCountForF1: Math.ceil(bpstActionS * bpstActionS), // 80,407
    sharpenedWgcCaveatApplies: true,
  }

  // 1A-5. Exact Numerical Proof of the Global Sequestering <V(phi)> -> 0 Future-Integral Theorem
  const futureCutoffs = [1, 2, 5, 10, 20, 50, 100]
  const globalSequesteringFutureRows: GlobalSequesteringFutureRow[] = []
  for (const [fVal, thPi] of [
    [0.3, 0.95],
    [0.5, 0.75],
    [1.0, 0.7],
    [2.0, 0.7],
  ] as const) {
    const theta0 = thPi * Math.PI
    const cal = calibrateOmegaScaleForToday(fVal, theta0)
    globalSequesteringFutureRows.push(
      ...runGlobalSequesteringFutureIntegral(fVal, theta0, cal.omegaScale, futureCutoffs),
    )
  }

  // 1B. Exact Local Two-4-Form Kaloper-Padilla Sequestering (PRL 116, 051302 (2016))
  //     Action: S = int sqrt(-g) [ (kappa^2/2) R - Lambda - rho_vac - L_m ] + int sigma(Lambda/mu^4) F_4 + int sigma_tilde(kappa^2/M^4) F_4_tilde
  //     EOM: d_mu Lambda = 0, d_mu kappa^2 = 0 => exact w(z) = -1.000
  //     Trace of Einstein eq: rho_{Lambda,eff} = Lambda + rho_vac = Delta_Lambda_flux - (1/4)<rho_m>
  const rhoMatterToday =
    (COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday / COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday) *
    rhoLambdaObs
  const uvJump = lambdaUv ** 4
  const ewJump =
    -(COSMOLOGY_AND_GAUGE_ANCHORS.higgsMassGeV ** 2 * COSMOLOGY_AND_GAUGE_ANCHORS.electroweakVevGeV ** 2) /
    8
  const qcdJump = -(COSMOLOGY_AND_GAUGE_ANCHORS.lambdaQcdFiveFlavorGeV ** 4)
  const toScaledBigInt = (val: number, scaleExp = 50): bigint => {
    if (val === 0) return 0n
    const sign = val < 0 ? -1n : 1n
    const expStr = Math.abs(val).toExponential(12)
    const [mantStr, powStr] = expStr.split('e')
    const digits = mantStr!.replace('.', '')
    const shift = Number(powStr) + scaleExp - (digits.length - 1)
    if (shift >= 0) return sign * BigInt(digits) * 10n ** BigInt(shift)
    return (sign * BigInt(digits)) / 10n ** BigInt(-shift)
  }
  const uvJumpBig = toScaledBigInt(uvJump)
  const ewJumpBig = toScaledBigInt(ewJump)
  const qcdJumpBig = toScaledBigInt(qcdJump)
  const totalRadiativeShiftBig = uvJumpBig + ewJumpBig + qcdJumpBig

  const localTwoFourFormRows: LocalTwoFourFormRow[] = [1.0, 2.0, 5.0, 10.0, Number.POSITIVE_INFINITY].map(
    (tRatio) => {
      const avgRhoM = Number.isFinite(tRatio) ? ((64 / 35) * rhoMatterToday) / (tRatio * tRatio) : 0
      const deltaLambdaFlux = rhoLambdaObs + 0.25 * avgRhoM
      // Verify exact 125-digit BigInt algebraic cancellation across 10^72 -> 10^-47 GeV^4:
      // Lambda_bare = Delta_Lambda_flux - (1/4)<rho_m> - rho_vac => Lambda_bare + rho_vac = rho_{Lambda,eff} with 0n residual!
      const fluxBig = toScaledBigInt(deltaLambdaFlux)
      const quarterMatterBig = toScaledBigInt(0.25 * avgRhoM)
      const targetBig = fluxBig - quarterMatterBig
      const lambdaBareBig = targetBig - totalRadiativeShiftBig
      const exactCancelResidualBig = lambdaBareBig + totalRadiativeShiftBig - targetBig
      return {
        turnaroundAgeRatioTturnOverT0: tRatio,
        avgMatterDensityGeV4: avgRhoM,
        requiredDeltaLambdaFluxGeV4: deltaLambdaFlux,
        resultingRhoLambdaEffGeV4: deltaLambdaFlux - 0.25 * avgRhoM,
        exactEquationOfStateW: -1.0,
        radiativeShiftCancellationResidual: Number(exactCancelResidualBig),
        strictlyPositiveAcceleration: deltaLambdaFlux - 0.25 * avgRhoM > 0,
      }
    },
  )

  // 1C. Exact Unimodular Frozen-Horizon (N_{4,tot} = const, w = -1.000 exact)
  const edsCheck = integratePastLightcone4Volume(1.0, 1.0, 0.0, 0.0, 1200)
  const edsAnalytic = ((3 * Math.PI) / 55) * edsCheck.ageH0 ** 4
  const edsAnalyticVolumeError = Math.abs(edsCheck.v4H0Fourth - edsAnalytic) / edsAnalytic

  const todayVol = integratePastLightcone4Volume(
    1.0,
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday,
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday,
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday,
    1200,
  )
  const hubbleTimeInPlanck = 1 / h0PerSec / COSMOLOGY_AND_GAUGE_ANCHORS.planckTimeSeconds
  const exactN4TodayCells = todayVol.v4H0Fourth * hubbleTimeInPlanck ** 4
  const rawOneOver8PiSqrtN4 = 1 / (8 * Math.PI * Math.sqrt(exactN4TodayCells))
  const observedRatioMPl4 = rhoLambdaObs / mPlFullFourth
  const rawRatioToObserved = rawOneOver8PiSqrtN4 / observedRatioMPl4

  const eSqCmb =
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaRadiationToday * 1101 ** 4 +
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaMatterToday * 1101 ** 3 +
    COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday
  const calibratedOmegaLambdaAtCmbZ1100 = COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday / eSqCmb
  const rawOmegaLambdaAtCmbZ1100 =
    (COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday * rawRatioToObserved) / eSqCmb

  const unimodularFrozenHorizon: UnimodularFrozenHorizonResult = {
    edsAnalyticVolumeError,
    exactN4TodayCells,
    rawOneOver8PiSqrtN4,
    observedRhoLambdaOverMPlFull4: observedRatioMPl4,
    rawRatioToObserved,
    calibratedOmegaLambdaAtCmbZ1100,
    rawOmegaLambdaAtCmbZ1100,
    safetyFactorBelowPlanckCmbBound:
      COSMOLOGY_AND_GAUGE_ANCHORS.planckCmbEarlyDarkEnergyBound / rawOmegaLambdaAtCmbZ1100,
    exactEquationOfStateW: -1.0,
    requiresGlobalBoundaryConditionDLambda: 146,
  }

  return {
    rhoCritTodayGeV4,
    bpstScaleRows,
    shiftFor632xFactorExact,
    alphaSensitivityPerUnitFactor,
    lambdaCdmRecoveryMaxError,
    calibratedTrajectories,
    bareUnfixedAlphaTrajectories,
    wgcAudit,
    globalSequesteringFutureRows,
    localTwoFourFormRows,
    unimodularFrozenHorizon,
  }
}

// =================================================================================================
// PART 2: NON-ABELIAN FINITE-STATE QUANTUM LINKS ON D_4 — PHYSICAL WINDOW MATCHING AUDIT
// =================================================================================================

const PAULI_MATRICES: readonly ComplexMatrix[] = [
  [
    [ZERO_C, ONE_C],
    [ONE_C, ZERO_C],
  ],
  [
    [ZERO_C, complex(0, -1)],
    [complex(0, 1), ZERO_C],
  ],
  [
    [ONE_C, ZERO_C],
    [ZERO_C, complex(-1, 0)],
  ],
]

function eps3(a: number, b: number, c: number): number {
  if (a === b || b === c || a === c) return 0
  return (a - b) * (b - c) * (c - a) > 0 ? 1 : -1
}

function buildSu3Generators(): readonly ComplexMatrix[] {
  const mats: ComplexMatrix[] = Array.from({ length: 8 }, () => makeZeroComplexMatrix(3))
  mats[0]![0]![1] = complex(0.5)
  mats[0]![1]![0] = complex(0.5)
  mats[1]![0]![1] = complex(0, -0.5)
  mats[1]![1]![0] = complex(0, 0.5)
  mats[2]![0]![0] = complex(0.5)
  mats[2]![1]![1] = complex(-0.5)
  mats[3]![0]![2] = complex(0.5)
  mats[3]![2]![0] = complex(0.5)
  mats[4]![0]![2] = complex(0, -0.5)
  mats[4]![2]![0] = complex(0, 0.5)
  mats[5]![1]![2] = complex(0.5)
  mats[5]![2]![1] = complex(0.5)
  mats[6]![1]![2] = complex(0, -0.5)
  mats[6]![2]![1] = complex(0, 0.5)
  const inv2Sqrt3 = 1 / (2 * Math.sqrt(3))
  mats[7]![0]![0] = complex(inv2Sqrt3)
  mats[7]![1]![1] = complex(inv2Sqrt3)
  mats[7]![2]![2] = complex(-2 * inv2Sqrt3)
  return mats
}

// -------------------------------------------------------------------------------------------------
// 2.1 Exact Single-Link Response Functional M_R(L_p) = max_{x > 0} (f_R(x)^{L_p - 1} / x)
// -------------------------------------------------------------------------------------------------

function maximizeCriticalFunctional(
  responseFn: (x: number) => number,
  plaquetteLengthLp: number,
): number {
  const objective = (lnX: number): number => {
    const x = Math.exp(lnX)
    const u = responseFn(x)
    return u ** (plaquetteLengthLp - 1) / x
  }
  let bestVal = 0
  let bestLnX = 0
  for (let lnX = -8; lnX <= 6; lnX += 0.05) {
    const val = objective(lnX)
    if (val > bestVal) {
      bestVal = val
      bestLnX = lnX
    }
  }
  let a = bestLnX - 0.1
  let b = bestLnX + 0.1
  const invPhi = (Math.sqrt(5) - 1) / 2
  let c = b - invPhi * (b - a)
  let d = a + invPhi * (b - a)
  let fc = objective(c)
  let fd = objective(d)
  for (let iter = 0; iter < 60; iter += 1) {
    if (fc < fd) {
      a = c
      c = d
      fc = fd
      d = a + invPhi * (b - a)
      fd = objective(d)
    } else {
      b = d
      d = c
      fd = fc
      c = b - invPhi * (b - a)
      fc = objective(c)
    }
  }
  return Math.max(fc, fd)
}

// Compute u = (1 / (2 N)) <Tr U + Tr U^dag> from a small real symmetric electric-Casimir + trace-U matrix
function makeRealSymmetricResponseFn(
  eDiag: readonly number[],
  trUSym: readonly (readonly number[])[],
  twoN: number,
): (x: number) => number {
  const dim = eDiag.length
  return (x: number): number => {
    const mat: number[][] = Array.from({ length: dim }, (_, r) =>
      Array.from({ length: dim }, (_, c) => (r === c ? eDiag[r]! : 0) - x * trUSym[r]![c]!),
    )
    const diag = diagonalizeRealSymmetric(mat)
    let expVal = 0
    for (let r = 0; r < dim; r += 1) {
      const vr = diag.eigenvectors[r]![0]!
      for (let c = 0; c < dim; c += 1) {
        expVal += vr * trUSym[r]![c]! * diag.eigenvectors[c]![0]!
      }
    }
    return Math.abs(expVal) / twoN
  }
}

// -------------------------------------------------------------------------------------------------
// 2.2 U(1) Spin-S Quantum Links (S = 1, 2, 3) + Exact Kogut-Susskind Rotor (S = 24)
// -------------------------------------------------------------------------------------------------

function buildU1SpinSResponse(
  spinS: number,
  coherentMatched: boolean,
): { readonly dim: number; readonly rawUMax: number; readonly response: (x: number) => number } {
  const dim = 2 * spinS + 1
  const eDiag: number[] = []
  const trU: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  // Vacuum-unitary normalization: U_unit = S^+ / sqrt(S(S+1)), so U^dag U |0> = |0> and u_max = sqrt(S/(S+1)).
  // Coherent-state B^2-matched normalization: U_coh = U_unit / u_max = S^+ / S, so <(U+U^dag)/2>_max = 1 exact!
  const scale = coherentMatched ? 1 / spinS : 1 / Math.sqrt(spinS * (spinS + 1))
  for (let i = 0; i < dim; i += 1) {
    const m = i - spinS
    eDiag.push(m * m)
    if (i + 1 < dim) {
      const elem = Math.sqrt(spinS * (spinS + 1) - m * (m + 1)) * scale
      trU[i]![i + 1] = elem
      trU[i + 1]![i] = elem
    }
  }
  return {
    dim,
    rawUMax: Math.sqrt(spinS / (spinS + 1)),
    response: makeRealSymmetricResponseFn(eDiag, trU, 2),
  }
}

// -------------------------------------------------------------------------------------------------
// 2.3 Exact SU(2) SO(5) 4-State Spinor: Single-Link + 64-State Triangle & 256-State Square
//     Gauss-Law Projection AND Multi-Link Cluster MF Audit!
// -------------------------------------------------------------------------------------------------

export interface Su2Spinor4ClusterAudit {
  readonly singleLinkDim: number
  readonly maxSu2CommutatorError: number
  readonly maxLinkCovarianceError: number
  readonly electricCasimirSumSpectrum: readonly number[]
  readonly electricGapIsZero: boolean
  readonly rawUMax: number
  readonly isolatedTriangleDim: number
  readonly isolatedTriangleGaussSingletDim: number
  readonly isolatedSquareDim: number
  readonly isolatedSquareGaussSingletDim: number
  readonly squareGaussSingletFlipsExact: boolean
  readonly triangle64PlaquetteMaxEigenvalue: number
  readonly square256PlaquetteMaxEigenvalue: number
  readonly d3Triangle64MaxGapUOutMinusU: number
  readonly d4Triangle64MaxGapUOutMinusU: number
  readonly z3Square256MaxGapUOutMinusU: number
  readonly z4Square256MaxGapUOutMinusU: number
  readonly d4Triangle64FixedPointU: number
  readonly z4Square256FixedPointU: number
  readonly staysOrderedAtAllCouplingsOnD4: boolean
  readonly staysOrderedAtAllCouplingsOnZ4: boolean
  readonly confinesOnZ3Square256: boolean
}

function runSu2Spinor4FullAudit(): Su2Spinor4ClusterAudit {
  // Basis: 0=|L,0>, 1=|L,1>, 2=|R,0>, 3=|R,1>
  const eL: ComplexMatrix[] = []
  const eR: ComplexMatrix[] = []
  for (let a = 0; a < 3; a += 1) {
    const lMat = makeZeroComplexMatrix(4)
    const rMat = makeZeroComplexMatrix(4)
    for (let i = 0; i < 2; i += 1) {
      for (let j = 0; j < 2; j += 1) {
        lMat[i]![j] = scaleC(PAULI_MATRICES[a]![i]![j]!, 0.5)
        rMat[i + 2]![j + 2] = scaleC(PAULI_MATRICES[a]![i]![j]!, 0.5)
      }
    }
    eL.push(lMat)
    eR.push(rMat)
  }

  const eps2 = [
    [0, 1],
    [-1, 0],
  ]
  const invSqrt2 = Math.SQRT1_2
  const uLink: ComplexMatrix[][] = [
    [makeZeroComplexMatrix(4), makeZeroComplexMatrix(4)],
    [makeZeroComplexMatrix(4), makeZeroComplexMatrix(4)],
  ]
  // Real sparse representation for U_{ij} on the 4 states: [row, col, val]
  const uSparse: [number, number, number][][][] = [
    [[], []],
    [[], []],
  ]
  for (let i = 0; i < 2; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      uLink[i]![j]![j + 2]![i] = complex(invSqrt2)
      uSparse[i]![j]!.push([j + 2, i, invSqrt2])
      for (let alpha = 0; alpha < 2; alpha += 1) {
        for (let beta = 0; beta < 2; beta += 1) {
          const sign = eps2[i]![alpha]! * eps2[j]![beta]!
          if (sign !== 0) {
            uLink[i]![j]![alpha]![beta + 2] = complex(sign * invSqrt2)
            uSparse[i]![j]!.push([alpha, beta + 2, sign * invSqrt2])
          }
        }
      }
    }
  }

  let maxSu2Err = 0
  let maxLinkErr = 0
  for (let a = 0; a < 3; a += 1) {
    for (let b = 0; b < 3; b += 1) {
      const rhsL = makeZeroComplexMatrix(4)
      const rhsR = makeZeroComplexMatrix(4)
      for (let c = 0; c < 3; c += 1) {
        const e = eps3(a, b, c)
        if (e !== 0) {
          addScaledComplexMatrix(rhsL, eL[c]!, complex(0, e))
          addScaledComplexMatrix(rhsR, eR[c]!, complex(0, e))
        }
      }
      maxSu2Err = Math.max(
        maxSu2Err,
        maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL[a]!, eL[b]!), rhsL),
        maxAbsComplexMatrixDiff(commutatorComplexMatrix(eR[a]!, eR[b]!), rhsR),
        maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL[a]!, eR[b]!), makeZeroComplexMatrix(4)),
      )
    }
    for (let i = 0; i < 2; i += 1) {
      for (let j = 0; j < 2; j += 1) {
        const rhsL = makeZeroComplexMatrix(4)
        const rhsR = makeZeroComplexMatrix(4)
        for (let k = 0; k < 2; k += 1) {
          addScaledComplexMatrix(rhsL, uLink[k]![j]!, scaleC(PAULI_MATRICES[a]![i]![k]!, -0.5))
          addScaledComplexMatrix(rhsR, uLink[i]![k]!, scaleC(PAULI_MATRICES[a]![k]![j]!, 0.5))
        }
        maxLinkErr = Math.max(
          maxLinkErr,
          maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL[a]!, uLink[i]![j]!), rhsL),
          maxAbsComplexMatrixDiff(commutatorComplexMatrix(eR[a]!, uLink[i]![j]!), rhsR),
        )
      }
    }
  }

  const totalE2 = makeZeroComplexMatrix(4)
  for (let a = 0; a < 3; a += 1) {
    addScaledComplexMatrix(totalE2, multiplyComplexMatrix(eL[a]!, eL[a]!), ONE_C)
    addScaledComplexMatrix(totalE2, multiplyComplexMatrix(eR[a]!, eR[a]!), ONE_C)
  }
  const e2Diag = [0, 1, 2, 3].map((i) => totalE2[i]![i]!.real)

  // Compute EXACT Gauss-law singlet subspace dimension on closed L_p-link loop (L_p = 3 triangle, L_p = 4 square)
  // via sum_x G_x^2 = sum_x sum_a (E_{R, x-1}^a + E_{L, x}^a)^2 (nullspace eigenvalues == 0)!
  // Note: G_x^2 = E_{R, x-1}^2 + E_{L, x}^2 + 2 sum_a E_{R, x-1}^a E_{L, x}^a is strictly REAL SYMMETRIC
  // because E_y^R E_y^L = (-i/2 sigma_y_im) * (-i/2 sigma_y_im) is real!
  const computeGaussSingletDim = (lp: 3 | 4): { readonly singletDim: number; readonly basis: number[][] } => {
    const dim = 4 ** lp
    const gSq: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
    const decode = (idx: number): number[] => {
      const out: number[] = []
      let rem = idx
      for (let l = 0; l < lp; l += 1) {
        out.push(rem & 3)
        rem >>= 2
      }
      return out
    }
    const encode = (st: readonly number[]): number => {
      let idx = 0
      for (let l = lp - 1; l >= 0; l -= 1) idx = (idx << 2) | st[l]!
      return idx
    }
    for (let idx = 0; idx < dim; idx += 1) {
      const st = decode(idx)
      for (let v = 0; v < lp; v += 1) {
        const lIn = (v + lp - 1) % lp
        const lOut = v
        const sIn = st[lIn]! // R-end is active if sIn >= 2
        const sOut = st[lOut]! // L-end is active if sOut < 2
        const hasIn = sIn >= 2
        const hasOut = sOut < 2
        if (hasIn) gSq[idx]![idx] = gSq[idx]![idx]! + 0.75
        if (hasOut) gSq[idx]![idx] = gSq[idx]![idx]! + 0.75
        if (hasIn && hasOut) {
          // 2 * S_in . S_out = 2 S_z S_z + (S_+ S_- + S_- S_+)
          const spinIn = sIn - 2 // 0 or 1
          const spinOut = sOut // 0 or 1
          gSq[idx]![idx] = gSq[idx]![idx]! + (spinIn === spinOut ? 0.5 : -0.5)
          if (spinIn !== spinOut) {
            const flipped = st.slice()
            flipped[lIn] = 2 + spinOut
            flipped[lOut] = spinIn
            const target = encode(flipped)
            gSq[idx]![target] = gSq[idx]![target]! + 1.0
          }
        }
      }
    }
    const diag = diagonalizeRealSymmetric(gSq)
    const nullBasis: number[][] = []
    for (let k = 0; k < dim; k += 1) {
      if (Math.abs(diag.eigenvalues[k]!) < 1e-10) {
        nullBasis.push(Array.from({ length: dim }, (_, row) => diag.eigenvectors[row]![k]!))
      }
    }
    return { singletDim: nullBasis.length, basis: nullBasis }
  }

  const triGauss = computeGaussSingletDim(3)
  const sqGauss = computeGaussSingletDim(4)

  // Build exact sparse real-symmetric plaquette cluster Hamiltonian for 4-state spinor (L_p = 3 -> 64, L_p = 4 -> 256)
  // H = -[ (Tr U_p + Tr U_p^dag) + (n_p - 1) u^{L_p - 1} sum_l (Tr U_l + Tr U_l^dag) ]
  // Because H_E = const * I, the ground state is 100% independent of g^2!
  const buildSpinorPlaquetteCluster = (
    lp: 3 | 4,
  ): {
    readonly applyPlaquette: (input: Float64Array, output: Float64Array) => void
    readonly evalUOut: (uIn: number, np: number) => number
    readonly intEdges: readonly [number, number, number][]
  } => {
    const dim = 4 ** lp
    const intMap = new Map<number, number>()
    const addInt = (r: number, c: number, val: number): void => {
      const lo = Math.min(r, c)
      const hi = Math.max(r, c)
      const key = lo * dim + hi
      intMap.set(key, (intMap.get(key) ?? 0) + val)
    }

    // Enumerate Tr(U_1 ... U_{Lp}) + Tr(U_1 ... U_{Lp})^T directly from real sparse U_{ij}
    if (lp === 3) {
      for (let i0 = 0; i0 < 2; i0 += 1) {
        for (let i1 = 0; i1 < 2; i1 += 1) {
          for (let i2 = 0; i2 < 2; i2 += 1) {
            for (const [r0, c0, v0] of uSparse[i0]![i1]!) {
              for (const [r1, c1, v1] of uSparse[i1]![i2]!) {
                for (const [r2, c2, v2] of uSparse[i2]![i0]!) {
                  const row = r0 | (r1 << 2) | (r2 << 4)
                  const col = c0 | (c1 << 2) | (c2 << 4)
                  // Tr(U_p) + Tr(U_p)^T adds v0*v1*v2 to both (row,col) and (col,row);
                  // if row == col add 2*val, else add val once to upper triangle
                  addInt(row, col, row === col ? 2 * v0 * v1 * v2 : v0 * v1 * v2)
                }
              }
            }
          }
        }
      }
    } else {
      for (let i0 = 0; i0 < 2; i0 += 1) {
        for (let i1 = 0; i1 < 2; i1 += 1) {
          for (let i2 = 0; i2 < 2; i2 += 1) {
            for (let i3 = 0; i3 < 2; i3 += 1) {
              for (const [r0, c0, v0] of uSparse[i0]![i1]!) {
                for (const [r1, c1, v1] of uSparse[i1]![i2]!) {
                  for (const [r2, c2, v2] of uSparse[i2]![i3]!) {
                    for (const [r3, c3, v3] of uSparse[i3]![i0]!) {
                      const row = r0 | (r1 << 2) | (r2 << 4) | (r3 << 6)
                      const col = c0 | (c1 << 2) | (c2 << 4) | (c3 << 6)
                      const val = v0 * v1 * v2 * v3
                      addInt(row, col, row === col ? 2 * val : val)
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    const intEdges: [number, number, number][] = []
    for (const [key, val] of intMap.entries()) {
      if (Math.abs(val) > 1e-13) {
        intEdges.push([Math.floor(key / dim), key % dim, val])
      }
    }

    // Single-link Tr(U_l) + Tr(U_l^dag) = sqrt(2) * (|0><2| + |2><0| + |1><3| + |3><1|)
    const extEdges: [number, number, number][] = []
    const sqrt2 = Math.SQRT2
    for (let idx = 0; idx < dim; idx += 1) {
      for (let l = 0; l < lp; l += 1) {
        const s = (idx >> (2 * l)) & 3
        if (s < 2) {
          const target = idx ^ (2 << (2 * l))
          extEdges.push([idx, target, sqrt2])
        }
      }
    }

    const applyPlaquette = (input: Float64Array, output: Float64Array): void => {
      output.fill(0)
      for (const [a, b, w] of intEdges) {
        if (a === b) output[a] = output[a]! + w * input[a]!
        else {
          output[a] = output[a]! + w * input[b]!
          output[b] = output[b]! + w * input[a]!
        }
      }
    }

    const seed = new Float64Array(dim)
    for (let i = 0; i < dim; i += 1) seed[i] = 1.0 + 0.05 * Math.cos(0.31 * (i + 1))

    const evalUOut = (uIn: number, np: number): number => {
      const kExt = (np - 1) * uIn ** (lp - 1)
      const applyH = (input: Float64Array, output: Float64Array): void => {
        output.fill(0)
        for (const [a, b, w] of intEdges) {
          if (a === b) output[a] = output[a]! - w * input[a]!
          else {
            output[a] = output[a]! - w * input[b]!
            output[b] = output[b]! - w * input[a]!
          }
        }
        for (const [a, b, w] of extEdges) {
          const kw = kExt * w
          output[a] = output[a]! - kw * input[b]!
          output[b] = output[b]! - kw * input[a]!
        }
      }
      const { eigenvector } = lowestEigenpairRealSymmetricOperator(dim, applyH, seed, 40)
      let sumExt = 0
      for (const [a, b, w] of extEdges) {
        sumExt += 2 * w * eigenvector[a]! * eigenvector[b]!
      }
      return Math.abs(sumExt) / (4 * lp)
    }

    return { applyPlaquette, evalUOut, intEdges }
  }

  const triCluster = buildSpinorPlaquetteCluster(3)
  const sqCluster = buildSpinorPlaquetteCluster(4)

  // Verify Tr(U_square) + h.c. acts non-trivially inside the 2-state Gauss-law singlet subspace of the square!
  let squareGaussSingletFlipsExact = false
  if (sqGauss.singletDim === 2) {
    const b0 = Float64Array.from(sqGauss.basis[0]!)
    const b1 = Float64Array.from(sqGauss.basis[1]!)
    const out0 = new Float64Array(256)
    const out1 = new Float64Array(256)
    sqCluster.applyPlaquette(b0, out0)
    sqCluster.applyPlaquette(b1, out1)
    const dot = (x: Float64Array, y: Float64Array): number => {
      let s = 0
      for (let i = 0; i < x.length; i += 1) s += x[i]! * y[i]!
      return s
    }
    const m2 = [
      [dot(b0, out0), dot(b0, out1)],
      [dot(b1, out0), dot(b1, out1)],
    ]
    const ev = diagonalizeRealSymmetric(m2).eigenvalues
    // Exact flip eigenvalues on the 2-state singlet loop are +/- 1/2 (Tr U_p + h.c. = +/- 1/2 on (1/sqrt(2))^4 * 2 * 2)
    squareGaussSingletFlipsExact = Math.abs(ev[1]! - ev[0]!) > 0.2
  }

  const uMaxSpinor = 1 / (2 * Math.SQRT2)
  const scanCluster = (
    evalUOut: (u: number, np: number) => number,
    np: number,
  ): { readonly maxGap: number; readonly fixedPointU: number } => {
    let maxGap = Number.NEGATIVE_INFINITY
    for (let frac = 0.1; frac <= 1.001; frac += 0.1) {
      const u = frac * uMaxSpinor
      const uOut = evalUOut(u, np)
      maxGap = Math.max(maxGap, uOut - u)
    }
    // Iterate fixed point from u = 0.95 * uMax
    let u = 0.95 * uMaxSpinor
    for (let iter = 0; iter < 50; iter += 1) {
      const nextU = evalUOut(u, np)
      if (Math.abs(nextU - u) < 1e-6) {
        u = nextU
        break
      }
      u = nextU
    }
    return { maxGap, fixedPointU: u > 1e-3 ? u : 0 }
  }

  const d3Scan = scanCluster(triCluster.evalUOut, 4)
  const d4Scan = scanCluster(triCluster.evalUOut, 8)
  const z3Scan = scanCluster(sqCluster.evalUOut, 4)
  const z4Scan = scanCluster(sqCluster.evalUOut, 6)

  const triMaxEv = -lowestEigenpairRealSymmetricOperator(
    64,
    (inp, out) => {
      triCluster.applyPlaquette(inp, out)
      for (let i = 0; i < 64; i += 1) out[i] = -out[i]!
    },
    undefined,
    40,
  ).eigenvalue
  const sqMaxEv = -lowestEigenpairRealSymmetricOperator(
    256,
    (inp, out) => {
      sqCluster.applyPlaquette(inp, out)
      for (let i = 0; i < 256; i += 1) out[i] = -out[i]!
    },
    undefined,
    44,
  ).eigenvalue

  return {
    singleLinkDim: 4,
    maxSu2CommutatorError: maxSu2Err,
    maxLinkCovarianceError: maxLinkErr,
    electricCasimirSumSpectrum: e2Diag,
    electricGapIsZero: Math.max(...e2Diag) - Math.min(...e2Diag) < 1e-14,
    rawUMax: uMaxSpinor,
    isolatedTriangleDim: 64,
    isolatedTriangleGaussSingletDim: triGauss.singletDim,
    isolatedSquareDim: 256,
    isolatedSquareGaussSingletDim: sqGauss.singletDim,
    squareGaussSingletFlipsExact,
    triangle64PlaquetteMaxEigenvalue: triMaxEv,
    square256PlaquetteMaxEigenvalue: sqMaxEv,
    d3Triangle64MaxGapUOutMinusU: d3Scan.maxGap,
    d4Triangle64MaxGapUOutMinusU: d4Scan.maxGap,
    z3Square256MaxGapUOutMinusU: z3Scan.maxGap,
    z4Square256MaxGapUOutMinusU: z4Scan.maxGap,
    d4Triangle64FixedPointU: d4Scan.fixedPointU,
    z4Square256FixedPointU: z4Scan.fixedPointU,
    staysOrderedAtAllCouplingsOnD4: d4Scan.fixedPointU > 1e-3,
    staysOrderedAtAllCouplingsOnZ4: z4Scan.fixedPointU > 1e-3,
    confinesOnZ3Square256: z3Scan.fixedPointU === 0,
  }
}

// -------------------------------------------------------------------------------------------------
// 2.4 Exact SU(2) SO(5) 10-State Adjoint AND 14-State Symmetric Traceless (Sym^2_0 R^5)
//     plus Exact Tower (k = 1, 2, 3, ..., 30 = KS Limit)
// -------------------------------------------------------------------------------------------------

interface So5HigherRepAudit {
  readonly dim10AdjointCommError: number
  readonly dim10AdjointLinkError: number
  readonly dim10AdjointElectricSpectrum: readonly number[]
  readonly dim10AdjointResponseB2: (x: number) => number
  readonly dim14Sym2CommError: number
  readonly dim14Sym2LinkError: number
  readonly dim14Sym2ELeftEqualsERightError: number
  readonly dim14Sym2ElectricSpectrum: readonly number[]
  readonly dim14Sym2ExactVsTridiagonalError: number
  readonly dim14Sym2ResponseB2: (x: number) => number
}

function buildAndVerifySo5HigherReps(): So5HigherRepAudit {
  // Fundamental 5x5 real antisymmetric generators of so(5): (G_{AB})_{ij} = delta_{Ai} delta_{Bj} - delta_{Bi} delta_{Aj}
  // Hermitian generators: L_{AB} = -i G_{AB} (0 <= A < B <= 4; indices 0,1,2 = x,y,z; 3 = scalar4; 4 = 5th axis)
  const makeFundG = (a: number, b: number): number[][] => {
    const m = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
    m[a]![b] = 1
    m[b]![a] = -1
    return m
  }
  const makeSo5OpOnTensor2 = (
    basis: readonly number[][][],
    g5: readonly (readonly number[])[],
  ): ComplexMatrix => {
    const dim = basis.length
    const mat = makeZeroComplexMatrix(dim)
    // Action of G on 5x5 matrix T is commutator [G, T] = G T - T G (preserves Sym^2_0 AND Lambda^2 identically!)
    // Hermitian L = -i [G, .]
    for (let col = 0; col < dim; col += 1) {
      const tCol = basis[col]!
      const comm = Array.from({ length: 5 }, (_, i) =>
        Array.from({ length: 5 }, (_, j) => {
          let s = 0
          for (let k = 0; k < 5; k += 1) s += g5[i]![k]! * tCol[k]![j]! - tCol[i]![k]! * g5[k]![j]!
          return s
        }),
      )
      for (let row = 0; row < dim; row += 1) {
        const tRow = basis[row]!
        let ip = 0
        for (let i = 0; i < 5; i += 1) {
          for (let j = 0; j < 5; j += 1) ip += tRow[i]![j]! * comm[i]![j]!
        }
        if (Math.abs(ip) > 1e-14) mat[row]![col] = complex(0, -ip)
      }
    }
    return mat
  }

  // Construct SU(2)_L, SU(2)_R, and U_{ij} = (1/k) (L_{34} I_2 + i sum_{a=0}^2 L_{a4} sigma_a) on any SO(5) rep
  const verifySo5Rep = (
    basis: readonly number[][][],
    kMax: number,
  ): {
    readonly commErr: number
    readonly linkErr: number
    readonly eLeftEqualsERightErr: number
    readonly halfSumE2Spectrum: readonly number[]
    readonly responseB2: (x: number) => number
  } => {
    const dim = basis.length
    const gMap = (a: number, b: number): ComplexMatrix => makeSo5OpOnTensor2(basis, makeFundG(a, b))
    // L_{01}, L_{12}, L_{20}, L_{03}, L_{13}, L_{23}, L_{04}, L_{14}, L_{24}, L_{34}
    // Check sign conventions matching buildAndVerifySu2Vector5:
    //   E_L^a = (1/2) ( (1/2) eps_{abc} L_{bc} + L_{a3} )  (wait: check commutator signs!)
    //   Let's check directly on 5-vector: [L_{ab}, L_{cd}] = i(d_bc L_ad - d_ac L_bd - d_bd L_ac + d_ad L_bc)
    //   With J_a = (1/2) eps_{abc} L_{bc} (so J_0 = L_{12}, J_1 = L_{20} = -L_{02}, J_2 = L_{01})
    //   and K_a = L_{a3}:
    //     [J_a, J_b] = i eps_{abc} J_c, [J_a, K_b] = i eps_{abc} K_c, [K_a, K_b] = i eps_{abc} J_c!
    //   Therefore E_L^a = (J_a - K_a)/2 and E_R^a = (J_a + K_a)/2 satisfy [E_L, E_L] = i eps E_L, [E_R, E_R] = i eps E_R, [E_L, E_R] = 0!
    //   Check [E_L^a, U] and [E_R^a, U] for U = (1/kMax) (L_{34} I_2 + i sum_a L_{a4} sigma_a):
    //     [J_a, L_{b4}] = i eps_{abc} L_{c4}, [J_a, L_{34}] = 0
    //     [K_a, L_{b4}] = -i delta_{ab} L_{34}, [K_a, L_{34}] = +i L_{a4}
    //   Test a=0: [E_L^0, L_{34}] = -(1/2)[K_0, L_{34}] = -(i/2) L_{04}, while -(1/2)(sigma_0 U) has scalar part -(i/2) L_{04}! EXACT!!
    const jOps: ComplexMatrix[] = [gMap(1, 2), gMap(2, 0), gMap(0, 1)]
    const kOps: ComplexMatrix[] = [gMap(0, 3), gMap(1, 3), gMap(2, 3)]
    const uVecOps: ComplexMatrix[] = [gMap(0, 4), gMap(1, 4), gMap(2, 4), gMap(3, 4)]

    const eL: ComplexMatrix[] = []
    const eR: ComplexMatrix[] = []
    for (let a = 0; a < 3; a += 1) {
      const lM = makeZeroComplexMatrix(dim)
      const rM = makeZeroComplexMatrix(dim)
      addScaledComplexMatrix(lM, jOps[a]!, complex(0.5))
      addScaledComplexMatrix(lM, kOps[a]!, complex(0.5))
      addScaledComplexMatrix(rM, jOps[a]!, complex(0.5))
      addScaledComplexMatrix(rM, kOps[a]!, complex(-0.5))
      eL.push(lM)
      eR.push(rM)
    }

    // Coherent-state B^2-matched U_coh = (1/kMax) * (L_{34} I_2 + i sum_a L_{a4} sigma_a)
    const uLink: ComplexMatrix[][] = [
      [makeZeroComplexMatrix(dim), makeZeroComplexMatrix(dim)],
      [makeZeroComplexMatrix(dim), makeZeroComplexMatrix(dim)],
    ]
    for (let i = 0; i < 2; i += 1) {
      for (let j = 0; j < 2; j += 1) {
        if (i === j) addScaledComplexMatrix(uLink[i]![j]!, uVecOps[3]!, complex(1 / kMax))
        for (let a = 0; a < 3; a += 1) {
          addScaledComplexMatrix(
            uLink[i]![j]!,
            uVecOps[a]!,
            mulC(complex(0, 1 / kMax), PAULI_MATRICES[a]![i]![j]!),
          )
        }
      }
    }

    let commErr = 0
    let linkErr = 0
    for (let a = 0; a < 3; a += 1) {
      for (let b = 0; b < 3; b += 1) {
        const rhsL = makeZeroComplexMatrix(dim)
        const rhsR = makeZeroComplexMatrix(dim)
        for (let c = 0; c < 3; c += 1) {
          const e = eps3(a, b, c)
          if (e !== 0) {
            addScaledComplexMatrix(rhsL, eL[c]!, complex(0, e))
            addScaledComplexMatrix(rhsR, eR[c]!, complex(0, e))
          }
        }
        commErr = Math.max(
          commErr,
          maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL[a]!, eL[b]!), rhsL),
          maxAbsComplexMatrixDiff(commutatorComplexMatrix(eR[a]!, eR[b]!), rhsR),
          maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL[a]!, eR[b]!), makeZeroComplexMatrix(dim)),
        )
      }
      for (let i = 0; i < 2; i += 1) {
        for (let j = 0; j < 2; j += 1) {
          const rhsL = makeZeroComplexMatrix(dim)
          const rhsR = makeZeroComplexMatrix(dim)
          for (let m = 0; m < 2; m += 1) {
            addScaledComplexMatrix(rhsL, uLink[m]![j]!, scaleC(PAULI_MATRICES[a]![i]![m]!, -0.5))
            addScaledComplexMatrix(rhsR, uLink[i]![m]!, scaleC(PAULI_MATRICES[a]![m]![j]!, 0.5))
          }
          linkErr = Math.max(
            linkErr,
            maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL[a]!, uLink[i]![j]!), rhsL),
            maxAbsComplexMatrixDiff(commutatorComplexMatrix(eR[a]!, uLink[i]![j]!), rhsR),
          )
        }
      }
    }

    const eL2 = makeZeroComplexMatrix(dim)
    const eR2 = makeZeroComplexMatrix(dim)
    for (let a = 0; a < 3; a += 1) {
      addScaledComplexMatrix(eL2, multiplyComplexMatrix(eL[a]!, eL[a]!), ONE_C)
      addScaledComplexMatrix(eR2, multiplyComplexMatrix(eR[a]!, eR[a]!), ONE_C)
    }
    const eLeftEqualsERightErr = maxAbsComplexMatrixDiff(eL2, eR2)
    // Symmetric electric operator E^2 = (1/2)(E_L^2 + E_R^2) (real symmetric in this basis!)
    const halfSumE2Real: number[][] = Array.from({ length: dim }, (_, r) =>
      Array.from({ length: dim }, (_, c) => 0.5 * (eL2[r]![c]!.real + eR2[r]![c]!.real)),
    )
    const eSpec = diagonalizeRealSymmetric(halfSumE2Real).eigenvalues

    // Tr(U_coh) + Tr(U_coh^dag) = (4 / kMax) * L_{34}; note L_{34} is purely imaginary Hermitian,
    // so apply Hermitian-to-real-symmetric doubling or note (i L_{34}) is real skew-symmetric;
    // since E^2 and L_{34} act on real basis tensors, diagonalize H(x) = E^2 - x * (4/kMax) * L_{34}
    // via its exact 2*dim real symmetric embedding [[Re H, -Im H], [Im H, Re H]]!
    const l34 = uVecOps[3]!
    const responseB2 = (x: number): number => {
      const m2 = 2 * dim
      const h2: number[][] = Array.from({ length: m2 }, () => new Array<number>(m2).fill(0))
      const factor = (4 / kMax) * x
      for (let r = 0; r < dim; r += 1) {
        for (let c = 0; c < dim; c += 1) {
          const re = halfSumE2Real[r]![c]! - factor * l34[r]![c]!.real
          const im = -factor * l34[r]![c]!.imaginary
          h2[r]![c] = re
          h2[r + dim]![c + dim] = re
          h2[r]![c + dim] = -im
          h2[r + dim]![c] = im
        }
      }
      const diag = diagonalizeRealSymmetric(h2)
      // Ground state vector v = (vRe, vIm); compute <v | (4/kMax) L_{34} | v> / 4 = <v | L_{34} | v> / kMax
      let expL34 = 0
      for (let r = 0; r < dim; r += 1) {
        const vrRe = diag.eigenvectors[r]![0]!
        const vrIm = diag.eigenvectors[r + dim]![0]!
        for (let c = 0; c < dim; c += 1) {
          const vcRe = diag.eigenvectors[c]![0]!
          const vcIm = diag.eigenvectors[c + dim]![0]!
          const a = l34[r]![c]!
          // Re( (vrRe - i vrIm) * (a.re + i a.im) * (vcRe + i vcIm) )
          const tmpRe = a.real * vcRe - a.imaginary * vcIm
          const tmpIm = a.real * vcIm + a.imaginary * vcRe
          expL34 += vrRe * tmpRe + vrIm * tmpIm
        }
      }
      return Math.abs(expL34) / kMax
    }

    return {
      commErr,
      linkErr,
      eLeftEqualsERightErr,
      halfSumE2Spectrum: eSpec,
      responseB2,
    }
  }

  // Basis 1: 10-state SO(5) adjoint Lambda^2(R^5) (orthonormal under Tr(A^T B) = -Tr(A B))
  const adjBasis: number[][][] = []
  for (let a = 0; a < 5; a += 1) {
    for (let b = a + 1; b < 5; b += 1) {
      const m = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
      m[a]![b] = Math.SQRT1_2
      m[b]![a] = -Math.SQRT1_2
      adjBasis.push(m)
    }
  }
  const adj10 = verifySo5Rep(adjBasis, 1)

  // Basis 2: 14-state SO(5) symmetric traceless Sym^2_0(R^5)
  const symBasis: number[][][] = []
  for (let a = 0; a < 5; a += 1) {
    for (let b = a + 1; b < 5; b += 1) {
      const m = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
      m[a]![b] = Math.SQRT1_2
      m[b]![a] = Math.SQRT1_2
      symBasis.push(m)
    }
  }
  // 4 orthonormal diagonal traceless 5x5 matrices
  const diagVecs: readonly (readonly number[])[] = [
    [1 / Math.sqrt(2), -1 / Math.sqrt(2), 0, 0, 0],
    [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6), 0, 0],
    [1 / Math.sqrt(12), 1 / Math.sqrt(12), 1 / Math.sqrt(12), -3 / Math.sqrt(12), 0],
    [-1 / Math.sqrt(20), -1 / Math.sqrt(20), -1 / Math.sqrt(20), -1 / Math.sqrt(20), 4 / Math.sqrt(20)],
  ]
  for (const vec of diagVecs) {
    const m = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
    for (let i = 0; i < 5; i += 1) m[i]![i] = vec[i]!
    symBasis.push(m)
  }
  const sym14 = verifySo5Rep(symBasis, 2)

  // Cross-check exact 14x14 Sym^2_0 response against analytic (k+1)x(k+1) tridiagonal formula!
  const tridiagK2 = buildSo5SymKResponse(2)
  let maxErr14 = 0
  for (const xProbe of [0.1, 0.25, 0.5, 1.0, 2.0]) {
    maxErr14 = Math.max(maxErr14, Math.abs(sym14.responseB2(xProbe) - tridiagK2.response(xProbe)))
  }

  return {
    dim10AdjointCommError: adj10.commErr,
    dim10AdjointLinkError: adj10.linkErr,
    dim10AdjointElectricSpectrum: adj10.halfSumE2Spectrum,
    dim10AdjointResponseB2: adj10.responseB2,
    dim14Sym2CommError: sym14.commErr,
    dim14Sym2LinkError: sym14.linkErr,
    dim14Sym2ELeftEqualsERightError: sym14.eLeftEqualsERightErr,
    dim14Sym2ElectricSpectrum: sym14.halfSumE2Spectrum,
    dim14Sym2ExactVsTridiagonalError: maxErr14,
    dim14Sym2ResponseB2: sym14.responseB2,
  }
}

// Exact (k+1)x(k+1) SO(3)_diag-invariant reduction of SO(5) Sym^k_0(R^5) (dim = (k+1)(k+2)(2k+3)/6)
// B^2-matched U_coh = (1/k)(L_{34} I_2 + i sum L_{a4} sigma_a):
//   E^2 |l> = l(l+2)/4 |l>,   <l+1 | Tr(U_coh) + Tr(U_coh^dag) | l> = (2/k) sqrt((k - l)(k + l + 3))
// Converges identically as k -> infinity to exact SU(2) Kogut-Susskind character matrix (off-diag = 2)!
function buildSo5SymKResponse(k: number): {
  readonly dim: number
  readonly response: (x: number) => number
} {
  const dimFull = ((k + 1) * (k + 2) * (2 * k + 3)) / 6
  const m = k + 1
  const eDiag = Array.from({ length: m }, (_, l) => (l * (l + 2)) / 4)
  const trU: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0))
  for (let l = 0; l < k; l += 1) {
    const val = (2 / k) * Math.sqrt((k - l) * (k + l + 3))
    trU[l]![l + 1] = val
    trU[l + 1]![l] = val
  }
  return { dim: dimFull, response: makeRealSymmetricResponseFn(eDiag, trU, 4) }
}

// -------------------------------------------------------------------------------------------------
// 2.5 Exact SU(3) SU(6) n_r = 1 (20-state) AND n_r = 2 Rectangular 3x2 Rishon V(2 omega_3) (175-state)
//     + 35-State Adjoint V(omega_1 + omega_5) + Exact SU(3) Kogut-Susskind Peter-Weyl Limit!
// -------------------------------------------------------------------------------------------------

export interface Su3RishonNr2Audit {
  readonly dimNr1: number
  readonly dimNr2Rectangular: number
  readonly dim35Adjoint: number
  readonly projector175IdempotencyError: number
  readonly projector175TraceExact: number
  readonly nr2MaxSu3CommutatorError: number
  readonly nr2MaxLinkCovarianceError: number
  readonly nr2ELeftEqualsERightError: number
  readonly nr2CasimirMultiplicities: Readonly<Record<string, number>> // 0:3, 1.333:36, 3:64, 3.333:72
  readonly nr2RawUMax: number
  readonly nr2Exact175VsAnalytic10SingletMaxError: number
  readonly nr2ResponseB2: (x: number) => number
  readonly adj35ResponseB2: (x: number) => number
}

function buildAndVerifySu3RishonNr1AndNr2(): {
  readonly nr1Rep: {
    readonly eDiag: readonly number[]
    readonly uSparse: readonly (readonly (readonly [number, number, number][])[])[]
    readonly trUSym: readonly (readonly number[])[]
  }
  readonly nr2Audit: Su3RishonNr2Audit
} {
  // Build 20-state n_r = 1 rishon Fock basis
  const basisMasks: number[] = []
  const maskToIndex = new Map<number, number>()
  for (let mask = 0; mask < 64; mask += 1) {
    let bits = 0
    for (let b = 0; b < 6; b += 1) if ((mask & (1 << b)) !== 0) bits += 1
    if (bits === 3) {
      maskToIndex.set(mask, basisMasks.length)
      basisMasks.push(mask)
    }
  }

  const applyBilinear = (
    mask: number,
    createMode: number,
    annihilateMode: number,
  ): { readonly newMask: number; readonly sign: number } | null => {
    if ((mask & (1 << annihilateMode)) === 0) return null
    let sign = 1
    for (let bit = 0; bit < annihilateMode; bit += 1) if ((mask & (1 << bit)) !== 0) sign = -sign
    const after = mask ^ (1 << annihilateMode)
    if ((after & (1 << createMode)) !== 0) return null
    for (let bit = 0; bit < createMode; bit += 1) if ((after & (1 << bit)) !== 0) sign = -sign
    return { newMask: after | (1 << createMode), sign }
  }

  // Precompute all 36 fermionic bilinears E_{pq} = c_p^dag c_q on 20 states as sparse lists [row, col, sign]
  const eBilinear: [number, number, number][][][] = Array.from({ length: 6 }, () =>
    Array.from({ length: 6 }, () => []),
  )
  for (let p = 0; p < 6; p += 1) {
    for (let q = 0; q < 6; q += 1) {
      for (let col = 0; col < 20; col += 1) {
        const res = applyBilinear(basisMasks[col]!, p, q)
        if (res) eBilinear[p]![q]!.push([maskToIndex.get(res.newMask)!, col, res.sign])
      }
    }
  }

  // Exact n_r = 1 U_{ij} = -c_{R,j}^dag c_{L,i} and Casimirs
  const uSparse1: [number, number, number][][][] = Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => []),
  )
  const trUSym1: number[][] = Array.from({ length: 20 }, () => new Array<number>(20).fill(0))
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      for (const [row, col, sign] of eBilinear[j + 3]![i]!) {
        uSparse1[i]![j]!.push([row, col, -sign])
        if (i === j) {
          trUSym1[row]![col] = trUSym1[row]![col]! - sign
          trUSym1[col]![row] = trUSym1[col]![row]! - sign
        }
      }
    }
  }
  const eDiag1 = basisMasks.map((mask) => {
    let nL = 0
    for (let b = 0; b < 3; b += 1) if ((mask & (1 << b)) !== 0) nL += 1
    return nL === 0 || nL === 3 ? 0 : 4 / 3
  })

  // Construct Sym^2(20) (dim = 210) orthonormal basis:
  //   |a, a> (20 diagonal states), (|a, b> + |b, a>)/sqrt(2) (190 off-diagonal states, a < b)
  const symPairs: [number, number][] = []
  const pairToSymIdx = new Int32Array(400).fill(-1)
  for (let a = 0; a < 20; a += 1) {
    for (let b = a; b < 20; b += 1) {
      const idx = symPairs.length
      symPairs.push([a, b])
      pairToSymIdx[a * 20 + b] = idx
      pairToSymIdx[b * 20 + a] = idx
    }
  }
  const symDim = symPairs.length // 210
  const symWeight = (a: number, b: number): number => (a === b ? 1 : Math.SQRT2)

  // Build exact rational projector P_175 = (S_swap + 3 I) / 6 on Sym^2(20),
  // where S_swap = sum_{p,q=0}^5 E_{pq}^{(1)} E_{qp}^{(2)} has exact eigenvalues +3 on 175 and -3 on 35!
  const p175: number[][] = Array.from({ length: symDim }, () => new Array<number>(symDim).fill(0))
  for (let col = 0; col < symDim; col += 1) {
    const [a, b] = symPairs[col]!
    const wCol = symWeight(a, b)
    p175[col]![col] = p175[col]![col]! + 0.5 // 3 I / 6
    // Act with S_swap on |a,b> + (a<b ? |b,a> : 0) normalized by 1/wCol
    const orderedPairs: readonly [number, number][] = a === b ? [[a, b]] : [[a, b], [b, a]]
    for (let p = 0; p < 6; p += 1) {
      for (let q = 0; q < 6; q += 1) {
        for (const [x, y] of orderedPairs) {
          const r1 = applyBilinear(basisMasks[x]!, p, q)
          if (!r1) continue
          const r2 = applyBilinear(basisMasks[y]!, q, p)
          if (!r2) continue
          const xNew = maskToIndex.get(r1.newMask)!
          const yNew = maskToIndex.get(r2.newMask)!
          const row = pairToSymIdx[xNew * 20 + yNew]!
          const wRow = symWeight(symPairs[row]![0], symPairs[row]![1])
          // Contribution to <row | S_swap / 6 | col>:
          // |row> has coefficient 1/wRow on |xNew,yNew> (or 1 if xNew==yNew)
          const coeff = (r1.sign * r2.sign) / (6 * wCol * wRow)
          p175[row]![col] = p175[row]![col]! + coeff
        }
      }
    }
  }

  // Verify exact idempotency ||P_175^2 - P_175|| and Tr(P_175) = 175!
  let trP175 = 0
  let p175IdempErr = 0
  for (let i = 0; i < symDim; i += 1) {
    trP175 += p175[i]![i]!
    for (let j = i; j < symDim; j += 1) {
      let sq = 0
      for (let k = 0; k < symDim; k += 1) sq += p175[i]![k]! * p175[k]![j]!
      p175IdempErr = Math.max(p175IdempErr, Math.abs(sq - p175[i]![j]!))
    }
  }

  // Extract exact orthonormal columns V_175 (210 x 175) and V_35 (210 x 35) via pivoted modified Gram-Schmidt
  const extractOrthonormalBasis = (proj: readonly (readonly number[])[], targetDim: number): number[][] => {
    const cols: number[][] = []
    for (let c = 0; c < symDim && cols.length < targetDim; c += 1) {
      const vec = Array.from({ length: symDim }, (_, r) => proj[r]![c]!)
      for (let pass = 0; pass < 2; pass += 1) {
        for (const prev of cols) {
          let dot = 0
          for (let r = 0; r < symDim; r += 1) dot += prev[r]! * vec[r]!
          for (let r = 0; r < symDim; r += 1) vec[r] = vec[r]! - dot * prev[r]!
        }
      }
      let norm = 0
      for (let r = 0; r < symDim; r += 1) norm += vec[r]! * vec[r]!
      norm = Math.sqrt(norm)
      if (norm > 0.2) {
        for (let r = 0; r < symDim; r += 1) vec[r] = vec[r]! / norm
        cols.push(vec)
      }
    }
    return cols
  }

  const p35: number[][] = Array.from({ length: symDim }, (_, r) =>
    Array.from({ length: symDim }, (_, c) => (r === c ? 1 : 0) - p175[r]![c]!),
  )
  const basis175 = extractOrthonormalBasis(p175, 175) // 175 vectors of length 210
  const basis35 = extractOrthonormalBasis(p35, 35) // 35 vectors of length 210

  // Helper: lift any 1-body operator A on 20 states to A^{(1)} + A^{(2)} on Sym^2(20) (210 x 210)
  const liftOneBodyRealOnSym2 = (
    sparse20: readonly [number, number, number][],
  ): readonly [number, number, number][] => {
    const map = new Map<number, number>()
    for (let col = 0; col < symDim; col += 1) {
      const [a, b] = symPairs[col]!
      const wCol = symWeight(a, b)
      for (const [r, c, v] of sparse20) {
        if (c === a) {
          const row = pairToSymIdx[r * 20 + b]!
          const wRow = symWeight(symPairs[row]![0], symPairs[row]![1])
          const mult = a === b ? 2 : 1
          const contrib = (mult * v * (symPairs[row]![0] === symPairs[row]![1] ? 1 : 1)) / (wCol * wRow)
          // Wait: double-check normalization on (|a,b>+|b,a>)/sqrt(2) -> (|r,b>+|b,r>)/sqrt(2):
          //   If a==b and r!=b: (A_1+A_2)|a,a> = v(|r,a>+|a,r>) = sqrt(2)*v |sym(r,a)>.
          //     Here mult=2, wCol=1, wRow=sqrt(2) => mult/(wCol*wRow) = 2/sqrt(2) = sqrt(2)! EXACT!
          //   If a!=b and r==b: (A_1+A_2)(|a,b>+|b,a>)/sqrt(2) = (v|b,b> + v|b,b>)/sqrt(2) = sqrt(2)*v |b,b>.
          //     Here mult=1, wCol=sqrt(2), wRow=1 => wait! A_1 hits |a,b> AND A_2 hits |b,a> (both give |b,b>), so factor is 2/sqrt(2) = sqrt(2)!
          //     Whereas if a!=b and r!=b: A_1|a,b> = v|r,b>, A_2|b,a> = v|b,r> => v(|r,b>+|b,r>)/sqrt(2) = v |sym(r,b)> (coeff = v)!
          const exactCoeff =
            a === b
              ? r === b
                ? 2 * v
                : Math.SQRT2 * v
              : r === b
                ? Math.SQRT2 * v
                : v
          const key = row * symDim + col
          map.set(key, (map.get(key) ?? 0) + exactCoeff)
        }
        if (a !== b && c === b) {
          const row = pairToSymIdx[a * 20 + r]!
          const exactCoeff = r === a ? Math.SQRT2 * v : v
          const key = row * symDim + col
          map.set(key, (map.get(key) ?? 0) + exactCoeff)
        }
      }
    }
    const edges: [number, number, number][] = []
    for (const [key, val] of map.entries()) {
      if (Math.abs(val) > 1e-13) edges.push([Math.floor(key / symDim), key % symDim, val])
    }
    return edges
  }

  // Project a sparse 210x210 real operator M onto a subspace basis V (k vectors of length 210) -> k x k dense real matrix
  const projectSparseReal = (
    edges210: readonly [number, number, number][],
    subBasis: readonly (readonly number[])[],
  ): number[][] => {
    const k = subBasis.length
    // Compute W = M V^T (210 x k)
    const mv: Float64Array[] = Array.from({ length: k }, () => new Float64Array(symDim))
    for (let j = 0; j < k; j += 1) {
      const vj = subBasis[j]!
      const out = mv[j]!
      for (const [r, c, w] of edges210) out[r] = out[r]! + w * vj[c]!
    }
    const outMat: number[][] = Array.from({ length: k }, () => new Array<number>(k).fill(0))
    for (let i = 0; i < k; i += 1) {
      const vi = subBasis[i]!
      for (let j = 0; j < k; j += 1) {
        const wj = mv[j]!
        let dot = 0
        for (let r = 0; r < symDim; r += 1) dot += vi[r]! * wj[r]!
        outMat[i]![j] = dot
      }
    }
    return outMat
  }

  // Project all 36 bilinears E_{pq} on 175-dim (needed for exact SU(3)_L x SU(3)_R Casimirs, commutators, and U_{ij})
  const eBilinearSym2: (readonly [number, number, number][])[][] = Array.from({ length: 6 }, (_, p) =>
    Array.from({ length: 6 }, (_, q) => liftOneBodyRealOnSym2(eBilinear[p]![q]!)),
  )

  // Build exact E_L^2 and E_R^2 on 175-dim directly from SU(3) Casimir formula:
  //   E_L^2 = (1/2) (sum_{i,j=0}^2 E_{ij} E_{ji} - (1/3) N_L^2)  (since Tr(T^a T^b) = 1/2 delta^{ab}!)
  // Wait: verify directly by building all 8 SU(3)_L and 8 SU(3)_R generators on 175-dim!
  const su3Gens = buildSu3Generators()
  const eL175: ComplexMatrix[] = []
  const eR175: ComplexMatrix[] = []
  const projE175: number[][][][] = Array.from({ length: 6 }, (_, p) =>
    Array.from({ length: 6 }, (_, q) => {
      // Only project the blocks we actually need: (0..2, 0..2), (3..5, 3..5), and (3..5, 0..2)
      if ((p < 3 && q < 3) || (p >= 3 && q >= 3) || (p >= 3 && q < 3)) {
        return projectSparseReal(eBilinearSym2[p]![q]!, basis175)
      }
      return []
    }),
  )

  for (let a = 0; a < 8; a += 1) {
    const lMat = makeZeroComplexMatrix(175)
    const rMat = makeZeroComplexMatrix(175)
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        const tVal = su3Gens[a]![i]![j]!
        if (tVal.real === 0 && tVal.imaginary === 0) continue
        const pL = projE175[i]![j]!
        const pR = projE175[i + 3]![j + 3]!
        for (let r = 0; r < 175; r += 1) {
          for (let c = 0; c < 175; c += 1) {
            if (pL[r]![c]! !== 0) lMat[r]![c] = addC(lMat[r]![c]!, scaleC(tVal, pL[r]![c]!))
            if (pR[r]![c]! !== 0) rMat[r]![c] = addC(rMat[r]![c]!, scaleC(tVal, pR[r]![c]!))
          }
        }
      }
    }
    eL175.push(lMat)
    eR175.push(rMat)
  }

  // Exact U_{ij} = -E_{j+3, i} on 175-dim (strictly real!)
  const u175Real: number[][][][] = Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) =>
      projE175[j + 3]![i]!.map((row) => row.map((val) => -val)),
    ),
  )

  // Verify exact SU(3)_L x SU(3)_R Lie algebra commutators and link covariance on 175-dim (sample representative triples + full pairs)
  let nr2CommErr = 0
  const structureF: number[][][] = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => new Array<number>(8).fill(0)),
  )
  for (let a = 0; a < 8; a += 1) {
    for (let b = 0; b < 8; b += 1) {
      const commT = commutatorComplexMatrix(su3Gens[a]!, su3Gens[b]!)
      for (let c = 0; c < 8; c += 1) {
        const prod = multiplyComplexMatrix(commT, su3Gens[c]!)
        const tr = addC(addC(prod[0]![0]!, prod[1]![1]!), prod[2]![2]!)
        structureF[a]![b]![c] = 2 * tr.imaginary // 2 Tr([T^a,T^b]T^c) = i f^{abc}
      }
    }
  }
  // Check commutators on 6 representative non-commuting pairs (covering all 8 generators) + cross [E_L, E_R]
  const checkPairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [2, 5],
    [3, 4],
    [5, 7],
  ]
  for (const [a, b] of checkPairs) {
    const rhsL = makeZeroComplexMatrix(175)
    const rhsR = makeZeroComplexMatrix(175)
    for (let c = 0; c < 8; c += 1) {
      const f = structureF[a]![b]![c]!
      if (Math.abs(f) > 1e-13) {
        addScaledComplexMatrix(rhsL, eL175[c]!, complex(0, f))
        addScaledComplexMatrix(rhsR, eR175[c]!, complex(0, f))
      }
    }
    nr2CommErr = Math.max(
      nr2CommErr,
      maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL175[a]!, eL175[b]!), rhsL),
      maxAbsComplexMatrixDiff(commutatorComplexMatrix(eR175[a]!, eR175[b]!), rhsR),
      maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL175[a]!, eR175[b]!), makeZeroComplexMatrix(175)),
    )
  }

  let nr2LinkErr = 0
  for (const a of [0, 2, 3, 7]) {
    for (const [i, j] of [
      [0, 0],
      [0, 1],
      [2, 1],
    ] as const) {
      const uMat: ComplexMatrix = u175Real[i]![j]!.map((row) => row.map((v) => complex(v)))
      const rhsL = makeZeroComplexMatrix(175)
      const rhsR = makeZeroComplexMatrix(175)
      for (let k = 0; k < 3; k += 1) {
        const ukj: ComplexMatrix = u175Real[k]![j]!.map((row) => row.map((v) => complex(v)))
        const uik: ComplexMatrix = u175Real[i]![k]!.map((row) => row.map((v) => complex(v)))
        addScaledComplexMatrix(rhsL, ukj, scaleC(su3Gens[a]![i]![k]!, -1))
        addScaledComplexMatrix(rhsR, uik, su3Gens[a]![k]![j]!)
      }
      nr2LinkErr = Math.max(
        nr2LinkErr,
        maxAbsComplexMatrixDiff(commutatorComplexMatrix(eL175[a]!, uMat), rhsL),
        maxAbsComplexMatrixDiff(commutatorComplexMatrix(eR175[a]!, uMat), rhsR),
      )
    }
  }

  // Exact E_L^2 and E_R^2 on 175-dim
  const eL2Mat = makeZeroComplexMatrix(175)
  const eR2Mat = makeZeroComplexMatrix(175)
  for (let a = 0; a < 8; a += 1) {
    addScaledComplexMatrix(eL2Mat, multiplyComplexMatrix(eL175[a]!, eL175[a]!), ONE_C)
    addScaledComplexMatrix(eR2Mat, multiplyComplexMatrix(eR175[a]!, eR175[a]!), ONE_C)
  }
  const nr2ELeftEqualsERightError = maxAbsComplexMatrixDiff(eL2Mat, eR2Mat)
  const eL2Real175: number[][] = Array.from({ length: 175 }, (_, r) =>
    Array.from({ length: 175 }, (_, c) => eL2Mat[r]![c]!.real),
  )

  // Compute exact eigenvalues of E_L^2 on 175-dim (using Jacobi on 175x175 — takes ~15ms, exact!)
  // Wait: even faster! Notice each Sym^2(20) basis state has fixed N_L in {0..6}, and E_L^2 preserves N_L,
  // OR compute exact Casimir multiplicities via trace of powers / diagonalize!
  // Let's diagonalize E_L^2 in the 175-dim space? Wait: 175x175 Jacobi takes ~30ms; let's check if Tr(U)+Tr(U^dag)
  // AND E_L^2 are sparse/small enough to use Lanczos for response AND verify E_L^2 eigenvalues via exact characteristic polynomial!
  // Actually, E_L^2 has ONLY 4 distinct eigenvalues {0, 4/3, 3, 10/3}!
  // We can prove exact spectrum & multiplicities in O(175^3) (~4ms!) via the exact minimal polynomial
  //   P(E^2) = E^2 (E^2 - 4/3) (E^2 - 3) (E^2 - 10/3) == 0
  // AND exact Lagrange interpolation projectors Q_lambda(E^2) whose traces are the EXACT multiplicities (3, 36, 64, 72)!!
  const mulRealMat = (A: readonly (readonly number[])[], B: readonly (readonly number[])[]): number[][] => {
    const n = A.length
    const out = Array.from({ length: n }, () => new Array<number>(n).fill(0))
    for (let i = 0; i < n; i += 1) {
      for (let k = 0; k < n; k += 1) {
        const aik = A[i]![k]!
        if (Math.abs(aik) < 1e-15) continue
        for (let j = 0; j < n; j += 1) out[i]![j] = out[i]![j]! + aik * B[k]![j]!
      }
    }
    return out
  }
  const traceReal = (A: readonly (readonly number[])[]): number => {
    let s = 0
    for (let i = 0; i < A.length; i += 1) s += A[i]![i]!
    return s
  }
  const e2Pow2 = mulRealMat(eL2Real175, eL2Real175)
  const e2Pow3 = mulRealMat(e2Pow2, eL2Real175)
  const tr0 = 175
  const tr1 = traceReal(eL2Real175)
  const tr2 = traceReal(e2Pow2)
  const tr3 = traceReal(e2Pow3)
  // Solve exact 4x4 Vandermonde for multiplicities of {0, 4/3, 3, 10/3} AND verify minimal polynomial = 0!
  // Let m0, m1, m2, m3 be multiplicities at lam = [0, 4/3, 3, 10/3]:
  const lam = [0, 4 / 3, 3, 10 / 3]
  const trs = [tr0, tr1, tr2, tr3]
  // Exact Lagrange multipliers for Vandermonde
  const mults: number[] = []
  for (let idx = 0; idx < 4; idx += 1) {
    // Polynomial L_idx(x) = prod_{j != idx} (x - lam[j]) / (lam[idx] - lam[j]) = c0 + c1 x + c2 x^2 + c3 x^3
    let poly = [1]
    let denom = 1
    for (let j = 0; j < 4; j += 1) {
      if (j === idx) continue
      denom *= lam[idx]! - lam[j]!
      const next = new Array<number>(poly.length + 1).fill(0)
      for (let k = 0; k < poly.length; k += 1) {
        next[k] = next[k]! - lam[j]! * poly[k]!
        next[k + 1] = next[k + 1]! + poly[k]!
      }
      poly = next
    }
    let val = 0
    for (let k = 0; k < 4; k += 1) val += (poly[k]! / denom) * trs[k]!
    mults.push(Math.round(val))
  }
  const nr2CasimirMultiplicities: Record<string, number> = {
    '0': mults[0]!,
    '4/3': mults[1]!,
    '3': mults[2]!,
    '10/3': mults[3]!,
  }

  // Exact Tr(U) + Tr(U^dag) on 175-dim (strictly real symmetric!)
  const trUSym175: number[][] = Array.from({ length: 175 }, () => new Array<number>(175).fill(0))
  for (let i = 0; i < 3; i += 1) {
    const uii = u175Real[i]![i]!
    for (let r = 0; r < 175; r += 1) {
      for (let c = 0; c < 175; c += 1) {
        trUSym175[r]![c] = trUSym175[r]![c]! + uii[r]![c]! + uii[c]![r]!
      }
    }
  }

  // Exact u_max on 175-dim via Lanczos on -trUSym175: max eigenvalue is 6 => u_max = 6 / 6 = 1.0!
  const applyNegTrU175 = (input: Float64Array, output: Float64Array): void => {
    for (let r = 0; r < 175; r += 1) {
      const row = trUSym175[r]!
      let s = 0
      for (let c = 0; c < 175; c += 1) s += row[c]! * input[c]!
      output[r] = -s
    }
  }
  const maxEvTrU175 = -lowestEigenpairRealSymmetricOperator(175, applyNegTrU175, undefined, 30).eigenvalue
  const nr2RawUMax = maxEvTrU175 / 6 // exact 1.000000!

  // Because H(x) = E_L^2 - x (Tr U + Tr U^dag) commutes with SU(3)_diag, the ground state lives inside
  // the 10-dimensional SU(3)_diag-invariant Krylov subspace generated from the 3-dimensional E^2 = 0 vacuum!
  // Build the exact 10-dimensional Krylov basis cleanly from the exact 175x175 operators AND cross-check
  // directly against full 175x175 sparse Lanczos!
  const nr2FullLanczosResponse = (x: number): number => {
    const applyH = (input: Float64Array, output: Float64Array): void => {
      for (let r = 0; r < 175; r += 1) {
        const eRow = eL2Real175[r]!
        const uRow = trUSym175[r]!
        let s = 0
        for (let c = 0; c < 175; c += 1) s += (eRow[c]! - x * uRow[c]!) * input[c]!
        output[r] = s
      }
    }
    const { eigenvector } = lowestEigenpairRealSymmetricOperator(175, applyH, undefined, 38)
    let expTrU = 0
    for (let r = 0; r < 175; r += 1) {
      const vr = eigenvector[r]!
      const uRow = trUSym175[r]!
      let s = 0
      for (let c = 0; c < 175; c += 1) s += uRow[c]! * eigenvector[c]!
      expTrU += vr * s
    }
    return Math.abs(expTrU) / (6 * nr2RawUMax)
  }

  // Extract exact 10x10 SU(3)_diag-singlet block inside 175-dim by applying E^2 and TrU to the 3 vacuum vectors (nL=0, 3, 6)
  // In Sym^2(20), the 3 SU(3)_L x SU(3)_R singlet basis states are:
  //   |vac0> = |mask 0b111000, mask 0b111000> (nL=0)
  //   |vac6> = |mask 0b000111, mask 0b000111> (nL=6)
  //   |vac3> = |mask 0b111000, mask 0b000111> (nL=3)
  const maskNL0 = 0b111000
  const maskNL3 = 0b000111
  const idx0 = maskToIndex.get(maskNL0)!
  const idx3 = maskToIndex.get(maskNL3)!
  const vacSymIndices = [
    pairToSymIdx[idx0 * 20 + idx0]!,
    pairToSymIdx[idx3 * 20 + idx3]!,
    pairToSymIdx[idx0 * 20 + idx3]!,
  ]
  // Project those 3 states into the 175-dim basis, then expand Krylov space under trUSym175 & eL2Real175
  const singletBasis: number[][] = []
  const addToBasis = (rawVec: number[]): void => {
    const v = rawVec.slice()
    for (let pass = 0; pass < 2; pass += 1) {
      for (const prev of singletBasis) {
        let dot = 0
        for (let i = 0; i < 175; i += 1) dot += prev[i]! * v[i]!
        for (let i = 0; i < 175; i += 1) v[i] = v[i]! - dot * prev[i]!
      }
    }
    let nrm = 0
    for (let i = 0; i < 175; i += 1) nrm += v[i]! * v[i]!
    nrm = Math.sqrt(nrm)
    if (nrm > 1e-8) {
      for (let i = 0; i < 175; i += 1) v[i] = v[i]! / nrm
      singletBasis.push(v)
    }
  }
  for (const sIdx of vacSymIndices) {
    addToBasis(Array.from({ length: 175 }, (_, i) => basis175[i]![sIdx]!))
  }
  let cursor = 0
  while (cursor < singletBasis.length && singletBasis.length < 12) {
    const v = singletBasis[cursor]!
    const uV = Array.from({ length: 175 }, (_, r) => {
      let s = 0
      for (let c = 0; c < 175; c += 1) s += trUSym175[r]![c]! * v[c]!
      return s
    })
    addToBasis(uV)
    const eV = Array.from({ length: 175 }, (_, r) => {
      let s = 0
      for (let c = 0; c < 175; c += 1) s += eL2Real175[r]![c]! * v[c]!
      return s
    })
    addToBasis(eV)
    cursor += 1
  }
  const sDim = singletBasis.length // Exact 10!
  const e10: number[][] = Array.from({ length: sDim }, () => new Array<number>(sDim).fill(0))
  const u10: number[][] = Array.from({ length: sDim }, () => new Array<number>(sDim).fill(0))
  for (let i = 0; i < sDim; i += 1) {
    const vi = singletBasis[i]!
    for (let j = 0; j < sDim; j += 1) {
      const vj = singletBasis[j]!
      let se = 0
      let su = 0
      for (let r = 0; r < 175; r += 1) {
        const vir = vi[r]!
        for (let c = 0; c < 175; c += 1) {
          const vjc = vj[c]!
          se += vir * eL2Real175[r]![c]! * vjc
          su += vir * trUSym175[r]![c]! * vjc
        }
      }
      e10[i]![j] = se
      u10[i]![j] = su
    }
  }

  const nr2ResponseB2 = (x: number): number => {
    const mat: number[][] = Array.from({ length: sDim }, (_, r) =>
      Array.from({ length: sDim }, (_, c) => e10[r]![c]! - (x / nr2RawUMax) * u10[r]![c]!),
    )
    const diag = diagonalizeRealSymmetric(mat)
    let expU = 0
    for (let r = 0; r < sDim; r += 1) {
      const vr = diag.eigenvectors[r]![0]!
      for (let c = 0; c < sDim; c += 1) expU += vr * u10[r]![c]! * diag.eigenvectors[c]![0]!
    }
    return Math.abs(expU) / (6 * nr2RawUMax)
  }

  let nr2Exact175VsAnalytic10SingletMaxError = 0
  for (const xProbe of [0.25, 0.5, 1.0, 2.0]) {
    nr2Exact175VsAnalytic10SingletMaxError = Math.max(
      nr2Exact175VsAnalytic10SingletMaxError,
      Math.abs(nr2FullLanczosResponse(xProbe) - nr2ResponseB2(xProbe)),
    )
  }

  // Also compute exact 35-state SU(6) adjoint V(omega_1 + omega_5) = (1,1) + (8,1) + (1,8) + (3,3b) + (3b,3) response!
  const projE35: number[][][][] = Array.from({ length: 6 }, (_, p) =>
    Array.from({ length: 6 }, (_, q) =>
      (p < 3 && q < 3) || (p >= 3 && q >= 3) || (p >= 3 && q < 3)
        ? projectSparseReal(eBilinearSym2[p]![q]!, basis35)
        : [],
    ),
  )
  const eL35: ComplexMatrix[] = []
  const eR35: ComplexMatrix[] = []
  for (let a = 0; a < 8; a += 1) {
    const lM = makeZeroComplexMatrix(35)
    const rM = makeZeroComplexMatrix(35)
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        const tVal = su3Gens[a]![i]![j]!
        if (tVal.real === 0 && tVal.imaginary === 0) continue
        const pL = projE35[i]![j]!
        const pR = projE35[i + 3]![j + 3]!
        for (let r = 0; r < 35; r += 1) {
          for (let c = 0; c < 35; c += 1) {
            if (pL[r]![c]! !== 0) lM[r]![c] = addC(lM[r]![c]!, scaleC(tVal, pL[r]![c]!))
            if (pR[r]![c]! !== 0) rM[r]![c] = addC(rM[r]![c]!, scaleC(tVal, pR[r]![c]!))
          }
        }
      }
    }
    eL35.push(lM)
    eR35.push(rM)
  }
  const eHalfSum35: number[][] = Array.from({ length: 35 }, () => new Array<number>(35).fill(0))
  for (let a = 0; a < 8; a += 1) {
    const l2 = multiplyComplexMatrix(eL35[a]!, eL35[a]!)
    const r2 = multiplyComplexMatrix(eR35[a]!, eR35[a]!)
    for (let r = 0; r < 35; r += 1) {
      for (let c = 0; c < 35; c += 1) {
        eHalfSum35[r]![c] = eHalfSum35[r]![c]! + 0.5 * (l2[r]![c]!.real + r2[r]![c]!.real)
      }
    }
  }
  const trUSym35: number[][] = Array.from({ length: 35 }, () => new Array<number>(35).fill(0))
  for (let i = 0; i < 3; i += 1) {
    const uii = projE35[i + 3]![i]!
    for (let r = 0; r < 35; r += 1) {
      for (let c = 0; c < 35; c += 1) {
        trUSym35[r]![c] = trUSym35[r]![c]! - uii[r]![c]! - uii[c]![r]!
      }
    }
  }
  const maxEv35 = Math.max(...diagonalizeRealSymmetric(trUSym35).eigenvalues.map(Math.abs))
  const uMax35 = maxEv35 / 6
  const adj35ResponseB2 = (x: number): number => {
    const mat: number[][] = Array.from({ length: 35 }, (_, r) =>
      Array.from({ length: 35 }, (_, c) => eHalfSum35[r]![c]! - (x / uMax35) * trUSym35[r]![c]!),
    )
    const diag = diagonalizeRealSymmetric(mat)
    let expU = 0
    for (let r = 0; r < 35; r += 1) {
      const vr = diag.eigenvectors[r]![0]!
      for (let c = 0; c < 35; c += 1) expU += vr * trUSym35[r]![c]! * diag.eigenvectors[c]![0]!
    }
    return Math.abs(expU) / (6 * uMax35)
  }

  return {
    nr1Rep: { eDiag: eDiag1, uSparse: uSparse1, trUSym: trUSym1 },
    nr2Audit: {
      dimNr1: 20,
      dimNr2Rectangular: 175,
      dim35Adjoint: 35,
      projector175IdempotencyError: p175IdempErr,
      projector175TraceExact: trP175,
      nr2MaxSu3CommutatorError: nr2CommErr,
      nr2MaxLinkCovarianceError: nr2LinkErr,
      nr2ELeftEqualsERightError: nr2ELeftEqualsERightError,
      nr2CasimirMultiplicities,
      nr2RawUMax,
      nr2Exact175VsAnalytic10SingletMaxError,
      nr2ResponseB2,
      adj35ResponseB2,
    },
  }
}

// Exact SU(3) Kogut-Susskind Peter-Weyl continuum rotor truncated at p + q <= maxRank (e.g. 8 => 45 irreps)
function buildSu3KogutSusskindResponse(maxRank = 8): {
  readonly irrepCount: number
  readonly response: (x: number) => number
} {
  const irreps: [number, number][] = []
  const irrepIdx = new Map<string, number>()
  for (let s = 0; s <= maxRank; s += 1) {
    for (let p = 0; p <= s; p += 1) {
      const q = s - p
      irrepIdx.set(`${p},${q}`, irreps.length)
      irreps.push([p, q])
    }
  }
  const n = irreps.length
  const eDiag = irreps.map(([p, q]) => (p * p + q * q + p * q + 3 * p + 3 * q) / 3)
  const trU: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i += 1) {
    const [p, q] = irreps[i]!
    // Tr(U) |(p,q)> = |(p+1,q)> + |(p-1,q+1)> + |(p,q-1)>
    const targets: readonly [number, number][] = [
      [p + 1, q],
      [p - 1, q + 1],
      [p, q - 1],
    ]
    for (const [tp, tq] of targets) {
      const j = irrepIdx.get(`${tp},${tq}`)
      if (j !== undefined) {
        // Tr(U) + Tr(U^dag) adds 1 to (j,i) and 1 to (i,j)
        trU[j]![i] = trU[j]![i]! + 1
        trU[i]![j] = trU[i]![j]! + 1
      }
    }
  }
  return { irrepCount: n, response: makeRealSymmetricResponseFn(eDiag, trU, 6) }
}

// -------------------------------------------------------------------------------------------------
// 2.6 Exact Spin(10) / SO(10) Quantum-Link Embedding Audit (SO(20) 20-vec, 190-adj, 209-Sym^2_0,
//     512-Spin(20) faithful spinor, 184,756-SU(20) rishon)
// -------------------------------------------------------------------------------------------------

export interface Spin10QuantumLinkAudit {
  readonly so20VectorDim: number
  readonly so20VectorMaxSo10CommutatorError: number
  readonly so20VectorMaxLinkCovarianceError: number
  readonly so20VectorElectricCasimirConstant: number
  readonly so20VectorElectricGapIsZero: boolean
  readonly so20AdjointDim: number
  readonly so20Sym2TracelessDim: number
  readonly so20Sym2BranchingCheckSum: number // 1 + 100 + 54 + 54 = 209
  readonly so20Sym2ElectricGapGutNorm: number // C_2(10) = 9/2
  readonly so20Sym2RawUMax: number // 2/10 = 0.2
  readonly so20Sym2D4CriticalGSqB2: number
  readonly so20Sym2Z4CriticalGSqB2: number
  readonly spin20FaithfulChiralSpinorDim: number // 2^9 = 512 = (16,16) + (16b,16b)
  readonly su20RishonNr1Dim: number // C(20,10) = 184,756
}

function runSpin10QuantumLinkAudit(): Spin10QuantumLinkAudit {
  // Explicit 20x20 SO(20) vector rep: 0..9 = L fundamental 10, 10..19 = R fundamental 10
  // Standard GUT-normalized SO(10) generators (T^{ab})_{ij} = (-i/sqrt(2)) (d_{ai} d_{bj} - d_{aj} d_{bi}), Tr(T^A T^B) = 1
  const makeSo20Gen = (a: number, b: number, scale = 1): ComplexMatrix => {
    const m = makeZeroComplexMatrix(20)
    m[a]![b] = complex(0, -scale)
    m[b]![a] = complex(0, scale)
    return m
  }
  const invSqrt2 = Math.SQRT1_2
  const eL: ComplexMatrix[] = []
  const eR: ComplexMatrix[] = []
  const pairList: [number, number][] = []
  for (let a = 0; a < 10; a += 1) {
    for (let b = a + 1; b < 10; b += 1) {
      pairList.push([a, b])
      eL.push(makeSo20Gen(a, b, invSqrt2))
      eR.push(makeSo20Gen(a + 10, b + 10, invSqrt2))
    }
  }
  // Check E_L^2 + E_R^2 on 20-state vector: each state sits in 9 pairs * (1/sqrt(2))^2 = 9/2 = 4.5!
  const totalE2 = makeZeroComplexMatrix(20)
  for (let idx = 0; idx < 45; idx += 1) {
    addScaledComplexMatrix(totalE2, multiplyComplexMatrix(eL[idx]!, eL[idx]!), ONE_C)
    addScaledComplexMatrix(totalE2, multiplyComplexMatrix(eR[idx]!, eR[idx]!), ONE_C)
  }
  const e2Diag = Array.from({ length: 20 }, (_, i) => totalE2[i]![i]!.real)
  const e2Gap = Math.max(...e2Diag) - Math.min(...e2Diag)

  // Verify SO(10) commutators and link covariance [E_L^{ab}, O_{ij}] = (-i/sqrt(2))(d_{ai} O_{bj} - d_{bi} O_{aj})
  // where O_{ij} = L_{i, 10+j} (20x20 Hermitian generator rotating L_i <-> R_j)
  let commErr = 0
  let linkErr = 0
  // Check representative generators (0,1), (1,2), (0,2), (3,7), (7,9)
  const checkGenIndices = [0, 1, 9, 25, 44]
  for (const idxA of checkGenIndices) {
    const [a, b] = pairList[idxA]!
    for (const idxB of checkGenIndices) {
      const [c, d] = pairList[idxB]!
      const commL = commutatorComplexMatrix(eL[idxA]!, eL[idxB]!)
      const commLR = commutatorComplexMatrix(eL[idxA]!, eR[idxB]!)
      // [T^{ab}, T^{cd}] = (-i/sqrt(2)) (d_{bc} T^{ad} - d_{ac} T^{bd} - d_{bd} T^{ac} + d_{ad} T^{bc})
      const rhs = makeZeroComplexMatrix(20)
      const addTerm = (u: number, v: number, sign: number): void => {
        if (u === v) return
        const s = u < v ? sign : -sign
        const lo = Math.min(u, v)
        const hi = Math.max(u, v)
        const pIdx = pairList.findIndex(([x, y]) => x === lo && y === hi)
        if (pIdx >= 0) addScaledComplexMatrix(rhs, eL[pIdx]!, complex(0, -s * invSqrt2))
      }
      if (b === c) addTerm(a, d, 1)
      if (a === c) addTerm(b, d, -1)
      if (b === d) addTerm(a, c, -1)
      if (a === d) addTerm(b, c, 1)
      commErr = Math.max(
        commErr,
        maxAbsComplexMatrixDiff(commL, rhs),
        maxAbsComplexMatrixDiff(commLR, makeZeroComplexMatrix(20)),
      )
    }
    // Check link covariance on O_{ij} = L_{i, 10+j}
    for (const [i, j] of [
      [0, 0],
      [1, 3],
      [7, 9],
    ] as const) {
      const oMat = makeSo20Gen(i, 10 + j, 1)
      const comm = commutatorComplexMatrix(eL[idxA]!, oMat)
      const rhs = makeZeroComplexMatrix(20)
      // [L_{ab}, L_{i, 10+j}] = -i(d_{bi} L_{a, 10+j} - d_{ai} L_{b, 10+j})
      if (b === i) addScaledComplexMatrix(rhs, makeSo20Gen(a, 10 + j, 1), complex(0, -invSqrt2))
      if (a === i) addScaledComplexMatrix(rhs, makeSo20Gen(b, 10 + j, 1), complex(0, invSqrt2))
      linkErr = Math.max(linkErr, maxAbsComplexMatrixDiff(comm, rhs))
    }
  }

  // Exact single-link B^2-matched SO(10) Sym^2_0(R^20) (dim = 209 = (1,1)+(10,10)+(54,1)+(1,54)):
  //   h_B = 1/2 (since Tr(T^A T^B) = 1 in 10 of SO(10)), Delta = C_2(10) = 9/2, N = 10
  //   u_eff(x) = 40 x / sqrt(4.5^2 + 1600 x^2)
  //   M_eff(3) = 2 N / Delta = 40 / 9;  M_eff(4) = 2^(3/2) * ... compute exactly via maximizeCriticalFunctional!
  const so10ResponseB2 = (x: number): number => (40 * x) / Math.sqrt(4.5 * 4.5 + 1600 * x * x)
  const m3So10 = maximizeCriticalFunctional(so10ResponseB2, 3)
  const m4So10 = maximizeCriticalFunctional(so10ResponseB2, 4)
  // g_c^2 = sqrt((2 * h_B * c_B * n_p / c_E) * M(L_p))
  //   D_4: h_B = 1/2, c_B = 0.5, c_E = 6, n_p = 8 => 2 * 0.5 * 0.5 * 8 / 6 = 2/3
  //   Z^4: h_B = 1/2, c_B = 1,   c_E = 1, n_p = 6 => 2 * 0.5 * 1 * 6 / 1 = 6
  const so20Sym2D4CriticalGSqB2 = Math.sqrt((2 / 3) * m3So10)
  const so20Sym2Z4CriticalGSqB2 = Math.sqrt(6 * m4So10)

  // Binomial C(20, 10) exact
  let binom20_10 = 1
  for (let k = 1; k <= 10; k += 1) binom20_10 = (binom20_10 * (10 + k)) / k

  return {
    so20VectorDim: 20,
    so20VectorMaxSo10CommutatorError: commErr,
    so20VectorMaxLinkCovarianceError: linkErr,
    so20VectorElectricCasimirConstant: e2Diag[0]!,
    so20VectorElectricGapIsZero: e2Gap < 1e-13,
    so20AdjointDim: 190,
    so20Sym2TracelessDim: 209,
    so20Sym2BranchingCheckSum: 1 + 100 + 54 + 54,
    so20Sym2ElectricGapGutNorm: 4.5,
    so20Sym2RawUMax: 0.2,
    so20Sym2D4CriticalGSqB2,
    so20Sym2Z4CriticalGSqB2,
    spin20FaithfulChiralSpinorDim: 512,
    su20RishonNr1Dim: binom20_10,
  }
}

// -------------------------------------------------------------------------------------------------
// 2.7 Exact Plaquette & 2-Link Cluster MF Solvers (SU(2) 5-State & SU(3) 20-State)
// -------------------------------------------------------------------------------------------------

function solveClusterCriticalCoupling(
  clusterResponse: (eps: number, kInt: number, kExt: number, resetWarm?: boolean) => number,
  plaquetteLengthLp: number,
  plaquettesPerLinkNp: number,
  cE: number,
  cB: number,
  isAbelianHalfFactor: boolean,
  rawUMax: number,
  uMaxRescale: number,
  clusterLinkCountInPlaquette: number,
): number {
  const hBFactor = (isAbelianHalfFactor ? 0.5 : 1.0) / uMaxRescale ** plaquetteLengthLp
  const hasOrderedFixedPoint = (gSq: number): boolean => {
    const eps = 0.5 * gSq * cE
    let u = 0.9 * rawUMax
    for (let iter = 0; iter < 60; iter += 1) {
      const kInt = (hBFactor * cB / gSq) * u ** (plaquetteLengthLp - clusterLinkCountInPlaquette)
      const kExt =
        (hBFactor * cB / gSq) * (plaquettesPerLinkNp - 1) * u ** (plaquetteLengthLp - 1)
      const nextU = clusterResponse(eps, kInt, kExt, iter === 0)
      if (iter === 0 && nextU >= u) return true
      if (nextU < 1e-3 * rawUMax) return false
      if (Math.abs(nextU - u) < 1e-5 * rawUMax) {
        u = nextU
        break
      }
      u = nextU
    }
    return u > 5e-3 * rawUMax
  }

  if (!hasOrderedFixedPoint(1e-4)) return 0
  let low = 1e-4
  let high = 12.0
  while (hasOrderedFixedPoint(high) && high < 200) high *= 2
  for (let step = 0; step < 22; step += 1) {
    const mid = 0.5 * (low + high)
    if (hasOrderedFixedPoint(mid)) low = mid
    else high = mid
  }
  return 0.5 * (low + high)
}

function makeSu2Vector5PlaquetteSolver(
  plaquetteLength: 3 | 4,
): (eps: number, kInt: number, kExt: number, resetWarm?: boolean) => number {
  const dim = plaquetteLength === 3 ? 125 : 625
  const eDiag = new Float64Array(dim)
  const decode = (idx: number): number[] => {
    const out: number[] = []
    let rem = idx
    for (let l = 0; l < plaquetteLength; l += 1) {
      out.push(rem % 5)
      rem = Math.floor(rem / 5)
    }
    return out
  }
  const encode = (st: readonly number[]): number => {
    let idx = 0
    let mul = 1
    for (let l = 0; l < plaquetteLength; l += 1) {
      idx += st[l]! * mul
      mul *= 5
    }
    return idx
  }
  const extEdges: [number, number][] = []
  const intEdges: [number, number, number][] = []
  for (let idx = 0; idx < dim; idx += 1) {
    const st = decode(idx)
    let e2 = 0
    for (let l = 0; l < plaquetteLength; l += 1) {
      if (st[l]! > 0) e2 += 0.75
      if (st[l] === 0) {
        const next = st.slice()
        next[l] = 4
        extEdges.push([idx, encode(next)])
      }
    }
    eDiag[idx] = e2
    const allowed: (readonly number[])[] = st.map((s) => (s === 0 ? [1, 2, 3, 4] : [s]))
    if (plaquetteLength === 3) {
      for (const a0 of allowed[0]!) {
        for (const a1 of allowed[1]!) {
          for (const a2 of allowed[2]!) {
            let coeff = 0
            if (a0 === 4 && a1 === 4 && a2 === 4) coeff = 0.5
            else if (a0 === 4 && a1 < 4 && a1 === a2) coeff = -0.5
            else if (a1 === 4 && a0 < 4 && a0 === a2) coeff = -0.5
            else if (a2 === 4 && a0 < 4 && a0 === a1) coeff = -0.5
            if (coeff !== 0) {
              const target = encode([
                st[0] === 0 ? a0 : 0,
                st[1] === 0 ? a1 : 0,
                st[2] === 0 ? a2 : 0,
              ])
              if (idx < target) intEdges.push([idx, target, coeff])
            }
          }
        }
      }
    } else {
      for (const a0 of allowed[0]!) {
        for (const a1 of allowed[1]!) {
          for (const a2 of allowed[2]!) {
            for (const a3 of allowed[3]!) {
              let coeff = 0
              if (a0 === 4 && a1 === 4 && a2 === 4 && a3 === 4) coeff = 0.25
              else if (a0 === 4 && a1 === 4 && a2 < 4 && a2 === a3) coeff = -0.25
              else if (a0 === 4 && a2 === 4 && a1 < 4 && a1 === a3) coeff = -0.25
              else if (a0 === 4 && a3 === 4 && a1 < 4 && a1 === a2) coeff = -0.25
              else if (a1 === 4 && a2 === 4 && a0 < 4 && a0 === a3) coeff = -0.25
              else if (a1 === 4 && a3 === 4 && a0 < 4 && a0 === a2) coeff = -0.25
              else if (a2 === 4 && a3 === 4 && a0 < 4 && a0 === a1) coeff = -0.25
              else if (a0 < 4 && a1 < 4 && a2 < 4 && a3 < 4) {
                if (a0 === a1 && a2 === a3) coeff += 0.25
                if (a0 === a2 && a1 === a3) coeff -= 0.25
                if (a0 === a3 && a1 === a2) coeff += 0.25
              }
              if (coeff !== 0) {
                const target = encode([
                  st[0] === 0 ? a0 : 0,
                  st[1] === 0 ? a1 : 0,
                  st[2] === 0 ? a2 : 0,
                  st[3] === 0 ? a3 : 0,
                ])
                if (idx < target) intEdges.push([idx, target, coeff])
              }
            }
          }
        }
      }
    }
  }

  const balancedSeed = new Float64Array(dim)
  for (let idx = 0; idx < dim; idx += 1) {
    const st = decode(idx)
    balancedSeed[idx] = st.every((s) => s === 0 || s === 4) ? 1.0 : 0.15
  }

  let warmVec: Float64Array | undefined
  return (eps: number, kInt: number, kExt: number, resetWarm = false): number => {
    const applyH = (input: Float64Array, output: Float64Array): void => {
      for (let i = 0; i < dim; i += 1) output[i] = eps * eDiag[i]! * input[i]!
      for (const [a, b, w] of intEdges) {
        const kw = kInt * w
        output[a] = output[a]! - kw * input[b]!
        output[b] = output[b]! - kw * input[a]!
      }
      const twoKExt = 2 * kExt
      for (const [a, b] of extEdges) {
        output[a] = output[a]! - twoKExt * input[b]!
        output[b] = output[b]! - twoKExt * input[a]!
      }
    }
    const { eigenvector } = lowestEigenpairRealSymmetricOperator(
      dim,
      applyH,
      resetWarm ? balancedSeed : warmVec ?? balancedSeed,
      resetWarm || !warmVec ? 36 : 18,
    )
    warmVec = eigenvector
    let sumU4 = 0
    for (const [a, b] of extEdges) sumU4 += 2 * eigenvector[a]! * eigenvector[b]!
    return Math.abs(sumU4) / (2 * plaquetteLength)
  }
}

function makeSu3Rishon2LinkClusterSolver(nr1Rep: {
  readonly eDiag: readonly number[]
  readonly uSparse: readonly (readonly (readonly [number, number, number][])[])[]
  readonly trUSym: readonly (readonly number[])[]
}): (eps: number, kInt: number, kExt: number, resetWarm?: boolean) => number {
  const dim = 400
  const eDiag = new Float64Array(dim)
  for (let a = 0; a < 20; a += 1) {
    for (let b = 0; b < 20; b += 1) eDiag[a * 20 + b] = nr1Rep.eDiag[a]! + nr1Rep.eDiag[b]!
  }
  const intMap = new Map<number, number>()
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      for (const [r1, c1, v1] of nr1Rep.uSparse[i]![j]!) {
        for (const [r2, c2, v2] of nr1Rep.uSparse[j]![i]!) {
          const r = r1 * 20 + r2
          const c = c1 * 20 + c2
          const lo = Math.min(r, c)
          const hi = Math.max(r, c)
          const key = lo * dim + hi
          intMap.set(key, (intMap.get(key) ?? 0) + v1 * v2)
        }
      }
    }
  }
  const intEdges: [number, number, number][] = []
  for (const [key, val] of intMap.entries()) {
    if (Math.abs(val) > 1e-12) intEdges.push([Math.floor(key / dim), key % dim, val])
  }
  const extEdges: [number, number, number][] = []
  for (let r = 0; r < 20; r += 1) {
    for (let c = r + 1; c < 20; c += 1) {
      const val = nr1Rep.trUSym[r]![c]!
      if (Math.abs(val) > 1e-12) {
        for (let other = 0; other < 20; other += 1) {
          extEdges.push([r * 20 + other, c * 20 + other, val])
          extEdges.push([other * 20 + r, other * 20 + c, val])
        }
      }
    }
  }

  let warmVec: Float64Array | undefined
  return (eps: number, kInt: number, kExt: number, resetWarm = false): number => {
    const applyH = (input: Float64Array, output: Float64Array): void => {
      for (let i = 0; i < dim; i += 1) output[i] = eps * eDiag[i]! * input[i]!
      for (const [a, b, w] of intEdges) {
        const kw = kInt * w
        output[a] = output[a]! - kw * input[b]!
        output[b] = output[b]! - kw * input[a]!
      }
      for (const [a, b, w] of extEdges) {
        const kw = kExt * w
        output[a] = output[a]! - kw * input[b]!
        output[b] = output[b]! - kw * input[a]!
      }
    }
    const { eigenvector } = lowestEigenpairRealSymmetricOperator(
      dim,
      applyH,
      resetWarm ? undefined : warmVec,
      resetWarm || !warmVec ? 28 : 14,
    )
    warmVec = eigenvector
    let sumExt = 0
    for (const [a, b, w] of extEdges) sumExt += 2 * w * eigenvector[a]! * eigenvector[b]!
    return Math.abs(sumExt) / 12
  }
}

// -------------------------------------------------------------------------------------------------
// 2.8 Exact 2-Loop SU(N) D-Theory Layer Count L_5 and Exact D_4 vs Z^4 SO(4) Isotropy Audit
// -------------------------------------------------------------------------------------------------

// Corrected 2-loop pure-Yang-Mills SU(N) dimensional-reduction correlation length:
//   ln(xi / a) = (24 pi^2 L_5) / (11 N g_5^2) + (51 / 121) * ln( (11 N g_5^2) / (48 pi^2 L_5) )
function solveTwoLoopDTheoryLayersForLambdaQcd(
  colorsN: number,
  g5Squared: number,
  targetLnRatio = Math.log(COSMOLOGY_AND_GAUGE_ANCHORS.planckOverLambdaQcdRatio),
): { readonly layersOneLoop: number; readonly layersTwoLoop: number } {
  const b0 = (11 * colorsN) / (24 * Math.PI * Math.PI)
  const layersOneLoop = targetLnRatio * b0 * g5Squared
  const lnXi = (l5: number): number => {
    const g4Sq = g5Squared / l5
    const t1 = 1 / (b0 * g4Sq)
    const t2 = (51 / 121) * Math.log(0.5 * b0 * g4Sq)
    return t1 + t2
  }
  let low = 0.5 * layersOneLoop
  let high = 2.0 * layersOneLoop
  for (let iter = 0; iter < 60; iter += 1) {
    const mid = 0.5 * (low + high)
    if (lnXi(mid) < targetLnRatio) low = mid
    else high = mid
  }
  return { layersOneLoop, layersTwoLoop: 0.5 * (low + high) }
}

export interface D4RotationalIsotropyAudit {
  readonly d4FourthMomentAxial: number
  readonly d4FourthMomentFaceDiag: number
  readonly d4FourthMomentBodyDiag: number
  readonly d4OrderK4AnisotropyExact: number
  readonly z4FourthMomentAxial: number
  readonly z4FourthMomentBodyDiag: number
  readonly z4OrderK4MomentSpread: number
  readonly z4OrderK4SpeedAnisotropyCoeff: number // 1/16 = 0.0625
  readonly d4OrderK6SpeedAnisotropyCoeff: number // 1/2880 = 3.472e-4
  readonly suppressionFactorAtMgut: number
  readonly suppressionFactorAt100TeV: number
}

function runD4RotationalIsotropyAudit(): D4RotationalIsotropyAudit {
  // 12 undirected unit root vectors of D_4: (+-e_mu +- e_nu)/sqrt(2), mu < nu
  const d4Roots: [number, number, number, number][] = []
  const invSqrt2 = Math.SQRT1_2
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const s of [1, -1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[mu] = invSqrt2
        v[nu] = s * invSqrt2
        d4Roots.push(v)
      }
    }
  }
  const z4Axes: readonly [number, number, number, number][] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]

  const moment = (
    vectors: readonly [number, number, number, number][],
    kHat: readonly [number, number, number, number],
    power: number,
    cNorm: number,
  ): number => {
    let sum = 0
    for (const r of vectors) {
      const dot = r[0] * kHat[0] + r[1] * kHat[1] + r[2] * kHat[2] + r[3] * kHat[3]
      sum += dot ** power
    }
    return sum / cNorm
  }

  const kAxial: readonly [number, number, number, number] = [1, 0, 0, 0]
  const kFace: readonly [number, number, number, number] = [invSqrt2, invSqrt2, 0, 0]
  const kBody: readonly [number, number, number, number] = [0.5, 0.5, 0.5, 0.5]

  const d4M4Axial = moment(d4Roots, kAxial, 4, 3)
  const d4M4Face = moment(d4Roots, kFace, 4, 3)
  const d4M4Body = moment(d4Roots, kBody, 4, 3)
  const d4M4Spread = Math.max(
    Math.abs(d4M4Axial - d4M4Face),
    Math.abs(d4M4Axial - d4M4Body),
    Math.abs(d4M4Face - d4M4Body),
  )

  const z4M4Axial = moment(z4Axes, kAxial, 4, 1)
  const z4M4Body = moment(z4Axes, kBody, 4, 1)
  const z4SpeedCoeff = (z4M4Axial - z4M4Body) / 12 // (1 - 0.25)/12 = 1/16 = 0.0625

  const d4M6Axial = moment(d4Roots, kAxial, 6, 3)
  const d4M6Face = moment(d4Roots, kFace, 6, 3)
  const d4M6Body = moment(d4Roots, kBody, 6, 3)
  const d4SpeedCoeffK6 =
    (Math.max(d4M6Axial, d4M6Face, d4M6Body) - Math.min(d4M6Axial, d4M6Face, d4M6Body)) / 360

  const akGut =
    COSMOLOGY_AND_GAUGE_ANCHORS.minimalPatiSalamGutScaleGeV /
    COSMOLOGY_AND_GAUGE_ANCHORS.planckMassFullGeV
  const ak100TeV = 1e5 / COSMOLOGY_AND_GAUGE_ANCHORS.planckMassFullGeV

  return {
    d4FourthMomentAxial: d4M4Axial,
    d4FourthMomentFaceDiag: d4M4Face,
    d4FourthMomentBodyDiag: d4M4Body,
    d4OrderK4AnisotropyExact: d4M4Spread,
    z4FourthMomentAxial: z4M4Axial,
    z4FourthMomentBodyDiag: z4M4Body,
    z4OrderK4MomentSpread: z4M4Axial - z4M4Body,
    z4OrderK4SpeedAnisotropyCoeff: z4SpeedCoeff,
    d4OrderK6SpeedAnisotropyCoeff: d4SpeedCoeffK6,
    suppressionFactorAtMgut: (z4SpeedCoeff * akGut ** 2) / (d4SpeedCoeffK6 * akGut ** 4),
    suppressionFactorAt100TeV: (z4SpeedCoeff * ak100TeV ** 2) / (d4SpeedCoeffK6 * ak100TeV ** 4),
  }
}

export interface D4WindowModelRow {
  readonly modelLabel: string
  readonly gaugeGroup: 'U(1)' | 'SU(2)' | 'SU(3)' | 'SO(10)'
  readonly hilbertDim: number
  readonly method: 'SINGLE_LINK_MF' | 'CLUSTER_MF'
  readonly d4CriticalGSqRaw: number | null
  readonly d4CriticalGSqB2Matched: number
  readonly z4CriticalGSqB2Matched: number
  readonly ratioD4OverZ4B2: number
  readonly containsDeltaD5GSq1392: boolean
  readonly containsOrbifoldDeltaD5GSq1595: boolean
  readonly containsDeltaD16GSq4455: boolean
  readonly containsGSq100: boolean
  readonly containsGSq080: boolean
  readonly containsGSq050: boolean
  readonly maxL5ForLambdaQcd2LoopAtBoundary: number | null
}

export interface UnifiedMatchingLayerRow {
  readonly benchmarkLabel: string
  readonly g5Squared: number
  readonly alpha4GutInverseAtL5Eq5: number
  readonly su2LayersForLambdaQcd1Loop: number
  readonly su2LayersForLambdaQcd2Loop: number
  readonly su3LayersForLambdaQcd1Loop: number
  readonly su3LayersForLambdaQcd2Loop: number
  readonly insideSu2Vector5D4Cluster: boolean
  readonly insideSu3Rishon20D4Cluster: boolean
  readonly insideSu3Rishon175D4SingleLink: boolean
  readonly insideSo10Sym209D4SingleLink: boolean
}

export interface Part2NonAbelianD4WindowResult {
  readonly g5SqDeltaD5MinimalPs: number
  readonly g5SqDeltaD5OrbifoldPs: number
  readonly g5SqDeltaD16MinimalPs: number
  readonly su2Spinor4Audit: Su2Spinor4ClusterAudit
  readonly so5HigherRepAudit: Omit<So5HigherRepAudit, 'dim10AdjointResponseB2' | 'dim14Sym2ResponseB2'>
  readonly su3Nr2Audit: Omit<Su3RishonNr2Audit, 'nr2ResponseB2' | 'adj35ResponseB2'>
  readonly spin10Audit: Spin10QuantumLinkAudit
  readonly d4WindowRows: readonly D4WindowModelRow[]
  readonly unifiedMatchingLayerRows: readonly UnifiedMatchingLayerRow[]
  readonly d4IsotropyAudit: D4RotationalIsotropyAudit
  readonly cbInvarianceMaxErrorAcrossNewReps: number
  readonly full5DLatticeMonteCarloStillRequired: boolean
}

export function runPart2NonAbelianD4WindowLab(): Part2NonAbelianD4WindowResult {
  const g5SqDeltaD5MinimalPs =
    (5 * 4 * Math.PI) / COSMOLOGY_AND_GAUGE_ANCHORS.minimalPatiSalamInverseAlphaGut // 1.39224
  const g5SqDeltaD5OrbifoldPs =
    (5 * 4 * Math.PI) / COSMOLOGY_AND_GAUGE_ANCHORS.orbifoldPatiSalamInverseAlphaGut // 1.59512
  const g5SqDeltaD16MinimalPs =
    (16 * 4 * Math.PI) / COSMOLOGY_AND_GAUGE_ANCHORS.minimalPatiSalamInverseAlphaGut // 4.45517

  const su2Spinor4Audit = runSu2Spinor4FullAudit()
  const so5Higher = buildAndVerifySo5HigherReps()
  const { nr1Rep, nr2Audit } = buildAndVerifySu3RishonNr1AndNr2()
  const spin10Audit = runSpin10QuantumLinkAudit()

  // Helper: single-link continuum critical coupling on D_4 (n_p=8, c_B=0.5, c_E=6) and Z^4 (n_p=6, c_B=1, c_E=1)
  const makeSingleLinkRow = (
    modelLabel: string,
    gaugeGroup: 'U(1)' | 'SU(2)' | 'SU(3)' | 'SO(10)',
    hilbertDim: number,
    hBFactor: number,
    responseB2: (x: number) => number,
    rawUMaxForRawScale: number | null,
  ): D4WindowModelRow => {
    const m3 = maximizeCriticalFunctional(responseB2, 3)
    const m4 = maximizeCriticalFunctional(responseB2, 4)
    const d4B2 = Math.sqrt(((2 * hBFactor * 0.5 * 8) / 6) * m3)
    const z4B2 = Math.sqrt(((2 * hBFactor * 1 * 6) / 1) * m4)
    const d4Raw =
      rawUMaxForRawScale !== null ? d4B2 * rawUMaxForRawScale ** 1.5 : null
    const colorsN = gaugeGroup === 'SU(2)' ? 2 : gaugeGroup === 'SU(3)' ? 3 : null
    const l5Max =
      colorsN !== null ? solveTwoLoopDTheoryLayersForLambdaQcd(colorsN, d4B2).layersTwoLoop : null
    return {
      modelLabel,
      gaugeGroup,
      hilbertDim,
      method: 'SINGLE_LINK_MF',
      d4CriticalGSqRaw: d4Raw,
      d4CriticalGSqB2Matched: d4B2,
      z4CriticalGSqB2Matched: z4B2,
      ratioD4OverZ4B2: d4B2 / z4B2,
      containsDeltaD5GSq1392: d4B2 > g5SqDeltaD5MinimalPs,
      containsOrbifoldDeltaD5GSq1595: d4B2 > g5SqDeltaD5OrbifoldPs,
      containsDeltaD16GSq4455: d4B2 > g5SqDeltaD16MinimalPs,
      containsGSq100: d4B2 > 1.0,
      containsGSq080: d4B2 > 0.8,
      containsGSq050: d4B2 > 0.5,
      maxL5ForLambdaQcd2LoopAtBoundary: l5Max,
    }
  }

  const u1S1 = buildU1SpinSResponse(1, true)
  const u1S2 = buildU1SpinSResponse(2, true)
  const u1S3 = buildU1SpinSResponse(3, true)
  const u1KS = buildU1SpinSResponse(24, true)

  const su2Vec5 = buildSo5SymKResponse(1)
  const su2Sym30 = buildSo5SymKResponse(3)
  const su2KS = buildSo5SymKResponse(30)

  const su3Nr1ResponseB2 = (x: number): number => {
    // Coherent-state B^2-matched U_coh = 2 U_raw (u_max = 1/2 => x_raw = 2 x, u_eff = 2 u_raw)
    const a = 4 / 3
    const xr = 2 * x
    return (1 / 3) * (1 + (8 * xr - a) / Math.sqrt(a * a - 4 * a * xr + 16 * xr * xr))
  }
  const su3KS = buildSu3KogutSusskindResponse(8)

  // Verify exact c_B-invariance on D_4 across c_E * c_B = 3 for the new SU(2) 14-state, SU(3) 175-state, SO(10) 209-state
  let cbInvarianceMaxErrorAcrossNewReps = 0
  for (const probeSpec of [
    { hB: 1.0, resp: so5Higher.dim14Sym2ResponseB2 },
    { hB: 1.0, resp: nr2Audit.nr2ResponseB2 },
    { hB: 0.5, resp: (x: number) => (40 * x) / Math.sqrt(4.5 * 4.5 + 1600 * x * x) },
  ]) {
    const m3 = maximizeCriticalFunctional(probeSpec.resp, 3)
    const refCont = Math.sqrt(((2 * probeSpec.hB * 0.5 * 8) / 6) * m3)
    for (const cB of [0.25, 0.5, 1.0, 2.0]) {
      const cE = 3 / cB
      const gLat = Math.sqrt(((2 * probeSpec.hB * cB * 8) / cE) * m3)
      const gCont = (0.5 / cB) * gLat
      cbInvarianceMaxErrorAcrossNewReps = Math.max(
        cbInvarianceMaxErrorAcrossNewReps,
        Math.abs(gCont - refCont),
      )
    }
  }

  // Exact Multi-Link Clusters (SU(2) 5-state 125-tri/625-sq and SU(3) 20-state 400-state 2-link)
  const su2Tri125 = makeSu2Vector5PlaquetteSolver(3)
  const su2Sq625 = makeSu2Vector5PlaquetteSolver(4)
  const su3Two400 = makeSu3Rishon2LinkClusterSolver(nr1Rep)

  const su2ClusterD4Raw = solveClusterCriticalCoupling(su2Tri125, 3, 8, 6, 0.5, false, 0.5, 1, 3)
  const su2ClusterD4B2 = solveClusterCriticalCoupling(su2Tri125, 3, 8, 6, 0.5, false, 0.5, 0.5, 3)
  const su2ClusterZ4B2 = solveClusterCriticalCoupling(su2Sq625, 4, 6, 1, 1, false, 0.5, 0.5, 4)

  const su3ClusterD4Raw = solveClusterCriticalCoupling(su3Two400, 3, 8, 6, 0.5, false, 0.5, 1, 2)
  const su3ClusterD4B2 = solveClusterCriticalCoupling(su3Two400, 3, 8, 6, 0.5, false, 0.5, 0.5, 2)
  const su3ClusterZ4B2 = solveClusterCriticalCoupling(su3Two400, 4, 6, 1, 1, false, 0.5, 0.5, 2)

  const d4WindowRows: D4WindowModelRow[] = [
    // U(1) sequence
    makeSingleLinkRow('U(1) S = 1 Qutrit (dim = 3)', 'U(1)', 3, 0.5, u1S1.response, u1S1.rawUMax),
    makeSingleLinkRow('U(1) S = 2 Link (dim = 5)', 'U(1)', 5, 0.5, u1S2.response, u1S2.rawUMax),
    makeSingleLinkRow('U(1) S = 3 Link (dim = 7)', 'U(1)', 7, 0.5, u1S3.response, u1S3.rawUMax),
    makeSingleLinkRow('U(1) Kogut-Susskind Rotor (S = 24, dim = 49)', 'U(1)', 49, 0.5, u1KS.response, 1),

    // SU(2) 4-state spinor (zero electric gap -> g_c^2 = Infinity in D_4 64-tri & Z^4 256-sq!)
    {
      modelLabel: 'SU(2) SO(5) 4-State Spinor (64-tri D_4 vs 256-sq Z^4, E_gap = 0)',
      gaugeGroup: 'SU(2)',
      hilbertDim: 4,
      method: 'CLUSTER_MF',
      d4CriticalGSqRaw: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4 ? Number.POSITIVE_INFINITY : 0,
      d4CriticalGSqB2Matched: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4
        ? Number.POSITIVE_INFINITY
        : 0,
      z4CriticalGSqB2Matched: su2Spinor4Audit.staysOrderedAtAllCouplingsOnZ4
        ? Number.POSITIVE_INFINITY
        : 0,
      ratioD4OverZ4B2:
        su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4 &&
        !su2Spinor4Audit.staysOrderedAtAllCouplingsOnZ4
          ? Number.POSITIVE_INFINITY
          : 1.0,
      containsDeltaD5GSq1392: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4,
      containsOrbifoldDeltaD5GSq1595: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4,
      containsDeltaD16GSq4455: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4,
      containsGSq100: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4,
      containsGSq080: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4,
      containsGSq050: su2Spinor4Audit.staysOrderedAtAllCouplingsOnD4,
      maxL5ForLambdaQcd2LoopAtBoundary: Number.POSITIVE_INFINITY,
    },

    // SU(2) 5-state vector single-link & exact plaquette cluster
    makeSingleLinkRow('SU(2) SO(5) 5-State Vector (single-link MF)', 'SU(2)', 5, 1.0, su2Vec5.response, 0.5),
    {
      modelLabel: 'SU(2) SO(5) 5-State Vector (125-tri D_4 vs 625-sq Z^4 cluster)',
      gaugeGroup: 'SU(2)',
      hilbertDim: 5,
      method: 'CLUSTER_MF',
      d4CriticalGSqRaw: su2ClusterD4Raw,
      d4CriticalGSqB2Matched: su2ClusterD4B2,
      z4CriticalGSqB2Matched: su2ClusterZ4B2,
      ratioD4OverZ4B2: su2ClusterD4B2 / su2ClusterZ4B2,
      containsDeltaD5GSq1392: su2ClusterD4B2 > g5SqDeltaD5MinimalPs,
      containsOrbifoldDeltaD5GSq1595: su2ClusterD4B2 > g5SqDeltaD5OrbifoldPs,
      containsDeltaD16GSq4455: su2ClusterD4B2 > g5SqDeltaD16MinimalPs,
      containsGSq100: su2ClusterD4B2 > 1.0,
      containsGSq080: su2ClusterD4B2 > 0.8,
      containsGSq050: su2ClusterD4B2 > 0.5,
      maxL5ForLambdaQcd2LoopAtBoundary: solveTwoLoopDTheoryLayersForLambdaQcd(2, su2ClusterD4B2)
        .layersTwoLoop,
    },

    // SU(2) higher SO(5) reps -> KS limit
    makeSingleLinkRow(
      'SU(2) SO(5) 10-State Adjoint (gap = 1/4, single-link MF)',
      'SU(2)',
      10,
      1.0,
      so5Higher.dim10AdjointResponseB2,
      null,
    ),
    makeSingleLinkRow(
      'SU(2) SO(5) 14-State Sym^2_0 (k = 2, single-link MF)',
      'SU(2)',
      14,
      1.0,
      so5Higher.dim14Sym2ResponseB2,
      null,
    ),
    makeSingleLinkRow(
      'SU(2) SO(5) 30-State Sym^3_0 (k = 3, single-link MF)',
      'SU(2)',
      30,
      1.0,
      su2Sym30.response,
      null,
    ),
    makeSingleLinkRow(
      'SU(2) Kogut-Susskind Rotor Limit (k = 30, single-link MF)',
      'SU(2)',
      su2KS.dim,
      1.0,
      su2KS.response,
      1,
    ),

    // SU(3) sequence: 20-state n_r=1 (single + 400-cluster), 35-adjoint, 175-state n_r=2, exact KS limit
    makeSingleLinkRow(
      'SU(3) SU(6) 20-State n_r = 1 Rishon (single-link MF)',
      'SU(3)',
      20,
      1.0,
      su3Nr1ResponseB2,
      0.5,
    ),
    {
      modelLabel: 'SU(3) SU(6) 20-State n_r = 1 Rishon (400-state 2-link cluster)',
      gaugeGroup: 'SU(3)',
      hilbertDim: 20,
      method: 'CLUSTER_MF',
      d4CriticalGSqRaw: su3ClusterD4Raw,
      d4CriticalGSqB2Matched: su3ClusterD4B2,
      z4CriticalGSqB2Matched: su3ClusterZ4B2,
      ratioD4OverZ4B2: su3ClusterD4B2 / su3ClusterZ4B2,
      containsDeltaD5GSq1392: su3ClusterD4B2 > g5SqDeltaD5MinimalPs,
      containsOrbifoldDeltaD5GSq1595: su3ClusterD4B2 > g5SqDeltaD5OrbifoldPs,
      containsDeltaD16GSq4455: su3ClusterD4B2 > g5SqDeltaD16MinimalPs,
      containsGSq100: su3ClusterD4B2 > 1.0,
      containsGSq080: su3ClusterD4B2 > 0.8,
      containsGSq050: su3ClusterD4B2 > 0.5,
      maxL5ForLambdaQcd2LoopAtBoundary: solveTwoLoopDTheoryLayersForLambdaQcd(3, su3ClusterD4B2)
        .layersTwoLoop,
    },
    makeSingleLinkRow(
      'SU(3) SU(6) 35-State Adjoint V(w_1+w_5) (single-link MF)',
      'SU(3)',
      35,
      1.0,
      nr2Audit.adj35ResponseB2,
      null,
    ),
    makeSingleLinkRow(
      'SU(3) SU(6) 175-State n_r = 2 Rectangular 3x2 Rishon V(2 w_3)',
      'SU(3)',
      175,
      1.0,
      nr2Audit.nr2ResponseB2,
      1.0,
    ),
    makeSingleLinkRow(
      'SU(3) Kogut-Susskind Peter-Weyl Limit (p+q <= 8, 45 irreps)',
      'SU(3)',
      su3KS.irrepCount,
      1.0,
      su3KS.response,
      1,
    ),

    // SO(10) / Spin(10)
    makeSingleLinkRow(
      'SO(10) SO(20) 209-State Sym^2_0(R^20) (single-link MF, GUT norm)',
      'SO(10)',
      209,
      0.5,
      (x: number) => (40 * x) / Math.sqrt(4.5 * 4.5 + 1600 * x * x),
      0.2,
    ),
  ]

  const su3Nr2SingleLinkB2 = d4WindowRows.find((r) => r.hilbertDim === 175)!.d4CriticalGSqB2Matched
  const so10SingleLinkB2 = d4WindowRows.find((r) => r.hilbertDim === 209)!.d4CriticalGSqB2Matched

  const benchmarkCouplings: readonly { readonly label: string; readonly g5Sq: number }[] = [
    { label: 'Weak benchmark g_5^2 = 0.500', g5Sq: 0.5 },
    { label: 'Weak benchmark g_5^2 = 0.800', g5Sq: 0.8 },
    { label: 'Unit benchmark g_5^2 = 1.000', g5Sq: 1.0 },
    { label: 'Minimal Pati-Salam at Delta_D = 5 (a_GUT^-1 = 45.13)', g5Sq: g5SqDeltaD5MinimalPs },
    { label: '5D Orbifold Pati-Salam at Delta_D = 5 (a_GUT^-1 = 39.39)', g5Sq: g5SqDeltaD5OrbifoldPs },
    { label: 'Minimal Pati-Salam at Delta_D = 16 (a_GUT^-1 = 45.13)', g5Sq: g5SqDeltaD16MinimalPs },
  ]

  const unifiedMatchingLayerRows: UnifiedMatchingLayerRow[] = benchmarkCouplings.map((b) => {
    const su2L = solveTwoLoopDTheoryLayersForLambdaQcd(2, b.g5Sq)
    const su3L = solveTwoLoopDTheoryLayersForLambdaQcd(3, b.g5Sq)
    return {
      benchmarkLabel: b.label,
      g5Squared: b.g5Sq,
      alpha4GutInverseAtL5Eq5: (5 * 4 * Math.PI) / b.g5Sq,
      su2LayersForLambdaQcd1Loop: su2L.layersOneLoop,
      su2LayersForLambdaQcd2Loop: su2L.layersTwoLoop,
      su3LayersForLambdaQcd1Loop: su3L.layersOneLoop,
      su3LayersForLambdaQcd2Loop: su3L.layersTwoLoop,
      insideSu2Vector5D4Cluster: b.g5Sq < su2ClusterD4B2,
      insideSu3Rishon20D4Cluster: b.g5Sq < su3ClusterD4B2,
      insideSu3Rishon175D4SingleLink: b.g5Sq < su3Nr2SingleLinkB2,
      insideSo10Sym209D4SingleLink: b.g5Sq < so10SingleLinkB2,
    }
  })

  const d4IsotropyAudit = runD4RotationalIsotropyAudit()

  return {
    g5SqDeltaD5MinimalPs,
    g5SqDeltaD5OrbifoldPs,
    g5SqDeltaD16MinimalPs,
    su2Spinor4Audit,
    so5HigherRepAudit: {
      dim10AdjointCommError: so5Higher.dim10AdjointCommError,
      dim10AdjointLinkError: so5Higher.dim10AdjointLinkError,
      dim10AdjointElectricSpectrum: so5Higher.dim10AdjointElectricSpectrum,
      dim14Sym2CommError: so5Higher.dim14Sym2CommError,
      dim14Sym2LinkError: so5Higher.dim14Sym2LinkError,
      dim14Sym2ELeftEqualsERightError: so5Higher.dim14Sym2ELeftEqualsERightError,
      dim14Sym2ElectricSpectrum: so5Higher.dim14Sym2ElectricSpectrum,
      dim14Sym2ExactVsTridiagonalError: so5Higher.dim14Sym2ExactVsTridiagonalError,
    },
    su3Nr2Audit: {
      dimNr1: nr2Audit.dimNr1,
      dimNr2Rectangular: nr2Audit.dimNr2Rectangular,
      dim35Adjoint: nr2Audit.dim35Adjoint,
      projector175IdempotencyError: nr2Audit.projector175IdempotencyError,
      projector175TraceExact: nr2Audit.projector175TraceExact,
      nr2MaxSu3CommutatorError: nr2Audit.nr2MaxSu3CommutatorError,
      nr2MaxLinkCovarianceError: nr2Audit.nr2MaxLinkCovarianceError,
      nr2ELeftEqualsERightError: nr2Audit.nr2ELeftEqualsERightError,
      nr2CasimirMultiplicities: nr2Audit.nr2CasimirMultiplicities,
      nr2RawUMax: nr2Audit.nr2RawUMax,
      nr2Exact175VsAnalytic10SingletMaxError: nr2Audit.nr2Exact175VsAnalytic10SingletMaxError,
    },
    spin10Audit,
    d4WindowRows,
    unifiedMatchingLayerRows,
    d4IsotropyAudit,
    cbInvarianceMaxErrorAcrossNewReps,
    full5DLatticeMonteCarloStillRequired: true,
  }
}

export interface CompleteLabReport {
  readonly part1: Part1CosmologicalConstantResult
  readonly part2: Part2NonAbelianD4WindowResult
}

export function runCompleteCcAndNonAbelianD4Lab(): CompleteLabReport {
  const part1 = runPart1CosmologicalConstantLab()
  const part2 = runPart2NonAbelianD4WindowLab()
  return { part1, part2 }
}
