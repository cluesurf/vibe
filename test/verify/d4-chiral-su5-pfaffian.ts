#!/usr/bin/env tsx
// Fail-closed verifier for d4-chiral-su5-pfaffian
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditAuxiliaryUvRpTs,
  auditGrassmannSchurBlockingTs,
  auditPfaffianBasisAndPhaseTs,
  auditSu5PairingMatrixTs,
  su5TotalCubicAnomalyTs,
  type D4ChiralSu5PfaffianPayload,
} from '../../code/compute/physics/d4-chiral-su5-pfaffian'
import {
  assertMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(id: string, name: string, fn: () => string | Promise<string>): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-chiral-su5-pfaffian-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4ChiralSu5PfaffianPayload
  assert(payload.module === 'd4-chiral-su5-pfaffian', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4ChiralSU5PfaffianAndGrassmannBlocking.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 65, `Top /-! ... -/ must close within 65 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_dcsp_su5_symmetric_unitary_pairing_matrix_and_anomalies',
      'thm_dcsp_path_averaged_log_phase_basis_invariance',
      'thm_dcsp_auxiliary_functional_uv_limit_rp',
      'thm_dcsp_berezin_unit_grassmann_blocking_and_graded_rp',
      'thm_dcsp_verified_certificates_and_tier_c_chiral_boundary',
    ]
    for (const thm of requiredThms) {
      assert(src.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(src), `Banned Lean token found: ${label}`)
    }
    return `5/5 thm_dcsp_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 Exact 15x15 SU(5) Pairing Matrix M(u) & TS Parity
  await runGate('G02', 'Pillar 1 exact 15x15 SU(5) symmetric unitary pairing M(u) and anomalies', () => {
    const p1 = payload.pillar1_su5_pairing_matrix
    assert(p1.n_random_samples >= (ALLOW_SMOKE ? 12 : 48), `Too few random samples: ${p1.n_random_samples}`)
    assert(p1.max_symmetry_err_frob < 1e-14, `Symmetry err ${p1.max_symmetry_err_frob}`)
    assert(p1.max_unitarity_err_frob < 1e-14, `Unitarity err ${p1.max_unitarity_err_frob}`)
    assert(p1.max_det_err < 1e-13, `det M(u) err ${p1.max_det_err}`)
    assert(p1.max_equivariance_err_frob < 1e-13, `SU(5) equivariance err ${p1.max_equivariance_err_frob}`)
    assert(p1.max_rho1_det_err < 1e-13, `det rho_1(g) err ${p1.max_rho1_det_err}`)
    assertClose(p1.dynkin_t_10, 1.5, 1e-15, 'T(10)')
    assertClose(p1.dynkin_t_5bar, 0.5, 1e-15, 'T(5bar)')
    assert(p1.anomaly_a_10 === 1 && p1.anomaly_a_5bar === -1 && p1.anomaly_a_total === 0, 'Anomaly mismatch')
    assertClose(p1.beta0_su5_3gen, 43 / 3, 1e-13, 'beta0_su5_3gen')

    const ts1 = auditSu5PairingMatrixTs()
    assert(ts1.maxSymErr < 1e-14, `TS symmetry err ${ts1.maxSymErr}`)
    assert(ts1.maxUniErr < 1e-14, `TS unitarity err ${ts1.maxUniErr}`)
    assert(ts1.maxDetErr < 1e-13, `TS det err ${ts1.maxDetErr}`)
    assert(ts1.maxEquivErr < 1e-13, `TS equivariance err ${ts1.maxEquivErr}`)
    assertClose(ts1.beta0ThreeGen, p1.beta0_su5_3gen, 1e-14, 'TS vs Rust beta0')
    return `${p1.n_random_samples} Haar SU(5) pairs: sym=${p1.max_symmetry_err_frob.toExponential(2)}, uni=${p1.max_unitarity_err_frob.toExponential(2)}, equiv=${p1.max_equivariance_err_frob.toExponential(2)}, b0=${p1.beta0_su5_3gen.toFixed(6)}`
  })

  // Gate 3: Pillar 2 Admissible D_4 Overlap Fermion + Path-Averaged Log-Phase + Negative Controls
  await runGate('G03', 'Pillar 2 D_4 overlap log-phase, gauge covariance, locality, and negative controls', () => {
    const p2 = payload.pillar2_overlap_log_phase
    assert(p2.n_sites === 8 && p2.hilbert_dim === 480 && p2.occupied_rank === 240,
      `Unexpected D_4 overlap dimensions: sites=${p2.n_sites}, dim=${p2.hilbert_dim}, rank=${p2.occupied_rank}`)
    assert(p2.admissible_plaquette_dev_max < 0.25, `Plaquette dev too large: ${p2.admissible_plaquette_dev_max}`)
    assert(p2.hw_spectral_gap_admissible > 0.5, `H_W gap too small: ${p2.hw_spectral_gap_admissible}`)
    assert(p2.gw_relation_err_frob < 1e-12, `GW relation err ${p2.gw_relation_err_frob}`)
    assert(p2.max_d_ca_minus_ca_op < 1 / 3, `Lemma 117.2 ||D(C_a)-C_a|| >= 1/3: ${p2.max_d_ca_minus_ca_op}`)
    assert(p2.max_path_step_op_err < 0.5, `Path step ||R-I|| >= 0.5: ${p2.max_path_step_op_err}`)
    assert(p2.path_exp_vs_pfaffian_ratio_err < 1e-10, `exp(f) vs Pf ratio err ${p2.path_exp_vs_pfaffian_ratio_err}`)
    assert(p2.cocycle_additivity_err < 1e-10, `Cocycle additivity err ${p2.cocycle_additivity_err}`)
    assert(p2.frame_independence_psi_err < 1e-10, `Frame independence err ${p2.frame_independence_psi_err}`)
    assert(p2.occupied_basis_unitary_invariance_err < 1e-10, `Basis invariance err ${p2.occupied_basis_unitary_invariance_err}`)
    assert(p2.local_su5_gauge_covariance_err < 1e-11, `Local SU(5) gauge covariance err ${p2.local_su5_gauge_covariance_err}`)
    assert(p2.mirror_gap_ratio > 10, `Doubler/mirror separation ratio too small: ${p2.mirror_gap_ratio}`)
    assert(p2.locality_decay_rate_mu > 0.3, `Link locality decay rate too small: ${p2.locality_decay_rate_mu}`)
    assert(p2.locality_profile.length >= 5, `Locality profile too short`)
    assert(
      p2.locality_profile[4]!.commutator_norm_frob < 0.1 * p2.locality_profile[0]!.commutator_norm_frob,
      'Link locality commutator did not decay by 10x at d=4',
    )

    // Negative controls
    assert(p2.neg_ctrl_10_only_unitarity_err > 1.9, `10-only must fail unitarity (got ${p2.neg_ctrl_10_only_unitarity_err})`)
    assert(p2.neg_ctrl_10_only_rank === 6, `10-only rank must be 6 (got ${p2.neg_ctrl_10_only_rank})`)
    assert(p2.neg_ctrl_10_only_min_sv < 1e-12, `10-only must have 0 singular value`)
    assertClose(p2.neg_ctrl_10_only_anomaly_sum, 1.0, 1e-12, '10-only cubic anomaly')
    assertClose(p2.neg_ctrl_10_plus_5bar_anomaly_sum, 0.0, 1e-12, '10+5bar cubic anomaly')
    assert(p2.neg_ctrl_nonadmissible_plaquette_dev > 1.5, 'Non-admissible plaquette dev too small')
    assert(p2.neg_ctrl_nonadmissible_breaks_lemma_117_2, 'Non-admissible dislocation must violate Lemma 117.2 / gap')

    // Independent TS Pfaffian basis & phase check
    const ts2 = auditPfaffianBasisAndPhaseTs()
    assert(ts2.pfSqMinusDetErr < 1e-12, `TS Pf^2=det err ${ts2.pfSqMinusDetErr}`)
    assert(ts2.basisInvarianceErr < 1e-12, `TS basis invariance err ${ts2.basisInvarianceErr}`)
    assert(ts2.frameIndependenceErr < 1e-13, `TS frame independence err ${ts2.frameIndependenceErr}`)
    assert(ts2.unitNormErr < 1e-14, `TS unit norm err ${ts2.unitNormErr}`)

    return `gauge_cov=${p2.local_su5_gauge_covariance_err.toExponential(2)}, frame_indep=${p2.frame_independence_psi_err.toExponential(2)}, mu_loc=${p2.locality_decay_rate_mu.toFixed(3)}, neg_ctrls=2/2`
  })

  // Gate 4: Pillar 3 Auxiliary-Functional UV-Limit RP vs Finite-Cutoff Overlap RP (Lu-Shao)
  await runGate('G04', 'Pillar 3 auxiliary-functional UV-limit RP audit (Lu-Shao obstruction)', () => {
    const p3 = payload.pillar3_auxiliary_uv_rp
    assert(p3.spacing_ladder.length >= (ALLOW_SMOKE ? 4 : 5), `Expected >= 4 spacings`)
    assert(p3.all_aux_nonnegative, 'Auxiliary RP functional must be >= 0 at every finite cutoff')
    assert(p3.diff_shrinks_monotonically, '||B_k - B_k^{aux}||_op must shrink monotonically as a -> 0')
    assert(p3.ghost_neg_ctrl_stays_negative, 'Ghost negative control must remain strictly negative')
    const first = p3.spacing_ladder[0]!
    const last = p3.spacing_ladder[p3.spacing_ladder.length - 1]!
    assert(last.diff_norm_op < first.diff_norm_op, 'Last diff must be strictly smaller than first diff')
    assert(last.overlap_rp_lambda_min > -0.05, `Finest overlap lambda_min too negative: ${last.overlap_rp_lambda_min}`)

    const ts3 = auditAuxiliaryUvRpTs()
    assert(ts3.maxAuxNegativity === 0 && ts3.monotoneDecay && ts3.uvLimitLowerBound > 0,
      'TS auxiliary UV RP sequence check failed')
    return `${p3.spacing_ladder.length} spacings: ov_min ${first.overlap_rp_lambda_min.toExponential(2)} -> ${last.overlap_rp_lambda_min.toExponential(2)}, diff ${first.diff_norm_op.toExponential(2)} -> ${last.diff_norm_op.toExponential(2)}, aux>=0`
  })

  // Gate 5: Pillar 4 Berezin-Unit Grassmann Schur Blocking & Graded RP Sign Law
  await runGate('G05', 'Pillar 4 Berezin-unit Grassmann Schur blocking (16-to-1) and graded RP signs', () => {
    const p4 = payload.pillar4_grassmann_blocking
    assert(p4.fine_sites_per_block === 16 && p4.coarse_sites === 1 && p4.color_dim === 15,
      'Unexpected 16-to-1 block geometry')
    assert(p4.schur_woodbury_left_err_frob < 1e-13, `Woodbury left err ${p4.schur_woodbury_left_err_frob}`)
    assert(p4.schur_woodbury_right_err_frob < 1e-13, `Woodbury right err ${p4.schur_woodbury_right_err_frob}`)
    assert(p4.d_eff_inv_vs_i_plus_q_dinv_qdag_err_frob < 1e-13, `D_eff^{-1} err ${p4.d_eff_inv_vs_i_plus_q_dinv_qdag_err_frob}`)
    assert(p4.log_det_partition_preservation_err < 1e-12, `log det preservation err ${p4.log_det_partition_preservation_err}`)
    assert(p4.gauge_covariance_d_eff_err_frob < 1e-13, `D_eff gauge covariance err ${p4.gauge_covariance_d_eff_err_frob}`)
    assert(p4.graded_rp_sign_law_max_err < 1e-15, `Graded RP sign law err ${p4.graded_rp_sign_law_max_err}`)

    const ts4 = auditGrassmannSchurBlockingTs()
    assert(ts4.woodburyLeftErr < 1e-12 && ts4.woodburyRightErr < 1e-12, 'TS Woodbury failed')
    assert(ts4.logDetPreservationErr < 1e-11, `TS log det err ${ts4.logDetPreservationErr}`)
    assert(ts4.gradedRpSignErr < 1e-14, `TS graded RP sign err ${ts4.gradedRpSignErr}`)
    return `16->1 (240->15): Schur err=${p4.d_eff_inv_vs_i_plus_q_dinv_qdag_err_frob.toExponential(2)}, det_pres=${p4.log_det_partition_preservation_err.toExponential(2)}, gauge_cov=${p4.gauge_covariance_d_eff_err_frob.toExponential(2)}`
  })

  // Gate 6: Tier C Candid Honesty Flags
  await runGate('G06', 'Candid Tier C chiral gauge boundary flags', () => {
    const h = payload.tier_c_honesty
    assert(h.finite_volume_su5_pfaffian_phase_verified === true, 'finite_volume flag must be true')
    assert(h.auxiliary_uv_limit_rp_bypass_proved === true, 'auxiliary_uv_limit_rp flag must be true')
    assert(h.berezin_unit_grassmann_blocking_proved === true, 'berezin_unit flag must be true')
    assert(h.infinite_volume_continuum_unquenched_chiral_gauge_proved === false,
      'infinite_volume_continuum_unquenched_chiral_gauge_proved must be candidly false')
    assert(h.all_coupling_mirror_decoupling_proved === false,
      'all_coupling_mirror_decoupling_proved must be candidly false')
    return 'Tier C honesty flags strictly candid (infinite-volume unquenched chiral & all-coupling mirror decoupling OPEN)'
  })

  // Gate 7: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'flip_du_block_sign_destroys_det_plus_one',
      description: 'Changing D_u = -u_bar u_bar^T to +u_bar u_bar^T flips det M(u) from +1 to -1',
      run: () => {
        const mut = auditSu5PairingMatrixTs({ flipDBlockSign: true })
        assertMutantRejected(() => mut.maxDetErr < 1e-6, 'M01 exact det M(u) = +1')
      },
    },
    {
      id: 'M02',
      name: 'drop_fivebar_destroys_unitarity_and_anomaly_cancellation',
      description: 'Restricting to 10-only drops rank to 6, breaks unitarity (err=2.0), and leaves cubic anomaly +1',
      run: () => {
        const mut = auditSu5PairingMatrixTs({ dropFiveBar: true })
        assertMutantRejected(
          () => mut.maxUniErr < 1e-6 && mut.anomalyTotal === 0,
          'M02 10+5bar unitarity and cubic anomaly cancellation',
        )
      },
    },
    {
      id: 'M03',
      name: 'non_unitary_occupied_basis_change_breaks_pfaffian_invariance',
      description: 'Scaling one column of occupied basis change V by 1.25 breaks det(V^*) det(V) = 1 cancellation',
      run: () => {
        const mut = auditPfaffianBasisAndPhaseTs({ nonUnitaryScale: 1.25 })
        assertMutantRejected(
          () => mut.basisInvarianceErr < 1e-6,
          'M03 occupied-band unitary basis invariance',
        )
      },
    },
    {
      id: 'M04',
      name: 'drop_path_averaged_log_phase_breaks_frame_independence',
      description: 'Omitting exp(-i Im q_U^{sym}(a)) leaves frame-dependent phase in Psi(U)',
      run: () => {
        const mut = auditPfaffianBasisAndPhaseTs({ dropLogPhaseCorrection: true })
        assertMutantRejected(
          () => mut.frameIndependenceErr < 1e-6,
          'M04 path-averaged log-phase frame independence',
        )
      },
    },
    {
      id: 'M05',
      name: 'inject_persistent_ghost_pole_breaks_uv_rp_limit',
      description: 'Adding a non-vanishing ghost defect -0.25 prevents continuum UV RP recovery',
      run: () => {
        const mut = auditAuxiliaryUvRpTs({ injectGhostPole: 0.25 })
        assertMutantRejected(
          () => mut.uvLimitLowerBound >= 0 && mut.lastDiff < 0.05,
          'M05 auxiliary UV-limit RP convergence',
        )
      },
    },
    {
      id: 'M06',
      name: 'non_unit_berezin_scale_breaks_determinant_free_blocking',
      description: 'Scaling Berezin Gaussian kernel by 1.15 introduces spurious determinant prefactor',
      run: () => {
        const mut = auditGrassmannSchurBlockingTs({ berezinScale: 1.15 })
        assertMutantRejected(
          () => mut.logDetPreservationErr < 1e-6 && mut.woodburyLeftErr < 1e-6,
          'M06 Berezin-unit determinant-free Grassmann blocking',
        )
      },
    },
    {
      id: 'M07',
      name: 'omit_grassmann_order_reversal_sign_breaks_graded_rp',
      description: 'Omitting (-1)^{k(k-1)/2} breaks R_a K_5 = i^{|.| } Theta_a at fermion degree k=2,3',
      run: () => {
        const mut = auditGrassmannSchurBlockingTs({ omitOrderReversalSign: true })
        assertMutantRejected(
          () => mut.gradedRpSignErr < 1e-6,
          'M07 exact graded antiperiodic RP sign law',
        )
      },
    },
    {
      id: 'M08',
      name: 'unbalanced_su5_generations_fail_cubic_anomaly',
      description: 'Unbalanced multiplet count (2 copies of 10, 1 copy of 5bar) yields nonzero cubic anomaly +1',
      run: () => {
        const anom = su5TotalCubicAnomalyTs(2, 1)
        assertMutantRejected(() => anom === 0, 'M08 exact SU(5) cubic anomaly balance')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G07', '8/8 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 8, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 8: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G08', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/D4ChiralSU5PfaffianAndGrassmannBlocking.lean',
      'code/compute/physics/d4-chiral-su5-pfaffian-rust/Cargo.toml',
      'code/compute/physics/d4-chiral-su5-pfaffian-rust/src/main.rs',
      'code/compute/physics/d4-chiral-su5-pfaffian.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      scanned += 1
    }
    assert(payload.wall_ms <= 20000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 20000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 5000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 5000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free, Rust=${payload.wall_ms.toFixed(1)} ms, TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'd4-chiral-su5-pfaffian',
          mode: payload.mode,
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`\n=== d4-chiral-su5-pfaffian (${payload.mode}) ===`)
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
