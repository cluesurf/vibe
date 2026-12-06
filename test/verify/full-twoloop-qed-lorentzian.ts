// =================================================================================================
// COMPLETE TWO-LOOP D_4* LATTICE QED, OSTERWALDER-SCHRADER WICK POSITIVITY, AND DISCRETE
// HYPERBOLIC RG EPOCH SCALING VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2.5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - FTQ-G1: Independent TS recomputation on L = 4 of all four 2-loop fermion self-energy
//             topologies (VP, rainbow, crossed, sunset, and full sum) folded only over spatial
//             O_h x {+/-1}_0 for W(F_4) (a_t = 1.0), Collins O_h (a_t = 1.25), and 2*alpha
//             (a_t = 1.25): matches Rust JSON (< 1e-11), verifies |split| < 1e-16 on every
//             topology for W(F_4) (L = 4 and L = 6) vs nonzero Collins O_h and exact 4.000000x
//             alpha^2 scaling across every 2-loop fermion topology.
//   - FTQ-G2: Independent TS recomputation on L = 4 of BOTH (a) unprojected 2-loop photon vacuum
//             polarization Ward-Takahashi cancellation (Pi^(2)_SE, Pi^(2)_vertex, Pi^(2)_contact,
//             and full sum, zero nearest-neighbor projection) across q_0, q_1, and mixed q_{01},
//             AND (b) exact unprojected DiracJet2 1-loop and 2-loop photon kinetic moments
//             (Z_{gamma,E}, ze_t, ze_s, Z_{gamma,B}, c0, longitudinal) for W(F_4) and Collins O_h
//             matching Rust JSON (< 1e-12), plus L = 4 -> L = 6 -> L = 8 exponential aliasing
//             decay audit down to photon_pi2_long_over_ze_ratio < 0.05 at L = 8, exact O(alpha^2)
//             (1-loop)^2 cross-term algebra, |delta_c_2loop_full_total| < 1e-16 for W(F_4) vs
//             > 10^9 x Crab for Collins O_h (with opposite signs at a_t = 1.25 vs 0.80), and exact
//             4.000000x alpha^2 scaling across all photon and combined observables.
//   - FTQ-G3: Independent TS verification of 4D D_4 Euclidean propagator Fourier integrals on BOTH
//             IR single-step (b_p > 0) and UV two-step sublattice (b_p < 0) domains, spatially
//             smeared actual D_4 3x3 uniform / 3x3 non-uniform / 5x5 IR / 3x3 UV even two-step OS
//             reflection Gram matrices (Sylvester minors, Cholesky, Jacobi eigenvalues), continuum
//             Kallen-Lehmann Simpson quadrature, Wick continuation, subluminal group velocity,
//             W(F_4) dim-8 Crab clearance (> 41 decades), and both negative controls (Pais-Uhlenbeck
//             ghost + wrong-sign c_4 < 0 tachyon pole, and Collins O_h Lorentzian light-cone
//             splitting), matching Rust JSON (< 1e-12).
//   - FTQ-G4: Independent TS exact BigInt Z[sqrt(2)] verification of O^+(4,1; Z[sqrt(2)]) boost
//             S_h, Pell tower k = 0..10, exact BigInt inequality lambda^79 < 10^61 < lambda^80,
//             1.76 < ln(3 + 2 sqrt(2)) < 1.77, RG semigroup law, k = 10 defect < 1e-15, k = 34
//             (~60 e-folds), and k = 80 (141.02 e-folds, 10^61.24), matching Rust JSON (< 1e-12).
//   - FTQ-G5: Strict Option -> null serialization audit (smoke skipped rows and optional fields,
//             k > 10 Pell integer fields strictly null, never 0.0) and honest Tier-C boundary audit.
//   - FTQ-G6: Static audit of code/proof/Vibe/FullTwoLoopQEDAndLorentzianWickProtection.lean
//             (exact 6 pure-ASCII thm_ftq_* theorems, 0 exported helpers, required imports and
//             definitions including HasDerivAt and symmetric witness matrices, 0 forbidden Lean
//             constructs), zero-dep Cargo.toml, zero-PRNG Rust scan, 22-pattern hygiene + fail-closed
//             prose-semicolon scan across all 5 owned files, plus runtime (< 2500 ms) and peak RSS
//             (< 256 MB) budgets.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/full-twoloop-qed-lorentzian-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/FullTwoLoopQEDAndLorentzianWickProtection.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/full-twoloop-qed-lorentzian-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/full-twoloop-qed-lorentzian-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 2500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

const ALPHA_QED = 1.0 / 137.0
const M_FERM = 6.0
const R_WILSON = 1.0
const MU_IR = 1.0
const M_PL_GEV = 1.22089e19
const CRAB_LIMIT = 1e-15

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

const ROOT_C0 = new Int32Array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2])
const ROOT_C1 = new Int32Array([1, 1, 2, 2, 3, 3, 2, 2, 3, 3, 3, 3])
const ROOT_S1 = new Float64Array([1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1])

const D4_AXIS_ROOTS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [0, 1.0],
    [1, 1.0],
    [2, 1.0],
    [3, 1.0],
    [4, 1.0],
    [5, 1.0],
  ],
  [
    [0, 1.0],
    [1, -1.0],
    [6, 1.0],
    [7, 1.0],
    [8, 1.0],
    [9, 1.0],
  ],
  [
    [2, 1.0],
    [3, -1.0],
    [6, 1.0],
    [7, -1.0],
    [10, 1.0],
    [11, 1.0],
  ],
  [
    [4, 1.0],
    [5, -1.0],
    [8, 1.0],
    [9, -1.0],
    [10, 1.0],
    [11, -1.0],
  ],
]

const PAIR_01: readonly [readonly [number, number], readonly [number, number]] = [[0, 1.0], [1, -1.0]]
const PAIR_02: readonly [readonly [number, number], readonly [number, number]] = [[2, 1.0], [3, -1.0]]
const PAIR_03: readonly [readonly [number, number], readonly [number, number]] = [[4, 1.0], [5, -1.0]]
const PAIR_12: readonly [readonly [number, number], readonly [number, number]] = [[6, 1.0], [7, -1.0]]
const PAIR_13: readonly [readonly [number, number], readonly [number, number]] = [[8, 1.0], [9, -1.0]]
const PAIR_23: readonly [readonly [number, number], readonly [number, number]] = [[10, 1.0], [11, -1.0]]

function d4PairRoots(a: number, b: number): readonly [readonly [number, number], readonly [number, number]] {
  const lo = a < b ? a : b
  const hi = a < b ? b : a
  if (lo === 0 && hi === 1) return PAIR_01
  if (lo === 0 && hi === 2) return PAIR_02
  if (lo === 0 && hi === 3) return PAIR_03
  if (lo === 1 && hi === 2) return PAIR_12
  if (lo === 1 && hi === 3) return PAIR_13
  if (lo === 2 && hi === 3) return PAIR_23
  throw new Error(`d4PairRoots requires distinct axes, got (${a}, ${b})`)
}

type FermionShiftJson = {
  readonly z00: number
  readonly zss: number
  readonly split: number
}

type PhotonShiftJson = {
  readonly ze: number
  readonly ze_t: number
  readonly ze_s: number
  readonly abs_ze_t_minus_ze_s: number
  readonly zb: number
  readonly split: number
}

type PhotonWardJson = {
  readonly se_max_abs: number
  readonly vertex_max_abs: number
  readonly contact_max_abs: number
  readonly se_plus_vertex_max_abs: number
  readonly full_sum_max_abs: number
  readonly cancellation_orders_log10: number
}

type PhotonOnlyRowJson = {
  readonly l: number
  readonly a_t: number
  readonly a_s: number
  readonly alpha: number
  readonly photon_1loop: PhotonShiftJson
  readonly photon_2loop_se: PhotonShiftJson
  readonly photon_2loop_vertex: PhotonShiftJson
  readonly photon_2loop_contact: PhotonShiftJson
  readonly photon_2loop_full: PhotonShiftJson
  readonly photon_pi1_c0_max: number
  readonly photon_pi2_c0_max: number
  readonly photon_pi2_long_max: number
  readonly photon_pi2_long_over_ze_ratio: number
}

type TwoLoopRowJson = {
  readonly l: number
  readonly a_t: number
  readonly a_s: number
  readonly alpha: number
  readonly tree_level_speed_mismatch: number
  readonly pi1_zero_max_abs: number
  readonly pi1_ward_all_k_max_abs: number
  readonly fermion_1loop: FermionShiftJson
  readonly fermion_2loop_vp: FermionShiftJson
  readonly fermion_2loop_rainbow: FermionShiftJson
  readonly fermion_2loop_crossed: FermionShiftJson
  readonly fermion_2loop_sunset: FermionShiftJson
  readonly fermion_2loop_full: FermionShiftJson
  readonly fermion_orbit_covariance_err: number | null
  readonly fermion_offdiag_parity_max: number | null
  readonly photon_1loop: PhotonShiftJson
  readonly photon_2loop_se: PhotonShiftJson
  readonly photon_2loop_vertex: PhotonShiftJson
  readonly photon_2loop_contact: PhotonShiftJson
  readonly photon_2loop_full: PhotonShiftJson
  readonly photon_pi1_c0_max: number
  readonly photon_pi2_c0_max: number
  readonly photon_pi2_long_max: number
  readonly photon_pi2_long_over_ze_ratio: number
  readonly photon_2loop_ward: PhotonWardJson | null
  readonly delta_c_1loop: number
  readonly abs_delta_c_1loop: number
  readonly delta_c_2loop_full_1pi: number
  readonly abs_delta_c_2loop_full_1pi: number
  readonly delta_c_2loop_cross_term: number
  readonly delta_c_2loop_full_total: number
  readonly abs_delta_c_2loop_full_total: number
}

type EpochRowJson = {
  readonly k: number
  readonly pell_a: number | null
  readonly pell_b: number | null
  readonly pell_norm: number | null
  readonly n_scale: number
  readonly log10_n_scale: number
  readonly n_efolds: number
  readonly lichnerowicz_defect: number
}

type RustArtifact = {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly runtime_ms: number
  readonly epistemic_scope: {
    readonly tier_b_complete_two_loop_included: string
    readonly tier_b_os_kallen_lehmann: string
    readonly tier_c_open_boundaries: string
  }
  readonly part1_complete_twoloop_qed: {
    readonly alpha_qed: number
    readonly m_ferm: number
    readonly r_wilson: number
    readonly mu_ir: number
    readonly scaling_ratios_2alpha: {
      readonly delta_c_1loop: number
      readonly fermion_vp: number
      readonly fermion_rainbow: number
      readonly fermion_crossed: number
      readonly fermion_sunset: number
      readonly fermion_full: number
      readonly photon_se: number
      readonly photon_vertex: number
      readonly photon_contact: number
      readonly photon_full: number
      readonly delta_c_2loop_full_1pi: number
      readonly delta_c_2loop_cross_term: number
      readonly delta_c_2loop_full_total: number
    }
    readonly l4_wf4: TwoLoopRowJson
    readonly l4_collins_125: TwoLoopRowJson
    readonly l4_collins_125_2alpha: TwoLoopRowJson
    readonly l4_collins_080: TwoLoopRowJson | null
    readonly l6_wf4: TwoLoopRowJson | null
    readonly l6_collins_125: TwoLoopRowJson | null
    readonly l8_wf4_photon: PhotonOnlyRowJson | null
    readonly l8_collins_125_photon: PhotonOnlyRowJson | null
  }
  readonly part2_os_and_kallen_lehmann: {
    readonly d4_prop_ir_b_p: number
    readonly d4_prop_fourier_max_err: number
    readonly d4_prop_tau1_val: number
    readonly d4_prop_tau2_val: number
    readonly d4_prop_tau3_val: number
    readonly d4_prop_uv_b_p: number
    readonly d4_prop_uv_fourier_max_err: number
    readonly d4_prop_uv_tau1_val: number
    readonly d4_prop_uv_tau2_val: number
    readonly d4_prop_uv_tau3_val: number
    readonly d4_prop_uv_tau4_val: number
    readonly os_3x3_minor1: number
    readonly os_3x3_minor2: number
    readonly os_3x3_minor3_det: number
    readonly os_3x3_min_eig: number
    readonly os_3x3_cholesky_ok: boolean
    readonly os_nonunif_3x3_det: number
    readonly os_nonunif_3x3_min_eig: number
    readonly os_5x5_min_eig: number
    readonly os_5x5_cholesky_ok: boolean
    readonly os_uv_2step_3x3_det: number
    readonly os_uv_2step_3x3_min_eig: number
    readonly os_uv_2step_3x3_cholesky_ok: boolean
    readonly kl_euclid_min_val: number
    readonly kl_inv_prop_first_deriv_min: number
    readonly kl_inv_prop_second_deriv_max: number
    readonly kl_pole_omega_sq: number
    readonly kl_pole_residue: number
    readonly kl_max_group_velocity: number
    readonly kl_all_subluminal: boolean
    readonly wf4_dim8_crab_dc: number
    readonly wf4_dim8_crab_clearance_log10: number
    readonly ghost_2x2_det: number
    readonly ghost_3x3_min_eig: number
    readonly ghost_cholesky_ok: boolean
    readonly ghost_witness_quad_form: number
    readonly ghost_residue_heavy: number
    readonly tachyon_c4_neg_euclid_pole_z: number
    readonly tachyon_c4_neg_inv_prop_at_pole: number
    readonly collins_lorentzian_cf_sq_1loop: number
    readonly collins_lorentzian_cgamma_sq_1loop: number
    readonly collins_lorentzian_dc_1loop: number
    readonly collins_lorentzian_dc_2loop_total: number
    readonly collins_2loop_crab_ratio: number
  }
  readonly part3_hyperbolic_rg_epochs: {
    readonly lambda_val: number
    readonly ln_lambda: number
    readonly ln_lambda_in_176_177: boolean
    readonly sh_lorentz_err: number
    readonly sh_inv_err: number
    readonly sh_eigen_err: number
    readonly semigroup_max_rel_err: number
    readonly k10_efolds: number
    readonly k10_defect: number
    readonly k34_efolds: number
    readonly k79_log10_n: number
    readonly k80_n: number
    readonly k80_log10_n: number
    readonly k80_efolds: number
    readonly epoch_table: readonly EpochRowJson[]
  }
  readonly tier_c_boundary: {
    readonly nonperturbative_constructive_lorentzian_qft_open: boolean
    readonly microscopic_inflaton_potential_selection_open: boolean
    readonly epoch_k_obs: number
    readonly s01_minkowski_00_entry: number
  }
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = Number((performance.now() - t0).toFixed(1))
  GATES.push({ id, tier, title, passed, detail, ms })
  const mark = passed ? 'PASS' : 'FAIL'
  console.log(`[${mark}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${title}: ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

function parseCli(): { readonly rustJsonPath: string; readonly allowSmoke: boolean } {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '--json' || arg === '--rust-json') {
      i += 1
      assert(i < args.length, `${arg} requires a file path`)
      rustJsonPath = resolve(args[i]!)
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// QUATERNIONIC EUCLIDEAN DIRAC ALGEBRA H^4 (16 REAL FLOATS IN FLAT Float64Array)
// =================================================================================================
// Layout of a 16-float DiracMat slice at offset o:
//   u = [o+0..o+3], v = [o+4..o+7], w = [o+8..o+11], z = [o+12..o+15]
// representing M = [[u, i v], [i w, z]] in M_4(C).

function dMulInto(a: Float64Array, ao: number, b: Float64Array, bo: number, out: Float64Array, oo: number): void {
  const au0 = a[ao]!, au1 = a[ao + 1]!, au2 = a[ao + 2]!, au3 = a[ao + 3]!
  const av0 = a[ao + 4]!, av1 = a[ao + 5]!, av2 = a[ao + 6]!, av3 = a[ao + 7]!
  const aw0 = a[ao + 8]!, aw1 = a[ao + 9]!, aw2 = a[ao + 10]!, aw3 = a[ao + 11]!
  const az0 = a[ao + 12]!, az1 = a[ao + 13]!, az2 = a[ao + 14]!, az3 = a[ao + 15]!

  const bu0 = b[bo]!, bu1 = b[bo + 1]!, bu2 = b[bo + 2]!, bu3 = b[bo + 3]!
  const bv0 = b[bo + 4]!, bv1 = b[bo + 5]!, bv2 = b[bo + 6]!, bv3 = b[bo + 7]!
  const bw0 = b[bo + 8]!, bw1 = b[bo + 9]!, bw2 = b[bo + 10]!, bw3 = b[bo + 11]!
  const bz0 = b[bo + 12]!, bz1 = b[bo + 13]!, bz2 = b[bo + 14]!, bz3 = b[bo + 15]!

  // u_out = au*bu - av*bw
  out[oo] =
    (au0 * bu0 - au1 * bu1 - au2 * bu2 - au3 * bu3) -
    (av0 * bw0 - av1 * bw1 - av2 * bw2 - av3 * bw3)
  out[oo + 1] =
    (au0 * bu1 + au1 * bu0 + au2 * bu3 - au3 * bu2) -
    (av0 * bw1 + av1 * bw0 + av2 * bw3 - av3 * bw2)
  out[oo + 2] =
    (au0 * bu2 - au1 * bu3 + au2 * bu0 + au3 * bu1) -
    (av0 * bw2 - av1 * bw3 + av2 * bw0 + av3 * bw1)
  out[oo + 3] =
    (au0 * bu3 + au1 * bu2 - au2 * bu1 + au3 * bu0) -
    (av0 * bw3 + av1 * bw2 - av2 * bw1 + av3 * bw0)

  // v_out = au*bv + av*bz
  out[oo + 4] =
    (au0 * bv0 - au1 * bv1 - au2 * bv2 - au3 * bv3) +
    (av0 * bz0 - av1 * bz1 - av2 * bz2 - av3 * bz3)
  out[oo + 5] =
    (au0 * bv1 + au1 * bv0 + au2 * bv3 - au3 * bv2) +
    (av0 * bz1 + av1 * bz0 + av2 * bz3 - av3 * bz2)
  out[oo + 6] =
    (au0 * bv2 - au1 * bv3 + au2 * bv0 + au3 * bv1) +
    (av0 * bz2 - av1 * bz3 + av2 * bz0 + av3 * bz1)
  out[oo + 7] =
    (au0 * bv3 + au1 * bv2 - au2 * bv1 + au3 * bv0) +
    (av0 * bz3 + av1 * bz2 - av2 * bz1 + av3 * bz0)

  // w_out = aw*bu + az*bw
  out[oo + 8] =
    (aw0 * bu0 - aw1 * bu1 - aw2 * bu2 - aw3 * bu3) +
    (az0 * bw0 - az1 * bw1 - az2 * bw2 - az3 * bw3)
  out[oo + 9] =
    (aw0 * bu1 + aw1 * bu0 + aw2 * bu3 - aw3 * bu2) +
    (az0 * bw1 + az1 * bw0 + az2 * bw3 - az3 * bw2)
  out[oo + 10] =
    (aw0 * bu2 - aw1 * bu3 + aw2 * bu0 + aw3 * bu1) +
    (az0 * bw2 - az1 * bw3 + az2 * bw0 + az3 * bw1)
  out[oo + 11] =
    (aw0 * bu3 + aw1 * bu2 - aw2 * bu1 + aw3 * bu0) +
    (az0 * bw3 + az1 * bw2 - az2 * bw1 + az3 * bw0)

  // z_out = -aw*bv + az*bz
  out[oo + 12] =
    -(aw0 * bv0 - aw1 * bv1 - aw2 * bv2 - aw3 * bv3) +
    (az0 * bz0 - az1 * bz1 - az2 * bz2 - az3 * bz3)
  out[oo + 13] =
    -(aw0 * bv1 + aw1 * bv0 + aw2 * bv3 - aw3 * bv2) +
    (az0 * bz1 + az1 * bz0 + az2 * bz3 - az3 * bz2)
  out[oo + 14] =
    -(aw0 * bv2 - aw1 * bv3 + aw2 * bv0 + aw3 * bv1) +
    (az0 * bz2 - az1 * bz3 + az2 * bz0 + az3 * bz1)
  out[oo + 15] =
    -(aw0 * bv3 + aw1 * bv2 - aw2 * bv1 + aw3 * bv0) +
    (az0 * bz3 + az1 * bz2 - az2 * bz1 + az3 * bz0)
}

function dTraceMul(a: Float64Array, ao: number, b: Float64Array, bo: number): number {
  const au0 = a[ao]!, au1 = a[ao + 1]!, au2 = a[ao + 2]!, au3 = a[ao + 3]!
  const av0 = a[ao + 4]!, av1 = a[ao + 5]!, av2 = a[ao + 6]!, av3 = a[ao + 7]!
  const aw0 = a[ao + 8]!, aw1 = a[ao + 9]!, aw2 = a[ao + 10]!, aw3 = a[ao + 11]!
  const az0 = a[ao + 12]!, az1 = a[ao + 13]!, az2 = a[ao + 14]!, az3 = a[ao + 15]!

  const bu0 = b[bo]!, bu1 = b[bo + 1]!, bu2 = b[bo + 2]!, bu3 = b[bo + 3]!
  const bv0 = b[bo + 4]!, bv1 = b[bo + 5]!, bv2 = b[bo + 6]!, bv3 = b[bo + 7]!
  const bw0 = b[bo + 8]!, bw1 = b[bo + 9]!, bw2 = b[bo + 10]!, bw3 = b[bo + 11]!
  const bz0 = b[bo + 12]!, bz1 = b[bo + 13]!, bz2 = b[bo + 14]!, bz3 = b[bo + 15]!

  const u0 =
    (au0 * bu0 - au1 * bu1 - au2 * bu2 - au3 * bu3) -
    (av0 * bw0 - av1 * bw1 - av2 * bw2 - av3 * bw3)
  const z0 =
    -(aw0 * bv0 - aw1 * bv1 - aw2 * bv2 - aw3 * bv3) +
    (az0 * bz0 - az1 * bz1 - az2 * bz2 - az3 * bz3)
  return 2.0 * (u0 + z0)
}

// Specialized fast exact products when one or both operands are DiracVM (u=z=m*1, w=v*)
function dMulVmVmInto(a: Float64Array, ao: number, b: Float64Array, bo: number, out: Float64Array, oo: number): void {
  const am = a[ao]!, av0 = a[ao + 4]!, av1 = a[ao + 5]!, av2 = a[ao + 6]!, av3 = a[ao + 7]!
  const bm = b[bo]!, bv0 = b[bo + 4]!, bv1 = b[bo + 5]!, bv2 = b[bo + 6]!, bv3 = b[bo + 7]!
  const d = av0 * bv0 + av1 * bv1 + av2 * bv2 + av3 * bv3
  const c01 = av0 * bv1 - av1 * bv0
  const c23 = av2 * bv3 - av3 * bv2
  const c02 = av0 * bv2 - av2 * bv0
  const c31 = av3 * bv1 - av1 * bv3
  const c03 = av0 * bv3 - av3 * bv0
  const c12 = av1 * bv2 - av2 * bv1
  const s0 = am * bm - d
  const v0 = am * bv0 + bm * av0
  const v1 = am * bv1 + bm * av1
  const v2 = am * bv2 + bm * av2
  const v3 = am * bv3 + bm * av3
  out[oo] = s0
  out[oo + 1] = c01 + c23
  out[oo + 2] = c02 + c31
  out[oo + 3] = c03 + c12
  out[oo + 4] = v0
  out[oo + 5] = v1
  out[oo + 6] = v2
  out[oo + 7] = v3
  out[oo + 8] = v0
  out[oo + 9] = -v1
  out[oo + 10] = -v2
  out[oo + 11] = -v3
  out[oo + 12] = s0
  out[oo + 13] = -c01 + c23
  out[oo + 14] = -c02 + c31
  out[oo + 15] = -c03 + c12
}

// Jet1 layout: 32 floats per DiracJet1 (c0 at +0..+15, c1 at +16..+31)
function dj1MulInto(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  out: Float64Array,
  oo: number,
  tmp: Float64Array,
): void {
  dMulInto(a, ao, b, bo, out, oo)
  dMulInto(a, ao, b, bo + 16, out, oo + 16)
  dMulInto(a, ao + 16, b, bo, tmp, 0)
  for (let i = 0; i < 16; i++) {
    out[oo + 16 + i] = out[oo + 16 + i]! + tmp[i]!
  }
}

function dj1MulVmVmInto(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  out: Float64Array,
  oo: number,
  tmp: Float64Array,
): void {
  dMulVmVmInto(a, ao, b, bo, out, oo)
  dMulVmVmInto(a, ao, b, bo + 16, out, oo + 16)
  dMulVmVmInto(a, ao + 16, b, bo, tmp, 0)
  for (let i = 0; i < 16; i++) {
    out[oo + 16 + i] = out[oo + 16 + i]! + tmp[i]!
  }
}

// Compute single vector axis component (0..3) of (A * B).c1 directly without storing u, z
function dj1VecC1MulAxis(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  axis: number,
): number {
  let v = 0.0
  let w = 0.0
  for (let pass = 0; pass < 2; pass++) {
    const aOff = pass === 0 ? ao : ao + 16
    const bOff = pass === 0 ? bo + 16 : bo
    if (axis === 0) {
      v +=
        (a[aOff]! * b[bOff + 4]! - a[aOff + 1]! * b[bOff + 5]! - a[aOff + 2]! * b[bOff + 6]! - a[aOff + 3]! * b[bOff + 7]!) +
        (a[aOff + 4]! * b[bOff + 12]! - a[aOff + 5]! * b[bOff + 13]! - a[aOff + 6]! * b[bOff + 14]! - a[aOff + 7]! * b[bOff + 15]!)
      w +=
        (a[aOff + 8]! * b[bOff]! - a[aOff + 9]! * b[bOff + 1]! - a[aOff + 10]! * b[bOff + 2]! - a[aOff + 11]! * b[bOff + 3]!) +
        (a[aOff + 12]! * b[bOff + 8]! - a[aOff + 13]! * b[bOff + 9]! - a[aOff + 14]! * b[bOff + 10]! - a[aOff + 15]! * b[bOff + 11]!)
    } else if (axis === 1) {
      v +=
        (a[aOff]! * b[bOff + 5]! + a[aOff + 1]! * b[bOff + 4]! + a[aOff + 2]! * b[bOff + 7]! - a[aOff + 3]! * b[bOff + 6]!) +
        (a[aOff + 4]! * b[bOff + 13]! + a[aOff + 5]! * b[bOff + 12]! + a[aOff + 6]! * b[bOff + 15]! - a[aOff + 7]! * b[bOff + 14]!)
      w +=
        (a[aOff + 8]! * b[bOff + 1]! + a[aOff + 9]! * b[bOff]! + a[aOff + 10]! * b[bOff + 3]! - a[aOff + 11]! * b[bOff + 2]!) +
        (a[aOff + 12]! * b[bOff + 9]! + a[aOff + 13]! * b[bOff + 8]! + a[aOff + 14]! * b[bOff + 11]! - a[aOff + 15]! * b[bOff + 10]!)
    } else if (axis === 2) {
      v +=
        (a[aOff]! * b[bOff + 6]! - a[aOff + 1]! * b[bOff + 7]! + a[aOff + 2]! * b[bOff + 4]! + a[aOff + 3]! * b[bOff + 5]!) +
        (a[aOff + 4]! * b[bOff + 14]! - a[aOff + 5]! * b[bOff + 15]! + a[aOff + 6]! * b[bOff + 12]! + a[aOff + 7]! * b[bOff + 13]!)
      w +=
        (a[aOff + 8]! * b[bOff + 2]! - a[aOff + 9]! * b[bOff + 3]! + a[aOff + 10]! * b[bOff]! + a[aOff + 11]! * b[bOff + 1]!) +
        (a[aOff + 12]! * b[bOff + 10]! - a[aOff + 13]! * b[bOff + 11]! + a[aOff + 14]! * b[bOff + 8]! + a[aOff + 15]! * b[bOff + 9]!)
    } else {
      v +=
        (a[aOff]! * b[bOff + 7]! + a[aOff + 1]! * b[bOff + 6]! - a[aOff + 2]! * b[bOff + 5]! + a[aOff + 3]! * b[bOff + 4]!) +
        (a[aOff + 4]! * b[bOff + 15]! + a[aOff + 5]! * b[bOff + 14]! - a[aOff + 6]! * b[bOff + 13]! + a[aOff + 7]! * b[bOff + 12]!)
      w +=
        (a[aOff + 8]! * b[bOff + 3]! + a[aOff + 9]! * b[bOff + 2]! - a[aOff + 10]! * b[bOff + 1]! + a[aOff + 11]! * b[bOff]!) +
        (a[aOff + 12]! * b[bOff + 11]! + a[aOff + 13]! * b[bOff + 10]! - a[aOff + 14]! * b[bOff + 9]! + a[aOff + 15]! * b[bOff + 8]!)
    }
  }
  return axis === 0 ? 0.5 * (v + w) : 0.5 * (v - w)
}

function dj1C1VecAxis(a: Float64Array, axis: number): number {
  if (axis === 0) return 0.5 * (a[20]! + a[24]!)
  if (axis === 1) return 0.5 * (a[21]! - a[25]!)
  if (axis === 2) return 0.5 * (a[22]! - a[26]!)
  return 0.5 * (a[23]! - a[27]!)
}

function setFromVm(out: Float64Array, oo: number, p0: number, p1: number, p2: number, p3: number, m: number): void {
  out[oo] = m
  out[oo + 1] = 0.0
  out[oo + 2] = 0.0
  out[oo + 3] = 0.0
  out[oo + 4] = p0
  out[oo + 5] = p1
  out[oo + 6] = p2
  out[oo + 7] = p3
  out[oo + 8] = p0
  out[oo + 9] = -p1
  out[oo + 10] = -p2
  out[oo + 11] = -p3
  out[oo + 12] = m
  out[oo + 13] = 0.0
  out[oo + 14] = 0.0
  out[oo + 15] = 0.0
}

function sincScalar(u: number): number {
  if (Math.abs(u) < 1e-8) {
    const u2 = u * u
    return 1.0 - u2 / 6.0 + (u2 * u2) / 120.0
  }
  return Math.sin(u) / u
}

type LatticeParams = {
  readonly a: Float64Array
  readonly inv6a: Float64Array
  readonly wGauge: Float64Array
  readonly cWilson: Float64Array
  readonly dx: Float64Array
  readonly treeErr: number
}

function buildLatticeParams(aT: number): LatticeParams {
  const aS = 1.0
  const a = new Float64Array([aT, aS, aS, aS])
  const inv6a = new Float64Array([1.0 / (6.0 * aT), 1.0 / (6.0 * aS), 1.0 / (6.0 * aS), 1.0 / (6.0 * aS)])
  const wTs = 1.0 / (3.0 * aT * aT)
  const wSs = 0.5 * (1.0 / (aS * aS) - wTs)
  assert(wTs > 0 && wSs > 0, 'Link weights must be positive')

  const wGauge = new Float64Array(12)
  const cWilson = new Float64Array(12)
  const dx = new Float64Array(48)
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    wGauge[idx] = r[0] !== 0 ? wTs : wSs
    const meanA = 0.5 * (aT * r[0] * r[0] + aS * r[1] * r[1] + aS * r[2] * r[2] + aS * r[3] * r[3])
    cWilson[idx] = R_WILSON / (6.0 * meanA)
    for (let mu = 0; mu < 4; mu++) {
      dx[idx * 4 + mu] = a[mu]! * r[mu]!
    }
  }

  let treeErr = 0.0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0.0
      for (let idx = 0; idx < 12; idx++) {
        s += POS_D4_ROOTS[idx]![mu]! * POS_D4_ROOTS[idx]![nu]!
      }
      const dp = (a[nu]! / (6.0 * a[mu]!)) * s
      treeErr = Math.max(treeErr, Math.abs(dp - (mu === nu ? 1.0 : 0.0)))
    }
    let kg2 = 0.0
    for (let idx = 0; idx < 12; idx++) {
      const rv = POS_D4_ROOTS[idx]![mu]!
      kg2 += wGauge[idx]! * a[mu]! * a[mu]! * rv * rv
    }
    treeErr = Math.max(treeErr, Math.abs(0.5 * kg2 - 1.0))
  }
  return { a, inv6a, wGauge, cWilson, dx, treeErr }
}

type PhotonNode = {
  readonly m0: number
  readonly m1: number
  readonly m2: number
  readonly m3: number
  readonly mm0: number
  readonly mm1: number
  readonly mm2: number
  readonly mm3: number
  readonly wt: number
  readonly invDg: number
  readonly wtInvDg: number
  readonly sc: Float64Array
  readonly sc2: Float64Array
  readonly spK: Float64Array
  readonly cpK: Float64Array
  readonly spHk: Float64Array
  readonly cpHk: Float64Array
}

function remEuclid(a: number, m: number): number {
  const r = a % m
  return r < 0 ? r + m : r
}

function buildPhotonNodes(l: number, lp: LatticeParams): PhotonNode[] {
  const half = l / 2
  const step = (2.0 * Math.PI) / l
  const out: PhotonNode[] = []
  for (let m0 = -half; m0 <= half; m0++) {
    const w0 = Math.abs(m0) === half ? 0.5 : 1.0
    const k0 = m0 * step
    const mm0 = remEuclid(m0, l)
    for (let m1 = -half; m1 <= half; m1++) {
      const w1 = w0 * (Math.abs(m1) === half ? 0.5 : 1.0)
      const k1 = m1 * step
      const mm1 = remEuclid(m1, l)
      for (let m2 = -half; m2 <= half; m2++) {
        const w2 = w1 * (Math.abs(m2) === half ? 0.5 : 1.0)
        const k2 = m2 * step
        const mm2 = remEuclid(m2, l)
        for (let m3 = -half; m3 <= half; m3++) {
          const wt = w2 * (Math.abs(m3) === half ? 0.5 : 1.0)
          const k3 = m3 * step
          const mm3 = remEuclid(m3, l)
          const th = [k0, k1, k2, k3] as const
          const sc = new Float64Array(12)
          const sc2 = new Float64Array(12)
          const spK = new Float64Array(12)
          const cpK = new Float64Array(12)
          const spHk = new Float64Array(12)
          const cpHk = new Float64Array(12)
          let kg = 0.0
          for (let idx = 0; idx < 12; idx++) {
            const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
            const phi = th[c0]! + s1 * th[c1]!
            spK[idx] = Math.sin(phi)
            cpK[idx] = Math.cos(phi)
            spHk[idx] = Math.sin(0.5 * phi)
            cpHk[idx] = Math.cos(0.5 * phi)
            kg += lp.wGauge[idx]! * (1.0 - cpK[idx]!)
            const s = sincScalar(0.5 * phi)
            sc[idx] = s
            sc2[idx] = s * s
          }
          const invDg = 1.0 / (kg + MU_IR * MU_IR)
          out.push({
            m0,
            m1,
            m2,
            m3,
            mm0,
            mm1,
            mm2,
            mm3,
            wt,
            invDg,
            wtInvDg: wt * invDg,
            sc,
            sc2,
            spK,
            cpK,
            spHk,
            cpHk,
          })
        }
      }
    }
  }
  return out
}

function addTrigInto(
  sa: Float64Array,
  ca: Float64Array,
  sb: Float64Array,
  cb: Float64Array,
  sOut: Float64Array,
  cOut: Float64Array,
): void {
  for (let idx = 0; idx < 12; idx++) {
    const aS = sa[idx]!
    const aC = ca[idx]!
    const bS = sb[idx]!
    const bC = cb[idx]!
    sOut[idx] = aS * bC + aC * bS
    cOut[idx] = aC * bC - aS * bS
  }
}

function evalRootTrig(th0: number, th1: number, th2: number, th3: number, sOut: Float64Array, cOut: Float64Array): void {
  const p0 = th0 + th1, p1 = th0 - th1
  const p2 = th0 + th2, p3 = th0 - th2
  const p4 = th0 + th3, p5 = th0 - th3
  const p6 = th1 + th2, p7 = th1 - th2
  const p8 = th1 + th3, p9 = th1 - th3
  const p10 = th2 + th3, p11 = th2 - th3
  sOut[0] = Math.sin(p0); cOut[0] = Math.cos(p0)
  sOut[1] = Math.sin(p1); cOut[1] = Math.cos(p1)
  sOut[2] = Math.sin(p2); cOut[2] = Math.cos(p2)
  sOut[3] = Math.sin(p3); cOut[3] = Math.cos(p3)
  sOut[4] = Math.sin(p4); cOut[4] = Math.cos(p4)
  sOut[5] = Math.sin(p5); cOut[5] = Math.cos(p5)
  sOut[6] = Math.sin(p6); cOut[6] = Math.cos(p6)
  sOut[7] = Math.sin(p7); cOut[7] = Math.cos(p7)
  sOut[8] = Math.sin(p8); cOut[8] = Math.cos(p8)
  sOut[9] = Math.sin(p9); cOut[9] = Math.cos(p9)
  sOut[10] = Math.sin(p10); cOut[10] = Math.cos(p10)
  sOut[11] = Math.sin(p11); cOut[11] = Math.cos(p11)
}

function evalS0FromTrig(lp: LatticeParams, sp: Float64Array, cp: Float64Array, out: Float64Array, oo: number): void {
  let p0 = 0.0, p1 = 0.0, p2 = 0.0, p3 = 0.0
  let m = M_FERM
  for (let idx = 0; idx < 12; idx++) {
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    m += lp.cWilson[idx]! * (1.0 - cp[idx]!)
    const s = sp[idx]!
    const v0 = lp.inv6a[c0]! * s
    const v1 = s1 * lp.inv6a[c1]! * s
    if (c0 === 0) p0 += v0
    else if (c0 === 1) p1 += v0
    else if (c0 === 2) p2 += v0
    else p3 += v0
    if (c1 === 0) p0 += v1
    else if (c1 === 1) p1 += v1
    else if (c1 === 2) p2 += v1
    else p3 += v1
  }
  const invD = 1.0 / (p0 * p0 + p1 * p1 + p2 * p2 + p3 * p3 + m * m)
  setFromVm(out, oo, -p0 * invD, -p1 * invD, -p2 * invD, -p3 * invD, m * invD)
}

function evalS0Jet1At(
  lp: LatticeParams,
  sp: Float64Array,
  cp: Float64Array,
  tOff: number,
  nu: number,
  out: Float64Array,
  oo: number,
): void {
  let p0 = 0.0, p1 = 0.0, p2 = 0.0, p3 = 0.0
  let q0 = 0.0, q1 = 0.0, q2 = 0.0, q3 = 0.0
  let m0 = M_FERM
  let m1 = 0.0
  for (let idx = 0; idx < 12; idx++) {
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    const dphi = lp.dx[idx * 4 + nu]!
    const s = sp[tOff + idx]!
    const c = cp[tOff + idx]!
    m0 += lp.cWilson[idx]! * (1.0 - c)
    m1 += lp.cWilson[idx]! * s * dphi
    const sc1 = c * dphi
    const a0 = lp.inv6a[c0]!
    const a1 = s1 * lp.inv6a[c1]!
    if (c0 === 0) { p0 += a0 * s; q0 += a0 * sc1 }
    else if (c0 === 1) { p1 += a0 * s; q1 += a0 * sc1 }
    else if (c0 === 2) { p2 += a0 * s; q2 += a0 * sc1 }
    else { p3 += a0 * s; q3 += a0 * sc1 }
    if (c1 === 0) { p0 += a1 * s; q0 += a1 * sc1 }
    else if (c1 === 1) { p1 += a1 * s; q1 += a1 * sc1 }
    else if (c1 === 2) { p2 += a1 * s; q2 += a1 * sc1 }
    else { p3 += a1 * s; q3 += a1 * sc1 }
  }
  const d0 = p0 * p0 + p1 * p1 + p2 * p2 + p3 * p3 + m0 * m0
  const d1 = 2.0 * (p0 * q0 + p1 * q1 + p2 * q2 + p3 * q3 + m0 * m1)
  const inv0 = 1.0 / d0
  const inv1 = -d1 * inv0 * inv0
  setFromVm(out, oo, -p0 * inv0, -p1 * inv0, -p2 * inv0, -p3 * inv0, m0 * inv0)
  setFromVm(
    out,
    oo + 16,
    -(q0 * inv0 + p0 * inv1),
    -(q1 * inv0 + p1 * inv1),
    -(q2 * inv0 + p2 * inv1),
    -(q3 * inv0 + p3 * inv1),
    m1 * inv0 + m0 * inv1,
  )
}

function evalVertexFromTrig(
  lp: LatticeParams,
  sp: Float64Array,
  cp: Float64Array,
  wArr: Float64Array,
  order: number,
  out: Float64Array,
  oo: number,
): void {
  let vp0 = 0.0, vp1 = 0.0, vp2 = 0.0, vp3 = 0.0
  let vm = 0.0
  const sign = order === 3 || order === 4 ? -1.0 : 1.0
  const isOdd = order === 1 || order === 3
  for (let idx = 0; idx < 12; idx++) {
    const wt = wArr[idx]!
    if (wt === 0.0) continue
    const w = sign * wt
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    let vf: number
    if (isOdd) {
      vm += w * lp.cWilson[idx]! * sp[idx]!
      vf = w * cp[idx]!
    } else {
      vm += w * lp.cWilson[idx]! * cp[idx]!
      vf = -w * sp[idx]!
    }
    const v0 = vf * lp.inv6a[c0]!
    const v1 = vf * s1 * lp.inv6a[c1]!
    if (c0 === 0) vp0 += v0
    else if (c0 === 1) vp1 += v0
    else if (c0 === 2) vp2 += v0
    else vp3 += v0
    if (c1 === 0) vp0 += v1
    else if (c1 === 1) vp1 += v1
    else if (c1 === 2) vp2 += v1
    else vp3 += v1
  }
  setFromVm(out, oo, vp0, vp1, vp2, vp3, vm)
}

function evalVertexSparse(
  lp: LatticeParams,
  sp: Float64Array,
  cp: Float64Array,
  idxs: Int32Array,
  wts: Float64Array,
  count: number,
  order: number,
  out: Float64Array,
  oo: number,
): void {
  let vp0 = 0.0, vp1 = 0.0, vp2 = 0.0, vp3 = 0.0
  let vm = 0.0
  const sign = order === 3 || order === 4 ? -1.0 : 1.0
  const isOdd = order === 1 || order === 3
  for (let j = 0; j < count; j++) {
    const idx = idxs[j]!
    const w = sign * wts[j]!
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    let vf: number
    if (isOdd) {
      vm += w * lp.cWilson[idx]! * sp[idx]!
      vf = w * cp[idx]!
    } else {
      vm += w * lp.cWilson[idx]! * cp[idx]!
      vf = -w * sp[idx]!
    }
    const v0 = vf * lp.inv6a[c0]!
    const v1 = vf * s1 * lp.inv6a[c1]!
    if (c0 === 0) vp0 += v0
    else if (c0 === 1) vp1 += v0
    else if (c0 === 2) vp2 += v0
    else vp3 += v0
    if (c1 === 0) vp0 += v1
    else if (c1 === 1) vp1 += v1
    else if (c1 === 2) vp2 += v1
    else vp3 += v1
  }
  setFromVm(out, oo, vp0, vp1, vp2, vp3, vm)
}

function evalVertexJet1SparseAt(
  lp: LatticeParams,
  sp: Float64Array,
  cp: Float64Array,
  tOff: number,
  idxs: Int32Array,
  wts: Float64Array,
  count: number,
  order: number,
  nu: number,
  out: Float64Array,
  oo: number,
): void {
  let p0 = 0.0, p1 = 0.0, p2 = 0.0, p3 = 0.0
  let q0 = 0.0, q1 = 0.0, q2 = 0.0, q3 = 0.0
  let m0 = 0.0
  let m1 = 0.0
  const sign = order === 3 || order === 4 ? -1.0 : 1.0
  const isOdd = order === 1 || order === 3
  for (let j = 0; j < count; j++) {
    const idx = idxs[j]!
    const w = sign * wts[j]!
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    const dphi = lp.dx[idx * 4 + nu]!
    const s = sp[tOff + idx]!
    const c = cp[tOff + idx]!
    let v0: number
    let v1: number
    if (isOdd) {
      m0 += w * lp.cWilson[idx]! * s
      m1 += w * lp.cWilson[idx]! * c * dphi
      v0 = c
      v1 = -s * dphi
    } else {
      m0 += w * lp.cWilson[idx]! * c
      m1 += -w * lp.cWilson[idx]! * s * dphi
      v0 = -s
      v1 = -c * dphi
    }
    const wc0 = w * lp.inv6a[c0]!
    const wc1 = w * s1 * lp.inv6a[c1]!
    if (c0 === 0) { p0 += wc0 * v0; q0 += wc0 * v1 }
    else if (c0 === 1) { p1 += wc0 * v0; q1 += wc0 * v1 }
    else if (c0 === 2) { p2 += wc0 * v0; q2 += wc0 * v1 }
    else { p3 += wc0 * v0; q3 += wc0 * v1 }
    if (c1 === 0) { p0 += wc1 * v0; q0 += wc1 * v1 }
    else if (c1 === 1) { p1 += wc1 * v0; q1 += wc1 * v1 }
    else if (c1 === 2) { p2 += wc1 * v0; q2 += wc1 * v1 }
    else { p3 += wc1 * v0; q3 += wc1 * v1 }
  }
  setFromVm(out, oo, p0, p1, p2, p3, m0)
  setFromVm(out, oo + 16, q0, q1, q2, q3, m1)
}

function evalVertexJet1FromTrig(
  lp: LatticeParams,
  sp: Float64Array,
  cp: Float64Array,
  wArr: Float64Array,
  order: number,
  nu: number,
  out: Float64Array,
  oo: number,
): void {
  let p0 = 0.0, p1 = 0.0, p2 = 0.0, p3 = 0.0
  let q0 = 0.0, q1 = 0.0, q2 = 0.0, q3 = 0.0
  let m0 = 0.0
  let m1 = 0.0
  const sign = order === 3 || order === 4 ? -1.0 : 1.0
  const isOdd = order === 1 || order === 3
  for (let idx = 0; idx < 12; idx++) {
    const wt = wArr[idx]!
    if (wt === 0.0) continue
    const w = sign * wt
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    const dphi = lp.dx[idx * 4 + nu]!
    const s = sp[idx]!
    const c = cp[idx]!
    let v0: number
    let v1: number
    if (isOdd) {
      m0 += w * lp.cWilson[idx]! * s
      m1 += w * lp.cWilson[idx]! * c * dphi
      v0 = c
      v1 = -s * dphi
    } else {
      m0 += w * lp.cWilson[idx]! * c
      m1 += -w * lp.cWilson[idx]! * s * dphi
      v0 = -s
      v1 = -c * dphi
    }
    const wc0 = w * lp.inv6a[c0]!
    const wc1 = w * s1 * lp.inv6a[c1]!
    if (c0 === 0) { p0 += wc0 * v0; q0 += wc0 * v1 }
    else if (c0 === 1) { p1 += wc0 * v0; q1 += wc0 * v1 }
    else if (c0 === 2) { p2 += wc0 * v0; q2 += wc0 * v1 }
    else { p3 += wc0 * v0; q3 += wc0 * v1 }
    if (c1 === 0) { p0 += wc1 * v0; q0 += wc1 * v1 }
    else if (c1 === 1) { p1 += wc1 * v0; q1 += wc1 * v1 }
    else if (c1 === 2) { p2 += wc1 * v0; q2 += wc1 * v1 }
    else { p3 += wc1 * v0; q3 += wc1 * v1 }
  }
  setFromVm(out, oo, p0, p1, p2, p3, m0)
  setFromVm(out, oo + 16, q0, q1, q2, q3, m1)
}

type MidpointBz = {
  readonly l: number
  readonly angles: Float64Array
  readonly s0: Float64Array
}

function buildMidpointBz(l: number, lp: LatticeParams): MidpointBz {
  const step = (2.0 * Math.PI) / l
  const angles = new Float64Array(l)
  for (let n = 0; n < l; n++) {
    angles[n] = (n + 0.5) * step - Math.PI
  }
  const nTot = l * l * l * l
  const s0 = new Float64Array(nTot * 16)
  const sp = new Float64Array(12)
  const cp = new Float64Array(12)
  let flat = 0
  for (let n0 = 0; n0 < l; n0++) {
    const t0 = angles[n0]!
    for (let n1 = 0; n1 < l; n1++) {
      const t1 = angles[n1]!
      for (let n2 = 0; n2 < l; n2++) {
        const t2 = angles[n2]!
        for (let n3 = 0; n3 < l; n3++) {
          evalRootTrig(t0, t1, t2, angles[n3]!, sp, cp)
          evalS0FromTrig(lp, sp, cp, s0, flat * 16)
          flat += 1
        }
      }
    }
  }
  return { l, angles, s0 }
}

function canonicalizeOhT(m0: number, m1: number, m2: number, m3: number): [number, number, number, number] {
  const a0 = Math.abs(m0)
  const sp = [Math.abs(m1), Math.abs(m2), Math.abs(m3)]
  if (sp[0]! > sp[1]!) { const t = sp[0]!; sp[0] = sp[1]!; sp[1] = t }
  if (sp[1]! > sp[2]!) { const t = sp[1]!; sp[1] = sp[2]!; sp[2] = t }
  if (sp[0]! > sp[1]!) { const t = sp[0]!; sp[0] = sp[1]!; sp[1] = t }
  return [a0, sp[0]!, sp[1]!, sp[2]!]
}

function evalOneLoopPiAtShift(
  bz: MidpointBz,
  lp: LatticeParams,
  alpha: number,
  ms: readonly [number, number, number, number],
): Float64Array {
  const l = bz.l
  const l2 = l * l
  const l3 = l2 * l
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const invV = eSq / (l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!)

  const thQ = [ms[0] * step, ms[1] * step, ms[2] * step, ms[3] * step] as const
  const scQ = new Float64Array(12)
  const spHq = new Float64Array(12)
  const cpHq = new Float64Array(12)
  for (let idx = 0; idx < 12; idx++) {
    const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
    const phi = thQ[c0]! + s1 * thQ[c1]!
    scQ[idx] = sincScalar(0.5 * phi)
    spHq[idx] = Math.sin(0.5 * phi)
    cpHq[idx] = Math.cos(0.5 * phi)
  }

  const w1 = [new Float64Array(12), new Float64Array(12), new Float64Array(12), new Float64Array(12)] as const
  for (let al = 0; al < 4; al++) {
    const aAl = lp.a[al]!
    for (const [idx, sAl] of D4_AXIS_ROOTS[al]!) {
      w1[al]![idx] = aAl * sAl * scQ[idx]!
    }
  }
  const w2: Float64Array[] = []
  for (let al = 0; al < 4; al++) {
    for (let be = 0; be < 4; be++) {
      const arr = new Float64Array(12)
      if (al === be) {
        const aa = lp.a[al]! * lp.a[al]!
        for (const [idx] of D4_AXIS_ROOTS[al]!) {
          arr[idx] = aa * scQ[idx]! * scQ[idx]!
        }
      } else {
        const ab = lp.a[al]! * lp.a[be]!
        for (const [idx, sAb] of d4PairRoots(al, be)) {
          arr[idx] = ab * sAb * scQ[idx]! * scQ[idx]!
        }
      }
      w2.push(arr)
    }
  }

  const pi = new Float64Array(16)
  const spP = new Float64Array(12)
  const cpP = new Float64Array(12)
  const spPhq = new Float64Array(12)
  const cpPhq = new Float64Array(12)
  const v1 = new Float64Array(64)
  const v1Sq = new Float64Array(64)
  const v1S0 = new Float64Array(64)
  const v2Tmp = new Float64Array(16)

  for (let n0 = 0; n0 < l; n0++) {
    const q0 = remEuclid(n0 + ms[0], l)
    for (let n1 = 0; n1 < l; n1++) {
      const q1 = remEuclid(n1 + ms[1], l)
      for (let n2 = 0; n2 < l; n2++) {
        const q2 = remEuclid(n2 + ms[2], l)
        for (let n3 = 0; n3 < l; n3++) {
          const q3 = remEuclid(n3 + ms[3], l)
          const pOff = (n0 * l3 + n1 * l2 + n2 * l + n3) * 16
          const qOff = (q0 * l3 + q1 * l2 + q2 * l + q3) * 16
          evalRootTrig(bz.angles[n0]!, bz.angles[n1]!, bz.angles[n2]!, bz.angles[n3]!, spP, cpP)
          addTrigInto(spP, cpP, spHq, cpHq, spPhq, cpPhq)
          for (let al = 0; al < 4; al++) {
            evalVertexFromTrig(lp, spPhq, cpPhq, w1[al]!, 1, v1, al * 16)
            dMulVmVmInto(v1, al * 16, bz.s0, qOff, v1Sq, al * 16)
            dMulVmVmInto(v1, al * 16, bz.s0, pOff, v1S0, al * 16)
          }
          for (let al = 0; al < 4; al++) {
            for (let be = al; be < 4; be++) {
              const bub = dTraceMul(v1Sq, al * 16, v1S0, be * 16)
              evalVertexFromTrig(lp, spP, cpP, w2[al * 4 + be]!, 2, v2Tmp, 0)
              const sea = dTraceMul(v2Tmp, 0, bz.s0, pOff)
              const val = bub - sea
              pi[al * 4 + be] = pi[al * 4 + be]! + val
              if (be !== al) pi[be * 4 + al] = pi[be * 4 + al]! + val
            }
          }
        }
      }
    }
  }
  for (let i = 0; i < 16; i++) {
    pi[i] = pi[i]! * invV
  }
  return pi
}

type TsFermionRow = {
  readonly oneLoop: FermionShiftJson
  readonly vp: FermionShiftJson
  readonly rainbow: FermionShiftJson
  readonly crossed: FermionShiftJson
  readonly sunset: FermionShiftJson
  readonly full: FermionShiftJson
}

function makeFermionShiftFromPair(z00: number, zss: number): FermionShiftJson {
  return { z00, zss, split: zss - z00 }
}

type LatticeBundle = {
  readonly l: number
  readonly lp: LatticeParams
  readonly bz: MidpointBz
  readonly photons: readonly PhotonNode[]
}

function buildLatticeBundle(l: number, aT: number): LatticeBundle {
  const lp = buildLatticeParams(aT)
  const bz = buildMidpointBz(l, lp)
  const photons = buildPhotonNodes(l, lp)
  return { l, lp, bz, photons }
}

// =================================================================================================
// GATE FTQ-G1: INDEPENDENT TS COMPLETE 4-TOPOLOGY TWO-LOOP FERMION SELF-ENERGY (L = 4)
// =================================================================================================

const NU_TASKS_EEE: readonly (readonly [number, number])[] = [[0, 1.0], [1, 1.0]]
const NU_TASKS_EED: readonly (readonly [number, number])[] = [[0, 1.0], [1, 2.0 / 3.0], [3, 1.0 / 3.0]]
const NU_TASKS_DEE: readonly (readonly [number, number])[] = [[0, 1.0], [1, 1.0 / 3.0], [2, 2.0 / 3.0]]
const NU_TASKS_DDD: readonly (readonly [number, number])[] = [[0, 1.0], [1, 1.0 / 3.0], [2, 1.0 / 3.0], [3, 1.0 / 3.0]]

function evalTsCompleteFermion4TopologiesMultiAlpha(
  bundle: LatticeBundle,
  alphas: readonly number[],
): TsFermionRow[] {
  const { l, lp, bz, photons } = bundle
  const half = l / 2
  const repStride = half + 1
  const nRep = repStride * repStride * repStride * repStride
  const counts = new Int32Array(nRep)
  const repIdx = new Int32Array(nRep).fill(-1)

  for (let pi = 0; pi < photons.length; pi++) {
    const ph = photons[pi]!
    const [r0, r1, r2, r3] = canonicalizeOhT(ph.m0, ph.m1, ph.m2, ph.m3)
    const ri = ((r0 * repStride + r1) * repStride + r2) * repStride + r3
    counts[ri] = counts[ri]! + 1
    if (ph.m0 === r0 && ph.m1 === r1 && ph.m2 === r2 && ph.m3 === r3) {
      repIdx[ri] = pi
    }
  }

  const jobs: { readonly kIdx: number; readonly mult: number }[] = []
  for (let ri = 0; ri < nRep; ri++) {
    if (counts[ri]! > 0) {
      jobs.push({ kIdx: repIdx[ri]!, mult: counts[ri]! })
    }
  }

  const nQ = photons.length
  const svQAll = new Float64Array(nQ * 4 * 4 * 32)
  const qSc2SumRoot = new Float64Array(12)
  const spZero = new Float64Array(12)
  const cpZero = new Float64Array(12).fill(1.0)
  const sqTmp = new Float64Array(32)
  const vbTmp = new Float64Array(32)
  const dTmp = new Float64Array(16)
  const sIdxBuf = new Int32Array(6)
  const sWtBuf = new Float64Array(6)

  for (let qi = 0; qi < nQ; qi++) {
    const ph = photons[qi]!
    for (let nu = 0; nu < 4; nu++) {
      evalS0Jet1At(lp, ph.spK, ph.cpK, 0, nu, sqTmp, 0)
      for (let be = 0; be < 4; be++) {
        const aBe = lp.a[be]!
        const axBe = D4_AXIS_ROOTS[be]!
        for (let j = 0; j < 6; j++) {
          const rIdx = axBe[j]![0]
          sIdxBuf[j] = rIdx
          sWtBuf[j] = aBe * axBe[j]![1] * ph.sc[rIdx]!
        }
        evalVertexJet1SparseAt(lp, ph.spHk, ph.cpHk, 0, sIdxBuf, sWtBuf, 6, 1, nu, vbTmp, 0)
        dj1MulVmVmInto(sqTmp, 0, vbTmp, 0, svQAll, ((qi * 4 + nu) * 4 + be) * 32, dTmp)
      }
    }
    for (let idx = 0; idx < 12; idx++) {
      let sumDx2 = 0.0
      for (let be = 0; be < 4; be++) {
        const d = lp.dx[idx * 4 + be]!
        sumDx2 += d * d
      }
      qSc2SumRoot[idx] = qSc2SumRoot[idx]! + ph.wtInvDg * sumDx2 * ph.sc2[idx]!
    }
  }

  const nAlphas = alphas.length
  let z1_00 = 0.0, z1_ss = 0.0
  const zVp_00 = new Float64Array(nAlphas)
  const zVp_ss = new Float64Array(nAlphas)
  const accVp = new Float64Array(nAlphas)
  let zRain_00 = 0.0, zRain_ss = 0.0
  let zCross_00 = 0.0, zCross_ss = 0.0
  let zSun_00 = 0.0, zSun_ss = 0.0

  const spKq = new Float64Array(12)
  const cpKq = new Float64Array(12)
  const spKhq = new Float64Array(12)
  const cpKhq = new Float64Array(12)
  const spQhk = new Float64Array(12)
  const cpQhk = new Float64Array(12)
  const spHkq = new Float64Array(12)
  const cpHkq = new Float64Array(12)

  const skJ = new Float64Array(32)
  const vkJ = new Float64Array(4 * 32)
  const vksJ = new Float64Array(4 * 32)
  const svkJ = new Float64Array(4 * 32)
  const skqJ = new Float64Array(32)
  const vBeKqJ = new Float64Array(4 * 32)
  const vbeSkqJ = new Float64Array(4 * 32)
  const vAlQJ = new Float64Array(4 * 32)
  const v2Mat = new Float64Array(16 * 32)
  const v2SkqMat = new Float64Array(16 * 32)
  const innerSun = new Float64Array(32)
  const innerTad = new Float64Array(32)
  const leftC = new Float64Array(32)
  const rightC = new Float64Array(32)
  const prodTmp = new Float64Array(32)
  const w1K = [new Float64Array(12), new Float64Array(12), new Float64Array(12), new Float64Array(12)] as const
  const wTmpA = new Float64Array(12)
  const wTmpB = new Float64Array(12)
  const scKq = new Float64Array(12)

  const spKqAll = new Float64Array(nQ * 12)
  const cpKqAll = new Float64Array(nQ * 12)
  const spKhqAll = new Float64Array(nQ * 12)
  const cpKhqAll = new Float64Array(nQ * 12)
  const spQhkAll = new Float64Array(nQ * 12)
  const cpQhkAll = new Float64Array(nQ * 12)
  const spHkqAll = new Float64Array(nQ * 12)
  const cpHkqAll = new Float64Array(nQ * 12)

  for (const job of jobs) {
    const kp = photons[job.kIdx]!
    const pi1ByAlpha: Float64Array[] = []
    for (let aIdx = 0; aIdx < nAlphas; aIdx++) {
      pi1ByAlpha.push(evalOneLoopPiAtShift(bz, lp, alphas[aIdx]!, [kp.m0, kp.m1, kp.m2, kp.m3]))
    }
    const wk = job.mult * kp.wtInvDg
    const wkBare = job.mult * kp.wt
    const invDgK2 = kp.invDg * kp.invDg

    for (let al = 0; al < 4; al++) {
      const arr = w1K[al]!
      arr.fill(0.0)
      const aAl = lp.a[al]!
      for (const [idx, sAl] of D4_AXIS_ROOTS[al]!) {
        arr[idx] = aAl * sAl * kp.sc[idx]!
      }
    }

    for (let qi = 0; qi < nQ; qi++) {
      const qph = photons[qi]!
      addTrigInto(kp.spK, kp.cpK, qph.spK, qph.cpK, spKq, cpKq)
      addTrigInto(kp.spK, kp.cpK, qph.spHk, qph.cpHk, spKhq, cpKhq)
      addTrigInto(qph.spK, qph.cpK, kp.spHk, kp.cpHk, spQhk, cpQhk)
      addTrigInto(kp.spHk, kp.cpHk, qph.spHk, qph.cpHk, spHkq, cpHkq)
      spKqAll.set(spKq, qi * 12)
      cpKqAll.set(cpKq, qi * 12)
      spKhqAll.set(spKhq, qi * 12)
      cpKhqAll.set(cpKhq, qi * 12)
      spQhkAll.set(spQhk, qi * 12)
      cpQhkAll.set(cpQhk, qi * 12)
      spHkqAll.set(spHkq, qi * 12)
      cpHkqAll.set(cpHkq, qi * 12)
    }

    // Exact spatial-only nu deduplication on canonical m1 <= m2 <= m3 (temporal 0 stays 100% independent)
    const nuTasks =
      kp.m1 === kp.m2 && kp.m2 === kp.m3
        ? NU_TASKS_EEE
        : kp.m1 === kp.m2
          ? NU_TASKS_EED
          : kp.m2 === kp.m3
            ? NU_TASKS_DEE
            : NU_TASKS_DDD

    for (const [nu, nuWt] of nuTasks) {
      let acc1 = 0.0
      accVp.fill(0.0)
      let accRain = 0.0
      let accCross = 0.0
      let accSun = 0.0

      evalS0Jet1At(lp, kp.spK, kp.cpK, 0, nu, skJ, 0)
      for (let al = 0; al < 4; al++) {
        evalVertexJet1FromTrig(lp, kp.spHk, kp.cpHk, w1K[al]!, 1, nu, vkJ, al * 32)
        dj1MulVmVmInto(vkJ, al * 32, skJ, 0, vksJ, al * 32, dTmp)
        dj1MulVmVmInto(skJ, 0, vkJ, al * 32, svkJ, al * 32, dTmp)
      }

      // 1-loop & 2-loop VP
      for (let al = 0; al < 4; al++) {
        for (let be = al; be < 4; be++) {
          const sym = al === be ? 1.0 : 2.0
          const vA = dj1VecC1MulAxis(vksJ, al * 32, vkJ, be * 32, nu)
          wTmpA.fill(0.0)
          if (al === be) {
            const aa = lp.a[al]! * lp.a[al]!
            for (const [idx] of D4_AXIS_ROOTS[al]!) {
              wTmpA[idx] = aa * kp.sc2[idx]!
            }
          } else {
            const ab = lp.a[al]! * lp.a[be]!
            for (const [idx, sAb] of d4PairRoots(al, be)) {
              wTmpA[idx] = ab * sAb * kp.sc2[idx]!
            }
          }
          evalVertexJet1FromTrig(lp, spZero, cpZero, wTmpA, 2, nu, prodTmp, 0)
          const sea = dj1C1VecAxis(prodTmp, nu)
          const kern = -vA + 0.5 * sea
          if (al === be) {
            acc1 += wk * kern
          }
          for (let aIdx = 0; aIdx < nAlphas; aIdx++) {
            const d1Ab = -invDgK2 * pi1ByAlpha[aIdx]![al * 4 + be]!
            accVp[aIdx] = accVp[aIdx]! + wkBare * sym * d1Ab * kern
          }
        }
      }

      // Factorized sunset pieces
      for (let al = 0; al < 4; al++) {
        wTmpA.fill(0.0)
        wTmpB.fill(0.0)
        const aAl = lp.a[al]!
        const aa = aAl * aAl
        for (const [idx, sAl] of D4_AXIS_ROOTS[al]!) {
          wTmpA[idx] = aAl * sAl * kp.sc[idx]! * qSc2SumRoot[idx]!
          wTmpB[idx] = aa * kp.sc2[idx]! * qSc2SumRoot[idx]!
        }
        evalVertexJet1FromTrig(lp, kp.spHk, kp.cpHk, wTmpA, 3, nu, prodTmp, 0)
        const vA = dj1VecC1MulAxis(vksJ, al * 32, prodTmp, 0, nu)
        const vB = dj1VecC1MulAxis(prodTmp, 0, svkJ, al * 32, nu)
        evalVertexJet1FromTrig(lp, spZero, cpZero, wTmpB, 4, nu, prodTmp, 0)
        const t4 = dj1C1VecAxis(prodTmp, nu)
        accSun += wk * (-0.5 * (vA + vB) + 0.125 * t4)
      }

      // Coupled inner q-loop (rainbow + crossed + coupled sunset) with ZERO allocations
      innerSun.fill(0.0)
      evalVertexJet1FromTrig(lp, kp.spK, kp.cpK, qSc2SumRoot, 2, nu, innerTad, 0)

      for (let qi = 0; qi < nQ; qi++) {
        const qph = photons[qi]!
        const wq = qph.wtInvDg
        const wKq = wk * wq
        const q12 = qi * 12

        evalS0Jet1At(lp, spKqAll, cpKqAll, q12, nu, skqJ, 0)
        for (let i4 = 0; i4 < 4; i4++) {
          const axRoots = D4_AXIS_ROOTS[i4]!
          const aI4 = lp.a[i4]!
          const w1kRow = w1K[i4]!
          for (let j = 0; j < 6; j++) {
            const rIdx = axRoots[j]![0]
            sIdxBuf[j] = rIdx
            sWtBuf[j] = aI4 * axRoots[j]![1] * qph.sc[rIdx]!
          }
          evalVertexJet1SparseAt(lp, spKhqAll, cpKhqAll, q12, sIdxBuf, sWtBuf, 6, 1, nu, vBeKqJ, i4 * 32)
          dj1MulVmVmInto(vBeKqJ, i4 * 32, skqJ, 0, vbeSkqJ, i4 * 32, dTmp)
          for (let j = 0; j < 6; j++) {
            sWtBuf[j] = w1kRow[sIdxBuf[j]!]!
          }
          evalVertexJet1SparseAt(lp, spQhkAll, cpQhkAll, q12, sIdxBuf, sWtBuf, 6, 1, nu, vAlQJ, i4 * 32)
        }
        for (let be = 0; be < 4; be++) {
          dj1MulInto(vbeSkqJ, be * 32, vBeKqJ, be * 32, prodTmp, 0, dTmp)
          for (let j = 0; j < 32; j++) {
            innerSun[j] = innerSun[j]! + wq * prodTmp[j]!
          }
        }
        for (let idx = 0; idx < 12; idx++) {
          scKq[idx] = kp.sc[idx]! * qph.sc[idx]!
        }
        for (let al = 0; al < 4; al++) {
          const aAl = lp.a[al]!
          const aa = aAl * aAl
          const axRoots = D4_AXIS_ROOTS[al]!
          for (let j = 0; j < 6; j++) {
            const idx = axRoots[j]![0]
            sIdxBuf[j] = idx
            sWtBuf[j] = aa * scKq[idx]!
          }
          const ddOff = (al * 4 + al) * 32
          evalVertexJet1SparseAt(lp, spHkqAll, cpHkqAll, q12, sIdxBuf, sWtBuf, 6, 2, nu, v2Mat, ddOff)
          dj1MulVmVmInto(v2Mat, ddOff, skqJ, 0, v2SkqMat, ddOff, dTmp)
          accSun -= 0.5 * wKq * dj1VecC1MulAxis(v2SkqMat, ddOff, v2Mat, ddOff, nu)
          for (let be = al + 1; be < 4; be++) {
            const ab = aAl * lp.a[be]!
            const pr = d4PairRoots(al, be)
            sIdxBuf[0] = pr[0][0]
            sWtBuf[0] = ab * pr[0][1] * scKq[pr[0][0]]!
            sIdxBuf[1] = pr[1][0]
            sWtBuf[1] = ab * pr[1][1] * scKq[pr[1][0]]!
            const abOff = (al * 4 + be) * 32
            const baOff = (be * 4 + al) * 32
            evalVertexJet1SparseAt(lp, spHkqAll, cpHkqAll, q12, sIdxBuf, sWtBuf, 2, 2, nu, v2Mat, abOff)
            dj1MulVmVmInto(v2Mat, abOff, skqJ, 0, v2SkqMat, abOff, dTmp)
            accSun -= wKq * dj1VecC1MulAxis(v2SkqMat, abOff, v2Mat, abOff, nu)
            for (let j = 0; j < 32; j++) {
              v2Mat[baOff + j] = v2Mat[abOff + j]!
              v2SkqMat[baOff + j] = v2SkqMat[abOff + j]!
            }
          }
        }

        for (let al = 0; al < 4; al++) {
          for (let be = 0; be < 4; be++) {
            const svQOff = ((qi * 4 + nu) * 4 + be) * 32
            dj1MulInto(vksJ, al * 32, vbeSkqJ, be * 32, leftC, 0, dTmp)
            dj1MulInto(vAlQJ, al * 32, svQAll, svQOff, rightC, 0, dTmp)
            accCross -= wKq * dj1VecC1MulAxis(leftC, 0, rightC, 0, nu)

            const abOff = (al * 4 + be) * 32
            dj1MulInto(vksJ, al * 32, v2Mat, abOff, prodTmp, 0, dTmp)
            const vB = dj1VecC1MulAxis(prodTmp, 0, svQAll, svQOff, nu)
            const vC = dj1VecC1MulAxis(v2SkqMat, abOff, rightC, 0, nu)
            const vD = dj1VecC1MulAxis(leftC, 0, v2Mat, abOff, nu)
            accSun += wKq * (vB + vC + vD)
          }
        }
      }

      for (let al = 0; al < 4; al++) {
        dj1MulInto(vksJ, al * 32, innerSun, 0, prodTmp, 0, dTmp)
        accRain -= wk * dj1VecC1MulAxis(prodTmp, 0, svkJ, al * 32, nu)
        dj1MulInto(vksJ, al * 32, innerTad, 0, prodTmp, 0, dTmp)
        accSun += 0.5 * wk * dj1VecC1MulAxis(prodTmp, 0, svkJ, al * 32, nu)
      }

      if (nu === 0) {
        z1_00 += acc1
        for (let aIdx = 0; aIdx < nAlphas; aIdx++) {
          zVp_00[aIdx] = zVp_00[aIdx]! + accVp[aIdx]!
        }
        zRain_00 += accRain
        zCross_00 += accCross
        zSun_00 += accSun
      } else {
        z1_ss += nuWt * acc1
        for (let aIdx = 0; aIdx < nAlphas; aIdx++) {
          zVp_ss[aIdx] = zVp_ss[aIdx]! + nuWt * accVp[aIdx]!
        }
        zRain_ss += nuWt * accRain
        zCross_ss += nuWt * accCross
        zSun_ss += nuWt * accSun
      }
    }
  }

  const vLat = l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!
  const rows: TsFermionRow[] = []
  for (let aIdx = 0; aIdx < nAlphas; aIdx++) {
    const eSq = 4.0 * Math.PI * alphas[aIdx]!
    const dvol1 = eSq / vLat
    const dvol2 = dvol1 * dvol1

    const s1_00 = z1_00 * dvol1
    const s1_ss = z1_ss * dvol1
    const sVp_00 = zVp_00[aIdx]! * dvol1
    const sVp_ss = zVp_ss[aIdx]! * dvol1
    const sRain_00 = zRain_00 * dvol2
    const sRain_ss = zRain_ss * dvol2
    const sCross_00 = zCross_00 * dvol2
    const sCross_ss = zCross_ss * dvol2
    const sSun_00 = zSun_00 * dvol2
    const sSun_ss = zSun_ss * dvol2

    rows.push({
      oneLoop: makeFermionShiftFromPair(s1_00, s1_ss),
      vp: makeFermionShiftFromPair(sVp_00, sVp_ss),
      rainbow: makeFermionShiftFromPair(sRain_00, sRain_ss),
      crossed: makeFermionShiftFromPair(sCross_00, sCross_ss),
      sunset: makeFermionShiftFromPair(sSun_00, sSun_ss),
      full: makeFermionShiftFromPair(
        sVp_00 + sRain_00 + sCross_00 + sSun_00,
        sVp_ss + sRain_ss + sCross_ss + sSun_ss,
      ),
    })
  }
  return rows
}

function checkFermionShiftMatch(label: string, ts: FermionShiftJson, rust: FermionShiftJson): void {
  assert(Math.abs(ts.z00 - rust.z00) < 1e-11, `${label} z00 mismatch: ts=${ts.z00}, rust=${rust.z00}`)
  assert(Math.abs(ts.zss - rust.zss) < 1e-11, `${label} zss mismatch: ts=${ts.zss}, rust=${rust.zss}`)
  assert(Math.abs(ts.split - rust.split) < 1e-11, `${label} split mismatch: ts=${ts.split}, rust=${rust.split}`)
}

function runGate1(art: RustArtifact, bundleWf4: LatticeBundle, bundleCol: LatticeBundle): void {
  const t0 = performance.now()
  const p1 = art.part1_complete_twoloop_qed
  assert(Math.abs(p1.alpha_qed - ALPHA_QED) < 1e-12, 'alpha_qed mismatch')
  assert(p1.m_ferm === M_FERM && p1.r_wilson === R_WILSON && p1.mu_ir === MU_IR, 'lattice params mismatch')

  const [tsWf4] = evalTsCompleteFermion4TopologiesMultiAlpha(bundleWf4, [ALPHA_QED])
  const [tsCol, tsCol2] = evalTsCompleteFermion4TopologiesMultiAlpha(bundleCol, [ALPHA_QED, 2.0 * ALPHA_QED])
  assert(tsWf4 !== undefined && tsCol !== undefined && tsCol2 !== undefined, 'Expected TS fermion rows')

  checkFermionShiftMatch('L4 W(F4) 1-loop', tsWf4.oneLoop, p1.l4_wf4.fermion_1loop)
  checkFermionShiftMatch('L4 W(F4) VP', tsWf4.vp, p1.l4_wf4.fermion_2loop_vp)
  checkFermionShiftMatch('L4 W(F4) rainbow', tsWf4.rainbow, p1.l4_wf4.fermion_2loop_rainbow)
  checkFermionShiftMatch('L4 W(F4) crossed', tsWf4.crossed, p1.l4_wf4.fermion_2loop_crossed)
  checkFermionShiftMatch('L4 W(F4) sunset', tsWf4.sunset, p1.l4_wf4.fermion_2loop_sunset)
  checkFermionShiftMatch('L4 W(F4) full', tsWf4.full, p1.l4_wf4.fermion_2loop_full)

  checkFermionShiftMatch('L4 Collins 1-loop', tsCol.oneLoop, p1.l4_collins_125.fermion_1loop)
  checkFermionShiftMatch('L4 Collins VP', tsCol.vp, p1.l4_collins_125.fermion_2loop_vp)
  checkFermionShiftMatch('L4 Collins rainbow', tsCol.rainbow, p1.l4_collins_125.fermion_2loop_rainbow)
  checkFermionShiftMatch('L4 Collins crossed', tsCol.crossed, p1.l4_collins_125.fermion_2loop_crossed)
  checkFermionShiftMatch('L4 Collins sunset', tsCol.sunset, p1.l4_collins_125.fermion_2loop_sunset)
  checkFermionShiftMatch('L4 Collins full', tsCol.full, p1.l4_collins_125.fermion_2loop_full)

  checkFermionShiftMatch('L4 Collins 2a full', tsCol2.full, p1.l4_collins_125_2alpha.fermion_2loop_full)

  // Verify W(F_4) isotropy on EVERY topology individually and summed, with nonzero z00
  for (const [name, s, minZ] of [
    ['VP', p1.l4_wf4.fermion_2loop_vp, 1e-8],
    ['rainbow', p1.l4_wf4.fermion_2loop_rainbow, 1e-8],
    ['crossed', p1.l4_wf4.fermion_2loop_crossed, 1e-9],
    ['sunset', p1.l4_wf4.fermion_2loop_sunset, 1e-5],
    ['full', p1.l4_wf4.fermion_2loop_full, 1e-5],
  ] as const) {
    assert(Math.abs(s.z00) > minZ, `L4 W(F4) ${name} z00 unexpectedly tiny: ${s.z00}`)
    assert(Math.abs(s.split) < 1e-16, `L4 W(F4) ${name} split too large: ${s.split}`)
  }
  assert(
    p1.l4_wf4.fermion_orbit_covariance_err !== null && p1.l4_wf4.fermion_orbit_covariance_err < 1e-16,
    `L4 W(F4) orbit covariance err too large: ${p1.l4_wf4.fermion_orbit_covariance_err}`,
  )
  assert(
    p1.l4_wf4.fermion_offdiag_parity_max !== null && p1.l4_wf4.fermion_offdiag_parity_max < 1e-16,
    `L4 W(F4) offdiag parity max too large: ${p1.l4_wf4.fermion_offdiag_parity_max}`,
  )

  // Verify Collins O_h gives genuine nonzero LV on EVERY topology and exact 4x scaling
  for (const [name, s1, s2, rJson, minSplit] of [
    ['VP', tsCol.vp, tsCol2.vp, p1.scaling_ratios_2alpha.fermion_vp, 1e-8],
    ['rainbow', tsCol.rainbow, tsCol2.rainbow, p1.scaling_ratios_2alpha.fermion_rainbow, 1e-8],
    ['crossed', tsCol.crossed, tsCol2.crossed, p1.scaling_ratios_2alpha.fermion_crossed, 1e-9],
    ['sunset', tsCol.sunset, tsCol2.sunset, p1.scaling_ratios_2alpha.fermion_sunset, 1e-5],
    ['full', tsCol.full, tsCol2.full, p1.scaling_ratios_2alpha.fermion_full, 1e-5],
  ] as const) {
    assert(Math.abs(s1.split) > minSplit, `L4 Collins ${name} split too small: ${s1.split}`)
    const ratio = s2.split / s1.split
    assert(Math.abs(ratio - 4.0) < 1e-11, `L4 Collins ${name} 2*alpha ratio != 4: ${ratio}`)
    assert(Math.abs(rJson - 4.0) < 1e-11, `Rust scaling_ratios_2alpha.${name} != 4: ${rJson}`)
  }

  // Full-mode L = 4 (a_t = 0.80) and L = 6 checks
  if (art.mode === 'full') {
    assert(p1.l4_collins_080 !== null && p1.l6_wf4 !== null && p1.l6_collins_125 !== null, 'Full mode missing rows')
    assert(
      p1.l4_collins_080.fermion_2loop_full.split * p1.l4_collins_125.fermion_2loop_full.split < 0,
      'Collins a_t=0.80 and a_t=1.25 should have opposite signs',
    )
    for (const [name, s] of [
      ['L6 VP', p1.l6_wf4.fermion_2loop_vp],
      ['L6 rainbow', p1.l6_wf4.fermion_2loop_rainbow],
      ['L6 crossed', p1.l6_wf4.fermion_2loop_crossed],
      ['L6 sunset', p1.l6_wf4.fermion_2loop_sunset],
      ['L6 full', p1.l6_wf4.fermion_2loop_full],
    ] as const) {
      assert(Math.abs(s.split) < 1e-16, `${name} W(F4) split too large: ${s.split}`)
    }
    for (const [name, s, minSplit] of [
      ['L6 Collins VP', p1.l6_collins_125.fermion_2loop_vp, 1e-8],
      ['L6 Collins rainbow', p1.l6_collins_125.fermion_2loop_rainbow, 1e-8],
      ['L6 Collins crossed', p1.l6_collins_125.fermion_2loop_crossed, 1e-9],
      ['L6 Collins sunset', p1.l6_collins_125.fermion_2loop_sunset, 1e-5],
      ['L6 Collins full', p1.l6_collins_125.fermion_2loop_full, 1e-5],
    ] as const) {
      assert(Math.abs(s.split) > minSplit, `${name} split too small: ${s.split}`)
    }
  }

  recordGate(
    'FTQ-G1',
    'Tier A/B',
    'Independent TS Complete 4-Topology 2-Loop Fermion Self-Energy (VP+Rainbow+Crossed+Sunset)',
    true,
    `L4 W(F4) splits VP=${tsWf4.vp.split.toExponential(1)}, rain=${tsWf4.rainbow.split.toExponential(1)}, cross=${tsWf4.crossed.split.toExponential(1)}, sun=${tsWf4.sunset.split.toExponential(1)}, full=${tsWf4.full.split.toExponential(1)} (<1e-16), Collins full=${tsCol.full.split.toExponential(3)} (all 5 ratios=4.000000000000)`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-G2: INDEPENDENT TS UNPROJECTED 2-LOOP PHOTON WARD CANCELLATION & TOTAL SPEED SHIFT AUDIT
// =================================================================================================

type WardScratch = {
  readonly spP: Float64Array
  readonly cpP: Float64Array
  readonly spPq: Float64Array
  readonly cpPq: Float64Array
  readonly spPhq: Float64Array
  readonly cpPhq: Float64Array
  readonly spPhk: Float64Array
  readonly cpPhk: Float64Array
  readonly spPqhk: Float64Array
  readonly cpPqhk: Float64Array
  readonly spPkhq: Float64Array
  readonly cpPkhq: Float64Array
  readonly spPhkq: Float64Array
  readonly cpPhkq: Float64Array
  readonly vExt: Float64Array
  readonly s0VmSq: Float64Array
  readonly sqVnS0: Float64Array
  readonly vExt2: Float64Array
  readonly vExtK: Float64Array
  readonly sig0: Float64Array
  readonly sigq: Float64Array
  readonly val0: Float64Array
  readonly valq: Float64Array
  readonly wAlM: Float64Array
  readonly vAalM: Float64Array
  readonly skVal0: Float64Array
  readonly valqSkq: Float64Array
  readonly skqValq: Float64Array
  readonly val0Sk: Float64Array
  readonly skVal0S0: Float64Array
  readonly tA: Float64Array
  readonly tB: Float64Array
  readonly tC: Float64Array
  readonly s0Sig0S0: Float64Array
  readonly sqSigqSq: Float64Array
  readonly sIdxA: Int32Array
  readonly sWtA: Float64Array
  readonly leftVArr: Float64Array
  readonly vExtKSkVal0: Float64Array
  readonly wAlMSkVal0: Float64Array
  readonly wAlMSkqValq: Float64Array
  readonly val0SkWAlM: Float64Array
  readonly s0WAlMSkq: Float64Array
}

function createWardScratch(): WardScratch {
  return {
    spP: new Float64Array(12),
    cpP: new Float64Array(12),
    spPq: new Float64Array(12),
    cpPq: new Float64Array(12),
    spPhq: new Float64Array(12),
    cpPhq: new Float64Array(12),
    spPhk: new Float64Array(12),
    cpPhk: new Float64Array(12),
    spPqhk: new Float64Array(12),
    cpPqhk: new Float64Array(12),
    spPkhq: new Float64Array(12),
    cpPkhq: new Float64Array(12),
    spPhkq: new Float64Array(12),
    cpPhkq: new Float64Array(12),
    vExt: new Float64Array(64),
    s0VmSq: new Float64Array(64),
    sqVnS0: new Float64Array(64),
    vExt2: new Float64Array(16 * 16),
    vExtK: new Float64Array(64),
    sig0: new Float64Array(16),
    sigq: new Float64Array(16),
    val0: new Float64Array(16),
    valq: new Float64Array(16),
    wAlM: new Float64Array(64),
    vAalM: new Float64Array(64),
    skVal0: new Float64Array(16),
    valqSkq: new Float64Array(16),
    skqValq: new Float64Array(16),
    val0Sk: new Float64Array(16),
    skVal0S0: new Float64Array(16),
    tA: new Float64Array(16),
    tB: new Float64Array(16),
    tC: new Float64Array(16),
    s0Sig0S0: new Float64Array(16),
    sqSigqSq: new Float64Array(16),
    sIdxA: new Int32Array(6),
    sWtA: new Float64Array(6),
    leftVArr: new Float64Array(64),
    vExtKSkVal0: new Float64Array(64),
    wAlMSkVal0: new Float64Array(64),
    wAlMSkqValq: new Float64Array(64),
    val0SkWAlM: new Float64Array(64),
    s0WAlMSkq: new Float64Array(64),
  }
}

function accumWardPhotonAxis(
  lp: LatticeParams,
  s0: Float64Array,
  sc: WardScratch,
  ph: PhotonNode,
  scQ: Float64Array,
  activeAxes: readonly number[],
  activePairs: readonly [number, number][],
  pOff: number,
  skOff: number,
  skqOff: number,
  wk: number,
  wmK: number,
  al: number,
  vertAcc: Float64Array,
  contAcc: Float64Array,
): void {
  const nAxes = activeAxes.length
  const nPairs = activePairs.length
  const aAl = lp.a[al]!
  const aa = aAl * aAl
  const axAl = D4_AXIS_ROOTS[al]!
  for (let j = 0; j < 6; j++) {
    const idx = axAl[j]![0]
    sc.sIdxA[j] = idx
    sc.sWtA[j] = aAl * axAl[j]![1] * ph.sc[idx]!
  }
  evalVertexSparse(lp, sc.spPhk, sc.cpPhk, sc.sIdxA, sc.sWtA, 6, 1, sc.val0, 0)
  evalVertexSparse(lp, sc.spPqhk, sc.cpPqhk, sc.sIdxA, sc.sWtA, 6, 1, sc.valq, 0)

  dMulVmVmInto(sc.val0, 0, s0, skOff, sc.val0Sk, 0)
  dMulInto(sc.val0Sk, 0, sc.val0, 0, sc.tA, 0)
  for (let j = 0; j < 16; j++) {
    sc.sig0[j] = sc.sig0[j]! - wk * sc.tA[j]!
  }
  dMulVmVmInto(sc.valq, 0, s0, skqOff, sc.valqSkq, 0)
  dMulInto(sc.valqSkq, 0, sc.valq, 0, sc.tA, 0)
  for (let j = 0; j < 16; j++) {
    sc.sigq[j] = sc.sigq[j]! - wk * sc.tA[j]!
  }

  for (let ai = 0; ai < nAxes; ai++) {
    const m = activeAxes[ai]!
    if (al === m) {
      for (let j = 0; j < 6; j++) {
        const idx = axAl[j]![0]
        sc.sIdxA[j] = idx
        sc.sWtA[j] = aa * ph.sc[idx]! * scQ[idx]!
      }
      evalVertexSparse(lp, sc.spPhkq, sc.cpPhkq, sc.sIdxA, sc.sWtA, 6, 2, sc.wAlM, m * 16)
    } else {
      const am = aAl * lp.a[m]!
      const pr = d4PairRoots(al, m)
      for (let j = 0; j < 2; j++) {
        const idx = pr[j]![0]
        sc.sIdxA[j] = idx
        sc.sWtA[j] = am * pr[j]![1] * ph.sc[idx]! * scQ[idx]!
      }
      evalVertexSparse(lp, sc.spPhkq, sc.cpPhkq, sc.sIdxA, sc.sWtA, 2, 2, sc.wAlM, m * 16)
    }
  }

  dMulVmVmInto(s0, skOff, sc.val0, 0, sc.skVal0, 0)
  dMulVmVmInto(s0, skqOff, sc.valq, 0, sc.skqValq, 0)
  dMulInto(sc.skVal0, 0, s0, pOff, sc.skVal0S0, 0)

  for (let ai = 0; ai < nAxes; ai++) {
    const mo = activeAxes[ai]! * 16
    dMulInto(sc.s0VmSq, mo, sc.valqSkq, 0, sc.leftVArr, mo)
    dMulInto(sc.vExtK, mo, sc.skVal0, 0, sc.vExtKSkVal0, mo)
    dMulInto(sc.wAlM, mo, sc.skVal0, 0, sc.wAlMSkVal0, mo)
    dMulInto(sc.wAlM, mo, sc.skqValq, 0, sc.wAlMSkqValq, mo)
    dMulInto(sc.val0Sk, 0, sc.wAlM, mo, sc.val0SkWAlM, mo)
    dMulVmVmInto(s0, pOff, sc.wAlM, mo, sc.tB, 0)
    dMulInto(sc.tB, 0, s0, skqOff, sc.s0WAlMSkq, mo)
  }

  for (let pi = 0; pi < nPairs; pi++) {
    const pair = activePairs[pi]!
    const mu = pair[0]
    const nu = pair[1]
    const muo = mu * 16
    const nuo = nu * 16
    vertAcc[mu * 4 + nu] =
      vertAcc[mu * 4 + nu]! + wmK * dTraceMul(sc.leftVArr, muo, sc.vExtKSkVal0, nuo)

    const c12 = -dTraceMul(sc.s0VmSq, muo, sc.wAlMSkVal0, nuo)
    const c14 = -dTraceMul(sc.leftVArr, muo, sc.wAlM, nuo)
    const c21 = -dTraceMul(sc.sqVnS0, nuo, sc.wAlMSkqValq, muo)
    const c41 = -dTraceMul(sc.sqVnS0, nuo, sc.val0SkWAlM, muo)
    const c24 = dTraceMul(sc.s0WAlMSkq, muo, sc.wAlM, nuo)

    let cnt = 0
    for (let j = 0; j < 6; j++) {
      const idx = axAl[j]![0]
      const dm = lp.dx[idx * 4 + mu]!
      const dn = lp.dx[idx * 4 + nu]!
      if (dm === 0.0 || dn === 0.0) continue
      sc.sIdxA[cnt] = idx
      sc.sWtA[cnt] = aAl * axAl[j]![1] * dm * dn * ph.sc[idx]! * scQ[idx]! * scQ[idx]!
      cnt += 1
    }
    let c22 = 0.0
    if (cnt > 0) {
      evalVertexSparse(lp, sc.spPhk, sc.cpPhk, sc.sIdxA, sc.sWtA, cnt, 3, sc.tB, 0)
      c22 = dTraceMul(sc.tB, 0, sc.skVal0S0, 0)
    }

    contAcc[mu * 4 + nu] = contAcc[mu * 4 + nu]! + wmK * (c12 + c14 + c21 + c41 + c22 + c24)
  }
}

function evalTsUnprojected2LoopWard(bundle: LatticeBundle, alpha: number): PhotonWardJson {
  const { l, lp, bz, photons } = bundle
  const halfU = l / 2
  const l2 = l * l
  const l3 = l2 * l
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const vLat = l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!
  const dvol2 = (eSq / vLat) * (eSq / vLat)

  const shifts: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [1, 1, 0, 0],
  ]

  let seMax = 0.0
  let vertMax = 0.0
  let contMax = 0.0
  let sevMax = 0.0
  let fullMax = 0.0

  const sc = createWardScratch()
  const kSc2SumRoot = new Float64Array(12)
  for (let ki = 0; ki < photons.length; ki++) {
    const ph = photons[ki]!
    for (let idx = 0; idx < 12; idx++) {
      let sumDx2 = 0.0
      for (let al = 0; al < 4; al++) {
        const d = lp.dx[idx * 4 + al]!
        sumDx2 += d * d
      }
      kSc2SumRoot[idx] = kSc2SumRoot[idx]! + ph.wtInvDg * sumDx2 * ph.sc2[idx]!
    }
  }

  for (const ms of shifts) {
    const thQ = [ms[0] * step, ms[1] * step, ms[2] * step, ms[3] * step] as const
    const qPhys = [thQ[0] / lp.a[0]!, thQ[1] / lp.a[1]!, thQ[2] / lp.a[2]!, thQ[3] / lp.a[3]!] as const
    const scQ = new Float64Array(12)
    const spQ = new Float64Array(12), cpQ = new Float64Array(12)
    const spHq = new Float64Array(12), cpHq = new Float64Array(12)
    for (let idx = 0; idx < 12; idx++) {
      const c0 = ROOT_C0[idx]!, c1 = ROOT_C1[idx]!, s1 = ROOT_S1[idx]!
      const phi = thQ[c0]! + s1 * thQ[c1]!
      scQ[idx] = sincScalar(0.5 * phi)
      spQ[idx] = Math.sin(phi)
      cpQ[idx] = Math.cos(phi)
      spHq[idx] = Math.sin(0.5 * phi)
      cpHq[idx] = Math.cos(0.5 * phi)
    }

    const activeAxes: number[] = []
    for (let m = 0; m < 4; m++) {
      if (ms[m] !== 0) activeAxes.push(m)
    }
    const activePairs: [number, number][] = []
    for (const mu of activeAxes) {
      for (const nu of activeAxes) {
        activePairs.push([mu, nu])
      }
    }

    const foldAxis = [ms[0] === 0, ms[1] === 0, ms[2] === 0, ms[3] === 0] as const
    let foldMult = 1.0
    for (let a = 0; a < 4; a++) {
      if (foldAxis[a]) foldMult *= 2.0
    }
    const spFree123 = foldAxis[1] && foldAxis[2] && foldAxis[3]
    const spFree23 = !spFree123 && foldAxis[2] && foldAxis[3]

    const seAcc = new Float64Array(16)
    const vertAcc = new Float64Array(16)
    const contAcc = new Float64Array(16)

    const n0Start = foldAxis[0] ? halfU : 0
    const n1Start = foldAxis[1] ? halfU : 0
    const n2Start = foldAxis[2] ? halfU : 0
    const n3Start = foldAxis[3] ? halfU : 0

    for (let n0 = n0Start; n0 < l; n0++) {
      const q0 = remEuclid(n0 + ms[0], l)
      for (let n1 = n1Start; n1 < l; n1++) {
        const q1 = remEuclid(n1 + ms[1], l)
        const n2Lo = spFree123 ? n1 : n2Start
        for (let n2 = n2Lo; n2 < l; n2++) {
          const q2 = remEuclid(n2 + ms[2], l)
          const n3Lo = spFree123 || spFree23 ? n2 : n3Start
          for (let n3 = n3Lo; n3 < l; n3++) {
            const q3 = remEuclid(n3 + ms[3], l)
            let pmult = 1.0
            if (spFree123) {
              pmult = n1 === n2 && n2 === n3 ? 1.0 : n1 === n2 || n2 === n3 ? 3.0 : 6.0
            } else if (spFree23) {
              pmult = n2 === n3 ? 1.0 : 2.0
            }

            const pOff = (n0 * l3 + n1 * l2 + n2 * l + n3) * 16
            const qOff = (q0 * l3 + q1 * l2 + q2 * l + q3) * 16
            evalRootTrig(bz.angles[n0]!, bz.angles[n1]!, bz.angles[n2]!, bz.angles[n3]!, sc.spP, sc.cpP)
            addTrigInto(sc.spP, sc.cpP, spQ, cpQ, sc.spPq, sc.cpPq)
            addTrigInto(sc.spP, sc.cpP, spHq, cpHq, sc.spPhq, sc.cpPhq)

            for (const m of activeAxes) {
              const ax = D4_AXIS_ROOTS[m]!
              for (let j = 0; j < 6; j++) {
                const idx = ax[j]![0]
                sc.sIdxA[j] = idx
                sc.sWtA[j] = lp.a[m]! * ax[j]![1] * scQ[idx]!
              }
              evalVertexSparse(lp, sc.spPhq, sc.cpPhq, sc.sIdxA, sc.sWtA, 6, 1, sc.vExt, m * 16)
              dMulVmVmInto(bz.s0, pOff, sc.vExt, m * 16, sc.tA, 0)
              dMulInto(sc.tA, 0, bz.s0, qOff, sc.s0VmSq, m * 16)
              dMulVmVmInto(bz.s0, qOff, sc.vExt, m * 16, sc.tA, 0)
              dMulInto(sc.tA, 0, bz.s0, pOff, sc.sqVnS0, m * 16)
            }

            for (const [mu, nu] of activePairs) {
              if (mu === nu) {
                const aa = lp.a[mu]! * lp.a[mu]!
                const ax = D4_AXIS_ROOTS[mu]!
                for (let j = 0; j < 6; j++) {
                  const idx = ax[j]![0]
                  sc.sIdxA[j] = idx
                  sc.sWtA[j] = aa * scQ[idx]! * scQ[idx]!
                }
                evalVertexSparse(lp, sc.spP, sc.cpP, sc.sIdxA, sc.sWtA, 6, 2, sc.vExt2, (mu * 4 + nu) * 16)
              } else {
                const ab = lp.a[mu]! * lp.a[nu]!
                const pr = d4PairRoots(mu, nu)
                sc.sIdxA[0] = pr[0][0]
                sc.sWtA[0] = ab * pr[0][1] * scQ[pr[0][0]]! * scQ[pr[0][0]]!
                sc.sIdxA[1] = pr[1][0]
                sc.sWtA[1] = ab * pr[1][1] * scQ[pr[1][0]]! * scQ[pr[1][0]]!
                evalVertexSparse(lp, sc.spP, sc.cpP, sc.sIdxA, sc.sWtA, 2, 2, sc.vExt2, (mu * 4 + nu) * 16)
              }
            }

            // Exact k-factorized tadpole and bubble-contact pieces evaluated ONCE outside the k-loop
            evalVertexFromTrig(lp, sc.spP, sc.cpP, kSc2SumRoot, 2, sc.sig0, 0)
            evalVertexFromTrig(lp, sc.spPq, sc.cpPq, kSc2SumRoot, 2, sc.sigq, 0)
            for (let j = 0; j < 16; j++) {
              sc.sig0[j] = 0.5 * sc.sig0[j]!
              sc.sigq[j] = 0.5 * sc.sigq[j]!
            }
            for (const m of activeAxes) {
              const ax = D4_AXIS_ROOTS[m]!
              for (let j = 0; j < 6; j++) {
                const idx = ax[j]![0]
                sc.sIdxA[j] = idx
                sc.sWtA[j] = lp.dx[idx * 4 + m]! * scQ[idx]! * kSc2SumRoot[idx]!
              }
              evalVertexSparse(lp, sc.spPhq, sc.cpPhq, sc.sIdxA, sc.sWtA, 6, 3, sc.vAalM, m * 16)
            }
            for (const [mu, nu] of activePairs) {
              const muo = mu * 16
              const nuo = nu * 16
              const cb1 = 0.5 * dTraceMul(sc.s0VmSq, muo, sc.vAalM, nuo)
              const cb2 = 0.5 * dTraceMul(sc.sqVnS0, nuo, sc.vAalM, muo)
              let cnt4 = 0
              for (let idx = 0; idx < 12; idx++) {
                const dm = lp.dx[idx * 4 + mu]!
                const dn = lp.dx[idx * 4 + nu]!
                if (dm === 0.0 || dn === 0.0) continue
                sc.sIdxA[cnt4] = idx
                sc.sWtA[cnt4] = dm * dn * scQ[idx]! * scQ[idx]! * kSc2SumRoot[idx]!
                cnt4 += 1
              }
              let cb3 = 0.0
              if (cnt4 > 0) {
                evalVertexSparse(lp, sc.spP, sc.cpP, sc.sIdxA, sc.sWtA, cnt4, 4, sc.tC, 0)
                cb3 = -0.5 * dTraceMul(bz.s0, pOff, sc.tC, 0)
              }
              contAcc[mu * 4 + nu] = contAcc[mu * 4 + nu]! + pmult * (cb1 + cb2 + cb3)
            }

            const nAxes = activeAxes.length
            for (let ki = 0; ki < photons.length; ki++) {
              const ph = photons[ki]!
              const wk = ph.wtInvDg
              const wmK = pmult * wk
              addTrigInto(sc.spP, sc.cpP, ph.spHk, ph.cpHk, sc.spPhk, sc.cpPhk)
              addTrigInto(sc.spPq, sc.cpPq, ph.spHk, ph.cpHk, sc.spPqhk, sc.cpPqhk)
              addTrigInto(sc.spPhq, sc.cpPhq, ph.spK, ph.cpK, sc.spPkhq, sc.cpPkhq)
              addTrigInto(sc.spPhq, sc.cpPhq, ph.spHk, ph.cpHk, sc.spPhkq, sc.cpPhkq)

              const k0 = n0 + ph.mm0 >= l ? n0 + ph.mm0 - l : n0 + ph.mm0
              const k1 = n1 + ph.mm1 >= l ? n1 + ph.mm1 - l : n1 + ph.mm1
              const k2 = n2 + ph.mm2 >= l ? n2 + ph.mm2 - l : n2 + ph.mm2
              const k3 = n3 + ph.mm3 >= l ? n3 + ph.mm3 - l : n3 + ph.mm3
              const skOff = (k0 * l3 + k1 * l2 + k2 * l + k3) * 16
              const r0 = remEuclid(k0 + ms[0], l)
              const r1 = remEuclid(k1 + ms[1], l)
              const r2 = remEuclid(k2 + ms[2], l)
              const r3 = remEuclid(k3 + ms[3], l)
              const skqOff = (r0 * l3 + r1 * l2 + r2 * l + r3) * 16

              for (let ai = 0; ai < nAxes; ai++) {
                const nu = activeAxes[ai]!
                const ax = D4_AXIS_ROOTS[nu]!
                for (let j = 0; j < 6; j++) {
                  const idx = ax[j]![0]
                  sc.sIdxA[j] = idx
                  sc.sWtA[j] = lp.a[nu]! * ax[j]![1] * scQ[idx]!
                }
                evalVertexSparse(lp, sc.spPkhq, sc.cpPkhq, sc.sIdxA, sc.sWtA, 6, 1, sc.vExtK, nu * 16)
              }

              for (let al = 0; al < 4; al++) {
                accumWardPhotonAxis(
                  lp,
                  bz.s0,
                  sc,
                  ph,
                  scQ,
                  activeAxes,
                  activePairs,
                  pOff,
                  skOff,
                  skqOff,
                  wk,
                  wmK,
                  al,
                  vertAcc,
                  contAcc,
                )
              }
            }

            dMulInto(bz.s0, pOff, sc.sig0, 0, sc.tA, 0)
            dMulInto(sc.tA, 0, bz.s0, pOff, sc.s0Sig0S0, 0)
            dMulInto(bz.s0, qOff, sc.sigq, 0, sc.tA, 0)
            dMulInto(sc.tA, 0, bz.s0, qOff, sc.sqSigqSq, 0)

            for (const [mu, nu] of activePairs) {
              dMulInto(sc.vExt, mu * 16, sc.sqSigqSq, 0, sc.tA, 0)
              dMulVmVmInto(sc.vExt, nu * 16, bz.s0, pOff, sc.tB, 0)
              const t1 = dTraceMul(sc.tA, 0, sc.tB, 0)
              dMulVmVmInto(sc.vExt, mu * 16, bz.s0, qOff, sc.tA, 0)
              dMulInto(sc.vExt, nu * 16, sc.s0Sig0S0, 0, sc.tB, 0)
              const t2 = dTraceMul(sc.tA, 0, sc.tB, 0)
              const t3 = dTraceMul(sc.vExt2, (mu * 4 + nu) * 16, sc.s0Sig0S0, 0)
              seAcc[mu * 4 + nu] = seAcc[mu * 4 + nu]! - pmult * (t1 + t2 - t3)
            }
          }
        }
      }
    }

    const scale = foldMult * dvol2
    for (const nu of activeAxes) {
      let wSe = 0.0, wV = 0.0, wC = 0.0
      for (const mu of activeAxes) {
        wSe += qPhys[mu]! * scale * seAcc[mu * 4 + nu]!
        wV += qPhys[mu]! * scale * vertAcc[mu * 4 + nu]!
        wC += qPhys[mu]! * scale * contAcc[mu * 4 + nu]!
      }
      seMax = Math.max(seMax, Math.abs(wSe))
      vertMax = Math.max(vertMax, Math.abs(wV))
      contMax = Math.max(contMax, Math.abs(wC))
      sevMax = Math.max(sevMax, Math.abs(wSe + wV))
      fullMax = Math.max(fullMax, Math.abs(wSe + wV + wC))
    }
  }

  const refMag = Math.max(seMax, vertMax)
  const cancelLog10 = Math.log10(refMag / Math.max(fullMax, 1e-30))
  return {
    se_max_abs: seMax,
    vertex_max_abs: vertMax,
    contact_max_abs: contMax,
    se_plus_vertex_max_abs: sevMax,
    full_sum_max_abs: fullMax,
    cancellation_orders_log10: cancelLog10,
  }
}

type TsUnprojectedPhotonMoments = {
  readonly one_loop: PhotonShiftJson
  readonly se: PhotonShiftJson
  readonly vertex: PhotonShiftJson
  readonly contact: PhotonShiftJson
  readonly full_2loop: PhotonShiftJson
  readonly pi1_c0_max: number
  readonly pi2_c0_max: number
  readonly pi2_long_max: number
  readonly pi2_long_over_ze_ratio: number
}

function dj2MulInto(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  out: Float64Array,
  oo: number,
  tmp: Float64Array,
): void {
  dMulInto(a, ao, b, bo, out, oo)
  dMulInto(a, ao, b, bo + 16, out, oo + 16)
  dMulInto(a, ao + 16, b, bo, tmp, 0)
  for (let i = 0; i < 16; i++) {
    out[oo + 16 + i] = out[oo + 16 + i]! + tmp[i]!
  }
  dMulInto(a, ao, b, bo + 32, out, oo + 32)
  dMulInto(a, ao + 16, b, bo + 16, tmp, 0)
  for (let i = 0; i < 16; i++) {
    out[oo + 32 + i] = out[oo + 32 + i]! + tmp[i]!
  }
  dMulInto(a, ao + 32, b, bo, tmp, 0)
  for (let i = 0; i < 16; i++) {
    out[oo + 32 + i] = out[oo + 32 + i]! + tmp[i]!
  }
}

function dj2MulConstLeftInto(
  m: Float64Array,
  mo: number,
  b: Float64Array,
  bo: number,
  out: Float64Array,
  oo: number,
): void {
  dMulInto(m, mo, b, bo, out, oo)
  dMulInto(m, mo, b, bo + 16, out, oo + 16)
  dMulInto(m, mo, b, bo + 32, out, oo + 32)
}

function dj2MulConstRightInto(
  a: Float64Array,
  ao: number,
  m: Float64Array,
  mo: number,
  out: Float64Array,
  oo: number,
): void {
  dMulInto(a, ao, m, mo, out, oo)
  dMulInto(a, ao + 16, m, mo, out, oo + 16)
  dMulInto(a, ao + 32, m, mo, out, oo + 32)
}

function dj2TraceMulC0(a: Float64Array, ao: number, b: Float64Array, bo: number): number {
  return dTraceMul(a, ao, b, bo)
}

function dj2TraceMulC2(a: Float64Array, ao: number, b: Float64Array, bo: number): number {
  return (
    dTraceMul(a, ao, b, bo + 32) +
    dTraceMul(a, ao + 16, b, bo + 16) +
    dTraceMul(a, ao + 32, b, bo)
  )
}

function evalRootTrigJet2(
  lp: LatticeParams,
  sp: Float64Array,
  cp: Float64Array,
  rho: number,
  shiftMult: number,
  sp0: Float64Array,
  sp1: Float64Array,
  sp2: Float64Array,
  cp0: Float64Array,
  cp1: Float64Array,
  cp2: Float64Array,
): void {
  if (shiftMult === 0.0) {
    for (let idx = 0; idx < 12; idx++) {
      sp0[idx] = sp[idx]!
      sp1[idx] = 0.0
      sp2[idx] = 0.0
      cp0[idx] = cp[idx]!
      cp1[idx] = 0.0
      cp2[idx] = 0.0
    }
    return
  }
  for (let idx = 0; idx < 12; idx++) {
    const dphi = shiftMult * lp.dx[idx * 4 + rho]!
    const s = sp[idx]!
    const c = cp[idx]!
    const d2 = 0.5 * dphi * dphi
    sp0[idx] = s
    sp1[idx] = c * dphi
    sp2[idx] = -s * d2
    cp0[idx] = c
    cp1[idx] = -s * dphi
    cp2[idx] = -c * d2
  }
}

function evalS0Jet2(
  lp: LatticeParams,
  sp0: Float64Array,
  sp1: Float64Array,
  sp2: Float64Array,
  cp0: Float64Array,
  cp1: Float64Array,
  cp2: Float64Array,
  out: Float64Array,
  oo: number,
): void {
  const p0 = [0.0, 0.0, 0.0, 0.0]
  const p1 = [0.0, 0.0, 0.0, 0.0]
  const p2 = [0.0, 0.0, 0.0, 0.0]
  let m0 = M_FERM
  let m1 = 0.0
  let m2 = 0.0
  for (let idx = 0; idx < 12; idx++) {
    const c0 = ROOT_C0[idx]!
    const c1 = ROOT_C1[idx]!
    const s1 = ROOT_S1[idx]!
    const cw = lp.cWilson[idx]!
    m0 += cw * (1.0 - cp0[idx]!)
    m1 -= cw * cp1[idx]!
    m2 -= cw * cp2[idx]!
    const a0 = lp.inv6a[c0]!
    const a1 = s1 * lp.inv6a[c1]!
    const s0v = sp0[idx]!
    const s1v = sp1[idx]!
    const s2v = sp2[idx]!
    p0[c0] = p0[c0]! + a0 * s0v
    p1[c0] = p1[c0]! + a0 * s1v
    p2[c0] = p2[c0]! + a0 * s2v
    p0[c1] = p0[c1]! + a1 * s0v
    p1[c1] = p1[c1]! + a1 * s1v
    p2[c1] = p2[c1]! + a1 * s2v
  }
  const d0 = p0[0]! * p0[0]! + p0[1]! * p0[1]! + p0[2]! * p0[2]! + p0[3]! * p0[3]! + m0 * m0
  const d1 =
    2.0 * (p0[0]! * p1[0]! + p0[1]! * p1[1]! + p0[2]! * p1[2]! + p0[3]! * p1[3]! + m0 * m1)
  const d2 =
    p1[0]! * p1[0]! +
    p1[1]! * p1[1]! +
    p1[2]! * p1[2]! +
    p1[3]! * p1[3]! +
    m1 * m1 +
    2.0 * (p0[0]! * p2[0]! + p0[1]! * p2[1]! + p0[2]! * p2[2]! + p0[3]! * p2[3]! + m0 * m2)
  const i0 = 1.0 / d0
  const i1 = -d1 * i0 * i0
  const i2 = -(d2 * i0 + d1 * i1) * i0
  setFromVm(out, oo, -p0[0]! * i0, -p0[1]! * i0, -p0[2]! * i0, -p0[3]! * i0, m0 * i0)
  setFromVm(
    out,
    oo + 16,
    -(p1[0]! * i0 + p0[0]! * i1),
    -(p1[1]! * i0 + p0[1]! * i1),
    -(p1[2]! * i0 + p0[2]! * i1),
    -(p1[3]! * i0 + p0[3]! * i1),
    m1 * i0 + m0 * i1,
  )
  setFromVm(
    out,
    oo + 32,
    -(p2[0]! * i0 + p1[0]! * i1 + p0[0]! * i2),
    -(p2[1]! * i0 + p1[1]! * i1 + p0[1]! * i2),
    -(p2[2]! * i0 + p1[2]! * i1 + p0[2]! * i2),
    -(p2[3]! * i0 + p1[3]! * i1 + p0[3]! * i2),
    m2 * i0 + m1 * i1 + m0 * i2,
  )
}

function evalVertexJet2Sparse(
  lp: LatticeParams,
  sp0: Float64Array,
  sp1: Float64Array,
  sp2: Float64Array,
  cp0: Float64Array,
  cp1: Float64Array,
  cp2: Float64Array,
  idxArr: Int32Array,
  wtArr: Float64Array,
  count: number,
  order: number,
  rho: number,
  extSincPow: number,
  out: Float64Array,
  oo: number,
): void {
  const p0 = [0.0, 0.0, 0.0, 0.0]
  const p1 = [0.0, 0.0, 0.0, 0.0]
  const p2 = [0.0, 0.0, 0.0, 0.0]
  let m0 = 0.0
  let m1 = 0.0
  let m2 = 0.0
  const sign = order === 3 || order === 4 ? -1.0 : 1.0
  const isOdd = order === 1 || order === 3
  for (let j = 0; j < count; j++) {
    const idx = idxArr[j]!
    const bw = sign * wtArr[j]!
    const c0 = ROOT_C0[idx]!
    const c1 = ROOT_C1[idx]!
    const s1 = ROOT_S1[idx]!
    const u1 = 0.5 * lp.dx[idx * 4 + rho]!
    const sc2 = extSincPow === 0 ? 0.0 : extSincPow === 1 ? (-bw * u1 * u1) / 6.0 : (-bw * u1 * u1) / 3.0
    const s0v = sp0[idx]!
    const s1v = sp1[idx]!
    const s2v = sp2[idx]!
    const c0v = cp0[idx]!
    const c1v = cp1[idx]!
    const c2v = cp2[idx]!
    const v0 = isOdd ? bw * c0v : -bw * s0v
    const v1 = isOdd ? bw * c1v : -bw * s1v
    const v2 = isOdd ? bw * c2v + sc2 * c0v : -(bw * s2v + sc2 * s0v)
    const cw = lp.cWilson[idx]!
    m0 += cw * (isOdd ? bw * s0v : bw * c0v)
    m1 += cw * (isOdd ? bw * s1v : bw * c1v)
    m2 += cw * (isOdd ? bw * s2v + sc2 * s0v : bw * c2v + sc2 * c0v)
    const a0 = lp.inv6a[c0]!
    const a1 = s1 * lp.inv6a[c1]!
    p0[c0] = p0[c0]! + a0 * v0
    p1[c0] = p1[c0]! + a0 * v1
    p2[c0] = p2[c0]! + a0 * v2
    p0[c1] = p0[c1]! + a1 * v0
    p1[c1] = p1[c1]! + a1 * v1
    p2[c1] = p2[c1]! + a1 * v2
  }
  setFromVm(out, oo, p0[0]!, p0[1]!, p0[2]!, p0[3]!, m0)
  setFromVm(out, oo + 16, p1[0]!, p1[1]!, p1[2]!, p1[3]!, m1)
  setFromVm(out, oo + 32, p2[0]!, p2[1]!, p2[2]!, p2[3]!, m2)
}

type Jet2Scratch = {
  readonly spP: Float64Array
  readonly cpP: Float64Array
  readonly spPk: Float64Array
  readonly cpPk: Float64Array
  readonly spPhk: Float64Array
  readonly cpPhk: Float64Array
  readonly spP1: Float64Array
  readonly spP1d1: Float64Array
  readonly spP1d2: Float64Array
  readonly cpP1: Float64Array
  readonly cpP1d1: Float64Array
  readonly cpP1d2: Float64Array
  readonly spPh: Float64Array
  readonly spPhd1: Float64Array
  readonly spPhd2: Float64Array
  readonly cpPh: Float64Array
  readonly cpPhd1: Float64Array
  readonly cpPhd2: Float64Array
  readonly spP0: Float64Array
  readonly spP0d1: Float64Array
  readonly spP0d2: Float64Array
  readonly cpP0: Float64Array
  readonly cpP0d1: Float64Array
  readonly cpP0d2: Float64Array
  readonly spPk1: Float64Array
  readonly spPk1d1: Float64Array
  readonly spPk1d2: Float64Array
  readonly cpPk1: Float64Array
  readonly cpPk1d1: Float64Array
  readonly cpPk1d2: Float64Array
  readonly spPkh: Float64Array
  readonly spPkhd1: Float64Array
  readonly spPkhd2: Float64Array
  readonly cpPkh: Float64Array
  readonly cpPkhd1: Float64Array
  readonly cpPkhd2: Float64Array
  readonly spPhk1: Float64Array
  readonly spPhk1d1: Float64Array
  readonly spPhk1d2: Float64Array
  readonly cpPhk1: Float64Array
  readonly cpPhk1d1: Float64Array
  readonly cpPhk1d2: Float64Array
  readonly spPhkh: Float64Array
  readonly spPhkhd1: Float64Array
  readonly spPhkhd2: Float64Array
  readonly cpPhkh: Float64Array
  readonly cpPhkhd1: Float64Array
  readonly cpPhkhd2: Float64Array
  readonly spPhk0: Float64Array
  readonly spPhk0d1: Float64Array
  readonly spPhk0d2: Float64Array
  readonly cpPhk0: Float64Array
  readonly cpPhk0d1: Float64Array
  readonly cpPhk0d2: Float64Array
  readonly sq: Float64Array
  readonly skq: Float64Array
  readonly vExt: Float64Array
  readonly vExt2: Float64Array
  readonly vExtK: Float64Array
  readonly s0VmSq: Float64Array
  readonly sqVmS0: Float64Array
  readonly sig0: Float64Array
  readonly s0Sig0S0: Float64Array
  readonly sigq: Float64Array
  readonly valq: Float64Array
  readonly valqSkq: Float64Array
  readonly skqValq: Float64Array
  readonly wAlM: Float64Array
  readonly v3Amm: Float64Array
  readonly leftV: Float64Array
  readonly jTmpA: Float64Array
  readonly jTmpB: Float64Array
  readonly dTmp: Float64Array
  readonly mTmpA: Float64Array
  readonly mTmpB: Float64Array
  readonly mTmpC: Float64Array
  readonly idxA: Int32Array
  readonly wtA: Float64Array
}

function createJet2Scratch(): Jet2Scratch {
  const f12 = () => new Float64Array(12)
  return {
    spP: f12(),
    cpP: f12(),
    spPk: f12(),
    cpPk: f12(),
    spPhk: f12(),
    cpPhk: f12(),
    spP1: f12(),
    spP1d1: f12(),
    spP1d2: f12(),
    cpP1: f12(),
    cpP1d1: f12(),
    cpP1d2: f12(),
    spPh: f12(),
    spPhd1: f12(),
    spPhd2: f12(),
    cpPh: f12(),
    cpPhd1: f12(),
    cpPhd2: f12(),
    spP0: f12(),
    spP0d1: f12(),
    spP0d2: f12(),
    cpP0: f12(),
    cpP0d1: f12(),
    cpP0d2: f12(),
    spPk1: f12(),
    spPk1d1: f12(),
    spPk1d2: f12(),
    cpPk1: f12(),
    cpPk1d1: f12(),
    cpPk1d2: f12(),
    spPkh: f12(),
    spPkhd1: f12(),
    spPkhd2: f12(),
    cpPkh: f12(),
    cpPkhd1: f12(),
    cpPkhd2: f12(),
    spPhk1: f12(),
    spPhk1d1: f12(),
    spPhk1d2: f12(),
    cpPhk1: f12(),
    cpPhk1d1: f12(),
    cpPhk1d2: f12(),
    spPhkh: f12(),
    spPhkhd1: f12(),
    spPhkhd2: f12(),
    cpPhkh: f12(),
    cpPhkhd1: f12(),
    cpPhkhd2: f12(),
    spPhk0: f12(),
    spPhk0d1: f12(),
    spPhk0d2: f12(),
    cpPhk0: f12(),
    cpPhk0d1: f12(),
    cpPhk0d2: f12(),
    sq: new Float64Array(48),
    skq: new Float64Array(48),
    vExt: new Float64Array(4 * 48),
    vExt2: new Float64Array(4 * 48),
    vExtK: new Float64Array(4 * 48),
    s0VmSq: new Float64Array(4 * 48),
    sqVmS0: new Float64Array(4 * 48),
    sig0: new Float64Array(16),
    s0Sig0S0: new Float64Array(16),
    sigq: new Float64Array(48),
    valq: new Float64Array(48),
    valqSkq: new Float64Array(48),
    skqValq: new Float64Array(48),
    wAlM: new Float64Array(48),
    v3Amm: new Float64Array(48),
    leftV: new Float64Array(48),
    jTmpA: new Float64Array(48),
    jTmpB: new Float64Array(48),
    dTmp: new Float64Array(16),
    mTmpA: new Float64Array(16),
    mTmpB: new Float64Array(16),
    mTmpC: new Float64Array(16),
    idxA: new Int32Array(12),
    wtA: new Float64Array(12),
  }
}

function accumJet2PhotonAxis(
  lp: LatticeParams,
  s0: Float64Array,
  sc: Jet2Scratch,
  ph: PhotonNode,
  val0Cache: Float64Array,
  val0Off: number,
  pOff: number,
  skOff: number,
  rho: number,
  muEnd: number,
  al: number,
  wk: number,
  wmK: number,
  vertC0: Float64Array,
  vertC2: Float64Array,
  contC0: Float64Array,
  contC2: Float64Array,
): void {
  const aAl = lp.a[al]!
  const aa = aAl * aAl
  const axAl = D4_AXIS_ROOTS[al]!
  for (let j = 0; j < 6; j++) {
    const idx = axAl[j]![0]
    sc.idxA[j] = idx
    sc.wtA[j] = aAl * axAl[j]![1] * ph.sc[idx]!
  }
  evalVertexJet2Sparse(
    lp,
    sc.spPhk1,
    sc.spPhk1d1,
    sc.spPhk1d2,
    sc.cpPhk1,
    sc.cpPhk1d1,
    sc.cpPhk1d2,
    sc.idxA,
    sc.wtA,
    6,
    1,
    rho,
    0,
    sc.valq,
    0,
  )
  dj2MulInto(sc.valq, 0, sc.skq, 0, sc.valqSkq, 0, sc.dTmp)
  dj2MulInto(sc.valqSkq, 0, sc.valq, 0, sc.jTmpA, 0, sc.dTmp)
  for (let j = 0; j < 48; j++) {
    sc.sigq[j] = sc.sigq[j]! - wk * sc.jTmpA[j]!
  }

  dMulVmVmInto(s0, skOff, val0Cache, val0Off, sc.mTmpA, 0)
  dMulVmVmInto(val0Cache, val0Off, s0, skOff, sc.mTmpB, 0)
  dMulInto(sc.mTmpA, 0, s0, pOff, sc.mTmpC, 0)
  dj2MulInto(sc.skq, 0, sc.valq, 0, sc.skqValq, 0, sc.dTmp)

  for (let mu = 0; mu < muEnd; mu++) {
    const aMu = lp.a[mu]!
    const mu48 = mu * 48
    if (al === mu) {
      for (let j = 0; j < 6; j++) {
        const idx = axAl[j]![0]
        sc.idxA[j] = idx
        sc.wtA[j] = aa * ph.sc[idx]!
      }
      evalVertexJet2Sparse(
        lp,
        sc.spPhkh,
        sc.spPhkhd1,
        sc.spPhkhd2,
        sc.cpPhkh,
        sc.cpPhkhd1,
        sc.cpPhkhd2,
        sc.idxA,
        sc.wtA,
        6,
        2,
        rho,
        1,
        sc.wAlM,
        0,
      )
      for (let j = 0; j < 6; j++) {
        const idx = axAl[j]![0]
        sc.idxA[j] = idx
        sc.wtA[j] = aa * aAl * axAl[j]![1] * ph.sc[idx]!
      }
      evalVertexJet2Sparse(
        lp,
        sc.spPhk0,
        sc.spPhk0d1,
        sc.spPhk0d2,
        sc.cpPhk0,
        sc.cpPhk0d1,
        sc.cpPhk0d2,
        sc.idxA,
        sc.wtA,
        6,
        3,
        rho,
        2,
        sc.v3Amm,
        0,
      )
    } else {
      const am = aAl * aMu
      const aMu2 = aMu * aMu
      const pr = d4PairRoots(al, mu)
      for (let j = 0; j < 2; j++) {
        const idx = pr[j]![0]
        sc.idxA[j] = idx
        sc.wtA[j] = am * pr[j]![1] * ph.sc[idx]!
      }
      evalVertexJet2Sparse(
        lp,
        sc.spPhkh,
        sc.spPhkhd1,
        sc.spPhkhd2,
        sc.cpPhkh,
        sc.cpPhkhd1,
        sc.cpPhkhd2,
        sc.idxA,
        sc.wtA,
        2,
        2,
        rho,
        1,
        sc.wAlM,
        0,
      )
      for (let j = 0; j < 2; j++) {
        const idx = pr[j]![0]
        const rAl = POS_D4_ROOTS[idx]![al]!
        sc.idxA[j] = idx
        sc.wtA[j] = aAl * rAl * aMu2 * ph.sc[idx]!
      }
      evalVertexJet2Sparse(
        lp,
        sc.spPhk0,
        sc.spPhk0d1,
        sc.spPhk0d2,
        sc.cpPhk0,
        sc.cpPhk0d1,
        sc.cpPhk0d2,
        sc.idxA,
        sc.wtA,
        2,
        3,
        rho,
        2,
        sc.v3Amm,
        0,
      )
    }

    dj2MulInto(sc.s0VmSq, mu48, sc.valqSkq, 0, sc.leftV, 0, sc.dTmp)
    dj2MulConstRightInto(sc.vExtK, mu48, sc.mTmpA, 0, sc.jTmpA, 0)
    const vC0 = dj2TraceMulC0(sc.leftV, 0, sc.jTmpA, 0)
    const vC2 = dj2TraceMulC2(sc.leftV, 0, sc.jTmpA, 0)

    dj2MulConstRightInto(sc.wAlM, 0, sc.mTmpA, 0, sc.jTmpA, 0)
    const c12_0 = -dj2TraceMulC0(sc.s0VmSq, mu48, sc.jTmpA, 0)
    const c12_2 = -dj2TraceMulC2(sc.s0VmSq, mu48, sc.jTmpA, 0)

    const c14_0 = -dj2TraceMulC0(sc.leftV, 0, sc.wAlM, 0)
    const c14_2 = -dj2TraceMulC2(sc.leftV, 0, sc.wAlM, 0)

    dj2MulInto(sc.wAlM, 0, sc.skqValq, 0, sc.jTmpA, 0, sc.dTmp)
    const c21_0 = -dj2TraceMulC0(sc.sqVmS0, mu48, sc.jTmpA, 0)
    const c21_2 = -dj2TraceMulC2(sc.sqVmS0, mu48, sc.jTmpA, 0)

    dj2MulConstLeftInto(sc.mTmpB, 0, sc.wAlM, 0, sc.jTmpA, 0)
    const c41_0 = -dj2TraceMulC0(sc.sqVmS0, mu48, sc.jTmpA, 0)
    const c41_2 = -dj2TraceMulC2(sc.sqVmS0, mu48, sc.jTmpA, 0)

    const c22_0 = dTraceMul(sc.v3Amm, 0, sc.mTmpC, 0)
    const c22_2 = dTraceMul(sc.v3Amm, 32, sc.mTmpC, 0)

    dj2MulConstLeftInto(s0, pOff, sc.wAlM, 0, sc.jTmpA, 0)
    dj2MulInto(sc.jTmpA, 0, sc.skq, 0, sc.jTmpB, 0, sc.dTmp)
    const c24_0 = dj2TraceMulC0(sc.jTmpB, 0, sc.wAlM, 0)
    const c24_2 = dj2TraceMulC2(sc.jTmpB, 0, sc.wAlM, 0)

    if (rho === mu) {
      vertC0[rho] = vertC0[rho]! + wmK * vC0
      contC0[rho] = contC0[rho]! + wmK * (c12_0 + c14_0 + c21_0 + c41_0 + c22_0 + c24_0)
    }
    const idx2 = mu * 2 + rho
    vertC2[idx2] = vertC2[idx2]! + wmK * vC2
    contC2[idx2] = contC2[idx2]! + wmK * (c12_2 + c14_2 + c21_2 + c41_2 + c22_2 + c24_2)
  }
}

function evalTsUnprojectedPhotonMoments(
  bundle: LatticeBundle,
  alpha: number,
): TsUnprojectedPhotonMoments {
  const { l, lp, bz, photons } = bundle
  const halfU = l / 2
  const l2 = l * l
  const l3 = l2 * l
  const eSq = 4.0 * Math.PI * alpha
  const vLat = l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!
  const dvol1 = eSq / vLat
  const dvol2 = dvol1 * dvol1

  const a2RootSum = new Float64Array(12)
  for (let ki = 0; ki < photons.length; ki++) {
    const ph = photons[ki]!
    for (let idx = 0; idx < 12; idx++) {
      const c0 = ROOT_C0[idx]!
      const c1 = ROOT_C1[idx]!
      const a2 = lp.a[c0]! * lp.a[c0]! + lp.a[c1]! * lp.a[c1]!
      a2RootSum[idx] = a2RootSum[idx]! + ph.wtInvDg * a2 * ph.sc2[idx]!
    }
  }

  const sc = createJet2Scratch()
  const val0Cache = new Float64Array(photons.length * 4 * 16)
  const skOffCache = new Int32Array(photons.length)

  const pi1C0 = new Float64Array(2)
  const pi1C2 = new Float64Array(8)
  const seC0 = new Float64Array(2)
  const seC2 = new Float64Array(8)
  const vertC0 = new Float64Array(2)
  const vertC2 = new Float64Array(8)
  const contC0 = new Float64Array(2)
  const contC2 = new Float64Array(8)

  for (let i0 = 0; i0 < halfU; i0++) {
    const n0 = halfU + i0
    for (let i1 = 0; i1 < halfU; i1++) {
      const n1 = halfU + i1
      for (let i2 = 0; i2 < halfU; i2++) {
        const n2 = halfU + i2
        for (let i3 = i2; i3 < halfU; i3++) {
          const n3 = halfU + i3
          const multRho1 = 16.0 * (i2 === i3 ? 1.0 : 2.0)
          const multRho0 =
            i1 <= i2 ? 16.0 * (i1 === i2 && i2 === i3 ? 1.0 : i1 === i2 || i2 === i3 ? 3.0 : 6.0) : 0.0
          const pOff = (n0 * l3 + n1 * l2 + n2 * l + n3) * 16
          evalRootTrig(bz.angles[n0]!, bz.angles[n1]!, bz.angles[n2]!, bz.angles[n3]!, sc.spP, sc.cpP)

          evalVertexFromTrig(lp, sc.spP, sc.cpP, a2RootSum, 2, sc.sig0, 0)
          for (let j = 0; j < 16; j++) {
            sc.sig0[j] = 0.5 * sc.sig0[j]!
          }

          for (let ki = 0; ki < photons.length; ki++) {
            const ph = photons[ki]!
            const wk = ph.wtInvDg
            addTrigInto(sc.spP, sc.cpP, ph.spHk, ph.cpHk, sc.spPhk, sc.cpPhk)
            const k0 = n0 + ph.mm0 >= l ? n0 + ph.mm0 - l : n0 + ph.mm0
            const k1 = n1 + ph.mm1 >= l ? n1 + ph.mm1 - l : n1 + ph.mm1
            const k2 = n2 + ph.mm2 >= l ? n2 + ph.mm2 - l : n2 + ph.mm2
            const k3 = n3 + ph.mm3 >= l ? n3 + ph.mm3 - l : n3 + ph.mm3
            const skOff = (k0 * l3 + k1 * l2 + k2 * l + k3) * 16
            skOffCache[ki] = skOff
            for (let al = 0; al < 4; al++) {
              const aAl = lp.a[al]!
              const axAl = D4_AXIS_ROOTS[al]!
              for (let j = 0; j < 6; j++) {
                const idx = axAl[j]![0]
                sc.idxA[j] = idx
                sc.wtA[j] = aAl * axAl[j]![1] * ph.sc[idx]!
              }
              const vOff = (ki * 4 + al) * 16
              evalVertexSparse(lp, sc.spPhk, sc.cpPhk, sc.idxA, sc.wtA, 6, 1, val0Cache, vOff)
              dMulVmVmInto(val0Cache, vOff, bz.s0, skOff, sc.mTmpA, 0)
              dMulInto(sc.mTmpA, 0, val0Cache, vOff, sc.mTmpB, 0)
              for (let j = 0; j < 16; j++) {
                sc.sig0[j] = sc.sig0[j]! - wk * sc.mTmpB[j]!
              }
            }
          }
          dMulInto(bz.s0, pOff, sc.sig0, 0, sc.mTmpA, 0)
          dMulInto(sc.mTmpA, 0, bz.s0, pOff, sc.s0Sig0S0, 0)

          for (let rho = 0; rho < 2; rho++) {
            const mult = rho === 0 ? multRho0 : multRho1
            if (mult === 0.0) continue
            const muEnd = rho === 0 ? 4 : 3
            evalRootTrigJet2(
              lp, sc.spP, sc.cpP, rho, 1.0,
              sc.spP1, sc.spP1d1, sc.spP1d2, sc.cpP1, sc.cpP1d1, sc.cpP1d2,
            )
            evalRootTrigJet2(
              lp, sc.spP, sc.cpP, rho, 0.5,
              sc.spPh, sc.spPhd1, sc.spPhd2, sc.cpPh, sc.cpPhd1, sc.cpPhd2,
            )
            evalRootTrigJet2(
              lp, sc.spP, sc.cpP, rho, 0.0,
              sc.spP0, sc.spP0d1, sc.spP0d2, sc.cpP0, sc.cpP0d1, sc.cpP0d2,
            )
            evalS0Jet2(lp, sc.spP1, sc.spP1d1, sc.spP1d2, sc.cpP1, sc.cpP1d1, sc.cpP1d2, sc.sq, 0)

            for (let mu = 0; mu < muEnd; mu++) {
              const aMu = lp.a[mu]!
              const aaMu = aMu * aMu
              const axMu = D4_AXIS_ROOTS[mu]!
              const mu48 = mu * 48
              for (let j = 0; j < 6; j++) {
                sc.idxA[j] = axMu[j]![0]
                sc.wtA[j] = aMu * axMu[j]![1]
              }
              evalVertexJet2Sparse(
                lp, sc.spPh, sc.spPhd1, sc.spPhd2, sc.cpPh, sc.cpPhd1, sc.cpPhd2,
                sc.idxA, sc.wtA, 6, 1, rho, 1, sc.vExt, mu48,
              )
              for (let j = 0; j < 6; j++) {
                sc.idxA[j] = axMu[j]![0]
                sc.wtA[j] = aaMu
              }
              evalVertexJet2Sparse(
                lp, sc.spP0, sc.spP0d1, sc.spP0d2, sc.cpP0, sc.cpP0d1, sc.cpP0d2,
                sc.idxA, sc.wtA, 6, 2, rho, 2, sc.vExt2, mu48,
              )
              dj2MulInto(sc.vExt, mu48, sc.sq, 0, sc.jTmpA, 0, sc.dTmp)
              dj2MulConstLeftInto(bz.s0, pOff, sc.jTmpA, 0, sc.s0VmSq, mu48)
              dj2MulInto(sc.sq, 0, sc.vExt, mu48, sc.jTmpB, 0, sc.dTmp)
              dj2MulConstRightInto(sc.jTmpB, 0, bz.s0, pOff, sc.sqVmS0, mu48)

              dj2MulConstRightInto(sc.vExt, mu48, bz.s0, pOff, sc.jTmpB, 0)
              const d1_0 =
                dj2TraceMulC0(sc.jTmpA, 0, sc.jTmpB, 0) - dTraceMul(sc.vExt2, mu48, bz.s0, pOff)
              const d1_2 =
                dj2TraceMulC2(sc.jTmpA, 0, sc.jTmpB, 0) - dTraceMul(sc.vExt2, mu48 + 32, bz.s0, pOff)
              if (rho === mu) {
                pi1C0[rho] = pi1C0[rho]! + mult * d1_0
              }
              pi1C2[mu * 2 + rho] = pi1C2[mu * 2 + rho]! + mult * d1_2

              // Hoisted k-linear contact terms cb12 + cb3
              for (let j = 0; j < 6; j++) {
                const idx = axMu[j]![0]
                sc.idxA[j] = idx
                sc.wtA[j] = aMu * axMu[j]![1] * a2RootSum[idx]!
              }
              evalVertexJet2Sparse(
                lp, sc.spPh, sc.spPhd1, sc.spPhd2, sc.cpPh, sc.cpPhd1, sc.cpPhd2,
                sc.idxA, sc.wtA, 6, 3, rho, 1, sc.jTmpA, 0,
              )
              for (let j = 0; j < 48; j++) {
                sc.jTmpB[j] = sc.s0VmSq[mu48 + j]! + sc.sqVmS0[mu48 + j]!
              }
              const cb12_0 = 0.5 * dj2TraceMulC0(sc.jTmpB, 0, sc.jTmpA, 0)
              const cb12_2 = 0.5 * dj2TraceMulC2(sc.jTmpB, 0, sc.jTmpA, 0)

              for (let j = 0; j < 6; j++) {
                const idx = axMu[j]![0]
                sc.idxA[j] = idx
                sc.wtA[j] = aaMu * a2RootSum[idx]!
              }
              evalVertexJet2Sparse(
                lp, sc.spP0, sc.spP0d1, sc.spP0d2, sc.cpP0, sc.cpP0d1, sc.cpP0d2,
                sc.idxA, sc.wtA, 6, 4, rho, 2, sc.jTmpA, 0,
              )
              const cb3_0 = -0.5 * dTraceMul(sc.jTmpA, 0, bz.s0, pOff)
              const cb3_2 = -0.5 * dTraceMul(sc.jTmpA, 32, bz.s0, pOff)
              if (rho === mu) {
                contC0[rho] = contC0[rho]! + mult * (cb12_0 + cb3_0)
              }
              contC2[mu * 2 + rho] = contC2[mu * 2 + rho]! + mult * (cb12_2 + cb3_2)
            }

            // Hoisted k-linear tadpole term of sigq
            for (let idx = 0; idx < 12; idx++) {
              sc.idxA[idx] = idx
              sc.wtA[idx] = a2RootSum[idx]!
            }
            evalVertexJet2Sparse(
              lp, sc.spP1, sc.spP1d1, sc.spP1d2, sc.cpP1, sc.cpP1d1, sc.cpP1d2,
              sc.idxA, sc.wtA, 12, 2, rho, 0, sc.sigq, 0,
            )
            for (let j = 0; j < 48; j++) {
              sc.sigq[j] = 0.5 * sc.sigq[j]!
            }

            for (let ki = 0; ki < photons.length; ki++) {
              const ph = photons[ki]!
              const wk = ph.wtInvDg
              const wmK = mult * wk
              addTrigInto(sc.spP, sc.cpP, ph.spK, ph.cpK, sc.spPk, sc.cpPk)
              addTrigInto(sc.spP, sc.cpP, ph.spHk, ph.cpHk, sc.spPhk, sc.cpPhk)
              evalRootTrigJet2(
                lp, sc.spPk, sc.cpPk, rho, 1.0,
                sc.spPk1, sc.spPk1d1, sc.spPk1d2, sc.cpPk1, sc.cpPk1d1, sc.cpPk1d2,
              )
              evalRootTrigJet2(
                lp, sc.spPk, sc.cpPk, rho, 0.5,
                sc.spPkh, sc.spPkhd1, sc.spPkhd2, sc.cpPkh, sc.cpPkhd1, sc.cpPkhd2,
              )
              evalRootTrigJet2(
                lp, sc.spPhk, sc.cpPhk, rho, 1.0,
                sc.spPhk1, sc.spPhk1d1, sc.spPhk1d2, sc.cpPhk1, sc.cpPhk1d1, sc.cpPhk1d2,
              )
              evalRootTrigJet2(
                lp, sc.spPhk, sc.cpPhk, rho, 0.5,
                sc.spPhkh, sc.spPhkhd1, sc.spPhkhd2, sc.cpPhkh, sc.cpPhkhd1, sc.cpPhkhd2,
              )
              evalRootTrigJet2(
                lp, sc.spPhk, sc.cpPhk, rho, 0.0,
                sc.spPhk0, sc.spPhk0d1, sc.spPhk0d2, sc.cpPhk0, sc.cpPhk0d1, sc.cpPhk0d2,
              )
              evalS0Jet2(lp, sc.spPk1, sc.spPk1d1, sc.spPk1d2, sc.cpPk1, sc.cpPk1d1, sc.cpPk1d2, sc.skq, 0)

              for (let mu = 0; mu < muEnd; mu++) {
                const aMu = lp.a[mu]!
                const axMu = D4_AXIS_ROOTS[mu]!
                for (let j = 0; j < 6; j++) {
                  sc.idxA[j] = axMu[j]![0]
                  sc.wtA[j] = aMu * axMu[j]![1]
                }
                evalVertexJet2Sparse(
                  lp, sc.spPkh, sc.spPkhd1, sc.spPkhd2, sc.cpPkh, sc.cpPkhd1, sc.cpPkhd2,
                  sc.idxA, sc.wtA, 6, 1, rho, 1, sc.vExtK, mu * 48,
                )
              }

              const skOff = skOffCache[ki]!
              for (let al = 0; al < 4; al++) {
                accumJet2PhotonAxis(
                  lp,
                  bz.s0,
                  sc,
                  ph,
                  val0Cache,
                  (ki * 4 + al) * 16,
                  pOff,
                  skOff,
                  rho,
                  muEnd,
                  al,
                  wk,
                  wmK,
                  vertC0,
                  vertC2,
                  contC0,
                  contC2,
                )
              }
            }

            dj2MulInto(sc.sq, 0, sc.sigq, 0, sc.jTmpA, 0, sc.dTmp)
            dj2MulInto(sc.jTmpA, 0, sc.sq, 0, sc.leftV, 0, sc.dTmp)
            for (let mu = 0; mu < muEnd; mu++) {
              const mu48 = mu * 48
              dj2MulInto(sc.vExt, mu48, sc.leftV, 0, sc.jTmpA, 0, sc.dTmp)
              dj2MulConstRightInto(sc.vExt, mu48, bz.s0, pOff, sc.jTmpB, 0)
              const t1_0 = dj2TraceMulC0(sc.jTmpA, 0, sc.jTmpB, 0)
              const t1_2 = dj2TraceMulC2(sc.jTmpA, 0, sc.jTmpB, 0)

              dj2MulInto(sc.vExt, mu48, sc.sq, 0, sc.jTmpA, 0, sc.dTmp)
              dj2MulConstRightInto(sc.vExt, mu48, sc.s0Sig0S0, 0, sc.jTmpB, 0)
              const t2_0 = dj2TraceMulC0(sc.jTmpA, 0, sc.jTmpB, 0)
              const t2_2 = dj2TraceMulC2(sc.jTmpA, 0, sc.jTmpB, 0)

              const t3_0 = dTraceMul(sc.vExt2, mu48, sc.s0Sig0S0, 0)
              const t3_2 = dTraceMul(sc.vExt2, mu48 + 32, sc.s0Sig0S0, 0)

              if (rho === mu) {
                seC0[rho] = seC0[rho]! - mult * (t1_0 + t2_0 - t3_0)
              }
              seC2[mu * 2 + rho] = seC2[mu * 2 + rho]! - mult * (t1_2 + t2_2 - t3_2)
            }
          }
        }
      }
    }
  }

  const makeShift = (c2: Float64Array, scale: number): PhotonShiftJson => {
    const zeT = (scale * (c2[1 * 2 + 0]! + c2[2 * 2 + 0]! + c2[3 * 2 + 0]!)) / 3.0
    const zeS = scale * c2[0 * 2 + 1]!
    const ze = 0.5 * (zeT + zeS)
    const zb = scale * c2[2 * 2 + 1]!
    return {
      ze,
      ze_t: zeT,
      ze_s: zeS,
      abs_ze_t_minus_ze_s: Math.abs(zeT - zeS),
      zb,
      split: zb - ze,
    }
  }

  const fullC2 = new Float64Array(8)
  for (let i = 0; i < 8; i++) {
    fullC2[i] = seC2[i]! + vertC2[i]! + contC2[i]!
  }
  const pi1C0Max = Math.max(Math.abs(dvol1 * pi1C0[0]!), Math.abs(dvol1 * pi1C0[1]!))
  const pi2C0Max = Math.max(
    Math.abs(dvol2 * (seC0[0]! + vertC0[0]! + contC0[0]!)),
    Math.abs(dvol2 * (seC0[1]! + vertC0[1]! + contC0[1]!)),
  )
  const pi2LongMax = Math.max(Math.abs(dvol2 * fullC2[0 * 2 + 0]!), Math.abs(dvol2 * fullC2[1 * 2 + 1]!))
  const full2Loop = makeShift(fullC2, dvol2)
  const ratio = pi2LongMax / Math.max(Math.abs(full2Loop.ze), 1e-30)

  return {
    one_loop: makeShift(pi1C2, dvol1),
    se: makeShift(seC2, dvol2),
    vertex: makeShift(vertC2, dvol2),
    contact: makeShift(contC2, dvol2),
    full_2loop: full2Loop,
    pi1_c0_max: pi1C0Max,
    pi2_c0_max: pi2C0Max,
    pi2_long_max: pi2LongMax,
    pi2_long_over_ze_ratio: ratio,
  }
}

function checkPhotonShiftConsistency(label: string, s: PhotonShiftJson, isWf4: boolean): void {
  assert(Math.abs(s.ze - 0.5 * (s.ze_t + s.ze_s)) < 1e-16, `${label} ze != 0.5*(ze_t+ze_s)`)
  assert(
    Math.abs(s.abs_ze_t_minus_ze_s - Math.abs(s.ze_t - s.ze_s)) < 1e-16,
    `${label} abs_ze_t_minus_ze_s mismatch`,
  )
  assert(Math.abs(s.split - (s.zb - s.ze)) < 1e-16, `${label} split != zb - ze`)
  if (isWf4) {
    assert(s.abs_ze_t_minus_ze_s < 1e-16, `${label} W(F4) |ze_t - ze_s| >= 1e-16: ${s.abs_ze_t_minus_ze_s}`)
    assert(Math.abs(s.split) < 1e-16, `${label} W(F4) photon split >= 1e-16: ${s.split}`)
  }
}

function checkPhotonShiftMatch(label: string, ts: PhotonShiftJson, rust: PhotonShiftJson): void {
  assert(Math.abs(ts.ze - rust.ze) < 1e-12, `${label} ze TS/Rust mismatch: ${ts.ze} vs ${rust.ze}`)
  assert(Math.abs(ts.ze_t - rust.ze_t) < 1e-12, `${label} ze_t TS/Rust mismatch`)
  assert(Math.abs(ts.ze_s - rust.ze_s) < 1e-12, `${label} ze_s TS/Rust mismatch`)
  assert(Math.abs(ts.zb - rust.zb) < 1e-12, `${label} zb TS/Rust mismatch: ${ts.zb} vs ${rust.zb}`)
  assert(Math.abs(ts.split - rust.split) < 1e-12, `${label} split TS/Rust mismatch`)
}

function checkRowAlgebraicConsistency(label: string, r: TwoLoopRowJson, isWf4: boolean): void {
  const dc1 = r.fermion_1loop.split - 0.5 * r.photon_1loop.split
  const dc21pi = r.fermion_2loop_full.split - 0.5 * r.photon_2loop_full.split
  const dc2Cross =
    -r.fermion_1loop.z00 * r.fermion_1loop.split +
    0.125 * r.photon_1loop.split * (r.photon_1loop.zb + 3.0 * r.photon_1loop.ze)
  const dc2Tot = dc21pi + dc2Cross

  assert(Math.abs(r.delta_c_1loop - dc1) < 1e-15, `${label} delta_c_1loop mismatch`)
  assert(Math.abs(r.delta_c_2loop_full_1pi - dc21pi) < 1e-15, `${label} delta_c_2loop_full_1pi mismatch`)
  assert(Math.abs(r.delta_c_2loop_cross_term - dc2Cross) < 1e-15, `${label} delta_c_2loop_cross_term mismatch`)
  assert(Math.abs(r.delta_c_2loop_full_total - dc2Tot) < 1e-15, `${label} delta_c_2loop_full_total mismatch`)
  assert(
    Math.abs(
      r.photon_2loop_full.ze - (r.photon_2loop_se.ze + r.photon_2loop_vertex.ze + r.photon_2loop_contact.ze),
    ) < 1e-15,
    `${label} photon ze sum mismatch`,
  )
  assert(
    Math.abs(
      r.photon_2loop_full.zb - (r.photon_2loop_se.zb + r.photon_2loop_vertex.zb + r.photon_2loop_contact.zb),
    ) < 1e-15,
    `${label} photon zb sum mismatch`,
  )
  const expectedRatio = r.photon_pi2_long_max / Math.max(Math.abs(r.photon_2loop_full.ze), 1e-30)
  assert(
    Math.abs(r.photon_pi2_long_over_ze_ratio - expectedRatio) < 1e-12,
    `${label} photon_pi2_long_over_ze_ratio mismatch`,
  )
  checkPhotonShiftConsistency(`${label} 1-loop`, r.photon_1loop, isWf4)
  checkPhotonShiftConsistency(`${label} 2-loop SE`, r.photon_2loop_se, isWf4)
  checkPhotonShiftConsistency(`${label} 2-loop vertex`, r.photon_2loop_vertex, isWf4)
  checkPhotonShiftConsistency(`${label} 2-loop contact`, r.photon_2loop_contact, isWf4)
  checkPhotonShiftConsistency(`${label} 2-loop full`, r.photon_2loop_full, isWf4)
  assert(r.tree_level_speed_mismatch < 1e-14, `${label} tree mismatch too large`)
  assert(r.pi1_ward_all_k_max_abs < 1e-15, `${label} 1-loop Ward residual too large`)

  if (isWf4) {
    assert(r.abs_delta_c_1loop < 1e-16, `${label} W(F4) 1-loop delta_c too large`)
    assert(r.abs_delta_c_2loop_full_1pi < 1e-16, `${label} W(F4) 2-loop 1PI delta_c too large`)
    assert(r.abs_delta_c_2loop_full_total < 1e-16, `${label} W(F4) 2-loop total delta_c too large`)
  } else {
    assert(r.abs_delta_c_1loop > 1e-3, `${label} Collins 1-loop delta_c too small`)
    assert(r.abs_delta_c_2loop_full_1pi > 1e-5, `${label} Collins 2-loop 1PI delta_c too small`)
    assert(r.abs_delta_c_2loop_full_total > 1e-6, `${label} Collins 2-loop total delta_c too small`)
    assert(r.abs_delta_c_2loop_full_total / CRAB_LIMIT > 1e9, `${label} Collins Crab violation < 1e9`)
  }
}

function runGate2(art: RustArtifact, bundleWf4: LatticeBundle, bundleCol: LatticeBundle): void {
  const t0 = performance.now()
  const p1 = art.part1_complete_twoloop_qed

  const tsWardWf4 = evalTsUnprojected2LoopWard(bundleWf4, ALPHA_QED)
  const tsWardCol = evalTsUnprojected2LoopWard(bundleCol, ALPHA_QED)
  const tsMomWf4 = evalTsUnprojectedPhotonMoments(bundleWf4, ALPHA_QED)
  const tsMomCol = evalTsUnprojectedPhotonMoments(bundleCol, ALPHA_QED)

  // Verify independent TS unprojected 1-loop and 2-loop photon moments match Rust JSON (< 1e-12)
  for (const [label, ts, r] of [
    ['L4 W(F4)', tsMomWf4, p1.l4_wf4],
    ['L4 Collins', tsMomCol, p1.l4_collins_125],
  ] as const) {
    checkPhotonShiftMatch(`${label} photon 1-loop`, ts.one_loop, r.photon_1loop)
    checkPhotonShiftMatch(`${label} photon 2-loop SE`, ts.se, r.photon_2loop_se)
    checkPhotonShiftMatch(`${label} photon 2-loop vertex`, ts.vertex, r.photon_2loop_vertex)
    checkPhotonShiftMatch(`${label} photon 2-loop contact`, ts.contact, r.photon_2loop_contact)
    checkPhotonShiftMatch(`${label} photon 2-loop full`, ts.full_2loop, r.photon_2loop_full)
    assert(Math.abs(ts.pi1_c0_max - r.photon_pi1_c0_max) < 1e-12, `${label} pi1_c0 TS/Rust mismatch`)
    assert(Math.abs(ts.pi2_c0_max - r.photon_pi2_c0_max) < 1e-12, `${label} pi2_c0 TS/Rust mismatch`)
    assert(Math.abs(ts.pi2_long_max - r.photon_pi2_long_max) < 1e-12, `${label} pi2_long TS/Rust mismatch`)
  }

  const rWardWf4 = p1.l4_wf4.photon_2loop_ward
  const rWardCol = p1.l4_collins_125.photon_2loop_ward
  assert(rWardWf4 !== null && rWardCol !== null, 'L4 Ward audits must be non-null')

  for (const [label, ts, rust] of [
    ['L4 W(F4)', tsWardWf4, rWardWf4],
    ['L4 Collins', tsWardCol, rWardCol],
  ] as const) {
    assert(ts.se_max_abs > 1e-6, `${label} TS |q.Pi_SE| must be > 1e-6, got ${ts.se_max_abs}`)
    assert(ts.vertex_max_abs > 1e-9, `${label} TS |q.Pi_vertex| must be > 1e-9, got ${ts.vertex_max_abs}`)
    assert(ts.se_plus_vertex_max_abs > 1e-6, `${label} TS |q.(SE+vertex)| must be > 1e-6`)
    assert(ts.full_sum_max_abs < 1e-15, `${label} TS |q.Pi_full| must be < 1e-15, got ${ts.full_sum_max_abs}`)
    assert(ts.cancellation_orders_log10 > 13.0, `${label} TS cancellation < 13 dec: ${ts.cancellation_orders_log10}`)
    assert(Math.abs(ts.se_max_abs - rust.se_max_abs) < 1e-12, `${label} Ward SE TS/Rust mismatch`)
    assert(Math.abs(ts.vertex_max_abs - rust.vertex_max_abs) < 1e-12, `${label} Ward vertex TS/Rust mismatch`)
    assert(Math.abs(ts.contact_max_abs - rust.contact_max_abs) < 1e-12, `${label} Ward contact TS/Rust mismatch`)
    assert(rust.full_sum_max_abs < 1e-15, `${label} Rust Ward full sum >= 1e-15`)
    assert(rust.cancellation_orders_log10 > 13.0, `${label} Rust Ward cancellation < 13 dec`)
  }

  checkRowAlgebraicConsistency('L4 W(F4)', p1.l4_wf4, true)
  checkRowAlgebraicConsistency('L4 Collins 1.25', p1.l4_collins_125, false)
  checkRowAlgebraicConsistency('L4 Collins 1.25 2a', p1.l4_collins_125_2alpha, false)

  const sr = p1.scaling_ratios_2alpha
  assert(Math.abs(sr.delta_c_1loop - 2.0) < 1e-11, `1-loop scaling ratio != 2: ${sr.delta_c_1loop}`)
  for (const [k, v] of [
    ['photon_se', sr.photon_se],
    ['photon_vertex', sr.photon_vertex],
    ['photon_contact', sr.photon_contact],
    ['photon_full', sr.photon_full],
    ['delta_c_2loop_full_1pi', sr.delta_c_2loop_full_1pi],
    ['delta_c_2loop_cross_term', sr.delta_c_2loop_cross_term],
    ['delta_c_2loop_full_total', sr.delta_c_2loop_full_total],
  ] as const) {
    assert(Math.abs(v - 4.0) < 1e-11, `2-loop scaling ratio ${k} != 4: ${v}`)
  }

  if (art.mode === 'full') {
    assert(
      p1.l4_collins_080 !== null &&
        p1.l6_wf4 !== null &&
        p1.l6_collins_125 !== null &&
        p1.l8_wf4_photon !== null &&
        p1.l8_collins_125_photon !== null,
      'Full mode missing L4/L6/L8 rows',
    )
    checkRowAlgebraicConsistency('L4 Collins 0.80', p1.l4_collins_080, false)
    checkRowAlgebraicConsistency('L6 W(F4)', p1.l6_wf4, true)
    checkRowAlgebraicConsistency('L6 Collins 1.25', p1.l6_collins_125, false)
    assert(
      p1.l4_collins_125.delta_c_1loop * p1.l4_collins_080.delta_c_1loop < 0,
      'Collins a_t=1.25 vs 0.80 must have opposite 1-loop speed shift sign',
    )
    assert(
      p1.l4_collins_125.delta_c_2loop_full_total * p1.l4_collins_080.delta_c_2loop_full_total < 0,
      'Collins a_t=1.25 vs 0.80 must have opposite 2-loop total speed shift sign',
    )
    assert(p1.l6_wf4.photon_2loop_ward !== null, 'L6 W(F4) Ward audit must be non-null in full mode')
    assert(p1.l6_wf4.photon_2loop_ward.se_max_abs > 1e-6, 'L6 Ward SE too small')
    assert(p1.l6_wf4.photon_2loop_ward.vertex_max_abs > 1e-9, 'L6 Ward vertex too small')
    assert(p1.l6_wf4.photon_2loop_ward.full_sum_max_abs < 1e-15, 'L6 Ward full sum too large')
    assert(p1.l6_wf4.photon_2loop_ward.cancellation_orders_log10 > 12.5, 'L6 Ward cancellation < 12.5 dec')

    // Exponential finite-volume aliasing convergence L = 4 -> L = 6 -> L = 8
    const w4 = p1.l4_wf4
    const w6 = p1.l6_wf4
    const w8 = p1.l8_wf4_photon
    checkPhotonShiftConsistency('L8 W(F4) 1-loop', w8.photon_1loop, true)
    checkPhotonShiftConsistency('L8 W(F4) 2-loop full', w8.photon_2loop_full, true)
    assert(w4.photon_pi2_c0_max / w6.photon_pi2_c0_max > 15.0, 'W(F4) pi2_c0 L4->L6 decay < 15x')
    assert(w6.photon_pi2_c0_max / w8.photon_pi2_c0_max > 25.0, 'W(F4) pi2_c0 L6->L8 decay < 25x')
    assert(w4.photon_pi2_long_max / w6.photon_pi2_long_max > 6.0, 'W(F4) pi2_long L4->L6 decay < 6x')
    assert(w6.photon_pi2_long_max / w8.photon_pi2_long_max > 15.0, 'W(F4) pi2_long L6->L8 decay < 15x')
    assert(w6.photon_pi2_long_over_ze_ratio < w4.photon_pi2_long_over_ze_ratio, 'W(F4) aliasing ratio did not decay L4->L6')
    assert(w8.photon_pi2_long_over_ze_ratio < 0.05, `W(F4) L8 aliasing ratio >= 0.05: ${w8.photon_pi2_long_over_ze_ratio}`)

    const c4 = p1.l4_collins_125
    const c6 = p1.l6_collins_125
    const c8 = p1.l8_collins_125_photon
    checkPhotonShiftConsistency('L8 Collins 1-loop', c8.photon_1loop, false)
    checkPhotonShiftConsistency('L8 Collins 2-loop full', c8.photon_2loop_full, false)
    assert(c4.photon_pi2_c0_max / c6.photon_pi2_c0_max > 15.0, 'Collins pi2_c0 L4->L6 decay < 15x')
    assert(c6.photon_pi2_c0_max / c8.photon_pi2_c0_max > 25.0, 'Collins pi2_c0 L6->L8 decay < 25x')
    assert(c4.photon_pi2_long_max / c6.photon_pi2_long_max > 6.0, 'Collins pi2_long L4->L6 decay < 6x')
    assert(c6.photon_pi2_long_max / c8.photon_pi2_long_max > 15.0, 'Collins pi2_long L6->L8 decay < 15x')
    assert(c8.photon_pi2_long_over_ze_ratio < 0.05, `Collins L8 aliasing ratio >= 0.05: ${c8.photon_pi2_long_over_ze_ratio}`)
    assert(
      c4.photon_2loop_full.abs_ze_t_minus_ze_s / c6.photon_2loop_full.abs_ze_t_minus_ze_s > 10.0,
      'Collins |ze_t - ze_s| L4->L6 decay < 10x',
    )
    assert(
      c6.photon_2loop_full.abs_ze_t_minus_ze_s / c8.photon_2loop_full.abs_ze_t_minus_ze_s > 15.0,
      'Collins |ze_t - ze_s| L6->L8 decay < 15x',
    )
  }

  const l8Tag =
    p1.l8_wf4_photon !== null
      ? `, L8 long/|Z_E|=${p1.l8_wf4_photon.photon_pi2_long_over_ze_ratio.toFixed(4)} (<0.05)`
      : ''

  recordGate(
    'FTQ-G2',
    'Tier A/B',
    'Independent TS Unprojected 2-Loop Photon Ward Cancellation, DiracJet2 Moments & Finite-Volume Convergence',
    true,
    `L4 W(F4) Ward SE=${tsWardWf4.se_max_abs.toExponential(2)}, V=${tsWardWf4.vertex_max_abs.toExponential(2)}, sum=${tsWardWf4.full_sum_max_abs.toExponential(2)} (${tsWardWf4.cancellation_orders_log10.toFixed(2)} dec), TS Jet2 Z_E/Z_B match <1e-12${l8Tag}, |dc2_tot|=${p1.l4_wf4.abs_delta_c_2loop_full_total.toExponential(2)} vs Collins=${p1.l4_collins_125.delta_c_2loop_full_total.toExponential(3)} (exact 4x)`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-G3: INDEPENDENT TS OS REFLECTION POSITIVITY, KALLEN-LEHMANN & BOTH NEGATIVE CONTROLS
// =================================================================================================

function jacobiMinEigenvalue(mat: readonly (readonly number[])[]): number {
  const n = mat.length
  const a = mat.map((row) => [...row])
  for (let sweep = 0; sweep < 150; sweep++) {
    let maxOff = 0.0
    let p = 0
    let q = 1
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const v = Math.abs(a[i]![j]!)
        if (v > maxOff) {
          maxOff = v
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-15) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const tau = (aqq - app) / (2.0 * apq)
    const t = tau >= 0 ? 1.0 / (tau + Math.hypot(1.0, tau)) : -1.0 / (-tau + Math.hypot(1.0, tau))
    const c = 1.0 / Math.hypot(1.0, t)
    const s = t * c
    for (let k = 0; k < n; k++) {
      if (k === p || k === q) continue
      const akp = a[k]![p]!
      const akq = a[k]![q]!
      a[k]![p] = c * akp - s * akq
      a[p]![k] = a[k]![p]!
      a[k]![q] = s * akp + c * akq
      a[q]![k] = a[k]![q]!
    }
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0.0
    a[q]![p] = 0.0
  }
  let minEig = Infinity
  for (let i = 0; i < n; i++) {
    if (a[i]![i]! < minEig) minEig = a[i]![i]!
  }
  return minEig
}

function choleskyOk(mat: readonly (readonly number[])[]): boolean {
  const n = mat.length
  const l: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = mat[i]![j]!
      for (let k = 0; k < j; k++) {
        s -= l[i]![k]! * l[j]![k]!
      }
      if (i === j) {
        if (s <= 0.0) return false
        l[i]![j] = Math.sqrt(s)
      } else {
        l[i]![j] = s / l[j]![j]!
      }
    }
  }
  return true
}

function det3(m: readonly (readonly number[])[]): number {
  return (
    m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) -
    m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) +
    m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!)
  )
}

type D4ScalarMode = {
  readonly aP: number
  readonly bP: number
  readonly energy: number
  readonly amp: number
}

function d4ScalarMode(pSp: readonly [number, number, number], mSc: number): D4ScalarMode {
  const bP = (2.0 / 3.0) * (Math.cos(pSp[0]) + Math.cos(pSp[1]) + Math.cos(pSp[2]))
  let aP = mSc * mSc + 2.0
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      aP += (2.0 / 3.0) * (1.0 - Math.cos(pSp[i]!) * Math.cos(pSp[j]!))
    }
  }
  const absB = Math.abs(bP)
  assert(absB > 1e-12 && aP > absB, 'Massive D_4 scalar propagator requires a_p > |b_p| > 0')
  const energy = Math.acosh(aP / absB)
  const amp = 1.0 / (absB * Math.sinh(energy))
  return { aP, bP, energy, amp }
}

function d4ScalarPropExact(mode: D4ScalarMode, tau: number): number {
  const sign = mode.bP < 0.0 && tau % 2 === 1 ? -1.0 : 1.0
  return sign * mode.amp * Math.exp(-mode.energy * tau)
}

function d4ScalarPropFourier(mode: D4ScalarMode, tau: number, nQuad: number): number {
  let s = 0.0
  for (let m = 0; m < nQuad; m++) {
    const k0 = -Math.PI + (m + 0.5) * ((2.0 * Math.PI) / nQuad)
    s += Math.cos(k0 * tau) / (mode.aP - mode.bP * Math.cos(k0))
  }
  return s / nQuad
}

function buildD4SmearedGram(
  times: readonly number[],
  weights: readonly number[],
  modes: readonly D4ScalarMode[],
  stepMult: number,
): number[][] {
  return times.map((ti) =>
    times.map((tj) => {
      const tau = stepMult * (ti + tj)
      let acc = 0.0
      for (let a = 0; a < weights.length; a++) {
        acc += weights[a]! * d4ScalarPropExact(modes[a]!, tau)
      }
      return acc
    }),
  )
}

function runGate3(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_os_and_kallen_lehmann
  const mSc = 0.6
  const nQuad = 512

  // 1a. IR single-step domain (b_p > 0): exact positive decay G_E(tau, p) > 0
  const irMode = d4ScalarMode([0.25, 0.35, 0.15], mSc)
  assert(irMode.bP > 0.0 && Math.abs(irMode.bP - p2.d4_prop_ir_b_p) < 1e-12, 'IR b_p mismatch')
  let fourierErr = 0.0
  const irTauVals: number[] = []
  for (const tau of [1, 2, 3]) {
    const gNum = d4ScalarPropFourier(irMode, tau, nQuad)
    const gExact = d4ScalarPropExact(irMode, tau)
    assert(Number.isFinite(gExact) && gExact > 0.0, `IR D4 prop must be positive at tau=${tau}`)
    fourierErr = Math.max(fourierErr, Math.abs(gNum - gExact))
    irTauVals.push(gExact)
  }
  assert(fourierErr < 1e-13, `D_4 IR propagator Fourier error too large: ${fourierErr}`)
  assert(Math.abs(irTauVals[0]! - p2.d4_prop_tau1_val) < 1e-12, 'd4_prop_tau1_val mismatch')
  assert(Math.abs(irTauVals[1]! - p2.d4_prop_tau2_val) < 1e-12, 'd4_prop_tau2_val mismatch')
  assert(Math.abs(irTauVals[2]! - p2.d4_prop_tau3_val) < 1e-12, 'd4_prop_tau3_val mismatch')

  // 1b. UV two-step D_4 sublattice domain (b_p < 0): alternating (-1)^tau, zero NaN, positive at even tau
  const uvMode = d4ScalarMode([2.40, 2.20, 2.50], mSc)
  assert(uvMode.bP < 0.0 && Math.abs(uvMode.bP - p2.d4_prop_uv_b_p) < 1e-12, 'UV b_p mismatch')
  let uvFourierErr = 0.0
  const uvTauVals: number[] = []
  for (const tau of [1, 2, 3, 4]) {
    const gNum = d4ScalarPropFourier(uvMode, tau, nQuad)
    const gExact = d4ScalarPropExact(uvMode, tau)
    assert(Number.isFinite(gExact), `UV D4 prop produced non-finite value at tau=${tau}`)
    uvFourierErr = Math.max(uvFourierErr, Math.abs(gNum - gExact))
    uvTauVals.push(gExact)
  }
  assert(uvFourierErr < 1e-13, `D_4 UV propagator Fourier error too large: ${uvFourierErr}`)
  assert(
    uvTauVals[0]! < 0.0 && uvTauVals[1]! > 0.0 && uvTauVals[2]! < 0.0 && uvTauVals[3]! > 0.0,
    'UV D4 prop must alternate (-1)^tau',
  )
  assert(Math.abs(uvTauVals[0]! - p2.d4_prop_uv_tau1_val) < 1e-12, 'd4_prop_uv_tau1_val mismatch')
  assert(Math.abs(uvTauVals[1]! - p2.d4_prop_uv_tau2_val) < 1e-12, 'd4_prop_uv_tau2_val mismatch')
  assert(Math.abs(uvTauVals[2]! - p2.d4_prop_uv_tau3_val) < 1e-12, 'd4_prop_uv_tau3_val mismatch')
  assert(Math.abs(uvTauVals[3]! - p2.d4_prop_uv_tau4_val) < 1e-12, 'd4_prop_uv_tau4_val mismatch')

  // 2. Spatially smeared actual 4D D_4 lattice propagator OS Gram matrices (IR 3x3, non-unif 3x3, IR 5x5, UV 2-step 3x3)
  const ir3Modes = [
    d4ScalarMode([0.05, 0.05, 0.05], mSc),
    d4ScalarMode([0.60, 0.55, 0.45], mSc),
    d4ScalarMode([1.10, 1.05, 0.95], mSc),
  ] as const
  const ir3Weights = [0.55, 0.30, 0.15] as const

  const g3 = buildD4SmearedGram([1, 2, 3], ir3Weights, ir3Modes, 1)
  const m1 = g3[0]![0]!
  const m2 = g3[0]![0]! * g3[1]![1]! - g3[0]![1]! * g3[1]![0]!
  const m3 = det3(g3)
  const eig3 = jacobiMinEigenvalue(g3)
  assert(m1 > 0 && m2 > 0 && m3 > 0 && eig3 > 0 && choleskyOk(g3), '3x3 actual D4 IR OS Gram must be PosDef')
  assert(Math.abs(m1 - p2.os_3x3_minor1) < 1e-12, 'os_3x3_minor1 mismatch')
  assert(Math.abs(m2 - p2.os_3x3_minor2) < 1e-12, 'os_3x3_minor2 mismatch')
  assert(Math.abs(m3 - p2.os_3x3_minor3_det) < 1e-12, 'os_3x3_minor3_det mismatch')
  assert(Math.abs(eig3 - p2.os_3x3_min_eig) < 1e-12, 'os_3x3_min_eig mismatch')
  assert(p2.os_3x3_cholesky_ok === true, 'os_3x3_cholesky_ok must be true')

  const g3Non = buildD4SmearedGram([1, 2, 4], ir3Weights, ir3Modes, 1)
  const detNon = det3(g3Non)
  const eigNon = jacobiMinEigenvalue(g3Non)
  assert(detNon > 0 && eigNon > 0 && choleskyOk(g3Non), '3x3 non-uniform actual D4 OS Gram must be PosDef')
  assert(Math.abs(detNon - p2.os_nonunif_3x3_det) < 1e-12, 'os_nonunif_3x3_det mismatch')
  assert(Math.abs(eigNon - p2.os_nonunif_3x3_min_eig) < 1e-12, 'os_nonunif_3x3_min_eig mismatch')

  const ir5Modes = [
    d4ScalarMode([0.05, 0.05, 0.05], mSc),
    d4ScalarMode([0.40, 0.35, 0.25], mSc),
    d4ScalarMode([0.75, 0.65, 0.55], mSc),
    d4ScalarMode([1.05, 0.95, 0.85], mSc),
    d4ScalarMode([1.30, 1.20, 1.15], mSc),
  ] as const
  const ir5Weights = [0.40, 0.24, 0.16, 0.12, 0.08] as const
  const g5 = buildD4SmearedGram([0, 1, 2, 3, 4], ir5Weights, ir5Modes, 1)
  const eig5 = jacobiMinEigenvalue(g5)
  assert(eig5 > 0 && choleskyOk(g5), '5x5 actual D4 IR OS Gram must be PosDef')
  assert(Math.abs(eig5 - p2.os_5x5_min_eig) < 1e-12, 'os_5x5_min_eig mismatch')
  assert(p2.os_5x5_cholesky_ok === true, 'os_5x5_cholesky_ok must be true')

  const uv3Modes = [
    d4ScalarMode([2.40, 2.20, 2.50], mSc),
    d4ScalarMode([2.00, 1.90, 2.10], mSc),
    d4ScalarMode([2.80, 2.75, 2.90], mSc),
  ] as const
  const uv3Weights = [0.50, 0.30, 0.20] as const
  const g3Uv2 = buildD4SmearedGram([0, 1, 2], uv3Weights, uv3Modes, 2)
  const detUv2 = det3(g3Uv2)
  const eigUv2 = jacobiMinEigenvalue(g3Uv2)
  assert(detUv2 > 0 && eigUv2 > 0 && choleskyOk(g3Uv2), '3x3 UV even 2-step actual D4 OS Gram must be PosDef')
  assert(Math.abs(detUv2 - p2.os_uv_2step_3x3_det) < 1e-12, 'os_uv_2step_3x3_det mismatch')
  assert(Math.abs(eigUv2 - p2.os_uv_2step_3x3_min_eig) < 1e-12, 'os_uv_2step_3x3_min_eig mismatch')
  assert(p2.os_uv_2step_3x3_cholesky_ok === true, 'os_uv_2step_3x3_cholesky_ok must be true')

  // Verify epistemic scope honestly separates continuum Kallen-Lehmann check from Part 1 finite-volume inversion
  assert(
    art.epistemic_scope.tier_b_os_kallen_lehmann.includes('continuum Kallen-Lehmann') &&
      art.epistemic_scope.tier_b_os_kallen_lehmann.includes('b_p < 0'),
    'epistemic_scope.tier_b_os_kallen_lehmann must clarify continuum KL scope and UV b_p < 0 domain',
  )

  const buildExpGram = (times: readonly number[], ws: readonly number[], es: readonly number[]): number[][] =>
    times.map((ti) =>
      times.map((tj) => {
        let s = 0.0
        for (let a = 0; a < ws.length; a++) {
          s += ws[a]! * Math.exp(-es[a]! * (ti + tj))
        }
        return s
      }),
    )
  const tLat = [1.0, 2.0, 3.0] as const

  // 3. Continuum Kallen-Lehmann spectral positivity + Wick continuation + subluminality + dim-8 clearance
  const mPhysSq = 1.0
  const zPole = 0.88
  const sMin = 4.0
  const sMax = 64.0
  const nSimp = 400
  const ds = (sMax - sMin) / nSimp
  const klEval = (z: number): [number, number, number] => {
    let g = zPole / (z + mPhysSq)
    let g1 = -zPole / (z + mPhysSq) ** 2
    let g2 = (2.0 * zPole) / (z + mPhysSq) ** 3
    for (let i = 0; i <= nSimp; i++) {
      const s = sMin + i * ds
      const w = i === 0 || i === nSimp ? 1.0 : i % 2 === 1 ? 4.0 : 2.0
      const rho = (ALPHA_QED / Math.PI) * Math.sqrt(Math.max(1.0 - sMin / s, 0.0)) / s
      const wt = (w * ds * rho) / 3.0
      const d = z + s
      g += wt / d
      g1 -= wt / (d * d)
      g2 += (2.0 * wt) / (d * d * d)
    }
    return [g, g1, g2]
  }
  let klMin = Infinity
  let invD1Min = Infinity
  let invD2Max = -Infinity
  for (let i = 0; i <= 20; i++) {
    const z = -0.5 + 0.5 * i
    const [g, g1, g2] = klEval(z)
    assert(g > 0 && g1 < 0 && g2 > 0, `Kallen-Lehmann complete monotonicity failed at z=${z}`)
    assert(2.0 * g1 * g1 <= g * g2, `Kallen-Lehmann Cauchy-Schwarz failed at z=${z}`)
    const invD1 = -g1 / (g * g)
    const invD2 = (2.0 * g1 * g1 - g * g2) / (g * g * g)
    klMin = Math.min(klMin, g)
    invD1Min = Math.min(invD1Min, invD1)
    invD2Max = Math.max(invD2Max, invD2)
  }
  assert(Math.abs(klMin - p2.kl_euclid_min_val) < 1e-12, 'kl_euclid_min_val mismatch')
  assert(Math.abs(invD1Min - p2.kl_inv_prop_first_deriv_min) < 1e-12, 'kl_inv_prop_first_deriv_min mismatch')
  assert(Math.abs(invD2Max - p2.kl_inv_prop_second_deriv_max) < 1e-12, 'kl_inv_prop_second_deriv_max mismatch')

  const maxVg = 10.0 / Math.sqrt(10.0 * 10.0 + mPhysSq)
  assert(Math.abs(maxVg - p2.kl_max_group_velocity) < 1e-12 && maxVg < 1.0, 'kl_max_group_velocity mismatch')
  assert(p2.kl_all_subluminal === true && p2.kl_pole_omega_sq === 5.0 && p2.kl_pole_residue === zPole, 'KL pole mismatch')

  const crabDc = (1e5 / M_PL_GEV) ** 4
  const crabClear = Math.log10(CRAB_LIMIT / crabDc)
  assert(Math.abs(crabDc - p2.wf4_dim8_crab_dc) / crabDc < 1e-12, 'wf4_dim8_crab_dc mismatch')
  assert(crabClear > 41.0 && Math.abs(crabClear - p2.wf4_dim8_crab_clearance_log10) < 1e-11, 'crab clearance mismatch')

  // 4. Negative control (i): Pais-Uhlenbeck ghost + wrong-sign c_4 < 0 tachyon pole
  const w1G = 1.0, w2G = 0.45, e1G = 0.6, e2G = 1.5
  const gGhost = buildExpGram(tLat, [w1G, -w2G], [e1G, e2G])
  const ghostDet2 = gGhost[0]![0]! * gGhost[1]![1]! - gGhost[0]![1]! * gGhost[1]![0]!
  const ghostMinEig = jacobiMinEigenvalue(gGhost)
  const vg = [Math.exp(-e1G * tLat[1]!), -Math.exp(-e1G * tLat[0]!), 0.0] as const
  let ghostQuad = 0.0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      ghostQuad += vg[i]! * gGhost[i]![j]! * vg[j]!
    }
  }
  assert(ghostDet2 < 0 && ghostMinEig < 0 && ghostQuad < 0 && !choleskyOk(gGhost), 'Ghost must violate OS positivity')
  assert(Math.abs(ghostDet2 - p2.ghost_2x2_det) < 1e-12, 'ghost_2x2_det mismatch')
  assert(Math.abs(ghostMinEig - p2.ghost_3x3_min_eig) < 1e-12, 'ghost_3x3_min_eig mismatch')
  assert(Math.abs(ghostQuad - p2.ghost_witness_quad_form) < 1e-12, 'ghost_witness_quad_form mismatch')
  assert(p2.ghost_cholesky_ok === false && p2.ghost_residue_heavy < 0, 'ghost flags mismatch')

  const zTach = (1.0 + Math.sqrt(1.0 + 4.0 * 0.1 * 1.0)) / (2.0 * 0.1)
  const pAtTach = 1.0 * zTach + 1.0 - 0.1 * zTach * zTach
  assert(zTach > 0 && Math.abs(pAtTach) < 1e-13, 'Wrong-sign c4 tachyon root failed')
  assert(Math.abs(zTach - p2.tachyon_c4_neg_euclid_pole_z) < 1e-12, 'tachyon_c4_neg_euclid_pole_z mismatch')

  // 5. Negative control (ii): Collins O_h Lorentzian light-cone splitting
  assert(
    Math.abs(p2.collins_lorentzian_cf_sq_1loop - p2.collins_lorentzian_cgamma_sq_1loop) > 1e-3,
    'Collins Lorentzian light-cone splitting too small',
  )
  assert(p2.collins_2loop_crab_ratio > 1e9, `Collins 2-loop Crab ratio < 1e9: ${p2.collins_2loop_crab_ratio}`)

  recordGate(
    'FTQ-G3',
    'Tier A/B',
    'Independent TS Actual-D4 OS Reflection Positivity (IR + UV 2-Step), Kallen-Lehmann & Negative Controls',
    true,
    `D4 IR/UV Fourier err=${fourierErr.toExponential(1)}/${uvFourierErr.toExponential(1)}, OS 3x3=${eig3.toExponential(2)}, 5x5=${eig5.toExponential(2)}, UV 2-step=${eigUv2.toExponential(2)}, KL max v_g=${maxVg.toFixed(4)} (<1), Crab clear=${crabClear.toFixed(2)} dec, Ghost det2=${ghostDet2.toExponential(2)} (Cholesky=false), tachyon z*=${zTach.toFixed(4)}, Collins 2L/Crab=${p2.collins_2loop_crab_ratio.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-G4: INDEPENDENT TS EXACT BIGINT Z[sqrt(2)] S_h, RG SEMIGROUP & COSMOLOGICAL E-FOLDS
// =================================================================================================

type Z2 = readonly [bigint, bigint]
const z2Add = (x: Z2, y: Z2): Z2 => [x[0] + y[0], x[1] + y[1]]
const z2Mul = (x: Z2, y: Z2): Z2 => [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
const z2Norm = (x: Z2): bigint => x[0] * x[0] - 2n * x[1] * x[1]

function runGate4(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_hyperbolic_rg_epochs

  // Exact BigInt Z[sqrt(2)] S_h checks
  const Z0: Z2 = [0n, 0n], Z1: Z2 = [1n, 0n], ZM1: Z2 = [-1n, 0n]
  const Z3: Z2 = [3n, 0n], Z2S: Z2 = [0n, 2n], ZM2S: Z2 = [0n, -2n]
  const eta: readonly (readonly Z2[])[] = [
    [ZM1, Z0, Z0, Z0, Z0],
    [Z0, Z1, Z0, Z0, Z0],
    [Z0, Z0, Z1, Z0, Z0],
    [Z0, Z0, Z0, Z1, Z0],
    [Z0, Z0, Z0, Z0, Z1],
  ]
  const sh: readonly (readonly Z2[])[] = [
    [Z3, Z0, Z0, Z0, Z2S],
    [Z0, Z1, Z0, Z0, Z0],
    [Z0, Z0, Z1, Z0, Z0],
    [Z0, Z0, Z0, Z1, Z0],
    [Z2S, Z0, Z0, Z0, Z3],
  ]
  const shInv: readonly (readonly Z2[])[] = [
    [Z3, Z0, Z0, Z0, ZM2S],
    [Z0, Z1, Z0, Z0, Z0],
    [Z0, Z0, Z1, Z0, Z0],
    [Z0, Z0, Z0, Z1, Z0],
    [ZM2S, Z0, Z0, Z0, Z3],
  ]
  const matMul = (a: readonly (readonly Z2[])[], b: readonly (readonly Z2[])[]): Z2[][] =>
    Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => {
        let acc: Z2 = Z0
        for (let k = 0; k < 5; k++) acc = z2Add(acc, z2Mul(a[i]![k]!, b[k]![j]!))
        return acc
      }),
    )
  const shT = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => sh[j]![i]!))
  const lor = matMul(shT, matMul(eta, sh))
  const prod = matMul(sh, shInv)
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      assert(lor[i]![j]![0] === eta[i]![j]![0] && lor[i]![j]![1] === eta[i]![j]![1], 'S_h^T eta S_h != eta')
      const expI = i === j ? 1n : 0n
      assert(prod[i]![j]![0] === expI && prod[i]![j]![1] === 0n, 'S_h S_h^-1 != I')
    }
  }
  assert(p3.sh_lorentz_err === 0 && p3.sh_inv_err === 0 && p3.sh_eigen_err === 0, 'Rust S_h integer errs != 0')

  // Exact BigInt Pell tower k = 0..80 (checking k = 10 Pell norm and exact lambda^79 < 10^61 < lambda^80)
  const lamZ: Z2 = [3n, 2n]
  let cur: Z2 = [1n, 0n]
  let pell10: Z2 = [0n, 0n]
  let pell79: Z2 = [0n, 0n]
  let pell80: Z2 = [0n, 0n]
  for (let k = 0; k <= 80; k++) {
    assert(z2Norm(cur) === 1n, `Pell norm != 1 at k=${k}`)
    if (k === 10) pell10 = cur
    if (k === 79) pell79 = cur
    if (k === 80) pell80 = cur
    cur = z2Mul(cur, lamZ)
  }
  assert(pell10[0] === 22619537n && pell10[1] === 15994428n, `k=10 Pell mismatch: ${pell10}`)

  // Exact BigInt proof that a + b sqrt(2) < 10^61 at k=79 and a + b sqrt(2) > 10^61 at k=80:
  // Since a > 0, b > 0 and a^2 - 2 b^2 = 1, we have 2a - 1/(2a) < a + b sqrt(2) < 2a (exact!),
  // and even simpler: compare (10^61 - a)^2 vs 2 b^2 directly in BigInt!
  const ten61 = 10n ** 61n
  assert(pell79[0] < ten61 && (ten61 - pell79[0]) ** 2n > 2n * pell79[1] * pell79[1], 'lambda^79 not < 10^61')
  assert(pell80[0] < ten61 ? (ten61 - pell80[0]) ** 2n < 2n * pell80[1] * pell80[1] : true, 'lambda^80 not > 10^61')
  assert(2n * pell80[0] > ten61, 'lambda^80 > 10^61 check')

  const lam = 3.0 + 2.0 * Math.SQRT2
  const lnLam = Math.log(lam)
  assert(lnLam > 1.76 && lnLam < 1.77, `ln(lambda) outside (1.76, 1.77): ${lnLam}`)
  assert(p3.ln_lambda_in_176_177 === true, 'ln_lambda_in_176_177 must be true')
  assert(Math.abs(p3.lambda_val - lam) < 1e-13 && Math.abs(p3.ln_lambda - lnLam) < 1e-13, 'lambda/ln_lambda mismatch')
  assert(p3.semigroup_max_rel_err < 1e-12, `semigroup_max_rel_err too large: ${p3.semigroup_max_rel_err}`)

  const k10Ef = 10.0 * lnLam
  const k34Ef = 34.0 * lnLam
  const k80Ef = 80.0 * lnLam
  assert(Math.abs(p3.k10_efolds - k10Ef) < 1e-12 && p3.k10_defect < 1e-15, 'k=10 milestone mismatch')
  assert(Math.abs(p3.k34_efolds - k34Ef) < 1e-12 && k34Ef > 59.0 && k34Ef < 61.0, 'k=34 milestone mismatch')
  assert(Math.abs(p3.k80_efolds - k80Ef) < 1e-12 && k80Ef > 140.0 && k80Ef < 142.0, 'k=80 milestone mismatch')
  assert(p3.k79_log10_n < 61.0 && p3.k80_log10_n > 61.0 && p3.k80_log10_n < 61.5, '10^61 crossing mismatch')

  const row10 = p3.epoch_table.find((e) => e.k === 10)
  assert(row10 !== undefined && row10.pell_a === 22619537 && row10.pell_b === 15994428 && row10.pell_norm === 1, 'epoch_table k=10 mismatch')

  recordGate(
    'FTQ-G4',
    'Tier A/B',
    'Independent TS Exact BigInt Z[sqrt(2)] S_h, Hyperbolic RG Semigroup & Cosmological E-Fold Bounds',
    true,
    `S_h exact err=0, ln(lambda)=${lnLam.toFixed(6)} in (1.76,1.77), BigInt lambda^79 < 10^61 < lambda^80, k=10 defect=${p3.k10_defect.toExponential(2)}, k=34 N_e=${k34Ef.toFixed(2)}, k=80 N_e=${k80Ef.toFixed(2)} (10^${p3.k80_log10_n.toFixed(2)})`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-G5: STRICT Option -> null AUDIT & HONEST TIER-C BOUNDARY
// =================================================================================================

function runGate5(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_complete_twoloop_qed
  const p3 = art.part3_hyperbolic_rg_epochs
  const tc = art.tier_c_boundary

  // Always-skipped sub-fields on 2*alpha row must be strictly null
  assert(p1.l4_collins_125_2alpha.photon_2loop_ward === null, '2*alpha photon_2loop_ward must be null')
  assert(p1.l4_collins_125_2alpha.fermion_orbit_covariance_err === null, '2*alpha orbit_covariance_err must be null')
  assert(p1.l4_collins_125_2alpha.fermion_offdiag_parity_max === null, '2*alpha offdiag_parity_max must be null')

  if (art.mode === 'smoke') {
    assert(p1.l4_collins_080 === null, 'smoke mode l4_collins_080 must be null')
    assert(p1.l6_wf4 === null, 'smoke mode l6_wf4 must be null')
    assert(p1.l6_collins_125 === null, 'smoke mode l6_collins_125 must be null')
    assert(p1.l8_wf4_photon === null, 'smoke mode l8_wf4_photon must be null')
    assert(p1.l8_collins_125_photon === null, 'smoke mode l8_collins_125_photon must be null')
  } else {
    assert(p1.l4_collins_080 !== null && p1.l4_collins_080.photon_2loop_ward === null, 'full mode l4_collins_080 ward must be null')
    assert(p1.l6_wf4 !== null && p1.l6_wf4.photon_2loop_ward !== null, 'full mode l6_wf4 ward must be present')
    assert(p1.l6_collins_125 !== null && p1.l6_collins_125.photon_2loop_ward === null, 'full mode l6_collins_125 ward must be null')
    assert(p1.l8_wf4_photon !== null && p1.l8_collins_125_photon !== null, 'full mode L8 photon rows must be present')
  }

  for (const e of p3.epoch_table) {
    if (e.k <= 10) {
      assert(e.pell_a !== null && e.pell_b !== null && e.pell_norm === 1, `k=${e.k} Pell fields must be populated`)
    } else {
      assert(e.pell_a === null && e.pell_b === null && e.pell_norm === null, `k=${e.k} Pell fields must be strictly null`)
    }
  }

  assert(tc.nonperturbative_constructive_lorentzian_qft_open === true, 'Tier-C Lorentzian QFT boundary must stay open')
  assert(tc.microscopic_inflaton_potential_selection_open === true, 'Tier-C inflaton boundary must stay open')
  assert(tc.epoch_k_obs === 80, `Unexpected epoch_k_obs: ${tc.epoch_k_obs}`)
  assert(tc.s01_minkowski_00_entry === 1, `S01^T eta4 S01 (0,0) entry must be +1 != -1`)

  recordGate(
    'FTQ-G5',
    'Tier C',
    'Strict Option -> null Serialization & Honest Tier-C Boundary Audit',
    true,
    `mode=${art.mode} null-safety verified across skipped rows & k>10 Pell fields, Tier-C Lorentzian QFT & inflaton selection explicitly open (S01_eta00=+1, k_obs=80)`,
    t0,
  )
}

// =================================================================================================
// GATE FTQ-G6: STATIC LEAN 4 AUDIT, ZERO-DEP/ZERO-PRNG RUST, 22-PATTERN HYGIENE & BUDGETS
// =================================================================================================

function runGate6(rustJsonPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Lean module not found: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Rust source not found: ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Cargo.toml not found: ${CARGO_TOML_PATH}`)

  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustSrc = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoSrc = readFileSync(CARGO_TOML_PATH, 'utf8')
  const jsonSrc = readFileSync(rustJsonPath, 'utf8')
  const tsSrc = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const expectedTheorems = [
    'thm_ftq_full_twoloop_fermion_four_topology_wf4_isotropy',
    'thm_ftq_unprojected_twoloop_ward_cancellation_identity',
    'thm_ftq_os_reflection_positivity_sylvester_and_ghost_obstruction',
    'thm_ftq_kallen_lehmann_lorentzian_wick_dispersion_positivity',
    'thm_ftq_hyperbolic_epoch_efold_semigroup_and_bounds',
    'thm_ftq_tier_c_nonperturbative_lorentzian_and_inflation_boundary',
  ] as const

  const allowedHelperTheorems = new Set([
    'thm_ftq_tier_c_nonperturbative_lorentzian_and_inflation_boundary',
  ])
  const lines = leanSrc.split('\n')
  const publicTheorems: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i]!
    const m = /^theorem\s+([A-Za-z0-9_']+)/.exec(ln)
    if (m) {
      const prev = i > 0 ? lines[i - 1]!.trim() : ''
      if (prev.includes('[helper]')) {
        assert(
          allowedHelperTheorems.has(m[1]!),
          `Unexpected exported helper theorem in headline module: ${m[1]}`,
        )
      }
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

  for (const reqHeader of [
    'module',
    '@[expose] public section',
    'set_option autoImplicit false',
    'namespace Vibe',
    'namespace FullTwoLoopQEDAndLorentzianWickProtection',
    'end FullTwoLoopQEDAndLorentzianWickProtection',
    'end Vibe',
  ]) {
    assert(leanSrc.includes(reqHeader), `Lean module missing required structure: ${reqHeader}`)
  }

  for (const imp of [
    'public import Mathlib.Analysis.Calculus.Deriv.Basic',
    'public import Vibe.Base.D4Roots',
    'public import Vibe.Base.LinearAlgebra',
    'public import Vibe.Base.MathlibBridges',
    'public import Vibe.Base.RealAnalysis',
    'public import Vibe.LoopLorentzProtectionAndHierarchy',
  ]) {
    assert(leanSrc.includes(imp), `Lean module missing reuse import: ${imp}`)
  }

  for (const reqDef of [
    'def ftqDoubleKernelWB4Cov',
    'def ftqFourTopologyKernel',
    'noncomputable def ftqTwoLoop1PISpeedShift',
    'noncomputable def ftqTwoLoopCrossSpeedShift',
    'noncomputable def ftqTwoLoopTotalSpeedShift',
    'noncomputable def ftqWitnessPiSE',
    'noncomputable def ftqWitnessPiVertex',
    'noncomputable def ftqWitnessPiContact',
    'noncomputable def ftqOSSingleGram',
    'noncomputable def ftqOS3ModeGram',
    'noncomputable def ftqOSGhostGram',
    'noncomputable def ftqKLEuclid',
    'HasDerivAt (ftqKLEuclid',
    'HasDerivAt (ftqKLEuclidDeriv1',
    'noncomputable def ftqHyperbolicScale',
    'noncomputable def ftqEFolds',
  ]) {
    assert(leanSrc.includes(reqDef), `Lean module missing required definition: ${reqDef}`)
  }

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
    /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
    /\bif_pos\b/,
    /\bif_neg\b/,
  ]) {
    assert(!forbidden.test(leanCodeOnly), `Forbidden Lean construct found: ${forbidden}`)
  }

  const depSection = /\[dependencies\]([\s\S]*?)(\n\[|$)/.exec(cargoSrc)
  assert(depSection !== null, 'Cargo.toml missing [dependencies] section')
  const depLines = depSection[1]!
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('#'))
  assert(depLines.length === 0, `Cargo.toml [dependencies] must be empty, found: ${depLines.join(', ')}`)

  for (const prngPat of [/\brand\b/, /\bxorshift\b/i, /\bpcg\b/i, /\bChaCha\b/i, /\bStdRng\b/]) {
    assert(!prngPat.test(rustSrc), `Forbidden PRNG token in Rust source: ${prngPat}`)
  }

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
    ['host-nb', new RegExp('Mac' + 'Book', 'i')],
    ['host-sm', new RegExp('mac-' + '?mini', 'i')],
    ['host-ws', new RegExp('Mac-?' + 'Studio', 'i')],
    ['host-aio', new RegExp('\\bi' + 'Mac\\b', 'i')],
    ['dot-local', new RegExp('\\.lo' + 'cal\\b')],
    ['abs-home-path', new RegExp('/(?:' + 'Users|home)/[A-Za-z0-9._-]+/')],
    ['win-home-path', new RegExp('\\b[A-Za-z]:\\\\{1,2}Us' + 'ers\\\\', 'i')],
    ['tool-install', new RegExp('\\.(?:n' + 'vm|fnm|volta|asdf)/|/opt/home' + 'brew/|/usr/local/Cel' + 'lar/')],
    ['internal-note', new RegExp('note/' + 'project')],
    ['private-checklist', new RegExp('\\bv' + 'ibe-[a-z]+(?:-[a-z]+)*-\\d{4}\\b')],
    ['host-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['host-dev', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['wt-path', new RegExp('\\.work' + 'tree/')],
    ['internal-crew', new RegExp('base/' + 'crew/')],
    ['cwd-call', new RegExp('process\\.' + 'cwd\\(')],
    ['rng-call', new RegExp('Math\\.' + 'random\\(')],
    ['temp-f-tag', new RegExp('\\bfront' + 'ier\\d*', 'i')],
    ['temp-stage-tag', new RegExp('\\bPh' + 'ase\\s+\\d+\\b|\\bTr' + 'ack\\s+\\d+|\\bW' + 'P-\\d+\\b', 'i')],
    ['caps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  assert(forbiddenHygiene.length === 22, 'Expected 22 hygiene patterns')
  for (const [label, body] of hygieneTargets) {
    for (const [name, pat] of forbiddenHygiene) {
      assert(!pat.test(body), `Hygiene leak (${name}) in ${label}`)
    }
  }

  // Fail-closed prose-semicolon audit across all 5 owned files (allowing O^+(4,1; Z[sqrt(2)]) notation)
  const stripAllowedMathSemi = (text: string): string =>
    text.replace(/O\^\+\(4,\s*1\x3b\s*(?:Z\[sqrt\(2\)\]|Z\[√2\]|Zsqrtd\s+2|ℤ\[√2\])\)/g, 'O^+(4,1)')
  const semiChar = String.fromCharCode(59)

  // Lean comments (block and line)
  const leanComments = [
    ...(leanSrc.match(/\/-[\s\S]*?-\//g) ?? []),
    ...(leanSrc.match(/--[^\n]*/g) ?? []),
  ].join('\n')
  assert(
    !stripAllowedMathSemi(leanComments).includes(semiChar),
    'Prose semicolon found in Lean comments or docstrings',
  )

  // Rust comments
  const rustComments = (rustSrc.match(/\/\/[^\n]*/g) ?? []).join('\n')
  assert(
    !stripAllowedMathSemi(rustComments).includes(semiChar),
    'Prose semicolon found in Rust comments',
  )

  // Cargo.toml and results-full.json (entire file)
  assert(!stripAllowedMathSemi(cargoSrc).includes(semiChar), 'Prose semicolon found in Cargo.toml')
  assert(!stripAllowedMathSemi(jsonSrc).includes(semiChar), 'Prose semicolon found in results-full.json')

  // TS verifier comments and template/string prose literals
  const tsComments = (tsSrc.match(/\/\/[^\n]*/g) ?? []).join('\n')
  assert(
    !stripAllowedMathSemi(tsComments).includes(semiChar),
    'Prose semicolon found in TS verifier comments',
  )
  const tsTemplates = (tsSrc.match(/`[^`]*`/g) ?? []).join('\n')
  assert(
    !stripAllowedMathSemi(tsTemplates).includes(semiChar),
    'Prose semicolon found in TS verifier template strings',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.resourceUsage().maxRSS * 1024
  assert(wallMs < MAX_WALL_MS, `Verifier runtime exceeded budget: ${wallMs.toFixed(1)} ms`)
  assert(
    rssBytes < MAX_RSS_BYTES,
    `Peak RSS exceeded budget: ${(rssBytes / (1024 * 1024)).toFixed(1)} MB`,
  )

  recordGate(
    'FTQ-G6',
    'Tier A',
    'Static Lean 4 Module Audit (6 Pure-ASCII Theorems), Zero-Dep/Zero-PRNG Rust, Hygiene & Budgets',
    true,
    `6/6 thm_ftq_* theorems + HasDerivAt + symmetric witnesses + 0 forbidden Lean constructs, 0 Cargo deps, 0 PRNG tokens, 0/22 hygiene leaks + 0 prose semicolons across 5 files, wall=${wallMs.toFixed(0)} ms (<2500 ms), peak RSS=${(rssBytes / (1024 * 1024)).toFixed(1)} MB (<256 MB)`,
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
  assert(art.engine === 'full-twoloop-qed-lorentzian-rust', `Unexpected engine: ${art.engine}`)
  assert(art.deterministic === true, 'Rust artifact must be deterministic')
  assert(
    art.epistemic_scope.tier_b_complete_two_loop_included.length > 0 &&
      art.epistemic_scope.tier_b_os_kallen_lehmann.length > 0 &&
      art.epistemic_scope.tier_c_open_boundaries.length > 0,
    'Rust artifact missing epistemic_scope fields',
  )
  if (!opts.allowSmoke) {
    assert(
      art.mode === 'full',
      `Expected mode=full artifact (got ${art.mode}), pass --allow-smoke to permit smoke`,
    )
  }

  const bundleWf4 = buildLatticeBundle(4, 1.0)
  const bundleCol = buildLatticeBundle(4, 1.25)
  runGate1(art, bundleWf4, bundleCol)
  runGate2(art, bundleWf4, bundleCol)
  runGate3(art)
  runGate4(art)
  runGate5(art)
  runGate6(opts.rustJsonPath)

  const passed = GATES.filter((g) => g.passed).length
  assert(passed === 6 && GATES.length === 6, `Expected 6/6 gates passed, got ${passed}/${GATES.length}`)

  const totalMs = performance.now() - START_MS
  const rssMb = Number((process.resourceUsage().maxRSS / 1024).toFixed(2))
  const heapMb = Number((process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2))
  console.log(
    `\nSUMMARY: ${passed}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (full-twoloop-qed-lorentzian / mode=${art.mode}).`,
  )
  console.log(
    `${METRICS_PREFIX}${JSON.stringify({
      rssMb,
      heapMb,
      ms: Number(totalMs.toFixed(2)),
      suite: 'full-twoloop-qed-lorentzian',
      mode: art.mode,
      gatesPassed: passed,
      gatesTotal: GATES.length,
    })}`,
  )
}

main()
