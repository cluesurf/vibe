#!/usr/bin/env tsx
// Fail-closed verifier for d4-edge-bosonization-unified-ring (OP-03, OP-02)
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluate24CellPolytopeTs,
  evaluateCkrBosonizationTs,
  evaluateUnifiedRingTs,
  type D4EdgeBosonizationUnifiedRingPayload,
} from '../../code/compute/physics/d4-edge-bosonization-unified-ring'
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
const ALLOW_SMOKE = ARGS.has('--allow-smoke') || ARGS.has('--smoke')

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
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-edge-bosonization-unified-ring-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4EdgeBosonizationUnifiedRingPayload
  assert(
    payload.module === 'd4-edge-bosonization-unified-ring',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4EdgeBosonizationAndUnifiedRing.lean')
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
      'thm_debu_24cell_polytope_incidence_and_euler_zero',
      'thm_debu_ckr_edge_fermion_algebra_and_minus_one_braiding',
      'thm_debu_cyclotomic_72_unifies_z9_hurwitz_i_and_sqrt2',
      'thm_debu_minimality_of_conductor_72_obstruction',
      'thm_debu_verified_24cell_ring_certificates_and_tier_c_boundary',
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
    return `5/5 thm_debu_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Shared TS 24-cell complex for Pillar 1 & 2 parity
  const tsP1 = evaluate24CellPolytopeTs()

  // Gate 2: Pillar 1 24-Cell Polytope Incidence & Exact Z_2 S^3 Homology Parity
  await runGate('G02', 'Pillar 1 24-cell simplicial incidence and exact Z_2 S^3 homology parity', () => {
    const p1 = payload.pillar1_polytope_incidence_homology
    assert(p1.vertex_count === 24 && tsP1.vertexCount === 24, 'Expected 24 vertices')
    assert(p1.edge_count === 96 && tsP1.edgeCount === 96, 'Expected 96 edges')
    assert(p1.triangle_count === 96 && tsP1.triangleCount === 96, 'Expected 96 triangles')
    assert(p1.octahedral_cell_count === 24 && tsP1.cellCount === 24, 'Expected 24 octahedral 3-cells')
    assert(p1.min_vertex_degree === 8 && p1.max_vertex_degree === 8, 'Expected uniform vertex degree 8')
    assert(tsP1.minDegree === 8 && tsP1.maxDegree === 8, 'TS vertex degree mismatch')
    assert(
      p1.uniform_cell_vertices === 6 && p1.uniform_cell_edges === 12 && p1.uniform_cell_triangles === 8,
      'Expected uniform (6, 12, 8) octahedral cells',
    )
    assert(p1.all_triangles_shared_by_two_cells, 'Every triangle must be shared by exactly 2 octahedra')
    assert(p1.euler_characteristic === 0 && tsP1.eulerCharacteristic === 0, 'Expected chi = 0')
    assert(p1.d1_d2_mod2_nonzero_entries === 0 && tsP1.d1D2Nonzero === 0, 'Expected d1*d2 = 0 mod 2')
    assert(p1.d2_d3_mod2_nonzero_entries === 0 && tsP1.d2D3Nonzero === 0, 'Expected d2*d3 = 0 mod 2')
    assert(
      p1.gf2_rank_d1 === 23 && p1.gf2_rank_d2 === 73 && p1.gf2_rank_d3 === 23,
      `Unexpected GF(2) ranks: (${p1.gf2_rank_d1}, ${p1.gf2_rank_d2}, ${p1.gf2_rank_d3})`,
    )
    assert(
      tsP1.rankD1 === 23 && tsP1.rankD2 === 73 && tsP1.rankD3 === 23,
      `TS GF(2) rank mismatch: (${tsP1.rankD1}, ${tsP1.rankD2}, ${tsP1.rankD3})`,
    )
    assert(
      JSON.stringify(p1.z2_betti_numbers) === JSON.stringify([1, 0, 0, 1]) &&
        JSON.stringify(tsP1.betti) === JSON.stringify([1, 0, 0, 1]),
      'Expected S^3 Z_2 Betti numbers [1, 0, 0, 1]',
    )
    assert(p1.betti_euler_sum === 0 && p1.matches_s3_z2_homology, 'S^3 homology flag mismatch')
    return `V=24 E=96 F=96 C=24, ranks=(23,73,23), Betti=[1,0,0,1], d1*d2=d2*d3=0 (Rust/TS exact parity)`
  })

  // Gate 3: Pillar 2 Exact Z_2 CKR Edge-Fermion Pauli Algebra & 4096-Dim Octahedral Braiding Parity
  await runGate('G03', 'Pillar 2 96-edge Z_2 CKR Pauli algebra and 4096-dim octahedral braiding parity', () => {
    const p2 = payload.pillar2_ckr_edge_bosonization
    const tsP2 = evaluateCkrBosonizationTs(tsP1.complex)

    assert(p2.full_24cell_edge_qubits === 96, 'Expected 96 edge qubits')
    assert(p2.u_e_involutions_passed === 96 && tsP2.uInvolutionsPassed === 96, 'All 96 U_e^2 = I failed')
    assert(p2.v_v_involutions_passed === 24 && tsP2.vInvolutionsPassed === 24, 'All 24 V_v^2 = I failed')
    assert(p2.v_v_global_parity_product_is_identity, 'Global vertex parity prod V_v must equal I')
    assert(p2.u_v_commutation_exact && p2.u_v_incident_anticommuting_pairs === 192, 'U_e vs V_v algebra failed')
    assert(p2.u_u_disjoint_exact && p2.u_u_disjoint_commuting_pairs > 0, 'Disjoint [U_e, U_e\'] = 0 failed')
    assert(p2.b_f_involutions_passed === 96 && tsP2.bInvolutionsPassed === 96, 'All 96 B_f^2 = I failed')
    assert(p2.b_f_commutes_all_u_e && tsP2.bCommutesAllU, '[B_f, U_e] = 0 failed')
    assert(p2.b_f_commutes_all_v_v && tsP2.bCommutesAllV, '[B_f, V_v] = 0 failed')
    assert(p2.b_f_mutually_commute_all_pairs && tsP2.bMutuallyCommute, '[B_f, B_f\'] = 0 failed')
    assert(
      p2.all_24_octahedral_flux_products_identity &&
        p2.octahedral_flux_products_passed === 24 &&
        tsP2.octahedralFluxProductsPassed === 24,
      'prod_{f in oct} B_f = +I failed for some octahedral 3-cell',
    )
    assert(
      p2.stabilizer_gf2_rank === 73 && p2.physical_fock_log2_dim === 23 && p2.matches_24_vertex_even_fock_dim,
      'Physical Fock dimension must be 2^(96-73) = 2^23 = 2^(24-1)',
    )
    assert(
      p2.t_junction_vertices_tested === 24 &&
        p2.t_junction_fermionic_minus_one_passed === 24 &&
        p2.t_junction_bosonic_plus_one_passed === 24 &&
        tsP2.tJunctionFermionicMinusOnePassed === 24 &&
        tsP2.tJunctionBosonicPlusOnePassed === 24,
      '24/24 T-junction -1 fermionic vs +1 bosonic check failed',
    )
    assert(
      p2.plaquette_reversed_path_minus_one_passed === 96 &&
        p2.plaquette_bosonic_plus_one_passed === 96 &&
        tsP2.plaquetteReversedMinusOnePassed === 96,
      '96/96 plaquette reversed-path -1 vs +1 check failed',
    )
    assert(
      p2.octahedral_hilbert_dim === 4096 &&
        p2.octahedral_physical_subspace_dim === 32 &&
        p2.octahedral_matches_6_vertex_even_fock_32,
      'Octahedral 4096-dim Hilbert space must project to 32-dim even Fock subspace',
    )
    assertClose(p2.octahedral_dynamical_fermion_exchange_overlap, -1.0, 1e-12, 'dynamical fermion overlap')
    assertClose(p2.octahedral_dynamical_boson_exchange_overlap, 1.0, 1e-12, 'dynamical boson overlap')
    assert(p2.octahedral_max_step_flux_violation < 1e-12, 'Dynamical exchange violated B_f = +1')
    assert(
      p2.octahedral_exchange_trajectory_occupancies.length === 7 &&
        JSON.stringify(p2.octahedral_exchange_trajectory_occupancies[0]) === JSON.stringify([2, 3]) &&
        JSON.stringify(p2.octahedral_exchange_trajectory_occupancies[6]) === JSON.stringify([2, 3]),
      'Unexpected dynamical exchange trajectory endpoints',
    )
    return `96 U_e, 24 V_v, 96 B_f, 24/24 oct prod=+I, 2^23 Fock, 4096->32 dynamical overlap=-1.0 vs +1.0`
  })

  // Gate 4: Pillar 3 Unified Cyclotomic Ring Z[zeta_72][1/6] & LPS(S_5) Boundary Parity
  await runGate('G04', 'Pillar 3 Z[zeta_72][1/6] exact unification and LPS(S_5) conductor-360 boundary', () => {
    const p3 = payload.pillar3_unified_cyclotomic_ring_72
    const tsP3 = evaluateUnifiedRingTs()

    assert(p3.minimal_conductor === 72 && p3.totient_phi_72 === 24 && p3.lcm_9_8 === 72, 'Conductor/totient mismatch')
    assert(tsP3.conductor === 72 && tsP3.totient === 24 && tsP3.divisibleBy9And8, 'TS conductor/totient mismatch')
    assert(p3.zeta72_exact_order_72 && p3.zeta72_phi72_relation_zero && tsP3.zeta72ExactOrder72, 'zeta_72 order/relation failed')
    assert(p3.zeta9_phi9_relation_zero && p3.omega_relation_zero && tsP3.zeta9Phi9Zero, 'zeta_9 / omega embedding failed')
    assert(p3.imag_i_sq_minus_one && tsP3.imagISqMinusOne, 'i^2 = -1 embedding failed')
    assert(p3.sqrt2_sq_two_and_real && tsP3.sqrt2SqTwoAndReal, 'sqrt(2)^2 = 2 embedding failed')
    assert(p3.sqrt3_sq_three_and_real, 'sqrt(3)^2 = 3 embedding failed')

    assert(
      p3.u0_half_coin_exact_unitary &&
        p3.u0_m3_qutrit_exact_unitary &&
        p3.u0_zeta9_phased_m3_exact_unitary &&
        p3.u0_iterated_exact_unitary &&
        tsP3.u0HalfCoinUnitary &&
        p3.u0_max_float_unitarity_drift < 1e-13,
      'U_0 exact unitarity check failed',
    )
    assert(
      p3.hurwitz_2t_count === 24 &&
        p3.hurwitz_2t_all_exact_unitary &&
        p3.hurwitz_2t_all_det_one &&
        p3.hurwitz_2t_closure_products_verified === 576 &&
        p3.hurwitz_2t_rho2_neg1_is_neg_eye &&
        p3.hurwitz_2t_spinor_g3_neg_eye_g6_eye &&
        tsP3.hurwitz2TGenUnitaryAndOrder6 &&
        p3.hurwitz_2t_max_float_drift < 1e-13,
      'Hurwitz 2T exact embedding/closure failed',
    )
    assert(
      p3.d4_self_dual_q_exact_orthogonal &&
        p3.o41_boost_exact_minkowski_preserved &&
        p3.o41_rotated_d4_boost_exact_minkowski_preserved &&
        p3.o41_boost_powers_all_exact &&
        tsP3.o41BoostDetOneAndPreservesEta &&
        p3.o41_boost_max_float_drift < 1e-13,
      'O^+(4,1; Z[sqrt(2)]) exact boost invariance failed',
    )
    assert(
      p3.mod19_z9_lacks_i_and_sqrt2 &&
        p3.mod37_z36_lacks_sqrt2 &&
        p3.mod73_z72_lacks_sqrt5 &&
        tsP3.mod19LacksIAndSqrt2 &&
        tsP3.mod37LacksSqrt2 &&
        tsP3.mod73LacksSqrt5,
      'Modular ring obstruction checks (mod 19, 37, 73) failed',
    )
    assert(
      p3.lps_s5_generator_count === 6 &&
        p3.lps_s5_f64_max_unitarity_err < 1e-14 &&
        p3.lps_s5_embeddable_in_z_zeta72_inv6 === false &&
        p3.lps_s5_required_conductor === 360 &&
        p3.lps_s5_required_totient === 96,
      'LPS(S_5) boundary check failed',
    )
    return `phi(72)=24, U_0(${p3.u0_iterated_steps} steps) + 2T(576) + O^+(4,1)(${p3.o41_boost_powers_verified} powers) 0-drift; LPS(S_5) outside (needs 360)`
  })

  // Gate 5: Tier-C Boundary Candid Honesty Flags
  await runGate('G05', 'Tier-C boundary candid honesty flags', () => {
    const h = payload.tier_c_boundary
    assert(h.unified_dynamical_rule_u_unified_proved === false, 'unified_dynamical_rule_u_unified_proved must be false')
    assert(h.spontaneous_4d_confining_self_carriers_proved === false, 'spontaneous_4d_confining_self_carriers_proved must be false')
    assert(h.full_interacting_3p1d_fermion_continuum_proved === false, 'full_interacting_3p1d_fermion_continuum_proved must be false')
    assert(h.lps_s5_contained_in_z_zeta72_inv6 === false, 'lps_s5_contained_in_z_zeta72_inv6 must be false')
    assert(
      h.minimal_conductor_72_unifies_z9_hurwitz_2t_and_o41_sqrt2 === true,
      'minimal_conductor_72_unifies_z9_hurwitz_2t_and_o41_sqrt2 must be true',
    )
    return 'All 5 Tier-C boundary honesty flags strictly candid'
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'corrupt_24cell_edge_dot_product_breaks_s3_homology',
      description: 'Changing the 24-cell edge inner-product criterion from +1 to 0 destroys E=96, F=96, and S^3 Betti numbers',
      run: () => {
        const mut = evaluate24CellPolytopeTs({ edgeDotTarget: 0 })
        assertMutantRejected(
          () => mut.edgeCount === 96 && mut.triangleCount === 96 && mut.eulerCharacteristic === 0,
          'M01 exact 24-cell edge inner product +1 gives E=96, F=96, chi=0',
        )
      },
    },
    {
      id: 'M02',
      name: 'drop_one_octahedral_cell_destroys_b3_and_euler_zero',
      description: 'Removing 1 of the 24 octahedral 3-cells breaks b_3 = 1 and shifts Euler characteristic away from 0',
      run: () => {
        const mut = evaluate24CellPolytopeTs({ dropOneCellNormal: true })
        assertMutantRejected(
          () => mut.eulerCharacteristic === 0 && mut.betti[3] === 1,
          'M02 all 24 octahedral 3-cells required for S^3 b_3=1 and chi=0',
        )
      },
    },
    {
      id: 'M03',
      name: 'omit_z2_flux_attachment_destroys_minus_one_braiding',
      description: 'Omitting the Z_2 flux attachment Z-tail in U_e collapses fermionic -1 T-junction and plaquette exchange to +1',
      run: () => {
        const mut = evaluateCkrBosonizationTs(tsP1.complex, { omitZ2FluxAttachment: true })
        assertMutantRejected(
          () => mut.tJunctionFermionicMinusOnePassed === 24 && mut.plaquetteReversedMinusOnePassed === 96,
          'M03 Z_2 flux attachment required for -1 fermionic exchange statistics',
        )
      },
    },
    {
      id: 'M04',
      name: 'omit_middle_vertex_parity_v_mid_breaks_bf_commutation',
      description: 'Dropping V_{v_mid} from B_f = - U_{01} U_{12} U_{02} V_{v_mid} breaks [B_f, U_e] = 0 and B_f^2 = I',
      run: () => {
        const mut = evaluateCkrBosonizationTs(tsP1.complex, { omitMiddleVertexParityInBf: true })
        assertMutantRejected(
          () => mut.bInvolutionsPassed === 96 && mut.bCommutesAllU && mut.bMutuallyCommute,
          'M04 middle-vertex parity V_{v_mid} required for commuting B_f flux stabilizers',
        )
      },
    },
    {
      id: 'M05',
      name: 'corrupt_phi72_middle_sign_destroys_cyclotomic_order_and_unitarity',
      description: 'Flipping the sign of x^12 in Phi_72(x) = x^24 - x^12 + 1 breaks zeta_72^72 = 1 and U_0 unitarity',
      run: () => {
        const mut = evaluateUnifiedRingTs({ corruptPhi72Sign: true })
        assertMutantRejected(
          () => mut.zeta72ExactOrder72 && mut.sqrt2SqTwoAndReal && mut.u0HalfCoinUnitary,
          'M05 exact Phi_72(x) = x^24 - x^12 + 1 reduction law',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupt_sqrt2_embedding_sign_breaks_sqrt2_sq_and_boost',
      description: 'Flipping x^3 + x^9 - x^15 to x^3 + x^9 + x^15 breaks sqrt(2)^2 = 2 and O^+(4,1) boost invariance',
      run: () => {
        const mut = evaluateUnifiedRingTs({ corruptSqrt2Sign: true })
        assertMutantRejected(
          () => mut.sqrt2SqTwoAndReal && mut.o41BoostDetOneAndPreservesEta,
          'M06 exact sqrt(2) = x^3 + x^9 - x^15 embedding in Z[zeta_72]',
        )
      },
    },
    {
      id: 'M07',
      name: 'corrupt_lorentz_boost_offdiag_breaks_minkowski_det_and_eta',
      description: 'Replacing 2 sqrt(2) by 3 sqrt(2) in B_2 breaks det(B_2) = 1 and B_2^T eta B_2 = eta',
      run: () => {
        const mut = evaluateUnifiedRingTs({ corruptBoostOffDiag: 3 })
        assertMutantRejected(
          () => mut.o41BoostDetOneAndPreservesEta,
          'M07 exact hyperbolic boost B_2 = [[3, 2 sqrt(2)], [2 sqrt(2), 3]] preserves eta',
        )
      },
    },
    {
      id: 'M08',
      name: 'smaller_conductor_36_fails_divisibility_by_8_and_sqrt2',
      description: 'Using conductor m = 36 instead of 72 fails 8 | m and cannot contain sqrt(2)',
      run: () => {
        const mut = evaluateUnifiedRingTs({ overrideConductor: 36 })
        assertMutantRejected(
          () => mut.divisibleBy9And8 && mut.totient === 24,
          'M08 minimal conductor 72 with phi(72) = 24 required for 9 | m and 8 | m',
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
      'code/proof/Vibe/D4EdgeBosonizationAndUnifiedRing.lean',
      'code/compute/physics/d4-edge-bosonization-unified-ring-rust/Cargo.toml',
      'code/compute/physics/d4-edge-bosonization-unified-ring-rust/src/main.rs',
      'code/compute/physics/d4-edge-bosonization-unified-ring.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    const forbiddenWordRe = /\bcore\b/i
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!forbiddenWordRe.test(content), `Forbidden term found in ${rel}`)
      scanned += 1
    }
    assert(payload.wall_ms <= 15000, `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 15000 ms budget`)
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 10000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 10000 ms budget`)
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
          module: 'd4-edge-bosonization-unified-ring',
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
    console.log(`\n=== d4-edge-bosonization-unified-ring (${payload.mode}) ===`)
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
