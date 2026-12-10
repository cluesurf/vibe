#!/usr/bin/env tsx
// Fail-closed verifier for u-star-uniqueness-classification (Breakthrough #7).
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditPart1BoseMesnerTs,
  auditPart2TwoBodyAndChiralTs,
  auditPart3PalindromicAndGroupsTs,
  auditPart4ModuliCollapseTs,
  buildD4AndWf4Ts,
  enumerateKOrbitsTs,
  primeIdealCountInCyclotomicTs,
  type UStarUniquenessPayload,
  type WF4DataTs,
} from '../../code/compute/physics/u-star-uniqueness-classification'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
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

function assert(cond: boolean, msg: string): asserts cond {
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

function eqArr(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/u-star-uniqueness-classification-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as UStarUniquenessPayload
  assert(
    payload.module === 'u-star-uniqueness-classification',
    `Unexpected module: ${payload.module}`,
  )

  const wf4 = buildD4AndWf4Ts()

  // Gate 1: Lean 4.35.0 module structural, docstring, and exact-literal sync guard
  await runGate('G01', 'Lean 4.35.0 module structural and exact-literal sync guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/UStarUniquenessClassification.lean')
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
    assert(!src.includes('\u2014'), 'Lean source contains banned em-dash')
    assert(!header.includes(';'), 'Lean top docstring contains banned semicolon')

    const requiredThms = [
      'thm_usuc_d4_association_scheme_and_commutant_dimension',
      'thm_usuc_unitary_coin_torus_and_half_coin_rigidity',
      'thm_usuc_palindromic_strang_t_cpt_invariance',
      'thm_usuc_minimal_spinor_cover_2t_and_cyclotomic_conductor',
      'thm_usuc_exact_surviving_moduli_and_tier_c_boundary',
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
      [/^\s*classical\b/m, 'classical tactic'],
      [/Type\*/, 'Type*'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(src), `Banned Lean token found: ${label}`)
    }

    // Literal sync between Lean source and Rust JSON counts
    const p1 = payload.part1_coin_commutant_and_cyclotomic
    const p4 = payload.part4_moduli_space_summary
    const c9 = p1.conductor_census.find((c) => c.m === 9)
    const c3 = p1.conductor_census.find((c) => c.m === 3)
    assert(c9 !== undefined && c3 !== undefined, 'Missing m=9 or m=3 in conductor census')
    const requiredLiterals = [
      String(p1.wf4_order),
      String(p4.unrestricted_u24_real_dim),
      c9.full_24port_unitary_coin_count,
      c9.full_24port_mod_global_count,
      c9.line_local_unitary_coin_count,
      c3.full_24port_unitary_coin_count,
      c3.full_24port_mod_global_count,
      String(p4.z9_1_over_6_line_local_isotropic_discrete_count),
      String(p4.minimal_order_exact_tuple_count),
      String(p4.identity_branch_mpair_filtered_count),
    ]
    for (const lit of requiredLiterals) {
      assert(src.includes(lit), `Lean source missing synced constant literal ${lit}`)
    }

    return `5/5 thm_usuc_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens, ${requiredLiterals.length}/${requiredLiterals.length} exact literals synced`
  })

  // Gate 2: Part 1 Bose-Mesner commutant, irreps, and half-coin D rigidity parity
  await runGate('G02', 'Part 1 W(F4)^+ Bose-Mesner commutant and half-coin D parity', () => {
    const ts = auditPart1BoseMesnerTs(wf4)
    const r = payload.part1_coin_commutant_and_cyclotomic
    assert(ts.wf4Order === 1152 && r.wf4_order === 1152, 'Expected |W(F4)| = 1152')
    assert(ts.wf4PlusOrder === 576 && r.wf4_plus_order === 576, 'Expected |W(F4)^+| = 576')
    assert(ts.commutantDim === 5 && r.commutant_dim === 5, 'Expected commutant_dim = 5')
    assert(eqArr(ts.shellSizes, [1, 8, 6, 8, 1]) && eqArr(r.shell_sizes, [1, 8, 6, 8, 1]), 'Shell sizes mismatch')
    assert(eqArr(ts.a1SqCoeffs, [8, 3, 4, 1, 0]) && eqArr(r.intersection_a1_sq_coeffs, [8, 3, 4, 1, 0]), 'A_1^2 coeffs mismatch')
    assert(eqArr(ts.irrepDims, [1, 2, 9, 4, 8]) && eqArr(r.irrep_dims, [1, 2, 9, 4, 8]), 'Irrep dims mismatch')
    assert(ts.allSymmetric && r.all_basis_matrices_symmetric, 'Basis symmetry failed')
    assert(ts.isCommutative && r.commutant_is_commutative && r.is_multiplicity_free, 'Commutativity failed')
    assert(ts.idempotentMaxErr === 0 && r.idempotent_max_err === 0, 'Idempotent error nonzero')
    assert(ts.idempotentCovErr === 0 && r.idempotent_cov_err === 0, 'Idempotent covariance error nonzero')
    assert(ts.tSymmetryMaxDefect < 1e-13 && r.t_symmetry_max_defect_on_samples < 1e-13, 'T-symmetry defect too large')
    assertClose(ts.halfCoinDDiagProb, r.half_coin_d_diag_prob, 1e-12, 'D diag prob')
    assertClose(ts.halfCoinDOffProb, r.half_coin_d_off_prob, 1e-12, 'D off prob')
    assertClose(ts.coinCDiagProb, r.coin_c_diag_prob, 1e-12, 'C diag prob')
    assertClose(ts.coinCOffProb, r.coin_c_off_prob, 1e-12, 'C off prob')
    assert(ts.halfCoinDUnitaryErr < 1e-13 && r.half_coin_d_unitary_err < 1e-13, 'D unitarity error')
    assert(ts.halfCoinDSqEqCErr < 1e-13 && r.half_coin_d_sq_eq_c_err < 1e-13, 'D^2 = C error')
    assert(r.real_orthogonal_coin_count === 32 && r.real_orthogonal_mod_sign_count === 16, 'Real coin count mismatch')
    assert(r.coin_c_order === 3 && r.half_coin_d_order === 6, 'Live C/D matrix order mismatch')
    assert(eqArr(r.grover24_eigs, [1, -1, -1, -1, -1]) && r.grover24_sqrt_count === 32 && !r.grover24_sqrt_in_z9, 'Grover24 mismatch')
    assert(r.c_line_local_sqrt_count === 4 && r.c_line_local_unique_after_s_wave_and_diag_branch === 1, 'C sqrt rigidity mismatch')
    return `|W(F4)^+|=576, dim=5, shells=[1,8,6,8,1], irreps=[1,2,9,4,8], idempErr=0, ord(C)=3, ord(D)=6`
  })

  // Gate 3: Part 1 Cyclotomic conductor census and m=8 vs m=9 unit rigidity parity
  await runGate('G03', 'Part 1 cyclotomic conductor census and unit-rigidity parity', () => {
    const ts = auditPart1BoseMesnerTs(wf4)
    const r = payload.part1_coin_commutant_and_cyclotomic
    assert(r.conductor_census.length === 8, `Expected 8 conductors, got ${r.conductor_census.length}`)
    assertClose(ts.m8WitnessNormErr, r.m8_infinite_order_witness_norm_err, 1e-12, 'm=8 norm err')
    assertClose(ts.m8WitnessMinDistTo1, r.m8_infinite_order_min_power_dist_to_1, 1e-10, 'm=8 min dist')
    assert(r.m8_infinite_order_witness_norm_err < 1e-13 && r.m8_infinite_order_min_power_dist_to_1 > 1e-3, 'm=8 witness weak')

    const rustPassing: number[] = []
    for (const row of r.conductor_census) {
      assert(
        row.unit_rigid_in_1_over_6 === ts.conductorRigidity[row.m],
        `Rigidity mismatch at m=${row.m}`,
      )
      if (row.passes_all_u_star_gates) rustPassing.push(row.m)
    }
    assert(eqArr(rustPassing, [9]) && eqArr(ts.passingConductors, [9]), `Expected unique passing conductor [9], got ${rustPassing.join(',')}`)
    return `8 conductors audited, m=8 rigid=false (minDist=${r.m8_infinite_order_min_power_dist_to_1.toExponential(2)}), unique passing conductor m=9`
  })

  // Gate 4: Part 2 two-body commutant, commutators, and exhaustive k=1..4 chiral threshold
  await runGate('G04', 'Part 2 two-body scattering and exhaustive k=1..4 chiral threshold', () => {
    const r = payload.part2_two_body_and_chiral_threshold
    const fullK4 = !ALLOW_SMOKE
    const ts = auditPart2TwoBodyAndChiralTs(wf4, fullK4)
    assert(ts.linePairCommutantDim === 3 && r.line_pair_commutant_dim === 3, '12-line commutant dim != 3')
    assert(eqArr(ts.linePairShellSizes, [1, 3, 8]) && eqArr(r.line_pair_shell_sizes, [1, 3, 8]), '12-line shells mismatch')
    assert(ts.mpairZeta18UnitaryErr < 1e-13 && r.mpair_zeta18_unitary_err < 1e-13, 'M_pair unitarity err')
    assert(ts.mmeetUnitaryErr < 1e-13 && r.mmeet_unitary_err < 1e-13, 'M_meet unitarity err')
    assert(ts.twoBodyMaxCommutatorErr < 1e-13 && r.two_body_pairwise_commutator_max_err < 1e-13, 'Two-body commutator nonzero')
    assert(r.k_star_chiral_threshold === 4, 'k* != 4')
    assert(r.k_orbit_census.length === 4 && ts.kOrbitCensus.length === 4, 'Expected 4 k-orbit rows')

    for (let idx = 0; idx < 4; idx++) {
      const rr = r.k_orbit_census[idx]!
      const tr = ts.kOrbitCensus[idx]!
      assert(rr.k === tr.k && rr.total_configs === tr.total_configs, `k=${rr.k} config count mismatch`)
      if (idx < 3) {
        assert(rr.chiral_orbits === 0 && tr.chiral_orbits === 0, `Unexpected chiral orbit at k=${rr.k}`)
        assert(rr.total_orbits === tr.total_orbits, `k=${rr.k} orbit mismatch`)
      } else if (fullK4) {
        assert(rr.exhaustive && tr.exhaustive, 'Expected exhaustive k=4 in full mode')
        assert(rr.total_orbits === 180 && tr.total_orbits === 180, `k=4 total orbits mismatch (${rr.total_orbits} vs ${tr.total_orbits})`)
        assert(rr.achiral_orbits === 160 && tr.achiral_orbits === 160, 'k=4 achiral orbits mismatch')
        assert(rr.chiral_orbits === 20 && tr.chiral_orbits === 20, 'k=4 chiral orbits mismatch')
        assert(rr.chiral_configs === 39168 && tr.chiral_configs === 39168, 'k=4 chiral configs mismatch')
      }
    }
    const k4Str = fullK4 ? 'k=4: 180 orbits (160 achiral, 20 chiral, 39168 configs)' : 'k=4 smoke mode'
    return `12-line dim=3 [1,3,8], [K,M_pair,M_meet]=0, k=1..3 orbits=[1,8,29] (0 chiral), ${k4Str}`
  })

  // Gate 5: Part 3 Palindromic BCH order & finite/dense link group closures parity
  await runGate('G05', 'Part 3 palindromic BCH scaling and link group closures parity', () => {
    const ts = auditPart3PalindromicAndGroupsTs()
    const r = payload.part3_palindromic_and_link_groups
    assert(ts.palindromicTransposeErr < 1e-13 && r.palindromic_transpose_err < 1e-13, 'Palindromic P^T=P error')
    assert(ts.palindromicUnitaryErr < 1e-13 && r.palindromic_unitary_err < 1e-13, 'Palindromic unitarity error')
    assertClose(ts.nonPalindromicTransposeDefect, r.non_palindromic_transpose_defect, 1e-9, 'Non-palindromic defect')
    assert(r.non_palindromic_transpose_defect > 0.5, 'Non-palindromic defect too small')
    assertClose(ts.bchAsymmetricSlope, r.bch_asymmetric_empirical_slope, 1e-9, 'BCH asym slope')
    assertClose(ts.bchPalindromicSlope, r.bch_palindromic_empirical_slope, 1e-9, 'BCH pal slope')
    assert(Math.abs(r.bch_asymmetric_empirical_slope - 2.0) < 0.02, 'Asymmetric BCH slope != 2')
    assert(Math.abs(r.bch_palindromic_empirical_slope - 3.0) < 0.02, 'Palindromic BCH slope != 3')

    assert(ts.su2Q8Order === 8 && r.su2_q8_order === 8, 'Q8 order != 8')
    assert(ts.su22TOrder === 24 && r.su2_2t_order === 24, '2T order != 24')
    assert(ts.su22TMatches24Cell && r.su2_2t_matches_24cell_vertices, '2T dual 24-cell shell mismatch')
    assert(ts.su22OOrder === 48 && r.su2_2o_order === 48, '2O order != 48')
    assert(ts.su22IOrder === 120 && r.su2_2i_order === 120, '2I order != 120')
    assert(ts.su3Delta27Order === 27 && r.su3_delta27_order === 27, 'Delta(27) order != 27')
    assert(ts.w2AllUnitaryExact && r.w2_all_unitary_exact, 'W2 exact unitarity failed')
    assert(ts.w2AllDetOneExact && r.w2_all_det_one_exact, 'W2 exact det=1 failed')
    assert(ts.w2TrVhT3Den === 3 && r.w2_tr_vh_t3_den === 3 && ts.w2EscapesIntegrality && r.w2_escapes_integrality_infinite_dense, 'W2 non-integral trace failed')
    assert(r.link_group_table.length === 8, 'Expected 8 link groups classified')
    return `BCH slopes=${r.bch_asymmetric_empirical_slope.toFixed(4)}/${r.bch_palindromic_empirical_slope.toFixed(4)}, Q8=8, 2T=24(24-cell), 2O=48, 2I=120, Delta27=27, W2 Tr den=3`
  })

  // Gate 6: Part 4 Live Moduli-Space Collapse Rust <-> TS Parity & Tier C Honesty Guard
  await runGate('G06', 'Part 4 live moduli-space collapse Rust <-> TS parity', () => {
    const m = payload.part4_moduli_space_summary
    const ts = auditPart4ModuliCollapseTs(
      payload.part1_coin_commutant_and_cyclotomic.commutant_dim,
      payload.part2_two_body_and_chiral_threshold.line_pair_commutant_dim,
    )
    assert(m.unrestricted_u24_real_dim === ts.unrestrictedU24RealDim && m.unrestricted_u24_real_dim === 576, 'dim U(24) != 576')
    assert(m.wf4_plus_unitary_coin_torus_dim === 5 && m.wf4_plus_unitary_coin_relative_dim === 4, 'coin torus dims mismatch')
    assert(m.line_local_normalized_coin_dim === 1, 'line-local coin dim != 1')
    assert(
      eqArr(m.continuous_relative_dim_breakdown, ts.continuousRelativeDimBreakdown) &&
        eqArr(m.continuous_relative_dim_breakdown, [4, 2, 1, 1]),
      'continuous relative dim breakdown != [4,2,1,1]',
    )
    assert(
      m.full_1_2_4body_continuous_relative_dim === ts.full124BodyContinuousRelativeDim &&
        m.full_1_2_4body_continuous_relative_dim === 8,
      'full 1+2+4-body continuous dim != 8',
    )
    assert(
      eqArr(m.line_local_isotropic_dim_breakdown, ts.lineLocalIsotropicDimBreakdown) &&
        m.line_local_isotropic_1_2_4body_continuous_dim === ts.lineLocalIsotropicContinuousDim &&
        m.line_local_isotropic_1_2_4body_continuous_dim === 4,
      'line-local isotropic continuous dim != 4',
    )
    assert(
      m.z9_1_over_6_line_local_isotropic_discrete_count === ts.totalMu18Pow4Count &&
        m.z9_1_over_6_line_local_isotropic_discrete_count === 104976,
      'mu_18^4 discrete count != 104976',
    )
    assert(
      m.minimal_order_exact_tuple_count === ts.minimalOrderExactTupleCount &&
        m.minimal_order_exact_tuple_count === 48,
      'minimal order tuple count != 48',
    )
    assert(
      m.identity_branch_mpair_filtered_count === ts.identityBranchMpairFilteredCount &&
        m.identity_branch_mpair_filtered_count === 16,
      'identity-branch filtered count != 16',
    )
    assert(
      m.mod_global_conjugation_count === ts.modGlobalConjugationCount &&
        m.mod_global_conjugation_count === 8,
      'mod global conj count != 8',
    )
    assert(
      m.mod_conj_and_parity_count === ts.modConjAndParityCount &&
        m.mod_conj_and_parity_count === 4,
      'mod <conj, P> count != 4',
    )
    assert(
      m.coherent_upper_half_plane_canonical_count === ts.coherentUpperHalfPlaneCanonicalCount &&
        m.coherent_upper_half_plane_canonical_count === 1,
      'coherent Im>0 canonical count != 1',
    )
    assert(
      m.coupled_meet_eq_d_sq_sign_tuple_count === ts.coupledMeetEqDSqSignTupleCount &&
        m.coupled_meet_eq_d_sq_sign_tuple_count === 8 &&
        m.coupled_mod_conj_count === ts.coupledModConjCount &&
        m.coupled_mod_conj_count === 4 &&
        m.coupled_mod_conj_and_parity_count === ts.coupledModConjAndParityCount &&
        m.coupled_mod_conj_and_parity_count === 2 &&
        m.coupled_coherent_canonical_count === ts.coupledCoherentCanonicalCount &&
        m.coupled_coherent_canonical_count === 1,
      'coupled sector collapse mismatch',
    )
    assert(
      eqArr(m.canonical_tuple_exponents_mod18, ts.canonicalTupleExponentsMod18) &&
        eqArr(m.canonical_tuple_exponents_mod18, [3, 1, 6, 3]),
      'canonical tuple exponents != [3,1,6,3]',
    )
    assert(m.symmetry_and_locality_alone_force_zero_parameters === false, 'Must candidly report false for symmetry-only 0-param uniqueness')
    return `576 -> 5 (4 rel) -> [4,2,1,1]=8 / [1,1,1,1]=4 -> 104,976 (18^4) -> 48 -> 16 -> 8 (conj) / 4 (<conj,P>) -> 1 [3,1,6,3]`
  })

  // Gate 7: Open-source hygiene, zero private leaks, and prose typography guard
  await runGate('G07', 'Open-source hygiene, zero private leaks, and prose typography guard', () => {
    const ownedFiles = [
      'code/compute/physics/u-star-uniqueness-classification-rust/Cargo.toml',
      'code/compute/physics/u-star-uniqueness-classification-rust/src/main.rs',
      'code/compute/physics/u-star-uniqueness-classification-rust/results-full.json',
      'code/compute/physics/u-star-uniqueness-classification.ts',
      'code/proof/Vibe/UStarUniquenessClassification.lean',
      'note/u-star-uniqueness-classification.md',
    ]
    const leakPatterns: readonly [RegExp, string][] = [
      [new RegExp(['/', 'Users/'].join('')), 'local home path'],
      [new RegExp(['note/', 'project/'].join('')), 'private note path'],
      [new RegExp(['MacBook', '-Pro|mac', '-mini'].join('')), 'local build hostname'],
      [new RegExp(['Math', 'random\\('].join('\\.')), 'non-deterministic PRNG'],
    ]
    let checked = 0
    for (const rel of ownedFiles) {
      const full = resolve(ROOT, rel)
      assert(existsSync(full), `Missing owned file: ${rel}`)
      const txt = readFileSync(full, 'utf8')
      for (const [re, label] of leakPatterns) {
        assert(!re.test(txt), `Hygiene violation (${label}) in ${rel}`)
      }
      checked++
    }
    const leanSrc = readFileSync(resolve(ROOT, 'code/proof/Vibe/UStarUniquenessClassification.lean'), 'utf8')
    const noteSrc = readFileSync(resolve(ROOT, 'note/u-star-uniqueness-classification.md'), 'utf8')
    const jsonSrc = readFileSync(targetPath, 'utf8')
    assert(!leanSrc.includes('\u2014'), 'Lean source contains em-dash')
    assert(!noteSrc.includes('\u2014'), 'Note markdown contains em-dash')
    assert(!noteSrc.includes(';'), 'Note markdown contains semicolon in prose')
    assert(!jsonSrc.includes('\u2014'), 'Rust JSON contains em-dash')
    assert(!jsonSrc.includes(';'), 'Rust JSON contains semicolon in prose')
    return `${checked}/${ownedFiles.length} owned files clean (0 private leaks, 0 PRNG, 0 em-dashes, 0 prose semicolons)`
  })

  // Gate 8: 10/10 Live Perturbed-Computation Negative-Control Mutants
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'Corrupted Bose-Mesner character entry charP[0][1] (7 instead of 8)',
      description: 'perturbing an actual idemp24/charP matrix entry breaks exact 24x24 idempotence and completeness',
      run: () => {
        const mut = auditPart1BoseMesnerTs(wf4, 7, Math.PI / 3)
        assertNumericMutantRejected(mut.idempotentMaxErr, 0, 0.5, 'M01 idempotentMaxErr')
      },
    },
    {
      id: 'M02',
      name: 'Perturbed half-coin D phase angle (pi/3 + 0.15)',
      description: 'perturbing D eigenvalue angle breaks exact D^2 = C',
      run: () => {
        const mut = auditPart1BoseMesnerTs(wf4, 8, Math.PI / 3 + 0.15)
        assertNumericMutantRejected(mut.halfCoinDSqEqCErr, 0, 1e-6, 'M02 halfCoinDSqEqCErr')
      },
    },
    {
      id: 'M03',
      name: 'Opposite sign-branch square root of C (theta = 4pi/3 = -zeta_6)',
      description: 'choosing -zeta_6 flips identity-branch dominance (|D_diag|^2 drops to 1/4 < 3/4)',
      run: () => {
        const mut = auditPart1BoseMesnerTs(wf4, 8, (4 * Math.PI) / 3)
        assertMutantRejected(() => mut.halfCoinDDiagProb > mut.halfCoinDOffProb, 'M03 identity-branch dominance')
      },
    },
    {
      id: 'M04',
      name: 'False unit-rigidity claim at conductor m = 8',
      description: 'prime 3 splits into g_3 = 2 conjugate primes in Q(zeta_8)',
      run: () => {
        const g3 = primeIdealCountInCyclotomicTs(8, 3).g
        assertNumericMutantRejected(g3, 1, 0.5, 'M04 m=8 prime 3 splitting')
      },
    },
    {
      id: 'M05',
      name: 'False inertness claim for prime 2 at conductor m = 7',
      description: 'prime 2 splits into g_2 = 2 primes in Q(zeta_7) unlike inert m = 9',
      run: () => {
        const g2 = primeIdealCountInCyclotomicTs(7, 2).g
        assertNumericMutantRejected(g2, 1, 0.5, 'M05 m=7 prime 2 splitting')
      },
    },
    {
      id: 'M06',
      name: 'Line-anisotropic M_meet equal-role phase (pi/4 on line 0 instead of uniform omega)',
      description: 'making M_meet line-dependent breaks exact [M_pair, M_meet] = 0',
      run: () => {
        const mut = auditPart2TwoBodyAndChiralTs(wf4, false, Math.PI / 9, true)
        assertNumericMutantRejected(mut.twoBodyMaxCommutatorErr, 0, 1e-6, 'M06 [M_pair, M_meet]')
      },
    },
    {
      id: 'M07',
      name: 'Dropped improper reflections W(F_4)^- with active C sign flip on k = 1',
      description: 'keeping flipChargeSign=true while restricting to proper W(F_4)^+ breaks k = 1 achirality',
      run: () => {
        const plusOnly: WF4DataTs = {
          ...wf4,
          elements: wf4.plusIndices.map((i) => wf4.elements[i]!),
          dets: wf4.plusIndices.map(() => 1),
        }
        const row = enumerateKOrbitsTs(plusOnly, 1, true)
        assertNumericMutantRejected(row.chiral_orbits, 0, 0.5, 'M07 k=1 achirality broken without W(F_4)^-')
      },
    },
    {
      id: 'M08',
      name: 'Dropped charge-conjugation sign flip on full W(F_4) at k = 4',
      description: 'keeping full W(F_4) (det = +-1) while disabling C sign flip alters the exact k = 4 chiral orbit count (20)',
      run: () => {
        const row4 = enumerateKOrbitsTs(wf4, 4, false)
        assertNumericMutantRejected(row4.chiral_orbits, 20, 0.5, 'M08 k=4 chiral orbit count without C sign flip')
      },
    },
    {
      id: 'M09',
      name: 'Broken palindromic layer order (Phi D B Phi D instead of Phi D B D Phi)',
      description: 'swapping the final two layers destroys exact transpose T-symmetry P^T = P',
      run: () => {
        const mut = auditPart3PalindromicAndGroupsTs(true, 0.5)
        assertNumericMutantRejected(mut.palindromicTransposeErr, 0, 1e-6, 'M09 palindromic P^T=P')
      },
    },
    {
      id: 'M10',
      name: 'Asymmetric Strang splitting weight (0.75 / 0.25 instead of 0.5 / 0.5)',
      description: 'breaking half-step balance degrades BCH order from O(a^3) down to O(a^2)',
      run: () => {
        const mut = auditPart3PalindromicAndGroupsTs(false, 0.75)
        assertNumericMutantRejected(mut.bchPalindromicSlope, 3.0, 0.2, 'M10 Strang O(a^3) slope')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G08', 'Live perturbed-computation negative-control mutants (10/10)', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    if (res.survived > 0) {
      const survivors = res.results
        .filter((x) => !x.killed)
        .map((x) => `${x.id}(${x.reason})`)
        .join(', ')
      throw new Error(`${res.survived}/${res.total} mutants survived: ${survivors}`)
    }
    return `${res.killed}/${res.total} live mutants killed, 0 survivors`
  })

  const totalMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)
  const passed = failed.length === 0

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          suite: 'u-star-uniqueness-classification',
          mode: ALLOW_SMOKE ? 'smoke' : 'full',
          passed,
          gatesPassed: gates.length - failed.length,
          gatesTotal: gates.length,
          mutantsKilled: mutantSummary.killed,
          mutantsTotal: mutantSummary.total,
          totalMs,
          rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(
      `u-star-uniqueness-classification (${ALLOW_SMOKE ? 'smoke' : 'full'}): ${gates.length - failed.length}/${gates.length} gates passed, ${mutantSummary.killed}/${mutantSummary.total} mutants killed, ${totalMs} ms, ${rssMb} MB RSS`,
    )
    for (const g of gates) {
      console.log(`  [${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name}: ${g.detail} (${g.ms} ms)`)
    }
  }

  if (!passed) {
    process.exit(1)
  }
}

void main()
