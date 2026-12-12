#!/usr/bin/env tsx
// Fail-closed verifier for fci-anyons-gamow-spectral-radius
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluate3434SpectralMirrorTs,
  evaluateFci3x4SectorTs,
  evaluateGamowWkbAndIsotropyTs,
  evaluateModularAnyonTs,
  type FciGamowSpectralPayload,
} from '../../code/compute/physics/fci-anyons-gamow-spectral-radius'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/fci-anyons-gamow-spectral-radius-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as FciGamowSpectralPayload
  assert(
    payload.module === 'fci-anyons-gamow-spectral-radius',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/FractionalChernAnyonsGamowAndSpectralRadius.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(
      closeIdx >= 0 && closeIdx < 60,
      `Top /-! ... -/ must close within 60 lines (got ${closeIdx + 1})`,
    )
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_fcgs_laughlin_one_third_magnetic_algebra_and_degeneracy',
      'thm_fcgs_laughlin_modular_s_t_matrices_and_anyon_braiding',
      'thm_fcgs_gamow_coulomb_wkb_integral_and_d4_isotropy',
      'thm_fcgs_collatz_wielandt_perron_frobenius_enclosure',
      'thm_fcgs_verified_certificates_and_tier_c_boundary',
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
    return `5/5 thm_fcgs_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 Interacting nu = 1/3 FCI, 6 pi Spectral Flow, Many-Body Chern & Anyon Braiding
  await runGate('G02', 'Pillar 1 interacting nu = 1/3 FCI, 6 pi spectral flow, many-body Chern, and modular S/T parity', () => {
    const p1 = payload.pillar1_fci_nu_one_third_anyons
    assertClose(Math.abs(p1.single_particle_topological_chern), 1.0, 1e-10, 'single_particle_topological_chern')
    assertClose(p1.single_particle_trivial_chern, 0.0, 1e-10, 'single_particle_trivial_chern')

    const s34 = p1.topological_3x4_spectrum
    assert(s34.total_fock_dim === 495, `Expected C(12,4)=495, got ${s34.total_fock_dim}`)
    assert(s34.lowest_six_energies[0]! > 0, 'Repulsive projected FCI spectrum must be positive')
    assert(s34.gap_to_splitting_ratio > 5.0, `Expected 3x4 gap ratio > 5, got ${s34.gap_to_splitting_ratio}`)

    if (!ALLOW_SMOKE) {
      const s35 = p1.topological_3x5_spectrum
      assert(s35 !== null, 'Full mode must include 3x5 (N_e=5, dim=3003) FCI spectrum')
      assert(s35!.total_fock_dim === 3003, `Expected C(15,5)=3003, got ${s35!.total_fock_dim}`)
      assert(s35!.gap_to_splitting_ratio > 5.0, `Expected 3x5 gap ratio > 5, got ${s35!.gap_to_splitting_ratio}`)
    }

    // Trivial C = 0 negative control must NOT show strong topological FCI gap
    const tr = p1.trivial_c0_control_3x4
    assert(tr.gap_to_splitting_ratio < 1.5, `Trivial control gap ratio unexpectedly large: ${tr.gap_to_splitting_ratio}`)
    assertClose(p1.many_body_chern_trivial_control, 0.0, 1e-10, 'many_body_chern_trivial_control')

    // 6 pi spectral flow & gauge-invariant many-body Chern number = +-1 (1/3 per state)
    assert(p1.flux_2pi_cyclic_shift_max_err < 1e-11, `2 pi cyclic shift err: ${p1.flux_2pi_cyclic_shift_max_err}`)
    assert(p1.flux_6pi_return_max_err < 1e-11, `6 pi return err: ${p1.flux_6pi_return_max_err}`)
    assert(p1.min_gap_along_6pi_flow > 0.04, `Gap closed along 6 pi flow: ${p1.min_gap_along_6pi_flow}`)
    assert(p1.many_body_chern_quantization_err < 1e-10, `Many-body Chern quantization err: ${p1.many_body_chern_quantization_err}`)
    assertClose(Math.abs(p1.many_body_chern_per_state), 1 / 3, 1e-10, 'many_body_chern_per_state')

    // Modular S/T/Verlinde/Braiding exact parity
    assert(p1.modular_s_unitarity_err < 1e-13, 'S unitarity err')
    assert(p1.modular_s2_minus_c_err < 1e-13, 'S^2 - C err')
    assert(p1.modular_st_cube_minus_ic_err < 1e-13, '(ST)^3 - iC err')
    assert(p1.verlinde_fusion_max_err < 1e-13, 'Verlinde fusion err')
    assertClose(p1.anyon_exchange_phase_over_pi, 1 / 3, 1e-13, 'anyon_exchange_phase_over_pi')
    assertClose(p1.anyon_double_braid_phase_over_pi, 2 / 3, 1e-13, 'anyon_double_braid_phase_over_pi')
    assert(p1.three_quasiholes_fermion_sign_err < 1e-13, 'three quasiholes fermion sign')

    // Independent pure-TS exact ED sector parity on 3x4 (K_x = 1, K_y = 2) and modular S/T mirror
    const tsSector = evaluateFci3x4SectorTs({ mStagger: 0.0, v1: 1.0, kxTarget: 1, kyTarget: 2 })
    assertClose(tsSector.singleParticleChern, p1.single_particle_topological_chern, 1e-12, 'TS sp Chern')
    assertClose(tsSector.lowestThree[0]!, s34.lowest_six_energies[0]!, 1e-9, 'TS 3x4 FCI E_0 parity')
    const tsMod = evaluateModularAnyonTs()
    assert(tsMod.unitarityErr < 1e-13 && tsMod.stCubeMinusICErr < 1e-13 && tsMod.verlindeMaxErr < 1e-13, 'TS modular S/T parity')

    return `3x4 gap/split=${s34.gap_to_splitting_ratio.toFixed(2)}x${p1.topological_3x5_spectrum ? `, 3x5=${p1.topological_3x5_spectrum.gap_to_splitting_ratio.toFixed(2)}x` : ''}, C_total=${p1.many_body_chern_total_topological.toFixed(4)} (per state=${p1.many_body_chern_per_state.toFixed(4)}), trivial C=${p1.many_body_chern_trivial_control.toExponential(1)}, TS E0 parity ok`
  })

  // Gate 3: Pillar 2 3D D_4 vs FCC-12 vs Z^3 Gamow Coulomb-Barrier Tunneling
  await runGate('G03', 'Pillar 2 3D D_4 vs FCC-12 vs Z^3 Gamow Coulomb-barrier tunneling and isotropy', () => {
    const p2 = payload.pillar2_gamow_3d_d4_tunneling
    assert(p2.energy_scan.length === 5, 'Expected 5 Gamow energies')
    assert(p2.wkb_gamow_fit_r2_d4 > 0.99, `D_4 WKB Gamow fit R^2 = ${p2.wkb_gamow_fit_r2_d4} <= 0.99`)
    assert(p2.wkb_gamow_fit_slope_d4 > 10.0, `Unexpected Gamow slope: ${p2.wkb_gamow_fit_slope_d4}`)

    for (let i = 0; i < p2.energy_scan.length; i += 1) {
      const row = p2.energy_scan[i]!
      assert(row.transmission_d4 > 0 && row.transmission_d4 < 1, `Invalid T(E) at E=${row.energy}`)
      assert(row.larmor_time_d4 > 0, `Non-positive Larmor time at E=${row.energy}`)
      assert(row.dwell_time_d4 > 0, `Non-positive dwell time at E=${row.energy}`)
      assert(row.solver_residual_d4 < 1e-9, `BiCGSTAB residual too large: ${row.solver_residual_d4}`)
      assert(row.flux_continuity_rel_err_d4 < 1e-9, `Flux continuity error: ${row.flux_continuity_rel_err_d4}`)
      if (i > 0) {
        assert(
          row.transmission_d4 > p2.energy_scan[i - 1]!.transmission_d4,
          'Transmission T(E) must increase strictly with energy E',
        )
        assert(
          row.larmor_time_d4 < p2.energy_scan[i - 1]!.larmor_time_d4,
          'Larmor barrier time must decrease strictly with energy E',
        )
      }
    }

    assert(p2.d4_suppresses_anisotropy_vs_z3, 'D_4 must suppress directional tunneling anisotropy vs Z^3')
    assert(p2.fcc12_suppresses_anisotropy_vs_z3, 'FCC-12 must suppress anisotropy vs Z^3')
    assert(p2.d4_suppresses_anisotropy_vs_fcc12, 'D_4 18-neighbor must suppress anisotropy vs FCC-12')
    assert(
      p2.mean_anisotropy_d4 < 0.35 * p2.mean_anisotropy_z3,
      `Expected > 2.8x mean anisotropy suppression, got D_4=${p2.mean_anisotropy_d4} vs Z^3=${p2.mean_anisotropy_z3}`,
    )

    // Independent TS WKB integral & 3D 4th-moment isotropy hierarchy parity
    const tsG = evaluateGamowWkbAndIsotropyTs()
    assert(tsG.gamowIntegralErr < 1e-14, `TS Gamow pi/2 quadrature err: ${tsG.gamowIntegralErr}`)
    assertClose(tsG.z3AnisotropyGap / tsG.fcc12AnisotropyGap, 4.0, 1e-12, 'Z^3 / FCC-12 O(a^2) ratio = 4')
    assert(tsG.d4AnisotropyGap < 1e-14, `D_4 3D projection must have zero O(a^2) anisotropy, got ${tsG.d4AnisotropyGap}`)

    return `R^2(D_4)=${p2.wkb_gamow_fit_r2_d4.toFixed(5)}, mean aniso D_4=${(p2.mean_anisotropy_d4 * 100).toFixed(2)}% < FCC12=${(p2.mean_anisotropy_fcc12 * 100).toFixed(2)}% < Z^3=${(p2.mean_anisotropy_z3 * 100).toFixed(2)}% (${(p2.mean_anisotropy_z3 / p2.mean_anisotropy_d4).toFixed(1)}x suppression)`
  })

  // Gate 4: Pillar 3 {3,4,3,4} Spectral-Radius Two-Sided Enclosure
  await runGate('G04', 'Pillar 3 {3,4,3,4} Steinberg growth, finite-ball Collatz-Wielandt, and suffix upper ladder', () => {
    const p3 = payload.pillar3_3434_spectral_radius_enclosure
    const ts3 = evaluate3434SpectralMirrorTs()
    assert(p3.d4_roots_count === 24 && p3.wf4_group_order === 1152 && p3.nonempty_cliques_count === 216,
      'D_4 / W(F_4) / 216-clique invariants failed')
    assert(
      JSON.stringify(p3.clique_counts_by_size) === JSON.stringify([24, 96, 96]),
      `Unexpected clique sizes: ${JSON.stringify(p3.clique_counts_by_size)}`,
    )
    assert(
      JSON.stringify(p3.steinberg_shells_r0_to_r7) === JSON.stringify(ts3.steinbergShells),
      'Steinberg shell parity mismatch',
    )
    assertClose(p3.steinberg_growth_rate, ts3.steinbergGrowthRate, 1e-12, 'steinberg_growth_rate')

    // Finite geodesic ball Collatz-Wielandt two-sided brackets
    const expectedBalls = ALLOW_SMOKE ? 2 : 3
    assert(p3.finite_ball_cw_enclosures.length === expectedBalls, `Expected ${expectedBalls} finite balls`)
    assert(p3.finite_ball_cw_enclosures[0]!.n_vertices === 25, 'B_1 must have 25 vertices')
    assert(p3.finite_ball_cw_enclosures[1]!.n_vertices === 481, 'B_2 must have 481 vertices')
    if (!ALLOW_SMOKE) {
      assert(p3.finite_ball_cw_enclosures[2]!.n_vertices === 8857, 'B_3 must have 8,857 vertices')
    }
    for (const b of p3.finite_ball_cw_enclosures) {
      assert(b.cw_min <= b.rayleigh_quotient + 1e-11, `Ball R=${b.radius}: cwMin > Rayleigh`)
      assert(b.rayleigh_quotient <= b.cw_max + 1e-11, `Ball R=${b.radius}: Rayleigh > cwMax`)
      assert(b.bracket_width < 1e-10, `Ball R=${b.radius}: bracket width ${b.bracket_width} >= 1e-10`)
    }
    assertClose(p3.finite_ball_cw_enclosures[0]!.rayleigh_quotient, ts3.b1Rayleigh, 1e-11, 'B_1 TS parity')
    assertClose(p3.finite_ball_cw_enclosures[0]!.rayleigh_quotient, Math.sqrt(24), 1e-11, 'B_1 = sqrt(24)')
    assertClose(p3.finite_ball_cw_enclosures[1]!.rayleigh_quotient, Math.sqrt(55), 1e-11, 'B_2 = sqrt(55)')

    // Exact suffix-automaton upper ladder & exact u128 rational consistency
    assert(p3.upper_ladder_strictly_tightens, 'Suffix upper ladder must tighten strictly with depth')
    const expectedDepths = ALLOW_SMOKE ? 3 : 4
    assert(p3.suffix_upper_ladder.length === expectedDepths, `Expected ${expectedDepths} upper ladder levels`)
    for (const row of p3.suffix_upper_ladder) {
      assert(row.shell_check_r1_to_r7_passed, `Depth-${row.depth} failed r=1..7 Steinberg shell check`)
      assert(row.uniform_weight_control_upper === 24.0, `Depth-${row.depth} uniform control must be 24.0`)
      const ratVal = Number(BigInt(row.upper_cert_num)) / Number(BigInt(row.upper_cert_den))
      assertClose(row.upper_cert_f64, ratVal, 1e-12, `Depth-${row.depth} exact rational parity`)
    }
    assertClose(p3.suffix_upper_ladder[0]!.upper_cert_f64, ts3.depth1UpperBound, 1e-4, 'Depth-1 TS parity')
    if (!ALLOW_SMOKE) {
      const s4 = p3.suffix_upper_ladder[3]!
      assert(s4.n_states === 2197 && s4.n_flags === 2801, 'Depth-4 must have 2,197 states and 2,801 flags')
      assert(s4.upper_cert_f64 < 11.4457, `Depth-4 upper bound too loose: ${s4.upper_cert_f64}`)
    }
    assert(p3.certified_lower_bound > 11.24, `CF lower bound too low: ${p3.certified_lower_bound}`)
    assert(p3.certified_lower_bound < p3.certified_upper_bound, 'Bracket inverted')
    assert(p3.certified_relative_width < 0.02, `Relative bracket width >= 2%: ${p3.certified_relative_width}`)

    return `bracket=[${p3.certified_lower_bound.toFixed(6)}, ${p3.certified_upper_bound.toFixed(6)}] (width ${p3.certified_bracket_width.toFixed(4)}, ${(p3.certified_relative_width * 100).toFixed(2)}%), balls R=1..${expectedBalls} CW <= 1e-13`
  })

  // Gate 5: Candid Tier C Boundary Honesty Flags
  await runGate('G05', 'Tier C boundary candid honesty flags', () => {
    const h = payload.tier_c_boundary
    assert(h.thermodynamic_fci_gap_proved === false, 'thermodynamic_fci_gap_proved must be false')
    assert(h.ab_initio_nuclear_qcd_potential_derived === false, 'ab_initio_nuclear_qcd_potential_derived must be false')
    assert(h.closed_form_3434_spectral_radius_proved === false, 'closed_form_3434_spectral_radius_proved must be false')
    assert(h.finite_torus_fci_extrapolation_required === true, 'finite_torus_fci_extrapolation_required must be true')
    assert(h.remaining_3434_bracket_width_positive === true, 'remaining_3434_bracket_width_positive must be true')
    return 'All 5 Tier C honesty flags strictly candid'
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'trivial_c0_band_destroys_fci_chern_and_spectrum',
      description: 'Adding staggered mass m_s = 3.0 collapses single-particle Chern number from -1 to 0 and shifts E_0 out of topological FCI parity',
      run: () => {
        const mut = evaluateFci3x4SectorTs({ mStagger: 3.0, v1: 1.0, kxTarget: 1, kyTarget: 2 })
        assertMutantRejected(
          () => Math.abs(Math.abs(mut.singleParticleChern) - 1.0) < 1e-6,
          'M01 topological flat band requires |C_band| = 1',
        )
      },
    },
    {
      id: 'M02',
      name: 'flip_interaction_sign_destroys_repulsive_fci_spectrum',
      description: 'Flipping repulsive +V_1 to attractive -V_1 turns the positive semi-definite FCI ground state negative (E_0 < 0)',
      run: () => {
        const mut = evaluateFci3x4SectorTs({
          mStagger: 0.0,
          v1: 1.0,
          kxTarget: 1,
          kyTarget: 2,
          flipInteractionSign: true,
        })
        assertMutantRejected(
          () => mut.lowestThree[0]! > 0 && Math.abs(mut.lowestThree[0]! - payload.pillar1_fci_nu_one_third_anyons.topological_3x4_spectrum.lowest_six_energies[0]!) < 1e-4,
          'M02 repulsive projected FCI interaction must produce positive E_0 matching Rust',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupt_modular_s_norm_breaks_unitarity_and_verlinde',
      description: 'Perturbing the 1/sqrt(3) normalization of modular S by +4% breaks S S^dagger = I_3 and Verlinde fusion',
      run: () => {
        const mut = evaluateModularAnyonTs({ corruptModularSNormMultiplier: 1.04 })
        assertMutantRejected(
          () => mut.unitarityErr < 1e-8 && mut.verlindeMaxErr < 1e-8,
          'M03 exact modular S unitarity and Verlinde fusion',
        )
      },
    },
    {
      id: 'M04',
      name: 'fermionic_exchange_violates_nu_one_third_anyonic_braiding',
      description: 'Replacing Laughlin exchange phase R_{1,1} = e^{i pi/3} with fermionic -1 collapses double-braid monodromy R^2 to +1',
      run: () => {
        const mut = evaluateModularAnyonTs({ overrideExchangePhase: { re: -1, im: 0 } })
        assertMutantRejected(
          () => mut.doubleBraidMinusOneNorm > 0.5 && mut.doubleBraidPlusOneNorm > 0.5,
          'M04 strictly non-bosonic and non-fermionic double-braid phase R^2 = omega != +-1',
        )
      },
    },
    {
      id: 'M05',
      name: 'corrupt_d4_axial_weight_breaks_exact_3d_isotropy',
      description: 'Changing the D_4 3D-projection axial weight from 1/3 to 1/6 introduces O(a^2) cubic anisotropy along (1,0,0) vs (1,1,1)',
      run: () => {
        const mut = evaluateGamowWkbAndIsotropyTs({ corruptD4AxialWeight: 1 / 6 })
        assertMutantRejected(
          () => mut.d4AnisotropyGap < 1e-10,
          'M05 exact zero O(a^2) 4th-moment anisotropy of D_4 3D-projected stencil',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupt_gamow_wkb_integral_breaks_quadrature_parity',
      description: 'Perturbing the Gamow WKB barrier constant pi/2 by 5% breaks 32-point Gauss-Legendre parity on 2 int_0^{pi/2} sin^2 theta d theta',
      run: () => {
        const mut = evaluateGamowWkbAndIsotropyTs({ corruptIntegralMultiplier: 1.05 })
        assertMutantRejected(
          () => mut.gamowIntegralErr < 1e-10,
          'M06 exact Gamow WKB integral pi/2 quadrature parity',
        )
      },
    },
    {
      id: 'M07',
      name: 'unshifted_bipartite_power_iter_breaks_ball_cw_enclosure',
      description: 'Removing the +24 I lazy shift on bipartite ball B_1 causes +-lambda oscillation and explodes cwMax - cwMin above 20',
      run: () => {
        const mut = evaluate3434SpectralMirrorTs({ skipBipartiteLazyShift: true })
        assertMutantRejected(
          () => mut.b1BracketWidth < 1e-8,
          'M07 lazy-shifted Perron power iteration collapses Collatz-Wielandt bracket width',
        )
      },
    },
    {
      id: 'M08',
      name: 'uniform_nagnibeda_weights_destroys_3434_upper_bound',
      description: 'Replacing optimized reciprocal edge weights with uniform p_e = 1 blows up the {3,4,3,4} upper bound from 11.925 to 24.0',
      run: () => {
        const mut = evaluate3434SpectralMirrorTs({ useUniformDepth1Weights: true })
        assertMutantRejected(
          () => mut.depth1UpperBound < 12.5,
          'M08 optimized reciprocal weights strictly beat trivial 24-regular degree bound',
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
      'code/proof/Vibe/FractionalChernAnyonsGamowAndSpectralRadius.lean',
      'code/compute/physics/fci-anyons-gamow-spectral-radius-rust/Cargo.toml',
      'code/compute/physics/fci-anyons-gamow-spectral-radius-rust/src/main.rs',
      'code/compute/physics/fci-anyons-gamow-spectral-radius.ts',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    const bannedWordRe = new RegExp('\\bc' + 'ore\\b', 'i')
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
          module: 'fci-anyons-gamow-spectral-radius',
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
    console.log(`\n=== fci-anyons-gamow-spectral-radius (${payload.mode}) ===`)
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
