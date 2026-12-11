#!/usr/bin/env tsx
// Fail-closed verifier for d4-hawking-page-modular-scaling
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluatePolyakovHawkingPageTs,
  evaluateRigiditySignBootstrapTs,
  evaluateSpin1ModularTs,
  overlapInducedGravityCountTs,
  sakharovSpinSumTs,
  type D4HawkingPageModularPayload,
} from '../../code/compute/physics/d4-hawking-page-modular-scaling'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-hawking-page-modular-scaling-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4HawkingPageModularPayload
  assert(
    payload.module === 'd4-hawking-page-modular-scaling',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4HawkingPagePLRigidityAndModularScaling.lean')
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
      'thm_dhpm_polyakov_quartic_sign_hawking_page_trichotomy',
      'thm_dhpm_4d_pl_diff_rigidity_and_yamabe_sign_boundary',
      'thm_dhpm_induced_gravity_regulator_sign_map',
      'thm_dhpm_spinless_modular_bootstrap_ceiling',
      'thm_dhpm_verified_certificates_and_tier_c_gravity_boundary',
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
    return `5/5 thm_dhpm_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 Dual-Method Polyakov-Loop Quartic Sign & Hawking-Page Three-Saddle Parity
  await runGate('G02', 'Pillar 1 dual-method 24-port D_4 Polyakov-loop Hawking-Page parity', () => {
    const p1 = payload.pillar1_polyakov_hawking_page
    const ts = evaluatePolyakovHawkingPageTs()
    assert(
      JSON.stringify(p1.d4_first_six_shell_multiplicities) === JSON.stringify([24, 24, 96, 24, 144, 96]),
      `Unexpected D_4 shells: ${JSON.stringify(p1.d4_first_six_shell_multiplicities)}`,
    )
    assert(p1.x_c_strictly_below_x_hagedorn, 'x_c must be strictly below x_H')
    assert(p1.b_analytic_at_xc < 0, `Expected b < 0 on Hawking-Page branch, got ${p1.b_analytic_at_xc}`)
    assert(p1.b_dual_method_diff < 1e-11, `b dual-method diff too large: ${p1.b_dual_method_diff}`)
    assert(
      p1.v_max_grid_dual_method_diff < 1e-11,
      `V grid dual-method diff too large: ${p1.v_max_grid_dual_method_diff}`,
    )
    assert(p1.barrier_height_diff < 1e-11, `Barrier dual-method diff too large: ${p1.barrier_height_diff}`)
    assert(p1.r_small_diff < 1e-7 && p1.r_large_diff < 1e-7, 'Numerical saddle accuracy exceeded 1e-7')
    assert(
      p1.v_second_deriv_at_zero > 0 && p1.v_second_deriv_at_r_small < 0 && p1.v_second_deriv_at_r_large > 0,
      'Three-saddle curvature trichotomy (+, -, +) violated',
    )
    assert(p1.repulsive_control_b > 0 && p1.repulsive_control_zero_barrier, 'Repulsive control failed')

    // Independent TS parity checks
    assertClose(p1.x_hagedorn, ts.xHagedorn, 1e-12, 'x_hagedorn')
    assertClose(p1.x_hawking_page_critical, ts.xCritical, 1e-12, 'x_c')
    assertClose(p1.b_analytic_at_xc, ts.bAnalytic, 1e-12, 'b_analytic')
    assertClose(p1.b_numerical_fd_at_xc, ts.bNumericalFd, 1e-11, 'b_numerical_fd')
    assertClose(p1.barrier_height_analytic, ts.barrierAnalytic, 1e-13, 'barrier_analytic')
    assertClose(p1.r_small_analytic, ts.rSmallAnalytic, 1e-12, 'r_small')
    assertClose(p1.r_large_analytic, ts.rLargeAnalytic, 1e-12, 'r_large')

    // First-order discontinuous jump in temperature scan
    const beforeXc = p1.temperature_scan[2]!
    const afterXc = p1.temperature_scan[3]!
    assert(
      beforeXc.r_global_min_hawking_page === 0 && afterXc.r_global_min_hawking_page > 0.5,
      'Missing discontinuous first-order jump across x_c',
    )
    assert(
      p1.temperature_scan.every((row) => row.r_global_min_repulsive_control === 0),
      'Repulsive b > 0 control must stay at r = 0 for all a > 0',
    )
    return `b=${p1.b_analytic_at_xc.toFixed(6)} (dual diff ${p1.b_dual_method_diff.toExponential(2)}), barrier=${p1.barrier_height_analytic.toFixed(6)}, r_small=${p1.r_small_analytic.toFixed(4)} < r_large=${p1.r_large_analytic.toFixed(4)}`
  })

  // Gate 3: Pillar 2 4D PL=DIFF Yamabe, Sakharov / D_4 Overlap Sign Map, & Spinless Bootstrap Lambda_V
  await runGate('G03', 'Pillar 2 Yamabe sign boundary, induced-gravity sign map, and Lambda_V ceiling', () => {
    const p2 = payload.pillar2_rigidity_sign_bootstrap
    const ts = evaluateRigiditySignBootstrapTs()
    assertClose(p2.yamabe_s4_exact, ts.yamabeS4Exact, 1e-12, 'yamabe_s4_exact')
    assert(p2.yamabe_s4_identity_err < 1e-13, `Yamabe S^4 identity err: ${p2.yamabe_s4_identity_err}`)
    assert(p2.hyperbolic_h4_scalar_curvature === -12 && p2.lichnerowicz_s4_gap_quarter_r === 3 && p2.negative_yamabe_obstructs_psc,
      'Curvature/Lichnerowicz/Yamabe sign flags mismatch')

    // Sakharov xi_H scan parity
    assert(p2.sakharov_xi_scan.length === 6, 'Expected 6 Sakharov xi_H points')
    for (const row of p2.sakharov_xi_scan) {
      assertClose(row.w_spin_sm_45, sakharovSpinSumTs(4, 45, 12, row.xi_higgs), 1e-12, `sak45@${row.xi_higgs}`)
      assertClose(row.w_spin_sm_48, sakharovSpinSumTs(4, 48, 12, row.xi_higgs), 1e-12, `sak48@${row.xi_higgs}`)
    }
    assert(p2.sakharov_xi_scan[0]!.w_spin_sm_45 === 1 && p2.sakharov_xi_scan[0]!.w_spin_sm_48 === 4,
      'Minimal xi=0 Sakharov values must be (+1, +4)')
    const conf = p2.sakharov_xi_scan.find((r) => Math.abs(r.xi_higgs - 1 / 6) < 1e-12)!
    assertClose(conf.w_spin_sm_45, -3, 1e-12, 'conformal SM-45')
    assertClose(conf.w_spin_sm_48, 0, 1e-12, 'conformal SM-48')

    // D_4 overlap regulator sign map parity
    assert(p2.d4_overlap_regulator_sign_map.length === 4, 'Expected 4 D_4 overlap regulator rows')
    for (const row of p2.d4_overlap_regulator_sign_map) {
      assertClose(
        row.n_eff_sm_45,
        overlapInducedGravityCountTs(4, 45, 12, row.w_scalar, row.w_weyl, row.w_vector),
        1e-12,
        `overlap45@${row.label}`,
      )
      assertClose(
        row.n_eff_sm_48,
        overlapInducedGravityCountTs(4, 48, 12, row.w_scalar, row.w_weyl, row.w_vector),
        1e-12,
        `overlap48@${row.label}`,
      )
    }

    // Spinless modular bootstrap Lambda_V
    assert(p2.arcsinh_1_dual_method_diff < 1e-14, 'arcsinh(1) log vs quadrature mismatch')
    assert(p2.lambda_v_dual_method_diff < 1e-13, 'Lambda_V dual-method mismatch')
    assertClose(p2.lambda_v_exact, ts.lambdaVExact, 1e-12, 'lambda_v_exact')
    assert(p2.lambda_v_exact > 9.12 && p2.lambda_v_exact < 9.13, `Lambda_V out of (9.12, 9.13): ${p2.lambda_v_exact}`)
    assert(p2.exceeds_pure_gravity_threshold_by_gt_31_pct && p2.gap_excess_over_c_over_12 > 0.314,
      'Spinless bootstrap excess must exceed 31.4%')
    return `Y(S^4)=${p2.yamabe_s4_exact.toFixed(4)}, Sakharov (+1,+4)->(-3,0), Lambda_V=${p2.lambda_v_exact.toFixed(6)} (+${p2.gap_excess_percent.toFixed(2)}% over c/12)`
  })

  // Gate 4: Pillar 3 Live Gapped vs Gapless vs Haar Qutrit Modular Locality Scaling
  await runGate('G04', 'Pillar 3 gapped vs gapless vs Haar qutrit modular locality scaling (N=4..10)', () => {
    const p3 = payload.pillar3_qutrit_modular_locality
    assert(
      p3.gell_mann_vs_mobius_max_err < 1e-10,
      `Gell-Mann vs Mobius cross-check error too large: ${p3.gell_mann_vs_mobius_max_err}`,
    )
    const expectedSizes = ALLOW_SMOKE ? [4, 6, 8] : [4, 6, 8, 10]
    assert(
      JSON.stringify(p3.gapped_chain_size_scaling.map((r) => r.n_sites)) === JSON.stringify(expectedSizes),
      `Expected sizes ${JSON.stringify(expectedSizes)}`,
    )
    assert(p3.gapped_l6_local_exceeds_90_pct, 'Gapped N=6 must have > 90% 1+2-body modular weight')
    assert(p3.haar_l6_nonlocal_exceeds_65_pct, 'Haar N=6 must have > 65% >=3-body nonlocal modular weight')
    assert(p3.gapped_vs_haar_separation_l6 > 0.70, `Expected > 0.70 separation at N=6, got ${p3.gapped_vs_haar_separation_l6}`)

    // Verify every gapped chain size stays > 90% 1+2-body local, while Haar >=3-body grows > 93% at N=8
    for (const row of p3.gapped_chain_size_scaling) {
      assert(row.spectral_gap_e1_minus_e0 !== null && row.spectral_gap_e1_minus_e0 > 1.5,
        `Gapped chain ${row.label} missing strong spectral gap`)
      assert(row.weight_1plus2_local_frac > 0.90,
        `Gapped chain ${row.label} local weight ${row.weight_1plus2_local_frac} <= 0.90`)
    }
    const haarN8 = p3.haar_random_negative_control.find((r) => r.n_sites === 8)!
    assert(haarN8.weight_ge3_nonlocal_frac > 0.92, `Haar N=8 nonlocal weight ${haarN8.weight_ge3_nonlocal_frac} <= 0.92`)

    // Independent pure-TS Lanczos + Jacobi + Mobius parity check on N = 4 and N = 6 gapped spin-1 chain!
    const tsN4 = evaluateSpin1ModularTs({ l: 4, jHeis: 0.5, bBiquad: 0.0, deltaAniso: 2.5, hX: 0.35 })
    const rustN4 = p3.gapped_chain_size_scaling.find((r) => r.n_sites === 4)!
    assertClose(rustN4.spectral_gap_e1_minus_e0!, tsN4.gap!, 1e-9, 'N=4 gapped gap')
    assertClose(rustN4.entanglement_entropy_sa, tsN4.entropy, 1e-9, 'N=4 gapped S_A')
    assertClose(rustN4.weight_1body_frac, tsN4.weight1Frac, 1e-9, 'N=4 gapped 1-body')

    const tsN6 = evaluateSpin1ModularTs({ l: 6, jHeis: 0.5, bBiquad: 0.0, deltaAniso: 2.5, hX: 0.35 })
    const rustN6 = p3.gapped_chain_size_scaling.find((r) => r.n_sites === 6)!
    assertClose(rustN6.spectral_gap_e1_minus_e0!, tsN6.gap!, 1e-8, 'N=6 gapped gap')
    assertClose(rustN6.entanglement_entropy_sa, tsN6.entropy, 1e-8, 'N=6 gapped S_A')
    assertClose(rustN6.weight_1plus2_local_frac, tsN6.weight1Plus2Frac, 1e-8, 'N=6 gapped 1+2-body')
    assertClose(rustN6.weight_ge3_nonlocal_frac, tsN6.weightGe3Frac, 1e-8, 'N=6 gapped 3-body')

    // Gap scan monotonicity of gap and 1-body locality from Delta=0.0 to Delta=4.0
    const scan = p3.l6_gap_scan
    assert(scan.length >= 4, 'Expected >= 4 gap scan points')
    for (let i = 1; i < scan.length; i += 1) {
      assert(scan[i]!.spectral_gap_e1_minus_e0! > scan[i - 1]!.spectral_gap_e1_minus_e0!,
        'Spectral gap must increase monotonically with Delta')
      assert(scan[i]!.weight_1body_frac > scan[i - 1]!.weight_1body_frac,
        '1-body modular weight must increase monotonically with Delta')
    }
    return `N=${expectedSizes.join(',')}: Gell-Mann vs Mobius <= ${p3.gell_mann_vs_mobius_max_err.toExponential(2)}, gapped N=6 local=${(rustN6.weight_1plus2_local_frac * 100).toFixed(2)}% vs Haar nonlocal=${(p3.haar_random_negative_control[1]!.weight_ge3_nonlocal_frac * 100).toFixed(2)}%`
  })

  // Gate 5: Tier C Gravity Boundary Candid Honesty Flags
  await runGate('G05', 'Tier C gravity boundary candid honesty flags', () => {
    const h = payload.tier_c_gravity_boundary
    assert(h.full_4d_nonlinear_quantum_gravity_proved === false, 'full_4d_nonlinear_quantum_gravity_proved must be false')
    assert(h.dynamical_diff_m_from_bare_qca_proved === false, 'dynamical_diff_m_from_bare_qca_proved must be false')
    assert(h.exotic_4d_sphere_existence_resolved === false, 'exotic_4d_sphere_existence_resolved must be false')
    assert(h.spinless_bootstrap_derives_c_over_12 === false, 'spinless_bootstrap_derives_c_over_12 must be false')
    assert(h.uv_regulator_sign_sensitivity_present === true, 'uv_regulator_sign_sensitivity_present must be true')
    return 'All 5 Tier C gravity-boundary honesty flags strictly candid'
  })

  // Gate 6: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'skip_u2_gaussian_elimination_destroys_b_neg_and_dual_parity',
      description: 'Omitting the -gamma^2/alpha_2 u_2 shift keeps b = b_0 > 0 and breaks analytic-vs-numerical dual parity',
      run: () => {
        const mut = evaluatePolyakovHawkingPageTs({ skipGaussianU2Shift: true })
        assertMutantRejected(
          () => mut.bAnalytic < 0 && mut.bDualDiff < 1e-8,
          'M01 u_2 Gaussian elimination produces b < 0 matching numerical u_2 minimization',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupt_barrier_denominator_108_fails_numerical_saddle_height',
      description: 'Using factor 1/108 instead of exact 1/54 in (-b)^3/(54 c^2) fails live numerical saddle height parity',
      run: () => {
        const mut = evaluatePolyakovHawkingPageTs({ corruptBarrierDenominator108: true })
        assertMutantRejected(
          () => mut.barrierDiff < 1e-6,
          'M02 exact Hawking-Page barrier height (-b)^3 / (54 c^2)',
        )
      },
    },
    {
      id: 'M03',
      name: 'repulsive_positive_b_control_has_no_hawking_page_jump',
      description: 'Setting weak coupling gamma=0.10, b0=0.60 yields b > 0 with zero interior barrier and no Hawking-Page transition',
      run: () => {
        const mut = evaluatePolyakovHawkingPageTs({ b0: 0.6, gamma: 0.1, c: 1.0 })
        assertMutantRejected(
          () => mut.bAnalytic < 0 && mut.barrierAnalytic > 0,
          'M03 negative quartic b < 0 required for Hawking-Page three-saddle barrier',
        )
      },
    },
    {
      id: 'M04',
      name: 'zero_vector_weight_breaks_sakharov_sign_flip',
      description: 'Dropping the -4 N_V gauge-boson contribution breaks the Sakharov conformal-Higgs sign flip on SM-45/SM-48',
      run: () => {
        const mut = evaluateRigiditySignBootstrapTs({ corruptVectorWeightToZero: true })
        assertMutantRejected(
          () => mut.wSm45Conf < 0 && Math.abs(mut.wSm48Conf) < 1e-12,
          'M04 Sakharov gauge-vector contribution -4 N_V drives conformal sign flip',
        )
      },
    },
    {
      id: 'M05',
      name: 'corrupt_arcsinh_scale_breaks_lambda_v_dual_method_parity',
      description: 'Perturbing arcsinh(1) by 3% breaks log-vs-Gauss-Legendre parity on Lambda_V',
      run: () => {
        const mut = evaluateRigiditySignBootstrapTs({ corruptArcsinhMultiplier: 1.03 })
        assertMutantRejected(
          () => Math.abs(mut.lambdaVExact - mut.lambdaVQuad) < 1e-8,
          'M05 dual-method Lambda_V parity (< 1e-8)',
        )
      },
    },
    {
      id: 'M06',
      name: 'wrong_yamabe_s4_breaks_vol_curvature_identity',
      description: 'Corrupting Y(S^4) to 50.0 violates exact identity 12 * sqrt(8 pi^2 / 3) = 8 sqrt(6) pi',
      run: () => {
        const mut = evaluateRigiditySignBootstrapTs({ overrideYamabeS4: 50.0 })
        assertMutantRejected(
          () => Math.abs(mut.yamabeS4Exact - mut.yamabeS4FromVol) < 1e-8,
          'M06 exact Y(S^4) = 8 sqrt(6) pi identity',
        )
      },
    },
    {
      id: 'M07',
      name: 'haar_random_state_destroys_gapped_modular_locality',
      description: 'Replacing the gapped N=6 spin-1 ground state with a Haar-random state drops 1+2-body local weight below 40%',
      run: () => {
        const mut = evaluateSpin1ModularTs({
          l: 6,
          jHeis: 0.5,
          bBiquad: 0.0,
          deltaAniso: 2.5,
          hX: 0.35,
          useHaarRandomState: true,
        })
        assertMutantRejected(
          () => mut.weight1Plus2Frac > 0.90,
          'M07 gapped spin-1 modular locality (> 90% 1+2-body)',
        )
      },
    },
    {
      id: 'M08',
      name: 'corrupt_mobius_inclusion_exclusion_sign_breaks_probability_partition',
      description: 'Dropping alternating (-1)^{|S|-|T|} signs in Mobius body decomposition corrupts 1-body vs 3-body weights',
      run: () => {
        const clean = evaluateSpin1ModularTs({ l: 6, jHeis: 0.5, bBiquad: 0.0, deltaAniso: 2.5, hX: 0.35 })
        const mut = evaluateSpin1ModularTs({
          l: 6,
          jHeis: 0.5,
          bBiquad: 0.0,
          deltaAniso: 2.5,
          hX: 0.35,
          corruptMobiusSign: true,
        })
        assertMutantRejected(
          () => Math.abs(mut.weight1Plus2Frac - clean.weight1Plus2Frac) < 0.05,
          'M08 exact Mobius inclusion-exclusion alternating signs',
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
      'code/proof/Vibe/D4HawkingPagePLRigidityAndModularScaling.lean',
      'code/compute/physics/d4-hawking-page-modular-scaling-rust/Cargo.toml',
      'code/compute/physics/d4-hawking-page-modular-scaling-rust/src/main.rs',
      'code/compute/physics/d4-hawking-page-modular-scaling.ts',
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
          module: 'd4-hawking-page-modular-scaling',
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
    console.log(`\n=== d4-hawking-page-modular-scaling (${payload.mode}) ===`)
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
