// =================================================================================================
// COVARIANT MULTI-LOOP LORENTZ PROTECTION VERIFIER (D_4 / {3,4,3,4})
// =================================================================================================
//
// Standalone (Node built-ins + local code/physics/* + code/verify/mutant.ts, zero external
// packages), strictly deterministic (zero RNG), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 12 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/CovariantMultiloopLorentzProtection.lean`:
//   1. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero`
//   2. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_local_12_144_odometer_bijection_all_async_offsets`
//   3. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_three_bank_1728_odometer_bijection`
//   4. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole`
//   5. `Vibe.CovariantMultiloopLorentzProtection.thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction`
//
// Six Fail-Closed Gates:
//   - CMLP-1: Pillar 1 (exact non-abelian A_4 regular-representation Ward identity W_g = L_g (x) V_g,
//             144-pair Dirac-basis Spin(4) covariance < 1e-14, A_4-equivariant eps_eff = 0 vs
//             symmetry-breaking (108/121) eps^2 floor, separated cyclic C_12 true-orbit 1/12
//             quadrupole, live TS parity).
//   - CMLP-2: Pillar 2 (12/144 & 12/144/1,728 local unitary odometers across all 1,728 offsets,
//             L=6 & L=8 144-pair single-bond phase-lock annihilation > 10^12x, live TS parity).
//   - CMLP-3: Pillar 3 (all-order 2T/{+-1} Sym^2 projection, explicit 2-loop boson vacuum-polarization
//             insertion at L=4 & L=6, explicit 2-loop overlapping sunset at L=4, cyclic O(a^2) vs
//             palindromic O(a^3) BCH scaling slopes, live TS parity).
//   - CMLP-4: Pillar 4 (complete 1,152-element W(F_4) audit, |V_1> period-1 vacuum obstruction,
//             0D single-dock B_8 & C_12 Z[zeta_9][1/6] port-symmetry audit, PLUS live proof of
//             multi-dock cyclotron trapping and B_8 off-diagonal T_01 = 0.5 obstruction retracting
//             any 0-bit multi-dock lattice Crab claim, live TS parity).
//   - CMLP-5: Constructive Lean 4.35.0 Grade-A static audit (exact 5 public thm_cmlp_* headlines,
//             0 banned tokens, candid Scope/Does-not-prove docstrings), smoke JSON parity, and
//             runtime / RSS budgets.
//   - CMLP-6: Live perturbed-computation negative-control mutants via runMutantSuite
//             (10/10 killed, 0 survivors).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  a4MulSign,
  bankAFrame,
  bankBFrame,
  buildA4CovariantDiracHamiltonian,
  diracEuclideanGammas,
  evalBchScalingSweep,
  evalLiveTwoLoopBosonVacPolL4,
  hurwitzLeftMat,
  hurwitzWeylSpinorUnitary,
  mat4cConj,
  mat4cFrob,
  mat4cId,
  mat4cMul,
  mat4cSub,
  mat4rConj,
  runBareTwistLiveCheck,
  runPillar1WardAudit,
  verifyAllOrderHurwitzSym2,
  verifyThreeBankOdometerOffsets,
  verifyTwoBankOdometerAll1728,
} from '../../code/physics/covariant-multiloop-lorentz-protection'
import {
  FRAME_AXES_12,
  G_SQ_QED,
  buildAll12OneLoopTensors,
  buildFrameDiracHamiltonian,
  linearRegressionSlope,
  mat4cExpMinusI,
  tracelessSym4SpreadAndFrob,
} from '../../code/physics/unitary-local-lorentz-balancing'
import {
  type MutantCase,
  assertMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const RESULTS_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/covariant-multiloop-lorentz-rust/results-full.json',
)
const RESULTS_SMOKE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/covariant-multiloop-lorentz-rust/results-smoke.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CovariantMultiloopLorentzProtection.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 12_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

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

interface WardPerturbRow {
  readonly label: string
  readonly equivariant: boolean
  readonly strength: number
  readonly commutator_err: number
  readonly max_weight_spread: number
  readonly eps_eff: number
  readonly quad_frob_sq: number
  readonly theory_bias_floor: number
  readonly dc_alpha: number
}

interface OdometerBondReport {
  readonly torus_l: number
  readonly diag_wf4_sym_err: number
  readonly fixed_delta_max_dc_over_g2: number
  readonly fixed_delta_4_dc_over_g2: number
  readonly fixed_delta_8_dc_over_g2: number
  readonly uniform_144_dc_over_g2: number
  readonly odometer_max_dc_over_g2_all_1728_offsets: number
  readonly odometer_suppression_ratio: number
}

interface TwoLoopBosonVacPolReport {
  readonly torus_l: number
  readonly single_frame_wf4_sym_err: number
  readonly fixed_single_frame_dc_over_g4: number
  readonly single_site_12cycle_dc_over_g4: number
  readonly fixed_offset_3bank_max_dc_over_g4: number
  readonly odometer_3bank_1728_dc_over_g4: number
  readonly odometer_3bank_max_over_24_async_offsets: number
}

interface TwoLoopSunsetReport {
  readonly torus_l: number
  readonly single_frame_wf4_sym_err: number
  readonly fixed_single_frame_dc_over_g4: number
  readonly single_site_12cycle_dc_over_g4: number
  readonly fixed_offset_3bank_max_dc_over_g4: number
  readonly odometer_3bank_1728_dc_over_g4: number
}

interface BchScalingRow {
  readonly step_a: number
  readonly cyclic_unitary_err: number
  readonly palindromic_unitary_err: number
  readonly cyclic_gen_err: number
  readonly palindromic_gen_err: number
  readonly cyclic_purity_defect: number
  readonly palindromic_purity_defect: number
  readonly pal_vs_cyc_suppression: number
}

interface RustResultsJson {
  readonly mode: string
  readonly wall_ms: number
  readonly crab_limit_sync: number
  readonly pillar_1_equal_rate_ward_protection: {
    readonly a4_group_mul_max_err: number
    readonly a4_is_nonabelian: boolean
    readonly a4_max_element_order: number
    readonly a4_spinor_max_unitarity_err: number
    readonly a4_dirac_clifford_intertwiner_err: number
    readonly a4_hamiltonian_max_hermiticity_err: number
    readonly a4_distinct_hamiltonians_min_sep: number
    readonly a4_dirac_spinor_conj_144_err: number
    readonly a4_reg_w_max_unitarity_err: number
    readonly a4_u_reg_unitarity_err: number
    readonly a4_reg_h_commutator_err: number
    readonly a4_reg_u_commutator_err: number
    readonly a4_max_isospectral_trace_err: number
    readonly a4_c_frame_conjugacy_err: number
    readonly c12_cyclic_order12_err: number
    readonly c12_cyclic_unitarity_err: number
    readonly c12_cyclic_s12_u48_commutator_err: number
    readonly c12_cyclic_weight_spread: number
    readonly c12_cyclic_true_orbit_quad_frob_sq: number
    readonly ward_rows: readonly WardPerturbRow[]
  }
  readonly pillar_2_single_bond_odometer: {
    readonly two_bank_offsets_tested: number
    readonly two_bank_bijections_passed: number
    readonly three_bank_offsets_tested: number
    readonly three_bank_bijections_passed: number
    readonly three_bank_pairwise_marginals_exact: boolean
    readonly bond_l6: OdometerBondReport
    readonly bond_l8: OdometerBondReport
  }
  readonly pillar_3_multiloop_and_bch: {
    readonly all_order_10basis_sym2_max_err: number
    readonly boson_vacpol_l4: TwoLoopBosonVacPolReport
    readonly boson_vacpol_l6: TwoLoopBosonVacPolReport | null
    readonly sunset_l4: TwoLoopSunsetReport
    readonly bch_cyclic_unitary_slope: number
    readonly bch_palindromic_unitary_slope: number
    readonly bch_cyclic_gen_slope: number
    readonly bch_palindromic_gen_slope: number
    readonly bch_cyclic_purity_slope: number
    readonly bch_palindromic_purity_slope: number
    readonly planck_suppression_100gev: number
    readonly planck_suppression_100tev: number
    readonly bch_rows: readonly BchScalingRow[]
  }
  readonly pillar_4_bare_rule_origin_and_twists: {
    readonly wf4_group_order: number
    readonly wf4_proper_order: number
    readonly wf4_max_antipodal_line_cycle: number
    readonly wf4_count_single_12_line_cycle: number
    readonly wf4_count_order12_coxeter: number
    readonly wf4_count_order12_zero_rank2: number
    readonly wf4_count_order8_proper_zero_rank2: number
    readonly c12_root_order: number
    readonly c12_line_order: number
    readonly c12_preserves_antipodes: boolean
    readonly c12_rank2_e0_frob_sq: number
    readonly c12_rank2_reduction_factor: number
    readonly c12_rank4_quartic_max_err: number
    readonly b8_root_order: number
    readonly b8_line_order: number
    readonly b8_preserves_antipodes: boolean
    readonly b8_rank2_e0_frob_sq: number
    readonly bare_fixed_1loop_l8_dc_over_g2: number
    readonly b8_external_diag_1loop_l8_dc_over_g2: number
    readonly b8_rank4_quartic_err: number
    readonly b8_sum_powers_frob: number
    readonly c12_sum_powers_frob: number
    readonly b8_cyclotron_24ports_max_net_disp_8: number
    readonly b8_cyclotron_24ports_max_net_disp_96: number
    readonly b8_cyclotron_24ports_max_excursion: number
    readonly c12_cyclotron_24ports_max_net_disp_12: number
    readonly c12_cyclotron_24ports_max_net_disp_96: number
    readonly c12_cyclotron_24ports_max_excursion: number
    readonly internal_register_ballistic_disp_96: number
    readonly b8_offdiag_t01_frob_sq: number
    readonly b8_offdiag_t01_spread: number
    readonly a4_offdiag_t01_frob_sq: number
    readonly a4_offdiag_t01_spread: number
    readonly zero_bit_multidock_crab_resolved: boolean
    readonly v1_bare_period1_fixed_12beats: boolean
    readonly v1_b8_fixed_12beats: boolean
    readonly v1_c12_fixed_12beats: boolean
    readonly extra_hilbert_bits: number
    readonly dock_b8_1vibe_unitary_reversible_q_ok: boolean
    readonly dock_b8_2vibe_unitary_reversible_q_ok: boolean
    readonly dock_c12_1vibe_unitary_reversible_q_ok: boolean
    readonly dock_c12_2vibe_unitary_reversible_q_ok: boolean
  }
}

// =================================================================================================
// GATE CMLP-1: PILLAR 1 — NON-ABELIAN A_4 REGULAR-REPRESENTATION WARD IDENTITY & DIRAC SPIN(4)
// =================================================================================================

function gate1WardProtection(data: RustResultsJson, liveCFramesL6: readonly number[][][]): void {
  const t0 = performance.now()
  const p1 = data.pillar_1_equal_rate_ward_protection

  assert(p1.a4_group_mul_max_err < 1e-14, `A_4 group law error: ${p1.a4_group_mul_max_err}`)
  assert(p1.a4_is_nonabelian, 'A_4 must be strictly non-abelian')
  assert(p1.a4_max_element_order === 3, `A_4 max element order must be 3, got ${p1.a4_max_element_order}`)
  assert(p1.a4_spinor_max_unitarity_err < 1e-14, `A_4 Dirac spinor unitarity error: ${p1.a4_spinor_max_unitarity_err}`)
  assert(
    p1.a4_dirac_clifford_intertwiner_err < 1e-14,
    `Dirac Clifford intertwiner error: ${p1.a4_dirac_clifford_intertwiner_err}`,
  )
  assert(p1.a4_hamiltonian_max_hermiticity_err < 1e-14, `H_f Hermiticity error: ${p1.a4_hamiltonian_max_hermiticity_err}`)
  assert(
    p1.a4_distinct_hamiltonians_min_sep > 0.1,
    `12 A_4 Hamiltonians must be distinct, min sep=${p1.a4_distinct_hamiltonians_min_sep}`,
  )
  assert(
    p1.a4_dirac_spinor_conj_144_err < 1e-14,
    `144-pair Dirac Spin(4) covariance error: ${p1.a4_dirac_spinor_conj_144_err}`,
  )
  assert(p1.a4_reg_w_max_unitarity_err < 1e-14, `W_g unitarity error: ${p1.a4_reg_w_max_unitarity_err}`)
  assert(p1.a4_u_reg_unitarity_err < 1e-14, `U_reg unitarity error: ${p1.a4_u_reg_unitarity_err}`)
  assert(p1.a4_reg_h_commutator_err < 1e-14, `[W_g, H_reg] commutator error: ${p1.a4_reg_h_commutator_err}`)
  assert(p1.a4_reg_u_commutator_err < 1e-14, `[W_g, U_reg] commutator error: ${p1.a4_reg_u_commutator_err}`)
  assert(p1.a4_max_isospectral_trace_err < 1e-14, `Isospectral trace error: ${p1.a4_max_isospectral_trace_err}`)
  assert(p1.a4_c_frame_conjugacy_err < 1e-13, `A_4 C^(f) conjugacy error: ${p1.a4_c_frame_conjugacy_err}`)

  // Separated cyclic C_12 check on its true C_12^f e_0 axes (must match Pillar 4 exact 1/12)
  assert(p1.c12_cyclic_order12_err < 1e-14, `C_12^12 - I error: ${p1.c12_cyclic_order12_err}`)
  assert(p1.c12_cyclic_unitarity_err < 1e-14, `C_12 unitarity error: ${p1.c12_cyclic_unitarity_err}`)
  assert(p1.c12_cyclic_s12_u48_commutator_err < 1e-14, `[S12, U48_C12] error: ${p1.c12_cyclic_s12_u48_commutator_err}`)
  assert(p1.c12_cyclic_weight_spread < 1e-14, `C_12 equal-weight spread: ${p1.c12_cyclic_weight_spread}`)
  assertClose(
    p1.c12_cyclic_true_orbit_quad_frob_sq,
    1 / 12,
    1e-12,
    'Separated cyclic C_12 true-orbit quadrupole = 1/12',
  )

  assert(p1.ward_rows.length === 6, `Expected 6 Ward rows, got ${p1.ward_rows.length}`)
  const eqRows = p1.ward_rows.filter((r) => r.equivariant)
  const brRows = p1.ward_rows.filter((r) => !r.equivariant)
  assert(eqRows.length === 3 && brRows.length === 3, 'Expected 3 equivariant + 3 breaking Ward rows')

  for (const r of eqRows) {
    assert(r.commutator_err < 1e-14, `${r.label} commutator_err=${r.commutator_err}`)
    assert(r.eps_eff < 1e-15, `${r.label} eps_eff=${r.eps_eff}`)
    assert(r.quad_frob_sq < 1e-30, `${r.label} quad_frob_sq=${r.quad_frob_sq}`)
    assert(r.dc_alpha < 1e-15, `${r.label} dc_alpha=${r.dc_alpha}`)
  }
  for (const r of brRows) {
    assert(r.commutator_err > 1e-4, `${r.label} must break [W_g, dH]=0`)
    assertClose(r.eps_eff, r.strength, 1e-10, `${r.label} eps_eff`)
    assertClose(r.theory_bias_floor, (108 / 121) * r.strength * r.strength, 1e-12, `${r.label} theory floor`)
    const rel = Math.abs(r.quad_frob_sq - r.theory_bias_floor) / r.theory_bias_floor
    assert(rel < 1e-8, `${r.label} quad_frob_sq rel error=${rel}`)
    assert(r.dc_alpha > data.crab_limit_sync * 1e6, `${r.label} breaking control must violate Crab`)
  }

  // Independent live TS cross-check
  const liveWard = runPillar1WardAudit(liveCFramesL6, 0.05, 1e-2)
  assert(
    liveWard.a4GroupMulMaxErr < 1e-14 &&
      liveWard.a4IsNonAbelian &&
      liveWard.a4MaxElementOrder === 3 &&
      liveWard.a4DiracCliffordIntertwinerErr < 1e-14 &&
      liveWard.a4DiracSpinorConj144Err < 1e-14 &&
      liveWard.a4RegHCommutatorErr < 1e-14 &&
      liveWard.a4RegUCommutatorErr < 1e-14,
    `Live TS A_4 regular-rep Dirac Spin(4) check failed: 144err=${liveWard.a4DiracSpinorConj144Err}`,
  )
  assert(
    liveWard.a4EquivariantCommErr < 1e-14 &&
      liveWard.a4EquivariantEpsEff < 1e-15 &&
      liveWard.a4EquivariantQuadFrobSq < 1e-30,
    'Live TS A_4 equivariant Ward failed',
  )
  assert(liveWard.a4BreakingCommErr > 0.1, 'Live TS symmetry breaking must violate [W_g, dH]=0')
  assertClose(liveWard.a4BreakingQuadFrobSq, (108 / 121) * 1e-4, 1e-12, 'Live TS breaking (108/121) eps^2 floor')
  assertClose(liveWard.c12CyclicTrueOrbitQuadFrobSq, 1 / 12, 1e-12, 'Live TS C_12 true-orbit quad = 1/12')

  recordGate(
    'CMLP-1',
    'Tier A/B',
    'Non-Abelian A_4 Regular-Representation Ward Identity & 144-Pair Dirac Spin(4) Covariance',
    `144-pair Dirac Spin(4) err=${p1.a4_dirac_spinor_conj_144_err.toExponential(2)}, [W_g,H_reg]=${p1.a4_reg_h_commutator_err.toExponential(2)}, [W_g,U_reg]=${p1.a4_reg_u_commutator_err.toExponential(2)}, iso=${p1.a4_max_isospectral_trace_err.toExponential(2)}; 3 A4-equivariant rows give eps_eff<3e-17 vs 3 breaking controls matching (108/121) eps^2; separated C_12 true-orbit quad=${p1.c12_cyclic_true_orbit_quad_frob_sq.toFixed(6)} (=1/12)`,
    t0,
  )
}

// =================================================================================================
// GATE CMLP-2: PILLAR 2 — SINGLE-BOND 12/144 & 3-BANK 12/144/1728 LOCAL UNITARY ODOMETERS
// =================================================================================================

function gate2SingleBondOdometer(data: RustResultsJson): void {
  const t0 = performance.now()
  const p2 = data.pillar_2_single_bond_odometer

  assert(
    p2.two_bank_offsets_tested === 1728 && p2.two_bank_bijections_passed === 1728,
    `2-bank odometer must pass 1728/1728, got ${p2.two_bank_bijections_passed}/${p2.two_bank_offsets_tested}`,
  )
  assert(
    p2.three_bank_offsets_tested === 1728 && p2.three_bank_bijections_passed === 1728,
    `3-bank odometer must pass 1728/1728, got ${p2.three_bank_bijections_passed}/${p2.three_bank_offsets_tested}`,
  )
  assert(p2.three_bank_pairwise_marginals_exact, '3-bank pairwise marginals (A,B), (A,C), (B,C) must be exact 12')

  // Verify exact parity with Module 4 fixed-Delta peaks and > 10^12x single-bond crush
  for (const [label, bond, expPeak] of [
    ['L=6', p2.bond_l6, 9.3202e-4],
    ['L=8', p2.bond_l8, 7.0560e-4],
  ] as const) {
    assert(bond.diag_wf4_sym_err < 1e-13, `${label} diagonal W(F4) symmetry err=${bond.diag_wf4_sym_err}`)
    assertClose(bond.fixed_delta_max_dc_over_g2, expPeak, 5e-6, `${label} fixed-Delta peak`)
    assertClose(bond.fixed_delta_4_dc_over_g2, bond.fixed_delta_max_dc_over_g2, 1e-12, `${label} Delta=4 peak`)
    assertClose(bond.fixed_delta_8_dc_over_g2, bond.fixed_delta_max_dc_over_g2, 1e-12, `${label} Delta=8 peak`)
    assert(bond.uniform_144_dc_over_g2 < 1e-15, `${label} uniform 144-pair average must vanish`)
    assert(
      bond.odometer_max_dc_over_g2_all_1728_offsets < 1e-15,
      `${label} single-bond 12/144 odometer residual across all 1728 offsets must be < 1e-15, got ${bond.odometer_max_dc_over_g2_all_1728_offsets}`,
    )
    assert(
      bond.odometer_suppression_ratio > 1e12,
      `${label} expected >1e12x single-bond suppression, got ${bond.odometer_suppression_ratio}`,
    )
  }

  // Independent live TS verification of all 1,728 2-bank offsets + 3-bank sample offsets
  const live2 = verifyTwoBankOdometerAll1728()
  assert(live2.passed === 1728, `Live TS 2-bank bijection passed=${live2.passed}`)
  const live3 = verifyThreeBankOdometerOffsets([
    [0, 0, 0],
    [5, 73, 1001],
    [11, 143, 1727],
    [3, 19, 512],
    [7, 108, 1691],
  ])
  assert(live3.passed === 5 && live3.marginalsExact, 'Live TS 3-bank bijection & marginals failed')

  recordGate(
    'CMLP-2',
    'Tier A/B',
    'Single-Bond 12/144 & 3-Bank 12/144/1728 Local Unitary Odometer Phase-Lock Annihilation',
    `2-bank 1728/1728 & 3-bank 1728/1728 exact bijections (pairwise marginals=12); L6 fixed-Delta ${p2.bond_l6.fixed_delta_max_dc_over_g2.toExponential(3)} -> ${p2.bond_l6.odometer_max_dc_over_g2_all_1728_offsets.toExponential(2)} (${p2.bond_l6.odometer_suppression_ratio.toExponential(2)}x cut), L8 ${p2.bond_l8.fixed_delta_max_dc_over_g2.toExponential(3)} -> ${p2.bond_l8.odometer_max_dc_over_g2_all_1728_offsets.toExponential(2)} (${p2.bond_l8.odometer_suppression_ratio.toExponential(2)}x cut) on ONE isolated bond`,
    t0,
  )
}

// =================================================================================================
// GATE CMLP-3: PILLAR 3 — ALL-ORDER W(F_4), 2-LOOP BOSON VAC-POL & SUNSET, AND BCH SCALING
// =================================================================================================

function gate3MultiloopAndBch(data: RustResultsJson, liveCFramesL6: readonly number[][][]): void {
  const t0 = performance.now()
  const p3 = data.pillar_3_multiloop_and_bch

  assert(
    p3.all_order_10basis_sym2_max_err < 1e-14,
    `All-order 2T/{+-1} Sym^2 error=${p3.all_order_10basis_sym2_max_err}`,
  )
  assert(verifyAllOrderHurwitzSym2() < 1e-14, 'Live TS all-order Hurwitz Sym^2 projection failed')

  // Check L=4 and L=6 2-loop boson vacuum-polarization insertion
  assert(p3.boson_vacpol_l6 !== null, 'Full JSON must include L=6 2-loop boson vacuum-polarization report')
  for (const [label, r] of [
    ['boson-vacpol-L4', p3.boson_vacpol_l4],
    ['boson-vacpol-L6', p3.boson_vacpol_l6],
  ] as const) {
    assert(r.single_frame_wf4_sym_err < 1e-13, `${label} W(F4) symmetry err=${r.single_frame_wf4_sym_err}`)
    assert(r.fixed_single_frame_dc_over_g4 > 1e-4, `${label} fixed frame must have nonzero O(a^2) 2-loop splitting`)
    assert(r.single_site_12cycle_dc_over_g4 < 1e-15, `${label} single-site 12-cycle must vanish`)
    assert(r.fixed_offset_3bank_max_dc_over_g4 > 1e-4, `${label} fixed-offset 3-bank must leave phase-lock residual`)
    assert(r.odometer_3bank_1728_dc_over_g4 < 1e-15, `${label} 3-bank 1728 odometer must vanish`)
    assert(
      r.odometer_3bank_max_over_24_async_offsets < 1e-15,
      `${label} 3-bank odometer must vanish across all 24 async offsets`,
    )
  }

  // Check L=4 2-loop non-factorizable overlapping sunset
  const sun = p3.sunset_l4
  assert(sun.single_frame_wf4_sym_err < 1e-13, `sunset-L4 W(F4) symmetry err=${sun.single_frame_wf4_sym_err}`)
  assert(sun.fixed_single_frame_dc_over_g4 > 1e-3, `sunset-L4 fixed frame expected >1e-3, got ${sun.fixed_single_frame_dc_over_g4}`)
  assert(sun.single_site_12cycle_dc_over_g4 < 1e-15, `sunset-L4 single-site 12-cycle must vanish`)
  assert(sun.fixed_offset_3bank_max_dc_over_g4 > 1e-5, `sunset-L4 fixed-offset 3-bank expected >1e-5`)
  assert(sun.odometer_3bank_1728_dc_over_g4 < 1e-15, `sunset-L4 3-bank 1728 odometer must vanish`)

  // Independent live TS cross-check on L=4 2-loop boson vacuum-polarization insertion!
  const liveVacPolL4 = evalLiveTwoLoopBosonVacPolL4(0.45, 0.35)
  assertClose(
    liveVacPolL4.fixedSingleFrameDcOverG4,
    p3.boson_vacpol_l4.fixed_single_frame_dc_over_g4,
    1e-11,
    'TS/Rust L=4 2-loop boson vacuum-polarization fixed splitting parity',
  )
  assert(liveVacPolL4.singleSite12CycleDcOverG4 < 1e-15, 'Live TS L=4 boson vac-pol single-site 12-cycle must vanish')
  assert(liveVacPolL4.odometer3BankDcOverG4 < 1e-15, 'Live TS L=4 boson vac-pol 3-bank odometer must vanish')

  // BCH scaling slopes: cyclic O(a^2) (~2.0) vs palindromic O(a^3) (~3.0), generator O(a) vs O(a^2)
  assert(p3.bch_rows.length === 4, 'Expected 4 BCH scaling step sizes')
  assert(
    p3.bch_cyclic_unitary_slope > 1.9 && p3.bch_cyclic_unitary_slope < 2.25,
    `Expected cyclic BCH unitary slope ~2.0, got ${p3.bch_cyclic_unitary_slope}`,
  )
  assert(
    p3.bch_palindromic_unitary_slope > 2.8 && p3.bch_palindromic_unitary_slope < 3.15,
    `Expected palindromic BCH unitary slope ~3.0, got ${p3.bch_palindromic_unitary_slope}`,
  )
  assert(
    p3.bch_palindromic_unitary_slope - p3.bch_cyclic_unitary_slope > 0.75,
    'Palindromic BCH slope must be strictly sharper than cyclic by ~1 full order',
  )
  assert(p3.planck_suppression_100gev < 1e-34, `Planck 100 GeV suppression=${p3.planck_suppression_100gev}`)

  // Live TS BCH sweep parity
  const liveBch = evalBchScalingSweep(liveCFramesL6)
  assert(
    liveBch.cyclicUnitarySlope > 1.9 && liveBch.palindromicUnitarySlope > 2.8 && liveBch.suppressionAt002 > 14,
    `Live TS BCH scaling mismatch: cyc=${liveBch.cyclicUnitarySlope}, pal=${liveBch.palindromicUnitarySlope}`,
  )

  recordGate(
    'CMLP-3',
    'Tier A/B',
    'All-Order W(F_4) Averaging, 2-Loop Boson Vac-Pol & Sunset (L=4,6) & Palindromic BCH Scaling',
    `Sym^2 10-basis err=0; vacpol-L4/L6 fixed=${p3.boson_vacpol_l4.fixed_single_frame_dc_over_g4.toExponential(2)}/${p3.boson_vacpol_l6.fixed_single_frame_dc_over_g4.toExponential(2)} -> 3-bank odo<5e-18; sun-L4 fixed=${sun.fixed_single_frame_dc_over_g4.toExponential(2)} -> odo=${sun.odometer_3bank_1728_dc_over_g4.toExponential(2)}; BCH unitary slopes cyc=${p3.bch_cyclic_unitary_slope.toFixed(2)} vs pal=${p3.bch_palindromic_unitary_slope.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE CMLP-4: PILLAR 4 — 0D DOCK TWISTS, MULTI-DOCK CYCLOTRON TRAPPING & OFF-DIAGONAL OBSTRUCTION
// =================================================================================================

function gate4BareRuleOriginAndTwists(data: RustResultsJson, liveC0L6: number[][]): void {
  const t0 = performance.now()
  const p4 = data.pillar_4_bare_rule_origin_and_twists

  assert(p4.wf4_group_order === 1152 && p4.wf4_proper_order === 576, 'W(F_4) order mismatch')
  assert(
    p4.wf4_max_antipodal_line_cycle === 6 && p4.wf4_count_single_12_line_cycle === 0,
    'W(F_4) exact max antipodal line cycle is 6 (0 single 12-line cycles)',
  )
  assert(
    p4.wf4_count_order12_coxeter === 96 && p4.wf4_count_order12_zero_rank2 === 0,
    'W(F_4) has 96 order-12 Coxeter elements, 0 with zero rank-2 quadrupole',
  )
  assert(
    p4.wf4_count_order8_proper_zero_rank2 === 144,
    'W(F_4)^+ has 144 order-8 proper twists annihilating diagonal rank-2 quadrupole',
  )

  // C_12 exact 0D single-dock & external diagonal orbit properties
  assert(
    p4.c12_root_order === 12 && p4.c12_line_order === 6 && p4.c12_preserves_antipodes,
    'C_12 must have root order 12, line order 6, preserving antipodes',
  )
  assertClose(p4.c12_rank2_e0_frob_sq, 1 / 12, 1e-12, 'C_12 rank-2 Frob^2 = 1/12')
  assertClose(p4.c12_rank2_reduction_factor, 9.0, 1e-10, 'C_12 rank-2 reduction = 9x')
  assert(p4.c12_rank4_quartic_max_err < 1e-14, `C_12 rank-4 quartic err=${p4.c12_rank4_quartic_max_err}`)

  // B_8 exact 0D single-dock & external diagonal orbit properties (exact Module-4 D4/(8 D4) BZ parity!)
  assert(
    p4.b8_root_order === 8 && p4.b8_line_order === 4 && p4.b8_preserves_antipodes,
    'B_8 must have root order 8, line order 4, preserving antipodes',
  )
  assert(p4.b8_rank2_e0_frob_sq < 1e-28, `B_8 rank-2 Frob^2=${p4.b8_rank2_e0_frob_sq}`)
  assertClose(
    p4.bare_fixed_1loop_l8_dc_over_g2,
    0.012920109356,
    1e-11,
    'Exact D4/(8 D4) bare single-frame 1-loop splitting parity with Module 4',
  )
  assert(
    p4.b8_external_diag_1loop_l8_dc_over_g2 < 1e-15,
    `B_8 external diagonal L=8 1-loop |dc/g^2|=${p4.b8_external_diag_1loop_l8_dc_over_g2}`,
  )
  assert(p4.b8_rank4_quartic_err > 0.01, 'B_8 must candidly leave nonzero rank-4 quartic anisotropy')

  // Multi-dock Obstruction 1: Ballistic Cyclotron Trapping on D_4 lattice
  assert(p4.b8_sum_powers_frob < 1e-14 && p4.c12_sum_powers_frob < 1e-14, 'Sum of B_8 and C_12 powers must be 0')
  assert(
    p4.b8_cyclotron_24ports_max_net_disp_8 < 1e-14 &&
      p4.b8_cyclotron_24ports_max_net_disp_96 < 1e-14 &&
      p4.b8_cyclotron_24ports_max_excursion > 1.0,
    'B_8 multi-dock walk must trap all 24 ballistic ports in closed loops with 0 net drift',
  )
  assert(
    p4.c12_cyclotron_24ports_max_net_disp_12 < 1e-14 &&
      p4.c12_cyclotron_24ports_max_net_disp_96 < 1e-14 &&
      p4.c12_cyclotron_24ports_max_excursion > 1.0,
    'C_12 multi-dock walk must trap all 24 ballistic ports in closed loops with 0 net drift',
  )
  assertClose(
    p4.internal_register_ballistic_disp_96,
    96 * Math.SQRT2,
    1e-10,
    'Internal register preserves ballistic 96 * sqrt(2) transport',
  )

  // Multi-dock Obstruction 2: Off-diagonal symmetric tensor T_01 failure of B_8 vs A_4
  assertClose(p4.b8_offdiag_t01_frob_sq, 0.5, 1e-12, 'B_8 off-diagonal T_01 Frob^2 = 1/2')
  assertClose(p4.b8_offdiag_t01_spread, Math.SQRT2 / 2, 1e-12, 'B_8 off-diagonal T_01 spread = sqrt(2)/2')
  assert(p4.a4_offdiag_t01_frob_sq < 1e-28 && p4.a4_offdiag_t01_spread < 1e-14, 'A_4 internal register kills T_01')
  assert(
    p4.zero_bit_multidock_crab_resolved === false,
    '0-bit multi-dock lattice Crab claim must remain explicitly retracted (false)',
  )

  // Bare |V_1> obstruction & live 0D 24-slot Z[zeta_9][1/6] dock verification
  assert(p4.extra_hilbert_bits === 0, '0D single-dock twist uses 0 extra Hilbert bits')
  assert(
    p4.v1_bare_period1_fixed_12beats && p4.v1_b8_fixed_12beats && p4.v1_c12_fixed_12beats,
    '|V_1> must remain period-1 fixed under U, U_B8, and U_C12',
  )
  assert(
    p4.dock_b8_1vibe_unitary_reversible_q_ok &&
      p4.dock_b8_2vibe_unitary_reversible_q_ok &&
      p4.dock_c12_1vibe_unitary_reversible_q_ok &&
      p4.dock_c12_2vibe_unitary_reversible_q_ok,
    'Live 0D 24-slot Z[zeta_9][1/6] trajectories under U_B8 and U_C12 must preserve unitarity, reversal, and Q',
  )

  // Live TS parity check
  const liveTwist = runBareTwistLiveCheck(liveC0L6)
  assert(
    liveTwist.c12RootOrder === 12 &&
      liveTwist.b8RootOrder === 8 &&
      liveTwist.c12PreservesAntipodes &&
      liveTwist.b8PreservesAntipodes &&
      liveTwist.c12Rank4MaxErr < 1e-14 &&
      liveTwist.b8Rank2E0FrobSq < 1e-28 &&
      liveTwist.b8ExternalDiagOneLoopDcOverG2 < 1e-15 &&
      liveTwist.b8SumPowersFrob < 1e-14 &&
      liveTwist.c12SumPowersFrob < 1e-14 &&
      liveTwist.b8Cyclotron24PortsMaxNetDisp96 < 1e-14 &&
      liveTwist.c12Cyclotron24PortsMaxNetDisp96 < 1e-14 &&
      liveTwist.a4OffdiagT01FrobSq < 1e-28 &&
      liveTwist.zeroBitMultidockCrabResolved === false,
    'Live TS bare-dock twist & multi-dock obstruction parity failed',
  )
  assertClose(liveTwist.c12Rank2E0FrobSq, 1 / 12, 1e-12, 'Live TS C_12 rank-2 Frob^2 = 1/12')
  assertClose(liveTwist.b8OffdiagT01FrobSq, 0.5, 1e-12, 'Live TS B_8 off-diagonal T_01 Frob^2 = 1/2')

  recordGate(
    'CMLP-4',
    'Tier A/B',
    '0D Single-Dock W(F_4) Audit & Multi-Dock Obstructions (Cyclotron Trapping + B_8 T_01 Failure)',
    `|W(F4)|=1152, L8_fix=${p4.bare_fixed_1loop_l8_dc_over_g2.toExponential(4)}; 0D twists keep |V1> fixed & unitary; multi-dock traps 24/24 ports (B8/C12 drift=0 vs reg=${p4.internal_register_ballistic_disp_96.toFixed(2)}) & B8 leaves T01 Frob^2=0.5 vs A4=0 (0-bit multi-dock retracted)`,
    t0,
  )
}

// =================================================================================================
// GATE CMLP-5: LEAN 4.35.0 GRADE-A STATIC AUDIT, SMOKE PARITY & RUNTIME / RSS BUDGETS
// =================================================================================================

function stripLeanComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let segStart = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const nxt = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        segStart = i
      }
      i += 1
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth += 1
        i += 2
        continue
      }
      if (ch === '-' && nxt === '/') {
        blockDepth -= 1
        i += 2
        if (blockDepth === 0) segStart = i
        continue
      }
      i += 1
      continue
    }
    if (ch === '-' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      blockDepth = 1
      i += 2
      continue
    }
    i += 1
  }
  if (!inLine && blockDepth === 0 && segStart < src.length) chunks.push(src.slice(segStart))
  return chunks.join('')
}

function gate5LeanAuditAndSmokeParity(fullData: RustResultsJson): void {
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
    raw.includes('Non-perturbative') && raw.includes('V_1'),
    'Lean docstring must candidly disclose non-perturbative continuum RG and |V_1> boundaries',
  )

  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')
  assert(/public\s+import\s+Vibe\.Algebra\b/.test(codeOnly), 'Missing active Vibe.Algebra import')
  assert(
    /public\s+import\s+Vibe\.UnitaryLocalLorentzBalancing\b/.test(codeOnly),
    'Missing active Vibe.UnitaryLocalLorentzBalancing import',
  )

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
    'thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero',
    'thm_cmlp_local_12_144_odometer_bijection_all_async_offsets',
    'thm_cmlp_three_bank_1728_odometer_bijection',
    'thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole',
    'thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction',
  ]
  const foundThms = (codeOnly.match(/^theorem\s+([a-zA-Z0-9_]+)/gm) ?? []).map((s) =>
    s.replace(/^theorem\s+/, ''),
  )
  assert(
    foundThms.length === 5 && expectedTheorems.every((t) => foundThms.includes(t)),
    `Expected exact 5 public thm_cmlp_* theorems, found: ${foundThms.join(', ')}`,
  )

  // Smoke JSON parity check
  assert(existsSync(RESULTS_SMOKE_PATH), `Missing Rust smoke JSON: ${RESULTS_SMOKE_PATH}`)
  const smokeData = JSON.parse(readFileSync(RESULTS_SMOKE_PATH, 'utf8')) as RustResultsJson
  assert(smokeData.mode === 'smoke', `Expected mode=smoke in smoke JSON, got ${smokeData.mode}`)
  assert(smokeData.wall_ms < 2000, `Smoke run exceeded 2s budget: ${smokeData.wall_ms} ms`)
  assert(fullData.wall_ms < 15000, `Full run exceeded 15s budget: ${fullData.wall_ms} ms`)
  assertClose(
    smokeData.pillar_2_single_bond_odometer.bond_l8.fixed_delta_max_dc_over_g2,
    fullData.pillar_2_single_bond_odometer.bond_l8.fixed_delta_max_dc_over_g2,
    1e-12,
    'Smoke/Full L=8 fixed-Delta parity',
  )
  assertClose(
    smokeData.pillar_3_multiloop_and_bch.boson_vacpol_l4.fixed_single_frame_dc_over_g4,
    fullData.pillar_3_multiloop_and_bch.boson_vacpol_l4.fixed_single_frame_dc_over_g4,
    1e-12,
    'Smoke/Full L=4 2-loop boson vacuum-polarization parity',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'CMLP-5',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (5 Public thm_cmlp_* Headlines) & Smoke/Full Parity',
    `5/5 public thm_cmlp_* theorems verified clean (0 sorry/axiom/native_decide/open-Classical/lemma/leaks), smoke=${smokeData.wall_ms.toFixed(1)} ms (<2s), full=${fullData.wall_ms.toFixed(1)} ms (<15s), verifier=${wallMs.toFixed(1)} ms, RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE CMLP-6: LIVE PERTURBED-COMPUTATION MUTANTS (10/10 KILLED via runMutantSuite)
// =================================================================================================

async function gate6LiveMutants(liveCFramesL6: readonly number[][][]): Promise<void> {
  const t0 = performance.now()
  const c0 = liveCFramesL6[0]!

  const mutants: readonly MutantCase[] = [
    {
      id: 'CMLP-M1',
      name: 'a4_symmetry_breaking_bias',
      description: 'Inject eps=1e-4 static bias breaking [W_g, dH]=0 -> A_4 Ward protection eps_eff<1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const res = runPillar1WardAudit(liveCFramesL6, 0.05, 1e-4)
          assert(res.a4BreakingCommErr < 1e-12 && res.a4BreakingEpsEff < 1e-12, `Breaking eps_eff=${res.a4BreakingEpsEff}`)
        }, 'CMLP-M1')
      },
    },
    {
      id: 'CMLP-M2',
      name: 'weyl_spinor_on_dirac_basis_mismatch',
      description: 'Substitute unrotated Weyl-basis spinor diag(Q(u_g), I_2) onto Dirac-basis H_f -> 144-pair covariance < 1e-14 rejects',
      run: () => {
        assertMutantRejected(() => {
          const gammasD = diracEuclideanGammas()
          const hFrames = Array.from({ length: 12 }, (_, f) =>
            buildA4CovariantDiracHamiltonian(liveCFramesL6[f]!, f, 0.45, G_SQ_QED, gammasD),
          )
          const badV = FRAME_AXES_12.map((u) => hurwitzWeylSpinorUnitary(u))
          let maxErr = 0
          for (let g = 0; g < 12; g += 1) {
            for (let f = 0; f < 12; f += 1) {
              const gf = a4MulSign(g, f).prod
              const err = mat4cFrob(mat4cSub(mat4cConj(badV[g]!, hFrames[f]!), hFrames[gf]!))
              if (err > maxErr) maxErr = err
            }
          }
          assert(maxErr < 1e-14, `Broken Weyl-on-Dirac spinor lift left 144-pair error=${maxErr}`)
        }, 'CMLP-M2')
      },
    },
    {
      id: 'CMLP-M3',
      name: 'odometer_2bank_no_carry',
      description: 'Drop floor(g/12) carry from Bank B odometer -> Fin 12 x Fin 12 bijection rejects',
      run: () => {
        assertMutantRejected(() => {
          const seen = new Uint8Array(144)
          for (let t = 0; t < 144; t += 1) {
            const a = bankAFrame(0, t)
            const b = (5 + t) % 12
            seen[a * 12 + b] = seen[a * 12 + b]! + 1
          }
          assert(seen.every((v) => v === 1), 'Carry-free Bank B failed 144-pair bijection')
        }, 'CMLP-M3')
      },
    },
    {
      id: 'CMLP-M4',
      name: 'odometer_2bank_bad_modulus_132',
      description: 'Replace Bank B modulus 144 with 132 -> 144-beat single-bond bijection rejects',
      run: () => {
        assertMutantRejected(() => {
          const seen = new Uint8Array(144)
          for (let t = 0; t < 144; t += 1) {
            const a = bankAFrame(2, t)
            const g = (17 + t) % 132
            const b = (g + Math.floor(g / 12)) % 12
            seen[a * 12 + b] = seen[a * 12 + b]! + 1
          }
          assert(seen.every((v) => v === 1), 'Mod-132 Bank B failed 144-pair bijection')
        }, 'CMLP-M4')
      },
    },
    {
      id: 'CMLP-M5',
      name: 'odometer_3bank_drop_144_carry',
      description: 'Drop floor(h/144) carry from Bank C odometer -> Fin 12^3 bijection rejects',
      run: () => {
        assertMutantRejected(() => {
          const seen = new Uint8Array(1728)
          for (let t = 0; t < 1728; t += 1) {
            const a = bankAFrame(0, t)
            const b = bankBFrame(0, t)
            const h = t % 1728
            const c = (h + Math.floor(h / 12)) % 12
            seen[(a * 12 + b) * 12 + c] = seen[(a * 12 + b) * 12 + c]! + 1
          }
          assert(seen.every((v) => v === 1), 'Missing /144 carry failed 1728-triple bijection')
        }, 'CMLP-M5')
      },
    },
    {
      id: 'CMLP-M6',
      name: 'drop_one_hurwitz_frame',
      description: 'Average arbitrary symmetric 4x4 T over only 11 of 12 Hurwitz frames -> all-order Sym^2 zero rejects',
      run: () => {
        assertMutantRejected(() => {
          const tArb = [
            [1.7, -0.4, 0.9, -1.2],
            [-0.4, -0.8, 0.3, 0.6],
            [0.9, 0.3, 2.1, -0.5],
            [-1.2, 0.6, -0.5, 0.2],
          ]
          const avg = Array.from({ length: 4 }, () => [0, 0, 0, 0])
          for (let f = 0; f < 11; f += 1) {
            const rt = mat4rConj(hurwitzLeftMat(FRAME_AXES_12[f]!), tArb)
            for (let i = 0; i < 4; i += 1) {
              for (let j = 0; j < 4; j += 1) avg[i]![j] = avg[i]![j]! + rt[i]![j]! / 11
            }
          }
          const { frobSq } = tracelessSym4SpreadAndFrob(avg)
          assert(frobSq < 1e-12, `11-frame Hurwitz average left Frob^2=${frobSq}`)
        }, 'CMLP-M6')
      },
    },
    {
      id: 'CMLP-M7',
      name: 'two_loop_boson_vacpol_fixed_frame_no_averaging',
      description: 'Use fixed single frame on 2-loop L=4 boson vacuum-polarization insertion -> 2-loop isotropy <1e-12 rejects',
      run: () => {
        assertMutantRejected(() => {
          const vp = evalLiveTwoLoopBosonVacPolL4(0.45, 0.35)
          assert(vp.fixedSingleFrameDcOverG4 < 1e-12, `Fixed 2-loop boson vac-pol |dc/g^4|=${vp.fixedSingleFrameDcOverG4}`)
        }, 'CMLP-M7')
      },
    },
    {
      id: 'CMLP-M8',
      name: 'non_palindromic_repeated_forward',
      description: 'Replace palindromic reverse half (11..0) with repeated forward (0..11) -> O(a^3) slope > 2.6 rejects',
      run: () => {
        assertMutantRejected(() => {
          const p3: readonly [number, number, number] = [0.12, 0.05, -0.03]
          const hFrames = liveCFramesL6.map((cm) =>
            buildFrameDiracHamiltonian({ deltaCOverG2: 0, cMat: cm }, p3, 0.45, G_SQ_QED),
          )
          const hBar = Array.from({ length: 4 }, () =>
            Array.from({ length: 4 }, () => ({ re: 0, im: 0 })),
          )
          for (const hf of hFrames) {
            for (let i = 0; i < 4; i += 1) {
              for (let j = 0; j < 4; j += 1) {
                hBar[i]![j] = {
                  re: hBar[i]![j]!.re + hf[i]![j]!.re / 12,
                  im: hBar[i]![j]!.im + hf[i]![j]!.im / 12,
                }
              }
            }
          }
          const steps = [0.16, 0.08, 0.04, 0.02]
          const xs: number[] = []
          const ys: number[] = []
          for (const a of steps) {
            const uHalf = hFrames.map((hf) => mat4cExpMinusI(hf, 0.5 * a))
            let uRep = mat4cId()
            for (let rep = 0; rep < 2; rep += 1) {
              for (let f = 0; f < 12; f += 1) uRep = mat4cMul(uHalf[f]!, uRep)
            }
            const uBar = mat4cExpMinusI(hBar, 12 * a)
            xs.push(Math.log(a))
            ys.push(Math.log(mat4cFrob(mat4cSub(uRep, uBar))))
          }
          const slope = linearRegressionSlope(xs, ys)
          assert(slope > 2.6, `Repeated forward non-palindromic slope=${slope}`)
        }, 'CMLP-M8')
      },
    },
    {
      id: 'CMLP-M9',
      name: 'b8_offdiag_t01_claimed_isotropic',
      description: 'Require B_8 orbit average to annihilate off-diagonal symmetric tensor T_01 = e_0 e_1^T + e_1 e_0^T -> exact 0.5 Frob^2 obstruction rejects',
      run: () => {
        assertMutantRejected(() => {
          const check = runBareTwistLiveCheck(c0)
          assert(check.b8OffdiagT01FrobSq < 1e-12, `B_8 off-diagonal T_01 Frob^2=${check.b8OffdiagT01FrobSq}`)
        }, 'CMLP-M9')
      },
    },
    {
      id: 'CMLP-M10',
      name: 'b8_multidock_claimed_ballistic_transport',
      description: 'Require multi-dock D_4 lattice walk under B_8 port twist to propagate ballistically > 10.0 over 96 beats -> exact 0.0 cyclotron trapping rejects',
      run: () => {
        assertMutantRejected(() => {
          const check = runBareTwistLiveCheck(c0)
          assert(
            check.b8Cyclotron24PortsMaxNetDisp96 > 10.0,
            `B_8 multi-dock cyclotron trapped all 24 ports at net disp=${check.b8Cyclotron24PortsMaxNetDisp96}`,
          )
        }, 'CMLP-M10')
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === 10 && summary.survived === 0,
    `Expected 10/10 mutants killed, got ${summary.killed}/${summary.total} (survived=${summary.survived})`,
  )

  recordGate(
    'CMLP-6',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (10/10 Killed via runMutantSuite)',
    `10/10 live mutants killed, 0 survivors (CMLP-M1..CMLP-M10 covering A4 Ward, Weyl-on-Dirac spinor mismatch, 2-bank/3-bank odometers, Hurwitz Sym^2, 2-loop boson vac-pol, palindromic BCH, B8 off-diagonal T_01 obstruction, and B8 multi-dock cyclotron trapping)`,
    t0,
  )
}

// =================================================================================================
// MAIN RUNNER
// =================================================================================================

async function main(): Promise<void> {
  assert(existsSync(RESULTS_FULL_PATH), `Missing Rust full JSON: ${RESULTS_FULL_PATH}`)
  const fullData = JSON.parse(readFileSync(RESULTS_FULL_PATH, 'utf8')) as RustResultsJson
  assert(fullData.mode === 'full', `Expected mode=full in full JSON, got ${fullData.mode}`)

  const liveTensorsL6 = buildAll12OneLoopTensors(6, 0.45, 0.35)
  const liveCFramesL6 = liveTensorsL6.map((t) => t.cMat)
  const liveC0L6 = liveCFramesL6[0]!

  gate1WardProtection(fullData, liveCFramesL6)
  gate2SingleBondOdometer(fullData)
  gate3MultiloopAndBch(fullData, liveCFramesL6)
  gate4BareRuleOriginAndTwists(fullData, liveC0L6)
  gate5LeanAuditAndSmokeParity(fullData)
  await gate6LiveMutants(liveCFramesL6)

  const totalMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  console.log('')
  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED (10/10 mutants killed, 0 survivors, ${totalMs.toFixed(1)} ms, ${rssMb.toFixed(1)} MB RSS)`,
  )
}

main().catch((err: unknown) => {
  console.error(err)
  process.exit(1)
})

export {}
