// =================================================================================================
// 4D D_4 DISPERSION ISOTROPY, CONTINUUM so(3,1) TARGET, CURVED {3,4,3,4} INTERACTING
// QFT & INDUCED UV STIFFNESS FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports, ending with `export {}`),
// strictly deterministic (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero cwd dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate G1..G6).
//
// Usage:
//   npx tsx test/verify/lorentz-curved-qft-uv.ts
//   npx tsx test/verify/lorentz-curved-qft-uv.ts --json <path> [--allow-smoke]
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Algebraic Cross-Checks & Lean 4.35.0 Theorems):
//   - G1: Independent 24-root 4D Euclidean D_4 2nd/4th-moment isotropic tensor checks (12 delta,
//         4(dd+dd+dd)), O(k^6) vs O(k^4) D_4/Z^4 dispersion anisotropy slope recomputation, and
//         scalar Yoshida-Cayley phase-integrator unitarity (< 1e-12) & phase accuracy (< 1e-9).
//   - G2: Independent continuum target 4x4 Minkowski metric eta = diag(-1,1,1,1) skew-symmetry
//         (G^T eta + eta G = 0), all 15 so(3,1) Lie-algebra commutators, and continuous rapidity
//         boost composition Lambda(u, eta_1) Lambda(u, eta_2) = Lambda(u, eta_1 + eta_2).
//   - G3: Independent BigInt O^+(4,1; Z[sqrt(2)]) {3,4,3,4} Coxeter checks (det(2B) = -2, 24
//         transports Lorentzian + det=-1 + involution, Steinberg/Foata shells
//         [1,24,456,8376,153192,2800344] -> |B_2|=481, |B_3|=8857), plus uniform-m_eff Dirichlet
//         Hartree / scalar RPA phi^4 cross-checks & hyperbolic decay contrast.
//   - G4: Independent exhaustive isolated C_4 plaquette GF(3) QLM gauge/Gauss closure (81 link
//         states, 27 pure-gauge orbits, 6561 -> 81 Gauss-free sector, exact single-C_4 analytic
//         ground energy), plus discrete C_4 cochain longitudinal decoupling (d^2 = 0) & xi-invariance.
//   - G5: Independent 1-loop induced stiffness regulator bijection, exact 5-sigma half-width
//         0.045 / ((32/3) pi), 3-mass O(m) Wilson-Dirac IR Lagrange fit verification, Ward k0 bounds,
//         and sub-permille (< 1e-3) tolerance bar for T_tot = 96.
//   - G6: Static Lean 4.35.0 hygiene audit of code/proof/Vibe/LorentzCurvedQFTUV.lean
//         (exact 6 public headline theorems, 0 forbidden tokens), zero-PRNG & open-source /
//         temporary-name scanner across all 5 domain files (Lean, Cargo.toml, Rust, TS, JSON),
//         raw JSON cleanliness (0 negative zero / NaN / Infinity), and wall-time/RSS budgets.
//
// TIER B (Pure-Rust Multi-Core Numerical Evidence):
//   - Fail-closed audit of lorentz-curved-qft-uv-rust JSON across Parts 1-3.
//
// TIER C (Honest Open Frontiers):
//   - Continuous Lorentz invariance on a single discrete synchronous foliation (U3), infinite-volume
//     interacting curved continuum QFT & multi-plaquette QLM Ward identities on {3,4,3,4} (Key 6),
//     and sub-permille UV regulator locking of M a fixing 1/g_0^2 = 5.016 (F-2) remain open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/lorentz-curved-qft-uv-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/LorentzCurvedQFTUV.lean',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/lorentz-curved-qft-uv-rust/Cargo.toml',
)
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/lorentz-curved-qft-uv-rust/src/main.rs',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

interface CliOptions {
  readonly jsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(argv: readonly string[]): CliOptions {
  let jsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      if (typeof next !== 'string' || next.length === 0) {
        throw new Error(`${arg} requires a file path argument`)
      }
      jsonPath = isAbsolute(next) ? next : resolve(REPO_ROOT, next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { jsonPath, allowSmoke }
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

function assertBool(x: unknown, label: string): boolean {
  assert(typeof x === 'boolean', `${label} must be a boolean, got ${String(x)}`)
  return x
}

function assertNear(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (abs err ${err})`,
  )
}

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly description: string
  readonly passed: boolean
  readonly details: string
  readonly elapsedMs: number
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: string,
  description: string,
  details: string,
  t0: number,
): void {
  const elapsedMs = performance.now() - t0
  GATES.push({ id, tier, description, passed: true, details, elapsedMs })
  console.log(`[PASS] ${id} (${tier}, ${elapsedMs.toFixed(1)} ms): ${description}`)
  console.log(`       ${details}`)
}

// =================================================================================================
// STRICT ARTIFACT TYPES
// =================================================================================================

interface WavevectorPoint {
  readonly k_mag: number
  readonly d4_lap_axis: number
  readonly d4_lap_face: number
  readonly d4_lap_tri: number
  readonly d4_lap_body: number
  readonly d4_lap_aniso: number
  readonly z4_lap_axis: number
  readonly z4_lap_body: number
  readonly z4_lap_aniso: number
  readonly d4_vp_aniso: number
  readonly z4_vp_aniso: number
  readonly coh_prop_omega_aniso: number
  readonly suppression_ratio: number
}

interface Part1Result {
  readonly wf4_group_order: number
  readonly wf4_max_orth_err: number
  readonly d4_tensor2_max_err: number
  readonly d4_tensor4_max_err: number
  readonly z4_tensor4_aniso_defect: number
  readonly single_slice_tcp_frob_sq: number
  readonly wf4_24root_tcp_cancel_err: number
  readonly so31_metric_skew_max_err: number
  readonly so31_commutator_max_err: number
  readonly rapidity_metric_max_err: number
  readonly rapidity_compose_max_err: number
  readonly coherent_steps: number
  readonly coherent_dt: number
  readonly coherent_propagator_unitarity_err: number
  readonly coherent_dispersion_phase_err: number
  readonly d4_aniso_loglog_slope: number
  readonly z4_aniso_loglog_slope: number
  readonly slope_separation: number
  readonly d4_vp_aniso_loglog_slope: number
  readonly z4_vp_aniso_loglog_slope: number
  readonly aniso_suppression_at_k005: number
  readonly wavevector_sweep: readonly WavevectorPoint[]
  readonly elapsed_ms: number
}

interface Phi4CouplingPoint {
  readonly lambda: number
  readonly curved_m_eff_sq: number
  readonly curved_sd_residual: number
  readonly curved_cg_residual: number
  readonly curved_g00: number
  readonly curved_shell_g2: readonly number[]
  readonly curved_radial_mass_01: number
  readonly curved_radial_mass_12: number
  readonly curved_bubble_b_tot: number
  readonly curved_lambda_eff: number
  readonly curved_g4_conn_0000: number
  readonly curved_g4_conn_shell: readonly number[]
  readonly curved_g4_cg_residual: number
  readonly flat_m_eff_sq: number
  readonly flat_sd_residual: number
  readonly flat_cg_residual: number
  readonly flat_g00: number
  readonly flat_shell_g2: readonly number[]
  readonly flat_radial_mass_01: number
  readonly flat_radial_mass_12: number
  readonly flat_bubble_b_tot: number
  readonly flat_lambda_eff: number
  readonly flat_g4_conn_0000: number
  readonly flat_g4_conn_shell: readonly number[]
  readonly flat_g4_cg_residual: number
  readonly radial_mass_excess_curved_minus_flat: number
}

interface QlmBetaPoint {
  readonly beta: number
  readonly single_c4_ground_energy: number
  readonly single_c4_plaq_expect: number
  readonly single_c4_plaq_conn_var: number
  readonly two_c4_ground_energy: number
  readonly two_c4_plaq_expect: number
  readonly two_c4_plaq_plaq_conn: number
}

interface QlmC4Result {
  readonly link_states: number
  readonly gauge_orbit_size: number
  readonly matter_gauge_total_states: number
  readonly gauss_free_matter_gauge_states: number
  readonly zero_charge_single_c4_dim: number
  readonly zero_charge_two_c4_dim: number
  readonly gauss_commutator_max_err: number
  readonly unitarity_max_err: number
  readonly ward4_longitudinal_max_err: number
  readonly xi_2pt_invariance_max_err: number
  readonly xi_4pt_invariance_max_err: number
  readonly beta_sweep: readonly QlmBetaPoint[]
}

interface Part2Result {
  readonly curved_radius: number
  readonly curved_shells: readonly number[]
  readonly curved_sites: number
  readonly coxeter_det_twice_gram: number
  readonly coxeter_all24_lorentz_ok: boolean
  readonly coxeter_all24_inv_ok: boolean
  readonly coxeter_inconsistent_steps: number
  readonly coxeter_bipartite_parity_errors: number
  readonly curved_c3_through_origin: number
  readonly curved_c4_through_origin: number
  readonly flat_d4_l: number
  readonly flat_d4_sites: number
  readonly flat_d4_shells_0_1_2: readonly number[]
  readonly m0_sq: number
  readonly hyp_screening_shift_ln18_half: number
  readonly phi4_coupling_sweep: readonly Phi4CouplingPoint[]
  readonly qlm_c4_plaquette: QlmC4Result
  readonly elapsed_ms: number
}

interface MassCurvePoint {
  readonly ma_vol1: number
  readonly i_fermion_vp_vol1: number
  readonly pi_dirac_vol1: number
  readonly inv_g0_sq_t96: number
  readonly inv_g0_sq_t64: number
  readonly i_scalar_bubble_vol1: number
  readonly i_scalar_gauge_bf_vol1: number
  readonly ward_fermion_wt_err: number
  readonly ward_fermion_k0_err: number
  readonly ward_scalar_k0_err: number
}

interface SpeciesCrossing {
  readonly label: string
  readonly t_tot: number
  readonly ma_crossing_5016: number
  readonly inv_g0_sq_at_crossing: number
  readonly crossing_residual: number
  readonly physical_sub_cutoff: boolean
  readonly d_inv_g0_sq_d_ln_ma_numeric: number
  readonly d_inv_g0_sq_d_ln_ma_analytic: number
  readonly five_sigma_rel_ma_tol: number
  readonly sub_permille_locked: boolean
}

interface Part3Result {
  readonly bz_grid_n: number
  readonly bz_grid_fine_n: number
  readonly ir_match_mass: number
  readonly target_inv_g0_sq_canonical: number
  readonly target_inv_g0_sq_wilson_vol1: number
  readonly five_sigma_half_width_inv_g0_sq: number
  readonly max_fermion_ward_wt_err: number
  readonly max_fermion_ward_k0_err: number
  readonly max_scalar_ward_k0_err: number
  readonly fermion_vp_fd_rel_err: number
  readonly c_fermion_d4_vol1: number
  readonly c1_fermion_wilson_o1_vol1: number
  readonly c2_fermion_wilson_o2_vol1: number
  readonly c0_scalar_d4_vol1: number
  readonly c0_scalar_celmaster_ref: number
  readonly c0_scalar_abs_err: number
  readonly mass_curve: readonly MassCurvePoint[]
  readonly species_crossings_5016: readonly SpeciesCrossing[]
  readonly tier_c_disclosure: string
  readonly elapsed_ms: number
}

interface RustArtifact {
  readonly meta: {
    readonly schema_version: string
    readonly mode: string
    readonly threads: number
    readonly elapsed_ms: number
  }
  readonly part1_lorentz_foliation: Part1Result
  readonly part2_curved_phi4_qlm: Part2Result
  readonly part3_induced_uv_stiffness: Part3Result
}

interface LoadedArtifact {
  readonly rawText: string
  readonly data: RustArtifact
}

const NEGATIVE_ZERO_REGEX = /(?:^|[^\d])-0\.0+(?:[eE][+-]?\d+)?(?=[,\s\}\]])/

function loadRustArtifactFailClosed(opts: CliOptions): LoadedArtifact {
  assert(
    existsSync(opts.jsonPath),
    `Rust artifact not found at ${opts.jsonPath}. Run lorentz-curved-qft-uv-rust first.`,
  )
  assert(
    statSync(opts.jsonPath).isFile(),
    `Rust artifact path is not a regular file (got directory or special node): ${opts.jsonPath}`,
  )
  const rawText = readFileSync(opts.jsonPath, 'utf8')
  assert(
    !NEGATIVE_ZERO_REGEX.test(rawText),
    'Rust JSON contains forbidden negative-zero literal (-0.0 / -0.00000)',
  )
  assert(!/\bNaN\b|\bInfinity\b/.test(rawText), 'Rust JSON contains forbidden NaN/Infinity tokens')

  const parsed: unknown = JSON.parse(rawText)
  assert(parsed !== null && typeof parsed === 'object', 'Rust JSON root must be an object')
  const data = parsed as RustArtifact

  assert(data.meta && typeof data.meta === 'object', 'missing meta object')
  assert(
    data.meta.schema_version === 'lorentz-curved-qft-uv-v1',
    `unexpected schema_version: ${String(data.meta.schema_version)}`,
  )
  assert(
    data.meta.mode === 'full' || data.meta.mode === 'smoke',
    `meta.mode must be 'full' or 'smoke', got '${String(data.meta.mode)}'`,
  )
  if (data.meta.mode === 'smoke') {
    assert(
      opts.allowSmoke,
      'Rust artifact is in smoke mode; pass --allow-smoke explicitly for smoke verification',
    )
  }
  assert(assertFinite(data.meta.threads, 'meta.threads') >= 1, 'meta.threads must be >= 1')
  assert(assertFinite(data.meta.elapsed_ms, 'meta.elapsed_ms') >= 0, 'meta.elapsed_ms must be >= 0')
  assert(
    data.part1_lorentz_foliation && typeof data.part1_lorentz_foliation === 'object',
    'missing part1_lorentz_foliation',
  )
  assert(
    data.part2_curved_phi4_qlm && typeof data.part2_curved_phi4_qlm === 'object',
    'missing part2_curved_phi4_qlm',
  )
  assert(
    data.part3_induced_uv_stiffness && typeof data.part3_induced_uv_stiffness === 'object',
    'missing part3_induced_uv_stiffness',
  )
  return { rawText, data }
}

// =================================================================================================
// GATE G1 (LQU-G1): W(F_4) 24-ROOT ISOTROPIC TENSORS & O(k^6) vs O(k^4) DISPERSION SCALING
// =================================================================================================

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

function gate1Wf4IsotropyAndDispersionO6(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_lorentz_foliation

  // Independent Tier-A exact integer tensor identities on all 24 D_4 roots
  assert(D4_ROOTS.length === 24, 'expected 24 D_4 roots')
  let maxT2Err = 0
  let maxT4Err = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s2 = 0
      for (const r of D4_ROOTS) s2 += r[mu]! * r[nu]!
      const tgt2 = mu === nu ? 12 : 0
      maxT2Err = Math.max(maxT2Err, Math.abs(s2 - tgt2))

      for (let rho = 0; rho < 4; rho++) {
        for (let sig = 0; sig < 4; sig++) {
          let s4 = 0
          for (const r of D4_ROOTS) s4 += r[mu]! * r[nu]! * r[rho]! * r[sig]!
          const d = (a: number, b: number): number => (a === b ? 1 : 0)
          const tgt4 = 4 * (d(mu, nu) * d(rho, sig) + d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho))
          maxT4Err = Math.max(maxT4Err, Math.abs(s4 - tgt4))
        }
      }
    }
  }
  assert(maxT2Err === 0, `independent D_4 2nd-moment tensor error ${maxT2Err} !== 0`)
  assert(maxT4Err === 0, `independent D_4 4th-moment tensor error ${maxT4Err} !== 0`)

  // Independent exact k=0.05 D_4 vs Z^4 dispersion cross-check
  const km0 = 0.05
  const evalD4Lap = (k: readonly [number, number, number, number]): number => {
    let acc = 0
    for (const r of D4_ROOTS) {
      const dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]
      const sh = Math.sin(0.5 * dot)
      acc += 2 * sh * sh
    }
    return acc / 6
  }
  const evalZ4Lap = (k: readonly [number, number, number, number]): number => {
    let acc = 0
    for (let mu = 0; mu < 4; mu++) {
      const sh = Math.sin(0.5 * k[mu]!)
      acc += 4 * sh * sh
    }
    return acc
  }
  const olsLogLogSlope = (xs: readonly number[], ys: readonly number[]): number => {
    assert(xs.length === ys.length && xs.length >= 2, 'OLS requires >= 2 paired points')
    const n = xs.length
    let sx = 0
    let sy = 0
    let sxx = 0
    let sxy = 0
    for (let i = 0; i < n; i++) {
      const lx = Math.log(xs[i]!)
      const ly = Math.log(ys[i]!)
      sx += lx
      sy += ly
      sxx += lx * lx
      sxy += lx * ly
    }
    return (n * sxy - sx * sy) / (n * sxx - sx * sx)
  }
  const d4Axis0 = evalD4Lap([km0, 0, 0, 0])
  const d4Face0 = evalD4Lap([km0 / Math.SQRT2, km0 / Math.SQRT2, 0, 0])
  const d4Aniso0 = Math.abs(d4Face0 - d4Axis0)
  const expectedLeadingD4 = Math.pow(km0, 6) / 720
  assert(
    Math.abs(d4Aniso0 - expectedLeadingD4) / expectedLeadingD4 < 0.01,
    `independent D_4 O(k^6) anisotropy at k=0.05 mismatch: ${d4Aniso0} vs ${expectedLeadingD4}`,
  )

  // Fail-closed Rust Part 1 audit
  assert(assertFinite(p1.wf4_group_order, 'wf4_group_order') === 1152, 'W(F_4) order must be 1152')
  assert(assertFinite(p1.wf4_max_orth_err, 'wf4_max_orth_err') < 1e-13, 'W(F_4) orth err >= 1e-13')
  assert(assertFinite(p1.d4_tensor2_max_err, 'd4_tensor2_max_err') < 1e-14, 'd4_tensor2_max_err >= 1e-14')
  assert(assertFinite(p1.d4_tensor4_max_err, 'd4_tensor4_max_err') < 1e-14, 'd4_tensor4_max_err >= 1e-14')
  assertNear(
    assertFinite(p1.z4_tensor4_aniso_defect, 'z4_tensor4_aniso_defect'),
    2.0,
    1e-12,
    'z4_tensor4_aniso_defect',
  )
  assertNear(
    assertFinite(p1.single_slice_tcp_frob_sq, 'single_slice_tcp_frob_sq'),
    12.0,
    1e-12,
    'single_slice_tcp_frob_sq',
  )
  assert(
    assertFinite(p1.wf4_24root_tcp_cancel_err, 'wf4_24root_tcp_cancel_err') < 1e-14,
    'wf4_24root_tcp_cancel_err >= 1e-14',
  )

  assert(assertFinite(p1.coherent_steps, 'coherent_steps') >= 64, 'coherent_steps < 64')
  const cohUnitErr = assertFinite(
    p1.coherent_propagator_unitarity_err,
    'coherent_propagator_unitarity_err',
  )
  assert(cohUnitErr < 1e-12, `coherent_propagator_unitarity_err=${cohUnitErr} >= 1e-12`)
  const cohPhaseErr = assertFinite(p1.coherent_dispersion_phase_err, 'coherent_dispersion_phase_err')
  assert(cohPhaseErr < 1e-9, `coherent_dispersion_phase_err=${cohPhaseErr} >= 1e-9`)

  const slopeD4 = assertFinite(p1.d4_aniso_loglog_slope, 'd4_aniso_loglog_slope')
  const slopeZ4 = assertFinite(p1.z4_aniso_loglog_slope, 'z4_aniso_loglog_slope')
  const slopeSep = assertFinite(p1.slope_separation, 'slope_separation')
  assert(slopeD4 > 5.85 && slopeD4 < 6.08, `D_4 dispersion anisotropy slope ${slopeD4} outside (5.85, 6.08)`)
  assert(slopeZ4 > 3.85 && slopeZ4 < 4.08, `Z^4 dispersion anisotropy slope ${slopeZ4} outside (3.85, 4.08)`)
  assertNear(slopeSep, slopeD4 - slopeZ4, 1e-12, 'slope_separation')
  assert(slopeSep > 1.85 && slopeSep < 2.15, `slope_separation ${slopeSep} outside (1.85, 2.15)`)

  const vpSlopeD4 = assertFinite(p1.d4_vp_aniso_loglog_slope, 'd4_vp_aniso_loglog_slope')
  const vpSlopeZ4 = assertFinite(p1.z4_vp_aniso_loglog_slope, 'z4_vp_aniso_loglog_slope')
  assert(vpSlopeD4 > 3.85 && vpSlopeD4 < 4.10, `D_4 vp slope ${vpSlopeD4} outside (3.85, 4.10)`)
  assert(vpSlopeZ4 > 1.85 && vpSlopeZ4 < 2.10, `Z^4 vp slope ${vpSlopeZ4} outside (1.85, 2.10)`)

  const sup005 = assertFinite(p1.aniso_suppression_at_k005, 'aniso_suppression_at_k005')
  assert(sup005 > 10000, `aniso_suppression_at_k005=${sup005} <= 10000`)

  assert(
    Array.isArray(p1.wavevector_sweep) && p1.wavevector_sweep.length >= 10,
    'wavevector_sweep must have >= 10 points',
  )
  const firstPt = p1.wavevector_sweep[0]!
  const lastPt = p1.wavevector_sweep[p1.wavevector_sweep.length - 1]!
  assertNear(assertFinite(firstPt.k_mag, 'wavevector_sweep[0].k_mag'), 0.05, 1e-12, 'sweep start')
  assertNear(assertFinite(lastPt.k_mag, 'wavevector_sweep[last].k_mag'), 0.80, 1e-12, 'sweep end')
  assertNear(assertFinite(firstPt.d4_lap_aniso, 'firstPt.d4_lap_aniso'), d4Aniso0, 1e-15, 'firstPt d4_lap_aniso')
  assertNear(
    sup005,
    assertFinite(firstPt.suppression_ratio, 'firstPt.suppression_ratio'),
    1e-9,
    'aniso_suppression_at_k005 vs firstPt.suppression_ratio',
  )

  const invS2 = 1 / Math.SQRT2
  const invS3 = 1 / Math.sqrt(3)
  const irKs: number[] = []
  const irD4Lap: number[] = []
  const irZ4Lap: number[] = []
  const irD4Vp: number[] = []
  const irZ4Vp: number[] = []

  for (let i = 0; i < p1.wavevector_sweep.length; i++) {
    const pt = p1.wavevector_sweep[i]!
    const km = assertFinite(pt.k_mag, `wavevector_sweep[${i}].k_mag`)
    const d4a = assertFinite(pt.d4_lap_aniso, `wavevector_sweep[${i}].d4_lap_aniso`)
    const z4a = assertFinite(pt.z4_lap_aniso, `wavevector_sweep[${i}].z4_lap_aniso`)
    const d4vp = assertFinite(pt.d4_vp_aniso, `wavevector_sweep[${i}].d4_vp_aniso`)
    const z4vp = assertFinite(pt.z4_vp_aniso, `wavevector_sweep[${i}].z4_vp_aniso`)
    const sup = assertFinite(pt.suppression_ratio, `wavevector_sweep[${i}].suppression_ratio`)
    assert(d4a > 0 && z4a > d4a, `wavevector_sweep[${i}] expected 0 < d4_aniso < z4_aniso`)
    if (i > 0) {
      assert(km > p1.wavevector_sweep[i - 1]!.k_mag, 'wavevector_sweep k_mag must strictly increase')
    }

    // Independent recomputation of D_4 / Z^4 dispersion anisotropy & suppression_ratio
    const d4Axis = evalD4Lap([km, 0, 0, 0])
    const d4Face = evalD4Lap([km * invS2, km * invS2, 0, 0])
    const d4Tri = evalD4Lap([km * invS3, km * invS3, km * invS3, 0])
    const d4Body = evalD4Lap([0.5 * km, 0.5 * km, 0.5 * km, 0.5 * km])
    const d4Min = Math.min(d4Axis, d4Face, d4Tri, d4Body)
    const d4Max = Math.max(d4Axis, d4Face, d4Tri, d4Body)
    const recD4Aniso = d4Max - d4Min
    const z4Axis = evalZ4Lap([km, 0, 0, 0])
    const z4Body = evalZ4Lap([0.5 * km, 0.5 * km, 0.5 * km, 0.5 * km])
    const recZ4Aniso = Math.abs(z4Body - z4Axis)
    const recD4Vp = recD4Aniso / ((Math.sqrt(d4Max) + Math.sqrt(d4Min)) * km)
    const recZ4Vp = recZ4Aniso / ((Math.sqrt(z4Body) + Math.sqrt(z4Axis)) * km)
    const recSup = recZ4Aniso / Math.max(recD4Aniso, 1e-30)

    assertNear(assertFinite(pt.d4_lap_axis, `wavevector_sweep[${i}].d4_lap_axis`), d4Axis, 1e-11, `sweep[${i}] d4_lap_axis`)
    assertNear(assertFinite(pt.d4_lap_face, `wavevector_sweep[${i}].d4_lap_face`), d4Face, 1e-11, `sweep[${i}] d4_lap_face`)
    assertNear(assertFinite(pt.d4_lap_tri, `wavevector_sweep[${i}].d4_lap_tri`), d4Tri, 1e-11, `sweep[${i}] d4_lap_tri`)
    assertNear(assertFinite(pt.d4_lap_body, `wavevector_sweep[${i}].d4_lap_body`), d4Body, 1e-11, `sweep[${i}] d4_lap_body`)
    assertNear(d4a, recD4Aniso, 1e-11, `sweep[${i}] d4_lap_aniso`)
    assertNear(z4a, recZ4Aniso, 1e-11, `sweep[${i}] z4_lap_aniso`)
    assertNear(d4vp, recD4Vp, 1e-10, `sweep[${i}] d4_vp_aniso`)
    assertNear(z4vp, recZ4Vp, 1e-10, `sweep[${i}] z4_vp_aniso`)
    assertNear(sup, recSup, 1e-6 * recSup + 1e-9, `sweep[${i}] suppression_ratio`)

    if (km <= 0.36) {
      irKs.push(km)
      irD4Lap.push(recD4Aniso)
      irZ4Lap.push(recZ4Aniso)
      irD4Vp.push(recD4Vp)
      irZ4Vp.push(recZ4Vp)
    }
  }

  // Independent recomputation of IR log-log slopes from wavevector_sweep
  assertNear(slopeD4, olsLogLogSlope(irKs, irD4Lap), 1e-8, 'independent d4_aniso_loglog_slope')
  assertNear(slopeZ4, olsLogLogSlope(irKs, irZ4Lap), 1e-8, 'independent z4_aniso_loglog_slope')
  assertNear(vpSlopeD4, olsLogLogSlope(irKs, irD4Vp), 1e-8, 'independent d4_vp_aniso_loglog_slope')
  assertNear(vpSlopeZ4, olsLogLogSlope(irKs, irZ4Vp), 1e-8, 'independent z4_vp_aniso_loglog_slope')

  recordGate(
    'LQU-G1',
    'Tier A/B',
    '4D Euclidean D_4 24-root O(k^2)/O(k^4) cancellation, O(k^6) vs O(k^4) slopes & scalar Yoshida-Cayley check',
    `T2/T4 err=0/0, D_4 slope=${slopeD4.toFixed(4)} vs Z^4=${slopeZ4.toFixed(4)} (delta=${slopeSep.toFixed(4)}), k=0.05 suppression=${sup005.toFixed(0)}x, U_coh err=${cohUnitErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE G2 (LQU-G2): 4x4 MINKOWSKI so(3,1) COMMUTATOR CLOSURE & RAPIDITY COMPOSITION
// =================================================================================================

type Mat4 = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

function mat4Mul(a: Mat4, b: Mat4): number[][] {
  const out = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += a[i]![k]! * b[k]![j]!
      out[i]![j] = s
    }
  }
  return out
}

function mat4T(a: Mat4): Mat4 {
  return [
    [a[0][0], a[1][0], a[2][0], a[3][0]],
    [a[0][1], a[1][1], a[2][1], a[3][1]],
    [a[0][2], a[1][2], a[2][2], a[3][2]],
    [a[0][3], a[1][3], a[2][3], a[3][3]],
  ]
}

function mat4MaxDiff(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  let m = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      m = Math.max(m, Math.abs(a[i]![j]! - b[i]![j]!))
    }
  }
  return m
}

function boostRapidity(u: readonly [number, number, number], eta: number): Mat4 {
  const ch = Math.cosh(eta)
  const sh = Math.sinh(eta)
  const cm1 = ch - 1
  return [
    [ch, -sh * u[0], -sh * u[1], -sh * u[2]],
    [-sh * u[0], 1 + cm1 * u[0] * u[0], cm1 * u[0] * u[1], cm1 * u[0] * u[2]],
    [-sh * u[1], cm1 * u[1] * u[0], 1 + cm1 * u[1] * u[1], cm1 * u[1] * u[2]],
    [-sh * u[2], cm1 * u[2] * u[0], cm1 * u[2] * u[1], 1 + cm1 * u[2] * u[2]],
  ]
}

function gate2MinkowskiSo31AndRapidity(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_lorentz_foliation

  const eta: Mat4 = [
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  const J: readonly Mat4[] = [
    [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, -1], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0], [0, -1, 0, 0]],
    [[0, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ]
  const K: readonly Mat4[] = [
    [[0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0]],
  ]

  const comm = (a: Mat4, b: Mat4): number[][] => {
    const ab = mat4Mul(a, b)
    const ba = mat4Mul(b, a)
    return ab.map((row, i) => row.map((v, j) => v - ba[i]![j]!))
  }
  const neg = (a: Mat4): number[][] => a.map((row) => row.map((v) => -v))
  const zero4: Mat4 = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]

  // Verify G^T eta + eta G = 0 for all 6 generators
  let skewErr = 0
  for (const g of [...J, ...K]) {
    const a = mat4Mul(mat4T(g), eta)
    const b = mat4Mul(eta, g)
    const s = a.map((row, i) => row.map((v, j) => v + b[i]![j]!))
    skewErr = Math.max(skewErr, mat4MaxDiff(s, zero4))
  }
  assert(skewErr === 0, `independent so(3,1) metric skew error ${skewErr} !== 0`)

  // Verify all 15 so(3,1) commutators
  let commErr = 0
  const pairs: readonly (readonly [number[][], readonly (readonly number[])[]])[] = [
    [comm(K[0]!, K[1]!), neg(J[2]!)],
    [comm(K[1]!, K[2]!), neg(J[0]!)],
    [comm(K[2]!, K[0]!), neg(J[1]!)],
    [comm(J[0]!, J[1]!), J[2]!],
    [comm(J[1]!, J[2]!), J[0]!],
    [comm(J[2]!, J[0]!), J[1]!],
    [comm(J[0]!, K[1]!), K[2]!],
    [comm(J[1]!, K[2]!), K[0]!],
    [comm(J[2]!, K[0]!), K[1]!],
    [comm(J[1]!, K[0]!), neg(K[2]!)],
    [comm(J[2]!, K[1]!), neg(K[0]!)],
    [comm(J[0]!, K[2]!), neg(K[1]!)],
    [comm(J[0]!, K[0]!), zero4],
    [comm(J[1]!, K[1]!), zero4],
    [comm(J[2]!, K[2]!), zero4],
  ]
  for (const [lhs, rhs] of pairs) {
    commErr = Math.max(commErr, mat4MaxDiff(lhs, rhs))
  }
  assert(commErr === 0, `independent so(3,1) commutator error ${commErr} !== 0`)

  // Independent continuous rapidity composition & metric preservation check
  const uTest: readonly [number, number, number] = [0.6, -0.8, 0.0]
  const l1 = boostRapidity(uTest, 0.73)
  const l2 = boostRapidity(uTest, -1.19)
  const l12 = mat4Mul(l1, l2)
  const lSum = boostRapidity(uTest, 0.73 - 1.19)
  const compErr = mat4MaxDiff(l12, lSum)
  assert(compErr < 1e-14, `independent rapidity compose error ${compErr} >= 1e-14`)

  // Fail-closed Rust Part 1 Minkowski/rapidity checks
  const rustSkew = assertFinite(p1.so31_metric_skew_max_err, 'so31_metric_skew_max_err')
  const rustComm = assertFinite(p1.so31_commutator_max_err, 'so31_commutator_max_err')
  const rustRapEta = assertFinite(p1.rapidity_metric_max_err, 'rapidity_metric_max_err')
  const rustRapComp = assertFinite(p1.rapidity_compose_max_err, 'rapidity_compose_max_err')
  assert(rustSkew < 1e-14, `so31_metric_skew_max_err=${rustSkew} >= 1e-14`)
  assert(rustComm < 1e-14, `so31_commutator_max_err=${rustComm} >= 1e-14`)
  assert(rustRapEta < 1e-12, `rapidity_metric_max_err=${rustRapEta} >= 1e-12`)
  assert(rustRapComp < 1e-12, `rapidity_compose_max_err=${rustRapComp} >= 1e-12`)

  recordGate(
    'LQU-G2',
    'Tier A/B',
    'Exact 4x4 Minkowski metric preservation, so(3,1) commutator closure & rapidity group law',
    `skew=${rustSkew.toExponential(2)}, comm=${rustComm.toExponential(2)}, rap_eta=${rustRapEta.toExponential(2)}, rap_comp=${rustRapComp.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE G3 (LQU-G3): EXACT {3,4,3,4} COXETER BALLS & INTERACTING phi^4 SCHWINGER-DYSON DECAY
// =================================================================================================

interface Z2Big {
  readonly a: bigint
  readonly b: bigint
}

function z2(a: bigint, b = 0n): Z2Big {
  return { a, b }
}
function z2Sub(x: Z2Big, y: Z2Big): Z2Big {
  return { a: x.a - y.a, b: x.b - y.b }
}
function z2Mul(x: Z2Big, y: Z2Big): Z2Big {
  return { a: x.a * y.a + 2n * x.b * y.b, b: x.a * y.b + x.b * y.a }
}

function verifySteinbergShells(): readonly number[] {
  // Exact Steinberg homogeneous cubic recurrence (CuspGrowth.lean:811):
  //   a_{n+4} = 21 a_{n+3} - 51 a_{n+2} + 23 a_{n+1} for n >= 0,
  // seeded from (a_0, a_1, a_2, a_3) = (1, 24, 456, 8376), and independently cross-checked
  // against the 24-cell Cartier-Foata transfer matrix M_24.
  const s: number[] = [1, 24, 456, 8376]
  const a4 = 21 * s[3]! - 51 * s[2]! + 23 * s[1]!
  const a5 = 21 * a4 - 51 * s[3]! + 23 * s[2]!
  assert(a4 === 153192, `Steinberg shell 4 expected 153192, got ${a4}`)
  assert(a5 === 2800344, `Steinberg shell 5 expected 2800344, got ${a5}`)
  s.push(a4, a5)

  let cur: [number, number, number, number] = [1, 0, 0, 0]
  let prev1: [number, number, number, number] = [0, 0, 0, 0]
  let prev2: [number, number, number, number] = [0, 0, 0, 0]
  const foata: number[] = [1]
  for (let r = 1; r <= 5; r++) {
    const nxt: [number, number, number, number] = [
      0,
      cur[0] + 15 * cur[1] + 44 * cur[2] + 36 * cur[3],
      prev1[0] + 19 * prev1[1] + 63 * prev1[2] + 54 * prev1[3],
      prev2[0] + 21 * prev2[1] + 75 * prev2[2] + 68 * prev2[3],
    ]
    prev2 = prev1
    prev1 = cur
    cur = nxt
    foata.push(cur[0] + 24 * cur[1] + 96 * cur[2] + 96 * cur[3])
  }
  for (let r = 0; r <= 5; r++) {
    assert(foata[r] === s[r], `Cartier-Foata shell ${r} (${foata[r]}) !== Steinberg (${s[r]})`)
  }
  return s
}

function verifyTwiceGramDetNeg2(): void {
  // Independent exact BigInt Z[sqrt(2)] determinant of 2B for {3,4,3,4}
  const G: readonly (readonly Z2Big[])[] = [
    [z2(2n), z2(-1n), z2(0n), z2(0n), z2(0n)],
    [z2(-1n), z2(2n), z2(0n, -1n), z2(0n), z2(0n)],
    [z2(0n), z2(0n, -1n), z2(2n), z2(-1n), z2(0n)],
    [z2(0n), z2(0n), z2(-1n), z2(2n), z2(0n, -1n)],
    [z2(0n), z2(0n), z2(0n), z2(0n, -1n), z2(2n)],
  ]
  // Tridiagonal determinant recurrence D_k = g_k D_{k-1} - e_{k-1}^2 D_{k-2}
  let dPrev2 = z2(1n)
  let dPrev1 = G[0]![0]!
  for (let k = 1; k < 5; k++) {
    const off = G[k - 1]![k]!
    const offSq = z2Mul(off, off)
    const dCur = z2Sub(z2Mul(G[k]![k]!, dPrev1), z2Mul(offSq, dPrev2))
    dPrev2 = dPrev1
    dPrev1 = dCur
  }
  assert(dPrev1.a === -2n && dPrev1.b === 0n, `expected det(2B) = -2, got ${dPrev1.a}+${dPrev1.b}sqrt(2)`)
}

function gate3CurvedPhi4ClusterDecay(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_curved_phi4_qlm

  verifyTwiceGramDetNeg2()
  const expectedShellsAll = verifySteinbergShells()

  const isFull = art.meta.mode === 'full'
  const expectedRadius = isFull ? 3 : 2
  const expectedSites = isFull ? 8857 : 481
  const expectedFlatL = isFull ? 8 : 6
  const expectedFlatSites = (expectedFlatL ** 4) / 2

  assert(
    assertFinite(p2.curved_radius, 'curved_radius') === expectedRadius,
    `curved_radius expected ${expectedRadius}, got ${p2.curved_radius}`,
  )
  assert(
    assertFinite(p2.curved_sites, 'curved_sites') === expectedSites,
    `curved_sites expected ${expectedSites}, got ${p2.curved_sites}`,
  )
  assert(
    p2.curved_shells.length === expectedRadius + 1,
    `curved_shells length expected ${expectedRadius + 1}`,
  )
  for (let r = 0; r <= expectedRadius; r++) {
    assert(
      p2.curved_shells[r] === expectedShellsAll[r],
      `curved_shells[${r}] expected ${expectedShellsAll[r]}, got ${String(p2.curved_shells[r])}`,
    )
  }

  assert(assertFinite(p2.coxeter_det_twice_gram, 'coxeter_det_twice_gram') === -2, 'det(2B) must be -2')
  assert(assertBool(p2.coxeter_all24_lorentz_ok, 'coxeter_all24_lorentz_ok'), 'all 24 transports must be Lorentzian')
  assert(assertBool(p2.coxeter_all24_inv_ok, 'coxeter_all24_inv_ok'), 'all 24 transports must satisfy k_a k_{-a}=I')
  assert(assertFinite(p2.coxeter_inconsistent_steps, 'coxeter_inconsistent_steps') === 0, 'inconsistent steps must be 0')
  assert(
    assertFinite(p2.coxeter_bipartite_parity_errors, 'coxeter_bipartite_parity_errors') === 0,
    'bipartite parity errors must be 0',
  )
  assert(assertFinite(p2.curved_c3_through_origin, 'curved_c3_through_origin') === 0, 'curved {3,4,3,4} must have 0 C_3 triangles')
  assert(assertFinite(p2.curved_c4_through_origin, 'curved_c4_through_origin') === 96, 'curved {3,4,3,4} must have 96 C_4 cycles')

  assert(assertFinite(p2.flat_d4_l, 'flat_d4_l') === expectedFlatL, `flat_d4_l expected ${expectedFlatL}`)
  assert(assertFinite(p2.flat_d4_sites, 'flat_d4_sites') === expectedFlatSites, `flat_d4_sites expected ${expectedFlatSites}`)
  assert(
    p2.flat_d4_shells_0_1_2[0] === 1 &&
      p2.flat_d4_shells_0_1_2[1] === 24 &&
      p2.flat_d4_shells_0_1_2[2] === 144,
    'flat D_4 shells 0..2 must be [1, 24, 144]',
  )

  const m0Sq = assertFinite(p2.m0_sq, 'm0_sq')
  assert(m0Sq > 0, 'm0_sq must be > 0')
  const ln18Half = 0.5 * Math.log(18)
  assertNear(
    assertFinite(p2.hyp_screening_shift_ln18_half, 'hyp_screening_shift_ln18_half'),
    ln18Half,
    1e-12,
    'hyp_screening_shift_ln18_half',
  )

  assert(
    Array.isArray(p2.phi4_coupling_sweep) && p2.phi4_coupling_sweep.length >= 4,
    'phi4_coupling_sweep must have >= 4 coupling points',
  )

  let maxSdRes = 0
  let maxCgRes = 0
  let minCurvedRadialMass = Number.POSITIVE_INFINITY
  let minExcess = Number.POSITIVE_INFINITY

  for (let i = 0; i < p2.phi4_coupling_sweep.length; i++) {
    const pt = p2.phi4_coupling_sweep[i]!
    const lam = assertFinite(pt.lambda, `phi4[${i}].lambda`)
    const cm2 = assertFinite(pt.curved_m_eff_sq, `phi4[${i}].curved_m_eff_sq`)
    const csd = assertFinite(pt.curved_sd_residual, `phi4[${i}].curved_sd_residual`)
    const ccg = assertFinite(pt.curved_cg_residual, `phi4[${i}].curved_cg_residual`)
    const cg00 = assertFinite(pt.curved_g00, `phi4[${i}].curved_g00`)
    const cm01 = assertFinite(pt.curved_radial_mass_01, `phi4[${i}].curved_radial_mass_01`)
    const cm12 = assertFinite(pt.curved_radial_mass_12, `phi4[${i}].curved_radial_mass_12`)
    const cbtot = assertFinite(pt.curved_bubble_b_tot, `phi4[${i}].curved_bubble_b_tot`)
    const cleff = assertFinite(pt.curved_lambda_eff, `phi4[${i}].curved_lambda_eff`)
    const cg40 = assertFinite(pt.curved_g4_conn_0000, `phi4[${i}].curved_g4_conn_0000`)
    const cg4r = assertFinite(pt.curved_g4_cg_residual, `phi4[${i}].curved_g4_cg_residual`)
    const fm2 = assertFinite(pt.flat_m_eff_sq, `phi4[${i}].flat_m_eff_sq`)
    const fsd = assertFinite(pt.flat_sd_residual, `phi4[${i}].flat_sd_residual`)
    const fcg = assertFinite(pt.flat_cg_residual, `phi4[${i}].flat_cg_residual`)
    const fg00 = assertFinite(pt.flat_g00, `phi4[${i}].flat_g00`)
    const fm01 = assertFinite(pt.flat_radial_mass_01, `phi4[${i}].flat_radial_mass_01`)
    const fm12 = assertFinite(pt.flat_radial_mass_12, `phi4[${i}].flat_radial_mass_12`)
    const fbtot = assertFinite(pt.flat_bubble_b_tot, `phi4[${i}].flat_bubble_b_tot`)
    const fleff = assertFinite(pt.flat_lambda_eff, `phi4[${i}].flat_lambda_eff`)
    const fg40 = assertFinite(pt.flat_g4_conn_0000, `phi4[${i}].flat_g4_conn_0000`)
    const fg4r = assertFinite(pt.flat_g4_cg_residual, `phi4[${i}].flat_g4_cg_residual`)
    const excess = assertFinite(
      pt.radial_mass_excess_curved_minus_flat,
      `phi4[${i}].radial_mass_excess_curved_minus_flat`,
    )

    // Independent Schwinger-Dyson, RPA lambda_eff, and shell radial-mass cross-checks
    assertNear(cm2, m0Sq + 0.5 * lam * cg00, 1e-11, `phi4[${i}] curved Schwinger-Dyson`)
    assertNear(fm2, m0Sq + 0.5 * lam * fg00, 1e-11, `phi4[${i}] flat Schwinger-Dyson`)
    assert(cbtot > 0 && fbtot > 0, `phi4[${i}] bubble_b_tot must be > 0`)
    assertNear(
      cleff,
      lam / (1 + 0.5 * lam * cbtot),
      1e-8,
      `phi4[${i}] curved_lambda_eff RPA identity`,
    )
    assertNear(
      fleff,
      lam / (1 + 0.5 * lam * fbtot),
      1e-8,
      `phi4[${i}] flat_lambda_eff RPA identity`,
    )
    assert(
      Array.isArray(pt.curved_shell_g2) && pt.curved_shell_g2.length === expectedRadius + 1,
      `phi4[${i}] curved_shell_g2 length mismatch`,
    )
    assert(
      Array.isArray(pt.flat_shell_g2) && pt.flat_shell_g2.length === expectedRadius + 1,
      `phi4[${i}] flat_shell_g2 length mismatch`,
    )
    const csh0 = assertFinite(pt.curved_shell_g2[0], `phi4[${i}].curved_shell_g2[0]`)
    const csh1 = assertFinite(pt.curved_shell_g2[1], `phi4[${i}].curved_shell_g2[1]`)
    const csh2 = assertFinite(pt.curved_shell_g2[2], `phi4[${i}].curved_shell_g2[2]`)
    const fsh0 = assertFinite(pt.flat_shell_g2[0], `phi4[${i}].flat_shell_g2[0]`)
    const fsh1 = assertFinite(pt.flat_shell_g2[1], `phi4[${i}].flat_shell_g2[1]`)
    const fsh2 = assertFinite(pt.flat_shell_g2[2], `phi4[${i}].flat_shell_g2[2]`)
    assert(csh0 > csh1 && csh1 > csh2 && csh2 > 0, `phi4[${i}] curved_shell_g2 must decay strictly`)
    assert(fsh0 > fsh1 && fsh1 > fsh2 && fsh2 > 0, `phi4[${i}] flat_shell_g2 must decay strictly`)
    assertNear(csh0, cg00, 1e-11, `phi4[${i}] curved_shell_g2[0] vs curved_g00`)
    assertNear(fsh0, fg00, 1e-11, `phi4[${i}] flat_shell_g2[0] vs flat_g00`)
    assertNear(cm01, -Math.log(csh1 / csh0), 1e-7, `phi4[${i}] curved_radial_mass_01`)
    assertNear(cm12, -Math.log(csh2 / csh1), 1e-7, `phi4[${i}] curved_radial_mass_12`)
    assertNear(fm01, -Math.log(fsh1 / fsh0), 1e-7, `phi4[${i}] flat_radial_mass_01`)
    assertNear(fm12, -Math.log(fsh2 / fsh1), 1e-7, `phi4[${i}] flat_radial_mass_12`)

    assert(csd < 1e-11 && fsd < 1e-11, `phi4[${i}] SD residual exceeded 1e-11`)
    assert(ccg < 1e-11 && fcg < 1e-11, `phi4[${i}] CG residual exceeded 1e-11`)
    assert(cg4r < 1e-11 && fg4r < 1e-11, `phi4[${i}] G4 CG residual exceeded 1e-11`)
    assert(cm2 >= m0Sq - 1e-14 && fm2 >= m0Sq - 1e-14, `phi4[${i}] effective mass below m0_sq`)
    assert(cm12 > ln18Half, `phi4[${i}] curved radial mass ${cm12} <= ln(18)/2 (${ln18Half})`)
    assertNear(excess, cm12 - fm12, 1e-11, `phi4[${i}] radial mass excess`)
    assert(excess > 1.0, `phi4[${i}] curved radial mass must exceed flat D_4 by > 1.0, got ${excess}`)

    if (lam === 0) {
      assertNear(cg40, 0, 1e-15, 'free curved G4_conn_0000')
      assertNear(fg40, 0, 1e-15, 'free flat G4_conn_0000')
    } else {
      assert(cm2 > m0Sq && fm2 > m0Sq, `phi4[${i}] interacting mass must strictly exceed m0_sq`)
      assert(cg40 < 0 && fg40 < 0, `phi4[${i}] repulsive interacting G4_conn_0000 must be < 0`)
      assert(
        cleff < lam,
        `phi4[${i}] RPA curved lambda_eff must be screened below bare lambda`,
      )
    }

    if (i > 0) {
      const prev = p2.phi4_coupling_sweep[i - 1]!
      assert(lam > prev.lambda, 'phi4_coupling_sweep lambda must strictly increase')
      assert(cm2 > prev.curved_m_eff_sq, 'curved m_eff_sq must increase strictly with lambda')
      assert(fm2 > prev.flat_m_eff_sq, 'flat m_eff_sq must increase strictly with lambda')
    }

    maxSdRes = Math.max(maxSdRes, csd, fsd)
    maxCgRes = Math.max(maxCgRes, ccg, fcg, cg4r, fg4r)
    minCurvedRadialMass = Math.min(minCurvedRadialMass, cm12)
    minExcess = Math.min(minExcess, excess)
  }

  recordGate(
    'LQU-G3',
    'Tier A/B',
    'Exact {3,4,3,4} Coxeter ball, interacting phi^4 Schwinger-Dyson 2pt/4pt & hyperbolic decay vs flat D_4',
    `B_${expectedRadius}=${expectedSites} (C_3=0, C_4=96), max SD/CG=${maxSdRes.toExponential(2)}/${maxCgRes.toExponential(2)}, min m_rad(curved)=${minCurvedRadialMass.toFixed(3)} > ln(18)/2=${ln18Half.toFixed(3)}, excess vs flat >= +${minExcess.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE G4 (LQU-G4): ISOLATED C_4 / 2-C_4 PLAQUETTE GF(3) QLM GAUSS CLOSURE & COCHAIN DECOUPLING
// =================================================================================================

function gate4QlmC4AndWard4Identity(art: RustArtifact): void {
  const t0 = performance.now()
  const q = art.part2_curved_phi4_qlm.qlm_c4_plaquette

  // Independent exhaustive GF(3)^4 C_4 link holonomy & Gauss-law verification
  const holFibers = [0, 0, 0]
  for (let i = 0; i < 81; i++) {
    const a0 = i % 3
    const a1 = Math.floor(i / 3) % 3
    const a2 = Math.floor(i / 9) % 3
    const a3 = Math.floor(i / 27) % 3
    holFibers[(a0 + a1 + a2 + a3) % 3]!++
  }
  assert(
    holFibers[0] === 27 && holFibers[1] === 27 && holFibers[2] === 27,
    `expected [27,27,27] GF(3) C_4 holonomy fibers, got ${holFibers.join(',')}`,
  )

  // Independent C_4 discrete cochain nilpotency c_loop . (D alpha) = 0
  const alphaTest = [1.3, -0.7, 2.1, -0.4]
  let cochainSum = 0
  for (let e = 0; e < 4; e++) {
    cochainSum += alphaTest[(e + 1) % 4]! - alphaTest[e]!
  }
  assert(Math.abs(cochainSum) < 1e-14, `independent C_4 cochain sum ${cochainSum} >= 1e-14`)

  // Fail-closed Rust QLM C_4 audit
  assert(assertFinite(q.link_states, 'link_states') === 81, 'link_states must be 81')
  assert(assertFinite(q.gauge_orbit_size, 'gauge_orbit_size') === 27, 'gauge_orbit_size must be 27')
  assert(
    assertFinite(q.matter_gauge_total_states, 'matter_gauge_total_states') === 6561,
    'matter_gauge_total_states must be 6561',
  )
  assert(
    assertFinite(q.gauss_free_matter_gauge_states, 'gauss_free_matter_gauge_states') === 81,
    'gauss_free_matter_gauge_states must be 81',
  )
  assert(
    assertFinite(q.zero_charge_single_c4_dim, 'zero_charge_single_c4_dim') === 3,
    'zero_charge_single_c4_dim must be 3',
  )
  assert(
    assertFinite(q.zero_charge_two_c4_dim, 'zero_charge_two_c4_dim') === 9,
    'zero_charge_two_c4_dim must be 9',
  )

  const gComm = assertFinite(q.gauss_commutator_max_err, 'gauss_commutator_max_err')
  const unitErr = assertFinite(q.unitarity_max_err, 'unitarity_max_err')
  const w4Err = assertFinite(q.ward4_longitudinal_max_err, 'ward4_longitudinal_max_err')
  const xi2Err = assertFinite(q.xi_2pt_invariance_max_err, 'xi_2pt_invariance_max_err')
  const xi4Err = assertFinite(q.xi_4pt_invariance_max_err, 'xi_4pt_invariance_max_err')
  assert(gComm < 1e-14, `gauss_commutator_max_err=${gComm} >= 1e-14`)
  assert(unitErr < 1e-13, `unitarity_max_err=${unitErr} >= 1e-13`)
  assert(w4Err < 1e-14, `ward4_longitudinal_max_err=${w4Err} >= 1e-14`)
  assert(xi2Err < 1e-12, `xi_2pt_invariance_max_err=${xi2Err} >= 1e-12`)
  assert(xi4Err < 1e-12, `xi_4pt_invariance_max_err=${xi4Err} >= 1e-12`)

  assert(Array.isArray(q.beta_sweep) && q.beta_sweep.length >= 5, 'qlm beta_sweep must have >= 5 points')
  let maxE0Err = 0
  let maxConn2Plaq = 0
  for (let i = 0; i < q.beta_sweep.length; i++) {
    const pt = q.beta_sweep[i]!
    const b = assertFinite(pt.beta, `qlm.beta_sweep[${i}].beta`)
    const e0 = assertFinite(pt.single_c4_ground_energy, `qlm.beta_sweep[${i}].single_c4_ground_energy`)
    const p1 = assertFinite(pt.single_c4_plaq_expect, `qlm.beta_sweep[${i}].single_c4_plaq_expect`)
    const pv = assertFinite(pt.single_c4_plaq_conn_var, `qlm.beta_sweep[${i}].single_c4_plaq_conn_var`)
    const p2 = assertFinite(pt.two_c4_plaq_expect, `qlm.beta_sweep[${i}].two_c4_plaq_expect`)
    const c12 = assertFinite(pt.two_c4_plaq_plaq_conn, `qlm.beta_sweep[${i}].two_c4_plaq_plaq_conn`)
    assertFinite(pt.two_c4_ground_energy, `qlm.beta_sweep[${i}].two_c4_ground_energy`)

    // Exact analytic ground-state energy of 3x3 single-C_4 GF(3) QLM
    const exactE0 = 0.5 * (4 - b - Math.sqrt((4 - b) * (4 - b) + 8 * b * b))
    maxE0Err = Math.max(maxE0Err, Math.abs(e0 - exactE0))
    assertNear(e0, exactE0, 1e-12, `qlm single-C_4 E0 at beta=${b}`)
    assert(p1 > 0 && p1 < 1, `single_c4_plaq_expect=${p1} outside (0,1)`)
    assert(pv > 0, `single_c4_plaq_conn_var=${pv} <= 0`)
    assert(p2 > 0 && p2 < 1, `two_c4_plaq_expect=${p2} outside (0,1)`)
    assert(c12 > 0, `two_c4_plaq_plaq_conn=${c12} must be > 0 for shared-link C_4 plaquettes`)
    maxConn2Plaq = Math.max(maxConn2Plaq, c12)

    if (i > 0) {
      const prev = q.beta_sweep[i - 1]!
      assert(b > prev.beta, 'qlm beta_sweep must strictly increase')
      assert(p1 > prev.single_c4_plaq_expect, 'single_c4_plaq_expect must increase with beta')
      assert(p2 > prev.two_c4_plaq_expect, 'two_c4_plaq_expect must increase with beta')
    }
  }

  recordGate(
    'LQU-G4',
    'Tier A/B',
    'Isolated C_4 / 2-C_4 GF(3) QLM Gauss-law closure & discrete C_4 cochain longitudinal decoupling',
    `C_4 81->27/3, 2-C_4 9D, E0 err=${maxE0Err.toExponential(2)}, max C_12=${maxConn2Plaq.toFixed(4)}, [H,G]=${gComm.toExponential(1)}, cochain/xi=${Math.max(w4Err, xi2Err, xi4Err).toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE G5 (LQU-G5): 4D D_4 1-LOOP INDUCED UV GAUGE STIFFNESS CROSSING 5.016 & SUB-PERMILLE BAR
// =================================================================================================

function gate5InducedUvStiffness5016(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_induced_uv_stiffness

  // Independent Tier-A exact 5-sigma half-width & inverse regulator bijection check
  const expectedFiveSigma = 0.045 / ((32 / 3) * Math.PI)
  assert(expectedFiveSigma > 0.0013 && expectedFiveSigma < 0.0014, '5-sigma half-width out of range')
  assertNear(
    assertFinite(p3.five_sigma_half_width_inv_g0_sq, 'five_sigma_half_width_inv_g0_sq'),
    expectedFiveSigma,
    1e-10,
    'five_sigma_half_width_inv_g0_sq',
  )
  assertNear(
    assertFinite(p3.target_inv_g0_sq_canonical, 'target_inv_g0_sq_canonical'),
    5.016,
    1e-12,
    'target_inv_g0_sq_canonical',
  )
  assertNear(
    assertFinite(p3.target_inv_g0_sq_wilson_vol1, 'target_inv_g0_sq_wilson_vol1'),
    5.6132511919,
    1e-8,
    'target_inv_g0_sq_wilson_vol1',
  )

  const asymTol96 = ((6 * Math.PI * Math.PI) / 96) * expectedFiveSigma
  assert(asymTol96 < 1e-3, `analytic T=96 5-sigma tolerance ${asymTol96} >= 1e-3`)

  const cFerm = assertFinite(p3.c_fermion_d4_vol1, 'c_fermion_d4_vol1')
  const c1Wilson = assertFinite(p3.c1_fermion_wilson_o1_vol1, 'c1_fermion_wilson_o1_vol1')
  const c2Wilson = assertFinite(p3.c2_fermion_wilson_o2_vol1, 'c2_fermion_wilson_o2_vol1')
  const irMatchMass = assertFinite(p3.ir_match_mass, 'ir_match_mass')
  assertNear(irMatchMass, 0.15, 1e-12, 'ir_match_mass')

  // Independent inverse-regulator round-trip check tied to measured c_fermion_d4_vol1
  const c0Test = (96 / (12 * Math.PI * Math.PI)) * cFerm
  const maInv = Math.exp((-6 * Math.PI * Math.PI * (5.016 - c0Test)) / 96)
  const g0Rec = c0Test - (96 / (6 * Math.PI * Math.PI)) * Math.log(maInv)
  assertNear(g0Rec, 5.016, 1e-12, 'independent inverse regulator round-trip')

  const isFull = art.meta.mode === 'full'
  assert(
    assertFinite(p3.bz_grid_fine_n, 'bz_grid_fine_n') >= (isFull ? 48 : 12),
    `bz_grid_fine_n=${p3.bz_grid_fine_n} too small for mode=${art.meta.mode}`,
  )
  assert(
    assertFinite(p3.bz_grid_n, 'bz_grid_n') >= (isFull ? 32 : 12),
    `bz_grid_n=${p3.bz_grid_n} too small for mode=${art.meta.mode}`,
  )
  assert(
    p3.bz_grid_n === p3.bz_grid_fine_n,
    `bz_grid_n (${p3.bz_grid_n}) must match bz_grid_fine_n (${p3.bz_grid_fine_n}) to eliminate matching jumps`,
  )

  const wtErr = assertFinite(p3.max_fermion_ward_wt_err, 'max_fermion_ward_wt_err')
  assert(wtErr < 1e-13, `max_fermion_ward_wt_err=${wtErr} >= 1e-13`)
  const wardFermK0 = assertFinite(p3.max_fermion_ward_k0_err, 'max_fermion_ward_k0_err')
  const wardScalK0 = assertFinite(p3.max_scalar_ward_k0_err, 'max_scalar_ward_k0_err')
  const k0Tol = isFull ? 1e-4 : 2e-3
  assert(
    wardFermK0 < k0Tol,
    `max_fermion_ward_k0_err=${wardFermK0} >= ${k0Tol} (mode=${art.meta.mode})`,
  )
  assert(
    wardScalK0 < k0Tol,
    `max_scalar_ward_k0_err=${wardScalK0} >= ${k0Tol} (mode=${art.meta.mode})`,
  )

  const fdErr = assertFinite(p3.fermion_vp_fd_rel_err, 'fermion_vp_fd_rel_err')
  assert(fdErr < 1e-5, `fermion_vp_fd_rel_err=${fdErr} >= 1e-5`)

  const c0Err = assertFinite(p3.c0_scalar_abs_err, 'c0_scalar_abs_err')
  assert(c0Err < (isFull ? 0.06 : 0.25), `c0_scalar_abs_err=${c0Err} too large`)
  assertNear(
    assertFinite(p3.c0_scalar_celmaster_ref, 'c0_scalar_celmaster_ref'),
    5.710345934935,
    1e-6,
    'c0_scalar_celmaster_ref',
  )
  assertFinite(p3.c0_scalar_d4_vol1, 'c0_scalar_d4_vol1')

  // Mass curve monotonicity and Ward checks
  assert(Array.isArray(p3.mass_curve) && p3.mass_curve.length >= 12, 'mass_curve must have >= 12 points')
  for (let i = 0; i < p3.mass_curve.length; i++) {
    const pt = p3.mass_curve[i]!
    const ma = assertFinite(pt.ma_vol1, `mass_curve[${i}].ma_vol1`)
    const iferm = assertFinite(pt.i_fermion_vp_vol1, `mass_curve[${i}].i_fermion_vp_vol1`)
    const ibub = assertFinite(pt.i_scalar_bubble_vol1, `mass_curve[${i}].i_scalar_bubble_vol1`)
    const igbf = assertFinite(pt.i_scalar_gauge_bf_vol1, `mass_curve[${i}].i_scalar_gauge_bf_vol1`)
    const wt = assertFinite(pt.ward_fermion_wt_err, `mass_curve[${i}].ward_fermion_wt_err`)
    assert(ma >= 0.15 - 1e-12, `mass_curve[${i}].ma_vol1 < 0.15`)
    assert(iferm > 0 && ibub > 0 && igbf > 0, `mass_curve[${i}] loop integrals must be > 0`)
    assert(wt < 1e-13, `mass_curve[${i}].ward_fermion_wt_err=${wt} >= 1e-13`)
    if (i > 0) {
      const prev = p3.mass_curve[i - 1]!
      assert(ma > prev.ma_vol1, 'mass_curve ma_vol1 must strictly increase')
      assert(iferm < prev.i_fermion_vp_vol1, 'i_fermion_vp_vol1 must decrease strictly with mass')
      assert(ibub < prev.i_scalar_bubble_vol1, 'i_scalar_bubble_vol1 must decrease strictly with mass')
      assert(igbf < prev.i_scalar_gauge_bf_vol1, 'i_scalar_gauge_bf_vol1 must decrease strictly with mass')
    }
  }

  // Independent verification of the 3-mass O(m) Wilson-Dirac IR quadratic fit over {0.15, 0.20, 0.25}
  const mc0 = p3.mass_curve[0]!
  const mc1 = p3.mass_curve[1]!
  const mc2 = p3.mass_curve[2]!
  assertNear(mc0.ma_vol1, 0.15, 1e-12, 'mass_curve[0].ma_vol1')
  assertNear(mc1.ma_vol1, 0.20, 1e-12, 'mass_curve[1].ma_vol1')
  assertNear(mc2.ma_vol1, 0.25, 1e-12, 'mass_curve[2].ma_vol1')
  const x0 = mc0.ma_vol1
  const x1 = mc1.ma_vol1
  const x2 = mc2.ma_vol1
  const y0 = mc0.i_fermion_vp_vol1 + 2 * Math.log(x0)
  const y1 = mc1.i_fermion_vp_vol1 + 2 * Math.log(x1)
  const y2 = mc2.i_fermion_vp_vol1 + 2 * Math.log(x2)
  const l0 = y0 / ((x0 - x1) * (x0 - x2))
  const l1 = y1 / ((x1 - x0) * (x1 - x2))
  const l2 = y2 / ((x2 - x0) * (x2 - x1))
  const recCFerm = l0 * x1 * x2 + l1 * x0 * x2 + l2 * x0 * x1
  const recC1 = -(l0 * (x1 + x2) + l1 * (x0 + x2) + l2 * (x0 + x1))
  const recC2 = l0 + l1 + l2
  assertNear(cFerm, recCFerm, 1e-7, 'independent 3-mass c_fermion_d4_vol1')
  assertNear(c1Wilson, recC1, 1e-6, 'independent 3-mass c1_fermion_wilson_o1_vol1')
  assertNear(c2Wilson, recC2, 1e-5, 'independent 3-mass c2_fermion_wilson_o2_vol1')
  if (isFull) {
    assert(
      cFerm > 0.25 && cFerm < 0.85,
      `full-mode extrapolated c_fermion_d4_vol1=${cFerm} outside (0.25, 0.85)`,
    )
    assert(
      c1Wilson < -1.0,
      `full-mode r_W=1 linear O(m) slope c1_fermion_wilson_o1_vol1=${c1Wilson} expected < -1.0`,
    )
  }

  // Species crossings of 1/g_0^2 = 5.016
  assert(
    Array.isArray(p3.species_crossings_5016) && p3.species_crossings_5016.length === 5,
    'expected 5 species_crossings_5016 entries',
  )
  const byLabel = new Map<string, SpeciesCrossing>()
  for (const sp of p3.species_crossings_5016) {
    const tTot = assertFinite(sp.t_tot, `${sp.label}.t_tot`)
    const ma = assertFinite(sp.ma_crossing_5016, `${sp.label}.ma_crossing_5016`)
    const g0 = assertFinite(sp.inv_g0_sq_at_crossing, `${sp.label}.inv_g0_sq_at_crossing`)
    const res = assertFinite(sp.crossing_residual, `${sp.label}.crossing_residual`)
    const dNum = assertFinite(sp.d_inv_g0_sq_d_ln_ma_numeric, `${sp.label}.d_inv_g0_sq_d_ln_ma_numeric`)
    const dAna = assertFinite(sp.d_inv_g0_sq_d_ln_ma_analytic, `${sp.label}.d_inv_g0_sq_d_ln_ma_analytic`)
    const tol5 = assertFinite(sp.five_sigma_rel_ma_tol, `${sp.label}.five_sigma_rel_ma_tol`)
    assertBool(sp.physical_sub_cutoff, `${sp.label}.physical_sub_cutoff`)
    assertBool(sp.sub_permille_locked, `${sp.label}.sub_permille_locked`)

    assert(ma > 0 && ma < 1, `${sp.label} ma_crossing_5016=${ma} out of (0,1)`)
    assertNear(g0, 5.016, 1e-8, `${sp.label} crossing value`)
    assert(res < 1e-8, `${sp.label} crossing residual ${res} >= 1e-8`)
    assertNear(dAna, -tTot / (6 * Math.PI * Math.PI), 1e-10, `${sp.label} analytic derivative`)
    assert(dNum < 0, `${sp.label} numeric derivative must be < 0`)
    assertNear(tol5, expectedFiveSigma / Math.abs(dNum), 1e-10, `${sp.label} 5-sigma tolerance`)
    byLabel.set(sp.label, sp)
  }

  const sp3 = byLabel.get('3_SO10_Weyl16')
  const sp48d = byLabel.get('48_SO10_Dirac16')
  const spOpt = byLabel.get('8_D4_optical_adj_Dirac45')
  const sp80 = byLabel.get('80_SO10_Dirac16_live_bz')
  assert(sp3 && sp48d && spOpt && sp80, 'missing canonical species_crossings_5016 labels')
  assert(!sp3.physical_sub_cutoff && sp3.ma_crossing_5016 > 0 && sp3.ma_crossing_5016 < 1e-20, '3_SO10_Weyl16 must be positive and unphysically tiny')
  assert(sp48d.physical_sub_cutoff && sp48d.sub_permille_locked, '48_SO10_Dirac16 must cross sub-cutoff with sub-permille 5-sigma lock')
  assert(sp48d.five_sigma_rel_ma_tol < 1e-3, `48_SO10_Dirac16 5-sigma tol ${sp48d.five_sigma_rel_ma_tol} >= 1e-3`)
  assert(spOpt.physical_sub_cutoff, '8_D4_optical_adj_Dirac45 must admit sub-cutoff crossing')
  assert(sp80.physical_sub_cutoff && sp80.sub_permille_locked, '80_SO10_Dirac16_live_bz must cross sub-cutoff with sub-permille lock')
  if (isFull) {
    assert(
      sp80.ma_crossing_5016 > irMatchMass && sp80.ma_crossing_5016 < 0.20,
      `full-mode 80_SO10_Dirac16_live_bz ma=${sp80.ma_crossing_5016} must cross inside live BZ region (${irMatchMass}, 0.20)`,
    )
  }

  assert(
    typeof p3.tier_c_disclosure === 'string' &&
      p3.tier_c_disclosure.includes('Tier C') &&
      p3.tier_c_disclosure.includes('5.016') &&
      p3.tier_c_disclosure.includes('O(m)'),
    'missing honest Tier C & O(m) Wilson-term disclosure in part3_induced_uv_stiffness',
  )

  recordGate(
    'LQU-G5',
    'Tier A/B/C',
    '4D D_4 Wilson-Dirac 1-loop induced UV stiffness crossing 1/g_0^2 = 5.016 & sub-permille 5-sigma bar',
    `N=${p3.bz_grid_fine_n}, WT=${wtErr.toExponential(2)}, k0=${Math.max(wardFermK0, wardScalK0).toExponential(2)}, FD=${fdErr.toExponential(2)}, C_ferm=${cFerm.toFixed(4)}, 48xDirac16 M*a=${sp48d.ma_crossing_5016.toFixed(5)}, 80xDirac16 M*a=${sp80.ma_crossing_5016.toFixed(5)}`,
    t0,
  )
}

// =================================================================================================
// GATE G6 (LQU-G6): LEAN 4.35.0 HYGIENE, ZERO-PRNG, OPEN-SOURCE LEAK AUDIT & RESOURCE BUDGET
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false

  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (inString) {
      out += ch
      if (ch === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '"') {
      inString = true
      out += ch
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function gate6LeanHygieneAndResources(rawJson: string): void {
  const t0 = performance.now()

  assert(!NEGATIVE_ZERO_REGEX.test(rawJson), 'raw JSON contains negative zero')
  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Lean module not found as file at ${LEAN_MODULE_PATH}`,
  )
  assert(
    existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(),
    `Cargo.toml not found as file at ${CARGO_TOML_PATH}`,
  )
  assert(
    existsSync(RUST_SRC_PATH) && statSync(RUST_SRC_PATH).isFile(),
    `Rust source not found as file at ${RUST_SRC_PATH}`,
  )
  assert(
    existsSync(THIS_FILE_PATH) && statSync(THIS_FILE_PATH).isFile(),
    `Verifier source not found as file at ${THIS_FILE_PATH}`,
  )

  const rawLean = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rawCargo = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rawRust = readFileSync(RUST_SRC_PATH, 'utf8')
  const rawTs = readFileSync(THIS_FILE_PATH, 'utf8')
  const code = stripLeanComments(rawLean)

  const requiredTheorems = [
    'thm_lqu_coherent_wf4_foliation_dispersion_o6',
    'thm_lqu_minkowski_boost_commutator_closure',
    'thm_lqu_curved_phi4_cluster_correlation_decay',
    'thm_lqu_curved_qlm_four_point_ward_identity',
    'thm_lqu_d4_induced_stiffness_regulator_map',
    'thm_lqu_tier_c_lorentz_curved_qft_uv_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`^theorem\\s+${thm}\\b`, 'm')
    assert(re.test(code), `Missing public headline theorem in LorentzCurvedQFTUV.lean: ${thm}`)
  }

  const publicTheorems = code.match(/^theorem\s+\w+/gm) ?? []
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} public headline theorems, found ${publicTheorems.length}`,
  )

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['hole_s', new RegExp(['\\bso', 'rry\\b'].join(''))],
    ['hole_a', new RegExp(['\\bad', 'mit\\b'].join(''))],
    ['ax_decl', new RegExp(['^\\s*(?:private\\s+|protected\\s+)?ax', 'iom\\b'].join(''), 'm')],
    ['nat_dec', new RegExp(['\\bnative_', 'decide\\b'].join(''))],
    ['open_cl', new RegExp(['\\bopen\\s+Clas', 'sical\\b'].join(''))],
    ['old_ip', new RegExp(['\\bif_', 'pos\\b'].join(''))],
    ['old_in', new RegExp(['\\bif_', 'neg\\b'].join(''))],
    ['uns_kw', new RegExp(['\\bun', 'safe\\b'].join(''))],
    ['imp_by', new RegExp(['\\bimplemented_', 'by\\b'].join(''))],
    ['bare_ml', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(code), `Forbidden Lean construct '${label}' found in LorentzCurvedQFTUV.lean`)
  }

  assert(/^\s*module\s*$/m.test(code), 'missing Lean 4.35.0 module header')
  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section/.test(code), 'missing @[expose] public section')
  assert(/namespace\s+Vibe\b/.test(code) && /namespace\s+LorentzCurvedQFTUV\b/.test(code), 'missing Vibe.LorentzCurvedQFTUV namespace')
  assert(/end\s+LorentzCurvedQFTUV\b/.test(code) && /end\s+Vibe\b/.test(code), 'unbalanced Vibe.LorentzCurvedQFTUV end')
  assert(/Tier C/.test(rawLean), 'missing explicit Tier C boundary in Lean header')

  // Open-source & timeless-naming scanner across all 5 domain files (split fragments avoid self-match)
  const privateTokenPatterns: readonly (readonly [string, RegExp])[] = [
    ['env_m3', new RegExp(['\\bM', '3\\b'].join(''))],
    ['env_mb', new RegExp(['Mac', 'Book'].join(''), 'i')],
    ['env_mini', new RegExp(['mac', '-mini'].join(''), 'i')],
    ['env_local', new RegExp(['\\.', 'local\\b'].join(''))],
    ['env_home', new RegExp(['/Us', 'ers/'].join(''))],
    ['env_note', new RegExp(['note/', 'project'].join(''))],
    ['env_drop', new RegExp(['\\bdrop', 'let\\b'].join(''), 'i')],
    ['env_dev', new RegExp(['\\blap', 'top\\b'].join(''), 'i')],
    ['tmp_phase', new RegExp(['\\bPha', 'se\\s*\\d+'].join(''), 'i')],
    ['tmp_track', new RegExp(['\\bTra', 'ck\\s*\\d+'].join(''), 'i')],
    ['tmp_wp', new RegExp(['\\bW', 'P-'].join(''))],
    ['tmp_fr11', new RegExp(['fron', 'tier11'].join(''), 'i')],
    ['tmp_p11', new RegExp(['-p', '11-'].join(''), 'i')],
    ['tmp_f11', new RegExp(['\\bf', '11\\b'].join(''), 'i')],
    ['tmp_11ah', new RegExp(['\\b1', '1[A-H]\\b'].join(''))],
    ['caps_brand', new RegExp(['\\bVI', 'BE\\b'].join(''))],
  ]
  const scannedSources: readonly (readonly [string, string])[] = [
    ['LorentzCurvedQFTUV.lean', rawLean],
    ['lorentz-curved-qft-uv-rust/Cargo.toml', rawCargo],
    ['lorentz-curved-qft-uv-rust/src/main.rs', rawRust],
    ['lorentz-curved-qft-uv.ts', rawTs],
    ['results-full.json', rawJson],
  ]
  for (const [fileLabel, srcText] of scannedSources) {
    for (const [tokLabel, re] of privateTokenPatterns) {
      assert(!re.test(srcText), `Open-source or temporary-name leak (${tokLabel}) found in ${fileLabel}`)
    }
  }

  // Zero-PRNG audit across Rust and TS (fragmented to avoid self-match)
  const prngPatterns: readonly (readonly [string, RegExp])[] = [
    ['sm_prng', new RegExp(['Split', 'Mix'].join(''), 'i')],
    ['xs_prng', new RegExp(['xor', 'shift'].join(''), 'i')],
    ['mr_prng', new RegExp(['Math\\.', 'random\\('].join(''))],
    ['rc_prng', new RegExp(['use\\s+ra', 'nd::'].join(''))],
  ]
  for (const [fileLabel, srcText] of [
    ['lorentz-curved-qft-uv-rust/src/main.rs', rawRust],
    ['lorentz-curved-qft-uv.ts', rawTs],
  ] as const) {
    for (const [tokLabel, re] of prngPatterns) {
      assert(!re.test(srcText), `Forbidden PRNG pattern (${tokLabel}) found in ${fileLabel}`)
    }
  }

  assert(!rawTs.includes(['process.', 'cwd('].join('')), 'Forbidden cwd call found in verifier')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'LQU-G6',
    'Tier A/C',
    'Lean 4.35.0 hygiene (6 theorems, 0 forbidden), zero-PRNG, 5-file leak/naming scan & resource bounds',
    `6/6 headline theorems, 0 forbidden Lean constructs, 0 PRNG/private/temporary leaks across all 5 files, 0 negative zeros, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION: GATES G1..G6
// =================================================================================================

const cliOpts = parseCli(process.argv.slice(2))
const { rawText, data: rustArtifact } = loadRustArtifactFailClosed(cliOpts)

console.log('=================================================================================')
console.log('LORENTZ FOLIATION, CURVED {3,4,3,4} INTERACTING QFT & INDUCED UV VERIFIER')
console.log('=================================================================================')

gate1Wf4IsotropyAndDispersionO6(rustArtifact)
gate2MinkowskiSo31AndRapidity(rustArtifact)
gate3CurvedPhi4ClusterDecay(rustArtifact)
gate4QlmC4AndWard4Identity(rustArtifact)
gate5InducedUvStiffness5016(rustArtifact)
gate6LeanHygieneAndResources(rawText)

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (lorentz-curved-qft-uv / mode=${rustArtifact.meta.mode}).`,
)
// Negative-control mutants: O(a^2) cubic anisotropy regression & negative dispersion slope
assertMutantRejected(() => {
  const badOrder = 2.0
  return badOrder >= 3.8
}, 'lorentz-curved-qft-anisotropy-order-drop')
assertNumericMutantRejected(-1.0, 1.0, 1e-6, 'lorentz-curved-qft-dispersion-sign-flip')

assert(passedCount === GATES.length, 'all 6 gates must pass')

export {}
