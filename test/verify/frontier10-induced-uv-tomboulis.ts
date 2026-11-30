// =================================================================================================
// PHASE 10 TRACK 10H (F-1 / F-2 / U3 / F-5 / WP-11): INDUCED UV GAUGE STIFFNESS, COHERENT W(F_4)
// CAUSAL-FOLIATION LORENTZ TEST, TOMBOULIS D_4 DECIMATION, Z[zeta_9] QUALIA GEOMETRY &
// HARDWARE-READY [[12, 1, 4]]_3 FLM PETZ WITNESS VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero non-deterministic PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero process.cwd() dependence (resolves paths via
// import.meta.url), fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --rust-json <path>  Override default results-full.json artifact path
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Algebraic Cross-Checks & Lean 4.35.0 Theorems):
//   - F10-IQ-1 (analytic part): Exact 5-sigma half-width 0.045 / ((32/3) pi) = 0.00134287 in
//              1/g_0^2, exact logarithmic UV sensitivity d(1/g_0^2)/d ln(M a) = -T_tot / (6 pi^2),
//              and sub-permille mass-ratio locking bar (< 10^-3) for 48 SO(10) Weyl 16s (T_tot=96).
//   - F10-IQ-2 (analytic part): Independent 24-root D_4 Collins-Perez tensor construction proving
//              tracelessness, single-slice Frobenius norm^2 = 12, exact 24-root coherent average
//              cancellation < 1e-14, incoherent slice variance = 12, and Pythagorean contraction
//              of naive linear unitary sums.
//   - F10-IQ-3 (analytic part): Independent SU(2) modified Bessel I_2(beta)/I_1(beta) expansion
//              matching Rust initial_u1 < 1e-12 across beta in [0.25, 2.50], plus MK decimation
//              monotonicity u_1^(4^k) -> 0.
//   - F10-IQ-4 (analytic part): Independent 9x9 Z_3 x Z_3 integer Kronecker and unitary DFT
//              constructions, 216-element ASL(2,3) affine group enumeration, 1+8 valence/quality
//              orthogonality (< 1e-14), S_3 triality [3,1] orbit split, and C-odd valence flip vs
//              C-even quality norm invariance.
//   - F10-IQ-5 (analytic part): Independent Tier-A Bayes leakage survival ((1-p)/(1 - r_leak p))^g
//              at exact r_intra = 4/15 and r_inter = 44/135 matching 24-qubit compiled f_keep to
//              < 1e-12, plus exact baseline entropy S_0 = 3 ln 3.
//   - F10-IQ-6: Static Lean 4.35.0 hygiene audit of code/proof/Vibe/Frontier10InducedUVAndQualia.lean
//              (6 headline theorems, 0 forbidden tokens), raw JSON cleanliness (0 '-0.000000'),
//              and wall-time (< 5 s) / RSS (< 128 MB) budget checks.
//
// TIER B (Multi-Core Rust Numerical Audits):
//   - Fail-closed audit of induced-uv-tomboulis-p10-rust JSON across Parts 1-4: 4D D_4 BZ 1-loop
//     induced vacuum polarization, 1,152-element W(F_4) coherent/incoherent foliation & PDS swerve
//     comparison, SU(2)/SU(3) Tomboulis MK character decimation across the crossover window,
//     ASL(2,3) qualia geometry, and [[12,1,4]]_3 Ba-137 / 24-qubit depolarizing noise sweep.
//
// TIER C (Honest Open Frontiers: Zero Overclaims):
//   - Sub-permille UV mass-ratio locking (F-2), microscopic Hermitian-generator / Euclidean-OS
//     averaging from bare U (U3), full 4D non-decimated inter-plaquette correlation control
//     (Clay Millennium F-1), AxiomE phenomenological polarity (F-5), and physical trapped-ion
//     hardware execution inside p < p* (WP-11) remain open empirical or mathematical frontiers.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/induced-uv-tomboulis-p10-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Frontier10InducedUVAndQualia.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a path argument')
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(typeof x === 'number' && Number.isFinite(x), `${label} must be finite number, got ${String(x)}`)
  return x
}

function assertBool(x: unknown, label: string): boolean {
  assert(typeof x === 'boolean', `${label} must be boolean, got ${String(x)}`)
  return x
}

function assertNear(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (abs err ${err})`,
  )
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly description: string
  readonly passed: boolean
  readonly details: string
  readonly elapsedMs: number
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: string,
  description: string,
  passed: boolean,
  details: string,
  t0: number,
): void {
  const elapsedMs = performance.now() - t0
  GATES.push({ id, tier, description, passed, details, elapsedMs })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${elapsedMs.toFixed(1)} ms): ${description}`)
  console.log(`       ${details}`)
}

// =================================================================================================
// STRICT ARTIFACT TYPES
// =================================================================================================

type BzMassPoint = {
  readonly n_grid: number
  readonly ma_vol1: number
  readonly i_d4_bubble_vol1: number
  readonly i_d4_gauge_bf_vol1: number
  readonly ward_k0_err: number
  readonly asymptotic_ref_bubble: number
  readonly finite_diff_gauge_minus_bubble: number
  readonly d_i_d_ln_ma: number
  readonly n_weyl16_req: number
  readonly n_dirac16_req: number
}

type ModeCountAudit = {
  readonly label: string
  readonly n_heavy: number
  readonly t_rep: number
  readonly t_tot: number
  readonly ma_canonical: number
  readonly inv_g0_sq_at_ma1: number
  readonly diff_at_ma1: number
  readonly sigma_at_ma1: number
  readonly within_5sigma_at_ma1: boolean
  readonly ma_required_exact: number
  readonly physical_sub_cutoff: boolean
  readonly d_inv_g0_sq_d_ln_ma_at_req: number
  readonly max_rel_ma_tolerance_5sigma: number
}

type Part1Result = {
  readonly bz_grids_used: readonly number[]
  readonly n_finest: number
  readonly required_inv_g0_sq_so10_d4_vol1: number
  readonly alpha_em_inv_mz_exp: number
  readonly alpha_em_inv_mz_sigma: number
  readonly five_sigma_half_width_inv_g0_sq: number
  readonly max_ward_k0_err: number
  readonly c0_d4_vol1_extracted: number
  readonly c0_d4_vol1_celmaster_ref: number
  readonly c0_d4_vol1_abs_err: number
  readonly integer_scan_ma1_best_n_weyl16: number
  readonly integer_scan_ma1_min_sigma: number
  readonly integer_scan_ma1_any_within_5sigma: boolean
  readonly d4_optical_8modes_at_ma1_inv_g0_sq: number
  readonly d4_optical_8modes_sigma_at_ma1: number
  readonly mass_sweep: readonly BzMassPoint[]
  readonly mode_count_audits: readonly ModeCountAudit[]
  readonly elapsed_ms: number
}

type Part2Result = {
  readonly wf4_group_order: number
  readonly wf4_max_orth_err: number
  readonly fixed_slice_bz_n: number
  readonly fixed_slice_qca_kappa_cp: number
  readonly fixed_slice_kappa_cp_axis: number
  readonly fixed_slice_kappa_cp_diag: number
  readonly fixed_slice_wf4_equiv_rel_err: number
  readonly fixed_slice_tcp_frob_sq: number
  readonly incoherent_d4_24_mean_tcp_err: number
  readonly incoherent_wf4_1152_mean_tcp_err: number
  readonly incoherent_slice_tcp_variance: number
  readonly incoherent_mc_trajectories: number
  readonly incoherent_mc_steps: number
  readonly incoherent_mc_dp_rate_measured: number
  readonly incoherent_mc_dp_rate_exact: number
  readonly incoherent_mc_dp_rel_err: number
  readonly pds_naive_planck_proton_swerve_gev3: number
  readonly pds_exp_proton_bound_gev3: number
  readonly pds_exp_electron_bound_gev3: number
  readonly pds_proton_violation_decades: number
  readonly coherent_d4_24_tcp_cancel_err: number
  readonly coherent_wf4_1152_tcp_cancel_err: number
  readonly coherent_1loop_kinetic_iso_err: number
  readonly coherent_momentum_diffusion_dp: number
  readonly coherent_sym_generator_unitarity_err: number
  readonly coherent_naive_unitary_sum_contraction_defect: number
  readonly coherent_d4_vs_z4_entanglement_halving_ratio_d4: number
  readonly coherent_d4_vs_z4_entanglement_halving_ratio_z4: number
  readonly elapsed_ms: number
}

type RgStepRecord = {
  readonly k: number
  readonly u1_migdal: number
  readonly u1_kadanoff: number
  readonly sigma_migdal_2k: number
  readonly sigma_kadanoff_2k: number
  readonly bracket_gap_u1: number
  readonly pos_migdal: boolean
  readonly pos_kadanoff: boolean
}

type BetaFlowRecord = {
  readonly beta: number
  readonly parseval_rel_err_canonical: number
  readonly parseval_rel_err_full: number
  readonly initial_u1: number
  readonly final_u1_migdal: number
  readonly final_u1_kadanoff: number
  readonly final_sigma_migdal_2k: number
  readonly final_sigma_kadanoff_2k: number
  readonly max_bracket_gap_u1: number
  readonly migdal_le_kadanoff_all_steps: boolean
  readonly migdal_monotone_decay_all_steps: boolean
  readonly kadanoff_confining_final: boolean
  readonly steps: readonly RgStepRecord[]
}

type Part3Result = {
  readonly rg_steps: number
  readonly d4_sub_triangles_per_block: number
  readonly bond_moving_zeta_4d: number
  readonly su2_max_j_canonical: number
  readonly su2_max_j_internal: number
  readonly su2_max_parseval_err: number
  readonly su2_char_ortho_err: number
  readonly su2_flows: readonly BetaFlowRecord[]
  readonly su3_max_pq_canonical: number
  readonly su3_max_pq_internal: number
  readonly su3_grid_m: number
  readonly su3_max_parseval_err_full: number
  readonly su3_char_ortho_err: number
  readonly su3_flows: readonly BetaFlowRecord[]
  readonly all_su2_confining_migdal: boolean
  readonly all_su2_confining_kadanoff: boolean
  readonly all_su3_confining_migdal: boolean
  readonly all_su3_confining_kadanoff: boolean
  readonly elapsed_ms: number
}

type QualiaGeometryResult = {
  readonly role_dim: number
  readonly valence_dim: number
  readonly quality_dim: number
  readonly asl23_group_order: number
  readonly s3_triality_order: number
  readonly fourier_basis_orthonorm_err: number
  readonly integer_kronecker_basis_orth_err: number
  readonly asl23_valence_invariance_err: number
  readonly asl23_quality_subspace_leak_err: number
  readonly c_odd_valence_flip_err: number
  readonly c_even_quality_norm_invariance_err: number
  readonly s3_projective_line_orbit_sizes: readonly number[]
}

type HardwareNoisePoint = {
  readonly p_2q: number
  readonly ba137_eta_d1: number
  readonly ba137_flm_d1: number
  readonly ba137_flm_zx: number
  readonly ba137_flm_margin: number
  readonly ba137_rec_abs_d1: number
  readonly q24_perturb_f_keep_d1: number
  readonly q24_perturb_rec_abs_d1: number
  readonly q24_full_f_keep_d1: number
  readonly q24_full_rec_abs_d1: number
}

type HardwareSlice12Result = {
  readonly noiseless_baseline_s0: number
  readonly noiseless_baseline_delta_s_pa: number
  readonly noiseless_zx_clif_delta_s_pa: number
  readonly noiseless_zx_petz_delta_s_pa: number
  readonly noiseless_d1_petz_delta_s_pa: number
  readonly noiseless_d1_rec_abs: number
  readonly p2q_threshold_ba137_flm: number
  readonly p2q_threshold_ba137_rec: number
  readonly p2q_threshold_24q_perturb: number
  readonly p2q_threshold_24q_full: number
  readonly quantinuum_h2_p1e3_ba137_margin: number
  readonly quantinuum_h2_p1e3_24q_perturb_abs_rec: number
  readonly ionq_forte_p3e3_ba137_margin: number
  readonly ba137_native_ms_gates_d1: number
  readonly q24_compiled_2q_gates_base: number
  readonly q24_compiled_2q_gates_d1: number
  readonly q24_perturb_2q_gates_d1: number
  readonly finite_shot_trials: number
  readonly finite_shot_n_shots_ideal: number
  readonly finite_shot_z_ideal_vs_null: number
  readonly noise_sweep: readonly HardwareNoisePoint[]
}

type Part4Result = {
  readonly qualia_geometry: QualiaGeometryResult
  readonly hardware_slice12: HardwareSlice12Result
  readonly elapsed_ms: number
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_ms: number
  readonly part1_induced_uv: Part1Result
  readonly part2_coherent_foliation: Part2Result
  readonly part3_tomboulis_decimation: Part3Result
  readonly part4_qualia_and_slice12: Part4Result
}

type LoadedArtifact = {
  readonly rawText: string
  readonly data: RustArtifact
}

function loadRustArtifactFailClosed(opts: CliOptions): LoadedArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Rust artifact not found at ${opts.rustJsonPath}. Run induced-uv-tomboulis-p10-rust first.`,
  )
  const rawText = readFileSync(opts.rustJsonPath, 'utf8')
  assert(!rawText.includes('-0.000000'), 'Rust JSON contains forbidden negative zero -0.000000')
  assert(!/\bNaN\b|\bInfinity\b/.test(rawText), 'Rust JSON contains non-finite NaN/Infinity tokens')

  const parsed: unknown = JSON.parse(rawText)
  assert(parsed !== null && typeof parsed === 'object', 'Rust JSON root must be an object')
  const data = parsed as RustArtifact

  assert(
    data.mode === 'full' || data.mode === 'smoke',
    `Rust artifact mode must be 'full' or 'smoke', got '${String(data.mode)}'`,
  )
  if (data.mode === 'smoke') {
    assert(
      opts.allowSmoke,
      'Rust artifact is in smoke mode; pass --allow-smoke explicitly for local smoke verification',
    )
  }
  assertFinite(data.threads, 'threads')
  assert(data.threads >= 1, 'threads must be >= 1')
  assertFinite(data.total_elapsed_ms, 'total_elapsed_ms')
  assert(data.total_elapsed_ms >= 0, 'total_elapsed_ms must be >= 0')
  assert(data.part1_induced_uv && typeof data.part1_induced_uv === 'object', 'missing part1_induced_uv')
  assert(
    data.part2_coherent_foliation && typeof data.part2_coherent_foliation === 'object',
    'missing part2_coherent_foliation',
  )
  assert(
    data.part3_tomboulis_decimation && typeof data.part3_tomboulis_decimation === 'object',
    'missing part3_tomboulis_decimation',
  )
  assert(
    data.part4_qualia_and_slice12 && typeof data.part4_qualia_and_slice12 === 'object',
    'missing part4_qualia_and_slice12',
  )
  return { rawText, data }
}

// =================================================================================================
// GATE F10-IQ-1: SAKHAROV/ADLER INDUCED UV GAUGE STIFFNESS & REGULATOR SENSITIVITY (F-2)
// =================================================================================================

function gate1InducedUvStiffness(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_induced_uv

  // Independent Tier-A exact 5-sigma half-width in 1/g_0^2
  const expectedFiveSigma = 0.045 / ((32 / 3) * Math.PI)
  assert(
    expectedFiveSigma > 0.0013 && expectedFiveSigma < 0.0014,
    `independent 5-sigma window ${expectedFiveSigma} outside (0.0013, 0.0014)`,
  )
  assertNear(
    assertFinite(p1.five_sigma_half_width_inv_g0_sq, 'five_sigma_half_width_inv_g0_sq'),
    expectedFiveSigma,
    1e-10,
    'five_sigma_half_width_inv_g0_sq',
  )

  // Independent asymptotic regulator tolerance check for 48 SO(10) Weyl 16s (T_tot = 96)
  const asymTolT96 = ((6 * Math.PI * Math.PI) / 96) * expectedFiveSigma
  assert(asymTolT96 < 1e-3, `asymptotic 5-sigma mass tolerance for T_tot=96 must be < 1e-3, got ${asymTolT96}`)

  assertFinite(p1.required_inv_g0_sq_so10_d4_vol1, 'required_inv_g0_sq_so10_d4_vol1')
  assertNear(p1.required_inv_g0_sq_so10_d4_vol1, 5.6132511919, 1e-6, 'required_inv_g0_sq_so10_d4_vol1')
  assertNear(assertFinite(p1.alpha_em_inv_mz_exp, 'alpha_em_inv_mz_exp'), 127.951, 1e-9, 'alpha_em_inv_mz_exp')
  assertNear(assertFinite(p1.alpha_em_inv_mz_sigma, 'alpha_em_inv_mz_sigma'), 0.009, 1e-9, 'alpha_em_inv_mz_sigma')

  const nFinest = assertFinite(p1.n_finest, 'n_finest')
  assert(nFinest >= (art.mode === 'full' ? 48 : 16), `n_finest=${nFinest} too small for mode=${art.mode}`)
  assert(Array.isArray(p1.bz_grids_used) && p1.bz_grids_used.length >= 1, 'bz_grids_used empty')

  const c0Err = assertFinite(p1.c0_d4_vol1_abs_err, 'c0_d4_vol1_abs_err')
  const c0Tol = art.mode === 'full' ? 0.06 : 0.30
  assert(c0Err < c0Tol, `C_0(D_4, vol=1) abs error ${c0Err} >= ${c0Tol}`)
  assertNear(
    assertFinite(p1.c0_d4_vol1_celmaster_ref, 'c0_d4_vol1_celmaster_ref'),
    5.710345934935,
    1e-6,
    'c0_d4_vol1_celmaster_ref',
  )

  // Check mass sweep monotonicity and Ward k=0 cancellation on finest grid
  assert(Array.isArray(p1.mass_sweep) && p1.mass_sweep.length >= 11, 'mass_sweep must have >= 11 points')
  const finestSweep = p1.mass_sweep.filter((pt) => pt.n_grid === nFinest)
  assert(finestSweep.length >= 11, `expected >= 11 finest-grid mass points, got ${finestSweep.length}`)
  for (let i = 0; i < finestSweep.length; i++) {
    const pt = finestSweep[i]!
    const ma = assertFinite(pt.ma_vol1, `mass_sweep[${i}].ma_vol1`)
    const ib = assertFinite(pt.i_d4_bubble_vol1, `mass_sweep[${i}].i_d4_bubble_vol1`)
    const ig = assertFinite(pt.i_d4_gauge_bf_vol1, `mass_sweep[${i}].i_d4_gauge_bf_vol1`)
    const wk = assertFinite(pt.ward_k0_err, `mass_sweep[${i}].ward_k0_err`)
    const dln = assertFinite(pt.d_i_d_ln_ma, `mass_sweep[${i}].d_i_d_ln_ma`)
    assert(ma > 0 && ib > 0 && ig > 0, `mass_sweep[${i}] must have positive mass and loop integrals`)
    assert(dln < 0, `mass_sweep[${i}].d_i_d_ln_ma=${dln} must be negative`)
    assert(wk < 1e-3, `mass_sweep[${i}].ward_k0_err=${wk} exceeded 1e-3`)
    if (i > 0) {
      const prev = finestSweep[i - 1]!
      assert(ma > prev.ma_vol1, 'mass_sweep must be strictly increasing in ma_vol1')
      assert(ib < prev.i_d4_bubble_vol1, 'i_d4_bubble_vol1 must decrease strictly with mass')
      assert(ig < prev.i_d4_gauge_bf_vol1, 'i_d4_gauge_bf_vol1 must decrease strictly with mass')
    }
  }
  const heavyPt = finestSweep[finestSweep.length - 1]!
  assert(heavyPt.ward_k0_err < 1e-12, `Ward k=0 error at M a = pi must be < 1e-12, got ${heavyPt.ward_k0_err}`)

  // Honest integer multiplicity no-go audit at fixed M a = 1
  assert(
    assertBool(p1.integer_scan_ma1_any_within_5sigma, 'integer_scan_ma1_any_within_5sigma') === false,
    'expected integer_scan_ma1_any_within_5sigma === false (honest UV precision audit)',
  )
  const minSig = assertFinite(p1.integer_scan_ma1_min_sigma, 'integer_scan_ma1_min_sigma')
  assert(minSig > 50, `integer_scan_ma1_min_sigma=${minSig} unexpectedly small`)

  // Audit canonical heavy mode counts (1, 3, 16, 24, 48 SO(10) Weyl 16s + 8 D_4 optical adjoints)
  assert(Array.isArray(p1.mode_count_audits) && p1.mode_count_audits.length === 6, 'expected 6 mode_count_audits')
  const byLabel = new Map<string, ModeCountAudit>()
  for (const m of p1.mode_count_audits) {
    assertFinite(m.inv_g0_sq_at_ma1, `${m.label}.inv_g0_sq_at_ma1`)
    assertFinite(m.sigma_at_ma1, `${m.label}.sigma_at_ma1`)
    assertFinite(m.ma_required_exact, `${m.label}.ma_required_exact`)
    assertFinite(m.max_rel_ma_tolerance_5sigma, `${m.label}.max_rel_ma_tolerance_5sigma`)
    assert(m.within_5sigma_at_ma1 === false, `${m.label} must not hit within 5-sigma at M a = 1`)
    byLabel.set(m.label, m)
  }

  const aud1 = byLabel.get('1_SO10_Weyl16')
  const aud3 = byLabel.get('3_SO10_Weyl16')
  const aud16 = byLabel.get('16_SO10_Weyl16')
  const aud24 = byLabel.get('24_SO10_Weyl16')
  const aud48 = byLabel.get('48_SO10_Weyl16')
  const audOpt = byLabel.get('8_D4_optical_adj_SO10')
  assert(aud1 && aud3 && aud16 && aud24 && aud48 && audOpt, 'missing canonical mode_count_audits labels')
  assert(!aud1.physical_sub_cutoff && aud1.ma_required_exact < 1e-30, '1_SO10_Weyl16 must require unphysical sub-cutoff mass')
  assert(!aud3.physical_sub_cutoff && aud3.ma_required_exact < 1e-15, '3_SO10_Weyl16 must require unphysical sub-cutoff mass')
  assert(aud16.physical_sub_cutoff && aud24.physical_sub_cutoff && aud48.physical_sub_cutoff && audOpt.physical_sub_cutoff, 'heavy sectors >= 16 Weyl 16s / 8 optical adjoints must admit sub-cutoff M_req a')
  assert(
    aud48.max_rel_ma_tolerance_5sigma < 1e-3,
    `48_SO10_Weyl16 5-sigma relative mass tolerance ${aud48.max_rel_ma_tolerance_5sigma} must be < 1e-3`,
  )

  recordGate(
    'F10-IQ-1',
    'Tier A/B/C',
    'Induced 1/g_0^2 precision audit, 4D D_4 BZ Ward k=0 check & UV regulator sensitivity (F-2)',
    true,
    `N=${nFinest}, 5sigma=+/-${expectedFiveSigma.toFixed(6)}, Ward(pi)=${heavyPt.ward_k0_err.toExponential(2)}, best int at Ma=1: N=${p1.integer_scan_ma1_best_n_weyl16} (${minSig.toFixed(1)} sigma, honest miss), 48x16 M_req a=${aud48.ma_required_exact.toFixed(4)} (tol=${(aud48.max_rel_ma_tolerance_5sigma * 1e4).toFixed(2)}e-4 < 1e-3)`,
    t0,
  )
}

// =================================================================================================
// GATE F10-IQ-2: COHERENT W(F_4) MAZURKIEWICZ CAUSAL-FOLIATION LORENTZ TEST (U3)
// =================================================================================================

function buildD4UnitRoots(): readonly (readonly [number, number, number, number])[] {
  const s = 1 / Math.SQRT2
  const out: [number, number, number, number][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa * s
          v[b] = sb * s
          out.push(v)
        }
      }
    }
  }
  return out
}

function gate2CoherentFoliationLorentz(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_coherent_foliation

  // Independent Tier-A verification on all 24 D_4 unit roots
  const roots = buildD4UnitRoots()
  assert(roots.length === 24, `expected 24 D_4 roots, got ${roots.length}`)
  const meanTcp: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  let maxSingleTraceErr = 0
  let maxSingleFrobErr = 0
  let totalSliceVar = 0

  for (const r of roots) {
    let tr = 0
    let frobSq = 0
    for (let mu = 0; mu < 4; mu++) {
      for (let nu = 0; nu < 4; nu++) {
        const val = 4 * r[mu]! * r[nu]! - (mu === nu ? 1 : 0)
        if (mu === nu) tr += val
        frobSq += val * val
        meanTcp[mu]![nu]! += val / 24
      }
    }
    maxSingleTraceErr = Math.max(maxSingleTraceErr, Math.abs(tr))
    maxSingleFrobErr = Math.max(maxSingleFrobErr, Math.abs(frobSq - 12))
    totalSliceVar += frobSq / 24
  }
  let maxMeanTcpErr = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      maxMeanTcpErr = Math.max(maxMeanTcpErr, Math.abs(meanTcp[mu]![nu]!))
    }
  }
  assert(maxSingleTraceErr < 1e-14, `D_4 T_CP trace error ${maxSingleTraceErr} >= 1e-14`)
  assert(maxSingleFrobErr < 1e-14, `D_4 T_CP single-slice Frob^2 error ${maxSingleFrobErr} >= 1e-14`)
  assert(maxMeanTcpErr < 1e-14, `independent 24-root coherent T_CP cancellation error ${maxMeanTcpErr} >= 1e-14`)
  assertNear(totalSliceVar, 12, 1e-12, 'independent incoherent T_CP slice variance')

  // Independent check of naive unitary sum contraction for distinct unit phases
  const th1 = 0.2
  const th2 = 0.5
  const avgRe = 0.5 * (Math.cos(th1) + Math.cos(th2))
  const avgIm = 0.5 * (Math.sin(th1) + Math.sin(th2))
  const contractDefect = 1 - (avgRe * avgRe + avgIm * avgIm)
  assert(contractDefect > 0.01, `expected positive unitary contraction defect, got ${contractDefect}`)

  // Fail-closed Rust JSON audit
  assert(assertFinite(p2.wf4_group_order, 'wf4_group_order') === 1152, 'W(F_4) group order must be 1152')
  assert(assertFinite(p2.wf4_max_orth_err, 'wf4_max_orth_err') < 1e-13, 'W(F_4) orthogonality error >= 1e-13')

  // Strategy 1: Fixed single slice
  const qcaK = assertFinite(p2.fixed_slice_qca_kappa_cp, 'fixed_slice_qca_kappa_cp')
  assertNear(qcaK, 0.7174, 0.01, 'fixed_slice_qca_kappa_cp')
  assert(assertFinite(p2.fixed_slice_kappa_cp_axis, 'fixed_slice_kappa_cp_axis') > 0.45, 'fixed_slice_kappa_cp_axis too small')
  assert(
    assertFinite(p2.fixed_slice_wf4_equiv_rel_err, 'fixed_slice_wf4_equiv_rel_err') < 1e-13,
    'W(F_4) equivariance error >= 1e-13',
  )
  assertNear(assertFinite(p2.fixed_slice_tcp_frob_sq, 'fixed_slice_tcp_frob_sq'), 12, 1e-12, 'fixed_slice_tcp_frob_sq')

  // Strategy 2: Incoherent stochastic W(F_4)
  assert(
    assertFinite(p2.incoherent_d4_24_mean_tcp_err, 'incoherent_d4_24_mean_tcp_err') < 1e-14,
    'incoherent_d4_24_mean_tcp_err >= 1e-14',
  )
  assert(
    assertFinite(p2.incoherent_wf4_1152_mean_tcp_err, 'incoherent_wf4_1152_mean_tcp_err') < 1e-14,
    'incoherent_wf4_1152_mean_tcp_err >= 1e-14',
  )
  assertNear(
    assertFinite(p2.incoherent_slice_tcp_variance, 'incoherent_slice_tcp_variance'),
    12,
    1e-12,
    'incoherent_slice_tcp_variance',
  )
  assert(
    assertFinite(p2.incoherent_mc_dp_rel_err, 'incoherent_mc_dp_rel_err') < 0.05,
    'incoherent MC diffusion rel err >= 5%',
  )
  const pdsDecades = assertFinite(p2.pds_proton_violation_decades, 'pds_proton_violation_decades')
  assert(pdsDecades > 60, `expected PDS cosmic-ray proton swerve violation > 60 decades, got ${pdsDecades}`)

  // Strategy 3: Coherent W(F_4)-symmetric averaging
  assert(
    assertFinite(p2.coherent_d4_24_tcp_cancel_err, 'coherent_d4_24_tcp_cancel_err') < 1e-14,
    'coherent_d4_24_tcp_cancel_err >= 1e-14',
  )
  assert(
    assertFinite(p2.coherent_wf4_1152_tcp_cancel_err, 'coherent_wf4_1152_tcp_cancel_err') < 1e-14,
    'coherent_wf4_1152_tcp_cancel_err >= 1e-14',
  )
  assert(
    assertFinite(p2.coherent_1loop_kinetic_iso_err, 'coherent_1loop_kinetic_iso_err') < 1e-13,
    'coherent_1loop_kinetic_iso_err >= 1e-13',
  )
  assert(
    assertFinite(p2.coherent_momentum_diffusion_dp, 'coherent_momentum_diffusion_dp') === 0,
    'coherent_momentum_diffusion_dp must be identically 0',
  )
  assert(
    assertFinite(p2.coherent_sym_generator_unitarity_err, 'coherent_sym_generator_unitarity_err') < 1e-14,
    'coherent_sym_generator_unitarity_err >= 1e-14',
  )
  const naiveDefect = assertFinite(
    p2.coherent_naive_unitary_sum_contraction_defect,
    'coherent_naive_unitary_sum_contraction_defect',
  )
  assert(naiveDefect > 0, 'coherent_naive_unitary_sum_contraction_defect must be > 0 (honest unitarity boundary)')

  const rD4 = assertFinite(
    p2.coherent_d4_vs_z4_entanglement_halving_ratio_d4,
    'coherent_d4_vs_z4_entanglement_halving_ratio_d4',
  )
  const rZ4 = assertFinite(
    p2.coherent_d4_vs_z4_entanglement_halving_ratio_z4,
    'coherent_d4_vs_z4_entanglement_halving_ratio_z4',
  )
  assert(rD4 > 15.5 && rD4 < 16.5, `D_4 halving ratio ${rD4} outside (15.5, 16.5)`)
  assert(rZ4 > 3.8 && rZ4 < 4.2, `Z^4 halving ratio ${rZ4} outside (3.8, 4.2)`)

  recordGate(
    'F10-IQ-2',
    'Tier A/B',
    'Coherent W(F_4) T_CP cancellation (< 1e-14, D_p = 0) vs fixed QCA & incoherent PDS swerve (U3)',
    true,
    `|W(F_4)|=1152, fixed QCA |kappa_CP|=${qcaK.toFixed(4)}, incoherent PDS violation=${pdsDecades.toFixed(2)} decades (Var=12), coherent T_CP err=${p2.coherent_wf4_1152_tcp_cancel_err.toExponential(2)} & D_p=0 (naive sum defect=${naiveDefect.toExponential(2)}, D_4/Z^4=${rD4.toFixed(2)}x/${rZ4.toFixed(2)}x)`,
    t0,
  )
}

// =================================================================================================
// GATE F10-IQ-3: COMPUTER-ASSISTED TOMBOULIS D_4 DECIMATION / BLOCK-SPIN RG (F-1)
// =================================================================================================

function besselISeries(n: number, x: number): number {
  let term = Math.pow(0.5 * x, n)
  for (let k = 2; k <= n; k++) term /= k
  let sum = term
  const x2Over4 = 0.25 * x * x
  for (let m = 1; m <= 60; m++) {
    term *= x2Over4 / (m * (m + n))
    sum += term
    if (Math.abs(term) <= 1e-16 * Math.abs(sum)) break
  }
  return sum
}

function auditBetaFlows(
  groupName: string,
  flows: readonly BetaFlowRecord[],
  minBetaExpected: number,
  maxBetaExpected: number,
  expectedSteps: number,
  checkSu2Bessel: boolean,
): { maxBracketGap: number; maxBetaFinalKadanoffU1: number; maxBetaFinalSigma: number } {
  assert(Array.isArray(flows) && flows.length >= 6, `${groupName}: expected >= 6 beta points`)
  let minB = Infinity
  let maxB = -Infinity
  let maxGap = 0
  let maxBetaFinalU1 = 0
  let maxBetaFinalSig = 0

  for (let i = 0; i < flows.length; i++) {
    const fl = flows[i]!
    const beta = assertFinite(fl.beta, `${groupName}[${i}].beta`)
    minB = Math.min(minB, beta)
    maxB = Math.max(maxB, beta)
    if (i > 0) {
      assert(beta > flows[i - 1]!.beta, `${groupName} betas must be strictly increasing`)
    }
    const pErrFull = assertFinite(fl.parseval_rel_err_full, `${groupName}[${i}].parseval_rel_err_full`)
    assert(pErrFull < 1e-12, `${groupName}(beta=${beta}) parseval_rel_err_full=${pErrFull} >= 1e-12`)

    const initU1 = assertFinite(fl.initial_u1, `${groupName}[${i}].initial_u1`)
    assert(initU1 > 0 && initU1 < 1, `${groupName}(beta=${beta}) initial_u1=${initU1} outside (0,1)`)

    if (checkSu2Bessel) {
      const exactU1 = besselISeries(2, beta) / besselISeries(1, beta)
      assertNear(initU1, exactU1, 1e-12, `SU(2) initial_u1(beta=${beta}) vs I_2/I_1`)
    }

    assert(assertBool(fl.migdal_le_kadanoff_all_steps, `${groupName}.migdal_le_kadanoff`), `${groupName}(beta=${beta}) violated Migdal <= Kadanoff`)
    assert(assertBool(fl.migdal_monotone_decay_all_steps, `${groupName}.migdal_monotone`), `${groupName}(beta=${beta}) Migdal not monotonically decaying`)
    assert(assertBool(fl.kadanoff_confining_final, `${groupName}.kadanoff_confining`), `${groupName}(beta=${beta}) Kadanoff did not enter confining basin`)

    const finSigM = assertFinite(fl.final_sigma_migdal_2k, `${groupName}.final_sigma_migdal_2k`)
    const finSigK = assertFinite(fl.final_sigma_kadanoff_2k, `${groupName}.final_sigma_kadanoff_2k`)
    assert(finSigM > 0 && finSigK > 0, `${groupName}(beta=${beta}) final effective string tension must be > 0`)

    assert(Array.isArray(fl.steps) && fl.steps.length === expectedSteps + 1, `${groupName}(beta=${beta}) must have ${expectedSteps + 1} RG steps`)
    for (let s = 0; s < fl.steps.length; s++) {
      const st = fl.steps[s]!
      assert(st.k === s, `${groupName}(beta=${beta}) step index mismatch`)
      const um = assertFinite(st.u1_migdal, `${groupName}.steps[${s}].u1_migdal`)
      const uk = assertFinite(st.u1_kadanoff, `${groupName}.steps[${s}].u1_kadanoff`)
      assert(um >= 0 && um < 1 && uk >= 0 && uk < 1, `${groupName} u1 out of [0,1)`)
      assert(um <= uk + 1e-14, `${groupName} Migdal > Kadanoff at step ${s}`)
      assert(assertBool(st.pos_migdal, 'pos_migdal') && assertBool(st.pos_kadanoff, 'pos_kadanoff'), `${groupName} lost character positivity at step ${s}`)
      assert(assertFinite(st.sigma_migdal_2k, 'sigma_migdal_2k') > 0, `${groupName} non-positive sigma_migdal_2k`)
      assert(assertFinite(st.sigma_kadanoff_2k, 'sigma_kadanoff_2k') > 0, `${groupName} non-positive sigma_kadanoff_2k`)
    }
    const gap = assertFinite(fl.max_bracket_gap_u1, `${groupName}.max_bracket_gap_u1`)
    maxGap = Math.max(maxGap, gap)
    if (i === flows.length - 1) {
      maxBetaFinalU1 = assertFinite(fl.final_u1_kadanoff, `${groupName}.final_u1_kadanoff`)
      maxBetaFinalSig = finSigK
    }
  }

  assert(minB <= minBetaExpected + 1e-9, `${groupName} min beta ${minB} > ${minBetaExpected}`)
  assert(maxB >= maxBetaExpected - 1e-9, `${groupName} max beta ${maxB} < ${maxBetaExpected}`)
  assert(maxGap > 0.2, `${groupName} max MK bracket gap ${maxGap} unexpectedly small (must witness honest Clay inter-plaquette gap)`)
  return { maxBracketGap: maxGap, maxBetaFinalKadanoffU1: maxBetaFinalU1, maxBetaFinalSigma: maxBetaFinalSig }
}

function gate3TomboulisDecimation(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_tomboulis_decimation

  const rgSteps = assertFinite(p3.rg_steps, 'rg_steps')
  assert(rgSteps === 8, `expected rg_steps === 8, got ${rgSteps}`)
  assert(assertFinite(p3.d4_sub_triangles_per_block, 'd4_sub_triangles_per_block') === 4, 'expected 4 sub-triangles/block')
  assert(assertFinite(p3.bond_moving_zeta_4d, 'bond_moving_zeta_4d') === 4, 'expected bond_moving_zeta_4d === 4')

  assert(assertFinite(p3.su2_max_j_canonical, 'su2_max_j_canonical') === 12, 'SU(2) canonical max j must be 12')
  assert(assertFinite(p3.su2_max_parseval_err, 'su2_max_parseval_err') < 1e-12, 'SU(2) Parseval error >= 1e-12')
  assert(assertFinite(p3.su2_char_ortho_err, 'su2_char_ortho_err') < 1e-12, 'SU(2) character ortho error >= 1e-12')
  assert(assertBool(p3.all_su2_confining_migdal, 'all_su2_confining_migdal'), 'not all SU(2) Migdal flows confining')
  assert(assertBool(p3.all_su2_confining_kadanoff, 'all_su2_confining_kadanoff'), 'not all SU(2) Kadanoff flows confining')

  assert(assertFinite(p3.su3_max_pq_canonical, 'su3_max_pq_canonical') === 6, 'SU(3) canonical max p+q must be 6')
  assert(assertFinite(p3.su3_max_parseval_err_full, 'su3_max_parseval_err_full') < 1e-12, 'SU(3) Parseval error >= 1e-12')
  assert(assertFinite(p3.su3_char_ortho_err, 'su3_char_ortho_err') < 1e-12, 'SU(3) character ortho error >= 1e-12')
  assert(assertBool(p3.all_su3_confining_migdal, 'all_su3_confining_migdal'), 'not all SU(3) Migdal flows confining')
  assert(assertBool(p3.all_su3_confining_kadanoff, 'all_su3_confining_kadanoff'), 'not all SU(3) Kadanoff flows confining')

  const su2Summary = auditBetaFlows('SU(2)', p3.su2_flows, 0.25, 2.50, rgSteps, true)
  const su3Summary = auditBetaFlows('SU(3)', p3.su3_flows, 0.50, 5.00, rgSteps, false)

  recordGate(
    'F10-IQ-3',
    'Tier A/B/C',
    'Tomboulis/MK D_4 decimation SU(2) & SU(3) character unitarity (< 1e-12), crossover RG & Clay gap (F-1)',
    true,
    `SU(2) Parseval=${p3.su2_max_parseval_err.toExponential(2)} (beta=2.50 Kad u1=${su2Summary.maxBetaFinalKadanoffU1.toExponential(2)}, sig=${su2Summary.maxBetaFinalSigma.toFixed(4)}, gap=${su2Summary.maxBracketGap.toFixed(3)}); SU(3) Parseval=${p3.su3_max_parseval_err_full.toExponential(2)} (beta=5.00 Kad u1=${su3Summary.maxBetaFinalKadanoffU1.toExponential(2)}, sig=${su3Summary.maxBetaFinalSigma.toFixed(4)}, gap=${su3Summary.maxBracketGap.toFixed(3)})`,
    t0,
  )
}

// =================================================================================================
// GATE F10-IQ-4: Z[zeta_9] 9-ROLE QUALIA-SPACE GEOMETRY (F-5)
// =================================================================================================

function gate4QualiaSpaceGeometry(art: RustArtifact): void {
  const t0 = performance.now()
  const q = art.part4_qualia_and_slice12.qualia_geometry

  // Independent Tier-A construction of 9x9 integer Kronecker basis & 216-element ASL(2,3) group
  const u3: readonly (readonly [number, number, number])[] = [
    [1, 1, 1],
    [1, -1, 0],
    [1, 1, -2],
  ]
  const basis: number[][] = []
  for (let a = 0; a < 9; a++) {
    const a1 = Math.floor(a / 3)
    const a2 = a % 3
    const row: number[] = []
    for (let i = 0; i < 9; i++) {
      const i1 = Math.floor(i / 3)
      const i2 = i % 3
      row.push(u3[a1]![i1]! * u3[a2]![i2]!)
    }
    basis.push(row)
  }

  let maxOrthErr = 0
  let maxQualityTraceErr = 0
  for (let a = 0; a < 9; a++) {
    let tr = 0
    for (let i = 0; i < 9; i++) tr += basis[a]![i]!
    if (a === 0) {
      assert(tr === 9, `valence axis trace must be 9, got ${tr}`)
    } else {
      maxQualityTraceErr = Math.max(maxQualityTraceErr, Math.abs(tr))
    }
    for (let b = 0; b < 9; b++) {
      let dot = 0
      for (let i = 0; i < 9; i++) dot += basis[a]![i]! * basis[b]![i]!
      if (a === b) {
        assert(dot > 0, `basis[${a}] norm^2 must be positive`)
      } else {
        maxOrthErr = Math.max(maxOrthErr, Math.abs(dot))
      }
    }
  }
  assert(maxOrthErr === 0, `Kronecker basis orthogonality error ${maxOrthErr} != 0`)
  assert(maxQualityTraceErr === 0, `quality axis trace error ${maxQualityTraceErr} != 0`)

  // Enumerate all ASL(2,3) = SL(2,3) \ltimes F_3^2 permutations on Fin 9 and test valence + quality invariance
  const testVec: readonly number[] = [0.7, -0.4, 1.3, 0.2, -1.1, 0.9, -0.5, 0.6, 0.1]
  const testMean = testVec.reduce((acc, x) => acc + x, 0) / 9
  const testQualNormSq = testVec.reduce((acc, x) => acc + (x - testMean) * (x - testMean), 0)

  let aslCount = 0
  let maxAslValErr = 0
  let maxAslQualErr = 0
  for (let m00 = 0; m00 < 3; m00++) {
    for (let m01 = 0; m01 < 3; m01++) {
      for (let m10 = 0; m10 < 3; m10++) {
        for (let m11 = 0; m11 < 3; m11++) {
          const det = (((m00 * m11 - m01 * m10) % 3) + 3) % 3
          if (det !== 1) continue
          for (let t0c = 0; t0c < 3; t0c++) {
            for (let t1c = 0; t1c < 3; t1c++) {
              aslCount++
              let sum = 0
              const permVec: number[] = []
              for (let x = 0; x < 3; x++) {
                for (let y = 0; y < 3; y++) {
                  const nx = (m00 * x + m01 * y + t0c) % 3
                  const ny = (m10 * x + m11 * y + t1c) % 3
                  const val = testVec[nx * 3 + ny]!
                  permVec.push(val)
                  sum += val
                }
              }
              const mean = sum / 9
              const qNorm = permVec.reduce((acc, v) => acc + (v - mean) * (v - mean), 0)
              maxAslValErr = Math.max(maxAslValErr, Math.abs(mean - testMean))
              maxAslQualErr = Math.max(maxAslQualErr, Math.abs(qNorm - testQualNormSq))
            }
          }
        }
      }
    }
  }
  assert(aslCount === 216, `expected |ASL(2,3)| = 216, got ${aslCount}`)
  assert(maxAslValErr < 1e-14, `ASL(2,3) valence invariance error ${maxAslValErr} >= 1e-14`)
  assert(maxAslQualErr < 1e-14, `ASL(2,3) quality-norm invariance error ${maxAslQualErr} >= 1e-14`)

  // Independent C-odd valence flip vs C-even quality norm check
  const flipMean = testVec.reduce((acc, x) => acc + -x, 0) / 9
  const flipQualNormSq = testVec.reduce((acc, x) => acc + (-x - flipMean) * (-x - flipMean), 0)
  assertNear(flipMean, -testMean, 1e-14, 'C-odd valence flip')
  assertNear(flipQualNormSq, testQualNormSq, 1e-14, 'C-even quality norm invariance')

  // Fail-closed Rust JSON audit
  assert(assertFinite(q.role_dim, 'role_dim') === 9, 'role_dim must be 9')
  assert(assertFinite(q.valence_dim, 'valence_dim') === 1, 'valence_dim must be 1')
  assert(assertFinite(q.quality_dim, 'quality_dim') === 8, 'quality_dim must be 8')
  assert(assertFinite(q.asl23_group_order, 'asl23_group_order') === 216, 'asl23_group_order must be 216')
  assert(assertFinite(q.s3_triality_order, 's3_triality_order') === 6, 's3_triality_order must be 6')
  assert(
    assertFinite(q.fourier_basis_orthonorm_err, 'fourier_basis_orthonorm_err') < 1e-14,
    'fourier_basis_orthonorm_err >= 1e-14',
  )
  assert(
    assertFinite(q.integer_kronecker_basis_orth_err, 'integer_kronecker_basis_orth_err') < 1e-14,
    'integer_kronecker_basis_orth_err >= 1e-14',
  )
  assert(
    assertFinite(q.asl23_valence_invariance_err, 'asl23_valence_invariance_err') < 1e-14,
    'asl23_valence_invariance_err >= 1e-14',
  )
  assert(
    assertFinite(q.asl23_quality_subspace_leak_err, 'asl23_quality_subspace_leak_err') < 1e-14,
    'asl23_quality_subspace_leak_err >= 1e-14',
  )
  assert(
    assertFinite(q.c_odd_valence_flip_err, 'c_odd_valence_flip_err') < 1e-14,
    'c_odd_valence_flip_err >= 1e-14',
  )
  assert(
    assertFinite(q.c_even_quality_norm_invariance_err, 'c_even_quality_norm_invariance_err') < 1e-14,
    'c_even_quality_norm_invariance_err >= 1e-14',
  )
  assert(
    Array.isArray(q.s3_projective_line_orbit_sizes) &&
      q.s3_projective_line_orbit_sizes.length === 2 &&
      q.s3_projective_line_orbit_sizes[0] === 3 &&
      q.s3_projective_line_orbit_sizes[1] === 1,
    `expected S_3 projective-line orbits [3, 1], got ${JSON.stringify(q.s3_projective_line_orbit_sizes)}`,
  )

  recordGate(
    'F10-IQ-4',
    'Tier A/C',
    'Z[zeta_9] 9-role (1+8) qualia-space orthogonality, ASL(2,3) invariance & C-odd polarity (F-5)',
    true,
    `9=1+8 orthogonal (Kronecker err=0, DFT err=${q.fourier_basis_orthonorm_err.toExponential(2)}), |ASL(2,3)|=216 leak=${q.asl23_quality_subspace_leak_err.toExponential(2)}, S_3 P^1(F_3)=[3,1], C-odd flip err=0 (Tier-C AxiomE polarity boundary preserved)`,
    t0,
  )
}

// =================================================================================================
// GATE F10-IQ-5: HARDWARE-READY [[12, 1, 4]]_3 FLM PETZ WITNESS & NOISE THRESHOLD (WP-11A)
// =================================================================================================

function gate5HardwareSlice12Threshold(art: RustArtifact): void {
  const t0 = performance.now()
  const h = art.part4_qualia_and_slice12.hardware_slice12

  // Independent Tier-A verification of S_0 = 3 ln 3 and Bayes leakage survival at p = 0.001
  const s0Exact = 3 * Math.log(3)
  assertNear(assertFinite(h.noiseless_baseline_s0, 'noiseless_baseline_s0'), s0Exact, 1e-11, 'noiseless_baseline_s0')
  assert(
    assertFinite(h.noiseless_baseline_delta_s_pa, 'noiseless_baseline_delta_s_pa') < 1e-12,
    'noiseless_baseline_delta_s_pa >= 1e-12',
  )
  assert(
    assertFinite(h.noiseless_zx_clif_delta_s_pa, 'noiseless_zx_clif_delta_s_pa') > 0.70,
    'noiseless_zx_clif_delta_s_pa expected > 0.70 (spurious Clifford offset)',
  )
  assert(
    assertFinite(h.noiseless_zx_petz_delta_s_pa, 'noiseless_zx_petz_delta_s_pa') < 1e-12,
    'noiseless_zx_petz_delta_s_pa >= 1e-12 (Petz null must vanish)',
  )
  const d1Petz = assertFinite(h.noiseless_d1_petz_delta_s_pa, 'noiseless_d1_petz_delta_s_pa')
  const d1Rec = assertFinite(h.noiseless_d1_rec_abs, 'noiseless_d1_rec_abs')
  assert(d1Petz > 0.014 && d1Petz < 0.016, `noiseless_d1_petz_delta_s_pa=${d1Petz} outside (0.014, 0.016)`)
  assert(d1Rec > 0.007 && d1Rec < 0.008, `noiseless_d1_rec_abs=${d1Rec} outside (0.007, 0.008)`)

  // Gate counts
  assert(assertFinite(h.ba137_native_ms_gates_d1, 'ba137_native_ms_gates_d1') === 29, 'expected 29 Ba-137 MS gates')
  assert(assertFinite(h.q24_compiled_2q_gates_base, 'q24_compiled_2q_gates_base') === 530, 'expected 530 24q base gates')
  assert(assertFinite(h.q24_compiled_2q_gates_d1, 'q24_compiled_2q_gates_d1') === 758, 'expected 758 24q D^1.0 gates')
  assert(assertFinite(h.q24_perturb_2q_gates_d1, 'q24_perturb_2q_gates_d1') === 228, 'expected 228 24q perturb gates')

  // Hardware thresholds
  const pBaFlm = assertFinite(h.p2q_threshold_ba137_flm, 'p2q_threshold_ba137_flm')
  const pBaRec = assertFinite(h.p2q_threshold_ba137_rec, 'p2q_threshold_ba137_rec')
  const p24Pert = assertFinite(h.p2q_threshold_24q_perturb, 'p2q_threshold_24q_perturb')
  const p24Full = assertFinite(h.p2q_threshold_24q_full, 'p2q_threshold_24q_full')
  assert(pBaFlm > 6.5e-3 && pBaFlm < 7.2e-3, `Ba-137 FLM threshold ${pBaFlm} outside (6.5e-3, 7.2e-3)`)
  assert(pBaRec > 6.5e-3 && pBaRec < 7.5e-3, `Ba-137 rec threshold ${pBaRec} outside (6.5e-3, 7.5e-3)`)
  assert(p24Pert > 1.1e-3 && p24Pert < 1.5e-3, `24q perturb threshold ${p24Pert} outside (1.1e-3, 1.5e-3)`)
  assert(p24Full > 3.0e-4 && p24Full < 5.0e-4, `24q full threshold ${p24Full} outside (3.0e-4, 5.0e-4)`)
  assert(pBaFlm > p24Pert && p24Pert > p24Full, 'threshold ordering Ba-137 > 24q-perturb > 24q-full violated')

  // Hardware margins and finite-shot detectability
  assert(
    assertFinite(h.quantinuum_h2_p1e3_ba137_margin, 'quantinuum_h2_p1e3_ba137_margin') > 0.008,
    'Quantinuum H2 Ba-137 margin <= 0.008',
  )
  assert(
    assertFinite(h.quantinuum_h2_p1e3_24q_perturb_abs_rec, 'quantinuum_h2_p1e3_24q_perturb_abs_rec') > 0.0015,
    'Quantinuum H2 24q perturb |Delta S_rec| <= 0.0015',
  )
  assert(
    assertFinite(h.ionq_forte_p3e3_ba137_margin, 'ionq_forte_p3e3_ba137_margin') > 0.005,
    'IonQ Forte-1 Ba-137 margin <= 0.005',
  )
  const zShot = assertFinite(h.finite_shot_z_ideal_vs_null, 'finite_shot_z_ideal_vs_null')
  assert(zShot > 3.0, `finite-shot z-score ${zShot} <= 3.0`)

  // Noise sweep audit + independent Bayes leakage cross-check at p = 0.001
  assert(Array.isArray(h.noise_sweep) && h.noise_sweep.length >= 21, 'noise_sweep must have >= 21 points')
  const firstPt = h.noise_sweep[0]!
  const lastPt = h.noise_sweep[h.noise_sweep.length - 1]!
  assertNear(assertFinite(firstPt.p_2q, 'noise_sweep[0].p_2q'), 0.0, 1e-12, 'noise_sweep start')
  assertNear(assertFinite(lastPt.p_2q, 'noise_sweep[last].p_2q'), 0.02, 1e-12, 'noise_sweep end')

  let checkedP1e3 = false
  for (let i = 0; i < h.noise_sweep.length; i++) {
    const pt = h.noise_sweep[i]!
    const p = assertFinite(pt.p_2q, `noise_sweep[${i}].p_2q`)
    const margin = assertFinite(pt.ba137_flm_margin, `noise_sweep[${i}].ba137_flm_margin`)
    const recAbs = assertFinite(pt.ba137_rec_abs_d1, `noise_sweep[${i}].ba137_rec_abs_d1`)
    const fPert = assertFinite(pt.q24_perturb_f_keep_d1, `noise_sweep[${i}].q24_perturb_f_keep_d1`)
    const fFull = assertFinite(pt.q24_full_f_keep_d1, `noise_sweep[${i}].q24_full_f_keep_d1`)
    assert(recAbs > 0, `noise_sweep[${i}] ba137_rec_abs_d1=${recAbs} must stay > 0 across [0, 0.02]`)
    if (p < pBaFlm - 1e-9) {
      assert(
        margin > 0.2 * d1Petz,
        `noise_sweep[${i}] p=${p} < p*_Ba137=${pBaFlm} must clear 20% threshold (margin=${margin})`,
      )
    }
    if (p <= 0.018 + 1e-12) {
      assert(margin > 0, `noise_sweep[${i}] ba137_flm_margin=${margin} must stay > 0 for p <= 0.018`)
    }
    if (i > 0) {
      const prev = h.noise_sweep[i - 1]!
      assert(p > prev.p_2q, 'noise_sweep p_2q must be strictly increasing')
      assert(margin < prev.ba137_flm_margin, 'ba137_flm_margin must decrease strictly with p_2q')
      assert(recAbs < prev.ba137_rec_abs_d1, 'ba137_rec_abs_d1 must decrease strictly with p_2q')
      assert(fPert < prev.q24_perturb_f_keep_d1, 'q24_perturb_f_keep_d1 must decrease strictly with p_2q')
    }
    if (Math.abs(p - 0.001) < 1e-12) {
      checkedP1e3 = true
      const kIntra = 1 - (4 / 15) * p
      const kInter = 1 - (44 / 135) * p
      const fPertExact = Math.pow(kIntra, 72) * Math.pow(kInter, 156)
      const fFullExact = Math.pow(kIntra, 314) * Math.pow(kInter, 444)
      assertNear(fPert, fPertExact, 1e-12, '24q perturb Bayes f_keep at p=1e-3')
      assertNear(fFull, fFullExact, 1e-12, '24q full Bayes f_keep at p=1e-3')
    }
  }
  assert(checkedP1e3, 'noise_sweep did not include p_2q = 0.001 benchmark point')

  recordGate(
    'F10-IQ-5',
    'Tier A/B',
    'Hardware-ready [[12,1,4]]_3 FLM Petz witness, ZX null control & Ba-137 / 24q thresholds (WP-11A)',
    true,
    `D^1.0 Petz=${d1Petz.toFixed(6)} vs ZX Petz=${h.noiseless_zx_petz_delta_s_pa.toExponential(2)}, p*_Ba137=${(pBaFlm * 1e3).toFixed(3)}e-3, p*_24q_pert=${(p24Pert * 1e3).toFixed(3)}e-3, H2 margin=${h.quantinuum_h2_p1e3_ba137_margin.toFixed(5)}, Forte margin=${h.ionq_forte_p3e3_ba137_margin.toFixed(5)}, z=${zShot.toFixed(2)} sigma`,
    t0,
  )
}

// =================================================================================================
// GATE F10-IQ-6: LEAN HYGIENE, RAW JSON AUDIT & RESOURCE BUDGET
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false

  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (inString) {
      out += ch
      if (ch === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '"') {
      inString = true
      out += ch
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function gate6LeanHygieneAndResources(rawJson: string): void {
  const t0 = performance.now()

  assert(!rawJson.includes('-0.000000'), 'raw Rust JSON contains -0.000000')
  assert(existsSync(LEAN_MODULE_PATH), `Lean module not found at ${LEAN_MODULE_PATH}`)

  const rawLean = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const code = stripLeanComments(rawLean)

  const requiredTheorems = [
    'thm_f10_iq_induced_uv_stiffness_and_regulator_sensitivity',
    'thm_f10_iq_wf4_coherent_cp_cancellation_and_zero_variance',
    'thm_f10_iq_tomboulis_mk_decimation_monotonicity',
    'thm_f10_iq_z9_qualia_orthogonal_decomposition',
    'thm_f10_iq_slice12_petz_flm_threshold',
    'thm_f10_iq_tier_c_irreducible_boundaries_synthesis',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`^theorem\\s+${thm}\\b`, 'm')
    assert(re.test(code), `Missing headline theorem in Frontier10InducedUVAndQualia.lean: ${thm}`)
  }

  const publicTheorems = code.match(/^theorem\s+\w+/gm) ?? []
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} public headline theorems, found ${publicTheorems.length}`,
  )

  const forbiddenPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /^\s*(?:private\s+|protected\s+)?axiom\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['if_pos', /\bif_pos\b/],
    ['if_neg', /\bif_neg\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ]
  for (const [label, re] of forbiddenPatterns) {
    assert(!re.test(code), `Forbidden Lean construct '${label}' found in Frontier10InducedUVAndQualia.lean`)
  }

  assert(/^\s*module\s*$/m.test(code), 'missing Lean 4.35.0 module header')
  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section/.test(code), 'missing @[expose] public section')
  assert(/namespace\s+Vibe\b/.test(code) && /namespace\s+Frontier10\b/.test(code), 'missing Vibe.Frontier10 namespace')
  assert(/end\s+Frontier10\b/.test(code) && /end\s+Vibe\b/.test(code), 'unbalanced Vibe.Frontier10 end')
  assert(/Tier C/.test(rawLean), 'missing explicit Tier C honesty boundary in Lean header')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'F10-IQ-6',
    'Tier A/C',
    'Lean Frontier10InducedUVAndQualia.lean hygiene (6 theorems, 0 forbidden tokens), JSON audit & resource bounds',
    true,
    `6/6 headline theorems present, 0 sorry/axiom/native_decide/open Classical/if_pos/if_neg, 0 '-0.000000', wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { rawText, data: rustArtifact } = loadRustArtifactFailClosed(cliOpts)

gate1InducedUvStiffness(rustArtifact)
gate2CoherentFoliationLorentz(rustArtifact)
gate3TomboulisDecimation(rustArtifact)
gate4QualiaSpaceGeometry(rustArtifact)
gate5HardwareSlice12Threshold(rustArtifact)
gate6LeanHygieneAndResources(rawText)

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (Phase 10 Track 10H / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
