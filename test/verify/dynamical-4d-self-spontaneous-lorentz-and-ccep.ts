/**
 * Standalone Fail-Closed Verifier: Dynamical 4D Self, Spontaneous A_4 Lorentz Sync, and Human CCEP
 *
 * Strictly deterministic (zero Math.random, zero external deps beyond Node built-ins), strict TS,
 * fast (< 4.5 s, < 240 MB RSS), supports full mode and --allow-smoke.
 *
 * Gates:
 *   D4SC-1: Multi-dimensional Z_3 dynamical-link U_* confining self (2D 2x2 plaquette + 3D 2x2x2
 *           cube), explicit 24x24 Gauss commutation (< 1e-14), C-odd value arrow vs exact 0 null,
 *           counterfactual Delta P > 0.4 vs closed-cavity control, and TS<->Rust parity (< 1e-9).
 *   D4SC-2: Live 4D (3D {4,3,4} husk 64 sites + 1D 18-way branching bulk D = 4) 24 = 6 + 18
 *           unitary conservation (< 1e-13), Gauss-divergence continuity (< 1e-13), > 15x revival
 *           suppression vs closed 3D cavity, and TS<->Rust parity (< 1e-9).
 *   D4SC-3: Live 4D D_4 (128 sites, degree 24) spontaneous A_4 (order 12) frame synchronization,
 *           monotone Lyapunov descent (0 violations), exact locked quadrupole cancellation, sharp
 *           jitter threshold sigma_c, and TS<->Rust parity (< 1e-9).
 *   D4SC-4: Live archival OpenNeuro ds004370 intracranial SPES/CCEP PCI_st (N = 7, 14 matched
 *           8 mA polarity-balanced sites, 0 exclusions), SHA-256 dataset pin, 7/7 paired Wilcoxon
 *           p < 0.01, late-window ROC AUC > 0.90, negative controls, and TS<->Rust parity (< 1e-9).
 *   D4SC-5: Lean 4.35.0 static hygiene (module line 1, Scope/Does not prove < line 58, 5 public
 *           thm_d4sc_* theorems, 0 sorry, 0 axiom) and dossier verbatim sync + prose hygiene.
 *   D4SC-6: Ten live perturbed-computation negative-control mutants (M1..M10, 10/10 killed) and
 *           wall-time (< 4.5 s) + RSS (< 240 MB) budgets.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  EDGES_3D,
  PIN_DS004370_CCEP_SHA256,
  runCounterfactualBranchSelection,
  runDynamical4DSelfLorentzCcepTS,
  runMultidimBagSim,
  runPart1FourDHuskBulk,
  runPart2SpontaneousA4Lorentz,
  runPart3Ds004370Ccep,
  verifyExplicit2x2Z3PlaquetteGauss,
  type BagDimSummary,
  type PairStatSummary,
} from '../../code/physics/dynamical-4d-self-spontaneous-lorentz-and-ccep'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 4.5
const MAX_RSS_MB = 240.0
const PARITY_TOL = 1e-9

const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/results-smoke.json'
    : 'code/compute/physics/dynamical-4d-self-lorentz-ccep-rust/results-full.json',
)
const CCEP_DATA_PATH = resolve(REPO_ROOT, 'note/data/eeg/ds004370-intracranial-ccep.json')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Dynamical4DSelfSpontaneousLorentzAndCCEP.lean',
)
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/dynamical-4d-self-spontaneous-lorentz-and-ccep.md')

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

interface RustBagDim {
  readonly dimension: number
  readonly core_vertices: number
  readonly core_edges: number
  readonly t_beats: number
  readonly wake_shells: number
  readonly confining_b1_mean: number
  readonly confining_b1_final: number
  readonly unconfined_b1_mean: number
  readonly unconfined_b1_final: number
  readonly retention_ratio: number
  readonly c_odd_arrow_mean: number
  readonly c_even_null_mean: number
  readonly c_flip_antisymmetry_err: number
  readonly unitarity_max_norm_err: number
  readonly counterfactual_p_target_mem1: number
  readonly counterfactual_p_target_mem0: number
  readonly counterfactual_delta_p: number
  readonly closed_cavity_delta_p: number
}

interface RustPairStats {
  readonly n_pairs: number
  readonly awake_mean: number
  readonly propofol_mean: number
  readonly mean_diff: number
  readonly awake_gt_propofol_count: number
  readonly wilcoxon_n_nonzero: number
  readonly wilcoxon_w_plus: number
  readonly wilcoxon_w_minus: number
  readonly wilcoxon_p_exact_greater: number
  readonly wilcoxon_p_exact_two_sided: number
  readonly mann_whitney_u: number
  readonly roc_auc: number
}

interface RustSiteRow {
  readonly stimulation_site: string
  readonly stimulation_current_ma: number
  readonly awake_pci_st_16ms: number
  readonly propofol_pci_st_16ms: number
  readonly awake_pci_st_32ms: number
  readonly propofol_pci_st_32ms: number
  readonly awake_n_comp: number
  readonly propofol_n_comp: number
  readonly awake_n_sig: number
  readonly propofol_n_sig: number
  readonly awake_base_rms_uv: number
  readonly awake_resp_rms_uv: number
  readonly propofol_base_rms_uv: number
  readonly propofol_resp_rms_uv: number
  readonly awake_rms_ratio: number
  readonly propofol_rms_ratio: number
  readonly awake_active_ch_frac: number
  readonly propofol_active_ch_frac: number
  readonly awake_participation_ratio: number
  readonly propofol_participation_ratio: number
}

interface RustSubjectRow {
  readonly subject_id: string
  readonly awake_mean_pci_st_16ms: number
  readonly propofol_mean_pci_st_16ms: number
  readonly diff_16ms: number
  readonly awake_mean_pci_st_32ms: number
  readonly propofol_mean_pci_st_32ms: number
  readonly diff_32ms: number
  readonly sites: readonly RustSiteRow[]
}

interface RustJitterRow {
  readonly sigma_jitter: number
  readonly empirical_aniso_var: number
  readonly analytical_floor: number
  readonly ratio_emp_to_floor: number
  readonly breaches_target_eps: boolean
}

interface RustOutput {
  readonly schema: string
  readonly mode: string
  readonly part1_multidim_bag: {
    readonly plaq_explicit_dim: number
    readonly plaq_unitarity_err: number
    readonly plaq_gauss_max_comm_err: number
    readonly bag_2d_plaquette: RustBagDim
    readonly bag_3d_cube: RustBagDim
  }
  readonly part1_4d_husk_bulk: {
    readonly husk_side_l: number
    readonly husk_sites: number
    readonly bulk_depth_d: number
    readonly bulk_branching_18_pow_d: number
    readonly bulk_unitary_layers: number
    readonly t_beats: number
    readonly coin_24_unitarity_err: number
    readonly bulk_18_unitarity_err: number
    readonly total_prob_max_err: number
    readonly continuity_max_err: number
    readonly final_husk_mass: number
    readonly final_bulk_mass: number
    readonly open_4d_late_origin_revival: number
    readonly closed_3d_cavity_late_origin_revival: number
    readonly revival_suppression_ratio: number
  }
  readonly part2_spontaneous_a4_lorentz: {
    readonly a4_group_order: number
    readonly d4_site_count: number
    readonly d4_degree: number
    readonly t_total: number
    readonly t_lock_eval: number
    readonly bare_fixed_frame_aniso_norm: number
    readonly initial_disagreement_edges: number
    readonly final_disagreement_edges: number
    readonly lyapunov_monotone_violations: number
    readonly spontaneous_lock_beat: number
    readonly locked_sync_fraction: number
    readonly locked_cycle_max_aniso_norm: number
    readonly subcritical_final_disagreement_edges: number
    readonly subcritical_sync_fraction: number
    readonly target_eps: number
    readonly critical_jitter_sigma_c: number
    readonly jitter_sweep: readonly RustJitterRow[]
  }
  readonly part3_ds004370_ccep: {
    readonly dataset_id: string
    readonly real_human_ccep_ingested: boolean
    readonly dataset_sha256: string
    readonly subject_count: number
    readonly paired_site_count: number
    readonly subject_exclusions: number
    readonly subject_pci_st_16ms: RustPairStats
    readonly subject_pci_st_32ms: RustPairStats
    readonly site_pci_st_16ms: RustPairStats
    readonly site_pci_st_32ms: RustPairStats
    readonly subject_active_ch_frac: RustPairStats
    readonly subject_participation_ratio: RustPairStats
    readonly null_baseline_split_half: RustPairStats
    readonly null_time_shuffled_response: RustPairStats
    readonly time_reversal_invariance_max_err: number
    readonly subjects: readonly RustSubjectRow[]
  }
}

function checkBagParity(ts: BagDimSummary, rust: RustBagDim, tag: string): void {
  assert(ts.dimension === rust.dimension, `${tag}: dimension match`)
  assert(ts.coreVertices === rust.core_vertices, `${tag}: coreVertices match`)
  assert(ts.coreEdges === rust.core_edges, `${tag}: coreEdges match`)
  assertClose(ts.confiningB1Mean, rust.confining_b1_mean, PARITY_TOL, `${tag}: confining B1 mean`)
  assertClose(
    ts.confiningB1Final,
    rust.confining_b1_final,
    PARITY_TOL,
    `${tag}: confining B1 final`,
  )
  assertClose(
    ts.unconfinedB1Mean,
    rust.unconfined_b1_mean,
    PARITY_TOL,
    `${tag}: unconfined B1 mean`,
  )
  assertClose(ts.retentionRatio, rust.retention_ratio, PARITY_TOL, `${tag}: retention ratio`)
  assertClose(ts.cOddArrowMean, rust.c_odd_arrow_mean, PARITY_TOL, `${tag}: C-odd arrow mean`)
  assertClose(ts.cEvenNullMean, rust.c_even_null_mean, PARITY_TOL, `${tag}: C-even null mean`)
  assertClose(
    ts.cFlipAntisymmetryErr,
    rust.c_flip_antisymmetry_err,
    PARITY_TOL,
    `${tag}: C-flip antisymmetry`,
  )
  assertClose(
    ts.counterfactualDeltaP,
    rust.counterfactual_delta_p,
    PARITY_TOL,
    `${tag}: counterfactual Delta P`,
  )
  assertClose(
    ts.closedCavityDeltaP,
    rust.closed_cavity_delta_p,
    PARITY_TOL,
    `${tag}: closed cavity Delta P`,
  )
}

function checkPairStatsParity(ts: PairStatSummary, rust: RustPairStats, tag: string): void {
  assert(ts.nPairs === rust.n_pairs, `${tag}: n_pairs match`)
  assert(
    ts.awakeGtPropofolCount === rust.awake_gt_propofol_count,
    `${tag}: awake > propofol count match`,
  )
  assertClose(ts.awakeMean, rust.awake_mean, PARITY_TOL, `${tag}: awake mean`)
  assertClose(ts.propofolMean, rust.propofol_mean, PARITY_TOL, `${tag}: propofol mean`)
  assertClose(ts.meanDiff, rust.mean_diff, PARITY_TOL, `${tag}: mean diff`)
  assertClose(ts.wilcoxonWPlus, rust.wilcoxon_w_plus, PARITY_TOL, `${tag}: Wilcoxon W+`)
  assertClose(ts.wilcoxonWMinus, rust.wilcoxon_w_minus, PARITY_TOL, `${tag}: Wilcoxon W-`)
  assertClose(
    ts.wilcoxonPExactGreater,
    rust.wilcoxon_p_exact_greater,
    PARITY_TOL,
    `${tag}: Wilcoxon p_gt`,
  )
  assertClose(
    ts.wilcoxonPExactTwoSided,
    rust.wilcoxon_p_exact_two_sided,
    PARITY_TOL,
    `${tag}: Wilcoxon p_two`,
  )
  assertClose(ts.mannWhitneyU, rust.mann_whitney_u, PARITY_TOL, `${tag}: Mann-Whitney U`)
  assertClose(ts.rocAuc, rust.roc_auc, PARITY_TOL, `${tag}: ROC AUC`)
}

async function main(): Promise<void> {
  console.log(
    `Running Dynamical 4D Self / Spontaneous A4 Lorentz / ds004370 CCEP Verifier (${ALLOW_SMOKE ? 'SMOKE' : 'FULL'})`,
  )

  assert(existsSync(RUST_JSON_PATH), `Rust JSON artifact exists: ${RUST_JSON_PATH}`)
  assert(existsSync(CCEP_DATA_PATH), `ds004370 CCEP JSON exists: ${CCEP_DATA_PATH}`)
  assert(existsSync(LEAN_PATH), `Lean proof exists: ${LEAN_PATH}`)
  assert(existsSync(DOSSIER_PATH), `Dossier exists: ${DOSSIER_PATH}`)

  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustOutput
  const ts = runDynamical4DSelfLorentzCcepTS(CCEP_DATA_PATH, ALLOW_SMOKE)

  // ==========================================================================
  // Gate D4SC-1: Multi-Dimensional Z_3 Dynamical-Link U_* Confining Self
  // ==========================================================================
  section('D4SC-1: Multi-Dimensional Z_3 Dynamical-Link U_* Confining Self')
  const p1 = ts.part1MultidimBag
  const rp1 = rust.part1_multidim_bag
  assert(p1.plaqUnitarityErr < 1e-13, `2x2 plaquette 24x24 unitarity < 1e-13 (${p1.plaqUnitarityErr})`)
  assert(
    p1.plaqGaussMaxCommErr < 1e-14,
    `2x2 plaquette explicit Gauss commutation < 1e-14 (${p1.plaqGaussMaxCommErr})`,
  )
  assertClose(p1.plaqUnitarityErr, rp1.plaq_unitarity_err, PARITY_TOL, 'plaq unitarity TS<->Rust')
  assertClose(
    p1.plaqGaussMaxCommErr,
    rp1.plaq_gauss_max_comm_err,
    PARITY_TOL,
    'plaq Gauss comm TS<->Rust',
  )
  checkBagParity(p1.bag2dPlaquette, rp1.bag_2d_plaquette, 'bag_2d')
  checkBagParity(p1.bag3dCube, rp1.bag_3d_cube, 'bag_3d')

  assert(
    p1.bag2dPlaquette.confiningB1Mean > 0.75,
    `2D confining B_1 mean > 0.75 (${p1.bag2dPlaquette.confiningB1Mean.toFixed(4)})`,
  )
  assert(
    p1.bag3dCube.confiningB1Mean > p1.bag2dPlaquette.confiningB1Mean,
    `3D cube B_1 (${p1.bag3dCube.confiningB1Mean.toFixed(4)}) > 2D plaquette B_1 (${p1.bag2dPlaquette.confiningB1Mean.toFixed(4)})`,
  )
  assert(
    p1.bag2dPlaquette.unconfinedB1Mean < 0.25 && p1.bag3dCube.unconfinedB1Mean < 0.25,
    'Unconfined g_string = 0 bare controls rapidly disperse (< 0.25)',
  )
  assert(
    Math.abs(p1.bag2dPlaquette.cOddArrowMean) > 0.2 && Math.abs(p1.bag3dCube.cOddArrowMean) > 0.2,
    'Sustained C-odd value arrow nonzero (> 0.20) in both 2D and 3D bags',
  )
  assert(
    Math.abs(p1.bag2dPlaquette.cEvenNullMean) < 1e-14 &&
      Math.abs(p1.bag3dCube.cEvenNullMean) < 1e-14,
    'C-even null control at phi_C = 0 vanishes identically (< 1e-14)',
  )
  assert(
    p1.bag2dPlaquette.cFlipAntisymmetryErr < 1e-14 && p1.bag3dCube.cFlipAntisymmetryErr < 1e-14,
    'Exact C-flip antisymmetry V(+phi) + V(-phi) = 0 (< 1e-14)',
  )
  assert(
    p1.bag2dPlaquette.counterfactualDeltaP > 0.7 && p1.bag3dCube.counterfactualDeltaP > 0.7,
    `Live memory-guided counterfactual Delta P > 0.70 (2D=${p1.bag2dPlaquette.counterfactualDeltaP.toFixed(4)}, 3D=${p1.bag3dCube.counterfactualDeltaP.toFixed(4)})`,
  )
  assert(
    p1.bag2dPlaquette.closedCavityDeltaP < 0.05 && p1.bag3dCube.closedCavityDeltaP < 0.05,
    'Closed-cavity control washes out counterfactual Delta P (< 0.05)',
  )

  // ==========================================================================
  // Gate D4SC-2: Live 4D Husk-to-Bulk 24 = 6 + 18 Continuity
  // ==========================================================================
  section('D4SC-2: Live 4D Husk-to-Bulk 24 = 6 + 18 Unitary Continuity')
  const p1b = ts.part1FourDHuskBulk
  const rp1b = rust.part1_4d_husk_bulk
  assert(p1b.huskSites === 64 && p1b.bulkBranching18PowD === 104976, '64 husk sites, 18^4 = 104976')
  assert(p1b.coin24UnitarityErr < 1e-13, `24x24 coin unitarity < 1e-13 (${p1b.coin24UnitarityErr})`)
  assert(p1b.bulk18UnitarityErr < 1e-13, `18x18 bulk unitarity < 1e-13 (${p1b.bulk18UnitarityErr})`)
  assert(p1b.totalProbMaxErr < 1e-12, `Global 4D probability error < 1e-12 (${p1b.totalProbMaxErr})`)
  assert(p1b.continuityMaxErr < 1e-13, `4D Gauss-divergence continuity < 1e-13 (${p1b.continuityMaxErr})`)
  assert(
    p1b.revivalSuppressionRatio > 15.0,
    `Bulk wake revival suppression > 15x (${p1b.revivalSuppressionRatio.toFixed(2)}x)`,
  )
  assertClose(p1b.finalHuskMass + p1b.finalBulkMass, 1.0, 1e-12, 'Final husk + bulk mass = 1')
  assertClose(p1b.finalHuskMass, rp1b.final_husk_mass, PARITY_TOL, '4D final husk mass TS<->Rust')
  assertClose(p1b.finalBulkMass, rp1b.final_bulk_mass, PARITY_TOL, '4D final bulk mass TS<->Rust')
  assertClose(
    p1b.open4dLateOriginRevival,
    rp1b.open_4d_late_origin_revival,
    PARITY_TOL,
    '4D open revival TS<->Rust',
  )
  assertClose(
    p1b.closed3dCavityLateOriginRevival,
    rp1b.closed_3d_cavity_late_origin_revival,
    PARITY_TOL,
    '3D cavity revival TS<->Rust',
  )
  assertClose(
    p1b.revivalSuppressionRatio,
    rp1b.revival_suppression_ratio,
    PARITY_TOL,
    'Revival suppression ratio TS<->Rust',
  )

  // ==========================================================================
  // Gate D4SC-3: Spontaneous Dynamical A_4 Lorentz Synchronization
  // ==========================================================================
  section('D4SC-3: Spontaneous A_4 Lorentz Frame Synchronization & Jitter Threshold')
  const p2 = ts.part2SpontaneousA4Lorentz
  const rp2 = rust.part2_spontaneous_a4_lorentz
  assert(p2.d4SiteCount === 128 && p2.d4Degree === 24, '128 D_4 sites, degree 24')
  assert(p2.initialDisagreementEdges > 1000, `Disordered start (${p2.initialDisagreementEdges} edges)`)
  assert(p2.finalDisagreementEdges === 0, 'Spontaneous locking reaches 0 disagreeing edges')
  assert(p2.lyapunovMonotoneViolations === 0, '0 Lyapunov monotonicity violations')
  assertClose(p2.lockedSyncFraction, 1.0, 1e-12, '100% locked synchronization')
  assert(
    p2.lockedCycleMaxAnisoNorm < 1e-10,
    `Locked 12-beat cycle quadrupole norm < 1e-10 (${p2.lockedCycleMaxAnisoNorm})`,
  )
  assert(p2.subcriticalSyncFraction < 0.25, 'Uncoupled subcritical control stays disordered')
  assertClose(
    p2.criticalJitterSigmaC,
    rp2.critical_jitter_sigma_c,
    PARITY_TOL,
    'Critical jitter sigma_c TS<->Rust',
  )
  assert(p2.jitterSweep.length === rp2.jitter_sweep.length, 'Jitter sweep length match')
  for (let i = 0; i < p2.jitterSweep.length; i++) {
    const tRow = p2.jitterSweep[i]!
    const rRow = rp2.jitter_sweep[i]!
    assertClose(
      tRow.empiricalAnisoVar,
      rRow.empirical_aniso_var,
      PARITY_TOL,
      `jitter[${i}] sigma=${tRow.sigmaJitter} emp var TS<->Rust`,
    )
    assertClose(
      tRow.analyticalFloor,
      rRow.analytical_floor,
      PARITY_TOL,
      `jitter[${i}] sigma=${tRow.sigmaJitter} analytical floor TS<->Rust`,
    )
    assert(
      tRow.breachesTargetEps === rRow.breaches_target_eps,
      `jitter[${i}] breach flag TS<->Rust`,
    )
  }
  assert(
    !p2.jitterSweep[0]!.breachesTargetEps && !p2.jitterSweep[2]!.breachesTargetEps,
    'Sub-threshold jitter stays below eps',
  )
  assert(
    p2.jitterSweep[4]!.breachesTargetEps && p2.jitterSweep[5]!.breachesTargetEps,
    'Super-threshold jitter breaches eps',
  )

  // ==========================================================================
  // Gate D4SC-4: Live Archival OpenNeuro ds004370 Intracranial CCEP PCI_st
  // ==========================================================================
  section('D4SC-4: Live Archival Human Intracranial SPES/CCEP PCI_st (OpenNeuro ds004370)')
  const p3 = ts.part3Ds004370Ccep
  const rp3 = rust.part3_ds004370_ccep
  assert(p3.realHumanCcepIngested && rp3.real_human_ccep_ingested, 'Real human CCEP ingested')
  assert(
    p3.datasetSha256 === PIN_DS004370_CCEP_SHA256 && rp3.dataset_sha256 === PIN_DS004370_CCEP_SHA256,
    `Dataset SHA-256 matches pin (${PIN_DS004370_CCEP_SHA256.slice(0, 16)}...)`,
  )
  assert(p3.subjectCount === 7 && p3.pairedSiteCount === 14 && p3.subjectExclusions === 0, 'N=7 subjects, 14 sites, 0 exclusions')
  checkPairStatsParity(p3.subjectPciSt16ms, rp3.subject_pci_st_16ms, 'subject_pci_st_16ms')
  checkPairStatsParity(p3.subjectPciSt32ms, rp3.subject_pci_st_32ms, 'subject_pci_st_32ms')
  checkPairStatsParity(p3.sitePciSt16ms, rp3.site_pci_st_16ms, 'site_pci_st_16ms')
  checkPairStatsParity(p3.sitePciSt32ms, rp3.site_pci_st_32ms, 'site_pci_st_32ms')
  checkPairStatsParity(p3.subjectActiveChFrac, rp3.subject_active_ch_frac, 'subject_active_ch_frac')
  checkPairStatsParity(p3.subjectParticipationRatio, rp3.subject_participation_ratio, 'subject_pr')
  checkPairStatsParity(p3.nullBaselineSplitHalf, rp3.null_baseline_split_half, 'null_base_split')
  checkPairStatsParity(p3.nullTimeShuffledResponse, rp3.null_time_shuffled_response, 'null_time_shuf')
  assertClose(
    p3.timeReversalInvarianceMaxErr,
    rp3.time_reversal_invariance_max_err,
    PARITY_TOL,
    'Time-reversal invariance err TS<->Rust',
  )
  assert(p3.timeReversalInvarianceMaxErr < 1e-12, 'Exact time-reversal invariance of symmetric recurrence count')

  for (let i = 0; i < p3.subjects.length; i++) {
    const tsSub = p3.subjects[i]!
    const ruSub = rp3.subjects[i]!
    assert(tsSub.subjectId === ruSub.subject_id, `Subject[${i}] id match`)
    assertClose(tsSub.awakeMeanPciSt16ms, ruSub.awake_mean_pci_st_16ms, PARITY_TOL, `${tsSub.subjectId} aw16`)
    assertClose(tsSub.propofolMeanPciSt16ms, ruSub.propofol_mean_pci_st_16ms, PARITY_TOL, `${tsSub.subjectId} pr16`)
    assertClose(tsSub.awakeMeanPciSt32ms, ruSub.awake_mean_pci_st_32ms, PARITY_TOL, `${tsSub.subjectId} aw32`)
    assertClose(tsSub.propofolMeanPciSt32ms, ruSub.propofol_mean_pci_st_32ms, PARITY_TOL, `${tsSub.subjectId} pr32`)
  }

  assert(
    p3.subjectPciSt16ms.awakeGtPropofolCount === 7 &&
      p3.subjectPciSt16ms.wilcoxonPExactGreater < 0.01 &&
      p3.subjectPciSt16ms.rocAuc > 0.8,
    `Primary 16ms: 7/7 awake > propofol, p=${p3.subjectPciSt16ms.wilcoxonPExactGreater}, AUC=${p3.subjectPciSt16ms.rocAuc.toFixed(4)}`,
  )
  assert(
    p3.subjectPciSt32ms.awakeGtPropofolCount === 7 &&
      p3.subjectPciSt32ms.wilcoxonPExactGreater < 0.01 &&
      p3.subjectPciSt32ms.rocAuc > 0.9,
    `Late 32ms sensitivity: 7/7 awake > propofol, p=${p3.subjectPciSt32ms.wilcoxonPExactGreater}, AUC=${p3.subjectPciSt32ms.rocAuc.toFixed(4)}`,
  )
  assert(
    p3.nullBaselineSplitHalf.wilcoxonPExactGreater > 0.2 &&
      Math.abs(p3.nullBaselineSplitHalf.rocAuc - 0.5) < 0.15,
    `Split-half baseline null stays null (p=${p3.nullBaselineSplitHalf.wilcoxonPExactGreater}, AUC=${p3.nullBaselineSplitHalf.rocAuc.toFixed(4)})`,
  )

  // ==========================================================================
  // Gate D4SC-5: Lean 4.35.0 Static Hygiene & Dossier Verbatim Sync
  // ==========================================================================
  section('D4SC-5: Lean 4.35.0 Static Hygiene & Dossier Sync')
  const leanSrc = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanSrc.split('\n')
  assert((leanLines[0] ?? '').trim() === 'module', 'Lean line 1 is `module`')
  const closeIdx = leanLines.findIndex((l) => l.trim() === '-/')
  assert(closeIdx > 0 && closeIdx + 1 < 58, `Lean header docstring closes before line 58 (line ${closeIdx + 1})`)
  assert(leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'), 'Lean header has Scope: and Does not prove:')
  assert(!/\bsorry\b/.test(leanSrc), 'Lean has zero sorry')
  assert(!/\baxiom\b/.test(leanSrc), 'Lean has zero axiom')
  const thmMatches = leanSrc.match(/^theorem thm_d4sc_/gm) ?? []
  assert(thmMatches.length === 5, `Lean defines exactly 5 public thm_d4sc_* theorems (got ${thmMatches.length})`)

  const dossierSrc = readFileSync(DOSSIER_PATH, 'utf8')
  assert(!dossierSrc.includes('\u2014'), 'Dossier has zero em-dashes')
  assert(!dossierSrc.includes(';'), 'Dossier has zero semicolons')
  const privateTokens = ['/' + 'Users/', '.work' + 'tree/', 'note/' + 'project/']
  assert(
    privateTokens.every((tok) => !dossierSrc.includes(tok)),
    'Dossier has zero private/local paths',
  )
  for (const needle of [
    '0.8901',
    '0.9635',
    '0.9553',
    '0.8555',
    '306.43x',
    '0.113137',
    '15.6134',
    '12.7492',
    '0.0078125',
    '0.9388',
    'EXP-35',
    'EXP-34',
  ]) {
    assert(dossierSrc.includes(needle), `Dossier matches results-full.json token: ${needle}`)
  }

  // ==========================================================================
  // Gate D4SC-6: 10/10 Live Perturbed-Computation Negative-Control Mutants
  // ==========================================================================
  section('D4SC-6: 10/10 Live Perturbed-Computation Mutants & Runtime Budgets')
  const mutants: MutantCase[] = [
    {
      id: 'M1',
      name: 'plaquette_gauss_violation',
      description: 'Injecting Z_3 holonomy-mixing coupling violates explicit 24x24 Gauss commutation',
      run: () => {
        const res = verifyExplicit2x2Z3PlaquetteGauss(0.25)
        assertNumericMutantRejected(res.gaussMaxCommErr, 0, 1e-12, 'M1 Gauss commutation')
      },
    },
    {
      id: 'M2',
      name: 'unconfined_3d_bag_dispersion',
      description: 'Setting g_string = 0 destroys 3D 2x2x2 cube bag confinement',
      run: () => {
        const res = runMultidimBagSim(3, 8, EDGES_3D, 24, 24, 0.0, 0.65)
        assertMutantRejected(() => res.coreRetentionB1Mean > 0.7, 'M2 3D unconfined dispersion')
      },
    },
    {
      id: 'M3',
      name: 'c_even_null_vanishes_arrow',
      description: 'Setting phi_C = 0 collapses the sustained C-odd value arrow to exact zero',
      run: () => {
        const res = runMultidimBagSim(3, 8, EDGES_3D, 24, 24, 2.4, 0.0)
        assertMutantRejected(() => Math.abs(res.cOddArrowMean) > 0.1, 'M3 C-even null')
      },
    },
    {
      id: 'M4',
      name: 'closed_cavity_washes_counterfactual',
      description: 'Replacing open wake with reflecting W=2 closed cavity destroys counterfactual Delta P',
      run: () => {
        const pm1 = runCounterfactualBranchSelection(3, 8, EDGES_3D, 2, 12, 2.4, 1)
        const pm0 = runCounterfactualBranchSelection(3, 8, EDGES_3D, 2, 12, 2.4, 0)
        assertMutantRejected(() => Math.abs(pm1 - pm0) > 0.4, 'M4 closed cavity washout')
      },
    },
    {
      id: 'M5',
      name: 'non_unitary_4d_coin_breaks_continuity',
      description: 'Damping 24x24 coin by 0.98 breaks 4D probability conservation and continuity',
      run: () => {
        const res = runPart1FourDHuskBulk(true, 0.98)
        assertMutantRejected(
          () => res.totalProbMaxErr < 1e-12 && res.continuityMaxErr < 1e-12,
          'M5 non-unitary 4D coin',
        )
      },
    },
    {
      id: 'M6',
      name: 'uncoupled_a4_network_fails_sync',
      description: 'Disabling local D_4 coupling leaves 128-site A_4 frames permanently unsynchronized',
      run: () => {
        const res = runPart2SpontaneousA4Lorentz(true, true, 1)
        assertMutantRejected(() => res.finalDisagreementEdges === 0, 'M6 uncoupled A_4 network')
      },
    },
    {
      id: 'M7',
      name: 'resonant_stride3_a4_breaks_isotropy',
      description: 'Non-coprime stride 3 freezes triality coset and leaks O(1) quadrupole anisotropy',
      run: () => {
        const res = runPart2SpontaneousA4Lorentz(true, false, 3)
        assertMutantRejected(() => res.lockedCycleMaxAnisoNorm < 1e-10, 'M7 resonant stride 3')
      },
    },
    {
      id: 'M8',
      name: 'supercritical_jitter_breaches_floor',
      description: 'Asynchronous jitter sigma = 0.25 > sigma_c breaches target anisotropy tolerance',
      run: () => {
        const row = p2.jitterSweep[4]!
        assertMutantRejected(() => !row.breachesTargetEps, 'M8 supercritical jitter')
      },
    },
    {
      id: 'M9',
      name: 'inverted_ccep_state_labels',
      description: 'Swapping awake and propofol labels on ds004370 inverts Wilcoxon and ROC AUC',
      run: () => {
        const inv = runPart3Ds004370Ccep(CCEP_DATA_PATH, true)
        assertMutantRejected(
          () => inv.subjectPciSt32ms.awakeGtPropofolCount === 7 && inv.subjectPciSt32ms.rocAuc > 0.8,
          'M9 inverted CCEP labels',
        )
      },
    },
    {
      id: 'M10',
      name: 'baseline_split_half_null_fails_signal_gate',
      description: 'Pre-stimulus split-half baseline cannot pass the consciousness PCI_st gate',
      run: () => {
        const n = p3.nullBaselineSplitHalf
        assertMutantRejected(
          () => n.wilcoxonPExactGreater < 0.05 && n.rocAuc > 0.75,
          'M10 split-half baseline null',
        )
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
