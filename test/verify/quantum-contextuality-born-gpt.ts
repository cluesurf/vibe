#!/usr/bin/env tsx
// Fail-closed verifier for quantum-contextuality-born-gpt
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluateCabello18RayTs,
  evaluateCloningCeilingTs,
  evaluateMultipartiteLqMarginalTs,
  evaluatePeresMerminTs,
  evaluateYuOhQutritTs,
  type QuantumContextualityBornGptPayload,
} from '../../code/compute/physics/quantum-contextuality-born-gpt'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/quantum-contextuality-born-gpt-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as QuantumContextualityBornGptPayload
  assert(payload.module === 'quantum-contextuality-born-gpt', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/QuantumContextualityNoCloningAndBornGPT.lean')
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
      'thm_qcnb_peres_mermin_magic_square_contextuality',
      'thm_qcnb_cabello_18ray_d4_kochen_specker_obstruction',
      'thm_qcnb_unitary_no_cloning_and_no_deleting',
      'thm_qcnb_multipartite_gpt_marginal_consistency_excludes_mu_sq',
      'thm_qcnb_qutrit_yu_oh_and_tier_c_contextuality_boundary',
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
    return `5/5 thm_qcnb_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 Peres-Mermin Magic Square (Rust + TS parity)
  await runGate('G02', 'Pillar 1 Peres-Mermin magic square observables and 512-assignment obstruction', () => {
    const p1 = payload.pillar1_peres_mermin_magic_square
    assert(p1.n_observables === 9, `n_observables=${p1.n_observables}`)
    assert(p1.max_involution_err < 1e-14, `max_involution_err=${p1.max_involution_err}`)
    assert(p1.max_row_commutator_err < 1e-14, `max_row_commutator_err=${p1.max_row_commutator_err}`)
    assert(p1.max_col_commutator_err < 1e-14, `max_col_commutator_err=${p1.max_col_commutator_err}`)
    assert(p1.faer_cross_check_max_err < 1e-14, `faer_cross_check_max_err=${p1.faer_cross_check_max_err}`)
    for (const err of [...p1.row_product_errs, ...p1.col_product_errs]) {
      assert(err < 1e-14, `product err=${err}`)
    }
    for (const ev of p1.quantum_pm_eigenvalues) {
      assertClose(ev, 6.0, 1e-13, 'PM quantum eigenvalue')
    }
    assert(p1.classical_total_assignments === 512, `classical_total=${p1.classical_total_assignments}`)
    assert(p1.classical_satisfying_assignments === 0, `classical_sat=${p1.classical_satisfying_assignments}`)
    assert(p1.classical_max_constraints_satisfied === 5, `max_constraints=${p1.classical_max_constraints_satisfied}`)
    assert(p1.classical_max_pm_score === 4, `classical_max_pm_score=${p1.classical_max_pm_score}`)
    assertClose(p1.quantum_minus_classical_gap, 2.0, 1e-13, 'PM gap')

    const ts = evaluatePeresMerminTs()
    assert(ts.maxInvolutionErr < 1e-14, `TS involution=${ts.maxInvolutionErr}`)
    assert(ts.maxCommutatorErr < 1e-14, `TS commutator=${ts.maxCommutatorErr}`)
    assert(ts.maxProductErr < 1e-14, `TS product=${ts.maxProductErr}`)
    assert(ts.col2IsNegId, 'TS col2 != -I_4')
    assert(ts.classicalSatisfying === 0 && ts.classicalMaxScore === 4, 'TS PM classical mismatch')

    return `9 observables, 0.0 commutator/faer err, 0/512 classical (max 5/6, score 4 vs quantum 6)`
  })

  // Gate 3: Pillar 2A Cabello 18-Ray D_4 Kochen-Specker Obstruction (Rust + TS parity)
  await runGate('G03', 'Pillar 2A Cabello 18-ray D_4 Kochen-Specker set and 262,144-coloring obstruction', () => {
    const c = payload.pillar2_cabello_18ray_and_yu_oh_qutrit.cabello_18ray_d4
    assert(c.n_rays === 18 && c.n_tetrads === 9, `rays=${c.n_rays}, tetrads=${c.n_tetrads}`)
    assert(c.primal_d4_root_count === 9 && c.dual_24cell_vertex_count === 9, '9+9 D_4 split failed')
    assert(c.all_norms_in_2_4, 'norm^2 not in {2, 4}')
    assert(c.tetrad_orthogonality_violations === 0, `orth_violations=${c.tetrad_orthogonality_violations}`)
    assert(c.all_ray_multiplicities_equal_two, 'ray multiplicity != 2')
    assert(c.total_binary_colorings_searched === 262144, `searched=${c.total_binary_colorings_searched}`)
    assert(c.valid_ks_colorings === 0, `valid_ks=${c.valid_ks_colorings}`)
    assert(c.max_tetrads_satisfied === 8, `max_tetrads=${c.max_tetrads_satisfied}`)

    const ts = evaluateCabello18RayTs()
    assert(ts.allNormsIn24 && ts.orthViolations === 0 && ts.allMultTwo, 'TS Cabello geometry mismatch')
    assert(ts.validKsColorings === 0 && ts.maxTetradsSatisfied === 8, 'TS Cabello search mismatch')

    return `18 rays (9 D_4 + 9 dual), 9 orthogonal tetrads, mult=2, 0/262144 valid KS colorings (max 8/9)`
  })

  // Gate 4: Pillar 2B Yu-Oh 13-Ray Qutrit (C^3) State-Independent Contextuality (Rust + TS parity)
  await runGate('G04', 'Pillar 2B Yu-Oh 13-ray qutrit (C^3) state-independent contextuality', () => {
    const y = payload.pillar2_cabello_18ray_and_yu_oh_qutrit.yu_oh_13ray_qutrit
    assert(y.n_rays === 13 && y.n_orthogonality_edges === 24, `rays=${y.n_rays}, edges=${y.n_orthogonality_edges}`)
    assert(y.max_reflection_involution_err < 1e-14, `inv_err=${y.max_reflection_involution_err}`)
    assert(y.max_orthogonal_commutator_err < 1e-14, `comm_err=${y.max_orthogonal_commutator_err}`)
    assert(y.projector_sum_err_from_13_3 < 1e-13, `proj_sum_err=${y.projector_sum_err_from_13_3}`)
    assert(y.c_yo_err_from_25_3 < 1e-13, `c_yo_err=${y.c_yo_err_from_25_3}`)
    assertClose(y.c_yo_quantum_value, 25 / 3, 1e-12, 'C_YO quantum value')
    assert(y.total_pm1_assignments_searched === 8192, `yo_searched=${y.total_pm1_assignments_searched}`)
    assert(y.classical_max_c_yo_twice_int === 16, `yo_max_twice=${y.classical_max_c_yo_twice_int}`)
    assertClose(y.classical_max_c_yo, 8.0, 1e-14, 'C_YO classical max')
    assert(y.triad_complete_classical_max === 4, `triad_max=${y.triad_complete_classical_max}`)
    assertClose(y.triad_complete_quantum_value, 13 / 3, 1e-12, 'triad quantum value')

    const ts = evaluateYuOhQutritTs()
    assert(ts.nRays === 13 && ts.nEdges === 24, 'TS Yu-Oh graph mismatch')
    assertClose(ts.quantumCyoTraceDiv3, 25 / 3, 1e-12, 'TS C_YO trace/3')
    assertClose(ts.classicalMaxCyo, 8.0, 1e-14, 'TS C_YO classical max')
    assert(ts.quantumExceedsClassical && ts.triadCompleteClassicalMax === 4, 'TS Yu-Oh violation mismatch')

    return `13 rays, 24 edges, C_YO=(25/3)I_3 vs classical 8 (gap 1/3), triad-complete 4 vs 13/3`
  })

  // Gate 5: Pillar 3 No-Cloning Ceiling, Multipartite Born q = 2 vs mu_sq & Tier C Honesty
  await runGate('G05', 'Pillar 3 no-cloning ceilings, multipartite SU(2)/SU(3) Born q=2 vs mu_sq, and Tier C honesty', () => {
    const p3 = payload.pillar3_no_cloning_and_multipartite_born_gpt

    // Cloning ceilings
    assert(p3.qubit_cloning_ceiling.isometry_unitarity_err < 1e-14, 'qubit cloner not isometric')
    assertClose(p3.qubit_cloning_ceiling.mean_clone1_fidelity, 5 / 6, 1e-12, 'qubit clone1 fidelity')
    assertClose(p3.qubit_cloning_ceiling.mean_clone2_fidelity, 5 / 6, 1e-12, 'qubit clone2 fidelity')
    assert(p3.qubit_cloning_ceiling.strictly_below_exact_cloning, 'qubit cloning ceiling flag false')

    assert(p3.qutrit_cloning_ceiling.isometry_unitarity_err < 1e-14, 'qutrit cloner not isometric')
    assertClose(p3.qutrit_cloning_ceiling.mean_clone1_fidelity, 3 / 4, 1e-12, 'qutrit clone1 fidelity')
    assertClose(p3.qutrit_cloning_ceiling.mean_clone2_fidelity, 3 / 4, 1e-12, 'qutrit clone2 fidelity')
    assert(p3.qutrit_cloning_ceiling.strictly_below_exact_cloning, 'qutrit cloning ceiling flag false')

    assert(p3.cyclotomic_qutrit_overlap_num === 3 && p3.cyclotomic_qutrit_overlap_den === 4, 'overlap != 3/4')
    assertClose(p3.cyclotomic_no_cloning_obstruction, 3 / 16, 1e-14, 'no-cloning obstruction')

    // Exact rational mu_sq defects
    assert(p3.exact_mu_sq_half_coin_bob_id_num === 45 && p3.exact_mu_sq_half_coin_bob_id_den === 53, 'mu_sq Bob I != 45/53')
    assert(p3.exact_mu_sq_half_coin_bob_rot_num === 72 && p3.exact_mu_sq_half_coin_bob_rot_den === 77, 'mu_sq Bob rot != 72/77')
    assert(p3.exact_mu_sq_half_coin_defect_num === 351 && p3.exact_mu_sq_half_coin_defect_den === 4081, 'mu_sq defect != 351/4081')
    assert(p3.exact_mu_sq_hadamard_defect_num === 1 && p3.exact_mu_sq_hadamard_defect_den === 3, 'Hadamard defect != 1/3')

    // SU(2) and SU(3) sweeps
    for (const sw of [p3.su2_marginal_sweep, p3.su3_marginal_sweep]) {
      assert(sw.n_unitaries >= 100, `${sw.local_group} n_unitaries=${sw.n_unitaries} < 100`)
      assert(sw.max_unitarity_err < 1e-12, `${sw.local_group} unitarity_err=${sw.max_unitarity_err}`)
      assert(sw.born_q2_max_marginal_defect <= 1e-15, `${sw.local_group} q=2 defect=${sw.born_q2_max_marginal_defect}`)
      assert(
        sw.mu_sq_q4_violations_count === sw.n_unitaries,
        `${sw.local_group} mu_sq violations=${sw.mu_sq_q4_violations_count}/${sw.n_unitaries}`,
      )
      assert(sw.mu_sq_q4_max_marginal_defect > 0.05, `${sw.local_group} max mu_sq defect too small`)
    }

    // Exponent sweep TS parity
    assert(p3.q_max_defects['q=2']! <= 1e-15, `q=2 defect=${p3.q_max_defects['q=2']}`)
    assert(p3.q_max_defects['q=1']! > 0.05, 'q=1 defect too small')
    assert(p3.q_max_defects['q=4']! > 0.05, 'q=4 defect too small')
    for (const row of p3.q_exponent_sweep) {
      const ts = evaluateMultipartiteLqMarginalTs(row.q)
      assertClose(row.bob_id_alice0, ts.bobIdAlice0, 1e-12, `bob_id q=${row.q}`)
      assertClose(row.bob_rot_alice0, ts.bobRotAlice0, 1e-12, `bob_rot q=${row.q}`)
      assertClose(row.abs_marginal_defect, ts.absDefect, 1e-12, `defect q=${row.q}`)
    }

    // Tier C honesty flags
    const h = p3.tier_c_honesty
    assert(h.peres_mermin_state_independent_contextuality_proved === true, 'honesty 1')
    assert(h.cabello_18ray_d4_ks_obstruction_proved === true, 'honesty 2')
    assert(h.yu_oh_13ray_qutrit_contextuality_proved === true, 'honesty 3')
    assert(h.unitary_no_cloning_and_no_deleting_proved === true, 'honesty 4')
    assert(h.multipartite_born_q2_uniqueness_excludes_mu_sq === true, 'honesty 5')
    assert(h.single_shot_actualization_derived_from_contextuality_and_born_alone === false, 'honesty 6 must be false')
    assert(h.experience_first_axiom_e_derived_from_contextuality_alone === false, 'honesty 7 must be false')
    assert(h.key8_born_sampling_remains_explicit_postulate === true, 'honesty 8')

    return `cloning 5/6 & 3/4, mu_sq defects 351/4081 & 1/3, SU(2) ${p3.su2_marginal_sweep.mu_sq_q4_violations_count}/${p3.su2_marginal_sweep.n_unitaries} & SU(3) ${p3.su3_marginal_sweep.mu_sq_q4_violations_count}/${p3.su3_marginal_sweep.n_unitaries} violations (q=2 <= ${Math.max(p3.su2_marginal_sweep.born_q2_max_marginal_defect, p3.su3_marginal_sweep.born_q2_max_marginal_defect).toExponential(1)})`
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'flip_peres_mermin_col2_sign_destroys_contextuality',
      description: 'Flipping Y ⊗ Y sign turns col 2 product from -I_4 to +I_4 and admits 16 classical noncontextual assignments',
      run: () => {
        const mut = evaluatePeresMerminTs({ flipCol2Sign: true })
        assertMutantRejected(
          () => mut.col2IsNegId && mut.classicalSatisfying === 0 && mut.classicalMaxScore === 4,
          'M01 Peres-Mermin obstruction requires col 2 = -I_4',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupt_peres_mermin_entry_breaks_commutativity_and_involutivity',
      description: 'Flipping one entry of Z ⊗ X breaks M^2 = I_4 and row/column commutativity',
      run: () => {
        const mut = evaluatePeresMerminTs({ corruptCommutingPair: true })
        assertMutantRejected(
          () => mut.maxInvolutionErr < 1e-9 && mut.maxCommutatorErr < 1e-9,
          'M02 Peres-Mermin observables must be involutive and row/col commuting',
        )
      },
    },
    {
      id: 'M03',
      name: 'drop_cabello_ninth_tetrad_breaks_ks_obstruction',
      description: 'Dropping the 9th tetrad leaves 8 tetrads, breaking ray multiplicity 2 and admitting valid KS colorings',
      run: () => {
        const mut = evaluateCabello18RayTs({ dropLastTetrad: true })
        assertMutantRejected(
          () => mut.allMultTwo && mut.validKsColorings === 0,
          'M03 Cabello 18-ray KS parity obstruction requires all 9 tetrads',
        )
      },
    },
    {
      id: 'M04',
      name: 'corrupt_cabello_ray_coord_breaks_orthogonality_and_d4_norm',
      description: 'Perturbing D_4 root ray (1,1,0,0) to (1,2,0,0) breaks tetrad orthogonality and {2,4} norm set',
      run: () => {
        const mut = evaluateCabello18RayTs({ corruptRayCoord: true })
        assertMutantRejected(
          () => mut.allNormsIn24 && mut.orthViolations === 0,
          'M04 Cabello rays must lie on D_4 / dual 24-cell and form orthogonal tetrads',
        )
      },
    },
    {
      id: 'M05',
      name: 'drop_yu_oh_body_diagonals_kills_qutrit_contextuality',
      description: 'Removing the 4 body-diagonal rays h0..h3 from Yu-Oh collapses quantum C_YO below the classical bound',
      run: () => {
        const mut = evaluateYuOhQutritTs({ dropBodyDiagonalRays: true })
        assertMutantRejected(
          () => mut.nRays === 13 && mut.quantumExceedsClassical,
          'M05 Yu-Oh state-independent qutrit contextuality requires all 13 rays',
        )
      },
    },
    {
      id: 'M06',
      name: 'orthogonal_pair_removes_no_cloning_obstruction',
      description: 'Replacing the 3/4 Vibe half-coin overlap with orthogonal states (overlap 0) removes the no-cloning obstruction',
      run: () => {
        const mut = evaluateCloningCeilingTs(3, { orthogonalPairOnly: true })
        assertMutantRejected(
          () => mut.noCloningObstruction > 0.05,
          'M06 non-cloning obstruction requires non-orthogonal distinct states (<psi,phi> not in {0, 1})',
        )
      },
    },
    {
      id: 'M07',
      name: 'exact_cloning_claim_violates_buzek_hillery_ceiling',
      description: 'Claiming fidelity 1.0 cloning violates the optimal 5/6 qubit and 3/4 qutrit universal cloning ceilings',
      run: () => {
        const mut = evaluateCloningCeilingTs(2, { claimExactCloning: true })
        assertMutantRejected(
          () => Math.abs(mut.reportedFidelity - mut.optimalFidelity) < 1e-6 && mut.reportedFidelity < 0.99,
          'M07 universal symmetric qubit cloning cannot exceed 5/6',
        )
      },
    },
    {
      id: 'M08',
      name: 'mu_sq_q4_rule_violates_multipartite_marginal_consistency',
      description: 'Evaluating the squared-Born rule mu_sq (q = 4) produces nonzero signaling defects 351/4081 and 1/3',
      run: () => {
        const clean = evaluateMultipartiteLqMarginalTs(2.0)
        assert(clean.absDefect < 1e-14 && clean.hadamardDefect < 1e-14, 'clean q=2 must have zero defect')
        const mut = evaluateMultipartiteLqMarginalTs(4.0)
        assertMutantRejected(
          () => mut.absDefect < 1e-6 && mut.hadamardDefect < 1e-6,
          'M08 mu_sq (q = 4) fails multipartite marginal consistency',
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
      'code/proof/Vibe/QuantumContextualityNoCloningAndBornGPT.lean',
      'code/compute/physics/quantum-contextuality-born-gpt-rust/Cargo.toml',
      'code/compute/physics/quantum-contextuality-born-gpt-rust/src/main.rs',
      'code/compute/physics/quantum-contextuality-born-gpt.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    const bannedWordRe = new RegExp('\\b' + 'co' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Banned word detected in ${rel}`)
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
          module: 'quantum-contextuality-born-gpt',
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
    console.log(`\n=== quantum-contextuality-born-gpt (${payload.mode}) ===`)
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
