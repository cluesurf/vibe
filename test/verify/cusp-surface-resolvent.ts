#!/usr/bin/env tsx
// Fail-closed verifier for cusp-surface-resolvent (OP-01, OP-10, OP-06).
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditExactZ9Pair3nLawTs,
  auditIncidenceAndTurningCoinTs,
  auditSchurCompressedResolventTs,
  auditTwoSpeciesLorentzConeTs,
  type CuspSurfaceResolventPayload,
} from '../../code/compute/physics/cusp-surface-resolvent'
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

async function runGate(
  id: string,
  name: string,
  fn: () => string | Promise<string>,
): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({
      id,
      name,
      passed: true,
      detail,
      ms: Number((performance.now() - t0).toFixed(2)),
    })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({
      id,
      name,
      passed: false,
      detail,
      ms: Number((performance.now() - t0).toFixed(2)),
    })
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

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/cusp-surface-resolvent-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as CuspSurfaceResolventPayload
  assert(
    payload.module === 'cusp-surface-resolvent',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/CuspSurfaceResolventAndLorentzCone.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert((lines[0] ?? '').trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(
      closeIdx >= 0 && closeIdx < 58,
      `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`,
    )
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_csrl_coxeter_retraction_one_particle_cusp_lock',
      'thm_csrl_individual_line_parity_and_3n_pair_ceiling',
      'thm_csrl_universal_turning_coin_leakage_bound',
      'thm_csrl_schur_compressed_resolvent_identity',
      'thm_csrl_two_species_generalized_lorentz_cone',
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
    return `5/5 thm_csrl_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: 24-cell facet-to-cusp incidence, one-particle cusp lock, and turning-coin leakage
  await runGate('G02', '24-cell incidence, one-particle cusp lock, and turning-coin leakage', () => {
    const inc = payload.incidence_and_turning_coin
    assert(inc.n_facets === 24 && inc.n_cusps === 24, 'Expected 24 facets and 24 cusps')
    assert(inc.cusps_per_facet_min === 6 && inc.cusps_per_facet_max === 6, 'Each facet must hit 6 cusps')
    assert(inc.facets_per_cusp_min === 6 && inc.facets_per_cusp_max === 6, 'Each cusp must hit 6 facets')
    assert(inc.max_shared_distinct_facets === 3, `Expected max shared distinct = 3, got ${inc.max_shared_distinct_facets}`)
    assert(inc.max_shared_antipodal_facets === 0, `Expected max shared antipodal = 0, got ${inc.max_shared_antipodal_facets}`)
    assert(inc.canonical_cusp_j_slots.join(',') === '0,1,4,5,8,9', `Unexpected J slots: ${inc.canonical_cusp_j_slots.join(',')}`)
    assert(inc.canonical_cusp_j_antipode_disjoint, 'J must be antipode-disjoint')
    assert(inc.one_particle_max_retracted_length_over_t24 === 1, 'One-particle retracted length must be <= 1')
    assert(inc.simplex_max_violation <= 1e-13, `Simplex violation too large: ${inc.simplex_max_violation}`)
    for (const c of inc.turning_coin_audit) {
      assert(c.satisfies_bound, `Turning coin ${c.coin_name} violated bound`)
    }
    const grover = inc.turning_coin_audit.find((c) => c.coin_name === 'grover_24_unmarked')
    assert(grover !== undefined, 'Missing grover_24_unmarked row')
    assertClose(grover.p_bar_stay, 0.875, 1e-13, 'Rust Grover P_bar_stay')

    const ts = auditIncidenceAndTurningCoinTs()
    assert(ts.cuspsPerFacet === 6 && ts.maxSharedDistinct === 3 && ts.maxSharedAntipodal === 0, 'TS incidence mismatch')
    assert(ts.jSlots.join(',') === '0,1,4,5,8,9' && ts.jAntipodeDisjoint, 'TS J mismatch')
    assert(ts.maxRetractedLen === 1 && ts.boundSatisfied, 'TS cusp lock / bound mismatch')
    assertClose(ts.groverStay, grover.p_bar_stay, 1e-13, 'TS vs Rust Grover P_bar_stay')
    return `24x24 incidence (6/facet, max 3 distinct, 0 antipodal), Grover stay=${grover.p_bar_stay.toFixed(3)} <= ${grover.upper_bound_half_one_plus_pf.toFixed(4)}, ${inc.simplex_probe_count} simplex probes clean`
  })

  // Gate 3: Exact Z[zeta_9][1/6] 3n-beat identical-pair law and Schur front ceiling
  await runGate('G03', 'Exact Z[zeta_9][1/6] 3n-beat identical-pair law and Schur front ceiling', () => {
    const pair = payload.exact_3n_pair_law
    assert(pair.exact_one_plus_h_identity_holds_in_z9, '|1+h|^2 = 1-11q must hold identically in Z[zeta_9]')
    assert(pair.n4_ceiling_below_1e_10, 'n=4 Schur front ceiling must stay strictly below 1e-10')
    assert(pair.distances.length === 4, `Expected n=1..4 distances, got ${pair.distances.length}`)

    const ts = auditExactZ9Pair3nLawTs()
    assert(ts.onePlusHIdentityExact, 'TS BigInt |1+h|^2 = 1-11q failed')
    assert(ts.maxProbErr < 1e-15, `TS BigInt vs closed-form err ${ts.maxProbErr}`)
    assert(ts.n4CeilingBelow1e10, 'TS n=4 ceiling exceeded 1e-10')

    for (let i = 0; i < 4; i += 1) {
      const r = pair.distances[i]
      assert(r !== undefined, `Missing distance row ${i}`)
      assert(r.abs_err_z9_vs_closed_form < 1e-15, `Rust Z9 vs closed err at n=${i + 1}`)
      assertClose(r.prob_exact_z9_norm_sq, ts.probsExact[i] ?? 0, 1e-15, `TS vs Rust p_${i + 1}(3n)`)
      assertClose(r.schur_front_ceiling, ts.ceilings[i] ?? 0, 1e-15, `TS vs Rust P_front(${i + 1})`)
    }
    const d4 = pair.distances[3]
    return `|1+h|^2=1-11q exact in Z[zeta_9], p_4(12)=${(d4?.prob_exact_z9_norm_sq ?? 0).toExponential(4)}, P_front(4)=${(d4?.schur_front_ceiling ?? 0).toExponential(4)} < 1e-10`
  })

  // Gate 4: Schur-complement compressed contact resolvent across 4 regimes + absorbing bulk + Z_3 Gauss audit
  await runGate('G04', 'Schur-complement compressed resolvent across 4 regimes, absorbing bulk, and Z_3 Gauss check', () => {
    const suite = payload.schur_resolvent_suite
    assert(suite.regimes.length === 4, `Expected 4 regimes, got ${suite.regimes.length}`)
    assert(suite.absorbing_bulk_control.length === 4, `Expected 4 absorbing-bulk rows, got ${suite.absorbing_bulk_control.length}`)
    let maxSchurErr = 0
    for (const reg of suite.regimes) {
      assert(reg.bulk_boundary_disclosure.length > 20, `Missing bulk boundary disclosure for ${reg.regime}`)
      assert(reg.depth_summaries.length >= (ALLOW_SMOKE ? 2 : 3), `Too few depths for ${reg.regime}`)
      for (const s of reg.depth_summaries) {
        assert(s.unitarity_err < 1e-12, `Unitarity err in ${reg.regime} D=${s.depth_d}: ${s.unitarity_err}`)
        assert(s.pup_zero_err < 1e-14, `PUP != 0 in ${reg.regime} D=${s.depth_d}: ${s.pup_zero_err}`)
        assert(s.max_schur_identity_err < 1e-12, `Schur err in ${reg.regime} D=${s.depth_d}: ${s.max_schur_identity_err}`)
        if (s.max_schur_identity_err > maxSchurErr) maxSchurErr = s.max_schur_identity_err
        assertClose(s.sum_rule_integral_rho, 6.0, 0.15, `Sum rule in ${reg.regime} D=${s.depth_d}`)
        assert(
          s.max_group_velocity_vg <= 1.0 + 1e-9,
          `Causal bound |v_g| <= 1 violated in ${reg.regime} D=${s.depth_d}: ${s.max_group_velocity_vg}`,
        )
      }
    }
    const bare = suite.regimes.find((r) => r.regime === 'bare_u0')
    const marked = suite.regimes.find((r) => r.regime === 'marked_cusp_order_param')
    const z3Reg = suite.regimes.find((r) => r.regime === 'dynamical_z3_gauss_resolvent')
    assert(bare !== undefined && marked !== undefined && z3Reg !== undefined, 'Missing required regime')
    assert(
      marked.peak_weight_at_max_depth > bare.peak_weight_at_max_depth,
      `Marked peak weight (${marked.peak_weight_at_max_depth}) must exceed bare (${bare.peak_weight_at_max_depth})`,
    )
    assert(
      marked.max_group_velocity_at_max_depth > 0.1 && marked.max_group_velocity_at_max_depth <= 1.0 + 1e-9,
      `Marked v_g must be causal and propagating in (0.1, 1.0], got ${marked.max_group_velocity_at_max_depth}`,
    )

    // Absorbing-bulk control eliminates wrap-around echo and confirms bare_u0 stays broad
    const absBare = suite.absorbing_bulk_control.find((r) => r.regime === 'bare_u0')
    const absMarked = suite.absorbing_bulk_control.find((r) => r.regime === 'marked_cusp_order_param')
    assert(absBare !== undefined && absMarked !== undefined, 'Missing absorbing-bulk control rows')
    assert(absBare.max_schur_identity_err < 1e-12 && absMarked.max_schur_identity_err < 1e-12, 'Absorbing Schur err')
    assert(absBare.absorbing_echo_norm < absBare.periodic_echo_norm, 'Absorbing bulk must suppress wrap-around echo')
    assert(
      absMarked.absorbing_fwhm_gamma_k0 < absBare.absorbing_fwhm_gamma_k0,
      `Absorbing marked gamma (${absMarked.absorbing_fwhm_gamma_k0}) must stay narrower than bare (${absBare.absorbing_fwhm_gamma_k0})`,
    )
    assert(
      absMarked.absorbing_peak_density_k0 > 3.0 * absBare.absorbing_peak_density_k0,
      `Absorbing marked peak density (${absMarked.absorbing_peak_density_k0}) must strongly exceed bare (${absBare.absorbing_peak_density_k0})`,
    )

    // Linear-interpolated kappa sweep must narrow strictly monotonically
    for (let i = 1; i < suite.marked_kappa_sweep.length; i += 1) {
      const prevG = suite.marked_kappa_sweep[i - 1]?.['fwhm_gamma']
      const curG = suite.marked_kappa_sweep[i]?.['fwhm_gamma']
      assert(prevG !== undefined && curG !== undefined && curG < prevG, `kappa sweep FWHM failed strict narrowing: ${prevG} -> ${curG}`)
    }

    // Genuine Z_3 Gauss-constrained link-matter resolvent audit
    const z3Audit = suite.z3_gauss_resolvent_audit
    assert(z3Audit.max_gauss_commutator_err < 1e-14, `Z_3 Gauss commutator err ${z3Audit.max_gauss_commutator_err}`)
    assert(z3Audit.gauss_law_violations === 0, `Z_3 Gauss resolvent violations: ${z3Audit.gauss_law_violations}`)
    assert(z3Audit.max_schur_identity_err < 1e-12, `Z_3 Gauss Schur err: ${z3Audit.max_schur_identity_err}`)

    const z3 = suite.z3_gauss_circuit_check
    assert(z3.legal_gauss_basis_dim === 81, `Expected 81 Z_3 Gauss basis states, got ${z3.legal_gauss_basis_dim}`)
    assert(z3.unitarity_err < 1e-13 && z3.vacuum_fixed_err < 1e-14 && z3.gauss_law_violations === 0, 'Z_3 Gauss circuit check failed')

    const tsSchur = auditSchurCompressedResolventTs()
    assert(tsSchur.unitarityErr < 1e-13 && tsSchur.pupErr < 1e-14 && tsSchur.schurIdentityErr < 1e-12, 'TS Schur identity check failed')
    return `4 regimes + absorbing bulk (max Schur err=${maxSchurErr.toExponential(2)}), Gamma_abs bare=${absBare.absorbing_fwhm_gamma_k0.toFixed(3)} vs marked=${absMarked.absorbing_fwhm_gamma_k0.toFixed(3)}, marked v_g=${marked.max_group_velocity_at_max_depth.toFixed(3)} <= 1, Z_3 Gauss [U,G]=${z3Audit.max_gauss_commutator_err.toExponential(1)}`
  })

  // Gate 5: Two-species generalized-eigenvalue Lorentz-cone diagnostic
  await runGate('G05', 'Two-species generalized-eigenvalue Lorentz-cone diagnostic', () => {
    const diag = payload.lorentz_cone_diagnostic
    assert(diag.cases.length === 3, `Expected 3 benchmark cases, got ${diag.cases.length}`)
    const ctrlA = diag.cases.find((c) => c.case_name === 'control_a_isotropic_speed_split')
    const ctrlB = diag.cases.find((c) => c.case_name === 'control_b_anisotropic_axis_broken')
    const matched = diag.cases.find((c) => c.case_name === 'matched_d4_common_cone')
    assert(ctrlA !== undefined && ctrlB !== undefined && matched !== undefined, 'Missing Lorentz-cone benchmark case')
    assert(ctrlA.passes_spatial_isotropy && !ctrlA.passes_universal_cone, 'Control A must pass isotropy and fail universality')
    assertClose(ctrlA.generalized_eigenvalues[0], 0.49, 1e-5, 'Control A lambda_0')
    assert(!ctrlB.passes_spatial_isotropy && !ctrlB.passes_universal_cone, 'Control B must fail both')
    assert(matched.passes_spatial_isotropy && matched.passes_universal_cone, 'Matched D_4 must pass both')
    assert(diag.max_rescaling_invariance_err < 1e-12, `Rescaling invariance err ${diag.max_rescaling_invariance_err}`)

    const tsL = auditTwoSpeciesLorentzConeTs()
    assert(tsL.ctrlAIsotropic && !tsL.ctrlAUniversal && !tsL.ctrlBIsotropic && tsL.matchedUniversal, 'TS Lorentz-cone check failed')
    assert(tsL.maxRescalingErr < 1e-12, `TS rescaling err ${tsL.maxRescalingErr}`)
    return `Control A lambda=[${ctrlA.generalized_eigenvalues.map((v) => v.toFixed(3)).join(',')}] (iso=true, uni=false), matched uni_def=${matched.universal_cone_defect.toExponential(2)}, rescale_err=${diag.max_rescaling_invariance_err.toExponential(2)}`
  })

  // Gate 6: Candid honest boundary flags & technical dossier hygiene
  await runGate('G06', 'Candid boundary flags and technical dossier hygiene', () => {
    const h = payload.honest_boundary_flags
    assert(h.one_particle_cusp_lock_verified === true, 'one_particle_cusp_lock_verified must be true')
    assert(h.exact_z9_3n_pair_law_verified === true, 'exact_z9_3n_pair_law_verified must be true')
    assert(h.universal_turning_coin_leakage_verified === true, 'universal_turning_coin_leakage_verified must be true')
    assert(h.schur_compressed_resolvent_identity_verified === true, 'schur_compressed_resolvent_identity_verified must be true')
    assert(h.isotropic_speed_split_countermodel_verified === true, 'isotropic_speed_split_countermodel_verified must be true')
    assert(h.narrow_surface_band_exists_in_bare_u0 === false, 'narrow_surface_band_exists_in_bare_u0 must be candidly false')
    assert(h.spontaneous_cusp_selection_without_mark_proved === false, 'spontaneous_cusp_selection_without_mark_proved must be candidly false')
    assert(h.interacting_continuum_lorentz_cone_proved === false, 'interacting_continuum_lorentz_cone_proved must be candidly false')

    const notePath = resolve(ROOT, 'note/cusp-surface-resolvent-and-lorentz-cone.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const noteText = readFileSync(notePath, 'utf8')
    assert(noteText.length > 1500, 'Dossier is unexpectedly short')
    assert(!/\u2014/.test(noteText), 'Em-dash forbidden in dossier')
    assert(!/;/.test(noteText), 'Semicolon forbidden in dossier')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(noteText), 'Forbidden terminology found in dossier')
    return `5 verified + 3 candidly false open flags, dossier ${noteText.length} bytes clean`
  })

  // Gate 7: 10/10 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'flip_antipodal_facet_into_cusp_j_breaks_disjointness',
      description: 'Adding antipode slot 3 to cusp 0 violates antipode disjointness and shared=0',
      run: () => {
        const mut = auditIncidenceAndTurningCoinTs({ flipAntipodeCusp: true })
        assertMutantRejected(
          () => mut.maxSharedAntipodal === 0 && mut.jAntipodeDisjoint,
          'M01 antipodal cusp disjointness',
        )
      },
    },
    {
      id: 'M02',
      name: 'inflate_turning_coin_stay_above_half_one_plus_pf',
      description: 'Inflating forward turning-coin stay breaks universal P_bar_stay <= (1+p_f)/2',
      run: () => {
        const mut = auditIncidenceAndTurningCoinTs({ fakeOverBoundCoin: true })
        assertMutantRejected(
          () => mut.boundSatisfied,
          'M02 universal turning-coin retention bound',
        )
      },
    },
    {
      id: 'M03',
      name: 'perturb_one_minus_11q_coefficient_breaks_z9_identity',
      description: 'Replacing 1 - 11q with 1 - 10q violates exact Z[zeta_9] |1+h|^2 identity',
      run: () => {
        const mut = auditExactZ9Pair3nLawTs({ perturbElevenCoeff: 10 })
        assertMutantRejected(
          () => mut.onePlusHIdentityExact,
          'M03 exact Z[zeta_9] |1+h|^2 = 1-11q identity',
        )
      },
    },
    {
      id: 'M04',
      name: 'perturb_3n_pair_closed_form_breaks_z9_parity',
      description: 'Replacing 1 - 11q with 1 - 9q breaks Z[zeta_9] vs closed-form parity',
      run: () => {
        const mut = auditExactZ9Pair3nLawTs({ perturbElevenCoeff: 9 })
        assertMutantRejected(
          () => mut.maxProbErr < 1e-12,
          'M04 3n-beat pair closed-form parity',
        )
      },
    },
    {
      id: 'M05',
      name: 'inflate_schur_front_ceiling_factor_breaks_n4_bound',
      description: 'Inflating front factor 225 -> 2500 violates P_front(4) < 1e-10',
      run: () => {
        const mut = auditExactZ9Pair3nLawTs({ perturbFrontFactor: 2500 })
        assertMutantRejected(
          () => mut.n4CeilingBelow1e10,
          'M05 Schur front ceiling at n=4',
        )
      },
    },
    {
      id: 'M06',
      name: 'drop_bulk_self_energy_sigma_breaks_schur_resolvent',
      description: 'Dropping Sigma(z) = PUQ(z-QUQ)^{-1}QUP breaks G_P(z) = P(zI-U)^{-1}P',
      run: () => {
        const mut = auditSchurCompressedResolventTs({ dropSelfEnergySigma: true })
        assertMutantRejected(
          () => mut.schurIdentityErr < 1e-9,
          'M06 Schur-complement self-energy retention',
        )
      },
    },
    {
      id: 'M07',
      name: 'inject_nonzero_pup_breaks_unitarity_and_contact_vanishing',
      description: 'Setting U(0,0) = 0.4 violates both unitarity and P U P = 0',
      run: () => {
        const mut = auditSchurCompressedResolventTs({ breakUnitarity: true })
        assertMutantRejected(
          () => mut.unitarityErr < 1e-9 && mut.pupErr < 1e-12,
          'M07 unitarity and P U P = 0',
        )
      },
    },
    {
      id: 'M08',
      name: 'ignore_species_speed_split_hides_countermodel',
      description: 'Setting C_2 = C_1 removes the isotropic speed-split countermodel failure',
      run: () => {
        const mut = auditTwoSpeciesLorentzConeTs({ ignoreSpeedSplit: true })
        assertMutantRejected(
          () => mut.ctrlAIsotropic && !mut.ctrlAUniversal,
          'M08 isotropic speed-split countermodel',
        )
      },
    },
    {
      id: 'M09',
      name: 'asymmetric_time_scaling_breaks_generalized_eigenvalue_invariance',
      description: 'Using alpha_1 != alpha_2 violates simultaneous rescaling invariance',
      run: () => {
        const mut = auditTwoSpeciesLorentzConeTs({ breakRescalingInvariance: true })
        assertMutantRejected(
          () => mut.maxRescalingErr < 1e-10,
          'M09 rescaling invariance of C_2 v = lambda C_1 v',
        )
      },
    },
    {
      id: 'M10',
      name: 'false_bare_u0_narrow_band_claim_rejected',
      description: 'Claiming bare_u0 has narrower absorbing-bulk width than marked_cusp_order_param must fail',
      run: () => {
        const absBare = payload.schur_resolvent_suite.absorbing_bulk_control.find(
          (r) => r.regime === 'bare_u0',
        )
        const absMarked = payload.schur_resolvent_suite.absorbing_bulk_control.find(
          (r) => r.regime === 'marked_cusp_order_param',
        )
        assertMutantRejected(
          () =>
            absBare !== undefined &&
            absMarked !== undefined &&
            absBare.absorbing_fwhm_gamma_k0 < absMarked.absorbing_fwhm_gamma_k0,
          'M10 bare_u0 cannot falsely outperform marked cusp sharpness under absorbing bulk',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G07', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 8: Repo hygiene leak scan and runtime/RSS budget
  await runGate('G08', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/CuspSurfaceResolventAndLorentzCone.lean',
      'code/compute/physics/cusp-surface-resolvent-rust/src/main.rs',
      'code/compute/physics/cusp-surface-resolvent.ts',
      'note/cusp-surface-resolvent-and-lorentz-cone.md',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join(
        '|',
      ),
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
    assert(
      payload.wall_ms <= 30000,
      `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded 30000 ms budget`,
    )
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
          module: 'cusp-surface-resolvent',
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
    console.log(`\n=== cusp-surface-resolvent (${payload.mode}) ===`)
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
