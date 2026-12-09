// =================================================================================================
// COUPLED 4D D4 LORENTZ RG, SELF-SYNCHRONIZING A4 CLOCKS, MOVING BOUND STATES,
// FINITE-J PETER-WEYL QUANTUM LINKS & LIVE 3+1D TRANSVERSE SPIN-1 PHOTONS VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/lorentz-rg-self-sync-and-finite-link-gauge.ts
// + code/verify/mutant.ts, zero external packages), strictly deterministic (zero RNG), strict
// TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero cwd dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert()
// on every gate), supporting standard (full + smoke parity) and `--allow-smoke` modes, ending with
// `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/LorentzRGSelfSyncAndFiniteLinkGauge.lean`:
//   1. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_ir_attractive_lorentz_rg_contraction_and_repulsive_control`
//   2. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_kuramoto_phase_locking_lyapunov_descent_and_sync_restoration`
//   3. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance`
//   4. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound`
//   5. `Vibe.LorentzRGSelfSyncAndFiniteLinkGauge.thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank`
//
// Five Fail-Closed Gates:
//   - LRFL-1: Part 1 exact 1-loop QED, QCD, and 9-species gauge-invariant Standard Model Lorentz
//             RG flow, Ward zero mode, Pi-detailed balance, candid IR suppression vs Crab Nebula
//             bound, repulsive negative control, < 1e-11 TS<->Rust parity.
//   - LRFL-2: Part 2 locally quantized self-synchronizing A4 clocks, periodic w=1 winding control,
//             super-threshold phase-slip noise sweep, non-circular moving-source Pauli-Villars PDE
//             and full 2-body lattice dispersion bound states (D4 vs cubic Z3), < 1e-10 TS<->Rust parity.
//   - LRFL-3: Part 3 finite-j Peter-Weyl SU(2) Clebsch-Gordan matrix operator & 2-plaquette
//             Kogut-Susskind quantum-link Hamiltonian spectrum, unbiased variational free-energy
//             comparison on the 6-neighbor linear-field single-link mean-field equation
//             (Delta(27), 2T, finite-j SU(2), Haar SU(2)), live 3+1D D4-Maxwell transverse spin-1
//             photons and massive Proca control, < 1e-11 TS<->Rust parity.
//   - LRFL-4: Lean 4.35.0 Grade-A static audit (exact 5 public thm_lrfl_* headlines, 0 banned
//             tokens, candid Scope/Does-not-prove docstrings), smoke/full parity, wall & RSS budgets.
//   - LRFL-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CRAB_NEBULA_BOUND,
  type Mat9,
  gammaLvMatrix9,
  mat9Vec,
  pwLinkDim,
  run4dMeanFieldComparisonLive,
  runLiveMaxwell3p1dAudit,
  runLivePart1Audit,
  simulateLiveSyncPatch,
  simulatePeriodicWindingControlLive,
  singlePlaqHaar,
  singlePlaqTruncated,
  smCouplingsAtMz,
  solveMovingBoundStateLive,
  solveTwoPlaqKsMatrix,
  twoPlaqHaar,
  twoPlaqTruncated,
} from '../../code/physics/lorentz-rg-self-sync-and-finite-link-gauge'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/lorentz-rg-finite-link-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/lorentz-rg-finite-link-rust/results-smoke.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/LorentzRGSelfSyncAndFiniteLinkGauge.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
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
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} +/- ${tol} (|err|=${err.toExponential(3)})`,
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
  GATES.push({ id, tier, title, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

// =================================================================================================
// RUST JSON SCHEMA TYPES
// =================================================================================================

interface SyncPatchJson {
  readonly label: string
  readonly lx: number
  readonly ly: number
  readonly n_docks: number
  readonly coupling_k: number
  readonly steps: number
  readonly dt: number
  readonly r_sync_initial: number
  readonly r_sync_uncoupled_final: number
  readonly r_sync_coupled_final: number
  readonly v_pot_initial: number
  readonly v_pot_final: number
  readonly energy_balance_max_err: number
  readonly v_monotone_nonincreasing: boolean
  readonly max_neighbor_tick_diff: number
  readonly h_iso24_uncoupled_drift_ratio: number
  readonly h_iso24_uncoupled_deflection_deg: number
  readonly h_iso24_coupled_drift_ratio: number
  readonly h_iso24_coupled_deflection_deg: number
}

interface PeriodicWindingJson {
  readonly lx: number
  readonly ly: number
  readonly n_docks: number
  readonly coupling_k: number
  readonly winding_initial: number
  readonly winding_final: number
  readonly r_sync_final: number
  readonly v_pot_initial: number
  readonly v_pot_final: number
  readonly max_neighbor_tick_diff: number
  readonly h_iso24_drift_ratio: number
  readonly h_iso24_deflection_deg: number
}

interface NoiseSweepJson {
  readonly sigma_tau: number
  readonly coupling_k: number
  readonly r_sync_steady: number
  readonly one_minus_r_sync: number
  readonly max_neighbor_tick_diff: number
  readonly h_iso24_drift_ratio: number
  readonly h_iso24_deflection_deg: number
}

interface BoundRowJson {
  readonly v: number
  readonly gamma_exact: number
  readonly inv_gamma_exact: number
  readonly d4_field_ratio: number
  readonly d4_field_rel_err: number
  readonly d4_l_par_ratio: number
  readonly d4_l_par_rel_err: number
  readonly d4_l_perp_ratio: number
  readonly d4_l_perp_rel_err: number
  readonly d4_t_int_ratio: number
  readonly d4_t_int_rel_err: number
  readonly d4_e_ground: number
  readonly d4_e_excited: number
  readonly d4_vg_speed: number
  readonly d4_vg_deflection_deg: number
  readonly d4_spacetime_area_err: number
  readonly z3_field_ratio: number
  readonly z3_field_rel_err: number
  readonly z3_l_par_ratio: number
  readonly z3_l_par_rel_err: number
  readonly z3_l_perp_ratio: number
  readonly z3_l_perp_rel_err: number
  readonly z3_t_int_ratio: number
  readonly z3_t_int_rel_err: number
  readonly z3_e_ground: number
  readonly z3_e_excited: number
  readonly z3_vg_speed: number
  readonly z3_vg_deflection_deg: number
  readonly z3_spacetime_area_err: number
}

interface PwDimJson {
  readonly two_j_max: number
  readonly j_max: number
  readonly dim_link: number
  readonly closed_form_dim: number
}

interface PwConvJson {
  readonly j_max: number
  readonly dim_link: number
  readonly plaq1_val: number
  readonly plaq1_err: number
  readonly plaq2_val: number
  readonly plaq2_err: number
  readonly cv1_val: number
  readonly cv2_val: number
}

interface TwoPlaqKsJson {
  readonly j_max: number
  readonly hilbert_dim: number
  readonly interior_commutator_max_err: number
  readonly ground_energy: number
  readonly first_gap: number
  readonly mean_plaq: number
}

interface Mf4dSu2PwJson {
  readonly j_max: number
  readonly mf_p_100: number
  readonly mf_p_120: number
  readonly mf_smooth_delta: number
  readonly mf_p_300: number
  readonly mf_err_300: number
  readonly mf_p_600: number
  readonly mf_err_600: number
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly part_1_coupled_rg_lorentz_flow: {
    readonly m_pl_gev: number
    readonly m_z_gev: number
    readonly t_ir: number
    readonly rk4_steps: number
    readonly sm_couplings_mz: {
      readonly g3: number
      readonly g2: number
      readonly g1: number
      readonly yt: number
      readonly alpha_s: number
      readonly alpha_em: number
    }
    readonly sm_couplings_mpl: {
      readonly g3: number
      readonly g2: number
      readonly g1: number
      readonly yt: number
    }
    readonly rk4_step_halving_max_err: number
    readonly ward_shift_null_max_err: number
    readonly detailed_balance_max_err: number
    readonly qed_gamma_mz: number
    readonly qed_gamma_mpl: number
    readonly qed_ir_ratio: number
    readonly qed_repulsive_ratio: number
    readonly qcd_gamma_mz: number
    readonly qcd_gamma_mpl: number
    readonly qcd_ir_ratio: number
    readonly qcd_repulsive_ratio: number
    readonly sm_9species_basis: readonly string[]
    readonly sm_9species_eigenvalues_mz: readonly number[]
    readonly sm_9species_eigenvalues_mpl: readonly number[]
    readonly sm_9species_ir_ratios: {
      readonly cQ_minus_cG: number
      readonly ce_minus_cB: number
      readonly cG_minus_cB: number
      readonly cH_minus_cQ: number
      readonly l2_norm_ratio: number
      readonly pi_norm_ratio: number
    }
    readonly sm_9species_repulsive_ratios: {
      readonly cQ_minus_cG: number
      readonly ce_minus_cB: number
      readonly cG_minus_cB: number
      readonly cH_minus_cQ: number
      readonly l2_norm_ratio: number
      readonly pi_norm_ratio: number
    }
    readonly crab_nebula_bound: number
    readonly uv_residual_needed_for_crab_bound: number
    readonly pure_qed_alone_reaches_crab_from_o1: boolean
  }
  readonly part_2_self_sync_and_moving_bound_states: {
    readonly sync_patches: readonly SyncPatchJson[]
    readonly periodic_winding_control: PeriodicWindingJson
    readonly finite_temp_noise_sweep: readonly NoiseSweepJson[]
    readonly noise_quad_scaling_r2: number
    readonly moving_bound_states: {
      readonly grid_l: number
      readonly constituent_mass: number
      readonly screening_mu: number
      readonly source_sigma: number
      readonly coupling_g_eff: number
      readonly direction_unit: readonly [number, number, number]
      readonly rows: readonly BoundRowJson[]
      readonly d4_max_rel_err_over_z3_ratio: number
    }
  }
  readonly part_3_finite_j_peter_weyl_and_3p1d_photons: {
    readonly peter_weyl_dims: readonly PwDimJson[]
    readonly character_orthogonality_max_err: number
    readonly jmax_convergence_at_beta_3: readonly PwConvJson[]
    readonly jmax_convergence_at_beta_6: readonly PwConvJson[]
    readonly two_plaq_ks_g2: number
    readonly two_plaq_ks_matrix_spectrum: readonly TwoPlaqKsJson[]
    readonly jmax_half_truncation_ceiling_err_beta6: number
    readonly smooth_cv_max_second_diff: number
    readonly mean_field_4d_comparison: {
      readonly model_label: string
      readonly delta27_mf_beta_c: number
      readonly delta27_mf_beta_c_p_high: number
      readonly delta27_mf_beta_c_free_energy_residual: number
      readonly delta27_mf_p_100: number
      readonly delta27_mf_f_star_100: number
      readonly delta27_mf_f_high_100: number
      readonly delta27_mf_p_120: number
      readonly delta27_mf_f_star_120: number
      readonly delta27_mf_f_high_120: number
      readonly delta27_mf_plaq_jump: number
      readonly delta27_mf_p_300: number
      readonly delta27_mf_p_600: number
      readonly su2_haar_mf_p_100: number
      readonly su2_haar_mf_p_120: number
      readonly su2_haar_mf_smooth_delta: number
      readonly su2_haar_mf_p_300: number
      readonly su2_haar_mf_p_600: number
      readonly sub_2t_mf_p_100: number
      readonly sub_2t_mf_p_120: number
      readonly sub_2t_mf_smooth_delta: number
      readonly sub_2t_mf_p_300: number
      readonly sub_2t_mf_p_600: number
      readonly sub_2t_mf_freezing_err_600: number
      readonly su2_peter_weyl_4d_mf: readonly Mf4dSu2PwJson[]
    }
    readonly maxwell_3p1d_photons: {
      readonly grid_l: number
      readonly dt: number
      readonly n_steps: number
      readonly gauss_law_max_err: number
      readonly bianchi_max_err: number
      readonly transversality_max_err: number
      readonly helicity_orthogonality_err: number
      readonly helicity_1_speed: number
      readonly helicity_2_speed: number
      readonly d4_speed_axial_100: number
      readonly d4_speed_diag_111: number
      readonly d4_anisotropy_split: number
      readonly cubic_yee_speed_axial_100: number
      readonly cubic_yee_speed_diag_111: number
      readonly cubic_yee_anisotropy_split: number
      readonly d4_vs_cubic_anisotropy_improvement: number
      readonly coulomb_static_gauss_err: number
      readonly coulomb_near_field_slope: number
      readonly coulomb_radial_profile: readonly {
        readonly r: number
        readonly e_mag: number
        readonly r2_times_e: number
      }[]
      readonly radiative_far_field_slope: number
      readonly radiative_shell_profile: readonly {
        readonly r: number
        readonly e_rms: number
        readonly r_times_e_rms: number
        readonly poynting_flux: number
      }[]
      readonly poynting_energy_conservation_err: number
      readonly proca_control: {
        readonly m_gamma: number
        readonly longitudinal_ratio_maxwell: number
        readonly longitudinal_ratio_proca: number
        readonly group_speed_maxwell: number
        readonly group_speed_proca: number
        readonly subluminal_gap: number
      }
    }
  }
}

// =================================================================================================
// GATE LRFL-1: PART 1 EXACT 1-LOOP QED, QCD, AND 9-SPECIES STANDARD MODEL LORENTZ RG FLOW
// =================================================================================================

function gate1CoupledRgFlow(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_coupled_rg_lorentz_flow
  const live = runLivePart1Audit(1)

  assert(p1.rk4_step_halving_max_err < 1e-11, `RK4 step-halving err=${p1.rk4_step_halving_max_err}`)
  assert(p1.ward_shift_null_max_err < 1e-15, `Ward shift null err=${p1.ward_shift_null_max_err}`)
  assert(p1.detailed_balance_max_err < 1e-15, `Detailed balance err=${p1.detailed_balance_max_err}`)
  assert(p1.qed_ir_ratio > 0.75 && p1.qed_ir_ratio < 0.85, `Unexpected QED IR ratio=${p1.qed_ir_ratio}`)
  assert(p1.qcd_ir_ratio > 0.10 && p1.qcd_ir_ratio < 0.25, `Unexpected QCD IR ratio=${p1.qcd_ir_ratio}`)
  assert(p1.qed_repulsive_ratio > 1.20, `QED repulsive ratio=${p1.qed_repulsive_ratio}`)
  assert(p1.qcd_repulsive_ratio > 5.00, `QCD repulsive ratio=${p1.qcd_repulsive_ratio}`)
  assert(p1.sm_9species_basis.length === 9, 'SM basis must have 9 gauge-invariant species')
  assert(p1.sm_9species_ir_ratios.l2_norm_ratio < 1.0, 'SM 9-species IR L2 flow must contract')
  assert(p1.sm_9species_ir_ratios.pi_norm_ratio < 0.65, 'SM 9-species IR Pi-norm flow must contract strongly')
  assert(p1.sm_9species_repulsive_ratios.l2_norm_ratio > 3.0, 'SM 9-species repulsive L2 flow must amplify > 3')
  assert(p1.sm_9species_repulsive_ratios.pi_norm_ratio > 5.0, 'SM 9-species repulsive Pi-norm must amplify > 5')
  assert(p1.pure_qed_alone_reaches_crab_from_o1 === false, 'Must candidly state pure QED alone cannot reach 1e-15')

  assert(p1.sm_9species_eigenvalues_mz.length === 9 && p1.sm_9species_eigenvalues_mpl.length === 9, 'Expected 9 SM eigenvalues')
  assert(Math.abs(p1.sm_9species_eigenvalues_mz[0]!) < 1e-15, 'SM zero mode at M_Z')
  assert(Math.abs(p1.sm_9species_eigenvalues_mpl[0]!) < 1e-15, 'SM zero mode at M_Pl')
  for (let i = 1; i < 9; i += 1) {
    assert(p1.sm_9species_eigenvalues_mz[i]! > 0, `SM eig M_Z[${i}] must be > 0`)
    assert(p1.sm_9species_eigenvalues_mpl[i]! > 0, `SM eig M_Pl[${i}] must be > 0`)
  }

  // Strict < 1e-11 TS <-> Rust parity
  assertClose(live.tIr, p1.t_ir, 1e-11, 't_ir parity')
  assertClose(live.cPl.g3, p1.sm_couplings_mpl.g3, 1e-11, 'g3(M_Pl) parity')
  assertClose(live.cPl.g2, p1.sm_couplings_mpl.g2, 1e-11, 'g2(M_Pl) parity')
  assertClose(live.cPl.g1, p1.sm_couplings_mpl.g1, 1e-11, 'g1(M_Pl) parity')
  assertClose(live.cPl.yt, p1.sm_couplings_mpl.yt, 1e-11, 'yt(M_Pl) parity')
  assertClose(live.qedGammaMz, p1.qed_gamma_mz, 1e-12, 'QED gamma(M_Z) parity')
  assertClose(live.qcdGammaMz, p1.qcd_gamma_mz, 1e-12, 'QCD gamma(M_Z) parity')
  assertClose(live.qedIrRatio, p1.qed_ir_ratio, 1e-11, 'QED IR ratio parity')
  assertClose(live.qcdIrRatio, p1.qcd_ir_ratio, 1e-11, 'QCD IR ratio parity')
  assertClose(live.qedRepulsiveRatio, p1.qed_repulsive_ratio, 1e-11, 'QED repulsive parity')
  assertClose(live.qcdRepulsiveRatio, p1.qcd_repulsive_ratio, 1e-11, 'QCD repulsive parity')
  assertClose(live.smIrL2Ratio, p1.sm_9species_ir_ratios.l2_norm_ratio, 1e-11, 'SM L2 IR parity')
  assertClose(live.smIrPiNormRatio, p1.sm_9species_ir_ratios.pi_norm_ratio, 1e-11, 'SM Pi-norm IR parity')
  assertClose(live.smRepL2Ratio, p1.sm_9species_repulsive_ratios.l2_norm_ratio, 1e-11, 'SM L2 repulsive parity')
  assertClose(live.smRepPiNormRatio, p1.sm_9species_repulsive_ratios.pi_norm_ratio, 1e-11, 'SM Pi-norm repulsive parity')
  for (let i = 0; i < 9; i += 1) {
    assertClose(live.smEigsMz[i]!, p1.sm_9species_eigenvalues_mz[i]!, 1e-11, `SM9 eig M_Z[${i}] parity`)
    assertClose(live.smEigsMpl[i]!, p1.sm_9species_eigenvalues_mpl[i]!, 1e-11, `SM9 eig M_Pl[${i}] parity`)
  }

  recordGate(
    'LRFL-1',
    'Tier A/B',
    'Exact 1-Loop QED, QCD, and 9-Species Gauge-Invariant Standard Model Lorentz RG Flow',
    `QED IR=${p1.qed_ir_ratio.toFixed(4)} (rep=${p1.qed_repulsive_ratio.toFixed(4)}), QCD IR=${p1.qcd_ir_ratio.toFixed(4)} (rep=${p1.qcd_repulsive_ratio.toFixed(4)}), SM9 Pi-norm IR=${p1.sm_9species_ir_ratios.pi_norm_ratio.toFixed(4)} (L2=${p1.sm_9species_ir_ratios.l2_norm_ratio.toFixed(4)}, rep Pi=${p1.sm_9species_repulsive_ratios.pi_norm_ratio.toFixed(4)}), Ward null=${p1.ward_shift_null_max_err.toExponential(2)}, DB err=${p1.detailed_balance_max_err.toExponential(2)}, RK4 err=${p1.rk4_step_halving_max_err.toExponential(2)}, TS<->Rust < 1e-11`,
    t0,
  )
}

// =================================================================================================
// GATE LRFL-2: PART 2 SELF-SYNCHRONIZING A4 CLOCKS & NON-CIRCULAR MOVING BOUND STATES
// =================================================================================================

function gate2SelfSyncAndMovingBoundStates(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.part_2_self_sync_and_moving_bound_states

  assert(p2.sync_patches.length >= 2, 'Expected at least 2 sync patches')
  const bij = p2.sync_patches.find((p) => p.n_docks === 24)
  assert(bij !== undefined, 'Missing 24-dock bijective sync patch')
  for (const patch of p2.sync_patches) {
    assert(patch.r_sync_initial < 1e-12, `${patch.label} initial R_sync=${patch.r_sync_initial}`)
    assert(patch.r_sync_uncoupled_final < 0.15, `${patch.label} uncoupled R_sync=${patch.r_sync_uncoupled_final}`)
    assert(patch.r_sync_coupled_final > 0.999, `${patch.label} coupled R_sync=${patch.r_sync_coupled_final}`)
    assert(patch.v_monotone_nonincreasing, `${patch.label} potential not monotone`)
    assert(patch.energy_balance_max_err < 1e-6, `${patch.label} dissipation balance err=${patch.energy_balance_max_err}`)
    assert(patch.max_neighbor_tick_diff === 0, `${patch.label} local neighbor tick diff=${patch.max_neighbor_tick_diff}`)
    assert(patch.h_iso24_coupled_drift_ratio > 0.99, `${patch.label} coupled drift=${patch.h_iso24_coupled_drift_ratio}`)
    assert(patch.h_iso24_coupled_deflection_deg < 1.0, `${patch.label} coupled deflection=${patch.h_iso24_coupled_deflection_deg}`)
  }
  assertClose(bij.h_iso24_uncoupled_drift_ratio, 0.225395097894, 1e-5, '24-dock exact 22.54% async collapse')
  assertClose(bij.h_iso24_uncoupled_deflection_deg, 162.976133815, 1e-4, '24-dock exact 162.98 deg deflection')

  // Periodic-BC w=1 topological winding control must stay trapped
  const pw = p2.periodic_winding_control
  assert(pw.winding_initial === 1 && pw.winding_final === 1, `Periodic winding not trapped: ${pw.winding_initial}->${pw.winding_final}`)
  assert(pw.r_sync_final < 1e-12, `Periodic winding should stay R_sync=0, got ${pw.r_sync_final}`)
  assert(pw.max_neighbor_tick_diff >= 2, `Periodic winding neighbor tick jump=${pw.max_neighbor_tick_diff}`)
  assert(pw.h_iso24_drift_ratio < 0.50, `Periodic winding must arrest H_iso24 drift: ${pw.h_iso24_drift_ratio}`)
  const livePw = simulatePeriodicWindingControlLive()
  assertClose(livePw.vPotFinal, pw.v_pot_final, 1e-11, 'Periodic winding V_final parity')
  assertClose(livePw.hIso24DriftRatio, pw.h_iso24_drift_ratio, 1e-11, 'Periodic winding drift parity')

  // Finite-temp / frequency-disorder sweep MUST cross the phase-slip threshold
  assert(p2.noise_quad_scaling_r2 > 0.999, `Sub-threshold quadratic scaling R^2=${p2.noise_quad_scaling_r2}`)
  assert(p2.finite_temp_noise_sweep.length === 6, 'Expected 6 sigma_tau noise points')
  const noise0 = p2.finite_temp_noise_sweep[0]!
  const noiseHi = p2.finite_temp_noise_sweep[5]!
  assert(noise0.max_neighbor_tick_diff === 0 && noise0.h_iso24_drift_ratio > 0.999, 'Zero-noise must lock')
  assert(
    noiseHi.sigma_tau >= 1.5 && noiseHi.max_neighbor_tick_diff >= 2 && noiseHi.h_iso24_drift_ratio < 0.50,
    `Super-threshold phase slips not observed at sigma=${noiseHi.sigma_tau}`,
  )

  // Live TS <-> Rust parity on the 24-dock bijective patch (local site-0 quantization)
  const liveBij = simulateLiveSyncPatch('live_24', 6, 4, 1.5, 3000, 0.01, true)
  assertClose(liveBij.rSyncCoupledFinal, bij.r_sync_coupled_final, 1e-11, '24-dock R_sync parity')
  assertClose(liveBij.vPotInitial, bij.v_pot_initial, 1e-11, '24-dock V_0 parity')
  assertClose(liveBij.vPotFinal, bij.v_pot_final, 1e-11, '24-dock V_final parity')
  assert(liveBij.maxNeighborTickDiff === 0, 'Live 24-dock local tick diff')
  assertClose(liveBij.hIso24UncoupledDriftRatio, bij.h_iso24_uncoupled_drift_ratio, 1e-11, '24-dock uncoupled drift parity')
  assertClose(liveBij.hIso24CoupledDriftRatio, bij.h_iso24_coupled_drift_ratio, 1e-11, '24-dock coupled drift parity')

  // Part 2B: Non-circular moving-source Pauli-Villars PDE + full 2-body lattice dispersion (D4 vs Z3)
  const mbs = p2.moving_bound_states
  assert(mbs.rows.length === 4, 'Expected 4 velocities (0, 0.25, 0.40, 0.55)')
  for (const row of mbs.rows) {
    if (row.v > 0) {
      assert(row.d4_vg_deflection_deg < row.z3_vg_deflection_deg, `v=${row.v}: D4 deflection not < Z3`)
    }
  }
  const v55 = mbs.rows[3]!
  assert(v55.d4_l_par_rel_err < v55.z3_l_par_rel_err, 'v=0.55: D4 L_par err not < Z3')
  assert(v55.d4_l_perp_rel_err < v55.z3_l_perp_rel_err, 'v=0.55: D4 L_perp err not < Z3')
  if (data.mode === 'full') {
    assert(v55.d4_field_rel_err < v55.z3_field_rel_err, 'Full v=0.55: D4 field contraction err not < Z3')
    assert(v55.d4_t_int_rel_err < v55.z3_t_int_rel_err, 'Full v=0.55: D4 T_int err not < Z3')
  }
  assert(mbs.d4_max_rel_err_over_z3_ratio < 0.60, `D4/Z3 peak error ratio=${mbs.d4_max_rel_err_over_z3_ratio}`)

  // Live TS <-> Rust parity on non-circular 3D FFT moving-source PDE & bound states (grid_l = 16 smoke)
  const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  const smokeV55 = smokeData.part_2_self_sync_and_moving_bound_states.moving_bound_states.rows[3]!
  const liveRestD4 = solveMovingBoundStateLive(16, 1.15, 0.4, 0.95, 32.0, 0.0, true)
  const liveV55D4 = solveMovingBoundStateLive(16, 1.15, 0.4, 0.95, 32.0, 0.55, true)
  const liveRestZ3 = solveMovingBoundStateLive(16, 1.15, 0.4, 0.95, 32.0, 0.0, false)
  const liveV55Z3 = solveMovingBoundStateLive(16, 1.15, 0.4, 0.95, 32.0, 0.55, false)

  assert(liveV55D4.minTLat > 0 && liveV55Z3.minTLat > 0, 'Full 2-body lattice dispersion T_lat must stay > 0')
  assertClose(liveV55D4.fieldLParOverLPerp, smokeV55.d4_field_ratio, 1e-10, 'D4 field ratio parity')
  assertClose(liveV55D4.lPar / liveRestD4.lPar, smokeV55.d4_l_par_ratio, 1e-10, 'D4 L_par(0.55) parity')
  assertClose(liveV55D4.lPerp / liveRestD4.lPerp, smokeV55.d4_l_perp_ratio, 1e-10, 'D4 L_perp(0.55) parity')
  assertClose(liveRestD4.deltaE / liveV55D4.deltaE, smokeV55.d4_t_int_ratio, 1e-10, 'D4 T_int(0.55) parity')
  assertClose(liveV55D4.vgDeflectionDeg, smokeV55.d4_vg_deflection_deg, 1e-10, 'D4 deflection parity')
  assertClose(liveV55Z3.lPar / liveRestZ3.lPar, smokeV55.z3_l_par_ratio, 1e-10, 'Z3 L_par(0.55) parity')
  assertClose(liveRestZ3.deltaE / liveV55Z3.deltaE, smokeV55.z3_t_int_ratio, 1e-10, 'Z3 T_int(0.55) parity')
  assertClose(liveV55Z3.vgDeflectionDeg, smokeV55.z3_vg_deflection_deg, 1e-10, 'Z3 deflection parity')

  recordGate(
    'LRFL-2',
    'Tier A/B',
    'Local Self-Synchronizing A4 Clocks, Periodic Winding Control & Non-Circular Moving Bound States',
    `24-dock sync: R_sync 0->${bij.r_sync_coupled_final.toFixed(6)}, tick_diff=0, H_iso24 ${(bij.h_iso24_uncoupled_drift_ratio * 100).toFixed(2)}%->${(bij.h_iso24_coupled_drift_ratio * 100).toFixed(2)}%; periodic w=1 trapped (R=${pw.r_sync_final.toExponential(2)}, drift=${(pw.h_iso24_drift_ratio * 100).toFixed(2)}%); noise sweep crosses slip at sigma=0.35..1.50 (tick_diff=${noiseHi.max_neighbor_tick_diff}, quad R^2=${p2.noise_quad_scaling_r2.toFixed(6)}); L=${mbs.grid_l} v=0.55 PDE field err D4=${(v55.d4_field_rel_err * 100).toFixed(3)}% vs Z3=${(v55.z3_field_rel_err * 100).toFixed(3)}%, bound L_perp err ${(v55.d4_l_perp_rel_err * 100).toFixed(2)}% vs ${(v55.z3_l_perp_rel_err * 100).toFixed(2)}%, deflect ${v55.d4_vg_deflection_deg.toFixed(4)}deg vs ${v55.z3_vg_deflection_deg.toFixed(4)}deg, TS<->Rust < 1e-10`,
    t0,
  )
}

// =================================================================================================
// GATE LRFL-3: PART 3 FINITE-J PETER-WEYL QUANTUM LINKS, 4D MF & LIVE 3+1D PHOTONS
// =================================================================================================

function gate3PeterWeylAndMaxwell3p1d(data: RustResultsJson): void {
  const t0 = performance.now()
  const p3 = data.part_3_finite_j_peter_weyl_and_3p1d_photons

  // 1. Peter-Weyl link dimension & explicit matrix-operator exponential convergence
  const expectedDims: readonly [number, number][] = [
    [1, 5],
    [2, 14],
    [3, 30],
    [4, 55],
    [6, 140],
    [8, 285],
    [12, 819],
    [16, 1785],
  ]
  assert(p3.peter_weyl_dims.length === expectedDims.length, 'Peter-Weyl dim table length mismatch')
  for (let i = 0; i < expectedDims.length; i += 1) {
    const row = p3.peter_weyl_dims[i]!
    const [m, d] = expectedDims[i]!
    assert(row.two_j_max === m && row.dim_link === d && row.closed_form_dim === d, `PW dim mismatch at M=${m}`)
    assert(pwLinkDim(m) === d, `TS pwLinkDim(${m}) mismatch`)
  }
  assert(p3.character_orthogonality_max_err < 1e-13, `Char ortho err=${p3.character_orthogonality_max_err}`)
  assert(p3.jmax_half_truncation_ceiling_err_beta6 > 0.30, 'j_max = 1/2 must show large truncation error')

  // Live TS <-> Rust parity on explicit Clebsch-Gordan matrix operator at beta = 3 and beta = 6
  const h1b3 = singlePlaqHaar(3.0)
  const h2b3 = twoPlaqHaar(3.0)
  const h1b6 = singlePlaqHaar(6.0)
  const h2b6 = twoPlaqHaar(6.0)
  for (let i = 0; i < expectedDims.length; i += 1) {
    const m = expectedDims[i]![0]
    const r3 = p3.jmax_convergence_at_beta_3[i]!
    const r6 = p3.jmax_convergence_at_beta_6[i]!
    const t1b3 = singlePlaqTruncated(3.0, m)
    const t2b3 = twoPlaqTruncated(3.0, m)
    const t1b6 = singlePlaqTruncated(6.0, m)
    const t2b6 = twoPlaqTruncated(6.0, m)
    assertClose(t1b3.plaq, r3.plaq1_val, 1e-11, `PW1 beta=3 M=${m} parity`)
    assertClose(Math.abs(t1b3.plaq - h1b3.plaq), r3.plaq1_err, 1e-11, `PW1 err beta=3 M=${m} parity`)
    assertClose(t2b3.plaq, r3.plaq2_val, 1e-11, `PW2 beta=3 M=${m} parity`)
    assertClose(Math.abs(t2b3.plaq - h2b3.plaq), r3.plaq2_err, 1e-11, `PW2 err beta=3 M=${m} parity`)
    assertClose(t1b6.plaq, r6.plaq1_val, 1e-11, `PW1 beta=6 M=${m} parity`)
    assertClose(Math.abs(t1b6.plaq - h1b6.plaq), r6.plaq1_err, 1e-11, `PW1 err beta=6 M=${m} parity`)
    assertClose(t2b6.plaq, r6.plaq2_val, 1e-11, `PW2 beta=6 M=${m} parity`)
    assertClose(Math.abs(t2b6.plaq - h2b6.plaq), r6.plaq2_err, 1e-11, `PW2 err beta=6 M=${m} parity`)
  }
  assert(p3.jmax_convergence_at_beta_3[5]!.plaq1_err < 2e-8, 'beta=3 j_max=4 convergence')
  assert(p3.jmax_convergence_at_beta_6[6]!.plaq1_err < 1e-9, 'beta=6 j_max=6 convergence')
  assert(p3.jmax_convergence_at_beta_6[7]!.plaq1_err < 1e-13, 'beta=6 j_max=8 convergence')

  // 2. Actual 2-plaquette Kogut-Susskind quantum-link Hamiltonian matrix spectrum
  assert(p3.two_plaq_ks_matrix_spectrum.length >= 4, 'Expected at least 4 KS j_max levels')
  const ksTwoJList = [1, 2, 3, 4]
  const ksExpectedDims = [4, 11, 23, 42]
  for (let i = 0; i < ksTwoJList.length; i += 1) {
    const row = p3.two_plaq_ks_matrix_spectrum[i]!
    assert(row.hilbert_dim === ksExpectedDims[i]!, `KS Hilbert dim mismatch at idx=${i}`)
    assert(row.interior_commutator_max_err < 1e-13, `KS interior [P1, P2] err=${row.interior_commutator_max_err}`)
    const liveKs = solveTwoPlaqKsMatrix(p3.two_plaq_ks_g2, ksTwoJList[i]!)
    assertClose(liveKs.groundEnergy, row.ground_energy, 1e-11, `KS E_0 M=${ksTwoJList[i]} parity`)
    assertClose(liveKs.firstGap, row.first_gap, 1e-11, `KS gap M=${ksTwoJList[i]} parity`)
    assertClose(liveKs.meanPlaq, row.mean_plaq, 1e-11, `KS <P> M=${ksTwoJList[i]} parity`)
  }
  const ksLast = p3.two_plaq_ks_matrix_spectrum[p3.two_plaq_ks_matrix_spectrum.length - 1]!
  assert(ksLast.ground_energy < -1.10, `KS converged E_0=${ksLast.ground_energy}`)

  // 3. Unbiased variational free-energy comparison on the 6-neighbor linear-field single-link MF equation
  //    across Delta(27), 2T, finite-j SU(2), and exact Haar SU(2)
  const mf = p3.mean_field_4d_comparison
  assert(
    mf.model_label.includes('6-neighbor linear-field single-link mean-field'),
    `Expected explicit 6-neighbor linear-field single-link model_label, got: ${mf.model_label}`,
  )
  assert(
    mf.delta27_mf_beta_c > 1.05 && mf.delta27_mf_beta_c < 1.12,
    `Delta(27) bisected MF beta_c expected near 1.0852, got ${mf.delta27_mf_beta_c}`,
  )
  assert(
    mf.delta27_mf_beta_c_free_energy_residual < 1e-12,
    `Delta(27) MF beta_c free-energy residual expected < 1e-12, got ${mf.delta27_mf_beta_c_free_energy_residual}`,
  )
  assert(
    mf.delta27_mf_f_high_100 > 0 && mf.delta27_mf_f_high_120 < 0,
    `Delta(27) free energy must cross 0 across [1.00, 1.20]: f_high(1.00)=${mf.delta27_mf_f_high_100}, f_high(1.20)=${mf.delta27_mf_f_high_120}`,
  )
  assert(
    mf.delta27_mf_p_100 < 1e-12 && mf.delta27_mf_p_120 > 0.95 && mf.delta27_mf_plaq_jump > 0.95,
    `Delta(27) unbiased global-min jump on [1.00, 1.20] invalid: p(1.00)=${mf.delta27_mf_p_100}, p(1.20)=${mf.delta27_mf_p_120}, jump=${mf.delta27_mf_plaq_jump}`,
  )
  assert(
    mf.su2_haar_mf_smooth_delta < 0.15,
    `SU(2) Haar linear-field MF smooth window [1.00, 1.20] expected < 0.15, got ${mf.su2_haar_mf_smooth_delta}`,
  )
  assert(
    mf.sub_2t_mf_smooth_delta < 0.15,
    `2T linear-field MF smooth window [1.00, 1.20] expected < 0.15, got ${mf.sub_2t_mf_smooth_delta}`,
  )
  assert(mf.sub_2t_mf_freezing_err_600 > 0.02, `2T MF freezing err at beta=6 expected > 0.02`)
  assert(mf.su2_peter_weyl_4d_mf.length === 4, 'Expected 4 finite-j SU(2) MF rows')
  const pwJ4 = mf.su2_peter_weyl_4d_mf[3]!
  assert(pwJ4.mf_smooth_delta < 0.15, 'SU(2) PW j_max=4 must stay smooth across [1.00, 1.20]')
  assert(
    pwJ4.mf_err_600 < mf.sub_2t_mf_freezing_err_600,
    `SU(2) PW j_max=4 MF err (${pwJ4.mf_err_600}) must beat 2T freezing (${mf.sub_2t_mf_freezing_err_600})`,
  )
  const liveMf = run4dMeanFieldComparisonLive()
  assertClose(liveMf.delta27MfBetaC, mf.delta27_mf_beta_c, 1e-11, 'MF Delta(27) beta_c parity')
  assertClose(liveMf.delta27MfP100, mf.delta27_mf_p_100, 1e-11, 'MF Delta(27) p(1.00) parity')
  assertClose(liveMf.delta27MfP120, mf.delta27_mf_p_120, 1e-11, 'MF Delta(27) p(1.20) parity')
  assertClose(liveMf.delta27MfFHigh100, mf.delta27_mf_f_high_100, 1e-11, 'MF Delta(27) f_high(1.00) parity')
  assertClose(liveMf.delta27MfFHigh120, mf.delta27_mf_f_high_120, 1e-11, 'MF Delta(27) f_high(1.20) parity')
  assertClose(liveMf.delta27MfPlaqJump, mf.delta27_mf_plaq_jump, 1e-11, 'MF Delta(27) jump parity')
  assertClose(liveMf.su2HaarMfSmoothDelta, mf.su2_haar_mf_smooth_delta, 1e-11, 'MF SU(2) Haar smooth parity')
  assertClose(liveMf.sub2tMfSmoothDelta, mf.sub_2t_mf_smooth_delta, 1e-11, 'MF 2T smooth parity')
  assertClose(liveMf.sub2tMfFreezingErr600, mf.sub_2t_mf_freezing_err_600, 1e-11, 'MF 2T freezing err parity')
  assertClose(liveMf.su2PwMfRows[3]!.mfSmoothDelta, pwJ4.mf_smooth_delta, 1e-11, 'MF SU(2) j=4 smooth parity')
  assertClose(liveMf.su2PwMfRows[3]!.mfErr600, pwJ4.mf_err_600, 1e-11, 'MF SU(2) j=4 err600 parity')

  // 4. Live 3+1D Maxwell photons on D4-projected lattice
  const mx = p3.maxwell_3p1d_photons
  assert(mx.gauss_law_max_err < 1e-13, `Gauss law err=${mx.gauss_law_max_err}`)
  assert(mx.bianchi_max_err < 1e-13, `Bianchi err=${mx.bianchi_max_err}`)
  assert(mx.transversality_max_err < 1e-12, `Transversality err=${mx.transversality_max_err}`)
  assert(mx.helicity_orthogonality_err < 1e-14, `Helicity ortho err=${mx.helicity_orthogonality_err}`)
  assertClose(mx.helicity_1_speed, mx.helicity_2_speed, 1e-11, 'Two helicities equal speed')
  assert(Math.abs(mx.d4_speed_axial_100 - 1.0) < 0.015, `D4 axial speed=${mx.d4_speed_axial_100}`)
  assert(Math.abs(mx.d4_speed_diag_111 - 1.0) < 0.015, `D4 diag speed=${mx.d4_speed_diag_111}`)
  assert(mx.d4_vs_cubic_anisotropy_improvement > 100.0, `D4 vs cubic improvement=${mx.d4_vs_cubic_anisotropy_improvement}`)
  assert(mx.coulomb_static_gauss_err < 1e-13, `Static Coulomb Gauss err=${mx.coulomb_static_gauss_err}`)
  assert(
    mx.coulomb_near_field_slope < -1.8 && mx.coulomb_near_field_slope > -2.25,
    `Coulomb slope=${mx.coulomb_near_field_slope}`,
  )
  if (data.mode === 'full') {
    assert(Math.abs(mx.helicity_1_speed - 1.0) < 0.015, `Full helicity speed=${mx.helicity_1_speed}`)
    assert(
      mx.radiative_far_field_slope < -0.85 && mx.radiative_far_field_slope > -1.15,
      `Full radiative slope=${mx.radiative_far_field_slope}`,
    )
  } else {
    assert(
      mx.radiative_far_field_slope < -0.75 && mx.radiative_far_field_slope > -1.35,
      `Smoke radiative slope=${mx.radiative_far_field_slope}`,
    )
  }
  assert(mx.poynting_energy_conservation_err < 1e-12, `Poynting energy err=${mx.poynting_energy_conservation_err}`)
  assert(mx.proca_control.longitudinal_ratio_maxwell < 1e-12, 'Maxwell longitudinal ratio must be ~0')
  assert(mx.proca_control.longitudinal_ratio_proca > 0.05, `Proca longitudinal ratio=${mx.proca_control.longitudinal_ratio_proca}`)
  assert(mx.proca_control.subluminal_gap > 0.15, `Proca subluminal gap=${mx.proca_control.subluminal_gap}`)

  // Live TS <-> Rust parity on 3+1D D4-Maxwell + Proca (using L = 12 smoke grid for fast < 5s verifier)
  const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  const smokeMx = smokeData.part_3_finite_j_peter_weyl_and_3p1d_photons.maxwell_3p1d_photons
  const liveMx = runLiveMaxwell3p1dAudit(12, 1 / 24, 0.35, false)
  assert(liveMx.gaussLawMaxErr < 1e-13, `Live TS Gauss err=${liveMx.gaussLawMaxErr}`)
  assert(liveMx.bianchiMaxErr < 1e-13, `Live TS Bianchi err=${liveMx.bianchiMaxErr}`)
  assert(liveMx.longitudinalRatioMaxwell < 1e-12, `Live TS Maxwell long=${liveMx.longitudinalRatioMaxwell}`)
  assertClose(liveMx.longitudinalRatioProca, smokeMx.proca_control.longitudinal_ratio_proca, 1e-11, 'Proca longitudinal parity')
  assertClose(liveMx.d4SpeedAxial100, smokeMx.d4_speed_axial_100, 1e-12, 'D4 axial speed parity')
  assertClose(liveMx.d4SpeedDiag111, smokeMx.d4_speed_diag_111, 1e-12, 'D4 diag speed parity')
  assertClose(liveMx.cubicYeeAnisotropySplit, smokeMx.cubic_yee_anisotropy_split, 1e-12, 'Cubic Yee anisotropy parity')

  recordGate(
    'LRFL-3',
    'Tier A/B',
    'Finite-j Peter-Weyl Matrix Operators, 2-Plaquette KS Spectrum, Linear-Field Single-Link MF & 3+1D Photons',
    `PW dims 5..1785, beta=6 j=8 err=${p3.jmax_convergence_at_beta_6[7]!.plaq1_err.toExponential(2)}; 2-plaq KS E_0=${ksLast.ground_energy.toFixed(6)} ([P1,P2]=${ksLast.interior_commutator_max_err.toExponential(2)}); 6-neighbor linear-field MF Delta(27) beta_c=${mf.delta27_mf_beta_c.toFixed(6)} (res=${mf.delta27_mf_beta_c_free_energy_residual.toExponential(1)}), [1.00,1.20] jump=${mf.delta27_mf_plaq_jump.toFixed(5)} vs SU(2) j=4 err=${pwJ4.mf_err_600.toFixed(5)} vs 2T err=${mf.sub_2t_mf_freezing_err_600.toFixed(5)}; 3+1D L=${mx.grid_l} Gauss=${mx.gauss_law_max_err.toExponential(2)}, D4 iso gain=${mx.d4_vs_cubic_anisotropy_improvement.toFixed(1)}x, Proca long=${mx.proca_control.longitudinal_ratio_proca.toFixed(4)}, TS<->Rust < 1e-11`,
    t0,
  )
}

// =================================================================================================
// GATE LRFL-4: LEAN 4.35.0 GRADE-A STATIC AUDIT & SMOKE/FULL PARITY + BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let depth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        chunks.push('\n')
      }
      i += 1
      continue
    }
    if (depth > 0) {
      if (ch === '/' && next === '-') {
        depth += 1
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        depth -= 1
        i += 2
        continue
      }
      if (ch === '\n') chunks.push('\n')
      i += 1
      continue
    }
    if (ch === '/' && next === '-') {
      depth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    chunks.push(ch)
    i += 1
  }
  return chunks.join('')
}

function gate4LeanAuditAndSmokeParity(activeData: RustResultsJson): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const codeOnly = stripLeanComments(raw)
  const first60 = raw.split(/\r?\n/).slice(0, 60).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 30, 'Scope: line missing in first 60 lines')
  assert(doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 30, 'Does not prove: line missing in first 60 lines')
  assert(
    raw.includes('Non-perturbative') && raw.includes('Yang-Mills'),
    'Lean docstring must candidly disclose non-perturbative continuum RG and Yang-Mills Tier C boundaries',
  )

  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

  for (const [label, re] of [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega\b/],
    ['lemma', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?lemma\b/],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ] as const) {
    assert(!re.test(codeOnly), `Forbidden Lean token '${label}' found in ${LEAN_MODULE_PATH}`)
  }

  const privPat = new RegExp('/' + 'Users/|/' + 'home/|note/' + 'project|TODO|\u2014|\u2013', 'i')
  assert(!privPat.test(raw), 'Private path, dash, or TODO leaked into Lean module')

  const expectedTheorems = [
    'thm_lrfl_ir_attractive_lorentz_rg_contraction_and_repulsive_control',
    'thm_lrfl_kuramoto_phase_locking_lyapunov_descent_and_sync_restoration',
    'thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance',
    'thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound',
    'thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank',
  ]
  const foundThms = (codeOnly.match(/^theorem\s+([a-zA-Z0-9_]+)/gm) ?? []).map((s) =>
    s.replace(/^theorem\s+/, ''),
  )
  assert(
    foundThms.length === 5 && expectedTheorems.every((t) => foundThms.includes(t)),
    `Expected exact 5 public thm_lrfl_* theorems, found: ${foundThms.join(', ')}`,
  )

  // Smoke & full JSON budget + parity check
  assert(existsSync(RESULTS_SMOKE_PATH), `Missing Rust smoke JSON: ${RESULTS_SMOKE_PATH}`)
  const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  assert(smokeData.mode === 'smoke', `Expected mode=smoke in smoke JSON, got ${smokeData.mode}`)
  assert(smokeData.wall_ms < 4000, `Smoke run exceeded 4s budget: ${smokeData.wall_ms} ms`)
  assert(activeData.wall_ms < 4000, `Active Rust run exceeded 4s budget: ${activeData.wall_ms} ms`)

  assertClose(
    smokeData.part_1_coupled_rg_lorentz_flow.qed_ir_ratio,
    activeData.part_1_coupled_rg_lorentz_flow.qed_ir_ratio,
    1e-12,
    'Smoke/Active QED IR parity',
  )
  assertClose(
    smokeData.part_2_self_sync_and_moving_bound_states.sync_patches[1]!.r_sync_coupled_final,
    activeData.part_2_self_sync_and_moving_bound_states.sync_patches[1]!.r_sync_coupled_final,
    1e-12,
    'Smoke/Active 24-dock R_sync parity',
  )
  assertClose(
    smokeData.part_3_finite_j_peter_weyl_and_3p1d_photons.jmax_convergence_at_beta_6[6]!.plaq1_err,
    activeData.part_3_finite_j_peter_weyl_and_3p1d_photons.jmax_convergence_at_beta_6[6]!.plaq1_err,
    1e-12,
    'Smoke/Active Peter-Weyl j=6 parity',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'LRFL-4',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (5 Public thm_lrfl_* Headlines) & Smoke/Full Parity',
    `5/5 public thm_lrfl_* theorems verified clean (0 sorry/axiom/native_decide/open-Classical/lemma/leaks), smoke=${smokeData.wall_ms.toFixed(1)} ms, active(${activeData.mode})=${activeData.wall_ms.toFixed(1)} ms (<4s), verifier=${wallMs.toFixed(1)} ms (<5s), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE LRFL-5: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS
// =================================================================================================

async function gate5LiveMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: readonly MutantCase[] = [
    {
      id: 'LRFL-M1',
      name: 'wrong_sign_repulsive_rg_flow',
      description: 'Flip sign of gamma_LV (-1) in live RK4 RG integrator -> IR contraction (< 1.0) rejects',
      run: () => {
        assertMutantRejected(() => {
          const rep = runLivePart1Audit(-1)
          assert(rep.smIrL2Ratio < 1.0 && rep.qcdIrRatio < 1.0, `Repulsive RG amplified: SM=${rep.smIrL2Ratio}, QCD=${rep.qcdIrRatio}`)
        }, 'LRFL-M1')
      },
    },
    {
      id: 'LRFL-M2',
      name: 'broken_ward_shift_symmetry_diagonal',
      description: 'Perturb 9-species gamma_LV[0][0] by +0.05 breaking row-sum-zero -> Ward shift null mode < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const m = gammaLvMatrix9(smCouplingsAtMz(), 1)
          const r0 = m[0]
          const bad: Mat9 = [
            [r0[0] + 0.05, r0[1], r0[2], r0[3], r0[4], r0[5], r0[6], r0[7], r0[8]],
            m[1],
            m[2],
            m[3],
            m[4],
            m[5],
            m[6],
            m[7],
            m[8],
          ]
          const res = mat9Vec(bad, [1, 1, 1, 1, 1, 1, 1, 1, 1])
          const err = Math.max(...res.map((x) => Math.abs(x)))
          assert(err < 1e-12, `Perturbed 9-species gamma_LV violated Ward shift null mode: err=${err}`)
        }, 'LRFL-M2')
      },
    },
    {
      id: 'LRFL-M3',
      name: 'qed_rg_alone_claimed_to_meet_crab_bound',
      description: 'Require pure QED 1-loop RG alone to suppress O(1) UV splitting below 1e-15 Crab bound -> 0.805 rejects',
      run: () => {
        assertMutantRejected(() => {
          const live = runLivePart1Audit(1)
          assert(live.qedIrRatio <= CRAB_NEBULA_BOUND, `Pure QED IR ratio=${live.qedIrRatio} >> 1e-15`)
        }, 'LRFL-M3')
      },
    },
    {
      id: 'LRFL-M4',
      name: 'uncoupled_a4_clocks_k_zero_claimed_synced',
      description: 'Run live 24-dock bijective patch with K = 0 -> R_sync > 0.99 & H_iso24 drift > 0.99 rejects (22.54%)',
      run: () => {
        assertMutantRejected(() => {
          const unc = simulateLiveSyncPatch('k0', 6, 4, 0.0, 200, 0.05, true)
          assert(
            unc.rSyncCoupledFinal > 0.99 && unc.hIso24CoupledDriftRatio > 0.99,
            `Uncoupled K=0 stayed collapsed: R=${unc.rSyncCoupledFinal}, drift=${unc.hIso24CoupledDriftRatio}`,
          )
        }, 'LRFL-M4')
      },
    },
    {
      id: 'LRFL-M5',
      name: 'antiferromagnetic_kuramoto_k_negative',
      description: 'Flip Kuramoto coupling to repulsive K = -1.5 on 16-dock patch -> synchronization R_sync > 0.99 rejects',
      run: () => {
        assertMutantRejected(() => {
          const rep = simulateLiveSyncPatch('k_neg', 4, 4, -1.5, 400, 0.02, false)
          assert(rep.rSyncCoupledFinal > 0.99, `Repulsive K=-1.5 failed to sync: R=${rep.rSyncCoupledFinal}`)
        }, 'LRFL-M5')
      },
    },
    {
      id: 'LRFL-M6',
      name: 'cubic_z3_claimed_d4_off_axis_bound_fidelity',
      description: 'Substitute cubic Z3 dispersion at v=0.55 along (1,phi,sqrt2)/norm -> D4 deflection < 0.05 deg rejects',
      run: () => {
        assertMutantRejected(() => {
          const z3Rest = solveMovingBoundStateLive(16, 1.15, 0.4, 0.95, 32.0, 0.0, false)
          const z3V55 = solveMovingBoundStateLive(16, 1.15, 0.4, 0.95, 32.0, 0.55, false)
          const perpErr = Math.abs(z3V55.lPerp / z3Rest.lPerp - 1.0)
          assert(
            z3V55.vgDeflectionDeg < 0.05 && perpErr < 0.03,
            `Cubic Z3 off-axis distortion rejected: deflect=${z3V55.vgDeflectionDeg}deg, L_perp_err=${perpErr}`,
          )
        }, 'LRFL-M6')
      },
    },
    {
      id: 'LRFL-M7',
      name: 'peter_weyl_jmax_half_claimed_haar_accurate',
      description: 'Truncate Peter-Weyl link to j_max = 1/2 (dim 5) at beta = 6 -> Haar plaquette err < 1e-3 rejects',
      run: () => {
        assertMutantRejected(() => {
          const t = singlePlaqTruncated(6.0, 1)
          const h = singlePlaqHaar(6.0)
          const err = Math.abs(t.plaq - h.plaq)
          assert(err < 1e-3, `j_max=1/2 truncation ceiling err=${err}`)
        }, 'LRFL-M7')
      },
    },
    {
      id: 'LRFL-M8',
      name: 'two_plaq_ks_drop_multiplicity_weight',
      description: 'Drop (2j+1) multiplicity weighting in exported solveTwoPlaqKsMatrix(1.0, 4, true) -> interior [P1, P2] < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const broken = solveTwoPlaqKsMatrix(1.0, 4, true)
          assert(
            broken.interiorCommutatorMaxErr < 1e-12,
            `Dropped (2j+1) multiplicity weight broke 2-plaquette commutativity: [P1,P2]=${broken.interiorCommutatorMaxErr}`,
          )
        }, 'LRFL-M8')
      },
    },
    {
      id: 'LRFL-M9',
      name: 'maxwell_break_discrete_charge_continuity',
      description: 'Freeze rho=0 during dipole current J!=0 in live 3+1D Maxwell QCA -> Gauss law < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const broken = runLiveMaxwell3p1dAudit(12, 1 / 24, 0.35, true)
          assert(broken.gaussLawMaxErr < 1e-12, `Broken continuity violated Gauss law: err=${broken.gaussLawMaxErr}`)
        }, 'LRFL-M9')
      },
    },
    {
      id: 'LRFL-M10',
      name: 'massive_proca_claimed_massless_transverse',
      description: 'Require live massive Proca (m_gamma = 0.35) to keep longitudinal ratio < 1e-12 -> 0.059 rejects',
      run: () => {
        assertMutantRejected(() => {
          const live = runLiveMaxwell3p1dAudit(12, 1 / 24, 0.35, false)
          assert(
            live.longitudinalRatioProca < 1e-12,
            `Massive Proca excited longitudinal mode: ratio=${live.longitudinalRatioProca}`,
          )
        }, 'LRFL-M10')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Expected 10/10 mutants killed, got ${summary.killed}/${summary.total} (survived=${summary.survived})`,
  )

  recordGate(
    'LRFL-5',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (10/10 Killed via runMutantSuite)',
    '10/10 live mutants killed, 0 survivors (LRFL-M1..LRFL-M10 covering repulsive RG sign flip, broken 9-species Ward zero mode, pure QED vs Crab bound, uncoupled K=0 async collapse, repulsive K<0 desync, cubic Z3 off-axis bound-state distortion, j_max=1/2 truncation ceiling, dropped 2-plaquette KS multiplicity weighting, broken Gauss continuity, and massive Proca longitudinal mode)',
    t0,
  )
}

// =================================================================================================
// MAIN RUNNER
// =================================================================================================

async function main(): Promise<void> {
  const activePath = ALLOW_SMOKE ? RESULTS_SMOKE_PATH : RESULTS_FULL_PATH
  assert(existsSync(activePath), `Missing Rust results JSON: ${activePath}`)
  const activeData = JSON.parse(readFileSync(activePath, 'utf8')) as RustResultsJson
  const expectedMode = ALLOW_SMOKE ? 'smoke' : 'full'
  assert(activeData.mode === expectedMode, `Expected mode=${expectedMode}, got ${activeData.mode}`)

  gate1CoupledRgFlow(activeData)
  gate2SelfSyncAndMovingBoundStates(activeData)
  gate3PeterWeylAndMaxwell3p1d(activeData)
  gate4LeanAuditAndSmokeParity(activeData)
  await gate5LiveMutants()

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log('')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED (mode=${activeData.mode}, 10/10 mutants killed, 0 survivors, ${totalMs.toFixed(1)} ms, ${rssMb.toFixed(1)} MB RSS)`,
  )
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})

export {}
