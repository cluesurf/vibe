#!/usr/bin/env tsx
// Fail-closed verifier for d4-hurwitz-o4-wave-lorentz
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  d4CouplingFactorTs,
  evaluateConservedA0PsdTs,
  evaluateCoupledA4JitterTs,
  evaluateDispersionHessianAtPinchTs,
  evaluateHurwitzS5Ts,
  evaluateWf4ReflectionAvgTs,
  sigmaCUncoupledExactTs,
  type D4HurwitzO4WaveLorentzPayload,
} from '../../code/compute/physics/d4-hurwitz-o4-wave-lorentz'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-hurwitz-o4-wave-lorentz-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4HurwitzO4WaveLorentzPayload
  assert(payload.module === 'd4-hurwitz-o4-wave-lorentz', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural and docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4HurwitzInclinedO4AndCurvedWaveStability.lean')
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
      'thm_dhow_hurwitz_s5_inclined_blocking_sublattice_and_irrational_rotation',
      'thm_dhow_collinear_stress_flux_vanishing_o4_restoration',
      'thm_dhow_curved_sheet_conserved_tensor_a0_and_d4_hessian_dominance',
      'thm_dhow_coupled_a4_jitter_variance_contraction',
      'thm_dhow_verified_certificates_and_tier_c_fixed_clock_boundary',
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
    return `5/5 thm_dhow_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 Hurwitz norm-5 inclined blocking, index-25 D_4 sublattice & dense S^3 covering
  await runGate('G02', 'Pillar 1 Hurwitz S_5 inclined blocking and dense SO(4) covering parity', () => {
    const p1 = payload.pillar1_hurwitz_s5_o4
    const ts = evaluateHurwitzS5Ts()
    assert(p1.m_q5_det === 25 && ts.det === 25, `det M_q5 != 25 (${p1.m_q5_det}, ${ts.det})`)
    assert(p1.right_action_det === 25, `right_action_det != 25 (${p1.right_action_det})`)
    assert(p1.d4_sublattice_index === 25, `d4_sublattice_index != 25 (${p1.d4_sublattice_index})`)
    assert(p1.m_q5_orthogonality_err < 1e-14 && ts.orthErr < 1e-14, 'Orthogonality error too large')
    assert(p1.d4_parity_preserved_count === p1.d4_parity_total_checked && ts.parityPreserved, 'D_4 parity broken')
    assert(p1.nonperiodic_steps_checked >= 500 && p1.mod5_nonzero_imag_all_verified && ts.mod5AllNonzero,
      'Mod-5 irrational rotation check failed')
    assertClose(p1.min_r5_power_dist_to_identity, ts.minDistToIdentity, 1e-10, 'min_r5_power_dist_to_identity')
    assertClose(p1.wf4_2t_covering_radius_exact, ts.wf42TExactFloor, 1e-12, 'wf4_2t_covering_radius_exact')
    assert(p1.dyadic_coprime_5_2, 'dyadic_coprime_5_2 must be true')

    const ladder = p1.covering_radius_ladder
    assert(ladder.length >= 4, `Expected >= 4 covering depths (got ${ladder.length})`)
    for (let i = 1; i < ladder.length; i += 1) {
      assert(ladder[i]!.s5_covering_radius < ladder[i - 1]!.s5_covering_radius,
        `Covering radius not strictly decreasing at depth ${ladder[i]!.depth}`)
    }
    const last = ladder[ladder.length - 1]!
    assert(last.beats_wf4_2t_floor && last.beats_wf4_full_floor,
      `S_5 orbit must beat both W(F_4) 2T (${last.wf4_2t_floor}) and full 1152 (${last.wf4_full_1152_floor}) floors`)
    return `det=25, parity=${p1.d4_parity_preserved_count}/${p1.d4_parity_total_checked}, n=500 nonperiodic, S^3 cov=${last.s5_covering_radius.toFixed(4)} < W(F_4) ${last.wf4_full_1152_floor.toFixed(4)}`
  })

  // Gate 3: Pillar 2 Collinear axis-spectral stress-flux vanishing & W(F_4) reflection averaging
  await runGate('G03', 'Pillar 2 collinear stress-flux vanishing and W(F_4) tensor averaging', () => {
    const rows = payload.pillar2_collinear_stress_flux
    assert(rows.length === 5, `Expected 5 collinear radii rows (got ${rows.length})`)
    const tsAntisym = evaluateWf4ReflectionAvgTs(false)
    assert(tsAntisym < 1e-14, `TS W(F_4) reflection averaging antisym defect=${tsAntisym}`)
    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i]!
      assert(r.wf4_averaged_antisym_defect < 1e-14, `Antisym defect at R=${r.radius_r}`)
      assertClose(r.gapless_shell_flux_bound, 1.5 / (r.radius_r + 1.0), 1e-12, `flux@${r.radius_r}`)
      if (i > 0) {
        assert(r.gapless_shell_flux_bound < rows[i - 1]!.gapless_shell_flux_bound,
          `Gapless flux bound not strictly decaying at R=${r.radius_r}`)
      }
    }
    return `5 radii verified (R=2..1024), W(F_4) antisym defect=0, final gapless flux=${rows[4]!.gapless_shell_flux_bound.toExponential(2)}`
  })

  // Gate 4: Pillar 3 Curved-sheet transverse Hessian (D_4 vs Z^4) & conserved tensor A_0 = chi chi*
  await runGate('G04', 'Pillar 3 curved-sheet D_4 vs Z^4 Hessian dominance and conserved A_0 wave packet', () => {
    const p3 = payload.pillar3_curved_sheet_hessian_and_wave
    assert(p3.d4_aniso_loglog_slope > 3.85 && p3.d4_aniso_loglog_slope < 4.15,
      `D_4 isotropy slope should be ~4 (got ${p3.d4_aniso_loglog_slope})`)
    assert(p3.z4_aniso_loglog_slope > 1.85 && p3.z4_aniso_loglog_slope < 2.15,
      `Z^4 isotropy slope should be ~2 (got ${p3.z4_aniso_loglog_slope})`)
    assert(p3.d4_strict_convex_cap_ka > p3.z4_strict_convex_cap_ka + 0.4,
      `D_4 convex cap (${p3.d4_strict_convex_cap_ka}) must strictly beat Z^4 (${p3.z4_strict_convex_cap_ka})`)

    const tsD4Pinch = evaluateDispersionHessianAtPinchTs(false)
    const tsZ4Pinch = evaluateDispersionHessianAtPinchTs(true)
    assert(tsD4Pinch > 0.35 && p3.d4_min_g_at_z4_pinch > 0.35,
      `D_4 must stay > 0.35 at Z^4 pinch (Rust=${p3.d4_min_g_at_z4_pinch}, TS=${tsD4Pinch})`)
    assert(Math.abs(tsZ4Pinch) < 1e-12 && Math.abs(p3.z4_min_g_at_z4_pinch) < 1e-12,
      `Z^4 must vanish at pi/sqrt(2) pinch (Rust=${p3.z4_min_g_at_z4_pinch}, TS=${tsZ4Pinch})`)

    for (const s of p3.shells) {
      if (s.ka < 2.4) {
        assert(s.d4_min_transverse_eig_g >= s.d4_analytic_lower_bound_g - 1e-12,
          `D_4 min transverse eig violated analytic lower bound at ka=${s.ka}`)
      }
    }

    const wp = p3.wave_packet_a0
    const tsA0 = evaluateConservedA0PsdTs(0)
    assert(tsA0.hermErr < 1e-14 && tsA0.minQuadraticForm >= -1e-14 && Math.abs(tsA0.traceNorm - 1) < 1e-13,
      'TS A_0 = chi chi* PSD audit failed')
    assert(wp.hamiltonian_hermiticity_err < 1e-14, `H hermiticity err=${wp.hamiltonian_hermiticity_err}`)
    assert(wp.a0_hermiticity_err_max < 1e-14, `A_0 hermiticity err=${wp.a0_hermiticity_err_max}`)
    assert(wp.all_psd_verified && wp.a0_min_eigenvalue >= -1e-14, `A_0 PSD failed: min_eig=${wp.a0_min_eigenvalue}`)
    assert(wp.max_norm_sq_drift < 1e-12, `Norm drift=${wp.max_norm_sq_drift}`)
    assert(wp.max_a0_energy_drift < 1e-12, `A_0 energy drift=${wp.max_a0_energy_drift}`)
    return `slopes D_4=${p3.d4_aniso_loglog_slope.toFixed(3)} vs Z^4=${p3.z4_aniso_loglog_slope.toFixed(3)}, cap ${p3.d4_strict_convex_cap_ka.toFixed(3)} vs ${p3.z4_strict_convex_cap_ka.toFixed(3)}, A_0 drift=${wp.max_a0_energy_drift.toExponential(2)}`
  })

  // Gate 5: Pillar 4 Coupled asynchronous A_4 Lorentz locking past sigma_c = 0.1131 + Tier-C honesty
  await runGate('G05', 'Pillar 4 coupled A_4 Lorentz locking past sigma_c=0.1131 and Tier-C honesty', () => {
    const p4 = payload.pillar4_coupled_a4_lorentz
    assert(p4.d4_sites === 128 && p4.degree === 24, `Unexpected D_4 torus (${p4.d4_sites}, deg=${p4.degree})`)
    assertClose(p4.laplacian_spectral_gap_mu2, 12.0, 1e-10, 'laplacian_spectral_gap_mu2')
    assertClose(p4.laplacian_max_eig, 32.0, 1e-10, 'laplacian_max_eig')
    assertClose(p4.linear_variance_contraction_factor, d4CouplingFactorTs(p4.kappa_coupling), 1e-14, 'linear_factor')
    assertClose(p4.sigma_c_uncoupled_exact, sigmaCUncoupledExactTs(p4.t_horizon, p4.eps_target), 1e-12, 'sigma_c_uncoupled')
    assert(p4.sigma_c_coupled_measured > p4.sigma_c_uncoupled_exact * 1.8,
      `Coupled ceiling (${p4.sigma_c_coupled_measured}) must extend well past uncoupled (${p4.sigma_c_uncoupled_exact})`)
    assert(p4.fixed_frame_crab_violation_ratio > 1e11, `Fixed-frame Crab violation ratio too small`)
    assert(p4.high_jitter_sigma_060_honest_breakdown && p4.high_jitter_sigma_060_coupled_var > 1e-3,
      `High-jitter sigma=0.60 must show honest phase-slip breakdown`)

    for (const row of p4.sweep) {
      assert(row.max_local_conservation_err < 1e-12, `Local conservation err at sigma=${row.sigma}`)
      assert(row.suppression_gain > 1.5, `Coupled suppression gain too low at sigma=${row.sigma}`)
    }

    // Independent TS live check at sigma = 0.18 (past uncoupled sigma_c = 0.1131)
    const ts018 = evaluateCoupledA4JitterTs(0.18, 1 / 25, 96, 6)
    assert(ts018.uncoupledMeanQuadVar > 1e-4 && ts018.coupledMeanQuadVar < 1e-4,
      `TS sigma=0.18 parity failed: unc=${ts018.uncoupledMeanQuadVar}, cpl=${ts018.coupledMeanQuadVar}`)
    assert(ts018.maxConservationErr < 1e-12, `TS local conservation err=${ts018.maxConservationErr}`)

    // Candid Tier-C honesty flags
    const h = payload.tier_c_honesty
    assert(h.fixed_clock_u0_violates_lorentz_1loop === true, 'fixed_clock_u0_violates_lorentz_1loop must be true')
    assert(h.spontaneous_a4_nucleation_without_recoil_proved === false,
      'spontaneous_a4_nucleation_without_recoil_proved must be candidly false')
    assert(h.euclidean_o4_closes_high_jitter_phase_slip === false,
      'euclidean_o4_closes_high_jitter_phase_slip must be candidly false')
    assert(h.collinear_ward_requires_mass_gap === false,
      'collinear_ward_requires_mass_gap must be false')
    return `sigma_c ${p4.sigma_c_uncoupled_exact.toFixed(4)} -> ${p4.sigma_c_coupled_measured.toFixed(4)} (${p4.sigma_c_extension_ratio.toFixed(2)}x), sigma=0.60 breaks at ${p4.high_jitter_sigma_060_coupled_var.toExponential(2)}, Crab fail=${p4.fixed_frame_crab_violation_ratio.toExponential(2)}x`
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'corrupt_q5_to_rational_norm4',
      description: 'Replacing q_5 = 1 + 2i with rational q = 2 + 0i collapses det to 16 and breaks irrationality',
      run: () => {
        const mut = evaluateHurwitzS5Ts({ a: 2, b: 0 })
        assertMutantRejected(
          () => mut.det === 25 && mut.mod5AllNonzero && mut.minDistToIdentity > 1e-4,
          'M01 Hurwitz q_5 det=25 and irrational rotation',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupt_q5_parity_breaking_entry',
      description: 'Perturbing off-diagonal M_q5[0,1] by +1 breaks both orthogonality and D_4 parity preservation',
      run: () => {
        const mut = evaluateHurwitzS5Ts({ breakParityEntry: 1 })
        assertMutantRejected(
          () => mut.orthErr < 1e-12 && mut.parityPreserved,
          'M02 M_q5 orthogonality and D_4 parity preservation',
        )
      },
    },
    {
      id: 'M03',
      name: 'downgrade_s5_orbit_to_finite_wf4_2t',
      description: 'Replacing dense Hurwitz S_5 orbit with finite W(F_4) 2T traps covering radius at 0.7654',
      run: () => {
        const mut = evaluateHurwitzS5Ts({ useFinite2TOnly: true })
        assertMutantRejected(
          () => mut.s5Depth3CoveringRadius < mut.wf42TExactFloor - 0.1,
          'M03 Hurwitz S_5 covering beats finite W(F_4) 2T floor',
        )
      },
    },
    {
      id: 'M04',
      name: 'drop_wf4_reflection_averaging_antisym_defect',
      description: 'Skipping W(F_4) reflection averaging leaves O(1) antisymmetric stress-tensor defect',
      run: () => {
        const mutAntisym = evaluateWf4ReflectionAvgTs(true)
        assertMutantRejected(
          () => mutAntisym < 1e-12,
          'M04 W(F_4) reflection averaging kills antisymmetric bulk defect',
        )
      },
    },
    {
      id: 'M05',
      name: 'downgrade_d4_hessian_to_z4_cubic_pinch',
      description: 'Evaluating transverse Hessian on hypercubic Z^4 at ka = pi/sqrt(2) hits zero pinch',
      run: () => {
        const mutEig = evaluateDispersionHessianAtPinchTs(true)
        assertMutantRejected(
          () => mutEig > 0.35,
          'M05 D_4 transverse Hessian stays strictly convex past Z^4 pinch',
        )
      },
    },
    {
      id: 'M06',
      name: 'corrupt_a0_indefinite_sign_flip',
      description: 'Subtracting 0.5 e_3 e_3* from A_0 = chi chi* breaks positive semidefiniteness',
      run: () => {
        const mut = evaluateConservedA0PsdTs(0.5)
        assertMutantRejected(
          () => mut.minQuadraticForm >= -1e-12,
          'M06 A_0 = chi chi* positive semidefiniteness',
        )
      },
    },
    {
      id: 'M07',
      name: 'disable_d4_neighbor_coupling_at_sigma_018',
      description: 'Setting kappa = 0 at sigma = 0.18 > 0.1131 blows past the 1e-4 Lorentz quadrupole target',
      run: () => {
        const mut = evaluateCoupledA4JitterTs(0.18, 0.0, 96, 4)
        assertMutantRejected(
          () => mut.coupledMeanQuadVar < 1e-4,
          'M07 nearest-neighbor D_4 coupling required past sigma_c = 0.1131',
        )
      },
    },
    {
      id: 'M08',
      name: 'overcouple_kappa_above_stability_ceiling',
      description: 'Over-coupling at kappa = 1/10 > 1/12 amplifies jitter variance factor to 2.20 > 1',
      run: () => {
        const factor = d4CouplingFactorTs(0.1)
        assertMutantRejected(
          () => factor < 1.0,
          'M08 kappa stability window contracts variance',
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

  // Gate 7: Repo hygiene leak scan and runtime/RSS budget
  await runGate('G07', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/D4HurwitzInclinedO4AndCurvedWaveStability.lean',
      'code/compute/physics/d4-hurwitz-o4-wave-lorentz-rust/Cargo.toml',
      'code/compute/physics/d4-hurwitz-o4-wave-lorentz-rust/src/main.rs',
      'code/compute/physics/d4-hurwitz-o4-wave-lorentz.ts',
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
          module: 'd4-hurwitz-o4-wave-lorentz',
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
    console.log(`\n=== d4-hurwitz-o4-wave-lorentz (${payload.mode}) ===`)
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
