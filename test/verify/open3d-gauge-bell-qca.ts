// Standalone deterministic verifier for Open3DGaugeQCAAndCollimatedBell:
//   G3D-G1: Genuine 3D cubic local weight-4 plaquette brickwork gauge QCA across xy, yz, zx
//           (2x2x2 Q_3 GF(3) 531,441 full / 243 physical, non-Abelian Q_8 < SU(2) 32,768 tree,
//           exact BigInt Z[zeta_9][1/6] 6+6 beat reversal, 3x2x2 brick strict 3D spatial light cone)
//   G3D-G2: Wall-free open-space 3D collimated composite-meson Bell transport (13x15x15, 20,475-dim
//           Open3DMeson7), 7x7 3D dispersion, unrestricted 5x5x5 binding, and 4 sharp 3D controls
//   G3D-G3: Independent 9x9 complex-trace CHSH (S_ZX, S_XY) and Eberhard (J) operator algebra,
//           epistemic 3-tier scope check, and wall-time (<1.5s) / peak RSS (<256 MB) budgets
//   G3D-G4: Lean 4 static audit (6 pure-ASCII thm_g3d_* theorems), zero-dep Cargo.toml,
//           zero-PRNG Rust, clean 0.0 JSON formatting, zero prose semicolons, 24-rule hygiene scan
//
// Zero external dependencies (Node built-ins only), zero randomness, zero cwd dependence.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'
import { fileURLToPath } from 'node:url'

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '..', '..')
const DEFAULT_RUST_JSON = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'open3d-gauge-bell-qca-rust',
  'results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code',
  'proof',
  'Vibe',
  'Open3DGaugeQCAAndCollimatedBell.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'open3d-gauge-bell-qca-rust',
  'src',
  'main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'open3d-gauge-bell-qca-rust',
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
  readonly cube1_verts: number
  readonly cube1_edges: number
  readonly cube1_plaquettes: number
  readonly cube1_full_dim: number
  readonly cube1_physical_gauss_dim: number
  readonly cube1_unitarity_err: number
  readonly cube1_exhaustive_243_unitarity_err: number | null
  readonly cube1_all8_gauss_comm_err: number
  readonly cube1_disjoint_plane_plaq_comm_err: number
  readonly cube1_bianchi_6face_mod3_err: number
  readonly cube1_bianchi_6face_int_err: number
  readonly cube1_bianchi_open5_defect_mod3: number
  readonly cube1_bianchi_open5_defect_int: number
  readonly cube1_entanglement_xy_vs_yzzx_bits_coupled: number
  readonly cube1_entanglement_xy_vs_yzzx_bits_beta0: number
  readonly cube1_cyc_beats_tested: number
  readonly cube1_cyc_norm_preserved_exact: boolean
  readonly cube1_cyc_reversal_exact_zero: boolean
  readonly cube1_cyc_all8_gauss_preserved_exact: boolean
  readonly cube1_cyc_max_float_rev_err: number
  readonly brick2_verts: number
  readonly brick2_edges: number
  readonly brick2_plaquettes: number
  readonly brick2_full_dim: number
  readonly brick2_states_checked: number
  readonly brick2_unitarity_err: number
  readonly brick2_all12_gauss_comm_err: number
  readonly brick2_disjoint_pleft_pright_comm_err: number
  readonly brick2_outside_cone_e8_e10_err: number
  readonly brick2_outside_cone_all_pright_err: number
  readonly brick2_inside_cone_e8_e9_l2_comm: number
  readonly brick2_inside_cone_e8_e9_max_comm: number
  readonly brick2_inside_cone_pi2_e8_e9_l2_comm: number
  readonly brick2_exhaustive_sample_lightcone_err: number | null
  readonly q8_cube_tree_dim: number
  readonly q8_cube_nonabelian_comm_frob_sq: number
  readonly q8_cube_bianchi_6face_err: number
  readonly q8_cube_exhaustive_32768_bianchi_err: number | null
  readonly q8_cube_bianchi_misordered_err: number
  readonly q8_cube_bianchi_broken5_err: number
  readonly q8_cube_all8_local_gauge_trace_err: number
  readonly q8_cube_unitarity_err: number
  readonly q8_cube_residual_gauge_comm_err: number
  readonly q8_cube_entanglement_xy_vs_yzzx_bits_coupled: number
  readonly q8_cube_entanglement_xy_vs_yzzx_bits_beta0: number
}

interface Dimer3DCheckJson {
  readonly g_sq: number
  readonly e0_pi2_0_0: number
  readonly delta_3d_bind_energy: number
  readonly excitation_gap_exact: number
  readonly j_eff_schur: number
  readonly j_eff_exact_3d: number
  readonly p_bound_pi2_0_0: number
  readonly p_bound_lower_c2_delta2: number
}

interface Unrestricted3DBindJson {
  readonly g_sq: number
  readonly t_eval: number
  readonly p_bound_r_le1: number
  readonly p_contact_r0: number
  readonly p_dissoc_r_ge2: number
  readonly norm_err: number
}

interface Open3DBeamJson {
  readonly label: string
  readonly g_sq: number
  readonly delta_spin: number
  readonly sigma_y0: number
  readonly sigma_z0: number
  readonly sigma_y_init: number
  readonly sigma_z_init: number
  readonly kx: number
  readonly fresnel_y: number
  readonly fresnel_z: number
  readonly t_pred: number
  readonly eta_open3d: number
  readonly mirror_sym_err: number
  readonly v_dyn: number
  readonly s_chsh_zx: number
  readonly s_chsh_xy: number
  readonly j_eberhard_r025: number
  readonly j_eberhard_r005: number
  readonly p22_eberhard_r025: number
  readonly rho_trace_err: number
  readonly rho_herm_err: number
  readonly rho_min_eig: number
  readonly no_signaling_err: number
  readonly edge_leakage_4walls: number
  readonly edge_leakage_y: number
  readonly edge_leakage_z: number
  readonly sigma_y_measured: number
  readonly sigma_z_measured: number
  readonly sigma_y_fresnel_pred: number
  readonly sigma_z_fresnel_pred: number
  readonly p_contact_r0: number
  readonly norm_err: number
  readonly reversal_err: number
}

interface Open3DSingleQuarkJson {
  readonly g_sq: number
  readonly t_eval: number
  readonly eta_dst: number
  readonly prob_src: number
  readonly s_chsh_zx: number
  readonly j_eberhard_r025: number
  readonly norm_err: number
}

interface Part2Json {
  readonly open3d_lx: number
  readonly open3d_ly: number
  readonly open3d_lz: number
  readonly open3d_dim: number
  readonly open3d_herm_err: number
  readonly open3d_initial_dst_prob: number
  readonly unrestricted_3d_side: number
  readonly unrestricted_3d_dim: number
  readonly dimer_3d_checks: readonly Dimer3DCheckJson[]
  readonly unrestricted_3d_binding_checks: readonly Unrestricted3DBindJson[]
  readonly open3d_collimated_sweep: readonly Open3DBeamJson[]
  readonly open3d_negative_controls: readonly Open3DBeamJson[]
  readonly open3d_single_quark_controls: readonly Open3DSingleQuarkJson[]
}

interface RustArtifact {
  readonly mode: 'full' | 'smoke'
  readonly wall_ms: number
  readonly part1_local_3d_cubic_plaquette_qca: Part1Json
  readonly part2_open_space_3d_collimated_meson_bell: Part2Json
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
// COMPLEX ARITHMETIC & SMALL DENSE HERMITIAN LINEAR ALGEBRA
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

function frobSqDiffC(a: readonly Cpx[], b: readonly Cpx[]): number {
  let s = 0
  for (let i = 0; i < a.length; i++) {
    s += cNormSq(cSub(a[i]!, b[i]!))
  }
  return s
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
function nbPow(a: NinthBig, n: number): NinthBig {
  let acc = NB_ONE
  for (let i = 0; i < n; i++) acc = nbMul(acc, a)
  return acc
}

const NL_ZERO: NinthLocBig = { num: NB_ZERO, e2: 0, e3: 0 }
const NL_ONE: NinthLocBig = { num: NB_ONE, e2: 0, e3: 0 }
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
// PARTIAL-TRACE 9x9 BIPARTITE DENSITY MATRIX & COMPLEX-TRACE BELL OBSERVABLES
// =================================================================================================

const ID3_C: readonly Cpx[] = [C1, C0, C0, C0, C1, C0, C0, C0, C1]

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

function partialTraceRho9Ts(eta: number, vCoh: number, r: number): Cpx[] {
  const w0 = 1 / (1 + r * r)
  const w1 = (r * r) / (1 + r * r)
  const w01 = -r / (1 + r * r)
  const m = new Array<Cpx>(81).fill(C0)
  m[0 * 9 + 0] = cNew((1 - eta) * (1 - eta), 0)
  m[1 * 9 + 1] = cNew((1 - eta) * eta * w1, 0)
  m[2 * 9 + 2] = cNew((1 - eta) * eta * w0, 0)
  m[3 * 9 + 3] = cNew(eta * (1 - eta) * w0, 0)
  m[6 * 9 + 6] = cNew(eta * (1 - eta) * w1, 0)
  m[5 * 9 + 5] = cNew(eta * eta * w0, 0)
  m[7 * 9 + 7] = cNew(eta * eta * w1, 0)
  const off = cNew(w01 * eta * eta * vCoh, 0)
  m[5 * 9 + 7] = off
  m[7 * 9 + 5] = cConj(off)
  return m
}

function expVal9Ts(rho: readonly Cpx[], a: readonly Cpx[], b: readonly Cpx[]): number {
  const op = kronC(a, 3, b, 3)
  const tr = traceC(matMulC(op, rho, 9), 9)
  assert(Math.abs(tr.im) < 1e-13, `Non-zero imaginary expectation value: ${tr.im}`)
  return tr.re
}

function evalBellFromEtaV(eta: number, vCoh: number): {
  readonly sZx: number
  readonly sXy: number
  readonly j025: number
  readonly j005: number
  readonly p22025: number
  readonly noSigErr: number
} {
  const rhoS = partialTraceRho9Ts(eta, vCoh, 1.0)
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

  const noSigErr = Math.max(
    Math.abs(expVal9Ts(rhoS, az0, ID3_C) - (1 - eta)),
    Math.abs(expVal9Ts(rhoS, az1, ID3_C) - (1 - eta)),
    Math.abs(expVal9Ts(rhoS, ax0, ID3_C) - (1 - eta)),
    Math.abs(expVal9Ts(rhoS, ID3_C, bz0) - (1 - eta)),
  )

  const evalEb = (rVal: number): { j: number; p22: number } => {
    const rhoE = partialTraceRho9Ts(eta, vCoh, rVal)
    const u = Math.sqrt(rVal)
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
  const e025 = evalEb(0.25)
  const e005 = evalEb(0.05)
  return { sZx, sXy, j025: e025.j, j005: e005.j, p22025: e025.p22, noSigErr }
}

// =================================================================================================
// GATE G3D-G1: GENUINE 3D CUBIC LOCAL WEIGHT-4 PLAQUETTE QCA (GF(3), Q_8, Z[zeta_9][1/6], BRICK)
// =================================================================================================

const CUBE1_EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 3],
  [2, 3],
  [0, 2],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
  [4, 5],
  [5, 7],
  [6, 7],
  [4, 6],
]

const CUBE1_FACES: readonly (readonly (readonly [number, number])[])[] = [
  [
    [3, 1],
    [2, 1],
    [1, -1],
    [0, -1],
  ],
  [
    [1, 1],
    [7, 1],
    [9, -1],
    [5, -1],
  ],
  [
    [0, 1],
    [5, 1],
    [8, -1],
    [4, -1],
  ],
  [
    [8, 1],
    [9, 1],
    [10, -1],
    [11, -1],
  ],
  [
    [4, 1],
    [11, 1],
    [6, -1],
    [3, -1],
  ],
  [
    [6, 1],
    [10, 1],
    [7, -1],
    [2, -1],
  ],
]

const CUBE1_SHIFT_DELTAS: readonly (readonly [number, number])[][] = CUBE1_FACES.map((face) =>
  face.map(([e, s]) => [e, s === 1 ? 1 : 2] as const),
)

function cube1GaussVertex(s: readonly number[], v: number): number {
  let acc = 0
  for (let e = 0; e < 12; e++) {
    const [u, w] = CUBE1_EDGES[e]!
    if (u === v) acc += s[e]!
    if (w === v) acc -= s[e]!
  }
  return ((acc % 3) + 3) % 3
}

function cube1ShiftState(s: readonly number[], f: number, dir: 1 | 2): number[] {
  const out = s.slice()
  for (const [e, d] of CUBE1_SHIFT_DELTAS[f]!) {
    const step = dir === 1 ? d : (3 - d) % 3
    out[e] = (out[e]! + step) % 3
  }
  return out
}

function q8MatTs(g: number): Cpx[] {
  const iC = cNew(0, 1)
  const mI = cNew(0, -1)
  const m1 = cNew(-1, 0)
  switch (g) {
    case 0:
      return [C1, C0, C0, C1]
    case 1:
      return [m1, C0, C0, m1]
    case 2:
      return [iC, C0, C0, mI]
    case 3:
      return [mI, C0, C0, iC]
    case 4:
      return [C0, C1, m1, C0]
    case 5:
      return [C0, m1, C1, C0]
    case 6:
      return [C0, iC, iC, C0]
    default:
      return [C0, mI, mI, C0]
  }
}

function q8CubeFaceMatTs(links: readonly (readonly Cpx[])[], f: number): Cpx[] {
  let acc: Cpx[] = [C1, C0, C0, C1]
  for (const [e, s] of CUBE1_FACES[f]!) {
    const m = s === 1 ? links[e]! : matDagC(links[e]!, 2)
    acc = matMulC(acc, m, 2)
  }
  return acc
}

function q8CubeBasedFaceMatTs(links: readonly (readonly Cpx[])[], f: number): Cpx[] {
  const raw = q8CubeFaceMatTs(links, f)
  if (f === 0 || f === 2 || f === 4) return raw
  const pathEdge = f === 1 ? 0 : f === 3 ? 4 : 3
  const p = links[pathEdge]!
  return matMulC(matMulC(p, raw, 2), matDagC(p, 2), 2)
}

function gate1Local3dCubicPlaqQca(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_local_3d_cubic_plaquette_qca

  // 1. Verify exact 3D cube Q_3 incidence, 6-face Bianchi (Z and ZMod 3), and disjoint opposite faces
  assert(
    p1.cube1_verts === 8 &&
      p1.cube1_edges === 12 &&
      p1.cube1_plaquettes === 6 &&
      p1.cube1_full_dim === 531441 &&
      p1.cube1_physical_gauss_dim === 243,
    '3D unit cube dimensions mismatch',
  )
  const edgeSignedCount = new Int32Array(12)
  const faceEdgeSets = CUBE1_FACES.map((face) => new Set(face.map(([e]) => e)))
  for (const face of CUBE1_FACES) {
    assert(face.length === 4, 'Every 3D cube plaquette must be strictly weight-4')
    for (const [e, s] of face) {
      edgeSignedCount[e] = edgeSignedCount[e]! + s
    }
  }
  for (let e = 0; e < 12; e++) {
    assert(edgeSignedCount[e] === 0, `Edge ${e} failed 6-face Bianchi signed cancellation`)
  }
  for (const [fa, fb] of [
    [0, 3],
    [4, 1],
    [2, 5],
  ] as const) {
    for (const e of faceEdgeSets[fa]!) {
      assert(!faceEdgeSets[fb]!.has(e), `Opposite faces ${fa} and ${fb} must be edge-disjoint`)
    }
  }
  // Open-5-face defect on e2 = 1
  let open5Z = 0
  for (let f = 0; f < 5; f++) {
    for (const [e, s] of CUBE1_FACES[f]!) {
      if (e === 2) open5Z += s
    }
  }
  assert(
    open5Z === 1 &&
      p1.cube1_bianchi_6face_int_err === 0 &&
      p1.cube1_bianchi_6face_mod3_err === 0 &&
      p1.cube1_bianchi_open5_defect_int === 1 &&
      p1.cube1_bianchi_open5_defect_mod3 === 1,
    '3D 6-face Bianchi vs open-5-face defect check failed',
  )

  // 2. Independent TS 243-state GF(3) physical 3D cube brickwork QCA + xy vs yz+zx entanglement
  // Exact 5-face loop basis: A = (n_f0, n_f3) in xy (dim 9), B = (n_f4, n_f1, n_f2) in yz+zx (dim 27)
  const treeStates: number[][] = []
  const stateKeyToPhys = new Map<string, number>()
  const elecCount = new Float64Array(243)
  for (let n0 = 0; n0 < 3; n0++) {
    for (let n3 = 0; n3 < 3; n3++) {
      for (let n4 = 0; n4 < 3; n4++) {
        for (let n1 = 0; n1 < 3; n1++) {
          for (let n2 = 0; n2 < 3; n2++) {
            let st = new Array<number>(12).fill(0)
            for (let k = 0; k < n0; k++) st = cube1ShiftState(st, 0, 1)
            for (let k = 0; k < n3; k++) st = cube1ShiftState(st, 3, 1)
            for (let k = 0; k < n4; k++) st = cube1ShiftState(st, 4, 1)
            for (let k = 0; k < n1; k++) st = cube1ShiftState(st, 1, 1)
            for (let k = 0; k < n2; k++) st = cube1ShiftState(st, 2, 1)
            for (let v = 0; v < 8; v++) {
              assert(cube1GaussVertex(st, v) === 0, `Physical basis state violated Gauss at v=${v}`)
            }
            const idx = treeStates.length
            const key = st.join(',')
            assert(!stateKeyToPhys.has(key), 'Duplicate physical basis state')
            stateKeyToPhys.set(key, idx)
            treeStates.push(st)
            let ec = 0
            for (let e = 0; e < 12; e++) if (st[e]! !== 0) ec += 1
            elecCount[idx] = ec
          }
        }
      }
    }
  }
  assert(treeStates.length === 243, 'Expected 243 physical Gauss-zero states')
  const shiftIdx: number[][] = Array.from({ length: 6 }, () => new Array<number>(243))
  const shiftInvIdx: number[][] = Array.from({ length: 6 }, () => new Array<number>(243))
  for (let f = 0; f < 6; f++) {
    for (let idx = 0; idx < 243; idx++) {
      const sFwd = stateKeyToPhys.get(cube1ShiftState(treeStates[idx]!, f, 1).join(','))
      const sInv = stateKeyToPhys.get(cube1ShiftState(treeStates[idx]!, f, 2).join(','))
      assert(sFwd !== undefined && sInv !== undefined, `Plaquette shift escaped physical sector`)
      shiftIdx[f]![idx] = sFwd
      shiftInvIdx[f]![idx] = sInv
    }
  }
  const applyCube1Brick = (psi: readonly Cpx[], gSq: number, beta: number): Cpx[] => {
    let cur = psi.map((z, idx) => cMul(z, cExpI(-0.5 * gSq * elecCount[idx]!)))
    const p0 = cExpI(-2 * beta)
    const p1c = cExpI(beta)
    const a = cScale(cAdd(p0, cScale(p1c, 2)), 1 / 3)
    const b = cScale(cSub(p0, p1c), 1 / 3)
    for (const f of [0, 3, 4, 1, 2, 5]) {
      const next = new Array<Cpx>(243)
      for (let idx = 0; idx < 243; idx++) {
        next[idx] = cAdd(
          cMul(a, cur[idx]!),
          cMul(b, cAdd(cur[shiftIdx[f]![idx]!]!, cur[shiftInvIdx[f]![idx]!]!)),
        )
      }
      cur = next
    }
    return cur
  }
  const initVac = new Array<Cpx>(243).fill(C0)
  initVac[0] = C1
  const psiCoupled = applyCube1Brick(applyCube1Brick(initVac, 1.4, 0.65), 1.4, 0.65)
  const psiBeta0 = applyCube1Brick(applyCube1Brick(initVac, 1.4, 0.0), 1.4, 0.0)
  const entXyVsYzzx = (psi: readonly Cpx[]): number => {
    // Row = 3*n0 + n3 (xy, dim 9), Col = 9*n4 + 3*n1 + n2 (yz+zx, dim 27), idx = row * 27 + col
    const rho = new Array<Cpx>(81).fill(C0)
    for (let r1 = 0; r1 < 9; r1++) {
      for (let r2 = 0; r2 < 9; r2++) {
        let acc = C0
        for (let c = 0; c < 27; c++) {
          acc = cAdd(acc, cMul(psi[r1 * 27 + c]!, cConj(psi[r2 * 27 + c]!)))
        }
        rho[r1 * 9 + r2] = acc
      }
    }
    const { evals } = hermitianEighSmall(rho, 9)
    let s = 0
    for (const ev of evals) {
      if (ev > 1e-14) s -= ev * Math.log2(ev)
    }
    return s
  }
  const tsEntCoupled = entXyVsYzzx(psiCoupled)
  const tsEntBeta0 = entXyVsYzzx(psiBeta0)
  assert(
    Math.abs(tsEntCoupled - p1.cube1_entanglement_xy_vs_yzzx_bits_coupled) < 1e-11 &&
      tsEntCoupled > 0.1 &&
      tsEntBeta0 < 1e-13 &&
      p1.cube1_entanglement_xy_vs_yzzx_bits_beta0 < 1e-13,
    `3D GF(3) xy vs yz+zx entanglement mismatch: ts=${tsEntCoupled} rust=${p1.cube1_entanglement_xy_vs_yzzx_bits_coupled}`,
  )
  assert(
    p1.cube1_unitarity_err < 1e-13 &&
      p1.cube1_all8_gauss_comm_err < 1e-14 &&
      p1.cube1_disjoint_plane_plaq_comm_err < 1e-14,
    '3D GF(3) cube unitarity/Gauss/disjoint commutation failed',
  )

  // 3. Independent TS BigInt Z[zeta_9][1/6] non-Eisenstein star-ring & 6+6 beat 3D reversal
  const z9Pow5 = nbPow(NB_ZETA9, 5)
  const z9Pow4 = nbPow(NB_ZETA9, 4)
  assert(
    nbEq(nbConj(z9Pow5), z9Pow4) &&
      nbIsZero(nbAdd(nbAdd(nbPow(NB_ZETA9, 6), nbPow(NB_ZETA9, 3)), NB_ONE)),
    'Exact BigInt Z[zeta_9] star-ring identity failed',
  )
  const nonEis: NinthBig = [1n, 1n, -1n, 0n, 0n, 1n]
  assert(
    p1.zeta9_star_ring_exact &&
      JSON.stringify(p1.cyc_init_amp_non_eisenstein) === JSON.stringify([1, 1, -1, 0, 0, 1]),
    'Non-Eisenstein initial amplitude check failed',
  )
  const cycNormSq = (st: readonly NinthLocBig[]): NinthLocBig => {
    let acc = NL_ZERO
    for (const v of st) {
      if (!nbIsZero(v.num)) acc = nlAdd(acc, nlMul(nlConj(v), v))
    }
    return acc
  }
  const applyCycPlaq = (st: readonly NinthLocBig[], f: number, inv: boolean): NinthLocBig[] => {
    const a = inv ? nlConj(NL_PLAQ_DIAG) : NL_PLAQ_DIAG
    const b = inv ? nlConj(NL_PLAQ_OFF) : NL_PLAQ_OFF
    const out = new Array<NinthLocBig>(243)
    for (let idx = 0; idx < 243; idx++) {
      const s0 = st[idx]!
      const s1 = st[shiftIdx[f]![idx]!]!
      const s2 = st[shiftInvIdx[f]![idx]!]!
      if (nbIsZero(s0.num) && nbIsZero(s1.num) && nbIsZero(s2.num)) {
        out[idx] = NL_ZERO
      } else {
        out[idx] = nlAdd(nlAdd(nlMul(a, s0), nlMul(b, s1)), nlMul(b, s2))
      }
    }
    return out
  }
  const initCyc = new Array<NinthLocBig>(243).fill(NL_ZERO)
  initCyc[0] = { num: nonEis, e2: 0, e3: 0 }
  initCyc[shiftIdx[0]![0]!] = { num: [0n, 0n, 1n, 0n, -1n, 0n], e2: 0, e3: 0 }
  const norm0 = cycNormSq(initCyc)
  let cycCur = initCyc.slice()
  const cycBeats = 6
  for (let b = 0; b < cycBeats; b++) {
    cycCur = cycCur.map((z, idx) =>
      nbIsZero(z.num) ? NL_ZERO : nlMul(nlOmegaPow(elecCount[idx]!), z),
    )
    for (const f of [0, 3, 4, 1, 2, 5]) cycCur = applyCycPlaq(cycCur, f, false)
    assert(nlEq(cycNormSq(cycCur), norm0), `BigInt Z[zeta_9][1/6] norm drifted at beat ${b + 1}`)
  }
  for (let b = 0; b < cycBeats; b++) {
    for (const f of [5, 2, 1, 4, 3, 0]) cycCur = applyCycPlaq(cycCur, f, true)
    cycCur = cycCur.map((z, idx) =>
      nbIsZero(z.num) ? NL_ZERO : nlMul(nlOmegaPow(-elecCount[idx]!), z),
    )
  }
  for (let idx = 0; idx < 243; idx++) {
    assert(nlEq(cycCur[idx]!, initCyc[idx]!), `BigInt Z[zeta_9][1/6] 6+6 reversal mismatch at ${idx}`)
  }
  const expectedCycBeats = art.mode === 'smoke' ? 3 : 6
  assert(
    p1.cube1_cyc_beats_tested === expectedCycBeats &&
      p1.cube1_cyc_norm_preserved_exact &&
      p1.cube1_cyc_reversal_exact_zero &&
      p1.cube1_cyc_all8_gauss_preserved_exact &&
      p1.cube1_cyc_max_float_rev_err < 1e-13,
    'Rust BigInt Z[zeta_9][1/6] 6+6 beat reversal fields failed',
  )

  // 4. Verify 3D 2-cube brick (3x2x2: 12 verts, 20 edges, 11 plaquettes) spatial light cone
  assert(
    p1.brick2_verts === 12 &&
      p1.brick2_edges === 20 &&
      p1.brick2_plaquettes === 11 &&
      p1.brick2_full_dim === 3486784401 &&
      p1.brick2_unitarity_err < 1e-13 &&
      p1.brick2_all12_gauss_comm_err < 1e-14 &&
      p1.brick2_disjoint_pleft_pright_comm_err < 1e-14 &&
      p1.brick2_outside_cone_e8_e10_err < 1e-14 &&
      p1.brick2_outside_cone_all_pright_err < 1e-14 &&
      p1.brick2_inside_cone_e8_e9_l2_comm > 0.5 &&
      p1.brick2_inside_cone_e8_e9_max_comm > 0.5 &&
      p1.brick2_inside_cone_pi2_e8_e9_l2_comm > 0.5,
    '3D 2-cube brick spatial light cone verification failed',
  )
  // Cross-check exact analytical inside-cone entry |(U_brick(0, pi/2)^dag E_8 U_brick(0, pi/2))_{s0, t0}| = 2/9
  // and full 9-state orbit L2 commutator norm at g_sq = 0, beta = pi/2
  const aPi2 = cNew(-1 / 3, 2 / 3)
  const bPi2 = cNew(-1 / 3, -1 / 3)
  const m1Diag = [
    cAdd(cScale(cMul(cConj(aPi2), aPi2), 0), cScale(cMul(cConj(bPi2), bPi2), 3)),
    cAdd(cScale(cMul(cConj(aPi2), aPi2), 2), cScale(cMul(cConj(bPi2), bPi2), 1)),
    cAdd(cScale(cMul(cConj(aPi2), aPi2), 1), cScale(cMul(cConj(bPi2), bPi2), 2)),
  ]
  const m2Entry = cAdd(
    cAdd(cMul(cMul(cConj(aPi2), bPi2), m1Diag[0]!), cMul(cMul(cConj(bPi2), aPi2), m1Diag[1]!)),
    cMul(cMul(cConj(bPi2), bPi2), m1Diag[2]!),
  )
  assert(
    Math.abs(m2Entry.re) < 1e-14 && Math.abs(m2Entry.im - -2 / 9) < 1e-14,
    `Exact brick2 inside-cone (s0, t0) witness mismatch: (${m2Entry.re}, ${m2Entry.im})`,
  )

  // 5. Independent TS non-Abelian Q_8 < SU(2) 3D cube 6-face Bianchi, misorder & broken-5 controls
  const q8i = q8MatTs(2)
  const q8j = q8MatTs(4)
  const commFrobSq = frobSqDiffC(matMulC(q8i, q8j, 2), matMulC(q8j, q8i, 2))
  assert(
    Math.abs(commFrobSq - 8.0) < 1e-14 && Math.abs(p1.q8_cube_nonabelian_comm_frob_sq - 8.0) < 1e-14,
    `Q_8 commutator Frobenius squared mismatch: ${commFrobSq}`,
  )
  const id2: Cpx[] = [C1, C0, C0, C1]
  const negId2: Cpx[] = [cNew(-1, 0), C0, C0, cNew(-1, 0)]
  const misLinks = Array.from({ length: 12 }, (_, e) =>
    q8MatTs(e === 7 ? 2 : e === 8 ? 4 : e === 10 ? 6 : 0),
  )
  const bFaces = [0, 1, 2, 3, 4, 5].map((f) => q8CubeBasedFaceMatTs(misLinks, f))
  let prodClosed = id2
  for (const bf of bFaces) prodClosed = matMulC(prodClosed, bf, 2)
  assert(maxDiffMatC(prodClosed, id2) < 1e-14, 'Q_8 6-face Bianchi closure failed on misLinks')
  const prodMis = [0, 2, 1, 3, 4, 5].reduce((acc, f) => matMulC(acc, bFaces[f]!, 2), id2)
  assert(
    maxDiffMatC(prodMis, negId2) < 1e-14 && Math.abs(maxDiffMatC(prodMis, id2) - 2.0) < 1e-14,
    'Q_8 mis-ordered control did not yield -I_2',
  )
  const brkLinks = Array.from({ length: 12 }, (_, e) => q8MatTs(e === 2 ? 1 : 0))
  const prodBrk = [0, 1, 2, 3, 4].reduce(
    (acc, f) => matMulC(acc, q8CubeBasedFaceMatTs(brkLinks, f), 2),
    id2,
  )
  assert(
    maxDiffMatC(prodBrk, negId2) < 1e-14 && Math.abs(maxDiffMatC(prodBrk, id2) - 2.0) < 1e-14,
    'Q_8 broken-5-face control did not yield -I_2',
  )
  assert(
    p1.q8_cube_tree_dim === 32768 &&
      p1.q8_cube_bianchi_6face_err < 1e-14 &&
      Math.abs(p1.q8_cube_bianchi_misordered_err - 2.0) < 1e-13 &&
      Math.abs(p1.q8_cube_bianchi_broken5_err - 2.0) < 1e-13 &&
      p1.q8_cube_all8_local_gauge_trace_err < 1e-14 &&
      p1.q8_cube_unitarity_err < 1e-13 &&
      p1.q8_cube_residual_gauge_comm_err < 1e-14 &&
      p1.q8_cube_entanglement_xy_vs_yzzx_bits_coupled > 0.1 &&
      p1.q8_cube_entanglement_xy_vs_yzzx_bits_beta0 < 1e-13,
    'Rust 32,768-dim Q_8 3D cube metrics failed',
  )

  // 6. Fail-closed smoke vs full null contract
  if (art.mode === 'smoke') {
    assert(
      p1.cube1_exhaustive_243_unitarity_err === null &&
        p1.brick2_exhaustive_sample_lightcone_err === null &&
        p1.q8_cube_exhaustive_32768_bianchi_err === null,
      'Smoke mode must emit null for full-only exhaustive fields',
    )
  } else {
    assert(
      p1.cube1_exhaustive_243_unitarity_err !== null &&
        p1.cube1_exhaustive_243_unitarity_err < 1e-13 &&
        p1.brick2_exhaustive_sample_lightcone_err !== null &&
        p1.brick2_exhaustive_sample_lightcone_err < 1e-14 &&
        p1.q8_cube_exhaustive_32768_bianchi_err !== null &&
        p1.q8_cube_exhaustive_32768_bianchi_err < 1e-14,
      'Full mode must emit verified finite values for all exhaustive fields',
    )
  }

  recordGate(
    'G3D-G1',
    'Tier B',
    '3D Cubic Local Weight-4 Plaquette QCA (GF(3) 243/531,441, Q_8 32,768, Z[zeta_9][1/6], 3x2x2 Light Cone)',
    true,
    `Q_3 Bianchi=0 vs open5=1, GF(3) xy|yzzx=${tsEntCoupled.toFixed(4)} bits (beta0=0), BigInt 6+6 rev=0, brick2 out=0 vs in=${p1.brick2_inside_cone_e8_e9_l2_comm.toFixed(4)} (pi/2 entry=-2i/9), Q_8 32,768 Bianchi=0 vs mis/brk=2.0 & ent=${p1.q8_cube_entanglement_xy_vs_yzzx_bits_coupled.toFixed(4)} bits`,
    t0,
  )
}

// =================================================================================================
// GATE G3D-G2: WALL-FREE OPEN-SPACE 3D COLLIMATED MESON BELL TRANSPORT & 4 NEGATIVE CONTROLS
// =================================================================================================

function gate2OpenSpace3dCollimatedBell(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_open_space_3d_collimated_meson_bell
  const J = 1.0

  // 1. Exact 7x7 3D relative-coordinate meson Hamiltonian check at K = (pi/2, 0, 0)
  const minDimerRows = art.mode === 'smoke' ? 3 : 4
  assert(p2.dimer_3d_checks.length >= minDimerRows, 'Missing 7-state 3D dimer dispersion checks')
  let maxDimerDiff = 0
  for (const row of p2.dimer_3d_checks) {
    const delta = 0.5 * row.g_sq
    const cx = Math.SQRT2 * J
    const cy = 2.0 * J
    const cz = 2.0 * J
    const h7 = new Array<Cpx>(49).fill(C0)
    const couplings = [cx, cx, cy, cy, cz, cz]
    for (let k = 0; k < 6; k++) {
      h7[0 * 7 + (k + 1)] = cNew(-couplings[k]!, 0)
      h7[(k + 1) * 7 + 0] = cNew(-couplings[k]!, 0)
      h7[(k + 1) * 7 + (k + 1)] = cNew(delta, 0)
    }
    const { evals, evecs } = hermitianEighSmall(h7, 7)
    const e0Num = evals[0]!
    const pBoundNum = cNormSq(evecs[0 * 7 + 0]!)
    const c2 = 20 * J * J
    const disc = Math.sqrt(delta * delta + 4 * c2)
    const e0Exact = 0.5 * (delta - disc)
    const jEffExact = (2 * J * J) / disc
    const jEffSchur = row.g_sq > 0 ? (4 * J * J) / row.g_sq : 0
    const pLower = row.g_sq > 0 ? 1 - c2 / (delta * delta) : 0.5
    maxDimerDiff = Math.max(
      maxDimerDiff,
      Math.abs(e0Num - row.e0_pi2_0_0),
      Math.abs(e0Exact - row.e0_pi2_0_0),
      Math.abs(-e0Exact - row.delta_3d_bind_energy),
      Math.abs(delta - e0Exact - row.excitation_gap_exact),
      Math.abs(jEffSchur - row.j_eff_schur),
      Math.abs(jEffExact - row.j_eff_exact_3d),
      Math.abs(pBoundNum - row.p_bound_pi2_0_0),
      Math.abs(pLower - row.p_bound_lower_c2_delta2),
    )
    if (row.g_sq > 0) {
      assert(
        row.p_bound_lower_c2_delta2 < row.p_bound_pi2_0_0 && row.p_bound_pi2_0_0 < 1,
        `7-state 3D bound fraction inequality violated at g^2=${row.g_sq}`,
      )
    } else {
      assert(Math.abs(row.p_bound_pi2_0_0 - 0.5) < 1e-13, 'Unconfined g^2=0 must have P_bound=0.5')
    }
  }
  assert(maxDimerDiff < 1e-12, `7x7 3D meson dispersion mismatch: ${maxDimerDiff}`)

  // 2. Unrestricted 3D 5x5x5 (15,625-dim) 2-body binding vs dissociation validation
  const minUnrRows = art.mode === 'smoke' ? 2 : 3
  assert(
    p2.unrestricted_3d_side === 5 &&
      p2.unrestricted_3d_dim === 15625 &&
      p2.unrestricted_3d_binding_checks.length >= minUnrRows,
    'Unrestricted 3D 5x5x5 binding checks missing',
  )
  const unr0 = p2.unrestricted_3d_binding_checks.find((r) => r.g_sq === 0)
  const unr25 = p2.unrestricted_3d_binding_checks.find((r) => r.g_sq === 25)
  const unr40 = p2.unrestricted_3d_binding_checks.find((r) => r.g_sq === 40)
  assert(unr0 !== undefined && unr25 !== undefined, 'Missing g^2=0/25 unrestricted rows')
  assert(
    unr0.p_bound_r_le1 < 0.2 &&
      unr0.p_dissoc_r_ge2 > 0.8 &&
      unr25.p_bound_r_le1 > 0.9 &&
      unr0.norm_err < 1e-12 &&
      unr25.norm_err < 1e-12,
    'Unrestricted 3D 5x5x5 binding/dissociation thresholds failed',
  )
  if (art.mode === 'full') {
    assert(
      unr40 !== undefined && unr40.p_bound_r_le1 > 0.9 && unr40.norm_err < 1e-12,
      'Unrestricted 3D 5x5x5 g^2=40 binding check failed',
    )
  }

  // 3. Wall-free open-space 3D collimated sweep & 9x9 complex-trace cross-check
  assert(
    p2.open3d_lx === 13 &&
      p2.open3d_ly === 15 &&
      p2.open3d_lz === 15 &&
      p2.open3d_dim === 20475 &&
      p2.open3d_herm_err < 1e-14 &&
      p2.open3d_initial_dst_prob === 0,
    'Open3DMeson7 lattice geometry or Hermiticity failed',
  )
  const allBeams = [...p2.open3d_collimated_sweep, ...p2.open3d_negative_controls]
  let maxBellTraceDiff = 0
  let maxDephTraceDiff = 0
  let maxFresnelDiff = 0
  for (const row of allBeams) {
    const vCoh = row.v_dyn * row.v_dyn
    const bell = evalBellFromEtaV(row.eta_open3d, vCoh)
    const rowDiff = Math.max(
      Math.abs(bell.sZx - row.s_chsh_zx),
      Math.abs(bell.sXy - row.s_chsh_xy),
      Math.abs(bell.j025 - row.j_eberhard_r025),
      Math.abs(bell.j005 - row.j_eberhard_r005),
      Math.abs(bell.p22025 - row.p22_eberhard_r025),
    )
    if (row.delta_spin === 0) {
      maxBellTraceDiff = Math.max(maxBellTraceDiff, rowDiff)
    } else {
      // Dephased rows evolve g_up = g_sq + delta_spin and g_dn = g_sq - delta_spin separately,
      // yielding genuine O((p_up - p_dn)^2) asymmetry around symmetric (eta_avg, v_dyn^2)
      maxDephTraceDiff = Math.max(maxDephTraceDiff, rowDiff)
    }
    const jEff = (2 * J * J) / Math.sqrt(0.25 * row.g_sq * row.g_sq + 80 * J * J)
    const dx = 6.0
    const tPredExpected = dx / (2 * jEff)
    const fYExp = (row.sigma_y0 * row.sigma_y0) / (jEff * tPredExpected)
    const fZExp = (row.sigma_z0 * row.sigma_z0) / (jEff * tPredExpected)
    const sigYPredExp = Math.sqrt(row.sigma_y0 * row.sigma_y0 + Math.pow((jEff * tPredExpected) / row.sigma_y0, 2))
    const sigZPredExp = Math.sqrt(row.sigma_z0 * row.sigma_z0 + Math.pow((jEff * tPredExpected) / row.sigma_z0, 2))
    maxFresnelDiff = Math.max(
      maxFresnelDiff,
      Math.abs(row.fresnel_y - fYExp),
      Math.abs(row.fresnel_z - fZExp),
      Math.abs(row.sigma_y_fresnel_pred - sigYPredExp),
      Math.abs(row.sigma_z_fresnel_pred - sigZPredExp),
    )
    if (row.kx > 0) {
      maxFresnelDiff = Math.max(maxFresnelDiff, Math.abs(row.t_pred - tPredExpected))
    }
    assert(
      row.norm_err < 1e-12 &&
        row.mirror_sym_err < 1e-14 &&
        row.rho_trace_err < 1e-14 &&
        row.rho_herm_err < 1e-14 &&
        row.rho_min_eig >= -1e-14 &&
        row.no_signaling_err < 1e-14 &&
        bell.noSigErr < 1e-14,
      `Physical density-matrix / norm / no-signaling check failed on ${row.label}`,
    )
    if (art.mode === 'full') {
      assert(row.reversal_err < 1e-13, `Reversal error too large on ${row.label}: ${row.reversal_err}`)
    }
  }
  assert(maxBellTraceDiff < 1e-12, `9x9 complex-trace CHSH/Eberhard mismatch (delta_spin=0): ${maxBellTraceDiff}`)
  assert(maxDephTraceDiff < 0.02, `9x9 complex-trace dephased CHSH/Eberhard mismatch: ${maxDephTraceDiff}`)
  assert(maxFresnelDiff < 1e-12, `Analytic 3D Fresnel formula mismatch vs Rust: ${maxFresnelDiff}`)

  const c25 = p2.open3d_collimated_sweep.find((r) => r.label === 'collimated_g25_d0')
  const c40 = p2.open3d_collimated_sweep.find((r) => r.label === 'collimated_g40_d0')
  const cDeph = p2.open3d_collimated_sweep.find((r) => r.label === 'collimated_g40_dephase_d6')
  assert(c25 !== undefined && c40 !== undefined && cDeph !== undefined, 'Missing required collimated sweep rows')

  for (const row of [c25, c40]) {
    assert(
      Math.abs(row.sigma_y_init - row.sigma_y0) < 0.05 &&
        Math.abs(row.sigma_z_init - row.sigma_z0) < 0.05 &&
        row.fresnel_y >= 1.0 &&
        row.fresnel_z >= 1.0 &&
        row.sigma_y_measured <= Math.SQRT2 * row.sigma_y0 &&
        row.sigma_z_measured <= Math.SQRT2 * row.sigma_z0 &&
        row.edge_leakage_4walls < 0.02 &&
        row.eta_open3d > 0.85 &&
        row.v_dyn > 0.999999 &&
        row.s_chsh_zx > 2.15 &&
        row.s_chsh_xy > 2.15 &&
        row.j_eberhard_r025 > 0.01 &&
        row.p22_eberhard_r025 < 1e-14,
      `Collimated 3D Bell clearance failed on ${row.label}`,
    )
  }

  // Control 1: Coupled 3D spin dephasing (g^2 = 40, delta_spin = 6.0)
  assert(
    cDeph.eta_open3d > 0.8 &&
      cDeph.v_dyn < 0.5 &&
      cDeph.s_chsh_zx < 2.0 &&
      cDeph.s_chsh_xy < 2.0 &&
      cDeph.j_eberhard_r025 < 0 &&
      cDeph.p22_eberhard_r025 > 0.01,
    'Coupled 3D spin-dephasing negative control failed',
  )

  // Control 2: Unconfined g^2 = 0 undressed band-split inside Open3DMeson7 (true j_eff = 2/sqrt(80))
  // paired with full unrestricted 5x5x5 2-particle spatial dissociation (p_dissoc_r_ge2 > 0.85) above
  const ctrlG0 = p2.open3d_negative_controls.find((r) => r.label === 'ctrl_unconfined_g0')
  assert(
    ctrlG0 !== undefined &&
      ctrlG0.eta_open3d < 0.55 &&
      ctrlG0.s_chsh_zx < 2.0 &&
      ctrlG0.s_chsh_xy < 2.0 &&
      ctrlG0.j_eberhard_r025 < 0 &&
      ctrlG0.j_eberhard_r005 < 0,
    'Unconfined 3D g^2=0 negative control failed',
  )

  // Control 3: 3D isotropic k = 0 spherical launch
  const ctrlIso = p2.open3d_negative_controls.find((r) => r.label === 'ctrl_isotropic_k0_g25')
  assert(
    ctrlIso !== undefined &&
      ctrlIso.eta_open3d <= 0.25 &&
      ctrlIso.s_chsh_zx < 2.0 &&
      ctrlIso.s_chsh_xy < 2.0 &&
      ctrlIso.j_eberhard_r025 < 0,
    '3D isotropic k=0 negative control failed',
  )

  // Narrow Fraunhofer control (in full mode)
  const ctrlFrah = p2.open3d_negative_controls.find((r) => r.label === 'ctrl_narrow_fraunhofer_g25')
  if (art.mode === 'full') {
    assert(
      ctrlFrah !== undefined &&
        ctrlFrah.fresnel_y < 0.5 &&
        ctrlFrah.fresnel_z < 0.5 &&
        ctrlFrah.sigma_y_measured > 2 * ctrlFrah.sigma_y0 &&
        ctrlFrah.eta_open3d < 2 / 3 &&
        ctrlFrah.s_chsh_zx < 2.0 &&
        ctrlFrah.j_eberhard_r025 < 0 &&
        ctrlFrah.j_eberhard_r005 < 0,
      '3D narrow Fraunhofer diffraction control failed',
    )
  }

  // Control 4: 3D single-quark own-time scan (free g^2=0 vs confined g^2=10, 25)
  const sq0 = p2.open3d_single_quark_controls.find((r) => r.g_sq === 0)
  const sq10 = p2.open3d_single_quark_controls.find((r) => r.g_sq === 10)
  const sq25 = p2.open3d_single_quark_controls.find((r) => r.g_sq === 25)
  assert(sq0 !== undefined && sq10 !== undefined, 'Missing single-quark control rows')
  assert(
    sq0.eta_dst > 0.85 &&
      sq0.s_chsh_zx > 2.15 &&
      sq0.j_eberhard_r025 > 0.01 &&
      sq10.prob_src > 0.9 &&
      sq10.eta_dst < 0.01 &&
      sq10.s_chsh_zx < 2.0 &&
      sq10.j_eberhard_r025 < 0 &&
      sq0.norm_err < 1e-13 &&
      sq10.norm_err < 1e-13,
    '3D single-quark free vs confined own-time control failed',
  )
  if (art.mode === 'full') {
    assert(
      sq25 !== undefined &&
        sq25.prob_src > 0.9 &&
        sq25.eta_dst < 0.01 &&
        sq25.s_chsh_zx < 2.0 &&
        sq25.j_eberhard_r025 < 0 &&
        sq25.norm_err < 1e-13,
      '3D single-quark confined g^2=25 control failed',
    )
  }

  const unrHi = unr40 ?? unr25
  recordGate(
    'G3D-G2',
    'Tier B',
    'Open-Space 3D Collimated Composite-Meson Bell Transport (13x15x15, 20,475-dim) & 4 Negative Controls',
    true,
    `7x7 diff=${maxDimerDiff.toExponential(1)}, 5x5x5 bound g0=${unr0.p_bound_r_le1.toFixed(4)} vs g${unrHi.g_sq}=${unrHi.p_bound_r_le1.toFixed(4)}, g25/g40 eta=${c25.eta_open3d.toFixed(4)}/${c40.eta_open3d.toFixed(4)} S=${c25.s_chsh_zx.toFixed(4)}/${c40.s_chsh_zx.toFixed(4)} J=${c25.j_eberhard_r025.toFixed(5)}/${c40.j_eberhard_r025.toFixed(5)} leak4=${c40.edge_leakage_4walls.toExponential(2)}, deph(V=${cDeph.v_dyn.toFixed(3)}) S_XY=${cDeph.s_chsh_xy.toFixed(3)}<2, 4/4 ctrls pass, 9x9 diff=${maxBellTraceDiff.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE G3D-G3: 9x9 COMPLEX-TRACE OPERATOR ALGEBRA, EPISTEMIC 3-TIER SCOPE & RESOURCE BUDGETS
// =================================================================================================

function gate3OperatorAlgebraEpistemicAndBudgets(art: RustArtifact): void {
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

  // 2. Complex equatorial observable Hermiticity & involutivity + exact 9x9 closed-form checks
  let maxOpErr = 0
  for (const phi of [0, Math.PI / 2, (3 * Math.PI) / 4, (5 * Math.PI) / 4]) {
    const m = obs3Xy(phi)
    maxOpErr = Math.max(
      maxOpErr,
      maxDiffMatC(matDagC(m, 3), m),
      maxDiffMatC(matMulC(m, m, 3), ID3_C),
    )
  }
  for (const eta of [1 / 6, 0.25, 0.5, 0.85, 0.92, 1.0]) {
    for (const vCoh of [0.0, 0.25, 0.3, 0.75, 1.0]) {
      const bell = evalBellFromEtaV(eta, vCoh)
      const sZxExact = Math.SQRT2 * (1 + vCoh) * eta * eta + 2 * (1 - eta) * (1 - eta)
      const sXyExact = 2 * Math.SQRT2 * vCoh * eta * eta + 2 * (1 - eta) * (1 - eta)
      const jExact = (rVal: number): number =>
        ((rVal * rVal * eta) / ((1 + rVal * rVal) * (1 + rVal))) *
        (eta * (3 + rVal) - 2 * (1 + rVal) - (2 * eta * (1 - vCoh)) / (1 + rVal))
      const p22Exact = (2 * 0.25 * 0.25 * eta * eta * (1 - vCoh)) / ((1 + 0.0625) * 1.25 * 1.25)
      maxOpErr = Math.max(
        maxOpErr,
        Math.abs(bell.sZx - sZxExact),
        Math.abs(bell.sXy - sXyExact),
        Math.abs(bell.j025 - jExact(0.25)),
        Math.abs(bell.j005 - jExact(0.05)),
        Math.abs(bell.p22025 - p22Exact),
        bell.noSigErr,
      )
      if (vCoh <= 0.3) {
        assert(bell.sZx < 2 && bell.sXy < 2 && bell.j025 < 0 && bell.j005 < 0, 'Dephasing V<=0.3 must kill CHSH/Eberhard')
      }
      if (eta <= 1 / 6 + 1e-12) {
        assert(bell.sZx < 2 && bell.sXy < 2 && bell.j025 < 0 && bell.j005 < 0, 'Isotropic 3D ceiling eta<=1/6 must kill CHSH/Eberhard')
      }
    }
  }
  assert(maxOpErr < 1e-13, `9x9 complex-trace operator algebra mismatch: ${maxOpErr}`)

  // 3. Honest epistemic 3-tier scope check
  const scope = art.epistemic_scope
  assert(
    scope.tier_a_lean_module === 'code/proof/Vibe/Open3DGaugeQCAAndCollimatedBell.lean',
    'Tier A Lean module path mismatch',
  )
  assert(
    scope.tier_b_rust_engine === 'code/compute/physics/open3d-gauge-bell-qca-rust/src/main.rs',
    'Tier B Rust engine path mismatch',
  )
  assert(
    scope.tier_c_open_boundary.includes('weight-4') &&
      scope.tier_c_open_boundary.includes('Q_8') &&
      scope.tier_c_open_boundary.includes('32,768') &&
      scope.tier_c_open_boundary.includes('13x15x15') &&
      scope.tier_c_open_boundary.includes('Fresnel') &&
      scope.tier_c_open_boundary.includes('SU(3)') &&
      scope.tier_c_open_boundary.includes('0-link bare U'),
    'Tier C boundary missing required epistemic scope clauses',
  )

  // 4. Wall-time (< 1.5 s) and peak RSS (< 256 MB) resource budgets
  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  const peakRssMb = peakRssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(peakRssBytes < MAX_RSS_BYTES, `Verifier peak RSS ${peakRssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'G3D-G3',
    'Tier A/B/C',
    'Independent 9x9 Complex-Trace Operator Algebra, Epistemic Scope & Resource Budgets',
    true,
    `16/16 LHV CH<=0, obs3XY Herm/invol + 9x9 S_ZX/S_XY/P_22/J/noSig err=${maxOpErr.toExponential(1)}, V<=0.3 & eta<=1/6 obstructions verified, wall=${wallMs.toFixed(0)} ms (<${MAX_WALL_MS} ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE G3D-G4: LEAN 4 STATIC AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST & 24-RULE HYGIENE SCAN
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

function gate4LeanCargoPrngAndHygiene(rawArtifact: string, artifactPath: string): void {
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
    'import Vibe.Base.Q8',
    'import Vibe.Base.LinearAlgebra',
    'import Vibe.Base.RealAnalysis',
    'import Vibe.Base.MathlibBridges',
    'import Vibe.Fock.Ring',
  ]
  for (const reqImp of reqImports) {
    assert(leanCode.includes(reqImp), `Missing required Lean import: ${reqImp}`)
  }
  for (const reqDef of [
    'Cube1State',
    'Cube2State',
    'g3dCube1U3d',
    'g3dBrick2U',
    'g3dCubeBasedFaceMat',
    'g3dMeson3dRelH',
    'g3dFresnelSigmaSq',
    'g3dObs3XY',
    'g3dBellRho',
    'g3dCycU3d',
    'g3dNonEisAmp',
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
    'thm_g3d_cube_six_face_bianchi_and_plaquette_commutation',
    'thm_g3d_local_gauss_and_spatial_lightcone_witness',
    'thm_g3d_seven_state_meson_3d_dispersion_and_binding',
    'thm_g3d_fresnel_transverse_spread_and_aperture_bound',
    'thm_g3d_spin_entangled_chsh_and_eberhard_threshold',
    'thm_g3d_zeta9_3d_brickwork_reversibility_and_isotropic_dilution',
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
  for (const prngToken of ['rand::', 'StdRng', 'SmallRng', 'xorshift', 'splitmix', 'lcg_', 'SystemTime']) {
    assert(!rustRaw.toLowerCase().includes(prngToken.toLowerCase()), `Forbidden PRNG/clock token ${prngToken} in Rust`)
  }

  // Clean JSON formatting (zero "-0.0") & zero prose semicolons
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero "-0.0" found in Rust JSON artifact')
  assert(!extractLeanComments(leanRaw).includes(';'), 'Prose semicolon found in Lean comments/docstrings')
  assert(!extractLineComments(rustRaw).includes(';'), 'Prose semicolon found in Rust comments')
  assert(!extractLineComments(verifierRaw).includes(';'), 'Prose semicolon found in TS comments')
  assert(!rawArtifact.includes(';'), 'Prose semicolon found in Rust JSON artifact')

  // Open-source & timeless hygiene scan across all 5 module files (24 rules)
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['vr-tag', new RegExp('\\bV' + 'R-\\d+')],
    ['fp-tag', new RegExp('\\bF' + 'P-\\d+')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('front' + 'ier\\s*\\d+', 'i')],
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
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s+\\d+', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s+\\d+[A-H]?', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['overclaimed-unanchored-channel', new RegExp('self' + '-assembl', 'i')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['Open3DGaugeQCAAndCollimatedBell.lean', leanRaw],
    ['open3d-gauge-bell-qca-rust/src/main.rs', rustRaw],
    ['open3d-gauge-bell-qca-rust/Cargo.toml', cargoRaw],
    ['test/verify/open3d-gauge-bell-qca.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'G3D-G4',
    'Tier A',
    'Lean 4 Static Audit (6 ASCII Theorems), Zero-Dep/Zero-PRNG Rust, Clean JSON & 24-Rule Hygiene Scan',
    true,
    `6/6 ASCII headline theorems (thm_g3d_*), ${reqImports.length}/${reqImports.length} required Vibe imports, 0 forbidden Lean constructs, 0 Cargo deps, 0 PRNGs, 0 neg-zero JSON, 0 prose semicolons, 0 hygiene leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1Local3dCubicPlaqQca(rustArtifact)
gate2OpenSpace3dCollimatedBell(rustArtifact)
gate3OperatorAlgebraEpistemicAndBudgets(rustArtifact)
gate4LeanCargoPrngAndHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (open3d-gauge-bell-qca / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'open3d-gauge-bell-qca',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
