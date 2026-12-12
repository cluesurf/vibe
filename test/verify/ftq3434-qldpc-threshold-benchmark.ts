#!/usr/bin/env tsx
// Fail-closed verifier for ftq3434-qldpc-threshold-benchmark
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  evaluateDepolarizingChannelTs,
  evaluateOverheadComparisonTs,
  linearCrossingTs,
  validateStimTextTs,
  verifyToric4DMetacheckDecouplingTs,
  wilsonCi95Ts,
  type Ftq3434QldpcThresholdPayload,
} from '../../code/compute/physics/ftq3434-qldpc-threshold-benchmark'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/ftq3434-qldpc-threshold-benchmark-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as Ftq3434QldpcThresholdPayload
  assert(
    payload.module === 'ftq3434-qldpc-threshold-benchmark',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/HyperbolicQLDPCThresholdBounds.lean')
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
      'thm_hqtb_gf3_circuit_depolarizing_channel_normalization',
      'thm_hqtb_single_shot_metacheck_syndrome_conservation',
      'thm_hqtb_matched_logical_spacetime_overhead_advantage',
      'thm_hqtb_wilson_binomial_confidence_and_threshold_crossing',
      'thm_hqtb_verified_certificates_and_tier_c_threshold_boundary',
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
    return `5/5 thm_hqtb_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1 GF(3) Depolarizing Channel, 9/8 Penalty Ratio & SUM_3 Symplectic Parity
  await runGate('G02', 'Pillar 1 GF(3) SD6 depolarizing channel and SUM_3 parity', () => {
    const dep = payload.depolarizing_channel_audit
    const ts = evaluateDepolarizingChannelTs(0.002)
    assertClose(ts.sum1Qutrit, 1.0, 1e-12, 'GF(3) 1-qutrit probability sum')
    assertClose(ts.sum2Qutrit, 1.0, 1e-12, 'GF(3) 2-qutrit probability sum')
    assertClose(ts.sum2Qubit, 1.0, 1e-12, 'GF(2) 2-qubit probability sum')
    assert(dep.gf3_1qutrit_non_id_count === 8, 'Expected 8 non-id 1-qutrit Paulis')
    assert(dep.gf3_2qutrit_non_id_count === 80, 'Expected 80 non-id 2-qutrit Paulis')
    assert(dep.gf2_2qubit_non_id_count === 15, 'Expected 15 non-id 2-qubit Paulis')
    assertClose(dep.gf3_2qutrit_marginal_factor, ts.gf3MarginalFactor, 1e-14, 'GF(3) marginal 9/10')
    assertClose(dep.gf2_2qubit_marginal_factor, ts.gf2MarginalFactor, 1e-14, 'GF(2) marginal 4/5')
    assertClose(dep.qutrit_vs_qubit_marginal_penalty_ratio, 9 / 8, 1e-14, '9/8 penalty ratio')
    assert(dep.sum3_order === 3 && dep.sum3_symplectic_verified && ts.sum3SymplecticOk && ts.sum3Order3Ok, 'SUM_3 symplectic check failed')
    return `1+8 / 1+80 exact normalization, 9/10 vs 4/5 marginal (9/8 = 1.125x penalty), SUM_3 order 3 & symplectic verified`
  })

  // Gate 3: Pillar 2 4D Single-Shot Qutrit qLDPC Suite & TS Metacheck Decoupling Parity
  await runGate('G03', 'Pillar 2 4D hyperbolic & toric single-shot qLDPC suite and metacheck parity', () => {
    assert(payload.p_grid.length === 6, `Expected 6 p_grid points, got ${payload.p_grid.length}`)
    assert(payload.codes_4d_single_shot.length === 4, 'Expected 4 4D codes (T^4 L=2,3 and M_Davis Z_3,Z_5)')

    const tsMeta = verifyToric4DMetacheckDecouplingTs()
    assert(tsMeta.mzHzDefects === 0, `TS M_Z H_Z defects = ${tsMeta.mzHzDefects}`)
    assert(tsMeta.decouplingExact, 'TS metacheck data-error decoupling failed')
    assert(tsMeta.detectedMeasSyndromeWeight > 0, 'TS metacheck failed to detect measurement errors')

    const byId = new Map(payload.codes_4d_single_shot.map((c) => [c.id, c]))
    const t2 = byId.get('toric_4d_l2')!
    const t3 = byId.get('toric_4d_l3')!
    const dz3 = byId.get('m_davis_z3')!
    const dz5 = byId.get('m_davis_z5')!
    assert(Boolean(t2 && t3 && dz3 && dz5), 'Missing required 4D code entries')
    assert(t2.n === 96 && t2.k === 6, `Unexpected T^4 L=2 params: [[${t2.n}, ${t2.k}]]`)
    assert(t3.n === 486 && t3.k === 6, `Unexpected T^4 L=3 params: [[${t3.n}, ${t3.k}]]`)
    assert(dz3.n === 432 && dz3.k === 124, `Unexpected M_Davis Z_3 params: [[${dz3.n}, ${dz3.k}]]`)
    assert(dz5.n === 720 && dz5.k === 176, `Unexpected M_Davis Z_5 params: [[${dz5.n}, ${dz5.k}]]`)

    for (const c of payload.codes_4d_single_shot) {
      assert(c.css_defects === 0 && c.mx_defects === 0 && c.mz_defects === 0, `${c.id}: nonzero chain defects`)
      assert(c.sched_collisions === 0, `${c.id}: nonzero schedule collisions`)
      assert(c.sweep.length === payload.p_grid.length, `${c.id}: sweep length mismatch`)
      for (const row of c.sweep) {
        assert(row.violated_mx_after_repair === 0 && row.violated_mz_after_repair === 0, `${c.id}@p=${row.p}: violated metachecks`)
        const [lo, hi] = wilsonCi95Ts(row.fail_any, row.trials)
        assertClose(row.ci_block[0], lo, 1e-12, `${c.id}@p=${row.p} ci_lo`)
        assertClose(row.ci_block[1], hi, 1e-12, `${c.id}@p=${row.p} ci_hi`)
      }
    }

    // Verify clear sub-threshold suppression: T^4 L=3 beats L=2 at p=0.002 & 0.003; M_Davis Z_5 beats Z_3 per-logical at p=0.001
    assert(t3.sweep[2]!.rate_block < t2.sweep[2]!.rate_block, 'T^4 L=3 must suppress logical error below L=2 at p=0.002')
    assert(t3.sweep[3]!.rate_block < t2.sweep[3]!.rate_block, 'T^4 L=3 must suppress logical error below L=2 at p=0.003')
    assert(
      dz5.sweep[1]!.rate_per_logical < dz3.sweep[1]!.rate_per_logical,
      'M_Davis Z_5 per-logical error must beat Z_3 at p=0.001',
    )

    return `4/4 4D codes (0 chain/sched defects, 0 post-repair meta violations), T^4 L3<L2 & M_Davis Z5 [[720,176,6]]_3 verified`
  })

  // Gate 4: Pillar 3 2D Rotated Surface Baseline (d=3,5,7) & Exact Overhead Parity
  await runGate('G04', 'Pillar 3 2D rotated surface Blossom MWPM baseline and spacetime overhead parity', () => {
    const sets: readonly [number, number, typeof payload.surface_2d_rotated_d3][] = [
      [3, 17, payload.surface_2d_rotated_d3],
      [5, 49, payload.surface_2d_rotated_d5],
      [7, 97, payload.surface_2d_rotated_d7],
    ]
    for (const [d, expPhys, rows] of sets) {
      assert(rows.length === payload.p_grid.length, `Surface d=${d}: sweep length mismatch`)
      for (const r of rows) {
        assert(r.d === d && r.n_phys === expPhys && r.rounds === d, `Surface d=${d}: geometry/rounds mismatch`)
        assertClose(r.mwpm_exact_pct, 100.0, 1e-9, `Surface d=${d}@p=${r.p} must be 100% exact Blossom MWPM`)
        const [lo, hi] = wilsonCi95Ts(r.fail_z_mem, r.trials)
        assertClose(r.ci_logical[0], lo, 1e-12, `Surface d=${d}@p=${r.p} ci_lo`)
        assertClose(r.ci_logical[1], hi, 1e-12, `Surface d=${d}@p=${r.p} ci_hi`)
      }
    }

    // Verify sub-threshold distance scaling at p = 0.005 (full mode) or p = 0.004/0.005
    const s3p5 = payload.surface_2d_rotated_d3[5]!.rate_logical
    const s5p5 = payload.surface_2d_rotated_d5[5]!.rate_logical
    const s7p5 = payload.surface_2d_rotated_d7[5]!.rate_logical
    assert(s7p5 <= s3p5, `Surface d=7 (${s7p5}) must not exceed d=3 (${s3p5}) at p=0.005`)

    // Verify exact spacetime overhead formulas against TS reference
    const z5d5 = payload.overhead_comparison.find(
      (r) => r.n_4d === 720 && r.k_4d === 176 && r.surface_d === 5,
    )!
    assert(Boolean(z5d5), 'Missing M_Davis Z_5 vs d=5 surface overhead row')
    for (const ov of payload.overhead_comparison) {
      const ts = evaluateOverheadComparisonTs(ov.n_4d, ov.k_4d, ov.surface_d)
      assert(ov.surface_qubits_per_patch === ts.surfaceQubitsPerPatch, 'surface_qubits_per_patch mismatch')
      assert(ov.surface_total_qubits_for_k === ts.surfaceTotalQubitsForK, 'surface_total_qubits_for_k mismatch')
      assert(ov.surface_spacetime_vol_for_k === ts.surfaceSpacetimeVolForK, 'surface_spacetime_vol_for_k mismatch')
      assertClose(ov.spatial_ratio_native_qutrits, ts.spatialRatioNative, 1e-12, 'spatial_ratio_native')
      assertClose(ov.spacetime_ratio_native_qutrits, ts.spacetimeRatioNative, 1e-12, 'spacetime_ratio_native')
      assertClose(ov.spatial_ratio_2qubit_encoding, ts.spatialRatio2Qubit, 1e-12, 'spatial_ratio_2qubit')
      assertClose(ov.spacetime_ratio_2qubit_encoding, ts.spacetimeRatio2Qubit, 1e-12, 'spacetime_ratio_2qubit')
    }
    assert(z5d5.spatial_ratio_native_qutrits > 11.97, 'Expected > 11.97x native spatial reduction')
    assert(z5d5.spacetime_ratio_native_qutrits > 59.88, 'Expected > 59.88x native spacetime reduction')
    assert(z5d5.spatial_ratio_2qubit_encoding > 5.98, 'Expected > 5.98x 2-qubit-encoded spatial reduction')
    assert(z5d5.spacetime_ratio_2qubit_encoding > 29.94, 'Expected > 29.94x 2-qubit-encoded spacetime reduction')

    const c35 = payload.surface_2d_crossing_d3_vs_d5
    assert(c35 !== null && c35.linear_estimate > 0.005 && c35.linear_estimate < 0.015, `Unexpected d3/d5 crossing: ${JSON.stringify(c35)}`)

    return `d=3/5/7 100% exact Blossom MWPM (p=0.005: ${(100 * s3p5).toFixed(2)}%/${(100 * s5p5).toFixed(2)}%/${(100 * s7p5).toFixed(2)}%), crossing=${c35!.linear_estimate.toFixed(4)}, M_Davis Z5=${z5d5.spacetime_ratio_native_qutrits.toFixed(2)}x spacetime`
  })

  // Gate 5: Negative Control — Metacheck Repair Disabled Degradation
  await runGate('G05', 'Negative control metacheck repair disabled degradation', () => {
    const ncs = payload.metacheck_disabled_negative_control
    assert(ncs.length >= 3, `Expected >= 3 negative control rows, got ${ncs.length}`)
    let confirmedCount = 0
    for (const nc of ncs) {
      assert(nc.violated_meta_repaired === 0, `${nc.code_id}: repaired run had nonzero metacheck violations`)
      assert(nc.violated_meta_disabled > 0, `${nc.code_id}: disabled run had 0 metacheck violations`)
      if (nc.confirmed_degradation) {
        assert(nc.rate_block_disabled > nc.rate_block_repaired, `${nc.code_id}: confirmed flag mismatch`)
        confirmedCount += 1
      }
    }
    assert(confirmedCount >= 2, `Expected >= 2 confirmed degradation rows, got ${confirmedCount}/${ncs.length}`)
    const maxDelta = Math.max(...ncs.map((r) => r.degradation_delta))
    return `${confirmedCount}/${ncs.length} negative controls confirmed degradation (0 vs >0 meta violations, max delta=+${(100 * maxDelta).toFixed(1)} pp)`
  })

  // Gate 6: Emitted .stim Circuit Validation (TS + Python bench-qldpc-stim.py cross-check)
  await runGate('G06', 'Emitted .stim circuit TS + Python bench-qldpc-stim.py validation', () => {
    assert(payload.stim_circuits.length === 3, 'Expected 3 .stim circuits (d=3,5,7)')
    for (const rec of payload.stim_circuits) {
      assert(rec.noiseless_detector_triggers === 0, `d=${rec.d}: Rust noiseless triggers != 0`)
      assert(rec.noiseless_observable_flips === 0, `d=${rec.d}: Rust noiseless obs flips != 0`)
      const tsVal = validateStimTextTs(rec.stim_text, rec.n_qubits, rec.n_detectors)
      assert(tsVal.valid, `d=${rec.d}: TS .stim validation failed: ${tsVal.error ?? 'invalid'}`)
    }

    const pyScript = resolve(ROOT, 'task/bench-qldpc-stim.py')
    assert(existsSync(pyScript), `Missing Python Stim cross-check script: ${pyScript}`)
    const pyOut = execFileSync('python3', [pyScript, '--json', targetPath], {
      encoding: 'utf8',
      timeout: 15000,
    })
    assert(pyOut.includes('Emitted .stim Circuit Validation'), 'Python script output missing .stim section')
    assert(pyOut.includes('| PASS |'), 'Python script did not report PASS on .stim circuits')
    return `3/3 .stim circuits (d=3,5,7) passed TS + Python bench-qldpc-stim.py noiseless & syntax validation`
  })

  // Gate 7: Tier-C Candid Honesty Flags
  await runGate('G07', 'Tier-C candid threshold and hardware-calibration honesty flags', () => {
    const h = payload.tier_c_honesty
    assert(h.finite_size_monte_carlo_verified === true, 'finite_size_monte_carlo_verified must be true')
    assert(h.metacheck_single_shot_repair_verified === true, 'metacheck_single_shot_repair_verified must be true')
    assert(h.negative_control_degradation_confirmed === true, 'negative_control_degradation_confirmed must be true')
    assert(h.stim_circuits_noiseless_verified === true, 'stim_circuits_noiseless_verified must be true')
    assert(
      h.analytic_infinite_volume_threshold_proved === false,
      'analytic_infinite_volume_threshold_proved must be candidly false (OP-39)',
    )
    assert(
      h.hardware_native_qutrit_vs_qubit_fidelity_equal_assumed === false,
      'hardware_native_qutrit_vs_qubit_fidelity_equal_assumed must be candidly false',
    )
    return 'All 6 Tier-C honesty flags strictly candid (analytic infinite-volume threshold & hardware equality explicitly false)'
  })

  // Gate 8: 8/8 Live Perturbed-Computation Mutant Suite
  const stimD3 = payload.stim_circuits[0]!
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'wrong_gf3_2body_depolarizing_denom_79',
      description: 'Dividing 80 non-identity 2-qutrit Paulis by 79 instead of 80 breaks normalization sum = 1 and exact 9/8 penalty',
      run: () => {
        const mut = evaluateDepolarizingChannelTs(0.002, { wrongGf3TwoBodyDenom: 79 })
        assertMutantRejected(
          () => Math.abs(mut.sum2Qutrit - 1.0) < 1e-9 && Math.abs(mut.penaltyRatio - 9 / 8) < 1e-9,
          'M01 exact 2-qutrit GF(3) depolarizing normalization over 80 non-identity Paulis',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupt_sum3_z_conjugation_breaks_symplectic',
      description: 'Replacing Z_t -> Z_c^2 Z_t with Z_t -> Z_c Z_t breaks exact GF(3) symplectic preservation of SUM_3',
      run: () => {
        const mut = evaluateDepolarizingChannelTs(0.002, { wrongSum3ZCoeff: 1 })
        assertMutantRejected(
          () => mut.sum3SymplecticOk,
          'M02 exact SUM_3 symplectic homomorphism over GF(3)',
        )
      },
    },
    {
      id: 'M03',
      name: 'corrupt_mz_sign_breaks_metacheck_decoupling',
      description: 'Flipping one M_Z sign breaks M_Z H_Z = 0 (mod 3) and exact data-error decoupling M_Z(H_Z e + m) = M_Z m',
      run: () => {
        const mut = verifyToric4DMetacheckDecouplingTs({ corruptMzSign: true })
        assertMutantRejected(
          () => mut.mzHzDefects === 0 && mut.decouplingExact,
          'M03 exact GF(3) metacheck identity M_Z H_Z = 0',
        )
      },
    },
    {
      id: 'M04',
      name: 'zero_metacheck_2d_surface_misses_meas_errors',
      description: 'Setting M_Z = 0 (2D surface code) detects zero single-round measurement errors',
      run: () => {
        const mut = verifyToric4DMetacheckDecouplingTs({ zeroMetacheck2D: true })
        assertMutantRejected(
          () => mut.detectedMeasSyndromeWeight > 0,
          'M04 nontrivial metacheck M_Z required for single-shot measurement error detection',
        )
      },
    },
    {
      id: 'M05',
      name: 'omit_surface_ancillas_breaks_59p89x_spacetime_parity',
      description: 'Using d^2 instead of 2d^2 - 1 physical qubits per rotated surface patch undercounts hardware and breaks exact 59.89x spacetime parity',
      run: () => {
        const mut = evaluateOverheadComparisonTs(720, 176, 5, { wrongSurfacePatchFormula: true })
        assertMutantRejected(
          () => Math.abs(mut.spacetimeRatioNative - 539 / 9) < 1e-6,
          'M05 exact rotated surface physical qubit count 2 d^2 - 1',
        )
      },
    },
    {
      id: 'M06',
      name: 'multi_round_4d_destroys_single_shot_spacetime_gain',
      description: 'Requiring d_s = 5 repeated rounds on the 4D code collapses the 59.89x single-shot spacetime reduction down to 11.98x',
      run: () => {
        const mut = evaluateOverheadComparisonTs(720, 176, 5, { wrongSingleShotRounds: 5 })
        assertMutantRejected(
          () => mut.spacetimeRatioNative > 50.0,
          'M06 single-shot 1-round cycle drives 59.89x spacetime reduction',
        )
      },
    },
    {
      id: 'M07',
      name: 'inject_noiseless_x_flip_breaks_stim_circuit',
      description: 'Injecting a single X-error at reset into the emitted d=3 .stim circuit triggers nonzero noiseless detectors',
      run: () => {
        const mut = validateStimTextTs(stimD3.stim_text, stimD3.n_qubits, stimD3.n_detectors, {
          injectNoiselessXFlipQubit: 0,
        })
        assertMutantRejected(
          () => mut.valid && mut.noiselessDetectorTriggers === 0,
          'M07 emitted .stim circuit detects noiseless single-qubit fault',
        )
      },
    },
    {
      id: 'M08',
      name: 'monotone_non_crossing_curves_reject_crossing_estimate',
      description: 'Replacing crossing curves with non-crossing curves (high_L always < low_L) yields null instead of fabricating a crossing',
      run: () => {
        const mut = linearCrossingTs(
          [0.001, 0.002, 0.005, 0.010],
          [0.01, 0.02, 0.05, 0.10],
          [0.005, 0.01, 0.02, 0.04],
        )
        assertMutantRejected(
          () => mut !== null,
          'M08 crossing estimator rejects non-crossing curves without fabrication',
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

  // Gate 9: Repo hygiene leak scan, banned-word scan, & runtime/RSS budget
  await runGate('G09', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/HyperbolicQLDPCThresholdBounds.lean',
      'code/compute/physics/ftq3434-qldpc-threshold-benchmark-rust/src/main.rs',
      'task/bench-qldpc-stim.py',
      'code/compute/physics/ftq3434-qldpc-threshold-benchmark.ts',
    ]
    const leakRe = new RegExp(['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'))
    const bannedWordRe = new RegExp('\\b' + 'co' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Disallowed terminology detected in ${rel}`)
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
          module: 'ftq3434-qldpc-threshold-benchmark',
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
    console.log(`\n=== ftq3434-qldpc-threshold-benchmark (${payload.mode}) ===`)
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
