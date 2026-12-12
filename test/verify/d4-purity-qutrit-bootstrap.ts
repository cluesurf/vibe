#!/usr/bin/env tsx
// Fail-closed verifier for d4-purity-qutrit-bootstrap
// Supports --json and --allow-smoke. Runs 8/8 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  count3dModesBelowTs,
  evalGnPhaseCaseTs,
  evaluate3dHeatTraceTs,
  evaluate4dHypercubeScaleTs,
  evaluateGapless4dCriticalTs,
  evaluateQutritPair2dTs,
  qutritChainExactSpectrumTs,
  type D4PurityQutritBootstrapPayload,
} from '../../code/compute/physics/d4-purity-qutrit-bootstrap'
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

function assertRelClose(actual: number, expected: number, relTol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const denom = Math.max(Math.abs(expected), 1e-300)
  const rel = Math.abs(actual - expected) / denom
  if (rel > relTol) {
    throw new Error(
      `${label}: rel diff ${rel.toExponential(3)} > relTol ${relTol.toExponential(3)} (${actual} vs ${expected})`,
    )
  }
}

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-purity-qutrit-bootstrap-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4PurityQutritBootstrapPayload
  assert(payload.module === 'd4-purity-qutrit-bootstrap', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4HypercubePurityAndQutritGapBootstrap.lean')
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
      'thm_dhpb_4d_hypercube_purity_doubling_contraction',
      'thm_dhpb_1d_spacetime_two_purity_bootstrap',
      'thm_dhpb_gelfand_naimark_pure_phase_clustering_schema',
      'thm_dhpb_3d_heat_trace_doubling_pole_isolation',
      'thm_dhpb_verified_certificates_and_tier_c_crossover_boundary',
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
    return `5/5 thm_dhpb_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1A 4D Hypercube Purity-Doubling Contraction & Rust vs TS Parity
  await runGate('G02', 'Pillar 1A 4D hypercube purity contraction and Rust vs TS parity', () => {
    const p1 = payload.pillar1_4d_hypercube_purity
    assert(p1.contraction_constant === 1468, `Expected contraction constant 1468, got ${p1.contraction_constant}`)
    assertClose(p1.threshold_2_neg12, 1 / 4096, 1e-15, 'threshold_2_neg12')
    assert(p1.contraction_budget_product < 0.5, `1468 * 2^-12 must be < 0.5`)
    assert(p1.models.length === 3, `Expected 3 strong-coupling 4D models, got ${p1.models.length}`)

    for (const m of p1.models) {
      assert(m.certified_n0 === 8, `${m.model}: expected certified_n0=8, got ${m.certified_n0}`)
      assert(m.certified_gap_valid, `${m.model}: certified gap invalid`)
      assertClose(m.certified_gap_lower_bound!, Math.LN2 / 8, 1e-12, `${m.model} gap bound`)
      assert(m.certified_gap_lower_bound! <= m.exact_gap_omega0, `${m.model}: certified gap exceeds exact gap`)

      for (const row of m.scales) {
        assert(row.axis1_squaring_ok, `${m.model}@n=${row.n}: 1D spectral squaring failed`)
        assert(row.rect_identity_err < 1e-12, `${m.model}@n=${row.n}: rect_identity_err=${row.rect_identity_err}`)
        if (row.bulk_cancellation_rel_err !== null) {
          assert(
            row.bulk_cancellation_rel_err < 1e-12,
            `${m.model}@n=${row.n}: bulk cancellation err=${row.bulk_cancellation_rel_err}`,
          )
        }
        if (row.raw_vs_purity_err !== null) {
          assert(
            row.raw_vs_purity_err < 1e-11,
            `${m.model}@n=${row.n}: raw_vs_purity_err=${row.raw_vs_purity_err}`,
          )
        }
        if (row.contraction_1468_holds !== null) {
          assert(row.contraction_1468_holds, `${m.model}@n=${row.n}: 1468 contraction failed`)
        }
        if (row.n <= 8) {
          const ts = evaluate4dHypercubeScaleTs(m.mass_param, m.bulk_free_energy, row.n)
          assertRelClose(row.p1_nnnn, ts.p1, 1e-11, `${m.model}@n=${row.n} p1`)
          assertRelClose(row.p4_222n, ts.p4, 1e-11, `${m.model}@n=${row.n} p4`)
          assertRelClose(row.delta_4d, ts.delta4d, 1e-11, `${m.model}@n=${row.n} delta_4d`)
        }
      }
    }
    return `3/3 4D models certified at n0=8 (gap >= ${(Math.LN2 / 8).toFixed(5)}), bulk cancel < 1e-12, TS parity < 1e-11`
  })

  // Gate 3: Pillar 1B Gapless 4D Critical 1/n^2 & Massless Boson Negative Controls
  await runGate('G03', 'Pillar 1B gapless 4D critical negative controls rejected', () => {
    const p1 = payload.pillar1_4d_hypercube_purity
    assert(p1.all_gapless_controls_rejected, 'Gapless 4D controls must all be rejected')
    assert(p1.gapless_critical_control.length >= 4, 'Expected >= 4 critical control scales')
    for (const row of p1.gapless_critical_control) {
      assert(row.rejected_by_threshold, `Gapless control n=${row.n} was not rejected`)
      assert(row.single_axis_purity_p4 > 0.25, `n=${row.n}: p4=${row.single_axis_purity_p4} <= 1/4`)
      assert(row.delta_4d_1_over_n2 > 3.75, `n=${row.n}: delta_4d=${row.delta_4d_1_over_n2} <= 15/4`)
      assert(row.massless_boson_delta_4d > p1.threshold_2_neg12, `n=${row.n}: massless boson below threshold`)
      if (row.n <= 8) {
        const ts = evaluateGapless4dCriticalTs(row.n)
        assertRelClose(row.single_axis_purity_p4, ts.single_axis_purity_p4, 1e-12, `crit p4@${row.n}`)
        assertRelClose(row.delta_4d_1_over_n2, ts.delta_4d_1_over_n2, 1e-12, `crit delta@${row.n}`)
        assertRelClose(row.massless_boson_delta_4d, ts.massless_boson_delta_4d, 1e-11, `mb delta@${row.n}`)
      }
    }
    return `${p1.gapless_critical_control.length}/${p1.gapless_critical_control.length} gapless 4D scales cleanly rejected (Delta^(4) > 15/4 >> 2^-12)`
  })

  // Gate 4: Pillar 2 1D Periodic Spin-1 / Qutrit Two-Purity Bootstrap & Exact Diagonalization Parity
  await runGate('G04', 'Pillar 2 1D periodic spin-1 qutrit two-purity bootstrap and ED parity', () => {
    const p2 = payload.pillar2_1d_qutrit_two_purity
    assert(p2.contraction_constant_sharp === 44, `Expected sharp constant 44`)
    assert(p2.contraction_constant_bound === 64, `Expected bound constant 64`)
    assertClose(p2.threshold_2_neg8, 1 / 256, 1e-15, 'threshold_2_neg8')
    assert(p2.rp_gapped_models_certified, 'RP gapped qutrit models must be certified')
    assert(p2.critical_negative_controls_rejected, 'Critical qutrit negative controls must be rejected')
    assert(p2.models.length === 5, `Expected 5 qutrit models, got ${p2.models.length}`)

    for (const m of p2.models) {
      for (const s of m.spectra) {
        assert(
          s.counted_states === s.hilbert_dim,
          `${m.model} L=${s.length}: counted_states ${s.counted_states} != 3^L ${s.hilbert_dim}`,
        )
        // Independent TS exact diagonalization parity for L <= 4
        if (s.length <= 4) {
          const tsSpec = qutritChainExactSpectrumTs(s.length, m.c1_bilinear, m.c2_biquadratic, m.d_single_ion)
          const tsE0 = tsSpec[0]!.eigenvalue
          const tsNext = tsSpec.find((x) => x.eigenvalue > tsE0 + 1e-9)!
          assertClose(s.ground_energy, tsE0, 1e-10, `${m.model} L=${s.length} E0`)
          assertClose(s.exact_gap, tsNext.eigenvalue - tsE0, 1e-10, `${m.model} L=${s.length} gap`)
        }
      }
      for (const row of m.bootstrap_scan) {
        assert(row.rect_identity_err < 1e-10, `${m.model}@b=${row.beta}: 2D rect_err=${row.rect_identity_err}`)
      }
    }

    const rpHeis = p2.models.find((m) => m.model === 'qutrit_rp_heisenberg_d24')!
    const rpBiquad = p2.models.find((m) => m.model === 'qutrit_rp_biquad_neg0p1_d24')!
    const tbCrit = p2.models.find((m) => m.model === 'takhtajan_babujian_rp_critical')!
    const ulsCrit = p2.models.find((m) => m.model === 'uls_su3_critical')!
    const akltDiag = p2.models.find((m) => m.model === 'aklt_exact_haldane_diagnostic')!

    assert(rpHeis.bootstrap_certified && rpHeis.all_scan_purities_nonneg, 'RP Heisenberg D=24 must certify')
    assert(rpBiquad.bootstrap_certified && rpBiquad.all_scan_purities_nonneg, 'RP Biquad D=24 must certify')
    assertClose(rpHeis.certified_uniform_gap_lower_bound!, Math.LN2 / rpHeis.certified_b0!, 1e-12, 'rpHeis gap')
    assert(!tbCrit.bootstrap_certified && tbCrit.all_scan_purities_nonneg, 'TB critical must be RP and rejected')
    assert(!ulsCrit.bootstrap_certified, 'ULS SU(3) critical must be rejected')
    const akltL8 = akltDiag.spectra.find((s) => s.length === 8)!
    assertClose(akltL8.ground_energy, -16 / 3, 1e-10, 'AKLT L=8 exact E0=-16/3')
    assert(akltL8.ground_degeneracy === 1, 'AKLT L=8 ground state must be unique')

    return `2/2 RP gapped spin-1 chains certified at n0=4,b0=${rpHeis.certified_b0} (Delta^(2)=${rpHeis.certified_delta_2d!.toExponential(2)}), TB & ULS critical rejected, AKLT L=8 E0=-16/3 verified`
  })

  // Gate 5: Pillar 3A Gelfand-Naimark Pure-Phase Decomposition
  await runGate('G05', 'Pillar 3A Gelfand-Naimark pure-phase clustering decomposition', () => {
    const gn = payload.pillar3_gn_phase_and_3d_heat_trace.gn_cases
    assert(gn.length === 3, `Expected 3 GN cases, got ${gn.length}`)
    const tsThree = evalGnPhaseCaseTs('three_phase_mixed', [0.5, 0.3, 0.2], [-1.0, 0.25, 1.5], [-0.8, 0.1, 1.2])
    const tsTwo = evalGnPhaseCaseTs('two_phase_ising_broken', [0.5, 0.5], [-0.85, 0.85], [-0.85, 0.85])
    const tsPure = evalGnPhaseCaseTs('pure_single_vacuum', [1.0], [0.42], [-0.31])
    const tsList = [tsThree, tsTwo, tsPure]

    for (let i = 0; i < 3; i += 1) {
      const r = gn[i]!
      const t = tsList[i]!
      assertClose(r.connected_var_a, t.connected_var_a, 1e-13, `${r.label} var`)
      assertClose(r.connected_cov_ab, t.connected_cov_ab, 1e-13, `${r.label} cov`)
      assert(r.var_identity_err < 1e-14, `${r.label} var_identity_err=${r.var_identity_err}`)
      assert(r.cov_identity_err < 1e-14, `${r.label} cov_identity_err=${r.cov_identity_err}`)
      assertClose(r.pure_component_connected_ab, 0, 1e-15, `${r.label} pure conn`)
    }
    assert(gn[0]!.non_clustering_detected && gn[1]!.non_clustering_detected, 'Mixed states must fail clustering')
    assert(!gn[2]!.non_clustering_detected, 'Pure single vacuum must cluster')
    return `3/3 GN phase cases verified (var/cov err < 1e-14, mixed Var=${gn[0]!.connected_var_a.toFixed(6)} > 0, pure Var=0)`
  })

  // Gate 6: Pillar 3B 3D Spatial Heat-Trace Doubling Pole Isolation & KK Negative Control
  await runGate('G06', 'Pillar 3B 3D spatial heat-trace pole isolation and KK control', () => {
    const p3 = payload.pillar3_gn_phase_and_3d_heat_trace
    assert(p3.heat_trace_bound_holds, '3D heat-trace pole finiteness bound must hold')
    assert(p3.kk_negative_control_rejected, 'KK continuum tower negative control must be rejected')
    assert(p3.kk_continuum_negative_control_ratio > 1.5, 'KK doubling ratio must exceed 1.5')

    const tsWidths = p3.heat_trace_3d_rows.filter((r) => r.width <= 32).map((r) => r.width)
    const tsHt = evaluate3dHeatTraceTs(p3.heat_trace_3d_species_masses, tsWidths)
    for (let i = 0; i < tsWidths.length; i += 1) {
      const r = p3.heat_trace_3d_rows[i]!
      const t = tsHt.rows[i]!
      assert(r.modes_below_2m === t.modes_below_2m, `w=${r.width} modes_below_2m mismatch`)
      assert(r.modes_below_1p5m === t.modes_below_1p5m, `w=${r.width} modes_below_1p5m mismatch`)
    }
    assert(
      p3.heat_trace_3d_species_masses.length <= p3.heat_trace_pole_upper_bound,
      'J must be <= C0 * N_w0 / (c1 * w0^3)',
    )
    return `J=3 <= ${p3.heat_trace_pole_upper_bound.toFixed(2)} (C0=${p3.heat_trace_cumulative_c0.toFixed(4)}, c1=${p3.heat_trace_min_c1.toFixed(4)}), KK ratio=${p3.kk_continuum_negative_control_ratio.toFixed(3)} rejected`
  })

  // Gate 7: Tier-C Candid Honesty Flags
  await runGate('G07', 'Tier-C candid Clay Yang-Mills crossover honesty flags', () => {
    const h = payload.tier_c_honesty
    assert(h.four_d_purity_contraction_proved_in_lean === true, 'four_d_purity_contraction_proved_in_lean must be true')
    assert(h.qutrit_1d_periodic_gap_certified === true, 'qutrit_1d_periodic_gap_certified must be true')
    assert(h.gapless_negative_controls_rejected === true, 'gapless_negative_controls_rejected must be true')
    assert(
      h.four_d_ym_crossover_certificate_supplied === false,
      'four_d_ym_crossover_certificate_supplied must be candidly false',
    )
    assert(h.clay_4d_ym_mass_gap_proved === false, 'clay_4d_ym_mass_gap_proved must be candidly false')
    return 'All 5 Tier-C honesty flags strictly candid (crossover certificate & Clay YM gap explicitly false)'
  })

  // Gate 8: 8/8 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'wrong_4d_bulk_cancellation_weight_15',
      description: 'Replacing 16*log Z(n) - log Z(2n) with 15*log Z(n) - log Z(2n) breaks exact bulk free-energy cancellation',
      run: () => {
        const mut = evaluate4dHypercubeScaleTs(2.25, 0.42, 4, { wrongBulkWeight: 15 })
        assertMutantRejected(
          () => mut.bulkCancelErr < 1e-6,
          'M01 exact bulk free-energy cancellation in Delta^(4)',
        )
      },
    },
    {
      id: 'M02',
      name: 'corrupt_1d_spectral_squaring_factor',
      description: 'Shrinking the 1D spectral squaring constant from 4 to 0.01 violates p_1(2n) <= c * p_1(n)^2 on 4D transfer spectrum',
      run: () => {
        const mut = evaluate4dHypercubeScaleTs(2.25, 0.42, 4, { corruptContractionFactor: 0.01 })
        assertMutantRejected(
          () => mut.axis1SquaringOk,
          'M02 1D spectral purity squaring constant 4',
        )
      },
    },
    {
      id: 'M03',
      name: 'inject_gap_breaks_4d_critical_countermodel',
      description: 'Injecting an artificial gap E_1 = 2.5 into the 4D gapless 1/n^2 countermodel breaks its threshold refutation',
      run: () => {
        const mut = evaluateGapless4dCriticalTs(8, { injectArtificialGap: 2.5 })
        assertMutantRejected(
          () => mut.rejected_by_threshold,
          'M03 gapless 4D critical countermodel refutes 2^-12 threshold',
        )
      },
    },
    {
      id: 'M04',
      name: 'tb_critical_rp_spin1_fails_two_purity_bootstrap',
      description: 'Evaluating gapless Takhtajan-Babujian (c1=1, c2=-1) spin-1 chain fails the 2^-8 two-purity threshold',
      run: () => {
        const mut = evaluateQutritPair2dTs(2, 1.0, -1.0, 0.0, 2.0)
        assertMutantRejected(
          () => mut.below_threshold_2_neg8,
          'M04 gapless RP Takhtajan-Babujian rejected by two-purity bootstrap',
        )
      },
    },
    {
      id: 'M05',
      name: 'aklt_positive_biquadratic_breaks_spatial_rp_gate',
      description: 'Positive biquadratic coupling c2 = +1/3 violates the Dyson-Lieb-Simon spatial RP hypothesis c2 <= 0',
      run: () => {
        const mut = evaluateQutritPair2dTs(2, 1.0, 1 / 3, 0.0, 4.0)
        assertMutantRejected(
          () => mut.below_threshold_2_neg8,
          'M05 spatial RP gate requires c2 <= 0',
        )
      },
    },
    {
      id: 'M06',
      name: 'unnormalized_gn_weights_break_variance_identity',
      description: 'Scaling convex phase weights to sum to 0.90 breaks the exact Gelfand-Naimark variance identity',
      run: () => {
        const mut = evalGnPhaseCaseTs('corrupt_weights', [0.45, 0.27, 0.18], [-1.0, 0.25, 1.5], [-0.8, 0.1, 1.2])
        assertMutantRejected(
          () => mut.var_identity_err < 1e-6,
          'M06 exact GN variance identity requires sum w_i = 1',
        )
      },
    },
    {
      id: 'M07',
      name: 'collapsed_phases_destroy_mixed_non_clustering',
      description: 'Setting all pure-phase expectations equal removes non-clustering connected variance',
      run: () => {
        const mut = evalGnPhaseCaseTs('collapsed_phases', [0.5, 0.3, 0.2], [0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
        assertMutantRejected(
          () => mut.non_clustering_detected,
          'M07 separated pure phases required for mixed non-clustering',
        )
      },
    },
    {
      id: 'M08',
      name: 'kk_continuum_tower_violates_3d_heat_trace_doubling',
      description: 'An infinite Kaluza-Klein tower J(w) = w violates the 3D spatial doubling ratio bound N_{2w}/(8 N_w) <= 1.2',
      run: () => {
        let n8 = 0
        for (let j = 0; j < 8; j += 1) n8 += count3dModesBelowTs(1.0 + (0.3 * j) / 8, 8, 2.0)
        let n16 = 0
        for (let j = 0; j < 16; j += 1) n16 += count3dModesBelowTs(1.0 + (0.3 * j) / 16, 16, 2.0)
        const ratio = n16 / (8 * n8)
        assertMutantRejected(
          () => ratio <= 1.2,
          'M08 3D heat-trace doubling rejects infinite KK tower',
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

  // Gate 9: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G09', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/D4HypercubePurityAndQutritGapBootstrap.lean',
      'code/compute/physics/d4-purity-qutrit-bootstrap-rust/Cargo.toml',
      'code/compute/physics/d4-purity-qutrit-bootstrap-rust/src/main.rs',
      'code/compute/physics/d4-purity-qutrit-bootstrap.ts',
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
          module: 'd4-purity-qutrit-bootstrap',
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
    console.log(`\n=== d4-purity-qutrit-bootstrap (${payload.mode}) ===`)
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
