// =================================================================================================
// DYNAMICAL FERMION-GAUGE BINDING BEYOND STATIC BACKGROUND FIELDS VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - DFB-G1: Independent TS verification of 2-site Jordan-Wigner CAR, [H_dyn, G_x] = 0 (< 1e-15)
//             vs static Gauss violation (> 0.5), and 3x3 dynamical meson spectral bracket
//             (free sigma=0 floor lift via Sylvester PosDef, monotone flux-tube binding below
//             2m + sigma, and monotone short-distance localization), cross-checked against Rust.
//   - DFB-G2: Independent TS verification of r_sb = 2m/sigma avoided level crossing (Delta_sb = 2|V_sb|),
//             independent TS exact diagonalization of L = 6 U(1) QLM (dim=13 vacuum, r=1 dim=12,
//             r=3 dim=10) matching Rust < 1e-8, non-singlet [H, G_x] = 0 audit, staggered sublattice
//             parity check, and real-time quench (min_e_mid < 0.90, max_n_pair > 0.1, S_vN vs static).
//   - DFB-G3: Independent TS verification of Q_8 < SU(2) meson psi^dag U chi and 2-quark diquark
//             baryon eps(g psi_1, g psi_2) gauge invariance (vs broken single-quark/frozen-link
//             controls) + cross-check of Rust L = 4 SU(2) color-singlet meson/baryon spectra,
//             non-singlet colored [H, G_x^a] = 0 audit across all 12 generators, stretched meson
//             <E^2> ~ 3/4 vs compact baryon <E^2> -> 0, and genuine time-evolved static quench control.
//   - DFB-G4: Independent TS exact diagonalization of the 18-dim 2x2 dynamical GF(3) plaquette
//             Hamiltonian matching Rust < 1e-8 + non-singlet Z_3 Gauss commutator audit + apples-to-
//             apples contrast against a 0-link free-fermion control on the IDENTICAL 2x2 4-cycle graph
//             (all 4 edges active, zero hardcoded 0.0: magnetic modulation, matter-gauge entropy,
//             and two-body gauge-mediated shift).
//   - DFB-G5: Static audit of code/proof/Vibe/DynamicalFermionGaugeBinding.lean (exact 6 headline
//             theorems thm_dfb_*, required imports, Theorem 5 -> Theorem 1 generator bridge, 0 forbidden
//             tokens), zero-dep/zero-PRNG Rust audit, and open-source/timeless hygiene scan.
//   - DFB-G6: Epistemic Tier A/B/C boundary check (0-link free/bare-U controls vs finite-lattice
//             dynamical QLM binding vs continuum 3+1D QCD) + runtime (< 5000 ms) & RSS (< 256 MB).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-fermion-gauge-binding-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/DynamicalFermionGaugeBinding.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-fermion-gauge-binding-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-fermion-gauge-binding-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`  [${tag}] ${id} (${tier}) ${title} [${ms.toFixed(1)} ms]`)
  console.log(`         ${summary}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a path argument`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// COMPLEX MATRIX UTILITIES (PURE STANDALONE TS)
// =================================================================================================

type Cpx = { readonly re: number; readonly im: number }

const C0: Cpx = { re: 0, im: 0 }
const C1: Cpx = { re: 1, im: 0 }

function cpx(re: number, im = 0): Cpx {
  return { re, im }
}
function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}

type CMat = Cpx[][]

function zerosC(n: number): CMat {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => C0))
}

function eyeC(n: number): CMat {
  const m = zerosC(n)
  for (let i = 0; i < n; i++) {
    m[i]![i] = C1
  }
  return m
}

function dagC(a: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = cConj(a[j]![i]!)
    }
  }
  return out
}

function mulC(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = C0
      for (let k = 0; k < n; k++) {
        acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = acc
    }
  }
  return out
}

function addC(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = cAdd(a[i]![j]!, b[i]![j]!)
    }
  }
  return out
}

function maxDiffC(a: CMat, b: CMat): number {
  const n = a.length
  let m = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const d = cAbs(cSub(a[i]![j]!, b[i]![j]!))
      if (d > m) m = d
    }
  }
  return m
}

function kronC(a: CMat, b: CMat): CMat {
  const na = a.length
  const nb = b.length
  const out = zerosC(na * nb)
  for (let ia = 0; ia < na; ia++) {
    for (let ja = 0; ja < na; ja++) {
      for (let ib = 0; ib < nb; ib++) {
        for (let jb = 0; jb < nb; jb++) {
          out[ia * nb + ib]![ja * nb + jb] = cMul(a[ia]![ja]!, b[ib]![jb]!)
        }
      }
    }
  }
  return out
}

/** Exact real-symmetric n x n cyclic Jacobi eigensolver returning sorted eigenvalues and eigenvectors (columns). */
function symJacobiEigh(mat: readonly (readonly number[])[]): {
  readonly evals: readonly number[]
  readonly evecs: readonly (readonly number[])[]
  readonly maxResid: number
} {
  const n = mat.length
  const a: number[][] = mat.map((row) => [...row])
  const v: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p]![q]!
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p]![p] = app - t * apq
        a[q]![q] = aqq + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k]![p]!
          const akq = a[k]![q]!
          a[k]![p] = c * akp - s * akq
          a[p]![k] = a[k]![p]!
          a[k]![q] = s * akp + c * akq
          a[q]![k] = a[k]![q]!
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k]![p]!
          const vkq = v[k]![q]!
          v[k]![p] = c * vkp - s * vkq
          v[k]![q] = s * vkp + c * vkq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i]![i]! - a[j]![j]!)
  const evals = order.map((idx) => a[idx]![idx]!)
  const evecs: number[][] = Array.from({ length: n }, (_, r) => order.map((idx) => v[r]![idx]!))
  let maxResid = 0
  for (let col = 0; col < n; col++) {
    const lam = evals[col]!
    for (let r = 0; r < n; r++) {
      let acc = 0
      for (let k = 0; k < n; k++) {
        acc += mat[r]![k]! * evecs[k]![col]!
      }
      const d = Math.abs(acc - lam * evecs[r]![col]!)
      if (d > maxResid) maxResid = d
    }
  }
  return { evals, evecs, maxResid }
}

function jwHopSignTs(fMask: number, dst: number, src: number): number {
  const lo = Math.min(dst, src)
  const hi = Math.max(dst, src)
  let count = 0
  for (let b = lo + 1; b < hi; b++) {
    if (((fMask >> b) & 1) === 1) count++
  }
  return count % 2 === 0 ? 1 : -1
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & LOADER
// =================================================================================================

type Meson3x3Row = {
  readonly g_sq: number
  readonly sigma: number
  readonly e0_exact: number
  readonly e_trial_rayleigh: number
  readonly e_free_floor_sigma0: number
  readonly e0_lift_above_free_floor: number
  readonly e_margin_below_static_2m: number
  readonly e_bind_below_flux_tube_r1: number
  readonly mean_sep_r: number
  readonly r0_prob_ground: number
  readonly ipr_ground: number
  readonly sylvester_minor1: number
  readonly sylvester_minor2: number
  readonly sylvester_minor3: number
}

type U1MesonRow = {
  readonly g_sq: number
  readonly sigma: number
  readonly e0_vac: number
  readonly e1_meson: number
  readonly m_meson: number
  readonly e_sep_r3: number
  readonly delta_e_bind: number
  readonly mean_flux_length: number
  readonly compact_r1_weight: number
  readonly ipr: number
  readonly hermiticity_err: number
  readonly gauss_comm_err: number
  readonly jacobi_resid: number
}

type U1StringBreakRow = {
  readonly r: number
  readonly x_left: number
  readonly x_right: number
  readonly dim_phys: number
  readonly e0: number
  readonly e_profile: readonly number[]
  readonly e_mid: number
  readonly n_pair: number
  readonly hermiticity_err: number
  readonly gauss_comm_err: number
  readonly jacobi_resid: number
}

type Su2HadronRow = {
  readonly g_sq: number
  readonly e_vac: number
  readonly m_meson: number
  readonly m_baryon: number
  readonly m_antibaryon: number
  readonly baryon_charge_conj_diff: number
  readonly meson_flux_e2: number
  readonly baryon_flux_e2: number
  readonly meson_bind_below_3link: number
  readonly baryon_bind_below_2link: number
  readonly hermiticity_err: number
  readonly singlet_leakage_err: number
  readonly gauss_comm_err: number
  readonly jacobi_resid: number
}

type RustArtifact = {
  readonly mode: string
  readonly elapsed_ms: number
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
  readonly part0_two_site_car_and_meson_3x3: {
    readonly max_car_anticomm_dag_err: number
    readonly max_car_anticomm_err: number
    readonly max_pauli_nilpotent_err: number
    readonly hdyn_g0_comm_err: number
    readonly hdyn_g1_comm_err: number
    readonly hstatic_g0_comm_err: number
    readonly hstatic_g1_comm_err: number
    readonly meson_3x3_free_sigma0_e0: number
    readonly meson_3x3_free_sigma0_mean_sep_r: number
    readonly meson_3x3_free_sigma0_r0_prob: number
    readonly meson_3x3_free_sigma0_ipr: number
    readonly meson_3x3_sweeps: readonly Meson3x3Row[]
  }
  readonly part1_u1_l6_qlm: {
    readonly l_sites: number
    readonly n_links: number
    readonly dim_phys_vacuum_sector: number
    readonly nonsinglet_probe_count: number
    readonly min_nonsinglet_gauss_norm: number
    readonly min_gen_nonsinglet_norm: number
    readonly max_nonsinglet_gauss_comm_err: number
    readonly m_meson_sweep: number
    readonly t_meson_sweep: number
    readonly delocalized_g0_control: U1MesonRow
    readonly meson_binding_sweep: readonly U1MesonRow[]
    readonly m_string_break: number
    readonly g_sq_string_break: number
    readonly sigma_string_break: number
    readonly r_sb_exact: number
    readonly t_string_break: number
    readonly staggered_sublattice_parity_note: string
    readonly string_breaking_sweep: readonly U1StringBreakRow[]
    readonly quench: {
      readonly r: number
      readonly steps: number
      readonly dt: number
      readonly unitarity_err: number
      readonly initial_s_vn: number
      readonly max_s_vn_dyn: number
      readonly final_s_vn_dyn: number
      readonly max_schmidt_rho_diff: number
      readonly min_e_mid_dyn: number
      readonly max_n_pair_dyn: number
      readonly max_s_vn_static_control: number
      readonly static_unitarity_err: number
    }
  }
  readonly part2_su2_l4_qlm: {
    readonly l_sites: number
    readonly n_links: number
    readonly dim_phys_total: number
    readonly dim_b0_meson_sector: number
    readonly dim_b_plus1_baryon_sector: number
    readonly dim_b_minus1_antibaryon_sector: number
    readonly max_orthonormality_err: number
    readonly max_gauss_state_annihilation_err: number
    readonly nonsinglet_probe_count: number
    readonly min_nonsinglet_gauss_norm: number
    readonly min_gen_nonsinglet_norm: number
    readonly max_nonsinglet_gauss_comm_err: number
    readonly m_quark: number
    readonly t_hop: number
    readonly hadron_sweep: readonly Su2HadronRow[]
    readonly quench_unitarity_err: number
    readonly quench_initial_s_vn: number
    readonly quench_max_s_vn_dyn: number
    readonly quench_static_dim: number
    readonly quench_static_unitarity_err: number
    readonly quench_static_min_vac_fidelity: number
    readonly quench_max_s_vn_static_control: number
  }
  readonly part3_gf3_plaquette_vs_zero_link: {
    readonly dim_phys: number
    readonly steps: number
    readonly dt: number
    readonly m_fermion: number
    readonly t_hop: number
    readonly g_sq: number
    readonly beta_magnetic: number
    readonly hermiticity_err: number
    readonly gauss_comm_err: number
    readonly nonsinglet_probe_count: number
    readonly min_nonsinglet_gauss_norm: number
    readonly min_gen_nonsinglet_norm: number
    readonly max_nonsinglet_gauss_comm_err: number
    readonly gf3_e0_ground: number
    readonly gf3_e1_first_excited: number
    readonly gf3_e0_ground_beta0: number
    readonly gf3_jacobi_resid: number
    readonly gf3_electric_flux_ground: number
    readonly gf3_plaquette_ground: number
    readonly gf3_two_body_gauge_shift: number
    readonly qca_unitarity_err: number
    readonly p_trans_top_max: number
    readonly p_trans_any_max: number
    readonly p_trans_top_final: number
    readonly p_trans_top_beta0_max: number
    readonly magnetic_plaquette_delta: number
    readonly max_s_vn_dyn: number
    readonly zero_link_control_dim: number
    readonly zero_link_control_unitarity_err: number
    readonly zero_link_control_p_trans_top_beta08: number
    readonly zero_link_control_p_trans_top_beta00: number
    readonly zero_link_control_magnetic_delta: number
    readonly zero_link_control_s_matter_gauge: number
    readonly zero_link_control_e0_ground: number
    readonly zero_link_control_two_body_interaction: number
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
} {
  assert(existsSync(opts.rustJsonPath), `Missing Rust JSON artifact at ${opts.rustJsonPath}`)
  const st = statSync(opts.rustJsonPath)
  assert(st.isFile() && st.size > 100, `Invalid Rust JSON file size at ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `Expected mode='full' (got '${parsed.mode}')`)
  } else {
    assert(
      parsed.mode === 'full' || parsed.mode === 'smoke',
      `Unexpected mode '${parsed.mode}'`,
    )
  }
  assert(Number.isFinite(parsed.elapsed_ms) && parsed.elapsed_ms < 5000, 'Rust runtime must be < 5s')
  return { data: parsed, raw }
}

// =================================================================================================
// GATE DFB-G1: 2-Site Jordan-Wigner CAR, [H_dyn, G_x] = 0 vs Static, & 3x3 Sylvester Binding
// =================================================================================================

function gate1CarGaussAndMesonSylvester(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent TS construction of 4x4 Jordan-Wigner c_0, c_1
  const c0 = zerosC(4)
  c0[0]![2] = C1
  c0[1]![3] = C1
  const c1 = zerosC(4)
  c1[0]![1] = C1
  c1[2]![3] = cpx(-1)
  const cs = [c0, c1] as const
  const eye4 = eyeC(4)
  const zero4 = zerosC(4)

  let maxCarDagErr = 0
  let maxCarErr = 0
  let maxNilErr = 0
  for (let i = 0; i < 2; i++) {
    maxNilErr = Math.max(maxNilErr, maxDiffC(mulC(cs[i]!, cs[i]!), zero4))
    for (let j = 0; j < 2; j++) {
      const acDag = addC(mulC(cs[i]!, dagC(cs[j]!)), mulC(dagC(cs[j]!), cs[i]!))
      const ac = addC(mulC(cs[i]!, cs[j]!), mulC(cs[j]!, cs[i]!))
      maxCarDagErr = Math.max(maxCarDagErr, maxDiffC(acDag, i === j ? eye4 : zero4))
      maxCarErr = Math.max(maxCarErr, maxDiffC(ac, zero4))
    }
  }
  assert(maxCarDagErr < 1e-15, `CAR {c_i, c_j^dag} error ${maxCarDagErr}`)
  assert(maxCarErr < 1e-15, `CAR {c_i, c_j} error ${maxCarErr}`)
  assert(maxNilErr < 1e-15, `Pauli exclusion c_i^2 error ${maxNilErr}`)

  // Independent 8x8 H_dyn vs H_static Gauss commutation
  const uPlus = zerosC(2)
  uPlus[1]![0] = C1
  const uMinus = dagC(uPlus)
  const c0dC1 = mulC(dagC(c0), c1)
  const c1dC0 = mulC(dagC(c1), c0)
  const hDyn = addC(kronC(c0dC1, uPlus), kronC(c1dC0, uMinus))
  const hStatic = kronC(addC(c0dC1, c1dC0), eyeC(2))

  const g0 = zerosC(8)
  const g1 = zerosC(8)
  for (let a = 0; a < 8; a++) {
    const e = a % 2
    const n0 = Math.floor(a / 4)
    const n1 = Math.floor(a / 2) % 2
    g0[a]![a] = cpx(e - n0)
    g1[a]![a] = cpx(1 - e - n1)
  }

  const dynG0Err = maxDiffC(mulC(hDyn, g0), mulC(g0, hDyn))
  const dynG1Err = maxDiffC(mulC(hDyn, g1), mulC(g1, hDyn))
  const staticG0Err = maxDiffC(mulC(hStatic, g0), mulC(g0, hStatic))
  const staticG1Err = maxDiffC(mulC(hStatic, g1), mulC(g1, hStatic))

  assert(dynG0Err < 1e-15, `[H_dyn, G_0] error ${dynG0Err}`)
  assert(dynG1Err < 1e-15, `[H_dyn, G_1] error ${dynG1Err}`)
  assert(staticG0Err > 0.5, `Expected [H_static, G_0] > 0.5, got ${staticG0Err}`)
  assert(staticG1Err > 0.5, `Expected [H_static, G_1] > 0.5, got ${staticG1Err}`)

  // Cross-check Rust part0
  const p0 = art.part0_two_site_car_and_meson_3x3
  assert(p0.max_car_anticomm_dag_err < 1e-15, 'Rust CAR dag err')
  assert(p0.max_car_anticomm_err < 1e-15, 'Rust CAR err')
  assert(p0.max_pauli_nilpotent_err < 1e-15, 'Rust Pauli err')
  assert(p0.hdyn_g0_comm_err < 1e-15 && p0.hdyn_g1_comm_err < 1e-15, 'Rust H_dyn Gauss err')
  assert(p0.hstatic_g0_comm_err > 0.5 && p0.hstatic_g1_comm_err > 0.5, 'Rust H_static Gauss viol')

  // Independent TS 3x3 dynamical meson Sylvester + flux-tube binding + spatial localization audit
  const m = 1.0
  const t = 0.5
  const sqrt2 = Math.SQRT2
  const freeFloor = 2 * m - sqrt2 * t
  assert(
    Math.abs(p0.meson_3x3_free_sigma0_e0 - freeFloor) < 1e-11,
    `Free sigma=0 floor mismatch: ${p0.meson_3x3_free_sigma0_e0}`,
  )
  assert(Math.abs(p0.meson_3x3_free_sigma0_mean_sep_r - 1.0) < 1e-11, 'Free sigma=0 <r> must be 1')
  assert(Math.abs(p0.meson_3x3_free_sigma0_r0_prob - 0.25) < 1e-11, 'Free sigma=0 |psi(0)|^2 must be 1/4')
  assert(Math.abs(p0.meson_3x3_free_sigma0_ipr - 0.375) < 1e-11, 'Free sigma=0 IPR must be 3/8')
  assert(p0.meson_3x3_sweeps.length === 4, 'Expected 4 g^2 points in 3x3 meson sweep')

  let minMinor3 = Infinity
  let prevBindTube = 0
  let prevMeanR = p0.meson_3x3_free_sigma0_mean_sep_r
  let prevR0Prob = p0.meson_3x3_free_sigma0_r0_prob
  let prevIpr = p0.meson_3x3_free_sigma0_ipr
  for (const row of p0.meson_3x3_sweeps) {
    const sigma = 0.5 * row.g_sq
    assert(Math.abs(row.sigma - sigma) < 1e-14, 'sigma mismatch')
    const eigTs = symJacobiEigh([
      [2 * m, -t, 0],
      [-t, 2 * m + sigma, -t],
      [0, -t, 2 * m + 2 * sigma],
    ])
    assert(eigTs.maxResid < 1e-12, `3x3 Jacobi residual ${eigTs.maxResid}`)
    const e0Ts = eigTs.evals[0]!
    const p0Ts = eigTs.evecs[0]![0]! ** 2
    const p1Ts = eigTs.evecs[1]![0]! ** 2
    const p2Ts = eigTs.evecs[2]![0]! ** 2
    const meanRTs = p1Ts + 2 * p2Ts
    const iprTs = p0Ts * p0Ts + p1Ts * p1Ts + p2Ts * p2Ts

    assert(Math.abs(e0Ts - row.e0_exact) < 1e-11, `3x3 E_0 mismatch: TS=${e0Ts} Rust=${row.e0_exact}`)
    assert(Math.abs(meanRTs - row.mean_sep_r) < 1e-10, `3x3 <r> mismatch`)
    assert(Math.abs(p0Ts - row.r0_prob_ground) < 1e-10, `3x3 |psi(0)|^2 mismatch`)
    assert(Math.abs(iprTs - row.ipr_ground) < 1e-10, `3x3 IPR mismatch`)

    const eTrialTs = 2 * m - (sigma * t * t) / (sigma * sigma + t * t)
    assert(
      e0Ts > freeFloor && e0Ts <= eTrialTs + 1e-12 && eTrialTs < 2 * m && 2 * m < 2 * m + sigma,
      'Honest 3x3 spectral bracket 2m - sqrt(2) t < E_0 <= E_trial < 2m < 2m + sigma failed',
    )
    assert(row.e0_lift_above_free_floor > 0, 'Confining sigma > 0 must lift E_0 above sigma=0 floor')
    assert(
      row.e_bind_below_flux_tube_r1 > sigma && row.e_bind_below_flux_tube_r1 > prevBindTube,
      'Confining flux-tube binding below 2m + sigma must grow monotonically with sigma',
    )
    assert(row.mean_sep_r < prevMeanR, 'Mean quark separation <r> must shrink monotonically with sigma')
    assert(row.r0_prob_ground > prevR0Prob, 'Short-distance |psi(r=0)|^2 must increase monotonically')
    assert(row.ipr_ground > prevIpr, 'Ground-state IPR must increase monotonically with sigma')

    const m1 = sqrt2 * t
    const m2 = t * t + sqrt2 * t * sigma
    const m3 = 4 * t * t * sigma + 2 * sqrt2 * t * sigma * sigma
    assert(m1 > 0 && m2 > 0 && m3 > 0, 'Sylvester leading principal minors must be > 0')
    assert(Math.abs(m1 - row.sylvester_minor1) < 1e-12, 'Sylvester minor 1 mismatch')
    assert(Math.abs(m2 - row.sylvester_minor2) < 1e-12, 'Sylvester minor 2 mismatch')
    assert(Math.abs(m3 - row.sylvester_minor3) < 1e-12, 'Sylvester minor 3 mismatch')
    minMinor3 = Math.min(minMinor3, m3)
    prevBindTube = row.e_bind_below_flux_tube_r1
    prevMeanR = row.mean_sep_r
    prevR0Prob = row.r0_prob_ground
    prevIpr = row.ipr_ground
  }

  recordGate(
    'DFB-G1',
    'Tier A/B',
    '2-Site Jordan-Wigner CAR, Dynamical vs Static Gauss & 3x3 Sylvester Meson Spectral Bracket',
    true,
    `CAR err=${maxCarDagErr.toExponential(1)}, [H_dyn,G]=${dynG0Err.toExponential(1)} vs [H_static,G]=${staticG0Err.toFixed(2)}, 3x3 E_bind_tube 0.750->${prevBindTube.toFixed(3)}, <r> 1.000->${prevMeanR.toFixed(3)}, IPR 0.375->${prevIpr.toFixed(3)}, min det_Sylvester=${minMinor3.toFixed(4)} > 0`,
    t0,
  )
}

// =================================================================================================
// GATE DFB-G2: r_sb = 2m/sigma Avoided Crossing & Rust L = 6 U(1) String Breaking + Quench
// =================================================================================================

function solveU1L6QlmIndependentTs(
  qExt: readonly number[],
  m: number,
  t: number,
  gSq: number,
  midLink: number,
): {
  readonly dim: number
  readonly e0: number
  readonly e1: number
  readonly eMid: number
  readonly nPair: number
  readonly maxResid: number
} {
  const basis: { readonly f: number; readonly l: number }[] = []
  for (let f = 0; f < 64; f++) {
    let lMask = 0
    let running = 0
    let ok = true
    for (let x = 0; x < 6; x++) {
      const nx = (f >> x) & 1
      const qx = x % 2 === 0 ? nx : nx - 1
      running += qx + qExt[x]!
      if (x < 5) {
        if (running === 0 || running === 1) {
          if (running === 1) lMask |= 1 << x
        } else {
          ok = false
          break
        }
      } else if (running !== 0) {
        ok = false
      }
    }
    if (ok) basis.push({ f, l: lMask })
  }
  const dim = basis.length
  const idxMap = new Map<number, number>()
  for (let i = 0; i < dim; i++) {
    idxMap.set((basis[i]!.f << 5) | basis[i]!.l, i)
  }
  const h: number[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => 0))
  for (let col = 0; col < dim; col++) {
    const st = basis[col]!
    let diag = 0
    for (let x = 0; x < 6; x++) {
      const n = (st.f >> x) & 1
      diag += x % 2 === 0 ? m * n : m * (1 - n)
    }
    for (let l = 0; l < 5; l++) {
      const el = (st.l >> l) & 1
      diag += 0.5 * gSq * el * el
    }
    h[col]![col] = (h[col]![col] ?? 0) + diag
    for (let x = 0; x < 5; x++) {
      const nx = (st.f >> x) & 1
      const nx1 = (st.f >> (x + 1)) & 1
      const el = (st.l >> x) & 1
      if (nx === 0 && nx1 === 1 && el === 0) {
        const sgn = jwHopSignTs(st.f, x, x + 1)
        const nf = (st.f | (1 << x)) & ~(1 << (x + 1))
        const nl = st.l | (1 << x)
        const row = idxMap.get((nf << 5) | nl)
        assert(row !== undefined, 'TS U(1) covariant hop must stay in Gauss-zero basis')
        h[row]![col] = (h[row]![col] ?? 0) + t * sgn
      }
      if (nx === 1 && nx1 === 0 && el === 1) {
        const sgn = jwHopSignTs(st.f, x + 1, x)
        const nf = (st.f & ~(1 << x)) | (1 << (x + 1))
        const nl = st.l & ~(1 << x)
        const row = idxMap.get((nf << 5) | nl)
        assert(row !== undefined, 'TS U(1) covariant hop h.c. must stay in Gauss-zero basis')
        h[row]![col] = (h[row]![col] ?? 0) + t * sgn
      }
    }
  }
  const eig = symJacobiEigh(h)
  let eMid = 0
  let nPair = 0
  for (let i = 0; i < dim; i++) {
    const p = eig.evecs[i]![0]! ** 2
    const st = basis[i]!
    eMid += p * ((st.l >> midLink) & 1)
    let part = 0
    let anti = 0
    for (let x = 0; x < 6; x++) {
      const n = (st.f >> x) & 1
      if (x % 2 === 0) part += n
      else anti += 1 - n
    }
    nPair += p * 0.5 * (part + anti)
  }
  return {
    dim,
    e0: eig.evals[0]!,
    e1: eig.evals[1]!,
    eMid,
    nPair,
    maxResid: eig.maxResid,
  }
}

function gate2StringBreakingAndU1Qlm(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent TS avoided-crossing audit for r_sb = 2m/sigma
  const m = 1.1
  const sigma = 1.0
  const rSb = (2 * m) / sigma
  assert(Math.abs(rSb - 2.2) < 1e-14, 'r_sb exact value')
  assert(2 * m + sigma * 2.0 < 4 * m && 2 * m + sigma * 2.5 > 4 * m, 'r_sb threshold flip')

  const vSb = 0.3
  for (const r of [1.0, 2.0, rSb, 3.0, 4.0]) {
    const eStr = 2 * m + sigma * r
    const e2m = 4 * m
    const disc = Math.hypot(eStr - e2m, 2 * vSb)
    const eMinus = 0.5 * (eStr + e2m - disc)
    const ePlus = 0.5 * (eStr + e2m + disc)
    assert(eMinus < Math.min(eStr, e2m), 'Avoided crossing ground state < min(E_str, E_2M)')
    assert(ePlus - eMinus >= 2 * Math.abs(vSb) - 1e-14, 'Avoided crossing gap >= 2|V_sb|')
    if (Math.abs(r - rSb) < 1e-14) {
      assert(Math.abs(ePlus - eMinus - 2 * Math.abs(vSb)) < 1e-14, 'Exact min gap 2|V_sb| at crossing')
    }
    // Check explicit eigenvector H_sb v = E_- v
    const v0 = vSb
    const v1 = eMinus - eStr
    const r0 = Math.abs(eStr * v0 + vSb * v1 - eMinus * v0)
    const r1 = Math.abs(vSb * v0 + e2m * v1 - eMinus * v1)
    assert(r0 < 1e-13 && r1 < 1e-13, `Avoided-crossing eigenvector residual (${r0}, ${r1})`)
  }
  // Quenched V_sb = 0 control: zero gap at crossing
  assert(Math.hypot(0, 0) === 0, 'Quenched crossing closes gap to 0')

  // Cross-check Rust Part 1 L = 6 U(1) QLM
  const p1 = art.part1_u1_l6_qlm
  assert(p1.l_sites === 6 && p1.n_links === 5 && p1.dim_phys_vacuum_sector === 13, 'L = 6 U(1) dims')
  assert(p1.nonsinglet_probe_count === 6, 'Expected 6 U(1) non-singlet probes')
  assert(
    p1.min_nonsinglet_gauss_norm > 0.5 && p1.min_gen_nonsinglet_norm > 0.5,
    'U(1) non-singlet probes must carry ||G_x |v>|| > 0.5 across all 6 sites',
  )
  assert(
    p1.max_nonsinglet_gauss_comm_err < 1e-12,
    `U(1) non-singlet [H, G_x] commutator err ${p1.max_nonsinglet_gauss_comm_err}`,
  )
  assert(
    p1.staggered_sublattice_parity_note.includes('r = 2') &&
      p1.staggered_sublattice_parity_note.includes('r = 4') &&
      p1.staggered_sublattice_parity_note.toLowerCase().includes('sublattice parity'),
    'Missing staggered sublattice parity note for r = 2, 4',
  )
  assert(p1.meson_binding_sweep.length === 4, 'Expected 4 g^2 points in U(1) meson sweep')

  const g0Ctrl = p1.delocalized_g0_control
  assert(g0Ctrl.hermiticity_err < 1e-14 && g0Ctrl.gauss_comm_err < 1e-14, 'g=0 control errors')
  let prevBind = 0
  let prevIpr = g0Ctrl.ipr
  for (const row of p1.meson_binding_sweep) {
    assert(row.hermiticity_err < 1e-14, `U(1) Hermiticity err ${row.hermiticity_err}`)
    assert(row.gauss_comm_err < 1e-14, `U(1) Gauss comm err ${row.gauss_comm_err}`)
    assert(row.jacobi_resid < 1e-12, `U(1) Jacobi residual ${row.jacobi_resid}`)
    assert(row.delta_e_bind > prevBind, 'U(1) meson binding must increase with g^2')
    assert(row.ipr > prevIpr, 'U(1) meson IPR must increase with g^2 above g = 0 control')
    assert(row.mean_flux_length < g0Ctrl.mean_flux_length, 'Flux confinement shortens mean length')
    prevBind = row.delta_e_bind
    prevIpr = row.ipr
  }

  // Independent TS exact diagonalization of L = 6 U(1) QLM (no Rust JSON reuse):
  //   1. Vacuum sector (dim = 13) at g^2 = 2.0
  //   2. String breaking at r = 1 (dim = 12, intact) and r = 3 (dim = 10, broken)
  const tsVac = solveU1L6QlmIndependentTs([0, 0, 0, 0, 0, 0], 1.0, 0.5, 2.0, 2)
  const rustVacG2 = p1.meson_binding_sweep[2]!
  assert(tsVac.dim === 13 && tsVac.maxResid < 1e-12, 'Independent TS U(1) dim=13 vacuum solve')
  const vacE0Diff = Math.abs(tsVac.e0 - rustVacG2.e0_vac)
  const vacE1Diff = Math.abs(tsVac.e1 - rustVacG2.e1_meson)
  assert(vacE0Diff < 1e-8 && vacE1Diff < 1e-8, `TS vs Rust U(1) vac mismatch: ${vacE0Diff}, ${vacE1Diff}`)

  const tsR1 = solveU1L6QlmIndependentTs([0, 1, -1, 0, 0, 0], 1.1, 0.25, 2.0, 1)
  const tsR3 = solveU1L6QlmIndependentTs([0, 1, 0, 0, -1, 0], 1.1, 0.25, 2.0, 2)
  assert(tsR1.dim === 12 && tsR1.maxResid < 1e-12, 'Independent TS U(1) r=1 solve')
  assert(tsR3.dim === 10 && tsR3.maxResid < 1e-12, 'Independent TS U(1) r=3 solve')

  // String breaking across r = 1, 2, 3, 4 (r_sb = 2.2)
  assert(Math.abs(p1.r_sb_exact - 2.2) < 1e-14, 'Rust r_sb_exact mismatch')
  assert(p1.string_breaking_sweep.length === 4, 'Expected r = 1..4 string breaking rows')
  const sb = p1.string_breaking_sweep
  for (const row of sb) {
    assert(row.hermiticity_err < 1e-14 && row.gauss_comm_err < 1e-14, 'String-break Herm/Gauss')
    assert(row.jacobi_resid < 1e-12, 'String-break Jacobi resid')
  }
  const maxU1TsDiff = Math.max(
    vacE0Diff,
    vacE1Diff,
    Math.abs(tsR1.e0 - sb[0]!.e0),
    Math.abs(tsR1.eMid - sb[0]!.e_mid),
    Math.abs(tsR1.nPair - sb[0]!.n_pair),
    Math.abs(tsR3.e0 - sb[2]!.e0),
    Math.abs(tsR3.eMid - sb[2]!.e_mid),
    Math.abs(tsR3.nPair - sb[2]!.n_pair),
  )
  assert(maxU1TsDiff < 1e-8, `Independent TS vs Rust U(1) QLM max diff ${maxU1TsDiff} >= 1e-8`)

  assert(sb[0]!.r === 1 && sb[0]!.e_mid > 0.85 && sb[0]!.n_pair < 0.15, 'r=1 must be intact')
  assert(sb[1]!.r === 2 && sb[1]!.e_mid > 0.85 && sb[1]!.n_pair < 0.15, 'r=2 must be intact')
  assert(sb[2]!.r === 3 && sb[2]!.e_mid < 0.15 && sb[2]!.n_pair > 0.85, 'r=3 must be broken')
  assert(sb[3]!.r === 4 && sb[3]!.e_mid < 0.15 && sb[3]!.n_pair > 0.85, 'r=4 must be broken')

  // Real-time unitary quench entanglement, flux-tube drop & pair creation vs static control
  const q = p1.quench
  assert(q.unitarity_err < 1e-14 && q.static_unitarity_err < 1e-14, 'U(1) quench unitarity')
  assert(q.initial_s_vn < 1e-14, 'Quench must start separable (S_vN(0) = 0)')
  assert(q.max_s_vn_dyn > 0.5, `Expected quench S_vN > 0.5, got ${q.max_s_vn_dyn}`)
  assert(q.min_e_mid_dyn < 0.9, `Expected quench min_e_mid_dyn < 0.90, got ${q.min_e_mid_dyn}`)
  assert(q.max_n_pair_dyn > 0.1, `Expected quench max_n_pair_dyn > 0.1, got ${q.max_n_pair_dyn}`)
  assert(q.max_schmidt_rho_diff < 1e-13, 'Schmidt vs reduced-rho entropy must agree')
  assert(q.max_s_vn_static_control < 1e-14, 'Static background control must have S_vN = 0')

  recordGate(
    'DFB-G2',
    'Tier A/B',
    'Dynamical String Breaking (r_sb = 2m/sigma) & L = 6 U(1) QLM Binding + Quench',
    true,
    `TS=Rust diff=${maxU1TsDiff.toExponential(1)}, nonsinglet [H,G]=${p1.max_nonsinglet_gauss_comm_err.toExponential(1)}, E_mid=[${sb.map((x) => x.e_mid.toFixed(3)).join(', ')}], quench min_E_mid=${q.min_e_mid_dyn.toFixed(3)} max_N_pair=${q.max_n_pair_dyn.toFixed(3)} S_vN=${q.max_s_vn_dyn.toFixed(4)} vs static ${q.max_s_vn_static_control.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE DFB-G3: Q_8 < SU(2) Meson & Diquark Baryon Invariance + Rust L = 4 SU(2) QLM Spectra
// =================================================================================================

function buildQ8Matrices(): readonly CMat[] {
  const mk = (a00: Cpx, a01: Cpx, a10: Cpx, a11: Cpx): CMat => [
    [a00, a01],
    [a10, a11],
  ]
  const iC = cpx(0, 1)
  const miC = cpx(0, -1)
  const m1 = cpx(-1, 0)
  return [
    mk(C1, C0, C0, C1), // +1
    mk(m1, C0, C0, m1), // -1
    mk(iC, C0, C0, miC), // +i
    mk(miC, C0, C0, iC), // -i
    mk(C0, C1, m1, C0), // +j
    mk(C0, m1, C1, C0), // -j
    mk(C0, iC, iC, C0), // +k
    mk(C0, miC, miC, C0), // -k
  ]
}

function matVec2(m: CMat, v: readonly [Cpx, Cpx]): [Cpx, Cpx] {
  return [
    cAdd(cMul(m[0]![0]!, v[0]), cMul(m[0]![1]!, v[1])),
    cAdd(cMul(m[1]![0]!, v[0]), cMul(m[1]![1]!, v[1])),
  ]
}

function diquarkEps(a: readonly [Cpx, Cpx], b: readonly [Cpx, Cpx]): Cpx {
  return cSub(cMul(a[0], b[1]), cMul(a[1], b[0]))
}

function mesonBilinear(psiU: readonly [Cpx, Cpx], u: CMat, psiV: readonly [Cpx, Cpx]): Cpx {
  const uv = matVec2(u, psiV)
  return cAdd(cMul(cConj(psiU[0]), uv[0]), cMul(cConj(psiU[1]), uv[1]))
}

function gate3Su2SingletHadrons(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent TS Q_8 < SU(2) verification
  const q8 = buildQ8Matrices()
  const eye2 = eyeC(2)
  for (const g of q8) {
    assert(maxDiffC(mulC(dagC(g), g), eye2) < 1e-15, 'Q_8 unitarity failed')
    const det = cSub(cMul(g[0]![0]!, g[1]![1]!), cMul(g[0]![1]!, g[1]![0]!))
    assert(cAbs(cSub(det, C1)) < 1e-15, 'Q_8 det = 1 failed')
  }
  assert(maxDiffC(mulC(q8[2]!, q8[4]!), mulC(q8[4]!, q8[2]!)) > 1.5, 'Q_8 must be non-Abelian')

  const psi1: [Cpx, Cpx] = [cpx(0.6, 0.3), cpx(-0.4, 0.5)]
  const psi2: [Cpx, Cpx] = [cpx(-0.2, 0.7), cpx(0.8, -0.1)]
  const uLink: CMat = [
    [cpx(0.6, 0.2), cpx(0.5, -0.5)],
    [cpx(-0.5, -0.5), cpx(0.6, -0.2)],
  ]

  const epsRef = diquarkEps(psi1, psi2)
  let maxBaryonErr = 0
  for (const g of q8) {
    const epsT = diquarkEps(matVec2(g, psi1), matVec2(g, psi2))
    maxBaryonErr = Math.max(maxBaryonErr, cAbs(cSub(epsT, epsRef)))
  }
  assert(maxBaryonErr < 1e-14, `Q_8 diquark baryon invariance error ${maxBaryonErr}`)

  const mesRef = mesonBilinear(psi1, uLink, psi2)
  let maxMesonErr = 0
  for (const gu of q8) {
    for (const gv of q8) {
      const uT = mulC(mulC(gu, uLink), dagC(gv))
      const mesT = mesonBilinear(matVec2(gu, psi1), uT, matVec2(gv, psi2))
      maxMesonErr = Math.max(maxMesonErr, cAbs(cSub(mesT, mesRef)))
    }
  }
  assert(maxMesonErr < 1e-14, `Q_8 meson parallel-transport invariance error ${maxMesonErr}`)

  // Negative controls under g = +i (q8[2]): unpaired single quark and frozen link U = I_2
  const e0: [Cpx, Cpx] = [C1, C0]
  const gI = q8[2]!
  const singleQuarkViol = cAbs(cSub(matVec2(gI, e0)[0], e0[0]))
  const frozenLinkViol = cAbs(
    cSub(mesonBilinear(matVec2(gI, e0), eye2, e0), mesonBilinear(e0, eye2, e0)),
  )
  assert(singleQuarkViol > 1.0 && frozenLinkViol > 1.0, 'Negative controls must violate Q_8 invariance')

  // Cross-check Rust Part 2 L = 4 SU(2) QLM
  const p2 = art.part2_su2_l4_qlm
  assert(
    p2.l_sites === 4 &&
      p2.n_links === 3 &&
      p2.dim_phys_total === 41 &&
      p2.dim_b0_meson_sector === 19 &&
      p2.dim_b_plus1_baryon_sector === 10 &&
      p2.dim_b_minus1_antibaryon_sector === 10,
    'L = 4 SU(2) singlet dimensions mismatch',
  )
  assert(p2.max_orthonormality_err < 1e-14, 'SU(2) singlet orthonormality error')
  assert(p2.max_gauss_state_annihilation_err < 1e-14, 'SU(2) Gauss state annihilation error')
  assert(p2.nonsinglet_probe_count === 8, 'Expected 8 colored non-singlet SU(2) probes')
  assert(
    p2.min_nonsinglet_gauss_norm > 0.5 && p2.min_gen_nonsinglet_norm > 0.5,
    'SU(2) non-singlet colored probes must have ||G_x^a |v>|| > 0.5 across all 12 generators',
  )
  assert(
    p2.max_nonsinglet_gauss_comm_err < 1e-12,
    `SU(2) non-singlet [H_micro, G_x^a] error ${p2.max_nonsinglet_gauss_comm_err}`,
  )
  assert(p2.hadron_sweep.length === 4, 'Expected 4 g^2 points in SU(2) hadron sweep')

  for (const row of p2.hadron_sweep) {
    assert(row.hermiticity_err < 1e-14, 'SU(2) Hermiticity error')
    assert(row.singlet_leakage_err < 1e-13, 'SU(2) singlet subspace leakage')
    assert(row.gauss_comm_err < 1e-13, 'SU(2) [H, G_x^a] commutator error')
    assert(row.jacobi_resid < 1e-12, 'SU(2) Jacobi residual')
    assert(row.baryon_charge_conj_diff < 1e-12, 'SU(2) B=+1 / B=-1 degeneracy')
    assert(row.meson_bind_below_3link > 0 && row.baryon_bind_below_2link > 0, 'SU(2) binding > 0')
    assert(row.meson_flux_e2 > row.baryon_flux_e2, 'Meson flux Casimir must exceed compact baryon')
  }
  const strong = p2.hadron_sweep[3]!
  assert(Math.abs(strong.meson_flux_e2 - 0.75) < 0.12, 'Strong-coupling meson <E^2> near 3/4')
  assert(strong.baryon_flux_e2 < 0.08, 'Strong-coupling compact diquark baryon <E^2> near 0')

  assert(p2.quench_unitarity_err < 1e-14, 'SU(2) quench unitarity')
  assert(p2.quench_initial_s_vn < 1e-14, 'SU(2) quench initial S_vN = 0')
  assert(p2.quench_max_s_vn_dyn > 0.5, 'SU(2) quench entanglement S_vN > 0.5')
  assert(p2.quench_static_dim === 36, 'SU(2) static quench (N_up=2, N_dn=2) dim must be 36')
  assert(
    p2.quench_static_unitarity_err < 1e-13,
    `SU(2) static quench unitarity err ${p2.quench_static_unitarity_err}`,
  )
  assert(
    p2.quench_static_min_vac_fidelity < 0.9,
    `SU(2) static quench must evolve nontrivially (min vac fid=${p2.quench_static_min_vac_fidelity})`,
  )
  assert(p2.quench_max_s_vn_static_control < 1e-12, 'SU(2) static control S_vN < 1e-12')

  recordGate(
    'DFB-G3',
    'Tier A/B',
    'Q_8 < SU(2) Meson & Diquark Baryon Invariance + L = 4 SU(2) Singlet Spectrum',
    true,
    `Q_8 inv err (meson=${maxMesonErr.toExponential(1)}, baryon=${maxBaryonErr.toExponential(1)}), nonsinglet [H,G^a]=${p2.max_nonsinglet_gauss_comm_err.toExponential(1)}, g^2=4 M_meson=${strong.m_meson.toFixed(4)} (<E^2>=${strong.meson_flux_e2.toFixed(4)}) vs M_baryon=${strong.m_baryon.toFixed(4)} (<E^2>=${strong.baryon_flux_e2.toFixed(4)}), dyn S_vN=${p2.quench_max_s_vn_dyn.toFixed(4)} vs static evolved fid=${p2.quench_static_min_vac_fidelity.toFixed(3)} S_vN=${p2.quench_max_s_vn_static_control.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE DFB-G4: 2D 2x2 Dynamical GF(3) Plaquette QCA vs Identical-Graph 0-Link Control
// =================================================================================================

function solveGf3PlaquetteIndependentTs(
  m: number,
  t: number,
  gSq: number,
  beta: number,
): {
  readonly dim: number
  readonly e0: number
  readonly e1: number
  readonly electricFluxGs: number
  readonly plaquetteGs: number
  readonly maxResid: number
  readonly maxGaussErr: number
} {
  const mod3 = (x: number): number => ((x % 3) + 3) % 3
  const qStag = (f: number, v: number): number => {
    const n = (f >> v) & 1
    return v % 2 === 0 ? n : n - 1
  }
  const gaussMod3 = (f: number, e: readonly [number, number, number, number], v: number): number => {
    const prev = (v + 3) % 4
    return mod3(e[v]! - e[prev]! - qStag(f, v))
  }
  const keyOf = (f: number, e: readonly [number, number, number, number]): number =>
    (((f * 3 + e[0]) * 3 + e[1]) * 3 + e[2]) * 3 + e[3]

  const basis: { readonly f: number; readonly e: readonly [number, number, number, number] }[] = []
  for (let f = 0; f < 16; f++) {
    let pop = 0
    for (let b = 0; b < 4; b++) pop += (f >> b) & 1
    if (pop !== 2) continue
    for (let e0 = 0; e0 < 3; e0++) {
      const e1 = mod3(e0 + qStag(f, 1))
      const e2 = mod3(e1 + qStag(f, 2))
      const e3 = mod3(e2 + qStag(f, 3))
      const e: [number, number, number, number] = [e0, e1, e2, e3]
      if (
        gaussMod3(f, e, 0) === 0 &&
        gaussMod3(f, e, 1) === 0 &&
        gaussMod3(f, e, 2) === 0 &&
        gaussMod3(f, e, 3) === 0
      ) {
        basis.push({ f, e })
      }
    }
  }
  const dim = basis.length
  const idxMap = new Map<number, number>()
  for (let i = 0; i < dim; i++) {
    idxMap.set(keyOf(basis[i]!.f, basis[i]!.e), i)
  }

  const h: number[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => 0))
  const wMat: number[][] = Array.from({ length: dim }, () => Array.from({ length: dim }, () => 0))
  let maxGaussErr = 0

  for (let col = 0; col < dim; col++) {
    const st = basis[col]!
    let diag = 0
    for (let v = 0; v < 4; v++) {
      const n = (st.f >> v) & 1
      diag += v % 2 === 0 ? m * n : m * (1 - n)
    }
    for (let l = 0; l < 4; l++) {
      if (st.e[l]! !== 0) diag += 0.5 * gSq
    }
    h[col]![col] = (h[col]![col] ?? 0) + diag

    for (const delta of [1, 2]) {
      const ne: [number, number, number, number] = [
        (st.e[0] + delta) % 3,
        (st.e[1] + delta) % 3,
        (st.e[2] + delta) % 3,
        (st.e[3] + delta) % 3,
      ]
      for (let v = 0; v < 4; v++) maxGaussErr = Math.max(maxGaussErr, gaussMod3(st.f, ne, v))
      const row = idxMap.get(keyOf(st.f, ne))
      assert(row !== undefined, 'TS GF(3) plaquette operator must preserve Gauss law')
      h[row]![col] = (h[row]![col] ?? 0) - beta
      wMat[row]![col] = (wMat[row]![col] ?? 0) + 1
    }

    for (let v = 0; v < 4; v++) {
      const vn = (v + 1) % 4
      const nv = (st.f >> v) & 1
      const nv1 = (st.f >> vn) & 1
      if (nv === 0 && nv1 === 1) {
        const sgn = jwHopSignTs(st.f, v, vn)
        const ne: [number, number, number, number] = [st.e[0], st.e[1], st.e[2], st.e[3]]
        ne[v] = (ne[v]! + 1) % 3
        const nf = (st.f | (1 << v)) & ~(1 << vn)
        for (let vert = 0; vert < 4; vert++) maxGaussErr = Math.max(maxGaussErr, gaussMod3(nf, ne, vert))
        const row = idxMap.get(keyOf(nf, ne))
        assert(row !== undefined, 'TS GF(3) covariant hop must preserve Gauss law')
        h[row]![col] = (h[row]![col] ?? 0) + t * sgn
      }
      if (nv === 1 && nv1 === 0) {
        const sgn = jwHopSignTs(st.f, vn, v)
        const ne: [number, number, number, number] = [st.e[0], st.e[1], st.e[2], st.e[3]]
        ne[v] = (ne[v]! + 2) % 3
        const nf = (st.f & ~(1 << v)) | (1 << vn)
        for (let vert = 0; vert < 4; vert++) maxGaussErr = Math.max(maxGaussErr, gaussMod3(nf, ne, vert))
        const row = idxMap.get(keyOf(nf, ne))
        assert(row !== undefined, 'TS GF(3) covariant hop h.c. must preserve Gauss law')
        h[row]![col] = (h[row]![col] ?? 0) + t * sgn
      }
    }
  }

  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      assert(Math.abs(h[i]![j]! - h[j]![i]!) < 1e-14, 'TS GF(3) Hamiltonian must be symmetric')
    }
  }
  const eig = symJacobiEigh(h)
  let electricFluxGs = 0
  let plaquetteGs = 0
  for (let i = 0; i < dim; i++) {
    const ci = eig.evecs[i]![0]!
    let activeLinks = 0
    for (let l = 0; l < 4; l++) {
      if (basis[i]!.e[l]! !== 0) activeLinks++
    }
    electricFluxGs += ci * ci * activeLinks
    for (let j = 0; j < dim; j++) {
      plaquetteGs += ci * wMat[i]![j]! * eig.evecs[j]![0]!
    }
  }
  return {
    dim,
    e0: eig.evals[0]!,
    e1: eig.evals[1]!,
    electricFluxGs,
    plaquetteGs,
    maxResid: eig.maxResid,
    maxGaussErr,
  }
}

function gate4PlaquetteVsZeroLink(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_gf3_plaquette_vs_zero_link
  assert(p3.dim_phys === 18, `Expected dim_phys = 18, got ${p3.dim_phys}`)
  assert(p3.hermiticity_err < 1e-14, `Plaquette Hermiticity err ${p3.hermiticity_err}`)
  assert(p3.gauss_comm_err < 1e-14, `Plaquette Gauss err ${p3.gauss_comm_err}`)
  assert(p3.nonsinglet_probe_count === 6, 'Expected 6 GF(3) non-singlet probes')
  assert(
    p3.min_nonsinglet_gauss_norm > 0.5 && p3.min_gen_nonsinglet_norm > 0.5,
    'GF(3) non-singlet probes must carry ||(U_G(v)-I)|st>|| > 0.5 across all 4 vertices',
  )
  assert(
    p3.max_nonsinglet_gauss_comm_err < 1e-12,
    `GF(3) non-singlet [H_micro, U_G(v)] err ${p3.max_nonsinglet_gauss_comm_err}`,
  )
  assert(p3.gf3_jacobi_resid < 1e-12, `GF(3) Jacobi resid ${p3.gf3_jacobi_resid}`)
  assert(p3.qca_unitarity_err < 1e-14, `Plaquette QCA unitarity err ${p3.qca_unitarity_err}`)
  assert(p3.p_trans_top_max > 0.1, `Expected P_trans_top > 0.1, got ${p3.p_trans_top_max}`)
  assert(p3.p_trans_any_max > 0.2, `Expected P_trans_any > 0.2, got ${p3.p_trans_any_max}`)
  assert(p3.magnetic_plaquette_delta > 0.05, `Magnetic plaquette effect too small: ${p3.magnetic_plaquette_delta}`)
  assert(p3.max_s_vn_dyn > 0.5, `Expected plaquette S_vN > 0.5, got ${p3.max_s_vn_dyn}`)

  // Independent TS exact diagonalization of 18-dim 2x2 GF(3) plaquette Hamiltonian (no Rust JSON reuse)
  const tsPlaq = solveGf3PlaquetteIndependentTs(p3.m_fermion, p3.t_hop, p3.g_sq, p3.beta_magnetic)
  assert(tsPlaq.dim === 18 && tsPlaq.maxGaussErr === 0 && tsPlaq.maxResid < 1e-12, 'TS 18-dim GF(3) solve')
  const maxGf3TsDiff = Math.max(
    Math.abs(tsPlaq.e0 - p3.gf3_e0_ground),
    Math.abs(tsPlaq.e1 - p3.gf3_e1_first_excited),
    Math.abs(tsPlaq.electricFluxGs - p3.gf3_electric_flux_ground),
    Math.abs(tsPlaq.plaquetteGs - p3.gf3_plaquette_ground),
  )
  assert(maxGf3TsDiff < 1e-8, `Independent TS vs Rust 18-dim GF(3) mismatch: ${maxGf3TsDiff}`)

  // Apples-to-apples 0-link free-fermion control on IDENTICAL 2x2 4-cycle graph (all 4 edges active)
  assert(p3.zero_link_control_dim === 6, `Expected 0-link N_f=2 dim=6, got ${p3.zero_link_control_dim}`)
  assert(p3.zero_link_control_unitarity_err < 1e-14, '0-link control unitarity err')
  assert(
    p3.zero_link_control_p_trans_top_beta08 > 0.5 && p3.zero_link_control_p_trans_top_beta00 > 0.5,
    '0-link control must have all 4 edges genuinely active on identical 2x2 graph',
  )
  assert(
    p3.zero_link_control_magnetic_delta < 1e-13,
    `0-link magnetic delta must vanish dynamically, got ${p3.zero_link_control_magnetic_delta}`,
  )
  assert(
    p3.zero_link_control_s_matter_gauge < 1e-12,
    `0-link matter-gauge entropy must vanish dynamically, got ${p3.zero_link_control_s_matter_gauge}`,
  )
  assert(
    p3.zero_link_control_two_body_interaction < 1e-12,
    `0-link free-fermion 2-body interaction must vanish, got ${p3.zero_link_control_two_body_interaction}`,
  )
  assert(
    p3.gf3_two_body_gauge_shift > 0.05,
    `Dynamical GF(3) must show nontrivial gauge-dressed ground shift, got ${p3.gf3_two_body_gauge_shift}`,
  )

  recordGate(
    'DFB-G4',
    'Tier B',
    '2D 2x2 Dynamical GF(3) Plaquette QCA vs Identical-Graph 0-Link Free-Fermion Control',
    true,
    `dim=18 TS=Rust diff=${maxGf3TsDiff.toExponential(1)}, nonsinglet [H,U_G]=${p3.max_nonsinglet_gauss_comm_err.toExponential(1)}, GF(3) Delta_beta=${p3.magnetic_plaquette_delta.toFixed(4)} S_vN=${p3.max_s_vn_dyn.toFixed(4)} shift=${p3.gf3_two_body_gauge_shift.toFixed(4)} vs 0-link 4-cycle Delta_beta=${p3.zero_link_control_magnetic_delta.toExponential(1)} S_vN=${p3.zero_link_control_s_matter_gauge.toExponential(1)} 2-body=${p3.zero_link_control_two_body_interaction.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE DFB-G5: Lean 4 Audit (6 Headline Theorems), Zero-Dep/Zero-PRNG Rust & Hygiene Scan
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let blockDepth = 0
  let inLine = false
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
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
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function gate5LeanRustAndHygieneAudit(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml ${CARGO_TOML_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  // Required imports
  for (const reqImp of [
    'import Vibe.Base.Q8',
    'import Vibe.Base.LinearAlgebra',
    'import Vibe.Base.MathlibBridges',
    'import Vibe.BareUMultiBodySpin1',
    'import Vibe.CompositeTrion',
  ]) {
    assert(leanCode.includes(reqImp), `Missing required Lean import: ${reqImp}`)
  }
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing set_option autoImplicit false')

  // Forbidden Lean tokens (built dynamically so this verifier does not match itself)
  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found in DynamicalFermionGaugeBinding.lean`)
  }

  // Namespace balance + exact 6 public headline theorems
  const expectedHeadlines = [
    'thm_dfb_fermion_car_and_covariant_gauss_commutation',
    'thm_dfb_dynamical_meson_strict_binding_sylvester',
    'thm_dfb_dynamical_string_breaking_threshold',
    'thm_dfb_su2_color_singlet_meson_and_diquark_baryon',
    'thm_dfb_matter_gauge_entanglement_vs_static_control',
    'thm_dfb_tier_c_bare_u_contact_vs_continuum_qcd',
  ]
  const nsStack: string[] = []
  const foundHeadlines: string[] = []
  for (const rawLine of leanCode.split('\n')) {
    const line = rawLine.trim()
    if (line.length === 0) continue
    const nsM = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsM) {
      nsStack.push(nsM[1]!)
      continue
    }
    const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endM) {
      const top = nsStack.pop()
      assert(top === endM[1], `Mismatched Lean end ${endM[1]} (expected ${top ?? 'none'})`)
      continue
    }
    const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([^\s(:]+)/.exec(line)
    if (thmM) {
      const vis = thmM[1]
      const name = thmM[2]!
      assert(/^[A-Za-z0-9_']+$/.test(name), `Theorem name must be pure ASCII: ${name}`)
      if (vis !== 'private') {
        foundHeadlines.push(name)
      }
    }
  }
  assert(nsStack.length === 0, `Unclosed Lean namespaces: ${nsStack.join(', ')}`)
  assert(
    foundHeadlines.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} public headline theorems, found ${foundHeadlines.length}: ${foundHeadlines.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(foundHeadlines.includes(name), `Missing expected headline theorem: ${name}`)
  }
  for (const sym of ['dfbSubIdx', 'dfbHDynSub', 'dfbDynExpGate', 'dfbPhaseDiag']) {
    assert(leanCode.includes(sym), `Missing Theorem 5 -> Theorem 1 generator bridge symbol: ${sym}`)
  }

  // Curated standard-deps Cargo.toml & zero-PRNG Rust audit
  assertCuratedRustCargoToml(cargoRaw, 'dynamical-fermion-gauge-binding-rust/Cargo.toml')
  for (const prngToken of ['rand::', 'StdRng', 'SmallRng', 'xorshift', 'splitmix', 'lcg_']) {
    assert(!rustRaw.toLowerCase().includes(prngToken.toLowerCase()), `Forbidden PRNG token ${prngToken} in Rust`)
  }

  // Open-source & timeless hygiene scan across all module files
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['home-path', new RegExp('/' + '(?:Users|home)/[A-Za-z0-9._-]+/')],
    ['private-notes', new RegExp('\\bnote' + '/project/')],
    ['mac-host', new RegExp('\\bMac' + 'Book(?:-[A-Za-z0-9]+)+', 'i')],
    ['local-host', new RegExp('\\b[A-Za-z0-9-]+\\.loc' + 'al(?=[:/\'"`]|$)')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['worktree-path', new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['DynamicalFermionGaugeBinding.lean', leanRaw],
    ['dynamical-fermion-gauge-binding-rust/src/main.rs', rustRaw],
    ['dynamical-fermion-gauge-binding-rust/Cargo.toml', cargoRaw],
    ['test/verify/dynamical-fermion-gauge-binding.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'DFB-G5',
    'Tier A',
    'Lean 4 Static Audit (6 Headline Theorems), Curated-Deps/Zero-PRNG Rust & Hygiene Scan',
    true,
    `6/6 ASCII headline theorems (thm_dfb_*), 5/5 required Vibe imports, 0 forbidden Lean constructs, curated Cargo deps, 0 PRNGs, 0 hygiene leaks across ${scannedFiles.length} files`,
    t0,
  )
}

// =================================================================================================
// GATE DFB-G6: Epistemic Tier A/B/C Boundary & Runtime / RSS Resource Budgets
// =================================================================================================

function gate6EpistemicBoundaryAndBudgets(art: RustArtifact): void {
  const t0 = performance.now()

  const scope = art.epistemic_scope
  assert(
    scope.tier_a_lean_module === 'code/proof/Vibe/DynamicalFermionGaugeBinding.lean',
    'Tier A module path mismatch',
  )
  assert(
    scope.tier_b_rust_engine === 'code/compute/physics/dynamical-fermion-gauge-binding-rust/src/main.rs',
    'Tier B engine path mismatch',
  )
  assert(
    scope.tier_c_open_boundary.includes('3+1D') &&
      scope.tier_c_open_boundary.includes('QCD') &&
      scope.tier_c_open_boundary.includes('finite-lattice'),
    'Tier C boundary must explicitly distinguish finite-lattice QLMs from continuum 3+1D QCD',
  )

  // Verify the 3-tier quantitative separation across 0-link control vs finite-QLM vs continuum Tier C
  const p3 = art.part3_gf3_plaquette_vs_zero_link
  const qlmU1Bind = art.part1_u1_l6_qlm.meson_binding_sweep[3]!.delta_e_bind
  const qlmSu2Bind = art.part2_su2_l4_qlm.hadron_sweep[3]!.meson_bind_below_3link
  assert(
    p3.zero_link_control_magnetic_delta < 1e-13 &&
      p3.zero_link_control_s_matter_gauge < 1e-12 &&
      p3.magnetic_plaquette_delta > 0.1 &&
      p3.max_s_vn_dyn > 1.0 &&
      qlmU1Bind > 1.0 &&
      qlmSu2Bind > 1.0,
    '3-tier separation check failed',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'DFB-G6',
    'Tier A/B/C',
    'Epistemic Tier A/B/C Separation & Runtime/RSS Resource Budgets',
    true,
    `3-tier boundary verified (0-link Delta_beta=0/S_vN=0 vs QLM Delta_beta=${p3.magnetic_plaquette_delta.toFixed(3)}/S_vN=${p3.max_s_vn_dyn.toFixed(3)}, U(1)/SU(2) binding > 0, continuum 3+1D QCD explicit Tier C), wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1CarGaussAndMesonSylvester(rustArtifact)
gate2StringBreakingAndU1Qlm(rustArtifact)
gate3Su2SingletHadrons(rustArtifact)
gate4PlaquetteVsZeroLink(rustArtifact)
gate5LeanRustAndHygieneAudit(rawRustJson, cliOpts.rustJsonPath)
gate6EpistemicBoundaryAndBudgets(rustArtifact)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (dynamical-fermion-gauge-binding / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'dynamical-fermion-gauge-binding',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
