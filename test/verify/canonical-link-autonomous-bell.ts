// =================================================================================================
// CANONICAL MULTI-SITE LINK-BEARING QCA & RECEIVER-FREE AUTONOMOUS MESON BELL VERIFICATION SUITE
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
//   - CLA-G1: Independent TS single-particle discrete brickwork QCA on 6-vertex closed-ring (4374-dim)
//             and 4-vertex closed-plaquette (324-dim) U_canon = U_plaq U_odd U_even U_elec: exact
//             unitarity, all-vertex local Gauss commutation (singlet + colored non-singlet), bare-hop
//             Gauss violation, strict matter-projector light cones (noting global weight-6 1D U_plaq),
//             vacuum-link static identity limit, full non-Eisenstein Z[zeta_9] star-ring checks, and
//             exact BigInt Z[zeta_9][1/6] multi-beat norm, Gauss & reversal check.
//   - CLA-G2: Independent TS 3x3 relative-coordinate confining dimer Jacobi check (binding gap,
//             Schur co-tunneling J_eff = 4 J^2 / g^2, quantitative P_bound lower bound), exact L = 13
//             zero-background-charge (q_bg = 0 everywhere) Gauss verification, unrestricted 81-dim
//             L = 3 microscopic Gauss commutation [H_cov, G_v] = 0 vs bare violation, and independent
//             continuous-time Miller-Bessel Chebyshev evolution on L = 13 matching Rust Jacobi to < 1e-11
//             at BOTH fixed analytic t_pred (zero scanning) and peak-scanned t_eval.
//   - CLA-G3: Independent TS 9x9 analytic V = 1 spin-factorized arrival-loss Bell evaluation across all
//             g^2 rows at BOTH fixed t_pred and t_eval (receiver-free q_bg = 0 meson S > 2.50 & J > 0
//             at g^2 = 40) PLUS all three negative controls: unconfined g^2 = 0 dissociation, single
//             colored quark own-time peak scan (free g^2 = 0 ballistic arrival > 0.85 proving zero hidden
//             barrier vs confined g^2 >= 5 all-time trapping), and isotropic k = 0 meson on 9-vertex 2D
//             4-arm cross (eta <= 1/4 < 2/3, 4-arm symmetry err < 1e-14).
//   - CLA-G4: Independent TS finite quasi-1D 2-row hard-walled 2x4 3-plaquette strip (8 vertices,
//             10 edges, 3 square plaquettes, exact full GF(3) Gauss dim = 1728, q_bg = 0 everywhere,
//             beta = 0.25) with open-boundary revival: exact all-1728-state Gauss closure, sparse
//             Hermiticity, and independent Chebyshev forward + backward evolution matching Rust to
//             < 1e-11 (S > 2 & J > 0 at g^2 = 20 vs S < 2 & J < 0 at g^2 = 0).
//   - CLA-G5: Independent TS 9x9 Eberhard operator & 3x3 click projector algebra (symmetry,
//             idempotence, zero on no-click port, P(sqrt(r), sqrt(r)) = 0, 16/16 deterministic LHV
//             CH <= 0), Eberhard-only window (0.67, 0.82) including Rust g^2 = 7.5 witness, honest
//             epistemic 3-tier boundary, and wall-time (< 5 s) & RSS (< 256 MB) resource budgets.
//   - CLA-G6: Static Lean 4 audit (exact 6 pure-ASCII headline theorems thm_cla_*, required Vibe
//             imports, key defs, 0 forbidden tokens, 0 if_pos/if_neg), TOML-parsed zero-dep Cargo.toml,
//             zero-PRNG Rust, zero prose semicolons, and 22-pattern open-source/timeless hygiene scan.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/canonical-link-autonomous-bell-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/canonical-link-autonomous-bell-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/canonical-link-autonomous-bell-rust/Cargo.toml',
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
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type DimerCheckRow = {
  readonly g_sq: number
  readonly delta_bind_exact: number
  readonly j_eff_schur: number
  readonly p_bound_dimer_k_pi2: number
  readonly p_bound_lower_bound: number
}

type Meson1DRow = {
  readonly g_sq: number
  readonly t_pred: number
  readonly eta_at_t_pred: number
  readonly s_uncond_chsh_at_t_pred: number
  readonly j_eberhard_r025_at_t_pred: number
  readonly j_eberhard_r005_at_t_pred: number
  readonly t_eval: number
  readonly eta_meson_bound_d1: number
  readonly eta_meson_contact_d0: number
  readonly p_bound_total: number
  readonly p_dissoc_d_ge2: number
  readonly s_uncond_chsh: number
  readonly j_eberhard_r025: number
  readonly j_eberhard_r005: number
  readonly p22_eberhard_r025: number
  readonly rho_trace_err: number
  readonly rho_herm_err: number
  readonly rho_min_eig: number
  readonly no_signaling_err: number
  readonly jacobi_resid: number
  readonly eig_unitarity_err: number
}

type SingleQuarkControlRow = {
  readonly g_sq: number
  readonly t_scan_max: number
  readonly t_peak: number
  readonly eta_dst_peak: number
  readonly prob_src_min: number
  readonly prob_src_at_t_peak: number
  readonly s_uncond_chsh_peak: number
  readonly j_eberhard_r025_peak: number
}

type IsotropicCrossControlRow = {
  readonly g_sq: number
  readonly t_eval: number
  readonly p_bound_total: number
  readonly eta_east_arm: number
  readonly max_arm_symmetry_err: number
  readonly s_uncond_chsh: number
  readonly j_eberhard_r025: number
}

type Ladder2DRow = {
  readonly g_sq: number
  readonly beta_magnetic: number
  readonly t_eval: number
  readonly eta_2d_col3_bound: number
  readonly eta_2d_col3_d0: number
  readonly p_bound_total: number
  readonly p_dissoc_d_ge2: number
  readonly norm_err: number
  readonly reversal_err: number
  readonly s_uncond_chsh: number
  readonly j_eberhard_r025: number
}

type RustArtifact = {
  readonly mode: string
  readonly wall_ms: number
  readonly part1_canonical_multi_site_link_beat: {
    readonly ring6_sites: number
    readonly ring6_dim: number
    readonly ring6_states_checked: number
    readonly ring4_sites: number
    readonly ring4_dim: number
    readonly theta_even: number
    readonly theta_odd: number
    readonly g_sq: number
    readonly beta_plaq: number
    readonly zeta9_star_ring_exact: boolean
    readonly cyc_init_amp_non_eisenstein: readonly number[]
    readonly ring6_unitarity_err: number
    readonly ring6_all_vertex_gauss_comm_err: number
    readonly ring6_exhaustive_unitarity_err: number | null
    readonly ring6_exhaustive_all_vertex_gauss_comm_err: number | null
    readonly ring6_exhaustive_matter_lightcone_comm_err: number | null
    readonly ring6_bare_control_gauss_violation: number
    readonly ring6_half_beat_matter_lightcone_ge2_comm_err: number
    readonly ring6_half_beat_inside_lightcone_comm: number
    readonly ring6_full_beat_matter_lightcone_ge2_comm_err: number
    readonly ring6_vacuum_link_static_identity_err: number
    readonly ring6_active_link_hop_prob: number
    readonly ring6_nonsinglet_g1_witness_val: number
    readonly ring6_nonsinglet_g2_witness_val: number
    readonly cyc_beats_tested: number
    readonly ring6_cyc_norm_preserved_exact: boolean
    readonly ring6_cyc_reversal_exact_zero: boolean
    readonly ring6_cyc_all_vertex_gauss_preserved_exact: boolean
    readonly ring6_cyc_max_float_norm_err: number
    readonly ring6_cyc_max_float_rev_err: number
    readonly ring4_unitarity_err: number
    readonly ring4_all_vertex_gauss_comm_err: number
    readonly ring4_cyc_norm_preserved_exact: boolean
    readonly ring4_cyc_reversal_exact_zero: boolean
  }
  readonly part2_autonomous_meson_bell_transport: {
    readonly chain_l: number
    readonly chain_dim: number
    readonly q_bg_all_zero: readonly number[]
    readonly initial_dst_prob: number
    readonly chain_gauss_all_sites_exact: boolean
    readonly micro_l3_dim: number
    readonly micro_l3_cov_gauss_comm_err: number
    readonly micro_l3_bare_gauss_violation: number
    readonly garg_mermin_threshold: number
    readonly eberhard_threshold: number
    readonly dimer_checks: readonly DimerCheckRow[]
    readonly meson_1d_sweep: readonly Meson1DRow[]
    readonly single_quark_control_sweep: readonly SingleQuarkControlRow[]
    readonly cross_2d_verts: number
    readonly cross_2d_dim: number
    readonly isotropic_cross_control_sweep: readonly IsotropicCrossControlRow[]
    readonly ladder_2d_verts: number
    readonly ladder_2d_edges: number
    readonly ladder_2d_plaquettes: number
    readonly ladder_2d_gauss_dim: number
    readonly ladder_2d_herm_err: number
    readonly ladder_2d_gauss_closure_exact: boolean
    readonly ladder_2d_sweep: readonly Ladder2DRow[]
  }
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
} {
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact JSON: ${opts.rustJsonPath}`)
  assert(statSync(opts.rustJsonPath).size > 200, `Rust artifact JSON unexpectedly tiny`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `Expected mode="full" (pass --allow-smoke for smoke JSON), got ${parsed.mode}`)
  } else {
    assert(
      parsed.mode === 'full' || parsed.mode === 'smoke',
      `Unexpected Rust mode: ${parsed.mode}`,
    )
  }
  return { data: parsed, raw }
}

// =================================================================================================
// COMPLEX MATRIX, HERMITIAN JACOBI & EXACT MILLER-BESSEL CHEBYSHEV UTILITIES
// =================================================================================================

type Cpx = { readonly re: number; readonly im: number }

const C0: Cpx = { re: 0, im: 0 }
const C1: Cpx = { re: 1, im: 0 }

function cpx(re: number, im = 0): Cpx {
  return { re, im }
}
function cExpI(theta: number): Cpx {
  return { re: Math.cos(theta), im: Math.sin(theta) }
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
function cScale(a: Cpx, s: number): Cpx {
  return { re: a.re * s, im: a.im * s }
}
function cNormSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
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

function traceC(a: CMat): Cpx {
  let acc = C0
  for (let i = 0; i < a.length; i++) {
    acc = cAdd(acc, a[i]![i]!)
  }
  return acc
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

function realSymJacobiEigh(mat: readonly (readonly number[])[]): {
  readonly evals: readonly number[]
  readonly evecs: readonly (readonly number[])[]
  readonly maxResid: number
} {
  const n = mat.length
  const a = new Float64Array(n * n)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    v[i * n + i] = 1
    for (let j = 0; j < n; j++) {
      a[i * n + j] = mat[i]![j]!
    }
  }
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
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
    if (maxOff < 1e-14) break
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const evals = order.map((idx) => a[idx * n + idx]!)
  const evecs: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => 0))
  for (let col = 0; col < n; col++) {
    const src = order[col]!
    for (let r = 0; r < n; r++) {
      evecs[r]![col] = v[r * n + src]!
    }
  }
  let maxResid = 0
  for (let col = 0; col < n; col++) {
    const lam = evals[col]!
    for (let r = 0; r < n; r++) {
      let acc = 0
      for (let k = 0; k < n; k++) {
        acc += mat[r]![k]! * evecs[k]![col]!
      }
      const err = Math.abs(acc - lam * evecs[r]![col]!)
      if (err > maxResid) maxResid = err
    }
  }
  return { evals, evecs, maxResid }
}

function evolveRealEigh(
  eig: { readonly evals: readonly number[]; readonly evecs: readonly (readonly number[])[] },
  psi0: readonly Cpx[],
  t: number,
): Cpx[] {
  const n = eig.evals.length
  const coeffs: Cpx[] = Array.from({ length: n }, () => C0)
  for (let col = 0; col < n; col++) {
    let dot = C0
    for (let r = 0; r < n; r++) {
      dot = cAdd(dot, cScale(psi0[r]!, eig.evecs[r]![col]!))
    }
    coeffs[col] = cMul(dot, cExpI(-t * eig.evals[col]!))
  }
  const out: Cpx[] = Array.from({ length: n }, () => C0)
  for (let r = 0; r < n; r++) {
    let acc = C0
    for (let col = 0; col < n; col++) {
      acc = cAdd(acc, cScale(coeffs[col]!, eig.evecs[r]![col]!))
    }
    out[r] = acc
  }
  return out
}

function besselJAll(a: number, maxK: number): Float64Array {
  const out = new Float64Array(maxK + 1)
  if (a === 0) {
    out[0] = 1
    return out
  }
  const nStart = maxK + 64 + Math.ceil(0.5 * Math.sqrt(a))
  const vals = new Float64Array(nStart + 2)
  vals[nStart] = 1e-200
  for (let k = nStart; k >= 1; k--) {
    const v = ((2 * k) / a) * vals[k]! - vals[k + 1]!
    vals[k - 1] = v
    if (Math.abs(v) > 1e100) {
      for (let j = k - 1; j <= nStart; j++) {
        vals[j] = vals[j]! * 1e-100
      }
    }
  }
  let norm = vals[0]!
  for (let m = 2; m <= nStart; m += 2) {
    norm += 2 * vals[m]!
  }
  const inv = 1 / norm
  for (let k = 0; k <= maxK; k++) {
    out[k] = vals[k]! * inv
  }
  return out
}

type SparseRealCsr = {
  readonly dim: number
  readonly rowPtr: Int32Array
  readonly colIdx: Int32Array
  readonly vals: Float64Array
}

function buildCsrFromRows(rows: readonly (readonly (readonly [number, number])[])[]): SparseRealCsr {
  const dim = rows.length
  const rowPtr = new Int32Array(dim + 1)
  let total = 0
  for (let r = 0; r < dim; r++) {
    rowPtr[r] = total
    total += rows[r]!.length
  }
  rowPtr[dim] = total
  const colIdx = new Int32Array(total)
  const vals = new Float64Array(total)
  let pos = 0
  for (let r = 0; r < dim; r++) {
    for (const [c, v] of rows[r]!) {
      colIdx[pos] = c
      vals[pos] = v
      pos++
    }
  }
  return { dim, rowPtr, colIdx, vals }
}

function chebyshevEvolveCsr(
  csr: SparseRealCsr,
  psi0Re: Float64Array,
  psi0Im: Float64Array,
  tTotal: number,
  eMin: number,
  eMax: number,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const n = csr.dim
  if (Math.abs(tTotal) < 1e-15) {
    return { re: new Float64Array(psi0Re), im: new Float64Array(psi0Im) }
  }
  const center = 0.5 * (eMax + eMin)
  const halfW = 0.5 * (eMax - eMin) * 1.02 + 1e-6
  const invW = 1 / halfW
  const a = Math.abs(tTotal) * halfW
  const kMax = Math.max(48, Math.ceil(1.35 * a + 45))
  const jCoeffs = besselJAll(a, kMax)
  const sign = tTotal >= 0 ? -1 : 1

  const { rowPtr, colIdx, vals } = csr

  let prevRe = new Float64Array(psi0Re)
  let prevIm = new Float64Array(psi0Im)
  let curRe = new Float64Array(n)
  let curIm = new Float64Array(n)
  let nextRe = new Float64Array(n)
  let nextIm = new Float64Array(n)

  for (let r = 0; r < n; r++) {
    let sRe = 0
    let sIm = 0
    const start = rowPtr[r]!
    const end = rowPtr[r + 1]!
    for (let p = start; p < end; p++) {
      const c = colIdx[p]!
      const v = vals[p]!
      sRe += v * prevRe[c]!
      sIm += v * prevIm[c]!
    }
    curRe[r] = (sRe - center * prevRe[r]!) * invW
    curIm[r] = (sIm - center * prevIm[r]!) * invW
  }

  const accRe = new Float64Array(n)
  const accIm = new Float64Array(n)
  const c0 = jCoeffs[0]!
  const c1Im = 2 * jCoeffs[1]! * sign
  for (let i = 0; i < n; i++) {
    // pow_i(1) = i * sign => (re + i im) * (i * sign) = (-im * sign) + i (re * sign)
    accRe[i] = c0 * prevRe[i]! - c1Im * curIm[i]!
    accIm[i] = c0 * prevIm[i]! + c1Im * curRe[i]!
  }

  for (let k = 2; k <= kMax; k++) {
    const jk = jCoeffs[k]!
    if (Math.abs(jk) < 1e-17 && k > a + 12) break
    const twoJk = 2 * jk
    const mod4 = k & 3
    for (let r = 0; r < n; r++) {
      let sRe = 0
      let sIm = 0
      const start = rowPtr[r]!
      const end = rowPtr[r + 1]!
      for (let p = start; p < end; p++) {
        const c = colIdx[p]!
        const v = vals[p]!
        sRe += v * curRe[c]!
        sIm += v * curIm[c]!
      }
      const nRe = 2 * ((sRe - center * curRe[r]!) * invW) - prevRe[r]!
      const nIm = 2 * ((sIm - center * curIm[r]!) * invW) - prevIm[r]!
      nextRe[r] = nRe
      nextIm[r] = nIm
      if (mod4 === 0) {
        accRe[r] = accRe[r]! + twoJk * nRe
        accIm[r] = accIm[r]! + twoJk * nIm
      } else if (mod4 === 1) {
        accRe[r] = accRe[r]! - twoJk * sign * nIm
        accIm[r] = accIm[r]! + twoJk * sign * nRe
      } else if (mod4 === 2) {
        accRe[r] = accRe[r]! - twoJk * nRe
        accIm[r] = accIm[r]! - twoJk * nIm
      } else {
        accRe[r] = accRe[r]! + twoJk * sign * nIm
        accIm[r] = accIm[r]! - twoJk * sign * nRe
      }
    }
    const tmpRe = prevRe
    const tmpIm = prevIm
    prevRe = curRe
    prevIm = curIm
    curRe = nextRe
    curIm = nextIm
    nextRe = tmpRe
    nextIm = tmpIm
  }

  const gCos = Math.cos(-tTotal * center)
  const gSin = Math.sin(-tTotal * center)
  for (let i = 0; i < n; i++) {
    const re = accRe[i]!
    const im = accIm[i]!
    accRe[i] = re * gCos - im * gSin
    accIm[i] = re * gSin + im * gCos
  }
  return { re: accRe, im: accIm }
}

// =================================================================================================
// EXACT BIGINT Z[zeta_9][1/6] CYCLOTOMIC RING (ZERO FLOATS)
// =================================================================================================

type NinthBig = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type NinthLocBig = { readonly num: NinthBig; readonly e2: number; readonly e3: number }

const NB_ZERO: NinthBig = [0n, 0n, 0n, 0n, 0n, 0n]
const NB_ONE: NinthBig = [1n, 0n, 0n, 0n, 0n, 0n]
const NB_ZETA9: NinthBig = [0n, 1n, 0n, 0n, 0n, 0n]
const NB_OMEGA: NinthBig = [0n, 0n, 0n, 1n, 0n, 0n]

function nbIsZero(a: NinthBig): boolean {
  return a[0] === 0n && a[1] === 0n && a[2] === 0n && a[3] === 0n && a[4] === 0n && a[5] === 0n
}
function nbEq(a: NinthBig, b: NinthBig): boolean {
  return (
    a[0] === b[0] &&
    a[1] === b[1] &&
    a[2] === b[2] &&
    a[3] === b[3] &&
    a[4] === b[4] &&
    a[5] === b[5]
  )
}
function nbAdd(a: NinthBig, b: NinthBig): NinthBig {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}
function nbScale(k: bigint, a: NinthBig): NinthBig {
  return [k * a[0], k * a[1], k * a[2], k * a[3], k * a[4], k * a[5]]
}
function nbMul(a: NinthBig, b: NinthBig): NinthBig {
  const p = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      p[i + j] = p[i + j]! + a[i]! * b[j]!
    }
  }
  const c = [p[0]!, p[1]!, p[2]!, p[3]!, p[4]!, p[5]!]
  // Reduce zeta_9^6 = -1 - zeta_9^3, zeta_9^9 = 1
  for (let k = 10; k >= 6; k--) {
    const v = p[k]!
    if (v === 0n) continue
    if (k >= 9) {
      c[k - 9] = c[k - 9]! + v
    } else {
      c[k - 6] = c[k - 6]! - v
      c[k - 3] = c[k - 3]! - v
    }
  }
  return [c[0]!, c[1]!, c[2]!, c[3]!, c[4]!, c[5]!]
}
function nbConj(a: NinthBig): NinthBig {
  // star(zeta_9^k) = zeta_9^{9-k} mod Phi_9(x) = x^6 + x^3 + 1:
  // zeta_9^8 = -zeta_9^2 - zeta_9^5, zeta_9^7 = -zeta_9 - zeta_9^4, zeta_9^6 = -1 - zeta_9^3,
  // zeta_9^5 -> zeta_9^4, zeta_9^4 -> zeta_9^5 (matching Lean Vibe/Algebra.lean & Rust Ninth::conj)
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

const NL_ZERO: NinthLocBig = { num: NB_ZERO, e2: 0, e3: 0 }
const NL_ONE: NinthLocBig = { num: NB_ONE, e2: 0, e3: 0 }

function nlNormalize(x: NinthLocBig): NinthLocBig {
  if (nbIsZero(x.num)) return NL_ZERO
  let c: [bigint, bigint, bigint, bigint, bigint, bigint] = [
    x.num[0],
    x.num[1],
    x.num[2],
    x.num[3],
    x.num[4],
    x.num[5],
  ]
  let e2 = x.e2
  let e3 = x.e3
  while (e2 > 0 && c.every((v) => (v & 1n) === 0n)) {
    c = [c[0] >> 1n, c[1] >> 1n, c[2] >> 1n, c[3] >> 1n, c[4] >> 1n, c[5] >> 1n]
    e2--
  }
  while (e3 > 0 && c.every((v) => v % 3n === 0n)) {
    c = [c[0] / 3n, c[1] / 3n, c[2] / 3n, c[3] / 3n, c[4] / 3n, c[5] / 3n]
    e3--
  }
  return { num: c, e2, e3 }
}

function powBig(base: bigint, exp: number): bigint {
  let out = 1n
  for (let i = 0; i < exp; i++) out *= base
  return out
}

function nlAdd(a: NinthLocBig, b: NinthLocBig): NinthLocBig {
  if (nbIsZero(a.num)) return nlNormalize(b)
  if (nbIsZero(b.num)) return nlNormalize(a)
  const e2 = Math.max(a.e2, b.e2)
  const e3 = Math.max(a.e3, b.e3)
  const sa = powBig(2n, e2 - a.e2) * powBig(3n, e3 - a.e3)
  const sb = powBig(2n, e2 - b.e2) * powBig(3n, e3 - b.e3)
  return nlNormalize({ num: nbAdd(nbScale(sa, a.num), nbScale(sb, b.num)), e2, e3 })
}

function nlMul(a: NinthLocBig, b: NinthLocBig): NinthLocBig {
  if (nbIsZero(a.num) || nbIsZero(b.num)) return NL_ZERO
  return nlNormalize({ num: nbMul(a.num, b.num), e2: a.e2 + b.e2, e3: a.e3 + b.e3 })
}

function nlConj(a: NinthLocBig): NinthLocBig {
  return { num: nbConj(a.num), e2: a.e2, e3: a.e3 }
}

function nlEq(a: NinthLocBig, b: NinthLocBig): boolean {
  const na = nlNormalize(a)
  const nb = nlNormalize(b)
  return na.e2 === nb.e2 && na.e3 === nb.e3 && nbEq(na.num, nb.num)
}

// =================================================================================================
// GATE CLA-G1: MULTI-SITE CANONICAL 1-HOP LINK-BEARING BRICKWORK QCA (6-RING & 4-PLAQUETTE)
// =================================================================================================

type SparseVecC = readonly (readonly [number, Cpx])[]

function spCompress(items: (readonly [number, Cpx])[]): SparseVecC {
  items.sort((a, b) => a[0] - b[0])
  const out: [number, Cpx][] = []
  for (const [idx, z] of items) {
    const last = out[out.length - 1]
    if (last && last[0] === idx) {
      last[1] = cAdd(last[1], z)
    } else {
      out.push([idx, z])
    }
  }
  return out.filter(([, z]) => cNormSq(z) > 1e-34)
}

function spMaxDiff(a: SparseVecC, b: SparseVecC): number {
  let i = 0
  let j = 0
  let m = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && (j === b.length || a[i]![0] < b[j]![0])) {
      m = Math.max(m, cAbs(a[i]![1]))
      i++
    } else if (j < b.length && (i === a.length || b[j]![0] < a[i]![0])) {
      m = Math.max(m, cAbs(b[j]![1]))
      j++
    } else {
      m = Math.max(m, cAbs(cSub(a[i]![1], b[j]![1])))
      i++
      j++
    }
  }
  return m
}

class RingQcaTs {
  readonly nSites: number
  readonly pow3: readonly number[]
  readonly nLinkStates: number
  readonly dim: number

  constructor(nSites: number) {
    this.nSites = nSites
    const p3 = [1]
    for (let i = 0; i < nSites; i++) {
      p3.push(p3[i]! * 3)
    }
    this.pow3 = p3
    this.nLinkStates = p3[nSites]!
    this.dim = nSites * this.nLinkStates
  }

  decodeVertex(idx: number): number {
    return Math.floor(idx / this.nLinkStates)
  }

  decodeEdge(idx: number, e: number): number {
    return Math.floor((idx % this.nLinkStates) / this.pow3[e]!) % 3
  }

  shiftEdge(idx: number, e: number, delta: number): number {
    const oldVal = this.decodeEdge(idx, e)
    const newVal = (oldVal + delta) % 3
    return idx + (newVal - oldVal) * this.pow3[e]!
  }

  setVertex(idx: number, newV: number): number {
    return (idx % this.nLinkStates) + newV * this.nLinkStates
  }

  tauEven(idx: number): number {
    const v = this.decodeVertex(idx)
    if (v % 2 === 0) {
      return this.shiftEdge(this.setVertex(idx, v + 1), v, 2)
    }
    return this.shiftEdge(this.setVertex(idx, v - 1), v - 1, 1)
  }

  tauEvenBare(idx: number): number {
    const v = this.decodeVertex(idx)
    return v % 2 === 0 ? this.setVertex(idx, v + 1) : this.setVertex(idx, v - 1)
  }

  tauOdd(idx: number): number {
    const v = this.decodeVertex(idx)
    if (v % 2 === 1) {
      return this.shiftEdge(this.setVertex(idx, (v + 1) % this.nSites), v, 2)
    }
    const prevV = (v + this.nSites - 1) % this.nSites
    return this.shiftEdge(this.setVertex(idx, prevV), prevV, 1)
  }

  sigmaPlaq(idx: number, step: number): number {
    const v = this.decodeVertex(idx)
    let code = 0
    for (let e = 0; e < this.nSites; e++) {
      code += ((this.decodeEdge(idx, e) + step) % 3) * this.pow3[e]!
    }
    return v * this.nLinkStates + code
  }

  gaussVal(v: number, idx: number): number {
    const m = this.decodeVertex(idx)
    const eOut = this.decodeEdge(idx, v)
    const eIn = this.decodeEdge(idx, (v + this.nSites - 1) % this.nSites)
    const nV = m === v ? 1 : 0
    return (eOut + 6 - eIn - nV) % 3
  }

  totalElecSq(idx: number): number {
    let acc = 0
    for (let e = 0; e < this.nSites; e++) {
      if (this.decodeEdge(idx, e) !== 0) acc++
    }
    return acc
  }

  spElec(v: SparseVecC, gSq: number, sign: number): SparseVecC {
    return v.map(([s, z]) => [s, cMul(z, cExpI(sign * -0.5 * gSq * this.totalElecSq(s)))])
  }

  spHopEven(v: SparseVecC, theta: number, sign: number, bare = false): SparseVecC {
    const c = cpx(Math.cos(theta), 0)
    const is = cpx(0, -sign * Math.sin(theta))
    const raw: [number, Cpx][] = []
    for (const [s, z] of v) {
      const t = bare ? this.tauEvenBare(s) : this.tauEven(s)
      raw.push([s, cMul(z, c)])
      raw.push([t, cMul(z, is)])
    }
    return spCompress(raw)
  }

  spHopOdd(v: SparseVecC, theta: number, sign: number): SparseVecC {
    const c = cpx(Math.cos(theta), 0)
    const is = cpx(0, -sign * Math.sin(theta))
    const raw: [number, Cpx][] = []
    for (const [s, z] of v) {
      raw.push([s, cMul(z, c)])
      raw.push([this.tauOdd(s), cMul(z, is)])
    }
    return spCompress(raw)
  }

  spPlaq(v: SparseVecC, beta: number, sign: number): SparseVecC {
    const p0 = cExpI(sign * -2 * beta)
    const p1 = cExpI(sign * beta)
    const a = cScale(cAdd(p0, cScale(p1, 2)), 1 / 3)
    const b = cScale(cSub(p0, p1), 1 / 3)
    const raw: [number, Cpx][] = []
    for (const [s, z] of v) {
      raw.push([s, cMul(z, a)])
      raw.push([this.sigmaPlaq(s, 1), cMul(z, b)])
      raw.push([this.sigmaPlaq(s, 2), cMul(z, b)])
    }
    return spCompress(raw)
  }

  spCanon(v: SparseVecC, te: number, to: number, gSq: number, beta: number): SparseVecC {
    return this.spPlaq(this.spHopOdd(this.spHopEven(this.spElec(v, gSq, 1), te, 1), to, 1), beta, 1)
  }

  spCanonDag(v: SparseVecC, te: number, to: number, gSq: number, beta: number): SparseVecC {
    return this.spElec(
      this.spHopEven(this.spHopOdd(this.spPlaq(v, beta, -1), to, -1), te, -1),
      gSq,
      -1,
    )
  }

  spHalf(v: SparseVecC, te: number, gSq: number): SparseVecC {
    return this.spHopEven(this.spElec(v, gSq, 1), te, 1)
  }

  spHalfDag(v: SparseVecC, te: number, gSq: number): SparseVecC {
    return this.spElec(this.spHopEven(v, te, -1), gSq, -1)
  }

  spSiteProj(v: SparseVecC, site: number): SparseVecC {
    return v.filter(([s]) => this.decodeVertex(s) === site)
  }

  spGauss(v: SparseVecC, vert: number): SparseVecC {
    const out: [number, Cpx][] = []
    for (const [s, z] of v) {
      const g = this.gaussVal(vert, s)
      if (g !== 0) out.push([s, cScale(z, g)])
    }
    return out
  }

  // Exact sparse BigInt Z[zeta_9][1/6] canonical beat & inverse
  applyCycCanon(psi: Map<number, NinthLocBig>, pElec: number): Map<number, NinthLocBig> {
    const omegaPow = (k: number): NinthLocBig => {
      const m = ((k % 3) + 3) % 3
      return m === 0 ? NL_ONE : m === 1 ? { num: NB_OMEGA, e2: 0, e3: 0 } : nlConj({ num: NB_OMEGA, e2: 0, e3: 0 })
    }
    const cd: NinthLocBig = { num: [2n, 0n, 0n, 1n, 0n, 0n], e2: 1, e3: 0 }
    const co: NinthLocBig = { num: [0n, 0n, 0n, -1n, 0n, 0n], e2: 1, e3: 0 }
    const pa: NinthLocBig = { num: [2n, 0n, 0n, 1n, 0n, 0n], e2: 0, e3: 1 }
    const pb: NinthLocBig = { num: [-1n, 0n, 0n, 1n, 0n, 0n], e2: 0, e3: 1 }

    const addMap = (m: Map<number, NinthLocBig>, idx: number, val: NinthLocBig): void => {
      if (nbIsZero(val.num)) return
      const cur = m.get(idx)
      const next = cur ? nlAdd(cur, val) : nlNormalize(val)
      if (nbIsZero(next.num)) m.delete(idx)
      else m.set(idx, next)
    }

    const v1 = new Map<number, NinthLocBig>()
    for (const [s, z] of psi) {
      addMap(v1, s, nlMul(omegaPow(pElec * this.totalElecSq(s)), z))
    }
    const v2 = new Map<number, NinthLocBig>()
    for (const [s, z] of v1) {
      addMap(v2, s, nlMul(cd, z))
      addMap(v2, this.tauEven(s), nlMul(co, z))
    }
    const v3 = new Map<number, NinthLocBig>()
    for (const [s, z] of v2) {
      addMap(v3, s, nlMul(cd, z))
      addMap(v3, this.tauOdd(s), nlMul(co, z))
    }
    const out = new Map<number, NinthLocBig>()
    for (const [s, z] of v3) {
      addMap(out, s, nlMul(pa, z))
      addMap(out, this.sigmaPlaq(s, 1), nlMul(pb, z))
      addMap(out, this.sigmaPlaq(s, 2), nlMul(pb, z))
    }
    return out
  }

  applyCycCanonInv(psi: Map<number, NinthLocBig>, pElec: number): Map<number, NinthLocBig> {
    const omegaPow = (k: number): NinthLocBig => {
      const m = ((k % 3) + 3) % 3
      return m === 0 ? NL_ONE : m === 1 ? { num: NB_OMEGA, e2: 0, e3: 0 } : nlConj({ num: NB_OMEGA, e2: 0, e3: 0 })
    }
    const cdC = nlConj({ num: [2n, 0n, 0n, 1n, 0n, 0n], e2: 1, e3: 0 })
    const coC = nlConj({ num: [0n, 0n, 0n, -1n, 0n, 0n], e2: 1, e3: 0 })
    const paC = nlConj({ num: [2n, 0n, 0n, 1n, 0n, 0n], e2: 0, e3: 1 })
    const pbC = nlConj({ num: [-1n, 0n, 0n, 1n, 0n, 0n], e2: 0, e3: 1 })

    const addMap = (m: Map<number, NinthLocBig>, idx: number, val: NinthLocBig): void => {
      if (nbIsZero(val.num)) return
      const cur = m.get(idx)
      const next = cur ? nlAdd(cur, val) : nlNormalize(val)
      if (nbIsZero(next.num)) m.delete(idx)
      else m.set(idx, next)
    }

    const v1 = new Map<number, NinthLocBig>()
    for (const [s, z] of psi) {
      addMap(v1, s, nlMul(paC, z))
      addMap(v1, this.sigmaPlaq(s, 1), nlMul(pbC, z))
      addMap(v1, this.sigmaPlaq(s, 2), nlMul(pbC, z))
    }
    const v2 = new Map<number, NinthLocBig>()
    for (const [s, z] of v1) {
      addMap(v2, s, nlMul(cdC, z))
      addMap(v2, this.tauOdd(s), nlMul(coC, z))
    }
    const v3 = new Map<number, NinthLocBig>()
    for (const [s, z] of v2) {
      addMap(v3, s, nlMul(cdC, z))
      addMap(v3, this.tauEven(s), nlMul(coC, z))
    }
    const invP = (3 - (pElec % 3)) % 3
    const out = new Map<number, NinthLocBig>()
    for (const [s, z] of v3) {
      addMap(out, s, nlMul(omegaPow(invP * this.totalElecSq(s)), z))
    }
    return out
  }

  cycNormSq(psi: Map<number, NinthLocBig>): NinthLocBig {
    let acc = NL_ZERO
    for (const z of psi.values()) {
      acc = nlAdd(acc, nlMul(nlConj(z), z))
    }
    return acc
  }
}

function gate1CanonicalMultiSiteLinkBeat(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_canonical_multi_site_link_beat
  assert(p1.ring6_sites === 6 && p1.ring6_dim === 4374, 'ring6 dim must be 4374')
  assert(p1.ring4_sites === 4 && p1.ring4_dim === 324, 'ring4 dim must be 324')
  assert(p1.zeta9_star_ring_exact, 'Rust zeta_9 non-Eisenstein star-ring check must pass')

  if (art.mode === 'full') {
    assert(p1.ring6_states_checked === 4374, `Expected full-mode 4374 states checked, got ${p1.ring6_states_checked}`)
    assert(
      p1.ring6_exhaustive_unitarity_err !== null &&
        p1.ring6_exhaustive_unitarity_err < 1e-14 &&
        p1.ring6_exhaustive_all_vertex_gauss_comm_err !== null &&
        p1.ring6_exhaustive_all_vertex_gauss_comm_err < 1e-14 &&
        p1.ring6_exhaustive_matter_lightcone_comm_err !== null &&
        p1.ring6_exhaustive_matter_lightcone_comm_err < 1e-14,
      'Full-mode exhaustive ring6 fields must be non-null and < 1e-14',
    )
  } else {
    assert(p1.ring6_states_checked === 486, `Expected smoke-mode 486 states checked, got ${p1.ring6_states_checked}`)
    assert(
      p1.ring6_exhaustive_unitarity_err === null &&
        p1.ring6_exhaustive_all_vertex_gauss_comm_err === null &&
        p1.ring6_exhaustive_matter_lightcone_comm_err === null,
      'Smoke-mode skipped exhaustive fields must be explicit null',
    )
  }

  const ring6 = new RingQcaTs(6)
  const ring4 = new RingQcaTs(4)
  const te = p1.theta_even
  const to = p1.theta_odd
  const gSq = p1.g_sq
  const beta = p1.beta_plaq

  // Independent full degree-6 non-Eisenstein Z[zeta_9] star-ring checks
  const nbZ4: NinthBig = [0n, 0n, 0n, 0n, 1n, 0n]
  const nbZ5: NinthBig = [0n, 0n, 0n, 0n, 0n, 1n]
  const nbZ8: NinthBig = [0n, 0n, -1n, 0n, 0n, -1n]
  assert(nbEq(nbMul(nbMul(NB_ZETA9, NB_ZETA9), NB_ZETA9), NB_OMEGA), 'zeta_9^3 != omega')
  assert(nbEq(nbConj(nbZ5), nbZ4), 'conj(zeta_9^5) must equal zeta_9^4')
  assert(nbEq(nbConj(nbZ4), nbZ5), 'conj(zeta_9^4) must equal zeta_9^5')
  assert(nbEq(nbConj(NB_ZETA9), nbZ8), 'conj(zeta_9) must equal -zeta_9^2 - zeta_9^5')
  assert(nbEq(nbMul(NB_ZETA9, nbZ8), NB_ONE) && nbEq(nbMul(nbZ4, nbZ5), NB_ONE), 'zeta_9 unit norm failed')
  const nbX: NinthBig = [1n, 1n, -1n, 2n, -1n, 1n]
  const nbY: NinthBig = [2n, -1n, 1n, 0n, 1n, -2n]
  assert(nbEq(nbConj(nbConj(nbX)), nbX), 'conj(conj(x)) != x on non-Eisenstein x')
  assert(nbEq(nbConj(nbMul(nbX, nbY)), nbMul(nbConj(nbX), nbConj(nbY))), 'conj(x*y) != conj(x)*conj(y)')
  const nlX: NinthLocBig = { num: nbX, e2: 1, e3: 1 }
  const nlY: NinthLocBig = { num: nbY, e2: 2, e3: 0 }
  assert(nlEq(nlConj(nlConj(nlX)), nlX), 'NinthLoc6 conj involution failed')
  assert(nlEq(nlConj(nlMul(nlX, nlY)), nlMul(nlConj(nlX), nlConj(nlY))), 'NinthLoc6 conj homomorphism failed')

  // 1. Exhaustive 4-vertex closed-plaquette (324-dim) complex unitarity & all-4-vertex Gauss
  let tsRing4Unit = 0
  let tsRing4Gauss = 0
  for (let s = 0; s < ring4.dim; s++) {
    const b: SparseVecC = [[s, C1]]
    const uS = ring4.spCanon(b, te, to, gSq, beta)
    const udUS = ring4.spCanonDag(uS, te, to, gSq, beta)
    const uUdS = ring4.spCanon(ring4.spCanonDag(b, te, to, gSq, beta), te, to, gSq, beta)
    tsRing4Unit = Math.max(tsRing4Unit, spMaxDiff(udUS, b), spMaxDiff(uUdS, b))
    for (let v = 0; v < 4; v++) {
      const ug = ring4.spCanon(ring4.spGauss(b, v), te, to, gSq, beta)
      const gu = ring4.spGauss(uS, v)
      tsRing4Gauss = Math.max(tsRing4Gauss, spMaxDiff(ug, gu))
    }
  }
  assert(
    tsRing4Unit < 1e-14 && p1.ring4_unitarity_err < 1e-14,
    `ring4 unitarity err ts=${tsRing4Unit} rust=${p1.ring4_unitarity_err}`,
  )
  assert(
    tsRing4Gauss < 1e-14 && p1.ring4_all_vertex_gauss_comm_err < 1e-14,
    `ring4 Gauss comm err ts=${tsRing4Gauss}`,
  )

  // 2. 6-vertex closed-ring (4374-dim) sparse unitarity, all-6-vertex Gauss, matter-projector light
  //    cones (noting global weight-6 1D U_plaq), and vacuum-link static identity limit
  let tsRing6Unit = 0
  let tsRing6Gauss = 0
  let tsHalfMatterGe2 = 0
  let tsHalfInside = 0
  let tsFullMatterGe2 = 0
  for (let s = 0; s < ring6.dim; s += 9) {
    const b: SparseVecC = [[s, C1]]
    const uS = ring6.spCanon(b, te, to, gSq, beta)
    const udUS = ring6.spCanonDag(uS, te, to, gSq, beta)
    const uUdS = ring6.spCanon(ring6.spCanonDag(b, te, to, gSq, beta), te, to, gSq, beta)
    tsRing6Unit = Math.max(tsRing6Unit, spMaxDiff(udUS, b), spMaxDiff(uUdS, b))

    for (let v = 0; v < 6; v++) {
      const ug = ring6.spCanon(ring6.spGauss(b, v), te, to, gSq, beta)
      const gu = ring6.spGauss(uS, v)
      tsRing6Gauss = Math.max(tsRing6Gauss, spMaxDiff(ug, gu))
    }

    const uhS = ring6.spHalf(b, te, gSq)
    const heisHalf = ring6.spHalfDag(ring6.spSiteProj(uhS, 0), te, gSq)
    for (let w = 2; w < 6; w++) {
      const lhs = ring6.spSiteProj(heisHalf, w)
      const rhs = ring6.spHalfDag(ring6.spSiteProj(ring6.spHalf(ring6.spSiteProj(b, w), te, gSq), 0), te, gSq)
      tsHalfMatterGe2 = Math.max(tsHalfMatterGe2, spMaxDiff(lhs, rhs))
    }
    if (ring6.decodeVertex(s) === 1 && s < 1200) {
      const lhs = ring6.spSiteProj(heisHalf, 1)
      const rhs = ring6.spHalfDag(ring6.spSiteProj(ring6.spHalf(ring6.spSiteProj(b, 1), te, gSq), 0), te, gSq)
      tsHalfInside = Math.max(tsHalfInside, spMaxDiff(lhs, rhs))
    }
    const heisFull = ring6.spCanonDag(ring6.spSiteProj(uS, 0), te, to, gSq, beta)
    for (const w of [2, 3]) {
      const lhs = ring6.spSiteProj(heisFull, w)
      const rhs = ring6.spCanonDag(
        ring6.spSiteProj(ring6.spCanon(ring6.spSiteProj(b, w), te, to, gSq, beta), 0),
        te,
        to,
        gSq,
        beta,
      )
      tsFullMatterGe2 = Math.max(tsFullMatterGe2, spMaxDiff(lhs, rhs))
    }
  }

  // Bare-hop negative control on non-covariant even hop
  const b0: SparseVecC = [[0, C1]]
  const bareU0 = ring6.spHopEven(b0, te, 1, true)
  const bareUg0 = ring6.spHopEven(ring6.spGauss(b0, 0), te, 1, true)
  const g0BareU0 = ring6.spGauss(bareU0, 0)
  const tsBareViol = spMaxDiff(bareUg0, g0BareU0)

  // Vacuum-link static identity limit & active link hop
  let tsVacIdErr = 0
  for (let v = 0; v < 6; v++) {
    const bVac: SparseVecC = [[v * ring6.nLinkStates, C1]]
    const outVac = ring6.spCanon(bVac, 0, 0, gSq, 0)
    tsVacIdErr = Math.max(tsVacIdErr, spMaxDiff(outVac, bVac))
  }
  const uh0 = ring6.spHalf(b0, te, gSq)
  const hopEntry = uh0.find(([idx]) => idx === ring6.tauEven(0))
  const tsActiveHop = hopEntry ? cNormSq(hopEntry[1]) : 0

  assert(
    tsRing6Unit < 1e-14 && p1.ring6_unitarity_err < 1e-14,
    `ring6 unitarity err ts=${tsRing6Unit} rust=${p1.ring6_unitarity_err}`,
  )
  assert(
    tsRing6Gauss < 1e-14 && p1.ring6_all_vertex_gauss_comm_err < 1e-14,
    `ring6 all-vertex Gauss comm err ts=${tsRing6Gauss}`,
  )
  assert(
    Math.abs(tsBareViol - p1.ring6_bare_control_gauss_violation) < 1e-12 && tsBareViol > 1.0,
    `ring6 bare Gauss violation mismatch ts=${tsBareViol} rust=${p1.ring6_bare_control_gauss_violation}`,
  )
  assert(
    tsHalfMatterGe2 < 1e-14 &&
      p1.ring6_half_beat_matter_lightcone_ge2_comm_err < 1e-14 &&
      Math.abs(tsHalfInside - p1.ring6_half_beat_inside_lightcone_comm) < 1e-12 &&
      tsHalfInside > 0.4,
    `ring6 half-beat matter light-cone mismatch ge2=${tsHalfMatterGe2} inside=${tsHalfInside}`,
  )
  assert(
    tsFullMatterGe2 < 1e-14 && p1.ring6_full_beat_matter_lightcone_ge2_comm_err < 1e-14,
    `ring6 full-beat matter light-cone err ts=${tsFullMatterGe2}`,
  )
  assert(
    tsVacIdErr < 1e-14 &&
      p1.ring6_vacuum_link_static_identity_err < 1e-14 &&
      Math.abs(tsActiveHop - p1.ring6_active_link_hop_prob) < 1e-12 &&
      Math.abs(tsActiveHop - Math.sin(te) ** 2) < 1e-12,
    'ring6 vacuum-link static identity / active hop mismatch',
  )
  assert(
    ring6.gaussVal(0, 2) === 1 &&
      p1.ring6_nonsinglet_g1_witness_val === 1 &&
      ring6.gaussVal(0, 0) === 2 &&
      p1.ring6_nonsinglet_g2_witness_val === 2,
    'ring6 colored non-singlet witnesses failed',
  )

  // 3. Independent BigInt Z[zeta_9][1/6] exact multi-beat norm, Gauss & reversal using full
  //    non-Eisenstein initial amplitude 1 + zeta_9 - zeta_9^2 + zeta_9^5 on ring6 and ring4
  const beats = p1.cyc_beats_tested
  assert(beats >= 3, `Expected cyc_beats_tested >= 3, got ${beats}`)
  assert(
    p1.cyc_init_amp_non_eisenstein.length === 6 &&
      (p1.cyc_init_amp_non_eisenstein[1] !== 0 ||
        p1.cyc_init_amp_non_eisenstein[2] !== 0 ||
        p1.cyc_init_amp_non_eisenstein[4] !== 0 ||
        p1.cyc_init_amp_non_eisenstein[5] !== 0),
    'cyc_init_amp_non_eisenstein must carry nonzero non-Eisenstein Phi_9 slots',
  )
  const initAmpNum: NinthBig = [
    BigInt(p1.cyc_init_amp_non_eisenstein[0]!),
    BigInt(p1.cyc_init_amp_non_eisenstein[1]!),
    BigInt(p1.cyc_init_amp_non_eisenstein[2]!),
    BigInt(p1.cyc_init_amp_non_eisenstein[3]!),
    BigInt(p1.cyc_init_amp_non_eisenstein[4]!),
    BigInt(p1.cyc_init_amp_non_eisenstein[5]!),
  ]
  const initAmp: NinthLocBig = { num: initAmpNum, e2: 0, e3: 0 }
  const initNormSq = nlMul(nlConj(initAmp), initAmp)

  const initG6 = Array.from({ length: 6 }, (_, v) => ring6.gaussVal(v, 1))
  assert(initG6[1] === 2, 'Colored non-singlet initial state s0=1 must have G_1=2')
  let psi6 = new Map<number, NinthLocBig>([[1, initAmp]])
  for (let b = 0; b < beats; b++) {
    psi6 = ring6.applyCycCanon(psi6, 1)
    assert(nlEq(ring6.cycNormSq(psi6), initNormSq), `ring6 BigInt non-Eisenstein norm drift at beat ${b + 1}`)
    for (const s of psi6.keys()) {
      for (let v = 0; v < 6; v++) {
        assert(ring6.gaussVal(v, s) === initG6[v], `ring6 BigInt Gauss drift at v=${v}`)
      }
    }
  }
  for (let b = 0; b < beats; b++) {
    psi6 = ring6.applyCycCanonInv(psi6, 1)
  }
  assert(psi6.size === 1 && nlEq(psi6.get(1) ?? NL_ZERO, initAmp), 'ring6 BigInt non-Eisenstein reversal drift')

  let psi4 = new Map<number, NinthLocBig>([[1, initAmp]])
  for (let b = 0; b < beats; b++) {
    psi4 = ring4.applyCycCanon(psi4, 1)
    assert(nlEq(ring4.cycNormSq(psi4), initNormSq), `ring4 BigInt non-Eisenstein norm drift at beat ${b + 1}`)
  }
  for (let b = 0; b < beats; b++) {
    psi4 = ring4.applyCycCanonInv(psi4, 1)
  }
  assert(psi4.size === 1 && nlEq(psi4.get(1) ?? NL_ZERO, initAmp), 'ring4 BigInt non-Eisenstein reversal drift')
  assert(
    p1.ring6_cyc_norm_preserved_exact &&
      p1.ring6_cyc_reversal_exact_zero &&
      p1.ring6_cyc_all_vertex_gauss_preserved_exact &&
      p1.ring4_cyc_norm_preserved_exact &&
      p1.ring4_cyc_reversal_exact_zero,
    'Rust Part 1 exact cyclotomic flags failed',
  )

  recordGate(
    'CLA-G1',
    'Tier A/B',
    'Canonical Single-Particle Discrete QCA, Matter Light Cone, Vacuum-Link Identity & Non-Eisenstein BigInt Reversal',
    true,
    `ring6(${p1.ring6_states_checked}/${p1.ring6_dim}) & ring4(324) unitarity=${tsRing6Unit.toExponential(1)}, all-vertex [U,G_v]=0 vs bare=${tsBareViol.toFixed(4)}, matter-projector lightcone=0 (inside=${tsHalfInside.toFixed(4)}), vac-id err=0, non-Eisenstein zeta_9 star-ring & ${beats}-beat norm/rev=0`,
    t0,
  )
}

// =================================================================================================
// GATE CLA-G2: 3x3 DIMER SCHUR GAP, L=3 MICROSCOPIC GAUSS & L=13 RECEIVER-FREE MESON DYNAMICS
// =================================================================================================

function build1DMesonCsr(l: number, jHop: number, gSq: number): SparseRealCsr {
  const dim = l * l
  const rows: [number, number][][] = Array.from({ length: dim }, () => [])
  for (let xq = 0; xq < l; xq++) {
    for (let xa = 0; xa < l; xa++) {
      const row = xq * l + xa
      rows[row]!.push([row, 0.5 * gSq * Math.abs(xq - xa)])
      if (xq > 0) rows[row]!.push([(xq - 1) * l + xa, -jHop])
      if (xq + 1 < l) rows[row]!.push([(xq + 1) * l + xa, -jHop])
      if (xa > 0) rows[row]!.push([xq * l + (xa - 1), -jHop])
      if (xa + 1 < l) rows[row]!.push([xq * l + (xa + 1), -jHop])
    }
  }
  return buildCsrFromRows(rows)
}

function build1DMesonInitialPacketTs(l: number): { readonly re: Float64Array; readonly im: Float64Array } {
  const re = new Float64Array(l * l)
  const im = new Float64Array(l * l)
  let normSq = 0
  for (let x = 1; x <= 5; x++) {
    const dx = x - 3.0
    const env = Math.exp((-0.5 * dx * dx) / (1.35 * 1.35))
    const ph = 0.5 * Math.PI * x
    const aRe = env * Math.cos(ph)
    const aIm = env * Math.sin(ph)
    re[x * l + x] = aRe
    im[x * l + x] = aIm
    normSq += aRe * aRe + aIm * aIm
  }
  const inv = 1 / Math.sqrt(normSq)
  for (let i = 0; i < l * l; i++) {
    re[i] = re[i]! * inv
    im[i] = im[i]! * inv
  }
  return { re, im }
}

function gate2DimerGaussAnd1DMeson(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_autonomous_meson_bell_transport
  assert(p2.chain_l === 13 && p2.chain_dim === 169, 'Expected L=13 chain_dim=169')
  assert(
    p2.q_bg_all_zero.length === 13 && p2.q_bg_all_zero.every((q) => q === 0),
    'q_bg must be identically 0 at every site',
  )
  assert(p2.initial_dst_prob === 0 && p2.chain_gauss_all_sites_exact, 'Initial dst prob must be 0 and Gauss exact')

  // 1. Exact L = 13 zero-background-charge local Gauss verification for all 169 (x_q, x_a) pairs
  const l = p2.chain_l
  for (let xq = 0; xq < l; xq++) {
    for (let xa = 0; xa < l; xa++) {
      const eLink = new Int32Array(l - 1)
      if (xq < xa) {
        for (let e = xq; e < xa; e++) eLink[e] = 1
      } else if (xa < xq) {
        for (let e = xa; e < xq; e++) eLink[e] = -1
      }
      for (let x = 0; x < l; x++) {
        const eOut = x < l - 1 ? eLink[x]! : 0
        const eIn = x > 0 ? eLink[x - 1]! : 0
        const q = (x === xq ? 1 : 0) - (x === xa ? 1 : 0)
        assert(eOut - eIn - q === 0, `1D q_bg=0 Gauss law failed at x=${x}, xq=${xq}, xa=${xa}`)
      }
    }
  }

  // 2. Unrestricted 81-dim L = 3 microscopic Gauss commutation [H_cov, G_v] = 0 vs bare violation = 2.0
  const dim81 = 81
  const hCov = new Float64Array(dim81 * dim81)
  const hBare = new Float64Array(dim81 * dim81)
  for (let xq = 0; xq < 3; xq++) {
    for (let xa = 0; xa < 3; xa++) {
      for (let e0 = 0; e0 < 3; e0++) {
        for (let e1 = 0; e1 < 3; e1++) {
          const row = ((xq * 3 + xa) * 3 + e0) * 3 + e1
          const en = (e0 === 0 ? 0 : 1) + (e1 === 0 ? 0 : 1)
          hCov[row * dim81 + row] = en
          hBare[row * dim81 + row] = en
          if (xq === 0) {
            const cCov = ((1 * 3 + xa) * 3 + ((e0 + 2) % 3)) * 3 + e1
            const cBare = ((1 * 3 + xa) * 3 + e0) * 3 + e1
            hCov[row * dim81 + cCov] = -1
            hCov[cCov * dim81 + row] = -1
            hBare[row * dim81 + cBare] = -1
            hBare[cBare * dim81 + row] = -1
          }
          if (xq === 1) {
            const cCov = ((2 * 3 + xa) * 3 + e0) * 3 + ((e1 + 2) % 3)
            const cBare = ((2 * 3 + xa) * 3 + e0) * 3 + e1
            hCov[row * dim81 + cCov] = -1
            hCov[cCov * dim81 + row] = -1
            hBare[row * dim81 + cBare] = -1
            hBare[cBare * dim81 + row] = -1
          }
          if (xa === 0) {
            const cCov = ((xq * 3 + 1) * 3 + ((e0 + 1) % 3)) * 3 + e1
            const cBare = ((xq * 3 + 1) * 3 + e0) * 3 + e1
            hCov[row * dim81 + cCov] = -1
            hCov[cCov * dim81 + row] = -1
            hBare[row * dim81 + cBare] = -1
            hBare[cBare * dim81 + row] = -1
          }
          if (xa === 1) {
            const cCov = ((xq * 3 + 2) * 3 + e0) * 3 + ((e1 + 1) % 3)
            const cBare = ((xq * 3 + 2) * 3 + e0) * 3 + e1
            hCov[row * dim81 + cCov] = -1
            hCov[cCov * dim81 + row] = -1
            hBare[row * dim81 + cBare] = -1
            hBare[cBare * dim81 + row] = -1
          }
        }
      }
    }
  }
  let tsMicroCovErr = 0
  let tsMicroBareViol = 0
  for (let v = 0; v < 3; v++) {
    const gDiag = new Float64Array(dim81)
    for (let xq = 0; xq < 3; xq++) {
      for (let xa = 0; xa < 3; xa++) {
        for (let e0 = 0; e0 < 3; e0++) {
          for (let e1 = 0; e1 < 3; e1++) {
            const idx = ((xq * 3 + xa) * 3 + e0) * 3 + e1
            const eOut = v === 0 ? e0 : v === 1 ? e1 : 0
            const eIn = v === 1 ? e0 : v === 2 ? e1 : 0
            const nq = xq === v ? 1 : 0
            const na = xa === v ? 1 : 0
            gDiag[idx] = (eOut + 6 - eIn + na - nq) % 3
          }
        }
      }
    }
    for (let i = 0; i < dim81; i++) {
      for (let j = 0; j < dim81; j++) {
        const dg = gDiag[j]! - gDiag[i]!
        tsMicroCovErr = Math.max(tsMicroCovErr, Math.abs(hCov[i * dim81 + j]! * dg))
        tsMicroBareViol = Math.max(tsMicroBareViol, Math.abs(hBare[i * dim81 + j]! * dg))
      }
    }
  }
  assert(
    tsMicroCovErr < 1e-14 &&
      p2.micro_l3_cov_gauss_comm_err < 1e-14 &&
      Math.abs(tsMicroBareViol - 2.0) < 1e-14 &&
      Math.abs(p2.micro_l3_bare_gauss_violation - 2.0) < 1e-14,
    `L=3 microscopic Gauss mismatch cov=${tsMicroCovErr} bare=${tsMicroBareViol}`,
  )

  // 3. Exact 3x3 relative-coordinate dimer Jacobi check across all g_sq
  const ck = Math.SQRT2
  let maxDimerDiff = 0
  for (const row of p2.dimer_checks) {
    const delta = 0.5 * row.g_sq
    const h3 = [
      [0, -ck, -ck],
      [-ck, delta, 0],
      [-ck, 0, delta],
    ]
    const eig = realSymJacobiEigh(h3)
    assert(eig.maxResid < 1e-13, `3x3 dimer Jacobi resid ${eig.maxResid}`)
    const tsGap = eig.evals[1]! - eig.evals[0]!
    const tsPBound = eig.evecs[0]![0]! ** 2
    const tsJEff = row.g_sq > 0 ? 4 / row.g_sq : 0
    const tsLo = row.g_sq > 0 ? Math.max(0, 1 - 16 / (row.g_sq * row.g_sq)) : 0.5
    maxDimerDiff = Math.max(
      maxDimerDiff,
      Math.abs(tsGap - row.delta_bind_exact),
      Math.abs(tsPBound - row.p_bound_dimer_k_pi2),
      Math.abs(tsJEff - row.j_eff_schur),
      Math.abs(tsLo - row.p_bound_lower_bound),
    )
    assert(tsPBound >= tsLo - 1e-12, `Dimer P_bound violated lower bound at g_sq=${row.g_sq}`)
    if (row.g_sq > 0) {
      assert(tsGap > delta, `Binding gap must exceed g^2/2 at g_sq=${row.g_sq}`)
    }
  }
  assert(maxDimerDiff < 1e-12, `3x3 dimer TS vs Rust mismatch: ${maxDimerDiff}`)

  // 4. Independent TS Miller-Bessel Chebyshev evolution on L=13 matching Rust Jacobi < 1e-11
  //    at BOTH fixed analytic t_pred (zero scanning) AND peak-scanned t_eval
  const psi0 = build1DMesonInitialPacketTs(l)
  let max1DDiff = 0
  for (const row of p2.meson_1d_sweep) {
    const expectedTPred = row.g_sq === 0 ? 6.5 / 2.0 : (6.5 * row.g_sq) / 8.0
    assert(
      Math.abs(row.t_pred - expectedTPred) < 1e-12,
      `1D t_pred formula mismatch at g_sq=${row.g_sq}: got=${row.t_pred} expected=${expectedTPred}`,
    )
    const csr = build1DMesonCsr(l, 1.0, row.g_sq)
    const eMin = -4.0
    const eMax = 0.5 * row.g_sq * (l - 1) + 4.0

    const evolvedPred = chebyshevEvolveCsr(csr, psi0.re, psi0.im, row.t_pred, eMin, eMax)
    let tsEtaPred = 0
    for (let xq = 7; xq <= 12; xq++) {
      for (let xa = 7; xa <= 12; xa++) {
        if (Math.abs(xq - xa) <= 1) {
          const idx = xq * l + xa
          tsEtaPred += evolvedPred.re[idx]! ** 2 + evolvedPred.im[idx]! ** 2
        }
      }
    }

    const evolved = chebyshevEvolveCsr(csr, psi0.re, psi0.im, row.t_eval, eMin, eMax)
    let tsEtaD1 = 0
    let tsEtaD0 = 0
    let tsPBound = 0
    let tsPDissoc = 0
    let tsNorm = 0
    for (let xq = 0; xq < l; xq++) {
      for (let xa = 0; xa < l; xa++) {
        const idx = xq * l + xa
        const prob = evolved.re[idx]! ** 2 + evolved.im[idx]! ** 2
        tsNorm += prob
        const d = Math.abs(xq - xa)
        if (d <= 1) tsPBound += prob
        else tsPDissoc += prob
        if (xq >= 7 && xq <= 12 && xa >= 7 && xa <= 12 && d <= 1) tsEtaD1 += prob
        if (xq === xa && xq >= 7 && xq <= 12) tsEtaD0 += prob
      }
    }
    assert(Math.abs(tsNorm - 1.0) < 1e-12, `1D Chebyshev norm drift at g_sq=${row.g_sq}: ${tsNorm}`)
    assert(row.jacobi_resid < 1e-11 && row.eig_unitarity_err < 1e-12, `Rust 1D Jacobi quality failed`)
    max1DDiff = Math.max(
      max1DDiff,
      Math.abs(tsEtaPred - row.eta_at_t_pred),
      Math.abs(tsEtaD1 - row.eta_meson_bound_d1),
      Math.abs(tsEtaD0 - row.eta_meson_contact_d0),
      Math.abs(tsPBound - row.p_bound_total),
      Math.abs(tsPDissoc - row.p_dissoc_d_ge2),
    )
  }
  assert(max1DDiff < 1e-11, `1D Chebyshev vs Rust Jacobi mismatch: ${max1DDiff}`)

  recordGate(
    'CLA-G2',
    'Tier A/B',
    '3x3 Confining Dimer Schur Gap, L=3 Microscopic Gauss & L=13 Fixed-t_pred + Peak Meson Dynamics',
    true,
    `L=13 q_bg=0 Gauss 169/169 exact, L=3(81-dim) [H_cov,G]=0 vs bare=2.0, dimer diff=${maxDimerDiff.toExponential(1)}, TS Chebyshev vs Rust Jacobi (t_pred & t_eval across ${p2.meson_1d_sweep.length} g^2 points) diff=${max1DDiff.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE CLA-G3: RECEIVER-FREE MESON BELL TRANSITION & ALL THREE NEGATIVE CONTROLS
// =================================================================================================

function obs3Ts(theta: number): CMat {
  return [
    [C1, C0, C0],
    [C0, cpx(Math.cos(theta)), cpx(Math.sin(theta))],
    [C0, cpx(Math.sin(theta)), cpx(-Math.cos(theta))],
  ]
}

function clickProjATs(x: number): CMat {
  const inv = 1 / (1 + x * x)
  return [
    [C0, C0, C0],
    [C0, cpx(x * x * inv), cpx(x * inv)],
    [C0, cpx(x * inv), cpx(inv)],
  ]
}

function clickProjBTs(y: number): CMat {
  const inv = 1 / (1 + y * y)
  return [
    [C0, C0, C0],
    [C0, cpx(inv), cpx(y * inv)],
    [C0, cpx(y * inv), cpx(y * y * inv)],
  ]
}

function buildBellRho9Ts(eta: number, v: number): CMat {
  const r = zerosC(9)
  r[0]![0] = cpx((1 - eta) ** 2)
  r[1]![1] = cpx(((1 - eta) * eta) / 2)
  r[2]![2] = cpx(((1 - eta) * eta) / 2)
  r[3]![3] = cpx((eta * (1 - eta)) / 2)
  r[6]![6] = cpx((eta * (1 - eta)) / 2)
  r[4]![4] = cpx((eta * eta * (1 - v)) / 4)
  r[8]![8] = cpx((eta * eta * (1 - v)) / 4)
  r[5]![5] = cpx((eta * eta * (1 + v)) / 4)
  r[7]![7] = cpx((eta * eta * (1 + v)) / 4)
  r[5]![7] = cpx(-(eta * eta * v) / 2)
  r[7]![5] = cpx(-(eta * eta * v) / 2)
  return r
}

function buildEberhardRho9Ts(eta: number, rVal: number): CMat {
  const den = 1 + rVal * rVal
  const r = zerosC(9)
  r[0]![0] = cpx((1 - eta) ** 2)
  r[1]![1] = cpx(((1 - eta) * eta * rVal * rVal) / den)
  r[2]![2] = cpx(((1 - eta) * eta) / den)
  r[3]![3] = cpx((eta * (1 - eta)) / den)
  r[6]![6] = cpx((eta * (1 - eta) * rVal * rVal) / den)
  r[5]![5] = cpx((eta * eta) / den)
  r[7]![7] = cpx((eta * eta * rVal * rVal) / den)
  r[5]![7] = cpx(-(eta * eta * rVal) / den)
  r[7]![5] = cpx(-(eta * eta * rVal) / den)
  return r
}

function evalBell9Ts(eta: number, v = 1.0): {
  readonly s: number
  readonly j025: number
  readonly j005: number
  readonly p22: number
  readonly nsErr: number
  readonly trErr: number
} {
  const rho = buildBellRho9Ts(eta, v)
  const trErr = Math.abs(traceC(rho).re - 1)
  const id3 = eyeC(3)
  const a0 = obs3Ts(0)
  const a1 = obs3Ts(Math.PI / 2)
  const b0 = obs3Ts((5 * Math.PI) / 4)
  const b1 = obs3Ts((3 * Math.PI) / 4)
  const ev = (a: CMat, b: CMat): number => traceC(mulC(kronC(a, b), rho)).re
  const s = ev(a0, b0) + ev(a0, b1) + ev(a1, b0) - ev(a1, b1)
  const nsErr = Math.abs(ev(a0, id3) - (1 - eta))

  const evalEb = (rVal: number): readonly [number, number] => {
    const rhoEb = buildEberhardRho9Ts(eta, rVal)
    const u = Math.sqrt(rVal)
    const ma1 = clickProjATs(0)
    const ma2 = clickProjATs(u)
    const mb1 = clickProjBTs(0)
    const mb2 = clickProjBTs(u)
    const te = (a: CMat, b: CMat): number => traceC(mulC(kronC(a, b), rhoEb)).re
    const p11 = te(ma1, mb1)
    const p12 = te(ma1, mb2)
    const p21 = te(ma2, mb1)
    const p22 = te(ma2, mb2)
    const pa1 = te(ma1, id3)
    const pb1 = te(id3, mb1)
    return [p11 + p12 + p21 - p22 - pa1 - pb1, p22]
  }
  const [j025, p22] = evalEb(0.25)
  const [j005] = evalEb(0.05)
  return { s, j025, j005, p22, nsErr, trErr }
}

function crossDistTs(a: number, b: number): number {
  const adj: readonly (readonly number[])[] = [
    [1, 3, 5, 7],
    [0, 2],
    [1],
    [0, 4],
    [3],
    [0, 6],
    [5],
    [0, 8],
    [7],
  ]
  const dist = Array.from({ length: 9 }, () => 99)
  dist[a] = 0
  const queue = [a]
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head]!
    for (const w of adj[u]!) {
      if (dist[w]! > dist[u]! + 1) {
        dist[w] = dist[u]! + 1
        queue.push(w)
      }
    }
  }
  return dist[b]!
}

function buildCrossCsrTs(gSq: number): SparseRealCsr {
  const edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 4],
    [0, 5],
    [5, 6],
    [0, 7],
    [7, 8],
  ]
  const n = 9
  const dim = n * n
  const rows: [number, number][][] = Array.from({ length: dim }, () => [])
  for (let vq = 0; vq < n; vq++) {
    for (let va = 0; va < n; va++) {
      rows[vq * n + va]!.push([vq * n + va, 0.5 * gSq * crossDistTs(vq, va)])
    }
  }
  for (const [u, w] of edges) {
    for (let va = 0; va < n; va++) {
      rows[u * n + va]!.push([w * n + va, -1])
      rows[w * n + va]!.push([u * n + va, -1])
    }
    for (let vq = 0; vq < n; vq++) {
      rows[vq * n + u]!.push([vq * n + w, -1])
      rows[vq * n + w]!.push([vq * n + u, -1])
    }
  }
  return buildCsrFromRows(rows)
}

function gate3BellTransitionAndNegativeControls(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_autonomous_meson_bell_transport

  // 1. Verify all 1D meson Bell values via explicit 9x9 density matrix traces at BOTH t_pred and t_eval
  let maxBellDiff = 0
  for (const row of p2.meson_1d_sweep) {
    const bPred = evalBell9Ts(row.eta_at_t_pred, 1.0)
    const b = evalBell9Ts(row.eta_meson_bound_d1, 1.0)
    assert(
      b.trErr < 1e-14 &&
        b.nsErr < 1e-14 &&
        Math.abs(b.p22) < 1e-14 &&
        bPred.trErr < 1e-14 &&
        bPred.nsErr < 1e-14 &&
        Math.abs(bPred.p22) < 1e-14,
      '9x9 rho trace/ns/P22 failed',
    )
    assert(
      row.rho_trace_err < 1e-14 &&
        row.rho_herm_err < 1e-14 &&
        row.rho_min_eig >= -1e-14 &&
        row.no_signaling_err < 1e-14 &&
        Math.abs(row.p22_eberhard_r025) < 1e-14,
      `Rust 9x9 Bell quality failed at g_sq=${row.g_sq}`,
    )
    maxBellDiff = Math.max(
      maxBellDiff,
      Math.abs(bPred.s - row.s_uncond_chsh_at_t_pred),
      Math.abs(bPred.j025 - row.j_eberhard_r025_at_t_pred),
      Math.abs(bPred.j005 - row.j_eberhard_r005_at_t_pred),
      Math.abs(b.s - row.s_uncond_chsh),
      Math.abs(b.j025 - row.j_eberhard_r025),
      Math.abs(b.j005 - row.j_eberhard_r005),
    )
  }
  assert(maxBellDiff < 1e-12, `9x9 Bell TS vs Rust mismatch: ${maxBellDiff}`)

  // Negative Control #1: Unconfined g^2 = 0 dissociation vs Confining g^2 = 20, 40 receiver-free
  // Bell violation at BOTH fixed analytic t_pred (zero scanning) AND peak t_eval
  const g0Row = p2.meson_1d_sweep[0]!
  const gMaxRow = p2.meson_1d_sweep[p2.meson_1d_sweep.length - 1]!
  assert(
    g0Row.g_sq === 0 &&
      g0Row.p_dissoc_d_ge2 > 0.7 &&
      g0Row.eta_at_t_pred < 0.25 &&
      g0Row.s_uncond_chsh_at_t_pred < 2.0 &&
      g0Row.j_eberhard_r025_at_t_pred < 0 &&
      g0Row.eta_meson_bound_d1 < 0.25 &&
      g0Row.s_uncond_chsh < 2.0 &&
      g0Row.j_eberhard_r025 < 0 &&
      g0Row.j_eberhard_r005 < 0,
    'Unconfined g^2=0 negative control failed',
  )
  assert(
    gMaxRow.g_sq >= 40 &&
      gMaxRow.eta_at_t_pred > 0.93 &&
      gMaxRow.s_uncond_chsh_at_t_pred > 2.5 &&
      gMaxRow.j_eberhard_r025_at_t_pred > 0.024 &&
      gMaxRow.eta_meson_bound_d1 > 0.93 &&
      gMaxRow.eta_meson_contact_d0 > 0.92 &&
      gMaxRow.p_bound_total > 0.999 &&
      gMaxRow.s_uncond_chsh > 2.5 &&
      gMaxRow.j_eberhard_r025 > 0.024,
    'Confining g^2=40 receiver-free Bell violation failed (fixed t_pred and/or t_eval)',
  )
  if (art.mode === 'full') {
    const g20Row = p2.meson_1d_sweep.find((r) => r.g_sq === 20)
    assert(
      g20Row !== undefined &&
        g20Row.eta_at_t_pred > 0.9 &&
        g20Row.s_uncond_chsh_at_t_pred > 2.3 &&
        g20Row.j_eberhard_r025_at_t_pred > 0.018 &&
        g20Row.s_uncond_chsh > 2.35 &&
        g20Row.j_eberhard_r025 > 0.02,
      'Confining g^2=20 fixed t_pred and t_eval Bell violation failed',
    )
  }

  // 2. Negative Control #2: Single colored quark own-time peak scan (source-only q_bg[3] = -1, zero receiver anchor)
  // Verify BOTH:
  // (a) Free quark (g^2 = 0) reaches destination ballistically (eta_dst_peak > 0.85, zero hidden barrier)
  // (b) Confined quark (g^2 >= 5) remains source-trapped across the ENTIRE scan window (S < 2, J < 0)
  const l = p2.chain_l
  const psi0Sq: Cpx[] = Array.from({ length: l }, () => C0)
  let sqNorm = 0
  for (let x = 1; x <= 5; x++) {
    const dx = x - 3.0
    const env = Math.exp((-0.5 * dx * dx) / (1.35 * 1.35))
    psi0Sq[x] = cScale(cExpI(0.5 * Math.PI * x), env)
    sqNorm += cNormSq(psi0Sq[x]!)
  }
  for (let x = 0; x < l; x++) psi0Sq[x] = cScale(psi0Sq[x]!, 1 / Math.sqrt(sqNorm))

  let maxSqDiff = 0
  for (const row of p2.single_quark_control_sweep) {
    const hSq: number[][] = Array.from({ length: l }, () => Array.from({ length: l }, () => 0))
    for (let x = 0; x < l; x++) {
      hSq[x]![x] = 0.5 * row.g_sq * Math.abs(x - 3)
      if (x + 1 < l) {
        hSq[x]![x + 1] = -1
        hSq[x + 1]![x] = -1
      }
    }
    const eig = realSymJacobiEigh(hSq)
    const nScanSq = 240
    let tsEtaPeak = -1
    let tsSrcMin = 2
    let tsSrcAtPeak = 0
    for (let step = 0; step < nScanSq; step++) {
      const t = 0.2 + (step / (nScanSq - 1)) * (row.t_scan_max - 0.2)
      const psiT = evolveRealEigh(eig, psi0Sq, t)
      let pSrc = 0
      let pDst = 0
      for (let x = 1; x <= 5; x++) pSrc += cNormSq(psiT[x]!)
      for (let x = 7; x <= 12; x++) pDst += cNormSq(psiT[x]!)
      if (pSrc < tsSrcMin) tsSrcMin = pSrc
      if (pDst > tsEtaPeak) {
        tsEtaPeak = pDst
        tsSrcAtPeak = pSrc
      }
    }
    const bellSq = evalBell9Ts(tsEtaPeak, 1.0)
    maxSqDiff = Math.max(
      maxSqDiff,
      Math.abs(tsEtaPeak - row.eta_dst_peak),
      Math.abs(tsSrcMin - row.prob_src_min),
      Math.abs(tsSrcAtPeak - row.prob_src_at_t_peak),
      Math.abs(bellSq.s - row.s_uncond_chsh_peak),
      Math.abs(bellSq.j025 - row.j_eberhard_r025_peak),
    )
    if (row.g_sq === 0) {
      assert(
        row.eta_dst_peak > 0.85,
        `Free single quark g^2=0 must reach destination ballistically (>0.85), got ${row.eta_dst_peak}`,
      )
    } else {
      assert(
        row.s_uncond_chsh_peak < 2.0 && row.j_eberhard_r025_peak < 0,
        `Confined single quark control must fail Bell at all times for g_sq=${row.g_sq}`,
      )
      if (row.g_sq >= 5.0) {
        assert(
          row.prob_src_min > 0.93 && row.eta_dst_peak < 5e-3,
          `Confined single quark g^2=${row.g_sq} must trap at source (prob_src_min=${row.prob_src_min}, eta_dst_peak=${row.eta_dst_peak})`,
        )
      }
      if (row.g_sq >= 10.0) {
        assert(
          row.prob_src_min > 0.98 && row.eta_dst_peak < 1e-3,
          `Strong-coupling single quark g^2=${row.g_sq} must trap strictly (prob_src_min=${row.prob_src_min}, eta_dst_peak=${row.eta_dst_peak})`,
        )
      }
    }
  }
  const sq0 = p2.single_quark_control_sweep[0]!
  const sqMax = p2.single_quark_control_sweep[p2.single_quark_control_sweep.length - 1]!
  assert(
    maxSqDiff < 1e-11 &&
      sq0.g_sq === 0 &&
      sq0.eta_dst_peak > 0.95 &&
      sqMax.prob_src_min > 0.99 &&
      sqMax.eta_dst_peak < 1e-5,
    `Single quark free vs confined scan mismatch: diff=${maxSqDiff} g0_peak=${sq0.eta_dst_peak} gMax_src_min=${sqMax.prob_src_min} gMax_dst_peak=${sqMax.eta_dst_peak}`,
  )

  // 3. Negative Control #3: Isotropic k = 0 meson on 9-vertex 2D 4-arm cross (q_bg = 0 everywhere!)
  assert(p2.cross_2d_verts === 9 && p2.cross_2d_dim === 81, 'Expected 9-vertex 81-dim cross')
  const psi0CrossRe = new Float64Array(81)
  const psi0CrossIm = new Float64Array(81)
  psi0CrossRe[0] = 1
  let maxCrossDiff = 0
  for (const row of p2.isotropic_cross_control_sweep) {
    const csr = buildCrossCsrTs(row.g_sq)
    const evolved = chebyshevEvolveCsr(csr, psi0CrossRe, psi0CrossIm, row.t_eval, -8.0, 2.0 * row.g_sq + 8.0)
    const armProb = (arm: readonly number[]): number => {
      let acc = 0
      for (const vq of arm) {
        for (const va of arm) {
          if (crossDistTs(vq, va) <= 1) {
            const idx = vq * 9 + va
            acc += evolved.re[idx]! ** 2 + evolved.im[idx]! ** 2
          }
        }
      }
      return acc
    }
    const pn = armProb([1, 2])
    const pe = armProb([3, 4])
    const ps = armProb([5, 6])
    const pw = armProb([7, 8])
    const tsSymErr = Math.max(Math.abs(pn - pe), Math.abs(ps - pe), Math.abs(pw - pe))
    let tsPBound = 0
    for (let vq = 0; vq < 9; vq++) {
      for (let va = 0; va < 9; va++) {
        if (crossDistTs(vq, va) <= 1) {
          const idx = vq * 9 + va
          tsPBound += evolved.re[idx]! ** 2 + evolved.im[idx]! ** 2
        }
      }
    }
    maxCrossDiff = Math.max(
      maxCrossDiff,
      Math.abs(pe - row.eta_east_arm),
      Math.abs(tsPBound - row.p_bound_total),
    )
    assert(
      tsSymErr < 1e-13 &&
        row.max_arm_symmetry_err < 1e-13 &&
        pe <= 0.25 + 1e-12 &&
        row.s_uncond_chsh < 2.0 &&
        row.j_eberhard_r025 < 0,
      `Isotropic 2D cross negative control failed at g_sq=${row.g_sq}`,
    )
  }
  const crossMax = p2.isotropic_cross_control_sweep[p2.isotropic_cross_control_sweep.length - 1]!
  assert(
    maxCrossDiff < 1e-11 && crossMax.p_bound_total > 0.99 && crossMax.eta_east_arm < 0.25,
    `Isotropic 2D cross mismatch diff=${maxCrossDiff}`,
  )

  recordGate(
    'CLA-G3',
    'Tier A/B',
    'Receiver-Free Meson Bell Violation (Fixed t_pred + Peak, V=1 Spin-Factorized) & Three Negative Controls',
    true,
    `q_bg=0 meson g^2=40 fixed t_pred: eta=${gMaxRow.eta_at_t_pred.toFixed(4)} S=${gMaxRow.s_uncond_chsh_at_t_pred.toFixed(4)}>2.50 J=${gMaxRow.j_eberhard_r025_at_t_pred.toFixed(5)}>0 (peak eta=${gMaxRow.eta_meson_bound_d1.toFixed(4)}), controls: g^2=0 meson fails Bell (eta=${g0Row.eta_meson_bound_d1.toFixed(3)}), single-q free g^2=0 arrives (${sq0.eta_dst_peak.toFixed(4)}) vs confined g^2=40 trapped all-time (peak=${sqMax.eta_dst_peak.toExponential(1)}, src_min=${sqMax.prob_src_min.toFixed(4)}), iso-2D-cross (${crossMax.eta_east_arm.toFixed(4)}<=0.25), diff=${Math.max(maxBellDiff, maxSqDiff, maxCrossDiff).toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE CLA-G4: FINITE QUASI-1D 2-ROW HARD-WALLED 2x4 3-PLAQUETTE STRIP (1728-DIM EXACT GF(3) GAUSS,
//              q_bg = 0 EVERYWHERE, OPEN-BOUNDARY REVIVAL)
// =================================================================================================

function gate4Ladder2DThreePlaquette(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_autonomous_meson_bell_transport
  assert(
    p2.ladder_2d_verts === 8 &&
      p2.ladder_2d_edges === 10 &&
      p2.ladder_2d_plaquettes === 3 &&
      p2.ladder_2d_gauss_dim === 1728 &&
      p2.ladder_2d_gauss_closure_exact &&
      p2.ladder_2d_herm_err < 1e-14,
    '2D 3-plaquette ladder structural metadata check failed',
  )

  const edges: readonly (readonly [number, number])[] = [
    [0, 2],
    [2, 4],
    [4, 6],
    [1, 3],
    [3, 5],
    [5, 7],
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
  ]
  const plaqEdges: readonly (readonly (readonly [number, number])[])[] = [
    [
      [0, 1],
      [7, 1],
      [3, 2],
      [6, 2],
    ],
    [
      [1, 1],
      [8, 1],
      [4, 2],
      [7, 2],
    ],
    [
      [2, 1],
      [9, 1],
      [5, 2],
      [8, 2],
    ],
  ]

  const dim = 1728
  const links = new Uint8Array(dim * 10)
  const idxOf = (vq: number, va: number, e3: number, e4: number, e5: number): number =>
    (vq * 8 + va) * 27 + (e3 + 3 * e4 + 9 * e5)

  // Solve exact local GF(3) Gauss law at all 8 vertices (q_bg = 0 everywhere!) across all 1728 states
  for (let vq = 0; vq < 8; vq++) {
    for (let va = 0; va < 8; va++) {
      const qVert = [0, 0, 0, 0, 0, 0, 0, 0]
      qVert[vq] = (qVert[vq]! + 1) % 3
      qVert[va] = (qVert[va]! + 2) % 3
      for (let m = 0; m < 27; m++) {
        const e3 = m % 3
        const e4 = Math.floor(m / 3) % 3
        const e5 = Math.floor(m / 9) % 3
        const e6 = (e3 + 3 - qVert[1]!) % 3
        const e7 = (e4 + 6 - e3 - qVert[3]!) % 3
        const e8 = (e5 + 6 - e4 - qVert[5]!) % 3
        const e9 = (6 - e5 - qVert[7]!) % 3
        const e0 = (qVert[0]! + 3 - e6) % 3
        const e1 = (qVert[2]! + e0 + 3 - e7) % 3
        const e2 = (qVert[4]! + e1 + 3 - e8) % 3
        assert((e9 + 3 - e2) % 3 === qVert[6], '2D ladder Gauss closure failed at v=6')
        const s = (vq * 8 + va) * 27 + m
        const off = s * 10
        links[off] = e0
        links[off + 1] = e1
        links[off + 2] = e2
        links[off + 3] = e3
        links[off + 4] = e4
        links[off + 5] = e5
        links[off + 6] = e6
        links[off + 7] = e7
        links[off + 8] = e8
        links[off + 9] = e9
        // Independent check of Gauss divergence at all 8 vertices
        for (let v = 0; v < 8; v++) {
          let div = 0
          for (let ei = 0; ei < 10; ei++) {
            const [u, w] = edges[ei]!
            if (u === v) div = (div + links[off + ei]!) % 3
            else if (w === v) div = (div + 3 - links[off + ei]!) % 3
          }
          assert(div === qVert[v], `2D ladder Gauss verification failed at s=${s} v=${v}`)
        }
      }
    }
  }

  const buildLadderCsr = (gSq: number, beta: number): SparseRealCsr => {
    const rows: [number, number][][] = Array.from({ length: dim }, () => [])
    const eNew = new Uint8Array(10)
    for (let vq = 0; vq < 8; vq++) {
      for (let va = 0; va < 8; va++) {
        for (let m = 0; m < 27; m++) {
          const s = (vq * 8 + va) * 27 + m
          const off = s * 10
          let e2 = 0
          for (let ei = 0; ei < 10; ei++) {
            if (links[off + ei]! !== 0) e2++
          }
          rows[s]!.push([s, 0.5 * gSq * e2])

          if (beta !== 0) {
            for (let p = 0; p < 3; p++) {
              for (const dir of [1, 2]) {
                for (let ei = 0; ei < 10; ei++) eNew[ei] = links[off + ei]!
                for (const [ei, d] of plaqEdges[p]!) {
                  eNew[ei] = (eNew[ei]! + ((d * dir) % 3)) % 3
                }
                const col = idxOf(vq, va, eNew[3]!, eNew[4]!, eNew[5]!)
                rows[s]!.push([col, -beta])
              }
            }
          }

          for (let ei = 0; ei < 10; ei++) {
            const [u, w] = edges[ei]!
            if (vq === u) {
              for (let k = 0; k < 10; k++) eNew[k] = links[off + k]!
              eNew[ei] = (eNew[ei]! + 2) % 3
              rows[s]!.push([idxOf(w, va, eNew[3]!, eNew[4]!, eNew[5]!), -1])
            } else if (vq === w) {
              for (let k = 0; k < 10; k++) eNew[k] = links[off + k]!
              eNew[ei] = (eNew[ei]! + 1) % 3
              rows[s]!.push([idxOf(u, va, eNew[3]!, eNew[4]!, eNew[5]!), -1])
            }
            if (va === u) {
              for (let k = 0; k < 10; k++) eNew[k] = links[off + k]!
              eNew[ei] = (eNew[ei]! + 1) % 3
              rows[s]!.push([idxOf(vq, w, eNew[3]!, eNew[4]!, eNew[5]!), -1])
            } else if (va === w) {
              for (let k = 0; k < 10; k++) eNew[k] = links[off + k]!
              eNew[ei] = (eNew[ei]! + 2) % 3
              rows[s]!.push([idxOf(vq, u, eNew[3]!, eNew[4]!, eNew[5]!), -1])
            }
          }
        }
      }
    }
    return buildCsrFromRows(rows)
  }

  // Verify sparse Hermiticity at g^2 = 20, beta = 0.25
  const csrCheck = buildLadderCsr(20.0, 0.25)
  let tsHermErr = 0
  for (let r = 0; r < dim; r++) {
    for (let p = csrCheck.rowPtr[r]!; p < csrCheck.rowPtr[r + 1]!; p++) {
      const c = csrCheck.colIdx[p]!
      const val = csrCheck.vals[p]!
      let revVal = 0
      for (let q = csrCheck.rowPtr[c]!; q < csrCheck.rowPtr[c + 1]!; q++) {
        if (csrCheck.colIdx[q]! === r) revVal += csrCheck.vals[q]!
      }
      tsHermErr = Math.max(tsHermErr, Math.abs(val - revVal))
    }
  }
  assert(tsHermErr === 0, `2D ladder Hermiticity error: ${tsHermErr}`)

  const psi0Re = new Float64Array(dim)
  const psi0Im = new Float64Array(dim)
  const invSqrt2 = Math.SQRT1_2
  psi0Re[idxOf(0, 0, 0, 0, 0)] = invSqrt2
  psi0Re[idxOf(1, 1, 0, 0, 0)] = invSqrt2

  const vertDist = (u: number, w: number): number =>
    Math.abs(Math.floor(u / 2) - Math.floor(w / 2)) + Math.abs((u % 2) - (w % 2))

  let max2DDiff = 0
  let max2DRevErr = 0
  for (const row of p2.ladder_2d_sweep) {
    const csr = buildLadderCsr(row.g_sq, row.beta_magnetic)
    const eMin = -6.0 - 6.0 * row.beta_magnetic
    const eMax = 5.0 * row.g_sq + 6.0 + 6.0 * row.beta_magnetic
    const evolved = chebyshevEvolveCsr(csr, psi0Re, psi0Im, row.t_eval, eMin, eMax)

    let tsCol3Bound = 0
    let tsCol3D0 = 0
    let tsPBound = 0
    let tsPDissoc = 0
    let tsNormSq = 0
    for (let vq = 0; vq < 8; vq++) {
      for (let va = 0; va < 8; va++) {
        const d = vertDist(vq, va)
        const base = (vq * 8 + va) * 27
        let pPair = 0
        for (let m = 0; m < 27; m++) {
          const i = base + m
          pPair += evolved.re[i]! ** 2 + evolved.im[i]! ** 2
        }
        tsNormSq += pPair
        if (d <= 1) tsPBound += pPair
        else tsPDissoc += pPair
        if ((vq === 6 || vq === 7) && (va === 6 || va === 7)) {
          tsCol3Bound += pPair
          if (vq === va) tsCol3D0 += pPair
        }
      }
    }
    const tsNormErr = Math.abs(tsNormSq - 1.0)
    assert(tsNormErr < 1e-12 && row.norm_err < 1e-12, `2D ladder norm drift ts=${tsNormErr} rust=${row.norm_err}`)
    assert(row.reversal_err < 1e-11, `Rust 2D ladder reversal err ${row.reversal_err}`)

    // Reversal check on g_sq = 0 and max g_sq
    if (row.g_sq === 0 || row.g_sq >= 20) {
      const rev = chebyshevEvolveCsr(csr, evolved.re, evolved.im, -row.t_eval, eMin, eMax)
      let revDiff = 0
      for (let i = 0; i < dim; i++) {
        revDiff = Math.max(revDiff, Math.hypot(rev.re[i]! - psi0Re[i]!, rev.im[i]! - psi0Im[i]!))
      }
      max2DRevErr = Math.max(max2DRevErr, revDiff)
      assert(revDiff < 1e-11, `TS 2D ladder reversal err ${revDiff} at g_sq=${row.g_sq}`)
    }

    const bell = evalBell9Ts(tsCol3Bound, 1.0)
    max2DDiff = Math.max(
      max2DDiff,
      Math.abs(tsCol3Bound - row.eta_2d_col3_bound),
      Math.abs(tsCol3D0 - row.eta_2d_col3_d0),
      Math.abs(tsPBound - row.p_bound_total),
      Math.abs(tsPDissoc - row.p_dissoc_d_ge2),
      Math.abs(bell.s - row.s_uncond_chsh),
      Math.abs(bell.j025 - row.j_eberhard_r025),
    )
  }

  const l0 = p2.ladder_2d_sweep[0]!
  const lMax = p2.ladder_2d_sweep[p2.ladder_2d_sweep.length - 1]!
  assert(
    max2DDiff < 1e-11 &&
      l0.g_sq === 0 &&
      l0.eta_2d_col3_bound < 0.25 &&
      l0.s_uncond_chsh < 2.0 &&
      l0.j_eberhard_r025 < 0 &&
      lMax.g_sq >= 20 &&
      lMax.eta_2d_col3_bound > 0.84 &&
      lMax.p_bound_total > 0.99 &&
      lMax.s_uncond_chsh > 2.05 &&
      lMax.j_eberhard_r025 > 0.01,
    `2D 3-plaquette ladder Bell transition check failed: diff=${max2DDiff}`,
  )

  recordGate(
    'CLA-G4',
    'Tier B',
    'Quasi-1D 2-Row Hard-Walled 2x4 3-Plaquette Strip (1728-dim Exact GF(3) Gauss, q_bg=0, beta=0.25) Open-Boundary Revival',
    true,
    `1728/1728 Gauss closure exact, herm=0, g^2=0 eta=${l0.eta_2d_col3_bound.toFixed(4)} (S=${l0.s_uncond_chsh.toFixed(4)}<2) vs g^2=20 eta=${lMax.eta_2d_col3_bound.toFixed(4)} (S=${lMax.s_uncond_chsh.toFixed(4)}>2, J=${lMax.j_eberhard_r025.toFixed(5)}>0), TS vs Rust diff=${max2DDiff.toExponential(1)}, rev=${max2DRevErr.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE CLA-G5: EBERHARD OPERATOR ALGEBRA, EPISTEMIC 3-TIER BOUNDARY & RESOURCE BUDGETS
// =================================================================================================

function gate5EberhardEpistemicAndBudgets(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. 16/16 deterministic LHV Clauser-Horne bound CH <= 0
  for (let mask = 0; mask < 16; mask++) {
    const a1 = mask & 1
    const a2 = (mask >> 1) & 1
    const b1 = (mask >> 2) & 1
    const b2 = (mask >> 3) & 1
    const ch = a1 * b1 + a1 * b2 + a2 * b1 - a2 * b2 - a1 - b1
    assert(ch <= 0, `Deterministic LHV CH > 0 at mask ${mask}`)
  }

  // 2. Explicit 3x3 click projector symmetry, idempotence, zero no-click port & exact Eberhard trace
  let maxOpErr = 0
  for (const rVal of [0.05, 0.25, 1.0]) {
    const u = Math.sqrt(rVal)
    const ma2 = clickProjATs(u)
    const mb2 = clickProjBTs(u)
    assert(
      maxDiffC(mulC(ma2, ma2), ma2) < 1e-14 && maxDiffC(mulC(mb2, mb2), mb2) < 1e-14,
      `Click projector idempotence failed at r=${rVal}`,
    )
    for (let i = 0; i < 3; i++) {
      assert(
        cAbs(ma2[0]![i]!) === 0 &&
          cAbs(ma2[i]![0]!) === 0 &&
          cAbs(mb2[0]![i]!) === 0 &&
          cAbs(mb2[i]![0]!) === 0,
        'Click projector must vanish on no-click port 0',
      )
    }
    for (const eta of [1 / 16, 0.5, 2 / 3, 0.765, 0.94]) {
      const b = evalBell9Ts(eta, 1.0)
      const sExact = 2 * Math.SQRT2 * eta * eta + 2 * (1 - eta) * (1 - eta)
      const j025Exact = ((0.25 * 0.25 * eta) / ((1 + 0.0625) * 1.25)) * (eta * 3.25 - 2.5)
      maxOpErr = Math.max(maxOpErr, Math.abs(b.s - sExact), Math.abs(b.j025 - j025Exact), Math.abs(b.p22))
    }
  }
  assert(maxOpErr < 1e-14, `9x9 CHSH/Eberhard operator algebra error: ${maxOpErr}`)

  // 3. Eberhard-only window (0.67, 0.82) check (including Rust g^2 = 7.5 witness in full mode)
  if (art.mode === 'full') {
    const w75 = art.part2_autonomous_meson_bell_transport.meson_1d_sweep.find((r) => r.g_sq === 7.5)
    assert(
      w75 !== undefined &&
        w75.eta_meson_bound_d1 > 2 / 3 &&
        w75.eta_meson_bound_d1 < 2 * (Math.SQRT2 - 1) &&
        w75.s_uncond_chsh < 2.0 &&
        w75.j_eberhard_r005 > 0,
      'Expected full-mode g^2=7.5 Eberhard-only witness (S < 2, J_r005 > 0)',
    )
  }

  // 4. Honest epistemic 3-tier scope check
  const scope = art.epistemic_scope
  assert(
    scope.tier_a_lean_module === 'code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean',
    'Tier A Lean module path mismatch',
  )
  assert(
    scope.tier_b_rust_engine === 'code/compute/physics/canonical-link-autonomous-bell-rust/src/main.rs',
    'Tier B Rust engine path mismatch',
  )
  assert(
    scope.tier_c_open_boundary.includes('1 / (2 D)') &&
      scope.tier_c_open_boundary.includes('collimation') &&
      scope.tier_c_open_boundary.includes('0-link bare U') &&
      scope.tier_c_open_boundary.includes('SU(3)') &&
      scope.tier_c_open_boundary.includes('q_bg = 0') &&
      scope.tier_c_open_boundary.includes('spin-factorized') &&
      scope.tier_c_open_boundary.includes('V = 1') &&
      scope.tier_c_open_boundary.includes('quasi-1D') &&
      scope.tier_c_open_boundary.includes('open-boundary revival') &&
      scope.tier_c_open_boundary.includes('global weight-6') &&
      scope.tier_c_open_boundary.includes('vacuum-link static identity'),
    'Tier C boundary must honestly scope spin-factorized V=1, quasi-1D strip revival, global weight-6 1D U_plaq, vacuum-link identity limit, D>=2 collimation, 0-link bare U, and continuum 3+1D SU(3) QCD',
  )

  // 5. Wall-time & peak RSS resource budgets
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  const peakRssMb = peakRssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(peakRssBytes < MAX_RSS_BYTES, `Verifier peak RSS ${peakRssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'CLA-G5',
    'Tier A/B/C',
    '9x9 Eberhard Algebra, Epistemic 3-Tier Scope & Wall-Time / RSS Resource Budgets',
    true,
    `16/16 LHV CH<=0, 9x9 CHSH/Eberhard op err=${maxOpErr.toExponential(1)}, Tier-C collimation/bare-U/SU(3) scoped, wall=${wallMs.toFixed(0)} ms (<5000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE CLA-G6: STATIC LEAN 4 PURITY, ZERO-DEP/ZERO-PRNG RUST & 22-PATTERN HYGIENE AUDIT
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

function extractLeanComments(src: string): string {
  let out = ''
  let blockDepth = 0
  let inLine = false
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      out += ch
      if (ch === '\n') inLine = false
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
      inLine = true
      i += 2
      continue
    }
    i++
  }
  return out
}

function extractLineComments(src: string): string {
  return src
    .split('\n')
    .filter((ln) => /^\s*\/\//.test(ln))
    .join('\n')
}

function gate6LeanCargoPrngAndHygiene(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml ${CARGO_TOML_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  const reqImports = [
    'import Vibe.Base.RealAnalysis',
    'import Vibe.Base.MathlibBridges',
    'import Vibe.Fock.Ring',
    'import Vibe.UnifiedLinkBeatAndBellTransport',
    'import Vibe.DynamicalGauge3D4DSU3',
    'import Vibe.DynamicalQECAndGaugeClosure',
  ]
  for (const reqImp of reqImports) {
    assert(leanCode.includes(reqImp), `Missing required Lean import: ${reqImp}`)
  }
  for (const reqDef of [
    'claUCanon',
    'claRingGauss',
    'claSiteProj',
    'claMesonFlux',
    'claMesonRelH',
    'claMesonBellRho',
    'claMesonEberhardRho',
    'claCycUCanon',
  ]) {
    assert(leanCode.includes(reqDef), `Missing required Lean definition: ${reqDef}`)
  }
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing set_option autoImplicit false')

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found in CanonicalLinkRuleAndAutonomousBell.lean`)
  }

  const expectedHeadlines = [
    'thm_cla_canonical_multi_site_link_beat_unitarity_and_lightcone',
    'thm_cla_color_neutral_meson_zero_string_energy',
    'thm_cla_meson_effective_dispersion_and_binding',
    'thm_cla_receiver_free_entangled_meson_bell_violation',
    'thm_cla_exact_cyclotomic_canonical_unitarity_and_reversal',
    'thm_cla_tier_c_collimation_and_continuum_qcd_boundary',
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

  // Zero-dep Cargo.toml (TOML section parser supporting absent or empty dependency sections) & zero-PRNG Rust audit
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
        `Cargo.toml [${secName}] must have zero external dependencies, found: ${activeLines.join(', ')}`,
      )
    }
  }
  for (const prngToken of ['rand::', 'StdRng', 'SmallRng', 'xorshift', 'splitmix', 'lcg_']) {
    assert(!rustRaw.toLowerCase().includes(prngToken.toLowerCase()), `Forbidden PRNG token ${prngToken} in Rust`)
  }

  // Zero prose semicolons across Lean comments/docstrings, Rust/TS comment lines, and JSON artifact
  assert(!extractLeanComments(leanRaw).includes(';'), 'Prose semicolon found in Lean comments/docstrings')
  assert(!extractLineComments(rustRaw).includes(';'), 'Prose semicolon found in Rust comments')
  assert(!extractLineComments(verifierRaw).includes(';'), 'Prose semicolon found in TS comments')
  assert(!rawArtifact.includes(';'), 'Prose semicolon found in Rust JSON artifact')

  // Open-source & timeless hygiene scan across all module files (22 standard rules)
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['vr-tag', new RegExp('\\bV' + 'R-\\d+')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('front' + 'ier\\d+', 'i')],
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
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['overclaimed-unanchored-channel', new RegExp('self' + '-assembl', 'i')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['CanonicalLinkRuleAndAutonomousBell.lean', leanRaw],
    ['canonical-link-autonomous-bell-rust/src/main.rs', rustRaw],
    ['canonical-link-autonomous-bell-rust/Cargo.toml', cargoRaw],
    ['test/verify/canonical-link-autonomous-bell.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'CLA-G6',
    'Tier A',
    'Lean 4 Static Audit (6 ASCII Theorems, 0 if_pos/if_neg), Zero-Dep/Zero-PRNG Rust & Hygiene Scan',
    true,
    `6/6 ASCII headline theorems (thm_cla_*), ${reqImports.length}/${reqImports.length} required Vibe imports, 0 forbidden Lean constructs, 0 if_pos/if_neg, 0 Cargo deps, 0 PRNGs, 0 hygiene leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1CanonicalMultiSiteLinkBeat(rustArtifact)
gate2DimerGaussAnd1DMeson(rustArtifact)
gate3BellTransitionAndNegativeControls(rustArtifact)
gate4Ladder2DThreePlaquette(rustArtifact)
gate5EberhardEpistemicAndBudgets(rustArtifact)
gate6LeanCargoPrngAndHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (canonical-link-autonomous-bell / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'canonical-link-autonomous-bell',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
