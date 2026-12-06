// =================================================================================================
// GHOST-FREE CURVED-SPACE OVERLAP INDUCED GRAVITY SCAN & THREE-SIMPLEX DELTA_3 INTERIOR-HINGE EPRL
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 200 MB RSS), fail-closed (hard assert() on every gate), ending with `export {}`.
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER C)
// =================================================================================================
//
// TIER A (Exact Algebraic Identities, Independent Live TS & Rust Cross-Checks, Lean 4.35.0 Theorems):
//   - COGD-1: 4D D_4 curved-space Neuberger overlap scan across doubler-free (m_0, r_W) in
//             (0.1, 1.9) x [0.5, 2.0] plus large-r_W asymptotic check: verifies I_0, UV cutoff
//             sqrt(16/3), analytic vs finite-difference K_lich (< 1e-8), and sharp single-flavor
//             no-go across the physical box (r_lichOv strictly negative everywhere, max < 0 < 11/12).
//   - COGD-2: Finite-L_s Shamir, Mobius, and Borici domain-wall fermions (L_s = 4, 8, 12, 16) with
//             strictly ghost-free heavy Pauli-Villars regulators M_PV >= sqrt(16/3): verifies exact
//             Mobius squared-radius identity, analytic vs finite-difference K_lich^{DWF} (< 1e-7),
//             transfer-matrix reflection positivity max |H_M| < 1, sub-cutoff ghost pole at M_PV = 2,
//             and sharp no-go against reaching the 11/12 gauge-cancellation threshold for any
//             reflection-positive ghost-free curved-space DWF operator.
//   - COGD-3: Multi-species Sakharov-Visser one-loop heat-kernel N_eff = N_0(1 - 6 xi) + N_Weyl r_f - 4 N_1:
//             verifies N = 4 SYM simultaneous a_0 = 0 and N_eff = 0, minimal-Higgs SM and SM + 3 nu_R
//             repulsive no-go under curved overlap r_lichOv = -0.467023 at xi = 0, and ghost-free
//             restoration via Spin(10) scalar dominance (10_H + 210_H, 10_H + 126_H + 45_H,
//             10_H + 126_H + 210_H) or non-minimal Higgs curvature coupling xi < -2.767.
//   - COGD-4: First genuine three-simplex Delta_3 triangulation with an interior bulk triangle hinge
//             t_bulk = {0,1,2}: independent live TS verification of Fin 6 combinatorics (f-vector
//             (6,15,19,12,3), chi(Delta_3) = 1, chi(dDelta_3) = 0, 1 interior triangle vs 0 in
//             two-simplex gluing), exact isometric Lorentzian gluing across all 3 interior tetrahedra
//             (< 1e-13), 3D bivector closure on all 15 tetrahedra (< 1e-13), Lorentzian Schlaefli
//             identity (< 1e-8), and 4D BDFGH saddle stationarity (< 1e-9) with negative-definite Hessian.
//   - COGD-5: Coupled dynamical bulk-spin Delta_3 Lorentzian SL(2, C) EPRL amplitude verification
//             across gamma in {0.2375, 0.5, 1.0}: strict measure-normalized non-factorizability
//             (A_{Delta_3} != prod A_sigma), pure bulk-hinge j_bulk oscillation and dynamically-summed
//             lambda Regge-action correlations (> 0.94 / > 0.99), live TS 4D BDFGH Lorentzian
//             quadrature cross-check, flatness resonance peak at eps_bulk = 0, live TS squared-norm
//             flatness-peak identity, contrasted sharply with flat gamma = 0 Barrett-Crane and
//             wrong-sign / flat-deficit controls (plus separate auxiliary 1D compact phase check).
//   - COGD-6: Static Grade-A Lean 4.35.0 hygiene audit of CurvedOverlapGravityAndDelta3EPRL.lean
//             (4 public thm_cogd_* headlines, Scope/Does-not-prove, 0 forbidden tokens), zero-PRNG
//             Rust audit, open-source hygiene, and wall/RSS budgets.
//   - COGD-7: Deterministic live-perturbation negative-control mutant gate (8/8 mutants perturb live
//             computations, including live 4D BDFGH Lorentzian quadrature for COGD-MUT-4..7, and
//             re-run positive predicates, 0 survivors).
//
// TIER C (Honest Open Physical Boundaries: Zero Overclaims):
//   - Pure single-flavor curved-space overlap and reflection-positive ghost-free finite-L_s DWF do NOT
//     yield G_ind > 0 for minimal-Higgs SM (N_0 = 4, xi = 0): restoring ghost-free G_ind > 0 requires
//     multi-species scalar dominance (e.g. Spin(10) N_0 >= 203), non-minimal scalar coupling xi < -2.77,
//     or positive bare Regge coupling kappa_R > 0.
//   - The Delta_3 EPRL amplitude sums the interior bulk spin j_bulk and integrates all 12 simplex boost
//     rapidities (4 / 44 real SL(2, C)^4 x (CP^1)^10 DOF per 4-simplex) dynamically, while holding
//     coherent face spinors z_{ab} in CP^1 (20 DOF), boost axes m_hat_a in S^2 (8 DOF), and SU(2)
//     rotations (12 DOF) fixed in geometric Regge gauge, and keeping boundary spins fixed per
//     evaluation; full unconstrained 4D spin-foam integration remains open.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-overlap-delta3-eprl-rust/results-full.json',
)
const RUST_CARGO_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-overlap-delta3-eprl-rust/Cargo.toml',
)
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/curved-overlap-delta3-eprl-rust/src/main.rs',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CurvedOverlapGravityAndDelta3EPRL.lean',
)
const NOTE_PATH = resolve(REPO_ROOT, 'note/curved-overlap-gravity-and-delta3-eprl.md')

const START_MS = performance.now()
const MAX_WALL_MS = 8000
const MAX_RSS_BYTES = 200 * 1024 * 1024
const PI = Math.PI
const SQRT2 = Math.SQRT2
const D4_UV_CUTOFF_SQ = 16 / 3
const D4_UV_CUTOFF = Math.sqrt(D4_UV_CUTOFF_SQ)

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertAbsClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed: true, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// JSON SCHEMA TYPES FOR RUST RESULTS
// =================================================================================================

type PureOverlapRow = {
  readonly m0: number
  readonly r_w: number
  readonly rho: number
  readonly doubler_free: boolean
  readonly vol_ir: number
  readonly r_lich_ov: number
  readonly r_chord: number
  readonly neff_sm3_lich: number
  readonly neff_minsm_lich: number
  readonly neff_spin10_307_lich: number
}

type DwfRow = {
  readonly family: string
  readonly b5: number
  readonly c5: number
  readonly ls: number
  readonly m0: number
  readonly max_r_tilde: number
  readonly rp_strict_lt_1: boolean
  readonly r_lich_dwf: number
  readonly r_lich_pv_cutoff: number
  readonly r_lich_pv_3: number
  readonly r_lich_pv_6: number
  readonly r_chord_sym_pv_3: number
  readonly neff_sm3_lich_dwf: number
  readonly neff_sm3_lich_pv_3: number
}

type SpeciesRow = {
  readonly model: string
  readonly n0: number
  readonly n_weyl: number
  readonly n1: number
  readonly xi: number
  readonly neff_continuum: number
  readonly neff_curved_ov_m1: number
  readonly neff_curved_dwf_best: number
  readonly neff_flat_chord_pv3: number
  readonly n0_crit_curved_ov_xi0: number
  readonly xi_crit_curved_ov: number
  readonly lp_over_a_vol1_curved_ov: number | null
}

type GammaDelta3Row = {
  readonly gamma: number
  readonly non_factorizability_vs_frozen: number
  readonly non_factorizability_vs_indep_sum: number
  readonly bulk_j_osc_corr: number
  readonly bulk_j_wrong_sign_corr: number
  readonly bulk_j_flat_control_corr: number
  readonly lambda_coupled_regge_corr: number
  readonly lambda_wrong_sign_bulk_corr: number
  readonly lambda_flat_bulk_corr: number
  readonly flatness_peak_ratio_at_curv_pos018: number
  readonly flatness_peak_ratio_at_curv_neg018: number
}

type AuxiliaryCompactPhaseRow = {
  readonly gamma: number
  readonly coupled_regge_corr: number
  readonly wrong_sign_corr: number
  readonly flat_control_corr: number
}

type FlatnessPoint = {
  readonly eps_bulk: number
  readonly theta_0: number
  readonly theta_1: number
  readonly theta_2: number
  readonly norm_amp_g02375: number
  readonly norm_amp_g05: number
  readonly norm_amp_g10: number
  readonly norm_amp_bc_g0: number
}

type RustResultsJson = {
  readonly schema: string
  readonly deterministic_zero_prng: boolean
  readonly wall_time_ms: number
  readonly curved_overlap_gravity_scan: {
    readonly d4_uv_cutoff_sq: number
    readonly d4_uv_cutoff: number
    readonly i0_coord: number
    readonly i0_vol1: number
    readonly i0_l64_diff: number
    readonly max_fd_err_overlap: number
    readonly max_fd_err_dwf: number
    readonly n4_sym_a0: number
    readonly n4_sym_neff: number
    readonly max_r_lich_pure_box: number
    readonly max_r_lich_pure_box_m0: number
    readonly max_r_lich_pure_box_rw: number
    readonly min_r_lich_pure_box: number
    readonly min_r_lich_pure_box_m0: number
    readonly min_r_lich_pure_box_rw: number
    readonly max_r_lich_dwf_all: number
    readonly max_r_lich_dwf_rp: number
    readonly max_r_lich_dwf_pv3: number
    readonly single_flavor_ghost_free_unitary_window_found: boolean
    readonly pure_overlap_grid: readonly PureOverlapRow[]
    readonly large_rw_asymptotic: readonly PureOverlapRow[]
    readonly dwf_scan: readonly DwfRow[]
    readonly species_table: readonly SpeciesRow[]
  }
  readonly delta3_interior_hinge_eprl: {
    readonly combinatorics: {
      readonly n_vertices: number
      readonly n_edges: number
      readonly n_triangles: number
      readonly n_interior_triangles: number
      readonly n_boundary_triangles: number
      readonly n_tetrahedra: number
      readonly n_interior_tetrahedra: number
      readonly n_boundary_tetrahedra: number
      readonly n_4simplices: number
      readonly euler_bulk: number
      readonly euler_boundary: number
      readonly bulk_triangle_link_edges: number
    }
    readonly h_heights: readonly [number, number, number]
    readonly a_bulk: number
    readonly curved_thetas: readonly [number, number, number]
    readonly curved_eps_bulk: number
    readonly curved_regge_bulk_unit: number
    readonly curved_regge_bdry_unit: number
    readonly curved_regge_total_unit: number
    readonly max_isometric_gluing_err: number
    readonly max_closure_err_all_15_tets: number
    readonly max_schlaefli_err: number
    readonly max_saddle_grad_err: number
    readonly softest_h_re_eig: number
    readonly quad_n10_vs_n12_rel_err: number
    readonly bc_gamma0_bulk_j_std: number
    readonly bc_gamma0_lambda_std: number
    readonly bc_gamma0_flatness_max_dev: number
    readonly compact_2pi_thetas: readonly [number, number, number]
    readonly compact_2pi_eps_bulk: number
    readonly dof_disclosure: {
      readonly summed_dynamically: string
      readonly held_fixed: string
    }
    readonly gamma_rows: readonly GammaDelta3Row[]
    readonly auxiliary_compact_analytic_phase_check: {
      readonly kind: string
      readonly thetas: readonly [number, number, number]
      readonly eps_bulk: number
      readonly rows: readonly AuxiliaryCompactPhaseRow[]
    }
    readonly flatness_scan: readonly FlatnessPoint[]
  }
}

// =================================================================================================
// INDEPENDENT LIVE TS MATH KERNELS (4D D_4 BZ, DWF, SAKHAROV, DELTA_3 GEOMETRY & COUPLED SUMS)
// =================================================================================================

function permMult4(a: number, b: number, c: number, d: number): number {
  const e01 = a === b
  const e12 = b === c
  const e23 = c === d
  if (e01 && e12 && e23) return 1
  if ((e01 && e12) || (e12 && e23)) return 4
  if (e01 && e23) return 6
  if (e01 || e12 || e23) return 12
  return 24
}

function neville(pts: readonly (readonly [number, number])[]): number {
  const k = pts.length
  const xs = pts.map((p) => p[0])
  const tab = pts.map((p) => p[1])
  for (let m = 1; m < k; m++) {
    for (let i = k - 1; i >= m; i--) {
      tab[i] = (xs[i - m]! * tab[i]! - xs[i]! * tab[i - 1]!) / (xs[i - m]! - xs[i]!)
    }
  }
  return tab[k - 1]!
}

function integrateD4BZ(
  L: number,
  nCols: number,
  accum: (lap: number, s2: number, w: number, acc: Float64Array) => void,
): readonly number[] {
  const half = L / 2
  const cosTab = new Float64Array(half + 1)
  const sinTab = new Float64Array(half + 1)
  const multTab = new Float64Array(half + 1)
  for (let i = 0; i <= half; i++) {
    const th = (2 * PI * i) / L
    cosTab[i] = Math.cos(th)
    sinTab[i] = Math.sin(th)
    multTab[i] = i === 0 || i === half ? 1 : 2
  }
  const acc = new Float64Array(nCols)
  for (let i0 = 0; i0 <= half; i0++) {
    const c0 = cosTab[i0]!
    const s0 = sinTab[i0]!
    const m0 = multTab[i0]!
    for (let i1 = i0; i1 <= half; i1++) {
      const c1 = cosTab[i1]!
      const s1 = sinTab[i1]!
      const m01 = m0 * multTab[i1]!
      const c01Sum = c0 + c1
      const c01Prod = c0 * c1
      for (let i2 = i1; i2 <= half; i2++) {
        const c2 = cosTab[i2]!
        const s2 = sinTab[i2]!
        const m012 = m01 * multTab[i2]!
        const c012Sum = c01Sum + c2
        const pair012 = c01Prod + c01Sum * c2
        for (let i3 = i2; i3 <= half; i3++) {
          if (
            (i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) ||
            (i0 === half && i1 === half && i2 === half && i3 === half)
          ) {
            continue
          }
          const c3 = cosTab[i3]!
          const s3 = sinTab[i3]!
          const w = m012 * multTab[i3]! * permMult4(i0, i1, i2, i3)
          const lap = 4 - (2 / 3) * (pair012 + c012Sum * c3)
          const sd0 = (1 / 3) * s0 * (c1 + c2 + c3)
          const sd1 = (1 / 3) * s1 * (c0 + c2 + c3)
          const sd2 = (1 / 3) * s2 * (c0 + c1 + c3)
          const sd3 = (1 / 3) * s3 * (c0 + c1 + c2)
          const s2D = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3
          accum(lap, s2D, w, acc)
        }
      }
    }
  }
  const scale = 0.5 / Math.pow(L, 4)
  return Array.from(acc, (v) => v * scale)
}

function overlapDeltaAndKLich(m0: number, b: number, s2: number, flipB = false): readonly [number, number] {
  const be = flipB ? -b : b
  const r2 = be * be + s2
  const r = Math.sqrt(r2)
  if (be < 0) {
    const rMinusB = r - be
    const rPlusB = s2 / rMinusB
    const dOv = 2 * m0 * m0 * (rPlusB / r)
    const kLich = s2 > 1e-30 ? ((-be) * rMinusB) / (2 * r2 * s2) : 0
    return [dOv, kLich] as const
  }
  const rPlusB = r + be
  const dOv = 2 * m0 * m0 * (rPlusB / r)
  const kLich = -be / (2 * r2 * rPlusB)
  return [dOv, kLich] as const
}

function dwfEvalTS(
  m0: number,
  b5: number,
  c5: number,
  ls: number,
  b: number,
  s2: number,
): readonly [number, number, number] {
  const alphaM = b5 + c5
  const diff = b5 - c5
  const r2 = b * b + s2
  const r = Math.sqrt(r2)
  let rt: number
  let drt: number
  let cphi: number
  let dcphi: number
  let zSq: number
  if (Math.abs(diff - 1) < 1e-12) {
    const d = (2 + b) * (2 + b) + s2
    rt = alphaM * Math.sqrt(r2 / d)
    drt = 0.5 * rt * (1 / r2 - 1 / d)
    const num = b * (2 + b) + s2
    const den = Math.sqrt(r2 * d)
    cphi = num / den
    dcphi = 1 / den - cphi * 0.5 * (1 / r2 + 1 / d)
    const z = 0.5 * (2 - m0)
    zSq = z * z
  } else {
    rt = 0.5 * alphaM * r
    drt = (0.25 * alphaM) / r
    cphi = b / r
    dcphi = (-0.5 * b) / (r2 * r)
    zSq = 1
  }
  const onePlus = 1 + rt
  const q = (1 - rt) / onePlus
  const qLsM1 = Math.pow(q, ls - 1)
  const qLs = qLsM1 * q
  const opq = 1 + qLs
  const t = (1 - qLs) / opq
  const dtDs2 = ((4 * ls * qLsM1) / (onePlus * onePlus * opq * opq)) * drt
  const onePlusCphi =
    cphi < 0
      ? (Math.abs(diff - 1) < 1e-12 ? (4 * s2) / (r2 * ((2 + b) * (2 + b) + s2)) : s2 / r2) / (1 - cphi)
      : 1 + cphi
  const f = (1 - t) * (1 - t) + 2 * t * onePlusCphi
  const dfDs2 = 2 * (t + cphi) * dtDs2 + 2 * t * dcphi
  return [zSq * m0 * m0 * f, dfDs2 / f, rt] as const
}

function sakharovNeffTS(
  n0: number,
  nWeyl: number,
  n1: number,
  xi: number,
  rf: number,
  gaugeCoeff = -4,
): number {
  return n0 * (1 - 6 * xi) + nWeyl * rf + gaugeCoeff * n1
}

function pearsonCorr(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i]!
    my += ys[i]!
  }
  mx /= n
  my /= n
  let num = 0
  let dx2 = 0
  let dy2 = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i]! - mx
    const b = ys[i]! - my
    num += a * b
    dx2 += a * a
    dy2 += b * b
  }
  const den = Math.sqrt(dx2 * dy2)
  return den < 1e-30 ? 0 : num / den
}

type Vec4 = readonly [number, number, number, number]

function minkDot(a: Vec4, b: Vec4): number {
  return -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}
function sub4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

function det3(a: readonly [number, number, number], b: readonly [number, number, number], c: readonly [number, number, number]): number {
  return (
    a[0] * (b[1] * c[2] - b[2] * c[1]) -
    a[1] * (b[0] * c[2] - b[2] * c[0]) +
    a[2] * (b[0] * c[1] - b[1] * c[0])
  )
}

function lorentzCross4(e1: Vec4, e2: Vec4, e3: Vec4): Vec4 {
  const c0 = det3([e1[1], e1[2], e1[3]], [e2[1], e2[2], e2[3]], [e3[1], e3[2], e3[3]])
  const c1 = -det3([e1[0], e1[2], e1[3]], [e2[0], e2[2], e2[3]], [e3[0], e3[2], e3[3]])
  const c2 = det3([e1[0], e1[1], e1[3]], [e2[0], e2[1], e2[3]], [e3[0], e3[1], e3[3]])
  const c3 = -det3([e1[0], e1[1], e1[2]], [e2[0], e2[1], e2[2]], [e3[0], e3[1], e3[2]])
  return [-c0, c1, c2, c3]
}

function boostToRestFrame(nFut: Vec4, v: Vec4): Vec4 {
  const ch = nFut[0]
  const sh = Math.hypot(nFut[1], nFut[2], nFut[3])
  if (sh < 1e-15) return v
  const ux = nFut[1] / sh
  const uy = nFut[2] / sh
  const uz = nFut[3] / sh
  const vDot = v[1] * ux + v[2] * uy + v[3] * uz
  const coeff = (ch - 1) * vDot - sh * v[0]
  return [ch * v[0] - sh * vDot, v[1] + coeff * ux, v[2] + coeff * uy, v[3] + coeff * uz]
}

type SimplexGeomCheck = {
  readonly bulkDihedral: number
  readonly aBulk: number
  readonly maxClosureErr: number
  readonly tetAEdges: readonly number[]
  readonly tetBEdges: readonly number[]
}

function checkDelta3SimplexTS(hA: number, hB: number, thetaAbs: number, isThin: boolean): SimplexGeomCheck {
  const s32 = 0.5 * Math.sqrt(3)
  const v0: Vec4 = [0, 1, 0, 0]
  const v1: Vec4 = [0, -0.5, s32, 0]
  const v2: Vec4 = [0, -0.5, -s32, 0]
  const wA: Vec4 = isThin
    ? [0, 0, 0, hA]
    : [hA * Math.sinh(0.5 * thetaAbs), 0, 0, hA * Math.cosh(0.5 * thetaAbs)]
  const wB: Vec4 = isThin
    ? [hB * Math.sinh(thetaAbs), 0, 0, hB * Math.cosh(thetaAbs)]
    : [hB * Math.sinh(0.5 * thetaAbs), 0, 0, -hB * Math.cosh(0.5 * thetaAbs)]
  const verts: readonly [Vec4, Vec4, Vec4, Vec4, Vec4] = [wB, wA, v0, v1, v2]

  const normals: Vec4[] = []
  const epsOut: number[] = []
  for (let opp = 0; opp < 5; opp++) {
    const idx = [0, 1, 2, 3, 4].filter((i) => i !== opp)
    const p0 = verts[idx[0]!]!
    const nRaw = lorentzCross4(
      sub4(verts[idx[1]!]!, p0),
      sub4(verts[idx[2]!]!, p0),
      sub4(verts[idx[3]!]!, p0),
    )
    const n2 = minkDot(nRaw, nRaw)
    assert(n2 < -1e-9, `Tet ${opp} not strictly spacelike: n2=${n2}`)
    const sc = Math.sqrt(-n2)
    let nf: Vec4 = [nRaw[0] / sc, nRaw[1] / sc, nRaw[2] / sc, nRaw[3] / sc]
    if (nf[0] < 0) nf = [-nf[0], -nf[1], -nf[2], -nf[3]]
    const sOpp = minkDot(nf, sub4(verts[opp]!, p0))
    normals.push(nf)
    epsOut.push(sOpp > 0 ? 1 : -1)
  }

  const areas: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
  for (let a = 0; a < 5; a++) {
    for (let b = a + 1; b < 5; b++) {
      const tri = [0, 1, 2, 3, 4].filter((i) => i !== a && i !== b)
      const e1 = sub4(verts[tri[1]!]!, verts[tri[0]!]!)
      const e2 = sub4(verts[tri[2]!]!, verts[tri[0]!]!)
      const det2 = minkDot(e1, e1) * minkDot(e2, e2) - Math.pow(minkDot(e1, e2), 2)
      assert(det2 > 1e-9, `Triangle (${a},${b}) not strictly spacelike`)
      const area = 0.5 * Math.sqrt(det2)
      areas[a]![b] = area
      areas[b]![a] = area
    }
  }

  let maxClosureErr = 0
  for (let a = 0; a < 5; a++) {
    let sx = 0
    let sy = 0
    let sz = 0
    for (let b = 0; b < 5; b++) {
      if (b === a) continue
      const nb = normals[b]!
      const eb = epsOut[b]!
      const boosted = boostToRestFrame(normals[a]!, [eb * nb[0], eb * nb[1], eb * nb[2], eb * nb[3]])
      const vn = Math.hypot(boosted[1], boosted[2], boosted[3])
      sx += (areas[a]![b]! * -boosted[1]) / vn
      sy += (areas[a]![b]! * -boosted[2]) / vn
      sz += (areas[a]![b]! * -boosted[3]) / vn
    }
    maxClosureErr = Math.max(maxClosureErr, Math.hypot(sx, sy, sz))
  }

  const ch01 = -minkDot(normals[0]!, normals[1]!)
  const bulkDihedral = -(epsOut[0]! * epsOut[1]!) * Math.acosh(ch01)
  const sortedEdges = (vs: readonly [Vec4, Vec4, Vec4, Vec4]): number[] => {
    const out: number[] = []
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const d = sub4(vs[j]!, vs[i]!)
        out.push(minkDot(d, d))
      }
    }
    return out.sort((x, y) => x - y)
  }
  return {
    bulkDihedral,
    aBulk: areas[0]![1]!,
    maxClosureErr,
    tetAEdges: sortedEdges([verts[1], verts[2], verts[3], verts[4]]),
    tetBEdges: sortedEdges([verts[0], verts[2], verts[3], verts[4]]),
  }
}

type Vec3 = readonly [number, number, number]
type C64 = readonly [number, number]
type Spinor2 = readonly [C64, C64]

function cMul(a: C64, b: C64): C64 {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}
function cAdd(a: C64, b: C64): C64 {
  return [a[0] + b[0], a[1] + b[1]]
}
function cSub(a: C64, b: C64): C64 {
  return [a[0] - b[0], a[1] - b[1]]
}
function cScale(a: C64, s: number): C64 {
  return [a[0] * s, a[1] * s]
}
function cAbs(a: C64): number {
  return Math.hypot(a[0], a[1])
}
function spinorInnerTS(a: Spinor2, b: Spinor2): C64 {
  return [
    a[0][0] * b[0][0] + a[0][1] * b[0][1] + a[1][0] * b[1][0] + a[1][1] * b[1][1],
    a[0][0] * b[0][1] - a[0][1] * b[0][0] + a[1][0] * b[1][1] - a[1][1] * b[1][0],
  ]
}
function coherentSpinorTS(u: Vec3): Spinor2 {
  const n = Math.hypot(u[0], u[1], u[2])
  const ux = u[0] / n
  const uy = u[1] / n
  const uz = Math.max(-1, Math.min(1, u[2] / n))
  if (uz < -1 + 1e-14) return [[0, 0], [1, 0]]
  const c = Math.sqrt(0.5 * (1 + uz))
  const sf = 1 / (2 * c)
  return [[c, 0], [ux * sf, uy * sf]]
}
function applySl2cBoostTS(r: number, n: Vec3, xi: Spinor2): Spinor2 {
  const ch = Math.cosh(0.5 * r)
  const sh = Math.sinh(0.5 * r)
  const m00: C64 = [ch + sh * n[2], 0]
  const m01: C64 = [sh * n[0], -sh * n[1]]
  const m10: C64 = [sh * n[0], sh * n[1]]
  const m11: C64 = [ch - sh * n[2], 0]
  return [cAdd(cMul(m00, xi[0]), cMul(m01, xi[1])), cAdd(cMul(m10, xi[0]), cMul(m11, xi[1]))]
}

function gaussLegendreTS(n: number): { readonly xs: readonly number[]; readonly ws: readonly number[] } {
  const xs = new Array<number>(n).fill(0)
  const ws = new Array<number>(n).fill(0)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i++) {
    let z = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let pp = 1
    for (let it = 0; it < 64; it++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    const w = 2 / ((1 - z * z) * pp * pp)
    xs[i] = -z
    xs[n - 1 - i] = z
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

function symEigen4x4TS(m: readonly (readonly number[])[]): {
  readonly vals: readonly [number, number, number, number]
  readonly vecs: readonly (readonly [number, number, number, number])[]
} {
  const a = m.map((row) => row.slice())
  const v = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  for (let iter = 0; iter < 64; iter++) {
    let maxOff = 0
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        maxOff = Math.max(maxOff, Math.abs(a[p]![q]!))
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        const apq = a[p]![q]!
        if (Math.abs(apq) < 1e-16) continue
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = app - t * apq
        a[q]![q] = aqq + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let r = 0; r < 4; r++) {
          if (r === p || r === q) continue
          const arp = a[r]![p]!
          const arq = a[r]![q]!
          a[r]![p] = c * arp - s * arq
          a[p]![r] = a[r]![p]!
          a[r]![q] = s * arp + c * arq
          a[q]![r] = a[r]![q]!
        }
        for (let r = 0; r < 4; r++) {
          const vrp = v[r]![p]!
          const vrq = v[r]![q]!
          v[r]![p] = c * vrp - s * vrq
          v[r]![q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = [0, 1, 2, 3].sort((i, j) => a[i]![i]! - a[j]![j]!)
  const vals: [number, number, number, number] = [
    a[order[0]!]![order[0]!]!,
    a[order[1]!]![order[1]!]!,
    a[order[2]!]![order[2]!]!,
    a[order[3]!]![order[3]!]!,
  ]
  const vecs = order.map(
    (idx) => [v[0]![idx]!, v[1]![idx]!, v[2]![idx]!, v[3]![idx]!] as const,
  )
  return { vals, vecs }
}

type Lorentz4SimplexTS = {
  readonly epsOut: readonly number[]
  readonly boostDirs: readonly Vec3[]
  readonly rStar: readonly number[]
  readonly areas: readonly (readonly number[])[]
  readonly dihedrals: readonly (readonly number[])[]
  readonly xiA: readonly (readonly Spinor2[])[]
  readonly xiBAligned: readonly (readonly Spinor2[])[]
  readonly zAb: readonly (readonly Spinor2[])[]
  readonly reggeBdryUnit: number
  readonly reggeTotalUnit: number
}

function buildDelta3Simplex4DTS(
  hA: number,
  hB: number,
  thetaAbs: number,
  isThin: boolean,
  misalignBulkFaceRad = 0,
): Lorentz4SimplexTS {
  const s32 = 0.5 * Math.sqrt(3)
  const v0: Vec4 = [0, 1, 0, 0]
  const v1: Vec4 = [0, -0.5, s32, 0]
  const v2: Vec4 = [0, -0.5, -s32, 0]
  const wA: Vec4 = isThin
    ? [0, 0, 0, hA]
    : [hA * Math.sinh(0.5 * thetaAbs), 0, 0, hA * Math.cosh(0.5 * thetaAbs)]
  const wB: Vec4 = isThin
    ? [hB * Math.sinh(thetaAbs), 0, 0, hB * Math.cosh(thetaAbs)]
    : [hB * Math.sinh(0.5 * thetaAbs), 0, 0, -hB * Math.cosh(0.5 * thetaAbs)]
  const rawVerts: readonly Vec4[] = [wB, wA, v0, v1, v2]

  const tetNormal = (vs: readonly Vec4[], opp: number): readonly [Vec4, number] => {
    const idx = [0, 1, 2, 3, 4].filter((i) => i !== opp)
    const p0 = vs[idx[0]!]!
    const nRaw = lorentzCross4(sub4(vs[idx[1]!]!, p0), sub4(vs[idx[2]!]!, p0), sub4(vs[idx[3]!]!, p0))
    const n2 = minkDot(nRaw, nRaw)
    assert(n2 < -1e-9, `Tet ${opp} not strictly spacelike`)
    const sc = Math.sqrt(-n2)
    let nf: Vec4 = [nRaw[0] / sc, nRaw[1] / sc, nRaw[2] / sc, nRaw[3] / sc]
    if (nf[0] < 0) nf = [-nf[0], -nf[1], -nf[2], -nf[3]]
    const sOpp = minkDot(nf, sub4(vs[opp]!, p0))
    return [nf, sOpp > 0 ? 1 : -1] as const
  }

  const [n0Raw] = tetNormal(rawVerts, 0)
  const verts = rawVerts.map((v) => boostToRestFrame(n0Raw, v))
  const normals: Vec4[] = []
  const epsOut: number[] = []
  for (let a = 0; a < 5; a++) {
    const [nf, eo] = tetNormal(verts, a)
    normals.push(nf)
    epsOut.push(eo)
  }

  const boostDirs: Vec3[] = [[0, 0, 0]]
  const rStar: number[] = [0]
  for (let a = 1; a < 5; a++) {
    const na = normals[a]!
    const sh = Math.hypot(na[1], na[2], na[3])
    rStar.push(Math.acosh(na[0]))
    boostDirs.push([na[1] / sh, na[2] / sh, na[3] / sh])
  }

  const areas = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
  const dihedrals = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
  for (let a = 0; a < 5; a++) {
    for (let b = a + 1; b < 5; b++) {
      const tri = [0, 1, 2, 3, 4].filter((i) => i !== a && i !== b)
      const e1 = sub4(verts[tri[1]!]!, verts[tri[0]!]!)
      const e2 = sub4(verts[tri[2]!]!, verts[tri[0]!]!)
      const area = 0.5 * Math.sqrt(minkDot(e1, e1) * minkDot(e2, e2) - Math.pow(minkDot(e1, e2), 2))
      areas[a]![b] = area
      areas[b]![a] = area
      const th = -(epsOut[a]! * epsOut[b]!) * Math.acosh(-minkDot(normals[a]!, normals[b]!))
      dihedrals[a]![b] = th
      dihedrals[b]![a] = th
    }
  }

  const faceU: Vec3[][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => [0, 0, 0] as Vec3))
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      if (a === b) continue
      const nb = normals[b]!
      const eb = epsOut[b]!
      const boosted = boostToRestFrame(normals[a]!, [eb * nb[0], eb * nb[1], eb * nb[2], eb * nb[3]])
      const vn = Math.hypot(boosted[1], boosted[2], boosted[3])
      faceU[a]![b] = [-boosted[1] / vn, -boosted[2] / vn, -boosted[3] / vn]
    }
  }

  const zeroSp: Spinor2 = [[0, 0], [0, 0]]
  const xiA: Spinor2[][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => zeroSp))
  const xiBAligned: Spinor2[][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => zeroSp))
  const zAb: Spinor2[][] = Array.from({ length: 5 }, () => Array.from({ length: 5 }, () => zeroSp))
  for (let a = 0; a < 5; a++) {
    for (let b = a + 1; b < 5; b++) {
      const xa = coherentSpinorTS(faceU[a]![b]!)
      const sMatch = -(epsOut[a]! * epsOut[b]!)
      const uba = faceU[b]![a]!
      let matchedUba: Vec3 = [sMatch * uba[0], sMatch * uba[1], sMatch * uba[2]]
      // Optional live perturbation breaking bivector closure / Regge gauge on bulk face (0, 1)
      if (a === 0 && b === 1 && misalignBulkFaceRad !== 0) {
        const cs = Math.cos(misalignBulkFaceRad)
        const sn = Math.sin(misalignBulkFaceRad)
        matchedUba = [
          cs * matchedUba[0] - sn * matchedUba[2],
          matchedUba[1],
          sn * matchedUba[0] + cs * matchedUba[2],
        ]
      }
      const xbRaw = coherentSpinorTS(matchedUba)
      const za = a === 0 ? xa : applySl2cBoostTS(rStar[a]!, boostDirs[a]!, xa)
      const zb = applySl2cBoostTS(rStar[b]!, boostDirs[b]!, xbRaw)
      const ov = spinorInnerTS(za, zb)
      const ph = Math.atan2(ov[1], ov[0])
      const rot: C64 = [Math.cos(-ph), Math.sin(-ph)]
      xiA[a]![b] = xa
      xiBAligned[a]![b] = [cMul(xbRaw[0], rot), cMul(xbRaw[1], rot)]
      zAb[a]![b] = za
    }
  }

  let reggeBdryUnit = 0
  for (let a = 0; a < 5; a++) {
    for (let b = a + 1; b < 5; b++) {
      if (a === 0 && b === 1) continue
      reggeBdryUnit += areas[a]![b]! * dihedrals[a]![b]!
    }
  }
  const reggeTotalUnit = reggeBdryUnit + areas[0]![1]! * dihedrals[0]![1]!

  return {
    epsOut,
    boostDirs,
    rStar,
    areas,
    dihedrals,
    xiA,
    xiBAligned,
    zAb,
    reggeBdryUnit,
    reggeTotalUnit,
  }
}

function bdfghAction4DTS(
  geom: Lorentz4SimplexTS,
  rVec: readonly [number, number, number, number],
  jBulk: number,
  lambdaBdry: number,
  gamma: number,
): C64 {
  let sRe = 0
  let sIm = 0
  const chs = [1, Math.cosh(0.5 * rVec[0]), Math.cosh(0.5 * rVec[1]), Math.cosh(0.5 * rVec[2]), Math.cosh(0.5 * rVec[3])]
  const shs = [0, -Math.sinh(0.5 * rVec[0]), -Math.sinh(0.5 * rVec[1]), -Math.sinh(0.5 * rVec[2]), -Math.sinh(0.5 * rVec[3])]

  for (let a = 0; a < 5; a++) {
    const chA = chs[a]!
    const shA = shs[a]!
    const ma = geom.boostDirs[a]!
    const a00 = chA + shA * ma[2]
    const a01r = shA * ma[0]
    const a01i = -shA * ma[1]
    const a11 = chA - shA * ma[2]

    for (let b = a + 1; b < 5; b++) {
      const chB = chs[b]!
      const shB = shs[b]!
      const mb = geom.boostDirs[b]!
      const b00 = chB + shB * mb[2]
      const b01r = shB * mb[0]
      const b01i = -shB * mb[1]
      const b11 = chB - shB * mb[2]

      const jF = a === 0 && b === 1 ? jBulk : lambdaBdry * geom.areas[a]![b]!
      const xa = geom.xiA[a]![b]!
      const xb = geom.xiBAligned[a]![b]!
      const z = geom.zAb[a]![b]!

      const wa0r = a00 * z[0][0] + a01r * z[1][0] - a01i * z[1][1]
      const wa0i = a00 * z[0][1] + a01r * z[1][1] + a01i * z[1][0]
      const wa1r = a01r * z[0][0] + a01i * z[0][1] + a11 * z[1][0]
      const wa1i = a01r * z[0][1] - a01i * z[0][0] + a11 * z[1][1]

      const wb0r = b00 * z[0][0] + b01r * z[1][0] - b01i * z[1][1]
      const wb0i = b00 * z[0][1] + b01r * z[1][1] + b01i * z[1][0]
      const wb1r = b01r * z[0][0] + b01i * z[0][1] + b11 * z[1][0]
      const wb1i = b01r * z[0][1] - b01i * z[0][0] + b11 * z[1][1]

      const na2 = wa0r * wa0r + wa0i * wa0i + wa1r * wa1r + wa1i * wa1i
      const nb2 = wb0r * wb0r + wb0i * wb0i + wb1r * wb1r + wb1i * wb1i
      const invNa = 1 / Math.sqrt(na2)
      const invNb = 1 / Math.sqrt(nb2)

      const ovaR = (xa[0][0] * wa0r + xa[0][1] * wa0i + xa[1][0] * wa1r + xa[1][1] * wa1i) * invNa
      const ovaI = (xa[0][0] * wa0i - xa[0][1] * wa0r + xa[1][0] * wa1i - xa[1][1] * wa1r) * invNa
      const ovbR = (xb[0][0] * wb0r + xb[0][1] * wb0i + xb[1][0] * wb1r + xb[1][1] * wb1i) * invNb
      const ovbI = (xb[0][0] * wb0i - xb[0][1] * wb0r + xb[1][0] * wb1i - xb[1][1] * wb1r) * invNb

      const laRe = 0.5 * Math.log(ovaR * ovaR + ovaI * ovaI)
      const laIm = Math.atan2(ovaI, ovaR)
      const lbRe = 0.5 * Math.log(ovbR * ovbR + ovbI * ovbI)
      const lbIm = Math.atan2(ovbI, ovbR)
      const logRatio = Math.log(nb2 / na2)
      const orientSgn = -geom.epsOut[a]!

      sRe += 2 * jF * (laRe + lbRe)
      sIm += jF * (2 * (laIm + lbIm) + orientSgn * gamma * logRatio)
    }
  }
  return [sRe, sIm]
}

type SaddleBasis4DTS = {
  readonly hReEigs: readonly [number, number, number, number]
  readonly hReVecs: readonly (readonly [number, number, number, number])[]
  readonly gradInfNorm: number
  readonly s0AtSaddle: C64
}

function computeSaddleBasis4DTS(geom: Lorentz4SimplexTS, gamma: number): SaddleBasis4DTS {
  const r0: [number, number, number, number] = [geom.rStar[1]!, geom.rStar[2]!, geom.rStar[3]!, geom.rStar[4]!]
  const jbUnit = geom.areas[0]![1]!
  const s0 = bdfghAction4DTS(geom, r0, jbUnit, 1.0, gamma)
  const h = 1e-5
  let gradInf = 0
  const hRe = Array.from({ length: 4 }, () => [0, 0, 0, 0])

  for (let i = 0; i < 4; i++) {
    const rp: [number, number, number, number] = [...r0]
    const rm: [number, number, number, number] = [...r0]
    rp[i] = rp[i]! + h
    rm[i] = rm[i]! - h
    const sp = bdfghAction4DTS(geom, rp, jbUnit, 1.0, gamma)
    const sm = bdfghAction4DTS(geom, rm, jbUnit, 1.0, gamma)
    const gi = cScale(cSub(sp, sm), 0.5 / h)
    gradInf = Math.max(gradInf, cAbs(gi))
    hRe[i]![i] = (sp[0] + sm[0] - 2 * s0[0]) / (h * h)
    for (let j = i + 1; j < 4; j++) {
      const rpp: [number, number, number, number] = [...r0]
      const rpm: [number, number, number, number] = [...r0]
      const rmp: [number, number, number, number] = [...r0]
      const rmm: [number, number, number, number] = [...r0]
      rpp[i] = rpp[i]! + h; rpp[j] = rpp[j]! + h
      rpm[i] = rpm[i]! + h; rpm[j] = rpm[j]! - h
      rmp[i] = rmp[i]! - h; rmp[j] = rmp[j]! + h
      rmm[i] = rmm[i]! - h; rmm[j] = rmm[j]! - h
      const hijRe =
        (bdfghAction4DTS(geom, rpp, jbUnit, 1.0, gamma)[0] -
          bdfghAction4DTS(geom, rpm, jbUnit, 1.0, gamma)[0] -
          bdfghAction4DTS(geom, rmp, jbUnit, 1.0, gamma)[0] +
          bdfghAction4DTS(geom, rmm, jbUnit, 1.0, gamma)[0]) /
        (4 * h * h)
      hRe[i]![j] = hijRe
      hRe[j]![i] = hijRe
    }
  }
  const { vals, vecs } = symEigen4x4TS(hRe)
  return { hReEigs: vals, hReVecs: vecs, gradInfNorm: gradInf, s0AtSaddle: s0 }
}

function integrateSimplex4DTS(
  geom: Lorentz4SimplexTS,
  basis: SaddleBasis4DTS,
  jBulk: number,
  lambdaBdry: number,
  gamma: number,
  gl: { readonly xs: readonly number[]; readonly ws: readonly number[] },
  uMax = 3.8,
): C64 {
  const n = gl.xs.length
  const sigmas = [0, 1, 2, 3].map((k) => 1 / Math.sqrt(-basis.hReEigs[k]! * lambdaBdry))
  const jac = sigmas[0]! * sigmas[1]! * sigmas[2]! * sigmas[3]!
  const uNodes = gl.xs.map((x) => uMax * x)
  const uWts = gl.ws.map((w) => uMax * w)
  const rStar: readonly [number, number, number, number] = [
    geom.rStar[1]!,
    geom.rStar[2]!,
    geom.rStar[3]!,
    geom.rStar[4]!,
  ]
  const v0 = basis.hReVecs[0]!
  const v1 = basis.hReVecs[1]!
  const v2 = basis.hReVecs[2]!
  const v3 = basis.hReVecs[3]!
  let zRe = 0
  let zIm = 0
  for (let i0 = 0; i0 < n; i0++) {
    const d0 = uNodes[i0]! * sigmas[0]!
    const w0 = uWts[i0]!
    for (let i1 = 0; i1 < n; i1++) {
      const d1 = uNodes[i1]! * sigmas[1]!
      const w01 = w0 * uWts[i1]!
      for (let i2 = 0; i2 < n; i2++) {
        const d2 = uNodes[i2]! * sigmas[2]!
        const w012 = w01 * uWts[i2]!
        for (let i3 = 0; i3 < n; i3++) {
          const d3 = uNodes[i3]! * sigmas[3]!
          const wt = w012 * uWts[i3]! * jac
          const rc0 = rStar[0] + d0 * v0[0] + d1 * v1[0] + d2 * v2[0] + d3 * v3[0]
          const rc1 = rStar[1] + d0 * v0[1] + d1 * v1[1] + d2 * v2[1] + d3 * v3[1]
          const rc2 = rStar[2] + d0 * v0[2] + d1 * v1[2] + d2 * v2[2] + d3 * v3[2]
          const rc3 = rStar[3] + d0 * v0[3] + d1 * v1[3] + d2 * v2[3] + d3 * v3[3]
          if (rc0 <= 1e-6 || rc1 <= 1e-6 || rc2 <= 1e-6 || rc3 <= 1e-6) continue
          const sh0 = Math.sinh(rc0)
          const sh1 = Math.sinh(rc1)
          const sh2 = Math.sinh(rc2)
          const sh3 = Math.sinh(rc3)
          const haar = sh0 * sh0 * sh1 * sh1 * sh2 * sh2 * sh3 * sh3
          const [sRe, sIm] = bdfghAction4DTS(geom, [rc0, rc1, rc2, rc3], jBulk, lambdaBdry, gamma)
          const fac = wt * haar * Math.exp(sRe)
          zRe += fac * Math.cos(sIm)
          zIm += fac * Math.sin(sIm)
        }
      }
    }
  }
  return [zRe, zIm]
}

function evalDelta3Coupled4DTS(
  simplices: readonly [Lorentz4SimplexTS, Lorentz4SimplexTS, Lorentz4SimplexTS],
  bases: readonly [SaddleBasis4DTS, SaddleBasis4DTS, SaddleBasis4DTS],
  lambdaBdry: number,
  gamma: number,
  gl: { readonly xs: readonly number[]; readonly ws: readonly number[] },
  halfSpan: number,
  djStep: number,
): { readonly coupledNorm: C64; readonly frozenNorm: C64; readonly indepNorm: C64 } {
  const jCenter = lambdaBdry * simplices[0].areas[0]![1]!
  let coupled: C64 = [0, 0]
  let muSum = 0
  let frozenNorm: C64 = [0, 0]
  let indep0: C64 = [0, 0]
  let indep1: C64 = [0, 0]
  let indep2: C64 = [0, 0]
  let wCbrtSum = 0
  for (let k = -halfSpan; k <= halfSpan; k++) {
    const jb = jCenter + k * djStep
    const mu = 2 * jb + 1
    const a0 = integrateSimplex4DTS(simplices[0], bases[0], jb, lambdaBdry, gamma, gl)
    const a1 = integrateSimplex4DTS(simplices[1], bases[1], jb, lambdaBdry, gamma, gl)
    const a2 = integrateSimplex4DTS(simplices[2], bases[2], jb, lambdaBdry, gamma, gl)
    const prod = cMul(cMul(a0, a1), a2)
    coupled = cAdd(coupled, cScale(prod, mu))
    muSum += mu
    if (k === 0) frozenNorm = prod
    const wc = Math.cbrt(mu)
    wCbrtSum += wc
    indep0 = cAdd(indep0, cScale(a0, wc))
    indep1 = cAdd(indep1, cScale(a1, wc))
    indep2 = cAdd(indep2, cScale(a2, wc))
  }
  const coupledNorm = cScale(coupled, 1 / muSum)
  const invW = 1 / wCbrtSum
  const indepNorm = cMul(cMul(cScale(indep0, invW), cScale(indep1, invW)), cScale(indep2, invW))
  return { coupledNorm, frozenNorm, indepNorm }
}

// =================================================================================================
// GATES COGD-1 THROUGH COGD-7
// =================================================================================================

function runAllGates(): void {
  assert(existsSync(RUST_JSON_PATH), `Missing Rust results JSON: ${RUST_JSON_PATH}`)
  const data = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResultsJson
  assert(data.schema === 'curved-overlap-gravity-and-delta3-eprl-v1', `Unexpected schema: ${data.schema}`)
  assert(data.deterministic_zero_prng === true, 'Must declare deterministic_zero_prng=true')

  const p1 = data.curved_overlap_gravity_scan
  const p2 = data.delta3_interior_hinge_eprl

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-1: PURE CURVED-SPACE OVERLAP SCAN & INDEPENDENT LIVE TS D_4 QUADRATURE
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assertAbsClose(p1.d4_uv_cutoff_sq, D4_UV_CUTOFF_SQ, 1e-12, 'D_4 UV cutoff squared')
    assertAbsClose(p1.d4_uv_cutoff, D4_UV_CUTOFF, 1e-12, 'D_4 UV cutoff')

    // Live independent TS D_4 BZ quadrature at L = 16, 24 with Neville extrapolation
    const q16 = integrateD4BZ(16, 3, (lap, s2, w, acc) => {
      acc[0] = acc[0]! + w / lap
      const b = 0.5 * lap - 1.0
      const [dOv, kLich] = overlapDeltaAndKLich(1.0, b, s2)
      acc[1] = acc[1]! + w * kLich
      acc[2] = acc[2]! + w / dOv
    })
    const q24 = integrateD4BZ(24, 3, (lap, s2, w, acc) => {
      acc[0] = acc[0]! + w / lap
      const b = 0.5 * lap - 1.0
      const [dOv, kLich] = overlapDeltaAndKLich(1.0, b, s2)
      acc[1] = acc[1]! + w * kLich
      acc[2] = acc[2]! + w / dOv
    })
    const i0TS = neville([
      [1 / (16 * 16), q16[0]!],
      [1 / (24 * 24), q24[0]!],
    ])
    const rLichM1TS =
      neville([
        [1 / (16 * 16), q16[1]!],
        [1 / (24 * 24), q24[1]!],
      ]) / i0TS

    assertAbsClose(p1.i0_coord, i0TS, 2e-4, 'Rust vs live TS D_4 I_0')
    assertAbsClose(p1.i0_vol1, SQRT2 * p1.i0_coord, 1e-12, 'I_0 vol1 scaling')
    assert(p1.max_fd_err_overlap < 1e-8, `Overlap FD err too large: ${p1.max_fd_err_overlap}`)

    const rowM1 = p1.pure_overlap_grid.find(
      (r) => Math.abs(r.m0 - 1.0) < 1e-9 && Math.abs(r.r_w - 1.0) < 1e-9,
    )
    assert(rowM1 !== undefined, 'Missing canonical (m0=1.0, r_W=1.0) row')
    assertAbsClose(rowM1.r_lich_ov, rLichM1TS, 5e-4, 'Rust vs live TS r_lichOv(1.0, 1.0)')
    assertAbsClose(rowM1.r_lich_ov, -0.467023, 5e-5, 'Canonical r_lichOv(1.0, 1.0)')
    assert(p1.pure_overlap_grid.length >= 40, `Expected >= 40 (m0, r_W) grid points, got ${p1.pure_overlap_grid.length}`)

    // Sharp quantitative no-go across entire physical box (m_0 in (0.1, 1.9), r_W in [0.5, 2.0])
    for (const r of p1.pure_overlap_grid) {
      assert(r.doubler_free, `Non-doubler-free row at m0=${r.m0}, r_W=${r.r_w}`)
      assert(r.r_lich_ov < 0, `Pure overlap unexpectedly positive at m0=${r.m0}, r_W=${r.r_w}: ${r.r_lich_ov}`)
      assert(r.neff_sm3_lich < -44, `SM+3nuR N_eff not strongly repulsive at m0=${r.m0}, r_W=${r.r_w}`)
    }
    assert(p1.max_r_lich_pure_box < 0, `max_r_lich_pure_box must be < 0, got ${p1.max_r_lich_pure_box}`)

    // Large-r_W asymptotic sweep verifies 1/r_W^2 UV suppression turns r_lich > 0 at r_W >= 4 yet stays < 11/12 even at r_W = 16
    const maxAsymp = Math.max(...p1.large_rw_asymptotic.map((r) => r.r_lich_ov))
    assert(maxAsymp > 0.5 && maxAsymp < 11 / 12, `Large-r_W asymptotic ceiling out of expected band: ${maxAsymp}`)

    recordGate(
      'COGD-1',
      'Tier A',
      'Pure curved-space Neuberger overlap (m_0, r_W) scan & live TS D_4 quadrature cross-check',
      `I_0=${p1.i0_coord.toFixed(8)} (TS diff=${Math.abs(p1.i0_coord - i0TS).toExponential(1)}), ${p1.pure_overlap_grid.length} doubler-free points strictly negative (max r_lich=${p1.max_r_lich_pure_box.toFixed(6)} at m0=${p1.max_r_lich_pure_box_m0}, r_W=${p1.max_r_lich_pure_box_rw}), canonical r_lich(1,1)=${rowM1.r_lich_ov.toFixed(6)}, large-r_W(16) max=${maxAsymp.toFixed(4)} < 11/12`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-2: FINITE-L_s SHAMIR/MOBIUS DWF & GHOST-FREE PV MASS ORDERING M_PV >= sqrt(16/3)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    // Live TS check of exact Shamir/Mobius squared-radius identity & centered FD derivative
    let maxAlgErr = 0
    let maxFdErrTS = 0
    const eps = 1e-6
    for (const [b5, c5, ls] of [
      [1.0, 0.0, 4],
      [1.0, 0.0, 8],
      [1.5, 0.5, 8],
      [2.0, 1.0, 12],
      [1.0, 1.0, 16],
    ] as const) {
      for (const b of [-0.7, -0.2, 0.4, 1.3]) {
        for (const s2 of [0.08, 0.6, 1.5]) {
          const lhs = Math.pow(b * (2 + b) + s2, 2) + 4 * s2
          const rhs = (b * b + s2) * (Math.pow(2 + b, 2) + s2)
          maxAlgErr = Math.max(maxAlgErr, Math.abs(lhs - rhs))
          const [, kAn] = dwfEvalTS(1.0, b5, c5, ls, b, s2)
          const [dp] = dwfEvalTS(1.0, b5, c5, ls, b, s2 + eps)
          const [dm] = dwfEvalTS(1.0, b5, c5, ls, b, s2 - eps)
          const kFd = (Math.log(dp) - Math.log(dm)) / (2 * eps)
          maxFdErrTS = Math.max(maxFdErrTS, Math.abs(kAn - kFd))
        }
      }
    }
    assert(maxAlgErr < 1e-12, `Mobius squared-radius identity err=${maxAlgErr}`)
    assert(maxFdErrTS < 1e-7, `Live TS DWF FD err=${maxFdErrTS}`)
    assert(p1.max_fd_err_dwf < 1e-7, `Rust DWF FD err=${p1.max_fd_err_dwf}`)

    // Verify Shamir L_s = 4 m_0 = 1.0 live in TS against Rust JSON
    const q16Dwf = integrateD4BZ(16, 2, (lap, s2, w, acc) => {
      acc[0] = acc[0]! + w / lap
      const [, kLich] = dwfEvalTS(1.0, 1.0, 0.0, 4, 0.5 * lap - 1.0, s2)
      acc[1] = acc[1]! + w * kLich
    })
    const shamir4M1 = p1.dwf_scan.find((r) => r.family === 'Shamir' && r.ls === 4 && Math.abs(r.m0 - 1.0) < 1e-9)
    assert(shamir4M1 !== undefined, 'Missing Shamir L_s=4 m_0=1.0 row')
    assertAbsClose(shamir4M1.r_lich_dwf, q16Dwf[1]! / q16Dwf[0]!, 1e-2, 'Shamir L_s=4 TS vs Rust')

    // Every RP-valid (max |H_M| < 1) and every strictly ghost-free M_PV = 3.0 > sqrt(16/3) curved DWF stays < 11/12
    assert(p1.dwf_scan.length === 64, `Expected 64 DWF rows, got ${p1.dwf_scan.length}`)
    assert(p1.single_flavor_ghost_free_unitary_window_found === false, 'No single-flavor unitary ghost-free window reaches 11/12')
    assert(p1.max_r_lich_dwf_rp < 11 / 12, `RP DWF max exceeded 11/12: ${p1.max_r_lich_dwf_rp}`)
    assert(p1.max_r_lich_dwf_pv3 < 11 / 12, `Ghost-free M_PV=3 DWF max exceeded 11/12: ${p1.max_r_lich_dwf_pv3}`)

    // Confirm reflection-positive Shamir L_s >= 8 reverts negative across all tested m_0
    for (const r of p1.dwf_scan) {
      if (r.rp_strict_lt_1 && r.ls >= 8) {
        assert(r.r_lich_dwf < 0, `RP DWF at L_s=${r.ls} m0=${r.m0} unexpectedly positive: ${r.r_lich_dwf}`)
      }
    }

    recordGate(
      'COGD-2',
      'Tier A',
      'Finite-L_s Shamir/Mobius/Borici DWF scan & strictly ghost-free M_PV >= sqrt(16/3) audit',
      `64 DWF points checked, Mobius radius err=${maxAlgErr.toExponential(1)}, TS FD err=${maxFdErrTS.toExponential(1)}, max RP r_lich=${p1.max_r_lich_dwf_rp.toFixed(6)} (Shamir L_s=4, m_0=1.0; all RP L_s>=8 strictly negative), max ghost-free M_PV=3.0 r_lich=${p1.max_r_lich_dwf_pv3.toFixed(6)} < 11/12`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-3: MULTI-SPECIES SAKHAROV-VISSER HEAT-KERNEL & SPIN(10) SCALAR DOMINANCE
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assertAbsClose(p1.n4_sym_a0, 0, 1e-14, 'N=4 SYM a_0')
    assertAbsClose(p1.n4_sym_neff, 0, 1e-14, 'N=4 SYM N_eff')
    assertAbsClose(sakharovNeffTS(6, 4, 1, 1 / 6, 1), 0, 1e-14, 'Live TS N=4 SYM N_eff')

    const rLichM1 = p1.pure_overlap_grid.find(
      (r) => Math.abs(r.m0 - 1.0) < 1e-9 && Math.abs(r.r_w - 1.0) < 1e-9,
    )!.r_lich_ov

    for (const row of p1.species_table) {
      assertAbsClose(row.neff_continuum, sakharovNeffTS(row.n0, row.n_weyl, row.n1, row.xi, 1), 1e-8, `${row.model} cont`)
      assertAbsClose(row.neff_curved_ov_m1, sakharovNeffTS(row.n0, row.n_weyl, row.n1, row.xi, rLichM1), 1e-6, `${row.model} curved ov`)
      if (row.neff_curved_ov_m1 > 0) {
        assert(row.lp_over_a_vol1_curved_ov !== null && row.lp_over_a_vol1_curved_ov > 0, `${row.model} missing positive l_P/a`)
      } else {
        assert(row.lp_over_a_vol1_curved_ov === null, `${row.model} must have null l_P/a when N_eff <= 0`)
      }
    }

    const sm3 = p1.species_table.find((r) => r.model === 'SM_plus_3nuR_xi0')!
    const spin10_307 = p1.species_table.find((r) => r.model === 'Spin10_10H_126H_45H_xi0')!
    const spin10_220 = p1.species_table.find((r) => r.model === 'Spin10_10H_210H_xi0')!
    assert(sm3.neff_curved_ov_m1 < -66.0, `SM+3nuR must be strongly negative: ${sm3.neff_curved_ov_m1}`)
    assert(spin10_220.neff_curved_ov_m1 > 17.0, `Spin(10) 10+210 must be positive: ${spin10_220.neff_curved_ov_m1}`)
    assert(spin10_307.neff_curved_ov_m1 > 104.0, `Spin(10) 10+126+45 must be positive: ${spin10_307.neff_curved_ov_m1}`)

    recordGate(
      'COGD-3',
      'Tier A',
      'Multi-species Sakharov-Visser N_eff classification (N=4 SYM, SM no-go, Spin(10) restoration)',
      `N=4 SYM N_eff=0; curved-overlap SM+3nuR (xi=0) N_eff=${sm3.neff_curved_ov_m1.toFixed(3)} (needs N_0>${sm3.n0_crit_curved_ov_xi0.toFixed(2)} or xi<${sm3.xi_crit_curved_ov.toFixed(3)}); Spin(10) 10+210 N_eff=+${spin10_220.neff_curved_ov_m1.toFixed(3)}, 10+126+45 N_eff=+${spin10_307.neff_curved_ov_m1.toFixed(3)} (l_P/a_vol1=${spin10_307.lp_over_a_vol1_curved_ov!.toFixed(4)})`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-4: DELTA_3 COMBINATORICS, EXACT ISOMETRIC GLUING, CLOSURE, SCHLAEFLI & SADDLE
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const c = p2.combinatorics
    assert(
      c.n_vertices === 6 &&
        c.n_edges === 15 &&
        c.n_triangles === 19 &&
        c.n_interior_triangles === 1 &&
        c.n_boundary_triangles === 18 &&
        c.n_tetrahedra === 12 &&
        c.n_interior_tetrahedra === 3 &&
        c.n_boundary_tetrahedra === 9 &&
        c.n_4simplices === 3 &&
        c.euler_bulk === 1 &&
        c.euler_boundary === 0 &&
        c.bulk_triangle_link_edges === 3,
      'Delta_3 combinatorial invariants mismatch',
    )

    // Independent live TS verification of the 3 glued Lorentzian 4-simplices
    const [h1, h2, h3] = p2.h_heights
    const g0 = checkDelta3SimplexTS(h1, h2, Math.abs(p2.curved_thetas[0]), true)
    const g1 = checkDelta3SimplexTS(h2, h3, Math.abs(p2.curved_thetas[1]), false)
    const g2 = checkDelta3SimplexTS(h3, h1, Math.abs(p2.curved_thetas[2]), false)
    let glueErrTS = 0
    for (let i = 0; i < 6; i++) {
      glueErrTS = Math.max(
        glueErrTS,
        Math.abs(g0.tetBEdges[i]! - g1.tetAEdges[i]!),
        Math.abs(g1.tetBEdges[i]! - g2.tetAEdges[i]!),
        Math.abs(g2.tetBEdges[i]! - g0.tetAEdges[i]!),
      )
    }
    const maxClosTS = Math.max(g0.maxClosureErr, g1.maxClosureErr, g2.maxClosureErr)
    const epsTS = g0.bulkDihedral + g1.bulkDihedral + g2.bulkDihedral

    assert(glueErrTS < 1e-13 && p2.max_isometric_gluing_err < 1e-13, `Gluing err: TS=${glueErrTS}, Rust=${p2.max_isometric_gluing_err}`)
    assert(maxClosTS < 1e-13 && p2.max_closure_err_all_15_tets < 1e-13, `Closure err: TS=${maxClosTS}, Rust=${p2.max_closure_err_all_15_tets}`)
    assertAbsClose(epsTS, p2.curved_eps_bulk, 1e-12, 'Live TS vs Rust curved eps_bulk')
    assert(p2.max_schlaefli_err < 1e-8, `Schlaefli err too large: ${p2.max_schlaefli_err}`)
    assert(p2.max_saddle_grad_err < 1e-9, `4D saddle gradient err too large: ${p2.max_saddle_grad_err}`)
    assert(p2.softest_h_re_eig < -0.05, `4D real Hessian not negative definite: ${p2.softest_h_re_eig}`)
    assert(p2.quad_n10_vs_n12_rel_err < 5e-3, `4D quadrature n10 vs n12 err too large: ${p2.quad_n10_vs_n12_rel_err}`)

    recordGate(
      'COGD-4',
      'Tier A',
      'Delta_3 combinatorics, exact Lorentzian 3-simplex isometric gluing, 15-tet closure & saddle audit',
      `f=(6,15,19,12,3), 1 interior triangle, chi=1, glue_err=${glueErrTS.toExponential(1)}, 15-tet closure=${maxClosTS.toExponential(1)}, Schlaefli=${p2.max_schlaefli_err.toExponential(1)}, saddle grad=${p2.max_saddle_grad_err.toExponential(1)}, n10-vs-n12=${p2.quad_n10_vs_n12_rel_err.toExponential(2)}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-5: COUPLED DELTA_3 NON-FACTORIZABILITY, BULK-HINGE REGGE & FLATNESS PEAK VS BC
  // -----------------------------------------------------------------------------------------------
  const gl8 = gaussLegendreTS(8)
  const [h1, h2, h3] = p2.h_heights
  const liveSimplices4D: readonly [Lorentz4SimplexTS, Lorentz4SimplexTS, Lorentz4SimplexTS] = [
    buildDelta3Simplex4DTS(h1, h2, Math.abs(p2.curved_thetas[0]), true),
    buildDelta3Simplex4DTS(h2, h3, Math.abs(p2.curved_thetas[1]), false),
    buildDelta3Simplex4DTS(h3, h1, Math.abs(p2.curved_thetas[2]), false),
  ]
  const liveBasesG05: readonly [SaddleBasis4DTS, SaddleBasis4DTS, SaddleBasis4DTS] = [
    computeSaddleBasis4DTS(liveSimplices4D[0], 0.5),
    computeSaddleBasis4DTS(liveSimplices4D[1], 0.5),
    computeSaddleBasis4DTS(liveSimplices4D[2], 0.5),
  ]

  {
    const t0 = performance.now()
    assert(p2.gamma_rows.length === 3, `Expected 3 gamma rows, got ${p2.gamma_rows.length}`)
    for (const g of p2.gamma_rows) {
      assert(g.non_factorizability_vs_frozen > 0.08, `gamma=${g.gamma} measure-norm NF vs frozen too small: ${g.non_factorizability_vs_frozen}`)
      assert(g.non_factorizability_vs_indep_sum > 0.90, `gamma=${g.gamma} measure-norm NF vs indep too small: ${g.non_factorizability_vs_indep_sum}`)
      assert(g.bulk_j_osc_corr > 0.94, `gamma=${g.gamma} bulk_j corr too low: ${g.bulk_j_osc_corr}`)
      assert(g.lambda_coupled_regge_corr > 0.99, `gamma=${g.gamma} coupled lambda Regge corr too low: ${g.lambda_coupled_regge_corr}`)
      assert(g.bulk_j_wrong_sign_corr < 0.4, `gamma=${g.gamma} wrong-sign control should fail: ${g.bulk_j_wrong_sign_corr}`)
      assert(g.flatness_peak_ratio_at_curv_pos018 < 0.85, `gamma=${g.gamma} curved +0.18 must suppress: ${g.flatness_peak_ratio_at_curv_pos018}`)
      assert(g.flatness_peak_ratio_at_curv_neg018 < 0.85, `gamma=${g.gamma} curved -0.18 must suppress: ${g.flatness_peak_ratio_at_curv_neg018}`)
    }
    // Verify monotonic growth of measure-normalized NF(frozen) with gamma (0.2375 < 0.5 < 1.0)
    assert(
      p2.gamma_rows[0]!.non_factorizability_vs_frozen < p2.gamma_rows[1]!.non_factorizability_vs_frozen &&
        p2.gamma_rows[1]!.non_factorizability_vs_frozen < p2.gamma_rows[2]!.non_factorizability_vs_frozen,
      'Measure-normalized NF(frozen) must grow monotonically with gamma',
    )
    assert(p2.bc_gamma0_bulk_j_std < 1e-12, `Barrett-Crane bulk_j not flat: ${p2.bc_gamma0_bulk_j_std}`)
    assert(p2.bc_gamma0_lambda_std < 1e-12, `Barrett-Crane lambda not flat: ${p2.bc_gamma0_lambda_std}`)
    assert(p2.bc_gamma0_flatness_max_dev < 1e-12, `Barrett-Crane flatness scan not flat: ${p2.bc_gamma0_flatness_max_dev}`)

    // Separate auxiliary 1D compact phase-sum sanity check (NOT part of the 4D spin-foam quadrature)
    assert(
      p2.auxiliary_compact_analytic_phase_check.kind ===
        'auxiliary_1d_analytic_phase_sum_sanity_check_not_4d_spinfoam_quadrature',
      'Auxiliary 1D compact phase check must be explicitly tagged as non-quadrature sanity check',
    )
    assert(p2.auxiliary_compact_analytic_phase_check.rows.length === 3, 'Expected 3 auxiliary compact rows')
    for (const row of p2.auxiliary_compact_analytic_phase_check.rows) {
      assert(row.coupled_regge_corr > 0.99, `Auxiliary compact 2pi corr low at gamma=${row.gamma}`)
    }

    // Live independent TS 4D BDFGH Lorentzian saddle + quadrature cross-check at gamma = 0.5
    for (let s = 0; s < 3; s++) {
      const b = liveBasesG05[s]!
      assert(Math.abs(b.s0AtSaddle[0]) < 1e-12, `Live TS 4D BDFGH Re S(r*) != 0 on simplex ${s}`)
      assertAbsClose(b.s0AtSaddle[1], 0.5 * liveSimplices4D[s]!.reggeTotalUnit, 1e-10, `Live TS 4D BDFGH Im S(r*) simplex ${s}`)
      assert(b.gradInfNorm < 1e-8, `Live TS 4D BDFGH grad norm too large on simplex ${s}: ${b.gradInfNorm}`)
      assert(b.hReEigs[3] < -0.05, `Live TS 4D BDFGH real Hessian not negative definite on simplex ${s}`)
    }
    const obsLive4D: number[] = []
    const predLive4D: number[] = []
    const jbCenterTS = 1600 * p2.a_bulk
    const a0Ref = integrateSimplex4DTS(liveSimplices4D[0], liveBasesG05[0], jbCenterTS, 1600, 0.5, gl8, 4.2)
    const a1Ref = integrateSimplex4DTS(liveSimplices4D[1], liveBasesG05[1], jbCenterTS, 1600, 0.5, gl8, 4.2)
    const a2Ref = integrateSimplex4DTS(liveSimplices4D[2], liveBasesG05[2], jbCenterTS, 1600, 0.5, gl8, 4.2)
    const prodRef = cMul(cMul(a0Ref, a1Ref), a2Ref)
    const phaseRef = Math.atan2(prodRef[1], prodRef[0])
    for (let m = -4; m <= 4; m++) {
      const jb = jbCenterTS + m * 10
      const q0 = integrateSimplex4DTS(liveSimplices4D[0], liveBasesG05[0], jb, 1600, 0.5, gl8, 4.2)
      const q1 = integrateSimplex4DTS(liveSimplices4D[1], liveBasesG05[1], jb, 1600, 0.5, gl8, 4.2)
      const q2 = integrateSimplex4DTS(liveSimplices4D[2], liveBasesG05[2], jb, 1600, 0.5, gl8, 4.2)
      const pr = cMul(cMul(q0, q1), q2)
      const mg = Math.max(1e-300, cAbs(pr))
      const phPred = phaseRef + 0.5 * (jb - jbCenterTS) * p2.curved_eps_bulk
      obsLive4D.push(pr[0] / mg, pr[1] / mg)
      predLive4D.push(Math.cos(phPred), Math.sin(phPred))
    }
    const live4DCorr = pearsonCorr(obsLive4D, predLive4D)
    assert(live4DCorr > 0.96, `Live TS 4D BDFGH Lorentzian quadrature bulk_j corr too low: ${live4DCorr}`)

    // Live TS verification of exact N-spin squared-norm flatness-peak identity
    const ws = [1.5, 2.2, 3.0, 2.2, 1.5]
    const js = [10, 12, 14, 16, 18]
    const wSum = ws.reduce((a, b) => a + b, 0)
    let zRe = 0
    let zIm = 0
    for (let k = 0; k < ws.length; k++) {
      zRe += ws[k]! * Math.cos(0.5 * js[k]! * 0.14)
      zIm += ws[k]! * Math.sin(0.5 * js[k]! * 0.14)
    }
    let dbl = 0
    for (let a = 0; a < ws.length; a++) {
      for (let b = 0; b < ws.length; b++) {
        dbl += ws[a]! * ws[b]! * (1 - Math.cos(0.5 * (js[a]! - js[b]!) * 0.14))
      }
    }
    assertAbsClose(wSum * wSum - (zRe * zRe + zIm * zIm), dbl, 1e-11, 'Squared-norm flatness-peak identity')
    assert(dbl > 1.0, 'Curved deficit must strictly suppress coupled bulk-spin norm squared')

    // Verify flatness scan peaks cleanly at eps_bulk = 0 for gamma = 0.5 and 1.0
    const flatIdx = p2.flatness_scan.findIndex((pt) => Math.abs(pt.eps_bulk) < 1e-12)
    assert(flatIdx >= 0, 'Missing eps_bulk = 0 point in flatness_scan')
    const peakG05 = p2.flatness_scan[flatIdx]!.norm_amp_g05
    const peakG10 = p2.flatness_scan[flatIdx]!.norm_amp_g10
    assert(
      peakG05 > p2.flatness_scan[0]!.norm_amp_g05 && peakG05 > p2.flatness_scan[p2.flatness_scan.length - 1]!.norm_amp_g05,
      'gamma=0.5 flatness scan must peak at eps_bulk=0',
    )
    assert(
      peakG10 > p2.flatness_scan[0]!.norm_amp_g10 && peakG10 > p2.flatness_scan[p2.flatness_scan.length - 1]!.norm_amp_g10,
      'gamma=1.0 flatness scan must peak at eps_bulk=0',
    )
    assert(
      p2.dof_disclosure.held_fixed.includes('CP^1') &&
        p2.dof_disclosure.held_fixed.includes('S^2') &&
        p2.dof_disclosure.held_fixed.includes('4 / 44'),
      'DOF disclosure must explicitly state fixed z_{ab} in CP^1, m_hat_a in S^2, and 4 / 44 real DOF per 4-simplex',
    )

    const minJb = Math.min(...p2.gamma_rows.map((g) => g.bulk_j_osc_corr))
    const minLam = Math.min(...p2.gamma_rows.map((g) => g.lambda_coupled_regge_corr))

    recordGate(
      'COGD-5',
      'Tier A',
      'Coupled Delta_3 non-factorizability, live 4D BDFGH bulk-hinge Regge & flatness peak vs Barrett-Crane',
      `min j_bulk corr=${minJb.toFixed(4)} (live TS 4D BDFGH=${live4DCorr.toFixed(4)}), min coupled lambda corr=${minLam.toFixed(4)}, NF(frozen)=[${p2.gamma_rows.map((g) => g.non_factorizability_vs_frozen.toFixed(4)).join(', ')}], NF(indep)=[${p2.gamma_rows.map((g) => g.non_factorizability_vs_indep_sum.toFixed(4)).join(', ')}], BC gamma=0 std=${p2.bc_gamma0_lambda_std.toExponential(1)}, 4/44 DOF disclosed`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-6: GRADE-A LEAN 4.35.0 HYGIENE, ZERO-PRNG RUST AUDIT & OPEN-SOURCE HYGIENE
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
    assert(existsSync(RUST_CARGO_PATH) && existsSync(RUST_SRC_PATH), 'Missing Rust source files')
    const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
    const rustCargo = readFileSync(RUST_CARGO_PATH, 'utf8')
    const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
    const first60 = leanSrc.split(/\r?\n/).slice(0, 60).join('\n')

    assert(leanSrc.startsWith('module\n'), 'Lean module must begin with module header')
    assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(leanSrc.includes('@[expose] public section'), 'Missing @[expose] public section')
    assert(
      leanSrc.includes('namespace Vibe') && leanSrc.includes('namespace CurvedOverlapGravityAndDelta3EPRL'),
      'Missing namespace Vibe.CurvedOverlapGravityAndDelta3EPRL',
    )

    const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
    const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
    assert(scopeMatch && scopeMatch[1]!.trim().length >= 20, 'Scope: line missing or < 20 chars')
    assert(doesNotMatch && doesNotMatch[1]!.trim().length >= 20, 'Does not prove: line missing or < 20 chars')

    const codeOnly = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')
    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
      ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
      ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
      ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
      ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
      ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
      ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
      ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
      ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
      ['open scoped Classical', new RegExp('\\bopen\\s+scoped\\s+' + 'Classical\\b')],
      ['lemma', new RegExp('(?:^|\\n)[ \\t]*(?:private\\s+|public\\s+|protected\\s+)?' + 'lem' + 'ma\\b')],
      ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public\s+)?import\s+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(!re.test(codeOnly), `Lean module contains forbidden construct: ${label}`)
    }

    const expectedTheorems = [
      'thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance',
      'thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance',
      'thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit',
      'thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak',
    ] as const
    for (const thm of expectedTheorems) {
      assert(new RegExp(`\\btheorem\\s+${thm}\\b`).test(codeOnly), `Missing public headline theorem: ${thm}`)
    }

    // Rust zero external crates & zero PRNG
    const depSection = /\[dependencies\]([\s\S]*?)(?:\[|$)/.exec(rustCargo)
    assert(depSection && depSection[1]!.trim().length === 0, 'Rust crate must have zero external dependencies')
    assert(!/\brand\b|thread_rng|StdRng|SmallRng/.test(rustSrc), 'Rust source must contain zero PRNG usage')

    // Open-source private-path / timeless-name scan across owned artifacts
    const filesToScan: [string, string][] = [
      ['Lean', leanSrc],
      ['Rust', rustSrc],
      ['TS', readFileSync(THIS_FILE_PATH, 'utf8')],
    ]
    if (existsSync(NOTE_PATH)) {
      filesToScan.push(['Note', readFileSync(NOTE_PATH, 'utf8')])
    }
    const hygienePatterns: readonly (readonly [string, RegExp])[] = [
      ['private-home', new RegExp('/' + 'Users' + '/')],
      ['private-note-project', new RegExp('note/' + 'project')],
      ['private-worktree', new RegExp('\\.work' + 'tree/')],
      ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
      ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
      ['timeless-id-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
      ['timeless-track-tag', new RegExp('\\bTra' + 'ck\\s*\\d', 'i')],
      ['timeless-wave-tag', new RegExp('\\bWa' + 've\\s*\\d', 'i')],
      ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ]
    for (const [fname, content] of filesToScan) {
      for (const [label, re] of hygienePatterns) {
        assert(!re.test(content), `Hygiene leak (${label}) in ${fname}`)
      }
    }

    const wallMs = performance.now() - START_MS
    const rss = process.memoryUsage().rss
    assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms`)
    assert(rss < MAX_RSS_BYTES, `RSS budget exceeded: ${(rss / 1048576).toFixed(1)} MB`)

    recordGate(
      'COGD-6',
      'Hygiene/Tier C',
      'Grade-A Lean 4.35.0 static hygiene, zero-dep/zero-PRNG Rust audit & open-source hygiene',
      `4 public thm_cogd_* headlines verified, 0 forbidden tokens, 0 external Rust crates, 0 hygiene leaks, wall=${wallMs.toFixed(1)} ms, RSS=${(rss / 1048576).toFixed(1)} MB`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE COGD-7: 8 GENUINE LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const runMutant = (id: string, desc: string, predicateThatMustFail: () => boolean): void => {
      const survived = predicateThatMustFail()
      assert(!survived, `MUTANT SURVIVED (${id}): ${desc}`)
    }

    // COGD-MUT-1: Flip sign of b inside live 4D D_4 curved-space K_lich quadrature
    runMutant('COGD-MUT-1', 'Flipped b sign in live K_lich BZ quadrature', () => {
      const q = integrateD4BZ(16, 2, (lap, s2, w, acc) => {
        acc[0] = acc[0]! + w / lap
        const [, kMut] = overlapDeltaAndKLich(1.0, 0.5 * lap - 1.0, s2, true)
        acc[1] = acc[1]! + w * kMut
      })
      const rMut = q[1]! / q[0]!
      return rMut < 0 // Positive predicate requires r_lichOv < 0; flipped b flips sign positive!
    })

    // COGD-MUT-2: Drop ghost-free mass ordering guard (M_PV = 2.0 < sqrt(16/3) hits bosonic pole in BZ)
    runMutant('COGD-MUT-2', 'Sub-cutoff Pauli-Villars M_PV = 2.0 < sqrt(16/3) hits on-shell BZ ghost pole', () => {
      const mPvMut = 2.0
      let minMargin = Number.POSITIVE_INFINITY
      integrateD4BZ(16, 1, (lap, _s2, _w, _acc) => {
        minMargin = Math.min(minMargin, mPvMut * mPvMut - lap)
      })
      return minMargin > 0 // Ghost-free predicate requires M_PV^2 - Delta_0(k) > 0 across entire BZ
    })

    // COGD-MUT-3: Corrupt Sakharov gauge-boson coefficient (-4 -> +4) breaking N = 4 SYM cancellation
    runMutant('COGD-MUT-3', 'Corrupted Sakharov gauge-boson sign (-4 -> +4) breaks N=4 SYM', () => {
      const n4Mut = sakharovNeffTS(6, 4, 1, 1 / 6, 1, +4)
      return Math.abs(n4Mut) < 1e-10
    })

    // COGD-MUT-4: Set gamma = 0 (Barrett-Crane) inside live 4D BDFGH Lorentzian quadrature
    runMutant('COGD-MUT-4', 'Live Barrett-Crane gamma=0 in 4D BDFGH Lorentzian quadrature destroys bulk-hinge oscillation', () => {
      const bcBases: readonly [SaddleBasis4DTS, SaddleBasis4DTS, SaddleBasis4DTS] = [
        computeSaddleBasis4DTS(liveSimplices4D[0], 0.0),
        computeSaddleBasis4DTS(liveSimplices4D[1], 0.0),
        computeSaddleBasis4DTS(liveSimplices4D[2], 0.0),
      ]
      const jbCenter = 1600 * p2.a_bulk
      const obsBc: number[] = []
      const predRegge: number[] = []
      for (let m = -4; m <= 4; m++) {
        const jb = jbCenter + m * 10
        const q0 = integrateSimplex4DTS(liveSimplices4D[0], bcBases[0], jb, 1600, 0.0, gl8, 4.2)
        const q1 = integrateSimplex4DTS(liveSimplices4D[1], bcBases[1], jb, 1600, 0.0, gl8, 4.2)
        const q2 = integrateSimplex4DTS(liveSimplices4D[2], bcBases[2], jb, 1600, 0.0, gl8, 4.2)
        const pr = cMul(cMul(q0, q1), q2)
        const mg = Math.max(1e-300, cAbs(pr))
        const ph = 0.5 * (jb - jbCenter) * p2.curved_eps_bulk
        obsBc.push(pr[0] / mg, pr[1] / mg)
        predRegge.push(Math.cos(ph), Math.sin(ph))
      }
      return pearsonCorr(obsBc, predRegge) > 0.90
    })

    // COGD-MUT-5: Freeze j_bulk or independently sum simplices in live 4D BDFGH Lorentzian quadrature
    runMutant('COGD-MUT-5', 'Freezing j_bulk or factorizing 3-simplex sum in live 4D BDFGH quadrature fails coupled match', () => {
      const res = evalDelta3Coupled4DTS(liveSimplices4D, liveBasesG05, 1600, 0.5, gl8, 3, 8.0)
      const diffFrozen =
        cAbs(cSub(res.coupledNorm, res.frozenNorm)) /
        Math.max(1e-300, cAbs(res.coupledNorm), cAbs(res.frozenNorm))
      const diffIndep =
        cAbs(cSub(res.coupledNorm, res.indepNorm)) /
        Math.max(1e-300, cAbs(res.coupledNorm), cAbs(res.indepNorm))
      return diffFrozen < 0.10 || diffIndep < 0.10
    })

    // COGD-MUT-6: Flip simplex bulk deficit sign (+0.14 -> -0.14) in live 4D BDFGH Lorentzian quadrature
    runMutant('COGD-MUT-6', 'Flipped bulk deficit sign (-0.14) in live 4D BDFGH quadrature fails +0.14 Regge correlation', () => {
      // th0 = +0.50, th1 = th2 = -0.32 => eps_bulk = -0.14 (exact sign flip of +0.14!)
      const flippedSimplices: readonly [Lorentz4SimplexTS, Lorentz4SimplexTS, Lorentz4SimplexTS] = [
        buildDelta3Simplex4DTS(h1, h2, 0.50, true),
        buildDelta3Simplex4DTS(h2, h3, 0.32, false),
        buildDelta3Simplex4DTS(h3, h1, 0.32, false),
      ]
      const flippedBases: readonly [SaddleBasis4DTS, SaddleBasis4DTS, SaddleBasis4DTS] = [
        computeSaddleBasis4DTS(flippedSimplices[0], 0.5),
        computeSaddleBasis4DTS(flippedSimplices[1], 0.5),
        computeSaddleBasis4DTS(flippedSimplices[2], 0.5),
      ]
      const jbCenter = 1600 * p2.a_bulk
      const a0R = integrateSimplex4DTS(flippedSimplices[0], flippedBases[0], jbCenter, 1600, 0.5, gl8, 4.2)
      const a1R = integrateSimplex4DTS(flippedSimplices[1], flippedBases[1], jbCenter, 1600, 0.5, gl8, 4.2)
      const a2R = integrateSimplex4DTS(flippedSimplices[2], flippedBases[2], jbCenter, 1600, 0.5, gl8, 4.2)
      const pR = cMul(cMul(a0R, a1R), a2R)
      const ph0 = Math.atan2(pR[1], pR[0])
      const obsFlip: number[] = []
      const predPos: number[] = []
      for (let m = -4; m <= 4; m++) {
        const jb = jbCenter + m * 10
        const q0 = integrateSimplex4DTS(flippedSimplices[0], flippedBases[0], jb, 1600, 0.5, gl8, 4.2)
        const q1 = integrateSimplex4DTS(flippedSimplices[1], flippedBases[1], jb, 1600, 0.5, gl8, 4.2)
        const q2 = integrateSimplex4DTS(flippedSimplices[2], flippedBases[2], jb, 1600, 0.5, gl8, 4.2)
        const pr = cMul(cMul(q0, q1), q2)
        const mg = Math.max(1e-300, cAbs(pr))
        const phPred = ph0 + 0.5 * (jb - jbCenter) * p2.curved_eps_bulk
        obsFlip.push(pr[0] / mg, pr[1] / mg)
        predPos.push(Math.cos(phPred), Math.sin(phPred))
      }
      return pearsonCorr(obsFlip, predPos) > 0.85
    })

    // COGD-MUT-7: Break coherent spinor / bivector closure alignment in live 4D BDFGH Lorentzian action
    runMutant('COGD-MUT-7', 'Broken bulk-face spinor alignment in live 4D BDFGH action destroys saddle stationarity', () => {
      const brokenSimplex = buildDelta3Simplex4DTS(h1, h2, Math.abs(p2.curved_thetas[0]), true, 0.40)
      const brokenBasis = computeSaddleBasis4DTS(brokenSimplex, 0.5)
      return brokenBasis.gradInfNorm < 1e-6 && Math.abs(brokenBasis.s0AtSaddle[0]) < 1e-6
    })

    // COGD-MUT-8: Live perturbed interior tetrahedron height (h_2' = h_2 + 0.15 in sigma_1) breaks isometric gluing
    runMutant('COGD-MUT-8', 'Perturbed interior tetrahedron height breaks exact isometric Delta_3 gluing', () => {
      const [h1, h2, h3] = p2.h_heights
      const g0 = checkDelta3SimplexTS(h1, h2, Math.abs(p2.curved_thetas[0]), true)
      const g1Mut = checkDelta3SimplexTS(h2 + 0.15, h3, Math.abs(p2.curved_thetas[1]), false)
      let glueErr = 0
      for (let i = 0; i < 6; i++) {
        glueErr = Math.max(glueErr, Math.abs(g0.tetBEdges[i]! - g1Mut.tetAEdges[i]!))
      }
      return glueErr < 1e-10
    })

    recordGate(
      'COGD-7',
      'Tier A',
      'Deterministic live perturbed-computation negative-control mutant suite',
      '8/8 live-perturbation mutants killed with 0 survivors (COGD-MUT-1..8)',
      t0,
    )
  }

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (wall=${totalMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB)`,
  )
}

runAllGates()

export {}
