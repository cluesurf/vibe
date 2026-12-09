/**
 * Standalone Fail-Closed Verifier: Congruence qLDPC Towers, Zero-Leakage Cloud QPU OpenQASM 3.0
 * Submission Package, Preregistered $0 Open-Data EEG/ECoG Unity Pipeline, and Public Launch Gates
 *
 * Strictly deterministic (zero Math.random, zero external deps beyond Node built-ins), strict TS,
 * fast (< 5 s, < 256 MB RSS), supports full mode and --allow-smoke.
 *
 * Gates:
 *   CQPE-1: Live 4D congruence-cover tower (5 non-abelian rungs + abelian wt-4 control),
 *           genuine dual cocycles L_X in ker(H_Z) \ rowSpan(H_X) with exact full k x k pairing,
 *           SL(2, Z) principal congruence trace sharpness tower (p = 3..19), and single-shot
 *           multi-round (R = 1, 2, 4, 8) decoding + exact TS<->Rust parity (< 1e-9).
 *   CQPE-2: Live 4^n OpenQASM 3.0 zero-leakage gate unitary audits + broken x3_broken rejection,
 *           exact 4/15 and 44/135 bare leakage fractions, 6-qubit Petz vs Clifford mimicry
 *           control, [[11,1,5]]_3 Golay suppression, Hoeffding shot budgets, dollar-cap
 *           guardrails, and exact TS<->Rust parity (< 1e-9).
 *   CQPE-3: Live preregistered EEG/ECoG Ledoit-Wolf + Cholesky SSA/CMI + exhaustive laminar
 *           non-crossing + Gaussian Wiener/Petz fidelity + 4-state sedation phantom + synthetic
 *           callosotomy margin lift + 3 negative controls + exact TS<->Rust parity (< 1e-9).
 *   CQPE-4: Public launch prerequisites audit: note/rust-audit-receipts.md, view/index.html
 *           (all 9 playground hrefs exist on disk, 0 CDN URLs, 0 Math.random, 0 private paths,
 *           prominent github.com/cluesurf/vibe link), and note/congruence-qldpc-qpu-and-eeg-prereg.md.
 *   CQPE-5: Static Lean 4.35.0 hygiene audit of CongruenceQLDPCQPUAndEEGPrereg.lean (line 1 module,
 *           Scope + Does not prove in first 60 lines, exactly 5 public theorems thm_cqpe_*,
 *           0 banned tactics/constructs) and wall-time / RSS budgets.
 *   CQPE-6: Ten live perturbed-computation negative-control mutants (M1..M10, 10/10 killed).
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditEegCovariance,
  buildCyclicGroup,
  buildNeuralCovariance,
  buildProduct4DCode,
  buildS3Sl2F2,
  eval4DSingleShot,
  eval6QubitPetzVsCliffordMimicry,
  evalArithmeticCongruenceTraceTower,
  evalCallosotomyAblation,
  evalEegNegativeControls,
  evalPageTrendTest,
  evalQpuSubmissionBudgets,
  evalQutritGateAudits,
  ledoitWolfShrinkage,
  runFullPipelineTS,
  synthesizeDeterministicEpochs,
} from '../../code/physics/congruence-qldpc-qpu-and-eeg-prereg'

const HERE = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(HERE, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const T0_GLOBAL = performance.now()
const MAX_WALL_SEC = 5.0
const MAX_RSS_MB = 256.0
const PARITY_TOL = 1e-9

const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/congruence-qldpc-qpu-rust/results-smoke.json'
    : 'code/compute/physics/congruence-qldpc-qpu-rust/results-full.json',
)
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CongruenceQLDPCQPUAndEEGPrereg.lean')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/congruence-qldpc-qpu-and-eeg-prereg.md')
const RUST_RECEIPTS_PATH = resolve(REPO_ROOT, 'note/rust-audit-receipts.md')
const VIEW_INDEX_PATH = resolve(REPO_ROOT, 'view/index.html')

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

interface RustResultsJson {
  readonly schema: string
  readonly mode: string
  readonly part1_qldpc_congruence_tower: {
    readonly base_chi: number
    readonly rate_floor_exact: number
    readonly tower_rungs: readonly {
      readonly name: string
      readonly is_non_abelian: boolean
      readonly involution_count: number
      readonly cover_degree: number
      readonly chi: number
      readonly n: number
      readonly k: number
      readonly rate: number
      readonly hx_max_wt: number
      readonly hz_max_wt: number
      readonly mx_max_wt: number
      readonly mz_max_wt: number
      readonly z_chain_defects: readonly [number, number, number]
      readonly gf3_chain_defects: readonly [number, number, number]
      readonly hx_lz_defects: number
      readonly hz_lx_defects: number
      readonly primal_vs_dual_hz_lz_nonzero: number
      readonly symplectic_pairing_rank: number
      readonly symplectic_identity_defects: number
      readonly dz_kunneth_exact: number
      readonly dx_kunneth_exact: number
      readonly commutator_wt4_trap: boolean
    }[]
    readonly arithmetic_trace_tower: readonly {
      readonly p: number
      readonly psl2_index: number
      readonly gamma_min_det: number
      readonly gamma_min_trace: number
      readonly abs_trace_lower_bound: number
      readonly geodesic_systole_lower: number
      readonly log_index_ratio: number
      readonly words_checked: number
      readonly all_words_satisfy_bound: boolean
    }[]
    readonly zero_noise_control_fail_rate: number
    readonly single_shot_multi_round: readonly {
      readonly code_name: string
      readonly rounds: number
      readonly trials: number
      readonly logical_fail_rate: number
      readonly mean_residual_syndrome_wt: number
      readonly meta_violations_after_repair: number
    }[]
    readonly epistemic_boundaries: {
      readonly logarithmic_congruence_systole_proved: boolean
      readonly finite_tower_dual_cocycle_symplectic_rank_proved: boolean
      readonly asymptotic_polynomial_distance_conjecture_proved: boolean
      readonly infinite_volume_4d_threshold_proved: boolean
    }
  }
  readonly part2_cloud_qpu_package: {
    readonly qasm3_gate_library_sha256: string
    readonly gate_unitary_audits: readonly {
      readonly gate: string
      readonly unitarity_err: number
      readonly leakage_amp: number
      readonly subspace_match_err: number
      readonly passed_zero_leakage: boolean
    }[]
    readonly broken_x3_negative_control: {
      readonly gate: string
      readonly leakage_amp: number
      readonly rejected: boolean
    }
    readonly bare_leakage_exact: {
      readonly intra_num: number
      readonly intra_den: number
      readonly intra_rate: number
      readonly inter_nums: readonly [number, number, number, number]
      readonly inter_den: number
      readonly inter_rate: number
    }
    readonly petz_vs_clifford_6qubit: readonly {
      readonly regime: string
      readonly petz_tr_dist: number
      readonly clifford_tr_dist: number
      readonly petz_rec_entropy: number
      readonly clifford_rec_entropy: number
      readonly petz_cancels_control: boolean
    }[]
    readonly golay_11_1_5_distillation: {
      readonly p_in: number
      readonly p_out_leading: number
      readonly suppression_factor: number
    }
    readonly shot_budgets: {
      readonly hoeffding_3sigma_eps002: number
      readonly hoeffding_5sigma_eps002: number
      readonly over_cap_guardrail_rejected: boolean
    }
    readonly backend_budgets: readonly {
      readonly backend: string
      readonly shots: number
      readonly estimated_usd: number
      readonly hard_cap_usd: number
      readonly approved_within_cap: boolean
      readonly break_even_p2q_star: number
    }[]
  }
  readonly part3_eeg_unity_prereg: {
    readonly prereg_spec_sha256: string
    readonly cohorts: readonly string[]
    readonly phantom_epoch_samples: number
    readonly capacity_norm_awake: number
    readonly sedation_states: readonly {
      readonly state: string
      readonly shrinkage_delta: number
      readonly min_cmi_ssa: number
      readonly b_int_whole: number
      readonly e_ext_whole: number
      readonly u_whole: number
      readonly u_left: number
      readonly u_right: number
      readonly autonomous_count: number
      readonly laminar_crossings: number
      readonly no_penalty_crossings: number
      readonly blanket_cmi: number
      readonly wiener_f_root: number
      readonly petz_exp_bound: number
    }[]
    readonly callosotomy_ablation: readonly {
      readonly p_cut: number
      readonly u_whole: number
      readonly hemi_margin_left: number
      readonly hemi_margin_right: number
      readonly macro_margin: number
      readonly laminar_crossings: number
    }[]
    readonly page_trend_test: {
      readonly n_subjects: number
      readonly k_levels: number
      readonly sedation_l_stat: number
      readonly null_mean: number
      readonly null_std: number
      readonly sedation_z_score: number
      readonly sedation_p_exact: number
      readonly sedation_p_norm: number
      readonly sedation_passes_p001: boolean
      readonly flat_null_l_stat: number
      readonly flat_null_z_score: number
      readonly flat_null_p_exact: number
      readonly flat_null_passes_no_false_positive: boolean
    }
    readonly negative_controls: {
      readonly iaaft_surrogate_count: number
      readonly iaaft_iters: number
      readonly iaaft_nyquist_bins: number
      readonly iaaft_max_spectrum_rel_err: number
      readonly iaaft_max_marginal_err: number
      readonly phase_scrambled_u_awake: number
      readonly iaaft_u_awake_p95: number
      readonly iaaft_u_awake_max: number
      readonly iaaft_u_awake_p_value: number
      readonly phase_scrambled_u_moderate: number
      readonly iaaft_u_moderate_max: number
      readonly channel_shuffle_count: number
      readonly channel_shuffled_whole_u_mean: number
      readonly channel_shuffled_whole_u_p95: number
      readonly channel_shuffled_whole_u_max: number
      readonly channel_shuffled_whole_p_value: number
      readonly channel_shuffled_hemi_u_avg: number
      readonly channel_shuffled_hemi_u_max: number
      readonly raw_un_csd_smudged_inter_mi: number
      readonly csd_deconvolved_inter_mi: number
    }
    readonly epistemic_boundaries: {
      readonly phantom_estimator_frozen_and_validated: boolean
      readonly real_human_eeg_ingested: boolean
    }
  }
}

function main(): void {
  assert(existsSync(RUST_JSON_PATH), `Rust JSON artifact exists: ${RUST_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustResultsJson
  assert(
    rust.schema === 'vibe.congruence_qldpc_qpu_eeg_prereg.v1',
    'Rust JSON schema identifier matches',
  )
  assert(
    rust.mode === (ALLOW_SMOKE ? 'smoke' : 'full'),
    `Rust JSON mode matches (${rust.mode})`,
  )

  const ts = runFullPipelineTS(ALLOW_SMOKE)

  // =========================================================================
  // GATE CQPE-1: 4D qLDPC Congruence-Cover Tower & Single-Shot Parity
  // =========================================================================
  section('CQPE-1: 4D Congruence-Cover Tower, Dual Cocycles & Single-Shot Parity')
  const p1 = rust.part1_qldpc_congruence_tower
  assert(ts.towerRungs.length === 6 && p1.tower_rungs.length === 6, '6 tower rungs (1 abelian ctrl + 5 non-abelian)')
  for (let i = 0; i < ts.towerRungs.length; i++) {
    const t = ts.towerRungs[i]!
    const r = p1.tower_rungs[i]!
    assert(t.name === r.name, `Rung ${i} name matches`)
    assert(t.chi === t.coverDegree * 4 && t.chi === r.chi, `${t.name}: multiplicative chi = 4N`)
    assert(t.n === r.n && t.k === r.k, `${t.name}: exact (n, k) parity`)
    assertClose(t.rate, r.rate, PARITY_TOL, `${t.name}: encoding rate parity`)
    assert(t.rate > 2 / 9, `${t.name}: constant rate floor > 2/9`)
    assert(
      t.hxMaxWt === 10 && t.hzMaxWt === 10 && t.mxMaxWt === 16 && t.mzMaxWt === 16,
      `${t.name}: O(1) LDPC checks (10) & dual meta-checks (16)`,
    )
    assert(
      t.zChainDefects[0] === 0 && t.zChainDefects[1] === 0 && t.zChainDefects[2] === 0,
      `${t.name}: 0/0/0 integer chain defects`,
    )
    assert(
      t.gf3ChainDefects[0] === 0 && t.gf3ChainDefects[1] === 0 && t.gf3ChainDefects[2] === 0,
      `${t.name}: 0/0/0 GF(3) chain defects`,
    )
    assert(t.hxLzDefects === 0 && t.hzLxDefects === 0, `${t.name}: H_X L_Z^T = 0 and H_Z L_X^T = 0`)
    assert(
      t.primalVsDualHzLzNonzero > 0 && t.primalVsDualHzLzNonzero === r.primal_vs_dual_hz_lz_nonzero,
      `${t.name}: primal L_Z strictly distinct from dual L_X`,
    )
    assert(
      t.symplecticPairingRank === t.k && t.symplecticIdentityDefects === 0 && r.symplectic_pairing_rank === r.k,
      `${t.name}: exact full k x k symplectic pairing rank`,
    )
    assert(t.dzKunnethExact === r.dz_kunneth_exact && t.dxKunnethExact === r.dx_kunneth_exact, `${t.name}: exact Kunneth distance parity`)
    if (i === 0) {
      assert(!t.isNonAbelian && t.commutatorWt4Trap, 'Abelian control exhibits bounded wt-4 commutator trap')
    } else {
      assert(t.isNonAbelian && !t.commutatorWt4Trap, `${t.name}: non-abelian cover breaks wt-4 commutator trap`)
    }
  }
  assert(ts.towerRungs[3]!.dzKunnethExact === 9 && ts.towerRungs[5]!.involutionCount === 0, 'Rung 3 d=9 and Rung 5 Heis(F_3) involution-free')

  // Arithmetic SL(2, Z) principal congruence trace tower
  assert(ts.arithmeticTraceTower.length === 7 && p1.arithmetic_trace_tower.length === 7, '7 prime levels p=3..19')
  for (let i = 0; i < ts.arithmeticTraceTower.length; i++) {
    const t = ts.arithmeticTraceTower[i]!
    const r = p1.arithmetic_trace_tower[i]!
    assert(t.p === r.p && t.psl2Index === r.psl2_index, `p=${t.p} index parity`)
    assert(t.gammaMinDet === 1 && Math.abs(t.gammaMinTrace) === t.p * t.p - 2, `p=${t.p} exact sharpness witness |Tr|=p^2-2`)
    assert(t.allWordsSatisfyBound && r.all_words_satisfy_bound, `p=${t.p} all 16 congruence words satisfy trace lower bound`)
    assertClose(t.geodesicSystoleLower, r.geodesic_systole_lower, PARITY_TOL, `p=${t.p} geodesic systole parity`)
    assertClose(t.logIndexRatio, r.log_index_ratio, PARITY_TOL, `p=${t.p} log-index ratio parity`)
  }

  // Single-shot multi-round parity
  assert(ts.zeroNoiseControlFailRate === 0 && p1.zero_noise_control_fail_rate === 0, 'Zero-noise single-shot control has 0 failures')
  assert(ts.singleShotMultiRound.length === 12 && p1.single_shot_multi_round.length === 12, '12 multi-round rows (3 codes x 4 round counts)')
  for (let i = 0; i < ts.singleShotMultiRound.length; i++) {
    const t = ts.singleShotMultiRound[i]!
    const r = p1.single_shot_multi_round[i]!
    assert(t.codeName === r.code_name && t.rounds === r.rounds && t.trials === r.trials, `SS row ${i} identity parity`)
    assertClose(t.logicalFailRate, r.logical_fail_rate, PARITY_TOL, `SS row ${i} logical fail rate TS<->Rust exact parity`)
    assertClose(t.meanResidualSyndromeWt, r.mean_residual_syndrome_wt, PARITY_TOL, `SS row ${i} residual syndrome parity`)
    assert(t.metaViolationsAfterRepair === 0 && r.meta_violations_after_repair === 0, `SS row ${i} 0 meta-check violations after BFS repair`)
  }
  assert(
    p1.epistemic_boundaries.logarithmic_congruence_systole_proved &&
      p1.epistemic_boundaries.finite_tower_dual_cocycle_symplectic_rank_proved &&
      !p1.epistemic_boundaries.asymptotic_polynomial_distance_conjecture_proved &&
      !p1.epistemic_boundaries.infinite_volume_4d_threshold_proved,
    'Part 1 Tier C epistemic boundaries strictly honest',
  )

  // =========================================================================
  // GATE CQPE-2: Cloud QPU Zero-Leakage OpenQASM 3.0 & Petz vs Clifford Parity
  // =========================================================================
  section('CQPE-2: Cloud QPU Zero-Leakage OpenQASM 3.0, Petz Mimicry & Spend Guardrails')
  const p2 = rust.part2_cloud_qpu_package
  assert(ts.qasm3GateLibrarySha256 === p2.qasm3_gate_library_sha256, 'OpenQASM 3.0 gate library SHA-256 bit-matches Rust')
  assert(ts.gateAudits.length === 5 && p2.gate_unitary_audits.length === 5, '5 zero-leakage OpenQASM gates audited')
  for (let i = 0; i < ts.gateAudits.length; i++) {
    const t = ts.gateAudits[i]!
    const r = p2.gate_unitary_audits[i]!
    assert(t.gate === r.gate && t.passedZeroLeakage && r.passed_zero_leakage, `${t.gate}: passes zero-leakage audit`)
    assert(t.leakageAmp < 1e-14 && r.leakage_amp < 1e-14, `${t.gate}: leakage < 1e-14`)
    assertClose(t.unitarityErr, r.unitarity_err, 1e-12, `${t.gate}: unitarity parity`)
    assertClose(t.subspaceMatchErr, r.subspace_match_err, 1e-12, `${t.gate}: 3^n subspace match parity`)
  }
  assert(!ts.brokenX3Control.passedZeroLeakage && p2.broken_x3_negative_control.rejected, 'Broken leaking x3 lowering rejected')
  assertClose(ts.brokenX3Control.leakageAmp, p2.broken_x3_negative_control.leakage_amp, PARITY_TOL, 'Broken x3 leakage amplitude = 1.0 parity')

  assert(ts.bareLeakage.intraNum === 12 && ts.bareLeakage.intraDen === 45 && p2.bare_leakage_exact.intra_num === 12, 'Exact intra bare leakage 12/45 = 4/15')
  assert(
    ts.bareLeakage.interNums.every(v => v === 44) && ts.bareLeakage.interDen === 135 && p2.bare_leakage_exact.inter_den === 135,
    'Exact inter bare leakage 44/135 across all 4 qubit pairs',
  )
  assertClose(ts.bareLeakage.intraRate, p2.bare_leakage_exact.intra_rate, PARITY_TOL, 'Intra leakage rate parity')
  assertClose(ts.bareLeakage.interRate, p2.bare_leakage_exact.inter_rate, PARITY_TOL, 'Inter leakage rate parity')

  assert(ts.petzVsClifford.length === 4 && p2.petz_vs_clifford_6qubit.length === 4, '4 Petz vs Clifford regimes')
  for (let i = 0; i < 4; i++) {
    const t = ts.petzVsClifford[i]!
    const r = p2.petz_vs_clifford_6qubit[i]!
    assert(t.regime === r.regime && t.petzCancelsControl === r.petz_cancels_control, `${t.regime}: cancellation match`)
    assertClose(t.petzTrDist, r.petz_tr_dist, PARITY_TOL, `${t.regime}: Petz trDist parity`)
    assertClose(t.cliffordTrDist, r.clifford_tr_dist, PARITY_TOL, `${t.regime}: Clifford trDist parity`)
    assertClose(t.petzRecEntropy, r.petz_rec_entropy, PARITY_TOL, `${t.regime}: Petz recEntropy parity`)
    assertClose(t.cliffordRecEntropy, r.clifford_rec_entropy, PARITY_TOL, `${t.regime}: Clifford recEntropy parity`)
    assert(
      t.petzRecEntropy >= 0 && r.petz_rec_entropy >= 0 && t.cliffordRecEntropy >= 0 && r.clifford_rec_entropy >= 0,
      `${t.regime}: recovered entropies strictly non-negative (>= 0.0)`,
    )
  }
  assert(ts.petzVsClifford[1]!.petzCancelsControl && ts.petzVsClifford[1]!.cliffordTrDist > 0.2, 'ZZ(0.50) canceled by Petz while fooling Clifford')
  assert(ts.petzVsClifford[2]!.petzCancelsControl && ts.petzVsClifford[2]!.cliffordRecEntropy > 0.25, 'ZX(0.40) canceled by Petz while fooling Clifford')
  assert(!ts.petzVsClifford[3]!.petzCancelsControl && ts.petzVsClifford[3]!.petzTrDist > 0.03, 'Bare-U D^1.0 magic survives Petz recovery')

  assertClose(ts.golayPOutLeading, p2.golay_11_1_5_distillation.p_out_leading, PARITY_TOL, '[[11,1,5]]_3 Golay output error parity')
  assert(
    ts.qpuBudgets.hoeffding3SigmaEps002 === p2.shot_budgets.hoeffding_3sigma_eps002 &&
      ts.qpuBudgets.hoeffding5SigmaEps002 === p2.shot_budgets.hoeffding_5sigma_eps002 &&
      ts.qpuBudgets.overCapGuardrailRejected &&
      p2.shot_budgets.over_cap_guardrail_rejected,
    'Hoeffding 3-sigma/5-sigma shot counts and over-cap guardrail parity',
  )
  assert(ts.qpuBudgets.backends.length === 6 && p2.backend_budgets.length === 6, '6 staged QPU backend budgets')
  for (let i = 0; i < 6; i++) {
    const t = ts.qpuBudgets.backends[i]!
    const r = p2.backend_budgets[i]!
    assert(t.approvedWithinCap && r.approved_within_cap, `${t.backend}: within hard spend cap`)
    assertClose(t.estimatedUsd, r.estimated_usd, PARITY_TOL, `${t.backend}: USD cost parity`)
  }

  // =========================================================================
  // GATE CQPE-3: Preregistered EEG / ECoG Unity-Boundary Pipeline Parity
  // =========================================================================
  section('CQPE-3: Preregistered EEG/ECoG Unity-Boundary Pipeline Parity')
  const p3 = rust.part3_eeg_unity_prereg
  assert(ts.preregSpecSha256 === p3.prereg_spec_sha256, 'Frozen preregistration SHA-256 bit-matches Rust')
  assert(
    p3.cohorts.includes('10.17863/CAM.68959') && p3.cohorts.includes('OpenNeuro:ds004370'),
    'Preregistration freezes Cambridge CAM.68959 and OpenNeuro ds004370 cohorts',
  )
  assertClose(ts.capacityNormAwake, p3.capacity_norm_awake, PARITY_TOL, 'Awake capacity norm parity')
  assert(ts.eegStates.length === 4 && p3.sedation_states.length === 4, '4 sedation states verified')
  for (let i = 0; i < 4; i++) {
    const t = ts.eegStates[i]!
    const r = p3.sedation_states[i]!
    assert(t.state === r.state, `EEG state ${i} matches`)
    assertClose(t.shrinkageDelta, r.shrinkage_delta, PARITY_TOL, `${t.state}: Ledoit-Wolf delta parity`)
    assert(t.minCmiSsa >= -1e-14 && r.min_cmi_ssa >= -1e-14, `${t.state}: exact Gaussian SSA >= 0`)
    assertClose(t.uWhole, r.u_whole, PARITY_TOL, `${t.state}: u_whole parity`)
    assert(t.laminarCrossings === 0 && r.laminar_crossings === 0, `${t.state}: 0 proper laminar crossing overlaps`)
    assert(t.wienerFRoot >= t.petzExpBound - 1e-12, `${t.state}: Gaussian Wiener/Petz F_root >= exp(-I/2)`)
    assertClose(t.wienerFRoot, r.wiener_f_root, PARITY_TOL, `${t.state}: Wiener F_root parity`)
    assertClose(t.petzExpBound, r.petz_exp_bound, PARITY_TOL, `${t.state}: Petz exp(-I/2) parity`)
  }
  assert(
    ts.eegStates[0]!.uWhole > ts.eegStates[1]!.uWhole &&
      ts.eegStates[1]!.uWhole > ts.eegStates[2]!.uWhole &&
      ts.eegStates[3]!.uWhole > ts.eegStates[2]!.uWhole,
    'Monotonic sedation drop (awake > mild > moderate) + recovery rebound',
  )
  assert(ts.eegStates[0]!.noPenaltyCrossings > 1000, 'Dropping E_ext boundary penalty creates massive crossing overlaps')

  assert(ts.callosotomyRows.length === 5 && p3.callosotomy_ablation.length === 5, '5 callosotomy cut levels')
  for (let i = 0; i < 5; i++) {
    const t = ts.callosotomyRows[i]!
    const r = p3.callosotomy_ablation[i]!
    assertClose(t.uWhole, r.u_whole, PARITY_TOL, `p_cut=${t.pCut}: u_whole parity`)
    assertClose(t.hemiMarginLeft, r.hemi_margin_left, PARITY_TOL, `p_cut=${t.pCut}: left hemisphere margin parity`)
    assertClose(t.hemiMarginRight, r.hemi_margin_right, PARITY_TOL, `p_cut=${t.pCut}: right hemisphere margin parity`)
    assert(t.laminarCrossings === 0, `p_cut=${t.pCut}: 0 laminar crossings`)
  }
  assert(
    ts.callosotomyRows[4]!.uWhole < ts.callosotomyRows[0]!.uWhole &&
      ts.callosotomyRows[4]!.hemiMarginLeft > ts.callosotomyRows[0]!.hemiMarginLeft + 0.25 &&
      ts.callosotomyRows[4]!.hemiMarginRight > ts.callosotomyRows[0]!.hemiMarginRight + 0.25,
    'Synthetic callosotomy lowers u_whole while strictly lifting both individual hemisphere margins',
  )
  assert(
    Math.abs(ts.callosotomyRows[0]!.hemiMarginLeft - ts.callosotomyRows[0]!.hemiMarginRight) < 0.03,
    'Full-rank Gaussian phantom preserves L/R hemisphere margin symmetry (< 0.03 nat)',
  )

  // Page's L trend test parity + sedation vs flat null discrimination
  const ptT = ts.pageTrend
  const ptR = p3.page_trend_test
  assert(ptT.nSubjects === ptR.n_subjects && ptT.kLevels === ptR.k_levels, 'Page L (N, k) parity')
  assertClose(ptT.sedationLStat, ptR.sedation_l_stat, PARITY_TOL, 'Page L sedation statistic parity')
  assertClose(ptT.sedationZScore, ptR.sedation_z_score, PARITY_TOL, 'Page L sedation z-score parity')
  assertClose(ptT.sedationPExact, ptR.sedation_p_exact, PARITY_TOL, 'Page L sedation exact p-value parity')
  assertClose(ptT.sedationPNorm, ptR.sedation_p_norm, PARITY_TOL, 'Page L sedation normal p-value parity')
  assertClose(ptT.flatNullLStat, ptR.flat_null_l_stat, PARITY_TOL, 'Page L flat-null statistic parity')
  assertClose(ptT.flatNullPExact, ptR.flat_null_p_exact, PARITY_TOL, 'Page L flat-null exact p-value parity')
  assert(
    ptT.sedationPassesP001 && ptR.sedation_passes_p001 && ptT.sedationPExact < 0.01,
    'Page L sedation trend strictly passes p < 0.01',
  )
  assert(
    ptT.flatNullPassesNoFalsePositive && ptR.flat_null_passes_no_false_positive && ptT.flatNullPExact > 0.05,
    'Page L flat-null control shows no false positive (p > 0.05)',
  )

  // Full-Nyquist IAAFT ensemble + 100 channel shuffles + Un-CSD smudge parity
  const ncT = ts.eegNegControls
  const ncR = p3.negative_controls
  const expectedEnsemble = ALLOW_SMOKE ? 20 : 100
  const expectedNyquist = (ALLOW_SMOKE ? 512 : 2048) / 2
  assert(
    ncT.iaaftSurrogateCount === expectedEnsemble && ncR.iaaft_surrogate_count === expectedEnsemble,
    `IAAFT surrogate count matches mode (${expectedEnsemble})`,
  )
  assert(
    ncT.iaaftNyquistBins === expectedNyquist && ncR.iaaft_nyquist_bins === expectedNyquist,
    `Full-Nyquist IAAFT preserves all ${expectedNyquist} frequency bins (no 32-bin cap)`,
  )
  assert(
    ncT.iaaftMaxSpectrumRelErr < 1e-12 && ncR.iaaft_max_spectrum_rel_err < 1e-12,
    'IAAFT preserves exact single-channel power spectrum (< 1e-12 across full Nyquist)',
  )
  assert(
    ncT.iaaftMaxMarginalErr === 0 && ncR.iaaft_max_marginal_err === 0,
    'IAAFT rank-order step preserves exact marginal amplitudes (0.0 error)',
  )
  assertClose(ncT.phaseScrambledUAwake, ncR.phase_scrambled_u_awake, PARITY_TOL, 'IAAFT awake mean u parity')
  assertClose(ncT.iaaftUAwakeP95, ncR.iaaft_u_awake_p95, PARITY_TOL, 'IAAFT awake p95 u parity')
  assertClose(ncT.iaaftUAwakePValue, ncR.iaaft_u_awake_p_value, PARITY_TOL, 'IAAFT awake p-value parity')
  assertClose(ncT.phaseScrambledUModerate, ncR.phase_scrambled_u_moderate, PARITY_TOL, 'IAAFT moderate mean u parity')
  assert(
    ncT.channelShuffleCount === expectedEnsemble && ncR.channel_shuffle_count === expectedEnsemble,
    `Channel shuffle count matches mode (${expectedEnsemble})`,
  )
  assertClose(ncT.channelShuffledWholeUMean, ncR.channel_shuffled_whole_u_mean, PARITY_TOL, 'Channel-shuffled whole u mean parity')
  assertClose(ncT.channelShuffledWholePValue, ncR.channel_shuffled_whole_p_value, PARITY_TOL, 'Channel-shuffled whole p-value parity')
  assertClose(ncT.channelShuffledHemiUAvg, ncR.channel_shuffled_hemi_u_avg, PARITY_TOL, 'Channel-shuffled hemisphere u parity')
  assertClose(ncT.rawUnCsdSmudgedInterMi, ncR.raw_un_csd_smudged_inter_mi, PARITY_TOL, 'Un-CSD smudged MI parity')
  assert(
    ncT.phaseScrambledUAwake < 0.01 &&
      ncT.phaseScrambledUModerate < 0.01 &&
      ncT.iaaftUAwakePValue < 0.05 &&
      ncT.channelShuffledWholeUMean < 0.02 &&
      ncT.channelShuffledWholePValue < 0.05 &&
      ncT.channelShuffledHemiUAvg < 0.02 &&
      ncT.rawUnCsdSmudgedInterMi > 0.5 &&
      ncT.csdDeconvolvedInterMi < 1e-12,
    'All 3 preregistered EEG negative controls pass cleanly',
  )
  assert(
    p3.epistemic_boundaries.phantom_estimator_frozen_and_validated &&
      !p3.epistemic_boundaries.real_human_eeg_ingested,
    'Part 3 epistemic boundary strictly declares phantom validation before human dataset ingestion',
  )

  // =========================================================================
  // GATE CQPE-4: Public Launch Prerequisites (rust-audit-receipts.md, view/index.html, dossier)
  // =========================================================================
  section('CQPE-4: Public Launch Prerequisites & Hygiene Audit')
  const privateLeakRe = /\/Users\/|\.[l]ocal\b|note\/project\//i

  // 4A: note/rust-audit-receipts.md
  assert(existsSync(RUST_RECEIPTS_PATH), 'note/rust-audit-receipts.md exists')
  const receiptsText = readFileSync(RUST_RECEIPTS_PATH, 'utf8')
  assert(!privateLeakRe.test(receiptsText), 'note/rust-audit-receipts.md has 0 private paths or hostnames')
  assert(!/[—;]/.test(receiptsText), 'note/rust-audit-receipts.md has 0 em-dashes and 0 semicolons')
  assert(
    receiptsText.includes('su3_iv.rs') &&
      receiptsText.includes('c_m1_24') &&
      receiptsText.includes('from_stream') &&
      receiptsText.includes('non-amenable-thermo-rust') &&
      receiptsText.includes('test_su3_veff_27_matches_exact_witten_potential_and_convexity') &&
      receiptsText.includes('test_det_rng_stream_zero_overlap_across_threads') &&
      receiptsText.includes('test_intermediate_phase_on_exact_b2_ball'),
    'note/rust-audit-receipts.md cites all 3 fixed Rust crates, fixes, and regression tests',
  )

  // 4B: view/index.html
  assert(existsSync(VIEW_INDEX_PATH), 'view/index.html exists')
  const indexHtml = readFileSync(VIEW_INDEX_PATH, 'utf8')
  assert(!privateLeakRe.test(indexHtml), 'view/index.html has 0 private paths or hostnames')
  assert(!/Math\.random\b/.test(indexHtml), 'view/index.html has 0 Math.random')
  assert(
    !/https?:\/\/(cdn\.|unpkg\.com|cdnjs\.|fonts\.googleapis|fonts\.gstatic|esm\.sh|jsdelivr)/i.test(indexHtml),
    'view/index.html has 0 external CDN URLs',
  )
  assert(indexHtml.includes('https://github.com/cluesurf/vibe'), 'view/index.html displays github.com/cluesurf/vibe prominently')
  const expectedPlaygrounds = [
    'd4-rollback-wave-playground.html',
    'coxeter-crdt-playground.html',
    'vibenet-playground.html',
    'qutrit-zx-holographic-playground.html',
    'bulk-husk-navigation-playground.html',
    'entanglement-er-epr-playground.html',
    'multiscale-particles-to-atoms-playground.html',
    'multiscale-zoom.html',
    'reversible-pulse-sim.html',
  ]
  for (const pg of expectedPlaygrounds) {
    assert(indexHtml.includes(`href="${pg}"`), `view/index.html links ${pg}`)
    assert(existsSync(resolve(REPO_ROOT, 'view', pg)), `view/${pg} exists on disk`)
  }
  const hrefMatches = Array.from(indexHtml.matchAll(/href="([^"]+)"/g)).map(m => m[1]!)
  assert(hrefMatches.length >= 9, `view/index.html has ${hrefMatches.length} valid hrefs`)
  for (const href of hrefMatches) {
    if (href.startsWith('https://')) {
      assert(href === 'https://github.com/cluesurf/vibe', `External href allowed only for repo URL: ${href}`)
    } else {
      assert(existsSync(resolve(REPO_ROOT, 'view', href)), `Relative href exists on disk: view/${href}`)
    }
  }

  // 4C: note/congruence-qldpc-qpu-and-eeg-prereg.md
  assert(existsSync(DOSSIER_PATH), 'note/congruence-qldpc-qpu-and-eeg-prereg.md exists')
  const dossierText = readFileSync(DOSSIER_PATH, 'utf8')
  assert(!privateLeakRe.test(dossierText), 'Dossier has 0 private paths or hostnames')
  assert(!/—/.test(dossierText), 'Dossier has 0 em-dashes')
  const dossierProseOnly = dossierText.replace(/`[^`]*`/g, '')
  assert(!/;/.test(dossierProseOnly), 'Dossier has 0 prose semicolons')
  assert(
    dossierText.includes(p3.prereg_spec_sha256) &&
      dossierText.includes(p2.qasm3_gate_library_sha256) &&
      dossierText.includes('0.870968') &&
      dossierText.includes('33,039') &&
      !dossierText.includes('-2.220e-16') &&
      !dossierText.includes('-8.882e-16'),
    'Dossier verbatim-synced to results-full.json key hashes and metrics (with 0 negative zero entropies)',
  )

  // =========================================================================
  // GATE CQPE-5: Static Lean 4.35.0 Hygiene Audit & Resource Budgets
  // =========================================================================
  section('CQPE-5: Lean 4.35.0 Hygiene Audit & Resource Budgets')
  assert(existsSync(LEAN_PATH), 'Lean file exists')
  const leanText = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanText.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const first60 = leanLines.slice(0, 60).join('\n')
  assert(first60.includes('Scope:') && first60.includes('Does not prove:'), 'Lean Scope: and Does not prove: within first 60 lines')
  const pubTheorems = Array.from(leanText.matchAll(/^theorem\s+(thm_cqpe_[a-z0-9_]+)/gm)).map(m => m[1]!)
  assert(pubTheorems.length === 5, `Lean has exactly 5 public theorems (got ${pubTheorems.length})`)
  assert(!/\bsorry\b|\badmit\b|\baxiom\b|\bopaque\b|\bnative_decide\b|\blemma\b|open\s+Classical/.test(leanText), 'Lean has 0 banned constructs')
  assert(!privateLeakRe.test(leanText), 'Lean file has 0 private paths or hostnames')

  // =========================================================================
  // GATE CQPE-6: 10/10 Live Perturbed-Computation Negative-Control Mutants
  // =========================================================================
  section('CQPE-6: Ten Live Perturbed-Computation Negative-Control Mutants')
  let killed = 0
  const checkMutant = (id: string, desc: string, gatePassesOnMutant: boolean): void => {
    const isKilled = !gatePassesOnMutant
    if (isKilled) killed++
    assert(isKilled, `Mutant ${id} KILLED (${desc})`)
  }

  // M1: Primal-vs-dual confusion (swap L_X := L_Z)
  const gS3 = buildS3Sl2F2()
  const m1Code = buildProduct4DCode('M1', gS3, gS3, { swapDualForPrimalMutant: true })
  checkMutant(
    'M1',
    'Primal-vs-dual swap L_X := L_Z violates H_Z L_X^T = 0',
    m1Code.hzLxDefects === 0 && m1Code.symplecticIdentityDefects === 0,
  )

  // M2: Abelian cover substitution introduces wt-4 commutator systole trap
  const gZ5 = buildCyclicGroup(5)
  const m2Code = buildProduct4DCode('M2', gZ5, gZ5)
  checkMutant(
    'M2',
    'Abelian cover Z_5 x Z_5 fails non-abelian commutator trap exclusion',
    m2Code.isNonAbelian && !m2Code.commutatorWt4Trap,
  )

  // M3: Principal congruence trace corruption breaks det=1 and Tr = 2 mod p^2
  const m3Rows = evalArithmeticCongruenceTraceTower({ corruptModulusShift: 1 })
  checkMutant(
    'M3',
    'Perturbed SL(2, Z) witness fails congruence trace bound',
    m3Rows.every(r => r.gammaMinDet === 1 && r.allWordsSatisfyBound),
  )

  // M4: Disable BFS meta-check repair during 4D single-shot multi-round decoding
  const cleanRung1 = ts.towerRungs[1]!
  const m4Row = eval4DSingleShot(cleanRung1, 0.0015, 0.025, 4, 8, 0x8a010001n, {
    disableMetaRepairMutant: true,
  })
  checkMutant(
    'M4',
    'Disabled single-shot meta-repair leaves nonzero meta violations',
    m4Row.metaViolationsAfterRepair === 0,
  )

  // M5: Inject leaking x3_broken lowering into QASM gate library
  const m5Gates = evalQutritGateAudits({ injectBrokenX3IntoLibrary: true })
  checkMutant(
    'M5',
    'Injected leaking x3_broken gate fails 4^n zero-leakage auditor',
    m5Gates.audits.every(a => a.passedZeroLeakage && a.leakageAmp < 1e-14),
  )

  // M6: Substitute naive Clifford decoder in place of Petz recovery on coherent controls
  const m6Petz = eval6QubitPetzVsCliffordMimicry({ useCliffordForPetzMutant: true })
  checkMutant(
    'M6',
    'Clifford substitution triggers false positive on ZZ(0.50) coherent control',
    m6Petz[1]!.petzCancelsControl && m6Petz[2]!.petzCancelsControl,
  )

  // M7: Exceed hard dollar-spend cap on AWS Braket IonQ Forte
  const m7Budgets = evalQpuSubmissionBudgets({ overrideIonqShotsMutant: 20000 })
  checkMutant(
    'M7',
    'Over-cap 20k IonQ shots ($1,600.30 > $1,000 cap) rejected by spend guardrail',
    m7Budgets.backends.every(b => b.approvedWithinCap),
  )

  // M8: Drop E_ext external boundary penalty in EEG autonomous cut selection
  const awakeTrue = buildNeuralCovariance(0.72, 0.56, 0.08, 0.06)
  const mildTrue = buildNeuralCovariance(0.64, 0.36, 0.12, 0.06)
  const modTrue = buildNeuralCovariance(0.56, 0.12, 0.18, 0.05)
  const awakeSamp = synthesizeDeterministicEpochs(awakeTrue, 10, 512, 0xee600001n)
  const modSamp = synthesizeDeterministicEpochs(modTrue, 10, 512, 0xee600003n)
  const [covAw, dAw] = ledoitWolfShrinkage(awakeSamp)
  const m8Audit = auditEegCovariance('M8', covAw, dAw, ts.capacityNormAwake, {
    dropExternalPenaltyMutant: true,
  })
  checkMutant(
    'M8',
    'Dropping E_ext boundary penalty creates crossing overlaps',
    m8Audit.laminarCrossings === 0,
  )

  // M9: Reverse synthetic callosotomy attenuation (strengthen instead of cut Sigma_LR)
  const m9Cut = evalCallosotomyAblation(covAw, ts.capacityNormAwake, { reverseAblationMutant: true })
  checkMutant(
    'M9',
    'Reversed callosotomy fails hemisphere margin lift and macro drop',
    m9Cut[4]!.uWhole < m9Cut[0]!.uWhole && m9Cut[4]!.hemiMarginLeft > m9Cut[0]!.hemiMarginLeft,
  )

  // M10: Disable full-Nyquist IAAFT phase scrambling and reverse Page's L sedation order
  const m10Neg = evalEegNegativeControls(awakeSamp, modSamp, covAw, ts.capacityNormAwake, ts.eegStates[0]!.uWhole, 20, 20, {
    disableScrambleMutant: true,
  })
  const m10Page = evalPageTrendTest(awakeTrue, mildTrue, modTrue, 512, ts.capacityNormAwake, 12, {
    reverseOrderMutant: true,
  })
  checkMutant(
    'M10',
    'Unscrambled IAAFT surrogate and reversed Page L order fail null/trend thresholds',
    m10Neg.phaseScrambledUAwake < 0.05 && m10Page.sedationPassesP001,
  )

  assert(killed === 10, `All 10/10 live perturbed-computation mutants killed (got ${killed}/10)`)

  // Runtime and RSS budgets
  const wallSec = (performance.now() - T0_GLOBAL) / 1000
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(wallSec <= MAX_WALL_SEC, `Wall time ${wallSec.toFixed(3)}s <= ${MAX_WALL_SEC}s`)
  assert(rssMb <= MAX_RSS_MB, `Peak RSS ${rssMb.toFixed(1)} MB <= ${MAX_RSS_MB} MB`)

  console.log(
    `\nSUMMARY: ${passes} passed, ${fails} failed | mutants=${killed}/10 | wall=${wallSec.toFixed(3)}s | rss=${rssMb.toFixed(1)}MB | mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
  )
  if (fails > 0) {
    process.exitCode = 1
  }
}

main()
