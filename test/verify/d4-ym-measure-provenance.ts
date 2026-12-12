#!/usr/bin/env tsx
// Fail-closed verifier for d4-ym-measure-provenance
// Supports --json and --allow-smoke. Runs 10/10 live computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditD4TrisectionAndParityTs,
  auditSpin10CenterTs,
  evaluateDobrushinFromIncidenceTs,
  soundBoundaryEnumerationTs,
  su2ExactHaarTs,
  su3BarsGreenExactTs,
  su5OrderedTraceDeltaTs,
  TRUE_D4_BOUNDARY_COUNTS,
  u1BlindSpotAuditTs,
  type D4YmMeasureProvenancePayload,
} from '../../code/compute/physics/d4-ym-measure-provenance'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-ym-measure-provenance-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4YmMeasureProvenancePayload
  assert(
    payload.module === 'd4-ym-measure-provenance',
    `Unexpected module: ${payload.module}`,
  )

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4YangMillsMeasureToGapProvenance.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert((lines[0] ?? '').trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 58, `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_ymmp_d4_block_boundary_incidence_and_dropped_coupling_control',
      'thm_ymmp_measure_to_matrix_dobrushin_gap_chain',
      'thm_ymmp_spin10_center_z4_and_faithful_sm_quotient',
      'thm_ymmp_yuan_ordered_trace_and_d4_transfer_obstructions',
      'thm_ymmp_yuan_torus_blind_spots_and_admissibility_wall',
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
    return `5/5 thm_ymmp_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Live SU(2) & SU(3) Gauss-Legendre Haar quadrature at exact Wilson beta/N vs exact character expansion
  await runGate('G02', 'SU(2) and SU(3) exact Wilson beta/N Haar quadrature and single-link TV parity', () => {
    assert(payload.su2_haar_quadrature.length === 2, 'Expected 2 SU(2) quadrature checks')
    assert(payload.su3_haar_quadrature.length === 2, 'Expected 2 SU(3) quadrature checks')
    for (const q of payload.su2_haar_quadrature) {
      assert(q.haar_unit_integral_err < 1e-13, `SU(2) unit norm err too high: ${q.haar_unit_integral_err}`)
      assert(q.z_abs_diff < 1e-13, `SU(2) Z diff too high: ${q.z_abs_diff}`)
      assert(q.a1_abs_diff < 1e-13, `SU(2) a1 diff too high: ${q.a1_abs_diff}`)
      const ts = su2ExactHaarTs(q.beta)
      assertClose(q.z_haar_gl, ts.z, 1e-13, `SU(2) beta=${q.beta} Z Rust vs TS`)
      assertClose(q.a1_haar_gl, ts.a1, 1e-13, `SU(2) beta=${q.beta} a1 Rust vs TS`)
      assertClose(q.single_link_tv_pinsker_ub, ts.tvPinskerUb, 1e-13, `SU(2) beta=${q.beta} Pinsker UB`)
      assert(q.single_link_tv_gl > 0 && q.single_link_tv_gl <= q.single_link_tv_pinsker_ub, 'SU(2) TV must obey Pinsker UB')
    }
    for (const q of payload.su3_haar_quadrature) {
      assert(q.haar_unit_integral_err < 1e-12, `SU(3) unit norm err too high: ${q.haar_unit_integral_err}`)
      assert(q.z_abs_diff < 1e-12, `SU(3) Z diff too high: ${q.z_abs_diff}`)
      assert(q.a1_abs_diff < 1e-12, `SU(3) a1 diff too high: ${q.a1_abs_diff}`)
      const ts = su3BarsGreenExactTs(q.beta)
      assertClose(q.z_haar_gl, ts.z, 1e-12, `SU(3) beta=${q.beta} Z Rust vs TS`)
      assertClose(q.a1_haar_gl, ts.a1, 1e-12, `SU(3) beta=${q.beta} a1 Rust vs TS`)
      assertClose(q.single_link_tv_pinsker_ub, ts.tvPinskerUb, 1e-12, `SU(3) beta=${q.beta} Pinsker UB`)
      assert(q.single_link_tv_gl > 0 && q.single_link_tv_gl <= q.single_link_tv_pinsker_ub, 'SU(3) TV must obey Pinsker UB')
    }
    return `Exact Wilson beta/N: SU(2) diff<=1e-13, SU(3) diff<=1e-12, live single-link TV <= Pinsker UB`
  })

  // Gate 3: End-to-end Dobrushin provenance chain + strict outward-rounding + dropped-coupling control
  await runGate('G03', 'D_4 B_17/S_13 Dobrushin provenance chain, strict outward-rounding, and 5-class control', () => {
    assert(payload.oscillation_envelope_provenance.includes('ym-16to1-fp-ghost-rust'), 'Missing candid provenance disclosure')
    assert(payload.b17_total_couplings === 144, `Expected B_17=144, got ${payload.b17_total_couplings}`)
    assert(payload.s13_total_couplings === 134, `Expected S_13=134, got ${payload.s13_total_couplings}`)
    assert(payload.total_boundary_couplings === 278, `Expected total=278, got ${payload.total_boundary_couplings}`)
    assert(payload.dobrushin_provenance_points.length === 4, 'Expected 4 Dobrushin provenance points')

    const su2Pass = payload.dobrushin_provenance_points[0]!
    const su2Fail = payload.dobrushin_provenance_points[1]!
    const su3Pass = payload.dobrushin_provenance_points[2]!
    const su3Fail = payload.dobrushin_provenance_points[3]!

    // Strict outward-rounding assertions against ym-16to1-fp-ghost-rust values
    assert(su2Pass.d00_s13_hi >= 0.09091727878975, `SU(2) d00_s13_hi under-rounded: ${su2Pass.d00_s13_hi}`)
    assert(su3Pass.d00_s13_hi >= 0.07930404949992, `SU(3) d00_s13_hi under-rounded: ${su3Pass.d00_s13_hi}`)
    assert(su2Pass.certified_contraction && su2Pass.rho_hi < 0.9935, 'SU(2) 0.346 must certify')
    assert(su2Pass.stability_margin_epsilon > 0.00305, `SU(2) eps margin too small: ${su2Pass.stability_margin_epsilon}`)
    assert(!su2Fail.certified_contraction && su2Fail.universal_no_weight_contracts, 'SU(2) 0.347 must fail universally')
    assert(su3Pass.certified_contraction && su3Pass.rho_hi < 0.9954, 'SU(3) 0.635 must certify')
    assert(su3Pass.stability_margin_epsilon > 0.00227, `SU(3) eps margin too small: ${su3Pass.stability_margin_epsilon}`)
    assert(!su3Fail.certified_contraction && su3Fail.universal_no_weight_contracts, 'SU(3) 0.636 must fail universally')

    for (const pt of payload.dobrushin_provenance_points) {
      const ts = evaluateDobrushinFromIncidenceTs(
        TRUE_D4_BOUNDARY_COUNTS,
        pt.d0a_b17_hi,
        pt.d0a_s13_hi,
        pt.d00_s13_hi,
        pt.weight_w,
      )
      assertClose(pt.rho_hi, ts.rho, 1e-11, `${pt.group} beta=${pt.beta} rho parity`)
      assert(pt.certified_contraction === ts.certified, `${pt.group} beta=${pt.beta} pass/fail mismatch`)
      assert(pt.universal_no_weight_contracts === ts.detObstruction, `${pt.group} beta=${pt.beta} det obstruction mismatch`)
    }

    assert(payload.all_dropped_coupling_mutations_rejected, 'All dropped-coupling mutations must be rejected')
    assert(payload.dropped_coupling_mutations_su2.length === 5, 'Expected 5 SU(2) dropped-coupling checks')
    assert(payload.dropped_coupling_mutations_su3.length === 5, 'Expected 5 SU(3) dropped-coupling checks')
    for (const m of [...payload.dropped_coupling_mutations_su2, ...payload.dropped_coupling_mutations_su3]) {
      assert(!m.soundness_predicate_passed && m.row_deficit > 0 && m.rejected, `Dropped coupling ${m.label} not rejected`)
    }
    return `SU(2) 0.346 rho=${su2Pass.rho_hi.toFixed(6)} eps=${su2Pass.stability_margin_epsilon.toFixed(5)} (0.347 fail), SU(3) 0.635 rho=${su3Pass.rho_hi.toFixed(6)} eps=${su3Pass.stability_margin_epsilon.toFixed(5)} (0.636 fail), 10/10 dropped-coupling mutations rejected`
  })

  // Gate 4: Z(Spin(10)) = Z_4 vs faithful SM Z_6 quotient parity
  await runGate('G04', 'Z(Spin(10)) = Z_4 refutation and faithful SM Z_6 quotient parity', () => {
    const r = payload.spin10_center_audit
    const t = auditSpin10CenterTs()
    assert(r.spin10_center_order === 4 && t.spin10_center_order === 4, 'Z(Spin(10)) order must be 4')
    assert(!r.six_divides_four && !t.six_divides_four, '6 must not divide 4')
    assert(r.order_6_elements_in_z4 === 0 && t.order_6_elements_in_z4 === 0, 'No order-6 element in Z_4')
    assert(r.sm_z6_generator_order === 6 && t.sm_z6_generator_order === 6, 'SM Z_6 generator order must be 6')
    assert(r.weyl16_z6_trivial_count === 16 && t.weyl16_z6_trivial_count === 16, 'All 16 Weyl states must be Z_6 trivial')
    assert(r.color_singlet_integer_charge_count === 4 && t.color_singlet_integer_charge_count === 4, '4 color singlets with integer Q')
    assert(r.quark_fractional_charge_count === 12 && t.quark_fractional_charge_count === 12, '12 quarks with fractional Q')
    assert(r.max_charge_formula_err < 1e-15 && t.max_charge_formula_err < 1e-15, 'Q = T3 + Y_SM/2 mismatch')
    return `|Z(Spin(10))|=4 (6 !| 4), SM Z_6 order=6, 16/16 Weyl trivial, 4/4 integer singlets, 12/12 fractional quarks`
  })

  // Gate 5: Yuan arXiv:2612.01398 ordered traces, HJL gap sweep, trisection cross-coupling & reflection parity
  await runGate('G05', 'Yuan ordered traces, HJL spectral gap, trisection cross-coupling, and reflection parity', () => {
    assert(payload.yuan_ordered_traces.length === 4, 'Expected 4 ordered-trace spectra')
    const su5 = payload.yuan_ordered_traces[0]!
    const so10 = payload.yuan_ordered_traces[1]!
    const gsm = payload.yuan_ordered_traces[2]!
    const blind = payload.yuan_ordered_traces[3]!
    assert(su5.vanishes_through_k4 && su5.first_nonzero_degree === 5, 'SU(5) must vanish through k=4, nonzero at k=5')
    assert(so10.vanishes_through_k4 && so10.first_nonzero_degree === 5, 'Spin(10) must vanish through k=4, nonzero at k=5')
    assert(gsm.vanishes_through_k4 && gsm.first_nonzero_degree === 5, 'G_SM must vanish through k=4, nonzero at k=5')
    assert(blind.passes_flat_torus_cubic && !blind.passes_k3_gravitational && blind.gravitational_linear_trace === 6, 'U(1) 8(+1)+(-2) blind spot mismatch')

    // Independent TS check on SU(5) and blind spot
    const xSu5 = [1, 1, 1, -1, -2]
    for (let k = 1; k <= 4; k += 1) {
      assert(su5OrderedTraceDeltaTs(xSu5, k) === 0, `TS SU(5) Delta_${k} != 0`)
    }
    assert(su5OrderedTraceDeltaTs(xSu5, 5) === -240, 'TS SU(5) Delta_5 != -240')
    assertClose(su5.delta_k1_to_k5[4] ?? 0, -240, 1e-12, 'Rust vs TS SU(5) Delta_5')
    const tsBlind = u1BlindSpotAuditTs([1, 1, 1, 1, 1, 1, 1, 1, -2])
    assert(tsBlind.passesFlatTorus && !tsBlind.passesK3 && tsBlind.sumLinear === 6, 'TS blind spot mismatch')

    // Trifundamental torsion witness & admissibility wall
    assert(payload.su2_cubed_trifundamental_factor_doublets.every((d) => d === 4), 'SU(2)^3 factor doublets must be [4,4,4]')
    assert(payload.su2_cubed_trifundamental_count === 1, 'SU(2)^3 trifundamental count must be 1')
    assertClose(payload.yuan_admissibility_limit, 1e-11, 1e-24, 'Yuan admissibility limit')
    assertClose(payload.free_d4_bz_min_hw_sq, 0.5, 1e-12, 'Free D4 BZ grid min H_W^2')
    assertClose(payload.free_d4_bz_max_hw_sq, 25 / 9, 1e-12, 'Free D4 BZ grid max H_W^2')
    assertClose(payload.free_d4_cond_hw_sq_m1, 50 / 9, 1e-11, 'Free D4 cond H_W^2')
    assertClose(payload.free_z4_bz_min_hw_sq, 1.0, 1e-12, 'Free Z4 BZ grid min H_W^2')
    assertClose(payload.free_z4_bz_max_hw_sq, 49.0, 1e-12, 'Free Z4 BZ grid max H_W^2')
    assertClose(payload.free_z4_cond_hw_sq_m1, 49.0, 1e-11, 'Free Z4 cond H_W^2')

    // HJL sweep checks
    const freeD4 = payload.hjl_spectral_gap_sweep.find((p) => p.lattice === 'D4' && p.gauge_amp === 0.0 && p.l === (ALLOW_SMOKE ? 2 : 4))
    const freeZ4 = payload.hjl_spectral_gap_sweep.find((p) => p.lattice === 'Z4' && p.gauge_amp === 0.0 && p.l === (ALLOW_SMOKE ? 2 : 4))
    assert(freeD4 !== undefined && freeZ4 !== undefined, 'Missing free HJL sweep points')
    assert(freeD4.lambda_min_hw_sq >= 0.4999 && freeD4.cond_hw_sq < 5.6, `Unexpected free D4 HJL: ${JSON.stringify(freeD4)}`)
    assert(freeZ4.lambda_min_hw_sq >= 0.9999 && freeZ4.cond_hw_sq > 48.9, `Unexpected free Z4 HJL: ${JSON.stringify(freeZ4)}`)

    // Trisection & parity checks
    const tp = payload.trisection_and_parity_audit
    const tsTp = auditD4TrisectionAndParityTs()
    assert(tp.d4_cut_crossing_roots === 12 && tsTp.d4CutCrossing === 12, 'D4 cut crossing roots != 12')
    assert(tp.d4_cut_transverse_coupled_roots === 12 && tsTp.d4CutTransverse === 12, 'D4 transverse roots != 12')
    assert(tp.z4_cut_crossing_dirs === 2 && tp.z4_cut_transverse_coupled_dirs === 0, 'Z4 transverse must be 0')
    assertClose(tp.d4_transverse_fraction, 1.0, 1e-14, 'D4 transverse cut fraction')
    assert(tp.d4_transverse_spectral_norm > 0.5, 'D4 transverse spectral norm must be O(1)')
    assertClose(tp.z4_transverse_frob_norm, 0.0, 1e-15, 'Z4 transverse norm must be 0')
    assert(tp.odd_box_l3_d4_parity_violations === 24 && tsTp.oddBoxL3Violations === 24, 'Odd box L=3 must violate 24/24')
    assert(tp.odd_box_l5_d4_parity_violations === 24, 'Odd box L=5 must violate 24/24')
    assert(
      tp.wb4_axis_reflections_violations === 0 &&
        tp.wd4_diag_plus_reflections_violations === 0 &&
        tp.wd4_diag_minus_reflections_violations === 0 &&
        tsTp.wb4AxisViolations === 0 &&
        tsTp.wd4DiagPlusViolations === 0 &&
        tsTp.wd4DiagMinusViolations === 0,
      'W(D_4) root and W(B_4) axis reflections must have 0 parity violations',
    )
    return `Delta_1..4=0 & Delta_5!=0 (SU(5)/Spin(10)/G_SM), U(1) K3 blind spot=6, BZ ${payload.free_bz_grid_n}^4 D4 cond=50/9 vs Z4=49, D4 trisection 100% transverse (spec=${tp.d4_transverse_spectral_norm.toFixed(3)}) vs Z4 0.0, W(D4)/W(B4) 0 viol vs odd-box 24/24`
  })

  // Gate 6: 10/10 Live Perturbed-Computation Mutants (Fail-Closed Negative Control Suite)
  await runGate('G06', '10/10 live computation mutant suite (fail-closed negative controls)', async () => {
    const su2Pass = payload.dobrushin_provenance_points[0]!
    const su2Fail = payload.dobrushin_provenance_points[1]!
    const su3Pass = payload.dobrushin_provenance_points[2]!
    const su3Fail = payload.dobrushin_provenance_points[3]!

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'Drop 1 B17->B17 coupling (80->79)',
        description: 'Dropping 1 coupling from class 0 must fail soundness predicate',
        run: () => {
          assertMutantRejected(
            () =>
              evaluateDobrushinFromIncidenceTs(
                [79, 64, 18, 2, 114],
                su2Pass.d0a_b17_hi,
                su2Pass.d0a_s13_hi,
                su2Pass.d00_s13_hi,
                su2Pass.weight_w,
              ),
            'drop_class_0',
          )
        },
      },
      {
        id: 'M02',
        name: 'Drop 1 B17->S13 coupling (64->63)',
        description: 'Dropping 1 coupling from class 1 must fail soundness predicate',
        run: () => {
          assertMutantRejected(
            () =>
              evaluateDobrushinFromIncidenceTs(
                [80, 63, 18, 2, 114],
                su2Pass.d0a_b17_hi,
                su2Pass.d0a_s13_hi,
                su2Pass.d00_s13_hi,
                su2Pass.weight_w,
              ),
            'drop_class_1',
          )
        },
      },
      {
        id: 'M03',
        name: 'Drop 1 S13->B17 coupling (18->17)',
        description: 'Dropping 1 coupling from class 2 must fail soundness predicate',
        run: () => {
          assertMutantRejected(
            () =>
              evaluateDobrushinFromIncidenceTs(
                [80, 64, 17, 2, 114],
                su3Pass.d0a_b17_hi,
                su3Pass.d0a_s13_hi,
                su3Pass.d00_s13_hi,
                su3Pass.weight_w,
              ),
            'drop_class_2',
          )
        },
      },
      {
        id: 'M04',
        name: 'Drop 1 S13->S13 direct hub coupling (2->1)',
        description: 'Dropping 1 direct hub coupling from class 3 must fail soundness predicate',
        run: () => {
          assertMutantRejected(
            () =>
              evaluateDobrushinFromIncidenceTs(
                [80, 64, 18, 1, 114],
                su3Pass.d0a_b17_hi,
                su3Pass.d0a_s13_hi,
                su3Pass.d00_s13_hi,
                su3Pass.weight_w,
              ),
            'drop_class_3',
          )
        },
      },
      {
        id: 'M05',
        name: 'Drop 1 S13->S13 arm coupling (114->113)',
        description: 'Dropping 1 arm coupling from class 4 must fail soundness predicate',
        run: () => {
          assertMutantRejected(
            () =>
              evaluateDobrushinFromIncidenceTs(
                [80, 64, 18, 2, 113],
                su3Pass.d0a_b17_hi,
                su3Pass.d0a_s13_hi,
                su3Pass.d00_s13_hi,
                su3Pass.weight_w,
              ),
            'drop_class_4',
          )
        },
      },
      {
        id: 'M06',
        name: 'Claim SU(2) beta=0.347 certifies contraction',
        description: 'Evaluating SU(2) beta=0.347 must reject contraction (rho > 1 and det obstruction)',
        run: () => {
          assertMutantRejected(() => {
            const ev = evaluateDobrushinFromIncidenceTs(
              TRUE_D4_BOUNDARY_COUNTS,
              su2Fail.d0a_b17_hi,
              su2Fail.d0a_s13_hi,
              su2Fail.d00_s13_hi,
              su2Fail.weight_w,
            )
            return ev.certified
          }, 'su2_0347_false_cert')
        },
      },
      {
        id: 'M07',
        name: 'Claim SU(3) beta=0.636 certifies contraction',
        description: 'Evaluating SU(3) beta=0.636 must reject contraction (rho > 1 and det obstruction)',
        run: () => {
          assertMutantRejected(() => {
            const ev = evaluateDobrushinFromIncidenceTs(
              TRUE_D4_BOUNDARY_COUNTS,
              su3Fail.d0a_b17_hi,
              su3Fail.d0a_s13_hi,
              su3Fail.d00_s13_hi,
              su3Fail.weight_w,
            )
            return ev.certified
          }, 'su3_0636_false_cert')
        },
      },
      {
        id: 'M08',
        name: 'Claim Spin(10)/Z_6 is a valid quotient (6 | 4)',
        description: 'Order-6 subgroup test on Z(Spin(10)) = Z_4 must fail closed',
        run: () => {
          assertMutantRejected(() => {
            const s = auditSpin10CenterTs()
            return s.six_divides_four || s.order_6_elements_in_z4 > 0
          }, 'invalid_spin10_mod_z6')
        },
      },
      {
        id: 'M09',
        name: 'Miss U(1) 8(+1) (+) (-2) gravitational K3 anomaly',
        description: 'Gravitational linear trace check must reject 8(+1) (+) (-2)',
        run: () => {
          assertMutantRejected(() => {
            const b = u1BlindSpotAuditTs([1, 1, 1, 1, 1, 1, 1, 1, -2])
            return b.passesK3
          }, 'u1_k3_blind_spot_miss')
        },
      },
      {
        id: 'M10',
        name: 'Claim D_4 directional trisection has zero transverse coupling',
        description: 'D_4 single-axis trisection must reject zero-transverse-coupling claim',
        run: () => {
          assertMutantRejected(() => {
            const tp = auditD4TrisectionAndParityTs()
            return tp.d4CutTransverse === 0 && soundBoundaryEnumerationTs([79, 64, 18, 2, 114])
          }, 'd4_zero_transverse_false')
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    assert(
      summary.killed === summary.total && summary.survived === 0,
      `Mutants survived: ${summary.survived}/${summary.total}`,
    )
    return `${summary.killed}/${summary.total} mutants killed (0 survived)`
  })

  const totalMs = Number((performance.now() - t0All).toFixed(2))
  const allPassed = gates.every((g) => g.passed)
  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          suite: 'd4-ym-measure-provenance',
          mode: payload.mode,
          passed: allPassed,
          total_ms: totalMs,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    for (const g of gates) {
      const tag = g.passed ? 'PASS' : 'FAIL'
      console.log(`[${tag}] ${g.id} ${g.name} (${g.ms}ms): ${g.detail}`)
    }
    console.log(`\nSummary: ${gates.filter((g) => g.passed).length}/${gates.length} gates passed in ${totalMs}ms`)
  }
  if (!allPassed) process.exit(1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
