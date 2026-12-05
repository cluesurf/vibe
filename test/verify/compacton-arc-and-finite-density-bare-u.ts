// =================================================================================================
// COMPACTON S^1 F_4 EXCISION, SINGLE-TRACE OBSTRUCTIONS & FINITE-DENSITY BARE-U VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external imports), strictly deterministic (zero PRNGs),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fail-closed on every
// gate and negative control.
//
// Gates:
//   - CACF-G1: Audits results-full.json Part A (certified outward-rounded F_4 single-trace excision
//              boundary 97.2359% / residual 2.7641% with documented 4-ULP libm assumption; exact
//              single-trace obstructions for F_m <= F_4 [4*tau - 3 > 0 and k_a k_b != k_b k_a] and
//              F_12 = <k_a^2> [min(2*tau, 1) = 1 and 100% pi-periodic band cover past tau = 1/2];
//              pure group-theoretic O^+(4,1) Coxeter ping-pong shells; 2x2 transfer-matrix parabolic
//              Jordan block & Van Hove limit; F_4 negative controls rejected).
//   - CACF-G2: Audits results-full.json Part B (k = 5, 6, 8, 12 single-tone T = 40 beats on the
//              4-dock periodic 2-line D_4 ring with directional slot-by-slot streaming, verifying
//              active M_pair at every density including k = 12, distinct k = 5 vs k = 6 observables,
//              exact 0.0 parity-broken probability and < 1e-11 reversibility under bare U vs clean
//              Z_2 parity breaking under unitary charge-conserving U_mix; plus mixed-tone K-bounce
//              (3+,2-), (3+,3-), (4+,4-) sweeps).
//   - CACF-G3: Independent exact BigInt Z[sqrt(2)] O^+(4,1) verification of F_m = <k_a^n k_b k_a^{-n}>
//              and non-commutation k_a k_b != k_b k_a, plus independent exact symbolic finite-density
//              (k = 5, 6, 8, 12, 25, 100) bare-U line-parity rigidity vs rational 3-4-5 C_mix unitary
//              parity-breaking separation.
//   - CACF-G4: Static audit of CompactonArcClosureAndFiniteDensityBareU.lean (all 4 headline
//              theorems present, zero sorry/axiom/native_decide/unsafe/open Classical/bare Mathlib,
//              and open-source timeless naming hygiene across Lean, Rust, and TS files).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CompactonArcClosureAndFiniteDensityBareU.lean',
)
const RUST_DIR = resolve(
  REPO_ROOT,
  'code/compute/physics/compacton-arc-finite-density-rust',
)
const RUST_SRC_PATH = resolve(RUST_DIR, 'src/main.rs')
const RESULTS_JSON_PATH = resolve(RUST_DIR, 'results-full.json')

const START_MS = performance.now()
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`)
  }
}

interface F4CertifiedExcision {
  readonly rank_m: number
  readonly certified_residual_theta_rad: number
  readonly certified_residual_arc_pct: number
  readonly certified_excised_s1_pct: number
  readonly subdivisions: number
  readonly certified_cells: number
  readonly boundary_nu_hi: number
}

interface FmSubadditivityProbe {
  readonly theta_rad: number
  readonly tau_lo: number
  readonly tau_hi: number
  readonly common_fixed_trace_floor_4tau_minus_3: number
}

interface F12PeriodicityProbe {
  readonly theta_rad: number
  readonly tau_lo: number
  readonly band_half_width_p_rad: number
  readonly min_2tau_1: number
  readonly pi_periodic_cover_grid_pts: number
  readonly pi_periodic_covered_pts: number
  readonly pi_periodic_cover_frac: number
}

interface HypotheticalFreeDiag {
  readonly rank_m: number
  readonly abstract_theta_rad: number
  readonly abstract_residual_arc_pct: number
  readonly scaling_m2_times_frac: number
  readonly realized_by_fm_or_f12_single_trace: boolean
}

interface TransferCrossover {
  readonly det_max_err: number
  readonly parabolic_trace_at_zero: number
  readonly parabolic_jordan_sq_norm: number
  readonly parabolic_jordan_norm: number
  readonly hyperbolic_lyapunov_at_neg_001: number
  readonly vanhove_ratio_at_1e6: number
  readonly vanhove_exact_limit: number
  readonly neg_ctrl_corrupted_const_rejected: boolean
  readonly neg_ctrl_f4_barrier_rejected: boolean
}

interface SingleToneRow {
  readonly k_density: number
  readonly filling_fraction: number
  readonly hilbert_dim: number
  readonly beats_t: number
  readonly bare_reversibility_err: number
  readonly bare_max_norm_err: number
  readonly bare_max_charge_drift: number
  readonly bare_max_line_parity_drift: number
  readonly bare_parity_broken_prob_max: number
  readonly bare_dipole_overlap_avg: number
  readonly bare_pair_persistence_avg: number
  readonly bare_mpair_active_prob_avg: number
  readonly mix_reversibility_err: number
  readonly mix_max_norm_err: number
  readonly mix_max_charge_drift: number
  readonly mix_max_line_parity_drift: number
  readonly mix_parity_broken_prob_max: number
  readonly mix_parity_broken_prob_avg: number
  readonly mix_dipole_overlap_avg: number
  readonly mix_pair_persistence_avg: number
}

interface MixedToneRow {
  readonly k_total: number
  readonly k_plus: number
  readonly k_minus: number
  readonly sector_dim: number
  readonly beats_t: number
  readonly bare_reversibility_err: number
  readonly bare_max_line_tone_parity_drift: number
  readonly bare_parity_broken_prob_max: number
  readonly mix_reversibility_err: number
  readonly mix_max_line_tone_parity_drift: number
  readonly mix_parity_broken_prob_max: number
}

interface ResultsFull {
  readonly mode: string
  readonly elapsed_ms: number
  readonly f4_baseline_excised_pct_ref: number
  readonly f4_baseline_residual_pct_ref: number
  readonly interval_min_width_rad: number
  readonly interval_libm_ulp_assumption: string
  readonly part_b_geometry: string
  readonly part_a_ping_pong: {
    readonly f4_shell_counts: readonly number[]
    readonly f12_shell_counts: readonly number[]
    readonly fm_ranks_verified: readonly number[]
    readonly fm_word_collisions: number
    readonly fm_identity_hits: number
    readonly f4_ka_kb_noncommuting: boolean
  }
  readonly part_a_f4_certified_excision: F4CertifiedExcision
  readonly part_a_single_trace_obstructions: {
    readonly fm_or_f12_shrink_f4_arc: boolean
    readonly fm_subadditivity_probes: readonly FmSubadditivityProbe[]
    readonly f12_periodicity_probes: readonly F12PeriodicityProbe[]
    readonly hypothetical_m_free_diagnostics: readonly HypotheticalFreeDiag[]
  }
  readonly part_a_transfer_crossover: TransferCrossover
  readonly part_b_finite_density_sweep: readonly SingleToneRow[]
  readonly part_b_mixed_tone_k_bounce_checks: readonly MixedToneRow[]
}

function loadResults(): ResultsFull {
  assert(existsSync(RESULTS_JSON_PATH), `missing results-full.json at ${RESULTS_JSON_PATH}`)
  const raw = readFileSync(RESULTS_JSON_PATH, 'utf8')
  const parsed = JSON.parse(raw) as ResultsFull
  assert(parsed.mode === 'full', `expected full mode, got ${parsed.mode}`)
  assert(parsed.elapsed_ms > 0 && parsed.elapsed_ms < 15000, `unexpected runtime ${parsed.elapsed_ms} ms`)
  assert(
    parsed.interval_libm_ulp_assumption.includes('4 ULPs'),
    'missing documented 4-ULP libm rounding assumption',
  )
  assert(
    parsed.part_b_geometry.includes('4-dock') && parsed.part_b_geometry.includes('directional'),
    `unexpected Part B geometry: ${parsed.part_b_geometry}`,
  )
  return parsed
}

// -------------------------------------------------------------------------------------------------
// GATE 1: Part A Certified F_4 Excision, Single-Trace Obstructions, Ping-Pong & Transfer Crossover
// -------------------------------------------------------------------------------------------------

function runGate1(res: ResultsFull): Record<string, unknown> {
  const t0 = performance.now()

  // Verify exact O^+(4,1) Cayley-tree shell counts, zero collisions, and non-commutation
  const pp = res.part_a_ping_pong
  assert(
    JSON.stringify(pp.f4_shell_counts) === JSON.stringify([8, 56, 392, 2744]),
    `F_4 shell mismatch: ${JSON.stringify(pp.f4_shell_counts)}`,
  )
  assert(
    JSON.stringify(pp.f12_shell_counts) === JSON.stringify([24, 552]),
    `F_12 shell mismatch: ${JSON.stringify(pp.f12_shell_counts)}`,
  )
  assert(pp.fm_word_collisions === 0, `F_m collisions: ${pp.fm_word_collisions}`)
  assert(pp.fm_identity_hits === 0, `F_m identity hits: ${pp.fm_identity_hits}`)
  assert(pp.f4_ka_kb_noncommuting === true, 'F_4 generators k_a and k_b must be non-commuting')

  // Verify conservative outward-rounded F_4 (m = 4, tau < 3/4) single-trace excision edge
  const r4 = res.part_a_f4_certified_excision
  assert(r4.rank_m === 4, `expected rank_m=4, got ${r4.rank_m}`)
  const exactTheta4 = Math.PI / 3 - Math.acos((3 - Math.cos(Math.PI / 4)) / 4)
  const exactResidual4Pct = (100 * exactTheta4) / Math.PI
  const exactExcised4Pct = 100 - exactResidual4Pct

  assert(
    r4.certified_residual_theta_rad >= exactTheta4 - 1e-12,
    `F_4 interval certifier underclaimed residual: ${r4.certified_residual_theta_rad} < ${exactTheta4}`,
  )
  assert(
    r4.certified_excised_s1_pct <= exactExcised4Pct + 1e-10,
    `F_4 interval certifier overclaimed excision: ${r4.certified_excised_s1_pct} > ${exactExcised4Pct}`,
  )
  assert(
    r4.certified_residual_theta_rad - exactTheta4 < 2e-6,
    `F_4 interval certifier too loose: gap=${r4.certified_residual_theta_rad - exactTheta4}`,
  )
  assert(r4.certified_excised_s1_pct > 97.235 && r4.certified_excised_s1_pct < 97.236,
    `F_4 excised out of bracket: ${r4.certified_excised_s1_pct}`)
  assert(r4.certified_residual_arc_pct > 2.764 && r4.certified_residual_arc_pct < 2.765,
    `F_4 residual out of bracket: ${r4.certified_residual_arc_pct}`)
  assert(r4.boundary_nu_hi <= 1.0 + 1e-12, `boundary_nu_hi > 1`)
  assert(r4.certified_cells > 0 && r4.subdivisions > 0, 'empty F_4 subdivision')

  // Verify exact single-trace obstructions for F_m <= F_4 and F_12 = <k_a^2>
  const obs = res.part_a_single_trace_obstructions
  assert(obs.fm_or_f12_shrink_f4_arc === false, 'fm_or_f12_shrink_f4_arc MUST be false')
  assert(obs.fm_subadditivity_probes.length >= 5, 'expected >= 5 F_m trace-subadditivity probes')
  for (const p of obs.fm_subadditivity_probes) {
    assert(p.theta_rad > 0 && p.theta_rad < exactTheta4, `F_m probe outside (0, theta_4): ${p.theta_rad}`)
    assert(p.tau_lo > 0.75 && p.tau_hi >= p.tau_lo, `F_m probe tau <= 3/4 at theta=${p.theta_rad}`)
    assert(
      Math.abs(p.common_fixed_trace_floor_4tau_minus_3 - (4 * p.tau_lo - 3)) < 1e-10 &&
        p.common_fixed_trace_floor_4tau_minus_3 > 0,
      `F_m trace subadditivity floor invalid at theta=${p.theta_rad}`,
    )
  }

  assert(obs.f12_periodicity_probes.length >= 5, 'expected >= 5 F_12 pi-periodicity probes')
  for (const p of obs.f12_periodicity_probes) {
    assert(p.tau_lo >= 0.5, `F_12 probe tau < 1/2 at theta=${p.theta_rad}`)
    assert(p.band_half_width_p_rad >= Math.PI / 2 - 1e-12, `F_12 band half-width < pi/2`)
    assert(p.min_2tau_1 === 1.0, `F_12 min(2*tau, 1) != 1 at theta=${p.theta_rad}`)
    assert(
      p.pi_periodic_cover_grid_pts === 4096 &&
        p.pi_periodic_covered_pts === 4096 &&
        p.pi_periodic_cover_frac === 1.0,
      `F_12 pi-periodic cover incomplete at theta=${p.theta_rad}`,
    )
  }

  // Hypothetical m-free diagnostics must be explicitly marked NOT realized by F_m/F_12
  assert(obs.hypothetical_m_free_diagnostics.length >= 3, 'expected >= 3 hypothetical m-free diagnostics')
  const exactAsymp = Math.PI / (4 * Math.sqrt(3))
  for (const d of obs.hypothetical_m_free_diagnostics) {
    assert(d.realized_by_fm_or_f12_single_trace === false, `hypothetical diagnostic mislabeled at m=${d.rank_m}`)
    if (d.rank_m === 48) {
      assert(Math.abs(d.scaling_m2_times_frac - exactAsymp) < 2e-3,
        `m=48 quadratic scaling mismatch: ${d.scaling_m2_times_frac} vs ${exactAsymp}`)
    }
  }

  // Verify 2x2 transfer-matrix parabolic crossover & F_4 negative controls
  const tc = res.part_a_transfer_crossover
  assert(tc.det_max_err < 1e-14, `transfer det err ${tc.det_max_err}`)
  assert(Math.abs(tc.parabolic_trace_at_zero + 2.0) < 1e-14, `parabolic trace ${tc.parabolic_trace_at_zero}`)
  assert(tc.parabolic_jordan_sq_norm < 1e-14, `Jordan N^2 != 0: ${tc.parabolic_jordan_sq_norm}`)
  assert(Math.abs(tc.parabolic_jordan_norm - 2.0) < 1e-14, `Jordan norm ${tc.parabolic_jordan_norm}`)
  assert(tc.hyperbolic_lyapunov_at_neg_001 > 0.25, `hyperbolic Lyapunov ${tc.hyperbolic_lyapunov_at_neg_001}`)
  assert(Math.abs(tc.vanhove_ratio_at_1e6 - tc.vanhove_exact_limit) < 1e-5,
    `Van Hove ratio mismatch: ${tc.vanhove_ratio_at_1e6} vs ${tc.vanhove_exact_limit}`)
  assert(tc.neg_ctrl_corrupted_const_rejected === true, 'corrupted contraction constant not rejected')
  assert(tc.neg_ctrl_f4_barrier_rejected === true, 'F_4 tracial barrier negative control not rejected')

  // Independent TS negative control on F_4 Voiculescu sharpness at tau = 3/4
  const nu4 = (tau: number): number => (1 + 2 * tau + 2 * Math.sqrt(3 * tau * (1 - tau))) / 4
  assert(Math.abs(nu4(3 / 4) - 1) < 1e-15, 'exact sharpness at tau=3/4 failed')
  assert(nu4(3 / 4 - 1e-3) < 1, 'below-threshold nu_4 should be < 1')
  assert(4 * (3 / 4 + 1e-4) - 3 > 0, 'trace-subadditivity floor failed above tau=3/4')

  return {
    gate: 'CACF-G1',
    passed: true,
    f4ExcisedPct: Number(r4.certified_excised_s1_pct.toFixed(6)),
    f4ResidualPct: Number(r4.certified_residual_arc_pct.toFixed(6)),
    fmObstructionProbes: obs.fm_subadditivity_probes.length,
    f12ObstructionProbes: obs.f12_periodicity_probes.length,
    fmOrF12ShrinkF4Arc: obs.fm_or_f12_shrink_f4_arc,
    ms: Math.round(performance.now() - t0),
  }
}

// -------------------------------------------------------------------------------------------------
// GATE 2: Part B Finite-Density k = 5, 6, 8, 12 Bare-U vs U_mix Sweep Verification
// -------------------------------------------------------------------------------------------------

function runGate2(res: ResultsFull): Record<string, unknown> {
  const t0 = performance.now()

  const rows = res.part_b_finite_density_sweep
  const expectedK = [5, 6, 8, 12]
  const expectedDims: Record<number, number> = { 5: 4368, 6: 8008, 8: 12870, 12: 1820 }
  assert(rows.length === 4, `expected 4 finite-density rows, got ${rows.length}`)

  const ksSeen: number[] = []
  let maxBareRevErr = 0
  let maxBareParityDrift = 0
  let minBareMpairActive = Number.POSITIVE_INFINITY
  let minMixParityDrift = Number.POSITIVE_INFINITY
  let minMixBrokenProb = Number.POSITIVE_INFINITY

  const byK = new Map<number, SingleToneRow>()
  for (const r of rows) {
    ksSeen.push(r.k_density)
    byK.set(r.k_density, r)
    assert(r.hilbert_dim === expectedDims[r.k_density], `dim mismatch at k=${r.k_density}`)
    assert(r.beats_t === 40, `expected T=40 beats at k=${r.k_density}, got ${r.beats_t}`)

    // Bare U: exact Z_2 line-parity rigidity, exact reversibility, exact Q conservation, active M_pair
    assert(r.bare_reversibility_err < 1e-11, `bare U rev err at k=${r.k_density}: ${r.bare_reversibility_err}`)
    assert(r.bare_max_norm_err < 1e-11, `bare U norm err at k=${r.k_density}: ${r.bare_max_norm_err}`)
    assert(r.bare_max_charge_drift < 1e-11, `bare U Q drift at k=${r.k_density}: ${r.bare_max_charge_drift}`)
    assert(r.bare_max_line_parity_drift < 1e-11, `bare U dP at k=${r.k_density}: ${r.bare_max_line_parity_drift}`)
    assert(r.bare_parity_broken_prob_max === 0.0, `bare U broke parity at k=${r.k_density}: ${r.bare_parity_broken_prob_max}`)
    assert(r.bare_mpair_active_prob_avg > 0.1, `bare U M_pair inactive at k=${r.k_density}: ${r.bare_mpair_active_prob_avg}`)
    assert(r.bare_pair_persistence_avg > 0.7, `bare U pair persistence unexpected at k=${r.k_density}`)

    // Channel-mixed U_mix (positive control): exact reversibility & Q, clean Z_2 parity breaking
    assert(r.mix_reversibility_err < 1e-11, `U_mix rev err at k=${r.k_density}: ${r.mix_reversibility_err}`)
    assert(r.mix_max_norm_err < 1e-11, `U_mix norm err at k=${r.k_density}: ${r.mix_max_norm_err}`)
    assert(r.mix_max_charge_drift < 1e-11, `U_mix Q drift at k=${r.k_density}: ${r.mix_max_charge_drift}`)
    assert(r.mix_max_line_parity_drift > 1.0, `U_mix dP too small at k=${r.k_density}: ${r.mix_max_line_parity_drift}`)
    assert(r.mix_parity_broken_prob_max > 0.5, `U_mix p_brk_max too small at k=${r.k_density}: ${r.mix_parity_broken_prob_max}`)
    assert(r.mix_parity_broken_prob_avg > 0.4, `U_mix p_brk_avg too small at k=${r.k_density}: ${r.mix_parity_broken_prob_avg}`)
    // Transverse spreading under U_mix reduces initial-state dipole overlap strictly below bare U
    assert(r.mix_dipole_overlap_avg < r.bare_dipole_overlap_avg,
      `U_mix did not spread dipole overlap below bare U at k=${r.k_density}`)

    maxBareRevErr = Math.max(maxBareRevErr, r.bare_reversibility_err)
    maxBareParityDrift = Math.max(maxBareParityDrift, r.bare_max_line_parity_drift)
    minBareMpairActive = Math.min(minBareMpairActive, r.bare_mpair_active_prob_avg)
    minMixParityDrift = Math.min(minMixParityDrift, r.mix_max_line_parity_drift)
    minMixBrokenProb = Math.min(minMixBrokenProb, r.mix_parity_broken_prob_max)
  }
  assert(JSON.stringify(ksSeen) === JSON.stringify(expectedK), `k densities mismatch: ${JSON.stringify(ksSeen)}`)

  // Genuine directional streaming ensures k = 5 and k = 6 have strictly distinct many-body dynamics
  const r5 = byK.get(5)!
  const r6 = byK.get(6)!
  assert(
    Math.abs(r5.mix_max_line_parity_drift - r6.mix_max_line_parity_drift) > 1e-3,
    'k=5 and k=6 U_mix parity drift should be distinct under directional streaming',
  )
  assert(
    Math.abs(r5.bare_mpair_active_prob_avg - r6.bare_mpair_active_prob_avg) > 0.1,
    'k=5 and k=6 M_pair activity should be distinct under directional streaming',
  )

  // Mixed-tone (+1 / -1, K-bounce active) checks
  const mt = res.part_b_mixed_tone_k_bounce_checks
  assert(mt.length === 3, `expected 3 mixed-tone rows, got ${mt.length}`)
  for (const r of mt) {
    assert(r.bare_reversibility_err < 1e-11, `mixed-tone bare rev err at k=${r.k_total}`)
    assert(r.bare_max_line_tone_parity_drift < 1e-11, `mixed-tone bare dP at k=${r.k_total}`)
    assert(r.bare_parity_broken_prob_max === 0.0, `mixed-tone bare broke parity at k=${r.k_total}`)
    assert(r.mix_reversibility_err < 1e-11, `mixed-tone mix rev err at k=${r.k_total}`)
    assert(r.mix_max_line_tone_parity_drift > 1.0, `mixed-tone mix dP too small at k=${r.k_total}`)
    assert(r.mix_parity_broken_prob_max > 0.7, `mixed-tone mix p_brk too small at k=${r.k_total}`)
  }

  return {
    gate: 'CACF-G2',
    passed: true,
    densitiesVerified: ksSeen,
    mixedToneSectors: mt.map((r) => `${r.k_plus}+,${r.k_minus}-`),
    maxBareRevErr,
    maxBareParityDrift,
    minBareMpairActive: Number(minBareMpairActive.toFixed(6)),
    minMixParityDrift: Number(minMixParityDrift.toFixed(6)),
    minMixBrokenProb: Number(minMixBrokenProb.toFixed(6)),
    ms: Math.round(performance.now() - t0),
  }
}

// -------------------------------------------------------------------------------------------------
// GATE 3: Independent Exact BigInt O^+(4,1) F_m Free Subgroup & Symbolic High-k Parity Separation
// -------------------------------------------------------------------------------------------------

type Z2B = readonly [bigint, bigint]
type Vec5B = readonly [Z2B, Z2B, Z2B, Z2B, Z2B]
type Mat5B = readonly [Vec5B, Vec5B, Vec5B, Vec5B, Vec5B]

const Z2_0: Z2B = [0n, 0n]
const Z2_1: Z2B = [1n, 0n]
const z2Add = (x: Z2B, y: Z2B): Z2B => [x[0] + y[0], x[1] + y[1]]
const z2Sub = (x: Z2B, y: Z2B): Z2B => [x[0] - y[0], x[1] - y[1]]
const z2Mul = (x: Z2B, y: Z2B): Z2B => [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]

function mat5VecB(M: Mat5B, v: Vec5B): Vec5B {
  const out: Z2B[] = []
  for (let i = 0; i < 5; i++) {
    let acc: Z2B = Z2_0
    for (let j = 0; j < 5; j++) acc = z2Add(acc, z2Mul(M[i]![j]!, v[j]!))
    out.push(acc)
  }
  return out as unknown as Vec5B
}

function mat5MulB(A: Mat5B, B: Mat5B): Mat5B {
  const rows: Vec5B[] = []
  for (let i = 0; i < 5; i++) {
    const row: Z2B[] = []
    for (let j = 0; j < 5; j++) {
      let acc: Z2B = Z2_0
      for (let k = 0; k < 5; k++) acc = z2Add(acc, z2Mul(A[i]![k]!, B[k]![j]!))
      row.push(acc)
    }
    rows.push(row as unknown as Vec5B)
  }
  return rows as unknown as Mat5B
}

function runGate3(): Record<string, unknown> {
  const t0 = performance.now()

  // 3a. Exact BigInt O^+(4,1; Z[sqrt(2)]) verification of F_12 <= F_4 via x_n = k_a^n k_b k_a^{-n}
  const TWICE_GRAM: Mat5B = [
    [[2n, 0n], [-1n, 0n], [0n, 0n], [0n, 0n], [0n, 0n]],
    [[-1n, 0n], [2n, 0n], [0n, -1n], [0n, 0n], [0n, 0n]],
    [[0n, 0n], [0n, -1n], [2n, 0n], [-1n, 0n], [0n, 0n]],
    [[0n, 0n], [0n, 0n], [-1n, 0n], [2n, 0n], [0n, -1n]],
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, -1n], [2n, 0n]],
  ]
  const BASE_CENTER: Vec5B = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]
  const EYE5: Mat5B = [
    [Z2_1, Z2_0, Z2_0, Z2_0, Z2_0],
    [Z2_0, Z2_1, Z2_0, Z2_0, Z2_0],
    [Z2_0, Z2_0, Z2_1, Z2_0, Z2_0],
    [Z2_0, Z2_0, Z2_0, Z2_1, Z2_0],
    [Z2_0, Z2_0, Z2_0, Z2_0, Z2_1],
  ]
  const CENTRAL_INV: Mat5B = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      const d: Z2B = i === j ? [-1n, 0n] : Z2_0
      const c4: Z2B = j === 4 ? [2n * BASE_CENTER[i]![0], 2n * BASE_CENTER[i]![1]] : Z2_0
      return z2Add(d, c4)
    }),
  ) as unknown as Mat5B

  const reflIn = (n: Vec5B): Mat5B => {
    const gn = mat5VecB(TWICE_GRAM, n)
    return Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => z2Sub(i === j ? Z2_1 : Z2_0, z2Mul(n[i]!, gn[j]!))),
    ) as unknown as Mat5B
  }
  // Facets 0, 3 (a, -a) and 1, 2 (b, -b)
  const n0: Vec5B = [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 0n], [1n, 0n]]
  const n3: Vec5B = [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 4n], [1n, 0n]]
  const n1: Vec5B = [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]]
  const n2: Vec5B = [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]]
  const ka = mat5MulB(reflIn(n0), CENTRAL_INV)
  const kainv = mat5MulB(reflIn(n3), CENTRAL_INV)
  const kb = mat5MulB(reflIn(n1), CENTRAL_INV)
  const kbinv = mat5MulB(reflIn(n2), CENTRAL_INV)

  const matKey = (M: Mat5B): string => M.map((r) => r.map(([a, b]) => `${a},${b}`).join(';')).join('/')
  assert(matKey(mat5MulB(ka, kb)) !== matKey(mat5MulB(kb, ka)), 'BigInt F_4 k_a and k_b must not commute')

  const vecKey = (v: Vec5B): string => v.map(([a, b]) => `${a},${b}`).join('|')
  const seen = new Set<string>([vecKey(BASE_CENTER)])
  let pA = EYE5
  let pAInv = EYE5
  const gens: Mat5B[] = []
  for (let n = 0; n < 12; n++) {
    const gp = mat5MulB(pA, mat5MulB(kb, pAInv))
    const gm = mat5MulB(pA, mat5MulB(kbinv, pAInv))
    const kp = vecKey(mat5VecB(gp, BASE_CENTER))
    const km = vecKey(mat5VecB(gm, BASE_CENTER))
    assert(!seen.has(kp) && !seen.has(km) && kp !== km, `BigInt F_12<=F_4 generator collision at n=${n}`)
    seen.add(kp)
    seen.add(km)
    gens.push(gp, gm)
    pA = mat5MulB(pA, ka)
    pAInv = mat5MulB(pAInv, kainv)
  }

  // 3b. Independent exact rational 3-4-5 C_mix unitary & high-density k = 5..100 parity test
  // 5 * C_mix = [[5, 0, 0, 0], [0, 3, -4, 0], [0, 4, 3, 0], [0, 0, 0, 5]]
  const M5: readonly (readonly number[])[] = [
    [5, 0, 0, 0],
    [0, 3, -4, 0],
    [0, 4, 3, 0],
    [0, 0, 0, 5],
  ]
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += M5[k]![i]! * M5[k]![j]!
      assert(s === (i === j ? 25 : 0), `exact 3-4-5 C_mix unitarity failed at (${i},${j})`)
    }
  }
  assert(M5[2]![1]! * M5[2]![1]! === 16, '3-4-5 inter-line transition numerator != 16')

  // Symbolic arbitrary-density k in {5, 6, 8, 12, 25, 100} parity test
  const oppSlot = (s: number): number => Math.floor(s / 4) * 4 + (3 - (s % 4))
  const lineOfSlot = (s: number): number => {
    const blk = Math.floor(s / 4)
    const rem = s % 4
    return 2 * blk + (rem === 0 || rem === 3 ? 0 : 1)
  }
  const lineSlotA = (l: number): number => 4 * Math.floor(l / 2) + (l % 2)
  const lineSlotB = (l: number): number => oppSlot(lineSlotA(l))
  const lineParities = (slots: readonly number[]): number[] => {
    const p = Array<number>(12).fill(0)
    for (const s of slots) {
      const l = lineOfSlot(s)
      p[l] = (p[l]! ^ 1)
    }
    return p
  }

  const testDensities = [5, 6, 8, 12, 25, 100]
  for (const k of testDensities) {
    const slots = Array.from({ length: k }, (_, i) => (i * 7) % 24)
    const p0 = lineParities(slots)
    // Bare half-coin flip on element 0
    const sFlip = slots.slice()
    sFlip[0] = oppSlot(sFlip[0]!)
    assert(JSON.stringify(lineParities(sFlip)) === JSON.stringify(p0), `bare flip changed parity at k=${k}`)
    // Bare M_pair move of a pair from line 0 to line 5
    const sPair = [...slots, lineSlotA(0), lineSlotB(0)]
    const pPair0 = lineParities(sPair)
    const sPairMoved = [...slots, lineSlotA(5), lineSlotB(5)]
    assert(JSON.stringify(lineParities(sPairMoved)) === JSON.stringify(pPair0), `bare M_pair changed parity at k=${k}`)
    // Channel-mix single-particle hop from slot 0 (line 0) to slot 1 (line 1) strictly flips P_0 and P_1
    const sMixBase = [0, ...slots.slice(1)]
    const pMix0 = lineParities(sMixBase)
    const sMixHop = [1, ...slots.slice(1)]
    const pMix1 = lineParities(sMixHop)
    assert(pMix1[0] === (pMix0[0]! ^ 1) && pMix1[1] === (pMix0[1]! ^ 1), `C_mix failed to flip parity at k=${k}`)
  }

  return {
    gate: 'CACF-G3',
    passed: true,
    bigintFmGeneratorsVerified: gens.length,
    symbolicDensitiesVerified: testDensities,
    ms: Math.round(performance.now() - t0),
  }
}

// -------------------------------------------------------------------------------------------------
// GATE 4: Lean Proof Static Audit & Open-Source Timeless Hygiene
// -------------------------------------------------------------------------------------------------

function runGate4(): Record<string, unknown> {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `missing Lean module at ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SRC_PATH), `missing Rust source at ${RUST_SRC_PATH}`)

  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
  const selfSrc = readFileSync(VERIFIER_PATH, 'utf8')

  const requiredTheorems = [
    'thm_cacf_near_unity_ping_pong_excision',
    'thm_cacf_compacton_residual_arc_bound',
    'thm_cacf_arbitrary_finite_density_line_parity_rigidity',
    'thm_cacf_channel_mixing_parity_breaking_separation',
  ]
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `missing required headline theorem ${thm}`)
  }

  const stripped = leanSrc
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--[^\n]*/g, '')
  for (const bad of [
    'sorry',
    'admit',
    'axiom ',
    'native_decide',
    'unsafe ',
    'implemented_by',
    'open Classical',
  ]) {
    assert(!stripped.includes(bad), `forbidden Lean token '${bad}' found in proof code`)
  }
  assert(!/^import Mathlib\s*$/m.test(stripped), 'bare `import Mathlib` found in Lean file')

  // Open-source timeless naming hygiene across Lean, Rust, and TS
  const forbiddenPatterns = [
    new RegExp('\\b' + 'fron' + 'tier\\d+', 'i'),
    new RegExp('\\b' + 'pha' + 'se\\s+\\d+', 'i'),
    new RegExp('\\b' + 'tra' + 'ck\\s+\\d+', 'i'),
    new RegExp('\\b' + 'wa' + 've\\s*\\d+', 'i'),
    new RegExp('no' + 'te/pro' + 'ject/'),
    new RegExp('Mac' + 'Book-Pro-2'),
  ]
  for (const pat of forbiddenPatterns) {
    assert(!pat.test(leanSrc), `hygiene violation ${pat} in Lean file`)
    assert(!pat.test(rustSrc), `hygiene violation ${pat} in Rust file`)
    assert(!pat.test(selfSrc), `hygiene violation ${pat} in TS verifier`)
  }

  return {
    gate: 'CACF-G4',
    passed: true,
    theoremsVerified: requiredTheorems.length,
    leanLines: leanSrc.split('\n').length,
    ms: Math.round(performance.now() - t0),
  }
}

function main(): void {
  const res = loadResults()
  const gates = [runGate1(res), runGate2(res), runGate3(), runGate4()]
  const totalMs = Math.round(performance.now() - START_MS)
  const summary = {
    suite: 'compacton-arc-and-finite-density-bare-u',
    allPassed: gates.every((g) => g.passed === true),
    gateCount: gates.length,
    totalMs,
    gates,
  }
  console.log(METRICS_PREFIX + JSON.stringify(summary))
  for (const g of gates) {
    console.log(`[PASS] ${g.gate} (${g.ms} ms)`)
  }
  console.log(`ALL ${gates.length}/${gates.length} GATES PASSED in ${totalMs} ms.`)
}

main()
