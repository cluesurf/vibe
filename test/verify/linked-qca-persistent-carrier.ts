// =================================================================================================
// LINKED-QCA PERSISTENT 4D CARRIER, SUSTAINED C-ODD CYCLE & WILSON-LOOP MEMORY COUNTERFACTUAL AUDIT
// =================================================================================================
//
// Standalone (Node built-ins + repo physics simulator & mutant harness only), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 12 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact with reduced D_4 freezing sweep density
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent TS Cross-Checks & Lean 4.35.0 Theorems):
//   - LQPC-G1: Schema linked-qca-persistent-carrier-v1, recursive finite-number audit, zero -0.0
//              raw JSON check, fixed SplitMix64 seed certification, and candid epistemic ledger
//              (6 Tier-A/B flags strictly true, all 4 Tier-C open flags strictly false).
//   - LQPC-G2: Independent TS exact {3,4,3,4} Coxeter ball B_2 (481 docks) & 0-link bare-U negative
//              control matching Rust (< 1e-11), confirming B-19 survival collapse c(2) = 0.25 < 0.50,
//              matched linear O(p_0^1) C-odd observable + exact slot-orientation C-flip (< 1e-14),
//              and labeled 4-vibe quartic diagnostic (p_0^4 beat-2 drop 256x).
//   - LQPC-G7: Static Grade-A Lean 4.35.0 hygiene audit of LinkedQCAPersistentCarrier.lean (5 public
//              thm_lqpc_* headlines, Scope/Does-not-prove in top 60 lines, 0 lemma, 0 forbidden
//              tokens), zero-dependency Cargo.toml, zero-unsafe Rust, open-source hygiene, and
//              wall/RSS budgets.
//   - LQPC-G8: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
//
// TIER B (Proposed Extension U_*^{3x2}, NOT Unmodified 0-Link Bare U):
//   - LQPC-G3: Independent TS exact static-background octahedral (V=6, E=12, F=8) unitarity, 6-vertex
//              Gauss commutation, Bianchi closure for Delta(27) x 2T and dense LPS S_5 / S_13 vs
//              broken-link control, harmonized (beta/3) Re Tr(W) analytic Delta(27) character
//              expansion parity (< 1e-10), and D_4/3D_4 Delta(27) first-order freezing vs smooth
//              LPS escape with blocked jackknife error bars.
//   - LQPC-G4: Independent TS exact 40-beat effective 1D radial flux-string proxy inside U_*^{3x2}
//              (external_qec_skin_used = false, dynamical_gauge_links_in_bag_chain = false,
//              unitarity < 1e-13, TS-Rust parity < 1e-11 across baseline scan, uniform-hopping
//              kappa = 1.0 control, {3,4,3,4} 18-branching symmetric-shell tree + Cayley Lean
//              Theorem 2 bound, and negative 18/19 ballistic Floquet walk control).
//   - LQPC-G5: Independent TS exact sustained C-odd valence cycle (B-54) over t = 1..40 beats
//              matching Rust (< 1e-11), exact C-flip (< 1e-14), exact Phi_odd = 0 zero control,
//              matched linear O(p_0^1) ratio (> 15x bare-U envelope, > 20x bare-U |v_odd|), explicit
//              N/A for bare-U Phi_odd, and exact decoupled 2 n_x n_z sin^2(Omega_eff t) identity.
//   - LQPC-G6: Independent TS exact Z_3 central Wilson-loop holonomy (27/27 conjugacy < 1e-14),
//              486-state ideal bijective unitarity, and GENUINE coupled multi-beat unitary circuit
//              on H_bag(12) x H_mem(3) x H_act(3) x H_wake(48) (dim 1728 / 5184, dense 144x144
//              unitarity < 1e-13, roundtrip inverse < 1e-13, reduced trace distance Delta P > 0.65
//              open vs exact 0.0 zero-memory, < 0.05 alpha=0, and closed-cavity backflow across
//              t_hold = 10 and the 6..14 beat hold window).
//
// TIER C (Explicitly Open Boundaries):
//   - Unmodified 0-link bare-U persistent 4D carrier, spontaneous thermal nucleation from a cold
//     vacuum without preparing an initial confining loop, continuum beta -> infinity Yang-Mills
//     scaling, and autonomous macroscopic self-assembly remain explicitly OPEN.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  LQPC_ALPHA_SCAN,
  LQPC_BETA_MIX,
  LQPC_PHI_ODD,
  LQPC_SIGMA_E_D27,
  LQPC_SIGMA_E_SU3,
  buildBallB2Coxeter,
  buildDelta27,
  buildGroup2T,
  buildLpsSu2Pool,
  computeOctahedralBrokenLinkGaussErr,
  confiningBagUnitarityErr,
  evalOctahedralDelta27Character,
  octBianchiErr,
  runBareUNegativeControl,
  runCOddValenceCycleAudit,
  runCayleyEnergyBoundCheck,
  runCayleyEnergyBoundCheckKappas,
  runConfiningBagTrajectory,
  runConfiningBagTrajectoryWithKappas,
  runCoupledMemoryCircuit,
  runHyperbolic1819WalkControl,
  runWilsonMemoryCounterfactualAudit,
  verifyOctahedralGaugeModels,
} from '../../code/physics/linked-qca-persistent-carrier'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const DEFAULT_RUST_JSON = resolve(
  REPO_ROOT,
  'code/compute/physics/linked-qca-persistent-carrier-rust/results-full.json',
)
const SMOKE_RUST_JSON = resolve(
  REPO_ROOT,
  'code/compute/physics/linked-qca-persistent-carrier-rust/results-smoke.json',
)
const PHYSICS_MODULE_PATH = resolve(REPO_ROOT, 'code/physics/linked-qca-persistent-carrier.ts')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/LinkedQCAPersistentCarrier.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/linked-qca-persistent-carrier-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/linked-qca-persistent-carrier-rust/Cargo.toml',
)
const NOTE_PATH = resolve(REPO_ROOT, 'note/linked-qca-persistent-carrier.md')

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

// =================================================================================================
// CLI & FAIL-CLOSED INFRASTRUCTURE
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON
  let allowSmoke = false
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]!
    if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < args.length, `${arg} requires a path`)
      rustJsonPath = resolve(args[++i]!)
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unrecognized CLI option: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

interface GateRecord {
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

function assertClose(actual: number, expected: number, tol: number, label: string): void {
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
  const ms = Number((performance.now() - t0).toFixed(2))
  GATES.push({ id, tier, title, passed: true, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms} ms) ${title}: ${detail}`)
}

function assertAllFiniteRecursive(value: unknown, path: string): void {
  if (typeof value === 'number') {
    assert(Number.isFinite(value), `Non-finite number at ${path}: ${value}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      assertAllFiniteRecursive(value[i], `${path}[${i}]`)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      assertAllFiniteRecursive(v, `${path}.${k}`)
    }
  }
}

// =================================================================================================
// RUST JSON ARTIFACT SCHEMA
// =================================================================================================

interface AlphaScanRowJson {
  readonly alpha: number
  readonly sigma_e: number
  readonly c_t0: number
  readonly c_t2: number
  readonly c_t10: number
  readonly c_t20: number
  readonly c_t40: number
  readonly c_mean_1_40: number
  readonly c_min_1_40: number
  readonly c_b1_mean_1_40: number
  readonly leak_s1_mean: number
  readonly leak_s2_mean: number
  readonly leak_s3_mean: number
  readonly leak_outer_r_ge_4_mean: number
  readonly leak_outer_r_ge_4_t40: number
  readonly v_odd_cycle_mean_1_40: number
  readonly max_norm_err: number
}

interface CayleyCheckJson {
  readonly alpha: number
  readonly hop_j: number
  readonly delta_gap: number
  readonly b_ext: number
  readonly lean_lower_bound: number
  readonly measured_min_c_40: number
  readonly measured_mean_c_40: number
  readonly energy_drift_max: number
  readonly unitarity_err: number
}

interface FreezingRowJson {
  readonly beta: number
  readonly delta27_hot: number
  readonly delta27_hot_se: number
  readonly delta27_cold: number
  readonly delta27_cold_se: number
  readonly delta27_cv: number
  readonly su3_haar: number
  readonly su3_haar_se: number
  readonly lps_s5: number
  readonly lps_s5_se: number
  readonly lps_s13: number
  readonly lps_s13_se: number
}

interface HyperbolicWalkRowJson {
  readonly alpha: number
  readonly c_t2: number
  readonly c_t10: number
  readonly c_t40: number
  readonly c_mean_1_40: number
  readonly c_b1_mean_1_40: number
  readonly leak_outer_r_ge_4_mean: number
  readonly max_norm_err: number
}

interface RustResultsJson {
  readonly schema: string
  readonly mode: string
  readonly splitmix64_seed: string
  readonly wall_time_seconds: number
  readonly model_status: string
  readonly part_a_bare_u_negative_control: {
    readonly n_docks_b2: number
    readonly shells_b2: readonly number[]
    readonly cusp_shells: readonly number[]
    readonly s1_outward_frac: number
    readonly s2_escape_frac: number
    readonly c_t0: number
    readonly c_t1: number
    readonly c_t2: number
    readonly c_t20: number
    readonly c_t40: number
    readonly c_b1_t2: number
    readonly c_b1_t40: number
    readonly c_mean_1_40: number
    readonly v_odd_lin_t0: number
    readonly v_odd_lin_t1: number
    readonly v_odd_lin_t2: number
    readonly v_odd_lin_beat2_drop_ratio: number
    readonly v_odd_lin_mean_1_40: number
    readonly v_odd_lin_abs_mean_1_40: number
    readonly slot_orientation_c_flip_max_err: number
    readonly bare_u_phi_odd_flip_status: string
    readonly four_vibe_quartic_t2: number
    readonly four_vibe_quartic_beat2_drop_ratio: number
    readonly four_vibe_quartic_mean_1_40: number
  }
  readonly part_b_link_qca_comparison: {
    readonly action_convention: string
    readonly octahedral_gauge_checks: {
      readonly scope: string
      readonly vertices: number
      readonly edges: number
      readonly faces: number
      readonly euler_char: number
      readonly delta27_unit_err: number
      readonly delta27_gauss_err: number
      readonly delta27_bianchi_err: number
      readonly lps_s5_unit_err: number
      readonly lps_s5_gauss_err: number
      readonly lps_s5_bianchi_err: number
      readonly lps_s13_unit_err: number
      readonly lps_s13_gauss_err: number
      readonly lps_s13_bianchi_err: number
      readonly broken_link_gauss_err: number
    }
    readonly octahedral_character_delta27: {
      readonly action_convention: string
      readonly betas: readonly number[]
      readonly plaq: readonly number[]
      readonly cv: readonly number[]
      readonly single_plaq_defect_prob: readonly number[]
    }
    readonly d4_mod3_freezing_vs_lps_escape: {
      readonly action_convention: string
      readonly vertices: number
      readonly edges: number
      readonly faces: number
      readonly triangles_per_edge: number
      readonly mc_n_therm: number
      readonly mc_n_meas: number
      readonly mc_n_jackknife_blocks: number
      readonly delta27_beta_f_peak: number
      readonly delta27_max_jump: number
      readonly delta27_max_hysteresis: number
      readonly delta27_beta4_plaq: number
      readonly delta27_beta4_se: number
      readonly su3_haar_beta4_plaq: number
      readonly su3_haar_beta4_se: number
      readonly lps_s5_beta4_plaq: number
      readonly lps_s5_beta4_se: number
      readonly lps_s13_beta4_plaq: number
      readonly lps_s13_beta4_se: number
      readonly lps_s5_max_dev_ge4: number
      readonly lps_s13_max_dev_ge4: number
      readonly rows: readonly FreezingRowJson[]
    }
  }
  readonly part_c_confining_flux_bag_carrier: {
    readonly proxy_scope: string
    readonly dynamical_gauge_links_in_bag_chain: boolean
    readonly r_max: number
    readonly n_beats: number
    readonly external_qec_skin_used: boolean
    readonly kappa_portal: number
    readonly kappa_bulk: number
    readonly sigma_e_su3: number
    readonly split_step_unitarity_err: number
    readonly alpha_scan: readonly AlphaScanRowJson[]
    readonly uniform_hopping_control: {
      readonly kappa_portal: number
      readonly kappa_bulk: number
      readonly rows: readonly AlphaScanRowJson[]
    }
    readonly hyperbolic_branching_controls: {
      readonly geometry: string
      readonly tree_j_base: number
      readonly tree_kappa_portal_sqrt24: number
      readonly tree_kappa_bulk_sqrt18: number
      readonly kesten_alpha_crit: number
      readonly tree_shell_scan: readonly AlphaScanRowJson[]
      readonly tree_cayley_bound_checks: readonly CayleyCheckJson[]
      readonly walk_18_19_note: string
      readonly walk_18_19_scan: readonly HyperbolicWalkRowJson[]
    }
    readonly delta27_casimir_alpha_1p5: AlphaScanRowJson
    readonly cayley_energy_bound_checks: readonly CayleyCheckJson[]
  }
  readonly part_d_c_odd_valence_cycle: {
    readonly comparison_observable: string
    readonly bare_u_phi_odd_flip_status: string
    readonly confined_alpha: number
    readonly phi_odd: number
    readonly beta_mix: number
    readonly confined_cycle_mean_1_40: number
    readonly confined_min_v_odd_1_40: number
    readonly confined_max_v_odd_1_40: number
    readonly confined_c_flip_max_err: number
    readonly c_symmetric_phi0_cycle_mean: number
    readonly c_symmetric_phi0_max_abs: number
    readonly unconfined_alpha0_cycle_mean: number
    readonly bare_u_linear_envelope_mean_1_40: number
    readonly bare_u_linear_v_odd_abs_mean_1_40: number
    readonly bare_u_slot_c_flip_max_err: number
    readonly confined_over_unconfined_ratio: number
    readonly confined_over_bare_linear_envelope_ratio: number
    readonly confined_over_bare_linear_v_odd_abs_ratio: number
    readonly decoupled_analytic_omega_eff: number
    readonly decoupled_analytic_amp_2nxnz: number
    readonly decoupled_exact_40beat_mean: number
    readonly decoupled_formula_max_err: number
    readonly confined_v_odd_series: readonly number[]
  }
  readonly part_e_memory_counterfactual_action: {
    readonly coupled_circuit_model: string
    readonly wilson_center_gauge_inv_max_err: number
    readonly circuit_dim: number
    readonly global_unitarity_err: number
    readonly coupled_hold_dim: number
    readonly coupled_joint_dim_with_act: number
    readonly coupled_dense_144_unitarity_err: number
    readonly coupled_roundtrip_inv_err: number
    readonly coupled_max_norm_err: number
    readonly t_hold_beats: number
    readonly confined_alpha: number
    readonly confined_carrier_retention_t_hold: number
    readonly delta_p_action_ideal_circuit: number
    readonly delta_p_action_confined_open_sink: number
    readonly delta_p_action_zero_memory_control: number
    readonly delta_p_action_unconfined_alpha0: number
    readonly delta_p_action_closed_sink_backflow: number
    readonly delta_p_open_window_6_14_mean: number
    readonly delta_p_closed_window_6_14_mean: number
    readonly wake_vented_b1_t1: number
    readonly wake_vented_b2_t2: number
    readonly wake_vented_b3_t3: number
    readonly wake_return_prob_t4_to_t40_max: number
    readonly closed_sink_return_prob_max: number
  }
  readonly epistemic_ledger: Record<string, boolean>
}

function checkEpistemicLedger(ledger: Record<string, boolean>): void {
  const mustTrue = [
    'tier_b_proposed_extension_u_star_carrier_verified',
    'zero_external_qec_skin_confining_bag_verified',
    'sustained_c_odd_cycle_vs_phi0_control_verified',
    'wilson_loop_memory_counterfactual_unitary_verified',
    'delta27_freezing_vs_lps_escape_verified',
    'zero_link_bare_u_obstruction_explicitly_preserved',
  ]
  const mustFalse = [
    'unmodified_zero_link_bare_u_persistent_carrier_closed',
    'spontaneous_thermal_nucleation_from_cold_vacuum_closed',
    'continuum_beta_infinity_yang_mills_scaling_closed',
    'macroscopic_self_assembly_without_initial_loop_closed',
  ]
  for (const k of mustTrue) {
    assert(ledger[k] === true, `Epistemic ledger Tier-A/B flag ${k} must be true`)
  }
  for (const k of mustFalse) {
    assert(ledger[k] === false, `Epistemic ledger open Tier-C flag ${k} must be strictly false`)
  }
}

// =================================================================================================
// MAIN VERIFICATION RUNNER
// =================================================================================================

async function main(): Promise<void> {
  const cli = parseCli()
  assert(existsSync(cli.rustJsonPath), `Missing Rust results JSON: ${cli.rustJsonPath}`)
  const rawJson = readFileSync(cli.rustJsonPath, 'utf8')
  const data = JSON.parse(rawJson) as RustResultsJson

  // --- GATE 1: Schema, Finite-Number Audit, Zero -0.0 & Candid Epistemic Ledger ---
  {
    const t0 = performance.now()
    assert(
      data.schema === 'linked-qca-persistent-carrier-v1',
      `Unexpected schema: ${data.schema}`,
    )
    if (!cli.allowSmoke) {
      assert(data.mode === 'full', `Expected full Rust artifact (pass --allow-smoke for smoke), got ${data.mode}`)
    } else {
      assert(data.mode === 'full' || data.mode === 'smoke', `Invalid mode: ${data.mode}`)
    }
    assert(data.splitmix64_seed === '0x243f6a8885a308d3', `Unexpected seed: ${data.splitmix64_seed}`)
    assert(
      data.model_status.includes('Tier B Proposed Extension') &&
        data.model_status.includes('NOT unmodified 0-link bare U'),
      `model_status must explicitly flag Tier B Proposed Extension`,
    )
    assert(!/-0\.0+(?=[,\s\]}])/.test(rawJson), 'Raw JSON must not contain negative zero (-0.0)')
    assertAllFiniteRecursive(data, 'root')
    checkEpistemicLedger(data.epistemic_ledger)
    recordGate(
      'LQPC-G1',
      'Tier A',
      'Schema, finite-number audit, zero -0.0 & candid epistemic ledger',
      `mode=${data.mode}, wall=${data.wall_time_seconds.toFixed(3)}s, 6 Tier-A/B true, 4 Tier-C open false`,
      t0,
    )
  }

  // --- GATE 2: Independent TS 0-Link Bare-U Negative Control on {3,4,3,4} B_2 ---
  const ball = buildBallB2Coxeter()
  const tsBare = runBareUNegativeControl(ball)
  {
    const t0 = performance.now()
    const rb = data.part_a_bare_u_negative_control
    assert(tsBare.nDocksB2 === 481 && rb.n_docks_b2 === 481, 'B_2 must have 481 docks')
    assert(
      tsBare.shellsB2[0] === 1 && tsBare.shellsB2[1] === 24 && tsBare.shellsB2[2] === 456,
      'B_2 shells must be [1, 24, 456]',
    )
    assert(
      rb.cusp_shells[0] === 1 &&
        rb.cusp_shells[1] === 18 &&
        rb.cusp_shells[2] === 330 &&
        rb.cusp_shells[3] === 6034,
      'Cusp shells must match 1, 18, 330, 6034',
    )
    assertClose(tsBare.s1OutwardFrac, 23 / 24, 1e-12, 'S_1 outward fraction')
    assertClose(tsBare.s1OutwardFrac, rb.s1_outward_frac, 1e-11, 'S_1 outward TS vs Rust')
    assertClose(tsBare.s2EscapeFrac, rb.s2_escape_frac, 1e-11, 'S_2 escape TS vs Rust')
    assertClose(tsBare.cT2, rb.c_t2, 1e-11, 'Bare U c(2) TS vs Rust')
    assertClose(tsBare.cT20, rb.c_t20, 1e-11, 'Bare U c(20) TS vs Rust')
    assertClose(tsBare.cT40, rb.c_t40, 1e-11, 'Bare U c(40) TS vs Rust')
    assertClose(tsBare.cMean1To40, rb.c_mean_1_40, 1e-11, 'Bare U c_mean TS vs Rust')
    assertClose(tsBare.vOddLinT2, rb.v_odd_lin_t2, 1e-11, 'Bare U linear v_odd(2) TS vs Rust')
    assertClose(
      tsBare.vOddLinMean1To40,
      rb.v_odd_lin_mean_1_40,
      1e-11,
      'Bare U linear v_odd mean TS vs Rust',
    )
    assertClose(
      tsBare.vOddLinAbsMean1To40,
      rb.v_odd_lin_abs_mean_1_40,
      1e-11,
      'Bare U linear |v_odd| mean TS vs Rust',
    )
    assert(
      tsBare.slotOrientationCFlipMaxErr < 1e-14 && rb.slot_orientation_c_flip_max_err < 1e-14,
      'Bare U slot-orientation C-flip must negate linear v_odd identically',
    )
    assert(
      rb.bare_u_phi_odd_flip_status.startsWith('N/A'),
      'Bare U Phi_odd flip status must explicitly read N/A',
    )
    assertClose(tsBare.fourVibeQuarticT2, rb.four_vibe_quartic_t2, 1e-11, 'Bare U quartic p_0^4(2)')
    assertClose(
      tsBare.fourVibeQuarticMean1To40,
      rb.four_vibe_quartic_mean_1_40,
      1e-11,
      'Bare U quartic p_0^4 mean',
    )

    assert(tsBare.cT2 < 0.5, `Bare U B-19 collapse expected c(2) < 0.50, got ${tsBare.cT2}`)
    assert(tsBare.cT40 < 1e-4, `Bare U c(40) expected < 1e-4, got ${tsBare.cT40}`)
    assert(
      tsBare.vOddLinBeat2DropRatio >= 4.0,
      `Bare U linear beat-2 drop expected >= 4x, got ${tsBare.vOddLinBeat2DropRatio}`,
    )
    assert(
      tsBare.fourVibeQuarticBeat2DropRatio >= 200.0,
      `Bare U quartic beat-2 drop expected >= 200x, got ${tsBare.fourVibeQuarticBeat2DropRatio}`,
    )
    recordGate(
      'LQPC-G2',
      'Tier A',
      '0-link bare-U negative control on exact {3,4,3,4} B_2 (B-19 & matched linear B-54)',
      `c(2)=${tsBare.cT2.toFixed(4)}, c(40)=${tsBare.cT40.toExponential(2)}, lin |v_odd|=${tsBare.vOddLinAbsMean1To40.toFixed(5)}, slot C-flip=${tsBare.slotOrientationCFlipMaxErr.toExponential(1)}, TS-Rust < 1e-11`,
      t0,
    )
  }

  // --- GATE 3: 4-Way Link-Bearing QCA Comparison & D_4 Freezing Escape ---
  const d27 = buildDelta27()
  const g2t = buildGroup2T()
  const lpsS5Su2 = buildLpsSu2Pool(5, 4)
  const lpsS13Su2 = buildLpsSu2Pool(13, 3)
  const tsOct = verifyOctahedralGaugeModels(d27, g2t, lpsS5Su2, lpsS13Su2)
  {
    const t0 = performance.now()
    const pb = data.part_b_link_qca_comparison
    assert(
      pb.action_convention.includes('(beta / 3) Re Tr(W)'),
      'Part B must explicitly document harmonized (beta / 3) Re Tr(W) action convention',
    )
    const og = pb.octahedral_gauge_checks
    assert(
      og.scope === 'static_classical_background_1p_covariant_transport',
      `Unexpected octahedral scope: ${og.scope}`,
    )
    assert(
      og.vertices === 6 && og.edges === 12 && og.faces === 8 && og.euler_char === 2,
      'Octahedral Euler char must be 2',
    )
    assert(tsOct.delta27UnitErr < 1e-13 && og.delta27_unit_err < 1e-13, 'Delta(27) unitarity')
    assert(tsOct.delta27GaussErr < 1e-13 && og.delta27_gauss_err < 1e-13, 'Delta(27) 6-vertex Gauss')
    assert(tsOct.delta27BianchiErr < 1e-13 && og.delta27_bianchi_err < 1e-13, 'Delta(27) Bianchi')
    assert(tsOct.lpsS5UnitErr < 1e-13 && og.lps_s5_unit_err < 1e-13, 'LPS S_5 unitarity')
    assert(tsOct.lpsS5GaussErr < 1e-13 && og.lps_s5_gauss_err < 1e-13, 'LPS S_5 6-vertex Gauss')
    assert(tsOct.lpsS5BianchiErr < 1e-13 && og.lps_s5_bianchi_err < 1e-13, 'LPS S_5 Bianchi')
    assert(tsOct.lpsS13UnitErr < 1e-13 && og.lps_s13_unit_err < 1e-13, 'LPS S_13 unitarity')
    assert(tsOct.lpsS13GaussErr < 1e-12 && og.lps_s13_gauss_err < 1e-12, 'LPS S_13 6-vertex Gauss')
    assert(tsOct.lpsS13BianchiErr < 1e-13 && og.lps_s13_bianchi_err < 1e-13, 'LPS S_13 Bianchi')
    assert(
      tsOct.brokenLinkGaussErr > 10.0 && og.broken_link_gauss_err > 10.0,
      'Broken-link Gauss must fail',
    )
    assertClose(tsOct.brokenLinkGaussErr, og.broken_link_gauss_err, 1e-10, 'Broken-link Gauss TS vs Rust')

    // Independent TS cross-check of harmonized (beta/3) Re Tr(W) 8-plaquette Delta(27) character expansion
    const ch = pb.octahedral_character_delta27
    assert(ch.action_convention === '(beta / 3) Re Tr(W)', 'Octahedral character must use (beta / 3) Re Tr(W)')
    for (let i = 0; i < ch.betas.length; i += 1) {
      const b = ch.betas[i]!
      const tsCh = evalOctahedralDelta27Character(b)
      assertClose(tsCh.plaq, ch.plaq[i]!, 1e-10, `Oct char plaq beta=${b}`)
      assertClose(tsCh.cv, ch.cv[i]!, 1e-10, `Oct char Cv beta=${b}`)
      assertClose(tsCh.defectProb, ch.single_plaq_defect_prob[i]!, 1e-11, `Oct char defect beta=${b}`)
      assert(tsCh.cv >= 0 && tsCh.plaq <= 1.0 + 1e-12, `Oct char physical range at beta=${b}`)
    }

    // D_4 / 3 D_4 freezing audit + blocked jackknife standard errors
    const fr = pb.d4_mod3_freezing_vs_lps_escape
    assert(fr.action_convention === '(beta / 3) Re Tr(W)', 'MC must use (beta / 3) Re Tr(W)')
    assert(
      fr.vertices === 81 && fr.edges === 972 && fr.faces === 2592 && fr.triangles_per_edge === 8,
      'D_4/3D_4 geometry',
    )
    assert(fr.mc_n_jackknife_blocks === 8 && fr.mc_n_meas >= 32, 'MC jackknife blocks & measurements')
    for (const r of fr.rows) {
      assert(
        r.delta27_hot_se >= 0 &&
          r.delta27_cold_se >= 0 &&
          r.su3_haar_se >= 0 &&
          r.lps_s5_se >= 0 &&
          r.lps_s13_se >= 0,
        `Non-negative jackknife SE at beta=${r.beta}`,
      )
      assert(
        r.su3_haar_se < 0.05 && r.lps_s5_se < 0.05 && r.lps_s13_se < 0.05,
        `Bounded jackknife SE at beta=${r.beta}`,
      )
    }
    assert(
      fr.delta27_beta_f_peak >= 1.3 && fr.delta27_beta_f_peak <= 2.1,
      `Delta(27) beta_f out of expected window: ${fr.delta27_beta_f_peak}`,
    )
    assert(fr.delta27_max_jump > 0.3, `Delta(27) freezing jump too small: ${fr.delta27_max_jump}`)
    assert(
      fr.delta27_max_hysteresis > 0.7,
      `Delta(27) hysteresis too small: ${fr.delta27_max_hysteresis}`,
    )
    assert(
      fr.delta27_beta4_plaq > 0.85,
      `Delta(27) should freeze > 0.85 at beta=4, got ${fr.delta27_beta4_plaq}`,
    )
    assert(
      fr.su3_haar_beta4_plaq > 0.35 && fr.su3_haar_beta4_plaq < 0.65,
      `SU(3) Haar at beta=4 unexpected: ${fr.su3_haar_beta4_plaq}`,
    )
    const devTol = data.mode === 'full' ? 0.03 : 0.05
    assert(fr.lps_s5_max_dev_ge4 < devTol, `LPS S_5 dev >= 4 too large: ${fr.lps_s5_max_dev_ge4}`)
    assert(fr.lps_s13_max_dev_ge4 < devTol, `LPS S_13 dev >= 4 too large: ${fr.lps_s13_max_dev_ge4}`)
    recordGate(
      'LQPC-G3',
      'Tier A/B',
      'Harmonized (beta/3) octahedral gauge checks, character expansion & D_4 freezing with jackknife SE',
      `D27 beta_f=${fr.delta27_beta_f_peak.toFixed(2)} (b4=${fr.delta27_beta4_plaq.toFixed(4)}+/-${fr.delta27_beta4_se.toFixed(4)}) vs Haar=${fr.su3_haar_beta4_plaq.toFixed(4)}+/-${fr.su3_haar_beta4_se.toFixed(4)}, S5=${fr.lps_s5_beta4_plaq.toFixed(4)}+/-${fr.lps_s5_beta4_se.toFixed(4)}, S13=${fr.lps_s13_beta4_plaq.toFixed(4)}+/-${fr.lps_s13_beta4_se.toFixed(4)}`,
      t0,
    )
  }

  // --- GATE 4: Effective 1D Confining Flux-String Proxy, Uniform-Hopping & 18/19 Hyperbolic Controls ---
  const tsAlphaRows = LQPC_ALPHA_SCAN.map((a) => runConfiningBagTrajectory(a))
  {
    const t0 = performance.now()
    const pc = data.part_c_confining_flux_bag_carrier
    assert(
      pc.proxy_scope === 'effective_1d_radial_flux_string_proxy_no_dynamical_gauge_links' &&
        pc.dynamical_gauge_links_in_bag_chain === false,
      'Part C must candidly label effective 1D radial flux-string proxy with zero dynamical gauge links',
    )
    assert(pc.external_qec_skin_used === false, 'Confining bag MUST NOT use external QEC skin')
    const tsUnitErr = confiningBagUnitarityErr(1.5)
    assert(tsUnitErr < 1e-13 && pc.split_step_unitarity_err < 1e-13, `Bag unitarity error: ${tsUnitErr}`)
    assert(pc.alpha_scan.length === LQPC_ALPHA_SCAN.length, 'Alpha scan length mismatch')

    for (let i = 0; i < LQPC_ALPHA_SCAN.length; i += 1) {
      const ts = tsAlphaRows[i]!
      const rs = pc.alpha_scan[i]!
      assertClose(ts.alpha, rs.alpha, 1e-12, `alpha[${i}]`)
      assertClose(ts.cT2, rs.c_t2, 1e-11, `c(2) at alpha=${ts.alpha}`)
      assertClose(ts.cT10, rs.c_t10, 1e-11, `c(10) at alpha=${ts.alpha}`)
      assertClose(ts.cT20, rs.c_t20, 1e-11, `c(20) at alpha=${ts.alpha}`)
      assertClose(ts.cT40, rs.c_t40, 1e-11, `c(40) at alpha=${ts.alpha}`)
      assertClose(ts.cMean1To40, rs.c_mean_1_40, 1e-11, `c_mean at alpha=${ts.alpha}`)
      assertClose(ts.cB1Mean1To40, rs.c_b1_mean_1_40, 1e-11, `c_b1_mean at alpha=${ts.alpha}`)
      assertClose(ts.leakOuterRGe4Mean, rs.leak_outer_r_ge_4_mean, 1e-11, `outer leak at alpha=${ts.alpha}`)
      assertClose(ts.vOddCycleMean1To40, rs.v_odd_cycle_mean_1_40, 1e-11, `v_odd mean at alpha=${ts.alpha}`)
      assert(ts.maxNormErr < 1e-12 && rs.max_norm_err < 1e-12, `Norm conservation at alpha=${ts.alpha}`)
      if (i > 0) {
        assert(
          ts.cMean1To40 > tsAlphaRows[i - 1]!.cMean1To40,
          `c_mean must increase monotonically with alpha: ${ts.alpha}`,
        )
      }
    }
    const r0 = tsAlphaRows[0]!
    const r15 = tsAlphaRows[4]!
    const r20 = tsAlphaRows[5]!
    assert(r0.cT2 < 0.5 && r0.cT40 < 1e-6 && r0.leakOuterRGe4T40 > 0.99, 'alpha = 0 must disperse ballistically')
    assert(r15.cMean1To40 > 0.70 && r15.cT40 > 0.75 && r15.leakOuterRGe4Mean < 0.002, 'alpha = 1.5 must confine cleanly')
    assert(r20.cMean1To40 > 0.84 && r20.cT40 > 0.85 && r20.leakOuterRGe4Mean < 0.001, 'alpha = 2.0 must confine tightly')

    // Uniform-hopping sensitivity check (kappa_portal = kappa_bulk = 1.0)
    const uh = pc.uniform_hopping_control
    assert(uh.kappa_portal === 1.0 && uh.kappa_bulk === 1.0 && uh.rows.length === 5, 'Uniform hopping config')
    for (const rs of uh.rows) {
      const ts = runConfiningBagTrajectoryWithKappas(
        rs.alpha,
        LQPC_SIGMA_E_SU3,
        uh.kappa_portal,
        uh.kappa_bulk,
        LQPC_BETA_MIX,
        LQPC_PHI_ODD,
      )
      assertClose(ts.cMean1To40, rs.c_mean_1_40, 1e-11, `Uniform hopping c_mean alpha=${rs.alpha}`)
      assertClose(ts.leakOuterRGe4Mean, rs.leak_outer_r_ge_4_mean, 1e-11, `Uniform hopping leak alpha=${rs.alpha}`)
    }
    assert(uh.rows[0]!.c_mean_1_40 < 0.05 && uh.rows[4]!.c_mean_1_40 > 0.80, 'Uniform hopping confinement crossover')

    // Hyperbolic {3,4,3,4} 18-out / 1-in symmetric-shell tree + Cayley Lean Theorem 2 + negative 18/19 walk
    const hb = pc.hyperbolic_branching_controls
    assertClose(hb.tree_kappa_portal_sqrt24, 0.25 * Math.sqrt(24), 1e-10, 'Tree kappa_portal sqrt(24)')
    assertClose(hb.tree_kappa_bulk_sqrt18, 0.25 * Math.sqrt(18), 1e-10, 'Tree kappa_bulk sqrt(18)')
    assertClose(hb.kesten_alpha_crit, (2 * 0.25 * Math.sqrt(18)) / LQPC_SIGMA_E_SU3, 1e-10, 'Kesten alpha_crit')
    for (const rs of hb.tree_shell_scan) {
      const ts = runConfiningBagTrajectoryWithKappas(
        rs.alpha,
        LQPC_SIGMA_E_SU3,
        hb.tree_kappa_portal_sqrt24,
        hb.tree_kappa_bulk_sqrt18,
        LQPC_BETA_MIX,
        LQPC_PHI_ODD,
      )
      assertClose(ts.cMean1To40, rs.c_mean_1_40, 1e-11, `Hyperbolic tree c_mean alpha=${rs.alpha}`)
    }
    assert(
      hb.tree_shell_scan[0]!.c_mean_1_40 < 0.05 && hb.tree_shell_scan[5]!.c_mean_1_40 > 0.80,
      'Hyperbolic tree overcomes 18-fold branching above Kesten threshold',
    )
    for (const rc of hb.tree_cayley_bound_checks) {
      const tc = runCayleyEnergyBoundCheckKappas(
        rc.alpha,
        hb.tree_kappa_portal_sqrt24,
        hb.tree_kappa_bulk_sqrt18,
      )
      assertClose(tc.leanLowerBound, rc.lean_lower_bound, 1e-11, `Tree Cayley Lean bound alpha=${rc.alpha}`)
      assertClose(tc.measuredMinC40, rc.measured_min_c_40, 1e-11, `Tree Cayley min c alpha=${rc.alpha}`)
      assert(tc.unitarityErr < 1e-13 && tc.energyDriftMax < 1e-13, `Tree Cayley unitarity/energy alpha=${rc.alpha}`)
      assert(tc.measuredMinC40 + 1e-12 >= tc.leanLowerBound, `Tree Cayley Lean bound alpha=${rc.alpha}`)
    }
    for (const rw of hb.walk_18_19_scan) {
      const tw = runHyperbolic1819WalkControl(rw.alpha, LQPC_SIGMA_E_SU3)
      assertClose(tw.cT2, rw.c_t2, 1e-11, `18/19 walk c(2) alpha=${rw.alpha}`)
      assertClose(tw.cMean1To40, rw.c_mean_1_40, 1e-11, `18/19 walk c_mean alpha=${rw.alpha}`)
      assert(tw.maxNormErr < 1e-13 && tw.cMean1To40 < 0.10, `Ballistic 18/19 Floquet walk negative control alpha=${rw.alpha}`)
    }

    // Cross-check Delta(27) Casimir point and standard Cayley energy-conserving unitary
    const tsD27Bag = runConfiningBagTrajectory(1.5, LQPC_SIGMA_E_D27)
    assertClose(tsD27Bag.cMean1To40, pc.delta27_casimir_alpha_1p5.c_mean_1_40, 1e-11, 'Delta(27) bag c_mean')
    for (const rc of pc.cayley_energy_bound_checks) {
      const tc = runCayleyEnergyBoundCheck(rc.alpha, rc.hop_j)
      assertClose(tc.leanLowerBound, rc.lean_lower_bound, 1e-11, `Cayley Lean bound alpha=${rc.alpha}`)
      assertClose(tc.measuredMinC40, rc.measured_min_c_40, 1e-11, `Cayley min c alpha=${rc.alpha}`)
      assert(tc.unitarityErr < 1e-13 && tc.energyDriftMax < 1e-13, `Cayley unitarity/energy alpha=${rc.alpha}`)
      assert(tc.measuredMinC40 + 1e-12 >= tc.leanLowerBound, `Cayley must obey Lean Theorem 2 floor at alpha=${rc.alpha}`)
    }
    recordGate(
      'LQPC-G4',
      'Tier A/B',
      '1D flux-string proxy, uniform-hopping & {3,4,3,4} 18/19 hyperbolic-branching controls + Cayley Lean bound',
      `base a=1.5 ${r15.cMean1To40.toFixed(4)}, unif(k=1,a=3) ${uh.rows[4]!.c_mean_1_40.toFixed(4)}, hypTree(a=3.5) ${hb.tree_shell_scan[5]!.c_mean_1_40.toFixed(4)} (Cayley floor ${hb.tree_cayley_bound_checks[3]!.lean_lower_bound.toFixed(4)}), TS-Rust < 1e-11`,
      t0,
    )
  }

  // --- GATE 5: Sustained C-Odd Valence Cycle (B-54) vs Phi_odd = 0 & Matched Linear Bare-U Controls ---
  const tsCOdd = runCOddValenceCycleAudit()
  {
    const t0 = performance.now()
    const pd = data.part_d_c_odd_valence_cycle
    assert(
      pd.comparison_observable === 'matched_linear_O_p0_1_v_odd_on_dock0',
      'Part D must declare matched linear O(p_0^1) comparison observable',
    )
    assert(
      pd.bare_u_phi_odd_flip_status.startsWith('N/A'),
      'Part D must mark bare-U Phi_odd flip as N/A',
    )
    assertClose(tsCOdd.confinedCycleMean, pd.confined_cycle_mean_1_40, 1e-11, 'Confined C-odd mean TS vs Rust')
    assertClose(tsCOdd.unconfinedAlpha0CycleMean, pd.unconfined_alpha0_cycle_mean, 1e-11, 'Unconfined C-odd mean TS vs Rust')
    assertClose(tsBare.cMean1To40, pd.bare_u_linear_envelope_mean_1_40, 1e-11, 'Bare U linear envelope mean')
    assertClose(tsBare.vOddLinAbsMean1To40, pd.bare_u_linear_v_odd_abs_mean_1_40, 1e-11, 'Bare U linear |v_odd| mean')
    assert(pd.bare_u_slot_c_flip_max_err < 1e-14, 'Bare U slot C-flip max err')
    assertClose(tsCOdd.decoupledAnalyticOmegaEff, pd.decoupled_analytic_omega_eff, 1e-11, 'Decoupled Omega_eff')
    assertClose(tsCOdd.decoupledAnalyticAmp2NxNz, pd.decoupled_analytic_amp_2nxnz, 1e-11, 'Decoupled 2 nx nz')
    assert(tsCOdd.confinedCycleMean > 0.30, `Sustained C-odd mean expected > 0.30, got ${tsCOdd.confinedCycleMean}`)
    assert(tsCOdd.cSymmetricPhi0MaxAbs < 1e-15 && pd.c_symmetric_phi0_max_abs < 1e-15, 'Phi_odd = 0 control must vanish identically')
    assert(tsCOdd.confinedCFlipMaxErr < 1e-14 && pd.confined_c_flip_max_err < 1e-14, 'C-flip must negate V_odd identically')
    assert(tsCOdd.decoupledFormulaMaxErr < 1e-13 && pd.decoupled_formula_max_err < 1e-13, 'Decoupled exact formula mismatch')
    assert(pd.confined_over_unconfined_ratio > 10.0, 'Confined C-odd must exceed unconfined by > 10x')
    assert(
      pd.confined_over_bare_linear_envelope_ratio > 15.0 &&
        pd.confined_over_bare_linear_envelope_ratio < 50.0,
      'Matched linear bare-U envelope ratio must be honest O(p_0^1) (~19.3x)',
    )
    assert(
      pd.confined_over_bare_linear_v_odd_abs_ratio > 20.0 &&
        pd.confined_over_bare_linear_v_odd_abs_ratio < 60.0,
      'Matched linear bare-U |v_odd| ratio must be honest O(p_0^1) (~26.2x)',
    )
    recordGate(
      'LQPC-G5',
      'Tier A/B',
      'Sustained C-odd valence cycle (B-54) vs Phi_odd = 0 and matched linear bare-U controls',
      `confined mean=${tsCOdd.confinedCycleMean.toFixed(4)} (${pd.confined_over_unconfined_ratio.toFixed(1)}x alpha=0, ${pd.confined_over_bare_linear_envelope_ratio.toFixed(2)}x bare linear env, ${pd.confined_over_bare_linear_v_odd_abs_ratio.toFixed(2)}x bare |v_odd|), phi0=0, C-flip=0`,
      t0,
    )
  }

  // --- GATE 6: Genuine Coupled Multi-Beat Unitary Wilson-Loop Memory Counterfactual Action (B-50) ---
  const tsMem = runWilsonMemoryCounterfactualAudit(d27)
  {
    const t0 = performance.now()
    const pe = data.part_e_memory_counterfactual_action
    assert(
      pe.coupled_circuit_model ===
        'genuine_coupled_multibeat_unitary_Hbag_Hmem_Hact_Hwake_reduced_trace_distance',
      'Part E must use genuine coupled multi-beat unitary circuit',
    )
    assert(tsMem.wilsonCenterGaugeInvMaxErr < 1e-14 && pe.wilson_center_gauge_inv_max_err < 1e-14, 'Z_3 center gauge invariance')
    assert(tsMem.circuitDim === 486 && pe.circuit_dim === 486, 'Ideal circuit dim must be 486')
    assert(tsMem.globalUnitarityErr < 1e-13 && pe.global_unitarity_err < 1e-13, 'Ideal circuit unitarity')
    assert(tsMem.coupledHoldDim === 1728 && pe.coupled_hold_dim === 1728, 'Coupled hold dim must be 1728')
    assert(tsMem.coupledJointDimWithAct === 5184 && pe.coupled_joint_dim_with_act === 5184, 'Coupled joint dim must be 5184')
    assert(
      tsMem.coupledDense144UnitarityErr < 1e-13 && pe.coupled_dense_144_unitarity_err < 1e-13,
      'Coupled 144x144 dense unitarity < 1e-13',
    )
    assert(
      tsMem.coupledRoundtripInvErr < 1e-13 && pe.coupled_roundtrip_inv_err < 1e-13,
      'Coupled time-reversal inverse < 1e-13',
    )
    assert(tsMem.coupledMaxNormErr < 1e-13 && pe.coupled_max_norm_err < 1e-13, 'Coupled norm conservation < 1e-13')
    assertClose(tsMem.deltaPActionConfinedOpenSink, pe.delta_p_action_confined_open_sink, 1e-11, 'dP confined open sink TS vs Rust')
    assertClose(tsMem.deltaPActionZeroMemoryControl, pe.delta_p_action_zero_memory_control, 1e-14, 'dP zero memory TS vs Rust')
    assertClose(tsMem.deltaPActionUnconfinedAlpha0, pe.delta_p_action_unconfined_alpha0, 1e-11, 'dP alpha=0 TS vs Rust')
    assertClose(tsMem.deltaPActionClosedSinkBackflow, pe.delta_p_action_closed_sink_backflow, 1e-11, 'dP closed sink TS vs Rust')
    assertClose(tsMem.deltaPOpenWindow6To14Mean, pe.delta_p_open_window_6_14_mean, 1e-11, 'dP open window 6..14 TS vs Rust')
    assertClose(tsMem.deltaPClosedWindow6To14Mean, pe.delta_p_closed_window_6_14_mean, 1e-11, 'dP closed window 6..14 TS vs Rust')
    assertClose(tsMem.wakeVentedB1T1, pe.wake_vented_b1_t1, 1e-11, 'Wake B_1 at t=1')
    assertClose(tsMem.wakeVentedB2T2, pe.wake_vented_b2_t2, 1e-11, 'Wake B_2 at t=2')
    assertClose(tsMem.wakeVentedB3T3, pe.wake_vented_b3_t3, 1e-11, 'Wake B_3 at t=3')
    assert(tsMem.deltaPActionConfinedOpenSink > 0.65, `Expected coupled open dP > 0.65, got ${tsMem.deltaPActionConfinedOpenSink}`)
    assert(tsMem.deltaPActionZeroMemoryControl === 0.0, 'Zero-memory control must give exact dP === 0')
    assert(tsMem.deltaPActionUnconfinedAlpha0 < 0.05, 'Unconfined alpha=0 must fail counterfactual control')
    assert(tsMem.deltaPActionClosedSinkBackflow < 0.15, 'Closed sink backflow must degrade counterfactual control')
    assert(
      tsMem.deltaPOpenWindow6To14Mean > tsMem.deltaPClosedWindow6To14Mean + 0.50,
      'Open sink must beat closed cavity across full 6..14 hold window',
    )
    assert(tsMem.wakeReturnProbT4ToT40Max < 0.06 && tsMem.closedSinkReturnProbMax > 0.90, 'Open vs closed wake export contrast')
    recordGate(
      'LQPC-G6',
      'Tier A/B',
      'Genuine coupled multi-beat unitary Wilson-loop memory reduced trace distance (B-50)',
      `dense144=${tsMem.coupledDense144UnitarityErr.toExponential(1)}, inv=${tsMem.coupledRoundtripInvErr.toExponential(1)}, dP(open)=${tsMem.deltaPActionConfinedOpenSink.toFixed(4)}, dP(zero)=0, dP(a0)=${tsMem.deltaPActionUnconfinedAlpha0.toFixed(4)}, dP(closed)=${tsMem.deltaPActionClosedSinkBackflow.toFixed(4)}, win=${tsMem.deltaPOpenWindow6To14Mean.toFixed(4)}/${tsMem.deltaPClosedWindow6To14Mean.toFixed(4)}`,
      t0,
    )
  }

  // --- GATE 7: Static Grade-A Lean 4.35.0 Hygiene, Zero-Dep Rust, Open-Source Hygiene & Budgets ---
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
    const leanText = readFileSync(LEAN_MODULE_PATH, 'utf8')
    const top60 = leanText.split('\n').slice(0, 60).join('\n')
    assert(leanText.startsWith('module\n'), 'Lean module must start with `module`')
    assert(leanText.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(leanText.includes('@[expose] public section'), 'Missing @[expose] public section')
    assert(
      top60.includes('Scope:') && top60.includes('Does not prove:'),
      'Scope: and Does not prove: must appear inside top 60 lines',
    )
    const thmMatches = leanText.match(/^theorem thm_lqpc_[a-z0-9_]+/gm) ?? []
    assert(thmMatches.length === 5, `Expected 5 public thm_lqpc_* theorems, found ${thmMatches.length}`)
    const forbiddenLean: readonly RegExp[] = [
      /\bsorry\b/,
      /\badmit\b/,
      /^axiom\s+/m,
      /^opaque\s+/m,
      /\bnative_decide\b/,
      /\bunsafe\b/,
      /\bimplemented_by\b/,
      /\bopen\s+Classical\b/,
      /^import\s+Mathlib\s*$/m,
      /Mathlib\.Tactic\.Omega/,
      /^\s*(?:private\s+|protected\s+)?lemma\s+/m,
    ]
    for (const rx of forbiddenLean) {
      assert(!rx.test(leanText), `Forbidden Lean pattern matched: ${rx}`)
    }

    assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
    const cargoText = readFileSync(CARGO_TOML_PATH, 'utf8')
    const depsBlock = cargoText.split('[dependencies]')[1]?.split('[')[0]?.trim() ?? 'NONEMPTY'
    assert(depsBlock.length === 0, `Cargo.toml [dependencies] must be empty, got: ${depsBlock}`)

    assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
    const rustText = readFileSync(RUST_SOURCE_PATH, 'utf8')
    const rustNoComments = rustText.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')
    assert(!/\bunsafe\b/.test(rustNoComments), 'Rust source must contain zero unsafe blocks')
    assert(!/\brand::|StdRng|thread_rng|SystemTime/.test(rustNoComments), 'Rust must not use non-deterministic RNGs')

    const mathRandomRx = new RegExp('Math\\.' + 'random')
    const physicsText = readFileSync(PHYSICS_MODULE_PATH, 'utf8')
    assert(!mathRandomRx.test(physicsText), 'TS simulator must contain zero PRNG calls')
    const thisText = readFileSync(THIS_FILE_PATH, 'utf8')
    assert(!mathRandomRx.test(thisText), 'Verifier must contain zero PRNG calls')

    assert(existsSync(NOTE_PATH), `Missing technical dossier: ${NOTE_PATH}`)
    const privatePathRx = new RegExp('/' + 'Users/')
    const internalTagRx = new RegExp(
      '\\b(?:' +
        ['V' + 'R', 'F' + 'P', 'W' + 'P'].join('|') +
        ')-\\d+\\b|\\b(?:' +
        ['Tr' + 'ack', 'Ph' + 'ase', 'Fron' + 'tier'].join('|') +
        ')\\s+\\d+\\b',
      'i',
    )
    const emDashRx = /\u2014/
    const enDashRx = /\u2013/
    const filesToScan = [
      PHYSICS_MODULE_PATH,
      LEAN_MODULE_PATH,
      RUST_SOURCE_PATH,
      THIS_FILE_PATH,
      NOTE_PATH,
      DEFAULT_RUST_JSON,
      SMOKE_RUST_JSON,
    ]
    for (const fp of filesToScan) {
      assert(existsSync(fp), `Missing artifact for hygiene scan: ${fp}`)
      const txt = readFileSync(fp, 'utf8')
      assert(!privatePathRx.test(txt), `Private path found in ${fp}`)
      assert(!internalTagRx.test(txt), `Internal tag or phase/track prefix found in ${fp}`)
      assert(!emDashRx.test(txt), `Em-dash found in ${fp}`)
      assert(!enDashRx.test(txt), `En-dash found in ${fp}`)
    }
    const noteTxt = readFileSync(NOTE_PATH, 'utf8')
    const noteNoCode = noteTxt.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '')
    assert(!noteNoCode.includes(';'), 'Prose semicolon found in technical dossier')
    const noteHeadings = noteTxt.match(/^#+\s+.+$/gm) ?? []
    for (const h of noteHeadings) {
      assert(!h.includes(','), `Comma found in dossier heading: ${h}`)
    }
    const leanDocBlocks = leanText.match(/\/-[-!][\s\S]*?-\//g) ?? []
    for (const block of leanDocBlocks) {
      const blockNoCode = block.replace(/`[^`]*`/g, '')
      assert(!blockNoCode.includes(';'), 'Prose semicolon found in Lean docstring')
    }

    const rss = process.memoryUsage().rss
    const wall = performance.now() - START_MS
    assert(rss < MAX_RSS_BYTES, `RSS exceeded 256 MB: ${(rss / 1e6).toFixed(1)} MB`)
    assert(wall < MAX_WALL_MS, `Wall time exceeded 12 s: ${wall.toFixed(1)} ms`)
    recordGate(
      'LQPC-G7',
      'Tier A',
      'Lean 4.35.0 hygiene, zero-dep Rust, open-source hygiene & wall/RSS budgets',
      `5/5 thm_lqpc_*, 0 lemma, 0 forbidden tokens, 0 deps, 0 unsafe, RSS=${(rss / 1e6).toFixed(1)} MB`,
      t0,
    )
  }

  // --- GATE 8: 10/10 Live Perturbed-Computation Mutants Killed via runMutantSuite ---
  {
    const t0 = performance.now()
    const d27Idx = [1, 3, 4, 7, 10, 14, 17, 20, 22, 5, 11, 19]
    const lcD27 = d27Idx.map((i) => d27.mats[i]!)

    const mutants: readonly MutantCase[] = [
      {
        id: 'M01',
        name: 'BARE_U_PERSISTENCE_CLAIM',
        description: 'Live 0-link bare U evolution on {3,4,3,4} B_2 fails c(2) >= 0.50 persistence',
        run: () => {
          const liveBare = runBareUNegativeControl(ball)
          assertNumericMutantRejected(liveBare.cT2, 0.75, 0.25, 'M01_BARE_U_C2')
        },
      },
      {
        id: 'M02',
        name: 'BROKEN_LINK_GAUSS_COMMUTATION',
        description: 'Live link-disabled octahedral step breaks 6-vertex Gauss commutation',
        run: () => {
          const liveBroken = computeOctahedralBrokenLinkGaussErr(d27, g2t)
          assertNumericMutantRejected(liveBroken, 0, 1e-12, 'M02_BROKEN_LINK_GAUSS')
        },
      },
      {
        id: 'M03',
        name: 'OCTAHEDRAL_BIANCHI_DROPPED_STEM',
        description: 'Live stem-dropped octahedral holonomy breaks non-Abelian Bianchi closure',
        run: () => {
          const noStemErr = octBianchiErr(lcD27, false)
          assertNumericMutantRejected(noStemErr, 0, 1e-12, 'M03_BIANCHI_NO_STEM')
        },
      },
      {
        id: 'M04',
        name: 'DELTA27_FREEZING_AS_SMOOTH_SU3',
        description: 'Live Delta(27) octahedral character expansion freezes at beta = 12 (plaq > 0.999999)',
        run: () => {
          const liveChar = evalOctahedralDelta27Character(12.0)
          assertMutantRejected(() => {
            assert(
              liveChar.plaq < 0.85 && liveChar.defectProb > 0.05,
              `Delta(27) froze to plaq=${liveChar.plaq}, defect=${liveChar.defectProb}`,
            )
          }, 'M04_DELTA27_FROZEN_CHAR')
        },
      },
      {
        id: 'M05',
        name: 'ZERO_ALPHA_CONFINEMENT_CLAIM',
        description: 'Live alpha = 0 trajectory collapses 40-beat survival back to bare dispersion',
        run: () => {
          const unconf = runConfiningBagTrajectory(0, LQPC_SIGMA_E_SU3, LQPC_BETA_MIX, LQPC_PHI_ODD)
          assertMutantRejected(() => {
            assert(unconf.cMean1To40 > 0.50, `alpha=0 collapsed to ${unconf.cMean1To40}`)
          }, 'M05_ALPHA0_BAG_COLLAPSE')
        },
      },
      {
        id: 'M06',
        name: 'CAYLEY_UNCONFINED_BOUND_CLAIM',
        description: 'Live alpha = 0 Cayley evolution violates alpha = 1.5 Lean survival floor',
        run: () => {
          const ck0 = runCayleyEnergyBoundCheck(0, 0.45)
          const ck15 = runCayleyEnergyBoundCheck(1.5, 0.45)
          assertMutantRejected(() => {
            assert(
              ck0.measuredMinC40 >= ck15.leanLowerBound,
              `alpha=0 min ${ck0.measuredMinC40} < floor ${ck15.leanLowerBound}`,
            )
          }, 'M06_CAYLEY_ALPHA0_VIOLATES_FLOOR')
        },
      },
      {
        id: 'M07',
        name: 'C_SYMMETRIC_PHI0_VALENCE_CLAIM',
        description: 'Live Phi_odd = 0 run kills sustained C-odd valence cycle mean identically to 0',
        run: () => {
          const sym = runConfiningBagTrajectory(1.5, LQPC_SIGMA_E_SU3, LQPC_BETA_MIX, 0)
          assertMutantRejected(() => {
            assert(
              Math.abs(sym.vOddCycleMean1To40) > 0.10,
              `Phi_odd = 0 cycle mean vanished: ${sym.vOddCycleMean1To40}`,
            )
          }, 'M07_PHI0_ZERO_VALENCE')
        },
      },
      {
        id: 'M08',
        name: 'ZERO_MEMORY_COUNTERFACTUAL_CLAIM',
        description: 'Live coupled circuit with g_mem = 0 yields exact reduced trace distance Delta P = 0',
        run: () => {
          const liveZero = runCoupledMemoryCircuit(1.5, 0, 11, 10)
          assertMutantRejected(() => {
            assert(
              liveZero.deltaPTraceDist > 0.50,
              `Zero-memory coupled dP = ${liveZero.deltaPTraceDist}`,
            )
          }, 'M08_ZERO_MEMORY_NO_COUNTERFACTUAL')
        },
      },
      {
        id: 'M09',
        name: 'CLOSED_BULK_SINK_WAKE_BACKFLOW',
        description: 'Live coupled circuit in closed R_wall = 2 cavity destroys counterfactual control via backflow',
        run: () => {
          const liveClosed = runCoupledMemoryCircuit(1.5, 1, 2, 10)
          assertMutantRejected(() => {
            assert(
              liveClosed.deltaPTraceDist > 0.50,
              `Closed sink coupled dP collapsed to ${liveClosed.deltaPTraceDist}`,
            )
          }, 'M09_CLOSED_SINK_BACKFLOW')
        },
      },
      {
        id: 'M10',
        name: 'HYPERBOLIC_BRANCHING_BELOW_KESTEN_THRESHOLD',
        description: 'Live {3,4,3,4} 18-branching tree at alpha = 0.5 < alpha_crit fails strong confinement',
        run: () => {
          const liveHypLow = runConfiningBagTrajectoryWithKappas(
            0.5,
            LQPC_SIGMA_E_SU3,
            0.25 * Math.sqrt(24),
            0.25 * Math.sqrt(18),
            LQPC_BETA_MIX,
            LQPC_PHI_ODD,
          )
          assertMutantRejected(() => {
            assert(
              liveHypLow.cMean1To40 > 0.50,
              `Sub-threshold hyperbolic tree c_mean = ${liveHypLow.cMean1To40}`,
            )
          }, 'M10_HYPERBOLIC_SUBTHRESHOLD')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(
      summary.killed === 10 && summary.survived === 0,
      `Expected 10/10 mutants killed, got ${summary.killed}/${summary.total} (survived=${summary.survived})`,
    )
    recordGate(
      'LQPC-G8',
      'Tier A',
      '10/10 live perturbed-computation negative-control mutants killed via runMutantSuite',
      `${summary.killed}/${summary.total} killed, ${summary.survived} survived`,
      t0,
    )
  }

  const totalMs = (performance.now() - START_MS).toFixed(1)
  console.log(
    `\nALL ${GATES.length}/${GATES.length} GATES PASSED (10/10 mutants killed, 0 survivors, ${totalMs} ms)`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
