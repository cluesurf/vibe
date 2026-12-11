// =================================================================================================
// 3+1D DYNAMICAL NON-ABELIAN GAUGE-FERMION QCA VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - DGFS-G1: Independent TS exact 32-dim Q_8 matter-link QCA (G_v(g) unitarity, non-Abelian
//              [G_0(+i), G_0(+j)] != 0, [H_cov, G_v(g)] = 0, U_cov(theta) unitarity & covariance vs
//              bare hopping violation), 4-vertex color-singlet 2-meson direct + rearranged invariance
//              vs unpaired & frozen-link controls, and D_4 2-triangle Q_8 micro/singlet Rust cross-check.
//   - DGFS-G2: Independent TS 20x20 3D 2-plaquette open-book 0-link free-fermion baseline check +
//              Part 1 SU(2) QCA unitarity, 8 non-singlet Gauss commutators vs bare U, 1-hop light
//              cone, Z_2 line-parity lift, and Exp A meson-meson scattering + entanglement vs free.
//   - DGFS-G3: Independent TS exact 2x2 string-breaking Hamiltonian, Sylvester PosDef, threshold gap
//              2|V|, screening asymptotics, and unitary P(t) = sin^2(V t) vs V=0 control + Part 1
//              Exp B cross-checks across distances, crossing scan, and real-time breaking.
//   - DGFS-G4: Independent TS exact 4x4 plaquette-matter transition powers (H^1=0, H^2=t^2, H(0)^k=0)
//              & 3x3 unitary glueball decay propagator U_decay(theta) vs Part 1 Exp C and Part 2
//              D_4 Q_8 glueball decay & entanglement vs pure-gauge and free controls.
//   - DGFS-G5: Static audit of code/proof/Vibe/DynamicalGaugeFermionScattering3D.lean (exact 4
//              headline theorems thm_dgfs_*, required imports, balanced namespaces, 0 forbidden
//              tokens), zero-dep/zero-PRNG Rust audit, and open-source/timeless hygiene scan.
//   - DGFS-G6: Epistemic Tier A/B/C boundary verification and runtime (< 2000 ms) & RSS (< 256 MB)
//              budgets with canonical __VIBE_METRICS__ output.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-gauge-fermion-3d-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/DynamicalGaugeFermionScattering3D.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-gauge-fermion-3d-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/dynamical-gauge-fermion-3d-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 2000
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
// COMPLEX LINEAR ALGEBRA & JACOBI EIGENSOLVER (PURE STANDALONE TS)
// =================================================================================================

type Cpx = { readonly re: number; readonly im: number }

const C0: Cpx = { re: 0, im: 0 }
const C1: Cpx = { re: 1, im: 0 }
const CI: Cpx = { re: 0, im: 1 }

function cpx(re: number, im = 0): Cpx {
  return { re, im }
}
function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMulClean(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}
function cNormSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
}

type CMat = Cpx[][]

function zerosC(n: number): CMat {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => C0))
}

function eyeC(n: number): CMat {
  const m = zerosC(n)
  for (let i = 0; i < n; i++) m[i]![i] = C1
  return m
}

function dagC(a: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[j]![i] = cConj(a[i]![j]!)
    }
  }
  return out
}

function mulC(a: CMat, b: CMat): CMat {
  const n = a.length
  assert(b.length === n, 'Square matrix dimension mismatch in mulC')
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    const rowA = a[i]!
    const rowO = out[i]!
    for (let k = 0; k < n; k++) {
      const aik = rowA[k]!
      if (aik.re === 0 && aik.im === 0) continue
      const rowB = b[k]!
      for (let j = 0; j < n; j++) {
        rowO[j] = cAdd(rowO[j]!, cMulClean(aik, rowB[j]!))
      }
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

function subC(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = cSub(a[i]![j]!, b[i]![j]!)
    }
  }
  return out
}

function scaleC(a: CMat, s: Cpx): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = cMulClean(s, a[i]![j]!)
    }
  }
  return out
}

function frobNormC(a: CMat): number {
  let s = 0
  for (const row of a) {
    for (const v of row) s += cNormSq(v)
  }
  return Math.sqrt(s)
}

function unitarityErrC(u: CMat): number {
  return frobNormC(subC(mulC(dagC(u), u), eyeC(u.length)))
}

function hermiticityErrC(h: CMat): number {
  return frobNormC(subC(dagC(h), h))
}

function commNormC(a: CMat, b: CMat): number {
  return frobNormC(subC(mulC(a, b), mulC(b, a)))
}

function det2C(m: CMat): Cpx {
  assert(m.length === 2, 'det2C requires 2x2 matrix')
  return cSub(cMulClean(m[0]![0]!, m[1]![1]!), cMulClean(m[0]![1]!, m[1]![0]!))
}

function realSymJacobiEigh(matIn: number[][]): { evals: number[]; maxResid: number } {
  const n = matIn.length
  const a = matIn.map((row) => row.slice())
  const v: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)),
  )
  for (let iter = 0; iter < 120 * n; iter++) {
    let p = 0
    let q = n > 1 ? 1 : 0
    let maxOff = 0
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const val = Math.abs(a[i]![j]!)
        if (val > maxOff) {
          maxOff = val
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-15) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const tau = (aqq - app) / (2 * apq)
    const t =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    a[p]![p] = app - t * apq
    a[q]![q] = aqq + t * apq
    a[p]![q] = 0
    a[q]![p] = 0
    for (let r = 0; r < n; r++) {
      if (r === p || r === q) continue
      const arp = a[r]![p]!
      const arq = a[r]![q]!
      a[r]![p] = c * arp - s * arq
      a[p]![r] = a[r]![p]!
      a[r]![q] = s * arp + c * arq
      a[q]![r] = a[r]![q]!
    }
    for (let r = 0; r < n; r++) {
      const vrp = v[r]![p]!
      const vrq = v[r]![q]!
      v[r]![p] = c * vrp - s * vrq
      v[r]![q] = s * vrp + c * vrq
    }
  }
  const pairs = Array.from({ length: n }, (_, k) => ({ val: a[k]![k]!, k }))
  pairs.sort((x, y) => x.val - y.val)
  const evals = pairs.map((x) => x.val)
  let maxResid = 0
  for (const { val, k } of pairs) {
    let normSq = 0
    for (let i = 0; i < n; i++) {
      let hv = 0
      for (let j = 0; j < n; j++) hv += matIn[i]![j]! * v[j]![k]!
      const diff = hv - val * v[i]![k]!
      normSq += diff * diff
    }
    maxResid = Math.max(maxResid, Math.sqrt(normSq))
  }
  return { evals, maxResid }
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type DistRow = {
  readonly r: number
  readonly x_src: number
  readonly y_sink: number
  readonly dim_phys: number
  readonly v_dyn: number
  readonly v_quenched: number
  readonly n_pair: number
  readonly n_links: number
  readonly max_gauss_err: number
}

type CrossingRow = {
  readonly g_sq: number
  readonly sigma_r3: number
  readonly e0_rel: number
  readonly e1_rel: number
  readonly gap_e1_e0: number
  readonly n_pair_gs: number
  readonly n_links_gs: number
}

type RustArtifact = {
  readonly mode: string
  readonly elapsed_ms: number
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
  readonly part1_3d_open_book_su2_qca: {
    readonly n_sites: number
    readonly n_edges: number
    readonly n_plaquettes: number
    readonly dim_phys_b0: number
    readonly max_basis_orthonorm_err: number
    readonly max_basis_gauss_err: number
    readonly max_singlet_leakage_err: number
    readonly max_gate_unitarity_err: number
    readonly u_gf_unitarity_err: number
    readonly u_gf_reversal_err: number
    readonly micro_nonsinglet_probes: number
    readonly micro_min_probe_gauss_norm: number
    readonly micro_min_gen_gauss_norm: number
    readonly micro_u_gf_gauss_comm_err: number
    readonly micro_u_bare_gauss_comm_err: number
    readonly light_cone_dist2_err: number
    readonly bare_parity_freeze_cross_prob: number
    readonly dyn_parity_lift_cross_prob: number
    readonly m_quark: number
    readonly t_hop: number
    readonly g_sq: number
    readonly beta: number
    readonly dt: number
    readonly steps: number
    readonly e_vac: number
    readonly e_1meson: number
    readonly m_meson: number
    readonly e_2meson: number
    readonly two_meson_gauge_shift: number
    readonly zero_link_free_2body_err: number
    readonly exp_a_meson_scattering: {
      readonly init_gauss_err: number
      readonly init_s_ent: number
      readonly min_singlet_purity: number
      readonly max_p_scatter: number
      readonly max_p_rearranged: number
      readonly max_s_ent: number
      readonly final_s_ent: number
      readonly free_control_s_ent: number
    }
    readonly exp_b_string_breaking: {
      readonly m_sb: number
      readonly g_sq_sb: number
      readonly sigma_sb: number
      readonly r_sb_threshold: number
      readonly distances: readonly DistRow[]
      readonly crossing_scan: readonly CrossingRow[]
      readonly avoided_gap_min: number
      readonly quenched_gap_min: number
      readonly quenched_r3_v: number
      readonly realtime_max_p_broken: number
      readonly realtime_max_n_pair: number
      readonly realtime_min_n_links: number
      readonly realtime_quenched_p_broken: number
    }
    readonly exp_c_glueball_decay: {
      readonly m_glueball_diag: number
      readonly m_glueball_pure: number
      readonly init_singlet_err: number
      readonly max_p_2meson: number
      readonly final_p_2meson: number
      readonly min_survival: number
      readonly max_n_pairs: number
      readonly pure_gauge_control_p_2meson: number
    }
  }
  readonly part2_d4_butterfly_q8_qca: {
    readonly q8_closure_pairs: number
    readonly q8_max_closure_err: number
    readonly q8_max_unitarity_err: number
    readonly q8_max_det_err: number
    readonly q8_xz_comm_frob: number
    readonly micro_q8_probes: number
    readonly micro_q8_comm_err: number
    readonly micro_bare_comm_err: number
    readonly dim_tree_singlet_nf4: number
    readonly singlet_inv_err: number
    readonly singlet_unitarity_err: number
    readonly m_glueball_q8: number
    readonly m_2meson_q8: number
    readonly q8_glueball_max_p_2meson: number
    readonly q8_glueball_pure_control_p_2meson: number
    readonly q8_scatter_max_p_scatter: number
    readonly q8_scatter_max_s_ent: number
    readonly q8_scatter_free_control_s_ent: number
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): { data: RustArtifact; raw: string } {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing Rust output artifact at ${opts.rustJsonPath}. Generate it with cargo run --release --manifest-path code/compute/physics/dynamical-gauge-fermion-3d-rust/Cargo.toml -- --full`,
  )
  const st = statSync(opts.rustJsonPath)
  assert(st.isFile() && st.size > 500, `Invalid artifact file at ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const data = JSON.parse(raw) as RustArtifact
  if (!opts.allowSmoke) {
    assert(
      data.mode === 'full',
      `Refusing non-full artifact (mode=${data.mode}). Pass --allow-smoke only for quick smoke runs.`,
    )
  }
  return { data, raw }
}

// =================================================================================================
// Q_8 GROUP + GATE DGFS-G1: 32-DIM NON-ABELIAN GAUGE-FERMION QCA & 4-VERTEX MESON SCATTERING
// =================================================================================================

function q8Mul(g: number, h: number): number {
  const sg = g % 2
  const sh = h % 2
  const ag = Math.floor(g / 2)
  const ah = Math.floor(h / 2)
  let p0 = 0
  let p1 = 0
  if (ag === 0) {
    p0 = 0
    p1 = ah
  } else if (ah === 0) {
    p0 = 0
    p1 = ag
  } else if (ag === ah) {
    p0 = 1
    p1 = 0
  } else if (ag === 1 && ah === 2) {
    p0 = 0
    p1 = 3
  } else if (ag === 2 && ah === 3) {
    p0 = 0
    p1 = 1
  } else if (ag === 3 && ah === 1) {
    p0 = 0
    p1 = 2
  } else if (ag === 2 && ah === 1) {
    p0 = 1
    p1 = 3
  } else if (ag === 3 && ah === 2) {
    p0 = 1
    p1 = 1
  } else {
    p0 = 1
    p1 = 2
  }
  const s = (sg + sh + p0) % 2
  return (2 * p1 + s) % 8
}

function q8Inv(g: number): number {
  const invTable = [0, 1, 3, 2, 5, 4, 7, 6]
  return invTable[g]!
}

function q8Mat(g: number): CMat {
  switch (g) {
    case 0:
      return [
        [C1, C0],
        [C0, C1],
      ]
    case 1:
      return [
        [cpx(-1), C0],
        [C0, cpx(-1)],
      ]
    case 2:
      return [
        [CI, C0],
        [C0, cpx(0, -1)],
      ]
    case 3:
      return [
        [cpx(0, -1), C0],
        [C0, CI],
      ]
    case 4:
      return [
        [C0, C1],
        [cpx(-1), C0],
      ]
    case 5:
      return [
        [C0, cpx(-1)],
        [C1, C0],
      ]
    case 6:
      return [
        [C0, CI],
        [CI, C0],
      ]
    default:
      return [
        [C0, cpx(0, -1)],
        [cpx(0, -1), C0],
      ]
  }
}

function dgfsIdx(v: number, c: number, u: number): number {
  return (v * 2 + c) * 8 + u
}

function buildDgfsLocalGauge(v: number, g: number): CMat {
  const out = zerosC(32)
  const gm = q8Mat(g)
  const gInv = q8Inv(g)
  for (let v1 = 0; v1 < 2; v1++) {
    for (let c1 = 0; c1 < 2; c1++) {
      for (let u1 = 0; u1 < 8; u1++) {
        for (let c2 = 0; c2 < 2; c2++) {
          for (let u2 = 0; u2 < 8; u2++) {
            const uTarget = v === 0 ? q8Mul(g, u2) : q8Mul(u2, gInv)
            if (u1 !== uTarget) continue
            const amp = v1 === v ? gm[c1]![c2]! : c1 === c2 ? C1 : C0
            out[dgfsIdx(v1, c1, u1)]![dgfsIdx(v1, c2, u2)] = amp
          }
        }
      }
    }
  }
  return out
}

function buildDgfsHCov(): CMat {
  const out = zerosC(32)
  for (let u = 0; u < 8; u++) {
    const um = q8Mat(u)
    const umDag = dagC(um)
    for (let c1 = 0; c1 < 2; c1++) {
      for (let c2 = 0; c2 < 2; c2++) {
        out[dgfsIdx(0, c1, u)]![dgfsIdx(1, c2, u)] = um[c1]![c2]!
        out[dgfsIdx(1, c1, u)]![dgfsIdx(0, c2, u)] = umDag[c1]![c2]!
      }
    }
  }
  return out
}

function buildDgfsHBare(): CMat {
  const out = zerosC(32)
  for (let u = 0; u < 8; u++) {
    for (let c = 0; c < 2; c++) {
      out[dgfsIdx(0, c, u)]![dgfsIdx(1, c, u)] = C1
      out[dgfsIdx(1, c, u)]![dgfsIdx(0, c, u)] = C1
    }
  }
  return out
}

function mesonAmp(psiX: readonly [Cpx, Cpx], psiY: readonly [Cpx, Cpx], uXY: CMat): Cpx {
  let acc = C0
  for (let c1 = 0; c1 < 2; c1++) {
    for (let c2 = 0; c2 < 2; c2++) {
      acc = cAdd(acc, cMulClean(cConj(psiX[c1]!), cMulClean(uXY[c1]![c2]!, psiY[c2]!)))
    }
  }
  return acc
}

function mulVec2(m: CMat, v: readonly [Cpx, Cpx]): [Cpx, Cpx] {
  return [
    cAdd(cMulClean(m[0]![0]!, v[0]), cMulClean(m[0]![1]!, v[1])),
    cAdd(cMulClean(m[1]![0]!, v[0]), cMulClean(m[1]![1]!, v[1])),
  ]
}

function gate1Q8NonAbelianQcaAndMesons(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Q_8 closure, unitarity, det = 1, and non-Abelian [mat(2), mat(4)]
  let maxClosureErr = 0
  let maxQ8UnitErr = 0
  let maxQ8DetErr = 0
  for (let g = 0; g < 8; g++) {
    const mg = q8Mat(g)
    maxQ8UnitErr = Math.max(maxQ8UnitErr, unitarityErrC(mg))
    maxQ8DetErr = Math.max(maxQ8DetErr, cAbs(cSub(det2C(mg), C1)))
    for (let h = 0; h < 8; h++) {
      const prod = mulC(mg, q8Mat(h))
      const tab = q8Mat(q8Mul(g, h))
      maxClosureErr = Math.max(maxClosureErr, frobNormC(subC(prod, tab)))
    }
  }
  const q8CommNorm = commNormC(q8Mat(2), q8Mat(4))
  assert(maxClosureErr < 1e-14, `Q8 closure err ${maxClosureErr}`)
  assert(maxQ8UnitErr < 1e-14, `Q8 unitarity err ${maxQ8UnitErr}`)
  assert(maxQ8DetErr < 1e-14, `Q8 det err ${maxQ8DetErr}`)
  assert(Math.abs(q8CommNorm - 2 * Math.SQRT2) < 1e-13, `Q8 [i,j] norm mismatch: ${q8CommNorm}`)

  // 2. Full 32x32 covariant QCA G_v(g), H_cov, U_cov(theta) vs bare hopping H_bare, U_bare(theta)
  const hCov = buildDgfsHCov()
  const hBare = buildDgfsHBare()
  assert(hermiticityErrC(hCov) < 1e-14, '32-dim H_cov must be Hermitian')
  assert(frobNormC(subC(mulC(hCov, hCov), eyeC(32))) < 1e-14, '32-dim H_cov^2 = I failed')

  let maxGUnitErr = 0
  let maxGVertCommErr = 0
  let maxHcovCommErr = 0
  let maxUcovCommErr = 0
  const gauges0 = Array.from({ length: 8 }, (_, g) => buildDgfsLocalGauge(0, g))
  const gauges1 = Array.from({ length: 8 }, (_, g) => buildDgfsLocalGauge(1, g))
  const thetas = [0.37, 1.05]

  for (let g = 0; g < 8; g++) {
    const g0 = gauges0[g]!
    const g1 = gauges1[g]!
    maxGUnitErr = Math.max(maxGUnitErr, unitarityErrC(g0), unitarityErrC(g1))
    maxHcovCommErr = Math.max(maxHcovCommErr, commNormC(g0, hCov), commNormC(g1, hCov))
    for (let h = 0; h < 8; h++) {
      maxGVertCommErr = Math.max(maxGVertCommErr, commNormC(g0, gauges1[h]!))
      const prod0 = mulC(g0, gauges0[h]!)
      assert(frobNormC(subC(prod0, gauges0[q8Mul(g, h)]!)) < 1e-14, 'G_0 homomorphism failed')
    }
    for (const th of thetas) {
      const uCov = subC(scaleC(eyeC(32), cpx(Math.cos(th))), scaleC(hCov, cpx(0, Math.sin(th))))
      assert(unitarityErrC(uCov) < 1e-14, '32-dim U_cov unitarity failed')
      maxUcovCommErr = Math.max(maxUcovCommErr, commNormC(g0, uCov), commNormC(g1, uCov))
    }
  }
  const g0NonAbelian = commNormC(gauges0[2]!, gauges0[4]!)
  const uBare037 = subC(scaleC(eyeC(32), cpx(Math.cos(0.37))), scaleC(hBare, cpx(0, Math.sin(0.37))))
  const bareHViolation = commNormC(gauges0[2]!, hBare)
  const bareUViolation = commNormC(gauges0[2]!, uBare037)
  assert(maxGUnitErr < 1e-14, `G_v(g) unitarity err ${maxGUnitErr}`)
  assert(maxGVertCommErr < 1e-14, `[G_0, G_1] err ${maxGVertCommErr}`)
  assert(maxHcovCommErr < 1e-13, `[G_v, H_cov] err ${maxHcovCommErr}`)
  assert(maxUcovCommErr < 1e-13, `[G_v, U_cov] err ${maxUcovCommErr}`)
  assert(g0NonAbelian > 1.0, `G_0 non-Abelian commutator must exceed 1, got ${g0NonAbelian}`)
  assert(bareHViolation > 1.0, `Bare H_bare Gauss violation too small: ${bareHViolation}`)
  assert(bareUViolation > 0.5, `Bare U_bare Gauss violation too small: ${bareUViolation}`)

  // 3. 4-vertex Q_8 color-singlet 2-meson direct + rearranged invariance vs negative controls
  const psiX: [Cpx, Cpx] = [cpx(0.6, 0.2), cpx(-0.3, 0.7)]
  const psiY: [Cpx, Cpx] = [cpx(0.4, -0.5), cpx(0.8, 0.1)]
  const psiZ: [Cpx, Cpx] = [cpx(-0.5, 0.4), cpx(0.2, 0.9)]
  const psiW: [Cpx, Cpx] = [cpx(0.7, 0.3), cpx(-0.6, 0.2)]
  const uXY = q8Mat(2)
  const uZW = q8Mat(4)
  const uXZ = q8Mat(6)
  const uYW = q8Mat(3)
  const alpha = cpx(0.75, -0.25)
  const beta = cpx(0.4, 0.55)
  const baseAmp = cAdd(
    cMulClean(alpha, cMulClean(mesonAmp(psiX, psiY, uXY), mesonAmp(psiZ, psiW, uZW))),
    cMulClean(beta, cMulClean(mesonAmp(psiX, psiZ, uXZ), mesonAmp(psiY, psiW, uYW))),
  )
  let maxTwoMesonInvErr = 0
  for (const gx of [0, 2, 5]) {
    for (const gy of [1, 4, 6]) {
      for (const gz of [2, 7]) {
        for (const gw of [3, 4]) {
          const mgx = q8Mat(gx)
          const mgy = q8Mat(gy)
          const mgz = q8Mat(gz)
          const mgw = q8Mat(gw)
          const pX = mulVec2(mgx, psiX)
          const pY = mulVec2(mgy, psiY)
          const pZ = mulVec2(mgz, psiZ)
          const pW = mulVec2(mgw, psiW)
          const gXY = mulC(mulC(mgx, uXY), dagC(mgy))
          const gZW = mulC(mulC(mgz, uZW), dagC(mgw))
          const gXZ = mulC(mulC(mgx, uXZ), dagC(mgz))
          const gYW = mulC(mulC(mgy, uYW), dagC(mgw))
          const trAmp = cAdd(
            cMulClean(alpha, cMulClean(mesonAmp(pX, pY, gXY), mesonAmp(pZ, pW, gZW))),
            cMulClean(beta, cMulClean(mesonAmp(pX, pZ, gXZ), mesonAmp(pY, pW, gYW))),
          )
          maxTwoMesonInvErr = Math.max(maxTwoMesonInvErr, cAbs(cSub(trAmp, baseAmp)))
        }
      }
    }
  }
  const upCol: [Cpx, Cpx] = [C1, C0]
  const id2 = eyeC(2)
  const unpairedDiff = cSub(mulVec2(q8Mat(2), upCol)[0], upCol[0])
  const frozenBase = cMulClean(mesonAmp(upCol, upCol, id2), mesonAmp(upCol, upCol, id2))
  const frozenTrans = cMulClean(
    mesonAmp(mulVec2(q8Mat(2), upCol), upCol, id2),
    mesonAmp(mulVec2(q8Mat(4), upCol), upCol, id2),
  )
  const frozenViolation = cAbs(cSub(frozenTrans, frozenBase))
  assert(maxTwoMesonInvErr < 1e-14, `2-meson gauge invariance err ${maxTwoMesonInvErr}`)
  assert(cAbs(unpairedDiff) > 0.5, 'Unpaired spinor gauge rotation must break invariance')
  assert(frozenViolation > 0.5, `Frozen-link 2-meson control must break invariance: ${frozenViolation}`)

  // 4. Rust Part 2 D4 2-triangle Q8 QCA structural cross-checks
  const p2 = art.part2_d4_butterfly_q8_qca
  assert(p2.q8_closure_pairs === 64, `Expected 64 Q8 pairs, got ${p2.q8_closure_pairs}`)
  assert(p2.q8_max_closure_err < 1e-14, `Rust Q8 closure err ${p2.q8_max_closure_err}`)
  assert(p2.q8_max_unitarity_err < 1e-14, `Rust Q8 unitarity err ${p2.q8_max_unitarity_err}`)
  assert(p2.q8_max_det_err < 1e-14, `Rust Q8 det err ${p2.q8_max_det_err}`)
  assert(
    Math.abs(p2.q8_xz_comm_frob - q8CommNorm) < 1e-12,
    `Rust vs TS Q8 [i,j] norm mismatch: ${p2.q8_xz_comm_frob} vs ${q8CommNorm}`,
  )
  assert(p2.micro_q8_probes >= 4, `Expected >= 4 micro Q8 probes, got ${p2.micro_q8_probes}`)
  assert(p2.micro_q8_comm_err < 1e-12, `Rust micro Q8 comm err ${p2.micro_q8_comm_err}`)
  assert(p2.micro_bare_comm_err > 0.5, `Rust micro bare comm err ${p2.micro_bare_comm_err}`)
  assert(p2.dim_tree_singlet_nf4 === 1192, `Expected dim_tree_singlet_nf4 = 1192, got ${p2.dim_tree_singlet_nf4}`)
  assert(p2.singlet_inv_err < 1e-12, `Rust Q8 singlet inv err ${p2.singlet_inv_err}`)
  assert(p2.singlet_unitarity_err < 1e-12, `Rust Q8 singlet unitarity err ${p2.singlet_unitarity_err}`)

  recordGate(
    'DGFS-G1',
    'Tier A/B',
    '32-Dim Q_8 Matter-Link QCA, 4-Vertex Meson Invariance & D_4 Butterfly Q_8 Audit',
    true,
    `32x32 [G,H_cov]=${maxHcovCommErr.toExponential(1)} [G,U_cov]=${maxUcovCommErr.toExponential(1)} vs bare=${bareHViolation.toFixed(2)}, 2-meson Q_8^4 err=${maxTwoMesonInvErr.toExponential(1)}, Rust D_4 dim=${p2.dim_tree_singlet_nf4} Q8_comm=${p2.micro_q8_comm_err.toExponential(1)} vs bare=${p2.micro_bare_comm_err.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE DGFS-G2: INDEPENDENT TS 3D OPEN-BOOK 0-LINK CONTROL & PART 1 EXP A MESON SCATTERING
// =================================================================================================

function solveIndependent3dOpenBookFreeControlTs(mQuark: number, tHop: number): number {
  const nSites = 6
  const sublattice = [1, -1, 1, -1, -1, 1]
  const edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [0, 3],
    [0, 4],
    [4, 5],
    [3, 5],
  ]

  const h1p: number[][] = Array.from({ length: nSites }, () => Array.from({ length: nSites }, () => 0))
  for (let v = 0; v < nSites; v++) h1p[v]![v] = sublattice[v]! > 0 ? mQuark : -mQuark
  for (const [u, v] of edges) {
    h1p[u]![v] = tHop
    h1p[v]![u] = tHop
  }
  const eig1p = realSymJacobiEigh(h1p)
  assert(eig1p.maxResid < 1e-12, `TS 6x6 free 1p Jacobi residual ${eig1p.maxResid}`)

  const freeStates: number[] = []
  const freeIdx = new Map<number, number>()
  for (let fm = 0; fm < 64; fm++) {
    let ones = 0
    for (let b = 0; b < 6; b++) if (((fm >> b) & 1) === 1) ones++
    if (ones === 3) {
      freeIdx.set(fm, freeStates.length)
      freeStates.push(fm)
    }
  }
  assert(freeStates.length === 20, `Expected C(6,3)=20 free states, got ${freeStates.length}`)

  const jwSign = (fm: number, i: number, j: number): number => {
    const lo = Math.min(i, j)
    const hi = Math.max(i, j)
    let parity = 0
    for (let k = lo + 1; k < hi; k++) if (((fm >> k) & 1) === 1) parity++
    return parity % 2 === 0 ? 1 : -1
  }

  const h20: number[][] = Array.from({ length: 20 }, () => Array.from({ length: 20 }, () => 0))
  for (let col = 0; col < 20; col++) {
    const fm = freeStates[col]!
    let diag = 0
    for (let v = 0; v < nSites; v++) {
      const n = (fm >> v) & 1
      diag += sublattice[v]! > 0 ? mQuark * n : mQuark * (1 - n)
    }
    h20[col]![col] = diag
    for (const [u, v] of edges) {
      const nu = (fm >> u) & 1
      const nv = (fm >> v) & 1
      if (nu === 0 && nv === 1) {
        const s = jwSign(fm, u, v)
        const nf = (fm | (1 << u)) & ~(1 << v)
        const row = freeIdx.get(nf)!
        h20[row]![col] = (h20[row]![col] ?? 0) + tHop * s
      }
      if (nu === 1 && nv === 0) {
        const s = jwSign(fm, v, u)
        const nf = (fm & ~(1 << u)) | (1 << v)
        const row = freeIdx.get(nf)!
        h20[row]![col] = (h20[row]![col] ?? 0) + tHop * s
      }
    }
  }
  const eig20 = realSymJacobiEigh(h20)
  assert(eig20.maxResid < 1e-12, `TS 20x20 free 3-body Jacobi residual ${eig20.maxResid}`)

  const target2p = eig20.evals[0]! + (eig1p.evals[3]! - eig1p.evals[2]!) + (eig1p.evals[4]! - eig1p.evals[1]!)
  let minErr = Number.POSITIVE_INFINITY
  for (const e of eig20.evals) minErr = Math.min(minErr, Math.abs(e - target2p))
  return minErr
}

function gate2Su23dQcaAndMesonScattering(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_3d_open_book_su2_qca
  assert(p1.n_sites === 6 && p1.n_edges === 7 && p1.n_plaquettes === 2, '3D open-book topology mismatch')
  assert(p1.dim_phys_b0 === 677, `Expected dim_phys_b0 = 677, got ${p1.dim_phys_b0}`)
  assert(p1.max_basis_orthonorm_err < 1e-12, `Orthonorm err ${p1.max_basis_orthonorm_err}`)
  assert(p1.max_basis_gauss_err < 1e-13, `Basis Gauss err ${p1.max_basis_gauss_err}`)
  assert(p1.max_singlet_leakage_err < 1e-12, `Singlet leakage err ${p1.max_singlet_leakage_err}`)
  assert(p1.max_gate_unitarity_err < 1e-12, `Gate unitarity err ${p1.max_gate_unitarity_err}`)
  assert(p1.u_gf_unitarity_err < 1e-12, `U_gf unitarity err ${p1.u_gf_unitarity_err}`)
  assert(p1.u_gf_reversal_err < 1e-12, `U_gf reversal err ${p1.u_gf_reversal_err}`)
  assert(p1.micro_nonsinglet_probes === 8, `Expected 8 non-singlet probes, got ${p1.micro_nonsinglet_probes}`)
  assert(
    p1.micro_min_probe_gauss_norm > 0.5 && p1.micro_min_gen_gauss_norm > 0.5,
    '3D SU(2) non-singlet probes must carry strong Gauss charges',
  )
  assert(p1.micro_u_gf_gauss_comm_err < 1e-12, `3D SU(2) [U_gf, G] err ${p1.micro_u_gf_gauss_comm_err}`)
  assert(p1.micro_u_bare_gauss_comm_err > 0.1, `3D bare-U Gauss violation too small: ${p1.micro_u_bare_gauss_comm_err}`)
  assert(p1.light_cone_dist2_err < 1e-13, `1-hop light-cone violation: ${p1.light_cone_dist2_err}`)
  assert(p1.bare_parity_freeze_cross_prob < 1e-13, `Bare parity freeze violated: ${p1.bare_parity_freeze_cross_prob}`)
  assert(p1.dyn_parity_lift_cross_prob > 0.2, `Dynamical parity lift too weak: ${p1.dyn_parity_lift_cross_prob}`)

  // Independent TS 20x20 0-link free-fermion two-body additive check on the identical 6-site graph
  const tsFreeErr = solveIndependent3dOpenBookFreeControlTs(p1.m_quark, p1.t_hop)
  assert(tsFreeErr < 1e-12, `TS 0-link 20x20 2-body additivity error ${tsFreeErr}`)
  assert(p1.zero_link_free_2body_err < 1e-12, `Rust 0-link 2-body error ${p1.zero_link_free_2body_err}`)
  assert(p1.e_2meson < 2.5, `Expected dressed 2-meson eigenenergy < 2.5, got ${p1.e_2meson}`)
  assert(
    Math.abs(Math.abs(p1.e_2meson - p1.e_vac - 2 * p1.m_meson) - p1.two_meson_gauge_shift) < 1e-12,
    'Dressed 2-meson gauge shift mismatch',
  )
  assert(p1.two_meson_gauge_shift > 0.1, `Expected dressed 2-meson shift > 0.1, got ${p1.two_meson_gauge_shift}`)

  // Experiment A: real-time meson-meson scattering & non-Abelian entanglement
  const expA = p1.exp_a_meson_scattering
  assert(expA.init_gauss_err < 1e-13, `Exp A init Gauss err ${expA.init_gauss_err}`)
  assert(expA.init_s_ent < 1e-12, `Exp A init entanglement must be 0, got ${expA.init_s_ent}`)
  assert(expA.min_singlet_purity > 1 - 1e-11, `Exp A singlet purity dropped: ${expA.min_singlet_purity}`)
  assert(expA.max_p_scatter > 0.2, `Exp A scattering prob too low: ${expA.max_p_scatter}`)
  assert(expA.max_p_rearranged > 0.02, `Exp A rearranged channel prob too low: ${expA.max_p_rearranged}`)
  assert(expA.max_s_ent > 1.0 && expA.final_s_ent > 1.0, `Exp A entanglement too low: ${expA.max_s_ent}`)
  assert(expA.free_control_s_ent < 1e-11, `Exp A free control entanglement must vanish: ${expA.free_control_s_ent}`)

  recordGate(
    'DGFS-G2',
    'Tier B',
    '3D 2-Plaquette SU(2) QCA Unitarity, Light Cone, Parity Lift & Meson Scattering',
    true,
    `dim=677 U_err=${p1.u_gf_unitarity_err.toExponential(1)} [U_gf,G]=${p1.micro_u_gf_gauss_comm_err.toExponential(1)} vs bare=${p1.micro_u_bare_gauss_comm_err.toFixed(3)}, lift=${p1.dyn_parity_lift_cross_prob.toFixed(4)} vs 0, ExpA P_scat=${expA.max_p_scatter.toFixed(4)} P_rear=${expA.max_p_rearranged.toFixed(4)} S_ent=${expA.max_s_ent.toFixed(3)} vs free=${expA.free_control_s_ent.toExponential(1)}, TS 0-link err=${tsFreeErr.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE DGFS-G3: INDEPENDENT TS STRING-BREAKING MODEL & PART 1 EXP B CROSS-CHECK
// =================================================================================================

function gate3StringBreaking(art: RustArtifact): void {
  const t0 = performance.now()

  // Independent TS 2x2 matrix model checks matching Lean Theorem 3
  const sigma = 0.975
  const m = 1.0
  const vSb = 0.075
  const rSb = (2 * m) / sigma
  const radii = [1.0, 2.0, rSb, 3.0, 5.0]
  for (const r of radii) {
    const tr = sigma * r + 2 * m
    const disc = Math.hypot(sigma * r - 2 * m, 2 * vSb)
    const eMinus = (tr - disc) / 2
    const ePlus = (tr + disc) / 2
    assert(eMinus < Math.min(sigma * r, 2 * m), `Saturation failed at r=${r}`)
    assert(ePlus - eMinus >= 2 * Math.abs(vSb) - 1e-15, `Avoided gap bound failed at r=${r}`)
    // Sylvester PosDef check on H_sb(r) - (E_- - eps) I for eps = 1e-6
    const eps = 1e-6
    const shift = eMinus - eps
    const a00 = sigma * r - shift
    const a11 = 2 * m - shift
    const det = a00 * a11 - vSb * vSb
    assert(a00 > 0 && det > 0, `Sylvester PosDef failed at r=${r}`)
    if (sigma * r > 2 * m) {
      const asymLower = 2 * m - (vSb * vSb) / (sigma * r - 2 * m)
      assert(eMinus >= asymLower - 1e-15 && eMinus < 2 * m, `Screening bound failed at r=${r}`)
    }
  }
  const gapAtThresh = Math.hypot(sigma * rSb - 2 * m, 2 * vSb)
  assert(Math.abs(gapAtThresh - 2 * Math.abs(vSb)) < 1e-14, 'Exact threshold gap mismatch')

  // Real-time 2x2 unitary evolution at threshold r = rSb
  let maxUnitaryOscErr = 0
  for (const tVal of [0.5, 2.5, Math.PI / (2 * vSb)]) {
    // At r = r_sb, H_sb = (2m) I + V sigma_x, so exp(-i H t) = e^{-i 2m t} (cos(Vt) I - i sin(Vt) sigma_x)
    const c = Math.cos(vSb * tVal)
    const s = Math.sin(vSb * tVal)
    const uTh: CMat = [
      [cpx(c), cpx(0, -s)],
      [cpx(0, -s), cpx(c)],
    ]
    assert(unitarityErrC(uTh) < 1e-14, 'TS 2x2 SB unitary err')
    maxUnitaryOscErr = Math.max(maxUnitaryOscErr, Math.abs(cNormSq(uTh[1]![0]!) - s * s))
  }
  assert(maxUnitaryOscErr < 1e-14, 'TS 2x2 SB P(t) mismatch')

  // Part 1 Exp B Rust cross-check
  const expB = art.part1_3d_open_book_su2_qca.exp_b_string_breaking
  assert(
    Math.abs(expB.r_sb_threshold - (2 * expB.m_sb) / expB.sigma_sb) < 1e-12,
    'Exp B threshold formula mismatch',
  )
  assert(expB.distances.length === 3, `Expected 3 distances in Exp B, got ${expB.distances.length}`)
  const d1 = expB.distances[0]!
  const d2 = expB.distances[1]!
  const d3 = expB.distances[2]!
  assert(d1.r === 1 && d2.r === 2 && d3.r === 3, 'Exp B distance order mismatch')
  for (const d of expB.distances) {
    assert(d.max_gauss_err < 1e-13, `Exp B r=${d.r} Gauss err ${d.max_gauss_err}`)
  }
  assert(d1.n_pair < 0.2 && d2.n_pair < 0.2 && d3.n_pair > 0.8, 'Exp B pair jump across threshold failed')
  assert(d2.n_links > 1.5 && d3.n_links < 0.5, 'Exp B flux-link drop across string breaking failed')
  assert(d3.v_dyn < d3.v_quenched - 0.5, 'Exp B V_dyn(3) must saturate well below quenched V_quenched(3)')
  assert(expB.crossing_scan.length >= 6, 'Expected >= 6 crossing_scan points')
  assert(
    expB.crossing_scan.some((row) => Math.abs(row.g_sq - (16 * expB.m_sb) / 9) < 1e-12),
    'Exp B crossing_scan must include exact threshold g_sq = 16 * m_sb / 9',
  )
  assert(expB.avoided_gap_min > 0.05, `Exp B avoided_gap_min too small: ${expB.avoided_gap_min}`)
  assert(expB.quenched_gap_min < 1e-12, `Quenched crossing gap must vanish, got ${expB.quenched_gap_min}`)
  assert(expB.realtime_max_p_broken > 0.05, `Exp B realtime broken prob too small: ${expB.realtime_max_p_broken}`)
  assert(expB.realtime_max_n_pair > 0.2, `Exp B realtime pair density too small: ${expB.realtime_max_n_pair}`)
  assert(expB.realtime_quenched_p_broken < 1e-12, `Exp B quenched breaking prob must be 0`)

  recordGate(
    'DGFS-G3',
    'Tier A/B',
    'Dynamical String Breaking, Avoided Crossing & Potential Saturation',
    true,
    `TS 2x2 threshold gap=2|V|=${gapAtThresh.toFixed(3)} P_err=${maxUnitaryOscErr.toExponential(1)}, Rust ExpB V_dyn=[${d1.v_dyn.toFixed(3)},${d2.v_dyn.toFixed(3)},${d3.v_dyn.toFixed(3)}] vs V_q=[${d1.v_quenched.toFixed(3)},${d2.v_quenched.toFixed(3)},${d3.v_quenched.toFixed(3)}], n_pair(r=3)=${d3.n_pair.toFixed(3)}, avoided_gap=${expB.avoided_gap_min.toFixed(4)}, rt_P=${expB.realtime_max_p_broken.toFixed(4)} vs q=0`,
    t0,
  )
}

// =================================================================================================
// GATE DGFS-G4: INDEPENDENT TS GLUEBALL DECAY ALGEBRA & PART 1/2 GLUEBALL + Q_8 SCATTERING CHECKS
// =================================================================================================

function gate4GlueballDecayAndQ8HadronPhysics(art: RustArtifact): void {
  const t0 = performance.now()

  // 1. Independent TS 4x4 plaquette+matter transition powers matching Lean Theorem 4
  const beta = 0.45
  const mG = 8.27
  const e1M = 2.21
  const e2M = 4.42
  const tHop = 0.7
  const buildGlueHam4 = (t: number): number[][] => [
    [0, -beta, 0, 0],
    [-beta, mG, t, 0],
    [0, t, e1M, t],
    [0, 0, t, e2M],
  ]
  const matMulR = (a: number[][], b: number[][]): number[][] => {
    const n = a.length
    const out = Array.from({ length: n }, () => Array.from({ length: n }, () => 0))
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < n; k++) {
        for (let j = 0; j < n; j++) {
          out[i]![j]! += a[i]![k]! * b[k]![j]!
        }
      }
    }
    return out
  }
  const hAct = buildGlueHam4(tHop)
  const hAct2 = matMulR(hAct, hAct)
  assert(Math.abs(hAct[3]![1]!) === 0, '(H^1)[3][1] must be 0')
  assert(Math.abs(hAct2[3]![1]! - tHop * tHop) < 1e-14, '(H^2)[3][1] must equal tHop^2')

  const hPure = buildGlueHam4(0)
  let hPurePow: number[][] = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => (i === j ? 1 : 0)),
  )
  for (let k = 0; k <= 8; k++) {
    assert(Math.abs(hPurePow[3]![1]!) === 0 && Math.abs(hPurePow[3]![0]!) === 0, `Pure-gauge H(0)^${k} leakage`)
    hPurePow = matMulR(hPurePow, hPure)
  }

  // 2. Independent TS 3x3 unitary U_decay(theta) matching Lean Theorem 4
  const sInv2 = 1 / Math.SQRT2
  const kDecay: CMat = [
    [C0, cpx(sInv2), C0],
    [cpx(sInv2), C0, cpx(sInv2)],
    [C0, cpx(sInv2), C0],
  ]
  const k2 = mulC(kDecay, kDecay)
  const k3 = mulC(k2, kDecay)
  assert(hermiticityErrC(kDecay) < 1e-14, 'K_decay Hermiticity failed')
  assert(frobNormC(subC(k3, kDecay)) < 1e-14, 'K_decay^3 = K_decay failed')
  let maxGlueUErr = 0
  for (const th of [0, 0.91, Math.PI]) {
    const uDec = subC(
      addC(eyeC(3), scaleC(k2, cpx(Math.cos(th) - 1))),
      scaleC(kDecay, cpx(0, Math.sin(th))),
    )
    maxGlueUErr = Math.max(maxGlueUErr, unitarityErrC(uDec))
    const p20 = cNormSq(uDec[2]![0]!)
    const exact = Math.pow((1 - Math.cos(th)) / 2, 2)
    assert(Math.abs(p20 - exact) < 1e-14, `U_decay(${th}) prob mismatch: ${p20} vs ${exact}`)
    if (th === Math.PI) assert(Math.abs(p20 - 1) < 1e-14, 'U_decay(pi) must hit 1')
    if (th === 0) assert(p20 === 0, 'U_decay(0) must be 0')
  }
  assert(maxGlueUErr < 1e-14, `3x3 U_decay unitarity err ${maxGlueUErr}`)

  // 3. Part 1 Exp C & Part 2 D4 Q8 hadron physics cross-checks
  const expC = art.part1_3d_open_book_su2_qca.exp_c_glueball_decay
  const twoMesonThresh = 2 * art.part1_3d_open_book_su2_qca.m_meson
  assert(expC.m_glueball_diag > twoMesonThresh, 'Exp C glueball mass must exceed 2 * m_meson')
  assert(Math.abs(expC.m_glueball_pure - 6.0) < 1e-10, `Pure glueball mass mismatch: ${expC.m_glueball_pure}`)
  assert(expC.init_singlet_err < 1e-13, `Exp C init singlet err ${expC.init_singlet_err}`)
  assert(expC.max_p_2meson > 0.1, `Exp C max P(G -> 2M) too low: ${expC.max_p_2meson}`)
  assert(expC.min_survival < 0.05, `Exp C glueball should decay cleanly: survival=${expC.min_survival}`)
  assert(expC.max_n_pairs > 1.0, `Exp C max_n_pairs too low: ${expC.max_n_pairs}`)
  assert(expC.pure_gauge_control_p_2meson < 1e-12, 'Exp C pure-gauge control must have zero decay')

  const p2 = art.part2_d4_butterfly_q8_qca
  assert(p2.m_2meson_q8 < 6.0, `Part 2 Q8 2-meson energy must reflect adjoint u4^-1 orientation (< 6.0), got ${p2.m_2meson_q8}`)
  assert(p2.m_glueball_q8 > p2.m_2meson_q8 + 2.0, 'Part 2 Q8 glueball must lie well above 2-meson threshold')
  assert(p2.q8_glueball_max_p_2meson > 0.1, `Part 2 Q8 glueball decay too low: ${p2.q8_glueball_max_p_2meson}`)
  assert(p2.q8_glueball_pure_control_p_2meson < 1e-12, 'Part 2 Q8 pure-gauge control must be 0')
  assert(p2.q8_scatter_max_p_scatter > 0.2, `Part 2 Q8 scattering prob too low: ${p2.q8_scatter_max_p_scatter}`)
  assert(p2.q8_scatter_max_s_ent > 1.0, `Part 2 Q8 scattering entropy too low: ${p2.q8_scatter_max_s_ent}`)
  assert(p2.q8_scatter_free_control_s_ent < 1e-12, 'Part 2 Q8 free control entropy must be 0')

  recordGate(
    'DGFS-G4',
    'Tier A/B',
    'Glueball-to-Two-Meson Decay & D_4 Q_8 Scattering Physics vs Pure/Free Controls',
    true,
    `TS 4x4 H^2=${hAct2[3]![1]!.toFixed(2)} U_decay(pi)=1 U_err=${maxGlueUErr.toExponential(1)}, Rust ExpC M_G=${expC.m_glueball_diag.toFixed(3)}>2M_pi=${twoMesonThresh.toFixed(3)} P_2M=${expC.max_p_2meson.toFixed(4)} vs pure=0, D_4 Q_8 P_G2M=${p2.q8_glueball_max_p_2meson.toFixed(4)} S_scat=${p2.q8_scatter_max_s_ent.toFixed(3)} vs free=0`,
    t0,
  )
}

// =================================================================================================
// GATE DGFS-G5: LEAN 4 AUDIT, RUST ZERO-DEP/ZERO-PRNG AUDIT & OPEN-SOURCE HYGIENE SCAN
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

  for (const reqImp of [
    'import Vibe.Base.Q8',
    'import Vibe.Base.LinearAlgebra',
    'import Vibe.Base.MathlibBridges',
    'import Vibe.BareUMultiBodySpin1',
  ]) {
    assert(leanCode.includes(reqImp), `Missing required Lean import: ${reqImp}`)
  }
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing set_option autoImplicit false')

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
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found`)
  }

  const expectedHeadlines = [
    'thm_dgfs_q8_nonabelian_gauss_commutation_and_bare_violation',
    'thm_dgfs_color_singlet_meson_and_two_meson_invariance',
    'thm_dgfs_string_breaking_avoided_crossing_and_saturation',
    'thm_dgfs_glueball_meson_decay_and_tier_c_boundary',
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

  // Curated-dep Cargo.toml, zero-PRNG Rust, and required CLI flags audit
  assertCuratedRustCargoToml(cargoRaw, 'dynamical-gauge-fermion-3d-rust/Cargo.toml')
  for (const prngToken of ['rand::', 'StdRng', 'SmallRng', 'xorshift', 'splitmix', 'lcg_']) {
    assert(!rustRaw.toLowerCase().includes(prngToken.toLowerCase()), `Forbidden PRNG token ${prngToken}`)
  }
  for (const flag of ['--smoke', '--full', '--out']) {
    assert(rustRaw.includes(flag), `Missing required CLI flag ${flag} in Rust engine`)
  }

  // Open-source and timeless hygiene scan across all owned files
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['home-path', new RegExp('/' + '(?:Users|home)/[A-Za-z0-9._-]+/')],
    ['private-notes', new RegExp('\\bnote' + '/project/')],
    ['mac-host', new RegExp('\\bMac' + 'Book(?:-[A-Za-z0-9]+)+', 'i')],
    ['local-host', new RegExp('\\b[A-Za-z0-9-]+\\.loc' + 'al(?=[:/\'"`]|$)')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['worktree-path', new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/')],
    ['timeless-prefix', new RegExp('\\bfro' + 'ntier\\b', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['DynamicalGaugeFermionScattering3D.lean', leanRaw],
    ['dynamical-gauge-fermion-3d-rust/src/main.rs', rustRaw],
    ['dynamical-gauge-fermion-3d-rust/Cargo.toml', cargoRaw],
    ['test/verify/dynamical-gauge-fermion-scattering-3d.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'DGFS-G5',
    'Tier A',
    'Lean 4 Static Audit (4 Headline Theorems), Curated-Dep/Zero-PRNG Rust & Hygiene Scan',
    true,
    `4/4 ASCII headline theorems (thm_dgfs_*), 4/4 required Vibe imports, 0 forbidden Lean constructs, curated Cargo deps, 0 PRNGs, 0 hygiene leaks across ${scannedFiles.length} files`,
    t0,
  )
}

// =================================================================================================
// GATE DGFS-G6: EPISTEMIC TIER A/B/C BOUNDARY & RUNTIME / RSS BUDGETS
// =================================================================================================

function gate6EpistemicBoundaryAndBudgets(art: RustArtifact): void {
  const t0 = performance.now()

  const scope = art.epistemic_scope
  assert(
    scope.tier_a_lean_module === 'code/proof/Vibe/DynamicalGaugeFermionScattering3D.lean',
    `Tier A module path mismatch: ${scope.tier_a_lean_module}`,
  )
  assert(
    scope.tier_b_rust_engine === 'code/compute/physics/dynamical-gauge-fermion-3d-rust/src/main.rs',
    `Tier B engine path mismatch: ${scope.tier_b_rust_engine}`,
  )
  assert(
    scope.tier_c_open_boundary.includes('3+1D') &&
      scope.tier_c_open_boundary.includes('SU(3)') &&
      scope.tier_c_open_boundary.includes('QCD') &&
      scope.tier_c_open_boundary.includes('Finite-volume'),
    'Tier C boundary must explicitly separate finite-volume SU(2)/Q8 QLMs from continuum 3+1D SU(3) QCD',
  )

  const p1 = art.part1_3d_open_book_su2_qca
  const p2 = art.part2_d4_butterfly_q8_qca
  assert(
    p1.exp_a_meson_scattering.free_control_s_ent < 1e-11 &&
      p1.exp_a_meson_scattering.max_s_ent > 1.0 &&
      p1.exp_b_string_breaking.quenched_gap_min < 1e-12 &&
      p1.exp_b_string_breaking.avoided_gap_min > 0.05 &&
      p1.exp_c_glueball_decay.pure_gauge_control_p_2meson < 1e-12 &&
      p1.exp_c_glueball_decay.max_p_2meson > 0.1 &&
      p2.q8_glueball_max_p_2meson > 0.1,
    '3-tier separation check failed across Exp A / B / C and D4 Q8',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'DGFS-G6',
    'Tier A/B/C',
    'Epistemic Tier A/B/C Boundary & Runtime / RSS Resource Budgets',
    true,
    `3-tier boundary verified (controls=0 vs SU(2)/Q8 scattering S=${p1.exp_a_meson_scattering.max_s_ent.toFixed(3)}, SB gap=${p1.exp_b_string_breaking.avoided_gap_min.toFixed(4)}, G->2M=${p1.exp_c_glueball_decay.max_p_2meson.toFixed(4)}, continuum 3+1D SU(3) QCD explicit Tier C), wall=${wallMs.toFixed(0)} ms (<2000 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1Q8NonAbelianQcaAndMesons(rustArtifact)
gate2Su23dQcaAndMesonScattering(rustArtifact)
gate3StringBreaking(rustArtifact)
gate4GlueballDecayAndQ8HadronPhysics(rustArtifact)
gate5LeanRustAndHygieneAudit(rawRustJson, cliOpts.rustJsonPath)
gate6EpistemicBoundaryAndBudgets(rustArtifact)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (dynamical-gauge-fermion-scattering-3d / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'dynamical-gauge-fermion-scattering-3d',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
