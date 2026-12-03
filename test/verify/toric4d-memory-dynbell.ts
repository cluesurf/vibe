// Standalone deterministic verifier for Toric4DMemoryAndDynamicalLinkBell:
//   TMB-G1: Independent 4D Z^4 hypercube and D_4 24-cell partial_2 * partial_3 = 0 (mod 2)
//           verification, general-L isoperimetric barrier check vs 2D constant barrier, and audit
//           of 4D Z^4 and D_4 thermal memory lifetime growth vs 2D/3D and hot T > T_c controls
//   TMB-G2: Independent 256-dim 4-site square plaquette Jordan-Wigner fermion plus live dynamical
//           Z_2 link Hamiltonian [H_dyn, G_v] = 0 vs bare control and unitary evolution cross-check
//   TMB-G3: Independent 9x9 complex-trace CHSH/Eberhard, bipartite visibility, and no-signaling
//           cross-check (< 1e-12) plus audit of live dynamical-link 2D exact Z_2/GF(3) and 3D
//           (6x2x2 truncated flux<=2 + 1-plaquette subspace benchmarked against exact 3D 3x2x2)
//           meson Bell clearance, four negative controls (unconfined, frozen static, single quark,
//           spin dephasing), and a two-meson bound-state stability check
//   TMB-G4: Honest Tier-A / Tier-B / Tier-C epistemic scope ledger audit
//   TMB-G5: String-aware Lean 4.35.0 static audit (module, @[expose] public section, exact 6
//           pure-ASCII thm_tmb_* headline theorems, 0 forbidden constructs, 0 comment semicolons)
//   TMB-G6: Zero-dep Cargo.toml, deterministic fixed-seed MC and zero-PRNG quantum audit, 24-rule
//           open-source/timeless/prose hygiene scan, clean JSON (-0.0 free), and <1.5s / <256MB budgets
//
// Zero external dependencies (node:fs, node:path, node:url only), zero randomness, zero cwd dependence.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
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
  'toric4d-memory-dynbell-rust',
  'results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code',
  'proof',
  'Vibe',
  'Toric4DMemoryAndDynamicalLinkBell.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'toric4d-memory-dynbell-rust',
  'src',
  'main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code',
  'compute',
  'physics',
  'toric4d-memory-dynbell-rust',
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
  readonly summary: string
  readonly ms: number
}

const GATES: GateResult[] = []

function recordGate(
  id: string,
  tier: string,
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${name}: ${summary}`)
}

// =================================================================================================
// RUST JSON SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

interface LifetimePointJson {
  readonly lattice: string
  readonly L: number
  readonly beta: number
  readonly n_qubits: number
  readonly trials: number
  readonly survived_trials: number
  readonly max_sweeps: number
  readonly mean_lifetime_sweeps: number
  readonly is_lower_bound: boolean
}

interface Part1Json {
  readonly z4_chain_complex_d2_d3_violations: number
  readonly z4_homology_invariance_violations: number
  readonly d4_chain_complex_d2_d3_violations: number
  readonly d4_homology_invariance_violations: number
  readonly d4_l3_counts: readonly number[]
  readonly z4_cold_beta: number
  readonly z4_hot_beta: number
  readonly z4_cold_growth_ratio: number
  readonly z4_vs_2d_ratio: number
  readonly z4_vs_3d_ratio: number
  readonly d4_cold_beta: number
  readonly d4_hot_beta: number
  readonly d4_cold_growth_ratio: number
  readonly d4_vs_2d_ratio: number
  readonly d4_vs_3d_ratio: number
  readonly z4_points: readonly LifetimePointJson[]
  readonly d4_points: readonly LifetimePointJson[]
  readonly ctrl2d_points: readonly LifetimePointJson[]
  readonly ctrl3d_points: readonly LifetimePointJson[]
}

interface BellEvalJson {
  readonly p_a_up: number
  readonly p_a_dn: number
  readonly c_a_re: number
  readonly c_a_im: number
  readonly p_b_up: number
  readonly p_b_dn: number
  readonly c_b_re: number
  readonly c_b_im: number
  readonly eta_avg: number
  readonly v_dyn: number
  readonly v_dyn_arm_a: number
  readonly s_chsh_zx: number
  readonly s_chsh_xy: number
  readonly j_eberhard_r025: number
  readonly j_eberhard_r005: number
  readonly rho_trace_err: number
  readonly rho_herm_err: number
  readonly rho_min_eig: number
  readonly no_signaling_err: number
}

interface DynRunJson {
  readonly label: string
  readonly geometry: string
  readonly gauge_group: string
  readonly dim: number
  readonly full_gauss_sector_dim: number
  readonly is_truncated_subspace: boolean
  readonly spin_independent_gauge: boolean
  readonly g_sq: number
  readonly k_plaq: number
  readonly t_best: number
  readonly norm_err: number
  readonly rev_err: number
  readonly herm_err: number
  readonly s_vn_fg: number
  readonly eta_bound: number
  readonly bell: BellEvalJson
}

interface Dyn3DTruncationCheckJson {
  readonly geometry_exact: string
  readonly geometry_trunc: string
  readonly g_sq: number
  readonly k_plaq: number
  readonly t_eval: number
  readonly dim_exact: number
  readonly dim_trunc: number
  readonly norm_err_exact: number
  readonly norm_err_trunc: number
  readonly eta_exact: number
  readonly eta_trunc: number
  readonly abs_eta_err: number
  readonly s_chsh_exact: number
  readonly s_chsh_trunc: number
  readonly abs_s_err: number
}

interface Plaq4CrosscheckJson {
  readonly dim: number
  readonly j_hop: number
  readonly g_sq: number
  readonly k_plaq: number
  readonly t_evolve: number
  readonly herm_err: number
  readonly gauss_comm_err: number
  readonly bare_gauss_comm_err: number
  readonly norm_err: number
  readonly rev_err: number
  readonly gauss_exp_err: number
  readonly p_meson01: number
  readonly p_meson02: number
  readonly p_meson12: number
  readonly p_plaq_flip: number
  readonly s_vn_fg: number
}

interface FrozenStaticJson {
  readonly dim: number
  readonly t_best: number
  readonly eta_static: number
  readonly s_vn_fg_static: number
  readonly norm_err: number
}

interface SingleQuarkJson {
  readonly dim: number
  readonly g_sq: number
  readonly k_plaq: number
  readonly t_eval: number
  readonly prob_src: number
  readonly eta_det: number
  readonly norm_err: number
  readonly bell: BellEvalJson
}

interface SpinDephasingJson {
  readonly dim: number
  readonly g_sq_up: number
  readonly g_sq_dn: number
  readonly k_up: number
  readonly k_dn: number
  readonly t_eval: number
  readonly norm_err_max: number
  readonly bell: BellEvalJson
}

interface TwoMesonCollisionJson {
  readonly dim: number
  readonly t_evolve: number
  readonly herm_err: number
  readonly norm_err: number
  readonly rev_err: number
  readonly gauss_violations: number
  readonly prob_initial: number
  readonly prob_adjacent_contact: number
  readonly prob_two_bound_mesons: number
  readonly mean_flux_links: number
}

interface Part2Json {
  readonly plaq4_exact_crosscheck: Plaq4CrosscheckJson
  readonly z2_7x2_gauss_violations: number
  readonly gf3_6x2_gauss_violations: number
  readonly z2_7x2_conf_g16: DynRunJson
  readonly z2_7x2_conf_g25: DynRunJson
  readonly z2_7x2_unconf_g0: DynRunJson
  readonly z2_open2d_conf: DynRunJson
  readonly z2_open2d_unconf: DynRunJson
  readonly gf3_conf: DynRunJson
  readonly gf3_unconf: DynRunJson
  readonly dyn3d_conf: DynRunJson
  readonly dyn3d_unconf: DynRunJson
  readonly dyn3d_truncation_check: Dyn3DTruncationCheckJson
  readonly frozen_static_control: FrozenStaticJson
  readonly single_quark_control: SingleQuarkJson
  readonly spin_dephasing_control: SpinDephasingJson
  readonly two_meson_collision: TwoMesonCollisionJson
}

interface EpistemicLedgerJson {
  readonly tier_a_theorems: readonly string[]
  readonly tier_b_computations: readonly string[]
  readonly tier_c_boundaries: readonly string[]
}

interface RustArtifactJson {
  readonly module: string
  readonly mode: string
  readonly elapsed_sec: number
  readonly part1_toric4d_thermal_memory: Part1Json
  readonly part2_dynamical_link_bell: Part2Json
  readonly epistemic_ledger: EpistemicLedgerJson
}

function loadRustArtifactFailClosed(opts: CliOptions): { data: RustArtifactJson; raw: string } {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing Rust JSON artifact at ${opts.rustJsonPath} (run toric4d-memory-dynbell-rust first)`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  assert(parsed.module === 'toric4d-memory-dynbell', `Unexpected module tag: ${parsed.module}`)
  if (parsed.mode !== 'full') {
    assert(
      opts.allowSmoke && parsed.mode === 'smoke',
      `Refusing non-full artifact mode='${parsed.mode}' without --allow-smoke`,
    )
  }
  return { data: parsed, raw }
}

// =================================================================================================
// COMPLEX ARITHMETIC & INDEPENDENT 9x9 BELL OPERATOR ALGEBRA
// =================================================================================================

interface C64 {
  readonly re: number
  readonly im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

function obs3ZX(theta: number): C64[] {
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  return [
    C1, C0, C0,
    C0, { re: c, im: 0 }, { re: s, im: 0 },
    C0, { re: s, im: 0 }, { re: -c, im: 0 },
  ]
}

function obs3XY(phi: number): C64[] {
  const c = Math.cos(phi)
  const s = Math.sin(phi)
  return [
    C1, C0, C0,
    C0, C0, { re: c, im: -s },
    C0, { re: c, im: s }, C0,
  ]
}

function clickProjA(x: number): C64[] {
  const d = 1 + x * x
  return [
    C0, C0, C0,
    C0, { re: (x * x) / d, im: 0 }, { re: x / d, im: 0 },
    C0, { re: x / d, im: 0 }, { re: 1 / d, im: 0 },
  ]
}

function clickProjB(y: number): C64[] {
  const d = 1 + y * y
  return [
    C0, C0, C0,
    C0, { re: 1 / d, im: 0 }, { re: y / d, im: 0 },
    C0, { re: y / d, im: 0 }, { re: (y * y) / d, im: 0 },
  ]
}

function kron3(a: readonly C64[], b: readonly C64[]): C64[] {
  const out: C64[] = new Array<C64>(81).fill(C0)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const aij = a[i * 3 + j]!
      for (let p = 0; p < 3; p++) {
        for (let q = 0; q < 3; q++) {
          out[(i * 3 + p) * 9 + (j * 3 + q)] = cMul(aij, b[p * 3 + q]!)
        }
      }
    }
  }
  return out
}

function traceMul9(op: readonly C64[], rho: readonly C64[]): C64 {
  let acc = C0
  for (let i = 0; i < 9; i++) {
    for (let k = 0; k < 9; k++) {
      acc = cAdd(acc, cMul(op[i * 9 + k]!, rho[k * 9 + i]!))
    }
  }
  return acc
}

function buildPartialTraceRho9(
  pAUp: number,
  pADn: number,
  cA: C64,
  pBUp: number,
  pBDn: number,
  cB: C64,
  rParam: number,
): C64[] {
  const qAUp = Math.max(0, 1 - pAUp)
  const qADn = Math.max(0, 1 - pADn)
  const qBUp = Math.max(0, 1 - pBUp)
  const qBDn = Math.max(0, 1 - pBDn)
  const r2 = rParam * rParam
  const inv = 1 / (1 + r2)
  const rho: C64[] = new Array<C64>(81).fill(C0)
  rho[0] = { re: (qAUp * qBDn + r2 * qADn * qBUp) * inv, im: 0 }
  rho[1 * 9 + 1] = { re: r2 * qADn * pBUp * inv, im: 0 }
  rho[2 * 9 + 2] = { re: qAUp * pBDn * inv, im: 0 }
  rho[3 * 9 + 3] = { re: pAUp * qBDn * inv, im: 0 }
  rho[6 * 9 + 6] = { re: r2 * pADn * qBUp * inv, im: 0 }
  rho[5 * 9 + 5] = { re: pAUp * pBDn * inv, im: 0 }
  rho[7 * 9 + 7] = { re: r2 * pADn * pBUp * inv, im: 0 }
  const coh = cScale(cMul(cA, cB), -rParam * inv)
  rho[5 * 9 + 7] = coh
  rho[7 * 9 + 5] = cConj(coh)
  return rho
}

function indepEvalBell9(b: BellEvalJson): {
  sZX: number
  sXY: number
  j025: number
  j005: number
  vDynBipartite: number
  vDynArmA: number
  traceErr: number
  hermErr: number
  nsErr: number
} {
  const cA: C64 = { re: b.c_a_re, im: b.c_a_im }
  const cB: C64 = { re: b.c_b_re, im: b.c_b_im }
  const denomA = b.p_a_up + b.p_a_dn
  const vDynArmA = denomA > 1e-15 ? (2 * cAbs(cA)) / denomA : 0
  const prodP = b.p_a_up * b.p_b_dn * b.p_a_dn * b.p_b_up
  const vDynBipartite = prodP > 1e-30 ? (cAbs(cA) * cAbs(cB)) / Math.sqrt(prodP) : 0
  const rhoS = buildPartialTraceRho9(b.p_a_up, b.p_a_dn, cA, b.p_b_up, b.p_b_dn, cB, 1.0)
  let tr = C0
  let hermErr = 0
  for (let i = 0; i < 9; i++) {
    tr = cAdd(tr, rhoS[i * 9 + i]!)
    for (let j = i; j < 9; j++) {
      hermErr = Math.max(hermErr, cAbs(cSub(rhoS[i * 9 + j]!, cConj(rhoS[j * 9 + i]!))))
    }
  }
  const traceErr = Math.abs(tr.re - 1) + Math.abs(tr.im)

  const id3: C64[] = [C1, C0, C0, C0, C1, C0, C0, C0, C1]
  const expV = (rho: readonly C64[], opA: readonly C64[], opB: readonly C64[]): number =>
    traceMul9(kron3(opA, opB), rho).re

  const az0 = obs3ZX(0)
  const az1 = obs3ZX(Math.PI / 2)
  const bz0 = obs3ZX((5 * Math.PI) / 4)
  const bz1 = obs3ZX((3 * Math.PI) / 4)
  const sZX =
    expV(rhoS, az0, bz0) +
    expV(rhoS, az0, bz1) +
    expV(rhoS, az1, bz0) -
    expV(rhoS, az1, bz1)

  const ax0 = obs3XY(0)
  const ax1 = obs3XY(Math.PI / 2)
  const bx0 = obs3XY((5 * Math.PI) / 4)
  const bx1 = obs3XY((3 * Math.PI) / 4)
  const sXY =
    expV(rhoS, ax0, bx0) +
    expV(rhoS, ax0, bx1) +
    expV(rhoS, ax1, bx0) -
    expV(rhoS, ax1, bx1)

  const mId = expV(rhoS, az0, id3)
  let nsErr = 0
  for (const ang of [0, 0.7, (3 * Math.PI) / 4, (5 * Math.PI) / 4]) {
    for (const opB of [obs3ZX(ang), obs3XY(ang)]) {
      const bp = id3.map((v, k) => cScale(cAdd(v, opB[k]!), 0.5))
      const bm = id3.map((v, k) => cScale(cSub(v, opB[k]!), 0.5))
      nsErr = Math.max(nsErr, Math.abs(expV(rhoS, az0, bp) + expV(rhoS, az0, bm) - mId))
    }
  }

  const evalEb = (rParam: number): number => {
    const rhoEb = buildPartialTraceRho9(b.p_a_up, b.p_a_dn, cA, b.p_b_up, b.p_b_dn, cB, rParam)
    const u = Math.sqrt(rParam)
    const ma1 = clickProjA(0)
    const ma2 = clickProjA(u)
    const mb1 = clickProjB(0)
    const mb2 = clickProjB(u)
    return (
      expV(rhoEb, ma1, mb1) +
      expV(rhoEb, ma1, mb2) +
      expV(rhoEb, ma2, mb1) -
      expV(rhoEb, ma2, mb2) -
      expV(rhoEb, ma1, id3) -
      expV(rhoEb, id3, mb1)
    )
  }

  return { sZX, sXY, j025: evalEb(0.25), j005: evalEb(0.05), vDynBipartite, vDynArmA, traceErr, hermErr, nsErr }
}

// =================================================================================================
// GATE 1: 4D Z^4 & D_4 CHAIN COMPLEXES, ISOPERIMETRIC BARRIER & THERMAL MEMORY LIFETIMES
// =================================================================================================

function gate1Toric4dChainComplexAndThermalMemory(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const isFull = artifact.mode === 'full'
  const p1 = artifact.part1_toric4d_thermal_memory

  // Independent TS verification of 4D hypercube Q_4 (8 cubes, 24 faces, 32 edges) partial_2 * partial_3 = 0 mod 2
  const planes: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [0, 3, 1, 2],
    [1, 2, 0, 3],
    [1, 3, 0, 2],
    [2, 3, 0, 1],
  ]
  const edgeFixedAxes: readonly (readonly [number, number, number])[] = [
    [1, 2, 3],
    [0, 2, 3],
    [0, 1, 3],
    [0, 1, 2],
  ]

  const cubeHasFace = (k: number, v: number, p: number, bf: number): boolean => {
    const [, , f0, f1] = planes[p]!
    if (k === f0) return (bf & 1) === v
    if (k === f1) return ((bf >> 1) & 1) === v
    return false
  }
  const faceHasEdge = (p: number, bf: number, a: number, be: number): boolean => {
    const [a0, a1, f0, f1] = planes[p]!
    if (a !== a0 && a !== a1) return false
    const fixed = edgeFixedAxes[a]!
    const edgeBit = (ax: number): number => {
      if (ax === fixed[0]) return be & 1
      if (ax === fixed[1]) return (be >> 1) & 1
      return (be >> 2) & 1
    }
    return edgeBit(f0) === (bf & 1) && edgeBit(f1) === ((bf >> 1) & 1)
  }

  let hyperViol = 0
  for (let k = 0; k < 4; k++) {
    for (let v = 0; v < 2; v++) {
      let cubeWeight = 0
      for (let p = 0; p < 6; p++) {
        for (let bf = 0; bf < 4; bf++) {
          if (cubeHasFace(k, v, p, bf)) cubeWeight++
        }
      }
      assert(cubeWeight === 6, `Q_4 3-cube (${k},${v}) weight must be 6, got ${cubeWeight}`)
      for (let a = 0; a < 4; a++) {
        for (let be = 0; be < 8; be++) {
          let overlap = 0
          for (let p = 0; p < 6; p++) {
            for (let bf = 0; bf < 4; bf++) {
              if (cubeHasFace(k, v, p, bf) && faceHasEdge(p, bf, a, be)) overlap++
            }
          }
          if (overlap !== 0 && overlap !== 2) hyperViol++
        }
      }
    }
  }
  assert(hyperViol === 0, `Independent Q_4 partial_2 * partial_3 mod 2 failed: ${hyperViol}`)

  // Independent TS verification of 4D D_4 24-cell (24 vertices, 96 edges, 96 triangles, 24 octahedra)
  const d4Roots: (readonly [number, number, number, number])[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const r = [0, 0, 0, 0]
          r[a] = sa
          r[b] = sb
          d4Roots.push([r[0]!, r[1]!, r[2]!, r[3]!])
        }
      }
    }
  }
  assert(d4Roots.length === 24, `Expected 24 D_4 roots, got ${d4Roots.length}`)
  const dot4 = (u: readonly number[], v: readonly number[]): number =>
    u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]! + u[3]! * v[3]!

  const d4DualNormals: (readonly [number, number, number, number])[] = []
  for (let a = 0; a < 4; a++) {
    for (const s of [2, -2]) {
      const n = [0, 0, 0, 0]
      n[a] = s
      d4DualNormals.push([n[0]!, n[1]!, n[2]!, n[3]!])
    }
  }
  for (let m = 0; m < 16; m++) {
    d4DualNormals.push([
      (m & 1) === 0 ? 1 : -1,
      ((m >> 1) & 1) === 0 ? 1 : -1,
      ((m >> 2) & 1) === 0 ? 1 : -1,
      ((m >> 3) & 1) === 0 ? 1 : -1,
    ])
  }
  assert(d4DualNormals.length === 24, 'Expected 24 dual octahedral facet normals')

  let d4Edges = 0
  let d4Tris = 0
  for (let u = 0; u < 24; u++) {
    for (let v = u + 1; v < 24; v++) {
      if (dot4(d4Roots[u]!, d4Roots[v]!) === 1) {
        d4Edges++
        for (let w = v + 1; w < 24; w++) {
          if (dot4(d4Roots[u]!, d4Roots[w]!) === 1 && dot4(d4Roots[v]!, d4Roots[w]!) === 1) {
            d4Tris++
          }
        }
      }
    }
  }
  assert(d4Edges === 96 && d4Tris === 96, `24-cell edges/tris expected 96/96, got ${d4Edges}/${d4Tris}`)
  assert(24 - d4Edges + d4Tris - 24 === 0, '24-cell Euler characteristic must be 0')

  let d4Viol = 0
  for (let c = 0; c < 24; c++) {
    const verts: number[] = []
    for (let v = 0; v < 24; v++) {
      if (dot4(d4Roots[v]!, d4DualNormals[c]!) === 2) verts.push(v)
    }
    assert(verts.length === 6, `24-cell octahedron ${c} must have 6 vertices, got ${verts.length}`)
    let octTris = 0
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const u = verts[i]!
        const v = verts[j]!
        if (dot4(d4Roots[u]!, d4Roots[v]!) === 1) {
          let sharedTris = 0
          for (const w of verts) {
            if (dot4(d4Roots[u]!, d4Roots[w]!) === 1 && dot4(d4Roots[v]!, d4Roots[w]!) === 1) {
              sharedTris++
            }
          }
          if (sharedTris !== 2) d4Viol++
          for (let k = j + 1; k < verts.length; k++) {
            const w = verts[k]!
            if (dot4(d4Roots[u]!, d4Roots[w]!) === 1 && dot4(d4Roots[v]!, d4Roots[w]!) === 1) {
              octTris++
            }
          }
        }
      }
    }
    assert(octTris === 8, `24-cell octahedron ${c} must have 8 triangles, got ${octTris}`)
  }
  assert(d4Viol === 0, `24-cell partial_2 * partial_3 mod 2 failed: ${d4Viol}`)

  // Independent TS verification of periodic 4D D_4 {3,3,4,3} torus (L = 3):
  // partial_1 * partial_2 = 0 (mod 2), partial_2 * partial_3 = 0 (mod 2), and 6 periodic 2-cocycles
  const d4RootsN: (readonly [number, number, number, number])[] = d4Roots.map((x) => [
    (x[0] + x[1] - x[2] + x[3]) / 2,
    (x[0] - x[1] + x[2] - x[3]) / 2,
    x[2] - x[3],
    x[3],
  ])
  const d4L = 3
  const d4Verts = d4L * d4L * d4L * d4L
  const modL = (v: number): number => ((v % d4L) + d4L) % d4L
  const encodeD4 = (c0: number, c1: number, c2: number, c3: number): number =>
    modL(c0) + d4L * (modL(c1) + d4L * (modL(c2) + d4L * modL(c3)))
  const decodeD4 = (idx: number): [number, number, number, number] => {
    const n0 = idx % d4L
    const t1 = Math.floor(idx / d4L)
    const n1 = t1 % d4L
    const t2 = Math.floor(t1 / d4L)
    const n2 = t2 % d4L
    const n3 = Math.floor(t2 / d4L)
    return [n0, n1, n2, n3]
  }
  const ptInTri2D = (
    qx: number,
    qy: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    cx: number,
    cy: number,
  ): boolean => {
    const area2 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    if (Math.abs(area2) < 1e-9) return false
    const c1 = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax)
    const c2 = (cx - bx) * (qy - by) - (cy - by) * (qx - bx)
    const c3 = (ax - cx) * (qy - cy) - (ay - cy) * (qx - cx)
    return (c1 > 0 && c2 > 0 && c3 > 0) || (c1 < 0 && c2 < 0 && c3 < 0)
  }
  const d4TriPairs: [number, number][] = []
  const d4TetTriples: [number, number, number][] = []
  for (let r1 = 0; r1 < 24; r1++) {
    for (let r2 = r1 + 1; r2 < 24; r2++) {
      if (dot4(d4Roots[r1]!, d4Roots[r2]!) !== 1) continue
      d4TriPairs.push([r1, r2])
      for (let r3 = r2 + 1; r3 < 24; r3++) {
        if (dot4(d4Roots[r1]!, d4Roots[r3]!) === 1 && dot4(d4Roots[r2]!, d4Roots[r3]!) === 1) {
          d4TetTriples.push([r1, r2, r3])
        }
      }
    }
  }
  const d4EdgeMap = new Map<number, number>()
  const d4EdgeVerts: [number, number][] = []
  const getD4Edge = (u: number, v: number): number => {
    const lo = u < v ? u : v
    const hi = u < v ? v : u
    const key = lo * d4Verts + hi
    const prev = d4EdgeMap.get(key)
    if (prev !== undefined) return prev
    const id = d4EdgeVerts.length
    d4EdgeMap.set(key, id)
    d4EdgeVerts.push([lo, hi])
    return id
  }
  const d4FaceMap = new Map<number, number>()
  const d4FaceEdges: [number, number, number][] = []
  const d4DualSheets: number[][] = [[], [], [], [], [], []]
  const sort3 = (a: number, b: number, c: number): [number, number, number] => {
    let x = a
    let y = b
    let z = c
    if (x > y) {
      const t = x
      x = y
      y = t
    }
    if (y > z) {
      const t = y
      y = z
      z = t
    }
    if (x > y) {
      const t = x
      x = y
      y = t
    }
    return [x, y, z]
  }
  for (let u = 0; u < d4Verts; u++) {
    const cu = decodeD4(u)
    for (const [r1, r2] of d4TriPairs) {
      const d1 = d4RootsN[r1]!
      const d2 = d4RootsN[r2]!
      const tp1: [number, number, number, number] = [cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]]
      const tp2: [number, number, number, number] = [cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]]
      const v1 = encodeD4(tp1[0], tp1[1], tp1[2], tp1[3])
      const v2 = encodeD4(tp2[0], tp2[1], tp2[2], tp2[3])
      const [k0, k1, k2] = sort3(u, v1, v2)
      const fKey = k0 + d4Verts * (k1 + d4Verts * k2)
      if (d4FaceMap.has(fKey)) continue
      const fid = d4FaceEdges.length
      d4FaceMap.set(fKey, fid)
      d4FaceEdges.push([getD4Edge(k0, k1), getD4Edge(k1, k2), getD4Edge(k2, k0)])
      for (let p = 0; p < 6; p++) {
        const [a, b] = planes[p]!
        const minA = Math.min(cu[a]!, tp1[a]!, tp2[a]!)
        const maxA = Math.max(cu[a]!, tp1[a]!, tp2[a]!)
        const minB = Math.min(cu[b]!, tp1[b]!, tp2[b]!)
        const maxB = Math.max(cu[b]!, tp1[b]!, tp2[b]!)
        const kaLo = Math.floor(minA / d4L)
        const kaHi = Math.floor(maxA / d4L)
        const kbLo = Math.floor(minB / d4L)
        const kbHi = Math.floor(maxB / d4L)
        let hit = 0
        for (let ka = kaLo; ka <= kaHi; ka++) {
          const qx = 0.37 + ka * d4L
          for (let kb = kbLo; kb <= kbHi; kb++) {
            const qy = 0.61 + kb * d4L
            if (ptInTri2D(qx, qy, cu[a]!, cu[b]!, tp1[a]!, tp1[b]!, tp2[a]!, tp2[b]!)) {
              hit ^= 1
            }
          }
        }
        if (hit !== 0) d4DualSheets[p]!.push(fid)
      }
    }
  }
  const d4TetMap = new Map<number, number>()
  const d4TetFaces: [number, number, number, number][] = []
  for (let u = 0; u < d4Verts; u++) {
    const cu = decodeD4(u)
    for (const [r1, r2, r3] of d4TetTriples) {
      const d1 = d4RootsN[r1]!
      const d2 = d4RootsN[r2]!
      const d3 = d4RootsN[r3]!
      const v1 = encodeD4(cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3])
      const v2 = encodeD4(cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3])
      const v3 = encodeD4(cu[0] + d3[0], cu[1] + d3[1], cu[2] + d3[2], cu[3] + d3[3])
      const ks = [u, v1, v2, v3].sort((x, y) => x - y)
      const k0 = ks[0]!
      const k1 = ks[1]!
      const k2 = ks[2]!
      const k3 = ks[3]!
      const tKey = k0 + d4Verts * (k1 + d4Verts * (k2 + d4Verts * k3))
      if (d4TetMap.has(tKey)) continue
      d4TetMap.set(tKey, d4TetFaces.length)
      const f0 = d4FaceMap.get(k0 + d4Verts * (k1 + d4Verts * k2))
      const f1 = d4FaceMap.get(k0 + d4Verts * (k1 + d4Verts * k3))
      const f2 = d4FaceMap.get(k0 + d4Verts * (k2 + d4Verts * k3))
      const f3 = d4FaceMap.get(k1 + d4Verts * (k2 + d4Verts * k3))
      assert(
        f0 !== undefined && f1 !== undefined && f2 !== undefined && f3 !== undefined,
        'Missing triangular face in D_4 L=3 tetrahedron',
      )
      d4TetFaces.push([f0, f1, f2, f3])
    }
  }
  assert(
    d4Verts === 81 && d4EdgeVerts.length === 972 && d4FaceEdges.length === 2592 && d4TetFaces.length === 1944,
    `Independent D_4 L=3 counts mismatch: ${d4Verts},${d4EdgeVerts.length},${d4FaceEdges.length},${d4TetFaces.length}`,
  )
  let d4TorusD1D2Viol = 0
  const vPar = new Uint8Array(d4Verts)
  for (const [e0, e1, e2] of d4FaceEdges) {
    for (const eid of [e0, e1, e2]) {
      const [va, vb] = d4EdgeVerts[eid]!
      vPar[va] = vPar[va]! ^ 1
      vPar[vb] = vPar[vb]! ^ 1
    }
    for (const eid of [e0, e1, e2]) {
      const [va, vb] = d4EdgeVerts[eid]!
      if (vPar[va] !== 0) {
        d4TorusD1D2Viol++
        vPar[va] = 0
      }
      if (vPar[vb] !== 0) {
        d4TorusD1D2Viol++
        vPar[vb] = 0
      }
    }
  }
  let d4TorusD2D3Viol = 0
  const ePar = new Uint8Array(d4EdgeVerts.length)
  for (const [f0, f1, f2, f3] of d4TetFaces) {
    for (const fid of [f0, f1, f2, f3]) {
      for (const eid of d4FaceEdges[fid]!) {
        ePar[eid] = ePar[eid]! ^ 1
      }
    }
    for (const fid of [f0, f1, f2, f3]) {
      for (const eid of d4FaceEdges[fid]!) {
        if (ePar[eid] !== 0) {
          d4TorusD2D3Viol++
          ePar[eid] = 0
        }
      }
    }
  }
  let d4TorusHomViol = 0
  const shMask = new Uint8Array(d4FaceEdges.length)
  for (let p = 0; p < 6; p++) {
    const sh = d4DualSheets[p]!
    if (sh.length === 0) d4TorusHomViol++
    for (const fid of sh) shMask[fid] = 1
    for (const [f0, f1, f2, f3] of d4TetFaces) {
      if ((shMask[f0]! ^ shMask[f1]! ^ shMask[f2]! ^ shMask[f3]!) !== 0) {
        d4TorusHomViol++
      }
    }
    for (const fid of sh) shMask[fid] = 0
  }
  assert(
    d4TorusD1D2Viol === 0 && d4TorusD2D3Viol === 0 && d4TorusHomViol === 0,
    `Independent D_4 L=3 chain complex failed: d1d2=${d4TorusD1D2Viol}, d2d3=${d4TorusD2D3Viol}, hom=${d4TorusHomViol}`,
  )

  // Independent TS discrete isoperimetric barrier check on T^2 vs 2D 1D string constant boundary
  for (const L of [2, 3, 4, 5, 6]) {
    const evalPerim = (grid: boolean[][]): { area: number; perim: number } => {
      let area = 0
      let perim = 0
      for (let x = 0; x < L; x++) {
        for (let y = 0; y < L; y++) {
          const cur = grid[x]![y]!
          if (cur) area++
          if (cur !== grid[(x + 1) % L]![y]!) perim++
          if (cur !== grid[x]![(y + 1) % L]!) perim++
        }
      }
      return { area, perim }
    }
    // Half-torus ribbon
    const ribbon: boolean[][] = Array.from({ length: L }, (_, x) =>
      Array.from({ length: L }, () => x < Math.floor(L / 2)),
    )
    const rRes = evalPerim(ribbon)
    assert(
      L * L <= 4 * rRes.area && 4 * rRes.area <= 3 * L * L && rRes.perim >= 2 * L,
      `4D ribbon isoperimetric failed at L=${L}`,
    )
    // 2D 1D error strings of all lengths 1..L-1 have constant boundary 2
    for (let k = 1; k < L; k++) {
      let bdy = 0
      for (let i = 0; i < L; i++) {
        if ((i < k) !== ((i + 1) % L < k)) bdy++
      }
      assert(bdy === 2, `2D 1D string boundary must be 2 at L=${L}, k=${k}, got ${bdy}`)
    }
  }

  // Fail-closed audit of Rust Part 1 thermal memory results
  assert(p1.z4_chain_complex_d2_d3_violations === 0, 'Rust Z^4 d2*d3 must have 0 violations')
  assert(p1.z4_homology_invariance_violations === 0, 'Rust Z^4 homology must have 0 violations')
  assert(p1.d4_chain_complex_d2_d3_violations === 0, 'Rust D_4 d2*d3 must have 0 violations')
  assert(p1.d4_homology_invariance_violations === 0, 'Rust D_4 homology must have 0 violations')
  assert(
    p1.d4_l3_counts.length === 4 &&
      p1.d4_l3_counts[0] === 81 &&
      p1.d4_l3_counts[1] === 972 &&
      p1.d4_l3_counts[2] === 2592 &&
      p1.d4_l3_counts[3] === 1944,
    `Unexpected D_4 L=3 cell counts: ${p1.d4_l3_counts.join(',')}`,
  )

  const minZ4Growth = isFull ? 100.0 : 1.5
  const minD4Growth = isFull ? 20.0 : 1.3
  const minZ4CtrlRatio = isFull ? 100.0 : 5.0
  const minD4CtrlRatio = isFull ? 20.0 : 2.0

  assert(p1.z4_cold_beta > 0.953, `Z^4 cold beta must exceed beta_c=0.953, got ${p1.z4_cold_beta}`)
  assert(p1.d4_cold_beta > 1.50, `D_4 cold beta must exceed 1.50, got ${p1.d4_cold_beta}`)
  assert(
    p1.z4_cold_growth_ratio > minZ4Growth,
    `Z^4 cold lifetime growth ratio too small: ${p1.z4_cold_growth_ratio.toFixed(2)}x <= ${minZ4Growth}x`,
  )
  assert(
    p1.d4_cold_growth_ratio > minD4Growth,
    `D_4 cold lifetime growth ratio too small: ${p1.d4_cold_growth_ratio.toFixed(2)}x <= ${minD4Growth}x`,
  )
  assert(
    p1.z4_vs_2d_ratio > minZ4CtrlRatio && p1.z4_vs_3d_ratio > minZ4CtrlRatio,
    `Z^4 must dominate 2D/3D controls at beta=${p1.z4_cold_beta}: vs2D=${p1.z4_vs_2d_ratio.toFixed(1)}x, vs3D=${p1.z4_vs_3d_ratio.toFixed(1)}x`,
  )
  assert(
    p1.d4_vs_2d_ratio > minD4CtrlRatio && p1.d4_vs_3d_ratio > minD4CtrlRatio,
    `D_4 must dominate 2D/3D controls at beta=${p1.d4_cold_beta}: vs2D=${p1.d4_vs_2d_ratio.toFixed(1)}x, vs3D=${p1.d4_vs_3d_ratio.toFixed(1)}x`,
  )

  // Verify strict monotonicity in L at cold beta and immediate collapse at hot beta
  const z4ColdPts = p1.z4_points
    .filter((pt) => Math.abs(pt.beta - p1.z4_cold_beta) < 1e-6)
    .sort((a, b) => a.L - b.L)
  assert(z4ColdPts.length >= (isFull ? 3 : 2), 'Missing Z^4 cold lifetime points')
  for (let i = 1; i < z4ColdPts.length; i++) {
    assert(
      z4ColdPts[i]!.mean_lifetime_sweeps > z4ColdPts[i - 1]!.mean_lifetime_sweeps,
      `Z^4 cold lifetime must grow strictly with L at beta=${p1.z4_cold_beta}`,
    )
  }
  const d4ColdPts = p1.d4_points
    .filter((pt) => Math.abs(pt.beta - p1.d4_cold_beta) < 1e-6)
    .sort((a, b) => a.L - b.L)
  assert(d4ColdPts.length >= (isFull ? 3 : 2), 'Missing D_4 cold lifetime points')
  for (let i = 1; i < d4ColdPts.length; i++) {
    assert(
      d4ColdPts[i]!.mean_lifetime_sweeps > d4ColdPts[i - 1]!.mean_lifetime_sweeps,
      `D_4 cold lifetime must grow strictly with L at beta=${p1.d4_cold_beta}`,
    )
  }

  const z4HotPts = p1.z4_points.filter((pt) => Math.abs(pt.beta - p1.z4_hot_beta) < 1e-6)
  assert(z4HotPts.length >= 2, 'Missing Z^4 hot control points')
  for (const pt of z4HotPts) {
    assert(
      pt.mean_lifetime_sweeps < 50.0,
      `Z^4 hot T > T_c control must collapse (<50 sweeps), got ${pt.mean_lifetime_sweeps}`,
    )
  }
  const d4HotPts = p1.d4_points.filter((pt) => Math.abs(pt.beta - p1.d4_hot_beta) < 1e-6)
  assert(d4HotPts.length >= 2, 'Missing D_4 hot control points')
  for (const pt of d4HotPts) {
    assert(
      pt.mean_lifetime_sweeps < 50.0,
      `D_4 hot T > T_c control must collapse (<50 sweeps), got ${pt.mean_lifetime_sweeps}`,
    )
  }

  // Verify 2D & 3D controls stay bounded at BOTH Z^4 cold beta and D_4 cold beta
  const c2AtZ4 = p1.ctrl2d_points
    .filter((pt) => Math.abs(pt.beta - p1.z4_cold_beta) < 1e-6)
    .sort((a, b) => a.L - b.L)
  const c3AtZ4 = p1.ctrl3d_points
    .filter((pt) => Math.abs(pt.beta - p1.z4_cold_beta) < 1e-6)
    .sort((a, b) => a.L - b.L)
  const c2AtD4 = p1.ctrl2d_points
    .filter((pt) => Math.abs(pt.beta - p1.d4_cold_beta) < 1e-6)
    .sort((a, b) => a.L - b.L)
  const c3AtD4 = p1.ctrl3d_points
    .filter((pt) => Math.abs(pt.beta - p1.d4_cold_beta) < 1e-6)
    .sort((a, b) => a.L - b.L)
  assert(c2AtZ4.length >= 2 && c3AtZ4.length >= 2, 'Missing 2D/3D control points at Z^4 cold beta')
  assert(c2AtD4.length >= 2 && c3AtD4.length >= 2, 'Missing 2D/3D control points at D_4 cold beta')
  for (const pt of [...c2AtZ4, ...c3AtZ4, ...c2AtD4, ...c3AtD4]) {
    assert(
      pt.mean_lifetime_sweeps < 500.0,
      `2D/3D control at beta=${pt.beta} must remain O(1) (<500), got ${pt.mean_lifetime_sweeps}`,
    )
  }

  // Independently recompute all 6 Part-1 summary ratios directly from raw points (< 1e-9 rel err)
  const relErr = (a: number, b: number): number => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12)
  const z4Lo = z4ColdPts[0]!.mean_lifetime_sweeps
  const z4Hi = z4ColdPts[z4ColdPts.length - 1]!.mean_lifetime_sweeps
  const d4Lo = d4ColdPts[0]!.mean_lifetime_sweeps
  const d4Hi = d4ColdPts[d4ColdPts.length - 1]!.mean_lifetime_sweeps
  const c2Z4Hi = c2AtZ4[c2AtZ4.length - 1]!.mean_lifetime_sweeps
  const c3Z4Hi = c3AtZ4[c3AtZ4.length - 1]!.mean_lifetime_sweeps
  const c2D4Hi = c2AtD4[c2AtD4.length - 1]!.mean_lifetime_sweeps
  const c3D4Hi = c3AtD4[c3AtD4.length - 1]!.mean_lifetime_sweeps
  const ratioChecks: readonly (readonly [string, number, number])[] = [
    ['z4_cold_growth_ratio', z4Hi / Math.max(z4Lo, 1e-9), p1.z4_cold_growth_ratio],
    ['z4_vs_2d_ratio', z4Hi / Math.max(c2Z4Hi, 1e-9), p1.z4_vs_2d_ratio],
    ['z4_vs_3d_ratio', z4Hi / Math.max(c3Z4Hi, 1e-9), p1.z4_vs_3d_ratio],
    ['d4_cold_growth_ratio', d4Hi / Math.max(d4Lo, 1e-9), p1.d4_cold_growth_ratio],
    ['d4_vs_2d_ratio', d4Hi / Math.max(c2D4Hi, 1e-9), p1.d4_vs_2d_ratio],
    ['d4_vs_3d_ratio', d4Hi / Math.max(c3D4Hi, 1e-9), p1.d4_vs_3d_ratio],
  ]
  for (const [rName, recomputed, reported] of ratioChecks) {
    const rErr = relErr(recomputed, reported)
    assert(rErr < 1e-9, `Part-1 ${rName} mismatch: recomputed=${recomputed}, reported=${reported}, relErr=${rErr}`)
  }

  recordGate(
    'TMB-G1',
    'Tier A+B',
    '4D Z^4 & D_4 2-Form Chain Complex, Isoperimetric Barrier & Thermal Self-Correction vs 2D/3D/Hot',
    true,
    `Q_4 & 24-cell d2*d3=0 verified, 6/6 summary ratios recomputed (<1e-9), Z^4 growth=${p1.z4_cold_growth_ratio.toFixed(1)}x (vs2D=${p1.z4_vs_2d_ratio.toFixed(1)}x, vs3D=${p1.z4_vs_3d_ratio.toFixed(1)}x), D_4 growth=${p1.d4_cold_growth_ratio.toFixed(1)}x (vs2D=${p1.d4_vs_2d_ratio.toFixed(1)}x, vs3D=${p1.d4_vs_3d_ratio.toFixed(1)}x), 2D/3D bounded at both betas, hot collapse verified`,
    t0,
  )
}

// =================================================================================================
// GATE 2: INDEPENDENT 256-DIM PLAQUETTE HAMILTONIAN GAUSS COMMUTATION & EVOLUTION CROSS-CHECK
// =================================================================================================

function gate2IndependentPlaq4GaussAndEvolution(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const chk = artifact.part2_dynamical_link_bell.plaq4_exact_crosscheck
  assert(chk.dim === 256, `Expected plaq4 dim=256, got ${chk.dim}`)

  const dim = 256
  const edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ]
  const gaussVal = (v: number, f: number, l: number): number => {
    const nv = (f >> v) & 1
    const [ea, eb] = v === 0 ? [0, 3] : v === 1 ? [0, 1] : v === 2 ? [1, 2] : [2, 3]
    const par = nv ^ ((l >> ea) & 1) ^ ((l >> eb) & 1)
    return par === 1 ? -1 : 1
  }

  const hRows: (readonly [number, number])[][] = Array.from({ length: dim }, () => [])
  const hBareRows: (readonly [number, number])[][] = Array.from({ length: dim }, () => [])

  for (let f = 0; f < 16; f++) {
    for (let l = 0; l < 16; l++) {
      const c = f * 16 + l
      let flux = 0
      for (let b = 0; b < 4; b++) flux += (l >> b) & 1
      hRows[c]!.push([c, 0.5 * chk.g_sq * flux])
      hRows[c]!.push([f * 16 + (15 - l), -chk.k_plaq])
      for (let eIdx = 0; eIdx < 4; eIdx++) {
        const [u, v] = edges[eIdx]!
        if (((f >> u) & 1) !== ((f >> v) & 1)) {
          const fNew = f ^ (1 << u) ^ (1 << v)
          const lNew = l ^ (1 << eIdx)
          const jw = eIdx === 3 && ((((f >> 1) & 1) ^ ((f >> 2) & 1)) === 1) ? -1 : 1
          hRows[c]!.push([fNew * 16 + lNew, -chk.j_hop * jw])
          if (eIdx === 0) {
            hBareRows[c]!.push([fNew * 16 + l, -chk.j_hop])
          }
        }
      }
    }
  }

  let tsGaussErr = 0
  for (let v = 0; v < 4; v++) {
    for (let r = 0; r < dim; r++) {
      const gr = gaussVal(v, r >> 4, r & 15)
      for (const [c, val] of hRows[r]!) {
        const gc = gaussVal(v, c >> 4, c & 15)
        tsGaussErr = Math.max(tsGaussErr, Math.abs(val * gc - gr * val))
      }
    }
  }
  let tsBareErr = 0
  for (let r = 0; r < dim; r++) {
    const gr = gaussVal(0, r >> 4, r & 15)
    for (const [c, val] of hBareRows[r]!) {
      const gc = gaussVal(0, c >> 4, c & 15)
      tsBareErr = Math.max(tsBareErr, Math.abs(val * gc - gr * val))
    }
  }
  assert(tsGaussErr < 1e-14, `TS [H_dyn, G_v] failed: ${tsGaussErr}`)
  assert(tsBareErr > 1.9, `TS [H_bare, G_0] negative control failed: ${tsBareErr}`)
  assert(chk.gauss_comm_err < 1e-14, `Rust [H_dyn, G_v] failed: ${chk.gauss_comm_err}`)
  assert(chk.bare_gauss_comm_err > 1.9, `Rust [H_bare, G_0] failed: ${chk.bare_gauss_comm_err}`)
  assert(chk.herm_err < 1e-14, `Rust plaq4 herm_err failed: ${chk.herm_err}`)

  // Independent TS Taylor unitary evolver: exp(-i H dt) = sum_{k=0}^{24} (-i dt)^k / k! H^k
  const matvec = (xRe: Float64Array, xIm: Float64Array, yRe: Float64Array, yIm: Float64Array): void => {
    for (let r = 0; r < dim; r++) {
      let ar = 0
      let ai = 0
      for (const [c, val] of hRows[r]!) {
        ar += val * xRe[c]!
        ai += val * xIm[c]!
      }
      yRe[r] = ar
      yIm[r] = ai
    }
  }
  const evolveTaylor = (psiReIn: Float64Array, psiImIn: Float64Array, tTotal: number): [Float64Array, Float64Array] => {
    const nSteps = 40
    const dt = tTotal / nSteps
    const curRe = new Float64Array(psiReIn)
    const curIm = new Float64Array(psiImIn)
    const termRe = new Float64Array(dim)
    const termIm = new Float64Array(dim)
    const nxtRe = new Float64Array(dim)
    const nxtIm = new Float64Array(dim)
    for (let st = 0; st < nSteps; st++) {
      termRe.set(curRe)
      termIm.set(curIm)
      for (let k = 1; k <= 24; k++) {
        matvec(termRe, termIm, nxtRe, nxtIm)
        const fac = dt / k
        let maxTerm = 0
        for (let i = 0; i < dim; i++) {
          // Multiply by -i * dt / k: (a + i b) * (-i fac) = (b * fac) + i (-a * fac)
          const nr = nxtIm[i]! * fac
          const ni = -nxtRe[i]! * fac
          termRe[i] = nr
          termIm[i] = ni
          curRe[i] = curRe[i]! + nr
          curIm[i] = curIm[i]! + ni
          const mag = Math.abs(nr) + Math.abs(ni)
          if (mag > maxTerm) maxTerm = mag
        }
        if (maxTerm < 1e-16) break
      }
    }
    return [curRe, curIm]
  }

  const idxM01 = 3 * 16 + 1
  const idxM02 = 5 * 16 + 3
  const idxM12 = 6 * 16 + 2
  const idxPf = 3 * 16 + 14
  const psi0Re = new Float64Array(dim)
  const psi0Im = new Float64Array(dim)
  psi0Re[idxM01] = 1.0

  const [tsRe, tsIm] = evolveTaylor(psi0Re, psi0Im, chk.t_evolve)
  let tsNorm = 0
  for (let i = 0; i < dim; i++) tsNorm += tsRe[i]! * tsRe[i]! + tsIm[i]! * tsIm[i]!
  assert(Math.abs(tsNorm - 1.0) < 1e-13, `TS plaq4 norm_err failed: ${Math.abs(tsNorm - 1)}`)

  const probAt = (idx: number): number => tsRe[idx]! * tsRe[idx]! + tsIm[idx]! * tsIm[idx]!
  const d01 = Math.abs(probAt(idxM01) - chk.p_meson01)
  const d02 = Math.abs(probAt(idxM02) - chk.p_meson02)
  const d12 = Math.abs(probAt(idxM12) - chk.p_meson12)
  const dpf = Math.abs(probAt(idxPf) - chk.p_plaq_flip)
  const maxDiff = Math.max(d01, d02, d12, dpf)

  assert(maxDiff < 1e-11, `TS vs Rust plaq4 unitary evolution mismatch: maxDiff=${maxDiff}`)
  assert(chk.norm_err < 1e-13 && chk.rev_err < 1e-13 && chk.gauss_exp_err < 1e-13, 'Rust plaq4 unitarity/reversal/Gauss failed')
  assert(chk.s_vn_fg > 1e-4, `Rust plaq4 fermion-gauge entanglement must be positive: ${chk.s_vn_fg}`)

  recordGate(
    'TMB-G2',
    'Tier A+B',
    'Independent 256-Dim Dynamical-Link Plaquette Gauss Commutation & Unitary Cross-Check',
    true,
    `[H_dyn,G_v]=${tsGaussErr.toExponential(1)}, [H_bare,G_0]=${tsBareErr.toFixed(1)}, TS-vs-Rust max |dp|=${maxDiff.toExponential(2)} (<1e-11), S_vN=${chk.s_vn_fg.toFixed(5)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: 9x9 BELL CROSS-CHECK, DYNAMICAL-LINK BELL CLEARANCE, 3D BENCHMARK & 4 CONTROLS + STABILITY
// =================================================================================================

function gate3DynamicalLinkBellAndControls(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const p2 = artifact.part2_dynamical_link_bell
  assert(p2.z2_7x2_gauss_violations === 0, `7x2 Z_2 Gauss violations: ${p2.z2_7x2_gauss_violations}`)
  assert(p2.gf3_6x2_gauss_violations === 0, `6x2 GF(3) Gauss violations: ${p2.gf3_6x2_gauss_violations}`)

  // Cross-check every reported Bell evaluation against independent TS 9x9 complex traces (< 1e-12)
  const allBellEvals: readonly (readonly [string, BellEvalJson])[] = [
    ['z2_7x2_conf_g16', p2.z2_7x2_conf_g16.bell],
    ['z2_7x2_conf_g25', p2.z2_7x2_conf_g25.bell],
    ['z2_7x2_unconf_g0', p2.z2_7x2_unconf_g0.bell],
    ['z2_open2d_conf', p2.z2_open2d_conf.bell],
    ['z2_open2d_unconf', p2.z2_open2d_unconf.bell],
    ['gf3_conf', p2.gf3_conf.bell],
    ['gf3_unconf', p2.gf3_unconf.bell],
    ['dyn3d_conf', p2.dyn3d_conf.bell],
    ['dyn3d_unconf', p2.dyn3d_unconf.bell],
    ['single_quark', p2.single_quark_control.bell],
    ['spin_dephasing', p2.spin_dephasing_control.bell],
  ]

  let maxTraceDiff = 0
  for (const [name, b] of allBellEvals) {
    const ts = indepEvalBell9(b)
    const d = Math.max(
      Math.abs(ts.sZX - b.s_chsh_zx),
      Math.abs(ts.sXY - b.s_chsh_xy),
      Math.abs(ts.j025 - b.j_eberhard_r025),
      Math.abs(ts.j005 - b.j_eberhard_r005),
      Math.abs(ts.vDynBipartite - b.v_dyn),
      Math.abs(ts.vDynArmA - b.v_dyn_arm_a),
    )
    maxTraceDiff = Math.max(maxTraceDiff, d)
    assert(d < 1e-12, `Independent 9x9 trace/visibility mismatch on ${name}: ${d}`)
    assert(ts.traceErr < 1e-13 && b.rho_trace_err < 1e-13, `Trace error on ${name}`)
    assert(ts.hermErr < 1e-13 && b.rho_herm_err < 1e-13, `Hermiticity error on ${name}`)
    assert(b.rho_min_eig > -1e-13, `Negative eigenvalue on ${name}: ${b.rho_min_eig}`)
    assert(ts.nsErr < 1e-14 && b.no_signaling_err < 1e-14, `No-signaling violation on ${name}`)
  }

  // Audit explicit truncation disclosure and spin-independent gauge flag across all DynRunJson entries
  const exactRuns: readonly DynRunJson[] = [
    p2.z2_7x2_conf_g16,
    p2.z2_7x2_conf_g25,
    p2.z2_7x2_unconf_g0,
    p2.z2_open2d_conf,
    p2.z2_open2d_unconf,
    p2.gf3_conf,
    p2.gf3_unconf,
    p2.dyn3d_unconf,
  ]
  for (const r of exactRuns) {
    assert(r.is_truncated_subspace === false, `${r.label}: expected is_truncated_subspace=false`)
    assert(
      r.full_gauss_sector_dim === r.dim,
      `${r.label}: exact run full_gauss_sector_dim=${r.full_gauss_sector_dim} !== dim=${r.dim}`,
    )
    assert(r.spin_independent_gauge === true, `${r.label}: expected spin_independent_gauge=true`)
  }
  assert(p2.dyn3d_conf.is_truncated_subspace === true, 'dyn3d_conf must disclose is_truncated_subspace=true')
  assert(
    p2.dyn3d_conf.geometry === '3d_6x2x2_5cube_26plaq_trunc_flux2_1plaq',
    `dyn3d_conf geometry must disclose truncation, got ${p2.dyn3d_conf.geometry}`,
  )
  assert(p2.dyn3d_conf.dim === 976, `Expected dyn3d_conf dim=976, got ${p2.dyn3d_conf.dim}`)
  assert(
    p2.dyn3d_conf.full_gauss_sector_dim === 1207959552,
    `Expected dyn3d_conf full_gauss_sector_dim=1207959552, got ${p2.dyn3d_conf.full_gauss_sector_dim}`,
  )
  assert(p2.dyn3d_conf.spin_independent_gauge === true, 'dyn3d_conf expected spin_independent_gauge=true')

  // Audit exact-vs-truncated 3D 3x2x2 convergence benchmark (dim = 73,728 exact vs dim = 280 truncated)
  const tc = p2.dyn3d_truncation_check
  assert(tc.geometry_exact === '3d_3x2x2_2cube_11plaq_exact', `Unexpected tc.geometry_exact=${tc.geometry_exact}`)
  assert(
    tc.geometry_trunc === '3d_3x2x2_2cube_11plaq_trunc_flux2_1plaq',
    `Unexpected tc.geometry_trunc=${tc.geometry_trunc}`,
  )
  assert(tc.dim_exact === 73728, `Expected tc.dim_exact=73728, got ${tc.dim_exact}`)
  assert(tc.dim_trunc === 280, `Expected tc.dim_trunc=280, got ${tc.dim_trunc}`)
  assert(
    tc.norm_err_exact < 1e-13 && tc.norm_err_trunc < 1e-13,
    `3D truncation benchmark unitarity failed: exact=${tc.norm_err_exact}, trunc=${tc.norm_err_trunc}`,
  )
  assert(
    Math.abs(Math.abs(tc.eta_exact - tc.eta_trunc) - tc.abs_eta_err) < 1e-12,
    '3D truncation benchmark abs_eta_err inconsistent with eta_exact and eta_trunc',
  )
  assert(
    Math.abs(Math.abs(tc.s_chsh_exact - tc.s_chsh_trunc) - tc.abs_s_err) < 1e-12,
    '3D truncation benchmark abs_s_err inconsistent with s_chsh_exact and s_chsh_trunc',
  )
  assert(tc.eta_exact > 0.75, `Exact 3D 3x2x2 benchmark eta_exact=${tc.eta_exact} <= 0.75`)
  assert(tc.s_chsh_exact > 2.0, `Exact 3D 3x2x2 benchmark s_chsh_exact=${tc.s_chsh_exact} <= 2.0`)
  assert(tc.abs_eta_err < 0.05, `3D truncation abs_eta_err=${tc.abs_eta_err} >= 0.05`)
  assert(tc.abs_s_err < 0.15, `3D truncation abs_s_err=${tc.abs_s_err} >= 0.15`)

  // Confined dynamical-link Bell clearance across Z_2 2D, open-interior 2D, GF(3) 2D, and 3D cube-ladder
  const confinedRuns: readonly DynRunJson[] = [
    p2.z2_7x2_conf_g16,
    p2.z2_7x2_conf_g25,
    p2.z2_open2d_conf,
    p2.gf3_conf,
    p2.dyn3d_conf,
  ]
  for (const r of confinedRuns) {
    assert(r.norm_err < 1e-13, `${r.label}: norm_err=${r.norm_err}`)
    assert(r.rev_err < 5e-13, `${r.label}: rev_err=${r.rev_err}`)
    assert(r.herm_err < 1e-14, `${r.label}: herm_err=${r.herm_err}`)
    assert(r.s_vn_fg > 0.01, `${r.label}: live fermion-gauge entanglement must be > 0.01, got ${r.s_vn_fg}`)
    assert(r.bell.eta_avg > 0.80, `${r.label}: eta_avg=${r.bell.eta_avg} <= 0.80`)
    assert(r.eta_bound > 0.78, `${r.label}: eta_bound=${r.eta_bound} <= 0.78`)
    assert(r.bell.s_chsh_zx > 2.10, `${r.label}: S_ZX=${r.bell.s_chsh_zx} <= 2.10`)
    assert(r.bell.s_chsh_xy > 2.10, `${r.label}: S_XY=${r.bell.s_chsh_xy} <= 2.10`)
    assert(r.bell.j_eberhard_r025 > 0.01, `${r.label}: J_Eb=${r.bell.j_eberhard_r025} <= 0.01`)
  }

  // Negative Control 1: Unconfined g^2 = 0 dynamical-link dissociation across all lattices
  const unconfinedRuns: readonly DynRunJson[] = [
    p2.z2_7x2_unconf_g0,
    p2.z2_open2d_unconf,
    p2.gf3_unconf,
    p2.dyn3d_unconf,
  ]
  for (const r of unconfinedRuns) {
    assert(r.norm_err < 1e-13 && r.rev_err < 1e-13, `${r.label}: unitarity/reversal failed`)
    assert(r.bell.eta_avg < 0.50, `${r.label}: unconfined eta must drop < 0.50, got ${r.bell.eta_avg}`)
    assert(r.bell.s_chsh_zx < 2.0, `${r.label}: unconfined S_ZX must fail (<2), got ${r.bell.s_chsh_zx}`)
    assert(r.bell.s_chsh_xy < 2.0, `${r.label}: unconfined S_XY must fail (<2), got ${r.bell.s_chsh_xy}`)
    assert(r.bell.j_eberhard_r025 < 0.0, `${r.label}: unconfined J must fail (<0), got ${r.bell.j_eberhard_r025}`)
  }

  // Negative Control 2: Frozen-link static quench has exact zero fermion-gauge entanglement
  assert(
    p2.frozen_static_control.norm_err < 1e-13 && p2.frozen_static_control.s_vn_fg_static < 1e-12,
    `Frozen static control must have S_vN = 0, got ${p2.frozen_static_control.s_vn_fg_static}`,
  )

  // Negative Control 3: Single-quark Gauss-trapped control
  const sq = p2.single_quark_control
  assert(sq.norm_err < 1e-13, `Single quark norm_err=${sq.norm_err}`)
  assert(sq.prob_src > 0.85, `Single quark must stay trapped near source (>0.85), got ${sq.prob_src}`)
  assert(sq.eta_det < 0.01, `Single quark detector prob must be <0.01, got ${sq.eta_det}`)
  assert(sq.bell.s_chsh_zx <= 2.0 && sq.bell.j_eberhard_r025 <= 0.0, 'Single quark must not violate Bell')

  // Negative Control 4: Coupled dynamical spin-link dephasing control
  const sd = p2.spin_dephasing_control
  assert(sd.norm_err_max < 1e-13, `Spin dephasing norm_err_max=${sd.norm_err_max}`)
  assert(sd.bell.v_dyn < 0.30, `Spin dephasing must collapse bipartite V_dyn < 0.30, got ${sd.bell.v_dyn}`)
  assert(
    sd.bell.s_chsh_zx < 2.0 && sd.bell.s_chsh_xy < 2.0 && sd.bell.j_eberhard_r025 < 0.0,
    `Spin dephasing must kill CHSH/Eberhard: S_ZX=${sd.bell.s_chsh_zx}, S_XY=${sd.bell.s_chsh_xy}, J=${sd.bell.j_eberhard_r025}`,
  )

  // Bound-State Stability Check: Live 2-meson zero-momentum spreading and nearest-neighbor contact
  const tm = p2.two_meson_collision
  assert(tm.herm_err < 1e-14 && tm.norm_err < 1e-13 && tm.rev_err < 1e-13, '2-meson stability unitarity/reversal failed')
  assert(tm.gauss_violations === 0, `2-meson stability Gauss violations: ${tm.gauss_violations}`)
  assert(tm.prob_initial < 0.25, `2-meson state did not spread away from psi0: prob_initial=${tm.prob_initial}`)
  assert(
    tm.prob_adjacent_contact > 0.10,
    `2-meson state did not reach adjacent dist=1 contact: prob_adjacent_contact=${tm.prob_adjacent_contact}`,
  )
  assert(tm.prob_two_bound_mesons > 0.75, `2-meson bound survival too low: ${tm.prob_two_bound_mesons}`)
  assert(tm.mean_flux_links > 0.01, `2-meson live dynamical flux links expected > 0.01, got ${tm.mean_flux_links}`)

  recordGate(
    'TMB-G3',
    'Tier A+B',
    '9x9 Bell Cross-Check, 2D/3D Z_2 & GF(3) Meson Clearance, 3D Benchmark & 4 Controls + Stability',
    true,
    `11/11 9x9 trace/V_dyn maxErr=${maxTraceDiff.toExponential(1)}, GF(3) Gauss=0, 7x2 S=${p2.z2_7x2_conf_g16.bell.s_chsh_zx.toFixed(4)}, GF(3) S=${p2.gf3_conf.bell.s_chsh_zx.toFixed(4)}, 3D-trunc S=${p2.dyn3d_conf.bell.s_chsh_zx.toFixed(4)} (3x2x2 exact vs trunc |dEta|=${tc.abs_eta_err.toExponential(2)}, |dS|=${tc.abs_s_err.toExponential(2)}), 4 negative controls + 2-meson stability (pInit=${tm.prob_initial.toFixed(3)}, pAdj=${tm.prob_adjacent_contact.toFixed(3)}) verified`,
    t0,
  )
}

// =================================================================================================
// GATE 4: HONEST TIER-A / TIER-B / TIER-C EPISTEMIC SCOPE LEDGER AUDIT
// =================================================================================================

const EXPECTED_HEADLINES: readonly string[] = [
  'thm_tmb_4d_toric_2form_chain_complex_and_stabilizer_commutation',
  'thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier',
  'thm_tmb_4d_peierls_thermal_threshold_and_exponential_lifetime',
  'thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation',
  'thm_tmb_dynamical_flux_tube_eberhard_chsh_window',
  'thm_tmb_tier_c_bare_u_self_correction_and_macro_bell_scope',
]

function gate4EpistemicLedgerAudit(artifact: RustArtifactJson): void {
  const t0 = performance.now()
  const led = artifact.epistemic_ledger
  assert(
    led.tier_a_theorems.length === EXPECTED_HEADLINES.length,
    `Expected ${EXPECTED_HEADLINES.length} Tier-A theorems in ledger, got ${led.tier_a_theorems.length}`,
  )
  for (const name of EXPECTED_HEADLINES) {
    assert(led.tier_a_theorems.includes(name), `Missing Tier-A theorem in ledger: ${name}`)
  }
  assert(led.tier_b_computations.length >= 2, 'Expected >= 2 Tier-B computation summaries')
  const joinedB = led.tier_b_computations.join(' ').toLowerCase()
  assert(joinedB.includes('truncated') && joinedB.includes('73,728'), 'Tier-B must disclose 3D 6x2x2 truncation and exact 3D 3x2x2 benchmark')
  assert(
    joinedB.includes('four negative controls') && !joinedB.includes('five negative controls'),
    'Tier-B must distinguish four negative controls from the two-meson stability check',
  )
  assert(led.tier_c_boundaries.length >= 2, 'Expected >= 2 explicit Tier-C boundaries')
  const joinedC = led.tier_c_boundaries.join(' ').toLowerCase()
  assert(joinedC.includes('bare u') && joinedC.includes('18 of 23'), 'Tier-C must document bare U 18/23 stabilizer breaking')
  assert(joinedC.includes('0-link') && joinedC.includes('bell'), 'Tier-C must document 0-link macroscopic Bell scope boundary')

  recordGate(
    'TMB-G4',
    'Tier C',
    'Honest Epistemic Scope Ledger Audit (Tier A / Tier B / Tier C)',
    true,
    `6/6 Tier-A theorems registered, ${led.tier_b_computations.length} Tier-B pipelines, ${led.tier_c_boundaries.length} explicit bare-U / 0-link Tier-C boundaries`,
    t0,
  )
}

// =================================================================================================
// GATE 5: STRING-AWARE LEAN 4.35.0 STATIC AUDIT
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let blockDepth = 0
  let inLine = false
  let inString = false
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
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
  let inString = false
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inString) {
      if (ch === '\\' && i + 1 < src.length) {
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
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
    if (ch === '"') {
      inString = true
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

function gate5LeanStaticAudit(): string {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  assert(/^module\b/.test(leanCode.trimStart()), 'Lean file must begin with module header')
  assert(/@\[expose\]\s+public\s+section\b/.test(leanCode), 'Missing @[expose] public section')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing set_option autoImplicit false')

  const reqImports = [
    'public import Vibe.Base.D4Roots',
    'public import Vibe.Base.LinearAlgebra',
    'public import Vibe.Base.RealAnalysis',
    'public import Vibe.Base.MathlibBridges',
  ]
  for (const imp of reqImports) {
    assert(leanCode.includes(imp), `Missing required Lean import: ${imp}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['ite_cond_eq_' + 'true', new RegExp('\\bite_cond_eq_' + 'true\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found`)
  }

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
      assert(/^[A-Za-z0-9_']+$/.test(name), `Theorem identifier must be pure ASCII: ${name}`)
      if (vis !== 'private') {
        foundHeadlines.push(name)
      }
    }
  }
  assert(nsStack.length === 0, `Unclosed Lean namespaces: ${nsStack.join(', ')}`)
  assert(
    foundHeadlines.length === EXPECTED_HEADLINES.length,
    `Expected ${EXPECTED_HEADLINES.length} public theorems, found ${foundHeadlines.length}: ${foundHeadlines.join(', ')}`,
  )
  for (const name of EXPECTED_HEADLINES) {
    assert(foundHeadlines.includes(name), `Missing headline theorem: ${name}`)
  }
  assert(!extractLeanComments(leanRaw).includes(';'), 'Prose semicolon found in Lean comments')

  recordGate(
    'TMB-G5',
    'Tier A',
    'String-Aware Lean 4.35.0 Static Audit (module + 6 Pure-ASCII Headline Theorems)',
    true,
    `module + @[expose] public section, 6/6 thm_tmb_* ASCII headlines, 4/4 Vibe.Base imports, 0 forbidden tokens, 0 comment semicolons`,
    t0,
  )
  return leanRaw
}

// =================================================================================================
// GATE 6: ZERO-DEP CARGO, DETERMINISTIC SEED / ZERO-PRNG QUANTUM, 24-RULE HYGIENE & BUDGETS
// =================================================================================================

function extractAllComments(src: string, lang: 'rust' | 'ts'): string {
  let out = ''
  let i = 0
  let lastNonWs = ''
  const isIdentChar = (c: string): boolean => /[A-Za-z0-9_$]/.test(c)
  const regexPrevChars = '=([,!?:&|^~+-*%<>;{'

  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''

    // Rust raw string literals: r"...", r#"..."#, br#"..."#
    if (lang === 'rust' && ch === 'r' && (i === 0 || !isIdentChar(src[i - 1]!))) {
      let j = i + 1
      let hashes = 0
      while (j < src.length && src[j] === '#') {
        hashes++
        j++
      }
      if (j < src.length && src[j] === '"') {
        j++
        while (j < src.length) {
          if (src[j] === '"') {
            let k = 0
            while (k < hashes && src[j + 1 + k] === '#') k++
            if (k === hashes) {
              j += 1 + hashes
              break
            }
          }
          j++
        }
        i = j
        lastNonWs = '"'
        continue
      }
    }

    // Double-quoted string literal (Rust & TS)
    if (ch === '"') {
      i++
      while (i < src.length) {
        if (src[i] === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (src[i] === '"') {
          i++
          break
        }
        i++
      }
      lastNonWs = '"'
      continue
    }

    // Single-quoted string (TS) or char literal (Rust, avoiding lifetimes like 'static)
    if (ch === "'") {
      if (lang === 'ts') {
        i++
        while (i < src.length) {
          if (src[i] === '\\' && i + 1 < src.length) {
            i += 2
            continue
          }
          if (src[i] === "'") {
            i++
            break
          }
          i++
        }
        lastNonWs = "'"
        continue
      } else {
        if (next === '\\' && i + 3 < src.length && src[i + 3] === "'") {
          i += 4
          lastNonWs = "'"
          continue
        }
        if (i + 2 < src.length && next !== "'" && src[i + 2] === "'") {
          i += 3
          lastNonWs = "'"
          continue
        }
        lastNonWs = "'"
        i++
        continue
      }
    }

    // Template literal (TS)
    if (lang === 'ts' && ch === '`') {
      i++
      while (i < src.length) {
        if (src[i] === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (src[i] === '`') {
          i++
          break
        }
        i++
      }
      lastNonWs = '`'
      continue
    }

    // Line comment (whole-line AND trailing)
    if (ch === '/' && next === '/') {
      i += 2
      while (i < src.length && src[i] !== '\n') {
        out += src[i]!
        i++
      }
      out += '\n'
      continue
    }

    // Block comment (nested in Rust, non-nested in TS)
    if (ch === '/' && next === '*') {
      i += 2
      let depth = 1
      while (i < src.length && depth > 0) {
        const c = src[i]!
        const n = src[i + 1] ?? ''
        if (lang === 'rust' && c === '/' && n === '*') {
          depth++
          i += 2
          continue
        }
        if (c === '*' && n === '/') {
          depth--
          i += 2
          continue
        }
        out += c
        i++
      }
      out += '\n'
      continue
    }

    // Regex literal in TS (skip so quotes/slashes inside /.../ are not misparsed)
    if (lang === 'ts' && ch === '/' && (lastNonWs === '' || regexPrevChars.includes(lastNonWs))) {
      i++
      let inClass = false
      while (i < src.length && src[i] !== '\n') {
        const c = src[i]!
        if (c === '\\' && i + 1 < src.length) {
          i += 2
          continue
        }
        if (c === '[') inClass = true
        else if (c === ']') inClass = false
        else if (c === '/' && !inClass) {
          i++
          break
        }
        i++
      }
      lastNonWs = '/'
      continue
    }

    if (!/\s/.test(ch)) {
      lastNonWs = ch
    }
    i++
  }
  return out
}

function gate6CargoPrngHygieneAndBudgets(
  leanRaw: string,
  rawArtifact: string,
  artifactPath: string,
): void {
  const t0 = performance.now()
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml ${CARGO_TOML_PATH}`)

  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // Zero-dep Cargo.toml audit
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

  // Deterministic fixed-seed MC audit + strict zero-PRNG audit on Part 2 exact quantum evolution
  for (const banned of ['rand::', 'StdRng', 'SmallRng', 'thread_rng', 'SystemTime', 'UNIX_EPOCH']) {
    assert(!rustRaw.includes(banned), `Forbidden external/clock RNG token ${banned} in Rust`)
  }
  assert(
    rustRaw.includes('const FIXED_MC_BASE_SEED: u64 ='),
    'Part 1 thermal Monte Carlo must use explicit compile-time FIXED_MC_BASE_SEED',
  )
  const p2Start = rustRaw.indexOf('mod dynamical_link_bell {')
  const jsonStart = rustRaw.indexOf('// JSON ARTIFACT SERIALIZATION')
  assert(p2Start > 0 && jsonStart > p2Start, 'Could not locate Part 2 dynamical_link_bell module slice')
  const part2Slice = rustRaw.slice(p2Start, jsonStart)
  for (const qPrng of ['DetRng', 'splitmix', 'xorshift', 'xoshiro', 'FIXED_MC_BASE_SEED', 'next_f64']) {
    assert(
      !part2Slice.toLowerCase().includes(qPrng.toLowerCase()),
      `Part 2 exact quantum evolution must be zero-PRNG, found token ${qPrng}`,
    )
  }

  // Zero negative-zero JSON & zero prose semicolons across all line, trailing, and block comments
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero "-0.0" found in Rust JSON artifact')
  assert(!extractAllComments(rustRaw, 'rust').includes(';'), 'Prose semicolon found in Rust comments')
  assert(!extractAllComments(verifierRaw, 'ts').includes(';'), 'Prose semicolon found in TS comments')
  assert(!rawArtifact.includes(';'), 'Prose semicolon found in Rust JSON artifact')

  // 24-rule open-source, timeless & prose hygiene scan across all 5 files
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
    ['Toric4DMemoryAndDynamicalLinkBell.lean', leanRaw],
    ['toric4d-memory-dynbell-rust/src/main.rs', rustRaw],
    ['toric4d-memory-dynbell-rust/Cargo.toml', cargoRaw],
    ['test/verify/toric4d-memory-dynbell.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  // Wall-time and peak RSS budgets
  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${elapsedMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier exceeded RSS budget: ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB >= 256 MB`,
  )

  recordGate(
    'TMB-G6',
    'Tier A',
    'Zero-Dep Cargo, Fixed-Seed MC / Zero-PRNG Quantum, 24-Rule Hygiene & Runtime Budgets',
    true,
    `0 Cargo deps, fixed-seed MC + 0-PRNG Part 2, 0 neg-zero JSON, 0 prose semicolons, 0 hygiene leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files), ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1Toric4dChainComplexAndThermalMemory(rustArtifact)
gate2IndependentPlaq4GaussAndEvolution(rustArtifact)
gate3DynamicalLinkBellAndControls(rustArtifact)
gate4EpistemicLedgerAudit(rustArtifact)
const leanRawSrc = gate5LeanStaticAudit()
gate6CargoPrngHygieneAndBudgets(leanRawSrc, rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (toric4d-memory-dynbell / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'toric4d-memory-dynbell',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
