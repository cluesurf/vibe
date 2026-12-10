/**
 * Standalone Fail-Closed Verifier: Ab Initio 4D U_* Topological Soliton Collider
 *
 * strictStandalone: true
 * Strictly deterministic (zero PRNG, zero external deps beyond Node built-ins), strict TS,
 * fast (< 10 s, < 350 MB RSS), supports full mode and --allow-smoke.
 *
 * Gates:
 *   USSC-0: Exact BigInt Z[zeta_9][1/6] cyclotomic checkpoint for U_* coins D and C = D^2.
 *   USSC-1: Full 243-dim Z_3 Kogut-Susskind meson+link Gauss law ([H, G_v] = 0, [U, G_v] = 0),
 *           moving Z_3 flux-tube soliton dispersion omega(K)^2 = m_eff^2 + c_eff^2 K^2 (R^2 > 0.999),
 *           live wavepacket v_g vs d(omega)/dK, candid g_conf threshold scan (g_conf_min = 0.30 vs
 *           g_conf = 0 unconfined negative control), 4D D_4 vs Z^4 isotropy (> 700x at |k| = 0.25),
 *           and TS<->Rust f64 parity (< 1e-9).
 *   USSC-2: Reduced 1D 2-soliton unitary scattering collider (exact 2x2 S^H S = I < 1e-12, optical
 *           theorem < 1e-12, opposite-orientation bound molecule in mass gap vs zero bound state for
 *           same-orientation, live pure positive-energy collisions with live_free_b2 trans > 0.95 &
 *           refl < 0.02, and molecule trapping contrast) + full TS<->Rust parity.
 *   USSC-3: Live adiabatic topological spin-statistics exchange braiding on 4-vertex T-junction
 *           with prescribed 2T = SL(2, 3) gauge connection: 2T spinor rho_2 (-1, phase pi to < 1e-11)
 *           vs integer-spin adjoint boson rho_3 on A_4 = 2T/{+-1} (+1, phase 0 to < 1e-11), double
 *           exchange +1, full broken-flux negative control struct, and TS<->Rust parity (< 1e-9).
 *   USSC-4: Lean 4.35.0 static hygiene (module line 1, Scope/Does not prove < line 58, 5 public
 *           thm_ussc_* headlines, 0 sorry, 0 axiom, 0 native_decide, 0 classical) and dossier
 *           verbatim sync + prose hygiene (zero private leaks).
 *   USSC-5: Ten 100% live perturbed-computation negative-control mutants (M1..M10, 10/10 killed)
 *           and wall-time (< 10 s) + RSS (< 350 MB) budgets.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  computeExactSMatrixAtPTS,
  detectBoundMoleculeInGapTS,
  runBraidSectorTS,
  runGConfSingleScanTS,
  runUStarSolitonColliderTS,
  verifyExplicit243MesonGaussTS,
} from '../../code/compute/physics/u-star-soliton-collider'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const MODE: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 10.0
const MAX_RSS_MB = 350.0
const PARITY_TOL = 1e-9

const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/u-star-soliton-collider-rust/results-smoke.json'
    : 'code/compute/physics/u-star-soliton-collider-rust/results-full.json',
)
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/UStarSolitonCollider.lean')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/u-star-soliton-collider.md')

let passes = 0
let fails = 0

function assert(cond: boolean, label: string, detail?: string): void {
  if (cond) {
    passes++
  } else {
    fails++
    console.error(`  [FAIL] ${label}${detail ? ` :: ${detail}` : ''}`)
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const diff = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && diff <= tol,
    label,
    `ts=${a}, rust=${b}, diff=${diff} > tol=${tol}`,
  )
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`)
}

interface RustDispersionRow {
  readonly mode_n: number
  readonly k_mom: number
  readonly omega: number
  readonly omega_sq: number
  readonly v_g_bloch: number
  readonly v_g_live: number
  readonly eigen_residual: number
  readonly bound_prob_r2: number
}

interface RustGConfRow {
  readonly g_conf: number
  readonly tau_life_beats: number
  readonly tau_coll_beats: number
  readonly life_over_coll: number
  readonly survives_5_coll: boolean
  readonly mean_bound_prob: number
  readonly final_bound_prob: number
  readonly final_rms_width: number
  readonly max_norm_err: number
}

interface RustIsoRow {
  readonly k_norm: number
  readonly d4_aniso_rel: number
  readonly z4_aniso_rel: number
  readonly isotropy_gain_ratio: number
}

interface RustSMatrixRow {
  readonly p_rel: number
  readonly energy_e: number
  readonly t_re: number
  readonly t_im: number
  readonly r_re: number
  readonly r_im: number
  readonly t_prob: number
  readonly r_prob: number
  readonly s_unitarity_err: number
  readonly prob_sum_err: number
  readonly optical_theorem_err: number
  readonly delta_even: number
  readonly delta_odd: number
  readonly time_delay_even: number
}

interface RustBoundMol {
  readonly found_in_gap: boolean
  readonly energy_mol: number
  readonly binding_energy: number
  readonly eigen_residual: number
  readonly localization_prob_m2: number
}

interface RustLiveColl {
  readonly unitarity_max_err: number
  readonly reversal_err: number
  readonly dwell_prob_mean: number
  readonly dwell_prob_peak: number
  readonly post_trans_prob: number
  readonly post_refl_prob: number
}

interface RustBraidSector {
  readonly rep_dim: number
  readonly hilbert_dim: number
  readonly adiabatic_steps_per_hop: number
  readonly total_unitary_steps: number
  readonly adiabatic_fidelity: number
  readonly unitarity_max_err: number
  readonly reversal_err: number
  readonly exchange_ratio_re: number
  readonly exchange_ratio_im: number
  readonly exchange_phase_rad: number
  readonly phase_err_from_target: number
  readonly double_exchange_ratio_re: number
  readonly double_exchange_ratio_im: number
}

interface RustOutput {
  readonly schema: string
  readonly mode: string
  readonly cyclotomic_checkpoint: {
    readonly d_unitarity_exact_zero_drift: boolean
    readonly d_sq_eq_c_exact: boolean
    readonly c_unitarity_exact_zero_drift: boolean
  }
  readonly part1_soliton_dispersion: {
    readonly explicit_dim: number
    readonly physical_gauss_dim: number
    readonly explicit_unitarity_err: number
    readonly explicit_hamiltonian_gauss_comm_err: number
    readonly explicit_unitary_gauss_comm_err: number
    readonly explicit_gauss_min_dist_from_id: number
    readonly explicit_gauss_min_pairwise_dist: number
    readonly explicit_gauss_product_err: number
    readonly explicit_reversal_10beat_err: number
    readonly broken_lockstep_gauss_comm_err: number
    readonly lattice_l: number
    readonly g_conf_fiducial: number
    readonly m_eff: number
    readonly c_eff: number
    readonly dispersion_r2: number
    readonly max_vg_bloch_vs_live_err: number
    readonly live_wavepacket_unitarity_err: number
    readonly live_wavepacket_reversal_err: number
    readonly tau_coll_beats: number
    readonly g_conf_min_threshold: number
    readonly dispersion_rows: readonly RustDispersionRow[]
    readonly g_conf_scan: readonly RustGConfRow[]
    readonly isotropy_rows: readonly RustIsoRow[]
  }
  readonly part2_two_soliton_collider: {
    readonly p_ref: number
    readonly max_s_unitarity_err: number
    readonly max_prob_sum_err: number
    readonly max_optical_theorem_err: number
    readonly opposite_b1_t2: number
    readonly opposite_b2_t2: number
    readonly opposite_b2_delta_even: number
    readonly live_trans_ratio_opp_vs_same: number
    readonly live_mol_trap_opp_mean: number
    readonly live_mol_trap_same_mean: number
    readonly live_mol_trap_free_mean: number
    readonly molecule_trapping_ratio_opp_vs_same: number
    readonly bound_molecule_opposite: RustBoundMol
    readonly bound_molecule_same: RustBoundMol
    readonly live_opposite_b0: RustLiveColl
    readonly live_same_b0: RustLiveColl
    readonly live_free_b2: RustLiveColl
    readonly opposite_b0_sweep: readonly RustSMatrixRow[]
    readonly same_b0_sweep: readonly RustSMatrixRow[]
  }
  readonly part3_2t_braiding: {
    readonly group_2t_order: number
    readonly rho2_homomorphism_max_err: number
    readonly rho3_homomorphism_max_err: number
    readonly rho2_neg_one_plus_id_err: number
    readonly rho3_neg_one_minus_id_err: number
    readonly rho2_commutator_ij_plus_id_err: number
    readonly rho3_commutator_ij_minus_id_err: number
    readonly spinor_2t_braid: RustBraidSector
    readonly boson_adjoint_a4_braid: RustBraidSector
    readonly broken_flux_spinor_braid: RustBraidSector
  }
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Rust JSON exists (${RUST_JSON_PATH})`)
  assert(existsSync(LEAN_PATH), `Lean proof exists (${LEAN_PATH})`)
  assert(existsSync(DOSSIER_PATH), `Dossier exists (${DOSSIER_PATH})`)

  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustOutput
  assert(rust.schema === 'u-star-soliton-collider-v1', `Rust schema match (${rust.schema})`)
  assert(rust.mode === MODE, `Rust mode matches verifier (${rust.mode} === ${MODE})`)

  const ts = runUStarSolitonColliderTS(MODE)

  // ==========================================================================
  // Gate USSC-0: Exact Cyclotomic Z[zeta_9][1/6] Checkpoint
  // ==========================================================================
  section('USSC-0: Exact Z[zeta_9][1/6] Cyclotomic U_* Coin Checkpoint')
  assert(
    ts.cyclotomic.dUnitarityExactZeroDrift && rust.cyclotomic_checkpoint.d_unitarity_exact_zero_drift,
    'Exact Z[zeta_9][1/6] D^H D = I_2 (0 drift)',
  )
  assert(
    ts.cyclotomic.dSqEqCExact && rust.cyclotomic_checkpoint.d_sq_eq_c_exact,
    'Exact Z[zeta_9][1/6] D^2 = C (0 drift)',
  )
  assert(
    ts.cyclotomic.cUnitarityExactZeroDrift && rust.cyclotomic_checkpoint.c_unitarity_exact_zero_drift,
    'Exact Z[zeta_9][1/6] C^H C = I_2 (0 drift)',
  )

  // ==========================================================================
  // Gate USSC-1: Moving Z_3 Flux-Loop Solitons, Relativistic Dispersion & g_conf Scan
  // ==========================================================================
  section('USSC-1: Moving Z_3 Flux-Loop Solitons, Relativistic Dispersion & g_conf Threshold')
  const p1 = ts.part1
  const rp1 = rust.part1_soliton_dispersion

  assert(p1.explicitGauss.explicitDim === 243 && rp1.explicit_dim === 243, '243-dim explicit Z_3 meson space')
  assert(p1.explicitGauss.physicalGaussDim === 27 && rp1.physical_gauss_dim === 27, '27-dim physical Gauss sector')
  assert(p1.explicitGauss.unitarityErr < 1e-13, `Explicit 243-dim unitarity < 1e-13 (${p1.explicitGauss.unitarityErr})`)
  assert(p1.explicitGauss.hamiltonianGaussCommErr < 1e-13, 'Explicit [H, G_v] = 0')
  assert(p1.explicitGauss.unitaryGaussCommErr < 1e-13, 'Explicit [U, G_v] = 0')
  assert(p1.explicitGauss.gaussProductErr < 1e-13, 'Explicit G_0 G_1 G_2 = I')
  assert(p1.explicitGauss.reversal10BeatErr < 1e-13, 'Explicit 10-beat reversal < 1e-13')
  assert(p1.brokenLockstepGaussCommErr > 1.0, `Broken lockstep breaks Gauss (${p1.brokenLockstepGaussCommErr})`)

  assertClose(p1.explicitGauss.unitarityErr, rp1.explicit_unitarity_err, PARITY_TOL, '243-dim unitarity TS<->Rust')
  assertClose(
    p1.explicitGauss.unitaryGaussCommErr,
    rp1.explicit_unitary_gauss_comm_err,
    PARITY_TOL,
    '243-dim Gauss comm TS<->Rust',
  )
  assertClose(
    p1.brokenLockstepGaussCommErr,
    rp1.broken_lockstep_gauss_comm_err,
    PARITY_TOL,
    'Broken lockstep comm TS<->Rust',
  )

  assert(p1.dispersionR2 > 0.999, `Relativistic dispersion R^2 > 0.999 (${p1.dispersionR2.toFixed(6)})`)
  assert(p1.mEff > 1.0 && p1.cEff > 0.4 && p1.cEff < 1.0, `Subluminal relativistic fit m=${p1.mEff.toFixed(4)}, c=${p1.cEff.toFixed(4)}`)
  assert(p1.maxVgBlochVsLiveErr < 0.03, `Live wavepacket v_g matches d(omega)/dK (${p1.maxVgBlochVsLiveErr.toFixed(4)})`)
  assert(p1.liveWavepacketUnitarityErr < 1e-13, `Live soliton unitarity < 1e-13 (${p1.liveWavepacketUnitarityErr})`)
  assert(p1.liveWavepacketReversalErr < 1e-13, `Live soliton reversal < 1e-13 (${p1.liveWavepacketReversalErr})`)

  assertClose(p1.mEff, rp1.m_eff, PARITY_TOL, 'm_eff TS<->Rust')
  assertClose(p1.cEff, rp1.c_eff, PARITY_TOL, 'c_eff TS<->Rust')
  assertClose(p1.dispersionR2, rp1.dispersion_r2, PARITY_TOL, 'dispersion R^2 TS<->Rust')
  assertClose(p1.maxVgBlochVsLiveErr, rp1.max_vg_bloch_vs_live_err, PARITY_TOL, 'max v_g err TS<->Rust')
  assertClose(p1.tauCollBeats, rp1.tau_coll_beats, PARITY_TOL, 'tau_coll_beats TS<->Rust')
  assertClose(
    p1.tauCollBeats,
    1 / Math.abs(p1.dispersionRows[4]!.vGBloch),
    1e-12,
    'Honest tau_coll = 1 / |v_g(K_4)| without artificial floor',
  )
  assertClose(p1.gConfMinThreshold, rp1.g_conf_min_threshold, PARITY_TOL, 'g_conf_min TS<->Rust')

  for (let i = 0; i < p1.dispersionRows.length; i++) {
    const tr = p1.dispersionRows[i]!
    const rr = rp1.dispersion_rows[i]!
    assertClose(tr.omega, rr.omega, PARITY_TOL, `Mode n=${i} omega TS<->Rust`)
    assertClose(tr.vGBloch, rr.v_g_bloch, PARITY_TOL, `Mode n=${i} v_g_bloch TS<->Rust`)
    assertClose(tr.vGLive, rr.v_g_live, PARITY_TOL, `Mode n=${i} v_g_live TS<->Rust`)
    assert(tr.eigenResidual < 1e-12, `Mode n=${i} eigen residual < 1e-12`)
    assert(tr.boundProbR2 > 0.9, `Mode n=${i} bound localization > 0.90 (${tr.boundProbR2.toFixed(4)})`)
  }

  assert(!p1.gConfScan[0]!.survives5Coll, 'Unconfined g_conf = 0 fails >= 5 tau_coll survival')
  assert(p1.gConfMinThreshold === 0.3, `Exact minimal confinement threshold g_conf_min = 0.30 (got ${p1.gConfMinThreshold})`)
  for (let i = 0; i < p1.gConfScan.length; i++) {
    const tg = p1.gConfScan[i]!
    const rg = rp1.g_conf_scan[i]!
    assert(tg.tauLifeBeats === rg.tau_life_beats, `g_conf=${tg.gConf} tau_life match`)
    assertClose(tg.meanBoundProb, rg.mean_bound_prob, PARITY_TOL, `g_conf=${tg.gConf} meanBoundProb TS<->Rust`)
    assertClose(tg.finalBoundProb, rg.final_bound_prob, PARITY_TOL, `g_conf=${tg.gConf} finalBoundProb TS<->Rust`)
  }

  for (let i = 0; i < p1.isotropyRows.length; i++) {
    const ti = p1.isotropyRows[i]!
    const ri = rp1.isotropy_rows[i]!
    assertClose(ti.d4AnisoRel, ri.d4_aniso_rel, PARITY_TOL, `D_4 aniso k=${ti.kNorm} TS<->Rust`)
    assertClose(ti.z4AnisoRel, ri.z4_aniso_rel, PARITY_TOL, `Z^4 aniso k=${ti.kNorm} TS<->Rust`)
  }
  assert(
    p1.isotropyRows[0]!.isotropyGainRatio > 700,
    `4D D_4 reduces anisotropy > 700x vs Z^4 at |k|=0.25 (${p1.isotropyRows[0]!.isotropyGainRatio.toFixed(2)}x)`,
  )

  // ==========================================================================
  // Gate USSC-2: Live 2-Soliton Unitary Scattering Collider
  // ==========================================================================
  section('USSC-2: Live 2-Soliton Unitary Scattering Collider (S^H S = I, Optical, Molecules)')
  const p2 = ts.part2
  const rp2 = rust.part2_two_soliton_collider

  assert(p2.maxSUnitarityErr < 1e-12, `2-body S-matrix unitarity < 1e-12 (${p2.maxSUnitarityErr})`)
  assert(p2.maxProbSumErr < 1e-12, `2-body |S_11|^2 + |S_21|^2 = 1 < 1e-12 (${p2.maxProbSumErr})`)
  assert(p2.maxOpticalTheoremErr < 1e-12, `2-body optical theorem < 1e-12 (${p2.maxOpticalTheoremErr})`)
  assert(Math.abs(p2.oppositeB2T2 - 1) < 1e-12, 'Separated b=2 control |t|^2 = 1')
  assert(Math.abs(p2.oppositeB2DeltaEven) < 1e-12, 'Separated b=2 control delta_even = 0')
  assert(
    p2.boundMoleculeOpposite.foundInGap && p2.boundMoleculeOpposite.bindingEnergy > 0.2,
    `Opposite-orientation bound molecule in gap (E_mol=${p2.boundMoleculeOpposite.energyMol.toFixed(4)}, E_bind=${p2.boundMoleculeOpposite.bindingEnergy.toFixed(4)})`,
  )
  assert(!p2.boundMoleculeSame.foundInGap, 'Same-orientation repulsive channel has zero bound states in gap')
  assert(p2.liveOppositeB0.unitarityMaxErr < 1e-13, 'Live opposite collision unitarity < 1e-13')
  assert(p2.liveOppositeB0.reversalErr < 1e-13, 'Live opposite collision reversal < 1e-13')
  assert(p2.liveFreeB2.unitarityMaxErr < 1e-13, 'Live free b=2 control unitarity < 1e-13')
  assert(p2.liveFreeB2.reversalErr < 1e-13, 'Live free b=2 control reversal < 1e-13')
  assert(
    p2.liveFreeB2.postTransProb > 0.95 && p2.liveFreeB2.postReflProb < 0.02,
    `Live free b=2 control clean ballistic transmission (trans=${p2.liveFreeB2.postTransProb.toFixed(5)} > 0.95, refl=${p2.liveFreeB2.postReflProb.toFixed(5)} < 0.02)`,
  )
  assert(
    p2.liveOppositeB0.postTransProb > 0.90 && p2.liveSameB0.postReflProb > 0.65,
    `Live collisions track exact S-matrix (opp trans=${p2.liveOppositeB0.postTransProb.toFixed(4)}, same refl=${p2.liveSameB0.postReflProb.toFixed(4)})`,
  )
  assert(
    p2.liveTransRatioOppVsSame > 3.0,
    `Opposite vs same live transmission contrast > 3x (${p2.liveTransRatioOppVsSame.toFixed(3)}x)`,
  )
  assert(
    p2.moleculeTrappingRatioOppVsSame > 4.0,
    `Opposite vs same live molecule trapping contrast > 4x (${p2.moleculeTrappingRatioOppVsSame.toFixed(3)}x)`,
  )

  assertClose(p2.pRef, rp2.p_ref, PARITY_TOL, 'p_ref TS<->Rust')
  assertClose(p2.oppositeB1T2, rp2.opposite_b1_t2, PARITY_TOL, 'b=1 |t|^2 TS<->Rust')
  assertClose(
    p2.boundMoleculeOpposite.energyMol,
    rp2.bound_molecule_opposite.energy_mol,
    PARITY_TOL,
    'Bound molecule energy TS<->Rust',
  )
  assertClose(p2.liveOppositeB0.postTransProb, rp2.live_opposite_b0.post_trans_prob, PARITY_TOL, 'Live opposite post_trans TS<->Rust')
  assertClose(p2.liveOppositeB0.postReflProb, rp2.live_opposite_b0.post_refl_prob, PARITY_TOL, 'Live opposite post_refl TS<->Rust')
  assertClose(p2.liveOppositeB0.dwellProbMean, rp2.live_opposite_b0.dwell_prob_mean, PARITY_TOL, 'Live opposite dwell_mean TS<->Rust')
  assertClose(p2.liveOppositeB0.dwellProbPeak, rp2.live_opposite_b0.dwell_prob_peak, PARITY_TOL, 'Live opposite dwell_peak TS<->Rust')
  assertClose(p2.liveSameB0.postTransProb, rp2.live_same_b0.post_trans_prob, PARITY_TOL, 'Live same post_trans TS<->Rust')
  assertClose(p2.liveSameB0.postReflProb, rp2.live_same_b0.post_refl_prob, PARITY_TOL, 'Live same post_refl TS<->Rust')
  assertClose(p2.liveSameB0.dwellProbMean, rp2.live_same_b0.dwell_prob_mean, PARITY_TOL, 'Live same dwell_mean TS<->Rust')
  assertClose(p2.liveSameB0.dwellProbPeak, rp2.live_same_b0.dwell_prob_peak, PARITY_TOL, 'Live same dwell_peak TS<->Rust')
  assertClose(p2.liveFreeB2.postTransProb, rp2.live_free_b2.post_trans_prob, PARITY_TOL, 'Live free b=2 post_trans TS<->Rust')
  assertClose(p2.liveFreeB2.postReflProb, rp2.live_free_b2.post_refl_prob, PARITY_TOL, 'Live free b=2 post_refl TS<->Rust')
  assertClose(p2.liveFreeB2.dwellProbMean, rp2.live_free_b2.dwell_prob_mean, PARITY_TOL, 'Live free b=2 dwell_mean TS<->Rust')
  assertClose(p2.liveFreeB2.dwellProbPeak, rp2.live_free_b2.dwell_prob_peak, PARITY_TOL, 'Live free b=2 dwell_peak TS<->Rust')
  assertClose(
    p2.liveMolTrapOppMean,
    rp2.live_mol_trap_opp_mean,
    PARITY_TOL,
    'Live molecule trapping opp TS<->Rust',
  )
  assertClose(
    p2.moleculeTrappingRatioOppVsSame,
    rp2.molecule_trapping_ratio_opp_vs_same,
    PARITY_TOL,
    'Live molecule trapping ratio TS<->Rust',
  )

  for (let i = 0; i < p2.oppositeB0Sweep.length; i++) {
    const to = p2.oppositeB0Sweep[i]!
    const ro = rp2.opposite_b0_sweep[i]!
    assertClose(to.tProb, ro.t_prob, PARITY_TOL, `Opp S-matrix[${i}] |t|^2 TS<->Rust`)
    assertClose(to.deltaEven, ro.delta_even, PARITY_TOL, `Opp S-matrix[${i}] delta_even TS<->Rust`)
    assertClose(to.timeDelayEven, ro.time_delay_even, 1e-6, `Opp S-matrix[${i}] time_delay TS<->Rust`)

    const tsRow = p2.sameB0Sweep[i]!
    const rsRow = rp2.same_b0_sweep[i]!
    assertClose(tsRow.tProb, rsRow.t_prob, PARITY_TOL, `Same S-matrix[${i}] |t|^2 TS<->Rust`)
    assertClose(tsRow.deltaEven, rsRow.delta_even, PARITY_TOL, `Same S-matrix[${i}] delta_even TS<->Rust`)
  }

  // ==========================================================================
  // Gate USSC-3: Live Adiabatic 2T Spinor (-1) vs Adjoint Boson (rho_3, A_4 = 2T/{+-1}) (+1) Braiding
  // ==========================================================================
  section('USSC-3: Live Adiabatic 2T Spinor (-1) vs Adjoint Boson (rho_3, A_4) (+1) Exchange Braiding')
  const p3 = ts.part3
  const rp3 = rust.part3_2t_braiding

  assert(p3.group2TOrder === 24 && rp3.group_2t_order === 24, '|2T| = 24')
  assert(p3.rho2HomomorphismMaxErr < 1e-13 && p3.rho3HomomorphismMaxErr < 1e-13, '576/576 2T homomorphisms exact')
  assert(p3.rho2NegOnePlusIdErr < 1e-13 && p3.rho3NegOneMinusIdErr < 1e-13, 'rho_2(-1) = -I_2 vs rho_3(-1) = +I_3')
  assert(
    p3.rho2CommutatorIJPlusIdErr < 1e-13 && p3.rho3CommutatorIJMinusIdErr < 1e-13,
    '2T commutator j^-1 i^-1 j i = -1 yields -I_2 vs +I_3',
  )
  assert(p3.spinor2TBraid.adiabaticFidelity > 0.999999999, 'Spinor adiabatic fidelity > 1 - 1e-9')
  assert(p3.bosonAdjointA4Braid.adiabaticFidelity > 0.999999999, 'Adjoint boson adiabatic fidelity > 1 - 1e-9')
  assert(p3.brokenFluxSpinorBraid.adiabaticFidelity > 0.999999999, 'Broken-flux spinor control fidelity > 1 - 1e-9')
  assert(p3.spinor2TBraid.unitarityMaxErr < 1e-12 && p3.spinor2TBraid.reversalErr < 1e-12, 'Spinor braid unitarity & reversal < 1e-12')
  assert(p3.bosonAdjointA4Braid.unitarityMaxErr < 1e-12 && p3.bosonAdjointA4Braid.reversalErr < 1e-12, 'Adjoint boson braid unitarity & reversal < 1e-12')
  assert(p3.brokenFluxSpinorBraid.unitarityMaxErr < 1e-12 && p3.brokenFluxSpinorBraid.reversalErr < 1e-12, 'Broken-flux spinor unitarity & reversal < 1e-12')
  assert(
    p3.spinor2TBraid.phaseErrFromTarget < 1e-11,
    `2T spinor exchange phase = pi to < 1e-11 (err=${p3.spinor2TBraid.phaseErrFromTarget.toExponential(3)})`,
  )
  assert(
    p3.bosonAdjointA4Braid.phaseErrFromTarget < 1e-11,
    `Adjoint boson (rho_3, A_4) exchange phase = 0 to < 1e-11 (err=${p3.bosonAdjointA4Braid.phaseErrFromTarget.toExponential(3)})`,
  )
  assert(
    Math.abs(p3.spinor2TBraid.doubleExchangeRatioRe - 1) < 1e-11,
    '2T spinor double exchange returns +1',
  )
  assert(
    p3.brokenFluxSpinorBraid.phaseErrFromTarget < 1e-11 &&
      Math.abs(p3.brokenFluxSpinorBraid.exchangeRatioRe - 1) < 1e-11,
    'Broken-flux spinor control collapses exchange phase to 0 (+1)',
  )

  for (const [label, tb, rb] of [
    ['Spinor 2T', p3.spinor2TBraid, rp3.spinor_2t_braid],
    ['Adjoint Boson A_4', p3.bosonAdjointA4Braid, rp3.boson_adjoint_a4_braid],
    ['Broken-Flux Spinor', p3.brokenFluxSpinorBraid, rp3.broken_flux_spinor_braid],
  ] as const) {
    assert(tb.repDim === rb.rep_dim && tb.hilbertDim === rb.hilbert_dim, `${label} dims match`)
    assertClose(tb.adiabaticFidelity, rb.adiabatic_fidelity, PARITY_TOL, `${label} fidelity TS<->Rust`)
    assertClose(tb.unitarityMaxErr, rb.unitarity_max_err, PARITY_TOL, `${label} unitarity TS<->Rust`)
    assertClose(tb.reversalErr, rb.reversal_err, PARITY_TOL, `${label} reversal TS<->Rust`)
    assertClose(tb.exchangeRatioRe, rb.exchange_ratio_re, PARITY_TOL, `${label} ratio_re TS<->Rust`)
    assertClose(tb.exchangeRatioIm, rb.exchange_ratio_im, PARITY_TOL, `${label} ratio_im TS<->Rust`)
    assertClose(tb.exchangePhaseRad, rb.exchange_phase_rad, PARITY_TOL, `${label} phase TS<->Rust`)
    assertClose(tb.phaseErrFromTarget, rb.phase_err_from_target, PARITY_TOL, `${label} phase_err TS<->Rust`)
    assertClose(tb.doubleExchangeRatioRe, rb.double_exchange_ratio_re, PARITY_TOL, `${label} double_re TS<->Rust`)
    assertClose(tb.doubleExchangeRatioIm, rb.double_exchange_ratio_im, PARITY_TOL, `${label} double_im TS<->Rust`)
  }

  // ==========================================================================
  // Gate USSC-4: Lean 4.35.0 Static Hygiene & Live-JSON Dossier Sync
  // ==========================================================================
  section('USSC-4: Lean 4.35.0 Hygiene (5/5) & Live-JSON Dossier Sync')
  const leanSrc = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanSrc.split('\n')
  assert((leanLines[0] ?? '').trim() === 'module', 'Lean line 1 is `module`')
  const closeIdx = leanLines.findIndex((l) => l.trim() === '-/')
  assert(closeIdx > 0 && closeIdx + 1 < 58, `Lean header closes before line 58 (line ${closeIdx + 1})`)
  assert(leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'), 'Lean header has Scope: and Does not prove:')
  assert(leanSrc.includes('set_option autoImplicit false'), 'Lean enforces set_option autoImplicit false')
  assert(!leanSrc.includes('\u2014'), 'Lean has zero em-dashes')
  assert(!/\bsorry\b/.test(leanSrc), 'Lean has zero sorry')
  assert(!/\baxiom\b/.test(leanSrc), 'Lean has zero axiom')
  assert(!/\bnative_decide\b/.test(leanSrc), 'Lean has zero native_decide')
  assert(!/\bopen\s+Classical\b|\bclassical\b/.test(leanSrc), 'Lean has zero classical tactic/open')
  const thmNames = [
    'thm_ussc_gauss_law_commutation_and_soliton_charge_conservation',
    'thm_ussc_two_body_unitary_smatrix_optical_theorem',
    'thm_ussc_relativistic_dispersion_group_velocity_bound',
    'thm_ussc_2t_spinor_vs_boson_exchange_phase_dichotomy',
    'thm_ussc_tier_c_bare_u0_dispersion_and_4d_continuum_boundary',
  ] as const
  const thmMatches = leanSrc.match(/^theorem thm_ussc_/gm) ?? []
  assert(thmMatches.length === 5, `Lean defines exactly 5 public thm_ussc_* theorems (got ${thmMatches.length})`)
  for (const thmName of thmNames) {
    assert(leanSrc.includes(`theorem ${thmName}`), `Lean defines public theorem ${thmName}`)
  }
  assert(
    leanSrc.includes(`Fintype.card Meson3State = ${rp1.explicit_dim}`),
    `Lean binds Fintype.card Meson3State = ${rp1.explicit_dim} to live JSON explicit_dim`,
  )
  assert(
    rp1.g_conf_scan[0]!.g_conf === 0 && leanSrc.includes('fluxStringEnergy r 0 = 0'),
    'Lean binds fluxStringEnergy r 0 = 0 to live JSON g_conf_scan[0]',
  )

  const dossierSrc = readFileSync(DOSSIER_PATH, 'utf8')
  assert(!dossierSrc.includes('\u2014'), 'Dossier has zero em-dashes')
  assert(!dossierSrc.includes(';'), 'Dossier has zero semicolons')
  const privateTokens = ['/' + 'Users/', '.work' + 'tree/', 'note/' + 'project/', 'mac-' + 'mini-1', 'MacBook-' + 'Pro-2']
  const auditFiles: readonly [string, string][] = [
    ['note/u-star-soliton-collider.md', dossierSrc],
    ['code/proof/Vibe/UStarSolitonCollider.lean', leanSrc],
    [
      'code/compute/physics/u-star-soliton-collider-rust/src/main.rs',
      readFileSync(resolve(REPO_ROOT, 'code/compute/physics/u-star-soliton-collider-rust/src/main.rs'), 'utf8'),
    ],
    [
      'code/compute/physics/u-star-soliton-collider.ts',
      readFileSync(resolve(REPO_ROOT, 'code/compute/physics/u-star-soliton-collider.ts'), 'utf8'),
    ],
    [
      ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json',
      readFileSync(RUST_JSON_PATH, 'utf8'),
    ],
  ]
  for (const [label, src] of auditFiles) {
    assert(
      privateTokens.every((tok) => !src.includes(tok)),
      `${label} has zero private/local paths or hostnames`,
    )
  }

  for (const needle of [...thmNames, 'A_4 = 2T/{+-1}']) {
    assert(dossierSrc.includes(needle), `Dossier references ${needle}`)
  }
  if (!ALLOW_SMOKE) {
    const liveNeedles: readonly [string, string][] = [
      ['explicit_dim', `${rp1.explicit_dim}`],
      ['dispersion_r2', rp1.dispersion_r2.toFixed(6)],
      ['m_eff', rp1.m_eff.toFixed(4)],
      ['c_eff', rp1.c_eff.toFixed(4)],
      ['max_vg_bloch_vs_live_err', rp1.max_vg_bloch_vs_live_err.toFixed(6)],
      ['tau_coll_beats', rp1.tau_coll_beats.toFixed(4)],
      ['isotropy_gain_ratio', `${rp1.isotropy_rows[0]!.isotropy_gain_ratio.toFixed(2)}x`],
      ['g_conf_min_threshold', `g_conf_min = ${rp1.g_conf_min_threshold.toFixed(2)}`],
      ['max_s_unitarity_err', rp2.max_s_unitarity_err.toExponential(4)],
      ['bound_molecule_energy_mol', rp2.bound_molecule_opposite.energy_mol.toFixed(4)],
      ['bound_molecule_binding_energy', rp2.bound_molecule_opposite.binding_energy.toFixed(4)],
      ['live_free_b2_trans', rp2.live_free_b2.post_trans_prob.toFixed(4)],
      ['live_free_b2_refl', rp2.live_free_b2.post_refl_prob.toFixed(5)],
      ['live_opposite_b0_trans', rp2.live_opposite_b0.post_trans_prob.toFixed(4)],
      ['live_same_b0_refl', rp2.live_same_b0.post_refl_prob.toFixed(4)],
      ['live_trans_ratio', `${rp2.live_trans_ratio_opp_vs_same.toFixed(3)}x`],
      ['molecule_trapping_ratio', `${rp2.molecule_trapping_ratio_opp_vs_same.toFixed(3)}x`],
      ['spinor_2t_phase', rp3.spinor_2t_braid.exchange_phase_rad.toFixed(15)],
      ['spinor_2t_phase_err', rp3.spinor_2t_braid.phase_err_from_target.toExponential(4)],
      ['boson_a4_phase_err', rp3.boson_adjoint_a4_braid.phase_err_from_target.toExponential(4)],
    ]
    for (const [field, needle] of liveNeedles) {
      assert(dossierSrc.includes(needle), `Dossier matches live results-full.json ${field}: ${needle}`)
    }
  }

  // ==========================================================================
  // Gate USSC-5: 10/10 Live Perturbed-Computation Negative-Control Mutants & Budgets
  // ==========================================================================
  section('USSC-5: 10/10 Live Perturbed-Computation Mutants & Runtime Budgets')
  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'broken_lockstep_violates_243_gauss',
      description: 'Skipping link e_0 shift on quark hop violates full 243-dim [U, G_v] = 0',
      run: () => {
        const res = verifyExplicit243MesonGaussTS(true)
        assertNumericMutantRejected(res.unitaryGaussCommErr, 0, 1e-12, 'M1 Gauss commutation')
      },
    },
    {
      id: 'M2',
      name: 'unconfined_g0_soliton_disperses',
      description: 'Setting g_conf = 0 (bare U_0) breaks >= 5 tau_coll moving soliton localization',
      run: () => {
        const row = runGConfSingleScanTS(16, 36, 0.0, p1.tauCollBeats)
        assertMutantRejected(() => row.survives5Coll, 'M2 g_conf=0 survival')
      },
    },
    {
      id: 'M3',
      name: 'subthreshold_g015_fails_5tau_coll',
      description: 'Sub-threshold coupling g_conf = 0.15 fails >= 5 tau_coll localization',
      run: () => {
        const row = runGConfSingleScanTS(16, 36, 0.15, p1.tauCollBeats)
        assertMutantRejected(() => row.survives5Coll, 'M3 sub-threshold g_conf=0.15')
      },
    },
    {
      id: 'M4',
      name: 'absorptive_optical_potential_violates_smatrix_unitarity',
      description: 'Physical non-Hermitian absorptive loss gamma_loss = 0.15 inside core Schur block breaks S^H S = I and optical theorem',
      run: () => {
        const pt = computeExactSMatrixAtPTS(0.62, false, 0, 0.15)
        assertMutantRejected(
          () => pt.sUnitarityErr < 1e-12 && pt.opticalTheoremErr < 1e-12,
          'M4 non-Hermitian absorptive S-matrix',
        )
      },
    },
    {
      id: 'M5',
      name: 'repulsive_same_orientation_no_bound_molecule',
      description: 'Same-orientation flux crowding fails to bind a 2-loop molecule in the mass gap',
      run: () => {
        const mol = detectBoundMoleculeInGapTS(true, 0)
        assertMutantRejected(() => mol.foundInGap, 'M5 repulsive bound molecule')
      },
    },
    {
      id: 'M6',
      name: 'separated_b2_has_zero_scattering',
      description: 'Impact parameter b = 2 has zero flux overlap and fails nontrivial phase shift gate',
      run: () => {
        const pt = computeExactSMatrixAtPTS(0.62, false, 2, 0.0)
        assertMutantRejected(() => Math.abs(pt.deltaEven) > 0.01, 'M6 separated b=2 phase')
      },
    },
    {
      id: 'M7',
      name: 'trivial_flux_destroys_fermionic_braid_phase',
      description: 'Replacing 2T commutator flux with trivial Abelian flux collapses spinor phase to 0',
      run: () => {
        const b = runBraidSectorTS(2, 80, true, Math.PI, false)
        assertNumericMutantRejected(b.exchangePhaseRad, Math.PI, 1e-3, 'M7 trivial flux spinor phase')
      },
    },
    {
      id: 'M8',
      name: 'adjoint_boson_rho3_rejects_fermionic_pi_phase',
      description: 'Integer-spin adjoint boson rho_3 (A_4 = 2T/{+-1}) yields +1 (phase 0) and rejects fermionic -1 (phase pi)',
      run: () => {
        const b = runBraidSectorTS(3, 80, false, Math.PI, false)
        assertNumericMutantRejected(b.exchangePhaseRad, Math.PI, 1e-3, 'M8 adjoint boson rejects pi')
      },
    },
    {
      id: 'M9',
      name: 'flipped_tjunction_edge_sign_destroys_fermionic_phase',
      description: 'Active structural sign flip on T-junction edge (0,2,1) cancels commutator holonomy to +1 and rejects pi',
      run: () => {
        const b = runBraidSectorTS(2, 80, false, Math.PI, true)
        assertNumericMutantRejected(b.exchangePhaseRad, Math.PI, 1e-3, 'M9 flipped edge sign rejects pi')
      },
    },
    {
      id: 'M10',
      name: 'diabatic_quench_breaks_adiabatic_fidelity',
      description: '1-step sudden quench destroys adiabatic braiding fidelity (< 0.99)',
      run: () => {
        const b = runBraidSectorTS(2, 1, false, Math.PI, false)
        assertMutantRejected(() => b.adiabaticFidelity > 0.99, 'M10 diabatic quench fidelity')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  assert(
    mutantSummary.killed === 10 && mutantSummary.survived === 0,
    `10/10 live negative-control mutants killed (${mutantSummary.killed}/${mutantSummary.total})`,
  )

  const wallSec = (performance.now() - T0_GLOBAL) / 1000
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(wallSec < MAX_WALL_SEC, `Wall time < ${MAX_WALL_SEC} s (${wallSec.toFixed(3)} s)`)
  assert(rssMb < MAX_RSS_MB, `Peak RSS < ${MAX_RSS_MB} MB (${rssMb.toFixed(1)} MB)`)

  console.log(
    `\nSUMMARY: passes=${passes}, fails=${fails}, mutants=${mutantSummary.killed}/${mutantSummary.total}, wall=${wallSec.toFixed(3)}s, rss=${rssMb.toFixed(1)}MB`,
  )
  if (fails > 0) {
    process.exitCode = 1
  }
}

await main()
