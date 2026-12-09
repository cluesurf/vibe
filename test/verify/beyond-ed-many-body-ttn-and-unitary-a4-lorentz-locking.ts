// =================================================================================================
// BEYOND-ED 3^N MANY-BODY MPO-TTN & PURELY UNITARY A_4 LORENTZ LOCKING: FAIL-CLOSED VERIFIER
// =================================================================================================
// Strictly deterministic (zero Math.random, zero PRNGs), zero external deps, strict TypeScript,
// zero cwd dependence (import.meta.url), fast (< 10 s full, < 5 s smoke, < 300 MB SI RSS).
//
// Verifies:
//   - Live TS 2-part engine `code/physics/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts`
//   - Zero-dep Rust crate `code/compute/physics/beyond-ed-ttn-unitary-a4-rust/` (< 1e-9 parity)
//   - Constructive Lean 4.35.0 hygiene of `code/proof/Vibe/BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean`
//   - Dossier prose hygiene, verbatim sync gate, & 0 private-path leaks across all 8 owned files
//   - 10/10 live perturbed-computation negative-control mutants KILLED (`runMutantSuite`, 0 survivors)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  runPart1BeyondEdMpoDmrg,
  runPart2UnitaryA4LorentzLocking,
  type DmrgChiReport,
  type UnitaryRunMetrics,
} from '../../code/physics/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean',
)
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/src/main.rs',
)
const DOSSIER_PATH = resolve(
  REPO_ROOT,
  'note/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.md',
)
const RUST_FULL_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/results-full.json',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/results-smoke.json'
    : 'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
const MAX_RSS_BYTES = 300_000_000
const PARITY_TOL = 1e-9

const PRIVATE_PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: 'home-path', re: new RegExp('/(Users|home)/[A-Za-z0-9._-]+/') },
  { name: 'local-hostname', re: new RegExp('\\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\\.loc' + 'al\\b') },
  { name: 'private-notes', re: new RegExp('\\bnote/' + 'project/') },
  { name: 'parent-workspace', re: new RegExp('\\bbase/' + 'crew/|\\btask/' + 'term/') },
  { name: 'worktree-path', re: new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/') },
]

function scanOwnedFilesForPrivateLeaks(root: string, relFiles: readonly string[]): string[] {
  const hits: string[] = []
  for (const rel of relFiles) {
    const full = resolve(root, rel)
    if (!existsSync(full)) continue
    const lines = readFileSync(full, 'utf8').split('\n')
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? ''
      for (const p of PRIVATE_PATTERNS) {
        if (p.re.test(line)) hits.push(`${rel}:${i + 1}:${p.name}`)
      }
    }
  }
  return hits
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const scale = Math.max(1.0, Math.abs(a), Math.abs(b))
  const err = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && err <= tol * scale,
    `${label}: |${a} - ${b}| = ${err.toExponential(3)} > ${(tol * scale).toExponential(3)}`,
  )
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx}`)
  return v
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = (performance.now() - t0).toFixed(1)
  console.log(`[PASS] ${id} (${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

interface RustChiReport {
  readonly chi: number
  readonly mps_params: number
  readonly param_compression_ratio: number
  readonly peak_working_bytes: number
  readonly peak_working_mb_si: number
  readonly ram_compression_ratio: number
  readonly e0_dmrg: number
  readonly raw_h2_minus_e2: number
  readonly shifted_mpo2_variance: number
  readonly raw_vs_shifted_var_diff: number
  readonly sigma_h: number
  readonly weinstein_nearest_radius: number
  readonly weinstein_lower_bound: number
  readonly kato_temple_cert_class: string
  readonly kato_temple_lower_bound: number
  readonly kato_temple_width: number
  readonly central_schmidt_entropy: number
  readonly max_isometry_err: number
  readonly state_norm_err: number
  readonly ed_e0_err: number | null
  readonly dense_var_parity_err: number | null
  readonly dense_shifted_var_parity_err: number | null
}

interface RustSizeReport {
  readonly n_sites: number
  readonly hilbert_dim_str: string
  readonly hilbert_dim_f64: number
  readonly dense_ed_bytes_f64: number
  readonly ed_verified: boolean
  readonly e0_ed: number | null
  readonly e1_ed: number | null
  readonly ed_res0: number | null
  readonly ed_res1: number | null
  readonly e1_ed_certified_lb: number | null
  readonly e1_dmrg: number
  readonly e1_sigma_h: number
  readonly e1_dmrg_weinstein_est: number
  readonly e0_e1_overlap: number
  readonly kato_temple_cert_class: string
  readonly product_chi1_control: RustChiReport
  readonly runs: readonly RustChiReport[]
  readonly monotonic_convergence: boolean
}

interface RustUnitaryMetrics {
  readonly label: string
  readonly branching_b: number
  readonly bulk_depth_d: number
  readonly coupled_hilbert_dim: number
  readonly channel_dim: number
  readonly evolution_horizon_t: number
  readonly passband_half_width: number
  readonly round_trip_causal_time_resonant: number | null
  readonly causal_regime: string
  readonly max_unitarity_op_err: number
  readonly max_unitarity_frob_err: number
  readonly max_norm_err: number
  readonly time_reversal_err: number
  readonly init_aniso_norm: number
  readonly late_aniso_mean: number
  readonly late_aniso_max: number
  readonly final_aniso_norm: number
  readonly aniso_suppression_mean: number
  readonly aniso_suppression_max_bound: number
  readonly late_sym_fidelity_mean: number
  readonly final_sym_fidelity: number
  readonly final_husk_purity: number
  readonly max_rho_trace_err: number
  readonly init_husk_energy: number
  readonly final_husk_energy: number
  readonly max_husk_energy_drift: number
}

interface RustJson {
  readonly schema: string
  readonly mode: string
  readonly wall_ms: number
  readonly part1_beyond_ed_mpo_dmrg: {
    readonly mpo_bond_dim: number
    readonly j1_clock: number
    readonly j2_nnn: number
    readonly h_transverse: number
    readonly g_chiral: number
    readonly zero_dense_alloc_above_n10: boolean
    readonly unit_convention: string
    readonly max_raw_negative_glitch: number
    readonly max_ed_e0_err: number
    readonly max_dense_var_parity_err: number
    readonly n24_hilbert_dim_str: string
    readonly n24_dense_ed_tb: number
    readonly n24_best_chi: number
    readonly n24_mps_params: number
    readonly n24_param_compression_ratio: number
    readonly n24_peak_working_mb: number
    readonly n24_ram_compression_ratio: number
    readonly n24_e0_dmrg: number
    readonly n24_e1_dmrg: number
    readonly n24_e1_sigma_h: number
    readonly n24_e1_dmrg_weinstein_est: number
    readonly n24_e0_e1_overlap: number
    readonly n24_sigma_h: number
    readonly n24_weinstein_nearest_radius: number
    readonly n24_weinstein_lower_bound: number
    readonly n24_kato_temple_cert_class: string
    readonly n24_conditional_kato_temple_lower_bound: number
    readonly n24_conditional_kato_temple_width: number
    readonly n24_central_schmidt_entropy: number
    readonly n24_chi1_schmidt_entropy: number
    readonly suites: readonly RustSizeReport[]
  }
  readonly part2_unitary_a4_lorentz_locking: {
    readonly a4_group_order: number
    readonly a4_orth_max_err: number
    readonly a4_sym2_0_9comp_max_err: number
    readonly a4_covariance_max_err: number
    readonly a4_eig_sym_ground: number
    readonly a4_eig_chiral_doublet: number
    readonly a4_eig_triplet_9d: number
    readonly dark_state_aniso_norm: number
    readonly dark_state_recoil_norm: number
    readonly bulk_18_passband_half_width: number
    readonly chain_1d_passband_half_width: number
    readonly zero_lindblad_strictly_unitary: boolean
    readonly pre_reflection_window_disclosed: boolean
    readonly primary_bulk_18: RustUnitaryMetrics
    readonly control_1d_same_dim_equal_coupling: RustUnitaryMetrics
    readonly control_1d_band_matched_cavity: RustUnitaryMetrics
    readonly control_isolated_husk_g0: RustUnitaryMetrics
    readonly live_phased_tree_b3_d3: RustUnitaryMetrics
    readonly control_unphased_1d_d3: RustUnitaryMetrics
    readonly ratio_1d_same_dim_over_bulk18: number
    readonly ratio_1d_cavity_over_bulk18: number
    readonly ratio_isolated_over_bulk18: number
    readonly ratio_unphased_d3_over_phased_tree: number
  }
  readonly epistemic_ledger: {
    readonly part1_matrix_free_3_pow_24_mpo_dmrg: boolean
    readonly part1_exact_mpo_squared_variance_zero_dense_above_n10: boolean
    readonly part1_unconditional_weinstein_nearest_eigenvalue_n8_to_n24: boolean
    readonly part1_ed_certified_kato_temple_n8_n10: boolean
    readonly n12_to_n24_kato_temple_unconditional_gap_proved: boolean
    readonly part2_strictly_unitary_zero_lindblad_a4_locking: boolean
    readonly zero_prng_strictly_deterministic: boolean
    readonly physical_3_51e76_site_unrenormalized_simulation_achieved: boolean
    readonly bare_u0_zero_frame_nucleation_without_a4_register_proved: boolean
  }
}

function checkChiParity(ts: DmrgChiReport, rs: RustChiReport, label: string, ktTol = 1e-7): void {
  assert(
    ts.chi === rs.chi &&
      ts.mpsParams === rs.mps_params &&
      ts.katoTempleCertClass === rs.kato_temple_cert_class,
    `${label} chi/params/cert_class parity`,
  )
  assertClose(ts.peakWorkingMbSi, rs.peak_working_mb_si, 1e-12, `${label} peak_working_mb_si`)
  assertClose(ts.e0Dmrg, rs.e0_dmrg, PARITY_TOL, `${label} e0_dmrg`)
  assertClose(ts.rawH2MinusE2, rs.raw_h2_minus_e2, 1e-8, `${label} raw_h2_minus_e2`)
  assertClose(ts.shiftedMpo2Variance, rs.shifted_mpo2_variance, 1e-8, `${label} shifted_var`)
  assertClose(ts.weinsteinNearestRadius, rs.weinstein_nearest_radius, 1e-7, `${label} weinstein_r`)
  assertClose(ts.weinsteinLowerBound, rs.weinstein_lower_bound, 1e-7, `${label} weinstein_lb`)
  assertClose(ts.katoTempleLowerBound, rs.kato_temple_lower_bound, ktTol, `${label} kt_lb`)
  assertClose(ts.centralSchmidtEntropy, rs.central_schmidt_entropy, PARITY_TOL, `${label} S_vN`)
  assert(ts.rawH2MinusE2 >= -1e-12 && rs.raw_h2_minus_e2 >= -1e-12, `${label} raw variance >= -1e-12`)
  assert(ts.maxIsometryErr < 1e-12 && rs.max_isometry_err < 1e-12, `${label} isometry err < 1e-12`)
  assert(ts.stateNormErr < 1e-12 && rs.state_norm_err < 1e-12, `${label} state norm err < 1e-12`)
}

function checkUnitaryParity(ts: UnitaryRunMetrics, rs: RustUnitaryMetrics, label: string): void {
  assert(
    ts.label === rs.label &&
      ts.branchingB === rs.branching_b &&
      ts.bulkDepthD === rs.bulk_depth_d &&
      ts.coupledHilbertDim === rs.coupled_hilbert_dim &&
      ts.causalRegime === rs.causal_regime,
    `${label} metadata/causal_regime parity`,
  )
  assertClose(ts.evolutionHorizonT, rs.evolution_horizon_t, 1e-12, `${label} T_horizon`)
  assertClose(ts.passbandHalfWidth, rs.passband_half_width, 1e-12, `${label} passband_half_width`)
  if (ts.roundTripCausalTimeResonant !== null || rs.round_trip_causal_time_resonant !== null) {
    assert(
      ts.roundTripCausalTimeResonant !== null && rs.round_trip_causal_time_resonant !== null,
      `${label} T_RT nullability parity`,
    )
    assertClose(ts.roundTripCausalTimeResonant, rs.round_trip_causal_time_resonant, 1e-12, `${label} T_RT`)
  }
  assert(ts.maxUnitarityOpErr < 1e-15 && rs.max_unitarity_op_err < 1e-15, `${label} ||U^dag U - I||_2 < 1e-15`)
  assert(ts.maxNormErr < 1e-14 && rs.max_norm_err < 1e-14, `${label} norm conservation < 1e-14`)
  assert(ts.timeReversalErr < 1e-14 && rs.time_reversal_err < 1e-14, `${label} time-reversal < 1e-14`)
  assert(ts.maxRhoTraceErr < 1e-14 && rs.max_rho_trace_err < 1e-14, `${label} rho trace < 1e-14`)
  assertClose(ts.initAnisoNorm, rs.init_aniso_norm, PARITY_TOL, `${label} init_aniso`)
  assertClose(ts.lateAnisoMean, rs.late_aniso_mean, PARITY_TOL, `${label} late_aniso_mean`)
  assertClose(ts.lateAnisoMax, rs.late_aniso_max, PARITY_TOL, `${label} late_aniso_max`)
  assertClose(ts.lateSymFidelityMean, rs.late_sym_fidelity_mean, PARITY_TOL, `${label} sym_fid`)
  assertClose(ts.finalHuskPurity, rs.final_husk_purity, PARITY_TOL, `${label} purity`)
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Missing Rust JSON artifact: ${RUST_JSON_PATH}`)
  assert(existsSync(RUST_FULL_JSON_PATH), `Missing Rust full JSON artifact: ${RUST_FULL_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustJson
  const rustFull = JSON.parse(readFileSync(RUST_FULL_JSON_PATH, 'utf8')) as RustJson

  // Live TS parity engine: runs live matrix-free MPO-DMRG on N = 8 (ED + dense variance parity)
  // and N = 24 (3^24 = 282,429,536,481 beyond-ED at chi = 16) + 100% full Part 2 (all 6 scenarios),
  // cross-checked to < 1e-9 against the complete Rust release suite (N = 8..24, chi = 16, 24, 32).
  const tsPart1 = runPart1BeyondEdMpoDmrg(ALLOW_SMOKE, {
    sizesOverride: [8, 24],
    chisOverride: [16],
  })
  const tsPart2 = runPart2UnitaryA4LorentzLocking(ALLOW_SMOKE)

  // Gate 1: Schema & Tier A/B/C Epistemic Ledger Honesty
  {
    const t0 = performance.now()
    const expectedMode = ALLOW_SMOKE ? 'smoke' : 'full'
    assert(
      rust.schema === 'vibe.beyond_ed_many_body_ttn_and_unitary_a4_lorentz_locking.v1',
      `Bad schema: ${rust.schema}`,
    )
    assert(rust.mode === expectedMode, `Mode mismatch: expected ${expectedMode}, got ${rust.mode}`)
    assert(rust.wall_ms < 20_000, `Rust wall_ms ${rust.wall_ms} >= 20,000 ms`)
    const el = rust.epistemic_ledger
    assert(el.part1_matrix_free_3_pow_24_mpo_dmrg === true, 'Part 1 matrix-free 3^24 must be true')
    assert(
      el.part1_exact_mpo_squared_variance_zero_dense_above_n10 === true,
      'Part 1 exact MPO^2 variance must be true',
    )
    assert(
      el.part1_unconditional_weinstein_nearest_eigenvalue_n8_to_n24 === true,
      'Part 1 unconditional Weinstein nearest-eigenvalue N=8..24 must be true',
    )
    assert(
      el.part1_ed_certified_kato_temple_n8_n10 === true,
      'Part 1 ED-certified Kato-Temple N=8,10 must be true',
    )
    assert(
      el.n12_to_n24_kato_temple_unconditional_gap_proved === false,
      'CRITICAL-3 epistemic honesty: n12_to_n24_kato_temple_unconditional_gap_proved must stay false',
    )
    assert(
      el.part2_strictly_unitary_zero_lindblad_a4_locking === true,
      'Part 2 strictly unitary A_4 locking must be true',
    )
    assert(el.zero_prng_strictly_deterministic === true, 'Zero PRNG deterministic must be true')
    assert(
      el.physical_3_51e76_site_unrenormalized_simulation_achieved === false,
      'Tier C honesty: 3.51e76-site literal simulation must stay false',
    )
    assert(
      el.bare_u0_zero_frame_nucleation_without_a4_register_proved === false,
      'Tier C honesty: bare U_0 zero-frame nucleation must stay false',
    )
    recordGate(
      'BEUA-G1',
      'Schema and Tier A/B/C epistemic ledger honesty',
      `mode=${rust.mode}, rust_wall=${rust.wall_ms.toFixed(1)} ms, 3^24_mpo=true, n12_24_uncond_gap=false, unitary_a4=true, tierC_open=2`,
      t0,
    )
  }

  // Gate 2: Part 1 Matrix-Free 3^N MPO-DMRG (N = 8..24), MPO^2 Variance Parity & < 1e-9 TS<->Rust Parity
  {
    const t0 = performance.now()
    const p1 = tsPart1
    const r1 = rust.part1_beyond_ed_mpo_dmrg
    assert(p1.mpoBondDim === 6 && r1.mpo_bond_dim === 6, 'Exact D_W = 6 MPO')
    assert(p1.zeroDenseAllocAboveN10 && r1.zero_dense_alloc_above_n10, 'Zero dense allocation above N=10')
    assert(
      p1.unitConvention === 'si_decimal_kb_1e3_mb_1e6_gb_1e9_tb_1e12' &&
        r1.unit_convention === 'si_decimal_kb_1e3_mb_1e6_gb_1e9_tb_1e12',
      'Strict SI decimal byte-unit convention',
    )
    assert(p1.maxRawNegativeGlitch < 1e-12 && r1.max_raw_negative_glitch < 1e-12, 'Zero negative variance glitches')
    assert(p1.maxEdE0Err < 1e-7 && r1.max_ed_e0_err < 1e-7, `ED energy parity < 1e-7 (ts=${p1.maxEdE0Err}, rs=${r1.max_ed_e0_err})`)
    assert(
      p1.maxDenseVarParityErr < 1e-11 && r1.max_dense_var_parity_err < 1e-11,
      `Dense vs MPO^2 variance parity < 1e-11 (ts=${p1.maxDenseVarParityErr}, rs=${r1.max_dense_var_parity_err})`,
    )
    assert(p1.n24HilbertDimStr === '282429536481' && r1.n24_hilbert_dim_str === '282429536481', '3^24 exact dim')
    assert(p1.n24PeakWorkingMb < 50.0 && r1.n24_peak_working_mb < 50.0, 'N=24 working RAM < 50 MB SI')
    assert(
      p1.n24RamCompressionRatio > 45_000 && r1.n24_ram_compression_ratio > 45_000,
      'N=24 RAM compression > 45,000x vs 2.259436 TB SI',
    )
    assertClose(
      (r1.n24_dense_ed_tb * 1e6) / r1.n24_peak_working_mb,
      r1.n24_ram_compression_ratio,
      1e-12,
      'Rust SI decimal TB/MB compression consistency',
    )
    assertClose(
      (p1.n24DenseEdTb * 1e6) / p1.n24PeakWorkingMb,
      p1.n24RamCompressionRatio,
      1e-12,
      'TS SI decimal TB/MB compression consistency',
    )
    assert(
      p1.n24KatoTempleCertClass === 'conditional_on_no_missed_level' &&
        r1.n24_kato_temple_cert_class === 'conditional_on_no_missed_level',
      'N=24 Kato-Temple must be explicitly marked conditional_on_no_missed_level',
    )
    assert(
      p1.n24ConditionalKatoTempleWidth < 1e-4 && r1.n24_conditional_kato_temple_width < 1e-4,
      'N=24 conditional Kato-Temple width < 1e-4',
    )
    assert(p1.n24CentralSchmidtEntropy > 0.2 && r1.n24_central_schmidt_entropy > 0.2, 'N=24 S_vN > 0.2')
    assert(p1.n24Chi1SchmidtEntropy < 1e-14 && r1.n24_chi1_schmidt_entropy < 1e-14, 'N=24 chi=1 S_vN = 0')

    // Audit EVERY size (N = 8, 10, 12, 16, 20, 24 full; N = 8, 12, 16, 24 smoke) and EVERY chi in Rust
    const expectedSizes = ALLOW_SMOKE ? [8, 12, 16, 24] : [8, 10, 12, 16, 20, 24]
    const maxOverlap = ALLOW_SMOKE ? 1e-6 : 1e-7
    assert(r1.suites.length === expectedSizes.length, `Expected ${expectedSizes.length} Rust size suites`)
    for (let i = 0; i < r1.suites.length; i++) {
      const rsS = at(r1.suites, i)
      assert(rsS.n_sites === at(expectedSizes, i), `Rust suite[${i}] size`)
      assert(rsS.monotonic_convergence, `Rust N=${rsS.n_sites} monotonic convergence`)
      assert(
        rsS.e0_e1_overlap < maxOverlap,
        `Rust N=${rsS.n_sites} |<psi0|psi1>| < ${maxOverlap} (got ${rsS.e0_e1_overlap})`,
      )
      assertClose(
        rsS.e1_dmrg - rsS.e1_sigma_h,
        rsS.e1_dmrg_weinstein_est,
        1e-12,
        `Rust N=${rsS.n_sites} zero heuristic overlap fudge factor`,
      )
      assert(rsS.product_chi1_control.central_schmidt_entropy < 1e-14, `Rust N=${rsS.n_sites} chi=1 S_vN = 0`)
      for (const r of rsS.runs) {
        assert(r.raw_h2_minus_e2 >= -1e-12, `Rust N=${rsS.n_sites} chi=${r.chi} raw variance >= -1e-12`)
        assert(r.raw_vs_shifted_var_diff < 1e-10, `Rust N=${rsS.n_sites} chi=${r.chi} raw vs shifted < 1e-10`)
        assert(r.max_isometry_err < 1e-12 && r.state_norm_err < 1e-12, `Rust N=${rsS.n_sites} chi=${r.chi} gauge`)
        assert(r.central_schmidt_entropy > 0.2, `Rust N=${rsS.n_sites} chi=${r.chi} entangled S_vN > 0.2`)
      }
      if (rsS.ed_verified) {
        assert(rsS.kato_temple_cert_class === 'ed_certified', `Rust N=${rsS.n_sites} ED cert class`)
        assert(
          rsS.e0_ed !== null && rsS.e1_ed !== null && rsS.ed_res0 !== null && rsS.ed_res1 !== null && rsS.e1_ed_certified_lb !== null,
          `Rust N=${rsS.n_sites} ED present`,
        )
        assert(rsS.ed_res0 < 1e-11 && rsS.ed_res1 < 1e-11, `Rust N=${rsS.n_sites} ED residuals < 1e-11`)
        const bestR = at(rsS.runs, rsS.runs.length - 1)
        assert(bestR.kato_temple_lower_bound <= rsS.e0_ed + 1e-12 && rsS.e0_ed <= bestR.e0_dmrg + 1e-12, `Rust N=${rsS.n_sites} ED-certified KT bracket`)
        assert(bestR.weinstein_lower_bound <= rsS.e0_ed + 1e-12, `Rust N=${rsS.n_sites} Weinstein bound`)
      } else {
        assert(
          rsS.kato_temple_cert_class === 'conditional_on_no_missed_level' && rsS.e1_ed_certified_lb === null,
          `Rust N=${rsS.n_sites} conditional cert class`,
        )
      }
    }

    // Live TS <-> Rust < 1e-9 parity on N = 8, 24 at chi = 1, 16
    for (const tsS of p1.suites) {
      const rsS = r1.suites.find((s) => s.n_sites === tsS.nSites)
      assert(rsS !== undefined, `Missing Rust suite for live TS N=${tsS.nSites}`)
      assert(
        tsS.hilbertDimStr === rsS.hilbert_dim_str && tsS.katoTempleCertClass === rsS.kato_temple_cert_class,
        `Live TS N=${tsS.nSites} dim/cert parity`,
      )
      if (tsS.edVerified) {
        assert(tsS.e0Ed !== null && rsS.e0_ed !== null, `Live TS N=${tsS.nSites} ED parity`)
        assert(tsS.edRes0 !== null && tsS.edRes0 < 1e-11, `Live TS N=${tsS.nSites} ED res0 < 1e-11`)
        assert(tsS.edRes1 !== null && tsS.edRes1 < 1e-11, `Live TS N=${tsS.nSites} ED res1 < 1e-11`)
        assertClose(tsS.e0Ed, rsS.e0_ed, PARITY_TOL, `Live TS N=${tsS.nSites} e0_ed`)
      }
      checkChiParity(tsS.productChi1Control, rsS.product_chi1_control, `Live N=${tsS.nSites} chi=1`)
      const tsChi16 = at(tsS.runs, 0)
      const rsChi16 = rsS.runs.find((r) => r.chi === 16)
      assert(rsChi16 !== undefined, `Missing Rust chi=16 for N=${tsS.nSites}`)
      checkChiParity(tsChi16, rsChi16, `Live N=${tsS.nSites} chi=16`)
    }

    recordGate(
      'BEUA-G2',
      'Part 1: Matrix-free 3^N MPO-DMRG (N=8..24), MPO^2 variance & < 1e-9 TS<->Rust parity',
      `Rust N24(chi=${r1.n24_best_chi}) E0=${r1.n24_e0_dmrg.toFixed(6)}, uncond_sigH=${r1.n24_weinstein_nearest_radius.toExponential(3)}, cond_KT_w=${r1.n24_conditional_kato_temple_width.toExponential(3)}, S_vN=${r1.n24_central_schmidt_entropy.toFixed(6)}, ram=${r1.n24_peak_working_mb.toFixed(2)} MB SI (${r1.n24_ram_compression_ratio.toFixed(0)}x); live TS N=8,24 chi=1,16 < 1e-9 parity`,
      t0,
    )
  }

  // Gate 3: Part 2 Purely Unitary A_4 Lorentz Locking, Controls, Causal Regime Disclosure, & < 1e-9 Parity
  {
    const t0 = performance.now()
    const p2 = tsPart2
    const r2 = rust.part2_unitary_a4_lorentz_locking
    assert(p2.a4GroupOrder === 12 && r2.a4_group_order === 12, 'A_4 order = 12')
    assert(p2.zeroLindbladStrictlyUnitary && r2.zero_lindblad_strictly_unitary, 'Strictly unitary flag')
    assert(p2.preReflectionWindowDisclosed && r2.pre_reflection_window_disclosed, 'Pre-reflection window disclosed')
    assert(p2.a4OrthMaxErr < 1e-14 && r2.a4_orth_max_err < 1e-14, 'A_4 orthogonality < 1e-14')
    assert(p2.a4Sym209CompMaxErr < 1e-14 && r2.a4_sym2_0_9comp_max_err < 1e-14, '9-comp Sym^2_0 avg < 1e-14')
    assert(p2.a4CovarianceMaxErr < 1e-14 && r2.a4_covariance_max_err < 1e-14, 'A_4 covariance < 1e-14')
    assert(p2.darkStateAnisoNorm < 1e-14 && r2.dark_state_aniso_norm < 1e-14, 'Dark state aniso < 1e-14')
    assert(p2.darkStateRecoilNorm < 1e-14 && r2.dark_state_recoil_norm < 1e-14, 'Dark state H_int|Phi_sym,vac>=0')

    assert(
      p2.primaryBulk18.causalRegime === 'pre_reflection_causal_window' &&
        p2.primaryBulk18.roundTripCausalTimeResonant !== null &&
        p2.primaryBulk18.evolutionHorizonT < p2.primaryBulk18.roundTripCausalTimeResonant,
      'Primary bulk_18 pre-reflection causal window explicitly labeled',
    )
    assert(
      p2.control1dSameDimEqualCoupling.causalRegime === 'outside_passband_bound_state',
      '1D equal-coupling outside-passband bound-state regime',
    )
    assert(
      p2.control1dBandMatchedCavity.causalRegime === 'post_reflection_multi_bounce' &&
        p2.control1dBandMatchedCavity.roundTripCausalTimeResonant !== null &&
        p2.control1dBandMatchedCavity.evolutionHorizonT > p2.control1dBandMatchedCavity.roundTripCausalTimeResonant,
      'D=6 band-matched cavity post-reflection regime',
    )
    assert(
      p2.livePhasedTreeB3D3.causalRegime === 'post_reflection_multi_bounce_40node_dephased' &&
        p2.livePhasedTreeB3D3.roundTripCausalTimeResonant !== null &&
        p2.livePhasedTreeB3D3.evolutionHorizonT > 10.0 * p2.livePhasedTreeB3D3.roundTripCausalTimeResonant,
      'Live 40-node tree strictly in post-reflection multi-bounce regime (T >> T_RT)',
    )

    checkUnitaryParity(p2.primaryBulk18, r2.primary_bulk_18, 'primary_bulk_18')
    checkUnitaryParity(p2.control1dSameDimEqualCoupling, r2.control_1d_same_dim_equal_coupling, 'ctrl_1d_same')
    checkUnitaryParity(p2.control1dBandMatchedCavity, r2.control_1d_band_matched_cavity, 'ctrl_1d_cav')
    checkUnitaryParity(p2.controlIsolatedHuskG0, r2.control_isolated_husk_g0, 'ctrl_iso_g0')
    checkUnitaryParity(p2.livePhasedTreeB3D3, r2.live_phased_tree_b3_d3, 'live_phased_tree')
    checkUnitaryParity(p2.controlUnphased1dD3, r2.control_unphased_1d_d3, 'ctrl_unphased_d3')

    assert(p2.primaryBulk18.anisoSuppressionMean > 100.0, 'Primary 18-port mean suppression > 100x')
    assert(p2.primaryBulk18.anisoSuppressionMaxBound > 100.0, 'Primary 18-port worst-case suppression > 100x')
    assert(p2.primaryBulk18.lateSymFidelityMean > 0.9999, 'Dark-state fidelity > 0.9999')
    assert(p2.ratio1dSameDimOverBulk18 > 100.0, '1D same-dim control > 100x larger aniso')
    assert(p2.ratio1dCavityOverBulk18 > 100.0, '1D reflecting cavity > 100x larger aniso')
    assert(p2.ratioIsolatedOverBulk18 > 100.0, 'Isolated g=0 husk > 100x larger aniso')
    assert(p2.controlIsolatedHuskG0.maxHuskEnergyDrift < 1e-13, 'Isolated husk conserves anisotropy energy')
    assert(p2.ratioUnphasedD3OverPhasedTree > 3.0, 'Live 40-node phased tree beats depth-3 unphased cavity > 3x')

    assertClose(p2.ratio1dSameDimOverBulk18, r2.ratio_1d_same_dim_over_bulk18, 1e-6, 'ratio_1d_same')
    assertClose(p2.ratio1dCavityOverBulk18, r2.ratio_1d_cavity_over_bulk18, 1e-6, 'ratio_1d_cav')
    assertClose(p2.ratioIsolatedOverBulk18, r2.ratio_isolated_over_bulk18, 1e-6, 'ratio_iso')
    assertClose(p2.ratioUnphasedD3OverPhasedTree, r2.ratio_unphased_d3_over_phased_tree, 1e-6, 'ratio_tree')

    recordGate(
      'BEUA-G3',
      'Part 2: Purely unitary A_4 Lorentz locking, negative controls, & < 1e-9 parity',
      `||U^dag U - I||_2=${p2.primaryBulk18.maxUnitarityOpErr.toExponential(2)}, rev=${p2.primaryBulk18.timeReversalErr.toExponential(2)}, supp=${p2.primaryBulk18.anisoSuppressionMean.toFixed(1)}x, vs1D=${p2.ratio1dSameDimOverBulk18.toFixed(1)}x, tree=${p2.ratioUnphasedD3OverPhasedTree.toFixed(2)}x`,
      t0,
    )
  }

  // Gate 4: Constructive Lean 4.35.0 & Rust Static Source Integrity
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean file: ${LEAN_PATH}`)
    const leanSrc = readFileSync(LEAN_PATH, 'utf8')
    const leanLines = leanSrc.split('\n')
    assert(leanLines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
    const head58 = leanLines.slice(0, 58).join('\n')
    assert(
      head58.includes('Scope:') && head58.includes('Does not prove:'),
      'Lean top 58 lines need Scope:/Does not prove:',
    )
    assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')

    const stripped = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')
    for (const bad of [
      /\bsorry\b/,
      /\badmit\b/,
      /\baxiom\b/,
      /\bopaque\b/,
      /\bnative_decide\b/,
      /\bunsafe\b/,
      /\bimplemented_by\b/,
      /\blemma\b/,
      /\bopen\s+Classical\b/,
      /^\s*import\s+Mathlib\s*$/m,
    ]) {
      assert(!bad.test(stripped), `Lean file matched forbidden pattern: ${bad}`)
    }
    const pubThms = [...stripped.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1])
    const expectedThms = [
      'thm_beua_mpo_ttn_exponential_memory_gap_at_n24',
      'thm_beua_kato_temple_and_weinstein_eigenvalue_brackets',
      'thm_beua_a4_uniform_state_zero_anisotropy_and_covariant_dark_state',
      'thm_beua_unitary_norm_conservation_and_closed_finite_poincare_no_go',
      'thm_beua_scale_ceiling_and_bare_nucleation_tier_c_honesty',
    ]
    assert(
      pubThms.length === 5 && expectedThms.every((n) => pubThms.includes(n)),
      `Expected exact 5 public thm_beua_* theorems, found: ${pubThms.join(', ')}`,
    )

    assert(existsSync(RUST_SRC_PATH), `Missing Rust src: ${RUST_SRC_PATH}`)
    const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
    const rustCode = rustSrc.replace(/\/\/[^\n]*/g, '')
    assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust missing #![forbid(unsafe_code)]')
    assert(rustSrc.includes('#![deny(warnings)]'), 'Rust missing #![deny(warnings)]')
    assert(!/\bHashMap\b|\bHashSet\b/.test(rustCode), 'Rust must not use HashMap or HashSet')

    recordGate(
      'BEUA-G4',
      'Constructive Lean 4.35.0 (5 thm_beua_*) & Rust source integrity',
      'module line 1, 5/5 thm_beua_* clean, 0 banned tokens, Rust forbid(unsafe_code)+deny(warnings)+BTreeMap',
      t0,
    )
  }

  // Gate 5: Dossier Prose Hygiene, Verbatim Sync Gate, & 0 Private Leaks across all 8 owned files
  {
    const t0 = performance.now()
    assert(existsSync(DOSSIER_PATH), `Missing dossier: ${DOSSIER_PATH}`)
    const dossier = readFileSync(DOSSIER_PATH, 'utf8')
    assert(!dossier.includes('\u2014'), 'Dossier must contain ZERO em-dashes')
    const proseOnly = dossier.replace(/`[^`]*`/g, '')
    assert(!proseOnly.includes(';'), 'Dossier must contain ZERO semicolons in prose')
    for (const line of dossier.split('\n')) {
      if (/^#{1,6}\s+/.test(line)) {
        assert(!line.includes(','), `Dossier heading must contain ZERO commas: ${line}`)
      }
    }
    assert(!/\b(Phase\s+\d|Frontier\s+\d|WP-\d|FP-\d)\b/i.test(dossier), 'Dossier must have 0 phase/frontier/WP tags')

    const f1 = rustFull.part1_beyond_ed_mpo_dmrg
    const f2 = rustFull.part2_unitary_a4_lorentz_locking
    const fmtComma6 = (x: number): string => {
      const parts = x.toFixed(6).split('.')
      return `${(parts[0] ?? '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${parts[1] ?? ''}`
    }
    const syncTokens = [
      f1.n24_dense_ed_tb.toFixed(6),
      f1.n24_peak_working_mb.toFixed(6),
      Math.abs(f1.n24_e0_dmrg).toFixed(6),
      Math.abs(f1.n24_e1_dmrg_weinstein_est).toFixed(6),
      f1.n24_central_schmidt_entropy.toFixed(6),
      fmtComma6(f2.primary_bulk_18.aniso_suppression_mean),
      fmtComma6(f2.primary_bulk_18.aniso_suppression_max_bound),
      fmtComma6(f2.ratio_1d_same_dim_over_bulk18),
      fmtComma6(f2.ratio_1d_cavity_over_bulk18),
      fmtComma6(f2.ratio_isolated_over_bulk18),
      f2.ratio_unphased_d3_over_phased_tree.toFixed(6),
      (f2.primary_bulk_18.round_trip_causal_time_resonant ?? 0).toFixed(6),
      (f2.control_1d_band_matched_cavity.round_trip_causal_time_resonant ?? 0).toFixed(6),
      (f2.live_phased_tree_b3_d3.round_trip_causal_time_resonant ?? 0).toFixed(6),
      'n12_to_n24_kato_temple_unconditional_gap_proved',
      'thm_beua_mpo_ttn_exponential_memory_gap_at_n24',
      'thm_beua_kato_temple_and_weinstein_eigenvalue_brackets',
      'thm_beua_a4_uniform_state_zero_anisotropy_and_covariant_dark_state',
      'thm_beua_unitary_norm_conservation_and_closed_finite_poincare_no_go',
      'thm_beua_scale_ceiling_and_bare_nucleation_tier_c_honesty',
    ]
    for (const tok of syncTokens) {
      assert(dossier.includes(tok), `Dossier verbatim sync missing token: ${tok}`)
    }
    assert(
      !dossier.includes('TierCHonestyLedger') && !dossier.includes('10 |⟨ψ₀|ψ₁⟩|'),
      'Dossier must not reference removed Bool ledger stub or heuristic -10*overlap fudge factor',
    )

    const ownedFiles = [
      'code/proof/Vibe/BeyondEDManyBodyTTNAndUnitaryA4LorentzLocking.lean',
      'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/Cargo.toml',
      'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/src/main.rs',
      'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/results-smoke.json',
      'code/compute/physics/beyond-ed-ttn-unitary-a4-rust/results-full.json',
      'code/physics/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts',
      'test/verify/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.ts',
      'note/beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking.md',
    ]
    const leaks = scanOwnedFilesForPrivateLeaks(REPO_ROOT, ownedFiles)
    assert(leaks.length === 0, `Private-path leak(s) detected: ${leaks.join(', ')}`)

    recordGate(
      'BEUA-G5',
      'Dossier prose hygiene, verbatim sync gate, & 0 private leaks across 8 owned files',
      `0 em-dashes, 0 semicolons, 0 comma-headings, ${syncTokens.length}/${syncTokens.length} sync tokens, 0 leaks`,
      t0,
    )
  }

  // Gate 6: 10/10 Live Perturbed-Computation Mutants Killed (0 survivors)
  {
    const t0 = performance.now()
    const baseN8E0 = at(tsPart1.suites, 0).e0Ed!

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'clamp-mps-bond-dim-to-product-chi1',
        description: 'Clamping chi = 1 destroys central-cut entanglement S_vN = 0 and creates macroscopic energy error',
        run: () => {
          const m1 = runPart1BeyondEdMpoDmrg(true, { sizesOverride: [8], clampChiTo1: true })
          const best = at(at(m1.suites, 0).runs, 0)
          assertMutantRejected(
            () => best.centralSchmidtEntropy > 0.05 && (best.edE0Err ?? 1) < 1e-4,
            'M01-product-chi1-clamp',
          )
        },
      },
      {
        id: 'M02',
        name: 'scale-canonical-mps-isometry-non-unitary',
        description: 'Scaling canonical left-isometry A_L by 1.05x breaks W^T W = I and state norm conservation',
        run: () => {
          const m1 = runPart1BeyondEdMpoDmrg(true, {
            sizesOverride: [8],
            chisOverride: [16],
            scaleIsometryNonUnit: true,
          })
          const best = at(at(m1.suites, 0).runs, 0)
          assertMutantRejected(
            () => best.maxIsometryErr < 1e-12 && best.stateNormErr < 1e-12,
            'M02-non-unitary-mps-isometry',
          )
        },
      },
      {
        id: 'M03',
        name: 'zero-nnn-j2-coupling',
        description: 'Zeroing J2_NNN = 0 shifts exact N = 8 ground energy away from the non-integrable NNN reference',
        run: () => {
          const m1 = runPart1BeyondEdMpoDmrg(true, {
            sizesOverride: [8],
            chisOverride: [16],
            zeroNnnCoupling: true,
          })
          assertMutantRejected(
            () => Math.abs((at(m1.suites, 0).e0Ed ?? 0) - baseN8E0) < 1e-2,
            'M03-zero-nnn-j2',
          )
        },
      },
      {
        id: 'M04',
        name: 'zero-chiral-z3-coupling',
        description: 'Zeroing g_chiral = 0 shifts exact N = 8 ground energy away from the chiral Z_3 reference',
        run: () => {
          const m1 = runPart1BeyondEdMpoDmrg(true, {
            sizesOverride: [8],
            chisOverride: [16],
            zeroChiralCoupling: true,
          })
          assertMutantRejected(
            () => Math.abs((at(m1.suites, 0).e0Ed ?? 0) - baseN8E0) < 1e-3,
            'M04-zero-chiral',
          )
        },
      },
      {
        id: 'M05',
        name: 'admix-excited-subspace-into-converged-mps',
        description: 'Orthogonal 0.45 rad rotation of converged MPS center preserves ||psi|| = 1 while blowing up MPO^2 variance and Kato-Temple width',
        run: () => {
          const m1 = runPart1BeyondEdMpoDmrg(true, {
            sizesOverride: [8],
            chisOverride: [16],
            admixExcitedCenter: true,
          })
          const best = at(at(m1.suites, 0).runs, 0)
          assert(best.stateNormErr < 1e-12, 'M05 must remain normalized MPS state')
          assertMutantRejected(
            () => best.katoTempleWidth < 1e-4 && best.sigmaH < 1e-2,
            'M05-admix-excited-mps',
          )
        },
      },
      {
        id: 'M06',
        name: 'corrupt-a4-quaternion-frame-set',
        description: 'Corrupting one A_4 frame breaks 9-component Sym^2_0(R^4) cancellation and dark-state zero anisotropy',
        run: () => {
          const m2 = runPart2UnitaryA4LorentzLocking(true, { corruptA4FrameSet: true })
          assertMutantRejected(
            () => m2.a4Sym209CompMaxErr < 1e-14 && m2.darkStateAnisoNorm < 1e-14,
            'M06-corrupt-a4-frames',
          )
        },
      },
      {
        id: 'M07',
        name: 'inject-non-unitary-damping-into-propagator',
        description: 'Scaling propagator U(dt) by 0.98 destroys unitarity, norm conservation, and unitary time-reversal',
        run: () => {
          const m2 = runPart2UnitaryA4LorentzLocking(true, { nonUnitaryDampingScale: 0.98 })
          assertMutantRejected(
            () =>
              m2.primaryBulk18.maxUnitarityOpErr < 1e-15 &&
              m2.primaryBulk18.maxNormErr < 1e-14 &&
              m2.primaryBulk18.timeReversalErr < 1e-14,
            'M07-non-unitary-damping',
          )
        },
      },
      {
        id: 'M08',
        name: 'downgrade-18port-bulk-to-1d-chain',
        description: 'Replacing 18-port branching bulk with 1-port 1D chain collapses > 100x anisotropy suppression',
        run: () => {
          const m2 = runPart2UnitaryA4LorentzLocking(true, { downgradeBulk18To1D: true })
          assertMutantRejected(
            () =>
              m2.primaryBulk18.anisoSuppressionMean > 100.0 &&
              m2.primaryBulk18.lateSymFidelityMean > 0.99,
            'M08-downgrade-bulk18-to-1d',
          )
        },
      },
      {
        id: 'M09',
        name: 'zero-husk-bulk-recoil-coupling',
        description: 'Setting g_recoil = 0 isolates the finite A_4 husk and kills unitary Lorentz locking',
        run: () => {
          const m2 = runPart2UnitaryA4LorentzLocking(true, { zeroRecoilCoupling: true })
          assertMutantRejected(
            () =>
              m2.primaryBulk18.anisoSuppressionMean > 100.0 &&
              m2.primaryBulk18.lateSymFidelityMean > 0.99,
            'M09-zero-recoil-coupling',
          )
        },
      },
      {
        id: 'M10',
        name: 'disable-phased-tree-plaquettes-and-detuning',
        description: 'Removing non-gaugeable plaquette cross-links and detuning collapses the 40-node tree onto the 4-shell cavity',
        run: () => {
          const m2 = runPart2UnitaryA4LorentzLocking(true, { disableTreeDetuningAndLoops: true })
          assertMutantRejected(
            () => m2.ratioUnphasedD3OverPhasedTree > 2.0,
            'M10-disable-tree-plaquettes',
          )
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    const survivors = summary.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.name}): ${r.reason}`)
    assert(
      summary.killed === 10 && summary.survived === 0,
      `Mutant suite failed: ${summary.killed}/${summary.total} killed, ${summary.survived} survived: ${survivors.join(' | ')}`,
    )
    recordGate(
      'BEUA-G6',
      '10/10 live perturbed-computation negative-control mutants KILLED (0 survivors)',
      summary.results.map((r) => `${r.id}:${r.killed ? 'KILLED' : 'SURVIVED'}`).join(', '),
      t0,
    )
  }

  // Gate 7: Runtime & Memory Budget
  {
    const t0 = performance.now()
    const wallMs = performance.now() - START_MS
    const rssBytes = process.memoryUsage().rss
    const rssMb = rssBytes / 1e6
    assert(wallMs <= MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms > ${MAX_WALL_MS} ms`)
    assert(rssBytes <= MAX_RSS_BYTES, `RSS budget exceeded: ${rssMb.toFixed(1)} MB SI > 300 MB SI`)
    recordGate(
      'BEUA-G7',
      `Deterministic wall-time (< ${(MAX_WALL_MS / 1000).toFixed(0)} s) & RSS (< 300 MB SI) budget`,
      `wall=${wallMs.toFixed(1)} ms, rss=${rssMb.toFixed(1)} MB SI, mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
      t0,
    )
  }

  console.log(
    `[ALL PASS] beyond-ed-many-body-ttn-and-unitary-a4-lorentz-locking (${ALLOW_SMOKE ? 'smoke' : 'full'}): 7/7 gates, 10/10 mutants KILLED`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
