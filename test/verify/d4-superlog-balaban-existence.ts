#!/usr/bin/env tsx
// Fail-closed verifier for d4-superlog-balaban-existence
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  analyzeD4TorusTreeGaugeTs,
  buildD4CartesianPeriodTorusTs,
  buildD4SimpleBasisTorusTs,
  evaluateGaplessCountermodelTs,
  evaluateOddBlockScheduleTs,
  evaluateSu2RandomTagKernelTs,
  evaluateSuperlogThresholdTs,
  evaluateTraceAnomalyIvTs,
  evaluateWickScaledTs,
  kappaGExactIvTs,
  su3ZBetaWeylTs,
  type D4SuperlogBalabanPayload,
} from '../../code/compute/physics/d4-superlog-balaban-existence'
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
  const rustDir = resolve(ROOT, 'code/compute/physics/d4-superlog-balaban-existence-rust')
  const targetPath = resolve(rustDir, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const payload = JSON.parse(readFileSync(targetPath, 'utf8')) as D4SuperlogBalabanPayload
  assert(payload.module === 'd4-superlog-balaban-existence', `Unexpected module: ${payload.module}`)

  // Gate 1: Lean 4.35.0 module structural & docstring hygiene guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/D4SuperlogBalabanExistenceAndChessboardRP.lean')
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
      'thm_dsbe_superlog_threshold_dominance_and_odd_block_schedule',
      'thm_dsbe_wf4_covariant_haar_random_tag_block_kernel',
      'thm_dsbe_d4_tree_gauge_determinant_count_zero_log_beta_per_site',
      'thm_dsbe_chessboard_root_decoupling_and_trace_anomaly_nonfreeness',
      'thm_dsbe_verified_certificates_and_tier_c_mass_gap_independence',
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
    return `5/5 thm_dsbe_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // Gate 2: Pillar 1A super-logarithmic threshold dominance & Rust vs TS Iv parity
  await runGate('G02', 'Pillar 1A super-logarithmic threshold dominance and Iv parity', () => {
    const ladder = payload.pillar1_superlog_and_schedule.threshold_ladder
    assert(ladder.length >= 10, `Expected >= 10 beta ladder points (got ${ladder.length})`)
    for (const row of ladder) {
      const ts = evaluateSuperlogThresholdTs(row.beta)
      assertRelClose(row.u_lo, ts.u_lo, 1e-11, `u_lo@${row.beta}`)
      assertRelClose(row.p_lo, ts.p_lo, 1e-10, `p_lo@${row.beta}`)
      assertRelClose(row.p_sq_lo, ts.p_sq_lo, 1e-10, `p_sq_lo@${row.beta}`)
      assertRelClose(row.t_lo, ts.t_lo, 1e-10, `t_lo@${row.beta}`)
      assert(row.beats_poly_k4_c100 === ts.beats_poly_k4_c100, `k4 mismatch @ ${row.beta}`)
      assert(row.beats_poly_k8_c100 === ts.beats_poly_k8_c100, `k8 mismatch @ ${row.beta}`)
      assert(row.beats_poly_k12_c100 === ts.beats_poly_k12_c100, `k12 mismatch @ ${row.beta}`)
    }
    const last = ladder[ladder.length - 1]!
    assert(last.beats_poly_k4_c100 && last.beats_poly_k8_c100 && last.beats_poly_k12_c100,
      'Superlog P(beta)^2 must dominate k=4,8,12 at beta=1e300')
    assert(last.t_hi < 1e-100, `t(1e300) must shrink below 1e-100 (got ${last.t_hi})`)
    assert(last.peierls_crushing_k12_c100_ub < 1e-250,
      `Peierls crushing factor must be < 1e-250 (got ${last.peierls_crushing_k12_c100_ub})`)
    return `10/10 Iv ladder points match TS (<1e-10), P(1e300)^2=${last.p_sq_lo.toExponential(2)} beats k=4,8,12, t=${last.t_hi.toExponential(2)}`
  })

  // Gate 3: Pillar 1B slowly growing odd block-ratio schedule & asymptotic freedom kappa_G
  await runGate('G03', 'Pillar 1B odd block-ratio schedule and kappa_G Iv parity', () => {
    const p1 = payload.pillar1_superlog_and_schedule
    const k2 = kappaGExactIvTs(2)
    const k3 = kappaGExactIvTs(3)
    assertClose(p1.kappa_su2_lo, k2.lo, 1e-11, 'kappa_su2_lo')
    assertClose(p1.kappa_su3_lo, k3.lo, 1e-11, 'kappa_su3_lo')
    assert(p1.schedule_ratio_monotone_decreasing, 'log L_m / log D_m must be strictly decreasing')
    const sched = p1.odd_block_schedule
    assert(sched.length >= 5, `Expected >= 5 schedule points (got ${sched.length})`)
    for (let i = 0; i < sched.length; i += 1) {
      const s = sched[i]!
      const ts = evaluateOddBlockScheduleTs(s.n_steps)
      assert(s.all_odd_ge_3 && ts.all_odd_ge_3, `Non-odd ratio at N=${s.n_steps}`)
      assertRelClose(s.log_d_lo, ts.log_d_lo, 1e-11, `log_d@${s.n_steps}`)
      assertRelClose(s.ratio_log_l_over_log_d_hi, ts.ratio_log_l_over_log_d_hi, 1e-11, `ratio@${s.n_steps}`)
      assertRelClose(s.cum_error_ratio_hi, ts.cum_error_ratio_hi, 1e-11, `cum_err@${s.n_steps}`)
      assertRelClose(s.beta_su2_lo, ts.beta_su2_lo, 1e-11, `beta_su2@${s.n_steps}`)
      assertRelClose(s.beta_su3_lo, ts.beta_su3_lo, 1e-11, `beta_su3@${s.n_steps}`)
      if (i > 0) {
        assert(s.cum_error_ratio_hi < sched[i - 1]!.cum_error_ratio_hi,
          `cum_error_ratio not decreasing at N=${s.n_steps}`)
      }
    }
    const last = sched[sched.length - 1]!
    assert(last.ratio_log_l_over_log_d_hi < 0.02,
      `Final log L / log D must be < 0.02 (got ${last.ratio_log_l_over_log_d_hi})`)
    return `${sched.length} odd schedules verified, final log(L)/log(D)=${last.ratio_log_l_over_log_d_hi.toExponential(3)}, kappa_SU3=${p1.kappa_su3_lo.toFixed(6)}`
  })

  // Gate 4: Pillar 2 W(F_4)-covariant Haar-normalized random-tag block kernel (SU(2) & SU(3))
  await runGate('G04', 'Pillar 2 W(F_4)-covariant Haar random-tag block kernel on SU(2) and SU(3)', () => {
    const p2 = payload.pillar2_random_tag_kernel
    assert(p2.su2_z_beta_bessel_vs_gl_err < 1e-14,
      `SU(2) Bessel vs GL error too large: ${p2.su2_z_beta_bessel_vs_gl_err}`)
    const su3ZTs = su3ZBetaWeylTs(2.0, 24)
    assertClose(p2.su3_z_beta_at_2, su3ZTs, 1e-11, 'su3_z_beta_at_2')
    assert(p2.regimes.length === 3, `Expected 3 regimes (got ${p2.regimes.length})`)
    for (const r of p2.regimes) {
      assert(r.lambda_sum_err < 1e-14, `${r.regime} lambda_sum_err=${r.lambda_sum_err}`)
      assert(r.su2_haar_integral_err_max < 1e-10, `${r.regime} su2_haar_err=${r.su2_haar_integral_err_max}`)
      assert(r.su2_wf4_cov_err_max < 1e-13, `${r.regime} su2_wf4_cov=${r.su2_wf4_cov_err_max}`)
      assert(r.su2_partition_preservation_err < 1e-10, `${r.regime} su2_z_pres=${r.su2_partition_preservation_err}`)
      assert(r.su3_unitarity_err_max < 1e-13, `${r.regime} su3_unitarity=${r.su3_unitarity_err_max}`)
      assert(r.su3_det_err_max < 1e-13, `${r.regime} su3_det=${r.su3_det_err_max}`)
      assert(r.su3_haar_integral_err_max < 1e-12, `${r.regime} su3_haar_err=${r.su3_haar_integral_err_max}`)
      assert(r.su3_wf4_cov_err_max < 1e-13, `${r.regime} su3_wf4_cov=${r.su3_wf4_cov_err_max}`)
    }
    const tsWild = evaluateSu2RandomTagKernelTs({ regime: 'wild_large_field', bk: 2.0, nTheta: 20, nPhi: 14 })
    assert(tsWild.integralErr < 1e-11 && tsWild.wf4CovErr < 1e-14,
      `TS wild_large_field kernel failed: intErr=${tsWild.integralErr}, covErr=${tsWild.wf4CovErr}`)
    return `3/3 regimes (incl. wild_large_field delta=1.85): SU(2) Haar err <= ${Math.max(...p2.regimes.map((x) => x.su2_haar_integral_err_max)).toExponential(2)}, SU(3) Haar err <= ${Math.max(...p2.regimes.map((x) => x.su3_haar_integral_err_max)).toExponential(2)}`
  })

  // Gate 5: Pillar 3 Live 4D D_4 Torus Tree-Gauge Determinant Count (11c + 1 -> 4 Torus Wraps)
  await runGate('G05', 'Pillar 3 live 4D D_4 torus tree-gauge count (11c+1 -> 4 wraps, zero log beta/site)', () => {
    const tori = payload.pillar3_d4_tree_gauge.tori
    assert(tori.length >= (ALLOW_SMOKE ? 2 : 3), `Expected >= ${ALLOW_SMOKE ? 2 : 3} D_4 tori`)
    for (const t of tori) {
      const c = t.c_sites
      assert(t.e_edges === 12 * c, `${t.label}: E != 12c`)
      assert(t.f_triangles === 32 * c, `${t.label}: F != 32c`)
      assert(t.tree_edges === c - 1, `${t.label}: T != c - 1`)
      assert(t.free_cotree_links === 11 * c + 1, `${t.label}: free != 11c + 1`)
      assert(t.peeled_triangle_links === 11 * c - 3, `${t.label}: peeled != 11c - 3`)
      assert(t.unwrapped_torus_holonomies === 4, `${t.label}: wraps != 4 (got ${t.unwrapped_torus_holonomies})`)
      assert(t.peeling_triangular_verified, `${t.label}: unit-Jacobian triangularity failed`)
      if (t.f2_triangle_rank !== null) {
        assert(t.f2_triangle_rank === 11 * c - 3 && t.f2_betti_1 === 4,
          `${t.label}: F_2 homology mismatch rank=${t.f2_triangle_rank}, b1=${t.f2_betti_1}`)
      }
    }
    // Independent TS torus construction & peeling parity on c=81 and c=128
    const ts81 = analyzeD4TorusTreeGaugeTs(buildD4SimpleBasisTorusTs(3))
    const ts128 = analyzeD4TorusTreeGaugeTs(buildD4CartesianPeriodTorusTs(4))
    assert(ts81.free_cotree_links === 892 && ts81.peeled_triangle_links === 888 && ts81.unwrapped_torus_holonomies === 4 && ts81.peeling_triangular_verified,
      'TS c=81 tree-gauge peeling mismatch')
    assert(ts128.free_cotree_links === 1409 && ts128.peeled_triangle_links === 1405 && ts128.unwrapped_torus_holonomies === 4 && ts128.peeling_triangular_verified,
      'TS c=128 tree-gauge peeling mismatch')
    assertClose(tori[0]!.su3_chessboard_root_factor_hi, ts81.su3_chessboard_root_factor_hi, 1e-11, 'c=81 su3 root')
    assertClose(tori[1]!.su3_chessboard_root_factor_hi, ts128.su3_chessboard_root_factor_hi, 1e-11, 'c=128 su3 root')
    return `${tori.length} D_4 tori (${tori.map((x) => `c=${x.c_sites}`).join(', ')}): exact 11c+1 = (11c-3) + 4 wraps, unit-Jacobian peeling + F_2 b_1=4 verified`
  })

  // Gate 6: Pillar 4A Chessboard decoupling & Trace-Anomaly Non-Freeness Obstruction
  await runGate('G06', 'Pillar 4A chessboard decoupling and trace-anomaly non-freeness obstruction', () => {
    const p4 = payload.pillar4_chessboard_trace_anomaly_and_honesty
    const tr2 = evaluateTraceAnomalyIvTs(3)
    const tr3 = evaluateTraceAnomalyIvTs(8)
    assertClose(p4.trace_anomaly_su2_lo, tr2.lo, 1e-12, 'trace_anomaly_su2_lo')
    assertClose(p4.trace_anomaly_su3_lo, tr3.lo, 1e-12, 'trace_anomaly_su3_lo')
    assert(p4.chessboard_c65536_su2_root_hi < 1.0005, `c=65536 SU(2) root factor too large`)
    assert(p4.chessboard_c65536_su3_root_hi < 1.001, `c=65536 SU(3) root factor too large`)

    const wick = p4.wick_obstruction_ladder
    assert(wick.length === 5, `Expected 5 Wick obstruction points`)
    const smallest = wick[wick.length - 1]!
    assertClose(smallest.ym_scaled_su3, tr3.lo, 1e-11, 'ym_scaled_su3')
    assert(smallest.free_maxwell_a_neg8_k0_scaled > 1000, 'Free Maxwell a=-8,k=0 must diverge > 1000 at r=1e-32')
    assert(smallest.free_log1_a_neg8_k1_scaled > 50000, 'Wick a=-8,k=1 must diverge > 5e4 at r=1e-32')
    assert(smallest.subleading_a_neg7_k3_scaled < 1e-20, 'Subleading a=-7,k=3 must vanish < 1e-20 at r=1e-32')
    return `9/pi^4=${p4.trace_anomaly_su2_lo.toFixed(6)}, 24/pi^4=${p4.trace_anomaly_su3_lo.toFixed(6)}, c=65536 SU(3) root=${p4.chessboard_c65536_su3_root_hi.toFixed(6)}, Wick profiles diverge/vanish cleanly`
  })

  // Gate 7: Pillar 4B Tier C Mass-Gap Independence Countermodel & Honesty Flags
  await runGate('G07', 'Pillar 4B Tier C gapless countermodel and candid Clay honesty flags', () => {
    const p4 = payload.pillar4_chessboard_trace_anomaly_and_honesty
    const cm = p4.gapless_countermodel
    assert(cm.length === 5, `Expected 5 gapless countermodel delta points`)
    for (const row of cm) {
      const ts = evaluateGaplessCountermodelTs(row.delta_candidate)
      assert(row.mu_below_delta > 0 && row.mu_over_delta_sq <= 0.5,
        `Invalid mu bound at Delta=${row.delta_candidate}`)
      assert(row.exceeds_exp_bound && ts.exceeds_exp_bound,
        `Gapless countermodel failed to refute Delta=${row.delta_candidate}`)
      assertRelClose(row.g_at_s, ts.g_at_s, 1e-12, `g_at_s@${row.delta_candidate}`)
      assertRelClose(row.exp_bound_at_s, ts.exp_bound_at_s, 1e-11, `exp_bound@${row.delta_candidate}`)
    }
    const h = p4.tier_c_honesty
    assert(h.uv_existence_decoupled_from_crossover === true, 'uv_existence_decoupled_from_crossover must be true')
    assert(h.mass_gap_proved === false, 'mass_gap_proved must be candidly false')
    assert(h.infinite_volume_uniqueness_proved === false, 'infinite_volume_uniqueness_proved must be candidly false')
    assert(h.crossover_window_closed === false, 'crossover_window_closed must be candidly false')
    return `5/5 gapless Delta refutations verified (mu/u^2 <= 0.5), Tier C honesty flags strictly candid`
  })

  // Gate 8: 10/10 Live Perturbed-Computation Mutant Suite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'downgrade_superlog_to_polylog_k2',
      description: 'Replacing P(beta)=exp((log log beta)^2) with polylog (log beta)^2 fails to beat 100*(log beta)^8 and ^12',
      run: () => {
        const mut = evaluateSuperlogThresholdTs(1e300, { downgradeToPolylogPower: 2 })
        assertMutantRejected(
          () => mut.beats_poly_k8_c100 && mut.beats_poly_k12_c100,
          'M01 superlog beats polylog k=8,12',
        )
      },
    },
    {
      id: 'M02',
      name: 'freeze_block_ratio_to_constant_3',
      description: 'Freezing block ratio L_m = 3 prevents cumulative non-one-loop error ratio N*D_err/log D_N from decaying below 1',
      run: () => {
        const mut = evaluateOddBlockScheduleTs(128, { fixedBlockRatio: 3 })
        assertMutantRejected(
          () => mut.cum_error_ratio_hi < 0.5,
          'M02 growing odd block ratio forces N*D_err/log D_N -> 0',
        )
      },
    },
    {
      id: 'M03',
      name: 'even_block_ratio_breaks_odd_schedule',
      description: 'Using even block ratios L_m = 2m + 4 violates odd block-ratio schedule invariant',
      run: () => {
        const mut = evaluateOddBlockScheduleTs(16, { evenBlockRatio: true })
        assertMutantRejected(() => mut.all_odd_ge_3, 'M03 odd block ratio schedule')
      },
    },
    {
      id: 'M04',
      name: 'corrupt_su2_z_beta_normalization',
      description: 'Perturbing Z_beta normalization by 5% breaks exact Haar unit integral int k_beta dV = 1',
      run: () => {
        const mut = evaluateSu2RandomTagKernelTs({
          regime: 'wild_large_field',
          bk: 2.0,
          corruptZBetaScale: 1.05,
        })
        assertMutantRejected(() => mut.integralErr < 1e-6, 'M04 exact SU(2) Haar normalization')
      },
    },
    {
      id: 'M05',
      name: 'unnormalize_random_tag_weights',
      description: 'Scaling random-tag probabilities lambda by 0.92 destroys exact unit normalization and partition preservation',
      run: () => {
        const mut = evaluateSu2RandomTagKernelTs({
          regime: 'transition_blend',
          bk: 2.0,
          unnormalizedLambdaScale: 0.92,
        })
        assertMutantRejected(
          () => mut.lambdaSumErr < 1e-12 && mut.integralErr < 1e-6,
          'M05 sum lambda = 1 normalization',
        )
      },
    },
    {
      id: 'M06',
      name: 'asymmetric_axial_weights_break_wf4_covariance',
      description: 'Using non-uniform axial-gauge fallback weights breaks W(F_4) permutation covariance on wild large-field patches',
      run: () => {
        const mut = evaluateSu2RandomTagKernelTs({
          regime: 'wild_large_field',
          bk: 2.0,
          breakWf4PathWeights: true,
        })
        assertMutantRejected(() => mut.wf4CovErr < 1e-10, 'M06 W(F_4) covariance')
      },
    },
    {
      id: 'M07',
      name: 'inject_noncontractible_wrap_cycles_on_l3_d4_torus',
      description: 'Including non-contractible length-3 torus wrap cycles destroys exact b_1(T^4) = 4 topological holonomy count',
      run: () => {
        const gMut = buildD4SimpleBasisTorusTs(3, { includeNonContractibleWrapCycles: true })
        const res = analyzeD4TorusTreeGaugeTs(gMut)
        assertMutantRejected(
          () => res.unwrapped_torus_holonomies === 4 && res.f_triangles === 32 * res.c_sites,
          'M07 exact b_1(T^4) = 4 contractible D_4 triangle peeling',
        )
      },
    },
    {
      id: 'M08',
      name: 'naive_per_site_log_beta_chessboard_blowup',
      description: 'Omitting tree-gauge 11c cancellation leaves per-site beta^{O(1)} blowup instead of converging to 1',
      run: () => {
        const res = analyzeD4TorusTreeGaugeTs(buildD4SimpleBasisTorusTs(3), {
          naivePerSiteLogBeta: true,
        })
        assertMutantRejected(
          () => res.su2_chessboard_root_factor_hi < 2.0 && res.su3_chessboard_root_factor_hi < 3.0,
          'M08 zero log(beta) per site chessboard root bound',
        )
      },
    },
    {
      id: 'M09',
      name: 'wick_maxwell_profile_fails_trace_anomaly_limit',
      description: 'A free Maxwell Wick profile r^{-8} fails to converge to the finite trace-anomaly constant 24/pi^4 as r -> 0',
      run: () => {
        const target = evaluateTraceAnomalyIvTs(8).lo
        const scaled = evaluateWickScaledTs(-8, 0, 1e-32, target)
        assertMutantRejected(
          () => Math.abs(scaled - target) < 1.0,
          'M09 trace-anomaly non-freeness obstruction',
        )
      },
    },
    {
      id: 'M10',
      name: 'artificial_gap_breaks_gapless_countermodel',
      description: 'Adding an artificial spectral gap Delta_0 = 0.2 fails the gapless countermodel refutation at Delta = 0.1',
      run: () => {
        const mut = evaluateGaplessCountermodelTs(0.1, 10.0, { addArtificialGap: 0.2 })
        assertMutantRejected(
          () => mut.mu_below_delta > 0 && mut.exceeds_exp_bound,
          'M10 gapless countermodel refutes positive mass gap',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G08', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 10, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // Gate 9: Repo hygiene leak scan & runtime/RSS budget
  await runGate('G09', 'Repo hygiene leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/D4SuperlogBalabanExistenceAndChessboardRP.lean',
      'code/compute/physics/d4-superlog-balaban-existence-rust/Cargo.toml',
      'code/compute/physics/d4-superlog-balaban-existence-rust/src/main.rs',
      'code/compute/physics/d4-superlog-balaban-existence.ts',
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
          module: 'd4-superlog-balaban-existence',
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
    console.log(`\n=== d4-superlog-balaban-existence (${payload.mode}) ===`)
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
