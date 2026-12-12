#!/usr/bin/env tsx
// Fail-closed verifier for upstream-lgt-os-haldane-polyakov
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildAkltProjectorTs,
  evaluateAkltOpenChainTs,
  evaluateOsGramAdapterTs,
  evaluatePeriodicSpin1HaldaneTs,
  evaluatePeriodicSpinHalfTs,
  evaluatePolyakovAnd24CellHodgeTs,
  evaluateSu324CellBridgeTs,
  type UpstreamLgtOsHaldanePolyakovPayload,
} from '../../code/compute/physics/upstream-lgt-os-haldane-polyakov'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/upstream-lgt-os-haldane-polyakov-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as UpstreamLgtOsHaldanePolyakovPayload
  assert(
    payload.module === 'upstream-lgt-os-haldane-polyakov',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/UpstreamLGTOSAdaptersHaldaneAndPolyakov.lean')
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
      'thm_ulhp_lgt_d4_gauge_connection_holonomy_and_cost_bridge',
      'thm_ulhp_os_kernel_equivalence_and_borchers_rp',
      'thm_ulhp_knabe_frustration_free_spectral_gap_bootstrap',
      'thm_ulhp_bare_ym_ammpv_hagedorn_and_marginal_quartic',
      'thm_ulhp_verified_certificates_and_tier_c_boundary',
    ]
    for (const thm of requiredThms) {
      assert(src.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const publicThmMatches = src.match(/^theorem\s+\S+/gm) ?? []
    assert(
      publicThmMatches.length === 5,
      `Expected exactly 5 public headline theorems, found ${publicThmMatches.length}`,
    )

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
    return `5/5 thm_ulhp_* headlines, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 D_4 LGT Gauge Covariance, Wilson Bridge & OS Borchers Adapter Parity
  await runGate('G02', 'Pillar 1 D_4 LGT gauge covariance/bridge and OS Borchers Gram parity', () => {
    const p1 = payload.pillar1_lgt_os_adapters
    const groups = [p1.su2_periodic_d4_l2, p1.su3_periodic_d4_l2, p1.su3_24cell_shell]
    for (const g of groups) {
      assert(g.max_unitarity_err < 1e-13, `${g.group}: unitarity err ${g.max_unitarity_err}`)
      assert(g.max_det_err < 1e-13, `${g.group}: det err ${g.max_det_err}`)
      assert(g.max_holonomy_covariance_err < 1e-13, `${g.group}: holonomy cov err ${g.max_holonomy_covariance_err}`)
      assert(g.wilson_action_lgt_invariance_err < 1e-12, `${g.group}: Wilson invariance err ${g.wilson_action_lgt_invariance_err}`)
      assert(g.max_lgt_vs_ym_bridge_err < 1e-13, `${g.group}: lgt/ym bridge err ${g.max_lgt_vs_ym_bridge_err}`)
      assert(g.beta_bridge_err < 1e-12, `${g.group}: beta bridge err ${g.beta_bridge_err}`)
    }
    assert(p1.su2_periodic_d4_l2.lattice_sites === 8 && p1.su2_periodic_d4_l2.undirected_links === 96,
      'Periodic D_4 L=2 must have 8 sites and 96 undirected links')
    assert(p1.su3_24cell_shell.lattice_sites === 24 && p1.su3_24cell_shell.undirected_links === 96 && p1.su3_24cell_shell.triangles_checked === 96,
      '24-cell shell must have 24 vertices, 96 edges, 96 triangles')

    // Independent TS parity on SU(3) 24-cell shell
    const tsBridge = evaluateSu324CellBridgeTs()
    assertClose(p1.su3_24cell_shell.wilson_action_lgt_before, tsBridge.wilsonLgtBefore, 1e-11, 'SU(3) 24-cell Wilson LGT')
    assertClose(p1.su3_24cell_shell.wilson_action_ym_norm_before, tsBridge.wilsonYmBefore, 1e-11, 'SU(3) 24-cell Wilson YM')
    assert(tsBridge.maxHolonomyCovarianceErr < 1e-13, 'TS SU(3) holonomy covariance failed')

    // Independent TS parity on OS Gram & Borchers adapter
    const os = p1.os_borchers_adapter
    const tsOs = evaluateOsGramAdapterTs()
    assert(os.time_reflection_involution_err < 1e-15, 'Time reflection involution failed')
    assert(os.os_gram_hermitian_err < 1e-14 && os.os_gram_positive_semidefinite, 'OS Gram PSD failed')
    assert(os.borchers_gram_hermitian_err < 1e-14 && os.borchers_gram_positive_semidefinite, 'Borchers Gram PSD failed')
    assert(os.negative_control_violates_os && os.negative_control_min_eigenvalue < -0.05, 'OS negative control failed')
    assertClose(os.os_gram_max_eigenvalue, tsOs.maxEigenvalue, 1e-11, 'OS Gram max eigenvalue')
    assertClose(os.os_gram_min_eigenvalue, tsOs.minEigenvalue, 1e-11, 'OS Gram min eigenvalue')

    return `SU(2)/SU(3) cov <= ${p1.su3_periodic_d4_l2.max_holonomy_covariance_err.toExponential(2)}, OS lambda_min=${os.os_gram_min_eigenvalue.toExponential(2)}, Borchers dim=${os.borchers_gram_dim} PSD`
  })

  // Gate 3: Pillar 2 Knabe AKLT Unconditional Gap & Periodic Spin-1 Haldane (up to L=12) Parity
  await runGate('G03', 'Pillar 2 Knabe AKLT gap bootstrap and D=0 Haldane chain parity', () => {
    const p2 = payload.pillar2_knabe_aklt_haldane
    const tsProj = buildAkltProjectorTs()
    assert(p2.aklt_projector_idempotency_err < 1e-14 && tsProj.idempotencyErr < 1e-14, 'AKLT P^2=P failed')
    assert(p2.aklt_projector_hermiticity_err < 1e-14, 'AKLT P^T=P failed')
    assert(p2.aklt_projector_rank === 5 && tsProj.rank === 5, 'AKLT projector rank must be 5')

    assert(p2.knabe_first_positive_n_bonds === 3, `Expected first positive Knabe n=3, got ${p2.knabe_first_positive_n_bonds}`)
    const rowN2 = p2.knabe_open_chain_scan.find((r) => r.n_bonds === 2)!
    const rowN3 = p2.knabe_open_chain_scan.find((r) => r.n_bonds === 3)!
    const rowN4 = p2.knabe_open_chain_scan.find((r) => r.n_bonds === 4)!
    assert(!rowN2.exceeds_threshold && Math.abs(rowN2.open_chain_gap_delta_n - 0.5) < 1e-12,
      'n=2 AKLT must sit exactly on Delta_2 = 1/2 threshold (not strictly positive)')
    assert(rowN3.exceeds_threshold && rowN3.knabe_lower_bound > 0.17, 'n=3 Knabe bound must exceed 0.17')
    assert(p2.knabe_best_certified_thermo_lower_bound > 0.26, 'Best certified AKLT Knabe lower bound must exceed 0.26')

    for (const row of p2.knabe_open_chain_scan) {
      assert(row.zero_mode_count_sz0 === 2, `AKLT n=${row.n_bonds} must have 2 zero modes in S_z=0`)
      assert(row.lanczos_residual_norm < 1e-10, `AKLT n=${row.n_bonds} residual too high: ${row.lanczos_residual_norm}`)
      if (row.full_hilbert_crosscheck_err !== null) {
        assert(row.full_hilbert_crosscheck_err < 1e-12, `AKLT n=${row.n_bonds} full-Hilbert mismatch`)
      }
    }

    // Independent TS parity on AKLT n = 2, 3, 4
    for (const [rustRow, nBonds] of [[rowN2, 2], [rowN3, 3], [rowN4, 4]] as const) {
      const tsAklt = evaluateAkltOpenChainTs(nBonds)
      assertClose(rustRow.open_chain_gap_delta_n, tsAklt.deltaN, 1e-10, `AKLT Delta_${nBonds}`)
      assertClose(rustRow.knabe_lower_bound, tsAklt.knabeLowerBound, 1e-10, `AKLT Knabe LB_${nBonds}`)
    }

    // Periodic D=0 Haldane chain scan parity (smoke: L=4,6,8; full: L=4,6,8,10,12)
    const expectedL = ALLOW_SMOKE ? [4, 6, 8] : [4, 6, 8, 10, 12]
    assert(
      JSON.stringify(p2.haldane_spin1_periodic_scan.map((r) => r.l_sites)) === JSON.stringify(expectedL),
      `Expected Haldane L=${JSON.stringify(expectedL)}`,
    )
    for (const row of p2.haldane_spin1_periodic_scan) {
      assert(row.triplet_degeneracy_err < 1e-10, `Haldane L=${row.l_sites} triplet degeneracy mismatch`)
      assert(row.weinstein_residual_e0 < 1e-10 && row.weinstein_residual_e1 < 1e-10,
        `Haldane L=${row.l_sites} Weinstein residual exceeded 1e-10`)
      assert(row.haldane_gap > 0.40, `Haldane L=${row.l_sites} gap ${row.haldane_gap} <= 0.40`)
    }
    if (!ALLOW_SMOKE) {
      const rowL12 = p2.haldane_spin1_periodic_scan.find((r) => r.l_sites === 12)!
      assert(rowL12.sz0_dim === 73789, `Expected L=12 S_z=0 dim 73789, got ${rowL12.sz0_dim}`)
      assertClose(rowL12.haldane_gap, 0.48419647, 1e-6, 'L=12 Haldane gap benchmark')
    }

    // Independent TS parity on L = 4 and L = 6 Haldane & spin-1/2 control
    for (const l of [4, 6]) {
      const tsH = evaluatePeriodicSpin1HaldaneTs(l)
      const rH = p2.haldane_spin1_periodic_scan.find((r) => r.l_sites === l)!
      assertClose(rH.e0_singlet, tsH.e0, 1e-10, `Haldane L=${l} E0`)
      assertClose(rH.haldane_gap, tsH.gap, 1e-10, `Haldane L=${l} gap`)

      const tsHalf = evaluatePeriodicSpinHalfTs(l)
      const rHalf = p2.spin_half_gapless_control.find((r) => r.l_sites === l)!
      assertClose(rHalf.gap, tsHalf.gap, 1e-10, `Spin-1/2 L=${l} gap`)
    }
    assert(p2.spin_half_gap_monotone_decreasing, 'Spin-1/2 gapless control must decrease monotonically')

    return `AKLT Knabe n*=3 (best LB=${p2.knabe_best_certified_thermo_lower_bound.toFixed(6)}), Haldane L=${p2.haldane_max_l} gap=${p2.haldane_gap_at_max_l.toFixed(6)}`
  })

  // Gate 4: Pillar 3 Bare D_4 24-Cell Transverse 1-Form Hodge Spectrum & S^3 Polyakov 1-Loop Parity
  await runGate('G04', 'Pillar 3 S^3 Hagedorn root and 24-cell D_4 transverse 1-form Polyakov parity', () => {
    const p3 = payload.pillar3_bare_d4_polyakov_1loop
    const tsP3 = evaluatePolyakovAnd24CellHodgeTs()

    assertClose(p3.s3_x_hagedorn_analytic, 2 - Math.sqrt(3), 1e-14, 'S^3 x_H analytic')
    assert(p3.s3_x_hagedorn_err < 1e-14, `S^3 x_H bisection err ${p3.s3_x_hagedorn_err}`)
    assert(p3.s3_zv_at_xh_err < 1e-14 && tsP3.s3ZvAtXhErr < 1e-14, 'S^3 z_V(x_H)=1 failed')
    assert(p3.s3_series_vs_closed_form_max_err < 1e-12, 'S^3 mode-sum vs closed-form mismatch')

    assert(p3.d4_24cell_vertices === 24 && p3.d4_24cell_edges === 96 && p3.d4_24cell_triangles === 96,
      '24-cell complex counts mismatch')
    assert(p3.d4_d1_d0_exactness_err < 1e-14 && tsP3.d1d0ExactnessErr < 1e-14, 'd_1 d_0 = 0 exactness failed')
    assert(p3.d4_longitudinal_mode_count === 23 && p3.d4_transverse_mode_count === 73,
      'Expected 23 longitudinal + 73 transverse 1-form modes on 24-cell')
    assert(p3.d4_betti1_zero_verified, 'Expected b_1(24-cell) = 0')
    assert(p3.d4_transverse_spectrum[0]!.multiplicity === 6 && p3.d4_transverse_spectrum[1]!.multiplicity === 16,
      'Lowest 24-cell transverse vector degeneracies must match S^3 l=1 (6) and l=2 (16)')

    assertClose(p3.d4_x_hagedorn_bare, tsP3.d4XHagedornBare, 1e-11, 'D_4 bare x_H')
    assertClose(p3.d4_x_hagedorn_rescaled_to_s3_gap, tsP3.d4XHagedornRescaled, 1e-11, 'D_4 rescaled x_H')
    assert(p3.free_1loop_quartic_b === 0, 'Free 1-loop Polyakov quartic must be identically 0')
    assert(p3.two_loop_sign_contrast.length === 2, 'Expected 2 two-loop sign contrast branches')
    assert(
      p3.two_loop_sign_contrast[0]!.b_2loop_eff > 0 && p3.two_loop_sign_contrast[0]!.barrier_height === 0,
      'AMMPV weak-coupling branch must have b > 0 and zero barrier',
    )
    assert(
      p3.two_loop_sign_contrast[1]!.b_2loop_eff < 0 && p3.two_loop_sign_contrast[1]!.barrier_height > 0,
      'Attractive branch must have b < 0 and positive barrier',
    )

    return `S^3 x_H=${p3.s3_x_hagedorn_analytic.toFixed(6)}, 24-cell 73 trans modes (6+16+...), bare x_H=${p3.d4_x_hagedorn_bare.toFixed(6)} (rescaled=${p3.d4_x_hagedorn_rescaled_to_s3_gap.toFixed(6)})`
  })

  // Gate 5: Tier-C Candid Boundary Flags
  await runGate('G05', 'Tier-C candid boundary honesty flags', () => {
    const h = payload.tier_c_boundary
    assert(h.lgt_full_haar_measure_pi_proved === false, 'lgt_full_haar_measure_pi_proved must be false')
    assert(h.osreconstruction_schwartz_e0_prime_proved === false, 'osreconstruction_schwartz_e0_prime_proved must be false')
    assert(h.non_frustration_free_d0_haldane_gap_proved_analytically === false,
      'non_frustration_free_d0_haldane_gap_proved_analytically must be false')
    assert(h.bare_4d_d4_ym_2loop_quartic_sign_proved_from_diagrams === false,
      'bare_4d_d4_ym_2loop_quartic_sign_proved_from_diagrams must be false')
    assert(h.knabe_aklt_thermodynamic_gap_certified_unconditionally === true,
      'knabe_aklt_thermodynamic_gap_certified_unconditionally must be true')
    assert(h.free_1loop_polyakov_quartic_marginally_zero === true,
      'free_1loop_polyakov_quartic_marginally_zero must be true')
    return 'All 6 Tier-C boundary honesty flags strictly candid'
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'corrupt_gauge_transform_drop_dst_inverse_breaks_holonomy_covariance',
      description: 'Replacing g(dst)^dagger with g(dst) breaks triangular holonomy covariance and Wilson action invariance',
      run: () => {
        const mut = evaluateSu324CellBridgeTs({ dropDstInverse: true })
        assertMutantRejected(
          () => mut.maxHolonomyCovarianceErr < 1e-8 && mut.wilsonLgtInvarianceErr < 1e-8,
          'M01 gauge transformation requires g(dst)^(-1) on target vertex',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupt_lgt_vs_ym_normalization_factor_breaks_beta_bridge',
      description: 'Omitting factor n=3 in lgtCost = n * ymNormCost breaks exact SU(3) Wilson cost bridge',
      run: () => {
        const mut = evaluateSu324CellBridgeTs({ corruptNormFactorToOne: true })
        assertMutantRejected(
          () => mut.maxLgtVsYmBridgeErr < 1e-8 && mut.betaBridgeErr < 1e-8,
          'M02 exact lgtCost = n * ymNormCost bridge for SU(3)',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupt_os_kernel_negative_ghost_weight_violates_psd',
      description: 'Flipping spectral mode weights negative breaks OS Gram positive-semidefiniteness',
      run: () => {
        const mut = evaluateOsGramAdapterTs({ flipGhostModeSign: true })
        assertMutantRejected(
          () => mut.positiveSemidefinite && mut.minEigenvalue >= -1e-12,
          'M03 positive spectral weights required for OS reflection positivity',
        )
      },
    },
    {
      id: 'M04',
      name: 'corrupt_aklt_projector_drop_biquadratic_destroys_idempotency',
      description: 'Dropping (1/6)(S_1.S_2)^2 destroys P^2 = P projector idempotency and frustration-free zero modes',
      run: () => {
        const mut = evaluateAkltOpenChainTs(3, { dropBiquadraticTerm: true })
        assertMutantRejected(
          () => mut.idempotencyErr < 1e-10 && mut.zeroCountSz0 === 2,
          'M04 exact AKLT projector requires (1/6)(S_1.S_2)^2 biquadratic term',
        )
      },
    },
    {
      id: 'M05',
      name: 'knabe_n2_aklt_bound_is_zero_not_strictly_positive',
      description: 'At n=2 bonds AKLT has Delta_2 = 1/2 = 1/n so Knabe bound vanishes; n >= 3 is required',
      run: () => {
        const mut = evaluateAkltOpenChainTs(2)
        assertMutantRejected(
          () => mut.knabeLowerBound > 0.05,
          'M05 Knabe lower bound is strictly positive only for n >= 3 bonds',
        )
      },
    },
    {
      id: 'M06',
      name: 'spin_half_gapless_chain_fails_haldane_gap_plateau',
      description: 'Replacing spin-1 Haldane chain with spin-1/2 Heisenberg chain drops L=8 gap below 0.53 and fails spin-1 parity',
      run: () => {
        const spin1L6 = evaluatePeriodicSpin1HaldaneTs(6)
        const spinHalfL6 = evaluatePeriodicSpinHalfTs(6)
        const spinHalfL8 = evaluatePeriodicSpinHalfTs(8)
        assertMutantRejected(
          () => Math.abs(spinHalfL6.gap - spin1L6.gap) < 0.01 && spinHalfL8.gap > 0.55,
          'M06 spin-1 Haldane gap strictly separates from gapless spin-1/2 Heisenberg control',
        )
      },
    },
    {
      id: 'M07',
      name: 'corrupt_s3_zv_cubic_coeff_breaks_hagedorn_root_and_series',
      description: 'Changing 6x^2 - 2x^3 to 6x^2 - 3x^3 breaks z_V(2 - sqrt 3) = 1 and closed-form vs series parity',
      run: () => {
        const mut = evaluatePolyakovAnd24CellHodgeTs({ corruptS3CubicCoeff: true })
        assertMutantRejected(
          () => mut.s3ZvAtXhErr < 1e-9 && mut.s3SeriesDiffAtXh < 1e-9,
          'M07 exact S^3 vector partition function z_V(2 - sqrt 3) = 1',
        )
      },
    },
    {
      id: 'M08',
      name: 'corrupt_24cell_d1_triangle_orientation_breaks_exactness',
      description: 'Flipping the (i,k) boundary sign in 24-cell d_1 breaks d_1 d_0 = 0 exactness and transverse mode count',
      run: () => {
        const mut = evaluatePolyakovAnd24CellHodgeTs({ corruptD1OrientationSign: true })
        assertMutantRejected(
          () => mut.d1d0ExactnessErr < 1e-10 && mut.d4TransverseCount === 73,
          'M08 exact oriented 24-cell boundary operator requires d_1 d_0 = 0',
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

  // Gate 7: Repo hygiene leak scan, banned-word check & runtime/RSS budget
  await runGate('G07', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/UpstreamLGTOSAdaptersHaldaneAndPolyakov.lean',
      'code/compute/physics/upstream-lgt-os-haldane-polyakov-rust/Cargo.toml',
      'code/compute/physics/upstream-lgt-os-haldane-polyakov-rust/src/main.rs',
      'code/compute/physics/upstream-lgt-os-haldane-polyakov.ts',
      'test/verify/upstream-lgt-os-haldane-polyakov.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    const bannedWordRe = new RegExp('\\bc' + 'ore\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Forbidden word detected in ${rel}`)
      scanned += 1
    }
    const rustBudgetMs = ALLOW_SMOKE ? 15000 : 35000
    assert(
      payload.wall_ms <= rustBudgetMs,
      `Rust wall time ${payload.wall_ms.toFixed(1)} ms exceeded ${rustBudgetMs} ms budget`,
    )
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 10000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 10000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files leak-free, Rust=${payload.wall_ms.toFixed(1)} ms (<=${rustBudgetMs} ms), TS wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'upstream-lgt-os-haldane-polyakov',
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
    console.log(`\n=== upstream-lgt-os-haldane-polyakov (${payload.mode}) ===`)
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
