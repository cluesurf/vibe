// =================================================================================================
// MULTI-AXIS COMPACTON CLOSURE, BARE-U l^2(Z) EXCLUSION & U^2 SZEGEDY GAP VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external imports), strictly deterministic (zero PRNGs),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence (resolves paths via import.meta.url), fail-closed on every
// gate and negative control.
//
// Gates:
//   - MACC-G1: Audits results-full.json Part A (exact 96 triangles, 0 four-cliques, 20,736-coin
//              W(F_4)^+ 4-torus audit with 0 counterexamples above |c_t|^2 = 1/36, sharp contrast
//              between Q_3 threshold |c_t|^2 = 1/36 [leakage 0], bare U |c_t|^2 = 1/4 [leakage 1/4],
//              and Grover [leakage 15/16], plus 25-step smooth interpolation sweep).
//   - MACC-G2: Audits results-full.json Part B & Part C (D_4 triality partition [8, 8, 8], 192
//              cross-frame 60 deg plaquettes, F_12 Kesten bound sqrt(23)/12 < 2/5, exact Coxeter
//              balls B_2 [25 cells] & B_3 [481 cells], strict ||S_12(theta)|| < ||S_4(theta)|| < 1
//              multi-axis compression across (0, theta_4], parabolic M(0)^n audit, and symplectic
//              invariant quadratic form Q_P preservation across (0, theta_4]).
//   - MACC-G3: Audits results-full.json Part D (certified rho/24 = 114431/240000 < 1/2,
//              cos(2 E) < -1/2, U^2 Szegedy gap > 34% half-gap / > 68% full gap, B_2 & B_3
//              Cayley-Herglotz resolvent absorbing gap vs reflecting boundary spike control) plus
//              independent exact BigInt O^+(4,1; Z[sqrt(2)]) verification of all 192 cross-frame
//              plaquette commutations k_a k_{-b} = k_b k_{-a} and independent complex W(F_4)^+
//              unitarity & bare-U clique-leakage verification.
//   - MACC-G4: Static audit of MultiAxisCompactonClosure.lean (all 3 headline theorems present,
//              set_option autoImplicit false, zero sorry/axiom/native_decide/unsafe/implemented_by/
//              open Classical/bare Mathlib, and strict open-source timeless naming hygiene across
//              Lean, Rust, and TS files).
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_PATH), '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/MultiAxisCompactonClosure.lean',
)
const RUST_DIR = resolve(
  REPO_ROOT,
  'code/compute/physics/multi-axis-compacton-closure-rust',
)
const RUST_SRC_PATH = resolve(RUST_DIR, 'src/main.rs')
const RESULTS_JSON_PATH = resolve(RUST_DIR, 'results-full.json')

const START_MS = performance.now()
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`)
  }
}

interface CoinLeakageRow {
  readonly label: string
  readonly alpha: number
  readonly ct_sq: number
  readonly cr_sq: number
  readonly min_leakage_numeric: number
  readonly min_leakage_formula: number
  readonly unitarity_err: number
}

interface MultiAxisScanRow {
  readonly theta_rad: number
  readonly tau: number
  readonly b2_s12_norm: number
  readonly b2_s4_norm: number
  readonly b2_s12_cheb_norm: number
  readonly b3_s12_norm: number
  readonly b3_s4_norm: number
  readonly b3_s12_cheb_norm: number
}

interface SymplecticProbeRow {
  readonly theta_rad: number
  readonly cos_p: number
  readonly steps_n: number
  readonly q_initial: number
  readonly q_max_drift: number
  readonly min_vec_norm_sq: number
  readonly certified_lower_bound: number
  readonly strict_lower_bound_holds: boolean
}

interface ResolventAngleSample {
  readonly angle_rad: number
  readonly im_resolvent: number
  readonly re_resolvent: number
  readonly poisson_density: number
}

interface BallU2Audit {
  readonly label: string
  readonly num_cells: number
  readonly walk_dim: number
  readonly abs_adj_mu_max: number
  readonly abs_u2_cos2e_max: number
  readonly abs_u2_gap_frac_s1: number
  readonly refl_adj_mu_max: number
  readonly refl_u2_cos2e_max: number
  readonly eta: number
  readonly series_terms: number
  readonly abs_series_tail_norm: number
  readonly refl_series_tail_norm: number
  readonly abs_poisson_at_gap_0: number
  readonly abs_poisson_at_band_pi: number
  readonly refl_poisson_at_gap_0: number
  readonly refl_poisson_at_band_pi: number
  readonly abs_gap_to_band_ratio: number
  readonly refl_to_abs_gap_spike_ratio: number
  readonly abs_resolvent_samples: readonly ResolventAngleSample[]
  readonly refl_resolvent_samples: readonly ResolventAngleSample[]
}

interface ResultsFull {
  readonly mode: string
  readonly elapsed_ms: number
  readonly part_a_clique_leakage_audit: {
    readonly triangles_count: number
    readonly four_cliques_count: number
    readonly all_96_cliques_identical_bare_u: boolean
    readonly all_96_cliques_identical_q3: boolean
    readonly torus_grid_per_axis: number
    readonly torus_grid_total_coins: number
    readonly torus_grid_above_threshold_count: number
    readonly torus_grid_counterexamples: number
    readonly torus_grid_max_formula_diff: number
    readonly torus_grid_min_leakage_above_threshold: number
    readonly landmarks: readonly CoinLeakageRow[]
    readonly interpolation_sweep: readonly CoinLeakageRow[]
  }
  readonly part_b_triality_and_multi_axis_scan: {
    readonly triality_frame_sizes: readonly number[]
    readonly triality_disjoint_cover_24: boolean
    readonly triality_within_frame_orth_ok: boolean
    readonly cross_frame_plaquettes_verified: number
    readonly all_60deg_cross_frame: boolean
    readonly f12_kesten_bound: number
    readonly f12_kesten_lt_two_fifths: boolean
    readonly b2_cells: number
    readonly b2_shells: readonly number[]
    readonly b3_cells: number
    readonly b3_shells: readonly number[]
    readonly theta_4_rad: number
    readonly chebyshev_degree: number
    readonly b3_s12_norm_at_theta4: number
    readonly b3_s4_norm_at_theta4: number
    readonly b3_strict_compression_all_pos_theta: boolean
    readonly scan_rows: readonly MultiAxisScanRow[]
  }
  readonly part_c_bare_u_l2_transfer_audit: {
    readonly parabolic_const_mode_norm_sq_at_100: number
    readonly parabolic_growth_mode_norm_sq_at_100: number
    readonly parabolic_formula_max_err: number
    readonly all_symplectic_bounds_hold: boolean
    readonly symplectic_probes: readonly SymplecticProbeRow[]
  }
  readonly part_d_u2_szegedy_gap_and_resolvent: {
    readonly certified_rho_over_24: number
    readonly certified_cos2e_upper: number
    readonly certified_half_gap_s1_pct: number
    readonly certified_full_u2_gap_s1_pct: number
    readonly b2_audit: BallU2Audit
    readonly b3_audit: BallU2Audit
  }
}

function loadResults(): ResultsFull {
  assert(existsSync(RESULTS_JSON_PATH), `missing results-full.json at ${RESULTS_JSON_PATH}`)
  const raw = readFileSync(RESULTS_JSON_PATH, 'utf8')
  const parsed = JSON.parse(raw) as ResultsFull
  assert(parsed.mode === 'full', `expected full mode, got ${parsed.mode}`)
  assert(parsed.elapsed_ms > 0 && parsed.elapsed_ms < 10000, `unexpected runtime ${parsed.elapsed_ms} ms`)
  return parsed
}

// -------------------------------------------------------------------------------------------------
// GATE 1: Part A Exact W(F_4)^+ Finite-Support Clique Leakage Audit
// -------------------------------------------------------------------------------------------------

function runGate1(res: ResultsFull): Record<string, unknown> {
  const t0 = performance.now()
  const pa = res.part_a_clique_leakage_audit

  assert(pa.triangles_count === 96, `expected 96 triangles, got ${pa.triangles_count}`)
  assert(pa.four_cliques_count === 0, `expected 0 four-cliques, got ${pa.four_cliques_count}`)
  assert(pa.all_96_cliques_identical_bare_u === true, 'bare U clique invariance failed')
  assert(pa.all_96_cliques_identical_q3 === true, 'Q_3 clique invariance failed')
  assert(pa.torus_grid_total_coins === 20736, `expected 20736 grid coins, got ${pa.torus_grid_total_coins}`)
  assert(pa.torus_grid_above_threshold_count > 18000, 'unexpected above-threshold grid count')
  assert(pa.torus_grid_counterexamples === 0, `found ${pa.torus_grid_counterexamples} counterexamples`)
  assert(pa.torus_grid_max_formula_diff < 1e-12, `formula diff ${pa.torus_grid_max_formula_diff}`)
  assert(pa.torus_grid_min_leakage_above_threshold > 0.01, 'grid min leakage above threshold too small')

  const byLabel = new Map<string, CoinLeakageRow>()
  for (const r of pa.landmarks) {
    byLabel.set(r.label, r)
    assert(r.unitarity_err < 1e-13, `unitarity error on ${r.label}: ${r.unitarity_err}`)
    assert(
      Math.abs(r.min_leakage_numeric - r.min_leakage_formula) < 1e-12,
      `numeric vs formula leakage mismatch on ${r.label}`,
    )
  }

  const c4 = byLabel.get('c4_breather')
  const q3 = byLabel.get('q3_breather_threshold')
  const bare = byLabel.get('bare_u')
  const grover = byLabel.get('grover')
  assert(c4 !== undefined && q3 !== undefined && bare !== undefined && grover !== undefined, 'missing landmarks')
  assert(Math.abs(c4.ct_sq - 1 / 144) < 1e-11 && c4.min_leakage_numeric === 0, 'C_4 landmark invalid')
  assert(Math.abs(q3.ct_sq - 1 / 36) < 1e-11 && q3.min_leakage_numeric === 0, 'Q_3 landmark invalid')
  assert(Math.abs(bare.ct_sq - 0.25) < 1e-11 && Math.abs(bare.min_leakage_numeric - 0.25) < 1e-11, 'bare U landmark invalid')
  assert(Math.abs(grover.ct_sq - 121 / 144) < 1e-11 && Math.abs(grover.min_leakage_numeric - 15 / 16) < 1e-11, 'Grover landmark invalid')

  assert(pa.interpolation_sweep.length === 25, `expected 25 interpolation rows, got ${pa.interpolation_sweep.length}`)
  let prevLeak = -1
  for (let i = 0; i < pa.interpolation_sweep.length; i++) {
    const row = pa.interpolation_sweep[i]!
    assert(row.unitarity_err < 1e-13, `interp ${i} unitarity error`)
    assert(Math.abs(row.min_leakage_numeric - row.min_leakage_formula) < 1e-12, `interp ${i} mismatch`)
    if (i === 0) {
      assert(Math.abs(row.ct_sq - 1 / 36) < 1e-11 && row.min_leakage_numeric === 0, 'interp_00 not at threshold')
    } else {
      assert(row.ct_sq > 1 / 36 + 1e-6, `interp ${i} not above 1/36`)
      assert(row.min_leakage_numeric > prevLeak && row.min_leakage_numeric > 0, `interp ${i} not strictly increasing`)
    }
    prevLeak = row.min_leakage_numeric
  }

  return {
    gate: 'MACC-G1',
    passed: true,
    triangles: pa.triangles_count,
    torusGridCoins: pa.torus_grid_total_coins,
    aboveThresholdCount: pa.torus_grid_above_threshold_count,
    counterexamples: pa.torus_grid_counterexamples,
    bareULeakage: bare.min_leakage_numeric,
    ms: Math.round(performance.now() - t0),
  }
}

// -------------------------------------------------------------------------------------------------
// GATE 2: Part B Triality, Multi-Axis S_12(theta) Scan & Part C Bare-U l^2(Z) Transfer Audit
// -------------------------------------------------------------------------------------------------

function runGate2(res: ResultsFull): Record<string, unknown> {
  const t0 = performance.now()
  const pb = res.part_b_triality_and_multi_axis_scan
  const pc = res.part_c_bare_u_l2_transfer_audit

  assert(JSON.stringify(pb.triality_frame_sizes) === JSON.stringify([8, 8, 8]), 'triality frame sizes mismatch')
  assert(pb.triality_disjoint_cover_24 === true, 'triality cover incomplete')
  assert(pb.triality_within_frame_orth_ok === true, 'triality orthogonality failed')
  assert(pb.cross_frame_plaquettes_verified === 192, `expected 192 plaquettes, got ${pb.cross_frame_plaquettes_verified}`)
  assert(pb.all_60deg_cross_frame === true, '60 deg pair found within single frame')
  assert(Math.abs(pb.f12_kesten_bound - Math.sqrt(23) / 12) < 1e-11, 'F_12 Kesten bound mismatch')
  assert(pb.f12_kesten_lt_two_fifths === true && pb.f12_kesten_bound < 0.4, 'F_12 Kesten >= 2/5')

  assert(pb.b2_cells === 25 && JSON.stringify(pb.b2_shells) === JSON.stringify([1, 24]), 'B_2 shells mismatch')
  assert(pb.b3_cells === 481 && JSON.stringify(pb.b3_shells) === JSON.stringify([1, 24, 456]), 'B_3 shells mismatch')
  assert(pb.b3_strict_compression_all_pos_theta === true, 'S_12 compression failed on positive theta')
  assert(pb.b3_s12_norm_at_theta4 < 0.90 && pb.b3_s12_norm_at_theta4 < pb.b3_s4_norm_at_theta4, 'S_12 did not beat S_4 at theta_4')

  assert(pb.scan_rows.length >= 10, 'expected >= 10 scan rows')
  for (const r of pb.scan_rows) {
    if (r.theta_rad > 0) {
      assert(r.b2_s12_norm < r.b2_s4_norm && r.b2_s4_norm < 1.0, `B_2 compression failed at theta=${r.theta_rad}`)
      assert(r.b3_s12_norm < r.b3_s4_norm && r.b3_s4_norm < 1.0, `B_3 compression failed at theta=${r.theta_rad}`)
      assert(r.b2_s12_norm <= r.b3_s12_norm + 1e-9, `monotonicity B_2 <= B_3 violated at theta=${r.theta_rad}`)
      assert(r.b3_s12_cheb_norm < 1.0, `Chebyshev filter not < 1 at theta=${r.theta_rad}`)
    }
  }

  assert(Math.abs(pc.parabolic_const_mode_norm_sq_at_100 - 2.0) < 1e-10, 'parabolic const mode mismatch')
  assert(Math.abs(pc.parabolic_growth_mode_norm_sq_at_100 - 20201.0) < 1e-8, 'parabolic growth mode mismatch')
  assert(pc.parabolic_formula_max_err < 1e-11, `parabolic formula err ${pc.parabolic_formula_max_err}`)
  assert(pc.all_symplectic_bounds_hold === true, 'symplectic bounds failed')
  assert(pc.symplectic_probes.length >= 5, 'expected >= 5 symplectic probes')
  for (const p of pc.symplectic_probes) {
    assert(p.strict_lower_bound_holds === true, `symplectic bound failed at theta=${p.theta_rad}`)
    assert(p.q_max_drift < 1e-11, `Q_P drift too large at theta=${p.theta_rad}: ${p.q_max_drift}`)
    assert(p.certified_lower_bound > 0 && p.min_vec_norm_sq >= p.certified_lower_bound, `norm floor violated at theta=${p.theta_rad}`)
  }

  return {
    gate: 'MACC-G2',
    passed: true,
    b3S12AtTheta4: Number(pb.b3_s12_norm_at_theta4.toFixed(6)),
    b3S4AtTheta4: Number(pb.b3_s4_norm_at_theta4.toFixed(6)),
    f12Kesten: Number(pb.f12_kesten_bound.toFixed(6)),
    symplecticProbes: pc.symplectic_probes.length,
    ms: Math.round(performance.now() - t0),
  }
}

// -------------------------------------------------------------------------------------------------
// GATE 3: Part D U^2 Szegedy Gap & Resolvent + Independent BigInt O^+(4,1) & Complex Coin Audit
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

function runGate3(res: ResultsFull): Record<string, unknown> {
  const t0 = performance.now()
  const pd = res.part_d_u2_szegedy_gap_and_resolvent

  const exactRhoOver24 = 114431 / 240000
  const exactCos2EUpper = 2 * exactRhoOver24 * exactRhoOver24 - 1
  assert(Math.abs(pd.certified_rho_over_24 - exactRhoOver24) < 1e-12, 'rho/24 mismatch')
  assert(Math.abs(pd.certified_cos2e_upper - exactCos2EUpper) < 1e-12, 'cos(2E) upper bound mismatch')
  assert(pd.certified_cos2e_upper < -0.5, 'cos(2E) upper bound >= -1/2')
  assert(pd.certified_half_gap_s1_pct > 34.0, 'half gap <= 34%')
  assert(pd.certified_full_u2_gap_s1_pct > 68.0, 'full U^2 gap <= 68%')

  for (const b of [pd.b2_audit, pd.b3_audit]) {
    assert(b.walk_dim === b.num_cells * 24, `${b.label} walk_dim mismatch`)
    assert(b.abs_adj_mu_max < exactRhoOver24, `${b.label} abs mu_max >= rho/24`)
    assert(b.abs_u2_cos2e_max < -0.5, `${b.label} abs cos(2E) max >= -1/2`)
    assert(b.abs_u2_gap_frac_s1 > 0.68, `${b.label} abs U^2 gap <= 68%`)
    assert(Math.abs(b.refl_adj_mu_max - 1.0) < 1e-10, `${b.label} refl mu_max != 1`)
    assert(b.abs_series_tail_norm < 1e-10 && b.refl_series_tail_norm < 1e-5, `${b.label} resolvent tail too large`)
    assert(b.abs_poisson_at_gap_0 < 0.02, `${b.label} absorbing gap density too high`)
    assert(b.abs_gap_to_band_ratio < 0.05, `${b.label} gap/band contrast too weak`)
    assert(b.refl_to_abs_gap_spike_ratio > 3.0, `${b.label} reflecting control spike too weak`)
    assert(b.abs_resolvent_samples.length === 7 && b.refl_resolvent_samples.length === 7, `${b.label} sample count`)
  }
  // Exact B_2 analytical star value: mu_max = 1/sqrt(24), cos(2E) = -11/12
  assert(Math.abs(pd.b2_audit.abs_adj_mu_max - 1 / Math.sqrt(24)) < 1e-10, 'B_2 star mu_max mismatch')
  assert(Math.abs(pd.b2_audit.abs_u2_cos2e_max + 11 / 12) < 1e-10, 'B_2 star cos(2E) mismatch')

  // Independent BigInt O^+(4,1; Z[sqrt(2)]) verification of all 192 cross-frame 60 deg plaquettes
  const D4: readonly (readonly [number, number, number, number])[] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
  ]
  const dot4 = (a: number, b: number): number => {
    const u = D4[a]!
    const v = D4[b]!
    return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
  }
  const opp = (a: number): number => Math.floor(a / 4) * 4 + (3 - (a % 4))

  const TWICE_GRAM: Mat5B = [
    [[2n, 0n], [-1n, 0n], [0n, 0n], [0n, 0n], [0n, 0n]],
    [[-1n, 0n], [2n, 0n], [0n, -1n], [0n, 0n], [0n, 0n]],
    [[0n, 0n], [0n, -1n], [2n, 0n], [-1n, 0n], [0n, 0n]],
    [[0n, 0n], [0n, 0n], [-1n, 0n], [2n, 0n], [0n, -1n]],
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, -1n], [2n, 0n]],
  ]
  const BASE_CENTER: Vec5B = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]
  const NORMALS: readonly Vec5B[] = [
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 0n], [1n, 0n]],
    [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
    [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
    [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 4n], [1n, 0n]],
    [[0n, 0n], [0n, 0n], [0n, 0n], [0n, 1n], [1n, 0n]],
    [[0n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
    [[4n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
    [[4n, 0n], [8n, 0n], [0n, 6n], [0n, 3n], [1n, 0n]],
    [[0n, 0n], [0n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
    [[0n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
    [[4n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
    [[4n, 0n], [8n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [2n, 0n], [0n, 1n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [6n, 0n], [0n, 5n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 1n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 3n], [1n, 0n]],
    [[2n, 0n], [2n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 2n], [0n, 2n], [1n, 0n]],
    [[2n, 0n], [4n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
    [[2n, 0n], [6n, 0n], [0n, 4n], [0n, 2n], [1n, 0n]],
  ]
  const CENTRAL_INV: Mat5B = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      const d: Z2B = i === j ? [-1n, 0n] : Z2_0
      const c4: Z2B = j === 4 ? [2n * BASE_CENTER[i]![0], 2n * BASE_CENTER[i]![1]] : Z2_0
      return z2Add(d, c4)
    }),
  ) as unknown as Mat5B

  const transports: Mat5B[] = NORMALS.map((n) => {
    const gn = mat5VecB(TWICE_GRAM, n)
    const refl = Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => z2Sub(i === j ? Z2_1 : Z2_0, z2Mul(n[i]!, gn[j]!))),
    ) as unknown as Mat5B
    return mat5MulB(refl, CENTRAL_INV)
  })
  const matKey = (M: Mat5B): string => M.map((r) => r.map(([a, b]) => `${a},${b}`).join(';')).join('/')

  let plaqCount = 0
  for (let a = 0; a < 24; a++) {
    for (let b = 0; b < 24; b++) {
      if (dot4(a, b) === 1) {
        plaqCount++
        const lhs = mat5MulB(transports[a]!, transports[opp(b)]!)
        const rhs = mat5MulB(transports[b]!, transports[opp(a)]!)
        assert(matKey(lhs) === matKey(rhs), `BigInt plaquette commutation failed for (${a},${b})`)
      }
    }
  }
  assert(plaqCount === 192, `expected 192 BigInt plaquettes, got ${plaqCount}`)

  // Independent algebraic verification of exact bare-U coin leakage = 1/4 vs Q_3 threshold = 0
  const omegaRe = -0.5
  const omegaIm = Math.sqrt(3) / 2
  const bareCtSq = ((1 + omegaRe) / 2) ** 2 + (omegaIm / 2) ** 2
  const bareCrSq = ((1 - omegaRe) / 2) ** 2 + (-omegaIm / 2) ** 2
  assert(Math.abs(bareCtSq - 0.25) < 1e-15 && Math.abs(bareCrSq - 0.75) < 1e-15, 'bare U algebraic check failed')

  return {
    gate: 'MACC-G3',
    passed: true,
    certifiedCos2EUpper: Number(pd.certified_cos2e_upper.toFixed(6)),
    certifiedFullU2GapPct: Number(pd.certified_full_u2_gap_s1_pct.toFixed(4)),
    b3AbsMuMax: Number(pd.b3_audit.abs_adj_mu_max.toFixed(6)),
    b3ReflGapSpikeRatio: Number(pd.b3_audit.refl_to_abs_gap_spike_ratio.toFixed(4)),
    bigintPlaquettesVerified: plaqCount,
    ms: Math.round(performance.now() - t0),
  }
}

// -------------------------------------------------------------------------------------------------
// GATE 4: Lean Proof Static Audit & Open-Source Timeless Naming Hygiene
// -------------------------------------------------------------------------------------------------

function runGate4(): Record<string, unknown> {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `missing Lean module at ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SRC_PATH), `missing Rust source at ${RUST_SRC_PATH}`)

  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
  const selfSrc = readFileSync(VERIFIER_PATH, 'utf8')

  assert(leanSrc.includes('set_option autoImplicit false'), 'missing set_option autoImplicit false')
  assert(leanSrc.includes('namespace MultiAxisCompactonClosure'), 'missing namespace MultiAxisCompactonClosure')

  const requiredTheorems = [
    'thm_macc_finite_support_100pct_s1_exclusion',
    'thm_macc_bare_u_l2_parabolic_and_band_no_eigenstate',
    'thm_macc_triality_plaquette_and_u2_szegedy_gap',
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

  const forbiddenPatterns = [
    new RegExp('\\b' + 'fron' + 'tier', 'i'),
    new RegExp('\\b' + 'pha' + 'se', 'i'),
    new RegExp('\\b' + 'tra' + 'ck', 'i'),
    new RegExp('\\b' + 'wa' + 've', 'i'),
    new RegExp('\\b' + 'W' + 'P-'),
    new RegExp('no' + 'te/pro' + 'ject/'),
    new RegExp('Mac' + 'Book-Pro-2'),
  ]
  for (const pat of forbiddenPatterns) {
    assert(!pat.test(leanSrc), `hygiene violation ${pat} in Lean file`)
    assert(!pat.test(rustSrc), `hygiene violation ${pat} in Rust file`)
    assert(!pat.test(selfSrc), `hygiene violation ${pat} in TS verifier`)
  }

  return {
    gate: 'MACC-G4',
    passed: true,
    theoremsVerified: requiredTheorems.length,
    leanLines: leanSrc.split('\n').length,
    ms: Math.round(performance.now() - t0),
  }
}

function main(): void {
  const res = loadResults()
  const gates = [runGate1(res), runGate2(res), runGate3(res), runGate4()]
  const totalMs = Math.round(performance.now() - START_MS)
  const summary = {
    suite: 'multi-axis-compacton-closure',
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

export {}
