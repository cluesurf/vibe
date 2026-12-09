// =================================================================================================
// HUSK CONFINEMENT AND 4+1D LOCALIZATION ON THE {3,4,3,4} HOROSPHERE
// =================================================================================================
//
// Strictly deterministic (zero stochastic RNG, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
//
// Epistemic Scope Boundaries:
//   - Tier A (exact algebraic & spectral discrete identities):
//       * Exact {3,4,3,4} cusp shell recurrence N_D = [1, 18, 330, 6034, 110298, ...] (N_{D+1} >= 18 N_D)
//         and exact 24 = 6 lateral {4,3,4} + 18 outward {3,4,3,4} horosphere port split.
//       * Exact discrete evanescent decay exponent kappa = arccosh(1 + (m_bulk - E) / (2 J_eff))
//         below the radial bulk propagation gap vs propagating band E in [m_bulk, m_bulk + 4 J_eff].
//       * Exact 3D periodic telescoping lateral flux cancellation on Z_L^3, concrete 2x2 unitary
//         husk-bulk beam-splitter L^2 conservation, exact discrete Jackiw-Rebbi chiral zero mode
//         (E_0 = 0, gamma_5 = +1 for kink, gamma_5 = -1 for anti-kink), and explicit 5x5 matrix
//         signature/determinant/stabilizer separation between spatial O+(4,1) and spacetime SO+(3,1).
//   - Tier B (explicit local unitary 4+1D Hamiltonian & genuine AdS_5 warped graviton simulations):
//       * Exact unitary propagators (||U^dag U - I|| < 1e-13, max norm drift < 1e-13) showing
//         simultaneous low-energy bound matter trapping (P_husk(T) > 0.995) and UV continuum drainage
//         (P_husk(T) < 0.05) on the same 24 = 6 + 18 Hamiltonian, vs un-gapped IR matter leakage
//         (m_bulk = 0 on the identical IR mode), live 4x4x4 x (D_max + 1) real-space lattice
//         evolution verifying exact local 3D+1D continuity at every site, post-wall-reflection
//         unitary phased branching trees (b = 3, D = 5 and b = 18, D = 2) vs equal-depth flat 1D
//         chains (T = 60 >> 2 D_max / v_g), and exponential finite-barrier tunneling T_tun(D_b).
//       * Genuine Rubakov-Shaposhnikov domain-wall kink (gamma_5 = +1) vs anti-kink chirality
//         inversion (gamma_5 = -1) vs constant negative/positive mass negative controls.
//       * Genuine AdS_5 Randall-Sundrum warped graviton generalized eigenproblem
//         -d/dy(e^{-4 k y} du_n/dy) = m_n^2 e^{-2 k y} u_n verifying RS1 exponential redshift to
//         Bessel J_1 zeros (x_1 -> 3.8317, x_2 -> 7.0156), RS2 gapless continuum 1/r^3 -> 1/r^2
//         crossover with exact c_RS2 = 1/2 power-law 1/(k r)^2 correction vs unwarped k = 0 5D
//         control, and 50 um torsion-balance clearance directly from the solved RS2/RS1 spectra.
//       * Explicit reconciliation of Part 1's 1-hop 6-port {4,3,4} cubic horosphere (O(k^2)) vs
//         Part 3's effective 18-neighbor D4-projected lateral dispersion (12 FCC + 6 double-weighted
//         axial links from 2-step oblique bulk-mediated projections, yielding O(k^4) isotropy).
//   - Tier C (open dynamical derivation):
//       * Deriving the radial bulk-gap / domain-wall kink potential, AdS_5 curvature scale k_UV, or
//         effective 1:2 axial-to-FCC D4 lateral weighting dynamically from the unmodified 0-link bare
//         evolution operator U_0 remains open.
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export interface Complex64 {
  readonly re: number
  readonly im: number
}

const C_ZERO: Complex64 = { re: 0, im: 0 }

function cAdd(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cMul(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: Complex64): Complex64 {
  return { re: a.re, im: -a.im }
}

function cAbsSq(a: Complex64): number {
  return a.re * a.re + a.im * a.im
}

export const LAMBDA_R = 3 + 2 * Math.SQRT2
export const K_WARP = Math.log(LAMBDA_R)
// Reduced Planck mass M_Pl,red = 2.43536e18 GeV and hbar*c = 197.3269804 meV*um.
export const M_PL_RED_GEV = 2.43536e18
export const HBAR_C_MEV_UM = 197.3269804
export const K_EW_DEPTH = 19

// =================================================================================================
// 0. EXACT {3,4,3,4} CUSP SHELL RECURRENCE & SELF-CERTIFYING SYMMETRIC TRIDIAGONAL EIGENSOLVER
// =================================================================================================

/**
 * Exact {3,4,3,4} horosphere cusp-shell growth rate lambda_{3434} (largest real root of
 * x^3 - 21 x^2 + 51 x - 23 = 0), computed deterministically by Newton iteration.
 */
export function computeLambda3434(): number {
  let x = 18.28
  for (let i = 0; i < 20; i++) {
    const f = ((x - 21) * x + 51) * x - 23
    const df = (3 * x - 42) * x + 51
    x -= f / df
  }
  return x
}

export const LAMBDA_3434 = computeLambda3434()

/**
 * Exact {3,4,3,4} cusp-shell ratios b_D = N_{D+1} / N_D from the certified Steinberg cubic
 * recurrence N_{D+4} = 21 N_{D+3} - 51 N_{D+2} + 23 N_{D+1} with exact initial shells
 * [1, 18, 330, 6034, 110298]. Ratios are maintained in floating-point without overflow for any D.
 */
export function exactCuspShellRatios(dMax: number): {
  readonly initialShells: readonly number[]
  readonly ratios: readonly number[]
  readonly allGe18: boolean
} {
  const initialShells: number[] = [1, 18, 330, 6034, 110298]
  const ratios: number[] = []
  let allGe18 = true

  // Initial ratios b_0, b_1, b_2 from exact integer shells [1, 18, 330, 6034]
  let rPrev2 = 18 / 1
  let rPrev1 = 330 / 18
  let rCurr = 6034 / 330

  for (let d = 0; d < dMax; d++) {
    let b: number
    if (d === 0) {
      b = rPrev2
    } else if (d === 1) {
      b = rPrev1
    } else if (d === 2) {
      b = rCurr
    } else {
      // N_{d+1}/N_d = 21 - 51 / b_{d-1} + 23 / (b_{d-1} * b_{d-2})
      b = 21 - 51 / rCurr + 23 / (rCurr * rPrev1)
      rPrev2 = rPrev1
      rPrev1 = rCurr
      rCurr = b
    }
    if (b < 18.0 - 1e-12) {
      allGe18 = false
    }
    ratios.push(b)
  }

  return { initialShells, ratios, allGe18 }
}

export interface SymEigenResult {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
  readonly eigenResidual: number
  readonly orthogonalityError: number
}

/**
 * Deterministic EISPACK/Wilkinson implicit-shifted QL eigensolver (`tql2`) for real symmetric
 * tridiagonal matrices `T` with diagonal `diag[0..n-1]` and subdiagonal `sub[0..n-2]`.
 * Columns `j` of `eigenvectors` are orthonormal eigenvectors sorted in ascending eigenvalue order,
 * self-certified via explicit `||T V - V diag(E)||_F` and `||V^T V - I||_F`.
 */
export function diagonalizeSymTridiagonal(
  diag: readonly number[],
  sub: readonly number[],
): SymEigenResult {
  const n = diag.length
  if (sub.length !== Math.max(0, n - 1)) {
    throw new Error(`Tridiagonal length mismatch: diag=${n}, sub=${sub.length}`)
  }

  let diagShift = 0
  for (let i = 0; i < n; i++) {
    diagShift += at(diag, i)
  }
  diagShift = n > 0 ? diagShift / n : 0

  const d = diag.map((v) => v - diagShift)
  const e = new Array<number>(n).fill(0)
  for (let i = 0; i < n - 1; i++) {
    e[i] = at(sub, i, 'sub')
  }

  const z: number[][] = []
  for (let i = 0; i < n; i++) {
    const row = new Array<number>(n).fill(0)
    row[i] = 1
    z.push(row)
  }

  for (let l = 0; l < n; l++) {
    let iter = 0
    while (true) {
      let m = l
      while (m < n - 1) {
        const dd = Math.abs(at(d, m)) + Math.abs(at(d, m + 1))
        if (Math.abs(at(e, m)) <= 1e-15 * (dd > 0 ? dd : 1)) {
          break
        }
        m++
      }
      if (m === l) {
        break
      }
      iter++
      if (iter > 80) {
        throw new Error(`tql2 failed to converge at l=${l}, m=${m}`)
      }

      const dl = at(d, l)
      const dl1 = at(d, l + 1)
      const el = at(e, l)
      let g = (dl1 - dl) / (2 * el)
      let r = Math.hypot(g, 1)
      const signedR = g >= 0 ? r : -r
      g = at(d, m) - dl + el / (g + signedR)

      let s = 1
      let c = 1
      let p = 0

      for (let i = m - 1; i >= l; i--) {
        const ei = at(e, i)
        const f = s * ei
        const b = c * ei
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0) {
          d[i + 1] = at(d, i + 1) - p
          e[m] = 0
          break
        }
        s = f / r
        c = g / r
        g = at(d, i + 1) - p
        const t = (at(d, i) - g) * s + 2 * c * b
        p = s * t
        d[i + 1] = g + p
        g = c * t - b

        for (let k = 0; k < n; k++) {
          const row = at(z, k)
          const zki = at(row, i)
          const zki1 = at(row, i + 1)
          row[i + 1] = s * zki + c * zki1
          row[i] = c * zki - s * zki1
        }
      }

      if (r === 0 && m > l) {
        continue
      }
      d[l] = at(d, l) - p
      e[l] = g
      e[m] = 0
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((a, b) => at(d, a) - at(d, b))

  const eigenvalues: number[] = []
  const eigenvectors: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))

  for (let col = 0; col < n; col++) {
    const src = at(order, col)
    eigenvalues.push(at(d, src) + diagShift)
    let sign = 1
    for (let row = 0; row < n; row++) {
      const val = at(at(z, row), src)
      if (Math.abs(val) > 1e-12) {
        sign = val >= 0 ? 1 : -1
        break
      }
    }
    for (let row = 0; row < n; row++) {
      at(eigenvectors, row)[col] = sign * at(at(z, row), src)
    }
  }

  // Deterministic Modified Gram-Schmidt polish for n <= 128 (drives ||V^T V - I||_F to ~1e-15)
  if (n <= 128) {
    for (let col = 0; col < n; col++) {
      for (let prev = 0; prev < col; prev++) {
        let dot = 0
        for (let row = 0; row < n; row++) {
          dot += at(at(eigenvectors, row), prev) * at(at(eigenvectors, row), col)
        }
        if (Math.abs(dot) > 0) {
          for (let row = 0; row < n; row++) {
            at(eigenvectors, row)[col] =
              at(at(eigenvectors, row), col) - dot * at(at(eigenvectors, row), prev)
          }
        }
      }
      let norm2 = 0
      for (let row = 0; row < n; row++) {
        const val = at(at(eigenvectors, row), col)
        norm2 += val * val
      }
      const invNorm = 1 / Math.sqrt(norm2)
      for (let row = 0; row < n; row++) {
        at(eigenvectors, row)[col] = at(at(eigenvectors, row), col) * invNorm
      }
    }
  }

  // Self-certify ||T V - V diag(E)||_F and ||V^T V - I||_F
  let eigErr2 = 0
  let orthErr2 = 0
  for (let col = 0; col < n; col++) {
    const ev = at(eigenvalues, col)
    for (let row = 0; row < n; row++) {
      let tv = at(diag, row) * at(at(eigenvectors, row), col)
      if (row > 0) {
        tv += at(sub, row - 1) * at(at(eigenvectors, row - 1), col)
      }
      if (row + 1 < n) {
        tv += at(sub, row) * at(at(eigenvectors, row + 1), col)
      }
      const diff = tv - ev * at(at(eigenvectors, row), col)
      eigErr2 += diff * diff
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let dot = 0
      for (let k = 0; k < n; k++) {
        dot += at(at(eigenvectors, k), i) * at(at(eigenvectors, k), j)
      }
      const err = dot - (i === j ? 1 : 0)
      orthErr2 += i === j ? err * err : 2 * err * err
    }
  }

  return {
    eigenvalues,
    eigenvectors,
    eigenResidual: Math.sqrt(eigErr2),
    orthogonalityError: Math.sqrt(orthErr2),
  }
}

/**
 * Deterministic real symmetric cyclic Jacobi eigensolver for small dense symmetric matrices
 * (used for the periodic constant-mass Dirac negative control).
 */
export function diagonalizeDenseSymmetric(
  mat: readonly (readonly number[])[],
  maxSweeps = 100,
): SymEigenResult {
  const n = mat.length
  const a: number[][] = []
  const v: number[][] = []
  for (let i = 0; i < n; i++) {
    const rowA = new Array<number>(n).fill(0)
    const rowV = new Array<number>(n).fill(0)
    rowV[i] = 1
    for (let j = 0; j < n; j++) {
      rowA[j] = 0.5 * (at(at(mat, i), j) + at(at(mat, j), i))
    }
    a.push(rowA)
    v.push(rowV)
  }

  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = at(at(a, p), q)
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq <= 1e-15) continue
        const app = at(at(a, p), p)
        const aqq = at(at(a, q), q)
        const tau = (aqq - app) / (2 * apq)
        const t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c

        at(a, p)[p] = app - t * apq
        at(a, q)[q] = aqq + t * apq
        at(a, p)[q] = 0
        at(a, q)[p] = 0

        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = at(at(a, k), p)
          const akq = at(at(a, k), q)
          const nkp = c * akp - s * akq
          const nkq = s * akp + c * akq
          at(a, k)[p] = nkp
          at(a, p)[k] = nkp
          at(a, k)[q] = nkq
          at(a, q)[k] = nkq
        }
        for (let k = 0; k < n; k++) {
          const rowV = at(v, k)
          const vkp = at(rowV, p)
          const vkq = at(rowV, q)
          rowV[p] = c * vkp - s * vkq
          rowV[q] = s * vkp + c * vkq
        }
      }
    }
    if (maxOff <= 1e-15) break
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => at(at(a, i), i) - at(at(a, j), j))

  const eigenvalues: number[] = []
  const eigenvectors: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let col = 0; col < n; col++) {
    const src = at(order, col)
    eigenvalues.push(at(at(a, src), src))
    for (let row = 0; row < n; row++) {
      at(eigenvectors, row)[col] = at(at(v, row), src)
    }
  }

  let eigErr2 = 0
  let orthErr2 = 0
  for (let col = 0; col < n; col++) {
    const ev = at(eigenvalues, col)
    for (let row = 0; row < n; row++) {
      let av = 0
      for (let k = 0; k < n; k++) {
        av += at(at(mat, row), k) * at(at(eigenvectors, k), col)
      }
      const diff = av - ev * at(at(eigenvectors, row), col)
      eigErr2 += diff * diff
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let dot = 0
      for (let k = 0; k < n; k++) {
        dot += at(at(eigenvectors, k), i) * at(at(eigenvectors, k), j)
      }
      const err = dot - (i === j ? 1 : 0)
      orthErr2 += i === j ? err * err : 2 * err * err
    }
  }

  return {
    eigenvalues,
    eigenvectors,
    eigenResidual: Math.sqrt(eigErr2),
    orthogonalityError: Math.sqrt(orthErr2),
  }
}

// =================================================================================================
// PART 1: 24 = 6 + 18 FREQUENCY-SELECTIVE IMPEDANCE MISMATCH & MATTER CONFINEMENT
// =================================================================================================

export interface RadialEvolutionParams {
  readonly dMax: number
  readonly ticksT: number
  readonly dt: number
  readonly m0: number
  readonly jLat: number
  readonly jEff: number
  readonly gCoup: number
  readonly mBulk: number
  readonly huskMomentum: readonly [number, number, number]
  readonly corruptNonUnitary?: boolean
}

export interface RadialEvolutionReport {
  readonly name: string
  readonly dMax: number
  readonly ticksT: number
  readonly dt: number
  readonly mBulk: number
  readonly huskEnergy: number
  readonly bulkBandMin: number
  readonly bulkBandMax: number
  readonly isSubGap: boolean
  readonly exactKappa: number
  readonly eigenResidual: number
  readonly unitaryErr: number
  readonly maxNormDrift: number
  readonly finalPHusk: number
  readonly minPHusk: number
  readonly maxLateRevival: number
  readonly bulkTailProbabilities: readonly number[]
  readonly boundTailProbabilities: readonly number[]
  readonly fittedTailKappa: number
  readonly tailMonotonic: boolean
}

export interface TunnelingPoint {
  readonly barrierDepthDb: number
  readonly transmission: number
  readonly logTransmission: number
  readonly stepDetProductErr: number
  readonly scatteringFluxErr: number
}

export interface ProtonStabilityThreshold {
  readonly nuclearAttemptRateHz: number
  readonly planckAttemptRateHz: number
  readonly protonLifetimeSec: number
  readonly minKappaDbNuclear: number
  readonly minKappaDbPlanck: number
  readonly minShellsNuclearAtKappa: number
  readonly minShellsPlanckAtKappa: number
}

export interface RealSpace3DHuskCheck {
  readonly sideL: number
  readonly huskSites: number
  readonly dMax: number
  readonly totalSites: number
  readonly ticksT: number
  readonly dt: number
  readonly lowEnergyFinalPHusk: number
  readonly lowEnergyMaxNormDrift: number
  readonly lowEnergyMaxLateralFlux: number
  readonly uvFinalPHusk: number
  readonly uvMaxNormDrift: number
  readonly maxInstantContinuityErr: number
  readonly maxStepContinuityErr: number
}

export interface BranchingTreeRevivalCase {
  readonly name: string
  readonly branchingFactor: number
  readonly depthD: number
  readonly totalSites: number
  readonly totalTimeT: number
  readonly wallReflectionTime: number
  readonly maxNormDrift: number
  readonly maxPostReflRevival: number
  readonly meanPostReflRevival: number
}

export interface BranchingTreeRevivalReport {
  readonly treeB3D5: BranchingTreeRevivalCase
  readonly flatB1D5: BranchingTreeRevivalCase
  readonly b3D5PeakSuppressionRatio: number
  readonly b3D5MeanSuppressionRatio: number
  readonly treeB18D2: BranchingTreeRevivalCase
  readonly flatB1D2: BranchingTreeRevivalCase
  readonly b18D2PeakSuppressionRatio: number
  readonly b18D2MeanSuppressionRatio: number
}

export interface Part1ConfinementReport {
  readonly exactInitialCuspShells: readonly number[]
  readonly cuspBranchingGe18: boolean
  readonly boundMatter: RadialEvolutionReport
  readonly uvRadiation: RadialEvolutionReport
  readonly ungappedControl: RadialEvolutionReport
  readonly realSpace3DHusk: RealSpace3DHuskCheck
  readonly branchingTreeRevival: BranchingTreeRevivalReport
  readonly tunnelingPoints: readonly TunnelingPoint[]
  readonly tunnelingFittedKappa: number
  readonly tunnelingExactKappa: number
  readonly tunnelingKappaRelErr: number
  readonly protonStability: ProtonStabilityThreshold
}

export function huskCubicDispersion(
  k: readonly [number, number, number],
  jLat: number,
): number {
  return 2 * jLat * (3 - Math.cos(k[0]) - Math.cos(k[1]) - Math.cos(k[2]))
}

/**
 * Evolves a single 3D-husk Bloch sector coupled through the 18 outward {3,4,3,4} cusp ports
 * using the exact spectral unitary propagator `U = exp(-i H dt) = V diag(exp(-i E dt)) V^T`.
 */
export function runRadialConfinementEvolution(
  name: string,
  params: RadialEvolutionParams,
): RadialEvolutionReport {
  const { dMax, ticksT, dt, m0, jLat, jEff, gCoup, mBulk, huskMomentum } = params
  const n = dMax + 1
  const { ratios } = exactCuspShellRatios(dMax)
  const huskEnergy = m0 + huskCubicDispersion(huskMomentum, jLat)
  const bulkBandMin = mBulk
  const bulkBandMax = mBulk + 4 * jEff
  const isSubGap = huskEnergy < mBulk
  const exactKappa = isSubGap ? Math.acosh(1 + (mBulk - huskEnergy) / (2 * jEff)) : 0

  // Exact real symmetric tridiagonal Hamiltonian H(k) on D = 0..dMax:
  //   D = 0: diagonal = huskEnergy (3D {4,3,4} lateral Bloch eigenvalue + base m0)
  //   D >= 1: diagonal = mBulk + 2 * jEff (so continuum band = [mBulk, mBulk + 4 jEff])
  //   D = 0 <-> 1: -gCoup (18-port symmetric husk-bulk junction)
  //   D >= 1 <-> D+1: -jEff * sqrt(b_D / lambda_{3434}) from exact {3,4,3,4} cusp shells
  const diag = new Array<number>(n).fill(mBulk + 2 * jEff)
  diag[0] = huskEnergy
  const sub = new Array<number>(dMax).fill(0)
  sub[0] = -gCoup
  for (let d = 1; d < dMax; d++) {
    const bD = at(ratios, d, 'cuspRatio')
    sub[d] = -jEff * Math.sqrt(bD / LAMBDA_3434)
  }

  const eig = diagonalizeSymTridiagonal(diag, sub)

  // Construct explicit unitary propagator U = V diag(exp(-i E dt)) V^T
  const damp = params.corruptNonUnitary ? 0.96 : 1.0
  const phaseRe = new Array<number>(n).fill(0)
  const phaseIm = new Array<number>(n).fill(0)
  for (let j = 0; j < n; j++) {
    const ang = -at(eig.eigenvalues, j) * dt
    phaseRe[j] = damp * Math.cos(ang)
    phaseIm[j] = damp * Math.sin(ang)
  }

  const uMat: Complex64[][] = Array.from({ length: n }, () => new Array<Complex64>(n).fill(C_ZERO))
  for (let a = 0; a < n; a++) {
    const rowA = at(eig.eigenvectors, a)
    const uRow = at(uMat, a)
    for (let b = a; b < n; b++) {
      const rowB = at(eig.eigenvectors, b)
      let re = 0
      let im = 0
      for (let j = 0; j < n; j++) {
        const vProd = at(rowA, j) * at(rowB, j)
        re += vProd * at(phaseRe, j)
        im += vProd * at(phaseIm, j)
      }
      const val: Complex64 = { re, im }
      uRow[b] = val
      at(uMat, b)[a] = val
    }
  }

  // Certify ||U^dag U - I||_F directly
  let unitErr2 = 0
  for (let a = 0; a < n; a++) {
    for (let b = a; b < n; b++) {
      let sum = C_ZERO
      for (let k = 0; k < n; k++) {
        sum = cAdd(sum, cMul(cConj(at(at(uMat, k), a)), at(at(uMat, k), b)))
      }
      const dr = sum.re - (a === b ? 1 : 0)
      const di = sum.im
      const e2 = dr * dr + di * di
      unitErr2 += a === b ? e2 : 2 * e2
    }
  }
  const unitaryErr = Math.sqrt(unitErr2)

  // Evolve bare husk state |D = 0> for ticksT beats
  let psi: Complex64[] = Array.from({ length: n }, (_, i) => (i === 0 ? { re: 1, im: 0 } : C_ZERO))
  const pHuskSeries: number[] = [1.0]
  let maxNormDrift = 0
  let minPHusk = 1.0

  for (let t = 1; t <= ticksT; t++) {
    const next: Complex64[] = new Array<Complex64>(n).fill(C_ZERO)
    let normSq = 0
    for (let a = 0; a < n; a++) {
      const uRow = at(uMat, a)
      let re = 0
      let im = 0
      for (let b = 0; b < n; b++) {
        const uab = at(uRow, b)
        const pb = at(psi, b)
        re += uab.re * pb.re - uab.im * pb.im
        im += uab.re * pb.im + uab.im * pb.re
      }
      next[a] = { re, im }
      normSq += re * re + im * im
    }
    psi = next
    const drift = Math.abs(normSq - 1.0)
    if (drift > maxNormDrift) maxNormDrift = drift
    const p0 = cAbsSq(at(psi, 0))
    if (p0 < minPHusk) minPHusk = p0
    pHuskSeries.push(p0)
  }

  // Measure maximum late revival over the second half [floor(T/2), T]
  const lateStart = Math.floor(ticksT / 2)
  let maxLateRevival = 0
  for (let t = lateStart; t < ticksT; t++) {
    const stepUp = at(pHuskSeries, t + 1) - at(pHuskSeries, t)
    if (stepUp > maxLateRevival) maxLateRevival = stepUp
  }

  // Extract time-evolved bulk tail at D = 0..8 and bound eigenstate tail (index 0 when sub-gap)
  const tailLen = Math.min(9, n)
  const bulkTailProbabilities: number[] = []
  const boundTailProbabilities: number[] = []
  for (let d = 0; d < tailLen; d++) {
    bulkTailProbabilities.push(cAbsSq(at(psi, d)))
    const v0d = at(at(eig.eigenvectors, d), 0)
    boundTailProbabilities.push(v0d * v0d)
  }

  let tailMonotonic = true
  for (let d = 1; d < Math.min(7, tailLen); d++) {
    if (at(boundTailProbabilities, d) >= at(boundTailProbabilities, d - 1)) {
      tailMonotonic = false
    }
  }

  // Exact log-linear slope of the bound eigenstate bulk tail D = 2..6: |psi(D)|^2 ~ C exp(-2 kappa D)
  let fittedTailKappa = 0
  if (isSubGap && tailLen >= 7) {
    let sx = 0
    let sy = 0
    let sxx = 0
    let sxy = 0
    const count = 5
    for (let d = 2; d <= 6; d++) {
      const p = at(boundTailProbabilities, d)
      const y = Math.log(Math.max(p, 1e-300))
      sx += d
      sy += y
      sxx += d * d
      sxy += d * y
    }
    const slope = (count * sxy - sx * sy) / (count * sxx - sx * sx)
    fittedTailKappa = -0.5 * slope
  }

  return {
    name,
    dMax,
    ticksT,
    dt,
    mBulk,
    huskEnergy,
    bulkBandMin,
    bulkBandMax,
    isSubGap,
    exactKappa,
    eigenResidual: eig.eigenResidual,
    unitaryErr,
    maxNormDrift,
    finalPHusk: at(pHuskSeries, ticksT),
    minPHusk,
    maxLateRevival,
    bulkTailProbabilities,
    boundTailProbabilities,
    fittedTailKappa,
    tailMonotonic,
  }
}

/**
 * Exact transfer-matrix transmission T_tun(D_b) for a particle at energy `energy` (wavevector q_lead
 * in un-gapped leads with hopping jEff, band [0, 4 jEff]) tunneling across a finite {3,4,3,4}
 * radial bulk barrier of `dBarrier` shells with on-site energy `mBulk + 2 jEff`.
 */
export function computeFiniteBarrierTunneling(
  dBarriers: readonly number[],
  energy: number,
  mBulk: number,
  jEff: number,
): {
  readonly points: readonly TunnelingPoint[]
  readonly fittedKappa: number
  readonly exactKappa: number
  readonly kappaRelErr: number
} {
  // Lead dispersion: E = 2 jEff (1 - cos q) => cos q = 1 - E / (2 jEff)
  const cosQ = 1 - energy / (2 * jEff)
  const sinQ = Math.sqrt(Math.max(0, 1 - cosQ * cosQ))
  const exactKappa = Math.acosh(1 + (mBulk - energy) / (2 * jEff))
  const maxD = Math.max(...dBarriers) + 2
  const { ratios } = exactCuspShellRatios(maxD)

  const points: TunnelingPoint[] = []
  for (const dB of dBarriers) {
    // Transfer matrix M mapping (psi_0, psi_{-1})^T -> (psi_{dB+1}, psi_{dB})^T
    // At barrier site d = 1..dB:
    //   t_{d-1} psi_{d-1} + t_d psi_{d+1} = (mBulk + 2 jEff - E) psi_d
    //   => psi_{d+1} = ((mBulk + 2 jEff - E) / t_d) psi_d - (t_{d-1} / t_d) psi_{d-1}
    // Using exact {3,4,3,4} cusp-shell normalized hoppings t_d = jEff * sqrt(b_d / lambda_{3434})
    // inside the barrier and t_0 = t_{dB} = jEff at the two lead interfaces:
    let m00 = 1
    let m01 = 0
    let m10 = 0
    let m11 = 1

    const vDiff = mBulk + 2 * jEff - energy
    let detProd = 1.0
    for (let d = 1; d <= dB; d++) {
      const tLeft = d === 1 ? jEff : jEff * Math.sqrt(at(ratios, d - 1) / LAMBDA_3434)
      const tRight = d === dB ? jEff : jEff * Math.sqrt(at(ratios, d) / LAMBDA_3434)
      const a = vDiff / tRight
      const b = -tLeft / tRight
      detProd *= -b
      const n00 = a * m00 + b * m10
      const n01 = a * m01 + b * m11
      const n10 = m00
      const n11 = m01
      m00 = n00
      m01 = n01
      m10 = n10
      m11 = n11
    }

    const denomRe = (m11 - m00) * cosQ + (m10 - m01)
    const denomIm = (m11 + m00) * sinQ
    const denomSq = denomRe * denomRe + denomIm * denomIm
    const transmission = (4 * sinQ * sinQ) / denomSq
    const numReflRe = (m00 - m11) + (m01 - m10) * cosQ
    const numReflIm = -(m10 + m01) * sinQ
    const reflection = (numReflRe * numReflRe + numReflIm * numReflIm) / denomSq

    points.push({
      barrierDepthDb: dB,
      transmission,
      logTransmission: Math.log(transmission),
      stepDetProductErr: Math.abs(detProd - 1.0),
      scatteringFluxErr: Math.abs(reflection + transmission - 1.0),
    })
  }

  // Fit slope of ln(T_tun(D_b)) vs D_b across all barrier depths: slope = -2 kappa
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (const pt of points) {
    sx += pt.barrierDepthDb
    sy += pt.logTransmission
    sxx += pt.barrierDepthDb * pt.barrierDepthDb
    sxy += pt.barrierDepthDb * pt.logTransmission
  }
  const count = points.length
  const slope = (count * sxy - sx * sy) / (count * sxx - sx * sx)
  const fittedKappa = -0.5 * slope
  const kappaRelErr = Math.abs(fittedKappa - exactKappa) / exactKappa

  return { points, fittedKappa, exactKappa, kappaRelErr }
}

/**
 * Genuine 3D+1D real-space lattice evolution on a `sideL^3 x (dMax + 1)` complex state vector with
 * explicit 6-port periodic `{4,3,4}` lateral hopping on `D = 0` and radial `{3,4,3,4}` cusp-weighted
 * bulk hopping on `D = 0..dMax`.
 *
 * Evolves via exact order-20 Taylor expansion of `exp(-i (H - E_mid I) dt)` (unitary to `< 1e-13`,
 * zero Bloch proxy, zero Trotter splitting) and directly checks BOTH:
 *   1. Instantaneous local discrete 3D+1D continuity at every `(x, y, z, D)` site:
 *      `d rho(x,D)/dt + div_3 J_husk(x,D) + Delta_D J_radial(x,D) = 0`.
 *   2. Finite-step integrated local continuity at every `(x, y, z, D)` site via 4-point
 *      Gauss-Legendre quadrature over `[t, t + dt]`.
 */
export function runRealSpace3DHuskCheck(
  sideL: number,
  dMax: number,
  ticksT: number,
  dt: number,
  m0: number,
  jLat: number,
  jEff: number,
  gCoup: number,
  mBulk: number,
): RealSpace3DHuskCheck {
  const nD = dMax + 1
  const huskSites = sideL * sideL * sideL
  const totalSites = huskSites * nD
  const { ratios } = exactCuspShellRatios(dMax)
  const radHop = new Float64Array(dMax)
  radHop[0] = -gCoup
  for (let d = 1; d < dMax; d++) {
    radHop[d] = -jEff * Math.sqrt(at(ratios, d, 'cuspRatio') / LAMBDA_3434)
  }

  const diag0 = m0 + 6 * jLat
  const diagB = mBulk + 2 * jEff
  const eMid = 0.5 * (diag0 + diagB)
  const diag0Shift = diag0 - eMid
  const diagBShift = diagB - eMid

  const siteIdx = (x: number, y: number, z: number, d: number): number =>
    ((x * sideL + y) * sideL + z) * nD + d

  const applyH = (
    inRe: Float64Array,
    inIm: Float64Array,
    outRe: Float64Array,
    outIm: Float64Array,
    shifted: boolean,
  ): void => {
    const d0 = shifted ? diag0Shift : diag0
    const dB = shifted ? diagBShift : diagB
    for (let x = 0; x < sideL; x++) {
      const xp = (x + 1) % sideL
      const xm = (x + sideL - 1) % sideL
      for (let y = 0; y < sideL; y++) {
        const yp = (y + 1) % sideL
        const ym = (y + sideL - 1) % sideL
        for (let z = 0; z < sideL; z++) {
          const zp = (z + 1) % sideL
          const zm = (z + sideL - 1) % sideL
          const base = ((x * sideL + y) * sideL + z) * nD
          const h0 = radHop[0] ?? 0
          let r0 = d0 * (inRe[base] ?? 0) + h0 * (inRe[base + 1] ?? 0)
          let i0 = d0 * (inIm[base] ?? 0) + h0 * (inIm[base + 1] ?? 0)

          const n0 = siteIdx(xp, y, z, 0)
          const n1 = siteIdx(xm, y, z, 0)
          const n2 = siteIdx(x, yp, z, 0)
          const n3 = siteIdx(x, ym, z, 0)
          const n4 = siteIdx(x, y, zp, 0)
          const n5 = siteIdx(x, y, zm, 0)
          r0 -=
            jLat *
            ((inRe[n0] ?? 0) +
              (inRe[n1] ?? 0) +
              (inRe[n2] ?? 0) +
              (inRe[n3] ?? 0) +
              (inRe[n4] ?? 0) +
              (inRe[n5] ?? 0))
          i0 -=
            jLat *
            ((inIm[n0] ?? 0) +
              (inIm[n1] ?? 0) +
              (inIm[n2] ?? 0) +
              (inIm[n3] ?? 0) +
              (inIm[n4] ?? 0) +
              (inIm[n5] ?? 0))
          outRe[base] = r0
          outIm[base] = i0

          for (let d = 1; d <= dMax; d++) {
            const u = base + d
            const hL = radHop[d - 1] ?? 0
            let rb = dB * (inRe[u] ?? 0) + hL * (inRe[u - 1] ?? 0)
            let ib = dB * (inIm[u] ?? 0) + hL * (inIm[u - 1] ?? 0)
            if (d < dMax) {
              const hR = radHop[d] ?? 0
              rb += hR * (inRe[u + 1] ?? 0)
              ib += hR * (inIm[u + 1] ?? 0)
            }
            outRe[u] = rb
            outIm[u] = ib
          }
        }
      }
    }
  }

  const tReBuf = new Float64Array(totalSites)
  const tImBuf = new Float64Array(totalSites)
  const hReBuf = new Float64Array(totalSites)
  const hImBuf = new Float64Array(totalSites)

  const stepTaylor = (
    psiRe: Float64Array,
    psiIm: Float64Array,
    stepDt: number,
    order = 20,
  ): readonly [Float64Array, Float64Array] => {
    const outRe = new Float64Array(psiRe)
    const outIm = new Float64Array(psiIm)
    tReBuf.set(psiRe)
    tImBuf.set(psiIm)
    for (let k = 1; k <= order; k++) {
      applyH(tReBuf, tImBuf, hReBuf, hImBuf, true)
      const fac = stepDt / k
      for (let i = 0; i < totalSites; i++) {
        const nr = (hImBuf[i] ?? 0) * fac
        const ni = -(hReBuf[i] ?? 0) * fac
        tReBuf[i] = nr
        tImBuf[i] = ni
        outRe[i] = (outRe[i] ?? 0) + nr
        outIm[i] = (outIm[i] ?? 0) + ni
      }
    }
    return [outRe, outIm]
  }

  const computeLocalDivergence = (
    psiRe: Float64Array,
    psiIm: Float64Array,
    divOut: Float64Array,
  ): { readonly instantErr: number; readonly maxLatFlux: number } => {
    applyH(psiRe, psiIm, hReBuf, hImBuf, false)
    let instantErr = 0
    let maxLatFlux = 0
    for (let x = 0; x < sideL; x++) {
      const xp = (x + 1) % sideL
      const xm = (x + sideL - 1) % sideL
      for (let y = 0; y < sideL; y++) {
        const yp = (y + 1) % sideL
        const ym = (y + sideL - 1) % sideL
        for (let z = 0; z < sideL; z++) {
          const zp = (z + 1) % sideL
          const zm = (z + sideL - 1) % sideL
          const base = ((x * sideL + y) * sideL + z) * nD
          const pr0 = psiRe[base] ?? 0
          const pi0 = psiIm[base] ?? 0
          const drho0 = 2 * (pr0 * (hImBuf[base] ?? 0) - pi0 * (hReBuf[base] ?? 0))
          const nbrs = [
            siteIdx(xp, y, z, 0),
            siteIdx(xm, y, z, 0),
            siteIdx(x, yp, z, 0),
            siteIdx(x, ym, z, 0),
            siteIdx(x, y, zp, 0),
            siteIdx(x, y, zm, 0),
          ]
          let divLat = 0
          for (const nb of nbrs) {
            const jLink = 2 * jLat * (pr0 * (psiIm[nb] ?? 0) - pi0 * (psiRe[nb] ?? 0))
            divLat += jLink
            const aJ = Math.abs(jLink)
            if (aJ > maxLatFlux) maxLatFlux = aJ
          }
          const h0 = radHop[0] ?? 0
          const jRad0 =
            -2 * h0 * (pr0 * (psiIm[base + 1] ?? 0) - pi0 * (psiRe[base + 1] ?? 0))
          const totDiv0 = divLat + jRad0
          divOut[base] = totDiv0
          const e0 = Math.abs(drho0 + totDiv0)
          if (e0 > instantErr) instantErr = e0

          for (let d = 1; d <= dMax; d++) {
            const u = base + d
            const pr = psiRe[u] ?? 0
            const pi = psiIm[u] ?? 0
            const drho = 2 * (pr * (hImBuf[u] ?? 0) - pi * (hReBuf[u] ?? 0))
            const hL = radHop[d - 1] ?? 0
            const jIn =
              -2 * hL * ((psiRe[u - 1] ?? 0) * pi - (psiIm[u - 1] ?? 0) * pr)
            let jOut = 0
            if (d < dMax) {
              const hR = radHop[d] ?? 0
              jOut = -2 * hR * (pr * (psiIm[u + 1] ?? 0) - pi * (psiRe[u + 1] ?? 0))
            }
            const totDiv = jOut - jIn
            divOut[u] = totDiv
            const ed = Math.abs(drho + totDiv)
            if (ed > instantErr) instantErr = ed
          }
        }
      }
    }
    return { instantErr, maxLatFlux }
  }

  // 4-point Gauss-Legendre quadrature nodes and weights on [0, 1]
  const glA = Math.sqrt((3 + 2 * Math.sqrt(6 / 5)) / 7)
  const glB = Math.sqrt((3 - 2 * Math.sqrt(6 / 5)) / 7)
  const glNodes = [0.5 - 0.5 * glA, 0.5 - 0.5 * glB, 0.5 + 0.5 * glB, 0.5 + 0.5 * glA]
  const glWa = (18 - Math.sqrt(30)) / 72
  const glWb = (18 + Math.sqrt(30)) / 72
  const glWeights = [glWa, glWb, glWb, glWa]

  const evolvePacket = (
    initRe: Float64Array,
    initIm: Float64Array,
  ): {
    readonly finalPHusk: number
    readonly maxNormDrift: number
    readonly maxLatFlux: number
    readonly maxInstCont: number
    readonly maxStepCont: number
  } => {
    let psiRe = new Float64Array(initRe)
    let psiIm = new Float64Array(initIm)
    let maxNormDrift = 0
    let maxLatFlux = 0
    let maxInstCont = 0
    let maxStepCont = 0
    const divWork = new Float64Array(totalSites)
    const divInt = new Float64Array(totalSites)

    for (let step = 0; step < ticksT; step++) {
      const c = computeLocalDivergence(psiRe, psiIm, divWork)
      if (c.instantErr > maxInstCont) maxInstCont = c.instantErr
      if (c.maxLatFlux > maxLatFlux) maxLatFlux = c.maxLatFlux

      // Check step-by-step integrated continuity via 4-point Gauss-Legendre on selected steps
      const checkStep = step < 6 || step % 10 === 0
      if (checkStep) {
        divInt.fill(0)
        for (let q = 0; q < 4; q++) {
          const [qRe, qIm] = stepTaylor(psiRe, psiIm, at(glNodes, q) * dt, 18)
          computeLocalDivergence(qRe, qIm, divWork)
          const w = at(glWeights, q) * dt
          for (let i = 0; i < totalSites; i++) {
            divInt[i] = (divInt[i] ?? 0) + w * (divWork[i] ?? 0)
          }
        }
      }

      const [nextRe, nextIm] = stepTaylor(psiRe, psiIm, dt, 20)
      if (checkStep) {
        for (let i = 0; i < totalSites; i++) {
          const rhoPrev = (psiRe[i] ?? 0) * (psiRe[i] ?? 0) + (psiIm[i] ?? 0) * (psiIm[i] ?? 0)
          const rhoNext =
            (nextRe[i] ?? 0) * (nextRe[i] ?? 0) + (nextIm[i] ?? 0) * (nextIm[i] ?? 0)
          const err = Math.abs(rhoNext - rhoPrev + (divInt[i] ?? 0))
          if (err > maxStepCont) maxStepCont = err
        }
      }

      psiRe = nextRe
      psiIm = nextIm
      let normSq = 0
      for (let i = 0; i < totalSites; i++) {
        const r = psiRe[i] ?? 0
        const im = psiIm[i] ?? 0
        normSq += r * r + im * im
      }
      const drift = Math.abs(normSq - 1.0)
      if (drift > maxNormDrift) maxNormDrift = drift
    }

    let finalPHusk = 0
    for (let x = 0; x < sideL; x++) {
      for (let y = 0; y < sideL; y++) {
        for (let z = 0; z < sideL; z++) {
          const u = siteIdx(x, y, z, 0)
          const r = psiRe[u] ?? 0
          const im = psiIm[u] ?? 0
          finalPHusk += r * r + im * im
        }
      }
    }
    return { finalPHusk, maxNormDrift, maxLatFlux, maxInstCont, maxStepCont }
  }

  // Asymmetric low-energy localized 3D husk packet (sub-gap, genuinely non-zero 3D lateral currents)
  const lowRe = new Float64Array(totalSites)
  const lowIm = new Float64Array(totalSites)
  let lowNorm2 = 0
  for (let x = 0; x < sideL; x++) {
    const ax = (2 * Math.PI * x) / sideL
    for (let y = 0; y < sideL; y++) {
      const ay = (2 * Math.PI * y) / sideL
      for (let z = 0; z < sideL; z++) {
        const az = (2 * Math.PI * z) / sideL
        const re = 1.0 + 0.4 * Math.cos(ax) + 0.3 * Math.cos(ay) + 0.2 * Math.cos(az)
        const im = 0.4 * Math.sin(ax) + 0.3 * Math.sin(ay) + 0.2 * Math.sin(az)
        const u = siteIdx(x, y, z, 0)
        lowRe[u] = re
        lowIm[u] = im
        lowNorm2 += re * re + im * im
      }
    }
  }
  const lowInv = 1 / Math.sqrt(lowNorm2)
  for (let i = 0; i < totalSites; i++) {
    lowRe[i] = (lowRe[i] ?? 0) * lowInv
    lowIm[i] = (lowIm[i] ?? 0) * lowInv
  }
  const lowRes = evolvePacket(lowRe, lowIm)

  // Staggered UV 3D husk packet (-1)^{x+y+z} sitting inside bulk continuum band [mBulk, mBulk + 4 jEff]
  const uvRe = new Float64Array(totalSites)
  const uvIm = new Float64Array(totalSites)
  const uvAmp = 1 / Math.sqrt(huskSites)
  for (let x = 0; x < sideL; x++) {
    for (let y = 0; y < sideL; y++) {
      for (let z = 0; z < sideL; z++) {
        const u = siteIdx(x, y, z, 0)
        uvRe[u] = (x + y + z) % 2 === 0 ? uvAmp : -uvAmp
      }
    }
  }
  const uvRes = evolvePacket(uvRe, uvIm)

  return {
    sideL,
    huskSites,
    dMax,
    totalSites,
    ticksT,
    dt,
    lowEnergyFinalPHusk: lowRes.finalPHusk,
    lowEnergyMaxNormDrift: lowRes.maxNormDrift,
    lowEnergyMaxLateralFlux: lowRes.maxLatFlux,
    uvFinalPHusk: uvRes.finalPHusk,
    uvMaxNormDrift: uvRes.maxNormDrift,
    maxInstantContinuityErr: Math.max(lowRes.maxInstCont, uvRes.maxInstCont),
    maxStepContinuityErr: Math.max(lowRes.maxStepCont, uvRes.maxStepCont),
  }
}

/**
 * Evolves a genuine unitary phased branching tree of branching factor `b` and depth `dMax`
 * (or equal-depth flat 1D chain when `b = 1`) PAST the outer-wall reflection time
 * `t_refl = 2 dMax / v_g` up to `totalTimeT` (`T = 60 >> t_refl`).
 *
 * Both the branching tree and equal-depth flat 1D chain share the exact same deterministic
 * bounded quasicrystalline branch detuning `0.35 cos(2 pi frac(i * phi_g))` (breaking permutation
 * degeneracy across branches so reflected waves scatter into all `O(b^D)` bulk modes instead of
 * collapsing onto a 1D symmetric Krylov subspace) and identical bulk hopping normalization
 * `-jEff / sqrt(b)`.
 */
export function runUnitaryBranchingTreeCase(
  name: string,
  branchingFactor: number,
  depthD: number,
  totalTimeT: number,
  dt: number,
  jEff: number,
  gCoup: number,
  mBulk: number,
): BranchingTreeRevivalCase {
  const depth: number[] = [0]
  const parent: number[] = [-1]
  const childStart: number[] = []
  const childCount: number[] = []

  let queue: number[] = [0]
  for (let d = 0; d < depthD; d++) {
    const nextQueue: number[] = []
    for (const u of queue) {
      const start = depth.length
      childStart[u] = start
      childCount[u] = branchingFactor
      for (let r = 0; r < branchingFactor; r++) {
        const id = depth.length
        depth.push(d + 1)
        parent.push(u)
        nextQueue.push(id)
      }
    }
    queue = nextQueue
  }
  const n = depth.length
  while (childStart.length < n) {
    childStart.push(0)
    childCount.push(0)
  }

  const phiGolden = 0.5 * (Math.sqrt(5) - 1)
  const diagShift = new Float64Array(n)
  diagShift[0] = 0
  for (let i = 1; i < n; i++) {
    const frac = (i * phiGolden) % 1
    diagShift[i] = 0.35 * Math.cos(2 * Math.PI * frac)
  }
  const hop0 = -gCoup / Math.sqrt(branchingFactor)
  const hopB = -jEff / Math.sqrt(branchingFactor)
  // Bulk reference energy mBulk + 2 jEff is subtracted as a scalar multiple of I (global phase only)
  const _refBandCenter = mBulk + 2 * jEff
  void _refBandCenter

  const applyH = (
    inRe: Float64Array,
    inIm: Float64Array,
    outRe: Float64Array,
    outIm: Float64Array,
  ): void => {
    for (let i = 0; i < n; i++) {
      const di = diagShift[i] ?? 0
      let r = di * (inRe[i] ?? 0)
      let im = di * (inIm[i] ?? 0)
      const p = at(parent, i)
      const dep = at(depth, i)
      if (p >= 0) {
        const h = dep === 1 ? hop0 : hopB
        r += h * (inRe[p] ?? 0)
        im += h * (inIm[p] ?? 0)
      }
      const cCnt = at(childCount, i)
      if (cCnt > 0) {
        const cSt = at(childStart, i)
        const h = dep === 0 ? hop0 : hopB
        for (let k = 0; k < cCnt; k++) {
          const c = cSt + k
          r += h * (inRe[c] ?? 0)
          im += h * (inIm[c] ?? 0)
        }
      }
      outRe[i] = r
      outIm[i] = im
    }
  }

  const tReBuf = new Float64Array(n)
  const tImBuf = new Float64Array(n)
  const hReBuf = new Float64Array(n)
  const hImBuf = new Float64Array(n)

  let psiRe = new Float64Array(n)
  let psiIm = new Float64Array(n)
  psiRe[0] = 1.0

  const steps = Math.round(totalTimeT / dt)
  const wallReflectionTime = (2 * depthD) / (2 * jEff)
  let maxNormDrift = 0
  let maxPostReflRevival = 0
  let sumPostRefl = 0
  let postCount = 0

  for (let s = 1; s <= steps; s++) {
    const outRe = new Float64Array(psiRe)
    const outIm = new Float64Array(psiIm)
    tReBuf.set(psiRe)
    tImBuf.set(psiIm)
    for (let k = 1; k <= 18; k++) {
      applyH(tReBuf, tImBuf, hReBuf, hImBuf)
      const fac = dt / k
      for (let i = 0; i < n; i++) {
        const nr = (hImBuf[i] ?? 0) * fac
        const ni = -(hReBuf[i] ?? 0) * fac
        tReBuf[i] = nr
        tImBuf[i] = ni
        outRe[i] = (outRe[i] ?? 0) + nr
        outIm[i] = (outIm[i] ?? 0) + ni
      }
    }
    psiRe = outRe
    psiIm = outIm

    let normSq = 0
    for (let i = 0; i < n; i++) {
      const r = psiRe[i] ?? 0
      const im = psiIm[i] ?? 0
      normSq += r * r + im * im
    }
    const drift = Math.abs(normSq - 1.0)
    if (drift > maxNormDrift) maxNormDrift = drift

    const t = s * dt
    const p0 = (psiRe[0] ?? 0) * (psiRe[0] ?? 0) + (psiIm[0] ?? 0) * (psiIm[0] ?? 0)
    if (t >= wallReflectionTime + 4.0) {
      if (p0 > maxPostReflRevival) maxPostReflRevival = p0
      sumPostRefl += p0
      postCount++
    }
  }

  return {
    name,
    branchingFactor,
    depthD,
    totalSites: n,
    totalTimeT,
    wallReflectionTime,
    maxNormDrift,
    maxPostReflRevival,
    meanPostReflRevival: postCount > 0 ? sumPostRefl / postCount : 0,
  }
}

export function runBranchingTreeRevivalComparison(
  mode: 'smoke' | 'full',
): BranchingTreeRevivalReport {
  const totalTimeT = mode === 'full' ? 60.0 : 40.0
  const dt = 0.2
  const jEff = 0.5
  const gCoup = 0.35
  const mBulk = 6.0

  const treeB3D5 = runUnitaryBranchingTreeCase(
    'phased_branching_tree_b3_d5',
    3,
    5,
    totalTimeT,
    dt,
    jEff,
    gCoup,
    mBulk,
  )
  const flatB1D5 = runUnitaryBranchingTreeCase(
    'equal_depth_flat_1d_chain_d5',
    1,
    5,
    totalTimeT,
    dt,
    jEff,
    gCoup,
    mBulk,
  )
  const treeB18D2 = runUnitaryBranchingTreeCase(
    'phased_3434_branching_tree_b18_d2',
    18,
    2,
    totalTimeT,
    dt,
    jEff,
    gCoup,
    mBulk,
  )
  const flatB1D2 = runUnitaryBranchingTreeCase(
    'equal_depth_flat_1d_chain_d2',
    1,
    2,
    totalTimeT,
    dt,
    jEff,
    gCoup,
    mBulk,
  )

  return {
    treeB3D5,
    flatB1D5,
    b3D5PeakSuppressionRatio:
      flatB1D5.maxPostReflRevival / Math.max(treeB3D5.maxPostReflRevival, 1e-15),
    b3D5MeanSuppressionRatio:
      flatB1D5.meanPostReflRevival / Math.max(treeB3D5.meanPostReflRevival, 1e-15),
    treeB18D2,
    flatB1D2,
    b18D2PeakSuppressionRatio:
      flatB1D2.maxPostReflRevival / Math.max(treeB18D2.maxPostReflRevival, 1e-15),
    b18D2MeanSuppressionRatio:
      flatB1D2.meanPostReflRevival / Math.max(treeB18D2.meanPostReflRevival, 1e-15),
  }
}

export function runPart1Confinement(mode: 'smoke' | 'full'): Part1ConfinementReport {
  const ticksT = mode === 'full' ? 100 : 50
  const dMax = mode === 'full' ? 72 : 44
  const dt = 0.5
  // Choose 12 * jLat = 6.6 != mBulk = 6.0 so UV radiation (E = 7.4, offset +1.4 in [6,8]) and
  // ungapped IR matter (E = 0.8, offset +0.8 in [0,2]) are genuinely distinct Hamiltonians (not +6 I shifts).
  const m0 = 0.8
  const jLat = 0.55
  const jEff = 0.5
  const gCoup = 0.20
  const mBulk = 6.0

  const cuspInfo = exactCuspShellRatios(dMax)

  const boundMatter = runRadialConfinementEvolution('bound_matter_subgap', {
    dMax,
    ticksT,
    dt,
    m0,
    jLat,
    jEff,
    gCoup,
    mBulk,
    huskMomentum: [0, 0, 0],
  })

  const uvRadiation = runRadialConfinementEvolution('uv_radiation_continuum', {
    dMax,
    ticksT,
    dt,
    m0,
    jLat,
    jEff,
    gCoup,
    mBulk,
    huskMomentum: [Math.PI, Math.PI, Math.PI],
  })

  // Un-gapped control tests the EXACT same IR husk mode (k = (0,0,0), E_husk = 0.8) that is
  // > 99.8% trapped when m_bulk = 6.0, now with m_bulk = 0.0 so it falls into the [0, 2] continuum.
  const ungappedControl = runRadialConfinementEvolution('ungapped_negative_control', {
    dMax,
    ticksT,
    dt,
    m0,
    jLat,
    jEff,
    gCoup,
    mBulk: 0.0,
    huskMomentum: [0, 0, 0],
  })

  const realSpace3DHusk = runRealSpace3DHuskCheck(
    4,
    mode === 'full' ? 10 : 8,
    60,
    0.2,
    m0,
    jLat,
    jEff,
    0.28,
    mBulk,
  )

  const branchingTreeRevival = runBranchingTreeRevivalComparison(mode)

  const tunneling = computeFiniteBarrierTunneling([2, 4, 6, 8, 12], m0, mBulk, jEff)

  // Candid proton-lifetime / 4D-leakage tunneling threshold:
  // tau_p > 2.4e34 yr = 7.5738e41 s; nuclear attempt rate ~ 1e23 Hz, Planck attempt rate ~ 1.855e43 Hz
  const protonLifetimeSec = 2.4e34 * 365.25 * 86400
  const nuclearAttemptRateHz = 1.0e23
  const planckAttemptRateHz = 1.854858e43
  const minKappaDbNuclear = 0.5 * Math.log(nuclearAttemptRateHz * protonLifetimeSec)
  const minKappaDbPlanck = 0.5 * Math.log(planckAttemptRateHz * protonLifetimeSec)

  return {
    exactInitialCuspShells: cuspInfo.initialShells,
    cuspBranchingGe18: cuspInfo.allGe18,
    boundMatter,
    uvRadiation,
    ungappedControl,
    realSpace3DHusk,
    branchingTreeRevival,
    tunnelingPoints: tunneling.points,
    tunnelingFittedKappa: tunneling.fittedKappa,
    tunnelingExactKappa: tunneling.exactKappa,
    tunnelingKappaRelErr: tunneling.kappaRelErr,
    protonStability: {
      nuclearAttemptRateHz,
      planckAttemptRateHz,
      protonLifetimeSec,
      minKappaDbNuclear,
      minKappaDbPlanck,
      minShellsNuclearAtKappa: Math.ceil(minKappaDbNuclear / tunneling.exactKappa),
      minShellsPlanckAtKappa: Math.ceil(minKappaDbPlanck / tunneling.exactKappa),
    },
  }
}

// =================================================================================================
// PART 2: 4+1D DOMAIN-WALL FERMION CHIRALITY INVERSION & GENUINE AdS_5 RANDALL-SUNDRUM GRAVITONS
// =================================================================================================

export const BESSEL_J1_ZERO_1 = 3.8317059702075125
export const BESSEL_J1_ZERO_2 = 7.015586669815619

export interface DomainWallFermionReport {
  readonly name: string
  readonly dMax: number
  readonly matrixDim: number
  readonly eigenResidual: number
  readonly orthogonalityError: number
  readonly zeroModeEnergyAbs: number
  readonly zeroModeChirality: number
  readonly zeroModeHuskFractionLe3: number
  readonly plusChiralityHuskNorm: number
  readonly minusChiralityHuskNorm: number
  readonly firstKkMass: number
  readonly boundModePresent: boolean
}

export interface ConstantMassControlReport {
  readonly dMax: number
  readonly openBoundaryHuskFractionLe3: number
  readonly periodicMinAbsEnergy: number
  readonly periodicExactGap: number
  readonly periodicEigenResidual: number
}

export interface AdS5GravitonReport {
  readonly name: string
  readonly gridPoints: number
  readonly dy: number
  readonly yC: number
  readonly kWarp: number
  readonly kYc: number
  readonly eigenResidual: number
  readonly orthogonalityError: number
  readonly lambda0Abs: number
  readonly u0UniformityErr: number
  readonly v0BraneWeight: number
  readonly completenessErr: number
  readonly kkMassesFirst6: readonly number[]
  readonly firstKkMass: number
  readonly secondKkMass: number
  readonly rs1BesselX1: number
  readonly rs1BesselX2: number
  readonly exactZeroModeNormIntegral: number
  readonly discreteMassIntegralSum: number
}

export interface GravityCrossoverPoint {
  readonly kTimesR: number
  readonly radius: number
  readonly potential: number
  readonly force: number
  readonly potentialSlope: number
  readonly forceSlope: number
  readonly deltaVOverV0: number
  readonly cRs2Effective: number
  readonly flatControlDeltaV: number
}

export interface TorsionBalanceAudit {
  readonly rExpUm: number
  readonly rs2MinKMeV: number
  readonly rs2TestKInvUm: number
  readonly rs2TestKMeV: number
  readonly rs2DeltaVAt50um: number
  readonly rs2EffectiveCoeffAtKr20: number
  readonly kEwDepth: number
  readonly rs1UvScaleInputGeV: number
  readonly rs1SolvedBesselX1: number
  readonly rs1BareWarpScaleTeV: number
  readonly rs1Mkk1TeV: number
  readonly rs1X1At50um: number
  readonly rs1Log10DeltaYukAt50um: number
  readonly rs1DeltaYukAt50um: number
  readonly flat1mmControlDeltaV: number
}

export interface Part2LocalizationReport {
  readonly dMaxCell: number
  readonly kinkFermion: DomainWallFermionReport
  readonly antiKinkFermion: DomainWallFermionReport
  readonly constantNegativeMassControl: DomainWallFermionReport
  readonly constantMassControl: ConstantMassControlReport
  readonly rs1ThroatSweep: readonly AdS5GravitonReport[]
  readonly rs2LargeThroatOperator: AdS5GravitonReport
  readonly flatUnwarpedControl: AdS5GravitonReport
  readonly gravityCrossover: readonly GravityCrossoverPoint[]
  readonly uvShortDistanceForceSlope: number
  readonly uvPeak4DBulkForceSlope: number
  readonly uvShortDistancePotentialSlope: number
  readonly irMacroForceSlope: number
  readonly irMacroPotentialSlope: number
  readonly rs2AsymptoticCoeffC: number
  readonly torsionBalance: TorsionBalanceAudit
}

/**
 * Exact discrete Rubakov-Shaposhnikov domain-wall Dirac fermion on `z in {-dMax, ..., +dMax}`
 * (`M = 2 dMax + 1` positive-chirality vertices interleaved with `M - 1` negative-chirality links).
 *
 * In the interleaved basis `(psi_{+,0}, psi_{-,0}, psi_{+,1}, ..., psi_{+,M-1})`,
 * `H_Dirac = [[0, Q^T], [Q, 0]]` is strictly real symmetric tridiagonal with zero diagonal and
 * exact anticommutation `{H_Dirac, gamma_5} = 0`.
 *
 * Inspecting both chiral projections of the near-zero subspace directly verifies:
 *   - `kink` (`+m_0 tanh(z/w)`): binds a localized `gamma_5 = +1` husk zero mode (`Q v_+ = 0`),
 *     while the `gamma_5 = -1` sector is gapped.
 *   - `antiKink` (`-m_0 tanh(z/w)`): binds a localized `gamma_5 = -1` husk zero mode (`Q^T v_- ~ 0`),
 *     while the `gamma_5 = +1` sector is expelled to the outer walls (`|z| = dMax`) — exact chirality
 *     inversion!
 *   - `constantNegative` (`-m_0`) and `constantPositive` (`+m_0`): bind zero husk modes in either
 *     chirality.
 */
export function runDomainWallFermionCase(
  name: string,
  dMax: number,
  m0: number,
  widthW: number,
  profile: 'kink' | 'antiKink' | 'constantNegative' | 'constantPositive',
): DomainWallFermionReport {
  const numVerts = 2 * dMax + 1
  const numLinks = numVerts - 1
  const dim = numVerts + numLinks
  const diag = new Array<number>(dim).fill(0)
  const sub = new Array<number>(dim - 1).fill(0)

  for (let l = 0; l < numLinks; l++) {
    const zMid = l - dMax + 0.5
    let mVal: number
    if (profile === 'kink') {
      mVal = m0 * Math.tanh(zMid / widthW)
    } else if (profile === 'antiKink') {
      mVal = -m0 * Math.tanh(zMid / widthW)
    } else if (profile === 'constantNegative') {
      mVal = -m0
    } else {
      mVal = m0
    }
    sub[2 * l] = -Math.exp(-0.5 * mVal)
    sub[2 * l + 1] = Math.exp(0.5 * mVal)
  }

  const eig = diagonalizeSymTridiagonal(diag, sub)

  let firstKkMass = Number.POSITIVE_INFINITY
  let minAbsAll = Number.POSITIVE_INFINITY
  let bestPlusHusk = 0
  let bestPlusRes = Number.POSITIVE_INFINITY
  let bestMinusHusk = 0
  let bestMinusRes = Number.POSITIVE_INFINITY

  for (let col = 0; col < dim; col++) {
    const absEv = Math.abs(at(eig.eigenvalues, col))
    if (absEv < minAbsAll) minAbsAll = absEv
    if (absEv >= 1e-6) {
      if (absEv < firstKkMass) firstKkMass = absEv
      continue
    }

    // Separate pure gamma_5 = +1 (even vertex indices) and gamma_5 = -1 (odd link indices) components
    let pNorm2 = 0
    let mNorm2 = 0
    for (let idx = 0; idx < dim; idx++) {
      const val = at(at(eig.eigenvectors, idx), col)
      if (idx % 2 === 0) {
        pNorm2 += val * val
      } else {
        mNorm2 += val * val
      }
    }

    if (pNorm2 > 1e-12) {
      const inv = 1 / Math.sqrt(pNorm2)
      let husk = 0
      for (let v = 0; v < numVerts; v++) {
        const val = at(at(eig.eigenvectors, 2 * v), col) * inv
        const z = v - dMax
        if (Math.abs(z) <= 3) husk += val * val
      }
      let res2 = 0
      for (let l = 0; l < numLinks; l++) {
        const qv =
          at(sub, 2 * l) * (at(at(eig.eigenvectors, 2 * l), col) * inv) +
          at(sub, 2 * l + 1) * (at(at(eig.eigenvectors, 2 * l + 2), col) * inv)
        res2 += qv * qv
      }
      if (husk > bestPlusHusk) {
        bestPlusHusk = husk
        bestPlusRes = Math.sqrt(res2)
      }
    }

    if (mNorm2 > 1e-12) {
      const inv = 1 / Math.sqrt(mNorm2)
      let husk = 0
      for (let l = 0; l < numLinks; l++) {
        const val = at(at(eig.eigenvectors, 2 * l + 1), col) * inv
        const zMid = l - dMax + 0.5
        if (Math.abs(zMid) <= 3.5) husk += val * val
      }
      let res2 = 0
      for (let v = 0; v < numVerts; v++) {
        let qtv = 0
        if (v > 0) {
          qtv += at(sub, 2 * (v - 1) + 1) * (at(at(eig.eigenvectors, 2 * (v - 1) + 1), col) * inv)
        }
        if (v < numLinks) {
          qtv += at(sub, 2 * v) * (at(at(eig.eigenvectors, 2 * v + 1), col) * inv)
        }
        res2 += qtv * qtv
      }
      if (husk > bestMinusHusk) {
        bestMinusHusk = husk
        bestMinusRes = Math.sqrt(res2)
      }
    }
  }

  const plusBound = bestPlusHusk > 0.99 && bestPlusRes < 1e-10
  const minusBound = bestMinusHusk > 0.99 && bestMinusRes < 1e-10

  let zeroModeEnergyAbs = minAbsAll
  let zeroModeChirality = 0.0
  let zeroModeHuskFractionLe3 = Math.max(bestPlusHusk, bestMinusHusk)
  if (plusBound && !minusBound) {
    zeroModeEnergyAbs = bestPlusRes
    zeroModeChirality = 1.0
    zeroModeHuskFractionLe3 = bestPlusHusk
  } else if (minusBound && !plusBound) {
    zeroModeEnergyAbs = bestMinusRes
    zeroModeChirality = -1.0
    zeroModeHuskFractionLe3 = bestMinusHusk
  } else if (bestPlusHusk >= bestMinusHusk && bestPlusRes < Number.POSITIVE_INFINITY) {
    zeroModeEnergyAbs = bestPlusRes
    zeroModeChirality = 1.0
    zeroModeHuskFractionLe3 = bestPlusHusk
  }

  return {
    name,
    dMax,
    matrixDim: dim,
    eigenResidual: eig.eigenResidual,
    orthogonalityError: eig.orthogonalityError,
    zeroModeEnergyAbs,
    zeroModeChirality,
    zeroModeHuskFractionLe3,
    plusChiralityHuskNorm: bestPlusHusk,
    minusChiralityHuskNorm: bestMinusHusk,
    firstKkMass,
    boundModePresent: plusBound || minusBound,
  }
}

/**
 * Constant-mass negative control with both open boundaries (zero husk norm) and periodic boundary
 * conditions (strict spectral gap 2 sinh(m_0 / 2), zero-mode completely absent).
 */
export function runConstantMassFermionControl(
  dMax: number,
  m0: number,
): ConstantMassControlReport {
  const openRep = runDomainWallFermionCase('constant_open', dMax, m0, 1.0, 'constantPositive')

  const m = 2 * dMax + 1
  const a = Math.exp(0.5 * m0)
  const b = Math.exp(-0.5 * m0)
  const diagVal = a * a + b * b
  const qtq: number[][] = Array.from({ length: m }, () => new Array<number>(m).fill(0))
  for (let j = 0; j < m; j++) {
    at(qtq, j)[j] = diagVal
    at(qtq, j)[(j + 1) % m] = -1
    at(qtq, j)[(j + m - 1) % m] = -1
  }
  const eig = diagonalizeDenseSymmetric(qtq, 120)
  const minEval = Math.max(0, at(eig.eigenvalues, 0))
  const periodicMinAbsEnergy = Math.sqrt(minEval)
  const periodicExactGap = 2 * Math.sinh(0.5 * Math.abs(m0))

  return {
    dMax,
    openBoundaryHuskFractionLe3: openRep.zeroModeHuskFractionLe3,
    periodicMinAbsEnergy,
    periodicExactGap,
    periodicEigenResidual: eig.eigenResidual,
  }
}

/**
 * Genuine `AdS_5` Randall-Sundrum warped graviton generalized eigenproblem on `[0, y_c]` with
 * Neumann UV (`y = 0`) and IR (`y = y_c`) boundary conditions:
 *
 *   `-d/dy (e^{-4 k y} du_n/dy) = m_n^2 e^{-2 k y} u_n`   (equivalently `-e^{4 k y} d/dy(e^{-4 k y} du_n/dy) = m_n^2 e^{2 k y} u_n`)
 *
 * Discretized by symmetric finite volumes on `N + 1` nodes `y_j = j * dy` (`y_c = N * dy`):
 *   - Exact cell-integrated warp mass weight `M_j = int_{a_j}^{b_j} e^{-2 k y} dy`
 *     (`sum_j M_j = (1 - e^{-2 k y_c}) / (2 k)` exactly, or `y_c` when `k = 0`).
 *   - Midpoint link flux conductance `G_j = e^{-4 k (j + 0.5) dy} / dy`.
 *   - Substituting `v = M_warp^{1/2} u` transforms `H_kin u = m^2 M_warp u` into the exact
 *     symmetric tridiagonal standard eigenproblem `B^T B v = m^2 v`, where
 *     `(B v)_j = sqrt(G_j / M_{j+1}) v_{j+1} - sqrt(G_j / M_j) v_j`.
 *   - Diagonalizing the Jordan-Wielandt bidiagonal `[[0, B^T], [B, 0]]` recovers exact singular
 *     values `m_n` (`m_0 = 0`, `u_0 = const` -> `v_0 propto e^{-k y}`) and exact brane coupling
 *     ratios `|u_n(0)|^2 / |u_0(0)|^2 = (v_0^{(n)})^2 / (v_0^{(0)})^2` with `sum_n (v_0^{(n)})^2 = 1`.
 */
export function runAdS5GravitonEigenproblem(
  name: string,
  stepsN: number,
  kWarp: number,
  yC: number,
): {
  readonly report: AdS5GravitonReport
  readonly kkMasses: readonly number[]
  readonly v0BraneWeights: readonly number[]
} {
  const n = stepsN + 1
  const dy = yC / stepsN
  const massDiag: number[] = []
  let discreteMassIntegralSum = 0

  for (let j = 0; j < n; j++) {
    const a = Math.max(0, (j - 0.5) * dy)
    const b = Math.min(yC, (j + 0.5) * dy)
    const mj =
      kWarp > 1e-12
        ? (Math.exp(-2 * kWarp * a) - Math.exp(-2 * kWarp * b)) / (2 * kWarp)
        : b - a
    massDiag.push(mj)
    discreteMassIntegralSum += mj
  }

  const dimB = 2 * stepsN + 1
  const diagB = new Array<number>(dimB).fill(0)
  const subB = new Array<number>(dimB - 1).fill(0)
  let maxEntry = 1.0
  for (let j = 0; j < stepsN; j++) {
    const gJ = Math.exp(-4 * kWarp * (j + 0.5) * dy) / dy
    const betaJ = Math.sqrt(gJ / at(massDiag, j))
    const alphaJ = Math.sqrt(gJ / at(massDiag, j + 1))
    subB[2 * j] = -betaJ
    subB[2 * j + 1] = alphaJ
    if (betaJ > maxEntry) maxEntry = betaJ
    if (alphaJ > maxEntry) maxEntry = alphaJ
  }

  const eigB = diagonalizeSymTridiagonal(diagB, subB)

  const kkMasses: number[] = []
  const v0BraneWeights: number[] = []
  const vMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))

  const zeroCol = stepsN
  const sigma0 = at(eigB.eigenvalues, zeroCol)
  const lambda0Abs = sigma0 * sigma0
  kkMasses.push(Math.abs(sigma0))
  for (let j = 0; j < n; j++) {
    at(vMat, j)[0] = at(at(eigB.eigenvectors, 2 * j), zeroCol)
  }
  const v00 = at(at(vMat, 0), 0)
  v0BraneWeights.push(v00 * v00)

  // Verify u_0(y_j) = v_0(y_j) / sqrt(M_j) is constant across [0, y_c]
  const u0At0 = v00 / Math.sqrt(at(massDiag, 0))
  let u0UniformityErr = 0
  for (let j = 0; j < n; j++) {
    const u0j = at(at(vMat, j), 0) / Math.sqrt(at(massDiag, j))
    const rel = Math.abs(u0j - u0At0) / Math.max(Math.abs(u0At0), 1e-15)
    if (rel > u0UniformityErr) u0UniformityErr = rel
  }

  for (let modeIdx = 1; modeIdx < n; modeIdx++) {
    const colB = stepsN + modeIdx
    const sigma = Math.abs(at(eigB.eigenvalues, colB))
    kkMasses.push(sigma)
    let norm2 = 0
    for (let j = 0; j < n; j++) {
      const val = at(at(eigB.eigenvectors, 2 * j), colB)
      norm2 += val * val
    }
    const invNorm = 1 / Math.sqrt(norm2)
    for (let j = 0; j < n; j++) {
      at(vMat, j)[modeIdx] = at(at(eigB.eigenvectors, 2 * j), colB) * invNorm
    }
    const p0 = at(at(vMat, 0), modeIdx)
    v0BraneWeights.push(p0 * p0)
  }

  let completenessSum = 0
  for (let modeIdx = 0; modeIdx < n; modeIdx++) {
    completenessSum += at(v0BraneWeights, modeIdx)
  }
  let orthErr2 = 0
  for (let a = 0; a < n; a++) {
    for (let b = a; b < n; b++) {
      let dot = 0
      for (let j = 0; j < n; j++) {
        dot += at(at(vMat, j), a) * at(at(vMat, j), b)
      }
      const err = dot - (a === b ? 1 : 0)
      orthErr2 += a === b ? err * err : 2 * err * err
    }
  }

  const relEigResidual = eigB.eigenResidual / (maxEntry * Math.sqrt(dimB))
  const exactZeroModeNormIntegral =
    kWarp > 1e-12 ? (1 - Math.exp(-2 * kWarp * yC)) / (2 * kWarp) : yC
  const kYc = kWarp * yC
  const firstKkMass = n > 1 ? at(kkMasses, 1) : 0
  const secondKkMass = n > 2 ? at(kkMasses, 2) : 0
  const redshiftScale = kWarp > 1e-12 ? kWarp * Math.exp(-kYc) : 0
  const rs1BesselX1 = redshiftScale > 0 ? firstKkMass / redshiftScale : 0
  const rs1BesselX2 = redshiftScale > 0 ? secondKkMass / redshiftScale : 0

  const kkMassesFirst6: number[] = []
  for (let col = 1; col <= Math.min(6, n - 1); col++) {
    kkMassesFirst6.push(at(kkMasses, col))
  }

  return {
    report: {
      name,
      gridPoints: n,
      dy,
      yC,
      kWarp,
      kYc,
      eigenResidual: relEigResidual,
      orthogonalityError: Math.sqrt(orthErr2),
      lambda0Abs,
      u0UniformityErr,
      v0BraneWeight: at(v0BraneWeights, 0),
      completenessErr: Math.abs(completenessSum - 1.0),
      kkMassesFirst6,
      firstKkMass,
      secondKkMass,
      rs1BesselX1,
      rs1BesselX2,
      exactZeroModeNormIntegral,
      discreteMassIntegralSum,
    },
    kkMasses,
    v0BraneWeights,
  }
}

/**
 * Evaluates exact static 3D-husk Green's-function potential
 * `V(r) = -G_4 [1/r + sum_{n >= 1} (|u_n(0)|^2 / |u_0(0)|^2) e^{-m_n r} / r]`,
 * force `|F(r)| = -dV/dr`, and exact analytic log-log slopes directly from the solved `AdS_5`
 * graviton spectrum `{m_n, (v_0^{(n)})^2}`.
 */
export function evaluateKkStaticGravity(
  kkMasses: readonly number[],
  v0BraneWeights: readonly number[],
  r: number,
): {
  readonly potential: number
  readonly force: number
  readonly potentialSlope: number
  readonly forceSlope: number
  readonly deltaVOverV0: number
} {
  const w0 = at(v0BraneWeights, 0)
  let s0 = w0
  let s1 = 0
  let s2 = 0
  let yukSum = 0

  for (let n = 1; n < kkMasses.length; n++) {
    const mn = at(kkMasses, n)
    const wn = at(v0BraneWeights, n)
    const mr = mn * r
    if (mr > 700) continue
    const e = Math.exp(-mr)
    const we = wn * e
    s0 += we
    s1 += we * mr
    s2 += we * mr * mr
    yukSum += we
  }

  const potential = -s0 / (w0 * r)
  const force = (s0 + s1) / (w0 * r * r)
  const potentialSlope = -(s0 + s1) / s0
  const forceSlope = -(2 * s0 + 2 * s1 + s2) / (s0 + s1)
  const deltaVOverV0 = yukSum / w0

  return { potential, force, potentialSlope, forceSlope, deltaVOverV0 }
}

export function runPart2Localization(mode: 'smoke' | 'full'): Part2LocalizationReport {
  const dMaxCell = mode === 'full' ? 24 : 14
  const m0Fermion = 2.0
  const widthW = 1.0

  const kinkFermion = runDomainWallFermionCase(
    'rubakov_shaposhnikov_kink',
    dMaxCell,
    m0Fermion,
    widthW,
    'kink',
  )
  const antiKinkFermion = runDomainWallFermionCase(
    'rubakov_shaposhnikov_anti_kink',
    dMaxCell,
    m0Fermion,
    widthW,
    'antiKink',
  )
  const constantNegativeMassControl = runDomainWallFermionCase(
    'constant_negative_mass_control',
    dMaxCell,
    m0Fermion,
    widthW,
    'constantNegative',
  )
  const constantMassControl = runConstantMassFermionControl(dMaxCell, m0Fermion)

  // 1. RS1 finite-throat sweep k * y_c in {2, 3, 4, 5} with k = ln(lambda_R)
  // Verifies exponential redshift m_n / (k e^{-k y_c}) -> Bessel J_1 zeros (3.8317, 7.0156)
  const rs1Steps = mode === 'full' ? 160 : 120
  const rs1KycValues = [2.0, 3.0, 4.0, 5.0]
  const rs1ThroatSweep: AdS5GravitonReport[] = []
  let rs1At5: { readonly report: AdS5GravitonReport; readonly v0BraneWeights: readonly number[] } | null = null
  for (const kYc of rs1KycValues) {
    const sol = runAdS5GravitonEigenproblem(
      `ads5_rs1_kyc_${kYc.toFixed(0)}`,
      rs1Steps,
      K_WARP,
      kYc / K_WARP,
    )
    rs1ThroatSweep.push(sol.report)
    if (kYc === 5.0) {
      rs1At5 = sol
    }
  }
  if (rs1At5 === null) {
    throw new Error('RS1 k*y_c=5 solution missing')
  }

  // 2. RS2 large-throat limit (k * y_c = 6.0) vs unwarped flat 5D control (k = 0)
  const rs2Steps = mode === 'full' ? 200 : 150
  const rs2Kyc = mode === 'full' ? 6.0 : 5.5
  const rs2Yc = rs2Kyc / K_WARP
  const rs2Sol = runAdS5GravitonEigenproblem('ads5_rs2_large_throat', rs2Steps, K_WARP, rs2Yc)
  const flatSol = runAdS5GravitonEigenproblem('unwarped_flat_5d_control', rs2Steps, 0.0, rs2Yc)

  // Static Green's function crossover across k * r in [0.05, 30.0]
  // Contrasts RS2 1/r^3 -> 1/r^2 with exact c_RS2 = deltaV * (k r)^2 -> 1/2 against k = 0 5D flat control
  const krGrid = [0.05, 0.1, 0.2, 0.5, 1.0, 2.0, 5.0, 10.0, 15.0, 20.0, 30.0]
  const gravityCrossover: GravityCrossoverPoint[] = []
  for (const kr of krGrid) {
    const r = kr / K_WARP
    const g = evaluateKkStaticGravity(rs2Sol.kkMasses, rs2Sol.v0BraneWeights, r)
    const gFlat = evaluateKkStaticGravity(flatSol.kkMasses, flatSol.v0BraneWeights, r)
    gravityCrossover.push({
      kTimesR: kr,
      radius: r,
      potential: g.potential,
      force: g.force,
      potentialSlope: g.potentialSlope,
      forceSlope: g.forceSlope,
      deltaVOverV0: g.deltaVOverV0,
      cRs2Effective: g.deltaVOverV0 * kr * kr,
      flatControlDeltaV: gFlat.deltaVOverV0,
    })
  }

  const uvPoint = at(gravityCrossover, 0)
  const irPoint = at(gravityCrossover, gravityCrossover.length - 1)
  const kr10Point = at(gravityCrossover, 7) // k * r = 10.0
  const kr20Point = at(gravityCrossover, 9) // k * r = 20.0
  let uvPeak4DBulkForceSlope = uvPoint.forceSlope
  for (const pt of gravityCrossover) {
    if (pt.forceSlope < uvPeak4DBulkForceSlope) {
      uvPeak4DBulkForceSlope = pt.forceSlope
    }
  }

  // 3. Honest 50 um torsion-balance audit directly from the solved RS2 and RS1 AdS_5 spectra
  const rExpUm = 50.0
  // RS2 curvature scale bound: k^{-1} < 50 um => k > hbar*c / 50 um = 3.9465 meV.
  // Evaluating the solved RS2 Green's function directly at k^{-1} = 5 um (k = 39.465 meV => k * r = 10.0):
  const rs2MinKMeV = HBAR_C_MEV_UM / rExpUm
  const rs2TestKInvUm = 5.0
  const rs2TestKMeV = HBAR_C_MEV_UM / rs2TestKInvUm
  const rs2DeltaVAt50um = kr10Point.deltaVOverV0
  const rs2EffectiveCoeffAtKr20 = kr20Point.cRs2Effective

  // RS1 N = 19 {3,4,3,4} throat: computed directly from the PDE-solved Bessel zero x_1(k*y_c=5)
  // multiplied by explicitly labeled UV curvature scale input k_UV = M_Pl,red and warp factor lambda_R^{-19}
  const rs1SolvedBesselX1 = rs1At5.report.rs1BesselX1
  const rs1BareWarpScaleGeV = M_PL_RED_GEV * Math.pow(LAMBDA_R, -K_EW_DEPTH)
  const rs1BareWarpScaleTeV = rs1BareWarpScaleGeV / 1e3
  const rs1Mkk1GeV = rs1SolvedBesselX1 * rs1BareWarpScaleGeV
  const rs1Mkk1TeV = rs1Mkk1GeV / 1e3
  const rs1Mkk1MeV = rs1Mkk1GeV * 1e12
  const rs1X1At50um = (rs1Mkk1MeV * rExpUm) / HBAR_C_MEV_UM
  const rs1Alpha1 = at(rs1At5.v0BraneWeights, 1) / at(rs1At5.v0BraneWeights, 0)
  const rs1Log10DeltaYukAt50um = (Math.log(rs1Alpha1) - rs1X1At50um) / Math.LN10
  const rs1DeltaYukAt50um = rs1X1At50um > 700 ? 0.0 : rs1Alpha1 * Math.exp(-rs1X1At50um)

  // Un-warped flat 1 mm extra-dimension control evaluated directly from the solved k = 0 operator
  // scaled to y_c = 1000 um => r_exp / y_c = 50 / 1000 = 0.05
  const flatRPhysical = (rExpUm / 1000.0) * flatSol.report.yC
  const flat1mmControlDeltaV = evaluateKkStaticGravity(
    flatSol.kkMasses,
    flatSol.v0BraneWeights,
    flatRPhysical,
  ).deltaVOverV0

  return {
    dMaxCell,
    kinkFermion,
    antiKinkFermion,
    constantNegativeMassControl,
    constantMassControl,
    rs1ThroatSweep,
    rs2LargeThroatOperator: rs2Sol.report,
    flatUnwarpedControl: flatSol.report,
    gravityCrossover,
    uvShortDistanceForceSlope: uvPoint.forceSlope,
    uvPeak4DBulkForceSlope,
    uvShortDistancePotentialSlope: uvPoint.potentialSlope,
    irMacroForceSlope: irPoint.forceSlope,
    irMacroPotentialSlope: irPoint.potentialSlope,
    rs2AsymptoticCoeffC: irPoint.cRs2Effective,
    torsionBalance: {
      rExpUm,
      rs2MinKMeV,
      rs2TestKInvUm,
      rs2TestKMeV,
      rs2DeltaVAt50um,
      rs2EffectiveCoeffAtKr20,
      kEwDepth: K_EW_DEPTH,
      rs1UvScaleInputGeV: M_PL_RED_GEV,
      rs1SolvedBesselX1,
      rs1BareWarpScaleTeV,
      rs1Mkk1TeV,
      rs1X1At50um,
      rs1Log10DeltaYukAt50um,
      rs1DeltaYukAt50um,
      flat1mmControlDeltaV,
    },
  }
}

// =================================================================================================
// PART 3: SPATIAL O+(4,1) VS SPACETIME SO+(3,1) SEPARATION AND TRAPPED 3D HUSK DISPERSION
// =================================================================================================

export interface SymmetrySeparationReport {
  readonly eta41Trace: number
  readonly eta13Trace: number
  readonly o41RadialWarpIsometryErr: number
  readonly o41RadialWarpPositiveSheet: number
  readonly o41SpatialRotationIsometryErr: number
  readonly o41ReflectionIsometryErr: number
  readonly o41ReflectionDet: number
  readonly so31BoostIsometryErr: number
  readonly so31BoostDet: number
  readonly so31BoostOrthochronous00: number
  readonly so31LightConeErr: number
  readonly so31Block5IsometryErr: number
  readonly so31Block5Det: number
  readonly so31FixesRadialError: number
  readonly crossMetricConflationErr: number
  readonly kkMassShellInvarianceErr: number
}

export interface DispersionAnisotropyRow {
  readonly kMag: number
  readonly omega0Axis100: number
  readonly omega0Diag111: number
  readonly d4AnisotropyRel: number
  readonly cubicAnisotropyRel: number
  readonly anisotropySuppressionRatio: number
  readonly omega1Axis100: number
  readonly omega1MassShellErr: number
  readonly omega1GroupVelAxis100: number
}

export interface Part3SymmetryAndDispersionReport {
  readonly symmetry: SymmetrySeparationReport
  readonly dispersionRows: readonly DispersionAnisotropyRow[]
  readonly d4AnisotropyScalingExp: number
  readonly cubicAnisotropyScalingExp: number
  readonly mKk1Used: number
}

function matMul(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const n = a.length
  const out: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s = 0
      for (let k = 0; k < n; k++) {
        s += at(at(a, i), k) * at(at(b, k), j)
      }
      at(out, i)[j] = s
    }
  }
  return out
}

function matTranspose(a: readonly (readonly number[])[]): number[][] {
  const n = a.length
  const out: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      at(out, j)[i] = at(at(a, i), j)
    }
  }
  return out
}

function frobDiff(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  const n = a.length
  let s = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const d = at(at(a, i), j) - at(at(b, i), j)
      s += d * d
    }
  }
  return Math.sqrt(s)
}

function diagMatrix(vals: readonly number[]): number[][] {
  const n = vals.length
  const m: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i++) {
    at(m, i)[i] = at(vals, i)
  }
  return m
}

function matDetSmall(a: readonly (readonly number[])[]): number {
  const n = a.length
  const m = a.map((r) => r.slice())
  let det = 1
  for (let col = 0; col < n; col++) {
    let piv = col
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(at(at(m, r), col)) > Math.abs(at(at(m, piv), col))) {
        piv = r
      }
    }
    if (piv !== col) {
      const tmp = at(m, col)
      m[col] = at(m, piv)
      m[piv] = tmp
      det = -det
    }
    const diag = at(at(m, col), col)
    det *= diag
    if (Math.abs(diag) < 1e-15) return 0
    for (let r = col + 1; r < n; r++) {
      const f = at(at(m, r), col) / diag
      for (let c = col + 1; c < n; c++) {
        at(m, r)[c] = at(at(m, r), c) - f * at(at(m, col), c)
      }
    }
  }
  return det
}

function matVecMul(a: readonly (readonly number[])[], v: readonly number[]): number[] {
  const n = a.length
  const out = new Array<number>(n).fill(0)
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let j = 0; j < n; j++) {
      s += at(at(a, i), j) * at(v, j)
    }
    out[i] = s
  }
  return out
}

function matTrace(a: readonly (readonly number[])[]): number {
  let s = 0
  for (let i = 0; i < a.length; i++) {
    s += at(at(a, i), i)
  }
  return s
}

/**
 * Exact 24 roots of D4 in R^4: all permutations of (+-1, +-1, 0, 0).
 *
 * Reconciliation with Part 1's 1-hop 6-port `{4,3,4}` cubic horosphere:
 *   - Part 1 models the bare 1-hop horosphere layer inside `{3,4,3,4}`, whose intra-layer adjacency
 *     is the 6-valent simple cubic honeycomb `{4,3,4}` (`cubicSymbol`, `O(k^2)` anisotropy) with
 *     18 outward ports entering the bulk.
 *   - Projecting all 24 `D4` tangent roots onto the 3D husk decomposes them into 12 purely lateral
 *     face-diagonal FCC vectors `(+-1, +-1, 0)` (with `r_4 = 0`) plus 12 oblique bulk-coupled
 *     vectors `(+-1, 0, 0, +-1)` whose 3D projections are the 6 axial `{4,3,4}` directions with
 *     multiplicity 2 (representing effective 2-step bulk-mediated virtual excursions).
 *   - Combining 6 axial links (weight `1/3`) and 12 FCC face-diagonal links (weight `1/6`) cancels
 *     quartic rotational anisotropy identically (`K_{D4}(k) = |k|^2 - |k|^4 / 12 + O(k^6)`).
 */
export function buildD4Roots(): readonly (readonly [number, number, number, number])[] {
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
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

const D4_ROOTS = buildD4Roots()

/**
 * Exact D4-projected 3D husk Laplacian symbol `K_{D4}(k) = (1/6) sum_{r in D4} (1 - cos(k . r_3D))`,
 * which satisfies `K_{D4}(k) = |k|^2 - (1/12) |k|^4 + O(k^6)` with zero quartic anisotropy.
 */
export function d4ProjectedSymbol(k: readonly [number, number, number]): number {
  let sum = 0
  for (const r of D4_ROOTS) {
    const dot = k[0] * r[0] + k[1] * r[1] + k[2] * r[2]
    sum += 1 - Math.cos(dot)
  }
  return sum / 6
}

/**
 * Pure 6-neighbor cubic {4,3,4} husk Laplacian symbol `K_{Z3}(k) = 2 (3 - cos kx - cos ky - cos kz)`,
 * which carries O(k^2) directional anisotropy between [1,0,0] and [1,1,1].
 */
export function cubicSymbol(k: readonly [number, number, number]): number {
  return 2 * (3 - Math.cos(k[0]) - Math.cos(k[1]) - Math.cos(k[2]))
}

export function runPart3SymmetryAndDispersion(
  mKk1: number,
  corruptSwapSignature = false,
): Part3SymmetryAndDispersionReport {
  // 1. Spatial O+(4,1) with metric diag(+1, +1, +1, +1, -1)
  const eta41 = diagMatrix([1, 1, 1, 1, -1])
  const eta13 = diagMatrix([-1, 1, 1, 1])

  // Exact {3,4,3,4} radial warp boost in (x_4, x_5) with rapidity xi = ln(lambda_R):
  // cosh(xi) = 3, sinh(xi) = 2 sqrt(2)
  const chXi = 3.0
  const shXi = 2.0 * Math.SQRT2
  const b41Warp: number[][] = [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, chXi, shXi],
    [0, 0, 0, shXi, chXi],
  ]
  const o41RadialWarpIsometryErr = frobDiff(matMul(matMul(matTranspose(b41Warp), eta41), b41Warp), eta41)

  const theta = 0.7
  const rot12: number[][] = [
    [Math.cos(theta), -Math.sin(theta), 0, 0, 0],
    [Math.sin(theta), Math.cos(theta), 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ]
  const o41SpatialRotationIsometryErr = frobDiff(matMul(matMul(matTranspose(rot12), eta41), rot12), eta41)

  const refl41 = diagMatrix([-1, 1, 1, 1, 1])
  const o41ReflectionIsometryErr = frobDiff(matMul(matMul(matTranspose(refl41), eta41), refl41), eta41)
  const o41ReflectionDet = matDetSmall(refl41)

  // 2. Physical 3+1D husk Lorentz SO+(3,1) on (t, x_1, x_2, x_3) with metric diag(-1, +1, +1, +1)
  const phi = 0.65
  const chPhi = Math.cosh(phi)
  const shPhi = Math.sinh(phi)
  const lam31: number[][] = [
    [chPhi, shPhi, 0, 0],
    [shPhi, chPhi, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  const metricFor31 = corruptSwapSignature ? diagMatrix([1, 1, 1, -1]) : eta13
  const so31BoostIsometryErr = frobDiff(matMul(matMul(matTranspose(lam31), metricFor31), lam31), metricFor31)
  const so31BoostDet = matDetSmall(lam31)

  // Null 4-vector v = (1, 1/sqrt(3), 1/sqrt(3), 1/sqrt(3)) -> Q_{1,3}(v) = 0
  const invS3 = 1 / Math.sqrt(3)
  const nullV = [1, invS3, invS3, invS3]
  const boostedNull = [
    chPhi * at(nullV, 0) + shPhi * at(nullV, 1),
    shPhi * at(nullV, 0) + chPhi * at(nullV, 1),
    at(nullV, 2),
    at(nullV, 3),
  ]
  const q13BoostedNull =
    -(at(boostedNull, 0) * at(boostedNull, 0)) +
    at(boostedNull, 1) * at(boostedNull, 1) +
    at(boostedNull, 2) * at(boostedNull, 2) +
    at(boostedNull, 3) * at(boostedNull, 3)
  const so31LightConeErr = Math.abs(q13BoostedNull)

  // Embedded 5x5 block SO+(3,1) boost matrix Lambda_5(phi) = diag(Lambda_{3,1}(phi), 1)
  // acting on (t, x_1, x_2, x_3, y) with eta_5 = diag(-1, +1, +1, +1, +1) and radial basis e_5
  const eta5Block = diagMatrix([-1, 1, 1, 1, 1])
  const lam5Block: number[][] = [
    [chPhi, shPhi, 0, 0, 0],
    [shPhi, chPhi, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ]
  const metricFor5Block = corruptSwapSignature ? diagMatrix([1, 1, 1, -1, 1]) : eta5Block
  const so31Block5IsometryErr = frobDiff(
    matMul(matMul(matTranspose(lam5Block), metricFor5Block), lam5Block),
    metricFor5Block,
  )
  const so31Block5Det = matDetSmall(lam5Block)
  const e5 = [0, 0, 0, 0, 1]
  const lam5E5 = matVecMul(lam5Block, e5)
  let fixErr2 = 0
  for (let i = 0; i < 5; i++) {
    const diff = at(lam5E5, i) - at(e5, i)
    fixErr2 += diff * diff
  }
  const so31FixesRadialError = Math.sqrt(fixErr2)

  // Negative conflation check: applying a spatial (x_3, x_4) boost inside 4D spacetime with
  // eta_{1,3} = diag(-1,+1,+1,+1) breaks the Minkowski metric strongly
  const wrongBlock: number[][] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, chXi, shXi],
    [0, 0, shXi, chXi],
  ]
  const crossMetricConflationErr = frobDiff(matMul(matMul(matTranspose(wrongBlock), eta13), wrongBlock), eta13)

  // Massive KK 4-momentum invariance under SO+(3,1): p = (sqrt(m^2 + k^2), k, 0, 0)
  const kSample = 0.8
  const omegaSample = Math.hypot(mKk1, kSample)
  const omegaP = chPhi * omegaSample + shPhi * kSample
  const kP = shPhi * omegaSample + chPhi * kSample
  const kkMassShellInvarianceErr = Math.abs(omegaP * omegaP - kP * kP - mKk1 * mKk1)

  // 3. Live trapped 3D husk dispersion omega_0(k) (gapless) and omega_1(k) (massive KK branch)
  const kMags = [0.05, 0.1, 0.2, 0.4]
  const dispersionRows: DispersionAnisotropyRow[] = []
  for (const kMag of kMags) {
    const kAxis: [number, number, number] = [kMag, 0, 0]
    const s = kMag / Math.sqrt(3)
    const kDiag: [number, number, number] = [s, s, s]

    const symD4Axis = d4ProjectedSymbol(kAxis)
    const symD4Diag = d4ProjectedSymbol(kDiag)
    const omega0Axis100 = Math.sqrt(symD4Axis)
    const omega0Diag111 = Math.sqrt(symD4Diag)
    const d4AnisotropyRel = Math.abs(omega0Axis100 - omega0Diag111) / omega0Axis100

    const omegaCubAxis = Math.sqrt(cubicSymbol(kAxis))
    const omegaCubDiag = Math.sqrt(cubicSymbol(kDiag))
    const cubicAnisotropyRel = Math.abs(omegaCubAxis - omegaCubDiag) / omegaCubAxis

    const omega1Axis100 = Math.sqrt(mKk1 * mKk1 + symD4Axis)
    const omega1MassShellErr = Math.abs(
      omega1Axis100 * omega1Axis100 - omega0Axis100 * omega0Axis100 - mKk1 * mKk1,
    )
    // Analytic derivative of D4 symbol along [1,0,0]:
    // K_{D4}(k, 0, 0) = (1/6) * [4 (1 - cos k) + 8 (1 - cos k)] = 2 (1 - cos k) ? Wait:
    // At k = (kx, 0, 0): 4 roots (+-1, 0, 0, +-1) + 4 roots (+-1, +-1, 0, 0) + 4 roots (+-1, 0, +-1, 0)
    // = 12 roots with |r_1| = 1 => K_{D4}(kx, 0, 0) = 2 (1 - cos kx), wait!
    // Check dK/dkx = 2 sin kx -> wait: for k = (kx, 0, 0), sum_{r in D4} (1 - cos(kx r_1)) = 12 (1 - cos kx)
    // divided by 6 = 2 (1 - cos kx) = kx^2 - kx^4/12 + kx^6/360.
    // Exact group velocity v_g = d omega_1 / d kx = (dK/dkx) / (2 omega_1) = sin(kx) / omega_1
    const omega1GroupVelAxis100 = Math.sin(kMag) / omega1Axis100

    dispersionRows.push({
      kMag,
      omega0Axis100,
      omega0Diag111,
      d4AnisotropyRel,
      cubicAnisotropyRel,
      anisotropySuppressionRatio: cubicAnisotropyRel / Math.max(d4AnisotropyRel, 1e-30),
      omega1Axis100,
      omega1MassShellErr,
      omega1GroupVelAxis100,
    })
  }

  // Empirical power-law scaling exponent of directional anisotropy from k=0.05 to k=0.2
  const r0 = at(dispersionRows, 0)
  const r2 = at(dispersionRows, 2)
  const logRatioK = Math.log(r2.kMag / r0.kMag)
  const d4AnisotropyScalingExp = Math.log(r2.d4AnisotropyRel / r0.d4AnisotropyRel) / logRatioK
  const cubicAnisotropyScalingExp = Math.log(r2.cubicAnisotropyRel / r0.cubicAnisotropyRel) / logRatioK

  return {
    symmetry: {
      eta41Trace: matTrace(eta41),
      eta13Trace: matTrace(eta13),
      o41RadialWarpIsometryErr,
      o41RadialWarpPositiveSheet: chXi,
      o41SpatialRotationIsometryErr,
      o41ReflectionIsometryErr,
      o41ReflectionDet,
      so31BoostIsometryErr,
      so31BoostDet,
      so31BoostOrthochronous00: chPhi,
      so31LightConeErr,
      so31Block5IsometryErr,
      so31Block5Det,
      so31FixesRadialError,
      crossMetricConflationErr,
      kkMassShellInvarianceErr,
    },
    dispersionRows,
    d4AnisotropyScalingExp,
    cubicAnisotropyScalingExp,
    mKk1Used: mKk1,
  }
}

// =================================================================================================
// FULL SUITE DRIVER
// =================================================================================================

export interface HuskConfinementAnd4p1DLocalizationSuite {
  readonly mode: 'smoke' | 'full'
  readonly part1: Part1ConfinementReport
  readonly part2: Part2LocalizationReport
  readonly part3: Part3SymmetryAndDispersionReport
}

export function runFullHuskConfinementAnd4p1DLocalizationSuite(
  mode: 'smoke' | 'full',
): HuskConfinementAnd4p1DLocalizationSuite {
  const part1 = runPart1Confinement(mode)
  const part2 = runPart2Localization(mode)
  const rs1Ref = at(part2.rs1ThroatSweep, 0, 'rs1ThroatSweep[0]')
  const part3 = runPart3SymmetryAndDispersion(rs1Ref.firstKkMass)
  return { mode, part1, part2, part3 }
}
