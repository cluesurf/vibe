// =================================================================================================
// BARE-SUBSTRATE KINEMATICS, 12-LINE 5-DESIGN ISOTROPY & MOVING-CLOCK DARWIN CLOSURE VERIFIER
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
//   --allow-smoke       Allow smoke-mode Rust artifact with smoke-appropriate grid counts
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - BSK-G1: Schema, recursive finite-number audit, Rust self-tests (|W(F_4)| = 1,152, exact
//             192x192 unitarity and 16D subspace invariance, l=0 and l=1 Bessel orthogonality,
//             hydrogen 1s/2p calibration, 32 D_4 plaquettes), and honest epistemic flags.
//   - BSK-G2: Independent TS BigInt exact rational 12-line 5-design moments (M_2 = 3, M_4 = 3/2,
//             M_6 = 3/4, 9/8, 11/12, sphere mean 27/28), bare-lineon obstructions (4 m* inertia,
//             kurtosis 2, sqrt(3) branch splitting, 1/2 and 1/4 stationary weights, 20% massless
//             spread), and cubic Z^3 order-4 negative control (< 1e-11 vs Rust).
//   - BSK-G3: Independent TS W(F_4) mixer Bloch dispersion E_mix(k), O(k^6) isotropy (< 1e-6 at
//             |k| = 0.10 vs cubic Z^3 > 100x worse), Dirac match (< 1e-4), inertia -> 1, kurtosis
//             2 -> 1 collapse, computed 16D U_16(k) finite-difference group velocities & zero
//             branch splitting inside the 16D Dirac subspace, explicit audit of the 176 flat
//             orthogonal stationary bands on the 192D Hilbert space, real theta = 0 (u = 1) -> I_192
//             localization control, and unmixed 12-line fine-coin baseline (< 1e-11).
//   - BSK-G4: Independent TS bound-pair quartic decomposition rho_member(m), independent TS l = 0
//             radial Bessel Hamiltonian eigensolve spot-check (n_r = 56 at m = 0.284, a_B = 16),
//             independent QR continuum regression (1 / a_B^2 then m^2, |rho_inf - 1| < 0.01, slope
//             near 28/3), and hard contact-knot O(1) pinning excess negative control (< 1e-11).
//   - BSK-G5: Independent TS 32-plaquette D_4 husk curl-curl operator H_husk(k) and 18x18 Jacobi
//             cross-check of eps(k)/k^2 = 6, lambda_T/k^2 = 2/3 (< 1e-9), X(k) -> 1 - k^2/18,
//             monotonic finite-torus S_husk(a_B = 2, L = 16..48) convergence plus S_husk(a_B) -> 1
//             (spherical-trace average exact through O(1/a_B^2) for the m_z-averaged 2p multiplet,
//             where opposite-sign l = 2 quadrupole sublevel shifts cancel identically), independent
//             clock Q and alpha/alpha_SR cross-checks on 1s-2s and 1s-2p with strict monotonic
//             decrease across the joint m -> 0, m * a_B -> inf tail (< 0.5% error, genuine min),
//             and all 3 negative controls (S = 0 gives -5/3, S = -1 gives -13/3, hard contact knot
//             breaks 1s-2s).
//   - BSK-G6: Lean 4.35.0 static audit (6 thm_bsk_* theorems, active Vibe.* imports, 0 forbidden),
//             zero-dep Cargo, 100% zero-PRNG Rust, zero -0.0 JSON, zero comment semicolons,
//             25-rule open-source/timeless hygiene scan across all 5 files, and wall/RSS budgets.
//
// TIER B (Zero-Dependency Pure-Rust Deterministic Engine):
//   - code/compute/physics/bare-substrate-kinematics-rust/src/main.rs
//
// TIER C (Honest Epistemic Boundary):
//   - Unmodified 0-link bare U remains strictly lineon-constrained via Z_2^{216} and does not
//     yield isotropic relativistic composite clocks without the W(F_4) cross-line mixer and
//     dynamical transverse gauge exchange (bare_u_zero_link_isotropic_clocks_proved === false).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bare-substrate-kinematics-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/BareSubstrateKinematicsAndIsotropy.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bare-substrate-kinematics-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/bare-substrate-kinematics-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='
const C_STAR_SQ = 0.5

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

type MomentCheckRowJson = {
  readonly dir: readonly [number, number, number]
  readonly m2: number
  readonly m4: number
  readonly m6: number
  readonly m6_closed: number
}

type MixerDispersionRowJson = {
  readonly m_cycle: number
  readonly k_mag: number
  readonly e_axis: number
  readonly e_face: number
  readonly e_body: number
  readonly e_dirac_ref: number
  readonly dir_spread_rel: number
  readonly dirac_abs_err: number
  readonly cubic_z3_dir_spread_rel: number
  readonly inertia_ratio: number
  readonly kurtosis_mix: number
  readonly kurtosis_bare: number
}

type PairQuarticRowJson = {
  readonly m: number
  readonly a_b: number
  readonly e0: number
  readonly binding_energy: number
  readonly a_pair: number
  readonly c_pair: number
  readonly m_kin: number
  readonly r_pair: number
  readonly rho_pair: number
  readonly rho_member: number
  readonly delta_rho_lattice: number
  readonly delta_rho_binding: number
  readonly residual_k0: number
}

type MassExtrapRowJson = {
  readonly m: number
  readonly rho_member: number
  readonly rho_ab_inf: number
  readonly slope_inv_ab2: number
  readonly diff_vs_member: number
}

type ContactKnotRowJson = {
  readonly m: number
  readonly a_b: number
  readonly binding_frac: number
  readonly rho_knot: number
  readonly rho_member: number
  readonly excess_over_member: number
}

type HuskDirCheckJson = {
  readonly label: string
  readonly gauge_modes: number
  readonly eps_over_k2: number
  readonly lambda_t0_over_k2: number
  readonly lambda_t1_over_k2: number
  readonly x_at_1e3: number
  readonly one_minus_x_over_k2_at_1e2: number
}

type HuskGridSRowJson = {
  readonly l_side: number
  readonly s_gauss_sigma2: number
  readonly s_1s_ab2: number
  readonly s_2s_ab2: number
  readonly s_2p_ab2: number
  readonly s_1s_ab8: number
  readonly s_2s_ab8: number
  readonly s_2p_ab8: number
}

type HuskAbSRowJson = {
  readonly a_b: number
  readonly s_1s_inf: number
  readonly s_2s_inf: number
  readonly s_2p_inf: number
  readonly one_minus_s1s_times_ab2: number
}

type ClockSweepRowJson = {
  readonly model: string
  readonly m: number
  readonly a_b: number
  readonly s_1s: number
  readonly s_2s: number
  readonly s_2p: number
  readonly e_1s: number
  readonly e_2s: number
  readonly e_2p: number
  readonly r_1s_static: number
  readonly r_2s_static: number
  readonly r_1s_darwin: number
  readonly r_2s_darwin: number
  readonly r_2p0_darwin: number
  readonly r_2p1_darwin: number
  readonly q_static_1s2s: number
  readonly ratio_static_1s2s: number
  readonly q_darwin_1s2s: number
  readonly ratio_darwin_1s2s: number
  readonly err_darwin_1s2s: number
  readonly q_darwin_1s2p0: number
  readonly ratio_darwin_1s2p0: number
  readonly err_darwin_1s2p0: number
  readonly q_darwin_1s2p1: number
  readonly ratio_darwin_1s2p1: number
  readonly err_darwin_1s2p1: number
  readonly ratio_darwin_1s2p_avg: number
  readonly err_darwin_1s2p_avg: number
}

type NegativeClockControlJson = {
  readonly label: string
  readonly m: number
  readonly a_b: number
  readonly s_used: number
  readonly q_1s2s: number
  readonly ratio_1s2s: number
  readonly err_1s2s: number
}

type RustArtifactJson = {
  readonly schema_version: number
  readonly suite: string
  readonly mode: string
  readonly wall_ms: number
  readonly deterministic_zero_prng: boolean
  readonly epistemic_boundaries: {
    readonly bare_u_zero_link_isotropic_clocks_proved: boolean
    readonly wf4_mixer_restores_o4_isotropy: boolean
    readonly mixer_192d_has_176_flat_orthogonal_bands: boolean
    readonly bound_pair_quartic_continuum_limit_one: boolean
    readonly darwin_exchange_cancels_static_q: boolean
    readonly s_2p_spherical_trace_exact_for_mz_averaged_multiplet_o1_ab2: boolean
  }
  readonly self_tests: {
    readonly all_passed: boolean
    readonly wf4_group_order: number
    readonly wf4_comm_qs_max_err: number
    readonly wf4_comm_qd_max_err: number
    readonly mixer_192_unitarity_err: number
    readonly mixer_192_subspace_leakage_err: number
    readonly mixer_192_cos_eigen_err: number
    readonly mixer_192_sin_eigen_err: number
    readonly l0_basis_ortho_err: number
    readonly l1_basis_ortho_err: number
    readonly hydrogen_1s_rel_err: number
    readonly hydrogen_2p_rel_err: number
    readonly max_eig_residual: number
    readonly d4_plaquette_count: number
  }
  readonly part_a_isotropy_and_mixer: {
    readonly moment_rows: readonly MomentCheckRowJson[]
    readonly octant_m6_max_err: number
    readonly sphere_mean_m6: number
    readonly cubic_m4_axis: number
    readonly cubic_m4_face: number
    readonly cubic_m4_body: number
    readonly cubic_taxicab_ratio: number
    readonly bare_inertia_ratio_m_small: number
    readonly bare_kurtosis: number
    readonly bare_massless_axis: number
    readonly bare_massless_face: number
    readonly bare_massless_body: number
    readonly bare_massless_spread_pct: number
    readonly bare_massless_max_angle_deg: number
    readonly bare_branch_rms_over_drift: number
    readonly bare_zero_weight_axis: number
    readonly bare_zero_weight_face: number
    readonly bare_zero_weight_body: number
    readonly mixer_16d_mean_drift_speed: number
    readonly mixer_16d_branch_rms_over_drift: number
    readonly mixer_16d_stationary_weight: number
    readonly mixer_192d_flat_band_count: number
    readonly mixer_192d_flat_band_fraction: number
    readonly mixer_192d_orth_flat_err: number
    readonly neg_theta0_u1_identity_err: number
    readonly neg_unmixed_lineon_kurtosis: number
    readonly neg_unmixed_lineon_inertia_ratio: number
    readonly neg_unmixed_lineon_branch_rms: number
    readonly mixer_rows: readonly MixerDispersionRowJson[]
  }
  readonly part_b_quartic_continuum: {
    readonly rho_continuum_inf: number
    readonly rho_m2_slope: number
    readonly rho_m2_slope_exact: number
    readonly rho_member_m0284: number
    readonly sweep_rows: readonly PairQuarticRowJson[]
    readonly mass_extrap_rows: readonly MassExtrapRowJson[]
    readonly contact_knot_controls: readonly ContactKnotRowJson[]
  }
  readonly part_c_moving_clock_darwin: {
    readonly best_dirac_1s2s_err: number
    readonly best_dirac_1s2p_err: number
    readonly best_d4_1s2s_err: number
    readonly best_d4_1s2p_err: number
    readonly husk_dir_checks: readonly HuskDirCheckJson[]
    readonly husk_grid_s_rows: readonly HuskGridSRowJson[]
    readonly husk_ab_s_rows: readonly HuskAbSRowJson[]
    readonly dirac_husk_sweep: readonly ClockSweepRowJson[]
    readonly d4_lattice_sweep: readonly ClockSweepRowJson[]
    readonly negative_controls: readonly NegativeClockControlJson[]
  }
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION: ${msg}`)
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
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title} -> ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      assert(next !== undefined && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(REPO_ROOT, next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: RustArtifactJson
  readonly raw: string
  readonly modeLabel: string
} {
  assert(
    existsSync(opts.rustJsonPath),
    `Rust artifact not found at ${opts.rustJsonPath}. Build and run bare-substrate-kinematics-rust first.`,
  )
  const st = statSync(opts.rustJsonPath)
  assert(st.isFile() && st.size > 100, `Invalid Rust artifact file at ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  if (parsed.mode === 'smoke') {
    assert(opts.allowSmoke, 'Smoke artifact rejected without --allow-smoke')
  } else {
    assert(parsed.mode === 'full', `Unexpected Rust artifact mode: ${String(parsed.mode)}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

function assertAllNumbersFinite(node: unknown, path: string): void {
  if (typeof node === 'number') {
    assert(Number.isFinite(node), `Non-finite number at ${path}: ${String(node)}`)
    return
  }
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      assertAllNumbersFinite(node[i], `${path}[${i}]`)
    }
    return
  }
  if (node !== null && typeof node === 'object') {
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      assertAllNumbersFinite(v, `${path}.${k}`)
    }
  }
}

// =================================================================================================
// INDEPENDENT FIRST-PRINCIPLES TS MATH HELPERS (ZERO PRNG)
// =================================================================================================

const POS_ROOTS_D4: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
]

function rootsD4All24(): readonly (readonly [number, number, number, number])[] {
  const out: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const r: [number, number, number, number] = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          out.push(r)
        }
      }
    }
  }
  return out
}

const ROOTS_24 = rootsD4All24()

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

function exactMoment12(
  p: readonly [number, number, number],
  power: number,
): { readonly num: bigint; readonly den: bigint } {
  const pp = BigInt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2])
  const half = BigInt(power / 2)
  const den = (pp * 2n) ** half
  let num = 0n
  for (const r of POS_ROOTS_D4) {
    const dot = BigInt(r[0] * p[0] + r[1] * p[1] + r[2] * p[2])
    num += dot ** BigInt(power)
  }
  const g = gcdBig(num, den)
  return { num: num / g, den: den / g }
}

function tsD4GSq(k: readonly [number, number, number, number]): number {
  let sx = 0
  let sy = 0
  let sz = 0
  let sw = 0
  for (const r of ROOTS_24) {
    const sn = Math.sin(r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3])
    sx += r[0] * sn
    sy += r[1] * sn
    sz += r[2] * sn
    sw += r[3] * sn
  }
  return (sx * sx + sy * sy + sz * sz + sw * sw) / 1152
}

function tsDiracMixerEnergy(k: readonly [number, number, number, number], mCycle: number): number {
  const g2 = tsD4GSq(k)
  const sh = Math.sin(0.5 * mCycle)
  const ch = Math.cos(0.5 * mCycle)
  const arg = Math.sqrt(Math.max(0, Math.min(1, sh * sh + ch * ch * g2)))
  return 2 * Math.asin(arg)
}

// Column-normalized Householder QR least squares matching Rust engine
function tsLeastSquares(rows: readonly (readonly number[])[], ys: readonly number[]): number[] {
  const n = rows.length
  assert(n > 0 && n === ys.length, 'Mismatched TS least-squares dimensions')
  const m = rows[0]!.length
  assert(m > 0 && n >= m, 'Underdetermined TS least-squares system')

  const scale = new Array<number>(m).fill(0)
  for (let j = 0; j < m; j++) {
    let s = 0
    for (let i = 0; i < n; i++) {
      const val = rows[i]![j]!
      s += val * val
    }
    scale[j] = Math.sqrt(s)
    assert(scale[j]! > 1e-300, 'Zero column in TS least squares')
  }

  const rMat = rows.map((row) => Array.from({ length: m }, (_, j) => row[j]! / scale[j]!))
  const qty = [...ys]

  for (let k = 0; k < m; k++) {
    let normSq = 0
    for (let i = k; i < n; i++) {
      const val = rMat[i]![k]!
      normSq += val * val
    }
    const norm = Math.sqrt(normSq)
    assert(norm > 1e-14, 'Rank-deficient TS least-squares system')
    const alpha = rMat[k]![k]! >= 0 ? -norm : norm
    const v = new Array<number>(n - k).fill(0)
    v[0] = rMat[k]![k]! - alpha
    for (let i = k + 1; i < n; i++) {
      v[i - k] = rMat[i]![k]!
    }
    let vSq = 0
    for (const vi of v) {
      vSq += vi * vi
    }
    if (vSq <= 1e-300) {
      continue
    }
    for (let j = k; j < m; j++) {
      let dot = 0
      for (let i = k; i < n; i++) {
        dot += v[i - k]! * rMat[i]![j]!
      }
      const factor = (2 * dot) / vSq
      for (let i = k; i < n; i++) {
        rMat[i]![j] = rMat[i]![j]! - factor * v[i - k]!
      }
    }
    let dotY = 0
    for (let i = k; i < n; i++) {
      dotY += v[i - k]! * qty[i]!
    }
    const factorY = (2 * dotY) / vSq
    for (let i = k; i < n; i++) {
      qty[i] = qty[i]! - factorY * v[i - k]!
    }
  }

  const sol = new Array<number>(m).fill(0)
  for (let i = m - 1; i >= 0; i--) {
    let s = qty[i]!
    for (let j = i + 1; j < m; j++) {
      s -= rMat[i]![j]! * sol[j]!
    }
    assert(Math.abs(rMat[i]![i]!) > 1e-14, 'Singular R diagonal in TS least squares')
    sol[i] = s / rMat[i]![i]!
  }
  for (let j = 0; j < m; j++) {
    sol[j] = sol[j]! / scale[j]!
  }
  return sol
}

// Compact cyclic Jacobi for 18x18 real symmetric matrices (independent TS husk curl-curl audit)
function tsSymJacobi(matIn: readonly number[], n: number): { values: number[]; vecs: number[] } {
  const a = [...matIn]
  const v = new Array<number>(n * n).fill(0)
  for (let i = 0; i < n; i++) {
    v[i * n + i] = 1
  }
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        maxOff = Math.max(maxOff, Math.abs(a[p * n + q]!))
      }
    }
    if (maxOff < 1e-14) {
      break
    }
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-16) {
          continue
        }
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) {
            continue
          }
          const arp = a[r * n + p]!
          const arq = a[r * n + q]!
          const nrp = c * arp - s * arq
          const nrq = s * arp + c * arq
          a[r * n + p] = nrp
          a[p * n + r] = nrp
          a[r * n + q] = nrq
          a[q * n + r] = nrq
        }
        for (let r = 0; r < n; r++) {
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const values = order.map((i) => a[i * n + i]!)
  const vecs = new Array<number>(n * n).fill(0)
  for (let colNew = 0; colNew < n; colNew++) {
    const colOld = order[colNew]!
    for (let row = 0; row < n; row++) {
      vecs[row * n + colNew] = v[row * n + colOld]!
    }
  }
  return { values, vecs }
}

const HUSK_VECTORS: readonly (readonly [number, number, number])[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [1, 1, 0],
  [1, -1, 0],
  [1, 0, 1],
  [1, 0, -1],
  [0, 1, 1],
  [0, 1, -1],
]
const HUSK_WEIGHTS: readonly number[] = [2, 2, 2, 1, 1, 1, 1, 1, 1]

type TsPlaqEdge = { readonly dir: number; readonly sign: number; readonly mid: readonly number[] }

function buildTsHuskModel(): {
  readonly plaquettes: readonly (readonly TsPlaqEdge[])[]
  readonly shadow: readonly number[]
  readonly currentVecs: readonly (readonly number[])[]
} {
  const find24 = (v: readonly number[]): number =>
    ROOTS_24.findIndex((r) => r[0] === v[0] && r[1] === v[1] && r[2] === v[2] && r[3] === v[3])
  const opp = ROOTS_24.map((r) => find24([-r[0], -r[1], -r[2], -r[3]]))
  const dirOf: number[] = []
  const oriOf: number[] = []
  for (const r of ROOTS_24) {
    const posIdx = POS_ROOTS_D4.findIndex(
      (p) => p[0] === r[0] && p[1] === r[1] && p[2] === r[2] && p[3] === r[3],
    )
    if (posIdx >= 0) {
      dirOf.push(posIdx)
      oriOf.push(1)
    } else {
      const negIdx = POS_ROOTS_D4.findIndex(
        (p) => p[0] === -r[0] && p[1] === -r[1] && p[2] === -r[2] && p[3] === -r[3],
      )
      assert(negIdx >= 0, 'Root missing from POS_ROOTS_D4')
      dirOf.push(negIdx)
      oriOf.push(-1)
    }
  }
  const plaquettes: TsPlaqEdge[][] = []
  for (let a = 0; a < 24; a++) {
    const ra = ROOTS_24[a]!
    for (let b = 0; b < 24; b++) {
      const rb = ROOTS_24[b]!
      const c = find24([-ra[0] - rb[0], -ra[1] - rb[1], -ra[2] - rb[2], -ra[3] - rb[3]])
      if (c < 0) {
        continue
      }
      if (a >= Math.min(b, c, opp[a]!, opp[b]!, opp[c]!)) {
        continue
      }
      const rc = ROOTS_24[c]!
      plaquettes.push([
        { dir: dirOf[a]!, sign: oriOf[a]!, mid: ra.map((x) => 0.5 * x) },
        { dir: dirOf[b]!, sign: oriOf[b]!, mid: ra.map((x, i) => x + 0.5 * rb[i]!) },
        {
          dir: dirOf[c]!,
          sign: oriOf[c]!,
          mid: ra.map((x, i) => x + rb[i]! + 0.5 * rc[i]!),
        },
      ])
    }
  }
  assert(plaquettes.length === 32, `Expected 32 D_4 plaquettes, got ${plaquettes.length}`)
  const shadow = POS_ROOTS_D4.map((r) => {
    const idx = HUSK_VECTORS.findIndex((u) => u[0] === r[0] && u[1] === r[1] && u[2] === r[2])
    assert(idx >= 0, 'Missing husk shadow')
    return idx
  })
  const currentVecs = [0, 1, 2].map((i) =>
    HUSK_VECTORS.map((u, h) => (Math.sqrt(HUSK_WEIGHTS[h]!) * u[i]!) / 6),
  )
  return { plaquettes, shadow, currentVecs }
}

function tsHuskDarwinX(
  model: ReturnType<typeof buildTsHuskModel>,
  k: readonly [number, number, number],
): { readonly x: number; readonly eps: number; readonly gauge: number; readonly t0: number; readonly t1: number } {
  const mRe = new Float64Array(144)
  const mIm = new Float64Array(144)
  for (const pl of model.plaquettes) {
    const cRe = new Float64Array(12)
    const cIm = new Float64Array(12)
    for (const edge of pl) {
      const phi = edge.mid[0]! * k[0] + edge.mid[1]! * k[1] + edge.mid[2]! * k[2]
      cRe[edge.dir] = cRe[edge.dir]! + edge.sign * Math.cos(phi)
      cIm[edge.dir] = cIm[edge.dir]! + edge.sign * Math.sin(phi)
    }
    for (let b = 0; b < 12; b++) {
      for (let a = 0; a < 12; a++) {
        mRe[b * 12 + a] = mRe[b * 12 + a]! + cRe[b]! * cRe[a]! + cIm[b]! * cIm[a]!
        mIm[b * 12 + a] = mIm[b * 12 + a]! + cRe[b]! * cIm[a]! - cIm[b]! * cRe[a]!
      }
    }
  }
  const hRe = new Float64Array(81)
  const hIm = new Float64Array(81)
  for (let a = 0; a < 12; a++) {
    const ia = model.shadow[a]!
    for (let b = 0; b < 12; b++) {
      const ib = model.shadow[b]!
      hRe[ia * 9 + ib] = hRe[ia * 9 + ib]! + mRe[a * 12 + b]!
      hIm[ia * 9 + ib] = hIm[ia * 9 + ib]! + mIm[a * 12 + b]!
    }
  }
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const s = 1 / Math.sqrt(HUSK_WEIGHTS[i]! * HUSK_WEIGHTS[j]!)
      hRe[i * 9 + j] = hRe[i * 9 + j]! * s
      hIm[i * 9 + j] = hIm[i * 9 + j]! * s
    }
  }
  const mat18 = new Array<number>(18 * 18).fill(0)
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const a = hRe[i * 9 + j]!
      const b = hIm[i * 9 + j]!
      mat18[i * 18 + j] = a
      mat18[(i + 9) * 18 + (j + 9)] = a
      mat18[i * 18 + (j + 9)] = -b
      mat18[(i + 9) * 18 + j] = b
    }
  }
  const { values, vecs } = tsSymJacobi(mat18, 18)
  const top = Math.max(...values.map((v) => Math.abs(v)))
  const tol = 1e-12 * top
  let gauge18 = 0
  let quad = 0
  for (let col = 0; col < 18; col++) {
    const val = values[col]!
    if (Math.abs(val) <= tol) {
      gauge18++
      continue
    }
    for (const bVec of model.currentVecs) {
      let dot = 0
      for (let h = 0; h < 9; h++) {
        dot += vecs[h * 18 + col]! * bVec[h]!
      }
      quad += (dot * dot) / val
    }
  }
  let eps = 0
  for (let h = 0; h < 9; h++) {
    const u = HUSK_VECTORS[h]!
    const sh = Math.sin(0.5 * (u[0] * k[0] + u[1] * k[1] + u[2] * k[2]))
    eps += HUSK_WEIGHTS[h]! * 4 * sh * sh
  }
  return {
    x: (quad / 3) * eps,
    eps,
    gauge: Math.floor(gauge18 / 2),
    t0: values[gauge18] ?? 0,
    t1: values[gauge18 + 2] ?? 0,
  }
}

// 16-point Gauss-Legendre quadrature on [-1, 1] for independent TS radial Bessel spot-check
const TS_GL16_X: readonly number[] = [
  -0.9894009349916499, -0.9445750230732326, -0.8656312023878318, -0.755404408355003,
  -0.6178762444026438, -0.4580167776572274, -0.2816035507792589, -0.09501250983763744,
  0.09501250983763744, 0.2816035507792589, 0.4580167776572274, 0.6178762444026438,
  0.755404408355003, 0.8656312023878318, 0.9445750230732326, 0.9894009349916499,
]
const TS_GL16_W: readonly number[] = [
  0.027152459411754095, 0.06225352393864789, 0.09515851168249278, 0.12462897125553387,
  0.14959598881657673, 0.16915651939500254, 0.18260341504492359, 0.1894506104550685,
  0.1894506104550685, 0.18260341504492359, 0.16915651939500254, 0.14959598881657673,
  0.12462897125553387, 0.09515851168249278, 0.06225352393864789, 0.027152459411754095,
]

// Independent TS Householder tridiagonalization + implicit QL symmetric eigensolver
function tsSymEigenVals(matIn: Float64Array, n: number): number[] {
  const a = Float64Array.from(matIn)
  const d = new Float64Array(n)
  const e = new Float64Array(n)
  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1
    let h = 0
    let scale = 0
    if (l > 0) {
      for (let k = 0; k <= l; k++) {
        scale += Math.abs(a[i * n + k]!)
      }
      if (scale === 0) {
        e[i] = a[i * n + l]!
      } else {
        for (let k = 0; k <= l; k++) {
          const val = a[i * n + k]! / scale
          a[i * n + k] = val
          h += val * val
        }
        const f = a[i * n + l]!
        const g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h)
        e[i] = scale * g
        h -= f * g
        a[i * n + l] = f - g
        let fAcc = 0
        for (let j = 0; j <= l; j++) {
          let gAcc = 0
          for (let k = 0; k <= j; k++) {
            gAcc += a[j * n + k]! * a[i * n + k]!
          }
          for (let k = j + 1; k <= l; k++) {
            gAcc += a[k * n + j]! * a[i * n + k]!
          }
          e[j] = gAcc / h
          fAcc += e[j]! * a[i * n + j]!
        }
        const hh = fAcc / (h + h)
        for (let j = 0; j <= l; j++) {
          const fj = a[i * n + j]!
          const gj = e[j]! - hh * fj
          e[j] = gj
          for (let k = 0; k <= j; k++) {
            a[j * n + k] = a[j * n + k]! - (fj * e[k]! + gj * a[i * n + k]!)
          }
        }
      }
    } else {
      e[i] = a[i * n + l]!
    }
  }
  for (let i = 0; i < n; i++) {
    d[i] = a[i * n + i]!
  }
  for (let i = 1; i < n; i++) {
    e[i - 1] = e[i]!
  }
  e[n - 1] = 0
  for (let l = 0; l < n; l++) {
    for (let iter = 0; iter < 120; iter++) {
      let m = l
      while (
        m + 1 < n &&
        Math.abs(e[m]!) > 1e-15 * Math.max(1e-300, Math.abs(d[m]!) + Math.abs(d[m + 1]!))
      ) {
        m++
      }
      if (m === l) {
        break
      }
      let g = (d[l + 1]! - d[l]!) / (2 * e[l]!)
      let r = Math.hypot(g, 1)
      g = d[m]! - d[l]! + e[l]! / (g + (g >= 0 ? r : -r))
      let s = 1
      let c = 1
      let p = 0
      let broke = false
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i]!
        const b = c * e[i]!
        r = Math.hypot(f, g)
        e[i + 1] = r
        if (r === 0) {
          d[i + 1] = d[i + 1]! - p
          e[m] = 0
          broke = true
          break
        }
        s = f / r
        c = g / r
        g = d[i + 1]! - p
        r = (d[i]! - g) * s + 2 * c * b
        p = s * r
        d[i + 1] = g + p
        g = c * r - b
      }
      if (broke) {
        continue
      }
      d[l] = d[l]! - p
      e[l] = g
      e[m] = 0
    }
  }
  return Array.from(d).sort((x, y) => x - y)
}

function tsKineticL0D4(m: number, kCm: number, q: number): number {
  const mCyc = 2 * m
  const halfK = 0.5 * kCm
  let sum = 0
  for (let i = 0; i < 16; i++) {
    const u = TS_GL16_X[i]!
    const w = TS_GL16_W[i]!
    const qp = q * Math.sqrt(Math.max(0, 1 - u * u))
    const ep = tsDiracMixerEnergy([halfK + q * u, qp, 0, 0], mCyc)
    const em = tsDiracMixerEnergy([halfK - q * u, -qp, 0, 0], mCyc)
    sum += 0.5 * w * (ep + em)
  }
  return sum
}

// Fast independent TS l = 0 radial Bessel Hamiltonian eigensolve spot-check (n_r = 56, ~4 ms)
function tsSolveL0RadialSpotCheck(
  m: number,
  aB: number,
  nR: number,
  mQ: number,
): { readonly e0: number; readonly aPair: number; readonly cPair: number; readonly rhoPair: number } {
  const aMem = 1 / (8 * Math.tan(m))
  const alphaC = (4 * aMem) / aB
  const rBox = 16 * aB
  const dr = rBox / mQ
  const scale = Math.sqrt(2 / rBox)
  const ks = Array.from({ length: nR }, (_, idx) => ((idx + 1) * Math.PI) / rBox)
  const bMat = new Float64Array(nR * mQ)
  const vVals = new Float64Array(mQ)
  for (let j = 0; j < mQ; j++) {
    const r = (j + 0.5) * dr
    vVals[j] = -alphaC / Math.sqrt(r * r + 0.25 * 0.25)
    for (let n = 0; n < nR; n++) {
      bMat[n * mQ + j] = scale * Math.sqrt(dr) * Math.sin(ks[n]! * r)
    }
  }
  const vMat = new Float64Array(nR * nR)
  for (let a = 0; a < nR; a++) {
    for (let b = 0; b <= a; b++) {
      let s = 0
      for (let j = 0; j < mQ; j++) {
        s += bMat[a * mQ + j]! * vVals[j]! * bMat[b * mQ + j]!
      }
      vMat[a * nR + b] = s
      vMat[b * nR + a] = s
    }
  }
  const solveGround = (kCm: number): number => {
    const hMat = Float64Array.from(vMat)
    for (let i = 0; i < nR; i++) {
      hMat[i * nR + i] = hMat[i * nR + i]! + tsKineticL0D4(m, kCm, ks[i]!)
    }
    return tsSymEigenVals(hMat, nR)[0]!
  }
  const e0 = solveGround(0)
  const dk = 0.02 * m
  const rows: number[][] = []
  const ys: number[] = []
  for (const kv of [dk, 2 * dk, 3 * dk, 4 * dk]) {
    const ek = solveGround(kv)
    const k2 = kv * kv
    rows.push([1, k2, k2 * k2])
    ys.push((ek - e0) / k2)
  }
  const coeffs = tsLeastSquares(rows, ys)
  const aPair = coeffs[0]!
  const cPair = coeffs[1]!
  const rhoPair = (-2 * e0 * cPair) / (aPair * aPair)
  return { e0, aPair, cPair, rhoPair }
}

// =================================================================================================
// COMMENT / LEAN STATIC PARSING HELPERS
// =================================================================================================

function stripLeanComments(src: string): { readonly codeOnly: string; readonly commentsOnly: string } {
  let codeOnly = ''
  let commentsOnly = ''
  let i = 0
  let depth = 0
  while (i < src.length) {
    if (depth === 0 && src[i] === '/' && src[i + 1] === '-') {
      depth = 1
      commentsOnly += '/-'
      i += 2
      continue
    }
    if (depth > 0) {
      if (src[i] === '/' && src[i + 1] === '-') {
        depth++
        commentsOnly += '/-'
        i += 2
      } else if (src[i] === '-' && src[i + 1] === '/') {
        depth--
        commentsOnly += '-/'
        i += 2
      } else {
        commentsOnly += src[i]!
        i++
      }
      continue
    }
    if (src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') {
        commentsOnly += src[i]!
        i++
      }
      if (i < src.length) {
        commentsOnly += '\n'
        codeOnly += '\n'
        i++
      }
      continue
    }
    codeOnly += src[i]!
    i++
  }
  return { codeOnly, commentsOnly }
}

function extractLineAndBlockComments(src: string): string {
  let comments = ''
  let i = 0
  let inStr: string | null = null
  while (i < src.length) {
    const ch = src[i]!
    const nxt = src[i + 1] ?? ''
    if (inStr !== null) {
      if (ch === '\\') {
        i += 2
        continue
      }
      if (ch === inStr) {
        inStr = null
      }
      i++
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inStr = ch
      i++
      continue
    }
    if (ch === '/' && nxt === '/') {
      while (i < src.length && src[i] !== '\n') {
        comments += src[i]!
        i++
      }
      comments += '\n'
      i++
      continue
    }
    if (ch === '/' && nxt === '*') {
      i += 2
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) {
        comments += src[i]!
        i++
      }
      i += 2
      comments += '\n'
      continue
    }
    i++
  }
  return comments
}

// =================================================================================================
// GATES BSK-G1 .. BSK-G6
// =================================================================================================

function gate1SchemaSelfTestsAndBoundaries(data: RustArtifactJson): void {
  const t0 = performance.now()
  assert(data.schema_version === 1, `Expected schema_version=1, got ${String(data.schema_version)}`)
  assert(
    data.suite === 'bare-substrate-kinematics',
    `Expected suite=bare-substrate-kinematics, got ${String(data.suite)}`,
  )
  assert(data.deterministic_zero_prng === true, 'deterministic_zero_prng must be true')
  assertAllNumbersFinite(data, 'root')

  const eb = data.epistemic_boundaries
  assert(
    eb.bare_u_zero_link_isotropic_clocks_proved === false,
    'Honest epistemic flag bare_u_zero_link_isotropic_clocks_proved must remain false',
  )
  assert(eb.wf4_mixer_restores_o4_isotropy === true, 'wf4_mixer_restores_o4_isotropy must be true')
  assert(
    eb.mixer_192d_has_176_flat_orthogonal_bands === true,
    'mixer_192d_has_176_flat_orthogonal_bands must be explicitly disclosed as true',
  )
  assert(
    eb.bound_pair_quartic_continuum_limit_one === true,
    'bound_pair_quartic_continuum_limit_one must be true',
  )
  assert(eb.darwin_exchange_cancels_static_q === true, 'darwin_exchange_cancels_static_q must be true')
  assert(
    eb.s_2p_spherical_trace_exact_for_mz_averaged_multiplet_o1_ab2 === true,
    's_2p_spherical_trace_exact_for_mz_averaged_multiplet_o1_ab2 must be explicitly disclosed as true',
  )

  const st = data.self_tests
  assert(st.all_passed === true, 'Rust self_tests.all_passed must be true')
  assert(st.wf4_group_order === 1152, `Expected |W(F_4)|=1152, got ${st.wf4_group_order}`)
  assert(st.wf4_comm_qs_max_err < 1e-13, `Q_S commutation err too high: ${st.wf4_comm_qs_max_err}`)
  assert(st.wf4_comm_qd_max_err < 1e-13, `Q_D commutation err too high: ${st.wf4_comm_qd_max_err}`)
  assert(st.mixer_192_unitarity_err < 1e-13, `192x192 unitarity err: ${st.mixer_192_unitarity_err}`)
  assert(
    st.mixer_192_subspace_leakage_err < 1e-13,
    `16D subspace leakage err: ${st.mixer_192_subspace_leakage_err}`,
  )
  assert(st.mixer_192_cos_eigen_err < 1e-12, `16D cos eigen err: ${st.mixer_192_cos_eigen_err}`)
  assert(st.mixer_192_sin_eigen_err < 1e-12, `16D sin eigen err: ${st.mixer_192_sin_eigen_err}`)
  assert(st.l0_basis_ortho_err < 1e-12, `l=0 basis ortho err: ${st.l0_basis_ortho_err}`)
  assert(st.l1_basis_ortho_err < 1e-11, `l=1 basis ortho err: ${st.l1_basis_ortho_err}`)
  assert(st.hydrogen_1s_rel_err < 1e-4, `Hydrogen 1s calibration err: ${st.hydrogen_1s_rel_err}`)
  assert(st.hydrogen_2p_rel_err < 1e-4, `Hydrogen 2p calibration err: ${st.hydrogen_2p_rel_err}`)
  assert(st.max_eig_residual < 1e-11, `Max eigensolver residual: ${st.max_eig_residual}`)
  assert(st.d4_plaquette_count === 32, `Expected 32 D_4 plaquettes, got ${st.d4_plaquette_count}`)

  recordGate(
    'BSK-G1',
    'Tier A',
    'Schema, Finite-Number Audit, Self-Tests & Honest Epistemic Boundaries',
    true,
    `|W(F_4)|=1152, 192x192 unitarity ${st.mixer_192_unitarity_err.toExponential(1)}, eig residual ${st.max_eig_residual.toExponential(1)}, 32 plaquettes, honest boundary=false`,
    t0,
  )
}

function gate2TwelveLineDesignAndObstructions(data: RustArtifactJson): void {
  const t0 = performance.now()
  const pa = data.part_a_isotropy_and_mixer
  assert(pa.moment_rows.length === 6, `Expected 6 integer moment rows, got ${pa.moment_rows.length}`)

  let maxMomentDiff = 0
  for (const row of pa.moment_rows) {
    const m2Exact = exactMoment12(row.dir, 2)
    const m4Exact = exactMoment12(row.dir, 4)
    const m6Exact = exactMoment12(row.dir, 6)
    assert(m2Exact.num === 3n && m2Exact.den === 1n, `Exact M_2 != 3 on ${row.dir.join(',')}`)
    assert(m4Exact.num === 3n && m4Exact.den === 2n, `Exact M_4 != 3/2 on ${row.dir.join(',')}`)
    const m6Val = Number(m6Exact.num) / Number(m6Exact.den)
    maxMomentDiff = Math.max(
      maxMomentDiff,
      Math.abs(row.m2 - 3),
      Math.abs(row.m4 - 1.5),
      Math.abs(row.m6 - m6Val),
      Math.abs(row.m6_closed - m6Val),
    )
  }
  assert(maxMomentDiff < 1e-11, `TS BigInt vs Rust moment mismatch: ${maxMomentDiff}`)
  assert(Math.abs(pa.moment_rows[0]!.m6 - 0.75) < 1e-12, 'Axis M_6 must be 3/4')
  assert(Math.abs(pa.moment_rows[1]!.m6 - 1.125) < 1e-12, 'Face M_6 must be 9/8')
  assert(Math.abs(pa.moment_rows[2]!.m6 - 11 / 12) < 1e-12, 'Body M_6 must be 11/12')
  assert(pa.octant_m6_max_err < 1e-13, `Octant M_6 closed-form err: ${pa.octant_m6_max_err}`)
  assert(
    Math.abs(pa.sphere_mean_m6 - 27 / 28) < 1e-9,
    `Sphere mean M_6 mismatch: ${pa.sphere_mean_m6} vs ${27 / 28}`,
  )

  // Cubic Z^3 negative control (anisotropic at order 4)
  assert(Math.abs(pa.cubic_m4_axis - 1) < 1e-12, 'Cubic axis M_4 != 1')
  assert(Math.abs(pa.cubic_m4_face - 0.5) < 1e-12, 'Cubic face M_4 != 1/2')
  assert(Math.abs(pa.cubic_m4_body - 1 / 3) < 1e-12, 'Cubic body M_4 != 1/3')
  assert(
    Math.abs(pa.cubic_taxicab_ratio - 1 / Math.sqrt(3)) < 1e-12,
    'Cubic taxicab ratio != 1/sqrt(3)',
  )

  // Bare 12-line obstructions
  assert(
    Math.abs(pa.bare_inertia_ratio_m_small - 4) < 1e-4,
    `Bare 3D inertia ratio != 4: ${pa.bare_inertia_ratio_m_small}`,
  )
  assert(Math.abs(pa.bare_kurtosis - 2) < 1e-12, `Bare kurtosis != 2: ${pa.bare_kurtosis}`)
  assert(
    Math.abs(pa.bare_massless_axis - 1 / (2 * Math.SQRT2)) < 1e-12,
    'Bare massless axis speed mismatch',
  )
  assert(Math.abs(pa.bare_massless_face - 5 / 12) < 1e-12, 'Bare massless face speed mismatch')
  assert(
    Math.abs(pa.bare_massless_body - 1 / Math.sqrt(6)) < 1e-12,
    'Bare massless body speed mismatch',
  )
  assert(pa.bare_massless_spread_pct > 17.5, `Bare massless spread too small: ${pa.bare_massless_spread_pct}`)
  assert(
    pa.bare_massless_max_angle_deg > 34 && pa.bare_massless_max_angle_deg < 37,
    `Bare massless max angle unexpected: ${pa.bare_massless_max_angle_deg}`,
  )
  assert(
    Math.abs(pa.bare_branch_rms_over_drift - Math.sqrt(3)) < 1e-6,
    `Bare branch rms/drift != sqrt(3): ${pa.bare_branch_rms_over_drift}`,
  )
  assert(Math.abs(pa.bare_zero_weight_axis - 0.5) < 1e-12, 'Axis zero weight != 1/2')
  assert(Math.abs(pa.bare_zero_weight_face - 0.25) < 1e-12, 'Face zero weight != 1/4')
  assert(Math.abs(pa.bare_zero_weight_body - 0.25) < 1e-12, 'Body zero weight != 1/4')

  recordGate(
    'BSK-G2',
    'Tier A',
    'Independent TS BigInt 12-Line 5-Design Moments & Bare-Lineon Obstructions',
    true,
    `M_2=3, M_4=3/2, M_6=3/4|9/8|11/12 (diff ${maxMomentDiff.toExponential(1)}), inertia=4.000, kurtosis=2.000, rms/drift=sqrt(3), massless angle ${pa.bare_massless_max_angle_deg.toFixed(2)} deg`,
    t0,
  )
}

function gate3Wf4MixerAndIsotropy(data: RustArtifactJson): void {
  const t0 = performance.now()
  const pa = data.part_a_isotropy_and_mixer
  assert(pa.mixer_rows.length >= 15, `Expected >= 15 mixer rows, got ${pa.mixer_rows.length}`)

  // Cross-check U_16(k) finite-difference group velocity against independent TS central difference
  const dkFd = 1e-4
  const tsDriftSpeed =
    (tsDiracMixerEnergy([0.1 + dkFd, 0, 0, 0], 0.1) - tsDiracMixerEnergy([0.1 - dkFd, 0, 0, 0], 0.1)) /
    (2 * dkFd)
  assert(
    Math.abs(pa.mixer_16d_mean_drift_speed - tsDriftSpeed) < 1e-8,
    `16D U_16(k) drift speed mismatch: ${pa.mixer_16d_mean_drift_speed} vs ${tsDriftSpeed}`,
  )
  assert(
    pa.mixer_16d_branch_rms_over_drift < 1e-8,
    `16D Dirac subspace branch splitting too large: ${pa.mixer_16d_branch_rms_over_drift}`,
  )
  assert(
    pa.mixer_16d_stationary_weight === 0,
    `16D Dirac subspace must have 0 stationary bands, got ${pa.mixer_16d_stationary_weight}`,
  )
  // Explicitly verify the 176 flat stationary orthogonal bands on the full 192D Hilbert space
  assert(
    pa.mixer_192d_flat_band_count === 176,
    `Expected 176 flat orthogonal bands on 192D U_cyc, got ${pa.mixer_192d_flat_band_count}`,
  )
  assert(
    Math.abs(pa.mixer_192d_flat_band_fraction - 176 / 192) < 1e-12,
    `Expected flat band fraction 176/192, got ${pa.mixer_192d_flat_band_fraction}`,
  )
  assert(
    pa.mixer_192d_orth_flat_err < 1e-12,
    `176D orthogonal complement flat-band err too high: ${pa.mixer_192d_orth_flat_err}`,
  )

  const s2 = Math.SQRT1_2
  const s3 = 1 / Math.sqrt(3)
  let maxEnergyDiff = 0
  let maxKurtDiff = 0
  for (const row of pa.mixer_rows) {
    const sc = row.k_mag * s2
    const tsEa = tsDiracMixerEnergy([sc, 0, 0, 0], row.m_cycle)
    const tsEf = tsDiracMixerEnergy([sc * s2, sc * s2, 0, 0], row.m_cycle)
    const tsEb = tsDiracMixerEnergy([sc * s3, sc * s3, sc * s3, 0], row.m_cycle)
    const tsRef = Math.sqrt(row.m_cycle * row.m_cycle + 0.25 * row.k_mag * row.k_mag)
    const tsInertia = Math.tan(row.m_cycle / 2) / (row.m_cycle / 2)
    const tsKurt =
      row.m_cycle * (Math.cos(row.m_cycle) / Math.sin(row.m_cycle)) +
      (16 / 3) * row.m_cycle * Math.tan(row.m_cycle / 2)
    maxEnergyDiff = Math.max(
      maxEnergyDiff,
      Math.abs(row.e_axis - tsEa),
      Math.abs(row.e_face - tsEf),
      Math.abs(row.e_body - tsEb),
      Math.abs(row.e_dirac_ref - tsRef),
      Math.abs(row.inertia_ratio - tsInertia),
    )
    maxKurtDiff = Math.max(maxKurtDiff, Math.abs(row.kurtosis_mix - tsKurt))
  }
  assert(maxEnergyDiff < 1e-11, `TS vs Rust mixer dispersion mismatch: ${maxEnergyDiff}`)
  assert(maxKurtDiff < 1e-11, `TS vs Rust mixer kurtosis mismatch: ${maxKurtDiff}`)

  const probe = pa.mixer_rows.find(
    (r) => Math.abs(r.m_cycle - 0.01) < 1e-9 && Math.abs(r.k_mag - 0.1) < 1e-9,
  )
  assert(probe !== undefined, 'Missing M=0.01 k=0.10 mixer row')
  assert(probe.dir_spread_rel < 1e-6, `D_4 mixer O(k^6) spread too large: ${probe.dir_spread_rel}`)
  assert(probe.dirac_abs_err < 1e-4, `D_4 mixer Dirac match err >= 1e-4: ${probe.dirac_abs_err}`)
  assert(Math.abs(probe.inertia_ratio - 1) < 1e-4, `Mixer inertia ratio != 1: ${probe.inertia_ratio}`)
  assert(Math.abs(probe.kurtosis_mix - 1) < 5e-4, `Mixer kurtosis != 1: ${probe.kurtosis_mix}`)
  assert(
    probe.cubic_z3_dir_spread_rel > 100 * probe.dir_spread_rel,
    `Cubic Z^3 control must be >100x more anisotropic than D_4 mixer`,
  )
  // Real theta = 0 (u = 1) control on U_cyc gives complete localization U_cyc = I_192
  assert(
    pa.neg_theta0_u1_identity_err < 1e-13,
    `theta=0 (u=1) control must yield U_cyc = I_192, got err=${pa.neg_theta0_u1_identity_err}`,
  )
  // Separate unmixed 12-line fine-coin lineon baseline
  assert(
    Math.abs(pa.neg_unmixed_lineon_kurtosis - 2) < 1e-12,
    'Unmixed lineon negative control kurtosis != 2',
  )
  assert(
    Math.abs(pa.neg_unmixed_lineon_inertia_ratio - 4) < 1e-4,
    'Unmixed lineon negative control inertia != 4',
  )
  assert(
    Math.abs(pa.neg_unmixed_lineon_branch_rms - Math.sqrt(3)) < 1e-6,
    'Unmixed lineon negative control branch rms != sqrt(3)',
  )

  recordGate(
    'BSK-G3',
    'Tier A',
    'Independent TS W(F_4) Mixer Bloch Isotropy, 16D Velocities, 176 Flat Bands & Controls',
    true,
    `disp diff ${maxEnergyDiff.toExponential(1)}, 16D rms/drift=${pa.mixer_16d_branch_rms_over_drift.toExponential(1)} (176/192 flat orth bands), theta=0->I_192 err=${pa.neg_theta0_u1_identity_err.toExponential(1)}, O(k^6) ${probe.dir_spread_rel.toExponential(2)} vs Z^3 ${probe.cubic_z3_dir_spread_rel.toExponential(2)}, kurtosis 2.000 -> ${probe.kurtosis_mix.toFixed(5)}`,
    t0,
  )
}

function gate4BoundPairQuarticContinuum(data: RustArtifactJson): void {
  const t0 = performance.now()
  const pb = data.part_b_quartic_continuum
  assert(pb.sweep_rows.length === 25, `Expected 25 (m, a_B) sweep rows, got ${pb.sweep_rows.length}`)
  assert(pb.mass_extrap_rows.length === 5, `Expected 5 mass extrap rows, got ${pb.mass_extrap_rows.length}`)
  assert(
    pb.contact_knot_controls.length >= 4,
    `Expected >= 4 contact-knot controls, got ${pb.contact_knot_controls.length}`,
  )

  let maxFormulaDiff = 0
  for (const row of pb.sweep_rows) {
    const mCyc = 2 * row.m
    const tsRhoMem = mCyc * (Math.cos(mCyc) / Math.sin(mCyc)) + (16 / 3) * mCyc * Math.tan(row.m)
    const tsMkin = C_STAR_SQ / (2 * row.a_pair)
    const tsRpair = tsMkin / row.e0
    const tsRhoPair = (-2 * row.e0 * row.c_pair) / (row.a_pair * row.a_pair)
    maxFormulaDiff = Math.max(
      maxFormulaDiff,
      Math.abs(row.rho_member - tsRhoMem),
      Math.abs(row.m_kin - tsMkin),
      Math.abs(row.r_pair - tsRpair),
      Math.abs(row.rho_pair - tsRhoPair),
      Math.abs(row.delta_rho_lattice - (tsRhoMem - 1)),
      Math.abs(row.delta_rho_binding - (tsRhoPair - tsRhoMem)),
    )
    assert(row.residual_k0 < 1e-11, `Eigensolver residual too large at m=${row.m}: ${row.residual_k0}`)
    assert(row.binding_energy > 0, `Pair must be bound at m=${row.m}, a_B=${row.a_b}`)
  }
  assert(maxFormulaDiff < 1e-11, `TS vs Rust Part B algebraic mismatch: ${maxFormulaDiff}`)
  assert(
    Math.abs(pb.rho_member_m0284 - 1.7747) < 2e-3,
    `rho_member(0.284) mismatch: ${pb.rho_member_m0284}`,
  )

  // Independent TS 1/a_B^2 and m^2 continuum regression
  const masses = [0.1, 0.15, 0.2, 0.284, 0.38]
  const tsMassInf: { m: number; rhoInf: number }[] = []
  let maxExtrapDiff = 0
  for (let idx = 0; idx < masses.length; idx++) {
    const mVal = masses[idx]!
    const sub = pb.sweep_rows.filter((r) => Math.abs(r.m - mVal) < 1e-9)
    assert(sub.length === 5, `Expected 5 radii at m=${mVal}`)
    const rows = sub.map((r) => {
      const inv2 = 1 / (r.a_b * r.a_b)
      return [1, inv2, inv2 * inv2]
    })
    const ys = sub.map((r) => r.rho_pair)
    const fit = tsLeastSquares(rows, ys)
    const rustRow = pb.mass_extrap_rows[idx]!
    maxExtrapDiff = Math.max(maxExtrapDiff, Math.abs(fit[0]! - rustRow.rho_ab_inf))
    assert(
      Math.abs(rustRow.diff_vs_member) < 0.02,
      `a_B->inf rho diverged from rho_member at m=${mVal}: ${rustRow.diff_vs_member}`,
    )
    tsMassInf.push({ m: mVal, rhoInf: fit[0]! })
  }
  const mFit = tsLeastSquares(
    tsMassInf.map((p) => [1, p.m * p.m, p.m ** 4]),
    tsMassInf.map((p) => p.rhoInf),
  )
  maxExtrapDiff = Math.max(
    maxExtrapDiff,
    Math.abs(mFit[0]! - pb.rho_continuum_inf),
    Math.abs(mFit[1]! - pb.rho_m2_slope),
  )
  assert(maxExtrapDiff < 1e-11, `TS vs Rust continuum regression mismatch: ${maxExtrapDiff}`)
  assert(
    Math.abs(pb.rho_continuum_inf - 1) < 0.01,
    `Continuum rho_inf failed to reach 1: ${pb.rho_continuum_inf}`,
  )
  assert(
    Math.abs(pb.rho_m2_slope - 28 / 3) < 0.8,
    `m^2 slope off 28/3: ${pb.rho_m2_slope}`,
  )

  // Hard contact-knot negative control (O(1) pinned-knot distortion independent of a_B)
  for (const ck of pb.contact_knot_controls) {
    assert(
      Math.abs(ck.excess_over_member) > 0.25 && Math.abs(ck.rho_knot - 1) > 0.1,
      `Hard contact knot must retain O(1) distortion at a_B=${ck.a_b}, got diff=${ck.excess_over_member}`,
    )
  }

  // Independent TS l = 0 radial spherical-Bessel Hamiltonian eigensolve spot-check (n_r = 56, m_q = 168)
  const refSpot = pb.sweep_rows.find(
    (r) => Math.abs(r.m - 0.284) < 1e-9 && Math.abs(r.a_b - 16) < 1e-9,
  )
  assert(refSpot !== undefined, 'Missing (m=0.284, a_B=16) row for TS radial Bessel spot-check')
  const tsSpot = tsSolveL0RadialSpotCheck(0.284, 16, 56, 168)
  const spotE0Diff = Math.abs(tsSpot.e0 - refSpot.e0)
  const spotARel = Math.abs(tsSpot.aPair - refSpot.a_pair) / Math.abs(refSpot.a_pair)
  const spotCRel = Math.abs(tsSpot.cPair - refSpot.c_pair) / Math.abs(refSpot.c_pair)
  const spotRhoDiff = Math.abs(tsSpot.rhoPair - refSpot.rho_pair)
  assert(spotE0Diff < 1e-4, `TS radial Bessel spot-check e0 mismatch: ${spotE0Diff}`)
  assert(spotARel < 5e-4, `TS radial Bessel spot-check a_pair rel mismatch: ${spotARel}`)
  assert(spotCRel < 2e-3, `TS radial Bessel spot-check c_pair rel mismatch: ${spotCRel}`)
  assert(spotRhoDiff < 3e-3, `TS radial Bessel spot-check rho_pair mismatch: ${spotRhoDiff}`)

  recordGate(
    'BSK-G4',
    'Tier A',
    'Independent TS Bound-Pair Radial Bessel Eigensolve, Continuum Regression & Contact-Knot Control',
    true,
    `rho_member(0.284)=${pb.rho_member_m0284.toFixed(4)}, rho_inf=${pb.rho_continuum_inf.toFixed(5)} (slope ${pb.rho_m2_slope.toFixed(2)} vs 9.33), reg diff ${maxExtrapDiff.toExponential(1)}, TS Bessel spot e0/a/c diff ${spotE0Diff.toExponential(1)}/${spotARel.toExponential(1)}/${spotCRel.toExponential(1)}, knot |diff| >= ${Math.min(...pb.contact_knot_controls.map((c) => Math.abs(c.excess_over_member))).toFixed(2)}`,
    t0,
  )
}

function gate5HuskDarwinAndMovingClock(data: RustArtifactJson, modeLabel: string): void {
  const t0 = performance.now()
  const pc = data.part_c_moving_clock_darwin
  const tsHusk = buildTsHuskModel()
  assert(pc.husk_dir_checks.length === 4, 'Expected 4 husk direction checks')

  const s2 = Math.SQRT1_2
  const s3 = 1 / Math.sqrt(3)
  const genNorm = Math.hypot(0.29, 0.52, 0.8)
  const dirVecs: Record<string, readonly [number, number, number]> = {
    axis: [1, 0, 0],
    face: [s2, s2, 0],
    body: [s3, s3, s3],
    generic: [0.29 / genNorm, 0.52 / genNorm, 0.8 / genNorm],
  }
  let maxHuskEigDiff = 0
  let maxHuskXDiff = 0
  let maxHuskSlopeDiff = 0
  for (const row of pc.husk_dir_checks) {
    const d = dirVecs[row.label]
    assert(d !== undefined, `Unknown husk check direction: ${row.label}`)
    const r3 = tsHuskDarwinX(tsHusk, [1e-3 * d[0], 1e-3 * d[1], 1e-3 * d[2]])
    const r2 = tsHuskDarwinX(tsHusk, [1e-2 * d[0], 1e-2 * d[1], 1e-2 * d[2]])
    assert(row.gauge_modes === 1 && r3.gauge === 1, `Expected 1 gauge mode on ${row.label}`)
    maxHuskEigDiff = Math.max(
      maxHuskEigDiff,
      Math.abs(row.eps_over_k2 - r3.eps / 1e-6),
      Math.abs(row.lambda_t0_over_k2 - r2.t0 / 1e-4),
      Math.abs(row.lambda_t1_over_k2 - r2.t1 / 1e-4),
    )
    maxHuskXDiff = Math.max(maxHuskXDiff, Math.abs(row.x_at_1e3 - r3.x))
    maxHuskSlopeDiff = Math.max(
      maxHuskSlopeDiff,
      Math.abs(row.one_minus_x_over_k2_at_1e2 - (1 - r2.x) / 1e-4),
    )
    assert(Math.abs(row.eps_over_k2 - 6) < 1e-5, `eps/k^2 != 6 on ${row.label}`)
    assert(Math.abs(row.lambda_t0_over_k2 - 2 / 3) < 1e-4, `lambda_T/k^2 != 2/3 on ${row.label}`)
    assert(Math.abs(row.x_at_1e3 - 1) < 1e-6, `|X(1e-3) - 1| >= 1e-6 on ${row.label}`)
    assert(
      Math.abs(row.one_minus_x_over_k2_at_1e2 - 1 / 18) < 1e-3,
      `(1-X)/k^2 != 1/18 on ${row.label}`,
    )
  }
  // Independent Householder TQL2 (Rust) vs Cyclic Jacobi (TS) conditioning bounds on O(1) vs O(k^2) modes
  assert(maxHuskEigDiff < 1e-9, `TS vs Rust 9x9 husk eigenvalue mismatch: ${maxHuskEigDiff}`)
  assert(maxHuskXDiff < 1e-7, `TS vs Rust 9x9 husk X(1e-3) mismatch: ${maxHuskXDiff}`)
  assert(maxHuskSlopeDiff < 1e-5, `TS vs Rust 9x9 husk (1-X)/k^2 mismatch: ${maxHuskSlopeDiff}`)
  const maxHuskDiff = maxHuskEigDiff

  const expectedLCount = modeLabel === 'full' ? 4 : 3
  assert(
    pc.husk_grid_s_rows.length === expectedLCount,
    `Expected ${expectedLCount} L-grid rows, got ${pc.husk_grid_s_rows.length}`,
  )
  assert(
    Math.abs(pc.husk_grid_s_rows[0]!.s_gauss_sigma2 - 0.95945) < 5e-4,
    `Gaussian S(sigma=2, L=16) mismatch: ${pc.husk_grid_s_rows[0]!.s_gauss_sigma2}`,
  )
  // Verify clean monotonic finite-torus convergence at a_B = 2 (where q_min = 2 * 2pi / L < 1)
  for (let i = 1; i < pc.husk_grid_s_rows.length; i++) {
    const prev = pc.husk_grid_s_rows[i - 1]!
    const curr = pc.husk_grid_s_rows[i]!
    assert(curr.s_1s_ab2 > prev.s_1s_ab2, 'S_husk(1s, a_B=2, L) must increase monotonically with L')
    assert(curr.s_2s_ab2 > prev.s_2s_ab2, 'S_husk(2s, a_B=2, L) must increase monotonically with L')
    assert(
      Math.abs(curr.s_2p_ab2 - 1) < Math.abs(prev.s_2p_ab2 - 1),
      '|S_husk(2p, a_B=2, L) - 1| must decrease monotonically with L',
    )
  }
  assert(pc.husk_ab_s_rows.length === 5, 'Expected 5 a_B S_husk rows')
  for (let i = 1; i < pc.husk_ab_s_rows.length; i++) {
    assert(
      pc.husk_ab_s_rows[i]!.s_1s_inf > pc.husk_ab_s_rows[i - 1]!.s_1s_inf,
      'S_husk(1s, a_B) must increase monotonically with a_B',
    )
  }
  const sLast = pc.husk_ab_s_rows[pc.husk_ab_s_rows.length - 1]!
  assert(
    Math.abs(sLast.one_minus_s1s_times_ab2 - 2 / 9) < 0.02,
    `(1 - S_1s) a_B^2 must approach 2/9, got ${sLast.one_minus_s1s_times_ab2}`,
  )

  // Cross-check clock Q and alpha/alpha_SR identities on every row of both sweeps
  const checkSweep = (rows: readonly ClockSweepRowJson[], label: string): number => {
    assert(rows.length >= 5, `Expected >= 5 rows in ${label}`)
    let maxDiff = 0
    for (const r of rows) {
      const dEs = r.e_2s - r.e_1s
      const dEp = r.e_2p - r.e_1s
      assert(dEs > 0 && dEp > 0, `Inverted level ordering in ${label}`)
      const tsQStat = (r.e_1s * (r.r_1s_static - r.r_2s_static)) / dEs
      const tsRatStat = (r.e_2s / r.r_1s_static - r.e_1s / r.r_2s_static) / dEs
      const tsQDar = (r.e_1s * (r.r_1s_darwin - r.r_2s_darwin)) / dEs
      const tsRatDar = (r.e_2s / r.r_1s_darwin - r.e_1s / r.r_2s_darwin) / dEs
      const tsRat2p0 = (r.e_2p / r.r_1s_darwin - r.e_1s / r.r_2p0_darwin) / dEp
      const tsRat2p1 = (r.e_2p / r.r_1s_darwin - r.e_1s / r.r_2p1_darwin) / dEp
      const tsRat2pAvg = (tsRat2p0 + 2 * tsRat2p1) / 3
      const rowDiff = Math.max(
        Math.abs(r.q_static_1s2s - tsQStat),
        Math.abs(r.ratio_static_1s2s - tsRatStat),
        Math.abs(r.q_darwin_1s2s - tsQDar),
        Math.abs(r.ratio_darwin_1s2s - tsRatDar),
        Math.abs(r.ratio_darwin_1s2p0 - tsRat2p0),
        Math.abs(r.ratio_darwin_1s2p1 - tsRat2p1),
        Math.abs(r.ratio_darwin_1s2p_avg - tsRat2pAvg),
        Math.abs(r.err_darwin_1s2s - Math.abs(tsRatDar - 1)),
        Math.abs(r.err_darwin_1s2p_avg - Math.abs(tsRat2pAvg - 1)),
      )
      const rowTol = Math.max(1e-11, 1e-14 * (r.e_1s / dEs))
      assert(rowDiff < rowTol, `Clock formula mismatch at (m=${r.m}, a_b=${r.a_b}): ${rowDiff} >= ${rowTol}`)
      maxDiff = Math.max(maxDiff, rowDiff)
      assert(r.q_static_1s2s > 2.6, `Static Q must exceed 2.60 everywhere in ${label}`)
      assert(r.ratio_static_1s2s < -1.5, `Static clock must run fast (< -1.5) everywhere in ${label}`)
    }
    return maxDiff
  }
  const diffDirac = checkSweep(pc.dirac_husk_sweep, 'dirac_husk_sweep')
  const diffD4 = checkSweep(pc.d4_lattice_sweep, 'd4_lattice_sweep')
  assert(Math.max(diffDirac, diffD4) < 1e-8, `Clock formula global mismatch: ${Math.max(diffDirac, diffD4)}`)

  // Strict < 0.5% (< 0.005) moving-clock target on BOTH 1s-2s AND 1s-2p, strict monotonic
  // continuum-tail decrease, and genuine sweep-minimum verification
  assert(pc.d4_lattice_sweep.length >= 9, `Expected >= 9 d4_lattice_sweep rows, got ${pc.d4_lattice_sweep.length}`)
  const d4Tail = pc.d4_lattice_sweep.slice(-4)
  assert(
    d4Tail[0]!.err_darwin_1s2s < 0.005 && d4Tail[0]!.err_darwin_1s2p_avg < 0.005,
    `Joint continuum tail entry (m=${d4Tail[0]!.m}, a_B=${d4Tail[0]!.a_b}) must stay < 0.5%`,
  )
  for (let i = 1; i < d4Tail.length; i++) {
    const prev = d4Tail[i - 1]!
    const curr = d4Tail[i]!
    assert(
      curr.m < prev.m && curr.m * curr.a_b > prev.m * prev.a_b,
      'Joint continuum tail must decrease m while increasing m * a_B',
    )
    assert(
      curr.err_darwin_1s2s < prev.err_darwin_1s2s,
      `Joint continuum 1s-2s error must decrease strictly monotonically: ${curr.err_darwin_1s2s} >= ${prev.err_darwin_1s2s} at m=${curr.m}`,
    )
    assert(
      curr.err_darwin_1s2p_avg < prev.err_darwin_1s2p_avg,
      `Joint continuum 1s-2p_avg error must decrease strictly monotonically: ${curr.err_darwin_1s2p_avg} >= ${prev.err_darwin_1s2p_avg} at m=${curr.m}`,
    )
    assert(
      curr.err_darwin_1s2s < 0.005 && curr.err_darwin_1s2p_avg < 0.005,
      `Joint continuum point (m=${curr.m}, a_B=${curr.a_b}) must stay < 0.5%`,
    )
  }
  const minDirac1s2s = Math.min(...pc.dirac_husk_sweep.map((r) => r.err_darwin_1s2s))
  const minDirac1s2p = Math.min(...pc.dirac_husk_sweep.map((r) => r.err_darwin_1s2p_avg))
  const minD41s2s = Math.min(...pc.d4_lattice_sweep.map((r) => r.err_darwin_1s2s))
  const minD41s2p = Math.min(...pc.d4_lattice_sweep.map((r) => r.err_darwin_1s2p_avg))
  assert(
    Math.abs(pc.best_dirac_1s2s_err - minDirac1s2s) < 1e-14,
    `best_dirac_1s2s_err must equal genuine sweep minimum: ${pc.best_dirac_1s2s_err} vs ${minDirac1s2s}`,
  )
  assert(
    Math.abs(pc.best_dirac_1s2p_err - minDirac1s2p) < 1e-14,
    `best_dirac_1s2p_err must equal genuine sweep minimum: ${pc.best_dirac_1s2p_err} vs ${minDirac1s2p}`,
  )
  assert(
    Math.abs(pc.best_d4_1s2s_err - minD41s2s) < 1e-14,
    `best_d4_1s2s_err must equal genuine sweep minimum: ${pc.best_d4_1s2s_err} vs ${minD41s2s}`,
  )
  assert(
    Math.abs(pc.best_d4_1s2p_err - minD41s2p) < 1e-14,
    `best_d4_1s2p_err must equal genuine sweep minimum: ${pc.best_d4_1s2p_err} vs ${minD41s2p}`,
  )
  assert(pc.best_dirac_1s2s_err < 0.005, `Dirac+Husk 1s-2s err >= 0.5%: ${pc.best_dirac_1s2s_err}`)
  assert(pc.best_dirac_1s2p_err < 0.005, `Dirac+Husk 1s-2p err >= 0.5%: ${pc.best_dirac_1s2p_err}`)
  assert(pc.best_d4_1s2s_err < 0.001, `D4+Husk 1s-2s err >= 0.1%: ${pc.best_d4_1s2s_err}`)
  assert(pc.best_d4_1s2p_err < 0.001, `D4+Husk 1s-2p err >= 0.1%: ${pc.best_d4_1s2p_err}`)

  // All 3 negative controls
  assert(pc.negative_controls.length === 3, 'Expected 3 moving-clock negative controls')
  const cStatic = pc.negative_controls.find((c) => c.label === 'static_pull_only_s0')
  const cWrong = pc.negative_controls.find((c) => c.label === 'wrong_sign_transverse_s_minus1')
  const cKnot = pc.negative_controls.find((c) => c.label === 'hard_contact_knot_pinning_s1')
  assert(cStatic !== undefined && cWrong !== undefined && cKnot !== undefined, 'Missing negative control')
  assert(Math.abs(cStatic.q_1s2s - 8 / 3) < 0.03, `Static control Q != 8/3: ${cStatic.q_1s2s}`)
  assert(Math.abs(cStatic.ratio_1s2s - -5 / 3) < 0.03, `Static control ratio != -5/3: ${cStatic.ratio_1s2s}`)
  assert(Math.abs(cWrong.q_1s2s - 16 / 3) < 0.05, `Wrong-sign control Q != 16/3: ${cWrong.q_1s2s}`)
  assert(
    Math.abs(cWrong.ratio_1s2s - -13 / 3) < 0.05,
    `Wrong-sign control ratio != -13/3: ${cWrong.ratio_1s2s}`,
  )
  assert(cKnot.err_1s2s > 0.25, `Contact-knot control must break 1s-2s (> 0.25), got ${cKnot.err_1s2s}`)

  recordGate(
    'BSK-G5',
    'Tier A',
    'Independent TS Husk Green Function, Q_static=8/3 & Moving-Clock Darwin Closure',
    true,
    `H_husk diff ${maxHuskDiff.toExponential(1)}, best D4 clock err 1s-2s=${(100 * pc.best_d4_1s2s_err).toFixed(3)}% 1s-2p=${(100 * pc.best_d4_1s2p_err).toFixed(3)}% (<0.5%), controls S=0 (${cStatic.ratio_1s2s.toFixed(3)}) S=-1 (${cWrong.ratio_1s2s.toFixed(3)}) knot err=${cKnot.err_1s2s.toFixed(2)}`,
    t0,
  )
}

function gate6LeanCargoHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module at ${LEAN_MODULE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml at ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source at ${RUST_SOURCE_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // 1. Lean 4.35.0 static structure & forbidden-construct audit
  const { codeOnly, commentsOnly } = stripLeanComments(leanRaw)
  const lines = codeOnly.split('\n').map((l) => l.trim())
  assert(lines[0] === 'module', 'Lean file must begin with `module` on line 1')
  assert(codeOnly.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')

  const vibeImports: string[] = []
  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNs = false
  const declIdentifiers: string[] = []
  const publicTheorems: string[] = []

  for (const line of lines) {
    const impMatch = /^(?:public\s+)?import\s+(Vibe\.[A-Za-z0-9_.]+)/.exec(line)
    if (impMatch) {
      vibeImports.push(impMatch[1]!)
      continue
    }
    if (/^@\[expose\]\s+public\s+section\b/.test(line)) {
      scopeStack.push('<public-section>')
      continue
    }
    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1]!
      if (name === 'Vibe') hasRootVibe = true
      if (name === 'BareSubstrateKinematicsAndIsotropy') hasSubNs = true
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
      publicTheorems.push(thmMatch[2]!)
    }
  }
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.BareSubstrateKinematicsAndIsotropy namespace')
  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_bsk_twelve_line_5design_and_m6_anisotropy',
    'thm_bsk_lineon_4m_inertia_and_branch_splitting',
    'thm_bsk_wf4_mixer_restores_isotropic_dispersion',
    'thm_bsk_bound_pair_quartic_continuum_limit',
    'thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation',
    'thm_bsk_bare_substrate_kinematics_honest_boundary',
  ] as const
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }

  const activeVibeRefs: readonly (readonly [string, string])[] = [
    ['Vibe.Base.D4Roots', 'Vibe.Base.D4.posRoot_sum_dot_sq'],
    ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.one_sub_cos_taylor4_bounds'],
    ['Vibe.UniversalityObstructions', 'Vibe.thm_univ_z216_parity_and_role_multiset_all_time'],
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
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments or docstrings')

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

  // 3. 100% zero-PRNG Rust audit
  const bannedRustTokens = [
    'rand' + '::',
    'Std' + 'Rng',
    'Small' + 'Rng',
    'thread_' + 'rng',
    'System' + 'Time',
    'UNIX_' + 'EPOCH',
    'Det' + 'Rng',
    'split' + 'mix',
    'xor' + 'shift',
    'xo' + 'shiro',
  ]
  for (const banned of bannedRustTokens) {
    assert(
      !rustRaw.toLowerCase().includes(banned.toLowerCase()),
      `Forbidden PRNG or wall-clock token '${banned}' found in Rust source`,
    )
  }

  // 4. Zero negative-zero JSON & zero-semicolon comment audit
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) found in JSON artifact')
  assert(!extractLineAndBlockComments(rustRaw).includes(semiChar), 'Prose semicolon in Rust comments')
  assert(!extractLineAndBlockComments(verifierRaw).includes(semiChar), 'Prose semicolon in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon in Rust JSON artifact')

  // 5. 25-rule open-source, timeless & prose hygiene scan across all 5 files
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
    ['wt-path', new RegExp('work' + 'tree', 'i')],
    ['monorepo-crew', new RegExp('base' + '/crew/')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['checklist-id', new RegExp('\\bvibe' + '-[a-z]+-\\d{4}\\b', 'i')],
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
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['BareSubstrateKinematicsAndIsotropy.lean', leanRaw],
    ['bare-substrate-kinematics-rust/Cargo.toml', cargoRaw],
    ['bare-substrate-kinematics-rust/src/main.rs', rustRaw],
    ['test/verify/bare-substrate-kinematics.ts', verifierRaw],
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
    'BSK-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Zero-PRNG Rust, 25-Rule Hygiene & Budgets',
    true,
    `6/6 thm_bsk_* + ${vibeImports.length}/${vibeImports.length} active Vibe imports, 0 forbidden, 0 Cargo deps, 0 PRNG, 0 neg-zero, 0 comment semicolons, 0/25 hygiene leaks x 5 files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1SchemaSelfTestsAndBoundaries(rustArtifact)
gate2TwelveLineDesignAndObstructions(rustArtifact)
gate3Wf4MixerAndIsotropy(rustArtifact)
gate4BoundPairQuarticContinuum(rustArtifact)
gate5HuskDarwinAndMovingClock(rustArtifact, modeLabel)
gate6LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (bare-substrate-kinematics / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'bare-substrate-kinematics',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
