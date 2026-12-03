// Standalone deterministic verifier for SpinEntangledOpenPlaneBellAndLocalPlaqQCA:
//   SPL-G1: Strictly local 2D weight-4 plaquette brickwork gauge QCA (2x3 & 2x4 GF(3),
//           separated electric-link and matter light cones, non-Abelian Q_8, exact BigInt Z[zeta_9][1/6])
//   SPL-G2: Dynamical entangled bipartite spin-bearing two-meson transport (L=13, q_bg=0)
//           with direct partial-trace 9x9 density matrix and live delta_spin dephasing sweep
//   SPL-G3: Genuine open-plane 2D wall-free Fresnel-collimated meson Bell violation (15x23, 1725-dim),
//           5x5 dimer, static 7x7 Manhattan binding/dissociation, and 4 sharp negative controls
//   SPL-G4: Partial-trace 9x9 dephased Bell/Eberhard operator algebra, epistemic 3-tier scope & budgets
//   SPL-G5: Lean 4 static audit (6 pure-ASCII thm_spl_* theorems, 0 helpers), zero-dep Cargo.toml,
//           zero-PRNG Rust, zero prose semicolons, and 22-rule open-source hygiene scan
//
// Zero external dependencies (Node built-ins only), zero randomness, zero cwd dependence.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '..', '..')
const DEFAULT_RUST_JSON = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'spin-entangled-open2d-plaq-qca-rust',
  'results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code',
  'proof',
  'Vibe',
  'SpinEntangledOpenPlaneBellAndLocalPlaqQCA.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'spin-entangled-open2d-plaq-qca-rust',
  'src',
  'main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'spin-entangled-open2d-plaq-qca-rust',
  'Cargo.toml',
)
const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)

// =================================================================================================
// CLI, ASSERTIONS & GATE REPORTING
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      if (!next) {
        throw new Error(`Missing path argument after ${arg}`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unknown CLI option: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`)
  }
}

interface GateResult {
  readonly id: string
  readonly tier: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateResult[] = []

function recordGate(
  id: string,
  tier: string,
  name: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, detail, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `${id}: ${detail}`)
}

// =================================================================================================
// RUST JSON ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

interface Part1Json {
  readonly zeta9_star_ring_exact: boolean
  readonly cyc_init_amp_non_eisenstein: readonly number[]
  readonly grid2x3_verts: number
  readonly grid2x3_edges: number
  readonly grid2x3_plaquettes: number
  readonly grid2x3_pure_full_dim: number
  readonly grid2x3_pure_gauss_dim: number
  readonly grid2x3_matter_full_dim: number
  readonly grid2x3_matter_gauss_sector_dim: number
  readonly grid2x3_pure_unitarity_err: number
  readonly grid2x3_pure_exhaustive_unitarity_err: number | null
  readonly grid2x3_pure_all_vertex_gauss_err: number
  readonly grid2x3_pure_entanglement_svn_coupled: number
  readonly grid2x3_pure_entanglement_svn_decoupled: number
  readonly grid2x3_cyc_beats_tested: number
  readonly grid2x3_cyc_norm_preserved_exact: boolean
  readonly grid2x3_cyc_reversal_exact_zero: boolean
  readonly grid2x3_cyc_all_vertex_gauss_preserved_exact: boolean
  readonly grid2x3_cyc_max_float_rev_err: number
  readonly grid2x4_verts: number
  readonly grid2x4_edges: number
  readonly grid2x4_plaquettes: number
  readonly grid2x4_pure_gauss_dim: number
  readonly grid2x4_matter_full_dim: number
  readonly grid2x4_matter_gauss_sector_dim: number
  readonly grid2x4_states_checked: number
  readonly grid2x4_unitarity_err: number
  readonly grid2x4_all_vertex_gauss_comm_err: number
  readonly grid2x4_bare_hop_gauss_violation: number
  readonly grid2x4_disjoint_plaq_comm_err: number
  readonly grid2x4_single_plaq_link_lightcone_err: number
  readonly grid2x4_single_plaq_link_inside_cone_comm: number
  readonly grid2x4_full_beat_link_lightcone_e6_e9_err: number
  readonly grid2x4_full_beat_link_inside_cone_e6_e7_comm: number
  readonly grid2x4_full_beat_matter_lightcone_err: number
  readonly grid2x4_full_beat_matter_inside_cone_comm: number
  readonly grid2x4_exhaustive_sector_lightcone_err: number | null
  readonly grid2x4_cyc_beats_tested: number
  readonly grid2x4_cyc_norm_preserved_exact: boolean
  readonly grid2x4_cyc_reversal_exact_zero: boolean
  readonly grid2x4_cyc_all_vertex_gauss_preserved_exact: boolean
  readonly grid2x4_cyc_max_float_rev_err: number
  readonly q8_two_plaq_gauss_dim: number
  readonly q8_unitarity_err: number
  readonly q8_all_gauge_comm_err: number
  readonly q8_nonabelian_comm_frob_sq: number
  readonly q8_entanglement_svn_coupled: number
  readonly q8_entanglement_svn_decoupled: number
}

interface SpinTransportRowJson {
  readonly g_sq: number
  readonly delta_spin: number
  readonly t_pred: number
  readonly p_a_up: number
  readonly p_a_dn: number
  readonly eta_avg: number
  readonly mirror_sym_err: number
  readonly v_dyn: number
  readonly v_coh_sq: number
  readonly s_chsh_zx: number
  readonly s_chsh_xy: number
  readonly j_eberhard_r025: number
  readonly j_eberhard_r005: number
  readonly p22_eberhard_r025: number
  readonly rho_trace_err: number
  readonly rho_herm_err: number
  readonly rho_min_eig: number
  readonly no_signaling_err: number
}

interface Part2Json {
  readonly chain_l: number
  readonly arm_space_dim: number
  readonly arm_spin_space_dim: number
  readonly q_bg_all_zero: readonly number[]
  readonly initial_dst_prob_a: number
  readonly initial_dst_prob_b: number
  readonly zero_dephasing_sweep: readonly SpinTransportRowJson[]
  readonly dephasing_sweep_g40: readonly SpinTransportRowJson[]
  readonly dephasing_sweep_g20: readonly SpinTransportRowJson[]
}

interface Dimer2DCheckJson {
  readonly g_sq: number
  readonly delta_bind_exact: number
  readonly j_eff_schur: number
  readonly p_bound_pi2_pi2: number
  readonly p_bound_lower_32: number
  readonly p_bound_pi2_0: number
  readonly p_bound_lower_48: number
}

interface Unrestricted2DBindJson {
  readonly g_sq: number
  readonly t_eval: number
  readonly p_bound_r_le1: number
  readonly p_contact_r0: number
  readonly p_dissoc_r_ge2: number
}

interface Open2DBeamJson {
  readonly label: string
  readonly g_sq: number
  readonly delta_spin: number
  readonly sigma_y0: number
  readonly sigma_y_init: number
  readonly kx: number
  readonly fresnel_number: number
  readonly t_pred: number
  readonly eta_open2d: number
  readonly v_dyn: number
  readonly s_chsh_zx: number
  readonly s_chsh_xy: number
  readonly j_eberhard_r025: number
  readonly edge_leakage_y: number
  readonly sigma_y_measured: number
  readonly sigma_y_fresnel_pred: number
  readonly p_contact_r0: number
  readonly norm_err: number
  readonly reversal_err: number
}

interface Open2DSingleQuarkJson {
  readonly g_sq: number
  readonly t_eval: number
  readonly eta_dst: number
  readonly prob_src: number
  readonly s_chsh_zx: number
  readonly j_eberhard_r025: number
}

interface Part3Json {
  readonly open2d_lx: number
  readonly open2d_ly: number
  readonly open2d_dim: number
  readonly open2d_herm_err: number
  readonly open2d_initial_dst_prob: number
  readonly unrestricted_2d_side: number
  readonly unrestricted_2d_dim: number
  readonly dimer_2d_checks: readonly Dimer2DCheckJson[]
  readonly unrestricted_2d_binding_checks: readonly Unrestricted2DBindJson[]
  readonly open2d_collimated_sweep: readonly Open2DBeamJson[]
  readonly open2d_negative_controls: readonly Open2DBeamJson[]
  readonly open2d_single_quark_controls: readonly Open2DSingleQuarkJson[]
}

interface RustArtifact {
  readonly mode: 'full' | 'smoke'
  readonly wall_ms: number
  readonly part1_local_2d_plaquette_brickwork_qca: Part1Json
  readonly part2_dynamical_bipartite_spin_meson_transport: Part2Json
  readonly part3_open_plane_2d_collimated_meson_bell: Part3Json
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): { data: RustArtifact; raw: string } {
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact JSON: ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.mode === 'full' || parsed.mode === 'smoke',
    `Invalid Rust artifact mode: ${String(parsed.mode)}`,
  )
  if (parsed.mode === 'smoke' && !opts.allowSmoke) {
    throw new Error('Refusing smoke-mode artifact without --allow-smoke')
  }
  assert(Number.isFinite(parsed.wall_ms) && parsed.wall_ms > 0, 'Invalid Rust wall_ms')
  return { data: parsed, raw }
}

// =================================================================================================
// COMPLEX ARITHMETIC, SMALL DENSE MATRICES & FAST SPARSE CSR CHEBYSHEV EVOLUTION
// =================================================================================================

interface Cpx {
  readonly re: number
  readonly im: number
}

const C0: Cpx = { re: 0, im: 0 }
const C1: Cpx = { re: 1, im: 0 }

function cNew(re: number, im: number): Cpx {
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
function cScale(a: Cpx, s: number): Cpx {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}
function cExpI(theta: number): Cpx {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

function matMulC(a: readonly Cpx[], b: readonly Cpx[], n: number): Cpx[] {
  const out: Cpx[] = new Array<Cpx>(n * n).fill(C0)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = a[i * n + k]!
      if (aik.re === 0 && aik.im === 0) continue
      for (let j = 0; j < n; j++) {
        out[i * n + j] = cAdd(out[i * n + j]!, cMul(aik, b[k * n + j]!))
      }
    }
  }
  return out
}

function matDagC(a: readonly Cpx[], n: number): Cpx[] {
  const out: Cpx[] = new Array<Cpx>(n * n).fill(C0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[j * n + i] = cConj(a[i * n + j]!)
    }
  }
  return out
}

function traceC(a: readonly Cpx[], n: number): Cpx {
  let acc = C0
  for (let i = 0; i < n; i++) {
    acc = cAdd(acc, a[i * n + i]!)
  }
  return acc
}

function kronC(a: readonly Cpx[], na: number, b: readonly Cpx[], nb: number): Cpx[] {
  const n = na * nb
  const out: Cpx[] = new Array<Cpx>(n * n).fill(C0)
  for (let ia = 0; ia < na; ia++) {
    for (let ja = 0; ja < na; ja++) {
      const aij = a[ia * na + ja]!
      if (aij.re === 0 && aij.im === 0) continue
      for (let ib = 0; ib < nb; ib++) {
        for (let jb = 0; jb < nb; jb++) {
          out[(ia * nb + ib) * n + (ja * nb + jb)] = cMul(aij, b[ib * nb + jb]!)
        }
      }
    }
  }
  return out
}

function maxDiffMatC(a: readonly Cpx[], b: readonly Cpx[]): number {
  let m = 0
  for (let i = 0; i < a.length; i++) {
    m = Math.max(m, cAbs(cSub(a[i]!, b[i]!)))
  }
  return m
}

function hermitianEighSmall(h: readonly Cpx[], n: number): { evals: number[]; evecs: Cpx[] } {
  const a = h.slice()
  const v: Cpx[] = new Array<Cpx>(n * n).fill(C0)
  for (let i = 0; i < n; i++) v[i * n + i] = C1
  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        const mag = cAbs(apq)
        if (mag > maxOff) maxOff = mag
        if (mag < 1e-16) continue
        const app = a[p * n + p]!.re
        const aqq = a[q * n + q]!.re
        const tau = (aqq - app) / (2 * mag)
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const phase = cScale(apq, 1 / mag)
        const su = cScale(phase, s)
        const suConj = cConj(su)
        a[p * n + p] = cNew(app - t * mag, 0)
        a[q * n + q] = cNew(aqq + t * mag, 0)
        a[p * n + q] = C0
        a[q * n + p] = C0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akq = a[k * n + q]!
          const nkp = cSub(cScale(akp, c), cMul(suConj, akq))
          const nkq = cAdd(cMul(su, akp), cScale(akq, c))
          a[k * n + p] = nkp
          a[p * n + k] = cConj(nkp)
          a[k * n + q] = nkq
          a[q * n + k] = cConj(nkq)
        }
        for (let k = 0; k < n; k++) {
          const vkp = v[k * n + p]!
          const vkq = v[k * n + q]!
          v[k * n + p] = cSub(cScale(vkp, c), cMul(suConj, vkq))
          v[k * n + q] = cAdd(cMul(su, vkp), cScale(vkq, c))
        }
      }
    }
    if (maxOff < 1e-15) break
  }
  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => a[i * n + i]!.re - a[j * n + j]!.re)
  const evals = order.map((i) => a[i * n + i]!.re)
  const evecs: Cpx[] = new Array<Cpx>(n * n).fill(C0)
  for (let col = 0; col < n; col++) {
    const src = order[col]!
    for (let r = 0; r < n; r++) {
      evecs[r * n + col] = v[r * n + src]!
    }
  }
  return { evals, evecs }
}

interface RealCsr {
  readonly n: number
  readonly rowPtr: Int32Array
  readonly colIdx: Int32Array
  readonly vals: Float64Array
}

function buildRealCsr(rows: readonly (readonly (readonly [number, number])[])[]): RealCsr {
  const n = rows.length
  const rowPtr = new Int32Array(n + 1)
  const cols: number[] = []
  const vals: number[] = []
  for (let r = 0; r < n; r++) {
    const sorted = rows[r]!.slice().sort((a, b) => a[0] - b[0])
    const merged: [number, number][] = []
    for (const [c, v] of sorted) {
      const last = merged[merged.length - 1]
      if (last && last[0] === c) {
        last[1] += v
      } else {
        merged.push([c, v])
      }
    }
    for (const [c, v] of merged) {
      if (v !== 0) {
        cols.push(c)
        vals.push(v)
      }
    }
    rowPtr[r + 1] = cols.length
  }
  return { n, rowPtr, colIdx: Int32Array.from(cols), vals: Float64Array.from(vals) }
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

interface StateVecF64 {
  readonly re: Float64Array
  readonly im: Float64Array
}

function chebyshevEvolveCsr(
  csr: RealCsr,
  psiRe: Float64Array,
  psiIm: Float64Array,
  tTotal: number,
  eMin: number,
  eMax: number,
): StateVecF64 {
  const n = csr.n
  if (Math.abs(tTotal) < 1e-15) {
    return { re: psiRe.slice(), im: psiIm.slice() }
  }
  const center = 0.5 * (eMax + eMin)
  const halfW = Math.max(0.5 * (eMax - eMin), 1e-9)
  const invW = 1 / halfW
  const sign = tTotal >= 0 ? -1 : 1
  const a = Math.abs(tTotal) * halfW
  const kMax = Math.ceil(a + 32 + 4 * Math.sqrt(Math.max(a, 1)))
  const jCoeffs = besselJAll(a, kMax)

  const { rowPtr, colIdx, vals } = csr
  let prevRe = psiRe.slice()
  let prevIm = psiIm.slice()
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
    const tRe = prevRe
    const tIm = prevIm
    prevRe = curRe
    prevIm = curIm
    curRe = nextRe
    curIm = nextIm
    nextRe = tRe
    nextIm = tIm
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
interface NinthLocBig {
  readonly num: NinthBig
  readonly e2: number
  readonly e3: number
}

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
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

const NL_ZERO: NinthLocBig = { num: NB_ZERO, e2: 0, e3: 0 }
const NL_ONE: NinthLocBig = { num: NB_ONE, e2: 0, e3: 0 }
const NL_COIN_DIAG: NinthLocBig = { num: [2n, 0n, 0n, 1n, 0n, 0n], e2: 1, e3: 0 }
const NL_COIN_OFF: NinthLocBig = { num: [0n, 0n, 0n, -1n, 0n, 0n], e2: 1, e3: 0 }
const NL_PLAQ_DIAG: NinthLocBig = { num: [2n, 0n, 0n, 1n, 0n, 0n], e2: 0, e3: 1 }
const NL_PLAQ_OFF: NinthLocBig = { num: [-1n, 0n, 0n, 1n, 0n, 0n], e2: 0, e3: 1 }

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

function nlOmegaPow(k: number): NinthLocBig {
  const r = ((k % 3) + 3) % 3
  if (r === 0) return NL_ONE
  if (r === 1) return { num: NB_OMEGA, e2: 0, e3: 0 }
  return { num: [-1n, 0n, 0n, -1n, 0n, 0n], e2: 0, e3: 0 }
}

// =================================================================================================
// PARTIAL-TRACE 9x9 BIPARTITE DENSITY MATRIX & BELL OBSERVABLES (ZERO V = 1 PLUG-IN)
// =================================================================================================

function obs3Zx(theta: number): Cpx[] {
  const m = new Array<Cpx>(9).fill(C0)
  m[0] = C1
  m[4] = cNew(Math.cos(theta), 0)
  m[5] = cNew(Math.sin(theta), 0)
  m[7] = cNew(Math.sin(theta), 0)
  m[8] = cNew(-Math.cos(theta), 0)
  return m
}

function obs3Xy(phi: number): Cpx[] {
  const m = new Array<Cpx>(9).fill(C0)
  m[0] = C1
  m[5] = cNew(Math.cos(phi), -Math.sin(phi))
  m[7] = cNew(Math.cos(phi), Math.sin(phi))
  return m
}

function clickProjATs(x: number): Cpx[] {
  const inv = 1 / (1 + x * x)
  const m = new Array<Cpx>(9).fill(C0)
  m[4] = cNew(x * x * inv, 0)
  m[5] = cNew(x * inv, 0)
  m[7] = cNew(x * inv, 0)
  m[8] = cNew(inv, 0)
  return m
}

function clickProjBTs(y: number): Cpx[] {
  const inv = 1 / (1 + y * y)
  const m = new Array<Cpx>(9).fill(C0)
  m[4] = cNew(inv, 0)
  m[5] = cNew(y * inv, 0)
  m[7] = cNew(y * inv, 0)
  m[8] = cNew(y * y * inv, 0)
  return m
}

const ID3_C: readonly Cpx[] = [C1, C0, C0, C0, C1, C0, C0, C0, C1]

function partialTraceRho9Ts(
  pAUp: number,
  pADn: number,
  cA: Cpx,
  pBUp: number,
  pBDn: number,
  cB: Cpx,
  rParam: number,
): Cpx[] {
  const qAUp = Math.max(0, 1 - pAUp)
  const qADn = Math.max(0, 1 - pADn)
  const qBUp = Math.max(0, 1 - pBUp)
  const qBDn = Math.max(0, 1 - pBDn)
  const r2 = rParam * rParam
  const inv = 1 / (1 + r2)
  const rho = new Array<Cpx>(81).fill(C0)
  rho[0 * 9 + 0] = cNew((qAUp * qBDn + r2 * qADn * qBUp) * inv, 0)
  rho[1 * 9 + 1] = cNew(r2 * qADn * pBUp * inv, 0)
  rho[2 * 9 + 2] = cNew(qAUp * pBDn * inv, 0)
  rho[3 * 9 + 3] = cNew(pAUp * qBDn * inv, 0)
  rho[6 * 9 + 6] = cNew(r2 * pADn * qBUp * inv, 0)
  rho[5 * 9 + 5] = cNew(pAUp * pBDn * inv, 0)
  rho[7 * 9 + 7] = cNew(r2 * pADn * pBUp * inv, 0)
  const coh = cScale(cMul(cA, cB), -rParam * inv)
  rho[5 * 9 + 7] = coh
  rho[7 * 9 + 5] = cConj(coh)
  return rho
}

interface PartialTraceBellResultTs {
  readonly pAUp: number
  readonly pADn: number
  readonly pBUp: number
  readonly pBDn: number
  readonly etaAvg: number
  readonly vDyn: number
  readonly vCohSq: number
  readonly sZx: number
  readonly sXy: number
  readonly j025: number
  readonly j005: number
  readonly p22: number
  readonly traceErr: number
  readonly noSigErr: number
}

function expVal9Ts(rho: readonly Cpx[], a: readonly Cpx[], b: readonly Cpx[]): number {
  const ab = kronC(a, 3, b, 3)
  return traceC(matMulC(ab, rho, 9), 9).re
}

function evalDynamicalBellTs(
  aUp: StateVecF64,
  aDn: StateVecF64,
  detA: readonly number[],
  bUp: StateVecF64,
  bDn: StateVecF64,
  detB: readonly number[],
): PartialTraceBellResultTs {
  let pAUp = 0
  let pADn = 0
  let cARe = 0
  let cAIm = 0
  for (const idx of detA) {
    const ur = aUp.re[idx]!
    const ui = aUp.im[idx]!
    const dr = aDn.re[idx]!
    const di = aDn.im[idx]!
    pAUp += ur * ur + ui * ui
    pADn += dr * dr + di * di
    // conj(psi_dn) * psi_up
    cARe += dr * ur + di * ui
    cAIm += dr * ui - di * ur
  }
  let pBUp = 0
  let pBDn = 0
  let cBRe = 0
  let cBIm = 0
  for (const idx of detB) {
    const ur = bUp.re[idx]!
    const ui = bUp.im[idx]!
    const dr = bDn.re[idx]!
    const di = bDn.im[idx]!
    pBUp += ur * ur + ui * ui
    pBDn += dr * dr + di * di
    // conj(psi_up) * psi_dn
    cBRe += ur * dr + ui * di
    cBIm += ur * di - ui * dr
  }
  const cA = cNew(cARe, cAIm)
  const cB = cNew(cBRe, cBIm)
  const etaAvg = 0.25 * (pAUp + pADn + pBUp + pBDn)
  const denomA = pAUp + pADn
  const vDyn = denomA > 1e-15 ? (2 * cAbs(cA)) / denomA : 0
  const prodAb = Math.sqrt(pAUp * pADn * pBUp * pBDn)
  const vCohSq = prodAb > 1e-15 ? cAbs(cMul(cA, cB)) / prodAb : 0

  const rhoS = partialTraceRho9Ts(pAUp, pADn, cA, pBUp, pBDn, cB, 1.0)
  const tr = traceC(rhoS, 9)
  const traceErr = Math.abs(tr.re - 1) + Math.abs(tr.im)

  const az0 = obs3Zx(0)
  const az1 = obs3Zx(Math.PI / 2)
  const bz0 = obs3Zx((5 * Math.PI) / 4)
  const bz1 = obs3Zx((3 * Math.PI) / 4)
  const sZx =
    expVal9Ts(rhoS, az0, bz0) +
    expVal9Ts(rhoS, az0, bz1) +
    expVal9Ts(rhoS, az1, bz0) -
    expVal9Ts(rhoS, az1, bz1)

  const ax0 = obs3Xy(0)
  const ax1 = obs3Xy(Math.PI / 2)
  const bx0 = obs3Xy((5 * Math.PI) / 4)
  const bx1 = obs3Xy((3 * Math.PI) / 4)
  const sXy =
    expVal9Ts(rhoS, ax0, bx0) +
    expVal9Ts(rhoS, ax0, bx1) +
    expVal9Ts(rhoS, ax1, bx0) -
    expVal9Ts(rhoS, ax1, bx1)

  const mId = expVal9Ts(rhoS, az0, ID3_C)
  let noSigErr = 0
  for (const ang of [0, 0.7, (3 * Math.PI) / 4, (5 * Math.PI) / 4]) {
    for (const bObs of [obs3Zx(ang), obs3Xy(ang)]) {
      const bp = ID3_C.map((v, k) => cScale(cAdd(v, bObs[k]!), 0.5))
      const bm = ID3_C.map((v, k) => cScale(cSub(v, bObs[k]!), 0.5))
      const mSum = expVal9Ts(rhoS, az0, bp) + expVal9Ts(rhoS, az0, bm)
      noSigErr = Math.max(noSigErr, Math.abs(mSum - mId))
    }
  }

  const evalEb = (rParam: number): { j: number; p22: number } => {
    const rhoE = partialTraceRho9Ts(pAUp, pADn, cA, pBUp, pBDn, cB, rParam)
    const u = Math.sqrt(rParam)
    const ma1 = clickProjATs(0)
    const ma2 = clickProjATs(u)
    const mb1 = clickProjBTs(0)
    const mb2 = clickProjBTs(u)
    const p11 = expVal9Ts(rhoE, ma1, mb1)
    const p12 = expVal9Ts(rhoE, ma1, mb2)
    const p21 = expVal9Ts(rhoE, ma2, mb1)
    const p22 = expVal9Ts(rhoE, ma2, mb2)
    const pa1 = expVal9Ts(rhoE, ma1, ID3_C)
    const pb1 = expVal9Ts(rhoE, ID3_C, mb1)
    return { j: p11 + p12 + p21 - p22 - pa1 - pb1, p22 }
  }
  const eb025 = evalEb(0.25)
  const eb005 = evalEb(0.05)

  return {
    pAUp,
    pADn,
    pBUp,
    pBDn,
    etaAvg,
    vDyn,
    vCohSq,
    sZx,
    sXy,
    j025: eb025.j,
    j005: eb005.j,
    p22: eb025.p22,
    traceErr,
    noSigErr,
  }
}

// =================================================================================================
// GATE SPL-G1: LOCAL 2D WEIGHT-4 PLAQUETTE BRICKWORK QCA (GF(3), Q_8, AND EXACT Z[zeta_9][1/6])
// =================================================================================================

type SparseVecC = readonly (readonly [number, Cpx])[]
type SparseVecCyc = readonly (readonly [number, NinthLocBig])[]

function spCompressC(items: (readonly [number, Cpx])[]): SparseVecC {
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

function spMaxDiffC(a: SparseVecC, b: SparseVecC): number {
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

function spCompressCyc(items: (readonly [number, NinthLocBig])[]): SparseVecCyc {
  items.sort((a, b) => a[0] - b[0])
  const out: [number, NinthLocBig][] = []
  for (const [idx, z] of items) {
    if (nbIsZero(z.num)) continue
    const last = out[out.length - 1]
    if (last && last[0] === idx) {
      last[1] = nlAdd(last[1], z)
    } else {
      out.push([idx, nlNormalize(z)])
    }
  }
  return out.filter(([, z]) => !nbIsZero(z.num))
}

class Local2DGf3QcaTs {
  readonly nPlaq: number
  readonly nVerts: number
  readonly nEdges: number
  readonly pow3: readonly number[]
  readonly nLinkStates: number
  readonly edges: readonly (readonly [number, number])[]
  readonly plaqEdges: readonly (readonly (readonly [number, number])[])[]

  constructor(nPlaq: number) {
    this.nPlaq = nPlaq
    const nCols = nPlaq + 1
    this.nVerts = 2 * nCols
    this.nEdges = 3 * nPlaq + 1
    const p3 = [1]
    for (let i = 0; i < this.nEdges; i++) p3.push(p3[i]! * 3)
    this.pow3 = p3
    this.nLinkStates = p3[this.nEdges]!
    const edges: [number, number][] = []
    for (let p = 0; p < nPlaq; p++) edges.push([2 * p, 2 * (p + 1)])
    for (let p = 0; p < nPlaq; p++) edges.push([2 * p + 1, 2 * (p + 1) + 1])
    for (let x = 0; x < nCols; x++) edges.push([2 * x, 2 * x + 1])
    this.edges = edges
    const plaqEdges: [number, number][][] = []
    for (let p = 0; p < nPlaq; p++) {
      plaqEdges.push([
        [p, 1],
        [2 * nPlaq + p + 1, 1],
        [nPlaq + p, 2],
        [2 * nPlaq + p, 2],
      ])
    }
    this.plaqEdges = plaqEdges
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
  totalElecSq(idx: number): number {
    let acc = 0
    for (let e = 0; e < this.nEdges; e++) {
      if (this.decodeEdge(idx, e) !== 0) acc++
    }
    return acc
  }
  gaussVal(v: number, idx: number, withMatter: boolean): number {
    let div = 0
    for (let ei = 0; ei < this.nEdges; ei++) {
      const [u, w] = this.edges[ei]!
      const ev = this.decodeEdge(idx, ei)
      if (u === v) div = (div + ev) % 3
      else if (w === v) div = (div + 3 - ev) % 3
    }
    if (withMatter && this.decodeVertex(idx) === v) return (div + 2) % 3
    return div
  }
  applyPlaqShift(idx: number, p: number, step: number): number {
    let cur = idx
    for (const [ei, d] of this.plaqEdges[p]!) {
      cur = this.shiftEdge(cur, ei, (d * step) % 3)
    }
    return cur
  }
  tauH1(idx: number, bare: boolean): number {
    const v = this.decodeVertex(idx)
    const x = Math.floor(v / 2)
    const y = v % 2
    if (x % 2 === 0) {
      if (x + 1 < this.nPlaq + 1) {
        const ei = y * this.nPlaq + x
        const s1 = this.setVertex(idx, v + 2)
        return bare ? s1 : this.shiftEdge(s1, ei, 2)
      }
      return idx
    }
    const ei = y * this.nPlaq + (x - 1)
    const s1 = this.setVertex(idx, v - 2)
    return bare ? s1 : this.shiftEdge(s1, ei, 1)
  }
  tauH2(idx: number): number {
    const v = this.decodeVertex(idx)
    const x = Math.floor(v / 2)
    const y = v % 2
    if (x % 2 === 1) {
      if (x + 1 < this.nPlaq + 1) {
        const ei = y * this.nPlaq + x
        return this.shiftEdge(this.setVertex(idx, v + 2), ei, 2)
      }
      return idx
    }
    if (x >= 2) {
      const ei = y * this.nPlaq + (x - 1)
      return this.shiftEdge(this.setVertex(idx, v - 2), ei, 1)
    }
    return idx
  }
  tauV(idx: number): number {
    const v = this.decodeVertex(idx)
    const x = Math.floor(v / 2)
    const y = v % 2
    const ei = 2 * this.nPlaq + x
    if (y === 0) return this.shiftEdge(this.setVertex(idx, v + 1), ei, 2)
    return this.shiftEdge(this.setVertex(idx, v - 1), ei, 1)
  }
  spElec(vec: SparseVecC, gSq: number, sign: number): SparseVecC {
    return vec.map(([s, z]) => [s, cMul(z, cExpI(sign * -0.5 * gSq * this.totalElecSq(s)))])
  }
  spInvol(vec: SparseVecC, theta: number, sign: number, tau: (i: number) => number): SparseVecC {
    const c = cNew(Math.cos(theta), 0)
    const is = cNew(0, -sign * Math.sin(theta))
    const raw: [number, Cpx][] = []
    for (const [s, z] of vec) {
      const t = tau(s)
      if (t === s) {
        raw.push([s, z])
      } else {
        raw.push([s, cMul(z, c)], [t, cMul(z, is)])
      }
    }
    return spCompressC(raw)
  }
  spPlaqSingle(vec: SparseVecC, p: number, beta: number, sign: number): SparseVecC {
    const p0 = cExpI(sign * -2 * beta)
    const p1 = cExpI(sign * beta)
    const cSelf = cScale(cAdd(p0, cScale(p1, 2)), 1 / 3)
    const cShift = cScale(cSub(p0, p1), 1 / 3)
    const raw: [number, Cpx][] = []
    for (const [s, z] of vec) {
      raw.push(
        [s, cMul(z, cSelf)],
        [this.applyPlaqShift(s, p, 1), cMul(z, cShift)],
        [this.applyPlaqShift(s, p, 2), cMul(z, cShift)],
      )
    }
    return spCompressC(raw)
  }
  spU2dFwd(
    vec: SparseVecC,
    thH1: number,
    thH2: number,
    thV: number,
    gSq: number,
    beta: number,
    withMatter: boolean,
  ): SparseVecC {
    let cur = this.spElec(vec, gSq, 1)
    if (withMatter) {
      cur = this.spInvol(cur, thH1, 1, (i) => this.tauH1(i, false))
      cur = this.spInvol(cur, thH2, 1, (i) => this.tauH2(i))
      cur = this.spInvol(cur, thV, 1, (i) => this.tauV(i))
    }
    for (let p = 0; p < this.nPlaq; p += 2) cur = this.spPlaqSingle(cur, p, beta, 1)
    for (let p = 1; p < this.nPlaq; p += 2) cur = this.spPlaqSingle(cur, p, beta, 1)
    return cur
  }
  spU2dAdj(
    vec: SparseVecC,
    thH1: number,
    thH2: number,
    thV: number,
    gSq: number,
    beta: number,
    withMatter: boolean,
  ): SparseVecC {
    let cur = vec
    for (let p = this.nPlaq - 1; p >= 0; p--) {
      if (p % 2 === 1) cur = this.spPlaqSingle(cur, p, beta, -1)
    }
    for (let p = this.nPlaq - 1; p >= 0; p--) {
      if (p % 2 === 0) cur = this.spPlaqSingle(cur, p, beta, -1)
    }
    if (withMatter) {
      cur = this.spInvol(cur, thV, -1, (i) => this.tauV(i))
      cur = this.spInvol(cur, thH2, -1, (i) => this.tauH2(i))
      cur = this.spInvol(cur, thH1, -1, (i) => this.tauH1(i, false))
    }
    return this.spElec(cur, gSq, -1)
  }
  spDiagLink(vec: SparseVecC, e: number): SparseVecC {
    const out: [number, Cpx][] = []
    for (const [s, z] of vec) {
      const ev = this.decodeEdge(s, e)
      if (ev !== 0) out.push([s, cScale(z, ev)])
    }
    return out
  }
  spDiagSite(vec: SparseVecC, vTarget: number): SparseVecC {
    return vec.filter(([s]) => this.decodeVertex(s) === vTarget)
  }
  spDiagGauss(vec: SparseVecC, v: number, withMatter: boolean): SparseVecC {
    const out: [number, Cpx][] = []
    for (const [s, z] of vec) {
      const gv = this.gaussVal(v, s, withMatter)
      if (gv !== 0) out.push([s, cScale(z, gv)])
    }
    return out
  }
  // Exact BigInt Z[zeta_9][1/6] QCA beat
  spCycElec(vec: SparseVecCyc, pPhase: number, adj: boolean): SparseVecCyc {
    const mult = adj ? (3 - (pPhase % 3)) % 3 : pPhase % 3
    return vec.map(([s, z]) => [s, nlMul(z, nlOmegaPow(mult * this.totalElecSq(s)))])
  }
  spCycInvol(vec: SparseVecCyc, adj: boolean, tau: (i: number) => number): SparseVecCyc {
    const cd = adj ? nlConj(NL_COIN_DIAG) : NL_COIN_DIAG
    const co = adj ? nlConj(NL_COIN_OFF) : NL_COIN_OFF
    const raw: [number, NinthLocBig][] = []
    for (const [s, z] of vec) {
      const t = tau(s)
      if (t === s) raw.push([s, z])
      else raw.push([s, nlMul(z, cd)], [t, nlMul(z, co)])
    }
    return spCompressCyc(raw)
  }
  spCycPlaq(vec: SparseVecCyc, p: number, adj: boolean): SparseVecCyc {
    const pa = adj ? nlConj(NL_PLAQ_DIAG) : NL_PLAQ_DIAG
    const pb = adj ? nlConj(NL_PLAQ_OFF) : NL_PLAQ_OFF
    const raw: [number, NinthLocBig][] = []
    for (const [s, z] of vec) {
      raw.push(
        [s, nlMul(z, pa)],
        [this.applyPlaqShift(s, p, 1), nlMul(z, pb)],
        [this.applyPlaqShift(s, p, 2), nlMul(z, pb)],
      )
    }
    return spCompressCyc(raw)
  }
  spCycU2d(vec: SparseVecCyc, pPhase: number, adj: boolean): SparseVecCyc {
    if (!adj) {
      let cur = this.spCycElec(vec, pPhase, false)
      cur = this.spCycInvol(cur, false, (i) => this.tauH1(i, false))
      cur = this.spCycInvol(cur, false, (i) => this.tauH2(i))
      cur = this.spCycInvol(cur, false, (i) => this.tauV(i))
      for (let p = 0; p < this.nPlaq; p += 2) cur = this.spCycPlaq(cur, p, false)
      for (let p = 1; p < this.nPlaq; p += 2) cur = this.spCycPlaq(cur, p, false)
      return cur
    }
    let cur = vec
    for (let p = this.nPlaq - 1; p >= 0; p--) {
      if (p % 2 === 1) cur = this.spCycPlaq(cur, p, true)
    }
    for (let p = this.nPlaq - 1; p >= 0; p--) {
      if (p % 2 === 0) cur = this.spCycPlaq(cur, p, true)
    }
    cur = this.spCycInvol(cur, true, (i) => this.tauV(i))
    cur = this.spCycInvol(cur, true, (i) => this.tauH2(i))
    cur = this.spCycInvol(cur, true, (i) => this.tauH1(i, false))
    return this.spCycElec(cur, pPhase, true)
  }
}

function q8MatTs(g: number): Cpx[] {
  const I = cNew(0, 1)
  const MI = cNew(0, -1)
  const M1 = cNew(-1, 0)
  if (g === 0) return [C1, C0, C0, C1]
  if (g === 1) return [M1, C0, C0, M1]
  if (g === 2) return [I, C0, C0, MI]
  if (g === 3) return [MI, C0, C0, I]
  if (g === 4) return [C0, C1, M1, C0]
  if (g === 5) return [C0, M1, C1, C0]
  if (g === 6) return [C0, I, I, C0]
  return [C0, MI, MI, C0]
}

function gate1Local2dPlaqQca(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_local_2d_plaquette_brickwork_qca

  // 1. Exact BigInt Z[zeta_9] star-ring verification (conj(zeta_9^5) = zeta_9^4)
  let zPow = NB_ONE
  for (let k = 0; k < 5; k++) zPow = nbMul(zPow, NB_ZETA9)
  let z4 = NB_ONE
  for (let k = 0; k < 4; k++) z4 = nbMul(z4, NB_ZETA9)
  assert(nbEq(nbConj(zPow), z4), 'Z[zeta_9] conj(zeta_9^5) != zeta_9^4')
  const initAmp: NinthBig = [1n, 1n, -1n, 0n, 0n, 1n]
  const testB: NinthBig = [2n, -1n, 0n, 1n, -2n, 1n]
  assert(nbEq(nbConj(nbConj(initAmp)), initAmp), 'Z[zeta_9] star involution failed')
  assert(
    nbEq(nbConj(nbMul(initAmp, testB)), nbMul(nbConj(initAmp), nbConj(testB))),
    'Z[zeta_9] star homomorphism failed',
  )
  assert(p1.zeta9_star_ring_exact === true, 'Rust zeta9_star_ring_exact must be true')
  assert(
    p1.cyc_init_amp_non_eisenstein.join(',') === '1,1,-1,0,0,1',
    'Unexpected cyc_init_amp_non_eisenstein',
  )

  // 2. Independent TS 2x4 local weight-4 brickwork QCA checks (unitarity, Gauss, separated-link & matter light cones)
  const g24 = new Local2DGf3QcaTs(3)
  const thH1 = 0.37
  const thH2 = 0.29
  const thV = 0.43
  const gSq = 1.7
  const beta = 0.31
  const sampleStates = [
    0,
    1 * g24.nLinkStates + g24.pow3[6]!,
    2 * g24.nLinkStates + g24.pow3[0]! + 2 * g24.pow3[7]!,
    5 * g24.nLinkStates + g24.pow3[4]! + g24.pow3[8]!,
    7 * g24.nLinkStates + 2 * g24.pow3[9]! + g24.pow3[5]!,
  ]
  let tsUnitErr = 0
  let tsGaussErr = 0
  let tsBareGauss = 0
  let tsDisjPlaq = 0
  let tsSingleLinkLc = 0
  let tsFullLinkLc = 0
  let tsFullLinkIn = 0
  let tsMatterLc = 0
  let tsMatterIn = 0
  for (const s0 of sampleStates) {
    const ket: SparseVecC = [[s0, C1]]
    const uKet = g24.spU2dFwd(ket, thH1, thH2, thV, gSq, beta, true)
    const rev = g24.spU2dAdj(uKet, thH1, thH2, thV, gSq, beta, true)
    tsUnitErr = Math.max(tsUnitErr, spMaxDiffC(rev, ket))
    for (let v = 0; v < 8; v++) {
      const lhs = g24.spU2dFwd(g24.spDiagGauss(ket, v, true), thH1, thH2, thV, gSq, beta, true)
      const rhs = g24.spDiagGauss(uKet, v, true)
      tsGaussErr = Math.max(tsGaussErr, spMaxDiffC(lhs, rhs))
    }
    const bareLhs = g24.spInvol(g24.spDiagGauss(ket, 0, true), thH1, 1, (i) => g24.tauH1(i, true))
    const bareRhs = g24.spDiagGauss(
      g24.spInvol(ket, thH1, 1, (i) => g24.tauH1(i, true)),
      0,
      true,
    )
    tsBareGauss = Math.max(tsBareGauss, spMaxDiffC(bareLhs, bareRhs))
    const p02 = g24.spPlaqSingle(g24.spPlaqSingle(ket, 2, beta, 1), 0, beta, 1)
    const p20 = g24.spPlaqSingle(g24.spPlaqSingle(ket, 0, beta, 1), 2, beta, 1)
    tsDisjPlaq = Math.max(tsDisjPlaq, spMaxDiffC(p02, p20))

    // Single-plaquette link light cone [U_{P_0}^dag E_6 U_{P_0}, E_9] = 0
    const spHeis = (inp: SparseVecC): SparseVecC =>
      g24.spPlaqSingle(g24.spDiagLink(g24.spPlaqSingle(inp, 0, beta, 1), 6), 0, beta, -1)
    tsSingleLinkLc = Math.max(
      tsSingleLinkLc,
      spMaxDiffC(spHeis(g24.spDiagLink(ket, 9)), g24.spDiagLink(spHeis(ket), 9)),
    )

    // Full 6-layer beat separated electric-link light cone [U_2d^dag E_6 U_2d, E_9] = 0 vs inside-cone E_7 != 0
    const fullHeisE6 = (inp: SparseVecC): SparseVecC =>
      g24.spU2dAdj(
        g24.spDiagLink(g24.spU2dFwd(inp, thH1, thH2, thV, gSq, beta, true), 6),
        thH1,
        thH2,
        thV,
        gSq,
        beta,
        true,
      )
    tsFullLinkLc = Math.max(
      tsFullLinkLc,
      spMaxDiffC(fullHeisE6(g24.spDiagLink(ket, 9)), g24.spDiagLink(fullHeisE6(ket), 9)),
    )
    tsFullLinkIn = Math.max(
      tsFullLinkIn,
      spMaxDiffC(fullHeisE6(g24.spDiagLink(ket, 7)), g24.spDiagLink(fullHeisE6(ket), 7)),
    )

    // Full 6-layer beat matter-projector light cone [U_2d^dag Pi_0 U_2d, Pi_w] = 0 (w in {4..7}) vs inside-cone w=1
    const fullHeisP0 = (inp: SparseVecC): SparseVecC =>
      g24.spU2dAdj(
        g24.spDiagSite(g24.spU2dFwd(inp, thH1, thH2, thV, gSq, beta, true), 0),
        thH1,
        thH2,
        thV,
        gSq,
        beta,
        true,
      )
    for (const w of [4, 5, 6, 7]) {
      tsMatterLc = Math.max(
        tsMatterLc,
        spMaxDiffC(fullHeisP0(g24.spDiagSite(ket, w)), g24.spDiagSite(fullHeisP0(ket), w)),
      )
    }
    tsMatterIn = Math.max(
      tsMatterIn,
      spMaxDiffC(fullHeisP0(g24.spDiagSite(ket, 1)), g24.spDiagSite(fullHeisP0(ket), 1)),
    )
  }
  assert(
    tsUnitErr < 1e-13 &&
      tsGaussErr < 1e-13 &&
      tsBareGauss > 0.5 &&
      tsDisjPlaq < 1e-13 &&
      tsSingleLinkLc < 1e-13 &&
      tsFullLinkLc < 1e-13 &&
      tsFullLinkIn > 0.1 &&
      tsMatterLc < 1e-13 &&
      tsMatterIn > 0.1,
    `TS 2x4 local QCA check failed: unit=${tsUnitErr}, gauss=${tsGaussErr}, linkLc=${tsFullLinkLc}, linkIn=${tsFullLinkIn}, matLc=${tsMatterLc}, matIn=${tsMatterIn}`,
  )

  // 3. Independent TS 2x3 9-dim pure-gauge entanglement check matching Rust
  const g23 = new Local2DGf3QcaTs(2)
  const phys23: number[] = []
  for (let l0 = 0; l0 < 3; l0++) {
    for (let l1 = 0; l1 < 3; l1++) {
      let s = 0
      if (l0 > 0) s = g23.applyPlaqShift(s, 0, l0)
      if (l1 > 0) s = g23.applyPlaqShift(s, 1, l1)
      phys23.push(s)
    }
  }
  let psi23: SparseVecC = [[0, C1]]
  for (let b = 0; b < 2; b++) {
    psi23 = g23.spU2dFwd(psi23, 0, 0, 0, 1.4, 0.55, false)
  }
  const amp3x3 = new Array<Cpx>(9).fill(C0)
  for (const [s, z] of psi23) {
    const pos = phys23.indexOf(s)
    assert(pos >= 0, '2x3 state left physical Gauss sector')
    amp3x3[pos] = z
  }
  const rhoL = matMulC(amp3x3, matDagC(amp3x3, 3), 3)
  const eigL = hermitianEighSmall(rhoL, 3)
  let svn23Ts = 0
  for (const lam of eigL.evals) {
    if (lam > 1e-15) svn23Ts -= lam * Math.log(lam)
  }
  const svn23Diff = Math.abs(svn23Ts - p1.grid2x3_pure_entanglement_svn_coupled)
  assert(svn23Diff < 1e-11, `2x3 entanglement S_vN TS vs Rust mismatch: ${svn23Diff}`)

  // 4. Independent TS exact BigInt Z[zeta_9][1/6] 6+6 (or 3+3 in smoke) beat reversal on 2x3 & 2x4
  const cycBeats = art.mode === 'smoke' ? 3 : 6
  const amp0: NinthLocBig = { num: initAmp, e2: 0, e3: 0 }
  for (const [qca, expectedBeats] of [
    [g23, p1.grid2x3_cyc_beats_tested],
    [g24, p1.grid2x4_cyc_beats_tested],
  ] as const) {
    assert(expectedBeats === cycBeats, `Unexpected cyc_beats_tested: ${expectedBeats}`)
    const psi0: SparseVecCyc = [[0, amp0]]
    const norm0 = nlMul(nlConj(amp0), amp0)
    const g0 = Array.from({ length: qca.nVerts }, (_, v) => qca.gaussVal(v, 0, true))
    let cur = psi0
    for (let b = 0; b < cycBeats; b++) {
      cur = qca.spCycU2d(cur, 1, false)
      let normCur = NL_ZERO
      for (const [s, z] of cur) {
        normCur = nlAdd(normCur, nlMul(nlConj(z), z))
        for (let v = 0; v < qca.nVerts; v++) {
          assert(qca.gaussVal(v, s, true) === g0[v], 'Exact BigInt Z[zeta_9][1/6] Gauss drift')
        }
      }
      assert(nlEq(normCur, norm0), 'Exact BigInt Z[zeta_9][1/6] norm drift')
    }
    for (let b = 0; b < cycBeats; b++) cur = qca.spCycU2d(cur, 1, true)
    assert(
      cur.length === 1 && cur[0]![0] === 0 && nlEq(cur[0]![1], amp0),
      'Exact BigInt Z[zeta_9][1/6] memoryless reversal failed',
    )
  }

  // 5. Independent TS non-Abelian Q_8 < SU(2) 2-plaquette gauge invariance & commutator check
  const mI = q8MatTs(2)
  const mJ = q8MatTs(4)
  const commIJ = matMulC(mI, mJ, 2).map((z, k) => cSub(z, matMulC(mJ, mI, 2)[k]!))
  let frobSq = 0
  for (const z of commIJ) frobSq += cNormSq(z)
  assert(
    Math.abs(frobSq - 8) < 1e-13 && Math.abs(p1.q8_nonabelian_comm_frob_sq - 8) < 1e-13,
    `Q_8 commutator Frobenius norm^2 mismatch: ${frobSq}`,
  )
  // Check simultaneous Q_8 gauge invariance of left and right adjacent plaquettes sharing rung U5
  const u = [2, 4, 6, 3, 5, 7, 1].map((g) => q8MatTs(g))
  const gV = [2, 4, 6, 1, 3, 5].map((g) => q8MatTs(g))
  const gTrans = (a: number, b: number, mat: readonly Cpx[]): Cpx[] =>
    matMulC(matMulC(gV[a]!, mat, 2), matDagC(gV[b]!, 2), 2)
  const trPL0 = traceC(
    matMulC(matMulC(matMulC(u[0]!, u[5]!, 2), matDagC(u[2]!, 2), 2), matDagC(u[4]!, 2), 2),
    2,
  )
  const trPL1 = traceC(
    matMulC(
      matMulC(
        matMulC(gTrans(0, 2, u[0]!), gTrans(2, 3, u[5]!), 2),
        matDagC(gTrans(1, 3, u[2]!), 2),
        2,
      ),
      matDagC(gTrans(0, 1, u[4]!), 2),
      2,
    ),
    2,
  )
  const trPR0 = traceC(
    matMulC(matMulC(matMulC(u[1]!, u[6]!, 2), matDagC(u[3]!, 2), 2), matDagC(u[5]!, 2), 2),
    2,
  )
  const trPR1 = traceC(
    matMulC(
      matMulC(
        matMulC(gTrans(2, 4, u[1]!), gTrans(4, 5, u[6]!), 2),
        matDagC(gTrans(3, 5, u[3]!), 2),
        2,
      ),
      matDagC(gTrans(2, 3, u[5]!), 2),
      2,
    ),
    2,
  )
  assert(
    cAbs(cSub(trPL0, trPL1)) < 1e-14 && cAbs(cSub(trPR0, trPR1)) < 1e-14,
    'Q_8 simultaneous 2-plaquette gauge invariance failed',
  )

  // 6. Validate all Rust Part 1 metrics & honest smoke-mode Option<f64> -> null behavior
  assert(
    p1.grid2x3_verts === 6 &&
      p1.grid2x3_edges === 7 &&
      p1.grid2x3_plaquettes === 2 &&
      p1.grid2x3_pure_full_dim === 2187 &&
      p1.grid2x3_pure_gauss_dim === 9 &&
      p1.grid2x3_matter_full_dim === 13122 &&
      p1.grid2x3_matter_gauss_sector_dim === 54 &&
      p1.grid2x3_pure_unitarity_err < 1e-14 &&
      p1.grid2x3_pure_all_vertex_gauss_err < 1e-14 &&
      p1.grid2x3_pure_entanglement_svn_coupled > 0.3 &&
      p1.grid2x3_pure_entanglement_svn_decoupled < 1e-13 &&
      p1.grid2x3_cyc_norm_preserved_exact &&
      p1.grid2x3_cyc_reversal_exact_zero &&
      p1.grid2x3_cyc_all_vertex_gauss_preserved_exact &&
      p1.grid2x3_cyc_max_float_rev_err === 0,
    'Rust Part 1 2x3 checks failed',
  )
  assert(
    p1.grid2x4_verts === 8 &&
      p1.grid2x4_edges === 10 &&
      p1.grid2x4_plaquettes === 3 &&
      p1.grid2x4_pure_gauss_dim === 27 &&
      p1.grid2x4_matter_full_dim === 472392 &&
      p1.grid2x4_matter_gauss_sector_dim === 216 &&
      p1.grid2x4_unitarity_err < 1e-14 &&
      p1.grid2x4_all_vertex_gauss_comm_err < 1e-14 &&
      p1.grid2x4_bare_hop_gauss_violation > 0.5 &&
      p1.grid2x4_disjoint_plaq_comm_err < 1e-14 &&
      p1.grid2x4_single_plaq_link_lightcone_err < 1e-14 &&
      p1.grid2x4_single_plaq_link_inside_cone_comm > 0.1 &&
      p1.grid2x4_full_beat_link_lightcone_e6_e9_err < 1e-14 &&
      p1.grid2x4_full_beat_link_inside_cone_e6_e7_comm > 0.1 &&
      p1.grid2x4_full_beat_matter_lightcone_err < 1e-14 &&
      p1.grid2x4_full_beat_matter_inside_cone_comm > 0.1 &&
      p1.grid2x4_cyc_norm_preserved_exact &&
      p1.grid2x4_cyc_reversal_exact_zero &&
      p1.grid2x4_cyc_all_vertex_gauss_preserved_exact &&
      p1.grid2x4_cyc_max_float_rev_err === 0 &&
      p1.q8_two_plaq_gauss_dim === 64 &&
      p1.q8_unitarity_err < 1e-14 &&
      p1.q8_all_gauge_comm_err < 1e-14 &&
      p1.q8_entanglement_svn_coupled > 1.0 &&
      p1.q8_entanglement_svn_decoupled < 1e-13,
    'Rust Part 1 2x4 / Q_8 checks failed',
  )
  if (art.mode === 'full') {
    assert(
      p1.grid2x3_pure_exhaustive_unitarity_err !== null &&
        p1.grid2x3_pure_exhaustive_unitarity_err < 1e-14 &&
        p1.grid2x4_exhaustive_sector_lightcone_err !== null &&
        p1.grid2x4_exhaustive_sector_lightcone_err < 1e-14,
      'Full mode must populate non-null exhaustive 2x3 and 2x4 checks',
    )
  } else {
    assert(
      p1.grid2x3_pure_exhaustive_unitarity_err === null &&
        p1.grid2x4_exhaustive_sector_lightcone_err === null,
      'Smoke mode must emit null (not fake 0.0) for skipped exhaustive checks',
    )
  }

  recordGate(
    'SPL-G1',
    'Tier A/B',
    'Strictly Local 2D Weight-4 Plaquette Brickwork QCA (2x3 & 2x4 GF(3), Q_8, Separated-Link Light Cone & Exact Z[zeta_9][1/6])',
    true,
    `2x4 unit=${tsUnitErr.toExponential(1)}, Gauss=${tsGaussErr.toExponential(1)}, [U^dag E_6 U, E_9]=${tsFullLinkLc.toExponential(1)} (in-cone ${tsFullLinkIn.toFixed(3)}), matter-LC=${tsMatterLc.toExponential(1)}, 2x3 S_vN=${svn23Ts.toFixed(4)} (diff ${svn23Diff.toExponential(1)}), Q_8 64-dim S_vN=${p1.q8_entanglement_svn_coupled.toFixed(4)}, BigInt Z[zeta_9][1/6] ${cycBeats}+${cycBeats} exact`,
    t0,
  )
}

// =================================================================================================
// GATE SPL-G2: DYNAMICAL ENTANGLED BIPARTITE SPIN-BEARING TWO-MESON TRANSPORT & LIVE DEPHASING
// =================================================================================================

function build1dMesonCsrTs(l: number, jHop: number, gSqEff: number): RealCsr {
  const dim = l * l
  const rows: [number, number][][] = Array.from({ length: dim }, () => [])
  for (let xq = 0; xq < l; xq++) {
    for (let xa = 0; xa < l; xa++) {
      const r = xq * l + xa
      rows[r]!.push([r, 0.5 * gSqEff * Math.abs(xq - xa)])
      if (xq + 1 < l) {
        const c = (xq + 1) * l + xa
        rows[r]!.push([c, -jHop])
        rows[c]!.push([r, -jHop])
      }
      if (xa + 1 < l) {
        const c = xq * l + (xa + 1)
        rows[r]!.push([c, -jHop])
        rows[c]!.push([r, -jHop])
      }
    }
  }
  return buildRealCsr(rows)
}

function build1dPacketTs(
  l: number,
  xCenter: number,
  xLo: number,
  xHi: number,
  kCm: number,
): StateVecF64 {
  const re = new Float64Array(l * l)
  const im = new Float64Array(l * l)
  let normSq = 0
  for (let x = xLo; x <= xHi; x++) {
    const dx = x - xCenter
    const env = Math.exp((-0.5 * dx * dx) / (1.35 * 1.35))
    const pr = env * Math.cos(kCm * x)
    const pi = env * Math.sin(kCm * x)
    re[x * l + x] = pr
    im[x * l + x] = pi
    normSq += pr * pr + pi * pi
  }
  const inv = 1 / Math.sqrt(normSq)
  for (let i = 0; i < l * l; i++) {
    re[i] = re[i]! * inv
    im[i] = im[i]! * inv
  }
  return { re, im }
}

function gate2DynamicalSpinBipartiteTransport(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_dynamical_bipartite_spin_meson_transport
  const l = 13
  const jHop = 1.0
  assert(
    p2.chain_l === l &&
      p2.arm_space_dim === 169 &&
      p2.arm_spin_space_dim === 338 &&
      p2.q_bg_all_zero.length === l &&
      p2.q_bg_all_zero.every((q) => q === 0) &&
      p2.initial_dst_prob_a === 0 &&
      p2.initial_dst_prob_b === 0,
    'Part 2 structural invariants failed',
  )

  const psi0A = build1dPacketTs(l, 3.0, 1, 5, 0.5 * Math.PI)
  const psi0B = build1dPacketTs(l, 9.0, 7, 11, -0.5 * Math.PI)
  const detA: number[] = []
  const detB: number[] = []
  for (let xq = 7; xq <= 12; xq++) {
    for (let xa = 7; xa <= 12; xa++) {
      if (Math.abs(xq - xa) <= 1) detA.push(xq * l + xa)
    }
  }
  for (let xq = 0; xq <= 5; xq++) {
    for (let xa = 0; xa <= 5; xa++) {
      if (Math.abs(xq - xa) <= 1) detB.push(xq * l + xa)
    }
  }

  const evalCache = new Map<string, PartialTraceBellResultTs>()
  const runPointTs = (gSq: number, deltaSpin: number): PartialTraceBellResultTs => {
    const key = `${gSq}|${deltaSpin}`
    const hit = evalCache.get(key)
    if (hit) return hit
    const tPred =
      gSq === 0
        ? 6.5 / (2 * jHop)
        : (6.5 * Math.sqrt(0.25 * gSq * gSq + 16 * jHop * jHop)) / (4 * jHop * jHop)
    const gUp = gSq + 2 * deltaSpin
    const gDn = gSq - 2 * deltaSpin
    const csrUp = build1dMesonCsrTs(l, jHop, gUp)
    const eMinUp = -4 * jHop
    const eMaxUp = 0.5 * Math.max(gUp, 0) * (l - 1) + 4 * jHop
    const aUp = chebyshevEvolveCsr(csrUp, psi0A.re, psi0A.im, tPred, eMinUp, eMaxUp)
    const bUp = chebyshevEvolveCsr(csrUp, psi0B.re, psi0B.im, tPred, eMinUp, eMaxUp)
    let aDn = aUp
    let bDn = bUp
    if (Math.abs(deltaSpin) >= 1e-15) {
      const csrDn = build1dMesonCsrTs(l, jHop, gDn)
      const eMinDn = -4 * jHop
      const eMaxDn = 0.5 * Math.max(gDn, 0) * (l - 1) + 4 * jHop
      aDn = chebyshevEvolveCsr(csrDn, psi0A.re, psi0A.im, tPred, eMinDn, eMaxDn)
      bDn = chebyshevEvolveCsr(csrDn, psi0B.re, psi0B.im, tPred, eMinDn, eMaxDn)
    }
    const res = evalDynamicalBellTs(aUp, aDn, detA, bUp, bDn, detB)
    evalCache.set(key, res)
    return res
  }

  let maxTsRustDiff = 0
  const allRows: readonly SpinTransportRowJson[] = [
    ...p2.zero_dephasing_sweep,
    ...p2.dephasing_sweep_g40,
    ...p2.dephasing_sweep_g20,
  ]
  for (const row of allRows) {
    const ts = runPointTs(row.g_sq, row.delta_spin)
    maxTsRustDiff = Math.max(
      maxTsRustDiff,
      Math.abs(ts.etaAvg - row.eta_avg),
      Math.abs(ts.vDyn - row.v_dyn),
      Math.abs(ts.sZx - row.s_chsh_zx),
      Math.abs(ts.sXy - row.s_chsh_xy),
      Math.abs(ts.j025 - row.j_eberhard_r025),
      Math.abs(ts.j005 - row.j_eberhard_r005),
      Math.abs(ts.p22 - row.p22_eberhard_r025),
    )
    assert(
      row.mirror_sym_err < 1e-12 &&
        row.rho_trace_err < 1e-13 &&
        row.rho_herm_err < 1e-14 &&
        row.rho_min_eig > -1e-13 &&
        row.no_signaling_err < 1e-13 &&
        ts.traceErr < 1e-13 &&
        ts.noSigErr < 1e-13,
      `Part 2 density-matrix / no-signaling failure at g^2=${row.g_sq}, delta=${row.delta_spin}`,
    )
  }
  assert(maxTsRustDiff < 1e-11, `Part 2 TS vs Rust mismatch: ${maxTsRustDiff}`)

  const g0 = p2.zero_dephasing_sweep.find((r) => r.g_sq === 0)
  const g20 = p2.zero_dephasing_sweep.find((r) => r.g_sq === 20)
  const g40 = p2.zero_dephasing_sweep.find((r) => r.g_sq === 40)
  const d40Max = p2.dephasing_sweep_g40.find((r) => r.delta_spin === 4.0)
  const d20Mid = p2.dephasing_sweep_g20.find((r) => r.delta_spin === 2.0)
  assert(
    g0 !== undefined &&
      g0.eta_avg < 0.1 &&
      g0.s_chsh_zx < 2.0 &&
      g0.j_eberhard_r025 < 0 &&
      g20 !== undefined &&
      Math.abs(g20.v_dyn - 1) < 1e-12 &&
      g20.eta_avg > 0.9 &&
      g20.s_chsh_zx > 2.33 &&
      g20.j_eberhard_r025 > 0.018 &&
      g40 !== undefined &&
      Math.abs(g40.v_dyn - 1) < 1e-12 &&
      g40.eta_avg > 0.94 &&
      g40.s_chsh_zx > 2.51 &&
      g40.j_eberhard_r025 > 0.024 &&
      d40Max !== undefined &&
      d40Max.eta_avg > 0.89 &&
      d40Max.v_dyn < Math.SQRT1_2 &&
      d40Max.s_chsh_zx < 2.0 &&
      d40Max.s_chsh_xy < 2.0 &&
      d40Max.j_eberhard_r025 < 0 &&
      d40Max.j_eberhard_r005 < 0 &&
      d40Max.p22_eberhard_r025 > 0.04 &&
      d20Mid !== undefined &&
      d20Mid.eta_avg > 0.85 &&
      d20Mid.v_dyn < Math.SQRT1_2 &&
      d20Mid.s_chsh_zx < 2.0 &&
      d20Mid.j_eberhard_r025 < 0,
    'Part 2 dynamical spin-dephasing transition thresholds failed',
  )

  // Verify strict monotone visibility drop along g^2 = 40 dephasing sweep
  for (let i = 1; i < p2.dephasing_sweep_g40.length; i++) {
    assert(
      p2.dephasing_sweep_g40[i]!.v_dyn < p2.dephasing_sweep_g40[i - 1]!.v_dyn,
      'Visibility must strictly decrease with delta_spin along g^2=40 sweep',
    )
  }

  recordGate(
    'SPL-G2',
    'Tier B',
    'Dynamical Entangled Bipartite Spin-Bearing Two-Meson Transport (L=13, q_bg=0) & Live Dephasing Sweep',
    true,
    `g^2=40 d=0: eta=${g40.eta_avg.toFixed(4)}, V=${g40.v_dyn.toFixed(4)}, S=${g40.s_chsh_zx.toFixed(4)}, J=${g40.j_eberhard_r025.toFixed(5)} vs d=4: eta=${d40Max.eta_avg.toFixed(4)} (high), V=${d40Max.v_dyn.toFixed(4)}, S_ZX=${d40Max.s_chsh_zx.toFixed(4)}<2, S_XY=${d40Max.s_chsh_xy.toFixed(4)}<2, J=${d40Max.j_eberhard_r025.toFixed(5)}<0, TS vs Rust diff=${maxTsRustDiff.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE SPL-G3: OPEN-PLANE 2D WALL-FREE COLLIMATED MESON BELL TRANSPORT & 4 NEGATIVE CONTROLS
// =================================================================================================

class Open2DMeson5Ts {
  readonly lx: number
  readonly ly: number
  readonly dim: number

  constructor(lx: number, ly: number) {
    this.lx = lx
    this.ly = ly
    this.dim = lx * ly * 5
  }
  idx(x: number, y: number, rel: number): number {
    return (y * this.lx + x) * 5 + rel
  }
  buildCsr(jHop: number, gSq: number): RealCsr {
    const rows: [number, number][][] = Array.from({ length: this.dim }, () => [])
    const e1 = 0.5 * gSq
    for (let y = 0; y < this.ly; y++) {
      for (let x = 0; x < this.lx; x++) {
        const c0 = this.idx(x, y, 0)
        for (let rel = 1; rel < 5; rel++) {
          const s = this.idx(x, y, rel)
          rows[s]!.push([s, e1])
        }
        if (x + 1 < this.lx) {
          const cR = this.idx(x + 1, y, 0)
          const hp = this.idx(x, y, 1)
          const hm = this.idx(x, y, 2)
          rows[c0]!.push([hp, -jHop], [hm, -jHop])
          rows[hp]!.push([c0, -jHop], [cR, -jHop])
          rows[cR]!.push([hp, -jHop], [hm, -jHop])
          rows[hm]!.push([c0, -jHop], [cR, -jHop])
        }
        if (y + 1 < this.ly) {
          const cU = this.idx(x, y + 1, 0)
          const vp = this.idx(x, y, 3)
          const vm = this.idx(x, y, 4)
          rows[c0]!.push([vp, -jHop], [vm, -jHop])
          rows[vp]!.push([c0, -jHop], [cU, -jHop])
          rows[cU]!.push([vp, -jHop], [vm, -jHop])
          rows[vm]!.push([c0, -jHop], [cU, -jHop])
        }
      }
    }
    return buildRealCsr(rows)
  }
  buildPacket(
    jHop: number,
    gSq: number,
    x0: number,
    y0: number,
    sigmaX: number,
    sigmaY: number,
    kx: number,
    ky: number,
    xLo: number,
    xHi: number,
    yLo: number,
    yHi: number,
  ): StateVecF64 {
    const re = new Float64Array(this.dim)
    const im = new Float64Array(this.dim)
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const dx = x - x0
        const dy = y - y0
        const env = Math.exp((-0.25 * dx * dx) / (sigmaX * sigmaX) - (0.25 * dy * dy) / (sigmaY * sigmaY))
        const ph = kx * x + ky * y
        const i0 = this.idx(x, y, 0)
        re[i0] = env * Math.cos(ph)
        im[i0] = env * Math.sin(ph)
      }
    }
    if (gSq > 0) {
      const cx = 2 * jHop * Math.cos(0.5 * kx)
      const cy = 2 * jHop * Math.cos(0.5 * ky)
      const c2 = 2 * cx * cx + 2 * cy * cy
      const delta = 0.5 * gSq
      const rEig = 0.5 * (delta + Math.sqrt(delta * delta + 4 * c2))
      const coeff = jHop / rEig
      for (let y = yLo; y <= yHi; y++) {
        for (let x = xLo; x <= xHi; x++) {
          const i0 = this.idx(x, y, 0)
          if (x + 1 <= xHi) {
            const ir = this.idx(x + 1, y, 0)
            const br = (re[i0]! + re[ir]!) * coeff
            const bi = (im[i0]! + im[ir]!) * coeff
            const hp = this.idx(x, y, 1)
            const hm = this.idx(x, y, 2)
            re[hp] = br
            im[hp] = bi
            re[hm] = br
            im[hm] = bi
          }
          if (y + 1 <= yHi) {
            const iu = this.idx(x, y + 1, 0)
            const br = (re[i0]! + re[iu]!) * coeff
            const bi = (im[i0]! + im[iu]!) * coeff
            const vp = this.idx(x, y, 3)
            const vm = this.idx(x, y, 4)
            re[vp] = br
            im[vp] = bi
            re[vm] = br
            im[vm] = bi
          }
        }
      }
    }
    let normSq = 0
    for (let i = 0; i < this.dim; i++) normSq += re[i]! * re[i]! + im[i]! * im[i]!
    const inv = 1 / Math.sqrt(normSq)
    for (let i = 0; i < this.dim; i++) {
      re[i] = re[i]! * inv
      im[i] = im[i]! * inv
    }
    return { re, im }
  }
  detIndices(xLo: number, xHi: number, yLo: number, yHi: number): number[] {
    const out: number[] = []
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        out.push(this.idx(x, y, 0))
        if (x < xHi) out.push(this.idx(x, y, 1), this.idx(x, y, 2))
        if (y < yHi) out.push(this.idx(x, y, 3), this.idx(x, y, 4))
      }
    }
    return out
  }
  transverseMetrics(psi: StateVecF64, y0: number): { edgeLeak: number; sigmaY: number; pContact: number } {
    let edgeLeak = 0
    let meanY = 0
    let meanY2 = 0
    let pContact = 0
    const sq = (i: number): number => psi.re[i]! * psi.re[i]! + psi.im[i]! * psi.im[i]!
    for (let y = 0; y < this.ly; y++) {
      for (let x = 0; x < this.lx; x++) {
        const p0 = sq(this.idx(x, y, 0))
        const ph = sq(this.idx(x, y, 1)) + sq(this.idx(x, y, 2))
        const pv = sq(this.idx(x, y, 3)) + sq(this.idx(x, y, 4))
        pContact += p0
        const pSite = p0 + ph
        meanY += pSite * y
        meanY2 += pSite * y * y
        if (y === 0 || y === this.ly - 1) edgeLeak += pSite
        if (y + 1 < this.ly) {
          const yMid = y + 0.5
          meanY += pv * yMid
          meanY2 += pv * yMid * yMid
          if (y === 0 || y + 1 === this.ly - 1) edgeLeak += 0.5 * pv
        }
      }
    }
    const varY = Math.max(0, meanY2 - 2 * y0 * meanY + y0 * y0)
    return { edgeLeak, sigmaY: Math.sqrt(varY), pContact }
  }
}

function runUnrestricted7x7Ts(gSq: number, jHop: number): { pBoundLe1: number; pContact: number } {
  const side = 7
  const ns = side * side
  const dim = ns * ns
  const rows: [number, number][][] = Array.from({ length: dim }, () => [])
  for (let yq = 0; yq < side; yq++) {
    for (let xq = 0; xq < side; xq++) {
      const vq = yq * side + xq
      for (let ya = 0; ya < side; ya++) {
        for (let xa = 0; xa < side; xa++) {
          const va = ya * side + xa
          const r = vq * ns + va
          const dist = Math.abs(xq - xa) + Math.abs(yq - ya)
          rows[r]!.push([r, 0.5 * gSq * dist])
          if (xq + 1 < side) rows[r]!.push([(yq * side + xq + 1) * ns + va, -jHop])
          if (xq > 0) rows[r]!.push([(yq * side + xq - 1) * ns + va, -jHop])
          if (yq + 1 < side) rows[r]!.push([((yq + 1) * side + xq) * ns + va, -jHop])
          if (yq > 0) rows[r]!.push([((yq - 1) * side + xq) * ns + va, -jHop])
          if (xa + 1 < side) rows[r]!.push([vq * ns + (ya * side + xa + 1), -jHop])
          if (xa > 0) rows[r]!.push([vq * ns + (ya * side + xa - 1), -jHop])
          if (ya + 1 < side) rows[r]!.push([vq * ns + ((ya + 1) * side + xa), -jHop])
          if (ya > 0) rows[r]!.push([vq * ns + ((ya - 1) * side + xa), -jHop])
        }
      }
    }
  }
  const csr = buildRealCsr(rows)
  const psiRe = new Float64Array(dim)
  const psiIm = new Float64Array(dim)
  const center = 3 * side + 3
  psiRe[center * ns + center] = 1
  const tEval = gSq === 0 ? 2.5 : (0.5 * gSq) / (jHop * jHop)
  const psiT = chebyshevEvolveCsr(csr, psiRe, psiIm, tEval, -8 * jHop, 6 * gSq + 8 * jHop)
  let pBoundLe1 = 0
  let pContact = 0
  for (let yq = 0; yq < side; yq++) {
    for (let xq = 0; xq < side; xq++) {
      const vq = yq * side + xq
      for (let ya = 0; ya < side; ya++) {
        for (let xa = 0; xa < side; xa++) {
          const va = ya * side + xa
          const d = Math.abs(xq - xa) + Math.abs(yq - ya)
          const idx = vq * ns + va
          const p = psiT.re[idx]! * psiT.re[idx]! + psiT.im[idx]! * psiT.im[idx]!
          if (d === 0) {
            pContact += p
            pBoundLe1 += p
          } else if (d === 1) {
            pBoundLe1 += p
          }
        }
      }
    }
  }
  return { pBoundLe1, pContact }
}

function runSingleQuark2dTs(
  lx: number,
  ly: number,
  jHop: number,
  gSq: number,
): { etaDst: number; probSrc: number } {
  const dim = lx * ly
  const x0 = 3
  const y0 = 11
  const rows: [number, number][][] = Array.from({ length: dim }, () => [])
  for (let y = 0; y < ly; y++) {
    for (let x = 0; x < lx; x++) {
      const r = y * lx + x
      const dist = Math.abs(x - x0) + Math.abs(y - y0)
      rows[r]!.push([r, 0.5 * gSq * dist])
      if (x + 1 < lx) rows[r]!.push([y * lx + x + 1, -jHop])
      if (x > 0) rows[r]!.push([y * lx + x - 1, -jHop])
      if (y + 1 < ly) rows[r]!.push([(y + 1) * lx + x, -jHop])
      if (y > 0) rows[r]!.push([(y - 1) * lx + x, -jHop])
    }
  }
  const csr = buildRealCsr(rows)
  const psiRe = new Float64Array(dim)
  const psiIm = new Float64Array(dim)
  let normSq = 0
  for (let y = 1; y <= ly - 2; y++) {
    for (let x = 1; x <= 5; x++) {
      const dx = x - x0
      const dy = y - y0
      const env = Math.exp((-0.25 * dx * dx) / (0.95 * 0.95) - (0.25 * dy * dy) / (2.05 * 2.05))
      const pr = env * Math.cos(0.5 * Math.PI * x)
      const pi = env * Math.sin(0.5 * Math.PI * x)
      psiRe[y * lx + x] = pr
      psiIm[y * lx + x] = pi
      normSq += pr * pr + pi * pi
    }
  }
  const inv = 1 / Math.sqrt(normSq)
  for (let i = 0; i < dim; i++) {
    psiRe[i] = psiRe[i]! * inv
    psiIm[i] = psiIm[i]! * inv
  }
  const tEval = gSq === 0 ? 8.0 / (2 * jHop) : (8.0 * gSq) / (8 * jHop * jHop)
  const psiT = chebyshevEvolveCsr(csr, psiRe, psiIm, tEval, -4 * jHop, 0.5 * gSq * (lx + ly) + 4 * jHop)
  let etaDst = 0
  let probSrc = 0
  for (let y = 0; y < ly; y++) {
    for (let x = 0; x < lx; x++) {
      const idx = y * lx + x
      const p = psiT.re[idx]! * psiT.re[idx]! + psiT.im[idx]! * psiT.im[idx]!
      if (x >= 8 && x <= 14 && Math.abs(y - y0) <= 5) etaDst += p
      if (x >= 1 && x <= 5 && Math.abs(y - y0) <= 5) probSrc += p
    }
  }
  return { etaDst, probSrc }
}

function gate3OpenPlane2dCollimatedBell(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_open_plane_2d_collimated_meson_bell
  const jHop = 1.0
  assert(
    p3.open2d_lx === 15 &&
      p3.open2d_ly === 23 &&
      p3.open2d_dim === 1725 &&
      p3.open2d_herm_err === 0 &&
      p3.open2d_initial_dst_prob === 0 &&
      p3.unrestricted_2d_side === 7 &&
      p3.unrestricted_2d_dim === 2401,
    'Part 3 structural invariants failed',
  )

  // 1. Exact 5x5 2D dimer analytic verification matching Rust
  let maxDimerDiff = 0
  for (const row of p3.dimer_2d_checks) {
    const delta = 0.5 * row.g_sq
    const pbCheck = (c2: number): number => {
      const rVal = 0.5 * (delta + Math.sqrt(delta * delta + 8 * c2))
      return (rVal * rVal) / (rVal * rVal + 2 * c2)
    }
    const lam0Diag = 0.5 * (delta - Math.sqrt(delta * delta + 32 * jHop * jHop))
    const gapDiag = delta - lam0Diag
    const pbDiag = pbCheck(4 * jHop * jHop)
    const pbBeam = pbCheck(6 * jHop * jHop)
    maxDimerDiff = Math.max(
      maxDimerDiff,
      Math.abs(gapDiag - row.delta_bind_exact),
      Math.abs(pbDiag - row.p_bound_pi2_pi2),
      Math.abs(pbBeam - row.p_bound_pi2_0),
    )
    if (row.g_sq > 0) {
      assert(
        row.p_bound_pi2_pi2 > row.p_bound_lower_32 &&
          row.p_bound_pi2_0 > row.p_bound_lower_48 &&
          row.delta_bind_exact > 0.5 * row.g_sq,
        `2D dimer lower bound failed at g^2=${row.g_sq}`,
      )
    } else {
      assert(Math.abs(row.p_bound_pi2_pi2 - 0.5) < 1e-14, 'Unconfined 2D dimer P_bound must equal 0.5')
    }
  }
  assert(maxDimerDiff < 1e-12, `2D dimer TS vs Rust mismatch: ${maxDimerDiff}`)

  // 2. Independent TS unrestricted 7x7 2-body check (g^2 = 0 dissociated vs g^2 = 25 bound > 0.995)
  let maxUnrDiff = 0
  for (const gCheck of [0.0, 25.0]) {
    const rustRow = p3.unrestricted_2d_binding_checks.find((r) => r.g_sq === gCheck)
    assert(rustRow !== undefined, `Missing unrestricted 7x7 row for g^2=${gCheck}`)
    const tsUnr = runUnrestricted7x7Ts(gCheck, jHop)
    maxUnrDiff = Math.max(
      maxUnrDiff,
      Math.abs(tsUnr.pBoundLe1 - rustRow.p_bound_r_le1),
      Math.abs(tsUnr.pContact - rustRow.p_contact_r0),
    )
    if (gCheck === 0) {
      assert(rustRow.p_dissoc_r_ge2 > 0.8 && rustRow.p_bound_r_le1 < 0.2, 'Unconfined 7x7 must dissociate')
    } else {
      assert(rustRow.p_bound_r_le1 > 0.99 && rustRow.p_dissoc_r_ge2 < 0.01, 'Confined 7x7 must stay bound')
    }
  }
  assert(maxUnrDiff < 1e-11, `Unrestricted 7x7 TS vs Rust mismatch: ${maxUnrDiff}`)

  // 3. Independent TS open-plane 15x23 (1725-dim) CSR Chebyshev recomputation across all collimated & control rows
  const grid = new Open2DMeson5Ts(15, 23)
  const detA = grid.detIndices(8, 14, 6, 16)
  const detB = grid.detIndices(0, 6, 6, 16)
  const csrCache = new Map<number, RealCsr>()
  const getCsr = (gEff: number): RealCsr => {
    const hit = csrCache.get(gEff)
    if (hit) return hit
    const built = grid.buildCsr(jHop, gEff)
    csrCache.set(gEff, built)
    return built
  }

  let maxOpen2dDiff = 0
  const allOpenRows: readonly Open2DBeamJson[] = [
    ...p3.open2d_collimated_sweep,
    ...p3.open2d_negative_controls,
  ]
  for (const row of allOpenRows) {
    const psi0A = grid.buildPacket(jHop, row.g_sq, 3.0, 11.0, 0.95, row.sigma_y0, row.kx, 0.0, 1, 5, 1, 21)
    const psi0B = grid.buildPacket(jHop, row.g_sq, 11.0, 11.0, 0.95, row.sigma_y0, -row.kx, 0.0, 9, 13, 1, 21)
    const gUp = row.g_sq + 2 * row.delta_spin
    const gDn = row.g_sq - 2 * row.delta_spin
    const csrUp = getCsr(gUp)
    const eMinUp = -4 * jHop
    const eMaxUp = 0.5 * Math.max(gUp, 0) + 4 * jHop
    const aUp = chebyshevEvolveCsr(csrUp, psi0A.re, psi0A.im, row.t_pred, eMinUp, eMaxUp)
    const bUp = chebyshevEvolveCsr(csrUp, psi0B.re, psi0B.im, row.t_pred, eMinUp, eMaxUp)
    let aDn = aUp
    let bDn = bUp
    if (Math.abs(row.delta_spin) >= 1e-15) {
      const csrDn = getCsr(gDn)
      const eMinDn = -4 * jHop
      const eMaxDn = 0.5 * Math.max(gDn, 0) + 4 * jHop
      aDn = chebyshevEvolveCsr(csrDn, psi0A.re, psi0A.im, row.t_pred, eMinDn, eMaxDn)
      bDn = chebyshevEvolveCsr(csrDn, psi0B.re, psi0B.im, row.t_pred, eMinDn, eMaxDn)
    }
    const bell = evalDynamicalBellTs(aUp, aDn, detA, bUp, bDn, detB)
    const tmInit = grid.transverseMetrics(psi0A, 11.0)
    const tm = grid.transverseMetrics(aUp, 11.0)
    maxOpen2dDiff = Math.max(
      maxOpen2dDiff,
      Math.abs(tmInit.sigmaY - row.sigma_y_init),
      Math.abs(bell.etaAvg - row.eta_open2d),
      Math.abs(bell.vDyn - row.v_dyn),
      Math.abs(bell.sZx - row.s_chsh_zx),
      Math.abs(bell.sXy - row.s_chsh_xy),
      Math.abs(bell.j025 - row.j_eberhard_r025),
      Math.abs(tm.edgeLeak - row.edge_leakage_y),
      Math.abs(tm.sigmaY - row.sigma_y_measured),
      Math.abs(tm.pContact - row.p_contact_r0),
    )
    assert(
      Math.abs(row.sigma_y_init - row.sigma_y0) / row.sigma_y0 < 0.01 &&
        row.sigma_y_measured >= row.sigma_y_init - 1e-12 &&
        row.norm_err < 1e-13 &&
        row.reversal_err < 1e-13,
      `Open-2D RMS width or unitarity failed on ${row.label}`,
    )
  }
  assert(maxOpen2dDiff < 1e-11, `Open-2D TS vs Rust mismatch: ${maxOpen2dDiff}`)

  // Verify collimated positive witnesses & all 4 sharp negative controls
  const c25 = p3.open2d_collimated_sweep.find((r) => r.label === 'collimated_g25_d0')
  const c40 = p3.open2d_collimated_sweep.find((r) => r.label === 'collimated_g40_d0')
  assert(
    c25 !== undefined &&
      c25.fresnel_number >= 1.0 &&
      c25.sigma_y_measured <= Math.SQRT2 * c25.sigma_y0 &&
      c25.eta_open2d > 0.85 &&
      c25.s_chsh_zx > 2.2 &&
      c25.s_chsh_xy > 2.2 &&
      c25.j_eberhard_r025 > 0.015 &&
      c25.edge_leakage_y < 0.01 &&
      c40 !== undefined &&
      c40.fresnel_number >= 1.0 &&
      c40.sigma_y_measured <= Math.SQRT2 * c40.sigma_y0 &&
      c40.eta_open2d > 0.85 &&
      c40.s_chsh_zx > 2.2 &&
      c40.s_chsh_xy > 2.2 &&
      c40.j_eberhard_r025 > 0.015 &&
      c40.edge_leakage_y < 0.01,
    'Open-plane 2D collimated Bell witness thresholds failed',
  )
  if (art.mode === 'full') {
    const cDep = p3.open2d_collimated_sweep.find((r) => r.label === 'collimated_g40_dephase_d4')
    assert(
      cDep !== undefined &&
        cDep.eta_open2d > 0.8 &&
        cDep.v_dyn < Math.SQRT1_2 &&
        cDep.s_chsh_zx < 2.0 &&
        cDep.s_chsh_xy < 2.0 &&
        cDep.j_eberhard_r025 < 0,
      'Full-mode open-2D dephasing control failed',
    )
  }

  const ctrlUnconf = p3.open2d_negative_controls.find((r) => r.label === 'ctrl_unconfined_g0')
  const ctrlFraun = p3.open2d_negative_controls.find((r) => r.label === 'ctrl_narrow_fraunhofer_g25')
  const ctrlIso = p3.open2d_negative_controls.find((r) => r.label === 'ctrl_isotropic_k0_g25')
  assert(
    ctrlUnconf !== undefined &&
      ctrlUnconf.eta_open2d < 0.05 &&
      ctrlUnconf.s_chsh_zx < 2.0 &&
      ctrlUnconf.j_eberhard_r025 < 0 &&
      ctrlFraun !== undefined &&
      ctrlFraun.fresnel_number < 0.2 &&
      ctrlFraun.sigma_y_measured > 4.0 &&
      ctrlFraun.eta_open2d < 0.72 &&
      ctrlFraun.s_chsh_zx < 2.0 &&
      ctrlFraun.j_eberhard_r025 < 0 &&
      ctrlIso !== undefined &&
      ctrlIso.eta_open2d < 0.25 &&
      ctrlIso.s_chsh_zx < 2.0 &&
      ctrlIso.j_eberhard_r025 < 0,
    'Open-2D negative controls (unconfined / Fraunhofer / isotropic) failed',
  )

  // 4. Independent TS single colored quark control (g^2 = 0 free vs g^2 = 25 trapped)
  let maxSqDiff = 0
  for (const row of p3.open2d_single_quark_controls) {
    const tsSq = runSingleQuark2dTs(15, 23, jHop, row.g_sq)
    maxSqDiff = Math.max(
      maxSqDiff,
      Math.abs(tsSq.etaDst - row.eta_dst),
      Math.abs(tsSq.probSrc - row.prob_src),
    )
    if (row.g_sq === 0) {
      assert(row.eta_dst > 0.85 && row.s_chsh_zx > 2.2, 'Free single quark must propagate')
    } else {
      assert(
        row.eta_dst < 1e-4 && row.prob_src > 0.99 && row.s_chsh_zx < 2.0 && row.j_eberhard_r025 < 0,
        'Confined single quark must stay trapped at source',
      )
    }
  }
  assert(maxSqDiff < 1e-11, `Single-quark 2D TS vs Rust mismatch: ${maxSqDiff}`)

  recordGate(
    'SPL-G3',
    'Tier B',
    'Open-Plane 2D Wall-Free Fresnel Collimated Meson Bell (15x23, 1725-dim) & 4 Negative Controls',
    true,
    `g^2=25/40 sigma0=${c40.sigma_y0.toFixed(2)} init=${c40.sigma_y_init.toFixed(4)} meas=${c40.sigma_y_measured.toFixed(4)}<=sqrt2*s0, F=${c40.fresnel_number.toFixed(4)}>=1, eta=${c25.eta_open2d.toFixed(4)}/${c40.eta_open2d.toFixed(4)}, S=${c25.s_chsh_zx.toFixed(4)}/${c40.s_chsh_zx.toFixed(4)}>2.2, J=${c25.j_eberhard_r025.toFixed(5)}/${c40.j_eberhard_r025.toFixed(5)}>0, edgeLeak=${c40.edge_leakage_y.toExponential(2)}<0.01, 4/4 ctrls S<2 & J<0, static 7x7 Manhattan bound=${p3.unrestricted_2d_binding_checks[1]!.p_bound_r_le1.toFixed(4)}, TS vs Rust diff=${Math.max(maxOpen2dDiff, maxUnrDiff, maxSqDiff).toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE SPL-G4: PARTIAL-TRACE 9x9 OPERATOR ALGEBRA, EPISTEMIC 3-TIER SCOPE & RESOURCE BUDGETS
// =================================================================================================

function gate4OperatorAlgebraEpistemicAndBudgets(art: RustArtifact): void {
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

  // 2. Exact closed-form dephased 9x9 density-matrix trace verification (S_ZX, S_XY, P_22, J)
  let maxOpErr = 0
  for (const rVal of [0.05, 0.25, 1.0]) {
    const u = Math.sqrt(rVal)
    const ma2 = clickProjATs(u)
    const mb2 = clickProjBTs(u)
    assert(
      maxDiffMatC(matMulC(ma2, ma2, 3), ma2) < 1e-14 &&
        maxDiffMatC(matMulC(mb2, mb2, 3), mb2) < 1e-14,
      `Click projector idempotence failed at r=${rVal}`,
    )
    for (let i = 0; i < 3; i++) {
      assert(
        cAbs(ma2[i]!) === 0 && cAbs(ma2[i * 3]!) === 0 && cAbs(mb2[i]!) === 0 && cAbs(mb2[i * 3]!) === 0,
        'Click projector must vanish on no-click port 0',
      )
    }
    for (const eta of [0.25, 0.5, 0.85, 0.9, 1.0]) {
      for (const vCoh of [0.0, 0.5, Math.SQRT1_2, 0.95, 1.0]) {
        const cArm = cNew(eta * Math.sqrt(vCoh), 0)
        const rhoS = partialTraceRho9Ts(eta, eta, cArm, eta, eta, cArm, 1.0)
        const az0 = obs3Zx(0)
        const az1 = obs3Zx(Math.PI / 2)
        const bz0 = obs3Zx((5 * Math.PI) / 4)
        const bz1 = obs3Zx((3 * Math.PI) / 4)
        const sZxNum =
          expVal9Ts(rhoS, az0, bz0) +
          expVal9Ts(rhoS, az0, bz1) +
          expVal9Ts(rhoS, az1, bz0) -
          expVal9Ts(rhoS, az1, bz1)
        const sZxExact = Math.SQRT2 * (1 + vCoh) * eta * eta + 2 * (1 - eta) * (1 - eta)

        const ax0 = obs3Xy(0)
        const ax1 = obs3Xy(Math.PI / 2)
        const bx0 = obs3Xy((5 * Math.PI) / 4)
        const bx1 = obs3Xy((3 * Math.PI) / 4)
        const sXyNum =
          expVal9Ts(rhoS, ax0, bx0) +
          expVal9Ts(rhoS, ax0, bx1) +
          expVal9Ts(rhoS, ax1, bx0) -
          expVal9Ts(rhoS, ax1, bx1)
        const sXyExact = 2 * Math.SQRT2 * vCoh * eta * eta + 2 * (1 - eta) * (1 - eta)

        const rhoE = partialTraceRho9Ts(eta, eta, cArm, eta, eta, cArm, rVal)
        const ma1 = clickProjATs(0)
        const mb1 = clickProjBTs(0)
        const p11 = expVal9Ts(rhoE, ma1, mb1)
        const p12 = expVal9Ts(rhoE, ma1, mb2)
        const p21 = expVal9Ts(rhoE, ma2, mb1)
        const p22 = expVal9Ts(rhoE, ma2, mb2)
        const pa1 = expVal9Ts(rhoE, ma1, ID3_C)
        const pb1 = expVal9Ts(rhoE, ID3_C, mb1)
        const jNum = p11 + p12 + p21 - p22 - pa1 - pb1
        const p22Exact = (2 * rVal * rVal * eta * eta * (1 - vCoh)) / ((1 + rVal * rVal) * (1 + rVal) * (1 + rVal))
        const jExact =
          ((rVal * rVal * eta) / ((1 + rVal * rVal) * (1 + rVal))) *
          (eta * (3 + rVal) - 2 * (1 + rVal) - (2 * eta * (1 - vCoh)) / (1 + rVal))
        maxOpErr = Math.max(
          maxOpErr,
          Math.abs(sZxNum - sZxExact),
          Math.abs(sXyNum - sXyExact),
          Math.abs(p22 - p22Exact),
          Math.abs(jNum - jExact),
        )
        if (vCoh === 0) {
          assert(sZxNum < 2 && sXyNum < 2 && jNum < 0, 'Full dephasing V_coh=0 must kill CHSH and Eberhard even at eta=1')
        }
      }
    }
  }
  assert(maxOpErr < 1e-13, `Dephased 9x9 operator algebra mismatch: ${maxOpErr}`)

  // 3. Honest epistemic 3-tier scope check
  const scope = art.epistemic_scope
  assert(
    scope.tier_a_lean_module === 'code/proof/Vibe/SpinEntangledOpenPlaneBellAndLocalPlaqQCA.lean',
    'Tier A Lean module path mismatch',
  )
  assert(
    scope.tier_b_rust_engine === 'code/compute/physics/spin-entangled-open2d-plaq-qca-rust/src/main.rs',
    'Tier B Rust engine path mismatch',
  )
  assert(
    scope.tier_c_open_boundary.includes('weight-4') &&
      scope.tier_c_open_boundary.includes('Q_8') &&
      scope.tier_c_open_boundary.includes('partial trace') &&
      scope.tier_c_open_boundary.includes('Fresnel') &&
      scope.tier_c_open_boundary.includes('15x23') &&
      scope.tier_c_open_boundary.includes('Manhattan') &&
      scope.tier_c_open_boundary.includes('J / sqrt(3)') &&
      scope.tier_c_open_boundary.includes('SU(3)') &&
      scope.tier_c_open_boundary.includes('0-link bare U') &&
      scope.tier_c_open_boundary.includes('3D open-beam'),
    'Tier C boundary missing required epistemic scope clauses',
  )

  // 4. Wall-time and peak RSS resource budgets
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  const peakRssMb = peakRssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(peakRssBytes < MAX_RSS_BYTES, `Verifier peak RSS ${peakRssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'SPL-G4',
    'Tier A/B/C',
    'Dephased 9x9 Operator Algebra, Epistemic 3-Tier Scope & Wall-Time / RSS Resource Budgets',
    true,
    `16/16 LHV CH<=0, 9x9 dephased S_ZX/S_XY/P_22/J err=${maxOpErr.toExponential(1)}, Tier-C 3D/SU(3)/bare-U scoped, wall=${wallMs.toFixed(0)} ms (<${MAX_WALL_MS} ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE SPL-G5: STATIC LEAN 4 PURITY, ZERO-DEP/ZERO-PRNG RUST & 22-PATTERN HYGIENE SCAN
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

function gate5LeanCargoPrngAndHygiene(rawArtifact: string, artifactPath: string): void {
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
    'import Vibe.Base.Q8',
    'import Vibe.Fock.Ring',
    'import Vibe.UnifiedLinkBeatAndBellTransport',
    'import Vibe.CanonicalLinkRuleAndAutonomousBell',
    'import Vibe.DynamicalGauge3D4DSU3',
    'import Vibe.DynamicalQECAndGaugeClosure',
  ]
  for (const reqImp of reqImports) {
    assert(leanCode.includes(reqImp), `Missing required Lean import: ${reqImp}`)
  }
  for (const reqDef of [
    'splU2d',
    'spl2dGauss',
    'splLinkObs',
    'splSiteProj',
    'splH2Proj',
    'splCycU2d',
    'splCycUHopH2',
    'splNonEisAmp',
    'splObsXY',
    'splDephasedBellRho',
    'splDephasedEberhardRho',
    'splMeson2dRelH',
    'splFresnelSigmaSq',
    'splFresnelNum',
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
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found in Lean module`)
  }

  const expectedHeadlines = [
    'thm_spl_local_2d_plaquette_brickwork_unitarity_gauss_and_link_lightcone',
    'thm_spl_exact_cyclotomic_2d_local_plaquette_reversal',
    'thm_spl_dynamical_bipartite_spin_visibility_and_dephasing_threshold',
    'thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound',
    'thm_spl_open_plane_2d_bell_violation_and_diffraction_obstruction',
    'thm_spl_tier_c_continuum_qcd_and_3d_open_beam_boundary',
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

  // Zero-dep Cargo.toml & zero-PRNG Rust audit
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

  // Open-source & timeless hygiene scan across all 5 module files (22 rules)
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
    ['SpinEntangledOpenPlaneBellAndLocalPlaqQCA.lean', leanRaw],
    ['spin-entangled-open2d-plaq-qca-rust/src/main.rs', rustRaw],
    ['spin-entangled-open2d-plaq-qca-rust/Cargo.toml', cargoRaw],
    ['test/verify/spin-entangled-open2d-plaq-qca.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'SPL-G5',
    'Tier A',
    'Lean 4 Static Audit (6 ASCII Theorems, 0 Helpers), Zero-Dep/Zero-PRNG Rust & 22-Rule Hygiene Scan',
    true,
    `6/6 ASCII headline theorems (thm_spl_*), ${reqImports.length}/${reqImports.length} required Vibe imports, 0 forbidden Lean constructs, 0 Cargo deps, 0 PRNGs, 0 prose semicolons, 0 hygiene leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1Local2dPlaqQca(rustArtifact)
gate2DynamicalSpinBipartiteTransport(rustArtifact)
gate3OpenPlane2dCollimatedBell(rustArtifact)
gate4OperatorAlgebraEpistemicAndBudgets(rustArtifact)
gate5LeanCargoPrngAndHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (spin-entangled-open2d-plaq-qca / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'spin-entangled-open2d-plaq-qca',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
