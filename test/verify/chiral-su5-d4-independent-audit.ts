#!/usr/bin/env tsx
// Fail-closed verifier for chiral-su5-d4-independent-audit
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditAdmissibilityAndBinomialTs,
  auditLuShaoRpTransferTs,
  auditStageFactorAndObstructionTs,
  auditSu5CubicAnomalyTs,
  auditWilsonMassWindowsAndHeatDonorTs,
  type ChiralSu5AuditPayload,
} from '../../code/compute/physics/chiral-su5-d4-independent-audit'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/chiral-su5-d4-independent-audit-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as ChiralSu5AuditPayload
  assert(
    payload.module === 'chiral-su5-d4-independent-audit',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/ChiralSU5D4AuditAndObstructions.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 58, `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_csau_admissibility_cliff_and_binomial_correlation_length',
      'thm_csau_stage_invertibility_threshold_and_rank_obstruction',
      'thm_csau_finite_u_heat_donor_mirror_leakage_and_lu_shao_gap',
      'thm_csau_d4_vs_z4_wilson_doubler_mass_windows',
      'thm_csau_verified_audit_certificates_and_tier_c_boundary',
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
    return `5/5 thm_csau_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Stress Test 1 Admissibility Cliff, Gap Collapse, and Wilson MC at beta = 20, 30, 50
  await runGate('G02', 'Stress Test 1 admissibility cliff, gap collapse, and Wilson MC beta audit', () => {
    const s1 = payload.stress1_admissibility_cliff
    assertClose(s1.coarsened_plaq_limit, 1 / 15360, 1e-15, 'coarsened_plaq_limit')
    assertClose(s1.plaq_bound_threshold, 1 / 60, 1e-15, 'plaq_bound_threshold')
    assert(s1.roughness_sweep.length >= (ALLOW_SMOKE ? 6 : 9), 'Roughness sweep too short')
    assert(s1.wilson_mc_audit.length === 6, `Expected 6 MC ensembles (3 betas x 2 lattices), got ${s1.wilson_mc_audit.length}`)
    assert(
      s1.all_mc_ensembles_violate_1_over_15360_by_100pct,
      'Standard finite-beta Wilson MC ensembles must show 100% violation of 1/15360 mask',
    )
    for (const mc of s1.wilson_mc_audit) {
      assertClose(mc.frac_violating_1_over_15360, 1.0, 1e-12, `${mc.lattice} beta=${mc.beta} viol 1/15360`)
      assert(mc.mean_plaq_dev_op > 0.1, `${mc.lattice} beta=${mc.beta} mean dev unexpectedly tiny`)
      assert(mc.estimated_beta_needed_for_1_over_15360 > 1e7, 'Estimated beta for 1/15360 should exceed 1e7')
    }
    const ts1 = auditAdmissibilityAndBinomialTs()
    assertClose(ts1.coarsenedLimit, s1.coarsened_plaq_limit, 1e-15, 'TS vs Rust 1/15360')
    assert(ts1.pow512 > 1 / 3 && ts1.xiAnalytic > 511, 'Binomial decay envelope mismatch')
    assertClose(ts1.gapAtOneSixtieth, 0.5, 1e-15, 'Gap at 1/60')
    assertClose(ts1.gapAtOneThirtieth, 0.0, 1e-15, 'Gap collapse at 1/30')
    return `${s1.roughness_sweep.length} roughness levels, 6/6 MC ensembles (beta=20,30,50) violate 1/15360 by 100%, Haar gap D4=${s1.d4_haar_gap.toFixed(3)} Z4=${s1.z4_haar_gap.toFixed(3)}`
  })

  // Gate 3: Stress Test 2 Q != 0 Instanton Sector & stage(P, C(u)) Singularity
  await runGate('G03', 'Stress Test 2 Q != 0 instanton sector and stage(P, C(u)) rank collapse', () => {
    const s2 = payload.stress2_instanton_stage_singularity
    assert(s2.q0_overlap_index === 0, `Expected Q=0 index 0, got ${s2.q0_overlap_index}`)
    assert(s2.q0_invertible_below_one_third, `Smooth Q=0 must stay invertible below 1/3 (comm=${s2.q0_comm_norm})`)
    assert(s2.instanton_overlap_index !== 0, `Instanton must carry nonzero overlap index (got ${s2.instanton_overlap_index})`)
    assert(s2.instanton_stabilized_e5_comm_norm < 1e-10, `Stabilizer frame e5 must commute (got ${s2.instanton_stabilized_e5_comm_norm})`)
    assert(s2.instanton_charged_e1_comm_norm > 1 / 3, `Charged frame e1 in Q!=0 must exceed 1/3 threshold (got ${s2.instanton_charged_e1_comm_norm})`)
    assert(s2.crossing_cross_stage_sigma_min < 1e-6, `Spectral-flow crossing stage must collapse sigma_min -> 0 (got ${s2.crossing_cross_stage_sigma_min})`)
    assert(s2.algebraic_theorem2_witness_comm_norm >= 1.0 - 1e-12, `Theorem 2 witness comm must hit 1.0`)
    assert(s2.algebraic_theorem2_witness_sigma_min < 1e-6, `Theorem 2 witness sigma_min must collapse to 0 (got ${s2.algebraic_theorem2_witness_sigma_min})`)

    const ts2 = auditStageFactorAndObstructionTs()
    assert(ts2.factorErr < 1e-14, `TS stage factorization err ${ts2.factorErr}`)
    assert(ts2.smoothCommNorm < 1 / 3 && ts2.smoothInvNorm <= ts2.neumannBound + 1e-12, 'TS Neumann bound failed')
    assert(ts2.crossingCommNorm >= 1 - 1e-12 && ts2.crossingDetAbs < 1e-12, 'TS crossing obstruction failed')
    return `Q=0 comm=${s2.q0_comm_norm.toExponential(2)} (inv), Q!=0 idx=${s2.instanton_overlap_index}, e5_comm=${s2.instanton_stabilized_e5_comm_norm.toExponential(2)}, e1_comm=${s2.instanton_charged_e1_comm_norm.toFixed(3)}, crossing sigma_min=${s2.crossing_cross_stage_sigma_min.toExponential(2)}`
  })

  // Gate 4: Stress Test 3 Mass Windows (D_4 vs Z^4) & Finite-u Heat-Kernel Donor Mirror Leakage
  await runGate('G04', 'Stress Test 3 D_4 vs Z^4 doubler windows and finite-u heat donor mirror leakage', () => {
    const s3 = payload.stress3_mass_window_and_heat_donor
    assertClose(s3.d4_wilson_band_max, 8 / 3, 1e-14, 'D_4 Wilson band max')
    assertClose(s3.z4_wilson_band_max, 8.0, 1e-14, 'Z^4 Wilson band max')
    assertClose(s3.d4_m0_1_cond_hw_sq, 50 / 9, 1e-9, 'D_4 free m0=1 cond(H_W^2)')
    assertClose(s3.z4_m0_1_cond_hw_sq, 49.0, 1e-9, 'Z^4 free m0=1 cond(H_W^2)')
    assert(s3.cond_improvement_factor_d4_over_z4 > 8.5, `Expected >8.5x cond improvement on D_4, got ${s3.cond_improvement_factor_d4_over_z4}`)
    assert(s3.heat_donor_sweep.length === 6, 'Expected 6 cooling times u')
    for (const pt of s3.heat_donor_sweep) {
      assert(pt.d4_smooth_mirror_leakage > 0, `Finite u=${pt.u} mirror leakage must be strictly positive`)
      assert(pt.d4_rough_mirror_leakage > pt.d4_smooth_mirror_leakage, `Rough background must have larger mirror leakage at u=${pt.u}`)
      assertClose(pt.d4_smooth_handedness_op_err, pt.d4_smooth_op_err, 1e-11, `Handedness distortion at u=${pt.u}`)
    }
    const ts3 = auditWilsonMassWindowsAndHeatDonorTs()
    assertClose(ts3.d4CondM01, s3.d4_m0_1_cond_hw_sq, 1e-9, 'TS vs Rust D_4 cond(H_W^2)')
    assertClose(ts3.z4CondM01, s3.z4_m0_1_cond_hw_sq, 1e-9, 'TS vs Rust Z^4 cond(H_W^2)')
    assert(ts3.donorPosErr < ts3.donorExpBound && ts3.donorMirrorLeakage > 0, 'TS heat donor checks failed')
    assertClose(ts3.donorZeroModeWeight, 0.5, 1e-15, 'TS zero-mode donor weight')
    return `cond(H_W^2) D4=${s3.d4_m0_1_cond_hw_sq.toFixed(3)} vs Z4=${s3.z4_m0_1_cond_hw_sq.toFixed(3)} (${s3.cond_improvement_factor_d4_over_z4.toFixed(2)}x), rough u=1 mirror_leak=${s3.heat_donor_sweep[1]!.d4_rough_mirror_leakage.toExponential(2)}`
  })

  // Gate 5: Stress Test 4 Direct Finite-Cutoff Lu-Shao RP Audit (Actual Overlap X_s vs 5D Donor Z_s)
  await runGate('G05', 'Stress Test 4 Lu-Shao finite-cutoff RP audit (overlap X_s vs local donor Z_s)', () => {
    const s4 = payload.stress4_lu_shao_rp_audit
    assert(s4.both_unbuffered_overlaps_violate_rp, 'Both unbuffered overlaps (Z^4 and D_4) must exhibit negative RP eigenvalues')
    assert(s4.z4_d0_overlap_lambda_min < -1e-6, `Z^4 unbuffered overlap lambda_min not negative: ${s4.z4_d0_overlap_lambda_min}`)
    assert(s4.d4_d0_overlap_lambda_min < -1e-6, `D_4 unbuffered overlap lambda_min not negative: ${s4.d4_d0_overlap_lambda_min}`)
    assert(s4.all_local_5d_donors_are_psd, 'Local buffered RP donor must be PSD')
    assert(s4.z4_negativity_shrinks_with_buffer && s4.d4_negativity_shrinks_with_buffer, 'Overlap RP negativity must shrink with time buffer d')

    const ts4 = auditLuShaoRpTransferTs()
    assert(ts4.rpBoundValid, 'TS Lu-Shao two-functional RP transfer check failed')
    return `unbuffered overlap lambda_min: Z4=${s4.z4_d0_overlap_lambda_min.toExponential(3)}, D4=${s4.d4_d0_overlap_lambda_min.toExponential(3)}; all local donors PSD=${s4.all_local_5d_donors_are_psd}`
  })

  // Gate 6: Stress Test 5 Path-Averaged spark/accord Locality & su(5) Anomaly Ward Identity + Dossier
  await runGate('G06', 'Stress Test 5 accord link locality, su(5) anomaly Ward identity, and audit dossier', () => {
    const s5 = payload.stress5_locality_and_anomaly_ward
    assert(s5.d4_xi_actual > 0 && s5.d4_xi_actual < 10, `D_4 xi_actual out of expected local range: ${s5.d4_xi_actual}`)
    assert(s5.z4_xi_actual > 0 && s5.z4_xi_actual < 10, `Z^4 xi_actual out of expected local range: ${s5.z4_xi_actual}`)
    assertClose(s5.openai_xi_analytic_bound, -1 / Math.log(511 / 512), 1e-9, 'openai_xi_analytic_bound')
    assert(s5.d4_conservatism_factor > 50, `Expected >50x conservatism ratio vs 511/512 bound, got ${s5.d4_conservatism_factor}`)
    assert(s5.su5_cubic_d_max_10_plus_5bar < 1e-13, `10+5bar cubic anomaly not cancelled: ${s5.su5_cubic_d_max_10_plus_5bar}`)
    assert(s5.su5_cubic_d_max_10_only > 0.1 && s5.su5_cubic_d_max_5bar_only > 0.1, 'Single-rep anomalous controls must be nonzero')
    assert(Math.abs(s5.lattice_anomaly_ward_10_plus_5bar) < 1e-11, `Lattice Ward identity on 10+5bar failed: ${s5.lattice_anomaly_ward_10_plus_5bar}`)
    assert(Math.abs(s5.lattice_anomaly_ward_10_only) > 0.1 && Math.abs(s5.lattice_anomaly_ward_5bar_only) > 0.1, 'Lattice Ward single-rep controls must be nonzero')
    assert(s5.accord_local_su5_gauge_invariance_err < 1e-11, `accord local SU(5) gauge invariance err ${s5.accord_local_su5_gauge_invariance_err}`)

    const ts5 = auditSu5CubicAnomalyTs()
    assert(ts5.maxCubicTotal < 1e-14 && ts5.maxCubicTenOnly > 1 && ts5.maxCubicFiveBarOnly > 1, 'TS su(5) cubic anomaly mirror failed')

    const notePath = resolve(ROOT, 'note/chiral-su5-d4-independent-audit.md')
    assert(existsSync(notePath), `Missing audit dossier: ${notePath}`)
    const noteText = readFileSync(notePath, 'utf8')
    assert(noteText.length > 1500, 'Audit dossier is unexpectedly short')
    assert(!/\u2014/.test(noteText), 'Em-dash forbidden in audit dossier')
    assert(!/;/.test(noteText), 'Semicolon forbidden in audit dossier')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(noteText), 'Forbidden terminology found in audit dossier')
    return `xi_actual D4=${s5.d4_xi_actual.toFixed(2)} Z4=${s5.z4_xi_actual.toFixed(2)} vs analytic ${s5.openai_xi_analytic_bound.toFixed(1)} (${s5.d4_conservatism_factor.toFixed(0)}x), Ward 10+5bar=${s5.lattice_anomaly_ward_10_plus_5bar.toExponential(2)} vs 10-only=${s5.lattice_anomaly_ward_10_only.toFixed(3)}`
  })

  // Gate 7: Candid Tier C Honesty Flags
  await runGate('G07', 'Candid Tier C chiral audit boundary flags', () => {
    const h = payload.tier_c_honesty
    assert(h.admissibility_cliff_1_over_15360_verified === true, 'admissibility_cliff flag must be true')
    assert(h.lu_shao_unbuffered_rp_negativity_observed === true, 'lu_shao_negativity flag must be true')
    assert(h.local_5d_donor_rp_positivity_verified === true, 'local_5d_donor_psd flag must be true')
    assert(h.su5_anomaly_cancellation_verified === true, 'su5_anomaly_cancellation flag must be true')
    assert(h.infinite_volume_continuum_unquenched_chiral_gauge_proved === false, 'infinite_volume flag must be candidly false')
    assert(h.all_coupling_mirror_decoupling_proved === false, 'mirror_decoupling flag must be candidly false')
    assert(h.finite_beta_mc_compatibility_of_1_over_15360_mask === false, 'finite_beta_mc_compatibility flag must be candidly false')
    return 'All 7 Tier C honesty flags strictly candid (3 open/negative boundaries explicitly false)'
  })

  // Gate 8: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'wrong_coarsening_factor_breaks_1_over_15360_cliff',
      description: 'Using coarsenFactor=64 instead of 256 violates exact 1/15360 elementary plaquette cliff',
      run: () => {
        const mut = auditAdmissibilityAndBinomialTs({ coarsenFactor: 64 })
        assertMutantRejected(
          () => Math.abs(mut.coarsenedLimit - 1 / 15360) < 1e-12,
          'M01 exact 1/15360 coarsened cliff',
        )
      },
    },
    {
      id: 'M02',
      name: 'fast_decay_base_violates_binomial_511_512_envelope',
      description: 'Replacing rho=511/512 with 1/2 collapses (rho)^512 below 1/3 and xi below 511',
      run: () => {
        const mut = auditAdmissibilityAndBinomialTs({ decayBase: 0.5 })
        assertMutantRejected(
          () => mut.pow512 > 1 / 3 && mut.xiAnalytic >= 511,
          'M02 exact 511/512 binomial envelope',
        )
      },
    },
    {
      id: 'M03',
      name: 'flip_stage_complementary_sign_breaks_algebraic_factorization',
      description: 'Flipping the sign of (1-P) C (1-P^*) destroys stage(P,C) C^dag = I + (2P-I)(Q-P)',
      run: () => {
        const mut = auditStageFactorAndObstructionTs({ flipStageSign: true })
        assertMutantRejected(() => mut.factorErr < 1e-9, 'M03 stage(P, C) factorization identity')
      },
    },
    {
      id: 'M04',
      name: 'disable_spectral_flow_mode_flip_hides_rank_collapse',
      description: 'Removing the mode flip leaves det(stage) = 1 instead of 0 and comm = 0 instead of 1',
      run: () => {
        const mut = auditStageFactorAndObstructionTs({ disableCrossingFlip: true })
        assertMutantRejected(
          () => mut.crossingCommNorm >= 1 - 1e-9 && mut.crossingDetAbs < 1e-9,
          'M04 spectral-flow rank-collapse obstruction',
        )
      },
    },
    {
      id: 'M05',
      name: 'wrong_d4_wilson_normalization_breaks_8_over_3_band',
      description: 'Changing D_4 Wilson normalization from 1/6 to 1/4 breaks exact W_max = 8/3',
      run: () => {
        const mut = auditWilsonMassWindowsAndHeatDonorTs({ d4NormScale: 0.25 })
        assertMutantRejected(
          () => Math.abs(mut.d4MaxWilson - 8 / 3) < 1e-9,
          'M05 exact D_4 Wilson band upper bound 8/3',
        )
      },
    },
    {
      id: 'M06',
      name: 'invert_heat_donor_exponent_sign_breaks_positive_mode_convergence',
      description: 'Flipping exp(u H_W) to exp(-u H_W) breaks 1 - w(u, Delta) < exp(-2 u Delta)',
      run: () => {
        const mut = auditWilsonMassWindowsAndHeatDonorTs({ corruptDonorSign: true })
        assertMutantRejected(
          () => mut.donorPosErr < mut.donorExpBound,
          'M06 finite-u heat donor positive-mode convergence',
        )
      },
    },
    {
      id: 'M07',
      name: 'inject_donor_negativity_breaks_lu_shao_rp_transfer',
      description: 'Perturbing G_Z to -0.05 violates G_Z >= 0 donor positivity in RP transfer bound',
      run: () => {
        const mut = auditLuShaoRpTransferTs({ injectDonorDefect: 0.05 })
        assertMutantRejected(() => mut.rpBoundValid, 'M07 Lu-Shao two-functional RP transfer')
      },
    },
    {
      id: 'M08',
      name: 'drop_fivebar_multiplet_breaks_su5_cubic_anomaly_cancellation',
      description: 'Dropping 5bar leaves nonzero cubic anomaly d^{abc} != 0 and net anomaly +1',
      run: () => {
        const mut = auditSu5CubicAnomalyTs({ dropFiveBar: true })
        assertMutantRejected(
          () => mut.maxCubicTotal < 1e-12 && mut.netAnomalyInteger === 0,
          'M08 SU(5) 10+5bar cubic anomaly cancellation',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G08', '8/8 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 8, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 9: Repo hygiene leak scan, zero "core" check, and runtime/RSS budget
  await runGate('G09', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/ChiralSU5D4AuditAndObstructions.lean',
      'code/compute/physics/chiral-su5-d4-independent-audit-rust/src/main.rs',
      'code/compute/physics/chiral-su5-d4-independent-audit.ts',
      'note/chiral-su5-d4-independent-audit.md',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    const coreRe = new RegExp('\\bco' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!coreRe.test(content), `Forbidden terminology detected in ${rel}`)
      scanned += 1
    }
    assert(payload.wall_ms <= 30000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 30000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 5000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 5000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files clean, Rust=${payload.wall_ms.toFixed(1)} ms, TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'chiral-su5-d4-independent-audit',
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
    console.log(`\n=== chiral-su5-d4-independent-audit (${payload.mode}) ===`)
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
