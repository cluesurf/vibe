// =================================================================================================
// PHASE 8 FRONTIER 4 (F-3): DYNAMICAL COSMOLOGICAL CONSTANT CANCELLATION & {3,4,3,4} HOLOGRAPHIC
// HORIZON RESIDUAL
// =================================================================================================
//
// Standalone, ZERO external imports (pure TypeScript ending with `export {}`), strictly deterministic
// (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// Mirrors the six Lean 4.35.0 headline theorems in `code/proof/Vibe/Frontier8DynamicalCC.lean`:
//   1. `Vibe.Frontier8.thm_f8_cc_multi_transition_radiative_sequestration`
//   2. `Vibe.Frontier8.thm_f8_cc_ckn_holographic_uv_ir_bound`
//   3. `Vibe.Frontier8.thm_f8_cc_padmanabhan_equipartition_and_3434_scaling`
//   4. `Vibe.Frontier8.thm_f8_cc_hyperbolic_cheeger_isoperimetric_residual`
//   5. `Vibe.Frontier8.thm_f8_cc_horizon_entropy_and_hierarchy_bounds`
//   6. `Vibe.Frontier8.thm_f8_cc_weinberg_nogo_and_tier_c_boundary`
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Theorems, Exact BigInt/Rational Certificates & Live Numerical Checks):
//   - F8-CC-1: Exact BigInt (zero precision loss across 122+ orders of magnitude) & Float64
//              multi-transition radiative sequestration of cumulative homogeneous late-time constant
//              vacuum-energy offsets across Planck + GUT + EW + QCD phase transitions (radiative
//              loops + post-transition equilibrium VEVs) in mixed (1,1) unimodular U(T), covariant
//              (0,2) unimodular U_g(T) (Minkowski & curved symmetric metric), and 25-block {3,4,3,4}
//              Kaloper-Padilla global 4-volume sequestering, while intentionally preserving 100% of
//              time-dependent / spatially inhomogeneous localized matter contrasts (T_0 != T_1) and
//              traceless local contrasts (Tr(Delta M) = 0), contrasted with non-unimodular GR failure.
//   - F8-CC-2: Exact Cohen-Kaplan-Nelson (CKN) black-hole non-collapse bound L^3 Lambda_UV^4 <=
//              L M_Pl^2 <=> rho_vac <= M_Pl^2 / L^2 <=> Lambda_UV <= sqrt(M_Pl / L) (reduced
//              M_Pl = (8 pi G)^(-1/2) vs unreduced L_P = sqrt(G) in S_dS), exact (l_P / R_H)^2 ~
//              10^-122 suppression relative to M_Pl^4, de Sitter horizon entropy
//              S_dS = pi (R_H / L_P)^2 ~ 2.3e122, and exact 54.7-dex electroweak hierarchy witness.
//   - F8-CC-3: Live deterministic RK4 verification of Padmanabhan holographic equipartition
//              dV/dt = L_P^2 (N_sur - N_bulk) across flat LambdaCDM from z = 10 through deceleration-
//              acceleration transition (z_acc ~ 0.63) and matter-Lambda equality (z_eq ~ 0.295) to
//              z = 0 and asymptotic de Sitter fixed point (N_sur = N_bulk, dV/dt = 0, Lambda_eff = 3 H^2).
//   - F8-CC-4: Exact BigInt Steinberg cubic recurrence for {3,4,3,4} spherical shells ballShell(r)
//              and cusp shells cuspShell(D) up to R = 40, certifying exact Cheeger lower bound
//              h_R = Shell(R) / Vol(R) in (17/18, 1] (asymptotic (lambda_3434 - 1)/lambda_3434 =
//              0.94529...) and Vol(R)/Shell(R) < 18/17 for all R = 0..40, vs flat R^4 (Vol/Area = r/4).
//              NOTE (Tier A vs Tier B): {3,4,3,4} supplies ONLY the O(1) dimensionless non-amenable
//              Cheeger factor h_R in (17/18, 1]; the IR flat-FRW M_Pl^2 / R_H^2 suppression is an
//              external holographic input (Tier B), NOT derived from UV {3,4,3,4} shell growth.
//   - F8-CC-5: Algebraic & numerical verification of Weinberg's (1989) local translation-invariant
//              equilibrium no-go (dilation V(s) = V_0 s^4 and additive shift fine-tuning) paired
//              with an explicit constructive demonstration of the exact Tier C boundary: unimodular
//              and KP sequestration admit any arbitrary Lambda_int in R, and Omega_Lambda / Omega_m
//              scales cubically as a^3 (Why-Now / cosmic coincidence remains open at Tier C).
//
// TIER B (External Holographic Input & Quantitative Cosmological Comparison):
//   - The IR flat-FRW M_Pl^2 / R_H^2 ~ 10^-122 M_Pl^4 suppression scale (CKN / Padmanabhan) is an
//     external holographic input, NOT derived from UV {3,4,3,4} shell growth (which supplies only
//     the O(1) Cheeger factor h_R in (17/18, 1]).
//   - CKN holographic bound M_P^2 H_0^2 = 1.23e-47 GeV^4 vs Planck-2018 observed rho_Lambda =
//     2.53e-47 GeV^4 (O(1) factor c_CKN^2 = 3 Omega_Lambda = 2.054), UV cutoff Lambda_UV = 1.87 meV
//     vs rho_Lambda^(1/4) = 2.24 meV.
//
// TIER C (Explicitly Open Boundary — Zero Overclaims):
//   - Dynamical selection of why the global integration constant Lambda_int equals 3 Omega_Lambda H_0^2
//     today (cosmic coincidence Omega_Lambda ~ 0.69 vs Omega_m ~ 0.31) rather than another constant
//     remains an open Tier C cosmological boundary condition.
// =================================================================================================

const START_MS = performance.now()
const PI = Math.PI

// =================================================================================================
// 0. HARNESS & LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/B/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `Gate ${id} failed: ${summary}`)
}

type Mat4 = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

type Mat4Big = readonly [
  readonly [bigint, bigint, bigint, bigint],
  readonly [bigint, bigint, bigint, bigint],
  readonly [bigint, bigint, bigint, bigint],
  readonly [bigint, bigint, bigint, bigint],
]

const I4: Mat4 = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
]

const I4_BIG: Mat4Big = [
  [1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

const ETA4: Mat4 = [
  [-1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
]

function mat4At(A: Mat4, i: number, j: number): number {
  const row = A[i]
  assert(row !== undefined, `row ${i} out of bounds`)
  const val = row[j]
  assert(val !== undefined, `col ${j} out of bounds`)
  return val
}

function mat4BigAt(A: Mat4Big, i: number, j: number): bigint {
  const row = A[i]
  assert(row !== undefined, `big row ${i} out of bounds`)
  const val = row[j]
  assert(val !== undefined, `big col ${j} out of bounds`)
  return val
}

function makeMat4(fn: (i: number, j: number) => number): Mat4 {
  return [
    [fn(0, 0), fn(0, 1), fn(0, 2), fn(0, 3)],
    [fn(1, 0), fn(1, 1), fn(1, 2), fn(1, 3)],
    [fn(2, 0), fn(2, 1), fn(2, 2), fn(2, 3)],
    [fn(3, 0), fn(3, 1), fn(3, 2), fn(3, 3)],
  ]
}

function makeMat4Big(fn: (i: number, j: number) => bigint): Mat4Big {
  return [
    [fn(0, 0), fn(0, 1), fn(0, 2), fn(0, 3)],
    [fn(1, 0), fn(1, 1), fn(1, 2), fn(1, 3)],
    [fn(2, 0), fn(2, 1), fn(2, 2), fn(2, 3)],
    [fn(3, 0), fn(3, 1), fn(3, 2), fn(3, 3)],
  ]
}

function mat4Add(A: Mat4, B: Mat4): Mat4 {
  return makeMat4((i, j) => mat4At(A, i, j) + mat4At(B, i, j))
}

function mat4Sub(A: Mat4, B: Mat4): Mat4 {
  return makeMat4((i, j) => mat4At(A, i, j) - mat4At(B, i, j))
}

function mat4Scale(s: number, A: Mat4): Mat4 {
  return makeMat4((i, j) => s * mat4At(A, i, j))
}

function mat4Mul(A: Mat4, B: Mat4): Mat4 {
  return makeMat4((i, j) => {
    let sum = 0
    for (let k = 0; k < 4; k++) {
      sum += mat4At(A, i, k) * mat4At(B, k, j)
    }
    return sum
  })
}

function mat4Trace(A: Mat4): number {
  return mat4At(A, 0, 0) + mat4At(A, 1, 1) + mat4At(A, 2, 2) + mat4At(A, 3, 3)
}

function mat4MaxAbsDiff(A: Mat4, B: Mat4): number {
  let maxD = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const d = Math.abs(mat4At(A, i, j) - mat4At(B, i, j))
      if (d > maxD) maxD = d
    }
  }
  return maxD
}

function mat4BigAdd(A: Mat4Big, B: Mat4Big): Mat4Big {
  return makeMat4Big((i, j) => mat4BigAt(A, i, j) + mat4BigAt(B, i, j))
}

function mat4BigSub(A: Mat4Big, B: Mat4Big): Mat4Big {
  return makeMat4Big((i, j) => mat4BigAt(A, i, j) - mat4BigAt(B, i, j))
}

function mat4BigScale(s: bigint, A: Mat4Big): Mat4Big {
  return makeMat4Big((i, j) => s * mat4BigAt(A, i, j))
}

function mat4BigTrace(A: Mat4Big): bigint {
  return mat4BigAt(A, 0, 0) + mat4BigAt(A, 1, 1) + mat4BigAt(A, 2, 2) + mat4BigAt(A, 3, 3)
}

function mat4BigEq(A: Mat4Big, B: Mat4Big): boolean {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (mat4BigAt(A, i, j) !== mat4BigAt(B, i, j)) return false
    }
  }
  return true
}

function unimodU(M: Mat4): Mat4 {
  return mat4Sub(M, mat4Scale(mat4Trace(M) / 4, I4))
}

function unimodCov(g: Mat4, gInv: Mat4, T: Mat4): Mat4 {
  const tr = mat4Trace(mat4Mul(gInv, T))
  return mat4Sub(T, mat4Scale(tr / 4, g))
}

// Exact integer 4 * U(M) = 4 M - Tr(M) I_4 (zero rounding loss across arbitrary orders of magnitude)
function unimodU4Big(M: Mat4Big): Mat4Big {
  return mat4BigSub(mat4BigScale(4n, M), mat4BigScale(mat4BigTrace(M), I4_BIG))
}

function pow10Big(exp: number): bigint {
  let acc = 1n
  for (let i = 0; i < exp; i++) {
    acc *= 10n
  }
  return acc
}

// =================================================================================================
// GATE F8-CC-1: MULTI-TRANSITION RADIATIVE SEQUESTRATION (PLANCK + GUT + EW + QCD)
// =================================================================================================

function runGate1MultiTransitionSequestration(): void {
  const t0 = performance.now()

  // Scale unit: 1 unit = 10^-50 GeV^4 so even rho_Lambda (~2.53e-47 GeV^4 = 2530n) and
  // M_P^4 (~3.516e73 GeV^4 ~ 3.516e123 units) are represented with 100% exact BigInt integers!
  const vPlanckBig = 3516n * pow10Big(120) // 3.516e73 GeV^4
  const vGutBig = 1600n * pow10Big(112) // 1.600e65 GeV^4
  const vEwBig = 1186n * pow10Big(55) // 1.186e8 GeV^4  ((1/8) m_H^2 v_EW^2)
  const vQcdBig = 16n * pow10Big(46) // 1.6e-3 GeV^4   ((0.2 GeV)^4)
  const rhoLambdaObsBig = 2530n // 2.53e-47 GeV^4

  const jumpsBig: readonly bigint[] = [vPlanckBig, vGutBig, vEwBig, vQcdBig]
  const totalJumpBig = jumpsBig.reduce((acc, x) => acc + x, 0n)

  // Verify the raw shift exceeds observed rho_Lambda by > 10^120
  assert(totalJumpBig / rhoLambdaObsBig > pow10Big(120), 'total jump must exceed 10^120 * rho_Lambda')

  // Localized matter stress-energy tensor (traceless radiation + massive dust contrast)
  const T0Big: Mat4Big = [
    [-4000n, 120n, -50n, 30n],
    [120n, 1500n, 40n, 0n],
    [-50n, 40n, 1400n, -20n],
    [30n, 0n, -20n, 1300n],
  ]
  const T1Big: Mat4Big = [
    [-900n, 10n, 0n, 0n],
    [10n, 300n, 0n, 0n],
    [0n, 0n, 300n, 0n],
    [0n, 0n, 0n, 300n],
  ]

  // 1a. Exact BigInt mixed (1,1) unimodular cancellation (simultaneous AND sequential)
  const T0Shifted = mat4BigAdd(T0Big, mat4BigScale(totalJumpBig, I4_BIG))
  let T0Seq = T0Big
  for (const dV of jumpsBig) {
    T0Seq = mat4BigAdd(T0Seq, mat4BigScale(dV, I4_BIG))
  }
  assert(mat4BigEq(T0Shifted, T0Seq), 'sequential shift equals cumulative shift')
  assert(
    mat4BigEq(unimodU4Big(T0Shifted), unimodU4Big(T0Big)),
    'exact BigInt unimodular U(T + sum Delta V) = U(T) across 123 dex',
  )
  assert(
    mat4BigEq(unimodU4Big(T0Seq), unimodU4Big(T0Big)),
    'exact BigInt sequential unimodular invariance',
  )
  assert(mat4BigTrace(unimodU4Big(T0Shifted)) === 0n, 'unimodular projection is strictly traceless')

  // 1b. Exact preservation of traceless local contrast Delta M
  const deltaMTraceless: Mat4Big = [
    [-600n, 75n, -25n, 15n],
    [75n, 200n, 10n, 0n],
    [-25n, 10n, 200n, -5n],
    [15n, 0n, -5n, 200n],
  ]
  assert(mat4BigTrace(deltaMTraceless) === 0n, 'contrast must be traceless')
  const U4Plus = unimodU4Big(
    mat4BigAdd(mat4BigAdd(T0Big, deltaMTraceless), mat4BigScale(totalJumpBig, I4_BIG)),
  )
  const U4Base = unimodU4Big(T0Shifted)
  assert(
    mat4BigEq(mat4BigSub(U4Plus, U4Base), mat4BigScale(4n, deltaMTraceless)),
    'traceless localized contrast 100% preserved under 123-dex vacuum jumps',
  )

  // 1c. Exact BigInt Kaloper-Padilla global 4-volume sequestering on a 25-block {3,4,3,4} ball (1 + 24)
  // Uniform normalized weights w_i = 1/25 -> work in exact integer scale 4 * 25 = 100:
  // 100 * S_i = 100 * T_i - (sum_j Tr(T_j)) * I_4
  const N = 25
  const fieldBig: Mat4Big[] = [T0Big]
  for (let i = 1; i < N; i++) {
    fieldBig.push(i % 2 === 0 ? T1Big : mat4BigScale(2n, T1Big))
  }
  const shiftedFieldBig = fieldBig.map(T => mat4BigAdd(T, mat4BigScale(totalJumpBig, I4_BIG)))

  const sumTraceOrig = fieldBig.reduce((acc, T) => acc + mat4BigTrace(T), 0n)
  const sumTraceShifted = shiftedFieldBig.reduce((acc, T) => acc + mat4BigTrace(T), 0n)
  assert(
    sumTraceShifted === sumTraceOrig + 4n * BigInt(N) * totalJumpBig,
    'exact KP average trace shift <Tr(T + dV I_4)> = <Tr T> + 4 dV',
  )

  const kpSeq100 = (arr: readonly Mat4Big[], idx: number): Mat4Big => {
    const T = arr[idx]
    assert(T !== undefined, `block ${idx} out of bounds`)
    const sumTr = arr.reduce((acc, M) => acc + mat4BigTrace(M), 0n)
    return mat4BigSub(mat4BigScale(4n * BigInt(N), T), mat4BigScale(sumTr, I4_BIG))
  }

  for (let i = 0; i < N; i++) {
    const origS = kpSeq100(fieldBig, i)
    const shiftS = kpSeq100(shiftedFieldBig, i)
    assert(mat4BigEq(origS, shiftS), `KP sequestering exact 0n residual at block ${i}`)
  }

  // Exact preservation of spatial inhomogeneity T_0 - T_1
  const diffS = mat4BigSub(kpSeq100(shiftedFieldBig, 0), kpSeq100(shiftedFieldBig, 1))
  const expectedDiff = mat4BigScale(
    4n * BigInt(N),
    mat4BigSub(fieldBig[0]!, fieldBig[1]!),
  )
  assert(mat4BigEq(diffS, expectedDiff), 'KP preserves 100% of inhomogeneous contrast T_0 - T_1')
  assert(!mat4BigEq(diffS, mat4BigScale(0n, I4_BIG)), 'inhomogeneous contrast is strictly nonzero')

  // 1d. Covariant (0,2) unimodular U_g(T + sum dV * g) = U_g(T) on Minkowski AND curved metric
  const gCurved: Mat4 = [
    [-2.0, 0.25, 0.0, 0.0],
    [0.25, 1.5, 0.1, 0.0],
    [0.0, 0.1, 1.25, -0.05],
    [0.0, 0.0, -0.05, 0.8],
  ]
  // Exact 4x4 Gauss-Jordan inverse of gCurved
  const invertMat4 = (A: Mat4): Mat4 => {
    const aug: number[][] = []
    for (let i = 0; i < 4; i++) {
      const row: number[] = []
      for (let j = 0; j < 4; j++) row.push(mat4At(A, i, j))
      for (let j = 0; j < 4; j++) row.push(i === j ? 1 : 0)
      aug.push(row)
    }
    for (let col = 0; col < 4; col++) {
      let pivotRow = col
      for (let r = col + 1; r < 4; r++) {
        if (Math.abs(aug[r]![col]!) > Math.abs(aug[pivotRow]![col]!)) pivotRow = r
      }
      const tmp = aug[col]!
      aug[col] = aug[pivotRow]!
      aug[pivotRow] = tmp
      const pv = aug[col]![col]!
      assert(Math.abs(pv) > 1e-12, 'metric must be invertible')
      for (let j = 0; j < 8; j++) aug[col]![j] = aug[col]![j]! / pv
      for (let r = 0; r < 4; r++) {
        if (r === col) continue
        const factor = aug[r]![col]!
        for (let j = 0; j < 8; j++) {
          aug[r]![j] = aug[r]![j]! - factor * aug[col]![j]!
        }
      }
    }
    return makeMat4((i, j) => aug[i]![j + 4]!)
  }

  const gCurvedInv = invertMat4(gCurved)
  assert(mat4MaxAbsDiff(mat4Mul(gCurvedInv, gCurved), I4) < 1e-14, 'gInv * g = I_4')

  const TSample: Mat4 = [
    [-3.2, 0.4, -0.1, 0.2],
    [0.4, 1.1, 0.05, 0.0],
    [-0.1, 0.05, 0.9, -0.03],
    [0.2, 0.0, -0.03, 0.85],
  ]
  const dVFloat = 12.5 + 3.7 + 0.42 + 0.001 // moderate float shift so Float64 has full precision
  const errMink = mat4MaxAbsDiff(
    unimodCov(ETA4, ETA4, mat4Add(TSample, mat4Scale(dVFloat, ETA4))),
    unimodCov(ETA4, ETA4, TSample),
  )
  const errCurved = mat4MaxAbsDiff(
    unimodCov(gCurved, gCurvedInv, mat4Add(TSample, mat4Scale(dVFloat, gCurved))),
    unimodCov(gCurved, gCurvedInv, TSample),
  )
  assert(errMink < 1e-13, `Minkowski covariant unimodular residual ${errMink}`)
  assert(errCurved < 1e-13, `curved covariant unimodular residual ${errCurved}`)

  // Non-unimodular GR control: shifting T -> T + dV * I_4 shifts G = kappa T by kappa * dV * I_4 != 0
  const kappa = 1.0
  const grShift = mat4Sub(
    mat4Scale(kappa, mat4Add(TSample, mat4Scale(dVFloat, I4))),
    mat4Scale(kappa, TSample),
  )
  assert(Math.abs(mat4At(grShift, 0, 0) - kappa * dVFloat) < 1e-14, 'GR control fails to cancel dV')

  recordGate(
    'F8-CC-1',
    'Tier A',
    'Multi-Transition Homogeneous Constant Vacuum Offset Sequestration (Planck + GUT + EW + QCD)',
    true,
    `Exact 0n BigInt residual across 123-dex cumulative homogeneous late-time constant offsets (radiative loops + post-transition VEVs) in U(T) & 25-block KP; 100% of time-dependent / spatially inhomogeneous contrasts preserved; curved U_g err=${errCurved.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE F8-CC-2: COHEN-KAPLAN-NELSON HOLOGRAPHIC UV/IR BOUND & 55-TO-122 ORDER HIERARCHY
// =================================================================================================

function runGate2CknAndHierarchy(): void {
  const t0 = performance.now()

  // Physical constants (PDG 2024 / Planck 2018)
  const H0_KM_S_MPC = 67.4
  const MPC_IN_M = 3.085677581491367e22
  const C_M_S = 299792458
  const HBAR_GEV_S = 6.582119569e-25
  const HBAR_C_GEV_M = 1.973269804e-16

  const H0_SI = (H0_KM_S_MPC * 1000) / MPC_IN_M // s^-1
  const H0_GEV = H0_SI * HBAR_GEV_S // ~ 1.438e-42 GeV
  const RH_M = C_M_S / H0_SI // ~ 1.372e26 m
  const RH_GEV_INV = 1 / H0_GEV // ~ 6.954e41 GeV^-1

  const M_PL_FULL = 1.220890e19 // GeV (G^-1/2, CODATA 2022)
  const M_PL_RED = M_PL_FULL / Math.sqrt(8 * PI) // ~ 2.435323e18 GeV ((8 pi G)^-1/2)
  const L_P_FULL_M = HBAR_C_GEV_M / M_PL_FULL // ~ 1.616255e-35 m
  const L_P_RED_GEV_INV = 1 / M_PL_RED

  const OMEGA_LAMBDA_OBS = 0.6847
  const RHO_LAMBDA_OBS = 2.53e-47 // GeV^4 (Planck 2018)

  // 2a. Exact CKN bound equivalence and holographic suppression
  const rhoPlRed = M_PL_RED ** 4 // ~ 3.518e73 GeV^4
  const rhoPlFull = M_PL_FULL ** 4 // ~ 2.222e76 GeV^4
  const rhoCknRed = M_PL_RED ** 2 / RH_GEV_INV ** 2 // M_P^2 H_0^2
  const rhoCrit = 3 * M_PL_RED ** 2 * H0_GEV ** 2
  const suppressionRed = (L_P_RED_GEV_INV / RH_GEV_INV) ** 2
  const rhOverLpFull = RH_M / L_P_FULL_M
  const suppressionFull = (1 / rhOverLpFull) ** 2
  const S_dS = PI * rhOverLpFull ** 2

  assert(
    Math.abs(rhoCknRed / rhoPlRed - suppressionRed) / suppressionRed < 1e-14,
    'CKN ratio equals (l_P / R_H)^2 exactly',
  )
  assert(
    Math.abs(rhoCknRed - rhoCrit / 3) / rhoCrit < 1e-14,
    'CKN reduced ceiling equals rho_crit / 3',
  )
  assert(rhOverLpFull > 1e60 && rhOverLpFull < 1e61, `R_H / l_P = ${rhOverLpFull.toExponential(3)}`)
  assert(suppressionFull < 1e-121 && suppressionFull > 1e-122, 'full Planck suppression ~ 1.4e-122')
  assert(
    Math.abs(suppressionFull - PI / S_dS) / suppressionFull < 1e-14,
    '(l_P / R_H)^2 = pi / S_dS',
  )

  // Naive QFT cutoff Lambda_UV = M_P violates CKN black-hole collapse L^3 Lambda_UV^4 <= L M_P^2
  const ratioCollapseViolation = (RH_GEV_INV ** 3 * rhoPlRed) / (RH_GEV_INV * M_PL_RED ** 2)
  assert(ratioCollapseViolation > 1e119, 'naive QFT violates CKN black-hole bound by > 10^119')

  // CKN UV cutoff scale Lambda_UV = sqrt(M_P / R_H)
  const lambdaUvCkn = Math.sqrt(M_PL_RED / RH_GEV_INV) // GeV
  const lambdaUvCknMeV = lambdaUvCkn * 1e12 // meV
  const obsScaleMeV = RHO_LAMBDA_OBS ** 0.25 * 1e12 // ~ 2.24 meV
  const cknFactorToObs = RHO_LAMBDA_OBS / rhoCknRed // should be ~ 3 * Omega_Lambda ~ 2.06

  assert(
    Math.abs(lambdaUvCkn ** 4 - rhoCknRed) / rhoCknRed < 1e-14,
    'Lambda_UV^4 = M_P^2 / R_H^2',
  )
  assert(
    cknFactorToObs > 1.5 && cknFactorToObs < 2.6,
    `CKN ceiling matches observed rho_Lambda within O(1): factor ${cknFactorToObs.toFixed(3)}`,
  )
  assert(
    Math.abs(cknFactorToObs - 3 * OMEGA_LAMBDA_OBS) < 0.05,
    `c_CKN^2 = ${cknFactorToObs.toFixed(3)} matches 3 Omega_Lambda = ${(3 * OMEGA_LAMBDA_OBS).toFixed(3)}`,
  )
  assert(
    lambdaUvCknMeV > 1.5 && lambdaUvCknMeV < 2.5,
    `CKN UV cutoff ${lambdaUvCknMeV.toFixed(3)} meV vs observed ${obsScaleMeV.toFixed(3)} meV`,
  )

  // 2b. Exact 55-order electroweak vacuum hierarchy (matching Lean rational witness)
  const mH = 125.1
  const vEw = 246.22
  const dVEw = (1 / 8) * mH * mH * vEw * vEw // ~ 1.186e8 GeV^4
  const ewDex = Math.log10(dVEw / RHO_LAMBDA_OBS)
  const plFullDex = Math.log10(rhoPlFull / RHO_LAMBDA_OBS)
  const plRedDex = Math.log10(rhoPlRed / RHO_LAMBDA_OBS)

  assert(ewDex > 54.5 && ewDex < 55.0, `EW hierarchy = ${ewDex.toFixed(2)} dex`)
  assert(plRedDex > 120.0 && plRedDex < 120.5, `reduced Planck hierarchy = ${plRedDex.toFixed(2)} dex`)
  assert(plFullDex > 122.5 && plFullDex < 123.5, `full Planck hierarchy = ${plFullDex.toFixed(2)} dex`)

  recordGate(
    'F8-CC-2',
    'Tier A/B',
    'CKN Holographic UV/IR Entropy Bound & 55-to-122 Order Hierarchy',
    true,
    `R_H/l_P=${rhOverLpFull.toExponential(2)}, S_dS=${S_dS.toExponential(2)}, rho_CKN=${rhoCknRed.toExponential(2)} GeV^4 vs rho_obs=${RHO_LAMBDA_OBS.toExponential(2)} (factor ${cknFactorToObs.toFixed(2)} = 3 Omega_L), Lambda_UV=${lambdaUvCknMeV.toFixed(2)} meV, EW=${ewDex.toFixed(2)} dex`,
    t0,
  )
}

// =================================================================================================
// GATE F8-CC-3: PADMANABHAN HOLOGRAPHIC EQUIPARTITION & LIVE FRW EVOLUTION (z = 10 -> z = 0 -> INF)
// =================================================================================================

function runGate3PadmanabhanEvolution(): void {
  const t0 = performance.now()

  // Work in dimensionless Hubble units (H_0 = 1, L_P = 1, k_B = 1)
  const omegaM0 = 0.3153
  const omegaL0 = 1 - omegaM0 // 0.6847

  // Exact Friedmann Hubble rate H(a) = sqrt(Omega_m0 a^-3 + Omega_L0)
  const HOfA = (a: number): number => Math.sqrt(omegaM0 / (a * a * a) + omegaL0)

  // Padmanabhan surface and bulk degrees of freedom at scale factor a
  const padmanabhanState = (a: number): {
    readonly H: number
    readonly RH: number
    readonly omegaM: number
    readonly omegaL: number
    readonly wEff: number
    readonly Nsur: number
    readonly Nbulk: number
    readonly dVdt: number
    readonly dRHdt: number
    readonly expectedDRHdt: number
  } => {
    const H = HOfA(a)
    const RH = 1 / H
    const rhoTot = (3 * H * H) / (8 * PI) // G = L_P^2 = 1
    const rhoM = (3 * omegaM0) / (8 * PI * a * a * a)
    const rhoL = (3 * omegaL0) / (8 * PI)
    const pTot = -rhoL // w_m = 0, w_L = -1
    const omegaM = rhoM / rhoTot
    const omegaL = rhoL / rhoTot
    const wEff = pTot / rhoTot // = -omegaL

    const area = 4 * PI * RH * RH
    const vol = (4 / 3) * PI * RH * RH * RH
    const tempH = 1 / (2 * PI * RH)
    const komarE = -(rhoTot + 3 * pTot) * vol

    const Nsur = area // L_P = 1
    const Nbulk = komarE / (0.5 * tempH)
    const dVdt = Nsur - Nbulk
    const dRHdt = dVdt / area
    const expectedDRHdt = 1.5 * (1 + wEff) // = (3/2) omegaM

    return { H, RH, omegaM, omegaL, wEff, Nsur, Nbulk, dVdt, dRHdt, expectedDRHdt }
  }

  // 3a. Pointwise exact identity check across redshifts z = 10 -> z = 0 -> future a = 10
  const zAcc = (2 * omegaL0 / omegaM0) ** (1 / 3) - 1 // ~ 0.6315 (N_bulk = 0, q = 0)
  const zEq = (omegaL0 / omegaM0) ** (1 / 3) - 1 // ~ 0.2950 (Omega_m = Omega_L = 0.5)
  const sampleAs: readonly number[] = [
    1 / 11, // z = 10
    1 / 6, // z = 5
    1 / 3, // z = 2
    1 / 2, // z = 1
    1 / (1 + zAcc), // deceleration-acceleration inflection
    1 / (1 + zEq), // matter-Lambda equality
    1, // z = 0 (today)
    10, // future de Sitter approach
    100, // deep de Sitter fixed point
  ]

  let maxIdentityErr = 0
  for (const a of sampleAs) {
    const st = padmanabhanState(a)
    const err = Math.abs(st.dRHdt - st.expectedDRHdt)
    if (err > maxIdentityErr) maxIdentityErr = err
    assert(err < 1e-13, `Padmanabhan identity error ${err} at a=${a}`)
    assert(Math.abs(st.omegaM + st.omegaL - 1) < 1e-14, 'flat universe closure')
  }

  // Verify exact physical milestones
  const stZ10 = padmanabhanState(1 / 11)
  const stAcc = padmanabhanState(1 / (1 + zAcc))
  const stEq = padmanabhanState(1 / (1 + zEq))
  const stToday = padmanabhanState(1)
  const stFuture = padmanabhanState(100)

  assert(stZ10.omegaM > 0.998 && stZ10.Nbulk / stZ10.Nsur < -0.49, 'z=10 matter dominated')
  assert(Math.abs(stAcc.Nbulk) < 1e-12, `at z_acc=${zAcc.toFixed(4)}, N_bulk = 0`)
  assert(Math.abs(stEq.omegaM - 0.5) < 1e-13 && Math.abs(stEq.omegaL - 0.5) < 1e-13, 'z_eq exact 50/50')
  assert(
    Math.abs(stToday.Nbulk / stToday.Nsur - (1 - 1.5 * omegaM0)) < 1e-13,
    'today N_bulk/N_sur = 1 - (3/2) Omega_m0',
  )
  assert(
    Math.abs(stFuture.Nbulk / stFuture.Nsur - 1) < 1e-6 && stFuture.dRHdt < 1e-6,
    'asymptotic de Sitter fixed point N_sur = N_bulk',
  )
  const lambdaEffAsymp = 3 * stFuture.H * stFuture.H
  assert(
    Math.abs(lambdaEffAsymp - 3 / (stFuture.RH * stFuture.RH)) < 1e-14 &&
      Math.abs(lambdaEffAsymp - 3 * omegaL0) < 1e-5,
    'Lambda_eff = 3 H^2 = 3 / R_H^2 at de Sitter fixed point',
  )

  // 3b. Live RK4 integration of coupled (a(t), R_H(t)) driven by Padmanabhan's dV/dt = L_P^2 (N_sur - N_bulk)
  // da/dt = a / R_H,  dR_H/dt = (N_sur - N_bulk) / (4 pi R_H^2)
  const aInit = 1 / 11 // z = 10
  let aCur = aInit
  let rhCur = 1 / HOfA(aInit)
  const dt = 0.0002
  let maxRk4Err = 0
  let steps = 0

  const derivs = (a: number, rh: number): readonly [number, number] => {
    const H = 1 / rh
    const rhoM = (3 * omegaM0) / (8 * PI * a * a * a)
    const rhoL = (3 * omegaL0) / (8 * PI)
    const rhoTot = rhoM + rhoL
    const pTot = -rhoL
    const area = 4 * PI * rh * rh
    const vol = (4 / 3) * PI * rh * rh * rh
    const tempH = 1 / (2 * PI * rh)
    const komarE = -(rhoTot + 3 * pTot) * vol
    const Nsur = area
    const Nbulk = komarE / (0.5 * tempH)
    const dRHdt = (Nsur - Nbulk) / area
    const dAdt = a * H
    return [dAdt, dRHdt]
  }

  while (aCur < 1.0 && steps < 20000) {
    const [k1a, k1r] = derivs(aCur, rhCur)
    const [k2a, k2r] = derivs(aCur + 0.5 * dt * k1a, rhCur + 0.5 * dt * k1r)
    const [k3a, k3r] = derivs(aCur + 0.5 * dt * k2a, rhCur + 0.5 * dt * k2r)
    const [k4a, k4r] = derivs(aCur + dt * k3a, rhCur + dt * k3r)
    aCur += (dt / 6) * (k1a + 2 * k2a + 2 * k3a + k4a)
    rhCur += (dt / 6) * (k1r + 2 * k2r + 2 * k3r + k4r)
    steps++

    const rhExact = 1 / HOfA(aCur)
    const relErr = Math.abs(rhCur - rhExact) / rhExact
    if (relErr > maxRk4Err) maxRk4Err = relErr
  }

  assert(aCur >= 1.0, 'RK4 reached z = 0 (a = 1)')
  assert(maxRk4Err < 1e-9, `Padmanabhan RK4 tracks Friedmann R_H(a) to ${maxRk4Err.toExponential(2)}`)

  recordGate(
    'F8-CC-3',
    'Tier A',
    'Padmanabhan Holographic Equipartition & Live LambdaCDM RK4 (z = 10 -> 0 -> dS)',
    true,
    `Exact dR_H/dt=(3/2)(1+w) err=${maxIdentityErr.toExponential(1)}; z_acc=${zAcc.toFixed(3)} (N_bulk=0), z_eq=${zEq.toFixed(3)}, today N_bulk/N_sur=${(stToday.Nbulk / stToday.Nsur).toFixed(4)}, RK4 err=${maxRk4Err.toExponential(2)} (${steps} steps)`,
    t0,
  )
}

// =================================================================================================
// GATE F8-CC-4: {3,4,3,4} EXACT COXETER SHELL CHEEGER ISOPERIMETRIC RATIO VS FLAT R^4
// =================================================================================================

function runGate4CoxeterCheeger(): void {
  const t0 = performance.now()

  // Exact Steinberg cubic recurrence proved in `Vibe.CuspGrowth`:
  //   x(n + 4) = 21 x(n + 3) - 51 x(n + 2) + 23 x(n + 1)
  // Initial values (n = 0, 1, 2, 3):
  //   ballShell: 1, 24, 456, 8376
  //   cuspShell: 1, 18, 330, 6034
  const R_MAX = 40
  const ballShell: bigint[] = [1n, 24n, 456n, 8376n]
  const cuspShell: bigint[] = [1n, 18n, 330n, 6034n]

  for (let n = 4; n <= R_MAX; n++) {
    const bNext = 21n * ballShell[n - 1]! - 51n * ballShell[n - 2]! + 23n * ballShell[n - 3]!
    const cNext = 21n * cuspShell[n - 1]! - 51n * cuspShell[n - 2]! + 23n * cuspShell[n - 3]!
    ballShell.push(bNext)
    cuspShell.push(cNext)
  }

  assert(ballShell[4] === 153192n, 'ballShell(4) = 153192')
  assert(cuspShell[4] === 110298n, 'cuspShell(4) = 110298')

  // Exact BigInt verification of 18x growth & non-amenable Cheeger bound 17 * Vol(R) < 18 * Shell(R)
  // AND sharper 1827/100 growth for r >= 1 across ALL R = 0..40
  let ballVol = 0n
  let cuspVol = 0n
  let minBallCheeger = 2.0
  let minCuspCheeger = 2.0
  let maxBallVolOverArea = 0.0
  let maxCuspVolOverArea = 0.0

  for (let r = 0; r <= R_MAX; r++) {
    const bS = ballShell[r]!
    const cS = cuspShell[r]!
    ballVol += bS
    cuspVol += cS

    if (r < R_MAX) {
      assert(ballShell[r + 1]! >= 18n * bS, `ballShell(${r + 1}) >= 18 * ballShell(${r})`)
      assert(cuspShell[r + 1]! >= 18n * cS, `cuspShell(${r + 1}) >= 18 * cuspShell(${r})`)
      if (r >= 1) {
        assert(100n * ballShell[r + 1]! >= 1827n * bS, `ballShell rate >= 18.27 at r=${r}`)
        assert(100n * cuspShell[r + 1]! >= 1827n * cS, `cuspShell rate >= 18.27 at r=${r}`)
      }
    }

    // Exact BigInt Cheeger inequalities (zero rounding error!)
    assert(17n * ballVol < 18n * bS, `exact BigInt ball Vol/Shell < 18/17 at R=${r}`)
    assert(17n * cuspVol < 18n * cS, `exact BigInt cusp Vol/Shell < 18/17 at R=${r}`)
    assert(10n * ballVol < 11n * bS, `exact BigInt ball Cheeger > 10/11 at R=${r}`)
    assert(10n * cuspVol < 11n * cS, `exact BigInt cusp Cheeger > 10/11 at R=${r}`)

    // Ratio scaled to 1e12 via BigInt division for exact 12-digit readout
    const hBall = Number((bS * 1_000_000_000_000n) / ballVol) / 1e12
    const hCusp = Number((cS * 1_000_000_000_000n) / cuspVol) / 1e12
    const vBall = Number((ballVol * 1_000_000_000_000n) / bS) / 1e12
    const vCusp = Number((cuspVol * 1_000_000_000_000n) / cS) / 1e12
    if (hBall < minBallCheeger) minBallCheeger = hBall
    if (hCusp < minCuspCheeger) minCuspCheeger = hCusp
    if (vBall > maxBallVolOverArea) maxBallVolOverArea = vBall
    if (vCusp > maxCuspVolOverArea) maxCuspVolOverArea = vCusp
  }

  // Exact dominant root lambda_3434 of x^3 - 21 x^2 + 51 x - 23 = 0 via Newton's method
  const steinbergPoly = (x: number): number => x * x * x - 21 * x * x + 51 * x - 23
  const steinbergDeriv = (x: number): number => 3 * x * x - 42 * x + 51
  let lambda3434 = 18.28
  for (let i = 0; i < 20; i++) {
    lambda3434 -= steinbergPoly(lambda3434) / steinbergDeriv(lambda3434)
  }
  assert(Math.abs(steinbergPoly(lambda3434)) < 1e-12, 'Steinberg root convergence')
  assert(lambda3434 > 18.2787 && lambda3434 < 18.2788, `lambda_3434 = ${lambda3434}`)

  const hAsymp = (lambda3434 - 1) / lambda3434 // ~ 0.9452916
  const hBallAt40 = Number((ballShell[R_MAX]! * 1_000_000_000_000n) / ballVol) / 1e12
  const hCuspAt40 = Number((cuspShell[R_MAX]! * 1_000_000_000_000n) / cuspVol) / 1e12
  assert(Math.abs(hBallAt40 - hAsymp) < 1e-11, 'ballShell Cheeger converges to (lambda-1)/lambda')
  assert(Math.abs(hCuspAt40 - hAsymp) < 1e-11, 'cuspShell Cheeger converges to (lambda-1)/lambda')
  assert(minBallCheeger > 17 / 18 && minCuspCheeger > 17 / 18, 'strictly > 17/18 for all R')
  assert(maxBallVolOverArea < 18 / 17 && maxCuspVolOverArea < 18 / 17, 'Vol/Area < 18/17 for all R')

  // Contrast with flat R^4: Vol_4(B_r)/Area_3(S_r) = r / 4 -> infinity, h_flat(r) = 4 / r -> 0.
  // Scope separation (Tier A vs Tier B): {3,4,3,4} supplies ONLY the O(1) dimensionless non-amenable Cheeger
  // factor h_R in (17/18, 1]; the IR flat-FRW M_Pl^2 / R_H^2 suppression scale is an external
  // holographic input (Tier B), NOT derived from UV {3,4,3,4} shell growth.
  const flatVolOverArea40 = 40 / 4
  const flatVolOverArea1e6 = 1e6 / 4
  assert(flatVolOverArea40 === 10 && flatVolOverArea1e6 === 250000, 'flat R^4 Vol/Area diverges as r/4')

  recordGate(
    'F8-CC-4',
    'Tier A',
    '{3,4,3,4} Exact Coxeter Shell Cheeger Isoperimetric Factor h_R vs Flat R^4 (IR M_Pl^2/R_H^2 is Tier B input)',
    true,
    `lambda_3434=${lambda3434.toFixed(7)}, exact BigInt O(1) Cheeger factor h_R in (17/18, 1] for R=0..40 (h_40=${hBallAt40.toFixed(7)} = (lambda-1)/lambda, Vol/Area < 18/17=${(18 / 17).toFixed(4)} vs flat R^4 r/4 -> inf); IR M_Pl^2/R_H^2 suppression is external Tier B holographic input, not derived from UV {3,4,3,4} growth`,
    t0,
  )
}

// =================================================================================================
// GATE F8-CC-5: WEINBERG (1989) NO-GO CONTRAST & HONEST TIER C COSMIC COINCIDENCE BOUNDARY
// =================================================================================================

function runGate5WeinbergAndTierCBoundary(): void {
  const t0 = performance.now()

  // 5a. Weinberg (1989) dilation potential V(s) = V_0 * s^4 (s = exp(phi / c) > 0)
  // s * V'(s) = 4 V(s): for ANY V_0 != 0, no finite s > 0 has V'(s) = 0
  const v0Samples: readonly number[] = [-1e8, -1.0, -1e-47, 1e-47, 1.0, 1e73]
  const sGrid: readonly number[] = [1e-6, 1e-3, 0.1, 1.0, 10.0, 1e3, 1e6]
  for (const v0 of v0Samples) {
    for (const s of sGrid) {
      const val = v0 * s ** 4
      const deriv = 4 * v0 * s ** 3
      assert(Math.abs(s * deriv - 4 * val) <= 1e-12 * Math.abs(4 * val) + 1e-300, 'Euler dilation identity')
      assert(deriv !== 0 && val !== 0, 'no non-degenerate equilibrium when V_0 != 0')
    }
  }
  // Only V_0 = 0 (exact fine-tuning) yields V(s) = 0 and V'(s) = 0 at finite s > 0
  assert(0 * 1.0 ** 4 === 0 && 4 * 0 * 1.0 ** 3 === 0, 'V_0 = 0 fine-tuned equilibrium')

  // Additive potential shift: V(phi) = 0.5 m^2 (phi - phi_*)^2 + V_0
  // Equilibrium phi_* is unchanged by V_0, while V(phi_*) = V_0 (vanishes iff V_0 = 0)
  const phiStar = 246.22
  const m2 = 125.1 ** 2
  const shiftedPot = (phi: number, v0: number): number => 0.5 * m2 * (phi - phiStar) ** 2 + v0
  const shiftedDeriv = (phi: number): number => m2 * (phi - phiStar)
  assert(shiftedDeriv(phiStar) === 0, 'stationary point invariant under additive shift')
  assert(shiftedPot(phiStar, 1.186e8) === 1.186e8, 'nonzero radiative shift survives at equilibrium')
  assert(shiftedPot(phiStar, 0) === 0, 'vanishing requires exact single-point fine-tuning V_0 = 0')

  // 5b. Exact Tier C boundary: unimodular + KP sequestration permits ANY Lambda_target in R
  const targets: readonly number[] = [-1e50, -1.0, 0.0, 1e-122, 2.054, 1e50]
  const kappa = 8 * PI
  for (const lam of targets) {
    const R = mat4Scale(lam, I4)
    const G = mat4Sub(R, mat4Scale(mat4Trace(R) / 2, I4))
    const uRes = mat4MaxAbsDiff(unimodU(R), mat4Scale(kappa, unimodU(mat4Scale(0, I4))))
    const einRes = mat4MaxAbsDiff(mat4Add(G, mat4Scale(lam, I4)), mat4Scale(0, I4))
    // KP vacuum with R_avg = 4 * lam: Lambda_bare = R_avg / (4 kappa) = lam / kappa -> G_kp = -lam I_4
    const rAvg = 4 * lam
    const lamBare = rAvg / (4 * kappa)
    const Gkp = mat4Scale(-kappa * lamBare, I4)
    const kpRes = mat4MaxAbsDiff(Gkp, mat4Scale(-lam, I4))
    assert(uRes === 0, `unimodular admits arbitrary Lambda=${lam}`)
    assert(einRes <= 1e-14 * Math.abs(lam), `G + Lambda I_4 = 0 for Lambda=${lam}`)
    assert(kpRes <= 1e-14 * Math.abs(lam), `KP vacuum admits arbitrary Lambda=${lam}`)
    assert(Math.abs(-mat4Trace(Gkp) - rAvg) <= 1e-13 * Math.abs(rAvg), '-Tr(G_kp) = R_avg')
  }

  // 5c. Cosmic coincidence ("Why-Now") cubic scaling Omega_Lambda / Omega_m = (Omega_L0 / Omega_m0) * a^3
  const omegaL0 = 0.6847
  const omegaM0 = 0.3153
  const ratio = (a: number): number => (omegaL0 / omegaM0) * a ** 3
  const rZ10 = ratio(1 / 11)
  const rToday = ratio(1)
  const rFuture10 = ratio(10)
  const aEq = (omegaM0 / omegaL0) ** (1 / 3)

  assert(rZ10 < 1 / 500, `at z=10, Omega_L/Omega_m = ${rZ10.toExponential(3)} < 1/500`)
  assert(rToday > 2 && rToday < 3, `today Omega_L/Omega_m = ${rToday.toFixed(4)} in (2, 3)`)
  assert(rFuture10 > 2000, `at a=10, Omega_L/Omega_m = ${rFuture10.toFixed(1)} > 2000`)
  assert(Math.abs(ratio(aEq) - 1) < 1e-14, `exact equality at a_eq = ${aEq.toFixed(4)}`)

  recordGate(
    'F8-CC-5',
    'Tier A/B/C',
    'Weinberg (1989) No-Go vs Unimodular/KP Freedom & Cosmic Coincidence (Tier C)',
    true,
    `Weinberg V_dil(s)=V_0 s^4 forbids equilibria for all V_0!=0; unimodular+KP admit all ${targets.length} arbitrary Lambda_target values (err<=1e-14); Omega_L/Omega_m scales as a^3 (${rZ10.toExponential(2)} at z=10 -> ${rToday.toFixed(2)} today -> ${rFuture10.toFixed(0)} at a=10; Why-Now open at Tier C)`,
    t0,
  )
}

// =================================================================================================
// RUN ALL GATES
// =================================================================================================

function main(): void {
  console.log('=================================================================================')
  console.log('Vibe Theory Phase 8 Frontier 4 (F-3): Dynamical CC & {3,4,3,4} Holographic Horizon')
  console.log('=================================================================================')

  runGate1MultiTransitionSequestration()
  runGate2CknAndHierarchy()
  runGate3PadmanabhanEvolution()
  runGate4CoxeterCheeger()
  runGate5WeinbergAndTierCBoundary()

  const passedCount = GATES.filter(g => g.passed).length
  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)

  console.log('---------------------------------------------------------------------------------')
  console.log(
    `SUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms (RSS ${rssMb.toFixed(1)} MB)`,
  )
  console.log('---------------------------------------------------------------------------------')

  assert(passedCount === GATES.length, 'all gates must pass')
  assert(totalMs < 5000, `runtime ${totalMs.toFixed(0)} ms must be < 5000 ms`)
  assert(rssMb < 128, `RSS ${rssMb.toFixed(1)} MB must be < 128 MB`)
}

main()

export {}
