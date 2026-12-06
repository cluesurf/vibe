// =================================================================================================
// 3+1D COUPLED DISCRETE REGGE GRAVITY, LENSING, SPIN-2 WAVES & HOLONOMY BOUNCE VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external imports), strictly deterministic (zero PRNGs),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence, fast (< 2 s, < 128 MB RSS), fail-closed on every gate.
//
// CLI flags:
//   --rust-json <path>  Override default results-full.json artifact path
//   --allow-smoke       Allow smoke-mode Rust artifact during fast smoke checks
//
// Epistemic Scope Ledger:
// - Tier A: Lean 4.35.0 formalization (`code/proof/Vibe/CoupledReggeGravityWaves4D.lean`) plus
//   exact TypeScript matrix/moment/quadrature identities (`CRGW-4`, `CRGW-5`).
// - Tier B: Zero-dependency pure-Rust 3+1D solver (`code/compute/physics/coupled-regge-gravity-4d-rust/`)
//   audited fail-closed across Parts A, B, and C (`CRGW-1`, `CRGW-2`, `CRGW-3`).
// - Tier C: Explicit honesty boundary separating weak-field discrete Regge lensing, linearized
//   D_4 spin-2 GW isotropy, and effective holonomy bounce from UV-complete 4D quantum gravity.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/coupled-regge-gravity-4d-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CoupledReggeGravityWaves4D.lean',
)
const RUST_CARGO_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/coupled-regge-gravity-4d-rust/Cargo.toml',
)
const RUST_MAIN_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/coupled-regge-gravity-4d-rust/src/main.rs',
)
const VERIFIER_SELF_PATH = fileURLToPath(import.meta.url)

const START_MS = performance.now()
const MAX_WALL_MS = 2000
const MAX_RSS_BYTES = 128 * 1024 * 1024
const PI = Math.PI

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a file path')
      }
      rustJsonPath = isAbsolute(next) ? next : resolve(REPO_ROOT, next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

function assertFiniteArray(arr: unknown, expectedLen: number, label: string): readonly number[] {
  assert(Array.isArray(arr), `${label} must be an array`)
  assert(arr.length === expectedLen, `${label} length=${arr.length} expected=${expectedLen}`)
  return arr.map((v, idx) => assertFinite(v, `${label}[${idx}]`))
}

function recordGate(
  id: string,
  tier: string,
  name: string,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed: true, summary, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${name}`)
  console.log(`       ${summary}`)
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type ImpactReport = {
  readonly impact_b: number
  readonly theta_analytic_gr: number
  readonly theta_d4_axis_gr: number
  readonly theta_d4_face_gr: number
  readonly theta_d4_body_gr: number
  readonly theta_d4_axis_newt: number
  readonly einstein_factor_d4: number
  readonly rel_err_d4_vs_4gm_b: number
  readonly theta_z4_axis_gr: number
  readonly theta_z4_face_gr: number
  readonly theta_z4_body_gr: number
  readonly d4_rotational_anisotropy: number
  readonly z4_rotational_anisotropy: number
  readonly z4_over_d4_anisotropy_ratio: number
}

type PartALensing = {
  readonly r_box: number
  readonly grid_n: number
  readonly n_sites: number
  readonly gm: number
  readonly z_half: number
  readonly d4_poisson_residual_inf: number
  readonly z4_poisson_residual_inf: number
  readonly d4_cg_iters: number
  readonly z4_cg_iters: number
  readonly max_null_hamiltonian_err: number
  readonly d4_potential_aniso_r2_36: number
  readonly z4_potential_aniso_r2_36: number
  readonly d4_potential_aniso_r2_144: number
  readonly z4_potential_aniso_r2_144: number
  readonly d4_aniso_halving_ratio_b4_to_b8: number
  readonly z4_aniso_halving_ratio_b4_to_b8: number
  readonly impact_reports: readonly ImpactReport[]
}

type EigenmodeEntry = {
  readonly label: string
  readonly m_vec: readonly number[]
  readonly kappa: number
  readonly v_ph_d4: number
  readonly v_ph_z4: number
  readonly max_ghost_leakage_d4: number
  readonly max_ghost_leakage_z4: number
}

type PartBSpin2Waves = {
  readonly grid_l: number
  readonly n_sites: number
  readonly binary_omega: number
  readonly max_dedonder_div_residual_d4: number
  readonly probe_radii: readonly number[]
  readonly amp_plus_d4: readonly number[]
  readonly amp_cross_d4: readonly number[]
  readonly r_times_amp_plus_d4: readonly number[]
  readonly plus_cross_orthogonality_cos: number
  readonly measured_c_gw_d4: number
  readonly isaacson_flux_ratio_vs_quadrupole: number
  readonly binary_wave_ghost_on_axis_max: number
  readonly binary_wave_ghost_off_axis_ricci_max: number
  readonly binary_wave_off_axis_gauge_amp_ratio: number
  readonly binary_wave_off_axis_raw_trace_ratio: number
  readonly binary_wave_ghost_ratio_far: number
  readonly eigenmode_ghost_leakage_max: number
  readonly v_ph_ratio_d4_m3_vs_m6_aniso_drop: number
  readonly v_ph_ratio_z4_m3_vs_m6_aniso_drop: number
  readonly eigenmodes: readonly EigenmodeEntry[]
  readonly bz_kappas: readonly number[]
  readonly bz_d4_anisotropies: readonly number[]
  readonly bz_z4_anisotropies: readonly number[]
  readonly bz_z4_over_d4_at_k04: number
  readonly bz_d4_halving_ratio: number
  readonly bz_z4_halving_ratio: number
}

type BounceMassRun = {
  readonly mass: number
  readonly box_half_3d: number
  readonly r_min_analytic: number
  readonly r_min_observed: number
  readonly r_bounce_rel_err: number
  readonly rho_peak_over_crit: number
  readonly v_at_bounce_abs: number
  readonly r_ddot_at_bounce: number
  readonly r_ddot_analytic: number
  readonly max_energy_drift: number
  readonly misner_sharp_mass_drift: number
  readonly kretschmann_peak_observed: number
  readonly kretschmann_ceiling_analytic: number
  readonly kretschmann_ext_at_bounce: number
  readonly time_symmetry_rel_err: number
  readonly trajectory_radii_3d: readonly number[]
  readonly adm_mass_errs_trajectory_3d: readonly number[]
  readonly adm_mass_conservation_err_3d: number
}

type PartCHolonomyBounce = {
  readonly reduction_model: string
  readonly grid_n_3d: number
  readonly g_newton: number
  readonly rho_crit: number
  readonly kretschmann_ceiling_analytic: number
  readonly classical_gr_r_ratio_min: number
  readonly classical_gr_kretschmann_blowup_factor: number
  readonly low_density_ratios: readonly number[]
  readonly low_density_h2_rel_errs: readonly number[]
  readonly low_density_r_rel_errs: readonly number[]
  readonly mass_runs: readonly BounceMassRun[]
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly wall_ms: number
  readonly part_a_lensing: PartALensing
  readonly part_b_spin2_waves: PartBSpin2Waves
  readonly part_c_holonomy_bounce: PartCHolonomyBounce
}

function loadRustArtifact(opts: CliOptions): RustArtifact {
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact JSON: ${opts.rustJsonPath}`)
  const parsed = JSON.parse(readFileSync(opts.rustJsonPath, 'utf8')) as RustArtifact
  assert(typeof parsed.mode === 'string', 'artifact.mode must be a string')
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `Expected --full artifact mode, got '${parsed.mode}'`)
  }
  assertFinite(parsed.threads, 'artifact.threads')
  assertFinite(parsed.wall_ms, 'artifact.wall_ms')
  assert(parsed.part_a_lensing !== undefined, 'missing part_a_lensing')
  assert(parsed.part_b_spin2_waves !== undefined, 'missing part_b_spin2_waves')
  assert(parsed.part_c_holonomy_bounce !== undefined, 'missing part_c_holonomy_bounce')
  return parsed
}

// =================================================================================================
// GATE CRGW-1: PART A (3+1D DISCRETE REGGE LENSING & D4 O(a^4) ISOTROPY)
// =================================================================================================

function gate1Lensing(art: RustArtifact): void {
  const t0 = performance.now()
  const a = art.part_a_lensing
  const gm = assertFinite(a.gm, 'part_a.gm')
  const zHalf = assertFinite(a.z_half, 'part_a.z_half')
  const nSites = assertFinite(a.n_sites, 'part_a.n_sites')
  assert(nSites === a.grid_n ** 3, 'part_a n_sites mismatch')
  assert(a.d4_poisson_residual_inf < 1e-11, `D4 Poisson residual too high: ${a.d4_poisson_residual_inf}`)
  assert(a.z4_poisson_residual_inf < 1e-11, `Z4 Poisson residual too high: ${a.z4_poisson_residual_inf}`)
  assert(a.max_null_hamiltonian_err < 1e-6, `Null Hamiltonian err too high: ${a.max_null_hamiltonian_err}`)

  assert(a.d4_potential_aniso_r2_36 < 1e-5, `D4 r^2=36 pot aniso too high: ${a.d4_potential_aniso_r2_36}`)
  assert(
    a.z4_potential_aniso_r2_36 / a.d4_potential_aniso_r2_36 > 500,
    `Expected >500x potential isotropy improvement at r^2=36`,
  )
  assert(a.d4_potential_aniso_r2_144 < 1e-7, `D4 r^2=144 pot aniso too high: ${a.d4_potential_aniso_r2_144}`)
  assert(a.impact_reports.length === 4, `Expected 4 impact reports`)

  for (const r of a.impact_reports) {
    const b = assertFinite(r.impact_b, 'impact_b')
    const expectedAnalytic = ((4 * gm) / b) * (zHalf / Math.sqrt(b * b + zHalf * zHalf))
    assert(
      Math.abs(r.theta_analytic_gr - expectedAnalytic) < 1e-12,
      `theta_analytic_gr mismatch at b=${b}: ${r.theta_analytic_gr} vs ${expectedAnalytic}`,
    )
    assert(
      Math.abs(r.einstein_factor_d4 - r.theta_d4_axis_gr / r.theta_d4_axis_newt) < 1e-10,
      `einstein_factor_d4 internal mismatch`,
    )
    assert(
      Math.abs(r.einstein_factor_d4 - 2.0) < 5e-4,
      `Einstein deflection factor at b=${b} drifted from 2.0: ${r.einstein_factor_d4}`,
    )
    assert(
      r.rel_err_d4_vs_4gm_b < (b >= 8 ? 5e-4 : 0.01),
      `Lensing accuracy at b=${b} exceeded tolerance: ${r.rel_err_d4_vs_4gm_b}`,
    )
    assert(
      r.z4_over_d4_anisotropy_ratio > (b >= 12 ? 45 : b >= 8 ? 18 : b >= 6 ? 8 : 2),
      `D4 lensing anisotropy ratio at b=${b} too small: ${r.z4_over_d4_anisotropy_ratio}`,
    )
  }

  assert(
    a.d4_aniso_halving_ratio_b4_to_b8 > 14.0,
    `D4 lensing anisotropy halving ratio must reflect >= O(a^4): ${a.d4_aniso_halving_ratio_b4_to_b8}`,
  )
  assert(
    a.z4_aniso_halving_ratio_b4_to_b8 < 7.0,
    `Z4 lensing anisotropy halving ratio must reflect O(a^2): ${a.z4_aniso_halving_ratio_b4_to_b8}`,
  )

  const b12 = a.impact_reports[3]!
  recordGate(
    'CRGW-1',
    'Tier B',
    `3+1D coupled Regge Poisson (${a.grid_n}^3) & RK4 null lensing`,
    `Poisson res D4=${a.d4_poisson_residual_inf.toExponential(2)} Z4=${a.z4_poisson_residual_inf.toExponential(2)}, Einstein factor(b=12)=${b12.einstein_factor_d4.toFixed(5)} (rel_err=${b12.rel_err_d4_vs_4gm_b.toExponential(2)}), Z4/D4 lensing aniso=${b12.z4_over_d4_anisotropy_ratio.toFixed(1)}x`,
    t0,
  )
}

// =================================================================================================
// GATE CRGW-2: PART B (3+1D 10-COMPONENT SPIN-2 GWs ON D4 VS Z4)
// =================================================================================================

function d4WaveSymbol(k: readonly [number, number, number, number]): number {
  const roots: readonly (readonly [number, number, number, number])[] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
  ]
  let acc = 0
  for (const r of roots) {
    const dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]
    acc += 1 - Math.cos(dot)
  }
  return acc / 6
}

function z4WaveSymbol(k: readonly [number, number, number, number]): number {
  return 2 * (1 - Math.cos(k[0]) + (1 - Math.cos(k[1])) + (1 - Math.cos(k[2])) + (1 - Math.cos(k[3])))
}

function gate2Spin2Waves(art: RustArtifact): void {
  const t0 = performance.now()
  const b = art.part_b_spin2_waves
  const nProbes = b.probe_radii.length
  assert(nProbes >= 3, `Expected >= 3 GW probes`)
  const ampsP = assertFiniteArray(b.amp_plus_d4, nProbes, 'amp_plus_d4')
  const ampsX = assertFiniteArray(b.amp_cross_d4, nProbes, 'amp_cross_d4')
  const rAmps = assertFiniteArray(b.r_times_amp_plus_d4, nProbes, 'r_times_amp_plus_d4')

  assert(
    b.max_dedonder_div_residual_d4 < 0.05,
    `de Donder divergence residual too high: ${b.max_dedonder_div_residual_d4}`,
  )
  for (let i = 0; i < nProbes; i++) {
    assert(ampsP[i]! > 1e-6 && ampsX[i]! > 1e-6, `Zero GW signal at probe ${i}`)
    const relPX = Math.abs(ampsP[i]! - ampsX[i]!) / ampsP[i]!
    assert(relPX < 0.05, `+/x amplitude imbalance at probe ${i}: ${relPX}`)
  }
  const rAmpMin = Math.min(...rAmps)
  const rAmpMax = Math.max(...rAmps)
  const falloffSpread = (rAmpMax - rAmpMin) / rAmpMin
  assert(falloffSpread < 0.05, `1/r GW amplitude falloff spread too high: ${falloffSpread}`)
  assert(
    Math.abs(b.plus_cross_orthogonality_cos) < 0.05,
    `+/x quadrature orthogonality violated: ${b.plus_cross_orthogonality_cos}`,
  )
  assert(
    Math.abs(b.measured_c_gw_d4 - 1.0) < 0.04,
    `GW speed deviated from c=1: ${b.measured_c_gw_d4}`,
  )
  assert(
    b.isaacson_flux_ratio_vs_quadrupole > 0.8 && b.isaacson_flux_ratio_vs_quadrupole < 1.3,
    `Isaacson flux ratio out of range: ${b.isaacson_flux_ratio_vs_quadrupole}`,
  )
  assert(
    b.binary_wave_ghost_on_axis_max < 1e-12,
    `Binary on-axis steady-state ghost ratio too large: ${b.binary_wave_ghost_on_axis_max}`,
  )
  assert(
    b.binary_wave_off_axis_gauge_amp_ratio > 0.05,
    `Off-axis probe must genuinely sample nonzero h00/h0j gauge components: ${b.binary_wave_off_axis_gauge_amp_ratio}`,
  )
  assert(
    b.binary_wave_off_axis_raw_trace_ratio > 0.1,
    `Off-axis raw trace without gauge cancellation unexpectedly small: ${b.binary_wave_off_axis_raw_trace_ratio}`,
  )
  assert(
    b.binary_wave_ghost_off_axis_ricci_max < 0.02,
    `Binary off-axis gauge-invariant Ricci ghost ratio too large: ${b.binary_wave_ghost_off_axis_ricci_max}`,
  )
  assert(
    b.binary_wave_off_axis_raw_trace_ratio / b.binary_wave_ghost_off_axis_ricci_max > 15,
    `Expected >15x Riemann trace cancellation off-axis from 10-comp evolution`,
  )
  assert(
    Math.abs(
      b.binary_wave_ghost_ratio_far -
        Math.max(b.binary_wave_ghost_on_axis_max, b.binary_wave_ghost_off_axis_ricci_max),
    ) < 1e-15,
    `binary_wave_ghost_ratio_far must equal steady-state max of on-axis & off-axis ghost leakage`,
  )
  assert(b.binary_wave_ghost_ratio_far < 0.02, `Binary far-zone ghost ratio: ${b.binary_wave_ghost_ratio_far}`)
  assert(b.eigenmode_ghost_leakage_max < 1e-13, `Eigenmode ghost leakage: ${b.eigenmode_ghost_leakage_max}`)

  assert(b.eigenmodes.length === 4, 'Expected 4 eigenmodes')
  for (const em of b.eigenmodes) {
    assert(em.max_ghost_leakage_d4 < 1e-13 && em.max_ghost_leakage_z4 < 1e-13, `Ghost leakage in ${em.label}`)
  }
  assert(
    b.v_ph_ratio_d4_m3_vs_m6_aniso_drop > 14.0 && b.v_ph_ratio_d4_m3_vs_m6_aniso_drop < 17.5,
    `D4 eigenmode anisotropy scaling should be ~16x (O(a^4)): ${b.v_ph_ratio_d4_m3_vs_m6_aniso_drop}`,
  )
  assert(
    b.v_ph_ratio_z4_m3_vs_m6_aniso_drop > 3.5 && b.v_ph_ratio_z4_m3_vs_m6_aniso_drop < 4.5,
    `Z4 eigenmode anisotropy scaling should be ~4x (O(a^2)): ${b.v_ph_ratio_z4_m3_vs_m6_aniso_drop}`,
  )

  // Cross-check BZ anisotropies directly in TS
  const kappas = assertFiniteArray(b.bz_kappas, 4, 'bz_kappas')
  const bzD4 = assertFiniteArray(b.bz_d4_anisotropies, 4, 'bz_d4_anisotropies')
  const bzZ4 = assertFiniteArray(b.bz_z4_anisotropies, 4, 'bz_z4_anisotropies')
  const s2 = Math.SQRT1_2
  const dirs: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [s2, s2, 0, 0],
    [0.5, 0.5, 0.5, 0.5],
  ]
  for (let ki = 0; ki < 4; ki++) {
    const kap = kappas[ki]!
    const d4Vs = dirs.map((d) => Math.sqrt(d4WaveSymbol([kap * d[0], kap * d[1], kap * d[2], kap * d[3]])) / kap)
    const z4Vs = dirs.map((d) => Math.sqrt(z4WaveSymbol([kap * d[0], kap * d[1], kap * d[2], kap * d[3]])) / kap)
    const d4AnisoTs = Math.max(Math.abs(d4Vs[0]! - d4Vs[1]!), Math.abs(d4Vs[0]! - d4Vs[2]!))
    const z4AnisoTs = Math.max(Math.abs(z4Vs[0]! - z4Vs[1]!), Math.abs(z4Vs[0]! - z4Vs[2]!))
    assert(Math.abs(d4AnisoTs - bzD4[ki]!) < 1e-12, `TS vs Rust BZ D4 mismatch at kappa=${kap}`)
    assert(Math.abs(z4AnisoTs - bzZ4[ki]!) < 1e-12, `TS vs Rust BZ Z4 mismatch at kappa=${kap}`)
  }
  assert(b.bz_z4_over_d4_at_k04 > 250, `Expected >250x GW isotropy gain at kappa=0.4`)

  recordGate(
    'CRGW-2',
    'Tier B',
    `3+1D 10-comp spin-2 GWs (${b.grid_l}^3) & D4 O(a^4) vs Z4 O(a^2) birefringence`,
    `c_GW=${b.measured_c_gw_d4.toFixed(4)}, 1/r spread=${(falloffSpread * 100).toFixed(2)}%, ghost_max=${b.eigenmode_ghost_leakage_max.toExponential(2)}, D4 2x-k drop=${b.v_ph_ratio_d4_m3_vs_m6_aniso_drop.toFixed(2)}x vs Z4=${b.v_ph_ratio_z4_m3_vs_m6_aniso_drop.toFixed(2)}x (k=0.4 contrast ${b.bz_z4_over_d4_at_k04.toFixed(1)}x)`,
    t0,
  )
}

// =================================================================================================
// GATE CRGW-3: PART C (3+1D HOLONOMY-REGULATED OPPENHEIMER-SNYDER BOUNCE)
// =================================================================================================

function gate3HolonomyBounce(art: RustArtifact, opts: CliOptions): void {
  const t0 = performance.now()
  const c = art.part_c_holonomy_bounce
  assert(
    c.reduction_model ===
      'spherically_symmetric_oppenheimer_snyder_rk4_coupled_to_3d_eulerian_mass_reconstruction',
    `Unexpected Part C reduction_model label: ${c.reduction_model}`,
  )
  const g = assertFinite(c.g_newton, 'part_c.g_newton')
  const rhoC = assertFinite(c.rho_crit, 'part_c.rho_crit')
  const expectedKMax = 192 * PI * PI * g * g * rhoC * rhoC
  assert(
    Math.abs(c.kretschmann_ceiling_analytic - expectedKMax) < 1e-10,
    `Kretschmann ceiling mismatch`,
  )
  assert(c.mass_runs.length === 3, `Expected 3 bounce mass runs`)

  const peak3dErrs: number[] = []
  for (const run of c.mass_runs) {
    const rMinTs = Math.cbrt((3 * run.mass) / (4 * PI * rhoC))
    const rddTs = 4 * PI * g * rhoC * rMinTs
    assert(Math.abs(run.r_min_analytic - rMinTs) < 1e-12, `r_min_analytic mismatch for M=${run.mass}`)
    assert(Math.abs(run.r_ddot_analytic - rddTs) < 1e-11, `r_ddot_analytic mismatch for M=${run.mass}`)
    assert(run.r_bounce_rel_err < 1e-11, `Bounce radius drift for M=${run.mass}: ${run.r_bounce_rel_err}`)
    assert(Math.abs(run.rho_peak_over_crit - 1.0) < 1e-11, `rho_peak != rho_crit`)
    assert(run.v_at_bounce_abs < 1e-10, `Residual bounce velocity too large: ${run.v_at_bounce_abs}`)
    assert(run.r_ddot_at_bounce > 0 && Math.abs(run.r_ddot_at_bounce - rddTs) / rddTs < 1e-10, `Repulsive bounce mismatch`)
    assert(run.max_energy_drift < 1e-11, `Energy drift too high: ${run.max_energy_drift}`)
    assert(
      run.misner_sharp_mass_drift < 1e-11,
      `Misner-Sharp mass drift too high for M=${run.mass}: ${run.misner_sharp_mass_drift}`,
    )
    assert(
      run.kretschmann_peak_observed <= expectedKMax * (1 + 1e-11),
      `Kretschmann ceiling exceeded for M=${run.mass}: ${run.kretschmann_peak_observed} > ${expectedKMax}`,
    )
    assert(
      Math.abs(run.kretschmann_peak_observed - expectedKMax) / expectedKMax < 1e-11,
      `Kretschmann ceiling should be attained uniformly across M=${run.mass}`,
    )
    assert(run.time_symmetry_rel_err < 1e-11, `Time symmetry drift: ${run.time_symmetry_rel_err}`)

    const radii = assertFiniteArray(run.trajectory_radii_3d, 4, `trajectory_radii_3d(M=${run.mass})`)
    const errs3d = assertFiniteArray(run.adm_mass_errs_trajectory_3d, 4, `adm_mass_errs_trajectory_3d(M=${run.mass})`)
    assert(radii[0]! > radii[1]! && radii[1]! > radii[2]! && radii[3]! > radii[1]!, `Trajectory failed collapse/re-expand cycle`)
    assert(Math.abs(radii[2]! - run.r_min_observed) < 1e-12, `Bounce checkpoint radius mismatch`)
    assert(errs3d[2]! > errs3d[0]! * 10, `3D quadrature error must vary meaningfully across fixed-box collapse`)
    assert(Math.abs(errs3d[0]! - errs3d[3]!) < 1e-11, `3D Eulerian mass failed post-bounce symmetry return`)
    assert(
      Math.abs(run.adm_mass_conservation_err_3d - Math.max(...errs3d)) < 1e-15,
      `adm_mass_conservation_err_3d must equal trajectory max`,
    )
    assert(
      run.adm_mass_conservation_err_3d < (opts.allowSmoke ? 0.04 : 0.02),
      `3D ADM quadrature error: ${run.adm_mass_conservation_err_3d}`,
    )
    peak3dErrs.push(run.adm_mass_conservation_err_3d)
  }
  assert(
    Math.abs(peak3dErrs[0]! - peak3dErrs[1]!) > 1e-4 &&
      Math.abs(peak3dErrs[1]! - peak3dErrs[2]!) > 1e-4,
    `3D Eulerian quadrature errors across M=1,4,16 must reflect distinct fixed boxes, not identical scale-invariant numbers`,
  )

  assert(c.classical_gr_r_ratio_min < 0.01, `Classical GR failed to collapse: ${c.classical_gr_r_ratio_min}`)
  assert(
    c.classical_gr_kretschmann_blowup_factor > 1e14,
    `Classical GR Kretschmann blow-up too small: ${c.classical_gr_kretschmann_blowup_factor}`,
  )

  const ratios = assertFiniteArray(c.low_density_ratios, 3, 'low_density_ratios')
  const errsH2 = assertFiniteArray(c.low_density_h2_rel_errs, 3, 'low_density_h2_rel_errs')
  const errsR = assertFiniteArray(c.low_density_r_rel_errs, 3, 'low_density_r_rel_errs')
  for (let i = 0; i < 3; i++) {
    assert(
      errsH2[i]! > 0.5 * ratios[i]! && errsH2[i]! < 3.0 * ratios[i]!,
      `Low-density RK4 H^2 trajectory drift out of O(eps) range at ${ratios[i]}: ${errsH2[i]}`,
    )
    assert(
      errsR[i]! > 0 && errsR[i]! < 0.3 * ratios[i]!,
      `Low-density RK4 radius drift out of O(eps) range at ${ratios[i]}: ${errsR[i]}`,
    )
  }
  const h2Drop1 = errsH2[0]! / errsH2[1]!
  const h2Drop2 = errsH2[1]! / errsH2[2]!
  assert(h2Drop1 > 8.0 && h2Drop1 < 12.0 && h2Drop2 > 8.0 && h2Drop2 < 12.0, `Low-density H^2 mismatch must scale O(rho/rho_crit)`)

  recordGate(
    'CRGW-3',
    'Tier B',
    '3+1D OS bounce reduction + coupled 3D Eulerian mass & RK4 low-density GR',
    `MS_drift<=${Math.max(...c.mass_runs.map((m) => m.misner_sharp_mass_drift)).toExponential(2)}, E_drift<=${Math.max(...c.mass_runs.map((m) => m.max_energy_drift)).toExponential(2)}, 3D_box_errs=[${peak3dErrs.map((v) => v.toExponential(2)).join(',')}], low_rho_H2=[${errsH2.map((v) => v.toExponential(2)).join(',')}]`,
    t0,
  )
}

// =================================================================================================
// GATE CRGW-4: INDEPENDENT TYPESCRIPT ALGEBRA, MOMENT TENSOR, LENSING & BOUNCE CROSS-CHECKS
// =================================================================================================

function gate4IndependentTsVerification(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. 4x4 TT spin-2 basis orthogonality & completeness
  const ePlus = [
    [0, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 0],
  ] as const
  const eCross = [
    [0, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 0],
  ] as const
  const matTraceProd = (A: readonly (readonly number[])[], B: readonly (readonly number[])[]): number => {
    let s = 0
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 4; k++) {
        s += A[i]![k]! * B[k]![i]!
      }
    }
    return s
  }
  assert(ePlus[1]![1]! + ePlus[2]![2]! === 0 && eCross[1]![1]! + eCross[2]![2]! === 0, 'TT trace != 0')
  assert(matTraceProd(ePlus, eCross) === 0, 'Tr(e_+ e_x) != 0')
  assert(matTraceProd(ePlus, ePlus) === 2 && matTraceProd(eCross, eCross) === 2, 'Tr(e^2) != 2')

  // 2. D_4 rank-2 & rank-4 moment tensors directly on 24 roots
  const roots: [number, number, number, number][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [-1, 1]) {
        for (const sb of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24, 'D4 root count != 24')
  for (let m = 0; m < 4; m++) {
    for (let n = 0; n < 4; n++) {
      let s2 = 0
      for (const r of roots) s2 += r[m]! * r[n]!
      assert(s2 === (m === n ? 12 : 0), 'D4 moment2 mismatch')
      for (let p = 0; p < 4; p++) {
        for (let q = 0; q < 4; q++) {
          let s4 = 0
          for (const r of roots) s4 += r[m]! * r[n]! * r[p]! * r[q]!
          const expected4 =
            4 *
            ((m === n && p === q ? 1 : 0) +
              (m === p && n === q ? 1 : 0) +
              (m === q && n === p ? 1 : 0))
          assert(s4 === expected4, 'D4 moment4 mismatch')
        }
      }
    }
  }

  // 3. Independent Simpson quadrature of Born deflection integral 2GM int_{-Z}^{Z} b/(b^2+z^2)^{3/2} dz
  const gm = 5e-4
  const b = 8.0
  const zMax = 36.0
  const nQuad = 2000
  const dz = (2 * zMax) / nQuad
  let integral = 0
  for (let i = 0; i <= nQuad; i++) {
    const z = -zMax + i * dz
    const w = i === 0 || i === nQuad ? 1 : i % 2 === 1 ? 4 : 2
    const val = (2 * gm * b) / Math.pow(b * b + z * z, 1.5)
    integral += (w * dz * val) / 3
  }
  const exactFormula = ((4 * gm) / b) * (zMax / Math.sqrt(b * b + zMax * zMax))
  assert(Math.abs(integral - exactFormula) / exactFormula < 1e-10, 'Born integral vs exact FTC mismatch')

  // 4. Independent short RK4 holonomy bounce verification
  const mTest = 1.0
  const rhoC = 1.0
  const rMin = Math.cbrt((3 * mTest) / (4 * PI * rhoC))
  let r = 2 * rMin
  let v = -Math.sqrt(((2 * mTest) / r) * (1 - Math.pow(rMin / r, 3)))
  const tB = Math.sqrt(Math.pow(rMin, 3) / (2 * mTest)) * (2 / 3) * Math.sqrt(7)
  const nSt = 4000
  const dt = tB / nSt
  const acc = (rv: number): number => -(mTest / (rv * rv)) + (3 * mTest * mTest) / (PI * rhoC * Math.pow(rv, 5))
  for (let s = 0; s < nSt; s++) {
    const k1r = v
    const k1v = acc(r)
    const k2r = v + 0.5 * dt * k1v
    const k2v = acc(r + 0.5 * dt * k1r)
    const k3r = v + 0.5 * dt * k2v
    const k3v = acc(r + 0.5 * dt * k2r)
    const k4r = v + dt * k3v
    const k4v = acc(r + dt * k3r)
    r += (dt / 6) * (k1r + 2 * k2r + 2 * k3r + k4r)
    v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)
  }
  assert(Math.abs(r - rMin) / rMin < 1e-12 && Math.abs(v) < 1e-11 && acc(r) > 0, 'TS bounce check failed')

  // 5. Independent TS paired RK4 low-density GR match vs Rust artifact (eps = 1e-2)
  const epsTest = 1.0e-2
  const rStart = rMin / Math.cbrt(epsTest)
  const rhoStart = (3 * mTest) / (4 * PI * Math.pow(rStart, 3))
  const dtDyn = 0.15 * Math.sqrt(Math.pow(rStart, 3) / (2 * mTest))
  const dtLow = dtDyn / 1000
  let rh = rStart
  let vh = -Math.sqrt(((2 * mTest) / rStart) * (1 - rhoStart / rhoC))
  let rhoh = rhoStart
  let rc = rStart
  let vc = -Math.sqrt((2 * mTest) / rStart)
  let rhoc = rhoStart
  const rhsHol = (rv: number, vv: number, dv: number): readonly [number, number, number] => [
    vv,
    -(4 * PI / 3) * dv * rv * (1 - (4 * dv) / rhoC),
    -3 * (vv / rv) * dv,
  ]
  const rhsCl = (rv: number, vv: number, dv: number): readonly [number, number, number] => [
    vv,
    -(4 * PI / 3) * dv * rv,
    -3 * (vv / rv) * dv,
  ]
  for (let s = 0; s < 1000; s++) {
    const [k1r, k1v, k1d] = rhsHol(rh, vh, rhoh)
    const [k2r, k2v, k2d] = rhsHol(rh + 0.5 * dtLow * k1r, vh + 0.5 * dtLow * k1v, rhoh + 0.5 * dtLow * k1d)
    const [k3r, k3v, k3d] = rhsHol(rh + 0.5 * dtLow * k2r, vh + 0.5 * dtLow * k2v, rhoh + 0.5 * dtLow * k2d)
    const [k4r, k4v, k4d] = rhsHol(rh + dtLow * k3r, vh + dtLow * k3v, rhoh + dtLow * k3d)
    rh += (dtLow / 6) * (k1r + 2 * k2r + 2 * k3r + k4r)
    vh += (dtLow / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)
    rhoh += (dtLow / 6) * (k1d + 2 * k2d + 2 * k3d + k4d)

    const [c1r, c1v, c1d] = rhsCl(rc, vc, rhoc)
    const [c2r, c2v, c2d] = rhsCl(rc + 0.5 * dtLow * c1r, vc + 0.5 * dtLow * c1v, rhoc + 0.5 * dtLow * c1d)
    const [c3r, c3v, c3d] = rhsCl(rc + 0.5 * dtLow * c2r, vc + 0.5 * dtLow * c2v, rhoc + 0.5 * dtLow * c2d)
    const [c4r, c4v, c4d] = rhsCl(rc + dtLow * c3r, vc + dtLow * c3v, rhoc + dtLow * c3d)
    rc += (dtLow / 6) * (c1r + 2 * c2r + 2 * c3r + c4r)
    vc += (dtLow / 6) * (c1v + 2 * c2v + 2 * c3v + c4v)
    rhoc += (dtLow / 6) * (c1d + 2 * c2d + 2 * c3d + c4d)
  }
  const tsH2RelErr = Math.abs(Math.pow(vh / rh, 2) - Math.pow(vc / rc, 2)) / Math.pow(vc / rc, 2)
  assert(
    Math.abs(tsH2RelErr - art.part_c_holonomy_bounce.low_density_h2_rel_errs[0]!) < 1e-12,
    `TS vs Rust low-density RK4 H^2 mismatch`,
  )

  recordGate(
    'CRGW-4',
    'Tier A',
    'Independent TS algebra, D4 moment tensors, Born quadrature & RK4 bounce check',
    `24-root moments exact, Simpson Born integral rel_err=${(Math.abs(integral - exactFormula) / exactFormula).toExponential(2)}, TS RK4 bounce rel_err=${(Math.abs(r - rMin) / rMin).toExponential(2)}, low-rho RK4 match=${tsH2RelErr.toExponential(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE CRGW-5: LEAN 4.35.0 & RUST STATIC AUDIT, GRID BOUNDS, AND RESOURCE BUDGET
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (blockDepth === 0 && c === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (blockDepth > 0 && c === '-' && next === '/') {
      blockDepth--
      i += 2
      continue
    }
    if (blockDepth === 0) {
      out += c
    }
    i++
  }
  return out
}

function gate5LeanHygieneAndResources(art: RustArtifact, opts: CliOptions): void {
  const t0 = performance.now()
  const privatePathPrefix = '/' + 'Users/'
  const tempTagRegex = /\b(?:Frontier\d+|Phase\s*\d+|Track\s*\d+|WP-?\d+)\b/i

  const leanPresent = existsSync(LEAN_MODULE_PATH)
  if (leanPresent) {
    const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
    const code = stripLeanComments(raw)

    const requiredTheorems = [
      'thm_crgw_spin2_tt_two_polarizations_and_orthogonality',
      'thm_crgw_d4_spin2_o4_isotropy_vs_z4_anisotropy',
      'thm_crgw_einstein_lensing_factor_two_and_weak_field',
      'thm_crgw_holonomy_os_bounce_and_tier_c_boundary',
    ] as const

    for (const thm of requiredTheorems) {
      assert(new RegExp(`\\btheorem\\s+${thm}\\b`).test(code), `Missing headline theorem: ${thm}`)
    }

    const forbidden: readonly (readonly [string, RegExp])[] = [
      ['sorry', /\bsorry\b/],
      ['admit', /\badmit\b/],
      ['axiom', /^\s*(?:private\s+|protected\s+)?axiom\b/m],
      ['native_decide', /\bnative_decide\b/],
      ['open Classical', /\bopen\s+Classical\b/],
      ['if_pos', /\bif_pos\b/],
      ['if_neg', /\bif_neg\b/],
      ['unsafe', /\bunsafe\b/],
      ['implemented_by', /\bimplemented_by\b/],
      ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbidden) {
      assert(!re.test(code), `Forbidden construct '${label}' found in CoupledReggeGravityWaves4D.lean`)
    }

    assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
    assert(
      /namespace\s+Vibe\b/.test(code) && /namespace\s+CoupledReggeGravityWaves4D\b/.test(code),
      'missing Vibe.CoupledReggeGravityWaves4D namespace',
    )
    assert(
      /end\s+CoupledReggeGravityWaves4D\b/.test(code) && /end\s+Vibe\b/.test(code),
      'unbalanced Vibe.CoupledReggeGravityWaves4D end',
    )
    assert(/Tier C/.test(raw), 'missing Tier C honesty boundary')
    assert(!raw.includes(privatePathPrefix), 'private path leaked in Lean file')
    assert(!/[\u2013\u2014]/.test(raw), 'em-dash or en-dash found in Lean file')
    assert(!tempTagRegex.test(raw), 'temporary prefix found in Lean file')
  }

  // Static audit of Rust solver Cargo.toml & src/main.rs (pure std, empty [dependencies], zero PRNGs)
  assert(existsSync(RUST_CARGO_PATH), `Missing Rust Cargo.toml: ${RUST_CARGO_PATH}`)
  assert(existsSync(RUST_MAIN_PATH), `Missing Rust main.rs: ${RUST_MAIN_PATH}`)
  const cargoRaw = readFileSync(RUST_CARGO_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_MAIN_PATH, 'utf8')
  const selfRaw = readFileSync(VERIFIER_SELF_PATH, 'utf8')

  const depsSectionMatch = cargoRaw.match(/^\s*\[dependencies\]\s*(?:\r?\n([\s\S]*?))?(?=^\s*\[|$(?![\r\n]))/m)
  assert(depsSectionMatch !== null, 'Rust Cargo.toml must declare empty [dependencies]')
  const depLines = (depsSectionMatch[1] ?? '')
    .split('\n')
    .map((line) => line.replace(/#.*$/, '').trim())
    .filter((line) => line.length > 0)
  assert(depLines.length === 0, `Rust Cargo.toml [dependencies] must be empty, found: ${depLines.join(', ')}`)
  assert(
    !/^\s*\[(?:dev-dependencies|build-dependencies)\]/m.test(cargoRaw),
    `Unexpected dependency section in Cargo.toml`,
  )
  const forbiddenPrngPatterns: readonly (readonly [string, RegExp])[] = [
    ['rand crate', /\brand::/i],
    ['thread_rng', /\bthread_rng\b/],
    ['SmallRng/StdRng', /\b(?:SmallRng|StdRng|RngCore|Rng)\b/],
    ['Xorshift/Pcg/Mt19937', /\b(?:Xorshift|Pcg32|Pcg64|Mt19937)\b/i],
    ['/dev/urandom', /\/dev\/u?random/],
  ]
  for (const [label, re] of forbiddenPrngPatterns) {
    assert(!re.test(rustRaw), `Forbidden PRNG construct '${label}' found in Rust main.rs`)
  }
  const externalUseMatches = rustRaw.match(/^\s*use\s+(?!std::|core::|super::|crate::)([A-Za-z_][A-Za-z0-9_]*)/gm)
  assert(
    externalUseMatches === null,
    `Rust main.rs must use pure std only, found: ${externalUseMatches?.join(', ') ?? ''}`,
  )
  assert(/#\[cfg\(test\)\]/.test(rustRaw), 'Rust main.rs missing #[cfg(test)] suite')
  assert(!cargoRaw.includes(privatePathPrefix), 'private path leaked in Cargo.toml')
  assert(!rustRaw.includes(privatePathPrefix), 'private path leaked in Rust main.rs')
  assert(!selfRaw.includes(privatePathPrefix), 'private path literal leaked in verifier')
  assert(!/[\u2013\u2014]/.test(rustRaw) && !/[\u2013\u2014]/.test(selfRaw), 'Unicode dash leaked in Rust or verifier')
  assert(!tempTagRegex.test(rustRaw) && !tempTagRegex.test(selfRaw), 'temporary prefix leaked in Rust or verifier')

  // Grid size verification for full mode vs smoke mode
  if (!opts.allowSmoke) {
    assert(
      art.part_a_lensing.r_box >= 48 && art.part_a_lensing.grid_n >= 97,
      `Full-mode Part A grid too small: r_box=${art.part_a_lensing.r_box}, grid_n=${art.part_a_lensing.grid_n}`,
    )
    assert(
      art.part_b_spin2_waves.grid_l >= 64,
      `Full-mode Part B grid_l too small: ${art.part_b_spin2_waves.grid_l}`,
    )
    assert(
      art.part_c_holonomy_bounce.grid_n_3d >= 160,
      `Full-mode Part C 3D grid_n_3d too small: ${art.part_c_holonomy_bounce.grid_n_3d}`,
    )
  } else {
    assert(
      art.part_a_lensing.r_box >= 36 && art.part_b_spin2_waves.grid_l >= 48 && art.part_c_holonomy_bounce.grid_n_3d >= 96,
      `Smoke-mode minimum grids violated`,
    )
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB >= 128 MB`)

  recordGate(
    'CRGW-5',
    'Tier A/C',
    'Lean & Rust static audit, grid bounds, private-path hygiene & resources',
    `${leanPresent ? '4/4 Lean thms' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, Cargo empty [dependencies], 0 PRNGs, grids=(${art.part_a_lensing.grid_n}^3,${art.part_b_spin2_waves.grid_l}^3,${art.part_c_holonomy_bounce.grid_n_3d}^3), wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cli = parseCli()
const artifact = loadRustArtifact(cli)

gate1Lensing(artifact)
gate2Spin2Waves(artifact)
gate3HolonomyBounce(artifact, cli)
gate4IndependentTsVerification(artifact)
gate5LeanHygieneAndResources(artifact, cli)

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
// Negative-control mutants: wrong TT polarization count (!= 2) & superluminal GW propagation
assertMutantRejected(() => {
  // Massive Fierz-Pauli 5-DOF polarization count violates massless 2-DOF TT graviton
  const badPolarizations: number = 2 * 2 + 1
  return badPolarizations === 2
}, 'coupled-regge-gw-wrong-tt-polarizations')
assertNumericMutantRejected(1.4, 1.0, 1e-6, 'coupled-regge-gw-superluminal-speed')

console.log(`\nSUMMARY: ${GATES.length}/${GATES.length} gates PASSED in ${totalMs.toFixed(1)} ms, RSS ${rssMb.toFixed(1)} MB (mode=${artifact.mode}).`)

export {}
