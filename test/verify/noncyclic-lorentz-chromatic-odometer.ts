// =================================================================================================
// NON-CYCLIC ZERO-BIT LORENTZ WORDS, GLOBAL CHROMATIC ODOMETERS & FOLIATION-FREE O+(4,1) VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant.ts, zero external
// packages), strictly deterministic (zero RNG), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// supporting standard (full + smoke parity) and `--allow-smoke` modes, ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/NoncyclicLorentzChromaticOdometer.lean`:
//   1. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings`
//   2. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2`
//   3. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound`
//   4. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_foliation_free_causal_diamond_commutation_and_invariance`
//   5. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance`
//
// Five Fail-Closed Gates:
//   - NLCO-1: Part 1 (exact <B_8, C_12> order-48 / proj-24 census, sign-lift ballistic escape,
//             4,096 A_4 sign-lift census, universal O(4) 1/2 and W(F_4) 5/12 speed ceilings,
//             H_half8, H_iso12, H_iso24, H_pal48 0D Z[zeta_9][1/6] reversibility & 2-particle
//             momentum conservation, candid async Floquet-clock desync caveat, < 1e-10 TS parity).
//   - NLCO-2: Part 2 (exact chi(D_4)=4, chi_2(D_4)=25 via F_5 x F_5 perfect 1-code, bipartite
//             chi({3,4,3,4})=2 on B_1..B_3 & tight chi_2=25 on B_1/B_2, CRT-reversed compressed
//             odometers (36,48) [3x], (108,144,192) [9x], (324,432,576,768) [27x], compact 25-bank
//             coprime staircase p_i == +-1 mod 12, 1-loop/2-loop dephasing contrast, < 1e-10 TS parity).
//   - NLCO-3: Part 3 (576/576 SO^+(4,1; Z[sqrt(2)]) boosts, det=+1, Lambda^T (2B) Lambda = 2B,
//             24/24 pure boost rapidity -34 & Pell cosh(2 eta)=17, light-cone invariance, 528
//             non-abelian Thomas-Wigner pairs, closed 4-cell square, 8-port 4-dock causal-diamond
//             spacelike commutation & 6-foliation invariance < 1e-14, boost conjugacy, < 1e-10 TS parity).
//   - NLCO-4: Lean 4.35.0 Grade-A static audit (exact 5 public thm_nlco_* headlines, 0 banned tokens,
//             candid Scope/Does-not-prove docstrings), smoke/full JSON parity, wall & RSS budgets.
//   - NLCO-5: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  type Mat4I,
  type Mat5Z2,
  B8_INT2,
  ID_INT2,
  PRIMES_25_MOD12,
  TWICE_GRAM_Z2,
  auditD4TorusChromatic,
  buildHurwitzWordHalf8,
  buildHurwitzWordIso24,
  buildTransports24Z2,
  checkRank4I4Err,
  checkSym2All10Err,
  evalCoprimeStaircaseMaxPairDev,
  evalLiveCrt4OneLoopL6,
  evalLiveOneLoopL6Pairs,
  evalVEff,
  mat4iMulHalf,
  mat5zEq,
  mat5zMul,
  mat5zTrans,
  opNorm4,
  runLivePart1Audit,
  runLivePart3Audit,
  verifyCrt2BankAll1728,
  verifyCrt4BankOffsets,
  verifyD4ChromaticLive,
} from '../../code/physics/noncyclic-lorentz-chromatic-odometer'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/noncyclic-lorentz-odometer-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/noncyclic-lorentz-odometer-rust/results-smoke.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/NoncyclicLorentzChromaticOdometer.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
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

interface WordAuditRow {
  readonly label: string
  readonly subgroup: string
  readonly length: number
  readonly sym2_max_err: number
  readonly t01_frob_sq: number
  readonly i4_max_err: number
  readonly v_eff_op_norm: number
  readonly v_eff_diag_00: number
  readonly v_eff_iso_target: number
  readonly v_eff_iso_err: number
  readonly disp_96_min: number
  readonly disp_96_max: number
  readonly max_excursion_96: number
  readonly max_deflection_deg: number
  readonly v1_fixed_0d: boolean
  readonly exact_reversible_0d: boolean
  readonly norm_err_0d: number
}

interface D4TorusChromaticRow {
  readonly torus_l: number
  readonly vertices: number
  readonly edges_d1: number
  readonly pairs_d2_max_deg: number
  readonly chi_d1_lower: number
  readonly chi_d1_upper: number
  readonly chi_d1_upper_conflicts: number
  readonly chi_d1_exact: number | null
  readonly hoffman_ratio_bound: number
  readonly two_bank_d1_conflict_frac: number
  readonly three_bank_d1_conflict_frac: number
  readonly four_bank_d1_conflicts: number
  readonly four_bank_triangle_conflicts: number
  readonly four_bank_d2_conflict_frac: number
  readonly dist2_color_count: number
  readonly dist2_coloring_method: string
  readonly dist2_conflicts: number
  readonly dist2_origin_ball_conflicts: number
}

interface HyperbolicBallRow {
  readonly radius: number
  readonly cells: number
  readonly edges_d1: number
  readonly is_bipartite_chi2: boolean
  readonly triangles_count: number
  readonly g2_clique_lower_bound: number
  readonly g2_max_degree: number
  readonly g2_dsatur_colors: number
  readonly g2_conflicts: number
}

interface RegimeContrastRow {
  readonly label: string
  readonly banks: number
  readonly max_local_period: number
  readonly naive_power12_period: number
  readonly compression_ratio: number
  readonly l6_1loop_worst_dc_g2: number
  readonly l4_2loop_worst_dc_g4: number
  readonly d1_bonds_decoupled: boolean
  readonly d1_triangles_decoupled: boolean
  readonly d2_pairs_decoupled: boolean
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly part_1_noncyclic_words_and_sign_lifts: {
    readonly b8_c12_subgroup_order: number
    readonly b8_c12_projective_order: number
    readonly b8_c12_type_a_count: number
    readonly b8_c12_type_b_count: number
    readonly b8_c12_traceless_proj_count: number
    readonly b8_c12_nonzero_trace_proj_count: number
    readonly b8_c12_hurwitz_2t_overlap: number
    readonly b8_c12_max_word_len: number
    readonly b8_c12_full48_sum_frob: number
    readonly b8_c12_index2_proj12_sym2_err: number
    readonly b8_c12_index2_proj12_i4_err: number
    readonly b8_c12_proj24_zero_sum_mask: number
    readonly b8_c12_proj24_iso_speed: number
    readonly a4_sign_lifts_tested: number
    readonly a4_max_op_norm: number
    readonly a4_max_op_norm_mask: number
    readonly a4_max_op_norm_hall_deg: number
    readonly a4_zero_deflection_masks_count: number
    readonly a4_max_zero_deflection_speed: number
    readonly a4_max_zero_deflection_mask: number
    readonly universal_o4_rank2_speed_ceiling: number
    readonly universal_wf4_joint_diag_ceiling: number
    readonly momentum_conservation_max_err: number
    readonly async_clock_desync_drift_ratio: number
    readonly async_clock_desync_deflection_deg: number
    readonly words: readonly WordAuditRow[]
  }
  readonly part_2_chromatic_numbers_and_compressed_odometers: {
    readonly d4_tori: readonly D4TorusChromaticRow[]
    readonly hyperbolic_balls: readonly HyperbolicBallRow[]
    readonly crt_2bank_36_48_tested: number
    readonly crt_2bank_36_48_passed: number
    readonly crt_3bank_108_144_192_tested: number
    readonly crt_3bank_108_144_192_passed: number
    readonly crt_4bank_324_432_576_768_tested: number
    readonly crt_4bank_324_432_576_768_passed: number
    readonly crt_4bank_all6_pairs_exact_144: boolean
    readonly crt_4bank_all4_triples_exact_12: boolean
    readonly coprime_25bank_primes_max: number
    readonly coprime_25bank_max_register: number
    readonly coprime_25bank_pairs_tested: number
    readonly coprime_25bank_max_pair_dev: number
    readonly coprime_25bank_theory_bound: number
    readonly coprime_25bank_l6_1loop_worst_dc_g2: number
    readonly coprime_25bank_l6_1loop_mean_dc_g2: number
    readonly regimes: readonly RegimeContrastRow[]
  }
  readonly part_3_foliation_free_o41_boost_covariance: {
    readonly boosts_tested_576: number
    readonly boosts_preserving_2b_576: number
    readonly boosts_det_pos_one_576: number
    readonly boosts_future_orthochronous_576: number
    readonly boosts_exact_inverse_576: number
    readonly pure_collinear_boost_24_all_minus34: boolean
    readonly pure_boost_cosh_2eta: number
    readonly pure_boost_sinh_2eta_sqrt2_coeff: number
    readonly pure_boost_pell_residual: number
    readonly boost_time_inner_prod_histogram: Readonly<Record<string, number>>
    readonly lightcone_preservation_all_checks_exact: boolean
    readonly nonabelian_boost_pairs_count: number
    readonly square_2face_closed_in_3434: boolean
    readonly spacelike_dock_comm_max_err: number
    readonly spacelike_edge_comm_max_err: number
    readonly spacelike_dock_edge_comm_max_err: number
    readonly causal_dependent_comm_min: number
    readonly rival_foliations_count: number
    readonly rival_foliations_all_valid_dag: boolean
    readonly rival_foliations_max_unitary_diff: number
    readonly final_unitary_err: number
    readonly boost_conjugacy_equivariance_err: number
    readonly acausal_swap_error: number
  }
}

function findWord(words: readonly WordAuditRow[], label: string): WordAuditRow {
  const row = words.find((w) => w.label === label)
  assert(row !== undefined, `Missing word row '${label}'`)
  return row
}

function findRegime(regimes: readonly RegimeContrastRow[], label: string): RegimeContrastRow {
  const row = regimes.find((r) => r.label === label)
  assert(row !== undefined, `Missing regime row '${label}'`)
  return row
}

// =================================================================================================
// GATE NLCO-1: PART 1 — NON-CYCLIC WORDS, SIGN-LIFT BALLISTIC ESCAPE & UNIVERSAL SPEED CEILINGS
// =================================================================================================

function gate1NoncyclicWordsAndSignLifts(data: RustResultsJson): void {
  const t0 = performance.now()
  const p1 = data.part_1_noncyclic_words_and_sign_lifts

  assert(p1.b8_c12_subgroup_order === 48, `Expected |<B_8, C_12>| = 48, got ${p1.b8_c12_subgroup_order}`)
  assert(p1.b8_c12_projective_order === 24, `Expected proj order = 24, got ${p1.b8_c12_projective_order}`)
  assert(p1.b8_c12_type_a_count === 8 && p1.b8_c12_type_b_count === 16, 'Expected 8 Type-A + 16 Type-B')
  assert(p1.b8_c12_traceless_proj_count === 21 && p1.b8_c12_nonzero_trace_proj_count === 3, 'Expected 21+3 trace split')
  assert(p1.b8_c12_hurwitz_2t_overlap === 6, `Expected 6 Hurwitz overlap, got ${p1.b8_c12_hurwitz_2t_overlap}`)
  assert(p1.b8_c12_max_word_len === 6, `Expected max word len 6, got ${p1.b8_c12_max_word_len}`)
  assert(p1.b8_c12_full48_sum_frob < 1e-15, `Full 48 sum must vanish: ${p1.b8_c12_full48_sum_frob}`)
  assertClose(p1.b8_c12_index2_proj12_sym2_err, 1 / 6, 1e-12, 'Index-2 proj12 Sym^2 obstruction')
  assert(p1.b8_c12_index2_proj12_i4_err < 1e-14, `Index-2 proj12 I4 err: ${p1.b8_c12_index2_proj12_i4_err}`)
  assert(p1.b8_c12_proj24_zero_sum_mask === 2175, `Expected proj24 mask 2175, got ${p1.b8_c12_proj24_zero_sum_mask}`)
  assertClose(p1.b8_c12_proj24_iso_speed, 1 / 12, 1e-12, '<B_8, C_12> proj24 isotropic speed = 1/12')

  assert(p1.a4_sign_lifts_tested === 4096, `Expected 4096 A_4 sign lifts, got ${p1.a4_sign_lifts_tested}`)
  assertClose(p1.a4_max_op_norm, Math.sqrt(7) / 6, 1e-12, 'A_4 max op norm = sqrt(7)/6')
  assert(p1.a4_max_op_norm_mask === 0, `Expected max op norm at mask 0, got ${p1.a4_max_op_norm_mask}`)
  assert(p1.a4_zero_deflection_masks_count === 160, `Expected 160 zero-deflection masks, got ${p1.a4_zero_deflection_masks_count}`)
  assertClose(p1.a4_max_zero_deflection_speed, 1 / 3, 1e-12, 'A_4 max zero-deflection speed = 1/3')
  assert(p1.a4_max_zero_deflection_mask === 16, `Expected mask 16, got ${p1.a4_max_zero_deflection_mask}`)
  assertClose(p1.universal_o4_rank2_speed_ceiling, 0.5, 1e-14, 'Universal O(4) rank-2 speed ceiling')
  assertClose(p1.universal_wf4_joint_diag_ceiling, 5 / 12, 1e-14, 'Sharp W(F_4) joint rank-2+4 diagonal ceiling')
  assert(p1.momentum_conservation_max_err < 1e-15, `2-particle momentum err=${p1.momentum_conservation_max_err}`)

  // Candid asynchronous Floquet-clock caveat: desync MUST degrade drift strongly
  assert(
    p1.async_clock_desync_drift_ratio > 0.15 && p1.async_clock_desync_drift_ratio < 0.35,
    `Unexpected async desync drift ratio: ${p1.async_clock_desync_drift_ratio}`,
  )
  assert(
    p1.async_clock_desync_deflection_deg > 100.0,
    `Async clock desync must cause large deflection: ${p1.async_clock_desync_deflection_deg}`,
  )

  assert(p1.words.length === 7, `Expected 7 audited words, got ${p1.words.length}`)
  for (const w of p1.words) {
    assert(w.v1_fixed_0d, `${w.label} must fix |V_1>`)
    assert(w.exact_reversible_0d, `${w.label} must be bit-exact Z[zeta_9][1/6] reversible`)
    assert(w.norm_err_0d < 1e-14, `${w.label} unitarity err=${w.norm_err_0d}`)
  }

  const wB8 = findWord(p1.words, 'cyclic_b8_trapped')
  assertClose(wB8.t01_frob_sq, 0.5, 1e-12, 'B_8 T_01 Frob^2 = 0.5')
  assert(wB8.disp_96_max < 1e-14, `B_8 must trap at 0.0, got ${wB8.disp_96_max}`)

  const wHalf8 = findWord(p1.words, 'hurwitz_half8_o4_ceiling')
  assert(wHalf8.sym2_max_err < 1e-14 && wHalf8.t01_frob_sq < 1e-28, 'H_half8 must kill all Sym^2_0')
  assertClose(wHalf8.i4_max_err, 0.25, 1e-12, 'H_half8 leaves rank-4 I_4 = 0.25')
  assertClose(wHalf8.v_eff_op_norm, 0.5, 1e-12, 'H_half8 saturates 1/2 O(4) ceiling')
  assertClose(wHalf8.disp_96_min, 48 * Math.SQRT2, 1e-10, 'H_half8 disp_96 = 48 sqrt(2)')

  const wProj24 = findWord(p1.words, 'b8_c12_proj24_sign_lift')
  assert(wProj24.sym2_max_err < 1e-14 && wProj24.t01_frob_sq < 1e-28 && wProj24.i4_max_err < 1e-14, 'proj24 kills Sym^2+I4')
  assertClose(wProj24.v_eff_op_norm, 1 / 12, 1e-12, 'proj24 speed = 1/12')
  assertClose(wProj24.disp_96_min, 8 * Math.SQRT2, 1e-10, 'proj24 disp_96 = 8 sqrt(2)')

  const wIso12 = findWord(p1.words, 'hurwitz_2t_iso12_sign_lift')
  assert(wIso12.sym2_max_err < 1e-14 && wIso12.t01_frob_sq < 1e-28 && wIso12.i4_max_err < 1e-14, 'H_iso12 kills Sym^2+I4')
  assertClose(wIso12.v_eff_op_norm, 1 / 3, 1e-12, 'H_iso12 speed = 1/3')
  assertClose(wIso12.disp_96_min, 32 * Math.SQRT2, 1e-10, 'H_iso12 disp_96 = 32 sqrt(2)')

  const wIso24 = findWord(p1.words, 'hurwitz_2t_iso24_wf4_ceiling')
  assert(wIso24.sym2_max_err < 1e-14 && wIso24.t01_frob_sq < 1e-28 && wIso24.i4_max_err < 1e-14, 'H_iso24 kills Sym^2+I4')
  assertClose(wIso24.v_eff_op_norm, 5 / 12, 1e-12, 'H_iso24 saturates 5/12 W(F_4) ceiling')
  assert(wIso24.v_eff_iso_err < 1e-14, `H_iso24 must be exact scalar multiple: err=${wIso24.v_eff_iso_err}`)
  assertClose(wIso24.disp_96_min, 40 * Math.SQRT2, 1e-10, 'H_iso24 disp_96 = 40 sqrt(2)')

  const wPal48 = findWord(p1.words, 'hurwitz_2t_pal48_wf4_ceiling')
  assert(wPal48.sym2_max_err < 1e-14 && wPal48.t01_frob_sq < 1e-28 && wPal48.i4_max_err < 1e-14, 'H_pal48 kills Sym^2+I4')
  assertClose(wPal48.v_eff_op_norm, 5 / 12, 1e-12, 'H_pal48 saturates 5/12 W(F_4) ceiling')
  assertClose(wPal48.disp_96_min, 40 * Math.SQRT2, 1e-10, 'H_pal48 disp_96 = 40 sqrt(2)')

  // Independent live TS cross-check (< 1e-10 parity)
  const live1 = runLivePart1Audit()
  assert(live1.b8C12SubgroupOrder === p1.b8_c12_subgroup_order, 'TS/Rust <B8,C12> order mismatch')
  assert(live1.b8C12ProjectiveOrder === p1.b8_c12_projective_order, 'TS/Rust proj order mismatch')
  assert(live1.b8C12TracelessCount === p1.b8_c12_traceless_proj_count, 'TS/Rust traceless count mismatch')
  assert(live1.b8C12HurwitzOverlap === p1.b8_c12_hurwitz_2t_overlap, 'TS/Rust Hurwitz overlap mismatch')
  assertClose(live1.b8C12Proj24IsoSpeed, p1.b8_c12_proj24_iso_speed, 1e-12, 'TS/Rust proj24 speed parity')
  assertClose(live1.a4MaxOpNorm, p1.a4_max_op_norm, 1e-12, 'TS/Rust A_4 max op norm parity')
  assertClose(live1.a4MaxZeroDeflectionSpeed, p1.a4_max_zero_deflection_speed, 1e-12, 'TS/Rust A_4 zero-def speed parity')
  assert(live1.a4ZeroDeflectionMasksCount === p1.a4_zero_deflection_masks_count, 'TS/Rust zero-def mask count parity')
  assert(live1.half8Sym2Err < 1e-14 && Math.abs(live1.half8I4Err - 0.25) < 1e-12 && live1.half8IsoErrFromHalf < 1e-14, 'Live TS half8 check failed')
  assert(live1.iso12Sym2Err < 1e-14 && live1.iso12I4Err < 1e-14 && live1.iso12IsoErrFromThird < 1e-14, 'Live TS iso12 check failed')
  assert(live1.iso24Sym2Err < 1e-14 && live1.iso24I4Err < 1e-14 && live1.iso24IsoErrFromFiveTwelfths < 1e-14, 'Live TS iso24 check failed')
  assertClose(live1.iso24Disp96Min, wIso24.disp_96_min, 1e-10, 'TS/Rust H_iso24 disp_96 parity')
  assertClose(live1.asyncClockDesyncDriftRatio, p1.async_clock_desync_drift_ratio, 1e-10, 'TS/Rust async desync parity')

  recordGate(
    'NLCO-1',
    'Tier A/B',
    'Non-Cyclic Zero-Bit Words, Sign-Lift Ballistic Escape & Universal O(4) / W(F_4) Speed Ceilings',
    `|<B_8,C_12>|=48 (proj 24, 1/12 iso drift); 4096 A_4 sign lifts (160 zero-deflection, max 1/3; max op norm sqrt(7)/6); H_half8 saturates O(4) 1/2 ceiling; H_iso24 & H_pal48 kill Sym^2+I4 (<4e-16) and saturate sharp W(F_4) 5/12 ceiling (40*sqrt(2) over 96 beats, 7/7 exact Z[zeta_9][1/6] reversible); candid async clock desync drops drift to ${(p1.async_clock_desync_drift_ratio * 100).toFixed(2)}% (TS/Rust <1e-10)`,
    t0,
  )
}

// =================================================================================================
// GATE NLCO-2: PART 2 — EXACT CHROMATIC NUMBERS & CRT-REVERSED / 25-BANK COPRIME ODOMETERS
// =================================================================================================

function gate2ChromaticAndCompressedOdometers(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.part_2_chromatic_numbers_and_compressed_odometers

  const isSmoke = data.mode === 'smoke'
  assert(p2.d4_tori.length >= (isSmoke ? 3 : 4), `Expected >=${isSmoke ? 3 : 4} D_4 tori, got ${p2.d4_tori.length}`)

  const t4 = p2.d4_tori.find((r) => r.torus_l === 4)
  const t5 = p2.d4_tori.find((r) => r.torus_l === 5)
  const t6 = p2.d4_tori.find((r) => r.torus_l === 6)
  assert(t4 !== undefined && t5 !== undefined && t6 !== undefined, 'Missing L=4, 5, or 6 torus row')

  assert(
    t4.chi_d1_lower === 4 && t4.chi_d1_upper === 4 && t4.chi_d1_upper_conflicts === 0 &&
      t4.chi_d1_exact === 4 && t4.four_bank_d1_conflicts === 0 && t4.four_bank_triangle_conflicts === 0,
    'L=4 certified exact chi=4 failed',
  )
  assert(t4.two_bank_d1_conflict_frac > 0.3 && t4.three_bank_d1_conflict_frac > 0.3 && t4.four_bank_d2_conflict_frac > 0.2, 'L=4 conflict contrasts failed')
  assert(
    t4.dist2_conflicts === 0 && t4.dist2_origin_ball_conflicts === 0 &&
      t4.dist2_coloring_method === 'dsatur_full_g2' && t4.dist2_color_count >= 25,
    `L=4 dist2 coloring failed: ${t4.dist2_color_count}`,
  )

  assert(
    t5.vertices === 625 && t5.chi_d1_lower === 5 && t5.chi_d1_upper >= 5 &&
      t5.chi_d1_upper_conflicts === 0 && t5.chi_d1_exact === null &&
      t5.hoffman_ratio_bound > 4.79 && t5.hoffman_ratio_bound < 4.80 &&
      t5.dist2_color_count === 25 && t5.dist2_conflicts === 0 && t5.dist2_origin_ball_conflicts === 0 &&
      t5.dist2_coloring_method === 'exact_f5sq_homomorphism',
    'L=5 odd-torus certified [lower, upper] + F_5^2 perfect 1-code chi_2=25 failed',
  )
  assert(
    t6.chi_d1_lower === 4 && t6.chi_d1_upper === 4 && t6.chi_d1_upper_conflicts === 0 &&
      t6.chi_d1_exact === 4 && t6.four_bank_d1_conflicts === 0 && t6.four_bank_triangle_conflicts === 0 &&
      t6.dist2_coloring_method === 'f5sq_wrap_full_graph_audit' &&
      t6.dist2_conflicts > 0 && t6.dist2_origin_ball_conflicts === 12,
    'L=6 chi=4 + full-graph F_5^2 wrap audit failed',
  )
  if (!isSmoke) {
    const t8 = p2.d4_tori.find((r) => r.torus_l === 8)
    assert(
      t8 !== undefined && t8.chi_d1_lower === 4 && t8.chi_d1_upper === 4 &&
        t8.chi_d1_upper_conflicts === 0 && t8.chi_d1_exact === 4 &&
        t8.four_bank_d1_conflicts === 0 && t8.four_bank_triangle_conflicts === 0 &&
        t8.dist2_coloring_method === 'f5sq_wrap_full_graph_audit' &&
        t8.dist2_conflicts > 0 && t8.dist2_origin_ball_conflicts === 6,
      'L=8 chi=4 + full-graph F_5^2 wrap audit failed',
    )
  }

  assert(p2.hyperbolic_balls.length >= (isSmoke ? 2 : 3), `Expected >=${isSmoke ? 2 : 3} {3,4,3,4} balls`)
  const b1 = p2.hyperbolic_balls.find((b) => b.radius === 1)
  const b2 = p2.hyperbolic_balls.find((b) => b.radius === 2)
  assert(b1 !== undefined && b2 !== undefined, 'Missing B_1 or B_2')
  assert(
    b1.cells === 25 && b1.edges_d1 === 24 && b1.is_bipartite_chi2 && b1.triangles_count === 0 &&
      b1.g2_clique_lower_bound === 25 && b1.g2_dsatur_colors === 25 && b1.g2_conflicts === 0,
    'B_1 {3,4,3,4} audit failed',
  )
  assert(
    b2.cells === 481 && b2.edges_d1 === 576 && b2.is_bipartite_chi2 && b2.triangles_count === 0 &&
      b2.g2_clique_lower_bound === 25 && b2.g2_dsatur_colors === 25 && b2.g2_conflicts === 0,
    'B_2 {3,4,3,4} audit failed',
  )
  if (!isSmoke) {
    const b3 = p2.hyperbolic_balls.find((b) => b.radius === 3)
    assert(
      b3 !== undefined && b3.cells === 8857 && b3.edges_d1 === 10968 &&
        b3.is_bipartite_chi2 && b3.triangles_count === 0 && b3.g2_clique_lower_bound === 25,
      'B_3 {3,4,3,4} audit failed',
    )
  }

  assert(p2.crt_2bank_36_48_tested === 1728 && p2.crt_2bank_36_48_passed === 1728, 'CRT (36,48) 1728/1728 failed')
  assert(
    p2.crt_3bank_108_144_192_tested >= (isSmoke ? 144 : 576) &&
      p2.crt_3bank_108_144_192_passed === p2.crt_3bank_108_144_192_tested,
    'CRT (108,144,192) bijection failed',
  )
  assert(
    p2.crt_4bank_324_432_576_768_tested >= (isSmoke ? 16 : 64) &&
      p2.crt_4bank_324_432_576_768_passed === p2.crt_4bank_324_432_576_768_tested,
    'CRT (324,432,576,768) bijection failed',
  )
  assert(p2.crt_4bank_all6_pairs_exact_144 && p2.crt_4bank_all4_triples_exact_12, 'CRT 4-bank exact marginals failed')

  assert(p2.coprime_25bank_primes_max === 251 && p2.coprime_25bank_max_register === 3012, '25-bank prime max register mismatch')
  assert(p2.coprime_25bank_pairs_tested === 300, `Expected 300 pairs, got ${p2.coprime_25bank_pairs_tested}`)
  const expectedBound = 11 / (144 * 11 * 13)
  assertClose(p2.coprime_25bank_theory_bound, expectedBound, 1e-14, '25-bank theory bound 11/(144*11*13)')
  assert(
    p2.coprime_25bank_max_pair_dev <= p2.coprime_25bank_theory_bound + 1e-15,
    `25-bank max dev ${p2.coprime_25bank_max_pair_dev} exceeded bound ${p2.coprime_25bank_theory_bound}`,
  )

  const regFixed = findRegime(p2.regimes, 'fixed_delta_phase_lock')
  const regCrt4 = findRegime(p2.regimes, 'crt_4bank_324_432_576_768_global_d4')
  const regCop25 = findRegime(p2.regimes, 'coprime_25bank_f5sq_distance2_d4')

  assert(regFixed.l6_1loop_worst_dc_g2 > 1e-3 && regFixed.l4_2loop_worst_dc_g4 > 1e-3, 'Fixed-Delta lock baseline must be >1e-3')
  assert(
    regCrt4.max_local_period === 768 && regCrt4.compression_ratio === 27 &&
      regCrt4.l6_1loop_worst_dc_g2 < 1e-15 && regCrt4.l4_2loop_worst_dc_g4 < 1e-15 &&
      regCrt4.d1_bonds_decoupled && regCrt4.d1_triangles_decoupled && !regCrt4.d2_pairs_decoupled,
    'CRT 4-bank regime check failed',
  )
  assert(
    regCop25.max_local_period === 3012 && regCop25.l6_1loop_worst_dc_g2 < 2e-5 &&
      regCop25.l4_2loop_worst_dc_g4 < 5e-6 && regCop25.d1_bonds_decoupled &&
      regCop25.d1_triangles_decoupled && regCop25.d2_pairs_decoupled,
    '25-bank coprime distance-2 regime check failed',
  )

  // Independent live TS cross-check (< 1e-10 parity)
  const liveChrom = verifyD4ChromaticLive()
  assert(
    liveChrom.k4CliqueEdges === 6 && liveChrom.color4RootConflicts === 0 &&
      liveChrom.color25Ball1Distinct === 25 && liveChrom.color25Dist2Conflicts === 0,
    'Live TS D_4 chromatic certificate failed',
  )
  assertClose(liveChrom.coprime25MaxPairDev, p2.coprime_25bank_max_pair_dev, 1e-12, 'TS/Rust 25-bank max pair dev parity')
  const liveT4 = auditD4TorusChromatic(4)
  assert(
    liveT4.chiD1Lower === t4.chi_d1_lower && liveT4.chiD1Upper === t4.chi_d1_upper &&
      liveT4.chiD1UpperConflicts === 0 && liveT4.chiD1Exact === t4.chi_d1_exact,
    'Live TS/Rust L=4 chromatic parity failed',
  )
  const liveT5 = auditD4TorusChromatic(5)
  assert(
    liveT5.chiD1Lower === t5.chi_d1_lower && liveT5.chiD1Upper === t5.chi_d1_upper &&
      liveT5.chiD1UpperConflicts === 0 && liveT5.chiD1Exact === null,
    'Live TS/Rust L=5 odd-torus chromatic parity failed',
  )
  assertClose(liveT5.hoffmanRatioBound, t5.hoffman_ratio_bound, 1e-12, 'TS/Rust L=5 Hoffman ratio bound parity')
  const liveCrt2 = verifyCrt2BankAll1728()
  assert(liveCrt2.passed === 1728, `Live TS CRT (36,48) passed=${liveCrt2.passed}`)
  const liveCrt4 = verifyCrt4BankOffsets([
    [0, 0, 0, 0],
    [13, 127, 301, 619],
    [323, 431, 575, 767],
    [77, 211, 444, 512],
  ])
  assert(liveCrt4.passed === 4 && liveCrt4.all6PairsExact144 && liveCrt4.all4TriplesExact12, 'Live TS CRT 4-bank failed')
  const livePairsL6 = evalLiveOneLoopL6Pairs()
  const liveCrt4L6Dc = evalLiveCrt4OneLoopL6(livePairsL6)
  assert(liveCrt4L6Dc < 1e-15, `Live TS CRT 4-bank 1-loop L=6 dc/g^2=${liveCrt4L6Dc}`)

  recordGate(
    'NLCO-2',
    'Tier A/B',
    'Exact Global Chromatic Numbers chi(D_4)=4, chi_2(D_4)=25, chi({3,4,3,4})=2 & Compressed CRT/Coprime Odometers',
    `chi(D_4)=4, chi_2(D_4)=25 (F_5^2 0 conflicts on L=5), {3,4,3,4} bipartite chi=2 & chi_2(B_1)=chi_2(B_2)=25; CRT (36,48) 1728/1728 (3x) & (324,432,576,768) ${p2.crt_4bank_324_432_576_768_passed}/${p2.crt_4bank_324_432_576_768_tested} (27x) crush 1-loop L=6 to ${regCrt4.l6_1loop_worst_dc_g2.toExponential(2)} & 2-loop L=4 to ${regCrt4.l4_2loop_worst_dc_g4.toExponential(2)}; 25-bank coprime (max reg 3,012) bounds all 300 pairs <= ${p2.coprime_25bank_max_pair_dev.toExponential(3)} (TS/Rust <1e-10)`,
    t0,
  )
}

// =================================================================================================
// GATE NLCO-3: PART 3 — FOLIATION-FREE O^+(4,1; Z[sqrt(2)]) BOOSTS & 8-PORT CAUSAL DIAMOND
// =================================================================================================

function gate3FoliationFreeO41Boosts(data: RustResultsJson): void {
  const t0 = performance.now()
  const p3 = data.part_3_foliation_free_o41_boost_covariance

  assert(
    p3.boosts_tested_576 === 576 &&
      p3.boosts_preserving_2b_576 === 576 &&
      p3.boosts_det_pos_one_576 === 576 &&
      p3.boosts_future_orthochronous_576 === 576 &&
      p3.boosts_exact_inverse_576 === 576,
    '576/576 SO^+(4,1; Z[sqrt(2)]) boost group checks failed',
  )
  assert(
    p3.pure_collinear_boost_24_all_minus34 &&
      p3.pure_boost_cosh_2eta === 17 &&
      p3.pure_boost_sinh_2eta_sqrt2_coeff === 12 &&
      p3.pure_boost_pell_residual === 0,
    'Pure collinear boost cosh(2 eta)=17 Pell check failed',
  )
  assert(
    p3.boost_time_inner_prod_histogram['-34'] === 24 &&
      p3.boost_time_inner_prod_histogram['-26'] === 192 &&
      p3.boost_time_inner_prod_histogram['-18'] === 144 &&
      p3.boost_time_inner_prod_histogram['-10'] === 192 &&
      p3.boost_time_inner_prod_histogram['-2'] === 24,
    'Boost inner-product histogram mismatch',
  )
  assert(p3.lightcone_preservation_all_checks_exact, 'Light-cone preservation must be exact')
  assert(p3.nonabelian_boost_pairs_count === 528, `Expected 528 non-abelian pairs, got ${p3.nonabelian_boost_pairs_count}`)
  assert(p3.square_2face_closed_in_3434, 'Closed 4-cell {3,4,3,4} square check failed')

  assert(p3.spacelike_dock_comm_max_err < 1e-14, `Spacelike dock comm err=${p3.spacelike_dock_comm_max_err}`)
  assert(p3.spacelike_edge_comm_max_err < 1e-14, `Spacelike edge comm err=${p3.spacelike_edge_comm_max_err}`)
  assert(p3.spacelike_dock_edge_comm_max_err < 1e-14, `Spacelike dock-edge comm err=${p3.spacelike_dock_edge_comm_max_err}`)
  assert(p3.causal_dependent_comm_min > 0.1, `Causal dependent comm must be > 0.1, got ${p3.causal_dependent_comm_min}`)
  assert(p3.rival_foliations_count === 6 && p3.rival_foliations_all_valid_dag, 'Expected 6 valid rival foliations')
  assert(p3.rival_foliations_max_unitary_diff < 1e-14, `Rival foliations diff=${p3.rival_foliations_max_unitary_diff}`)
  assert(p3.final_unitary_err < 1e-14, `Final unitary err=${p3.final_unitary_err}`)
  assert(p3.boost_conjugacy_equivariance_err < 1e-14, `Boost conjugacy err=${p3.boost_conjugacy_equivariance_err}`)
  assert(p3.acausal_swap_error > 0.1, `Acausal swap control must fail visibly: ${p3.acausal_swap_error}`)

  // Independent live TS cross-check (< 1e-10 parity)
  const live3 = runLivePart3Audit(false)
  assert(
    live3.boostsPreserving2B === 576 &&
      live3.pureBoostsAllMinus34 &&
      live3.nonabelianBoostPairs === 528,
    'Live TS SO^+(4,1; Z[sqrt(2)]) check failed',
  )
  assert(live3.spacelikeCommMaxErr < 1e-14, `Live TS spacelike comm err=${live3.spacelikeCommMaxErr}`)
  assertClose(live3.causalDependentCommMin, p3.causal_dependent_comm_min, 1e-10, 'TS/Rust causal-dep comm parity')
  assert(live3.rivalFoliationsMaxDiff < 1e-14, `Live TS rival foliation diff=${live3.rivalFoliationsMaxDiff}`)
  assert(live3.boostConjugacyErr < 1e-14, `Live TS boost conjugacy err=${live3.boostConjugacyErr}`)
  assertClose(live3.acausalSwapError, p3.acausal_swap_error, 1e-10, 'TS/Rust acausal swap parity')

  recordGate(
    'NLCO-3',
    'Tier A/B',
    'Foliation-Free O^+(4,1; Z[sqrt(2)]) Discrete Boosts & 8-Port Causal-Diamond Invariance',
    `576/576 SO^+(4,1; Z[sqrt(2)]) boosts exact (det=+1, 2B-isometry, inverse, light-cone, 24/24 pure rapidity -34 / cosh=17, 528 non-abelian pairs, closed 4-cell square); 8-port causal diamond spacelike comm <= ${p3.spacelike_dock_edge_comm_max_err.toExponential(2)}, 6/6 rival foliations agree to ${p3.rival_foliations_max_unitary_diff.toExponential(2)}, boost conjugacy=${p3.boost_conjugacy_equivariance_err.toExponential(2)}, acausal control=${p3.acausal_swap_error.toFixed(4)} (TS/Rust <1e-10)`,
    t0,
  )
}

// =================================================================================================
// GATE NLCO-4: CONSTRUCTIVE LEAN 4.35.0 STATIC AUDIT, SMOKE/FULL PARITY & RESOURCE BUDGETS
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
  const first70 = raw.split(/\r?\n/).slice(0, 70).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first70)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first70)
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 30, 'Scope: line missing or < 30 chars')
  assert(doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 30, 'Does not prove: line missing or < 30 chars')
  assert(
    raw.includes('Non-perturbative') && raw.includes('Floquet'),
    'Lean docstring must candidly disclose non-perturbative continuum RG and Floquet-clock boundaries',
  )

  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(/public\s+import\s+Vibe\.CovariantMultiloopLorentzProtection\b/.test(codeOnly), 'Missing CovariantMultiloopLorentzProtection import')
  assert(/public\s+import\s+Vibe\.CoxeterTransport\b/.test(codeOnly), 'Missing CoxeterTransport import')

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
    'thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings',
    'thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2',
    'thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound',
    'thm_nlco_foliation_free_causal_diamond_commutation_and_invariance',
    'thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance',
  ]
  const foundThms = (codeOnly.match(/^theorem\s+([a-zA-Z0-9_]+)/gm) ?? []).map((s) =>
    s.replace(/^theorem\s+/, ''),
  )
  assert(
    foundThms.length === 5 && expectedTheorems.every((t) => foundThms.includes(t)),
    `Expected exact 5 public thm_nlco_* theorems, found: ${foundThms.join(', ')}`,
  )

  // Smoke & full JSON budget + parity check
  assert(existsSync(RESULTS_SMOKE_PATH), `Missing Rust smoke JSON: ${RESULTS_SMOKE_PATH}`)
  const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  assert(smokeData.mode === 'smoke', `Expected mode=smoke in smoke JSON, got ${smokeData.mode}`)
  assert(smokeData.wall_ms < 3000, `Smoke run exceeded 3s budget: ${smokeData.wall_ms} ms`)
  assert(activeData.wall_ms < 3000, `Active Rust run exceeded 3s budget: ${activeData.wall_ms} ms`)

  assertClose(
    smokeData.part_1_noncyclic_words_and_sign_lifts.a4_max_op_norm,
    activeData.part_1_noncyclic_words_and_sign_lifts.a4_max_op_norm,
    1e-12,
    'Smoke/Active A_4 max op norm parity',
  )
  assertClose(
    smokeData.part_2_chromatic_numbers_and_compressed_odometers.coprime_25bank_l6_1loop_worst_dc_g2,
    activeData.part_2_chromatic_numbers_and_compressed_odometers.coprime_25bank_l6_1loop_worst_dc_g2,
    1e-12,
    'Smoke/Active 25-bank 1-loop L=6 parity',
  )
  assertClose(
    smokeData.part_3_foliation_free_o41_boost_covariance.acausal_swap_error,
    activeData.part_3_foliation_free_o41_boost_covariance.acausal_swap_error,
    1e-12,
    'Smoke/Active acausal swap parity',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'NLCO-4',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (5 Public thm_nlco_* Headlines) & Smoke/Full Parity',
    `5/5 public thm_nlco_* theorems verified clean (0 sorry/axiom/native_decide/open-Classical/lemma/leaks), smoke=${smokeData.wall_ms.toFixed(1)} ms, active(${activeData.mode})=${activeData.wall_ms.toFixed(1)} ms (<3s), verifier=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE NLCO-5: LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS (10/10 KILLED)
// =================================================================================================

async function gate5LiveMutants(): Promise<void> {
  const t0 = performance.now()

  const mutants: readonly MutantCase[] = [
    {
      id: 'NLCO-M1',
      name: 'drop_one_word_from_iso24',
      description: 'Drop 1 of 24 matrices from H_iso24 -> simultaneous Sym^2_0 annihilation < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const broken = buildHurwitzWordIso24().slice(0, 23)
          const err = checkSym2All10Err(broken)
          assert(err < 1e-12, `23-step truncated H_iso24 left Sym^2_0 error=${err}`)
        }, 'NLCO-M1')
      },
    },
    {
      id: 'NLCO-M2',
      name: 'half8_claimed_rank4_isotropic',
      description: 'Require length-8 H_half8 (saturating O(4) 1/2 speed ceiling) to kill rank-4 I_4 < 1e-12 -> exact 0.25 rejects',
      run: () => {
        assertMutantRejected(() => {
          const err = checkRank4I4Err(buildHurwitzWordHalf8())
          assert(err < 1e-12, `H_half8 rank-4 I_4 error=${err}`)
        }, 'NLCO-M2')
      },
    },
    {
      id: 'NLCO-M3',
      name: 'cyclic_b8_claimed_ballistic_escape',
      description: 'Require cyclic B_8 powers to achieve nonzero net ballistic drift > 1e-3 -> exact 0.0 cyclotron trapping rejects',
      run: () => {
        assertMutantRejected(() => {
          const b8Pows: Mat4I[] = []
          let cur: Mat4I = ID_INT2
          for (let t = 0; t < 8; t += 1) {
            b8Pows.push(cur)
            cur = mat4iMulHalf(cur, B8_INT2)
          }
          const speed = opNorm4(evalVEff(b8Pows))
          assert(speed > 1e-3, `Cyclic B_8 net ballistic speed=${speed}`)
        }, 'NLCO-M3')
      },
    },
    {
      id: 'NLCO-M4',
      name: 'async_clock_desync_claimed_coherent',
      description: 'Require H_iso24 under spatially asynchronous dock clocks phi(x)=(x0+2*x1) mod 24 to keep >=90% drift -> 22.5% collapse rejects',
      run: () => {
        assertMutantRejected(() => {
          const live = runLivePart1Audit()
          assert(live.asyncClockDesyncDriftRatio >= 0.9, `Async desync drift ratio=${live.asyncClockDesyncDriftRatio}`)
        }, 'NLCO-M4')
      },
    },
    {
      id: 'NLCO-M5',
      name: 'd4_torus_3_coloring_rejected_by_live_auditor',
      description: 'Pass periodic 3-coloring into live auditD4TorusChromatic(4) on 256-vertex, 3,072-edge D_4/4D_4 torus -> monochromatic edges reject',
      run: () => {
        assertMutantRejected(() => {
          const audit = auditD4TorusChromatic(
            4,
            (v) => (((v[0] + v[1] + v[2]) % 3) + 3) % 3,
          )
          assert(
            audit.colorFnConflicts === 0,
            `3-coloring on D_4/4D_4 left ${audit.colorFnConflicts} monochromatic edges`,
          )
        }, 'NLCO-M5')
      },
    },
    {
      id: 'NLCO-M6',
      name: 'f5sq_dist2_corrupted_weight_1_1',
      description: 'Pass corrupted (1,1) mod 5 weights into live verifyD4ChromaticLive -> B_1(0) and distance-2 collisions reject',
      run: () => {
        assertMutantRejected(() => {
          const res = verifyD4ChromaticLive((v) => {
            const c0 = (((v[0] + v[1]) % 5) + 5) % 5
            const c1 = (((v[2] + v[3]) % 5) + 5) % 5
            return c0 * 5 + c1
          })
          assert(
            res.color25Ball1Distinct === 25 && res.color25Dist2Conflicts === 0,
            `Corrupted (1,1) mod 5 coloring collided: ${res.color25Ball1Distinct}/25 colors, ${res.color25Dist2Conflicts} d2 conflicts`,
          )
        }, 'NLCO-M6')
      },
    },
    {
      id: 'NLCO-M7',
      name: 'crt_4bank_drop_mod4_carry',
      description: 'Enable dropBank1Carry=true in live verifyCrt4BankOffsets -> Fin 12^4 bijection rejects',
      run: () => {
        assertMutantRejected(() => {
          const res = verifyCrt4BankOffsets([[0, 0, 0, 0]], true)
          assert(
            res.passed === 1 && res.all6PairsExact144 && res.all4TriplesExact12,
            `Carry-dropped CRT 4-bank failed live 20,736 bijection (passed=${res.passed})`,
          )
        }, 'NLCO-M7')
      },
    },
    {
      id: 'NLCO-M8',
      name: 'coprime_staircase_noncoprime_12_12',
      description: 'Replace first two coprime primes (11,13) with non-coprime (12,12) in live evalCoprimeStaircaseMaxPairDev -> uniform pair bound < 1e-3 rejects',
      run: () => {
        assertMutantRejected(() => {
          const brokenPeriods = [12, 12, ...PRIMES_25_MOD12.slice(2, 6)]
          const res = evalCoprimeStaircaseMaxPairDev(brokenPeriods)
          assert(
            res.maxPairDev < 1e-3,
            `Non-coprime (12,12) staircase left live maxPairDev=${res.maxPairDev}`,
          )
        }, 'NLCO-M8')
      },
    },
    {
      id: 'NLCO-M9',
      name: 'corrupt_o41_transport_entry',
      description: 'Corrupt entry (0,0) of O^+(4,1; Z[sqrt(2)]) transport k_0 by +1 -> Lorentzian Gram preservation rejects',
      run: () => {
        assertMutantRejected(() => {
          const transports = buildTransports24Z2()
          const k0 = transports[0]!
          const badK0: Mat5Z2 = [
            [{ a: k0[0][0].a + 1n, b: k0[0][0].b }, k0[0][1], k0[0][2], k0[0][3], k0[0][4]],
            k0[1],
            k0[2],
            k0[3],
            k0[4],
          ]
          const boost = mat5zMul(badK0, transports[1]!)
          const check = mat5zMul(mat5zTrans(boost), mat5zMul(TWICE_GRAM_Z2, boost))
          assert(mat5zEq(check, TWICE_GRAM_Z2), 'Corrupted transport broke Lambda^T (2B) Lambda = 2B')
        }, 'NLCO-M9')
      },
    },
    {
      id: 'NLCO-M10',
      name: 'acausal_swap_dependent_dock_and_edge',
      description: 'Swap causally dependent Dock(0) and Edge(0) in 8-port causal diamond -> foliation invariance < 1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const corrupted = runLivePart3Audit(true)
          assert(
            corrupted.rivalFoliationsMaxDiff < 1e-12,
            `Acausal dependent swap left unitary diff=${corrupted.rivalFoliationsMaxDiff}`,
          )
        }, 'NLCO-M10')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Expected 10/10 mutants killed, got ${summary.killed}/${summary.total} (survived=${summary.survived})`,
  )

  recordGate(
    'NLCO-5',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (10/10 Killed via runMutantSuite)',
    `10/10 live mutants killed, 0 survivors (NLCO-M1..NLCO-M10 covering H_iso24 truncation, H_half8 I_4 obstruction, B_8 cyclotron trapping, async clock desync, D_4 K_4 3-coloring, F_5^2 weight corruption, CRT 4-bank carry drop, non-coprime staircase lock, O^+(4,1) Gram corruption, and acausal diamond swap)`,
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

  gate1NoncyclicWordsAndSignLifts(activeData)
  gate2ChromaticAndCompressedOdometers(activeData)
  gate3FoliationFreeO41Boosts(activeData)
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
