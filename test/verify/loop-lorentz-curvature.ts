// =================================================================================================
// ONE-LOOP CONSERVED-PEIERLS W(F_4) LORENTZ PROTECTION, COLLINS O_h NEGATIVE CONTROL, {4,3,4}
// HOROSPHERE FLATNESS AND N-STEP H^4 GEODESIC SUBDIVISION VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - LLP-G1: Independent TS L = 8 conserved-Peierls 4D D_4* 1-loop QED quadrature verifying exact
//             discrete finite-torus Ward identities (< 1e-15), exact W(F_4) isotropy (< 1e-13) on
//             full and W(F_4)-closed even subgrid G_8^{D4}, pointwise H_4 Hadamard invariance,
//             exact Rust match (< 1e-11), and Rust L in {8, 12, 16, 24, 28} sweep including
//             continuum L = 28 Ward identities |Pi(0)| < 1e-15 and |Pi^{(2)}_{long}| < 1e-13.
//   - LLP-G2: Independent TS L = 8 conserved-Peierls Collins et al. (2004) O_h-foliation negative
//             control across a_t / a_s in {0.8, 0.9, 1.1, 1.25} with exact linear Dirac (no 1/2)
//             vs quadratic photon (with 1/2) speed mismatch, exact discrete torus Ward identities
//             (< 1e-15), |Delta c| > 1e-3 at a_t/a_s = 1.25 (> 10^{12}x Crab Nebula), exact alpha
//             linearity = 2.0, exact Rust match (< 1e-11), and Rust L = 12, 16, 28 convergence +
//             continuum Ward identity audit (|Pi(0)| < 1e-15, |Pi^{(2)}_{long}| < 1e-13).
//   - LLP-G3: Independent TS exact BigInt Z[sqrt(2)] verification of O^+(4,1; Z[sqrt(2)]) {4,3,4}
//             horosphere translations T_1, T_2, T_3, Coxeter F_0 F_1 / F_4 F_5 / F_8 F_9, bulk
//             hyperbolic contrast ([B_1, B_2]_{1,2} = 8, F_0 F_2 != F_2 F_0), PLUS independent TS
//             H^4 Levi-Civita parallel-transport computation around c_0 -> F_0 c_0 -> F_4 F_0 c_0
//             -> F_4 c_0 -> c_0 matching 2 pi / 3 and Rust JSON (< 1e-12).
//   - LLP-G4: Full independent TS recomputation of N in {1, 2, 4, 8, 16, 32} H^4 geodesic rhombus
//             subdivision of BOTH orthogonal {3,4,3,4} C_4 plaquettes (F_0, F_4) and (F_4, F_8),
//             exact SO(4) -> Spin(4) double-cover lifts, non-Abelian [U_{01}(N), U_{12}(N)]
//             commutator (slope -4.0), unitary curved covariant Dirac walk W_curv(k; N) inside the
//             curved (0, 1) plane with 4x4 Hermitian Jacobi eigensolver (||[H_sin, H_flat]||_F > 0,
//             slope -2.0, tight bound ratio > 0.998 at N = 32, flat horosphere control < 1e-14),
//             exact TS/Rust match (< 1e-11), and Crab/Fermi-LAT/LHAASO astrophysical bounds audit.
//   - LLP-G5: Static audit of code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean (6 pure-ASCII
//             thm_llp_* headline theorems, generalized W(B_4) tensor + tight rhombus definitions,
//             6 Vibe reuse imports, 0 forbidden tokens, 0 if_pos/if_neg), zero-dep Cargo, zero-PRNG
//             Rust, and open-source/timeless hygiene scan across all 5 owned text files.
//   - LLP-G6: Honest Tier-C boundary audit (S_{01}^T eta_4 S_{01} != eta_4, bare eta_0 > 1.7,
//             R_H / a < 10/17, bare N = 1 C_4 holonomy 2 pi / 3 and Dirac defect > 1.0,
//             456/481 > 17/18) plus runtime (< 5000 ms) and peak RSS (< 256 MB) budgets.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/loop-lorentz-curvature-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/loop-lorentz-curvature-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/loop-lorentz-curvature-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

const ALPHA_QED = 1.0 / 137.0
const M_FERM = 2.5
const R_WILSON = 1.0
const MU_IR = 2.5
const K_PROBE_CURVED = 0.5

const POS_D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
]

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`  [${tag}] ${id} (${tier}) ${title} [${ms.toFixed(1)} ms]`)
  console.log(`         ${summary}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a path argument`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type OneLoopRow = {
  readonly l: number
  readonly a_t: number
  readonly a_s: number
  readonly alpha: number
  readonly even_subgrid_only: boolean
  readonly n_points: number
  readonly tree_level_speed_mismatch: number
  readonly pi0_max_abs: number
  readonly pi2_long_max_abs: number
  readonly pi_electric_sym_err: number
  readonly discrete_ward_axis_max_abs: number | null
  readonly discrete_ward_mixed_err: number | null
  readonly z_psi_00: number
  readonly z_psi_spatial_mean: number
  readonly z_psi_offdiag_max: number | null
  readonly z_psi_spatial_aniso: number
  readonly z_psi_time_space_split: number
  readonly c_fermion_1loop: number
  readonly z_gamma_0: number
  readonly z_gamma_s: number
  readonly z_gamma_spatial_aniso: number
  readonly z_gamma_time_space_split: number
  readonly c_gauge_1loop: number
  readonly delta_c_1loop: number
  readonly abs_delta_c_1loop: number
  readonly kappa_asym_eff: number
  readonly crab_violation_ratio: number
}

type ReggeRow = {
  readonly n_steps: number
  readonly kappa_n: number
  readonly plaquette_unitary_err: number
  readonly spin_cover_err: number
  readonly plaquette_holonomy_angle_rad: number
  readonly plaquette_angle_gauss_bonnet_err: number
  readonly plaquette_angle_analytic_bound: number
  readonly plaquette_trace_defect: number
  readonly plaquette_trace_analytic_bound: number
  readonly plaquette_frob_from_id: number
  readonly spin_commutator_frob: number
  readonly dirac_walk_unitary_err: number
  readonly dirac_noncomm_frob: number
  readonly dirac_eigenpair_err: number
  readonly horosphere_flat_control_err: number
  readonly c_eff_sq: number
  readonly abs_c_eff_sq_minus_1: number
  readonly c_eff_sq_analytic_bound: number
}

type RustArtifact = {
  readonly engine: string
  readonly mode: 'smoke' | 'full'
  readonly deterministic: boolean
  readonly runtime_ms: number
  readonly part1_one_loop_lorentz_protection: {
    readonly alpha_qed: number
    readonly m_ferm: number
    readonly r_wilson: number
    readonly mu_ir: number
    readonly wf4_hadamard_l8_max_err: number
    readonly alpha_linearity_ratio: number
    readonly alpha_linearity_err: number
    readonly wf4_even_d4_l8: OneLoopRow
    readonly wf4_isotropic_sweep: readonly OneLoopRow[]
    readonly collins_oh_l8_sweep: readonly OneLoopRow[]
    readonly collins_oh_l12_sweep: readonly OneLoopRow[]
    readonly collins_oh_l16_sweep: readonly OneLoopRow[]
    readonly collins_oh_l28_ref: OneLoopRow | null
  }
  readonly part2_horosphere_and_regge_hierarchy: {
    readonly horosphere_minkowski_zsqrt2: {
      readonly max_lorentz_err: number
      readonly max_cusp_fix_err: number
      readonly max_inv_err: number
      readonly max_comm_err: number
      readonly max_plaquette_holonomy_err: number
      readonly horo_holonomy_angle_rad: number
      readonly horo_step_cosh_vals: readonly [number, number, number]
      readonly horo_orbit_125_max_err: number
    }
    readonly horosphere_coxeter_zsqrt2: {
      readonly max_lorentz_err: number
      readonly max_cusp_fix_err: number
      readonly max_comm_err: number
    }
    readonly bulk_hyperbolic_contrast: {
      readonly bulk_lorentz_err: number
      readonly bulk_cosh_eta0: number
      readonly bulk_comm_entry_12: number
      readonly bulk_plaquette_frob_from_id: number
      readonly bulk_c4_so4_angle_rad: number
    }
    readonly bare_eta0: number
    readonly k_probe_curved: number
    readonly n1_c4_vertex_match_err: number
    readonly slope_plaquette_angle_vs_n: number
    readonly slope_spin_commutator_vs_n: number
    readonly slope_c_eff_sq_defect_vs_n: number
    readonly n_required_for_1e_15: number
    readonly n_required_probe_for_1e_15: number
    readonly regge_subdivision_sweep: readonly ReggeRow[]
  }
  readonly part3_astrophysical_bounds: {
    readonly e_planck_gev: number
    readonly crab_nebula: {
      readonly e_electron_gev: number
      readonly limit_abs_dc: number
      readonly wf4_model_dc: number
      readonly wf4_margin_factor: number
      readonly collins_lattice_dc: number
      readonly collins_lattice_violation_factor: number
      readonly collins_bare_beat_dc: number
      readonly collins_bare_beat_violation_factor: number
    }
    readonly fermi_lat_grb090510: {
      readonly e_gev: number
      readonly z: number
      readonly kappa2_s: number
      readonly limit_dt_s: number
      readonly wf4_dt2_s: number
      readonly wf4_margin_factor: number
      readonly collins_dt0_s: number
    }
    readonly lhaaso_grb221009a: {
      readonly e_gev: number
      readonly z: number
      readonly kappa2_s: number
      readonly kappa4_s: number
      readonly limit_eqg2_gev: number
      readonly wf4_eqg2_ratio: number
      readonly wf4_dt2_s: number
      readonly wf4_dt4_aniso_s: number
      readonly collins_dt0_s: number
    }
  }
  readonly tier_c_boundary: {
    readonly bare_eta0: number
    readonly bare_curvature_radius_over_a: number
    readonly bare_n1_c_eff_sq_defect: number
    readonly all_loop_lorentzian_open: boolean
    readonly bare_n1_bulk_curvature_open: boolean
  }
}

// =================================================================================================
// INDEPENDENT TS CONSERVED-PEIERLS 4D D_4* 1-LOOP QED QUADRATURE & DISCRETE WARD IDENTITY ENGINE
// =================================================================================================

type Jet1 = readonly [number, number]
type Jet2 = readonly [number, number, number]
type Vec4 = readonly [number, number, number, number]

function sincScalar(u: number): number {
  if (Math.abs(u) < 1e-8) {
    const u2 = u * u
    return 1.0 - u2 / 6.0 + (u2 * u2) / 120.0
  }
  return Math.sin(u) / u
}

function dot4(x: readonly number[], y: readonly number[]): number {
  return x[0]! * y[0]! + x[1]! * y[1]! + x[2]! * y[2]! + x[3]! * y[3]!
}

function j1Add(x: Jet1, y: Jet1): Jet1 {
  return [x[0] + y[0], x[1] + y[1]]
}
function j1Sub(x: Jet1, y: Jet1): Jet1 {
  return [x[0] - y[0], x[1] - y[1]]
}
function j1Mul(x: Jet1, y: Jet1): Jet1 {
  return [x[0] * y[0], x[0] * y[1] + x[1] * y[0]]
}
function j1Scale(x: Jet1, s: number): Jet1 {
  return [x[0] * s, x[1] * s]
}
function j1Inv(x: Jet1): Jet1 {
  const i0 = 1.0 / x[0]
  return [i0, -x[1] * i0 * i0]
}

function j2Add(x: Jet2, y: Jet2): Jet2 {
  return [x[0] + y[0], x[1] + y[1], x[2] + y[2]]
}
function j2Sub(x: Jet2, y: Jet2): Jet2 {
  return [x[0] - y[0], x[1] - y[1], x[2] - y[2]]
}
function j2Mul(x: Jet2, y: Jet2): Jet2 {
  return [
    x[0] * y[0],
    x[0] * y[1] + x[1] * y[0],
    x[0] * y[2] + x[1] * y[1] + x[2] * y[0],
  ]
}
function j2Scale(x: Jet2, s: number): Jet2 {
  return [x[0] * s, x[1] * s, x[2] * s]
}
function j2Inv(x: Jet2): Jet2 {
  const i0 = 1.0 / x[0]
  const i1 = -x[1] * i0 * i0
  const i2 = (-x[2] * i0 - x[1] * i1) * i0
  return [i0, i1, i2]
}
function j2SinCos(x: Jet2): readonly [Jet2, Jet2] {
  const s = Math.sin(x[0])
  const c = Math.cos(x[0])
  const c1sq = x[1] * x[1]
  return [
    [s, c * x[1], c * x[2] - 0.5 * s * c1sq],
    [c, -s * x[1], -s * x[2] - 0.5 * c * c1sq],
  ]
}

type TsLatticeParams = {
  readonly a: Vec4
  readonly inv6a: Vec4
  readonly wGauge: readonly number[]
  readonly cWilson: readonly number[]
  readonly treeErr: number
}

function buildTsLatticeParams(aT: number): TsLatticeParams {
  const aS = 1.0
  const a: Vec4 = [aT, aS, aS, aS]
  const inv6a: Vec4 = [
    1.0 / (6.0 * a[0]),
    1.0 / (6.0 * a[1]),
    1.0 / (6.0 * a[2]),
    1.0 / (6.0 * a[3]),
  ]
  const wTs = 1.0 / (3.0 * aT * aT)
  const wSs = 0.5 * (1.0 / (aS * aS) - wTs)
  assert(wTs > 0 && wSs > 0, 'TS link weights must be positive')
  const wGauge: number[] = []
  const cWilson: number[] = []
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    wGauge.push(r[0] !== 0 ? wTs : wSs)
    const meanA =
      0.5 *
      (a[0] * r[0] * r[0] +
        a[1] * r[1] * r[1] +
        a[2] * r[2] * r[2] +
        a[3] * r[3] * r[3])
    cWilson.push(R_WILSON / (6.0 * meanA))
  }
  let treeErr = 0.0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0.0
      for (let idx = 0; idx < 12; idx++) {
        const r = POS_D4_ROOTS[idx]!
        s += r[mu]! * r[nu]!
      }
      const dp = (a[nu]! / (6.0 * a[mu]!)) * s
      treeErr = Math.max(treeErr, Math.abs(dp - (mu === nu ? 1.0 : 0.0)))
    }
    let kg2 = 0.0
    for (let idx = 0; idx < 12; idx++) {
      const r = POS_D4_ROOTS[idx]!
      const rv = r[mu]!
      kg2 += wGauge[idx]! * a[mu]! * a[mu]! * rv * rv
    }
    treeErr = Math.max(treeErr, Math.abs(0.5 * kg2 - 1.0))
  }
  return { a, inv6a, wGauge, cWilson, treeErr }
}

function evalTsFermionOps(th: Vec4, lp: TsLatticeParams): readonly [Vec4, number] {
  const p = [0.0, 0.0, 0.0, 0.0]
  let m = M_FERM
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    const phi = r[0] * th[0] + r[1] * th[1] + r[2] * th[2] + r[3] * th[3]
    const sp = Math.sin(phi)
    const cp = Math.cos(phi)
    m += lp.cWilson[idx]! * (1.0 - cp)
    for (let mu = 0; mu < 4; mu++) {
      if (r[mu]! !== 0) {
        p[mu] = p[mu]! + r[mu]! * lp.inv6a[mu]! * sp
      }
    }
  }
  return [[p[0]!, p[1]!, p[2]!, p[3]!], m]
}

function evalTsPhotonDenom(th: Vec4, lp: TsLatticeParams): number {
  let kg = 0.0
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    const phi = r[0] * th[0] + r[1] * th[1] + r[2] * th[2] + r[3] * th[3]
    kg += lp.wGauge[idx]! * (1.0 - Math.cos(phi))
  }
  return kg + MU_IR * MU_IR
}

function evalTsPeierlsVertex(
  th: Vec4,
  q: Vec4,
  lp: TsLatticeParams,
  al: number,
): readonly [Vec4, number] {
  const vp = [0.0, 0.0, 0.0, 0.0]
  let vm = 0.0
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    const dxa = lp.a[al]! * r[al]!
    if (dxa === 0.0) continue
    const phiQ =
      r[0] * lp.a[0] * q[0] +
      r[1] * lp.a[1] * q[1] +
      r[2] * lp.a[2] * q[2] +
      r[3] * lp.a[3] * q[3]
    const sc = sincScalar(0.5 * phiQ)
    const phiMid =
      r[0] * (th[0] + 0.5 * lp.a[0] * q[0]) +
      r[1] * (th[1] + 0.5 * lp.a[1] * q[1]) +
      r[2] * (th[2] + 0.5 * lp.a[2] * q[2]) +
      r[3] * (th[3] + 0.5 * lp.a[3] * q[3])
    const pref = dxa * sc
    vm += pref * lp.cWilson[idx]! * Math.sin(phiMid)
    const cm = Math.cos(phiMid)
    for (let m = 0; m < 4; m++) {
      if (r[m]! !== 0) {
        vp[m] = vp[m]! + pref * (r[m]! * lp.inv6a[m]!) * cm
      }
    }
  }
  return [[vp[0]!, vp[1]!, vp[2]!, vp[3]!], vm]
}

function evalTsPeierlsSeagull(
  th: Vec4,
  q: Vec4,
  lp: TsLatticeParams,
  al: number,
  be: number,
): readonly [Vec4, number] {
  const vpp = [0.0, 0.0, 0.0, 0.0]
  let vpm = 0.0
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    const dxa = lp.a[al]! * r[al]!
    const dxb = lp.a[be]! * r[be]!
    if (dxa === 0.0 || dxb === 0.0) continue
    const phiQ =
      r[0] * lp.a[0] * q[0] +
      r[1] * lp.a[1] * q[1] +
      r[2] * lp.a[2] * q[2] +
      r[3] * lp.a[3] * q[3]
    const sc = sincScalar(0.5 * phiQ)
    const phi = r[0] * th[0] + r[1] * th[1] + r[2] * th[2] + r[3] * th[3]
    const pref = dxa * dxb * sc * sc
    vpm += pref * lp.cWilson[idx]! * Math.cos(phi)
    const sp = Math.sin(phi)
    for (let m = 0; m < 4; m++) {
      if (r[m]! !== 0) {
        vpp[m] = vpp[m]! + pref * (-r[m]! * lp.inv6a[m]!) * sp
      }
    }
  }
  return [[vpp[0]!, vpp[1]!, vpp[2]!, vpp[3]!], vpm]
}

function traceBubbleScalar(
  v1p: Vec4,
  v1m: number,
  p1: Vec4,
  m1: number,
  v2p: Vec4,
  v2m: number,
  p2: Vec4,
  m2: number,
): number {
  const d1 = dot4(p1, p1) + m1 * m1
  const d2 = dot4(p2, p2) + m2 * m2
  const ab = dot4(v1p, p1)
  const ac = dot4(v1p, v2p)
  const ad = dot4(v1p, p2)
  const bc = dot4(p1, v2p)
  const bd = dot4(p1, p2)
  const cd = dot4(v2p, p2)
  const t4 = ab * cd - ac * bd + ad * bc
  const t2 =
    v2m * m2 * ab -
    m1 * m2 * ac +
    m1 * v2m * ad +
    v1m * m2 * bc -
    v1m * v2m * bd +
    v1m * m1 * cd
  return (4.0 * (t4 + t2 + v1m * m1 * v2m * m2)) / (d1 * d2)
}

function traceSeagullScalar(vpp: Vec4, vpm: number, p: Vec4, m: number): number {
  const d = dot4(p, p) + m * m
  return (4.0 * (dot4(vpp, p) + vpm * m)) / d
}

function evalTsDiscreteTorusWard(
  l: number,
  lp: TsLatticeParams,
  alpha: number,
): readonly [number, number] {
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const invV = eSq / (l * l * l * l * lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3])
  const angles: number[] = []
  for (let n = 0; n < l; n++) {
    angles.push((n + 0.5) * step - Math.PI)
  }
  const half = l / 2
  let maxAxis = 0.0
  for (let al = 0; al < 4; al++) {
    const qArr = [0.0, 0.0, 0.0, 0.0]
    qArr[al] = step / lp.a[al]!
    const q: Vec4 = [qArr[0]!, qArr[1]!, qArr[2]!, qArr[3]!]
    let acc = 0.0
    const r0Lo = al === 0 ? 0 : half
    const r1Lo = al === 1 ? 0 : half
    const r2Lo = al === 2 ? 0 : half
    const r3Lo = al === 3 ? 0 : half
    const mult = 8.0
    for (let n0 = r0Lo; n0 < l; n0++) {
      const t0 = angles[n0]!
      for (let n1 = r1Lo; n1 < l; n1++) {
        const t1 = angles[n1]!
        for (let n2 = r2Lo; n2 < l; n2++) {
          const t2 = angles[n2]!
          for (let n3 = r3Lo; n3 < l; n3++) {
            const t3 = angles[n3]!
            const th: Vec4 = [t0, t1, t2, t3]
            const thQArr = [t0, t1, t2, t3]
            thQArr[al] = thQArr[al]! + step
            const thQ: Vec4 = [thQArr[0]!, thQArr[1]!, thQArr[2]!, thQArr[3]!]
            const [p0, m0] = evalTsFermionOps(th, lp)
            const [pq, mq] = evalTsFermionOps(thQ, lp)
            const [vap, vam] = evalTsPeierlsVertex(th, q, lp, al)
            const [spp, spm] = evalTsPeierlsSeagull(th, q, lp, al, al)
            acc +=
              mult *
              (traceBubbleScalar(vap, vam, pq, mq, vap, vam, p0, m0) -
                traceSeagullScalar(spp, spm, p0, m0))
          }
        }
      }
    }
    maxAxis = Math.max(maxAxis, Math.abs(acc * invV))
  }

  const q01: Vec4 = [step / lp.a[0], step / lp.a[1], 0.0, 0.0]
  const wardBeta = [0.0, 0.0, 0.0, 0.0]
  for (let n0 = 0; n0 < l; n0++) {
    const t0 = angles[n0]!
    for (let n1 = 0; n1 < l; n1++) {
      const t1 = angles[n1]!
      for (let n2 = half; n2 < l; n2++) {
        const t2 = angles[n2]!
        for (let n3 = half; n3 < l; n3++) {
          const t3 = angles[n3]!
          const th: Vec4 = [t0, t1, t2, t3]
          const thQ: Vec4 = [t0 + step, t1 + step, t2, t3]
          const [p0, m0] = evalTsFermionOps(th, lp)
          const [pq, mq] = evalTsFermionOps(thQ, lp)
          const v0 = evalTsPeierlsVertex(th, q01, lp, 0)
          const v1 = evalTsPeierlsVertex(th, q01, lp, 1)
          const v2 = evalTsPeierlsVertex(th, q01, lp, 2)
          const v3 = evalTsPeierlsVertex(th, q01, lp, 3)
          const vAll = [v0, v1, v2, v3] as const
          const qvp: Vec4 = [
            q01[0] * v0[0][0] + q01[1] * v1[0][0],
            q01[0] * v0[0][1] + q01[1] * v1[0][1],
            q01[0] * v0[0][2] + q01[1] * v1[0][2],
            q01[0] * v0[0][3] + q01[1] * v1[0][3],
          ]
          const qvm = q01[0] * v0[1] + q01[1] * v1[1]
          for (let be = 0; be < 4; be++) {
            const s0 = evalTsPeierlsSeagull(th, q01, lp, 0, be)
            const s1 = evalTsPeierlsSeagull(th, q01, lp, 1, be)
            const qsp: Vec4 = [
              q01[0] * s0[0][0] + q01[1] * s1[0][0],
              q01[0] * s0[0][1] + q01[1] * s1[0][1],
              q01[0] * s0[0][2] + q01[1] * s1[0][2],
              q01[0] * s0[0][3] + q01[1] * s1[0][3],
            ]
            const qsm = q01[0] * s0[1] + q01[1] * s1[1]
            const vb = vAll[be]!
            const bub = traceBubbleScalar(qvp, qvm, pq, mq, vb[0], vb[1], p0, m0)
            const sea = traceSeagullScalar(qsp, qsm, p0, m0)
            wardBeta[be] = wardBeta[be]! + 4.0 * (bub - sea)
          }
        }
      }
    }
  }
  let maxMixed = 0.0
  for (let be = 0; be < 4; be++) {
    maxMixed = Math.max(maxMixed, Math.abs(wardBeta[be]! * invV))
  }
  return [maxAxis, maxMixed]
}

function evalTsOneLoop(
  l: number,
  aT: number,
  alpha: number,
  evenSubgridOnly: boolean,
  computeDiscreteWard: boolean,
): OneLoopRow {
  const lp = buildTsLatticeParams(aT)
  const eSq = 4.0 * Math.PI * alpha
  const step = (2.0 * Math.PI) / l

  const angles: number[] = []
  if (evenSubgridOnly) {
    for (let n = 0; n < l; n++) {
      const raw = n * step
      angles.push(raw > Math.PI ? raw - 2.0 * Math.PI : raw)
    }
  } else {
    for (let n = 0; n < l; n++) {
      angles.push((n + 0.5) * step - Math.PI)
    }
  }

  const zPsiAcc = [
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
  ]
  const pi0Acc = [0.0, 0.0, 0.0, 0.0]
  const pi2Acc = [
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
  ]
  let nPoints = 0

  const phi0Arr = new Float64Array(12)
  const sp0Arr = new Float64Array(12)
  const cp0Arr = new Float64Array(12)
  const spHalfArr = new Float64Array(12)
  const cpHalfArr = new Float64Array(12)
  const sincKArr = new Float64Array(12)

  for (let n0 = 0; n0 < l; n0++) {
    const t0 = angles[n0]!
    for (let n1 = 0; n1 < l; n1++) {
      const t1 = angles[n1]!
      for (let n2 = 0; n2 < l; n2++) {
        const t2 = angles[n2]!
        for (let n3 = 0; n3 < l; n3++) {
          if (evenSubgridOnly && ((n0 + n1 + n2 + n3) & 1) !== 0) {
            continue
          }
          nPoints++
          const t3 = angles[n3]!
          const p0 = [0.0, 0.0, 0.0, 0.0]
          let m0 = M_FERM
          let kg = 0.0

          for (let idx = 0; idx < 12; idx++) {
            const r = POS_D4_ROOTS[idx]!
            const phi = r[0] * t0 + r[1] * t1 + r[2] * t2 + r[3] * t3
            const sp = Math.sin(phi)
            const cp = Math.cos(phi)
            phi0Arr[idx] = phi
            sp0Arr[idx] = sp
            cp0Arr[idx] = cp
            let phiSinc = phi
            if (evenSubgridOnly) {
              while (phiSinc > Math.PI) phiSinc -= 2.0 * Math.PI
              while (phiSinc < -Math.PI) phiSinc += 2.0 * Math.PI
            }
            let sh = Math.sin(0.5 * phiSinc)
            const ch = Math.cos(0.5 * phiSinc)
            if (evenSubgridOnly && Math.abs(Math.abs(phiSinc) - Math.PI) < 1e-12) {
              sh = 0.0
            }
            spHalfArr[idx] = sh
            cpHalfArr[idx] = ch
            sincKArr[idx] = sincScalar(0.5 * phiSinc)

            kg += lp.wGauge[idx]! * (1.0 - cp)
            m0 += lp.cWilson[idx]! * (1.0 - cp)
            for (let mu = 0; mu < 4; mu++) {
              if (r[mu]! !== 0) {
                p0[mu] = p0[mu]! + r[mu]! * lp.inv6a[mu]! * sp
              }
            }
          }

          const d0 = dot4(p0, p0) + m0 * m0
          const invD0 = 1.0 / d0
          const invDg = 1.0 / (kg + MU_IR * MU_IR)

          // A. Exact 1-jet Z_psi
          for (let nu = 0; nu < 4; nu++) {
            const pj: [Jet1, Jet1, Jet1, Jet1] = [
              [p0[0]!, 0.0],
              [p0[1]!, 0.0],
              [p0[2]!, 0.0],
              [p0[3]!, 0.0],
            ]
            let mj: Jet1 = [m0, 0.0]
            for (let idx = 0; idx < 12; idx++) {
              const r = POS_D4_ROOTS[idx]!
              const dphi = lp.a[nu]! * r[nu]!
              if (dphi === 0.0) continue
              mj = [mj[0], mj[1] + lp.cWilson[idx]! * sp0Arr[idx]! * dphi]
              for (let m = 0; m < 4; m++) {
                if (r[m]! !== 0) {
                  const cur = pj[m]!
                  pj[m] = [cur[0], cur[1] + r[m]! * lp.inv6a[m]! * cp0Arr[idx]! * dphi]
                }
              }
            }
            let df = j1Mul(mj, mj)
            for (let m = 0; m < 4; m++) {
              df = j1Add(df, j1Mul(pj[m]!, pj[m]!))
            }
            const invDf = j1Inv(df)

            for (let al = 0; al < 4; al++) {
              const vp: [Jet1, Jet1, Jet1, Jet1] = [
                [0.0, 0.0],
                [0.0, 0.0],
                [0.0, 0.0],
                [0.0, 0.0],
              ]
              let vm: Jet1 = [0.0, 0.0]
              const sppC1 = [0.0, 0.0, 0.0, 0.0]
              for (let idx = 0; idx < 12; idx++) {
                const r = POS_D4_ROOTS[idx]!
                const dxa = lp.a[al]! * r[al]!
                if (dxa === 0.0) continue
                const sc = sincKArr[idx]!
                const dphi = lp.a[nu]! * r[nu]!
                const spm: Jet1 = [spHalfArr[idx]!, cpHalfArr[idx]! * dphi]
                const cpm: Jet1 = [cpHalfArr[idx]!, -spHalfArr[idx]! * dphi]
                const pref = dxa * sc
                vm = j1Add(vm, j1Scale(spm, pref * lp.cWilson[idx]!))
                for (let m = 0; m < 4; m++) {
                  if (r[m]! !== 0) {
                    const cm = r[m]! * lp.inv6a[m]!
                    vp[m] = j1Add(vp[m]!, j1Scale(cpm, pref * cm))
                    if (dphi !== 0.0) {
                      sppC1[m] = sppC1[m]! - dxa * dxa * sc * sc * cm * dphi
                    }
                  }
                }
              }
              let ab: Jet1 = [0.0, 0.0]
              let aa: Jet1 = [0.0, 0.0]
              for (let m = 0; m < 4; m++) {
                ab = j1Add(ab, j1Mul(vp[m]!, pj[m]!))
                aa = j1Add(aa, j1Mul(vp[m]!, vp[m]!))
              }
              const numA = j1Scale(j1Add(ab, j1Mul(vm, mj)), 2.0)
              const numB = j1Add(aa, j1Mul(vm, vm))
              for (let mu = 0; mu < 4; mu++) {
                const sunset = j1Mul(
                  j1Sub(j1Mul(numA, vp[mu]!), j1Mul(numB, pj[mu]!)),
                  invDf,
                )
                const row = zPsiAcc[mu]!
                row[nu] = row[nu]! + (-sunset[1] + 0.5 * sppC1[mu]!) * invDg
              }
            }
          }

          // B. Exact 2-jet Pi_{al,al}(q_nu e_nu)
          for (let nu = 0; nu < 4; nu++) {
            const pq: [Jet2, Jet2, Jet2, Jet2] = [
              [0.0, 0.0, 0.0],
              [0.0, 0.0, 0.0],
              [0.0, 0.0, 0.0],
              [0.0, 0.0, 0.0],
            ]
            let mq: Jet2 = [M_FERM, 0.0, 0.0]
            const spMidJ: Jet2[] = new Array(12)
            const cpMidJ: Jet2[] = new Array(12)
            const sincQJ: Jet2[] = new Array(12)
            const sincQ2J: Jet2[] = new Array(12)

            for (let idx = 0; idx < 12; idx++) {
              const r = POS_D4_ROOTS[idx]!
              const dphi = lp.a[nu]! * r[nu]!
              const [spq, cpq] = j2SinCos([phi0Arr[idx]!, dphi, 0.0])
              mq = j2Add(mq, j2Scale(j2Sub([1.0, 0.0, 0.0], cpq), lp.cWilson[idx]!))
              for (let m = 0; m < 4; m++) {
                if (r[m]! !== 0) {
                  pq[m] = j2Add(pq[m]!, j2Scale(spq, r[m]! * lp.inv6a[m]!))
                }
              }
              const [spm, cpm] = j2SinCos([phi0Arr[idx]!, 0.5 * dphi, 0.0])
              spMidJ[idx] = spm
              cpMidJ[idx] = cpm
              const u1 = 0.5 * dphi
              const sc: Jet2 = [1.0, 0.0, -(u1 * u1) / 6.0]
              sincQJ[idx] = sc
              sincQ2J[idx] = j2Mul(sc, sc)
            }

            let dq = j2Mul(mq, mq)
            for (let m = 0; m < 4; m++) {
              dq = j2Add(dq, j2Mul(pq[m]!, pq[m]!))
            }
            const invDq = j2Inv(dq)

            for (let al = 0; al < 4; al++) {
              const vp: [Jet2, Jet2, Jet2, Jet2] = [
                [0.0, 0.0, 0.0],
                [0.0, 0.0, 0.0],
                [0.0, 0.0, 0.0],
                [0.0, 0.0, 0.0],
              ]
              let vm: Jet2 = [0.0, 0.0, 0.0]
              const spp: [Jet2, Jet2, Jet2, Jet2] = [
                [0.0, 0.0, 0.0],
                [0.0, 0.0, 0.0],
                [0.0, 0.0, 0.0],
                [0.0, 0.0, 0.0],
              ]
              let spm: Jet2 = [0.0, 0.0, 0.0]
              for (let idx = 0; idx < 12; idx++) {
                const r = POS_D4_ROOTS[idx]!
                const dxa = lp.a[al]! * r[al]!
                if (dxa === 0.0) continue
                const sc = sincQJ[idx]!
                const sc2 = sincQ2J[idx]!
                vm = j2Add(vm, j2Scale(j2Mul(sc, spMidJ[idx]!), dxa * lp.cWilson[idx]!))
                spm = j2Add(spm, j2Scale(sc2, dxa * dxa * lp.cWilson[idx]! * cp0Arr[idx]!))
                for (let m = 0; m < 4; m++) {
                  if (r[m]! !== 0) {
                    const cm = r[m]! * lp.inv6a[m]!
                    vp[m] = j2Add(vp[m]!, j2Scale(j2Mul(sc, cpMidJ[idx]!), dxa * cm))
                    spp[m] = j2Add(spp[m]!, j2Scale(sc2, -dxa * dxa * cm * sp0Arr[idx]!))
                  }
                }
              }
              let ab: Jet2 = [0.0, 0.0, 0.0]
              let ad: Jet2 = [0.0, 0.0, 0.0]
              let aa: Jet2 = [0.0, 0.0, 0.0]
              let bd: Jet2 = [0.0, 0.0, 0.0]
              for (let m = 0; m < 4; m++) {
                ab = j2Add(ab, j2Mul(vp[m]!, pq[m]!))
                ad = j2Add(ad, j2Scale(vp[m]!, p0[m]!))
                aa = j2Add(aa, j2Mul(vp[m]!, vp[m]!))
                bd = j2Add(bd, j2Scale(pq[m]!, p0[m]!))
              }
              const a0sq = j2Mul(vm, vm)
              let num = j2Sub(j2Scale(j2Mul(ab, ad), 2.0), j2Mul(aa, bd))
              num = j2Add(num, j2Scale(j2Mul(vm, ab), 2.0 * m0))
              num = j2Add(num, j2Scale(j2Mul(j2Mul(vm, mq), ad), 2.0))
              num = j2Sub(num, j2Scale(j2Mul(mq, aa), m0))
              num = j2Sub(num, j2Mul(a0sq, bd))
              num = j2Add(num, j2Scale(j2Mul(a0sq, mq), m0))
              const bub = j2Scale(j2Mul(num, invDq), 4.0 * invD0)

              let snum = j2Scale(spm, m0)
              for (let m = 0; m < 4; m++) {
                snum = j2Add(snum, j2Scale(spp[m]!, p0[m]!))
              }
              const sea = j2Scale(snum, 4.0 * invD0)
              const diff = j2Sub(bub, sea)
              if (nu === al) {
                pi0Acc[al] = pi0Acc[al]! + diff[0]
              }
              const pRow = pi2Acc[al]!
              pRow[nu] = pRow[nu]! + diff[2]
            }
          }
        }
      }
    }
  }

  const dvol = eSq / (lp.a[0] * lp.a[1] * lp.a[2] * lp.a[3] * nPoints)
  const zPsi = zPsiAcc.map((row) => row.map((v) => dvol * v))
  const pi0 = pi0Acc.map((v) => dvol * v)
  const pi2 = pi2Acc.map((row) => row.map((v) => dvol * v))

  let pi0MaxAbs = 0.0
  let pi2LongMaxAbs = 0.0
  for (let al = 0; al < 4; al++) {
    pi0MaxAbs = Math.max(pi0MaxAbs, Math.abs(pi0[al]!))
    pi2LongMaxAbs = Math.max(pi2LongMaxAbs, Math.abs(pi2[al]![al]!))
  }
  const piElectricSymErr = Math.max(
    Math.abs(pi2[0]![1]! - pi2[1]![0]!),
    Math.abs(pi2[0]![2]! - pi2[2]![0]!),
    Math.abs(pi2[0]![3]! - pi2[3]![0]!),
  )
  const [discreteWardAxisMaxAbs, discreteWardMixedErr]: readonly [number | null, number | null] =
    computeDiscreteWard ? evalTsDiscreteTorusWard(l, lp, alpha) : [null, null]

  const zPsi00 = zPsi[0]![0]!
  const zPsiSpatialMean = (zPsi[1]![1]! + zPsi[2]![2]! + zPsi[3]![3]!) / 3.0
  let zPsiOffdiagMax = 0.0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      if (mu !== nu) {
        zPsiOffdiagMax = Math.max(zPsiOffdiagMax, Math.abs(zPsi[mu]![nu]!))
      }
    }
  }
  const zPsiSpatialAniso = Math.max(
    Math.abs(zPsi[1]![1]! - zPsi[2]![2]!),
    Math.abs(zPsi[2]![2]! - zPsi[3]![3]!),
    Math.abs(zPsi[1]![1]! - zPsi[3]![3]!),
  )
  const zPsiSplit = zPsiSpatialMean - zPsi00
  const cFermion = 1.0 + zPsiSplit

  const ePairs = [
    pi2[0]![1]!,
    pi2[0]![2]!,
    pi2[0]![3]!,
    pi2[1]![0]!,
    pi2[2]![0]!,
    pi2[3]![0]!,
  ]
  const bPairs = [
    pi2[1]![2]!,
    pi2[1]![3]!,
    pi2[2]![1]!,
    pi2[2]![3]!,
    pi2[3]![1]!,
    pi2[3]![2]!,
  ]
  const zGamma0 = ePairs.reduce((a, b) => a + b, 0.0) / 6.0
  const zGammaS = bPairs.reduce((a, b) => a + b, 0.0) / 6.0
  let zGammaAniso = 0.0
  for (const v of bPairs) zGammaAniso = Math.max(zGammaAniso, Math.abs(v - zGammaS))
  const e0Mean = (pi2[0]![1]! + pi2[0]![2]! + pi2[0]![3]!) / 3.0
  const eiMean = (pi2[1]![0]! + pi2[2]![0]! + pi2[3]![0]!) / 3.0
  for (const v of [pi2[0]![1]!, pi2[0]![2]!, pi2[0]![3]!]) {
    zGammaAniso = Math.max(zGammaAniso, Math.abs(v - e0Mean))
  }
  for (const v of [pi2[1]![0]!, pi2[2]![0]!, pi2[3]![0]!]) {
    zGammaAniso = Math.max(zGammaAniso, Math.abs(v - eiMean))
  }
  const zGammaSplit = zGammaS - zGamma0
  const cGauge = 1.0 + 0.5 * zGammaSplit

  const deltaC = zPsiSplit - 0.5 * zGammaSplit
  const absDeltaC = Math.abs(deltaC)
  const kappaAsymEff = deltaC / (eSq / (4.0 * Math.PI * Math.PI))

  return {
    l,
    a_t: aT,
    a_s: 1.0,
    alpha,
    even_subgrid_only: evenSubgridOnly,
    n_points: nPoints,
    tree_level_speed_mismatch: lp.treeErr,
    pi0_max_abs: pi0MaxAbs,
    pi2_long_max_abs: pi2LongMaxAbs,
    pi_electric_sym_err: piElectricSymErr,
    discrete_ward_axis_max_abs: discreteWardAxisMaxAbs,
    discrete_ward_mixed_err: discreteWardMixedErr,
    z_psi_00: zPsi00,
    z_psi_spatial_mean: zPsiSpatialMean,
    z_psi_offdiag_max: zPsiOffdiagMax,
    z_psi_spatial_aniso: zPsiSpatialAniso,
    z_psi_time_space_split: zPsiSplit,
    c_fermion_1loop: cFermion,
    z_gamma_0: zGamma0,
    z_gamma_s: zGammaS,
    z_gamma_spatial_aniso: zGammaAniso,
    z_gamma_time_space_split: zGammaSplit,
    c_gauge_1loop: cGauge,
    delta_c_1loop: deltaC,
    abs_delta_c_1loop: absDeltaC,
    kappa_asym_eff: kappaAsymEff,
    crab_violation_ratio: absDeltaC / 1e-15,
  }
}

function checkTsHadamardInvariance(l: number): number {
  const lp = buildTsLatticeParams(1.0)
  const evalDenoms = (t: Vec4): readonly [number, number] => {
    const [p, m] = evalTsFermionOps(t, lp)
    return [m * m + dot4(p, p), evalTsPhotonDenom(t, lp)]
  }
  const scale = (2.0 * Math.PI) / l
  let maxErr = 0.0
  for (let n0 = 0; n0 < l; n0++) {
    for (let n1 = 0; n1 < l; n1++) {
      for (let n2 = 0; n2 < l; n2++) {
        for (let n3 = 0; n3 < l; n3++) {
          if (((n0 + n1 + n2 + n3) & 1) !== 0) continue
          const t: Vec4 = [n0 * scale, n1 * scale, n2 * scale, n3 * scale]
          const ht: Vec4 = [
            0.5 * (t[0] + t[1] + t[2] + t[3]),
            0.5 * (t[0] - t[1] + t[2] - t[3]),
            0.5 * (t[0] + t[1] - t[2] - t[3]),
            0.5 * (t[0] - t[1] - t[2] + t[3]),
          ]
          const [df1, dg1] = evalDenoms(t)
          const [df2, dg2] = evalDenoms(ht)
          maxErr = Math.max(maxErr, Math.abs(df1 - df2) / df1, Math.abs(dg1 - dg2) / dg1)
        }
      }
    }
  }
  return maxErr
}

// =================================================================================================
// INDEPENDENT TS EXACT BIGINT Z[sqrt(2)] O^+(4,1) HOROSPHERE & BULK ALGEBRA
// =================================================================================================

type Z2 = readonly [bigint, bigint]
type Vec5Z = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5Z = readonly [Vec5Z, Vec5Z, Vec5Z, Vec5Z, Vec5Z]

const Z0: Z2 = [0n, 0n]
const Z1: Z2 = [1n, 0n]

function zAdd(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}
function zSub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}
function zMul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}
function zAbsMax(x: Z2): bigint {
  const a = x[0] < 0n ? -x[0] : x[0]
  const b = x[1] < 0n ? -x[1] : x[1]
  return a > b ? a : b
}
function z2ToF64(x: Z2): number {
  return Number(x[0]) + Number(x[1]) * Math.SQRT2
}

function mat5Id(): Mat5Z {
  const rows: Vec5Z[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) r.push(i === j ? Z1 : Z0)
    rows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function mat5Transpose(a: Mat5Z): Mat5Z {
  const rows: Vec5Z[] = []
  for (let i = 0; i < 5; i++) {
    rows.push([a[0][i]!, a[1][i]!, a[2][i]!, a[3][i]!, a[4][i]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function mat5Mul(a: Mat5Z, b: Mat5Z): Mat5Z {
  const rows: Vec5Z[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2[] = []
    for (let j = 0; j < 5; j++) {
      let acc = Z0
      for (let k = 0; k < 5; k++) acc = zAdd(acc, zMul(a[i]![k]!, b[k]![j]!))
      row.push(acc)
    }
    rows.push([row[0]!, row[1]!, row[2]!, row[3]!, row[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function mat5Vec(a: Mat5Z, v: Vec5Z): Vec5Z {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let acc = Z0
    for (let k = 0; k < 5; k++) acc = zAdd(acc, zMul(a[i]![k]!, v[k]!))
    out.push(acc)
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

function vec5Dot(u: Vec5Z, v: Vec5Z): Z2 {
  let acc = Z0
  for (let i = 0; i < 5; i++) acc = zAdd(acc, zMul(u[i]!, v[i]!))
  return acc
}

function mat5MaxDiff(a: Mat5Z, b: Mat5Z): bigint {
  let m = 0n
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const d = zAbsMax(zSub(a[i]![j]!, b[i]![j]!))
      if (d > m) m = d
    }
  }
  return m
}

function vec5MaxDiff(u: Vec5Z, v: Vec5Z): bigint {
  let m = 0n
  for (let i = 0; i < 5; i++) {
    const d = zAbsMax(zSub(u[i]!, v[i]!))
    if (d > m) m = d
  }
  return m
}

function buildEta5Z(): Mat5Z {
  return [
    [[-1n, 0n], Z0, Z0, Z0, Z0],
    [Z0, Z1, Z0, Z0, Z0],
    [Z0, Z0, Z1, Z0, Z0],
    [Z0, Z0, Z0, Z1, Z0],
    [Z0, Z0, Z0, Z0, Z1],
  ]
}

function buildHoroTZ(axis: number, sign: bigint): Mat5Z {
  const s = 2n * sign
  const idx = axis + 1
  const rows: Vec5Z[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      if (i === 0 && j === 0) r.push([3n, 0n])
      else if (i === 0 && j === idx) r.push([s, 0n])
      else if (i === 0 && j === 4) r.push([-2n, 0n])
      else if (i === idx && j === 0) r.push([s, 0n])
      else if (i === idx && j === idx) r.push([1n, 0n])
      else if (i === idx && j === 4) r.push([-s, 0n])
      else if (i === 4 && j === 0) r.push([2n, 0n])
      else if (i === 4 && j === idx) r.push([s, 0n])
      else if (i === 4 && j === 4) r.push([-1n, 0n])
      else if (i === j) r.push(Z1)
      else r.push(Z0)
    }
    rows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function buildBulkBoostZ(axis: number, sign: bigint): Mat5Z {
  const idx = axis + 1
  const rows: Vec5Z[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      if (i === 0 && j === 0) r.push([3n, 0n])
      else if (i === 0 && j === idx) r.push([0n, 2n * sign])
      else if (i === idx && j === 0) r.push([0n, 2n * sign])
      else if (i === idx && j === idx) r.push([3n, 0n])
      else if (i === j) r.push(Z1)
      else r.push(Z0)
    }
    rows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function buildCoxeterTwiceGramZ(): Mat5Z {
  return [
    [[2n, 0n], [-1n, 0n], Z0, Z0, Z0],
    [[-1n, 0n], [2n, 0n], [0n, -1n], Z0, Z0],
    [Z0, [0n, -1n], [2n, 0n], [-1n, 0n], Z0],
    [Z0, Z0, [-1n, 0n], [2n, 0n], [0n, -1n]],
    [Z0, Z0, Z0, [0n, -1n], [2n, 0n]],
  ]
}

function coxeterReflectionZ(g: Mat5Z, n: Vec5Z): Mat5Z {
  const gn = mat5Vec(g, n)
  const id = mat5Id()
  const rows: Vec5Z[] = []
  for (let i = 0; i < 5; i++) {
    const r: Z2[] = []
    for (let j = 0; j < 5; j++) {
      r.push(zSub(id[i]![j]!, zMul(n[i]!, gn[j]!)))
    }
    rows.push([r[0]!, r[1]!, r[2]!, r[3]!, r[4]!])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

// =================================================================================================
// INDEPENDENT TS H^4 LEVI-CIVITA GEODESIC SUBDIVISION, SPIN(4) LIFT & 4x4 JACOBI CURVED DIRAC WALK
// =================================================================================================

type C64 = readonly [number, number]
type Mat4C = readonly [
  readonly [C64, C64, C64, C64],
  readonly [C64, C64, C64, C64],
  readonly [C64, C64, C64, C64],
  readonly [C64, C64, C64, C64],
]

const C0: C64 = [0.0, 0.0]
const C1: C64 = [1.0, 0.0]
const CI: C64 = [0.0, 1.0]

function cAdd(a: C64, b: C64): C64 {
  return [a[0] + b[0], a[1] + b[1]]
}
function cSub(a: C64, b: C64): C64 {
  return [a[0] - b[0], a[1] - b[1]]
}
function cMul(a: C64, b: C64): C64 {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}
function cConj(a: C64): C64 {
  return [a[0], -a[1]]
}
function cAbs(a: C64): number {
  return Math.hypot(a[0], a[1])
}

function m4From(fn: (i: number, j: number) => C64): Mat4C {
  const rows: [C64, C64, C64, C64][] = []
  for (let i = 0; i < 4; i++) {
    rows.push([fn(i, 0), fn(i, 1), fn(i, 2), fn(i, 3)])
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}
function m4Id(): Mat4C {
  return m4From((i, j) => (i === j ? C1 : C0))
}
function m4Add(a: Mat4C, b: Mat4C): Mat4C {
  return m4From((i, j) => cAdd(a[i]![j]!, b[i]![j]!))
}
function m4Sub(a: Mat4C, b: Mat4C): Mat4C {
  return m4From((i, j) => cSub(a[i]![j]!, b[i]![j]!))
}
function m4Scale(a: Mat4C, s: C64): Mat4C {
  return m4From((i, j) => cMul(a[i]![j]!, s))
}
function m4Dag(a: Mat4C): Mat4C {
  return m4From((i, j) => cConj(a[j]![i]!))
}
function m4Mul(a: Mat4C, b: Mat4C): Mat4C {
  return m4From((i, j) => {
    let acc = C0
    for (let k = 0; k < 4; k++) acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
    return acc
  })
}
function m4TraceRe(a: Mat4C): number {
  return a[0][0][0] + a[1][1][0] + a[2][2][0] + a[3][3][0]
}
function m4Frob(a: Mat4C): number {
  let s = 0.0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = a[i]![j]!
      s += x[0] * x[0] + x[1] * x[1]
    }
  }
  return Math.sqrt(s)
}

function buildTsAlphas(): readonly [Mat4C, Mat4C, Mat4C, Mat4C] {
  const s1: readonly [readonly [C64, C64], readonly [C64, C64]] = [
    [C0, C1],
    [C1, C0],
  ]
  const s2: readonly [readonly [C64, C64], readonly [C64, C64]] = [
    [C0, [0.0, -1.0]],
    [CI, C0],
  ]
  const s3: readonly [readonly [C64, C64], readonly [C64, C64]] = [
    [C1, C0],
    [C0, [-1.0, 0.0]],
  ]
  const i2: readonly [readonly [C64, C64], readonly [C64, C64]] = [
    [C1, C0],
    [C0, C1],
  ]
  const kron = (
    a: readonly [readonly [C64, C64], readonly [C64, C64]],
    b: readonly [readonly [C64, C64], readonly [C64, C64]],
  ): Mat4C =>
    m4From((row, col) =>
      cMul(a[Math.floor(row / 2)]![Math.floor(col / 2)]!, b[row % 2]![col % 2]!),
    )
  return [kron(s1, s1), kron(s1, s2), kron(s1, s3), kron(s2, i2)]
}

function jacobiHermitian4x4(h: Mat4C): readonly [readonly [number, number, number, number], number] {
  const a: C64[][] = [
    [...h[0]],
    [...h[1]],
    [...h[2]],
    [...h[3]],
  ]
  const v: C64[][] = [
    [C1, C0, C0, C0],
    [C0, C1, C0, C0],
    [C0, C0, C1, C0],
    [C0, C0, C0, C1],
  ]
  for (let sweep = 0; sweep < 40; sweep++) {
    let maxOff = 0.0
    let p = 0
    let q = 1
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const mag = cAbs(a[i]![j]!)
        if (mag > maxOff) {
          maxOff = mag
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-15) break
    const apq = a[p]![q]!
    const phase: C64 = [apq[0] / maxOff, apq[1] / maxOff]
    const phaseConj = cConj(phase)
    const tau = (a[q]![q]![0] - a[p]![p]![0]) / (2.0 * maxOff)
    const t = tau >= 0.0 ? 1.0 / (tau + Math.hypot(1.0, tau)) : -1.0 / (-tau + Math.hypot(1.0, tau))
    const c = 1.0 / Math.hypot(1.0, t)
    const s = t * c
    const b: C64[][] = a.map((r) => r.slice())
    for (let i = 0; i < 4; i++) {
      const aip = a[i]![p]!
      const aiq = a[i]![q]!
      b[i]![p] = cSub([aip[0] * c, aip[1] * c], cMul(aiq, phaseConj).map((x) => x * s) as unknown as C64)
      b[i]![q] = cAdd(cMul(aip, phase).map((x) => x * s) as unknown as C64, [aiq[0] * c, aiq[1] * c])
    }
    const na: C64[][] = b.map((r) => r.slice())
    for (let j = 0; j < 4; j++) {
      const bpj = b[p]![j]!
      const bqj = b[q]![j]!
      const qPh = cMul(bqj, phase)
      const pPhc = cMul(bpj, phaseConj)
      na[p]![j] = cSub([bpj[0] * c, bpj[1] * c], [qPh[0] * s, qPh[1] * s])
      na[q]![j] = cAdd([pPhc[0] * s, pPhc[1] * s], [bqj[0] * c, bqj[1] * c])
    }
    na[p]![q] = C0
    na[q]![p] = C0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) a[i]![j] = na[i]![j]!
    }
    const nv: C64[][] = v.map((r) => r.slice())
    for (let i = 0; i < 4; i++) {
      const vip = v[i]![p]!
      const viq = v[i]![q]!
      const qPhc = cMul(viq, phaseConj)
      const pPh = cMul(vip, phase)
      nv[i]![p] = cSub([vip[0] * c, vip[1] * c], [qPhc[0] * s, qPhc[1] * s])
      nv[i]![q] = cAdd([pPh[0] * s, pPh[1] * s], [viq[0] * c, viq[1] * c])
    }
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) v[i]![j] = nv[i]![j]!
    }
  }
  const vMat = m4From((i, j) => v[i]![j]!)
  const hv = m4Mul(h, vMat)
  const vLam = m4From((i, j) => {
    const vij = v[i]![j]!
    const lam = a[j]![j]![0]
    return [vij[0] * lam, vij[1] * lam]
  })
  const eigErr = m4Frob(m4Sub(hv, vLam))
  const evals = [a[0]![0]![0], a[1]![1]![0], a[2]![2]![0], a[3]![3]![0]].sort((x, y) => x - y)
  return [[evals[0]!, evals[1]!, evals[2]!, evals[3]!], eigErr]
}

type Vec5F = readonly [number, number, number, number, number]

type TsH4Frame = {
  readonly gF: readonly (readonly number[])[]
  readonly c0: Vec5F
  readonly c2_04: Vec5F
  readonly u0: Vec5F
  readonly u4: Vec5F
  readonly u8: Vec5F
  readonly basis: readonly [Vec5F, Vec5F, Vec5F, Vec5F]
}

function buildTsH4Frame(): TsH4Frame {
  const g2 = buildCoxeterTwiceGramZ()
  const gF = g2.map((r) => r.map((x) => 0.5 * z2ToF64(x)))
  const toF = (v: Vec5Z): Vec5F => [
    z2ToF64(v[0]),
    z2ToF64(v[1]),
    z2ToF64(v[2]),
    z2ToF64(v[3]),
    z2ToF64(v[4]),
  ]
  const c0Z: Vec5Z = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], Z1]
  const n0: Vec5Z = [Z0, Z0, Z0, Z0, Z1]
  const n4: Vec5Z = [Z0, Z0, Z0, [0n, 1n], Z1]
  const n8: Vec5Z = [Z0, Z0, [0n, 1n], [0n, 1n], Z1]
  const f0 = coxeterReflectionZ(g2, n0)
  const f4 = coxeterReflectionZ(g2, n4)
  const f8 = coxeterReflectionZ(g2, n8)
  const c1_0 = mat5Vec(f0, c0Z)
  const c2_04Z = mat5Vec(f4, c1_0)
  const c3_4 = mat5Vec(f4, c0Z)
  const c3_8 = mat5Vec(f8, c0Z)
  assert(vec5MaxDiff(mat5Vec(f0, c2_04Z), c3_4) === 0n, 'TS C_4 closure F_0 F_4 c_0 = F_4 c_0 failed')

  const c0 = toF(c0Z)
  const v1_0 = toF(c1_0)
  const v3_4 = toF(c3_4)
  const v3_8 = toF(c3_8)
  const c2_04 = toF(c2_04Z)
  const invSh0 = 1.0 / (2.0 * Math.SQRT2)
  const makeU = (v: Vec5F): Vec5F => [
    (v[0] - 3.0 * c0[0]) * invSh0,
    (v[1] - 3.0 * c0[1]) * invSh0,
    (v[2] - 3.0 * c0[2]) * invSh0,
    (v[3] - 3.0 * c0[3]) * invSh0,
    (v[4] - 3.0 * c0[4]) * invSh0,
  ]
  const u0 = makeU(v1_0)
  const u4 = makeU(v3_4)
  const u8 = makeU(v3_8)

  const bDot = (u: readonly number[], v: readonly number[]): number => {
    let s = 0.0
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) s += u[i]! * gF[i]![j]! * v[j]!
    }
    return s
  }
  const seeds: readonly Vec5F[] = [
    u0,
    u4,
    u8,
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 1],
  ]
  const basisList: Vec5F[] = []
  for (const s of seeds) {
    const cand = [s[0], s[1], s[2], s[3], s[4]]
    const p0 = bDot(cand, c0)
    for (let i = 0; i < 5; i++) cand[i] = cand[i]! + p0 * c0[i]!
    for (const prev of basisList) {
      const dp = bDot(cand, prev)
      for (let i = 0; i < 5; i++) cand[i] = cand[i]! - dp * prev[i]!
    }
    const n2 = bDot(cand, cand)
    if (n2 > 1e-10) {
      const invN = 1.0 / Math.sqrt(n2)
      basisList.push([
        cand[0]! * invN,
        cand[1]! * invN,
        cand[2]! * invN,
        cand[3]! * invN,
        cand[4]! * invN,
      ])
      if (basisList.length === 4) break
    }
  }
  assert(basisList.length === 4, 'Failed to build 4D tangent basis of T_{c0} H^4')
  return {
    gF,
    c0,
    c2_04,
    u0,
    u4,
    u8,
    basis: [basisList[0]!, basisList[1]!, basisList[2]!, basisList[3]!],
  }
}

function tsH4BForm(frame: TsH4Frame, u: readonly number[], v: readonly number[]): number {
  let s = 0.0
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) s += u[i]! * frame.gF[i]![j]! * v[j]!
  }
  return s
}

function tsH4LcTransport(frame: TsH4Frame, u: Vec5F, v: Vec5F, w: Vec5F): Vec5F {
  const c = -tsH4BForm(frame, u, v)
  const wu = tsH4BForm(frame, w, u)
  const wv = tsH4BForm(frame, w, v)
  const coeff = (wu + wv) / (1.0 + c)
  return [
    w[0] + coeff * (u[0] + v[0]) - 2.0 * wu * v[0],
    w[1] + coeff * (u[1] + v[1]) - 2.0 * wu * v[1],
    w[2] + coeff * (u[2] + v[2]) - 2.0 * wu * v[2],
    w[3] + coeff * (u[3] + v[3]) - 2.0 * wu * v[3],
    w[4] + coeff * (u[4] + v[4]) - 2.0 * wu * v[4],
  ]
}

function tsGeodesicRhombusHolonomy(
  frame: TsH4Frame,
  ua: Vec5F,
  ub: Vec5F,
  kappa: number,
): {
  readonly p11: Vec5F
  readonly rMat: readonly (readonly number[])[]
  readonly theta: number
  readonly jSkew: readonly (readonly number[])[]
} {
  const ch = Math.cosh(kappa)
  const sh = Math.sinh(kappa)
  const p00 = frame.c0
  const p10: Vec5F = [
    ch * p00[0] + sh * ua[0],
    ch * p00[1] + sh * ua[1],
    ch * p00[2] + sh * ua[2],
    ch * p00[3] + sh * ua[3],
    ch * p00[4] + sh * ua[4],
  ]
  const p01: Vec5F = [
    ch * p00[0] + sh * ub[0],
    ch * p00[1] + sh * ub[1],
    ch * p00[2] + sh * ub[2],
    ch * p00[3] + sh * ub[3],
    ch * p00[4] + sh * ub[4],
  ]
  const sum: Vec5F = [
    p10[0] + p01[0],
    p10[1] + p01[1],
    p10[2] + p01[2],
    p10[3] + p01[3],
    p10[4] + p01[4],
  ]
  const mNorm = Math.sqrt(-tsH4BForm(frame, sum, sum))
  const m: Vec5F = [
    sum[0] / mNorm,
    sum[1] / mNorm,
    sum[2] / mNorm,
    sum[3] / mNorm,
    sum[4] / mNorm,
  ]
  const pm = tsH4BForm(frame, p00, m)
  const p11: Vec5F = [
    -p00[0] - 2.0 * pm * m[0],
    -p00[1] - 2.0 * pm * m[1],
    -p00[2] - 2.0 * pm * m[2],
    -p00[3] - 2.0 * pm * m[3],
    -p00[4] - 2.0 * pm * m[4],
  ]
  const rMat = [
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
  ]
  for (let j = 0; j < 4; j++) {
    const w1 = tsH4LcTransport(frame, p00, p10, frame.basis[j]!)
    const w2 = tsH4LcTransport(frame, p10, p11, w1)
    const w3 = tsH4LcTransport(frame, p11, p01, w2)
    const w4 = tsH4LcTransport(frame, p01, p00, w3)
    for (let i = 0; i < 4; i++) {
      rMat[i]![j] = tsH4BForm(frame, frame.basis[i]!, w4)
    }
  }
  const tr = rMat[0]![0]! + rMat[1]![1]! + rMat[2]![2]! + rMat[3]![3]!
  const cosTh = Math.max(-1.0, Math.min(1.0, 0.5 * (tr - 2.0)))
  const theta = Math.acos(cosTh)
  const sinTh = Math.sin(theta)
  const jSkew = [
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
    [0.0, 0.0, 0.0, 0.0],
  ]
  if (sinTh > 1e-15) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        jSkew[i]![j] = (rMat[i]![j]! - rMat[j]![i]!) / (2.0 * sinTh)
      }
    }
  }
  return { p11, rMat, theta, jSkew }
}

function tsSpin4Lift(
  alphas: readonly [Mat4C, Mat4C, Mat4C, Mat4C],
  rMat: readonly (readonly number[])[],
  theta: number,
  jSkew: readonly (readonly number[])[],
): readonly [Mat4C, number] {
  let gen = m4From(() => C0)
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      const jab = jSkew[a]![b]!
      if (Math.abs(jab) > 1e-15) {
        gen = m4Add(gen, m4Scale(m4Mul(alphas[a]!, alphas[b]!), [0.5 * jab, 0.0]))
      }
    }
  }
  const u = m4Add(
    m4Scale(m4Id(), [Math.cos(0.5 * theta), 0.0]),
    m4Scale(gen, [Math.sin(0.5 * theta), 0.0]),
  )
  const uDag = m4Dag(u)
  let coverErr = 0.0
  for (let m = 0; m < 4; m++) {
    const lhs = m4Mul(m4Mul(u, alphas[m]!), uDag)
    let rhs = m4From(() => C0)
    for (let n = 0; n < 4; n++) {
      rhs = m4Add(rhs, m4Scale(alphas[n]!, [rMat[n]![m]!, 0.0]))
    }
    coverErr = Math.max(coverErr, m4Frob(m4Sub(lhs, rhs)))
  }
  return [u, coverErr]
}

function olsLogLogSlope(xs: readonly number[], ys: readonly number[]): number {
  assert(xs.length === ys.length && xs.length >= 2, 'OLS requires >= 2 points')
  const n = xs.length
  let sx = 0.0
  let sy = 0.0
  let sxx = 0.0
  let sxy = 0.0
  for (let i = 0; i < n; i++) {
    const lx = Math.log(xs[i]!)
    const ly = Math.log(ys[i]!)
    sx += lx
    sy += ly
    sxx += lx * lx
    sxy += lx * ly
  }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

// =================================================================================================
// GATE RUNNERS (LLP-G1 .. LLP-G6)
// =================================================================================================

function runGate1(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_one_loop_lorentz_protection
  assert(Math.abs(p1.alpha_qed - ALPHA_QED) < 1e-15, 'alpha_qed mismatch')
  assert(Math.abs(p1.m_ferm - M_FERM) < 1e-15, 'm_ferm mismatch')
  assert(Math.abs(p1.r_wilson - R_WILSON) < 1e-15, 'r_wilson mismatch')
  assert(Math.abs(p1.mu_ir - MU_IR) < 1e-15, 'mu_ir mismatch')

  // Independent TS L = 8 full unfolded conserved-Peierls W(F_4) quadrature + discrete torus Ward.
  const tsIso8 = evalTsOneLoop(8, 1.0, ALPHA_QED, false, true)
  assert(tsIso8.tree_level_speed_mismatch < 1e-14, 'TS W(F_4) tree-level speed mismatch >= 1e-14')
  assert(
    tsIso8.discrete_ward_axis_max_abs !== null && tsIso8.discrete_ward_axis_max_abs < 1e-15,
    'TS W(F_4) discrete axis Ward must be non-null and < 1e-15',
  )
  assert(
    tsIso8.discrete_ward_mixed_err !== null && tsIso8.discrete_ward_mixed_err < 1e-15,
    'TS W(F_4) discrete mixed Ward must be non-null and < 1e-15',
  )
  assert(
    tsIso8.z_psi_offdiag_max !== null && tsIso8.z_psi_offdiag_max < 1e-13,
    'TS W(F_4) Z_psi off-diag must be non-null and < 1e-13',
  )
  assert(Math.abs(tsIso8.z_psi_time_space_split) < 1e-13, 'TS W(F_4) Z_psi split >= 1e-13')
  assert(Math.abs(tsIso8.z_gamma_time_space_split) < 1e-13, 'TS W(F_4) Z_gamma split >= 1e-13')
  assert(tsIso8.abs_delta_c_1loop < 1e-13, 'TS W(F_4) |Delta c| >= 1e-13')

  const tsEven8 = evalTsOneLoop(8, 1.0, ALPHA_QED, true, false)
  assert(tsEven8.n_points === 2048, `Expected 2048 even D_4 points, got ${tsEven8.n_points}`)
  assert(
    tsEven8.discrete_ward_axis_max_abs === null && tsEven8.discrete_ward_mixed_err === null,
    'TS even-D4 skipped discrete Ward must serialize as null',
  )
  assert(
    tsEven8.z_psi_offdiag_max !== null && tsEven8.z_psi_offdiag_max < 1e-13,
    'TS even-D4 off-diag must be non-null and < 1e-13',
  )
  assert(tsEven8.abs_delta_c_1loop < 1e-13, 'TS even-D4 |Delta c| >= 1e-13')
  assert(
    p1.wf4_even_d4_l8.z_psi_offdiag_max !== null && p1.wf4_even_d4_l8.z_psi_offdiag_max < 1e-14,
    'Rust even-D4 L=8 off-diag must be non-null and < 1e-14',
  )
  assert(
    p1.wf4_even_d4_l8.discrete_ward_axis_max_abs === null &&
      p1.wf4_even_d4_l8.discrete_ward_mixed_err === null,
    'Rust even-D4 L=8 skipped discrete Ward must be null',
  )

  const tsHadErr = checkTsHadamardInvariance(8)
  assert(tsHadErr < 1e-14, `TS H_4 Hadamard relative err too large: ${tsHadErr}`)
  assert(p1.wf4_hadamard_l8_max_err < 1e-14, 'Rust H_4 Hadamard relative err >= 1e-14')

  const rIso8 = p1.wf4_isotropic_sweep.find((r) => r.l === 8)
  assert(rIso8 !== undefined, 'Rust wf4_isotropic_sweep missing L = 8')
  const matchDiff = Math.max(
    Math.abs(rIso8.z_psi_00 - tsIso8.z_psi_00),
    Math.abs(rIso8.z_gamma_0 - tsIso8.z_gamma_0),
    Math.abs(rIso8.pi0_max_abs - tsIso8.pi0_max_abs),
    Math.abs(rIso8.pi2_long_max_abs - tsIso8.pi2_long_max_abs),
    Math.abs(rIso8.delta_c_1loop - tsIso8.delta_c_1loop),
  )
  assert(matchDiff < 1e-11, `Rust vs TS L=8 W(F_4) mismatch: ${matchDiff}`)
  assert(
    Math.abs(p1.wf4_even_d4_l8.z_psi_00 - tsEven8.z_psi_00) < 1e-11,
    'Rust vs TS even-D4 L=8 Z_psi mismatch',
  )

  const expectedLs = art.mode === 'full' ? [8, 12, 16, 24, 28] : [8, 12]
  assert(
    p1.wf4_isotropic_sweep.length === expectedLs.length,
    `Expected ${expectedLs.length} W(F_4) L values`,
  )
  let maxRustIsoDc = 0.0
  for (let i = 0; i < expectedLs.length; i++) {
    const row = p1.wf4_isotropic_sweep[i]!
    assert(row.l === expectedLs[i], `Unexpected L=${row.l}`)
    assert(row.tree_level_speed_mismatch < 1e-14, `Rust L=${row.l} tree err >= 1e-14`)
    if (row.l === 8) {
      assert(
        row.z_psi_offdiag_max !== null && row.z_psi_offdiag_max < 1e-14,
        `Rust unfolded L=8 offdiag must be non-null and < 1e-14`,
      )
    } else {
      assert(
        row.z_psi_offdiag_max === null,
        `Rust sign-folded L=${row.l} skipped offdiag must be null`,
      )
    }
    assert(Math.abs(row.z_psi_time_space_split) < 1e-14, `Rust L=${row.l} Z_psi split >= 1e-14`)
    assert(Math.abs(row.z_gamma_time_space_split) < 1e-14, `Rust L=${row.l} Z_gamma split >= 1e-14`)
    assert(row.abs_delta_c_1loop < 1e-14, `Rust L=${row.l} |Delta c| >= 1e-14`)
    if (row.l <= 16) {
      assert(
        row.discrete_ward_axis_max_abs !== null && row.discrete_ward_axis_max_abs < 1e-15,
        `Rust L=${row.l} discrete axis Ward must be non-null and < 1e-15`,
      )
      assert(
        row.discrete_ward_mixed_err !== null && row.discrete_ward_mixed_err < 1e-15,
        `Rust L=${row.l} discrete mixed Ward must be non-null and < 1e-15`,
      )
    } else {
      assert(
        row.discrete_ward_axis_max_abs === null && row.discrete_ward_mixed_err === null,
        `Rust L=${row.l} skipped discrete Ward must be null`,
      )
    }
    maxRustIsoDc = Math.max(maxRustIsoDc, row.abs_delta_c_1loop)
  }

  let l28Msg = 'smoke'
  if (art.mode === 'full') {
    const r28 = p1.wf4_isotropic_sweep.find((r) => r.l === 28)
    assert(r28 !== undefined, 'Rust full mode missing W(F_4) L = 28')
    assert(r28.pi0_max_abs < 1e-15, `W(F_4) L=28 |Pi(0)| = ${r28.pi0_max_abs} >= 1e-15`)
    assert(r28.pi2_long_max_abs < 1e-13, `W(F_4) L=28 |Pi2_long| = ${r28.pi2_long_max_abs} >= 1e-13`)
    assert(r28.pi_electric_sym_err < 1e-13, `W(F_4) L=28 electric sym err >= 1e-13`)
    l28Msg = `L=28 Pi(0)=${r28.pi0_max_abs.toExponential(2)} Pi2_long=${r28.pi2_long_max_abs.toExponential(2)}`
  }

  recordGate(
    'LLP-G1',
    'Tier A/B',
    'Independent TS Conserved-Peierls W(F_4) 1-Loop Isotropy, Exact Ward Identities & H_4 Audit',
    true,
    `TS L=8 |dc|=${tsIso8.abs_delta_c_1loop.toExponential(2)}, discWard=${tsIso8.discrete_ward_axis_max_abs.toExponential(2)}, H_4=${tsHadErr.toExponential(2)}, TS/Rust diff=${matchDiff.toExponential(2)}, Rust max|dc|=${maxRustIsoDc.toExponential(2)}, ${l28Msg}`,
    t0,
  )
}

function runGate2(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_one_loop_lorentz_protection
  const ratios = [0.8, 0.9, 1.1, 1.25] as const
  assert(p1.collins_oh_l8_sweep.length === ratios.length, 'Expected 4 Collins L=8 rows')

  let maxTsRustDiff = 0.0
  let ts125Dc = 0.0
  let ts125Ward = 0.0
  for (let i = 0; i < ratios.length; i++) {
    const ratio = ratios[i]!
    const tsRow = evalTsOneLoop(8, ratio, ALPHA_QED, false, ratio === 1.25)
    const rRow = p1.collins_oh_l8_sweep[i]!
    assert(Math.abs(rRow.a_t - ratio) < 1e-12, `Unexpected Collins a_t=${rRow.a_t}`)
    assert(tsRow.tree_level_speed_mismatch < 1e-14, 'Collins tree-level mismatch >= 1e-14')
    assert(
      tsRow.z_psi_offdiag_max !== null && tsRow.z_psi_offdiag_max < 1e-13,
      'TS Collins Z_psi off-diag must be non-null and < 1e-13',
    )
    assert(
      rRow.z_psi_offdiag_max !== null && rRow.z_psi_offdiag_max < 1e-14,
      'Rust unfolded Collins L=8 Z_psi off-diag must be non-null and < 1e-14',
    )
    assert(tsRow.z_psi_spatial_aniso < 1e-13, 'Collins Z_psi spatial aniso >= 1e-13')
    assert(tsRow.z_gamma_spatial_aniso < 1e-13, 'Collins Z_gamma spatial aniso >= 1e-13')
    assert(tsRow.abs_delta_c_1loop > 1e-4, `Collins a_t=${ratio} |Delta c| <= 1e-4`)
    assert(tsRow.crab_violation_ratio > 1e11, `Collins a_t=${ratio} Crab violation <= 1e11x`)
    // Verify exact Dirac (no 1/2) vs photon (with 1/2) formula in both TS and Rust!
    const expectRustDc = rRow.z_psi_time_space_split - 0.5 * rRow.z_gamma_time_space_split
    assert(Math.abs(rRow.delta_c_1loop - expectRustDc) < 1e-15, 'Rust delta_c formula mismatch')
    assert(
      Math.abs((rRow.c_fermion_1loop - 1.0) - rRow.z_psi_time_space_split) < 1e-15,
      'Rust c_fermion must NOT have factor 1/2',
    )
    assert(
      Math.abs((rRow.c_gauge_1loop - 1.0) - 0.5 * rRow.z_gamma_time_space_split) < 1e-15,
      'Rust c_gauge must have factor 1/2',
    )
    assert(
      rRow.discrete_ward_axis_max_abs !== null && rRow.discrete_ward_axis_max_abs < 1e-15,
      'Rust Collins L=8 discrete axis Ward must be non-null and < 1e-15',
    )
    assert(
      rRow.discrete_ward_mixed_err !== null && rRow.discrete_ward_mixed_err < 1e-15,
      'Rust Collins L=8 discrete mixed Ward must be non-null and < 1e-15',
    )

    const diff = Math.max(
      Math.abs(tsRow.delta_c_1loop - rRow.delta_c_1loop),
      Math.abs(tsRow.z_psi_00 - rRow.z_psi_00),
      Math.abs(tsRow.z_gamma_0 - rRow.z_gamma_0),
      Math.abs(tsRow.z_gamma_s - rRow.z_gamma_s),
    )
    maxTsRustDiff = Math.max(maxTsRustDiff, diff)
    assert(diff < 1e-11, `Collins a_t=${ratio} TS vs Rust diff=${diff}`)
    if (ratio === 1.25) {
      ts125Dc = tsRow.delta_c_1loop
      assert(
        tsRow.discrete_ward_axis_max_abs !== null && tsRow.discrete_ward_mixed_err !== null,
        'TS Collins(1.25) discrete Ward must be non-null',
      )
      ts125Ward = Math.max(tsRow.discrete_ward_axis_max_abs, tsRow.discrete_ward_mixed_err)
      assert(ts125Ward < 1e-15, `TS Collins(1.25) discrete Ward >= 1e-15: ${ts125Ward}`)
      assert(Math.abs(ts125Dc) > 1e-3, `TS Collins(1.25) |dc| <= 1e-3: ${ts125Dc}`)
    } else {
      assert(
        tsRow.discrete_ward_axis_max_abs === null && tsRow.discrete_ward_mixed_err === null,
        `TS Collins(${ratio}) skipped discrete Ward must be null`,
      )
    }
  }

  // Exact linear scaling in alpha = 1/137 -> 2/137.
  const tsDouble = evalTsOneLoop(8, 1.25, 2.0 * ALPHA_QED, false, false)
  const tsAlphaRatio = tsDouble.delta_c_1loop / ts125Dc
  assert(Math.abs(tsAlphaRatio - 2.0) < 1e-13, `TS alpha linearity err: ${tsAlphaRatio}`)
  assert(p1.alpha_linearity_err < 1e-13, `Rust alpha linearity err: ${p1.alpha_linearity_err}`)

  let convMsg = 'smoke'
  if (art.mode === 'full') {
    assert(p1.collins_oh_l12_sweep.length === 4, 'Missing Collins L=12 sweep')
    assert(p1.collins_oh_l16_sweep.length === 4, 'Missing Collins L=16 sweep')
    assert(p1.collins_oh_l28_ref !== null, 'Missing Collins L=28 reference row')
    for (const row12 of p1.collins_oh_l12_sweep) {
      assert(row12.z_psi_offdiag_max === null, 'Collins folded L=12 offdiag must be null')
      assert(
        row12.discrete_ward_axis_max_abs !== null && row12.discrete_ward_axis_max_abs < 1e-15,
        `Collins L=12 a_t=${row12.a_t} discrete axis Ward must be non-null and < 1e-15`,
      )
      assert(
        row12.discrete_ward_mixed_err !== null && row12.discrete_ward_mixed_err < 1e-15,
        `Collins L=12 a_t=${row12.a_t} discrete mixed Ward must be non-null and < 1e-15`,
      )
    }
    for (const row16 of p1.collins_oh_l16_sweep) {
      assert(row16.z_psi_offdiag_max === null, 'Collins folded L=16 offdiag must be null')
      if (Math.abs(row16.a_t - 1.25) < 1e-12) {
        assert(
          row16.discrete_ward_axis_max_abs !== null && row16.discrete_ward_axis_max_abs < 1e-15,
          'Collins L=16 a_t=1.25 discrete axis Ward must be non-null and < 1e-15',
        )
        assert(
          row16.discrete_ward_mixed_err !== null && row16.discrete_ward_mixed_err < 1e-15,
          'Collins L=16 a_t=1.25 discrete mixed Ward must be non-null and < 1e-15',
        )
      } else {
        assert(
          row16.discrete_ward_axis_max_abs === null && row16.discrete_ward_mixed_err === null,
          `Collins L=16 a_t=${row16.a_t} skipped discrete Ward must be null`,
        )
      }
    }
    const r12 = p1.collins_oh_l12_sweep[3]!
    const r16 = p1.collins_oh_l16_sweep[3]!
    const r28 = p1.collins_oh_l28_ref
    assert(r28.z_psi_offdiag_max === null, 'Collins folded L=28 offdiag must be null')
    assert(
      r28.discrete_ward_axis_max_abs === null && r28.discrete_ward_mixed_err === null,
      'Collins L=28 skipped discrete Ward must be null',
    )
    // Sign stability and convergence across L = 8, 12, 16, 28
    assert(r12.delta_c_1loop > 1e-3 && r16.delta_c_1loop > 1e-3 && r28.delta_c_1loop > 1e-3, 'Sign/magnitude drift across L')
    assert(Math.abs(r28.delta_c_1loop - r16.delta_c_1loop) / r28.delta_c_1loop < 0.005, 'L=16->28 not converged to < 0.5%')
    // Continuum Ward identities at L = 28 even under broken O_h foliation!
    assert(r28.pi0_max_abs < 1e-15, `Collins L=28 |Pi(0)| = ${r28.pi0_max_abs} >= 1e-15`)
    assert(r28.pi2_long_max_abs < 1e-13, `Collins L=28 |Pi2_long| = ${r28.pi2_long_max_abs} >= 1e-13`)
    assert(r28.pi_electric_sym_err < 1e-13, `Collins L=28 electric sym err >= 1e-13`)
    assert(r28.crab_violation_ratio > 1e12, `Collins L=28 Crab violation <= 1e12x`)
    convMsg = `L=16->28 dc=${r16.delta_c_1loop.toExponential(3)}->${r28.delta_c_1loop.toExponential(3)} (${r28.crab_violation_ratio.toExponential(2)}x Crab), L=28 Pi(0)=${r28.pi0_max_abs.toExponential(1)} Pi2_long=${r28.pi2_long_max_abs.toExponential(1)}`
  }

  recordGate(
    'LLP-G2',
    'Tier A/B',
    'Independent TS Collins O_h Negative Control, Exact Dirac/Photon Factor & Conserved Ward Audit',
    true,
    `TS L=8 Collins(1.25) dc=${ts125Dc.toExponential(3)}, discWard=${ts125Ward.toExponential(1)}, alpha=${tsAlphaRatio.toFixed(12)}, TS/Rust diff=${maxTsRustDiff.toExponential(2)}, ${convMsg}`,
    t0,
  )
}

function runGate3(art: RustArtifact, frame: TsH4Frame): void {
  const t0 = performance.now()
  const p2 = art.part2_horosphere_and_regge_hierarchy

  // 1. Exact BigInt Z[sqrt(2)] Minkowski horosphere audit
  const eta = buildEta5Z()
  const id = mat5Id()
  const vInf: Vec5Z = [Z1, Z0, Z0, Z0, Z1]
  const c0: Vec5Z = [Z1, Z0, Z0, Z0, Z0]
  assert(zAbsMax(vec5Dot(vInf, mat5Vec(eta, vInf))) === 0n, 'v_inf must be lightlike')

  const t = [buildHoroTZ(0, 1n), buildHoroTZ(1, 1n), buildHoroTZ(2, 1n)] as const
  const tInv = [buildHoroTZ(0, -1n), buildHoroTZ(1, -1n), buildHoroTZ(2, -1n)] as const

  let tsHoroHolAngle = 0.0
  for (let i = 0; i < 3; i++) {
    const ti = t[i]!
    const tii = tInv[i]!
    assert(mat5MaxDiff(mat5Mul(mat5Transpose(ti), mat5Mul(eta, ti)), eta) === 0n, `T_${i} not Lorentz`)
    assert(vec5MaxDiff(mat5Vec(ti, vInf), vInf) === 0n, `T_${i} does not fix v_inf`)
    assert(mat5MaxDiff(mat5Mul(ti, tii), id) === 0n, `T_${i} * T_${i}^-1 != I`)
    assert(mat5MaxDiff(mat5Mul(tii, ti), id) === 0n, `T_${i}^-1 * T_${i} != I`)
    const stepCosh = vec5Dot(mat5Vec(ti, c0), mat5Vec(eta, c0))
    assert(stepCosh[0] === -3n && stepCosh[1] === 0n, `T_${i} cosh step != 3`)
    for (let j = 0; j < 3; j++) {
      const tj = t[j]!
      const tji = tInv[j]!
      assert(mat5MaxDiff(mat5Mul(ti, tj), mat5Mul(tj, ti)) === 0n, `[T_${i}, T_${j}] != 0`)
      const hol = mat5Mul(mat5Mul(mat5Mul(ti, tj), tii), tji)
      assert(mat5MaxDiff(hol, id) === 0n, `Horosphere plaquette (${i},${j}) != I`)
      let trHol = 0.0
      for (let k = 0; k < 5; k++) trHol += z2ToF64(hol[k]![k]!)
      const ang = Math.acos(Math.max(-1.0, Math.min(1.0, 0.5 * (trHol - 3.0))))
      tsHoroHolAngle = Math.max(tsHoroHolAngle, ang)
    }
  }
  assert(tsHoroHolAngle < 1e-15, `TS horosphere holonomy angle >= 1e-15: ${tsHoroHolAngle}`)

  // 2. Exact BigInt Z[sqrt(2)] Coxeter horosphere audit
  const g2 = buildCoxeterTwiceGramZ()
  const vCusp: Vec5Z = [Z0, Z1, [0n, 1n], [0n, 1n], Z1]
  const n0: Vec5Z = [Z0, Z0, Z0, Z0, Z1]
  const n1: Vec5Z = [Z0, [2n, 0n], [0n, 2n], [0n, 2n], Z1]
  const n2: Vec5Z = [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], Z1]
  const n4: Vec5Z = [Z0, Z0, Z0, [0n, 1n], Z1]
  const n5: Vec5Z = [Z0, [2n, 0n], [0n, 2n], [0n, 1n], Z1]
  const n8: Vec5Z = [Z0, Z0, [0n, 1n], [0n, 1n], Z1]
  const n9: Vec5Z = [Z0, [2n, 0n], [0n, 1n], [0n, 1n], Z1]
  const f0 = coxeterReflectionZ(g2, n0)
  const f2 = coxeterReflectionZ(g2, n2)
  const ct = [
    mat5Mul(f0, coxeterReflectionZ(g2, n1)),
    mat5Mul(coxeterReflectionZ(g2, n4), coxeterReflectionZ(g2, n5)),
    mat5Mul(coxeterReflectionZ(g2, n8), coxeterReflectionZ(g2, n9)),
  ] as const
  for (let i = 0; i < 3; i++) {
    const ci = ct[i]!
    assert(mat5MaxDiff(mat5Mul(mat5Transpose(ci), mat5Mul(g2, ci)), g2) === 0n, `Coxeter T_${i} not Lorentz`)
    assert(vec5MaxDiff(mat5Vec(ci, vCusp), vCusp) === 0n, `Coxeter T_${i} does not fix cusp`)
    for (let j = i + 1; j < 3; j++) {
      const cj = ct[j]!
      assert(mat5MaxDiff(mat5Mul(ci, cj), mat5Mul(cj, ci)) === 0n, `Coxeter [T_${i}, T_${j}] != 0`)
    }
  }
  assert(mat5MaxDiff(mat5Mul(f0, f2), mat5Mul(f2, f0)) > 0n, 'Bulk F_0 F_2 must not commute')

  // 3. Exact bulk boost contrast
  const b1 = buildBulkBoostZ(0, 1n)
  const b2 = buildBulkBoostZ(1, 1n)
  assert(mat5MaxDiff(mat5Mul(mat5Transpose(b1), mat5Mul(eta, b1)), eta) === 0n, 'B_1 not Lorentz')
  assert(mat5MaxDiff(mat5Mul(mat5Transpose(b2), mat5Mul(eta, b2)), eta) === 0n, 'B_2 not Lorentz')
  const comm12 = zSub(mat5Mul(b1, b2)[1]![2]!, mat5Mul(b2, b1)[1]![2]!)
  assert(comm12[0] === 8n && comm12[1] === 0n, `Expected [B_1,B_2]_{1,2} = 8, got ${comm12[0]}`)

  // 4. Independent TS H^4 Levi-Civita parallel transport around bare C_4 = (c_0, F_0 c_0, F_4 F_0 c_0, F_4 c_0)!
  const eta0 = Math.log(3.0 + 2.0 * Math.SQRT2)
  const c4Plaq = tsGeodesicRhombusHolonomy(frame, frame.u0, frame.u4, eta0)
  const c4AngleErr = Math.abs(c4Plaq.theta - (2.0 * Math.PI) / 3.0)
  const rustC4Diff = Math.abs(c4Plaq.theta - p2.bulk_hyperbolic_contrast.bulk_c4_so4_angle_rad)
  assert(c4AngleErr < 1e-12, `TS C_4 Levi-Civita angle err vs 2pi/3: ${c4AngleErr}`)
  assert(rustC4Diff < 1e-12, `TS vs Rust C_4 Levi-Civita angle mismatch: ${rustC4Diff}`)

  // Audit Rust JSON exact integer zeros
  const hm = p2.horosphere_minkowski_zsqrt2
  assert(
    hm.max_lorentz_err === 0 &&
      hm.max_cusp_fix_err === 0 &&
      hm.max_inv_err === 0 &&
      hm.max_comm_err === 0 &&
      hm.max_plaquette_holonomy_err === 0 &&
      hm.horo_orbit_125_max_err === 0,
    'Rust Minkowski horosphere integer audit had nonzero error',
  )
  assert(
    Math.abs(hm.horo_holonomy_angle_rad) < 1e-15 &&
      Math.abs(hm.horo_holonomy_angle_rad - tsHoroHolAngle) < 1e-15,
    `Rust horo_holonomy_angle_rad mismatch: ${hm.horo_holonomy_angle_rad}`,
  )
  const hc = p2.horosphere_coxeter_zsqrt2
  assert(
    hc.max_lorentz_err === 0 && hc.max_cusp_fix_err === 0 && hc.max_comm_err === 0,
    'Rust Coxeter horosphere integer audit had nonzero error',
  )
  assert(p2.bulk_hyperbolic_contrast.bulk_comm_entry_12 === 8, 'Rust bulk_comm_entry_12 != 8')

  recordGate(
    'LLP-G3',
    'Tier A',
    'Independent TS BigInt Z[sqrt(2)] Horosphere Flatness + Independent H^4 C_4 Levi-Civita Holonomy',
    true,
    `Minkowski & Coxeter BigInt err=0n (comm=0, hol=I_5), bulk [B_1,B_2]_{1,2}=8n, independent TS H^4 C_4 angle=${c4Plaq.theta.toFixed(9)} rad (err vs 2pi/3=${c4AngleErr.toExponential(1)}, vs Rust=${rustC4Diff.toExponential(1)})`,
    t0,
  )
}

function runGate4(art: RustArtifact, frame: TsH4Frame): void {
  const t0 = performance.now()
  const p2 = art.part2_horosphere_and_regge_hierarchy
  const p3 = art.part3_astrophysical_bounds
  const rows = p2.regge_subdivision_sweep
  const expectedNs = [1, 2, 4, 8, 16, 32] as const
  assert(rows.length === expectedNs.length, `Expected 6 Regge rows, got ${rows.length}`)

  const eta0 = Math.log(3.0 + 2.0 * Math.SQRT2)
  const sqrt3 = Math.sqrt(3.0)
  const alphas = buildTsAlphas()
  const id4 = m4Id()
  const invSq2 = Math.SQRT1_2
  const kSlashHat = m4Add(m4Scale(alphas[0], [invSq2, 0.0]), m4Scale(alphas[1], [invSq2, 0.0]))
  const hFlat = m4Scale(kSlashHat, [K_PROBE_CURVED, 0.0])

  let maxTsRustDiff = 0.0
  let maxCoverErr = 0.0
  const tsAngles: number[] = []
  const tsComms: number[] = []
  const tsDefects: number[] = []

  for (let i = 0; i < expectedNs.length; i++) {
    const nSteps = expectedNs[i]!
    const r = rows[i]!
    assert(r.n_steps === nSteps, `Expected N=${nSteps}, got ${r.n_steps}`)
    const kappa = eta0 / nSteps

    // Independent TS H^4 geodesic rhombus subdivision for BOTH (F_0, F_4) and (F_4, F_8)
    const pl01 = tsGeodesicRhombusHolonomy(frame, frame.u0, frame.u4, kappa)
    const pl12 = tsGeodesicRhombusHolonomy(frame, frame.u4, frame.u8, kappa)
    if (nSteps === 1) {
      let vErr = 0.0
      for (let k = 0; k < 5; k++) vErr = Math.max(vErr, Math.abs(pl01.p11[k]! - frame.c2_04[k]!))
      assert(vErr < 1e-13, `TS N=1 vertex closure err vs F_4 F_0 c_0: ${vErr}`)
      assert(p2.n1_c4_vertex_match_err < 1e-13, 'Rust N=1 vertex closure err >= 1e-13')
    }
    const thExact = 4.0 * (Math.PI / 3.0 - Math.atan(sqrt3 / Math.cosh(kappa)))
    assert(Math.abs(pl01.theta - thExact) < 1e-12, `TS Gauss-Bonnet mismatch at N=${nSteps}`)

    const [u01, cov01] = tsSpin4Lift(alphas, pl01.rMat, pl01.theta, pl01.jSkew)
    const [u12, cov12] = tsSpin4Lift(alphas, pl12.rMat, pl12.theta, pl12.jSkew)
    maxCoverErr = Math.max(maxCoverErr, cov01, cov12)
    assert(cov01 < 1e-13 && cov12 < 1e-13, `TS Spin(4) cover err >= 1e-13 at N=${nSteps}`)

    const trDef = 1.0 - Math.max(-1.0, Math.min(1.0, m4TraceRe(u01) / 4.0))
    const commFrob = m4Frob(m4Sub(m4Mul(u01, u12), m4Mul(u12, u01)))
    assert(commFrob > 0.0, `Non-Abelian [U01, U12] vanished at N=${nSteps}`)

    // Independent TS unitary curved covariant Dirac walk inside curved (0, 1) plane
    const halfPh = 0.5 * kappa * K_PROBE_CURVED
    const halfStep = m4Add(
      m4Scale(id4, [Math.cos(halfPh), 0.0]),
      m4Scale(kSlashHat, [0.0, -Math.sin(halfPh)]),
    )
    const wCurv = m4Mul(m4Mul(halfStep, u01), halfStep)
    const walkUnitErr = m4Frob(m4Sub(m4Mul(m4Dag(wCurv), wCurv), id4))
    assert(walkUnitErr < 1e-13, `TS Dirac walk unitarity err >= 1e-13 at N=${nSteps}`)

    const hSin = m4Scale(m4Sub(wCurv, m4Dag(wCurv)), [0.0, 0.5 / kappa])
    const noncommFrob = m4Frob(m4Sub(m4Mul(hSin, hFlat), m4Mul(hFlat, hSin)))
    assert(noncommFrob > 0.01, `H_sin must NOT commute with H_flat at N=${nSteps}`)
    const [evals, eigErr] = jacobiHermitian4x4(hSin)
    assert(eigErr < 1e-13, `TS Jacobi eigenpair err >= 1e-13 at N=${nSteps}`)

    const cosE = Math.max(-1.0, Math.min(1.0, m4TraceRe(wCurv) / 4.0))
    const sinE = Math.max(0.0, Math.min(1.0, kappa * 0.5 * (Math.abs(evals[2]) + Math.abs(evals[3]))))
    const eCurv = Math.atan2(sinE, cosE) / kappa
    const cEffSq = (eCurv * eCurv) / (K_PROBE_CURVED * K_PROBE_CURVED)
    const defect = Math.abs(cEffSq - 1.0)

    // Flat {4,3,4} horosphere control (U01 = I_4)
    const wFlat = m4Mul(halfStep, halfStep)
    const hSinF = m4Scale(m4Sub(wFlat, m4Dag(wFlat)), [0.0, 0.5 / kappa])
    const [evalsF] = jacobiHermitian4x4(hSinF)
    const cosEF = Math.max(-1.0, Math.min(1.0, m4TraceRe(wFlat) / 4.0))
    const sinEF = Math.max(0.0, Math.min(1.0, kappa * 0.5 * (Math.abs(evalsF[2]) + Math.abs(evalsF[3]))))
    const eFlat = Math.atan2(sinEF, cosEF) / kappa
    const flatErr = Math.abs((eFlat * eFlat) / (K_PROBE_CURVED * K_PROBE_CURVED) - 1.0)
    assert(flatErr < 1e-14, `TS flat horosphere control err >= 1e-14 at N=${nSteps}`)

    // Tight zero-slack analytic bounds
    const angBnd = (0.5 * sqrt3 * eta0 * eta0) / (nSteps * nSteps)
    const trBnd = (3.0 * eta0 ** 4) / (32.0 * nSteps ** 4)
    const defBnd = (3.0 * eta0 * eta0) / (16.0 * K_PROBE_CURVED * K_PROBE_CURVED * nSteps * nSteps)
    assert(pl01.theta <= angBnd + 1e-15, `Angle bound violated at N=${nSteps}`)
    assert(trDef <= trBnd + 1e-15, `Trace defect bound violated at N=${nSteps}`)
    assert(defect <= defBnd + 1e-12, `Dirac defect bound violated at N=${nSteps}`)

    // Exact TS vs Rust agreement (< 1e-11) on every single observable!
    const diff = Math.max(
      Math.abs(pl01.theta - r.plaquette_holonomy_angle_rad),
      Math.abs(trDef - r.plaquette_trace_defect),
      Math.abs(commFrob - r.spin_commutator_frob),
      Math.abs(noncommFrob - r.dirac_noncomm_frob),
      Math.abs(cEffSq - r.c_eff_sq),
      Math.abs(defect - r.abs_c_eff_sq_minus_1),
    )
    maxTsRustDiff = Math.max(maxTsRustDiff, diff)
    assert(diff < 1e-11, `TS vs Rust Regge mismatch at N=${nSteps}: ${diff}`)

    tsAngles.push(pl01.theta)
    tsComms.push(commFrob)
    tsDefects.push(defect)
  }

  // Tightness check at N = 32 (zero artificial 2x slack!)
  const lastRow = rows[5]!
  const tightRatio = lastRow.abs_c_eff_sq_minus_1 / lastRow.c_eff_sq_analytic_bound
  assert(tightRatio > 0.998 && tightRatio <= 1.0 + 1e-12, `Tightness ratio at N=32 out of range: ${tightRatio}`)

  const tailN = [4, 8, 16, 32]
  const slopeAng = olsLogLogSlope(tailN, tsAngles.slice(2))
  const slopeComm = olsLogLogSlope(tailN, tsComms.slice(2))
  const slopeDef = olsLogLogSlope(tailN, tsDefects.slice(2))
  assert(Math.abs(slopeAng + 2.0) < 0.05, `Angle slope != -2: ${slopeAng}`)
  assert(Math.abs(slopeComm + 4.0) < 0.05, `Spin commutator slope != -4: ${slopeComm}`)
  assert(Math.abs(slopeDef + 2.0) < 0.05, `Dirac defect slope != -2: ${slopeDef}`)
  assert(Math.abs(slopeAng - p2.slope_plaquette_angle_vs_n) < 1e-10, 'Rust angle slope mismatch')
  assert(Math.abs(slopeComm - p2.slope_spin_commutator_vs_n) < 1e-10, 'Rust comm slope mismatch')
  assert(Math.abs(slopeDef - p2.slope_c_eff_sq_defect_vs_n) < 1e-10, 'Rust Dirac slope mismatch')
  assert(p2.n_required_for_1e_15 < 25_000_000, `n_required_for_1e_15 >= 2.5e7: ${p2.n_required_for_1e_15}`)

  // Part 3 astrophysical bounds independent check
  const ePl = 1.22089e19
  const crabWf4 = (1e5 / ePl) ** 2
  const fermiWf4 = (31.0 / ePl) ** 2 * 6.69e17
  const lhaasoDt2 = (18000.0 / ePl) ** 2 * 7.71e16
  const lhaasoDt4 = (18000.0 / ePl) ** 4 * 8.97e16
  assert(Math.abs(p3.crab_nebula.wf4_model_dc - crabWf4) < 1e-40, 'Crab W(F_4) formula mismatch')
  assert(p3.crab_nebula.wf4_model_dc < 1e-27 && p3.crab_nebula.wf4_margin_factor > 1e13, 'Crab W(F_4) margin failed')
  assert(p3.crab_nebula.collins_lattice_violation_factor > 1e12, 'Crab Collins lattice violation <= 1e12x')
  assert(Math.abs(p3.fermi_lat_grb090510.wf4_dt2_s - fermiWf4) < 1e-30, 'Fermi W(F_4) formula mismatch')
  assert(p3.fermi_lat_grb090510.wf4_dt2_s < 1e-17, 'Fermi W(F_4) delay >= 1e-17 s')
  assert(p3.lhaaso_grb221009a.wf4_eqg2_ratio > 2e8, 'LHAASO E_Pl/E_QG2 <= 2e8')
  assert(Math.abs(p3.lhaaso_grb221009a.wf4_dt2_s - lhaasoDt2) < 1e-25, 'LHAASO dt2 mismatch')
  assert(Math.abs(p3.lhaaso_grb221009a.wf4_dt4_aniso_s - lhaasoDt4) < 1e-55, 'LHAASO dt4 mismatch')

  recordGate(
    'LLP-G4',
    'Tier A/B',
    'Independent TS H^4 Geodesic Subdivision, Spin(4) Commutator, Curved Dirac Jacobi & Astro Audit',
    true,
    `slopes=(ang=${slopeAng.toFixed(3)}, comm=${slopeComm.toFixed(3)}, dirac=${slopeDef.toFixed(3)}), TS/Rust diff=${maxTsRustDiff.toExponential(2)}, coverErr=${maxCoverErr.toExponential(1)}, N=32 def/bnd=${tightRatio.toFixed(4)}, N_req=${p2.n_required_for_1e_15} (<2.5e7)`,
    t0,
  )
}

function runGate5(rustJsonPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)

  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustSrc = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoSrc = readFileSync(CARGO_TOML_PATH, 'utf8')
  const jsonSrc = readFileSync(rustJsonPath, 'utf8')
  const tsSrc = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const expectedTheorems = [
    'thm_llp_wf4_one_loop_kinetic_isotropy',
    'thm_llp_collins_oh_foliation_liv_negative_control',
    'thm_llp_horosphere_zero_intrinsic_curvature',
    'thm_llp_regge_subdivision_curvature_suppression',
    'thm_llp_astrophysical_crab_lhaaso_fermi_bounds',
    'thm_llp_tier_c_all_loop_and_bare_bulk_boundary',
  ] as const

  const publicTheorems: string[] = []
  for (const line of leanSrc.split('\n')) {
    const m = /^theorem\s+([A-Za-z0-9_]+)\b/.exec(line.trim())
    if (m) {
      publicTheorems.push(m[1]!)
    }
  }
  assert(
    publicTheorems.length === expectedTheorems.length,
    `Expected exactly 6 public headline theorems in Lean, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (let i = 0; i < expectedTheorems.length; i++) {
    assert(
      publicTheorems[i] === expectedTheorems[i],
      `Headline theorem #${i + 1} mismatch: expected ${expectedTheorems[i]}, got ${publicTheorems[i]}`,
    )
    assert(/^[A-Za-z0-9_]+$/.test(publicTheorems[i]!), `Non-ASCII theorem name: ${publicTheorems[i]}`)
  }

  for (const reqSym of [
    'def llpTensorWF4Cov',
    'def llpPolMomentWF4Cov',
    'def llpFermionSpeedShift',
    'noncomputable def llpPhotonSpeedShift',
    'noncomputable def llpRhombusTheta',
    'noncomputable def llpLichnerowiczCSqDefect',
  ]) {
    assert(leanSrc.includes(reqSym), `Lean module missing required upgraded definition: ${reqSym}`)
  }

  for (const imp of [
    'public import Vibe.Base.D4Roots',
    'public import Vibe.Base.LinearAlgebra',
    'public import Vibe.Base.MathlibBridges',
    'public import Vibe.Base.RealAnalysis',
    'public import Vibe.CoxeterTransport',
    'public import Vibe.CuspGrowth',
  ]) {
    assert(leanSrc.includes(imp), `Lean module missing reuse import: ${imp}`)
  }

  // Strip comments before checking forbidden Lean constructs.
  const leanNoBlock = leanSrc.replace(/\/-[\s\S]*?-\//g, '')
  const leanCodeOnly = leanNoBlock
    .split('\n')
    .map((ln) => ln.replace(/--.*$/, ''))
    .join('\n')

  for (const forbidden of [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\bopen\s+Classical\b/,
    /\bif_pos\b/,
    /\bif_neg\b/,
  ]) {
    assert(!forbidden.test(leanCodeOnly), `Forbidden Lean construct found: ${forbidden}`)
  }

  // Zero-dependency Cargo.toml check.
  const depSection = /\[dependencies\]([\s\S]*?)(\n\[|$)/.exec(cargoSrc)
  assert(depSection !== null, 'Cargo.toml missing [dependencies] section')
  const depLines = depSection[1]!
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('#'))
  assert(depLines.length === 0, `Cargo.toml [dependencies] must be empty, found: ${depLines.join(', ')}`)

  // Zero-PRNG Rust check.
  for (const prngPat of [/\brand\b/, /\bxorshift\b/i, /\bpcg\b/i, /\bChaCha\b/i, /\bStdRng\b/]) {
    assert(!prngPat.test(rustSrc), `Forbidden PRNG token in Rust source: ${prngPat}`)
  }

  // Open-source / timeless hygiene scan across all 5 owned files.
  const hygieneTargets: readonly (readonly [string, string])[] = [
    ['Lean', leanSrc],
    ['Rust', rustSrc],
    ['Cargo.toml', cargoSrc],
    ['results-full.json', jsonSrc],
    ['TS verifier', tsSrc],
  ]
  const forbiddenHygiene: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['internal-id', new RegExp('V' + 'R-\\d+')],
    ['host-alias', new RegExp('\\bM' + '3\\b')],
    ['host-mb', new RegExp('Mac' + 'Book')],
    ['host-mini', new RegExp('mac-' + 'mini')],
    ['dot-local', new RegExp('\\.lo' + 'cal\\b')],
    ['abs-home-path', new RegExp('/Us' + 'ers/')],
    ['internal-note', new RegExp('note/' + 'project')],
    ['host-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['host-dev', new RegExp('\\blap' + 'top\\b', 'i')],
    ['wt-path', new RegExp('\\.work' + 'tree/')],
    ['internal-crew', new RegExp('base/' + 'crew/')],
    ['cwd-call', new RegExp('process\\.' + 'cwd\\(')],
    ['rng-call', new RegExp('Math\\.' + 'random\\(')],
    ['temp-frontier', new RegExp('\\bfront' + 'ier\\d+', 'i')],
    ['temp-phase', new RegExp('\\bPhase\\s+1\\d\\b')],
    ['temp-track', new RegExp('\\bTrack\\s+1\\d', 'i')],
    ['temp-wp', new RegExp('\\bWP-' + '\\d+\\b')],
    ['caps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  for (const [label, body] of hygieneTargets) {
    for (const [name, pat] of forbiddenHygiene) {
      assert(!pat.test(body), `Hygiene leak (${name}) in ${label}`)
    }
  }

  recordGate(
    'LLP-G5',
    'Tier A',
    'Static Lean 4 Module Audit (6 Pure-ASCII Theorems), Zero-Dep/Zero-PRNG Rust & Hygiene Scan',
    true,
    '6/6 thm_llp_* theorems + 6 reuse imports + upgraded W(B_4)/rhombus defs verified, 0 forbidden Lean constructs, 0 Cargo deps, 0 PRNG tokens, 0 hygiene leaks across 5 files',
    t0,
  )
}

function runGate6(art: RustArtifact): void {
  const t0 = performance.now()
  const tc = art.tier_c_boundary

  // Verify S_01^T eta_4 S_01 != eta_4 explicitly in TS.
  const eta4 = [
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ] as const
  const s01 = [
    [0, 1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ] as const
  let prod00 = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      prod00 += s01[a]![0]! * eta4[a]![b]! * s01[b]![0]!
    }
  }
  const eta00: number = eta4[0][0]
  assert(prod00 === 1 && prod00 !== eta00, `Expected (S_01^T eta_4 S_01)_{0,0} = +1 != -1`)

  const eta0 = Math.log(3.0 + 2.0 * Math.SQRT2)
  assert(eta0 > 1.7 && eta0 < 1.78, `Bare eta_0 out of sharp bracket: ${eta0}`)
  assert(Math.abs(tc.bare_eta0 - eta0) < 1e-13, 'Rust tier_c bare_eta0 mismatch')
  assert(tc.bare_curvature_radius_over_a < 10.0 / 17.0, 'Bare R_H/a must be < 10/17')
  assert(tc.bare_n1_c_eff_sq_defect > 1.0, 'Bare N=1 curved Dirac defect must be > 1.0')
  assert(tc.all_loop_lorentzian_open === true, 'all_loop_lorentzian_open must be true')
  assert(tc.bare_n1_bulk_curvature_open === true, 'bare_n1_bulk_curvature_open must be true')
  assert(456.0 / (1.0 + 24.0 + 456.0) > 17.0 / 18.0, 'Ball shell boundary dominance failed')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.resourceUsage().maxRSS * 1024
  assert(wallMs < MAX_WALL_MS, `Verifier runtime exceeded budget: ${wallMs.toFixed(1)} ms`)
  assert(
    rssBytes < MAX_RSS_BYTES,
    `Peak RSS exceeded budget: ${(rssBytes / (1024 * 1024)).toFixed(1)} MB`,
  )

  recordGate(
    'LLP-G6',
    'Tier C',
    'All-Loop Lorentzian & Bare N=1 Bulk Curvature Boundary + Runtime/RSS Budgets',
    true,
    `S_01^T eta_4 S_01 (0,0)=+1!=-1, bare eta_0=${eta0.toFixed(6)} (>1.7), R_H/a=${tc.bare_curvature_radius_over_a.toFixed(6)} (<10/17), N=1 defect=${tc.bare_n1_c_eff_sq_defect.toFixed(4)} (>1.0), wall=${wallMs.toFixed(0)} ms (<5000 ms), peak RSS=${(rssBytes / (1024 * 1024)).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

function main(): void {
  const opts = parseCli()
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Rust artifact not found: ${opts.rustJsonPath}`,
  )
  const art = JSON.parse(readFileSync(opts.rustJsonPath, 'utf8')) as RustArtifact
  assert(art.engine === 'loop-lorentz-curvature-rust', `Unexpected engine: ${art.engine}`)
  assert(art.deterministic === true, 'Rust artifact must be deterministic')
  if (!opts.allowSmoke) {
    assert(art.mode === 'full', `Expected mode=full artifact (got ${art.mode}); pass --allow-smoke to permit smoke`)
  }

  const frame = buildTsH4Frame()

  runGate1(art)
  runGate2(art)
  runGate3(art, frame)
  runGate4(art, frame)
  runGate5(opts.rustJsonPath)
  runGate6(art)

  const passed = GATES.filter((g) => g.passed).length
  assert(passed === 6 && GATES.length === 6, `Expected 6/6 gates passed, got ${passed}/${GATES.length}`)

  const totalMs = performance.now() - START_MS
  const rssMb = Number((process.resourceUsage().maxRSS / 1024).toFixed(2))
  const heapMb = Number((process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2))
  console.log(
    `\nSUMMARY: ${passed}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (loop-lorentz-curvature / mode=${art.mode}).`,
  )
  console.log(
    `${METRICS_PREFIX}${JSON.stringify({
      rssMb,
      heapMb,
      ms: Number(totalMs.toFixed(2)),
      suite: 'loop-lorentz-curvature',
      mode: art.mode,
      gatesPassed: passed,
      gatesTotal: GATES.length,
    })}`,
  )
}

main()
