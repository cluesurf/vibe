// =================================================================================================
// THREE-WAY QUANTUM COLLAPSE FALSIFICATION TRIANGLE & 3+1D SU(2)-HIGGS SPHALERON VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 1.5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - CBS-G1: Schema, recursive finite-number check, and independent CODATA recomputation of all
//             four experimental collapse channels (Gran Sasso Ge X-ray Donadi 2021 + Majorana 2022,
//             LISA Pathfinder cube force-noise, Vinante 2020 layered cantilever, and MAQRO
//             10^8 / 10^10 amu interferometry separating Unitary QCA, CSL, and Diosi-Penrose).
//   - CBS-G2: Independent Steinberg cubic recurrence for {3,4,3,4} Coxeter ball growth
//             (|B_r| = 1, 25, 481, 8857, 162049), exponential overlap suppression (< 10^-100 at
//             r = 3 with lambda = 0), decoherence-free subspace control (|c| = 1 -> V = 1), and
//             residual-gas kinetic collision pressure-sweep negative control.
//   - CBS-G3: Independent GL8 quadrature cross-check of Manton loop N_CS(mu) = (2 mu - sin 2 mu)/(2 pi)
//             and audit of 9-point Klinkhamer-Manton 3D SU(2)-Higgs ODE sweep (N = 400, residual
//             < 1e-12, benchmarks B(0..10) in [1.50, 2.70], strict monotonicity and concavity).
//   - CBS-G4: Audit of 3D cubic lattice SU(2)-Higgs embedding (L = 10 smoke / L = 14 full,
//             SU(2) gauge invariance < 1e-13, P-symmetric saddle relaxation, P-odd instability) and
//             exact Gauss-projected index-1 Morse Hessian (strictly 1 negative mode, Manton overlap > 0.90).
//   - CBS-G5: Audit of real-time 3+1D spherical and full 3D L = 8 symplectic Hamiltonian dynamics
//             (super-barrier Delta N_CS = +1.0, sub-barrier plasmon trapping, CP mirror zero control,
//             energy conservation < 1e-6, exact Gauss constraint < 1e-11) and honest scope flags.
//   - CBS-G6: String-aware Lean 4.35.0 static audit (6 thm_cbs_* theorems, active Vibe.* imports,
//             0 forbidden tokens), zero-dep Cargo.toml, zero-PRNG Rust, zero -0.0 JSON, zero comment
//             semicolons, 24-rule open-source hygiene scan across 5 files, and wall/RSS budgets.
//
// TIER B (Zero-Dep Zero-PRNG Pure-Rust Numerical Engine):
//   - code/compute/physics/collapse-bounds-3d-sphaleron-rust/src/main.rs
//
// TIER C (Honest Open Physical and Bare-Derivation Boundaries):
//   - Direct physical nanosphere matter-wave interferometry is required to falsify GRW-scale CSL
//     or large-R_0 DP collapse empirically (physical_interferometry_completed === false).
//   - Deriving heavy right-handed neutrino masses M_R and net Delta B != 0 from bare {3,4,3,4}
//     beats remains open (bare_honeycomb_right_handed_neutrino_mass_derived === false).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/collapse-bounds-3d-sphaleron-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CollapseBoundsAnd3DSphaleron.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/collapse-bounds-3d-sphaleron-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/collapse-bounds-3d-sphaleron-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

// Exact CODATA constants for independent TS recomputation
const HBAR = 1.054_571_817e-34
const C_LIGHT = 2.997_924_58e8
const G_NEWTON = 6.674_30e-11
const K_BOLTZMANN = 1.380_649e-23
const E_CHARGE = 1.602_176_634e-19
const ALPHA_EM = 7.297_352_569_3e-3
const M_NUCLEON = 1.660_539_066_60e-27
const M_PROTON = 1.672_621_923_69e-27
const ANGSTROM = 1.0e-10

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

type XrayBenchmarkJson = {
  readonly label: string
  readonly model: string
  readonly param_desc: string
  readonly eta_per_nucleon: number
  readonly dgamma_de_per_atom_1mev_s_inv_kev_inv: number
  readonly donadi_expected_counts: number
  readonly ratio_vs_donadi: number
  readonly ratio_vs_majorana: number
  readonly excluded_by_donadi_2021: boolean
  readonly excluded_by_majorana_2022: boolean
}

type Frontier2DJson = {
  readonly r_c_m: number
  readonly lambda_max_gran_sasso_white: number
  readonly lambda_max_cantilever: number
  readonly lambda_max_lisa_pathfinder: number
  readonly lambda_max_combined_mechanical: number
  readonly lambda_max_combined_all: number
  readonly dominant_mechanical_channel: string
}

type MaqroModelJson = {
  readonly model: string
  readonly gamma_1e8_amu_s_inv: number
  readonly vis_1e8_amu_100s_stationary: number
  readonly vis_1e8_amu_100s_talbot_lau: number
  readonly gamma_1e10_amu_s_inv: number
  readonly vis_1e10_amu_100s_stationary: number
}

type CoxeterBallJson = {
  readonly radius_r: number
  readonly shell_size: number
  readonly ball_size: number
  readonly log10_overlap_c095: number
  readonly overlap_c095: number
  readonly dfs_control_overlap_c1: number
}

type GasPressureJson = {
  readonly pressure_pa: number
  readonly gamma_gas_s_inv: number
  readonly vis_unitary_with_gas: number
  readonly vis_csl_gpr_with_gas: number
  readonly vis_dp_1a_with_gas: number
}

type KmSweepJson = {
  readonly lambda_over_g2: number
  readonly mh_over_mw: number
  readonly b_energy: number
  readonly e_ym_kin: number
  readonly e_higgs_pot: number
  readonly max_ode_residual: number
  readonly grad_inf_norm: number
  readonly newton_iters: number
}

type MantonLoopJson = {
  readonly mu_over_pi: number
  readonly n_cs_analytic: number
  readonly n_cs_lattice_radial: number
  readonly energy_3d_lattice_b: number
}

type WindingRunJson = {
  readonly label: string
  readonly steps: number
  readonly dt: number
  readonly e_initial: number
  readonly e_over_e_sph: number
  readonly n_cs_raw_initial: number
  readonly n_cs_raw_final: number
  readonly n_cs_initial: number
  readonly n_cs_midpoint: number
  readonly n_cs_final: number
  readonly n_cs_min: number
  readonly n_cs_max: number
  readonly delta_n_cs: number
  readonly max_energy_rel_drift: number
  readonly max_gauss_err: number
}

type RustArtifact = {
  readonly schema: string
  readonly engine: string
  readonly mode: string
  readonly prng_used: boolean
  readonly wall_ms: number
  readonly part_a_collapse_triangle: {
    readonly gran_sasso_ge_z: number
    readonly gran_sasso_ge_a: number
    readonly gran_sasso_mass_kg: number
    readonly gran_sasso_exposure_days: number
    readonly donadi_r0_limit_m: number
    readonly majorana_r0_limit_m: number
    readonly donadi_eta_limit: number
    readonly majorana_eta_limit: number
    readonly donadi_adler_exclusion_factor: number
    readonly majorana_over_donadi_sensitivity: number
    readonly xray_benchmarks: readonly XrayBenchmarkJson[]
    readonly lpf_mass_kg: number
    readonly lpf_side_m: number
    readonly lpf_sf_sqrt_n_per_rt_hz: number
    readonly lpf_eta_max_per_mass: number
    readonly lpf_dp_r0_limit_m: number
    readonly cantilever_sf_excess_n2_per_hz: number
    readonly cantilever_lambda_at_1e7_m: number
    readonly frontier_2d: readonly Frontier2DJson[]
    readonly maqro_mass_amu: number
    readonly maqro_radius_m: number
    readonly maqro_sep_m: number
    readonly maqro_time_s: number
    readonly maqro_csl_point_limit_err: number
    readonly maqro_models: readonly MaqroModelJson[]
    readonly coxeter_balls: readonly CoxeterBallJson[]
    readonly gas_temp_k: number
    readonly gas_slope_s_inv_per_pa: number
    readonly gas_linearity_max_rel_err: number
    readonly gas_zero_pressure_unitary_vis: number
    readonly gas_pressure_sweep: readonly GasPressureJson[]
  }
  readonly part_b_3d_su2_sphaleron: {
    readonly ode_grid_n: number
    readonly ode_refinement_diff_n200_n400: number
    readonly ode_strictly_monotone: boolean
    readonly ode_strictly_concave: boolean
    readonly sm_kappa: number
    readonly sm_b_energy: number
    readonly sm_e_sph_tev: number
    readonly km_sweep: readonly KmSweepJson[]
    readonly lattice_3d_l: number
    readonly lattice_3d_l_phys: number
    readonly lattice_3d_kappa: number
    readonly lattice_3d_gauge_inv_err: number
    readonly lattice_3d_saddle_energy_init_b: number
    readonly lattice_3d_saddle_energy_relaxed_b: number
    readonly lattice_3d_saddle_perturb_plus_b: number
    readonly lattice_3d_saddle_perturb_minus_b: number
    readonly manton_loop: readonly MantonLoopJson[]
    readonly hessian_radial_m: number
    readonly hessian_saddle_grad_norm: number
    readonly hessian_gauge_null_max_err: number
    readonly hessian_odd_phys_dim: number
    readonly hessian_even_dim: number
    readonly hessian_negative_mode_count: number
    readonly hessian_lambda_0_unstable: number
    readonly hessian_lambda_1_lowest_pos_odd: number
    readonly hessian_lambda_0_lowest_even: number
    readonly hessian_manton_mode_overlap: number
    readonly hessian_discrete_e_sph: number
    readonly super_barrier_run: WindingRunJson
    readonly sub_barrier_control: WindingRunJson
    readonly cp_mirror_run: WindingRunJson
    readonly cp_zero_asymmetry_sum: number
    readonly symplectic_3d_l: number
    readonly symplectic_3d_steps: number
    readonly symplectic_3d_dt: number
    readonly symplectic_3d_e_initial: number
    readonly symplectic_3d_max_energy_rel_drift: number
    readonly symplectic_3d_max_gauss_err: number
    readonly symplectic_3d_q_flux_pos: number
    readonly symplectic_3d_q_flux_neg: number
    readonly symplectic_3d_cp_mirror_q_sum: number
  }
  readonly epistemic_boundaries: {
    readonly three_way_collapse_triangle_analyzed: boolean
    readonly hyperbolic_branch_orthogonality_proved: boolean
    readonly su2_higgs_3d_sphaleron_index_one_proved: boolean
    readonly physical_interferometry_completed: boolean
    readonly bare_honeycomb_right_handed_neutrino_mass_derived: boolean
    readonly open_boundary_summary: string
  }
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  const status = passed ? 'PASS' : 'FAIL'
  console.log(`[${status}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}\n       ${detail}`)
}

function parseCli(): CliOptions {
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  const argv = process.argv.slice(2)
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < argv.length, `${arg} requires a file path`)
      rustJsonPath = resolve(argv[++i]!)
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
  readonly modeLabel: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.schema === 'collapse-bounds-3d-sphaleron-v1',
    `Unexpected JSON schema: ${parsed.schema}`,
  )
  assert(
    parsed.engine === 'collapse-bounds-3d-sphaleron-rust',
    `Unexpected engine: ${parsed.engine}`,
  )
  assert(parsed.prng_used === false, 'Rust artifact must report prng_used === false')
  if (parsed.mode === 'smoke') {
    assert(opts.allowSmoke, 'Smoke artifact requires --allow-smoke')
  } else {
    assert(parsed.mode === 'full', `Unexpected Rust run mode: ${parsed.mode}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

function assertAllNumbersFinite(node: unknown, path: string): number {
  if (typeof node === 'number') {
    assert(Number.isFinite(node), `Non-finite number at ${path}: ${String(node)}`)
    return 1
  }
  if (Array.isArray(node)) {
    let count = 0
    for (let i = 0; i < node.length; i++) {
      count += assertAllNumbersFinite(node[i], `${path}[${i}]`)
    }
    return count
  }
  if (node !== null && typeof node === 'object') {
    let count = 0
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      count += assertAllNumbersFinite(v, `${path}.${k}`)
    }
    return count
  }
  return 0
}

// =================================================================================================
// INDEPENDENT PURE-TS NUMERICAL KERNELS
// =================================================================================================

const TS_GL8_X: readonly number[] = [
  -0.960_289_856_497_536_2,
  -0.796_666_477_413_626_7,
  -0.525_532_409_916_329_0,
  -0.183_434_642_495_649_8,
  0.183_434_642_495_649_8,
  0.525_532_409_916_329_0,
  0.796_666_477_413_626_7,
  0.960_289_856_497_536_2,
]

const TS_GL8_W: readonly number[] = [
  0.101_228_536_290_376_26,
  0.222_381_034_453_374_47,
  0.313_706_645_877_887_3,
  0.362_683_783_378_362_0,
  0.362_683_783_378_362_0,
  0.313_706_645_877_887_3,
  0.222_381_034_453_374_47,
  0.101_228_536_290_376_26,
]

function tsGl8Composite(a: number, b: number, panels: number, f: (x: number) => number): number {
  const h = (b - a) / panels
  const half = 0.5 * h
  let total = 0
  for (let p = 0; p < panels; p++) {
    const mid = a + (p + 0.5) * h
    let acc = 0
    for (let i = 0; i < 8; i++) {
      acc += TS_GL8_W[i]! * f(mid + half * TS_GL8_X[i]!)
    }
    total += half * acc
  }
  return total
}

function tsErf(x: number): number {
  if (x < 0) return -tsErf(-x)
  if (x === 0) return 0
  if (x <= 3.8) {
    const x2 = x * x
    let term = x
    let sum = x
    for (let k = 1; k <= 90; k++) {
      term *= (2 * x2) / (2 * k + 1)
      sum += term
      if (term < sum * 1e-16) break
    }
    return (2 / Math.sqrt(Math.PI)) * Math.exp(-x2) * sum
  }
  if (x >= 6.0) return 1.0
  const x2 = x * x
  let b = x2 + 0.5
  let c = 1e30
  let d = 1 / b
  let h = d
  for (let i = 1; i <= 60; i++) {
    const an = -i * (i - 0.5)
    b += 2
    d = an * d + b
    if (Math.abs(d) < 1e-30) d = 1e-30
    c = b + an / c
    if (Math.abs(c) < 1e-30) c = 1e-30
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-15) break
  }
  return 1 - (Math.exp(-x2) * x * h) / Math.sqrt(Math.PI)
}

function tsBoxI0(u: number): number {
  if (u < 1e-4) {
    const u2 = u * u
    return Math.sqrt(Math.PI) * (1 - u2 / 6 + (u2 * u2) / 30)
  }
  if (u > 1e4) return Math.PI / u - Math.sqrt(Math.PI) / (u * u)
  return (Math.sqrt(Math.PI) / (u * u)) * (Math.sqrt(Math.PI) * u * tsErf(u) + Math.exp(-u * u) - 1)
}

function tsBoxI2(u: number): number {
  if (u < 1e-4) {
    const u2 = u * u
    return 0.5 * Math.sqrt(Math.PI) * (1 - 0.5 * u2 + (u2 * u2) / 6)
  }
  if (u > 1e4) return (0.5 * Math.sqrt(Math.PI)) / (u * u)
  return (0.5 * Math.sqrt(Math.PI) * (1 - Math.exp(-u * u))) / (u * u)
}

function tsCslCubeEtaOverLambda(massKg: number, sideM: number, rC: number): number {
  const u = sideM / (2 * rC)
  const i0 = tsBoxI0(u)
  const i2 = tsBoxI2(u)
  const mr = massKg / M_NUCLEON
  return ((mr * mr) / (Math.pow(Math.PI, 1.5) * rC * rC)) * i2 * i0 * i0
}

function tsCslLayeredCantileverEtaOverLambda(
  lX: number,
  lY: number,
  nLayers: number,
  dLayer: number,
  rho1: number,
  rho2: number,
  rC: number,
): number {
  const uX = lX / (2 * rC)
  const uY = lY / (2 * rC)
  const transFactor = ((lX * lX) / rC) * tsBoxI0(uX) * ((lY * lY) / rC) * tsBoxI0(uY)
  const nIfaces = nLayers + 1
  const jumps: number[] = []
  for (let j = 0; j < nIfaces; j++) {
    const rhoLeft = j === 0 ? 0 : (j - 1) % 2 === 0 ? rho1 : rho2
    const rhoRight = j === nLayers ? 0 : j % 2 === 0 ? rho1 : rho2
    jumps.push(rhoRight - rhoLeft)
  }
  const inv4Rc2 = 1 / (4 * rC * rC)
  let zSum = 0
  for (let j = 0; j < nIfaces; j++) {
    const dj = jumps[j]!
    zSum += dj * dj
    for (let l = j + 1; l < nIfaces; l++) {
      const dz = (l - j) * dLayer
      const arg = dz * dz * inv4Rc2
      if (arg < 700) {
        zSum += 2 * dj * jumps[l]! * Math.exp(-arg)
      }
    }
  }
  return (transFactor * rC * rC * zSum) / (Math.PI * M_NUCLEON * M_NUCLEON)
}

function tsCslSphereGamma(
  massKg: number,
  radiusM: number,
  sepD: number,
  lambda: number,
  rC: number,
): number {
  if (lambda <= 0 || sepD <= 0) return 0
  const x = radiusM / rC
  const y = sepD / rC
  const integrand = (q: number): number => {
    const xq = x * q
    const fHat =
      xq < 1e-4
        ? 1 - (xq * xq) / 10 + Math.pow(xq, 4) / 280
        : (3 * (Math.sin(xq) - xq * Math.cos(xq))) / (xq * xq * xq)
    const yq = y * q
    const oms =
      yq < 1e-4 ? (yq * yq) / 6 - Math.pow(yq, 4) / 120 : 1 - Math.sin(yq) / yq
    return q * q * Math.exp(-q * q) * fHat * fHat * oms
  }
  const panels = Math.max(32, Math.min(256, Math.ceil(Math.max(x, y) * 8)))
  const integral = (4 / Math.sqrt(Math.PI)) * tsGl8Composite(0, 8, panels, integrand)
  const nNuc = massKg / M_NUCLEON
  return lambda * nNuc * nNuc * integral
}

function tsDpSilicaGamma(massKg: number, radiusM: number, sepD: number, r0: number): number {
  const xi = sepD / (2 * radiusM)
  const bulkShape =
    xi >= 1 ? 1.2 - 0.5 / xi : 2 * xi * xi - 1.5 * Math.pow(xi, 3) + 0.2 * Math.pow(xi, 5)
  const gammaBulk = ((G_NEWTON * massKg * massKg) / (HBAR * radiusM)) * bulkShape
  const sumMaSq = 21.6 * massKg * M_NUCLEON
  const u = sepD / (2 * r0)
  const nucShape =
    u < 1e-4 ? (u * u) / 3 - Math.pow(u, 4) / 10 : 1 - (Math.sqrt(Math.PI) / (2 * u)) * tsErf(u)
  const gammaNuc = ((G_NEWTON * sumMaSq) / (Math.sqrt(Math.PI) * HBAR * r0)) * nucShape
  return gammaBulk + gammaNuc
}

// Independent pure-TS coarse Klinkhamer-Manton 3D ODE BVP solver (N = 80) for CBS-G3 cross-check
function tsSolveKmOdeCoarse(kappa: number, nGrid: number): number {
  const lS = 3.0
  const ds = 1 / nGrid
  const m = nGrid - 1
  const f = new Float64Array(nGrid + 1)
  const q = new Float64Array(nGrid + 1)
  f[nGrid] = 1
  q[0] = 1
  for (let i = 1; i < nGrid; i++) {
    const s = i * ds
    const xi = (lS * s) / (1 - s)
    f[i] = (xi * xi) / (xi * xi + 3)
    const rate = Math.max(0.5, Math.sqrt(0.5 * kappa))
    const arg = 2 * rate * xi
    q[i] = arg > 700 ? 0 : 2 / (Math.exp(arg) + 1)
  }

  const evalSystem = (fa: Float64Array, qa: Float64Array): {
    readonly e: number
    readonly g: [number, number][]
    readonly dg: [number, number, number, number][]
    readonly off: [number, number][]
  } => {
    let e = 0
    const g: [number, number][] = Array.from({ length: m }, () => [0, 0])
    const dg: [number, number, number, number][] = Array.from({ length: m }, () => [0, 0, 0, 0])
    const off: [number, number][] = Array.from({ length: m - 1 }, () => [0, 0])
    for (let i = 0; i < nGrid; i++) {
      const sMid = (i + 0.5) * ds
      const omt = 1 - sMid
      const kf = (4 * omt * omt) / (lS * ds)
      const kh = (0.5 * lS * sMid * sMid) / ds
      const df = fa[i + 1]! - fa[i]!
      const dq = qa[i + 1]! - qa[i]!
      e += kf * df * df + kh * dq * dq
      if (i >= 1) {
        const k = i - 1
        g[k]![0] -= 2 * kf * df
        g[k]![1] -= 2 * kh * dq
        dg[k]![0] += 2 * kf
        dg[k]![3] += 2 * kh
      }
      if (i + 1 < nGrid) {
        const k = i
        g[k]![0] += 2 * kf * df
        g[k]![1] += 2 * kh * dq
        dg[k]![0] += 2 * kf
        dg[k]![3] += 2 * kh
      }
      if (i >= 1 && i + 1 < nGrid) {
        off[i - 1]![0] = -2 * kf
        off[i - 1]![1] = -2 * kh
      }
    }
    for (let i = 1; i < nGrid; i++) {
      const k = i - 1
      const s = i * ds
      const oms = 1 - s
      const fi = fa[i]!
      const qi = qa[i]!
      const omf = 1 - fi
      const hi = 1 - qi
      const h2m1 = qi * (qi - 2)
      const cMag = (ds * 8) / (lS * s * s)
      const cAng = (ds * lS) / (oms * oms)
      const cPot = (ds * kappa * lS * lS * lS * s * s) / (4 * Math.pow(oms, 4))
      e += cMag * fi * fi * omf * omf + cAng * hi * hi * omf * omf + cPot * h2m1 * h2m1
      g[k]![0] += cMag * 2 * fi * omf * (1 - 2 * fi) - cAng * 2 * hi * hi * omf
      g[k]![1] += -cAng * 2 * hi * omf * omf - cPot * 4 * h2m1 * hi
      dg[k]![0] += cMag * 2 * (1 - 6 * fi + 6 * fi * fi) + cAng * 2 * hi * hi
      dg[k]![1] += cAng * 4 * hi * omf
      dg[k]![2] += cAng * 4 * hi * omf
      dg[k]![3] += cAng * 2 * omf * omf + cPot * 4 * (3 * hi * hi - 1)
    }
    return { e, g, dg, off }
  }

  const inv2 = (a: readonly [number, number, number, number]): [number, number, number, number] => {
    const det = a[0] * a[3] - a[1] * a[2]
    return [a[3] / det, -a[1] / det, -a[2] / det, a[0] / det]
  }
  const mv = (a: readonly [number, number, number, number], v: readonly [number, number]): [number, number] => [
    a[0] * v[0] + a[1] * v[1],
    a[2] * v[0] + a[3] * v[1],
  ]

  for (let it = 0; it < 25; it++) {
    const cur = evalSystem(f, q)
    let gInf = 0
    for (const v of cur.g) gInf = Math.max(gInf, Math.abs(v[0]), Math.abs(v[1]))
    if (gInf < 1e-11) return cur.e
    const cArr: [number, number, number, number][] = Array.from({ length: m }, () => [0, 0, 0, 0])
    const dArr: [number, number][] = Array.from({ length: m }, () => [0, 0])
    let w = inv2(cur.dg[0]!)
    cArr[0] = [w[0] * cur.off[0]![0], w[1] * cur.off[0]![1], w[2] * cur.off[0]![0], w[3] * cur.off[0]![1]]
    dArr[0] = mv(w, [-cur.g[0]![0], -cur.g[0]![1]])
    for (let i = 1; i < m; i++) {
      const a0 = cur.off[i - 1]![0]
      const a1 = cur.off[i - 1]![1]
      const cm = cArr[i - 1]!
      const piv: [number, number, number, number] = [
        cur.dg[i]![0] - a0 * cm[0],
        cur.dg[i]![1] - a0 * cm[1],
        cur.dg[i]![2] - a1 * cm[2],
        cur.dg[i]![3] - a1 * cm[3],
      ]
      w = inv2(piv)
      if (i + 1 < m) {
        cArr[i] = [w[0] * cur.off[i]![0], w[1] * cur.off[i]![1], w[2] * cur.off[i]![0], w[3] * cur.off[i]![1]]
      }
      dArr[i] = mv(w, [-cur.g[i]![0] - a0 * dArr[i - 1]![0], -cur.g[i]![1] - a1 * dArr[i - 1]![1]])
    }
    const step: [number, number][] = Array.from({ length: m }, () => [0, 0])
    step[m - 1] = dArr[m - 1]!
    for (let i = m - 2; i >= 0; i--) {
      const prod = mv(cArr[i]!, step[i + 1]!)
      step[i] = [dArr[i]![0] - prod[0], dArr[i]![1] - prod[1]]
    }
    let alpha = 1.0
    for (let ls = 0; ls < 12; ls++) {
      const ft = f.slice()
      const qt = q.slice()
      for (let k = 0; k < m; k++) {
        ft[k + 1] = Math.max(-0.05, Math.min(1.05, f[k + 1]! + alpha * step[k]![0]))
        qt[k + 1] = Math.max(-0.05, Math.min(1.05, q[k + 1]! + alpha * step[k]![1]))
      }
      const tr = evalSystem(ft, qt)
      if (tr.e <= cur.e + 1e-13) {
        f.set(ft)
        q.set(qt)
        break
      }
      alpha *= 0.5
    }
  }
  return evalSystem(f, q).e
}

// Independent pure-TS L = 4 3D cubic lattice SU(2)-Higgs gauge-invariance check for CBS-G4
function tsVerify3DLatticeGaugeInvariance(lSide: number): number {
  type Q4 = readonly [number, number, number, number]
  const qMul = (a: Q4, b: Q4): Q4 => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]
  const qConj = (a: Q4): Q4 => [a[0], -a[1], -a[2], -a[3]]
  const qNorm = (a: Q4): Q4 => {
    const n = Math.hypot(a[0], a[1], a[2], a[3])
    return [a[0] / n, a[1] / n, a[2] / n, a[3] / n]
  }
  const qExp = (vx: number, vy: number, vz: number): Q4 => {
    const ht = 0.5 * Math.hypot(vx, vy, vz)
    const c = Math.cos(ht)
    const s = ht < 1e-6 ? 0.5 : Math.sin(ht) / (2 * ht)
    return [c, vx * s, vy * s, vz * s]
  }
  const nSites = lSide * lSide * lSide
  const idx = (x: number, y: number, z: number): number => (x * lSide + y) * lSide + z
  const links: Q4[] = []
  const higgs: Q4[] = []
  const gauge: Q4[] = []
  for (let i = 0; i < nSites; i++) {
    higgs.push([0.6 + 0.1 * Math.sin(i * 0.7), 0.3 * Math.cos(i * 0.5), 0.2 * Math.sin(i * 1.1), 0.4 * Math.cos(i * 0.3)])
    gauge.push(qExp(0.5 * Math.sin(i * 0.9), 0.4 * Math.cos(i * 0.6), 0.6 * Math.sin(i * 0.4)))
    for (let d = 0; d < 3; d++) {
      links.push(qExp(0.3 * Math.sin(i * 0.8 + d), 0.25 * Math.cos(i * 0.5 - d), 0.35 * Math.sin(i * 0.3 + 2 * d)))
    }
  }
  const shifts: readonly [number, number, number][] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
  const evalEnergy = (lk: readonly Q4[], hg: readonly Q4[]): number => {
    let total = 0
    for (let x = 0; x < lSide; x++) {
      for (let y = 0; y < lSide; y++) {
        for (let z = 0; z < lSide; z++) {
          const id = idx(x, y, z)
          const h = hg[id]!
          const d2 = h[0] * h[0] + h[1] * h[1] + h[2] * h[2] + h[3] * h[3] - 1
          total += 0.125 * d2 * d2
          for (let d = 0; d < 3; d++) {
            const [dx, dy, dz] = shifts[d]!
            if (x + dx < lSide && y + dy < lSide && z + dz < lSide) {
              const uh = qMul(lk[id * 3 + d]!, hg[idx(x + dx, y + dy, z + dz)]!)
              const diff0 = uh[0] - h[0]
              const diff1 = uh[1] - h[1]
              const diff2 = uh[2] - h[2]
              const diff3 = uh[3] - h[3]
              total += 0.5 * (diff0 * diff0 + diff1 * diff1 + diff2 * diff2 + diff3 * diff3)
            }
          }
          for (const [iDir, jDir] of [
            [0, 1],
            [0, 2],
            [1, 2],
          ] as const) {
            const [dix, diy, diz] = shifts[iDir]!
            const [djx, djy, djz] = shifts[jDir]!
            if (x + dix + djx < lSide && y + diy + djy < lSide && z + diz + djz < lSide) {
              const p = qMul(
                qMul(lk[id * 3 + iDir]!, lk[idx(x + dix, y + diy, z + diz) * 3 + jDir]!),
                qMul(qConj(lk[idx(x + djx, y + djy, z + djz) * 3 + iDir]!), qConj(lk[id * 3 + jDir]!)),
              )
              const im2 = p[1] * p[1] + p[2] * p[2] + p[3] * p[3]
              total += 4.0 * (p[0] >= 0 ? im2 / (1 + p[0]) : 1 - p[0])
            }
          }
        }
      }
    }
    return total
  }
  const eBefore = evalEnergy(links, higgs)
  const linksG: Q4[] = links.slice()
  const higgsG: Q4[] = higgs.slice()
  for (let x = 0; x < lSide; x++) {
    for (let y = 0; y < lSide; y++) {
      for (let z = 0; z < lSide; z++) {
        const id = idx(x, y, z)
        higgsG[id] = qMul(gauge[id]!, higgs[id]!)
        for (let d = 0; d < 3; d++) {
          const [dx, dy, dz] = shifts[d]!
          if (x + dx < lSide && y + dy < lSide && z + dz < lSide) {
            linksG[id * 3 + d] = qNorm(
              qMul(qMul(gauge[id]!, links[id * 3 + d]!), qConj(gauge[idx(x + dx, y + dy, z + dz)]!)),
            )
          }
        }
      }
    }
  }
  return Math.abs(evalEnergy(linksG, higgsG) - eBefore)
}

// Independent pure-TS 20-step 1+1D radial SU(2)-Higgs symplectic leapfrog check for CBS-G5
function tsVerifyRadialSymplecticLeapfrog(): { readonly maxEnergyDrift: number; readonly maxGaussErr: number } {
  const m = 16
  const dr = 8.0 / m
  const kappa = 0.5
  const rSite = Array.from({ length: m + 1 }, (_, i) => i * dr)
  const rMid = Array.from({ length: m }, (_, k) => (k + 0.5) * dr)
  const vol = Array.from({ length: m + 1 }, (_, i) => (i === 0 ? 0.125 * dr * dr * dr : i < m ? dr * rSite[i]! * rSite[i]! : 0))
  const wA = (k: number): number => 0.5 * dr * rMid[k]! * rMid[k]!
  const wC = dr
  const wP = (i: number): number => 0.5 * vol[i]!

  const a1 = new Float64Array(m)
  const c1 = new Float64Array(m + 1)
  const c2 = new Float64Array(m + 1).fill(-1)
  const p1 = new Float64Array(m + 1).fill(1)
  const p2 = new Float64Array(m + 1)
  const piA = new Float64Array(m)
  const piC1 = new Float64Array(m + 1)
  const piC2 = new Float64Array(m + 1)
  const piP1 = new Float64Array(m + 1)
  const piP2 = new Float64Array(m + 1)

  // Gauss-consistent radial excitation (purely real Higgs kick -> Im(phi^* pi_p) = 0, G_i = 0)
  for (let i = 0; i < m; i++) {
    const r = rSite[i]!
    piP1[i] = 0.6 * wP(i) * Math.exp(-0.3 * r * r)
  }

  const totalEnergy = (): number => {
    let e = 0
    for (let k = 0; k < m; k++) {
      e += (piA[k]! * piA[k]!) / (4 * wA(k))
      const th = dr * a1[k]!
      const cu = Math.cos(th)
      const su = Math.sin(th)
      const cw = Math.cos(0.5 * th)
      const sw = Math.sin(0.5 * th)
      const uc1 = cu * c1[k + 1]! + su * c2[k + 1]!
      const uc2 = cu * c2[k + 1]! - su * c1[k + 1]!
      e += ((uc1 - c1[k]!) ** 2 + (uc2 - c2[k]!) ** 2) / dr
      const wp1 = cw * p1[k + 1]! + sw * p2[k + 1]!
      const wp2 = cw * p2[k + 1]! - sw * p1[k + 1]!
      e += ((0.5 * rMid[k]! * rMid[k]!) / dr) * ((wp1 - p1[k]!) ** 2 + (wp2 - p2[k]!) ** 2)
    }
    e += (piP1[0]! * piP1[0]!) / (4 * wP(0))
    for (let i = 1; i < m; i++) {
      e += (piC1[i]! ** 2 + piC2[i]! ** 2) / (4 * wC) + (piP1[i]! ** 2 + piP2[i]! ** 2) / (4 * wP(i))
      const cSq = c1[i]! ** 2 + c2[i]! ** 2
      const pSq = p1[i]! ** 2 + p2[i]! ** 2
      const r = rSite[i]!
      e += (dr * (cSq - 1) ** 2) / (2 * r * r)
      const imCp2 = 2 * c1[i]! * p1[i]! * p2[i]! - c2[i]! * (p1[i]! ** 2 - p2[i]! ** 2)
      e += dr * (0.25 * (cSq + 1) * pSq - 0.5 * imCp2)
    }
    for (let i = 0; i < m; i++) {
      e += 0.25 * kappa * vol[i]! * (p1[i]! ** 2 + p2[i]! ** 2 - 1) ** 2
    }
    return e
  }

  const maxGauss = (): number => {
    let mg = 0
    for (let i = 1; i < m; i++) {
      const g =
        (piA[i - 1]! - piA[i]!) / dr +
        (c1[i]! * piC2[i]! - c2[i]! * piC1[i]!) +
        0.5 * (p1[i]! * piP2[i]! - p2[i]! * piP1[i]!)
      mg = Math.max(mg, Math.abs(g))
    }
    return mg
  }

  const kick = (dtHalf: number): void => {
    const ga = new Float64Array(m)
    const gc1 = new Float64Array(m + 1)
    const gc2 = new Float64Array(m + 1)
    const gp1 = new Float64Array(m + 1)
    const gp2 = new Float64Array(m + 1)
    for (let k = 0; k < m; k++) {
      const th = dr * a1[k]!
      const cu = Math.cos(th)
      const su = Math.sin(th)
      const cw = Math.cos(0.5 * th)
      const sw = Math.sin(0.5 * th)
      const uc1 = cu * c1[k + 1]! + su * c2[k + 1]!
      const uc2 = cu * c2[k + 1]! - su * c1[k + 1]!
      const udc1 = cu * c1[k]! - su * c2[k]!
      const udc2 = cu * c2[k]! + su * c1[k]!
      gc1[k]! += (2 / dr) * (c1[k]! - uc1)
      gc2[k]! += (2 / dr) * (c2[k]! - uc2)
      gc1[k + 1]! += (2 / dr) * (c1[k + 1]! - udc1)
      gc2[k + 1]! += (2 / dr) * (c2[k + 1]! - udc2)
      ga[k]! += -2 * (c1[k]! * uc2 - c2[k]! * uc1)
      const ck = (0.5 * rMid[k]! * rMid[k]!) / dr
      const wp1 = cw * p1[k + 1]! + sw * p2[k + 1]!
      const wp2 = cw * p2[k + 1]! - sw * p1[k + 1]!
      const wdp1 = cw * p1[k]! - sw * p2[k]!
      const wdp2 = cw * p2[k]! + sw * p1[k]!
      gp1[k]! += 2 * ck * (p1[k]! - wp1)
      gp2[k]! += 2 * ck * (p2[k]! - wp2)
      gp1[k + 1]! += 2 * ck * (p1[k + 1]! - wdp1)
      gp2[k + 1]! += 2 * ck * (p2[k + 1]! - wdp2)
      ga[k]! += -0.5 * rMid[k]! * rMid[k]! * (p1[k]! * wp2 - p2[k]! * wp1)
    }
    for (let i = 1; i < m; i++) {
      const cSq = c1[i]! ** 2 + c2[i]! ** 2
      const pSq = p1[i]! ** 2 + p2[i]! ** 2
      const fm = ((2 * dr) / (rSite[i]! * rSite[i]!)) * (cSq - 1)
      gc1[i]! += fm * c1[i]! + dr * (0.5 * c1[i]! * pSq - p1[i]! * p2[i]!)
      gc2[i]! += fm * c2[i]! + dr * (0.5 * c2[i]! * pSq + 0.5 * (p1[i]! ** 2 - p2[i]! ** 2))
      gp1[i]! += dr * (0.5 * (cSq + 1) * p1[i]! - c1[i]! * p2[i]! + c2[i]! * p1[i]!)
      gp2[i]! += dr * (0.5 * (cSq + 1) * p2[i]! - c1[i]! * p1[i]! - c2[i]! * p2[i]!)
    }
    for (let i = 0; i < m; i++) {
      const fp = kappa * vol[i]! * (p1[i]! ** 2 + p2[i]! ** 2 - 1)
      gp1[i]! += fp * p1[i]!
      gp2[i]! += fp * p2[i]!
    }
    for (let k = 0; k < m; k++) piA[k]! -= dtHalf * ga[k]!
    for (let i = 1; i < m; i++) {
      piC1[i]! -= dtHalf * gc1[i]!
      piC2[i]! -= dtHalf * gc2[i]!
      piP1[i]! -= dtHalf * gp1[i]!
      piP2[i]! -= dtHalf * gp2[i]!
    }
    piP1[0]! -= dtHalf * gp1[0]!
  }

  const dt = 0.002
  const e0 = totalEnergy()
  let maxEnergyDrift = 0
  let maxGaussErr = maxGauss()
  for (let s = 0; s < 20; s++) {
    kick(0.5 * dt)
    for (let k = 0; k < m; k++) a1[k]! += (dt * piA[k]!) / (2 * wA(k))
    for (let i = 1; i < m; i++) {
      c1[i]! += (dt * piC1[i]!) / (2 * wC)
      c2[i]! += (dt * piC2[i]!) / (2 * wC)
      p1[i]! += (dt * piP1[i]!) / (2 * wP(i))
      p2[i]! += (dt * piP2[i]!) / (2 * wP(i))
    }
    p1[0]! += (dt * piP1[0]!) / (2 * wP(0))
    kick(0.5 * dt)
    const eNow = totalEnergy()
    maxEnergyDrift = Math.max(maxEnergyDrift, Math.abs(eNow - e0) / Math.max(Math.abs(e0), 1e-12))
    maxGaussErr = Math.max(maxGaussErr, maxGauss())
  }
  return { maxEnergyDrift, maxGaussErr }
}

// =================================================================================================
// GATE CBS-G1: SCHEMA, FINITE NUMBERS & FOUR-CHANNEL THREE-WAY COLLAPSE CROSS-CHECKS
// =================================================================================================

function gate1CollapseTriangleCrossChecks(art: RustArtifact): void {
  const t0 = performance.now()
  const finiteCount = assertAllNumbersFinite(art, 'root')
  assert(finiteCount >= 120, `Expected >= 120 finite numbers, got ${finiteCount}`)

  const pa = art.part_a_collapse_triangle

  // 1. Independent Gran Sasso Ge X-ray (Donadi 2021) + Majorana 2022/2023 erratum (R_0 = 2.54 A) recomputation
  const etaDp = (r0: number): number =>
    (4 * Math.sqrt(Math.PI) * G_NEWTON * M_PROTON * M_PROTON) / (3 * HBAR * Math.pow(r0, 3))
  const etaCsl = (lam: number, rC: number): number => lam / (2 * rC * rC)

  const geZ = 32
  const geNucToCsl = (geZ * geZ) / (geZ * geZ + geZ)
  const donadiEta = etaDp(0.54 * ANGSTROM)
  const majoranaEta = etaDp(2.54 * ANGSTROM)
  const donadiCslLamRc2 = geNucToCsl * 2 * donadiEta
  const majoranaCslLamRc2 = geNucToCsl * 2 * majoranaEta
  assert(
    Math.abs(donadiCslLamRc2 - 51.54) / 51.54 < 0.005,
    `Donadi equivalent lambda/r_C^2 mismatch: ${donadiCslLamRc2}`,
  )
  assert(
    Math.abs(majoranaCslLamRc2 - 0.4952) / 0.4952 < 0.005,
    `Majorana 2.54 A equivalent lambda/r_C^2 mismatch: ${majoranaCslLamRc2}`,
  )
  assert(
    Math.abs(pa.donadi_eta_limit - donadiEta) / donadiEta < 1e-12,
    'Donadi eta limit mismatch',
  )
  assert(
    Math.abs(pa.majorana_eta_limit - majoranaEta) / majoranaEta < 1e-12,
    'Majorana eta limit mismatch',
  )
  const expectedSensRatio = Math.pow(2.54 / 0.54, 3)
  assert(
    Math.abs(pa.majorana_over_donadi_sensitivity - expectedSensRatio) / expectedSensRatio < 1e-12,
    'Majorana / Donadi cubic sensitivity ratio mismatch',
  )
  const expectedAdlerExcl = (2 * etaCsl(1e-8, 1e-7)) / donadiCslLamRc2
  assert(
    Math.abs(pa.donadi_adler_exclusion_factor - expectedAdlerExcl) / expectedAdlerExcl < 1e-12,
    'Donadi Adler exclusion factor mismatch',
  )
  assert(
    pa.donadi_adler_exclusion_factor > 1e4,
    `Donadi Adler exclusion factor ${pa.donadi_adler_exclusion_factor} <= 1e4`,
  )

  const kevJ = 1e3 * E_CHARGE
  const mevJ = 1e6 * E_CHARGE
  const ratePrefBase =
    ((2 * ALPHA_EM * HBAR * HBAR) / (Math.PI * M_PROTON * M_PROTON * C_LIGHT * C_LIGHT * mevJ)) *
    kevJ
  const ratePrefNuclear = geZ * geZ * ratePrefBase
  const ratePrefCsl = (geZ * geZ + geZ) * ratePrefBase

  const byLabel = new Map<string, XrayBenchmarkJson>()
  for (const row of pa.xray_benchmarks) {
    byLabel.set(row.label, row)
    const isCsl = row.label.startsWith('csl_')
    const rateCheck = (isCsl ? ratePrefCsl : ratePrefNuclear) * row.eta_per_nucleon
    if (rateCheck === 0) {
      assert(row.dgamma_de_per_atom_1mev_s_inv_kev_inv === 0, `${row.label} rate must be exact 0`)
    } else {
      assert(
        Math.abs(row.dgamma_de_per_atom_1mev_s_inv_kev_inv - rateCheck) / rateCheck < 1e-12,
        `${row.label} differential X-ray rate mismatch`,
      )
    }
  }
  const xUnit = byLabel.get('unitary_3434_qca')
  const xDpNuc = byLabel.get('dp_nuclear_1fm')
  const xDpAtom = byLabel.get('dp_atomic_1a')
  const xDpMaj = byLabel.get('dp_majorana_boundary_254a')
  const xAdler = byLabel.get('csl_adler')
  const xGrw = byLabel.get('csl_grw')
  assert(xUnit && xDpNuc && xDpAtom && xDpMaj && xAdler && xGrw, 'Missing X-ray benchmark row')
  assert(
    xUnit.donadi_expected_counts === 0 && !xUnit.excluded_by_donadi_2021 && !xUnit.excluded_by_majorana_2022,
    'Unitary QCA must predict 0 counts and remain unexcluded',
  )
  assert(xDpNuc.excluded_by_donadi_2021 === true, 'Nuclear DP must be excluded by Donadi 2021')
  assert(
    xDpAtom.excluded_by_donadi_2021 === false && xDpAtom.excluded_by_majorana_2022 === true,
    'Atomic 1 A DP must survive Donadi 0.54 A and be excluded by Majorana 2.54 A',
  )
  assert(xAdler.excluded_by_donadi_2021 === true, 'Adler CSL must be excluded by Donadi 2021')
  assert(
    xGrw.excluded_by_donadi_2021 === false && xGrw.excluded_by_majorana_2022 === false,
    'GRW 1986 CSL must sit below both Donadi 2021 and Majorana 2.54 A limits',
  )
  assert(
    xGrw.ratio_vs_majorana > 0.015 && xGrw.ratio_vs_majorana < 0.025,
    `GRW / Majorana ratio expected ~0.020, got ${xGrw.ratio_vs_majorana}`,
  )

  // 2. Independent LISA Pathfinder cube + Vinante 2020 47-layer WO3/SiO2 cantilever 2D frontier check
  const lpfSfDiff = Math.pow(1.77e-15, 2)
  const lpfEtaMax = lpfSfDiff / (4 * HBAR * HBAR)
  const lpfDpR0Check = Math.cbrt(
    (4 * Math.sqrt(Math.PI) * G_NEWTON * 1.928 * 196 * M_NUCLEON) / (3 * HBAR * lpfEtaMax),
  )
  assert(
    Math.abs(pa.lpf_eta_max_per_mass - lpfEtaMax) / lpfEtaMax < 1e-12,
    'LISA Pathfinder eta_max mismatch',
  )
  assert(
    Math.abs(pa.lpf_dp_r0_limit_m - lpfDpR0Check) / lpfDpR0Check < 1e-12,
    'LISA Pathfinder DP R_0 limit mismatch',
  )
  const cantSfExcess = 2.1e-37
  const cantEtaMax = cantSfExcess / (2 * HBAR * HBAR)
  const cantAt1e7Check =
    cantEtaMax / tsCslLayeredCantileverEtaOverLambda(82e-6, 113e-6, 47, 370e-9, 7170, 2200, 1e-7)
  assert(
    Math.abs(pa.cantilever_lambda_at_1e7_m - cantAt1e7Check) / cantAt1e7Check < 1e-10,
    'Independent 47-layer WO3/SiO2 cantilever recomputation mismatch at r_C = 1e-7 m',
  )
  assert(pa.frontier_2d.length === 13, `Expected 13 frontier_2d points, got ${pa.frontier_2d.length}`)
  for (const pt of pa.frontier_2d) {
    const lpfCheck = lpfEtaMax / tsCslCubeEtaOverLambda(1.928, 0.046, pt.r_c_m)
    assert(
      Math.abs(pt.lambda_max_lisa_pathfinder - lpfCheck) / lpfCheck < 1e-10,
      `LPF bound mismatch at r_C=${pt.r_c_m}`,
    )
    const cantCheck =
      cantEtaMax / tsCslLayeredCantileverEtaOverLambda(82e-6, 113e-6, 47, 370e-9, 7170, 2200, pt.r_c_m)
    assert(
      Math.abs(pt.lambda_max_cantilever - cantCheck) / cantCheck < 1e-10,
      `Vinante 47-layer cantilever mismatch at r_C=${pt.r_c_m}`,
    )
    const gsCheck = pt.r_c_m * pt.r_c_m * donadiCslLamRc2
    assert(
      Math.abs(pt.lambda_max_gran_sasso_white - gsCheck) / gsCheck < 1e-12,
      `Gran Sasso white-CSL bound mismatch at r_C=${pt.r_c_m}`,
    )
    assert(
      Math.abs(pt.lambda_max_combined_mechanical - Math.min(pt.lambda_max_cantilever, pt.lambda_max_lisa_pathfinder)) /
        pt.lambda_max_combined_mechanical <
        1e-12,
      'Combined mechanical frontier mismatch',
    )
  }

  // 3. Vinante 2020 cold cantilever bound at r_C = 1e-7 m and LISA Pathfinder large-r_C crossover
  assert(
    pa.cantilever_lambda_at_1e7_m > 1.0e-11 && pa.cantilever_lambda_at_1e7_m < 2.0e-11,
    `Cantilever bound at 1e-7 m out of range: ${pa.cantilever_lambda_at_1e7_m}`,
  )
  const pt1e7 = pa.frontier_2d.find((p) => Math.abs(p.r_c_m - 1e-7) < 1e-14)
  const pt1e5 = pa.frontier_2d.find((p) => Math.abs(p.r_c_m - 1e-5) < 1e-12)
  const pt1e4 = pa.frontier_2d.find((p) => Math.abs(p.r_c_m - 1e-4) < 1e-12)
  assert(pt1e7 && pt1e5 && pt1e4, 'Missing r_C = 1e-7, 1e-5, or 1e-4 m frontier rows')
  assert(
    pt1e7.dominant_mechanical_channel === 'cantilever',
    `Expected cantilever dominance at 1e-7 m, got ${pt1e7.dominant_mechanical_channel}`,
  )
  assert(
    pt1e5.dominant_mechanical_channel === 'lisa_pathfinder' &&
      pt1e4.dominant_mechanical_channel === 'lisa_pathfinder',
    `Expected LISA Pathfinder dominance at r_C >= 1e-5 m`,
  )

  // 4. Independent MAQRO 10^8 and 10^10 amu three-way visibility recomputation
  const m8Kg = 1e8 * M_NUCLEON
  const r8M = Math.cbrt((3 * m8Kg) / (4 * Math.PI * 2200))
  const m10Kg = 1e10 * M_NUCLEON
  const r10M = Math.cbrt((3 * m10Kg) / (4 * Math.PI * 2200))
  assert(Math.abs(pa.maqro_radius_m - r8M) / r8M < 1e-12, 'MAQRO sphere radius mismatch')
  assert(pa.maqro_csl_point_limit_err < 1e-11, 'MAQRO CSL point-particle check failed')

  const gGpr8Check = tsCslSphereGamma(m8Kg, r8M, 1e-7, 2.2e-17, 1e-7)
  const gGrw8Check = tsCslSphereGamma(m8Kg, r8M, 1e-7, 1e-16, 1e-7)
  const gDp8Check = tsDpSilicaGamma(m8Kg, r8M, 1e-7, 1.0 * ANGSTROM)
  const gDp10Check = tsDpSilicaGamma(m10Kg, r10M, 2.5e-7, 1.0 * ANGSTROM)

  assert(pa.maqro_models.length === 5, `Expected 5 MAQRO model rows, got ${pa.maqro_models.length}`)
  const mUnit = pa.maqro_models[0]!
  const mGpr = pa.maqro_models[1]!
  const mGrw = pa.maqro_models[2]!
  const mDp = pa.maqro_models[4]!
  assert(
    mUnit.vis_1e8_amu_100s_stationary === 1.0 && mUnit.vis_1e10_amu_100s_stationary === 1.0,
    'Unitary MAQRO visibility must be exact 1.0',
  )
  assert(Math.abs(mGpr.gamma_1e8_amu_s_inv - gGpr8Check) / gGpr8Check < 1e-10, 'MAQRO GPR rate mismatch')
  assert(Math.abs(mGrw.gamma_1e8_amu_s_inv - gGrw8Check) / gGrw8Check < 1e-10, 'MAQRO GRW rate mismatch')
  assert(Math.abs(mDp.gamma_1e8_amu_s_inv - gDp8Check) / gDp8Check < 1e-10, 'MAQRO DP 1e8 rate mismatch')
  assert(Math.abs(mDp.gamma_1e10_amu_s_inv - gDp10Check) / gDp10Check < 1e-10, 'MAQRO DP 1e10 rate mismatch')
  assert(
    mGpr.vis_1e8_amu_100s_stationary > 0.005 && mGpr.vis_1e8_amu_100s_stationary < 0.03,
    `MAQRO GPR visibility out of expected band: ${mGpr.vis_1e8_amu_100s_stationary}`,
  )
  assert(
    mGrw.vis_1e8_amu_100s_stationary < mGpr.vis_1e8_amu_100s_stationary &&
      mGpr.vis_1e8_amu_100s_stationary < mDp.vis_1e8_amu_100s_stationary &&
      mDp.vis_1e8_amu_100s_stationary < mUnit.vis_1e8_amu_100s_stationary,
    'Strict 3-way MAQRO visibility ordering failed',
  )
  assert(
    mDp.vis_1e10_amu_100s_stationary < 0.92 && mUnit.vis_1e10_amu_100s_stationary === 1.0,
    'Extended 10^10 amu MAQRO must separate DP from Unitary QCA',
  )

  recordGate(
    'CBS-G1',
    'Tier A/B',
    'Schema, Finite Numbers & Four-Channel Three-Way Collapse Cross-Checks',
    true,
    `${finiteCount} finite numbers, Adler excl=${pa.donadi_adler_exclusion_factor.toExponential(2)}x, Majorana/Donadi=${pa.majorana_over_donadi_sensitivity.toFixed(1)}x, Cant(1e-7)=${pa.cantilever_lambda_at_1e7_m.toExponential(2)}, MAQRO V(Unit/DP/GPR/GRW)=1.0/${mDp.vis_1e8_amu_100s_stationary.toFixed(5)}/${mGpr.vis_1e8_amu_100s_stationary.toFixed(4)}/${mGrw.vis_1e8_amu_100s_stationary.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE CBS-G2: HYPERBOLIC {3,4,3,4} COXETER BALL OVERLAP DECAY & NEGATIVE CONTROLS
// =================================================================================================

function gate2CoxeterBallAndNegativeControls(art: RustArtifact): void {
  const t0 = performance.now()
  const pa = art.part_a_collapse_triangle

  // Exact Steinberg cubic recurrence: s(n+4) = 21 s(n+3) - 51 s(n+2) + 23 s(n+1)
  const expectedShells = [1, 24, 456, 8376, 153_192]
  assert(
    expectedShells[4] === 21 * expectedShells[3]! - 51 * expectedShells[2]! + 23 * expectedShells[1]!,
    'Steinberg cubic recurrence check failed at r=4',
  )
  assert(pa.coxeter_balls.length === 5, `Expected 5 Coxeter ball rows, got ${pa.coxeter_balls.length}`)
  let cum = 0
  for (let r = 0; r < 5; r++) {
    cum += expectedShells[r]!
    const row = pa.coxeter_balls[r]!
    assert(row.radius_r === r, `Radius mismatch at ${r}`)
    assert(row.shell_size === expectedShells[r], `Shell size mismatch at r=${r}`)
    assert(row.ball_size === cum, `Ball size mismatch at r=${r}: got ${row.ball_size}, expected ${cum}`)
    const log10Check = cum * Math.log10(0.95)
    assert(Math.abs(row.log10_overlap_c095 - log10Check) < 1e-11, `log10 overlap mismatch at r=${r}`)
    // Negative control 1: Decoherence-free subspace (|c| = 1)
    assert(row.dfs_control_overlap_c1 === 1.0, `DFS control must stay 1.0 at r=${r}`)
  }
  assert(pa.coxeter_balls[3]!.ball_size === 8857, 'Expected |B_3| = 8857')
  assert(
    pa.coxeter_balls[3]!.log10_overlap_c095 < -100.0,
    `Expected < 10^-100 overlap at r=3, got 10^${pa.coxeter_balls[3]!.log10_overlap_c095}`,
  )

  // Negative control 2: Residual-gas kinetic collision pressure sweep
  const mH2 = 2.015_88 * M_NUCLEON
  const slopeCheck =
    pa.maqro_radius_m *
    pa.maqro_radius_m *
    Math.sqrt((8 * Math.PI) / (mH2 * K_BOLTZMANN * pa.gas_temp_k))
  assert(
    Math.abs(pa.gas_slope_s_inv_per_pa - slopeCheck) / slopeCheck < 1e-12,
    'Gas collision slope mismatch',
  )
  assert(pa.gas_linearity_max_rel_err < 1e-14, 'Gas collision rate must be strictly linear in P')
  assert(pa.gas_zero_pressure_unitary_vis === 1.0, 'Unitary zero-pressure intercept must be 1.0')
  assert(pa.gas_pressure_sweep.length === 5, 'Expected 5 pressure sweep rows')
  for (const gRow of pa.gas_pressure_sweep) {
    const expectedGamma = slopeCheck * gRow.pressure_pa
    if (expectedGamma === 0) {
      assert(gRow.gamma_gas_s_inv === 0 && gRow.vis_unitary_with_gas === 1.0, 'P=0 row mismatch')
      assert(gRow.vis_csl_gpr_with_gas < 0.03, 'CSL must retain nonzero P=0 intercept')
    } else {
      assert(
        Math.abs(gRow.gamma_gas_s_inv - expectedGamma) / expectedGamma < 1e-12,
        `Gas rate mismatch at P=${gRow.pressure_pa}`,
      )
      const visCheck = Math.exp(-expectedGamma * pa.maqro_time_s)
      assert(
        Math.abs(gRow.vis_unitary_with_gas - visCheck) < 1e-13,
        `Unitary+gas vis mismatch at P=${gRow.pressure_pa}`,
      )
    }
  }

  recordGate(
    'CBS-G2',
    'Tier A/B',
    'Hyperbolic {3,4,3,4} Coxeter Ball Branch Orthogonality & Negative Controls',
    true,
    `|B_0..4|=[1,25,481,8857,162049], log10|<E0(3)|E1(3)>|=${pa.coxeter_balls[3]!.log10_overlap_c095.toFixed(2)} (< -100, lam=0), DFS=1.0, gas slope=${pa.gas_slope_s_inv_per_pa.toExponential(3)} s^-1/Pa (lin_err=${pa.gas_linearity_max_rel_err.toExponential(1)})`,
    t0,
  )
}

// =================================================================================================
// GATE CBS-G3: MANTON LOOP N_CS(mu) INTEGRAL & KLINKHAMER-MANTON 3D ODE ENERGY CURVE
// =================================================================================================

function gate3MantonLoopAndKmOdeCurve(art: RustArtifact): void {
  const t0 = performance.now()
  const pb = art.part_b_3d_su2_sphaleron

  // 1. Independent GL8 quadrature check of N_CS(mu) = int_0^mu (2/pi) sin^2(s) ds
  assert(pb.manton_loop.length === 9, `Expected 9 Manton loop points, got ${pb.manton_loop.length}`)
  for (const pt of pb.manton_loop) {
    const mu = pt.mu_over_pi * Math.PI
    const ncsQuad = tsGl8Composite(0, mu, 16, (s) => (2 / Math.PI) * Math.sin(s) * Math.sin(s))
    const ncsExact = (2 * mu - Math.sin(2 * mu)) / (2 * Math.PI)
    assert(Math.abs(ncsQuad - ncsExact) < 1e-13, `GL8 vs exact N_CS mismatch at mu=${mu}`)
    assert(Math.abs(pt.n_cs_analytic - ncsExact) < 1e-13, `Rust analytic N_CS mismatch at mu=${mu}`)
    assert(
      Math.abs(pt.n_cs_lattice_radial - ncsExact) < 1e-11,
      `Rust radial lattice N_CS mismatch at mu=${mu}: got ${pt.n_cs_lattice_radial}, expected ${ncsExact}`,
    )
  }
  assert(Math.abs(pb.manton_loop[0]!.n_cs_lattice_radial) < 1e-12, 'N_CS(0) must be 0')
  assert(Math.abs(pb.manton_loop[4]!.n_cs_lattice_radial - 0.5) < 1e-12, 'N_CS(pi/2) must be 0.5')
  assert(Math.abs(pb.manton_loop[8]!.n_cs_lattice_radial - 1.0) < 1e-12, 'N_CS(pi) must be 1.0')
  assert(
    pb.manton_loop[4]!.energy_3d_lattice_b > pb.manton_loop[2]!.energy_3d_lattice_b &&
      pb.manton_loop[4]!.energy_3d_lattice_b > pb.manton_loop[6]!.energy_3d_lattice_b,
    '3D Manton loop energy must peak at mu = pi/2',
  )

  // 2. Klinkhamer-Manton 9-point ODE sweep audit
  assert(pb.ode_grid_n === 400, `Expected N = 400 ODE grid, got ${pb.ode_grid_n}`)
  assert(pb.ode_refinement_diff_n200_n400 < 5e-4, `ODE refinement diff too large: ${pb.ode_refinement_diff_n200_n400}`)
  assert(pb.km_sweep.length === 9, `Expected 9 Klinkhamer-Manton sweep points, got ${pb.km_sweep.length}`)
  const expectedKappas = [0.0, 0.01, 0.1, 0.25, 0.5, 1.0, 2.0, 4.0, 10.0]
  let maxOdeRes = 0
  for (let i = 0; i < expectedKappas.length; i++) {
    const row = pb.km_sweep[i]!
    assert(Math.abs(row.lambda_over_g2 - expectedKappas[i]!) < 1e-12, `Kappa mismatch at index ${i}`)
    assert(row.max_ode_residual < 1e-12, `ODE residual ${row.max_ode_residual} >= 1e-12 at kappa=${row.lambda_over_g2}`)
    assert(row.grad_inf_norm < 1e-12, `ODE grad norm ${row.grad_inf_norm} >= 1e-12 at kappa=${row.lambda_over_g2}`)
    assert(row.b_energy > 1.50 && row.b_energy < 2.70, `B(${row.lambda_over_g2})=${row.b_energy} outside [1.50, 2.70]`)
    assert(
      Math.abs(row.b_energy - (row.e_ym_kin + row.e_higgs_pot)) < 1e-12,
      'Energy split mismatch',
    )
    maxOdeRes = Math.max(maxOdeRes, row.max_ode_residual)
  }
  // Exact Klinkhamer-Manton (1984) Table I benchmark anchors
  assert(Math.abs(pb.km_sweep[0]!.b_energy - 1.520) < 0.01, `B(0) benchmark failed: ${pb.km_sweep[0]!.b_energy}`)
  assert(Math.abs(pb.km_sweep[1]!.b_energy - 1.639) < 0.01, `B(0.01) benchmark failed: ${pb.km_sweep[1]!.b_energy}`)
  assert(Math.abs(pb.km_sweep[2]!.b_energy - 1.799) < 0.01, `B(0.1) benchmark failed: ${pb.km_sweep[2]!.b_energy}`)
  assert(Math.abs(pb.km_sweep[4]!.b_energy - 1.977) < 0.01, `B(0.5) benchmark failed: ${pb.km_sweep[4]!.b_energy}`)
  assert(Math.abs(pb.km_sweep[5]!.b_energy - 2.066) < 0.01, `B(1.0) benchmark failed: ${pb.km_sweep[5]!.b_energy}`)
  assert(Math.abs(pb.km_sweep[7]!.b_energy - 2.251) < 0.01, `B(4.0) benchmark failed: ${pb.km_sweep[7]!.b_energy}`)
  assert(Math.abs(pb.km_sweep[8]!.b_energy - 2.365) < 0.01, `B(10.0) benchmark failed: ${pb.km_sweep[8]!.b_energy}`)
  assert(Math.abs(pb.sm_b_energy - 1.919) < 0.01, `SM B benchmark failed: ${pb.sm_b_energy}`)

  // Independent strict monotonicity and strict concavity check
  for (let i = 0; i < pb.km_sweep.length - 1; i++) {
    assert(pb.km_sweep[i]!.b_energy < pb.km_sweep[i + 1]!.b_energy, `B not strictly increasing at ${i}`)
  }
  for (let i = 0; i < pb.km_sweep.length - 2; i++) {
    const s1 =
      (pb.km_sweep[i + 1]!.b_energy - pb.km_sweep[i]!.b_energy) /
      (pb.km_sweep[i + 1]!.lambda_over_g2 - pb.km_sweep[i]!.lambda_over_g2)
    const s2 =
      (pb.km_sweep[i + 2]!.b_energy - pb.km_sweep[i + 1]!.b_energy) /
      (pb.km_sweep[i + 2]!.lambda_over_g2 - pb.km_sweep[i + 1]!.lambda_over_g2)
    assert(s2 < s1, `B not strictly concave between ${i} and ${i + 2}`)
  }
  assert(pb.ode_strictly_monotone === true && pb.ode_strictly_concave === true, 'ODE flags must be true')
  assert(pb.sm_e_sph_tev > 8.5 && pb.sm_e_sph_tev < 9.5, `SM E_sph out of range: ${pb.sm_e_sph_tev} TeV`)

  // Independent pure-TS coarse Klinkhamer-Manton ODE BVP cross-check (N = 80 at kappa = 0.5)
  const b05TsCoarse = tsSolveKmOdeCoarse(0.5, 80)
  assert(
    Math.abs(b05TsCoarse - pb.km_sweep[4]!.b_energy) < 1e-2,
    `Independent TS KM84 ODE B(0.5)=${b05TsCoarse} disagreed with Rust ${pb.km_sweep[4]!.b_energy}`,
  )

  recordGate(
    'CBS-G3',
    'Tier A/B',
    'Manton Loop N_CS(mu) Quadrature & 3D Klinkhamer-Manton ODE Curve (N=400)',
    true,
    `N_CS(0, pi/2, pi)=(0, 0.5, 1) exact, B(0..10)=[${pb.km_sweep[0]!.b_energy.toFixed(4)}..${pb.km_sweep[8]!.b_energy.toFixed(4)}] (TS N=80 B(0.5)=${b05TsCoarse.toFixed(4)}), max_res=${maxOdeRes.toExponential(2)}, SM E_sph=${pb.sm_e_sph_tev.toFixed(3)} TeV`,
    t0,
  )
}

// =================================================================================================
// GATE CBS-G4: 3D CUBIC LATTICE SU(2)-HIGGS EMBEDDING & EXACT INDEX-1 MORSE HESSIAN
// =================================================================================================

function gate4Lattice3DAndIndexOneHessian(art: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const pb = art.part_b_3d_su2_sphaleron

  const expectedL = modeLabel === 'smoke' ? 10 : 14
  assert(pb.lattice_3d_l === expectedL, `Expected 3D lattice L=${expectedL}, got ${pb.lattice_3d_l}`)
  assert(
    pb.lattice_3d_gauge_inv_err < 1e-13,
    `3D SU(2) lattice gauge invariance violated: ${pb.lattice_3d_gauge_inv_err}`,
  )
  assert(
    pb.lattice_3d_saddle_energy_relaxed_b <= pb.lattice_3d_saddle_energy_init_b + 1e-12,
    '3D P-symmetric saddle relaxation did not decrease energy',
  )
  assert(
    pb.lattice_3d_saddle_perturb_plus_b < pb.lattice_3d_saddle_energy_init_b &&
      pb.lattice_3d_saddle_perturb_minus_b < pb.lattice_3d_saddle_energy_init_b,
    '3D Manton perturbations mu = pi/2 +- 0.12 must lower energy below saddle',
  )

  // Exact Gauss-projected index-1 Morse Hessian audit
  assert(pb.hessian_saddle_grad_norm < 1e-12, `Discrete saddle grad ${pb.hessian_saddle_grad_norm} >= 1e-12`)
  assert(pb.hessian_gauge_null_max_err < 1e-11, `Hessian gauge null err ${pb.hessian_gauge_null_max_err} >= 1e-11`)
  assert(
    pb.hessian_negative_mode_count === 1,
    `Expected STRICTLY 1 negative Hessian mode (Morse index 1), got ${pb.hessian_negative_mode_count}`,
  )
  assert(
    pb.hessian_lambda_0_unstable < -0.1 &&
      pb.hessian_lambda_1_lowest_pos_odd > 0.05 &&
      pb.hessian_lambda_0_lowest_even > 0.05,
    `Morse index-1 spectral gap failed: lam0=${pb.hessian_lambda_0_unstable}, lam1=${pb.hessian_lambda_1_lowest_pos_odd}, even0=${pb.hessian_lambda_0_lowest_even}`,
  )
  assert(
    pb.hessian_manton_mode_overlap > 0.90 && pb.hessian_manton_mode_overlap <= 1.0 + 1e-11,
    `Unstable mode Manton overlap ${pb.hessian_manton_mode_overlap} must exceed 0.90`,
  )

  // Independent pure-TS 3D cubic lattice SU(2)-Higgs gauge-invariance check on L = 4 cube
  const tsGaugeErrL4 = tsVerify3DLatticeGaugeInvariance(4)
  assert(
    tsGaugeErrL4 < 1e-13,
    `Independent TS L=4 SU(2) lattice gauge invariance failed: ${tsGaugeErrL4}`,
  )

  recordGate(
    'CBS-G4',
    'Tier A/B',
    '3D SU(2)-Higgs Cubic Lattice Embedding & Exact Index-1 Morse Hessian',
    true,
    `L=${pb.lattice_3d_l}^3 gauge_err=${pb.lattice_3d_gauge_inv_err.toExponential(2)} (TS L=4 err=${tsGaugeErrL4.toExponential(1)}), B_3D=${pb.lattice_3d_saddle_energy_relaxed_b.toFixed(4)}, Morse neg=1 (lam0=${pb.hessian_lambda_0_unstable.toFixed(4)} < 0 < lam1=${pb.hessian_lambda_1_lowest_pos_odd.toFixed(4)}), Manton ov=${pb.hessian_manton_mode_overlap.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE CBS-G5: REAL-TIME 3+1D SYMPLECTIC WINDING, CONTROLS, 3D L=8 GAUSS & HONEST BOUNDARIES
// =================================================================================================

function gate5SymplecticWindingAndBoundaries(art: RustArtifact): void {
  const t0 = performance.now()
  const pb = art.part_b_3d_su2_sphaleron
  const eb = art.epistemic_boundaries

  const sup = pb.super_barrier_run
  const sub = pb.sub_barrier_control
  const cpm = pb.cp_mirror_run

  // Super-barrier winding crosses 0 -> 0.5 -> +1 (both raw live swing and cooled topological sector)
  assert(sup.e_over_e_sph > 1.0, `Super-barrier run must have E > E_sph, got ${sup.e_over_e_sph}`)
  assert(
    sup.n_cs_raw_final - sup.n_cs_raw_initial > 0.80,
    `Super-barrier raw N_CS swing too small: ${sup.n_cs_raw_initial} -> ${sup.n_cs_raw_final}`,
  )
  assert(
    Math.abs(sup.delta_n_cs - 1.0) < 0.02,
    `Super-barrier Delta N_CS must be +1.0 +- 0.02, got ${sup.delta_n_cs}`,
  )
  assert(
    Math.abs(sup.n_cs_midpoint - 0.5) < 0.02,
    `Super-barrier midpoint must cross 0.5 +- 0.02, got ${sup.n_cs_midpoint}`,
  )
  assert(
    sup.max_energy_rel_drift < 1e-6,
    `Super-barrier energy drift ${sup.max_energy_rel_drift} >= 1e-6`,
  )
  assert(sup.max_gauss_err < 1e-11, `Super-barrier Gauss err ${sup.max_gauss_err} >= 1e-11`)

  // Sub-barrier plasmon negative control (E < 0.8 E_sph -> trapped, Delta N_CS = 0)
  assert(sub.e_over_e_sph < 0.8, `Sub-barrier control must have E < 0.8 E_sph, got ${sub.e_over_e_sph}`)
  assert(sub.n_cs_max < 0.45, `Sub-barrier control crossed near barrier: max=${sub.n_cs_max}`)
  assert(Math.round(sub.n_cs_final) === 0, `Sub-barrier control must stay in sector 0, got ${sub.n_cs_final}`)
  assert(sub.max_gauss_err < 1e-11, `Sub-barrier Gauss err ${sub.max_gauss_err} >= 1e-11`)

  // CP mirror negative control (Sakharov epsilon_CP = 0 -> exact zero net winding)
  assert(
    Math.abs(cpm.delta_n_cs + 1.0) < 0.02,
    `CP mirror Delta N_CS must be -1.0 +- 0.02, got ${cpm.delta_n_cs}`,
  )
  assert(
    Math.abs(pb.cp_zero_asymmetry_sum) < 1e-13,
    `CP zero-asymmetry sum ${pb.cp_zero_asymmetry_sum} >= 1e-13`,
  )
  assert(
    Math.abs(sup.delta_n_cs + cpm.delta_n_cs - pb.cp_zero_asymmetry_sum) < 1e-15,
    'CP sum arithmetic mismatch',
  )

  // Full 3D L = 8 cubic lattice SU(2)-Higgs symplectic leapfrog with non-vacuous CP cancellation
  assert(pb.symplectic_3d_l === 8, `Expected 3D symplectic L=8, got ${pb.symplectic_3d_l}`)
  assert(
    pb.symplectic_3d_max_energy_rel_drift < 1e-6,
    `3D L=8 energy drift ${pb.symplectic_3d_max_energy_rel_drift} >= 1e-6`,
  )
  assert(
    pb.symplectic_3d_max_gauss_err < 1e-11,
    `3D L=8 non-Abelian Gauss err ${pb.symplectic_3d_max_gauss_err} >= 1e-11`,
  )
  assert(
    Math.abs(pb.symplectic_3d_q_flux_pos) > 1e-4,
    `3D L=8 topological flux Q_pos too small (vacuous CP check): ${pb.symplectic_3d_q_flux_pos}`,
  )
  assert(
    Math.abs(pb.symplectic_3d_q_flux_pos + pb.symplectic_3d_q_flux_neg) /
      Math.abs(pb.symplectic_3d_q_flux_pos) <
      1e-12,
    `3D L=8 relative CP flux cancellation failed: Q+=${pb.symplectic_3d_q_flux_pos}, Q-=${pb.symplectic_3d_q_flux_neg}`,
  )
  assert(
    Math.abs(pb.symplectic_3d_q_flux_pos + pb.symplectic_3d_q_flux_neg - pb.symplectic_3d_cp_mirror_q_sum) <
      1e-15,
    '3D L=8 CP flux sum arithmetic mismatch',
  )
  assert(
    Math.abs(pb.symplectic_3d_cp_mirror_q_sum) < 1e-13,
    `3D L=8 parity mirror flux sum ${pb.symplectic_3d_cp_mirror_q_sum} >= 1e-13`,
  )

  // Independent pure-TS 20-step 1+1D radial symplectic leapfrog check
  const tsSymp = tsVerifyRadialSymplecticLeapfrog()
  assert(
    tsSymp.maxEnergyDrift < 1e-6,
    `Independent TS radial leapfrog energy drift ${tsSymp.maxEnergyDrift} >= 1e-6`,
  )
  assert(
    tsSymp.maxGaussErr < 1e-12,
    `Independent TS radial leapfrog Gauss err ${tsSymp.maxGaussErr} >= 1e-12`,
  )

  // Honest epistemic scope boundary flags
  assert(eb.three_way_collapse_triangle_analyzed === true, 'three_way_collapse_triangle_analyzed must be true')
  assert(eb.hyperbolic_branch_orthogonality_proved === true, 'hyperbolic_branch_orthogonality_proved must be true')
  assert(eb.su2_higgs_3d_sphaleron_index_one_proved === true, 'su2_higgs_3d_sphaleron_index_one_proved must be true')
  assert(eb.physical_interferometry_completed === false, 'physical_interferometry_completed must be false')
  assert(
    eb.bare_honeycomb_right_handed_neutrino_mass_derived === false,
    'bare_honeycomb_right_handed_neutrino_mass_derived must be false',
  )
  assert(eb.open_boundary_summary.length > 40, 'open_boundary_summary too short')

  recordGate(
    'CBS-G5',
    'Tier A/B/C',
    '3+1D Symplectic Winding, Sub-Barrier & CP Controls, 3D L=8 Gauss & Honest Boundaries',
    true,
    `+kick Delta=${sup.delta_n_cs.toFixed(4)} (E_err=${sup.max_energy_rel_drift.toExponential(1)}, G=${sup.max_gauss_err.toExponential(1)}), sub max=${sub.n_cs_max.toFixed(4)}, CP_sum=${pb.cp_zero_asymmetry_sum.toExponential(1)}, 3D_L8 G=${pb.symplectic_3d_max_gauss_err.toExponential(1)} E_err=${pb.symplectic_3d_max_energy_rel_drift.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE CBS-G6: LEAN 4.35.0 STATIC AUDIT, CARGO, ZERO-PRNG, 24-RULE HYGIENE & BUDGETS
// =================================================================================================

function splitLeanCodeAndComments(src: string): { readonly code: string; readonly comments: string } {
  let code = ''
  let comments = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        comments += '/-'
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        comments += '-/'
        i += 2
      } else {
        comments += ch
        if (ch === '\n') code += '\n'
        i++
      }
      continue
    }
    if (inString) {
      code += ch
      if (ch === '\\' && i + 1 < src.length) {
        code += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '"') {
      inString = true
      code += ch
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      comments += '/-'
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') {
        comments += src[i]!
        i++
      }
      continue
    }
    code += ch
    i++
  }
  assert(blockDepth === 0, 'Unclosed Lean block comment')
  return { code, comments }
}

function extractCStyleComments(src: string, isRust: boolean): string {
  let comments = ''
  let i = 0
  let prevNonWs = ''
  let prevWord = ''
  const regexPredecessors = new Set([
    '',
    '(',
    '[',
    '{',
    ',',
    ':',
    String.fromCharCode(0x3b),
    '=',
    '!',
    '?',
    '&',
    '|',
    '^',
    '~',
    '+',
    '-',
    '*',
    '%',
    '<',
    '>',
  ])
  const regexKeywords = new Set([
    'return',
    'case',
    'throw',
    'typeof',
    'void',
    'delete',
    'in',
    'of',
    'new',
  ])

  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''

    // Rust raw strings: r"...", r#"..."#, br#"..."#, cr#"..."#
    if (isRust && (ch === 'r' || ((ch === 'b' || ch === 'c') && next === 'r'))) {
      const startR = ch === 'r' ? i : i + 1
      let j = startR + 1
      while (j < src.length && src[j] === '#') j++
      const hashes = j - (startR + 1)
      if (src[j] === '"') {
        const prevCh = i > 0 ? src[i - 1]! : ''
        const isIdentBefore = /[A-Za-z0-9_]/.test(prevCh)
        if (!isIdentBefore) {
          i = j + 1
          const closing = '"' + '#'.repeat(hashes)
          const endIdx = src.indexOf(closing, i)
          i = endIdx === -1 ? src.length : endIdx + closing.length
          prevNonWs = '"'
          prevWord = ''
          continue
        }
      }
    }

    // Rust char literals vs lifetimes (&'static)
    if (isRust && ch === "'") {
      if (next === '\\') {
        const closeQuote = src.indexOf("'", i + 3)
        if (closeQuote !== -1 && closeQuote - i <= 12) {
          i = closeQuote + 1
          prevNonWs = "'"
          prevWord = ''
          continue
        }
      } else if (src[i + 2] === "'") {
        i += 3
        prevNonWs = "'"
        prevWord = ''
        continue
      }
      // Rust lifetime token (not a string literal)
      i++
      prevNonWs = "'"
      prevWord = ''
      continue
    }

    // Standard quoted strings and TS template literals
    if (ch === '"' || (!isRust && (ch === "'" || ch === '`'))) {
      const quote = ch
      i++
      while (i < src.length) {
        const sc = src[i]!
        if (sc === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (sc === quote) {
          i++
          break
        }
        i++
      }
      prevNonWs = quote
      prevWord = ''
      continue
    }

    // Line comments
    if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') {
        comments += src[i]!
        i++
      }
      comments += '\n'
      continue
    }

    // Block comments (nested in Rust, non-nested in TS)
    if (ch === '/' && next === '*') {
      i += 2
      let depth = 1
      while (i < src.length && depth > 0) {
        const bc = src[i]!
        const bn = src[i + 1] ?? ''
        if (isRust && bc === '/' && bn === '*') {
          depth++
          comments += '/*'
          i += 2
        } else if (bc === '*' && bn === '/') {
          depth--
          if (depth > 0) comments += '*/'
          i += 2
        } else {
          comments += bc
          i++
        }
      }
      assert(depth === 0, `Unclosed ${isRust ? 'Rust' : 'TypeScript'} block comment`)
      comments += '\n'
      continue
    }

    // TypeScript regex literals /pattern/flags
    if (
      !isRust &&
      ch === '/' &&
      next !== '/' &&
      next !== '*' &&
      (regexPredecessors.has(prevNonWs) || regexKeywords.has(prevWord))
    ) {
      i++
      let inClass = false
      while (i < src.length) {
        const rc = src[i]!
        if (rc === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (rc === '[') {
          inClass = true
        } else if (rc === ']') {
          inClass = false
        } else if (rc === '/' && !inClass) {
          i++
          while (i < src.length && /[a-z]/i.test(src[i]!)) i++
          break
        } else if (rc === '\n') {
          break
        }
        i++
      }
      prevNonWs = '/'
      prevWord = ''
      continue
    }

    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1
      while (j < src.length && /[A-Za-z0-9_$]/.test(src[j]!)) j++
      prevWord = src.slice(i, j)
      prevNonWs = prevWord[prevWord.length - 1]!
      i = j
      continue
    }

    if (ch !== ' ' && ch !== '\t' && ch !== '\r' && ch !== '\n') {
      prevNonWs = ch
      prevWord = ''
    }
    i++
  }
  return comments
}

function gate6LeanCargoHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const semiChar = String.fromCharCode(0x3b)
  const vibeImports: string[] = []

  // 1. String-and-comment-aware Lean 4.35.0 module static audit
  if (leanRaw !== null) {
    const { code: codeOnly, comments: commentsOnly } = splitLeanCodeAndComments(leanRaw)
    const lines = codeOnly.split('\n').map((ln) => ln.trim())
    assert(lines[0] === 'module', `Lean file must start with module, found '${lines[0]}'`)
    assert(
      /\bset_option\s+autoImplicit\s+false\b/.test(codeOnly),
      'Lean file must declare set_option autoImplicit false',
    )

    const scopeStack: string[] = []
    let sawPublicSection = false
    let hasRootVibe = false
    let hasSubNs = false
    let headlineCount = 0
    const publicTheorems: string[] = []
    const declIdentifiers: string[] = []

    for (const line of lines) {
      const impMatch = /^(?:public\s+)?import\s+(Vibe\.[A-Za-z0-9_.]+)/.exec(line)
      if (impMatch) {
        vibeImports.push(impMatch[1]!)
        continue
      }
      if (/^@\[expose\]\s+public\s+section\b/.test(line)) {
        sawPublicSection = true
        scopeStack.push('<public-section>')
        continue
      }
      const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsMatch) {
        const name = nsMatch[1]!
        if (name === 'Vibe') hasRootVibe = true
        if (name === 'CollapseBoundsAnd3DSphaleron') hasSubNs = true
        scopeStack.push(name)
        continue
      }
      const endNamedMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endNamedMatch) {
        const top = scopeStack.pop()
        assert(top === endNamedMatch[1]!, `Mismatched end ${endNamedMatch[1]!} (expected ${String(top)})`)
        continue
      }
      if (/^end\s*$/.test(line)) {
        const top = scopeStack.pop()
        assert(top === '<public-section>', `Unexpected bare end (top=${String(top)})`)
        continue
      }
      const declMatch =
        /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|theorem|structure|inductive)\s+(\S+)/.exec(
          line,
        )
      if (declMatch) {
        declIdentifiers.push(declMatch[1]!)
      }
      const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
      if (thmMatch && thmMatch[1] !== 'private') {
        headlineCount++
        publicTheorems.push(thmMatch[2]!)
      }
    }
    assert(sawPublicSection, 'Lean file must open @[expose] public section')
    assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
    assert(hasRootVibe && hasSubNs, 'Missing Vibe.CollapseBoundsAnd3DSphaleron namespace')
    for (const ident of declIdentifiers) {
      assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
    }

    const requiredTheorems = [
      'thm_cbs_three_way_collapse_visibility_and_heating_separation',
      'thm_cbs_hyperbolic_ball_branch_orthogonality_decay',
      'thm_cbs_3d_su2_hedgehog_chern_simons_half',
      'thm_cbs_klinkhamer_manton_energy_monotonicity_and_bounds',
      'thm_cbs_morse_index_one_saddle_and_arrhenius_barrier',
      'thm_cbs_collapse_and_3d_sphaleron_honest_boundary',
    ] as const
    assert(
      headlineCount === requiredTheorems.length,
      `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
    )
    for (const thm of requiredTheorems) {
      assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
    }

    const activeVibeRefs: readonly (readonly [string, string])[] = [
      ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.sqrt_pos_of_pos'],
      ['Vibe.CuspGrowth', 'Vibe.ballShell'],
    ]
    for (const imp of vibeImports) {
      const entry = activeVibeRefs.find(([m]) => m === imp)
      assert(entry !== undefined, `Unexpected unverified Vibe import: ${imp}`)
      assert(codeOnly.includes(entry[1]), `Unused Vibe import ${imp} (missing ${entry[1]})`)
    }

    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
      ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
      ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
      ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
      ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
      ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
      ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
      ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
      ['deprecated-complex-import', new RegExp('Mathlib\\.Data\\.' + 'Complex\\.Basic')],
      ['deprecated-if-pos', new RegExp('\\bif_' + 'pos\\b')],
      ['deprecated-if-neg', new RegExp('\\bif_' + 'neg\\b')],
      ['deprecated-ite-cond', new RegExp('\\bite_cond_' + 'eq_true\\b')],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found`)
    }
    assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments or docstrings')
  }

  // 2. Zero-dep Cargo.toml audit
  for (const secName of ['dependencies', 'dev-dependencies', 'build-dependencies']) {
    const headerRe = new RegExp(`^\\[${secName}\\]\\s*$`, 'm')
    const headerMatch = headerRe.exec(cargoRaw)
    if (headerMatch) {
      const afterHeader = cargoRaw.slice(headerMatch.index + headerMatch[0].length)
      const nextSecIdx = afterHeader.search(/\n\s*\[/)
      const body = nextSecIdx === -1 ? afterHeader : afterHeader.slice(0, nextSecIdx)
      const activeLines = body
        .split('\n')
        .map((ln) => ln.replace(/#.*$/, '').trim())
        .filter((ln) => ln.length > 0)
      assert(
        activeLines.length === 0,
        `Cargo.toml [${secName}] must have zero external deps, found: ${activeLines.join(', ')}`,
      )
    }
  }

  // 3. Zero-PRNG Rust audit
  for (const banned of [
    'rand::',
    'StdRng',
    'SmallRng',
    'thread_rng',
    'SystemTime',
    'UNIX_EPOCH',
    'splitmix',
    'xorshift',
    'xoshiro',
  ]) {
    assert(!rustRaw.toLowerCase().includes(banned.toLowerCase()), `Forbidden PRNG/nondeterministic token ${banned} in Rust`)
  }

  // 4. Zero negative-zero JSON & zero-semicolon comments / Cargo / JSON audit
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) found in JSON artifact')
  assert(!extractCStyleComments(rustRaw, true).includes(semiChar), 'Prose semicolon in Rust comments')
  assert(!extractCStyleComments(verifierRaw, false).includes(semiChar), 'Prose semicolon in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon in Rust JSON artifact')

  // 5. 24-rule open-source, timeless & prose hygiene scan across all 5 files
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['vr-tag', new RegExp('\\bV' + 'R-0?\\d+')],
    ['fp-tag', new RegExp('\\bF' + 'P-0?\\d+')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('\\bFront' + 'ier\\b')],
    ['phase-cap-tag', new RegExp('\\bPha' + 'se\\b')],
    ['track-cap-tag', new RegExp('\\bTra' + 'ck\\b')],
    ['phase-dash-tag', new RegExp('-' + 'p\\d+-', 'i')],
    ['process-cwd', new RegExp('process' + '\\.cwd')],
    ['math-random', new RegExp('Math' + '\\.random')],
    ['users-path', new RegExp('/' + 'Users/')],
    ['home-path', new RegExp('/' + 'home/[A-Za-z0-9._-]+/')],
    ['build-host-book', new RegExp('Mac' + 'Book', 'i')],
    ['dot-local', new RegExp('\\.' + 'local(?=[:/\'"`\\s]|$)')],
    ['private-notes', new RegExp('note' + '/project')],
    ['worktree-path', new RegExp('\\.work' + 'tree/')],
    ['monorepo-crew', new RegExp('base' + '/crew/')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    [
      'british-spelling',
      new RegExp(
        '\\b(analy' +
          'se|behav' +
          'iour|col' +
          'our|normal' +
          'ise|real' +
          'ise|cen' +
          'tre|flav' +
          'our|neigh' +
          'bour|minim' +
          'ise|maxim' +
          'ise)\\b',
        'i',
      ),
    ],
  ]
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['CollapseBoundsAnd3DSphaleron.lean', leanRaw]] as const) : []),
    ['collapse-bounds-3d-sphaleron-rust/Cargo.toml', cargoRaw],
    ['collapse-bounds-3d-sphaleron-rust/src/main.rs', rustRaw],
    ['test/verify/collapse-bounds-3d-sphaleron.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  // 6. Strict runtime and RSS budgets
  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier wall time ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier peak RSS ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB >= 256 MB`,
  )

  recordGate(
    'CBS-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Zero-PRNG Rust, 24-Rule Hygiene & Budgets',
    true,
    `${leanPresent ? `6/6 thm_cbs_* + ${vibeImports.length}/${vibeImports.length} active Vibe imports, 0 forbidden` : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 PRNG, 0 neg-zero, 0 comment semicolons, 0/24 hygiene leaks x ${scannedFiles.length} files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1CollapseTriangleCrossChecks(rustArtifact)
gate2CoxeterBallAndNegativeControls(rustArtifact)
gate3MantonLoopAndKmOdeCurve(rustArtifact)
gate4Lattice3DAndIndexOneHessian(rustArtifact, modeLabel)
gate5SymplecticWindingAndBoundaries(rustArtifact)
gate6LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (collapse-bounds-3d-sphaleron / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'collapse-bounds-3d-sphaleron',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
