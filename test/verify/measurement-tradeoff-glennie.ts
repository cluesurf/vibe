#!/usr/bin/env tsx
// Fail-closed verifier for measurement-tradeoff-glennie
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  computeBallShellsTs,
  computeCuspShellsTs,
  evaluateAlbertWitnessTs,
  evaluateAssociativeQuaternionG8Ts,
  evaluateCalibratedMeasurementTs,
  evaluateHyperbolicShellTs,
  evaluateOctonionAxiomsTs,
  evaluatePowerLawEnvarianceTs,
  octBasis,
  octMul,
  octNormSq,
  octAdd,
  octSub,
  type MeasurementTradeoffGlenniePayload,
} from '../../code/compute/physics/measurement-tradeoff-glennie'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/measurement-tradeoff-glennie-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as MeasurementTradeoffGlenniePayload
  assert(payload.module === 'measurement-tradeoff-glennie', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/MeasurementTradeoffGlennieZeroAndEnvariance.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close within 60 lines (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_mtge_glennie_degree8_zero_for_all_associative_rings',
      'thm_mtge_reversible_unitary_single_outcome_impossibility',
      'thm_mtge_cyclotomic_envariance_born_uniqueness',
      'thm_mtge_hyperbolic_18D_decoherence_suppression',
      'thm_mtge_verified_certificates_and_tier_c_measurement_boundary',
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
    return `5/5 thm_mtge_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1A Octonion composition/alternativity/non-associativity & associative G_8 = 0
  await runGate('G02', 'Pillar 1A octonion axioms and associative Glennie G_8 = 0 across J_3(C), J_3(H), 9x9, Z[zeta_9][1/6]', () => {
    const p1 = payload.pillar1_glennie_associative_vs_albert
    const oct = p1.octonion_axioms
    assert(oct.norm_mult_max_err < 1e-12, `norm_mult_max_err=${oct.norm_mult_max_err}`)
    assert(oct.left_alt_max_err < 1e-12, `left_alt_max_err=${oct.left_alt_max_err}`)
    assert(oct.right_alt_max_err < 1e-12, `right_alt_max_err=${oct.right_alt_max_err}`)
    assertClose(oct.non_assoc_e1_e2_e4_sum_norm, 0.0, 1e-14, 'non_assoc_sum')
    assertClose(oct.non_assoc_e1_e2_e4_diff_norm, 2.0, 1e-14, 'non_assoc_diff')

    // Independent TS octonion non-associativity parity
    const e1 = octBasis(1)
    const e2 = octBasis(2)
    const e4 = octBasis(4)
    const lhs = octMul(octMul(e1, e2), e4)
    const rhs = octMul(e1, octMul(e2, e4))
    assert(octNormSq(octAdd(lhs, rhs)) === 0, 'TS (e1*e2)*e4 + e1*(e2*e4) != 0')
    assert(octNormSq(octSub(lhs, rhs)) === 4, 'TS ||(e1*e2)*e4 - e1*(e2*e4)||^2 != 4')

    const assoc = p1.associative_audits
    assert(assoc.complex_3x3_max_g8_norm < 1e-11, `J_3(C) max G_8=${assoc.complex_3x3_max_g8_norm}`)
    assert(assoc.quaternion_3x3_max_g8_norm < 1e-11, `J_3(H) max G_8=${assoc.quaternion_3x3_max_g8_norm}`)
    assert(assoc.two_qutrit_9x9_max_g8_norm < 1e-10, `9x9 max G_8=${assoc.two_qutrit_9x9_max_g8_norm}`)
    assert(
      assoc.cyclotomic_z9_3x3_exact_zero_count === assoc.cyclotomic_z9_3x3_trials &&
      assoc.cyclotomic_z9_3x3_trials >= (ALLOW_SMOKE ? 20 : 100),
      `Z[zeta_9][1/6] exact zero mismatch: ${assoc.cyclotomic_z9_3x3_exact_zero_count}/${assoc.cyclotomic_z9_3x3_trials}`,
    )

    // Independent TS J_3(H) associative G_8 = 0 parity
    const tsQuatG8 = evaluateAssociativeQuaternionG8Ts()
    assertClose(tsQuatG8, 0.0, 1e-11, 'TS J_3(H) G_8')

    return `J_3(C) <= ${assoc.complex_3x3_max_g8_norm.toExponential(2)}, J_3(H) <= ${assoc.quaternion_3x3_max_g8_norm.toExponential(2)}, 9x9 <= ${assoc.two_qutrit_9x9_max_g8_norm.toExponential(2)}, Z[zeta_9][1/6] ${assoc.cyclotomic_z9_3x3_exact_zero_count}/${assoc.cyclotomic_z9_3x3_trials} exact zero`
  })

  // Gate 3: Pillar 1B Non-Associative Albert Algebra J_3(O) Countermodel (G_8 != 0)
  await runGate('G03', 'Pillar 1B non-associative Albert algebra J_3(O) countermodel (G_8 != 0) and TS parity', () => {
    const alb = payload.pillar1_glennie_associative_vs_albert.albert_j3o_countermodel
    assert(alb.exact_scaled_d0 === -1280, `d0=${alb.exact_scaled_d0}`)
    assert(alb.exact_scaled_d1 === 1024, `d1=${alb.exact_scaled_d1}`)
    assert(alb.exact_scaled_d2 === 256, `d2=${alb.exact_scaled_d2}`)
    assert(alb.exact_scaled_frob_norm_sq === 7733248, `scaled norm^2=${alb.exact_scaled_frob_norm_sq}`)
    assert(alb.exact_unscaled_frob_norm_sq === 472, `unscaled norm^2=${alb.exact_unscaled_frob_norm_sq}`)
    assert(alb.witness_jordan_identity_exact_zero === true, 'J_3(O) witness must satisfy Jordan identity')
    assert(alb.random_j3o_jordan_identity_max_err < 1e-11, `J_3(O) Jordan identity err=${alb.random_j3o_jordan_identity_max_err}`)
    assert(alb.random_j3o_nonzero_count === alb.random_j3o_trials, `J_3(O) nonzero=${alb.random_j3o_nonzero_count}/${alb.random_j3o_trials}`)
    assert(alb.random_j3o_min_g8_norm > 0.01, `min random J_3(O) G_8 norm too small: ${alb.random_j3o_min_g8_norm}`)

    // Independent TS Albert witness parity
    const tsAlb = evaluateAlbertWitnessTs()
    assertClose(tsAlb.d0, -10.0, 1e-12, 'TS Albert d0')
    assertClose(tsAlb.d1, 8.0, 1e-12, 'TS Albert d1')
    assertClose(tsAlb.d2, 2.0, 1e-12, 'TS Albert d2')
    assertClose(tsAlb.frobNormSq, 472.0, 1e-10, 'TS Albert ||G_8||_F^2')
    assertClose(tsAlb.frobNorm, alb.witness_g8_frob_norm, 1e-11, 'TS vs Rust ||G_8||_F')
    assertClose(tsAlb.jordanIdentityErr, 0.0, 1e-12, 'TS Albert Jordan identity')

    return `J_3(O) witness ||G_8||_F=sqrt(472)=${alb.witness_g8_frob_norm.toFixed(6)} (TS diff <1e-11), ${alb.random_j3o_nonzero_count}/${alb.random_j3o_trials} random triples strictly nonzero`
  })

  // Gate 4: Pillar 2 Hyperbolic >= 18^D Decoherence vs Closed Flat-Box Recurrence
  await runGate('G04', 'Pillar 2 {3,4,3,4} >= 18^D hyperbolic decoherence vs closed flat-box recurrence', () => {
    const p2 = payload.pillar2_hyperbolic_18d_decoherence_vs_flat_box
    assert(p2.shells.length === 11, `Expected 11 shells D=0..10 (got ${p2.shells.length})`)
    assert(p2.hyperbolic_monotone_nonincreasing, 'Hyperbolic coherence must be monotonically nonincreasing')
    assert(p2.d10_coherence_below_1e_6, 'D=10 coherence must be < 1e-6')
    assertClose(p2.asymptotic_purity_deficit, 0.375, 1e-12, 'asymptotic purity deficit')

    const tsCusp = computeCuspShellsTs(10)
    const tsBall = computeBallShellsTs(10)
    for (const row of p2.shells) {
      assert(row.cusp_shell === tsCusp[row.depth], `cusp_shell mismatch at D=${row.depth}`)
      assert(row.ball_shell === tsBall[row.depth], `ball_shell mismatch at D=${row.depth}`)
      assert(row.cusp_ge_18d && row.ball_ge_18d, `18^D lower bound failed at D=${row.depth}`)
      const tsRow = evaluateHyperbolicShellTs(row.depth, 0.75, 0.25)
      assertClose(row.off_diag_coherence, tsRow.off_diag_coherence, 1e-13, `coherence@D=${row.depth}`)
      assert(row.off_diag_coherence <= row.bound_18d_coherence + 1e-15, `exceeded 18^{-D/2} bound at D=${row.depth}`)
    }
    const box = p2.closed_box_comparison
    assert(box.min_coherence < 0.2 * box.initial_coherence, `closed box did not dephase: min=${box.min_coherence}`)
    assert(box.revival_ratio > 0.5, `closed box did not revive: ratio=${box.revival_ratio}`)
    const d10 = p2.shells[10]!
    return `D=0..10 exact (cusp[3]=6034, ball[3]=8376), D=10 |rho_01|=${d10.off_diag_coherence.toExponential(3)} (<1e-6), closed-box revival=${(box.revival_ratio * 100).toFixed(1)}%`
  })

  // Gate 5: Pillar 3 Exact Z[zeta_9][1/6] Envariance, Born q = 2 Uniqueness, Unitary Purity Deficit & Tier C Honesty
  await runGate('G05', 'Pillar 3 exact Z[zeta_9][1/6] envariance, Born q=2 uniqueness, unitary purity deficit and Tier C honesty', () => {
    const p3 = payload.pillar3_cyclotomic_envariance_and_four_way_tradeoff
    assert(p3.cyclotomic_half_coin_exact_norm_sq_a_num === 3 && p3.cyclotomic_half_coin_exact_norm_sq_a_den === 4, 'half-coin |a|^2 != 3/4')
    assert(p3.cyclotomic_half_coin_exact_norm_sq_b_num === 1 && p3.cyclotomic_half_coin_exact_norm_sq_b_den === 4, 'half-coin |b|^2 != 1/4')
    assert(p3.cyclotomic_half_coin_sum_exact_one === true, 'half-coin norm sum != 1')

    assert(p3.q_max_errors['q=2']! < 1e-14, `q=2 error=${p3.q_max_errors['q=2']}`)
    assert(p3.q_max_errors['q=1']! > 0.05, `q=1 failed to violate envariance`)
    assert(p3.q_max_errors['q=3']! > 0.05, `q=3 failed to violate envariance`)
    assert(p3.q_max_errors['q=4']! > 0.05, `q=4 failed to violate envariance`)

    for (const row of p3.power_law_sweep) {
      const ts = evaluatePowerLawEnvarianceTs(row.q, row.m1, row.m2)
      assertClose(row.power_law_prob, ts.power_law_prob, 1e-13, `p_q(${row.q},${row.m1},${row.m2})`)
    }

    assert(p3.unitary_calibration_err < 1e-14, `unitary err=${p3.unitary_calibration_err}`)
    assert(p3.calibrated_measurements.length === 5, `Expected 5 calibrated measurement states`)
    for (const m of p3.calibrated_measurements) {
      assert(m.deficit_err < 1e-13, `${m.label}: deficit_err=${m.deficit_err}`)
      assert(m.purity_deficit > 0, `${m.label}: purity_deficit not strictly positive`)
      assert(m.reduced_rho01_abs < 1e-13, `${m.label}: reduced_rho01_abs=${m.reduced_rho01_abs}`)
      const tsM = evaluateCalibratedMeasurementTs(m.p0, m.p1)
      assertClose(m.purity_deficit, tsM.purityDeficit, 1e-13, `TS deficit@${m.label}`)
    }

    const h = p3.tier_c_honesty
    assert(h.glennie_g8_vanishes_on_all_associative_algebras === true, 'honesty flag 1')
    assert(h.albert_j3o_violates_glennie_g8 === true, 'honesty flag 2')
    assert(h.single_outcome_actualization_derived_from_unitary_alone === false, 'honesty flag 3 must be false')
    assert(h.experience_first_axiom_e_derived_from_unitary_alone === false, 'honesty flag 4 must be false')
    assert(h.key8_born_sampling_remains_explicit_postulate === true, 'honesty flag 5')

    return `Z[zeta_9][1/6] exact 3/4+1/4=1, q=2 err=${p3.q_max_errors['q=2']!.toExponential(1)} vs q=1/3/4 >= ${Math.min(p3.q_max_errors['q=1']!, p3.q_max_errors['q=3']!, p3.q_max_errors['q=4']!).toFixed(3)}, 5/5 unitary purity deficits exact`
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'project_albert_witness_to_quaternions_kills_g8',
      description: 'Projecting the J_3(O) witness onto associative J_3(H) collapses ||G_8||_F from sqrt(472) to 0',
      run: () => {
        const mut = evaluateAlbertWitnessTs({ projectToQuaternions: true })
        assertMutantRejected(() => mut.frobNorm > 1.0, 'M01 Albert J_3(O) witness requires non-associative octonion components')
      },
    },
    {
      id: 'M02',
      name: 'corrupt_fano_plane_sign_breaks_octonion_composition_and_alternativity',
      description: 'Flipping one Fano-plane triple orientation breaks octonion 8-square composition N(ab)=N(a)N(b) and alternativity (aa)b=a(ab)',
      run: () => {
        const clean = evaluateOctonionAxiomsTs()
        assert(clean.normMultErr < 1e-12 && clean.leftAltErr < 1e-12 && clean.rightAltErr < 1e-12, 'clean octonion axioms must pass')
        const mut = evaluateOctonionAxiomsTs({ corruptFanoSign: true })
        assertMutantRejected(
          () => mut.normMultErr < 1e-9 && mut.leftAltErr < 1e-9 && mut.rightAltErr < 1e-9,
          'M02 Fano sign corruption breaks octonion composition and alternativity',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupt_glennie_h8_coefficient_breaks_associative_zero',
      description: 'Changing Glennie H_8 leading coefficient from 2 to 1 destroys associative vanishing G_8 = 0 on J_3(H)',
      run: () => {
        const norm = evaluateAssociativeQuaternionG8Ts({ h8LeadCoeff: 1.0 })
        assertMutantRejected(() => norm < 1e-8, 'M03 associative Glennie G_8 = 0 requires exact coefficient 2')
      },
    },
    {
      id: 'M04',
      name: 'born_power_law_q1_violates_envariance',
      description: 'Exponent q = 1 violates exact rational fine-graining envariance on the 1:3 Z[zeta_9][1/6] split',
      run: () => {
        const mut = evaluatePowerLawEnvarianceTs(1.0, 1, 3)
        assertMutantRejected(() => mut.abs_err < 1e-6, 'M04 q=1 violates envariance Born uniqueness')
      },
    },
    {
      id: 'M05',
      name: 'born_power_law_q3_violates_envariance',
      description: 'Exponent q = 3 violates exact rational fine-graining envariance on the 1:3 Z[zeta_9][1/6] split',
      run: () => {
        const mut = evaluatePowerLawEnvarianceTs(3.0, 1, 3)
        assertMutantRejected(() => mut.abs_err < 1e-6, 'M05 q=3 violates envariance Born uniqueness')
      },
    },
    {
      id: 'M06',
      name: 'downgrade_hyperbolic_18d_sink_to_euclidean_d4_growth',
      description: 'Replacing {3,4,3,4} >= 18^D cusp growth with Euclidean polynomial growth 24*D^3 fails < 1e-6 coherence at D=10',
      run: () => {
        const mut = evaluateHyperbolicShellTs(10, 0.75, 0.25, { downgradeToEuclideanD4: true })
        assertMutantRejected(
          () => mut.cusp_ge_18d && mut.off_diag_coherence < 1e-6,
          'M06 Euclidean polynomial growth fails >= 18^D hyperbolic decoherence bound',
        )
      },
    },
    {
      id: 'M07',
      name: 'non_orthogonal_pointer_overlap_breaks_exact_purity_deficit',
      description: 'Giving pointer states non-zero overlap 0.5 breaks the exact calibrated purity deficit 2*p0*p1',
      run: () => {
        const mut = evaluateCalibratedMeasurementTs(0.75, 0.25, { pointerOverlap: 0.5 })
        assertMutantRejected(() => mut.deficitErr < 1e-6, 'M07 non-orthogonal pointers violate exact 2*p0*p1 deficit')
      },
    },
    {
      id: 'M08',
      name: 'forcing_pure_single_outcome_violates_unitary_purity_deficit',
      description: 'Forcing a pure single-outcome post-state (purity 1, deficit 0) contradicts linear calibrated unitary deficit 3/8',
      run: () => {
        const mut = evaluateCalibratedMeasurementTs(0.75, 0.25, { forcePureCollapse: true })
        assertMutantRejected(
          () => mut.purityDeficit > 0.1 && mut.deficitErr < 1e-6,
          'M08 unitary linear measurement cannot produce zero purity deficit on strict superposition',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', '8/8 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 8, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 7: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G07', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/MeasurementTradeoffGlennieZeroAndEnvariance.lean',
      'code/compute/physics/measurement-tradeoff-glennie-rust/Cargo.toml',
      'code/compute/physics/measurement-tradeoff-glennie-rust/src/main.rs',
      'code/compute/physics/measurement-tradeoff-glennie.ts',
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
    assert(payload.wall_ms <= 15000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 15000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 5000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 5000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free, Rust=${payload.wall_ms.toFixed(1)} ms (<=15000 ms), TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'measurement-tradeoff-glennie',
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
    console.log(`\n=== measurement-tradeoff-glennie (${payload.mode}) ===`)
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
