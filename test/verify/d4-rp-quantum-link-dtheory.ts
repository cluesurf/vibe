// =================================================================================================
// 4D D_4 REFLECTION POSITIVITY, 4D CHESSBOARD & SO(5) QUANTUM-LINK D-THEORY VERIFIER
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
//   --allow-smoke       Allow smoke-mode Rust artifact with smoke-appropriate statistical tolerances
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - RQD-G1: Independent TS 4D D_4 L = 4 torus geometry (128 sites, 1,536 links, 4,096 triangles),
//             zero site-straddling links/triangles, 100% half-integer parity-flip negative control,
//             100% perpendicular vertex-disjoint f = 0 root-crossing links and self-reflected
//             crossing triangles, 100% single-hypercube containment, and independent 8x8 Q_8
//             D_4-tetrahedron transfer-matrix T_2 = K K^T PSD cross-check (< 1e-11 vs Rust).
//   - RQD-G2: Independent TS 4x4 SO(5) Dirac Clifford algebra ({Gamma_a, Gamma_b} = 2 delta_ab I),
//             su(2)_L x su(2)_R Lie algebra, exact [L^a, U] = -tau^a U and [R^a, U] = +U tau^a,
//             SU(2) operator reality, quantum determinant = I_4, non-commutativity, and independent
//             64x64 single-triangle SO(5) QLM Hamiltonian cross-check ([H, G_v^a] < 1e-13,
//             continuous irrational SU(2) rotation < 1e-13, bare-link violation, 2T control).
//   - RQD-G3: Independent TS 4-face D_4 tetrahedron 8-dim SU(2) all-singlet sector diagonalization
//             and bipartite von Neumann entanglement cross-check (< 1e-10 vs Rust), plus fail-closed
//             audit of the classical 5D continuous SU(2) Wilson-action slab proxy on D_4 x Z_{L_5}
//             (uniform growth vs {3,4,3,4} decaying warp saturation vs growing-shell control,
//             continuous SU(2) vs discrete 2T freezing, NOT full 5D SO(5) QLM meron QMC).
//   - RQD-G4: Independent TS exact 4D hypercube Q_4 (65,536 states) chessboard bound (J = +0.25
//             compliance vs J = -0.80 staggered negative control violation) and independent 8x8
//             Q_8 root-mirror crossing kernel (beta > 0 PSD vs beta = -2.0 negative control).
//   - RQD-G5: Honest Tier-A / Tier-B / Tier-C epistemic scope ledger audit.
//   - RQD-G6: String-aware Lean 4.35.0 static audit (6 thm_rqd_* theorems, active Vibe.* imports,
//             0 forbidden), zero-dep Cargo, fixed-seed MC + 0-PRNG Parts 1/2A/2B, zero -0.0 JSON,
//             upgraded extractAllComments zero-semicolon check, 24-rule hygiene & budget gates.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Exact Algebraic & Classical 5D Wilson-Slab Proxy Engine):
//   - code/compute/physics/d4-rp-quantum-link-dtheory-rust/src/main.rs
//
// TIER C (Honest Open Analytic Boundaries):
//   - Full 5D SO(5) QLM meron/loop QMC, an unconditional analytic proof of the 5D Coulomb phase
//     (rho_s > 0) on D_4 x Z_{L_5}, SU(3) rishon extension, derivation from bare U, and the 4D
//     continuum Clay mass gap remain open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-rp-quantum-link-dtheory-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/D4ReflectionPositivityAndQuantumLinkDTheory.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-rp-quantum-link-dtheory-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-rp-quantum-link-dtheory-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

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

type TorusRpCheckJson = {
  readonly l: number
  readonly n_sites: number
  readonly n_links: number
  readonly n_triangles: number
  readonly site_straddling_links: number
  readonly site_straddling_triangles: number
  readonly half_int_parity_violations: number
  readonly root_f0_crossing_links: number
  readonly root_f0_non_perp_links: number
  readonly root_f0_shared_crossing_vertices: number
  readonly root_f0_crossing_triangles: number
  readonly root_f0_non_self_reflected_triangles: number
  readonly root_both_mirrors_disjoint: boolean
  readonly hypercube_violations: number
}

type TransferT2CheckJson = {
  readonly beta: number
  readonly k_dim: number
  readonly k_asym_norm: number
  readonly t2_herm_err: number
  readonly t2_lambda_min: number
  readonly t2_lambda_max: number
  readonly os_min_inner_10_obs: number
  readonly os_max_inner_10_obs: number
  readonly all_10_obs_nonneg: boolean
}

type RootKernelCheckJson = {
  readonly beta: number
  readonly dim: number
  readonly herm_err: number
  readonly lambda_min: number
  readonly lambda_max: number
  readonly exact_spin_half_eig: number
  readonly psd_holds: boolean
}

type Chessboard4dCheckJson = {
  readonly n_blocks: number
  readonly n_configs: number
  readonly j_ferro: number
  readonly ferro_log_z_inhom: number
  readonly ferro_mean_log_z_hom: number
  readonly ferro_margin: number
  readonly ferro_bound_holds: boolean
  readonly j_antiferro_ctrl: number
  readonly antiferro_log_z_inhom: number
  readonly antiferro_mean_log_z_hom: number
  readonly antiferro_violation: number
  readonly antiferro_neg_ctrl_violates: boolean
}

type SingleLinkAlgebraJson = {
  readonly link_dim: number
  readonly clifford_max_err: number
  readonly gamma_herm_max_err: number
  readonly su2_lie_max_err: number
  readonly lr_comm_max_err: number
  readonly casimir_sum_err: number
  readonly casimir_diff_err: number
  readonly left_cov_max_err: number
  readonly right_cov_max_err: number
  readonly reality_max_err: number
  readonly quantum_det_err: number
  readonly clifford_decomp_err: number
  readonly noncommutativity_norm: number
}

type SingleTriangleEdJson = {
  readonly hilbert_dim: number
  readonly j_coupling: number
  readonly herm_err: number
  readonly gauss_comm_max_err: number
  readonly continuous_su2_rot_err: number
  readonly bare_link_gauss_err: number
  readonly discrete_2t_irrational_rot_dist: number
  readonly all_singlet_dim: number
  readonly one_source_sector_dim: number
  readonly one_source_e0: number
  readonly one_source_e1: number
  readonly one_source_gap: number
}

type TetrahedronD4EdJson = {
  readonly n_vertices: number
  readonly n_links: number
  readonly n_triangles: number
  readonly full_hilbert_dim: number
  readonly singlet_dim: number
  readonly full_gauss_comm_max_err: number
  readonly singlet_continuous_rot_err: number
  readonly singlet_herm_err: number
  readonly singlet_e0: number
  readonly singlet_e1: number
  readonly singlet_gap: number
  readonly singlet_eigenvalues: readonly number[]
  readonly bipartite_vn_entropy_coupled: number
  readonly bipartite_vn_entropy_static_singlet: number
  readonly dynamical_excess_entropy: number
  readonly bipartite_vn_entropy_decoupled_ctrl: number
}

type FreezingPointJson = {
  readonly beta: number
  readonly su2_warm: number
  readonly su2_cold: number
  readonly su2_hyst: number
  readonly sub2t_warm: number
  readonly sub2t_cold: number
  readonly sub2t_hyst: number
}

type RefCurvePointJson = {
  readonly beta: number
  readonly plaq_mean: number
  readonly plaq_err: number
  readonly diamond_mean: number
}

type SlabPointJson = {
  readonly l5: number
  readonly weight_sum: number
  readonly plaq_mean: number
  readonly plaq_err: number
  readonly plaq_slice0: number
  readonly plaq_slice0_err: number
  readonly diamond_mean: number
  readonly diamond_slice0: number
  readonly beta_eff_matched: number
  readonly sigma_diamond: number
  readonly xi_diamond: number
  readonly chi_rhombus: number
}

type RustArtifact = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: {
    readonly all_passed: boolean
    readonly d4_l4_sites: number
    readonly d4_l4_links: number
    readonly d4_l4_triangles: number
    readonly d4_l4_planar_rhombuses: number
    readonly d4_l4_nonplanar_rhombuses: number
    readonly so5_clifford_max_err: number
    readonly d4_5d_action_gauge_invariance_err: number
    readonly d4_5d_staple_identity_err: number
    readonly su2_overrelax_delta_s_err: number
  }
  readonly part1_d4_reflection_positivity: {
    readonly torus_checks: readonly TorusRpCheckJson[]
    readonly transfer_matrix_t2: readonly TransferT2CheckJson[]
    readonly root_mirror_kernel: readonly RootKernelCheckJson[]
    readonly chessboard_4d_q4: Chessboard4dCheckJson
  }
  readonly part2_so5_quantum_link_dtheory: {
    readonly single_link_algebra: SingleLinkAlgebraJson
    readonly single_triangle_ed: SingleTriangleEdJson
    readonly tetrahedron_d4_ed: TetrahedronD4EdJson
    readonly dtheory_dimensional_reduction: {
      readonly mc_model: string
      readonly fixed_seed_hex: string
      readonly su2_vs_2t_freezing: {
        readonly l4: number
        readonly su2_max_hysteresis: number
        readonly sub2t_max_hysteresis: number
        readonly sub2t_beta_freeze_est: number
        readonly points: readonly FreezingPointJson[]
      }
      readonly d4_4d_reference_curve: readonly RefCurvePointJson[]
      readonly beta5: number
      readonly beta_perp: number
      readonly lambda_3434: number
      readonly decaying_warp_asymptotic_cap: number
      readonly uniform_stack: readonly SlabPointJson[]
      readonly hyperbolic_decaying_warp_stack: readonly SlabPointJson[]
      readonly growing_shell_area_stack: readonly SlabPointJson[]
      readonly uniform_xi_growth_ratio: number
      readonly uniform_beta_eff_growth_ratio: number
      readonly warped_beta_eff_max_over_l1: number
      readonly growing_beta_eff_l4_over_uniform_l4: number
    }
  }
  readonly tier_c_honest_boundary: {
    readonly d4_site_mirror_rp_all_real_beta: boolean
    readonly d4_root_mirror_rp_nonneg_beta: boolean
    readonly so5_qlm_zero_freezing_continuous_su2: boolean
    readonly qlm_5d_qmc_simulated: boolean
    readonly dtheory_5d_coulomb_proved_analytically: boolean
    readonly su3_d4_qlm_closed: boolean
    readonly bare_u_derives_qlm: boolean
    readonly clay_millennium_proved: boolean
    readonly proved_in_tier_a: string
    readonly remaining_analytic_gap: string
  }
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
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
  startMs: number,
): void {
  const ms = performance.now() - startMs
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
    parsed.schema === 'd4-rp-quantum-link-dtheory-v1',
    `Unexpected JSON schema: ${parsed.schema}`,
  )
  if (parsed.mode === 'smoke') {
    assert(opts.allowSmoke, 'Smoke artifact requires --allow-smoke')
  } else {
    assert(parsed.mode === 'full', `Unexpected Rust run mode: ${parsed.mode}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

// =================================================================================================
// INDEPENDENT PURE-TS LINEAR ALGEBRA, COMPLEX ARITHMETIC & D_4 / Q_8 KERNELS
// =================================================================================================

type C64 = readonly [number, number]
type Mat4 = C64[][]

const C_ZERO: C64 = [0, 0]
const C_ONE: C64 = [1, 0]

const cAdd = (a: C64, b: C64): C64 => [a[0] + b[0], a[1] + b[1]]
const cSub = (a: C64, b: C64): C64 => [a[0] - b[0], a[1] - b[1]]
const cMul = (a: C64, b: C64): C64 => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cScale = (a: C64, s: number): C64 => [a[0] * s, a[1] * s]
const cConj = (a: C64): C64 => [a[0], -a[1]]
const cNormSq = (a: C64): number => a[0] * a[0] + a[1] * a[1]

function tsJacobiSymEig(n: number, mat: Float64Array): { vals: number[]; vecs: Float64Array } {
  const a = new Float64Array(mat)
  const v = new Float64Array(n * n)
  for (let i = 0; i < n; i++) v[i * n + i] = 1
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const mag = Math.abs(a[p * n + q]!)
        if (mag > maxOff) maxOff = mag
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-16) continue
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
          if (r !== p && r !== q) {
            const arp = a[r * n + p]!
            const arq = a[r * n + q]!
            const nrp = c * arp - s * arq
            const nrq = s * arp + c * arq
            a[r * n + p] = nrp
            a[p * n + r] = nrp
            a[r * n + q] = nrq
            a[q * n + r] = nrq
          }
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i * n + i]! - a[j * n + j]!)
  const vals = order.map((idx) => a[idx * n + idx]!)
  const vecs = new Float64Array(n * n)
  for (let colNew = 0; colNew < n; colNew++) {
    const colOld = order[colNew]!
    for (let r = 0; r < n; r++) {
      vecs[r * n + colNew] = v[r * n + colOld]!
    }
  }
  return { vals, vecs }
}

function tsHermEigvals(n: number, re: Float64Array, im: Float64Array): number[] {
  const m = 2 * n
  const realMat = new Float64Array(m * m)
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const rv = re[r * n + c]!
      const iv = im[r * n + c]!
      realMat[r * m + c] = rv
      realMat[r * m + (n + c)] = -iv
      realMat[(n + r) * m + c] = iv
      realMat[(n + r) * m + (n + c)] = rv
    }
  }
  const { vals } = tsJacobiSymEig(m, realMat)
  const out: number[] = []
  for (let k = 0; k < n; k++) {
    out.push(0.5 * (vals[2 * k]! + vals[2 * k + 1]!))
  }
  return out
}

const TS_D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [-1, 1, 0, 0],
  [-1, -1, 0, 0],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [-1, 0, 1, 0],
  [-1, 0, -1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [-1, 0, 0, 1],
  [-1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
  [0, -1, 1, 0],
  [0, -1, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [0, -1, 0, 1],
  [0, -1, 0, -1],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [0, 0, -1, 1],
  [0, 0, -1, -1],
]

function tsQ8Mul(g: number, h: number): number {
  const sg = g & 1
  const sh = h & 1
  const ag = g >> 1
  const ah = h >> 1
  let sp = 0
  let ap = 0
  if (ag === 0) {
    ap = ah
  } else if (ah === 0) {
    ap = ag
  } else if (ag === ah) {
    sp = 1
    ap = 0
  } else if (ag === 1 && ah === 2) {
    ap = 3
  } else if (ag === 2 && ah === 3) {
    ap = 1
  } else if (ag === 3 && ah === 1) {
    ap = 2
  } else if (ag === 2 && ah === 1) {
    sp = 1
    ap = 3
  } else if (ag === 3 && ah === 2) {
    sp = 1
    ap = 1
  } else {
    sp = 1
    ap = 2
  }
  return 2 * ap + ((sg + sh + sp) & 1)
}

function tsQ8Inv(g: number): number {
  const lut = [0, 1, 3, 2, 5, 4, 7, 6]
  return lut[g]!
}

function tsQ8ReTrHalf(g: number): number {
  return g === 0 ? 1 : g === 1 ? -1 : 0
}

function tsMat4Zero(): Mat4 {
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO))
}

function tsMat4Eye(): Mat4 {
  const m = tsMat4Zero()
  for (let i = 0; i < 4; i++) m[i]![i] = C_ONE
  return m
}

function tsMat4Add(a: Mat4, b: Mat4): Mat4 {
  const c = tsMat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) c[i]![j] = cAdd(a[i]![j]!, b[i]![j]!)
  }
  return c
}

function tsMat4Sub(a: Mat4, b: Mat4): Mat4 {
  const c = tsMat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) c[i]![j] = cSub(a[i]![j]!, b[i]![j]!)
  }
  return c
}

function tsMat4Mul(a: Mat4, b: Mat4): Mat4 {
  const c = tsMat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let acc = C_ZERO
      for (let k = 0; k < 4; k++) acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      c[i]![j] = acc
    }
  }
  return c
}

function tsMat4Dag(a: Mat4): Mat4 {
  const c = tsMat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) c[i]![j] = cConj(a[j]![i]!)
  }
  return c
}

function tsMat4ScaleC(a: Mat4, z: C64): Mat4 {
  const c = tsMat4Zero()
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) c[i]![j] = cMul(a[i]![j]!, z)
  }
  return c
}

function tsMat4Frob(a: Mat4): number {
  let s = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) s += cNormSq(a[i]![j]!)
  }
  return Math.sqrt(s)
}

function tsMat4Comm(a: Mat4, b: Mat4): Mat4 {
  return tsMat4Sub(tsMat4Mul(a, b), tsMat4Mul(b, a))
}

function tsPauli2(a: number): readonly [readonly [C64, C64], readonly [C64, C64]] {
  if (a === 0) {
    return [
      [C_ZERO, C_ONE],
      [C_ONE, C_ZERO],
    ]
  }
  if (a === 1) {
    return [
      [C_ZERO, [0, -1]],
      [[0, 1], C_ZERO],
    ]
  }
  return [
    [C_ONE, C_ZERO],
    [C_ZERO, [-1, 0]],
  ]
}

function buildTsSo5Matrices(): {
  readonly gs: readonly Mat4[]
  readonly ls: readonly Mat4[]
  readonly rs: readonly Mat4[]
  readonly us: readonly (readonly Mat4[])[]
  readonly usDag: readonly (readonly Mat4[])[]
} {
  const gs: Mat4[] = Array.from({ length: 5 }, () => tsMat4Zero())
  gs[0]![0]![3] = [0, -1]
  gs[0]![1]![2] = [0, -1]
  gs[0]![2]![1] = [0, 1]
  gs[0]![3]![0] = [0, 1]
  gs[1]![0]![3] = [-1, 0]
  gs[1]![1]![2] = [1, 0]
  gs[1]![2]![1] = [1, 0]
  gs[1]![3]![0] = [-1, 0]
  gs[2]![0]![2] = [0, -1]
  gs[2]![1]![3] = [0, 1]
  gs[2]![2]![0] = [0, 1]
  gs[2]![3]![1] = [0, -1]
  gs[3]![0]![2] = [1, 0]
  gs[3]![1]![3] = [1, 0]
  gs[3]![2]![0] = [1, 0]
  gs[3]![3]![1] = [1, 0]
  gs[4]![0]![0] = [1, 0]
  gs[4]![1]![1] = [1, 0]
  gs[4]![2]![2] = [-1, 0]
  gs[4]![3]![3] = [-1, 0]

  const ls: Mat4[] = []
  const rs: Mat4[] = []
  for (let a = 0; a < 3; a++) {
    const p = tsPauli2(a)
    const lm = tsMat4Zero()
    const rm = tsMat4Zero()
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        lm[i]![j] = cScale(p[i]![j]!, 0.5)
        rm[i + 2]![j + 2] = cScale(p[i]![j]!, 0.5)
      }
    }
    ls.push(lm)
    rs.push(rm)
  }

  const us: Mat4[][] = [
    [tsMat4Zero(), tsMat4Zero()],
    [tsMat4Zero(), tsMat4Zero()],
  ]
  us[0]![0]![2]![0] = C_ONE
  us[0]![0]![1]![3] = C_ONE
  us[0]![1]![3]![0] = C_ONE
  us[0]![1]![1]![2] = [-1, 0]
  us[1]![0]![2]![1] = C_ONE
  us[1]![0]![0]![3] = [-1, 0]
  us[1]![1]![3]![1] = C_ONE
  us[1]![1]![0]![2] = C_ONE

  const usDag: Mat4[][] = [
    [tsMat4Dag(us[0]![0]!), tsMat4Dag(us[1]![0]!)],
    [tsMat4Dag(us[0]![1]!), tsMat4Dag(us[1]![1]!)],
  ]

  return { gs, ls, rs, us, usDag }
}

function tsSu2Exp2x2(theta: readonly [number, number, number]): readonly [readonly [C64, C64], readonly [C64, C64]] {
  const norm = Math.sqrt(theta[0] * theta[0] + theta[1] * theta[1] + theta[2] * theta[2])
  const half = 0.5 * norm
  const c = Math.cos(half)
  const s = norm > 1e-15 ? Math.sin(half) / norm : 0.5
  const nx = theta[0] * s
  const ny = theta[1] * s
  const nz = theta[2] * s
  return [
    [
      [c, nz],
      [ny, nx],
    ],
    [
      [-ny, nx],
      [c, -nz],
    ],
  ]
}

function tsLinkGaugeRot4(
  thL: readonly [number, number, number],
  thR: readonly [number, number, number],
): Mat4 {
  const gl = tsSu2Exp2x2(thL)
  const gr = tsSu2Exp2x2(thR)
  const m = tsMat4Zero()
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      m[i]![j] = gl[i]![j]!
      m[i + 2]![j + 2] = gr[i]![j]!
    }
  }
  return m
}

// =================================================================================================
// GATE 1: 4D D_4 TORUS GEOMETRY & EXACT T_2 = K K^T TRANSFER-MATRIX REFLECTION POSITIVITY
// =================================================================================================

function gate1D4TorusAndTransferMatrixT2(art: RustArtifact): void {
  const t0 = performance.now()
  assert(art.self_tests.all_passed, 'Rust self_tests.all_passed must be true')
  assert(
    art.self_tests.d4_l4_sites === 128 &&
      art.self_tests.d4_l4_links === 1536 &&
      art.self_tests.d4_l4_triangles === 4096 &&
      art.self_tests.d4_l4_planar_rhombuses === 6144 &&
      art.self_tests.d4_l4_nonplanar_rhombuses === 0,
    'Rust self_tests D_4 L=4 counts or planar rhombus invariant mismatch',
  )
  assert(
    art.self_tests.d4_5d_action_gauge_invariance_err < 1e-12 &&
      art.self_tests.d4_5d_staple_identity_err < 1e-12 &&
      art.self_tests.su2_overrelax_delta_s_err < 1e-12,
    'Rust 5D slab gauge invariance / staple / overrelax self-tests failed',
  )

  // Independent TS verification of 4D D_4 L = 4 periodic torus
  const L = 4
  const wrap = (x: number): number => ((x % L) + L) % L
  const minDiff = (a: number, b: number): number => {
    let d = (a - b) % L
    if (d > L / 2) d -= L
    if (d <= -L / 2) d += L
    return d
  }
  const sites: [number, number, number, number][] = []
  const coordToId = new Map<string, number>()
  for (let x0 = 0; x0 < L; x0++) {
    for (let x1 = 0; x1 < L; x1++) {
      for (let x2 = 0; x2 < L; x2++) {
        for (let x3 = 0; x3 < L; x3++) {
          if ((x0 + x1 + x2 + x3) % 2 === 0) {
            const id = sites.length
            sites.push([x0, x1, x2, x3])
            coordToId.set(`${x0},${x1},${x2},${x3}`, id)
          }
        }
      }
    }
  }
  assert(sites.length === 128, `Expected 128 D_4 L=4 sites, got ${sites.length}`)

  const linkSet = new Set<number>()
  const links: [number, number, readonly [number, number, number, number]][] = []
  for (let u = 0; u < sites.length; u++) {
    const cu = sites[u]!
    for (const r of TS_D4_ROOTS) {
      const cv = `${wrap(cu[0] + r[0])},${wrap(cu[1] + r[1])},${wrap(cu[2] + r[2])},${wrap(cu[3] + r[3])}`
      const v = coordToId.get(cv)
      assert(v !== undefined, 'D_4 neighbor missing')
      const a = Math.min(u, v)
      const b = Math.max(u, v)
      const key = a * 256 + b
      if (!linkSet.has(key)) {
        linkSet.add(key)
        const step: readonly [number, number, number, number] =
          u < v ? r : [-r[0], -r[1], -r[2], -r[3]]
        links.push([a, b, step])
      }
    }
  }
  assert(links.length === 1536, `Expected 1536 D_4 L=4 links, got ${links.length}`)

  const triPairs: [number, number][] = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      const ri = TS_D4_ROOTS[i]!
      const rj = TS_D4_ROOTS[j]!
      if (ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3] === 1) {
        triPairs.push([i, j])
      }
    }
  }
  const triSet = new Set<number>()
  const triangles: [number, number, number][] = []
  const edgeKeyToIdx = new Map<number, number>()
  for (let eid = 0; eid < links.length; eid++) {
    const [a, b] = links[eid]!
    edgeKeyToIdx.set(a * 256 + b, eid)
  }
  const linkIncW: number[][] = Array.from({ length: links.length }, () => [])
  for (let u = 0; u < sites.length; u++) {
    const cu = sites[u]!
    for (const [ri, rj] of triPairs) {
      const d1 = TS_D4_ROOTS[ri]!
      const d2 = TS_D4_ROOTS[rj]!
      const v = coordToId.get(
        `${wrap(cu[0] + d1[0])},${wrap(cu[1] + d1[1])},${wrap(cu[2] + d1[2])},${wrap(cu[3] + d1[3])}`,
      )!
      const w = coordToId.get(
        `${wrap(cu[0] + d2[0])},${wrap(cu[1] + d2[1])},${wrap(cu[2] + d2[2])},${wrap(cu[3] + d2[3])}`,
      )!
      const vs = [u, v, w].sort((a, b) => a - b) as [number, number, number]
      const tKey = vs[0] + 128 * (vs[1] + 128 * vs[2])
      if (!triSet.has(tKey)) {
        triSet.add(tKey)
        triangles.push(vs)
        linkIncW[edgeKeyToIdx.get(vs[0] * 256 + vs[1])!]!.push(vs[2])
        linkIncW[edgeKeyToIdx.get(vs[1] * 256 + vs[2])!]!.push(vs[0])
        linkIncW[edgeKeyToIdx.get(vs[0] * 256 + vs[2])!]!.push(vs[1])
      }
    }
  }
  assert(triangles.length === 4096, `Expected 4096 D_4 L=4 triangles, got ${triangles.length}`)
  // Independent TS verification of 6144 flat planar 60-120 deg equilateral rhombuses (|w2 - w1|^2 == 6)
  let tsPlanarRhombuses = 0
  let tsNonPlanarRhombuses = 0
  for (let eid = 0; eid < links.length; eid++) {
    const [u, v] = links[eid]!
    const cu = sites[u]!
    const cv = sites[v]!
    const ws = linkIncW[eid]!
    const seenPairs = new Set<number>()
    for (const w1 of ws) {
      const cw1 = sites[w1]!
      const cw2: [number, number, number, number] = [
        (cu[0] + cv[0] + L - cw1[0]) % L,
        (cu[1] + cv[1] + L - cw1[1]) % L,
        (cu[2] + cv[2] + L - cw1[2]) % L,
        (cu[3] + cv[3] + L - cw1[3]) % L,
      ]
      const w2 = coordToId.get(`${cw2[0]},${cw2[1]},${cw2[2]},${cw2[3]}`)
      assert(w2 !== undefined && ws.includes(w2), 'TS antipodal planar rhombus partner missing')
      const pk = Math.min(w1, w2) * 256 + Math.max(w1, w2)
      if (!seenPairs.has(pk)) {
        seenPairs.add(pk)
        let dsq = 0
        for (let m = 0; m < 4; m++) {
          const d = minDiff(cw2[m]!, cw1[m]!)
          dsq += d * d
        }
        if (dsq === 6) tsPlanarRhombuses++
        else tsNonPlanarRhombuses++
      }
    }
    assert(seenPairs.size === 4, `Expected 4 planar rhombuses on link ${eid}, got ${seenPairs.size}`)
  }
  assert(
    tsPlanarRhombuses === 6144 && tsNonPlanarRhombuses === 0,
    `TS planar rhombus check failed: planar=${tsPlanarRhombuses}, nonplanar=${tsNonPlanarRhombuses}`,
  )

  const halfSign = (x0: number): number => (x0 === 0 || x0 === 2 ? 0 : x0 < 2 ? 1 : -1)
  let siteStradLinks = 0
  const f0CrossSet = new Set<number>()
  let f0NonPerp = 0
  const f0Deg = new Int32Array(sites.length)
  for (const [u, v, step] of links) {
    if (halfSign(sites[u]![0]) * halfSign(sites[v]![0]) < 0) siteStradLinks++
    const fu = wrap(sites[u]![0] + sites[u]![1])
    const fv = wrap(sites[v]![0] + sites[v]![1])
    const df = step[0] + step[1]
    if ((fu === L - 1 && fu + df > L) || (fv === L - 1 && fv - df > L)) {
      f0CrossSet.add(u * 256 + v)
      const isPerp =
        (step[0] === 1 && step[1] === 1 && step[2] === 0 && step[3] === 0) ||
        (step[0] === -1 && step[1] === -1 && step[2] === 0 && step[3] === 0)
      if (!isPerp) f0NonPerp++
      f0Deg[u] = f0Deg[u]! + 1
      f0Deg[v] = f0Deg[v]! + 1
    }
  }
  let halfIntViol = 0
  for (const c of sites) {
    if ((wrap(1 - c[0]) + c[1] + c[2] + c[3]) % 2 !== 0) halfIntViol++
  }
  let siteStradTris = 0
  let f0CrossTris = 0
  let f0NonSelfRef = 0
  let hypercubeViol = 0
  for (const [a, b, c] of triangles) {
    const ss = [halfSign(sites[a]![0]), halfSign(sites[b]![0]), halfSign(sites[c]![0])]
    if (ss.includes(1) && ss.includes(-1)) siteStradTris++
    const hasCross =
      f0CrossSet.has(Math.min(a, b) * 256 + Math.max(a, b)) ||
      f0CrossSet.has(Math.min(a, c) * 256 + Math.max(a, c)) ||
      f0CrossSet.has(Math.min(b, c) * 256 + Math.max(b, c))
    if (hasCross) {
      f0CrossTris++
      const refId = (vid: number): number => {
        const pt = sites[vid]!
        return coordToId.get(`${wrap(-pt[1])},${wrap(-pt[0])},${pt[2]},${pt[3]}`)!
      }
      const refSorted = [refId(a), refId(b), refId(c)].sort((x, y) => x - y)
      if (refSorted[0] !== a || refSorted[1] !== b || refSorted[2] !== c) f0NonSelfRef++
    }
    for (let mu = 0; mu < 4; mu++) {
      const d1 = minDiff(sites[b]![mu]!, sites[a]![mu]!)
      const d2 = minDiff(sites[c]![mu]!, sites[a]![mu]!)
      if (Math.max(0, d1, d2) - Math.min(0, d1, d2) > 1) hypercubeViol++
    }
  }
  const f0Shared = Array.from(f0Deg).filter((d) => d > 1).length
  assert(
    siteStradLinks === 0 &&
      siteStradTris === 0 &&
      halfIntViol === 128 &&
      f0CrossSet.size === 32 &&
      f0NonPerp === 0 &&
      f0Shared === 0 &&
      f0CrossTris === 256 &&
      f0NonSelfRef === 0 &&
      hypercubeViol === 0,
    'TS independent D_4 L=4 torus RP checks failed',
  )

  // Audit all Rust torus_checks (L=4 and L=6 in full mode)
  const p1 = art.part1_d4_reflection_positivity
  assert(p1.torus_checks.length >= (art.mode === 'full' ? 2 : 1), 'Missing Rust torus checks')
  const rt4 = p1.torus_checks[0]!
  assert(
    rt4.l === 4 &&
      rt4.n_sites === 128 &&
      rt4.n_links === 1536 &&
      rt4.n_triangles === 4096 &&
      rt4.site_straddling_links === 0 &&
      rt4.site_straddling_triangles === 0 &&
      rt4.half_int_parity_violations === 128 &&
      rt4.root_f0_crossing_links === 32 &&
      rt4.root_f0_non_perp_links === 0 &&
      rt4.root_f0_shared_crossing_vertices === 0 &&
      rt4.root_f0_crossing_triangles === 256 &&
      rt4.root_f0_non_self_reflected_triangles === 0 &&
      rt4.root_both_mirrors_disjoint === false &&
      rt4.hypercube_violations === 0,
    'Rust D_4 L=4 torus check mismatch (including L=4 root_both_mirrors_disjoint === false negative control)',
  )
  if (art.mode === 'full') {
    const rt6 = p1.torus_checks[1]!
    assert(
      rt6.l === 6 &&
        rt6.n_sites === 648 &&
        rt6.n_links === 7776 &&
        rt6.n_triangles === 20736 &&
        rt6.site_straddling_links === 0 &&
        rt6.site_straddling_triangles === 0 &&
        rt6.half_int_parity_violations === 648 &&
        rt6.root_f0_crossing_links === 108 &&
        rt6.root_f0_non_perp_links === 0 &&
        rt6.root_f0_shared_crossing_vertices === 0 &&
        rt6.root_f0_crossing_triangles === 864 &&
        rt6.root_f0_non_self_reflected_triangles === 0 &&
        rt6.root_both_mirrors_disjoint === true &&
        rt6.hypercube_violations === 0,
      'Rust D_4 L=6 torus check mismatch',
    )
  }

  // Independent TS exact 8x8 Q_8 D_4-tetrahedron transfer matrix K and T_2 = K K^T across beta = +1, +0.5, -1
  assert(p1.transfer_matrix_t2.length === 3, 'Expected 3 beta values in transfer_matrix_t2')
  let maxT2CrossErr = 0
  for (const rTm of p1.transfer_matrix_t2) {
    const beta = rTm.beta
    const expTri = Array.from({ length: 8 }, (_, g) => Math.exp(beta * tsQ8ReTrHalf(g)))
    const expS0 = Array.from({ length: 8 }, (_, g) => Math.exp(0.3 * beta * tsQ8ReTrHalf(g)))
    const expS1 = Array.from({ length: 8 }, (_, g) => Math.exp(0.7 * beta * tsQ8ReTrHalf(g)))
    const kMat = new Float64Array(64)
    for (let u0 = 0; u0 < 8; u0++) {
      for (let u1 = 0; u1 < 8; u1++) {
        let sum = 0
        for (let t1 = 0; t1 < 8; t1++) {
          const t1Inv = tsQ8Inv(t1)
          const t1u1 = tsQ8Mul(t1, u1)
          for (let t2 = 0; t2 < 8; t2++) {
            const w1 = expTri[tsQ8Mul(tsQ8Mul(u0, t2), t1Inv)]!
            const t2u1 = tsQ8Mul(t2, u1)
            let inner = 0
            for (let t3 = 0; t3 < 8; t3++) {
              const t3Inv = tsQ8Inv(t3)
              const w3 = expTri[tsQ8Mul(t1u1, t3Inv)]!
              for (let t4 = 0; t4 < 8; t4++) {
                const w2 = expTri[tsQ8Mul(tsQ8Mul(u0, t4), t3Inv)]!
                const w4 = expTri[tsQ8Mul(t2u1, tsQ8Inv(t4))]!
                inner += w3 * w2 * w4
              }
            }
            sum += w1 * inner
          }
        }
        kMat[u0 * 8 + u1] = (expS0[u0]! * expS1[u1]! * sum) / 4096
      }
    }
    let asymSq = 0
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const d = kMat[i * 8 + j]! - kMat[j * 8 + i]!
        asymSq += d * d
      }
    }
    const tsAsym = Math.sqrt(asymSq)
    const t2Mat = new Float64Array(64)
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        let acc = 0
        for (let m = 0; m < 8; m++) acc += kMat[i * 8 + m]! * kMat[j * 8 + m]!
        t2Mat[i * 8 + j] = acc
      }
    }
    const { vals } = tsJacobiSymEig(8, t2Mat)
    const tsMin = vals[0]!
    const tsMax = vals[7]!
    assert(tsAsym > 0.05, `Single-step K must be genuinely non-symmetric at beta=${beta}`)
    assert(tsMin >= -1e-12, `TS T_2 = K K^T must be PSD at beta=${beta}, got ${tsMin}`)
    assert(rTm.t2_herm_err < 1e-12 && rTm.t2_lambda_min >= -1e-12 && rTm.all_10_obs_nonneg, 'Rust T_2 PSD check failed')
    const errAsym = Math.abs(tsAsym - rTm.k_asym_norm)
    const errMin = Math.abs(tsMin - rTm.t2_lambda_min)
    const errMax = Math.abs(tsMax - rTm.t2_lambda_max) / Math.max(Math.abs(tsMax), 1)
    maxT2CrossErr = Math.max(maxT2CrossErr, errAsym, errMin, errMax)
    assert(maxT2CrossErr < 1e-11, `T_2 cross-check mismatch at beta=${beta}: ${maxT2CrossErr}`)
  }

  const l6Tag = art.mode === 'full' ? ' + L=6 full verified' : ' (smoke mode)'
  recordGate(
    'RQD-G1',
    'Tier A+B',
    '4D D_4 Torus Reflection Geometry & Exact T_2 = K K^T Transfer-Matrix Positivity',
    true,
    `D_4 L=4 (128/1536/4096)${l6Tag}, 0 site straddling, 100% half-int flip, 100% perp/disjoint f=0 links & self-reflected tris, 0 hypercube viols, T_2 PSD across beta=+1,+0.5,-1 (max TS/Rust err=${maxT2CrossErr.toExponential(2)})`,
    t0,
  )
}

// =================================================================================================
// GATE 2: EXACT 4x4 SO(5) QUANTUM-LINK ALGEBRA & 64x64 SINGLE-TRIANGLE CONTINUOUS SU(2) ED
// =================================================================================================

function gate2So5AlgebraAndSingleTriangle(art: RustArtifact): void {
  const t0 = performance.now()
  const { gs, ls, rs, us } = buildTsSo5Matrices()
  const eye = tsMat4Eye()

  let cliffErr = 0
  for (let a = 0; a < 5; a++) {
    assert(tsMat4Frob(tsMat4Sub(tsMat4Dag(gs[a]!), gs[a]!)) < 1e-15, 'Gamma Hermiticity failed')
    for (let b = 0; b < 5; b++) {
      const anti = tsMat4Add(tsMat4Mul(gs[a]!, gs[b]!), tsMat4Mul(gs[b]!, gs[a]!))
      const tgt = a === b ? tsMat4ScaleC(eye, [2, 0]) : tsMat4Zero()
      cliffErr = Math.max(cliffErr, tsMat4Frob(tsMat4Sub(anti, tgt)))
    }
  }
  assert(cliffErr < 1e-14, `TS Clifford error too large: ${cliffErr}`)

  let covErr = 0
  for (let a = 0; a < 3; a++) {
    const pa = tsPauli2(a)
    for (let b = 0; b < 3; b++) {
      assert(tsMat4Frob(tsMat4Comm(ls[a]!, rs[b]!)) < 1e-15, '[L, R] != 0')
    }
    for (let al = 0; al < 2; al++) {
      for (let be = 0; be < 2; be++) {
        const lhsL = tsMat4Comm(ls[a]!, us[al]![be]!)
        let rhsL = tsMat4Zero()
        for (let ga = 0; ga < 2; ga++) {
          rhsL = tsMat4Add(rhsL, tsMat4ScaleC(us[ga]![be]!, cScale(pa[al]![ga]!, -0.5)))
        }
        covErr = Math.max(covErr, tsMat4Frob(tsMat4Sub(lhsL, rhsL)))

        const lhsR = tsMat4Comm(rs[a]!, us[al]![be]!)
        let rhsR = tsMat4Zero()
        for (let de = 0; de < 2; de++) {
          rhsR = tsMat4Add(rhsR, tsMat4ScaleC(us[al]![de]!, cScale(pa[de]![be]!, 0.5)))
        }
        covErr = Math.max(covErr, tsMat4Frob(tsMat4Sub(lhsR, rhsR)))
      }
    }
  }
  assert(covErr < 1e-14, `TS SU(2) link covariance error: ${covErr}`)

  // Weyl-symmetrized SU(2)_L x SU(2)_R-invariant quantum determinant (1/2)({U00,U11}-{U01,U10}) = I_4
  const anti0011 = tsMat4Add(tsMat4Mul(us[0]![0]!, us[1]![1]!), tsMat4Mul(us[1]![1]!, us[0]![0]!))
  const anti0110 = tsMat4Add(tsMat4Mul(us[0]![1]!, us[1]![0]!), tsMat4Mul(us[1]![0]!, us[0]![1]!))
  const qDet = tsMat4ScaleC(tsMat4Sub(anti0011, anti0110), [0.5, 0])
  assert(tsMat4Frob(tsMat4Sub(qDet, eye)) < 1e-14, 'TS Weyl-symmetrized quantum det != I_4')
  // Unsymmetrized ordering equals I_4 - 2 L^3 (non-commutativity signature of quantum links)
  const qDetUnsym = tsMat4Sub(tsMat4Mul(us[0]![0]!, us[1]![1]!), tsMat4Mul(us[0]![1]!, us[1]![0]!))
  const expectedUnsym = tsMat4Sub(eye, tsMat4ScaleC(ls[2]!, [2, 0]))
  assert(
    tsMat4Frob(tsMat4Sub(qDetUnsym, expectedUnsym)) < 1e-14,
    'TS unsymmetrized ordering != I_4 - 2 L^3',
  )
  const nonCommNorm = tsMat4Frob(tsMat4Comm(us[0]![0]!, us[0]![1]!))
  assert(Math.abs(nonCommNorm - 2.0) < 1e-14, `Expected noncommutativity norm 2.0, got ${nonCommNorm}`)

  // Independent TS 64x64 single-triangle SO(5) QLM Hamiltonian & continuous SU(2) gauge check
  const dim = 64
  const pRe = new Float64Array(dim * dim)
  const pIm = new Float64Array(dim * dim)
  for (let r0 = 0; r0 < 4; r0++) {
    for (let r1 = 0; r1 < 4; r1++) {
      for (let r2 = 0; r2 < 4; r2++) {
        const row = r0 + 4 * r1 + 16 * r2
        for (let c0 = 0; c0 < 4; c0++) {
          for (let c1 = 0; c1 < 4; c1++) {
            for (let c2 = 0; c2 < 4; c2++) {
              const col = c0 + 4 * c1 + 16 * c2
              let acc = C_ZERO
              for (let al = 0; al < 2; al++) {
                for (let be = 0; be < 2; be++) {
                  const u0 = us[al]![be]![r0]![c0]!
                  if (cNormSq(u0) === 0) continue
                  for (let ga = 0; ga < 2; ga++) {
                    const u1 = us[be]![ga]![r1]![c1]!
                    if (cNormSq(u1) === 0) continue
                    const u2 = us[ga]![al]![r2]![c2]!
                    if (cNormSq(u2) === 0) continue
                    acc = cAdd(acc, cMul(cMul(u0, u1), u2))
                  }
                }
              }
              pRe[row * dim + col] = acc[0]
              pIm[row * dim + col] = acc[1]
            }
          }
        }
      }
    }
  }
  const hRe = new Float64Array(dim * dim)
  const hIm = new Float64Array(dim * dim)
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      hRe[r * dim + c] = -(pRe[r * dim + c]! + pRe[c * dim + r]!)
      hIm[r * dim + c] = -(pIm[r * dim + c]! - pIm[c * dim + r]!)
    }
  }

  // Continuous irrational-angle SU(2) gauge rotation V(theta) H V(theta)^H == H
  const th0: readonly [number, number, number] = [Math.SQRT2 * 0.5, Math.sqrt(3) * 0.5, Math.sqrt(5) * 0.5]
  const th1: readonly [number, number, number] = [Math.sqrt(7) / 3, Math.sqrt(11) / 3, Math.sqrt(13) / 3]
  const th2: readonly [number, number, number] = [Math.PI / 5, Math.E / 4, Math.log(3)]
  const v01 = tsLinkGaugeRot4(th0, th1)
  const v12 = tsLinkGaugeRot4(th1, th2)
  const v20 = tsLinkGaugeRot4(th2, th0)
  const vRe = new Float64Array(dim * dim)
  const vIm = new Float64Array(dim * dim)
  for (let r0 = 0; r0 < 4; r0++) {
    for (let r1 = 0; r1 < 4; r1++) {
      for (let r2 = 0; r2 < 4; r2++) {
        const row = r0 + 4 * r1 + 16 * r2
        for (let c0 = 0; c0 < 4; c0++) {
          const a0 = v01[r0]![c0]!
          if (cNormSq(a0) === 0) continue
          for (let c1 = 0; c1 < 4; c1++) {
            const a1 = v12[r1]![c1]!
            if (cNormSq(a1) === 0) continue
            const a01 = cMul(a0, a1)
            for (let c2 = 0; c2 < 4; c2++) {
              const a2 = v20[r2]![c2]!
              if (cNormSq(a2) === 0) continue
              const z = cMul(a01, a2)
              const col = c0 + 4 * c1 + 16 * c2
              vRe[row * dim + col] = z[0]
              vIm[row * dim + col] = z[1]
            }
          }
        }
      }
    }
  }
  const vhRe = new Float64Array(dim * dim)
  const vhIm = new Float64Array(dim * dim)
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      let ar = 0
      let ai = 0
      for (let m = 0; m < dim; m++) {
        const vr = vRe[r * dim + m]!
        const vi = vIm[r * dim + m]!
        const hr = hRe[m * dim + c]!
        const hi = hIm[m * dim + c]!
        ar += vr * hr - vi * hi
        ai += vr * hi + vi * hr
      }
      vhRe[r * dim + c] = ar
      vhIm[r * dim + c] = ai
    }
  }
  let tsRotErr = 0
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      let ar = 0
      let ai = 0
      for (let m = 0; m < dim; m++) {
        const xRe = vhRe[r * dim + m]!
        const xIm = vhIm[r * dim + m]!
        const yRe = vRe[c * dim + m]!
        const yIm = -vIm[c * dim + m]!
        ar += xRe * yRe - xIm * yIm
        ai += xRe * yIm + xIm * yRe
      }
      tsRotErr = Math.max(tsRotErr, Math.hypot(ar - hRe[r * dim + c]!, ai - hIm[r * dim + c]!))
    }
  }
  assert(tsRotErr < 1e-13, `TS continuous SU(2) rotation error on 64-dim triangle: ${tsRotErr}`)

  // Independent TS 64x64 vertex Gauss generators G_v^a (v=0..2, a=0..2), bare-link violation,
  // discrete 2T irrational rotation distance, and exact all-singlet Casimir kernel dim (= 0)
  const addKron1 = (
    re: Float64Array,
    im: Float64Array,
    slot: number,
    op: Mat4,
  ): void => {
    for (let s0 = 0; s0 < 4; s0++) {
      for (let s1 = 0; s1 < 4; s1++) {
        for (let s2 = 0; s2 < 4; s2++) {
          const r = s0 + 4 * s1 + 16 * s2
          for (let q = 0; q < 4; q++) {
            const z =
              slot === 0 ? op[s0]![q]! : slot === 1 ? op[s1]![q]! : op[s2]![q]!
            if (z[0] === 0 && z[1] === 0) continue
            const c =
              slot === 0
                ? q + 4 * s1 + 16 * s2
                : slot === 1
                  ? s0 + 4 * q + 16 * s2
                  : s0 + 4 * s1 + 16 * q
            re[r * dim + c] = re[r * dim + c]! + z[0]
            im[r * dim + c] = im[r * dim + c]! + z[1]
          }
        }
      }
    }
  }
  const gaussRe: Float64Array[] = []
  const gaussIm: Float64Array[] = []
  for (let v = 0; v < 3; v++) {
    for (let a = 0; a < 3; a++) {
      const gRe = new Float64Array(dim * dim)
      const gIm = new Float64Array(dim * dim)
      if (v === 0) {
        addKron1(gRe, gIm, 0, ls[a]!)
        addKron1(gRe, gIm, 2, rs[a]!)
      } else if (v === 1) {
        addKron1(gRe, gIm, 0, rs[a]!)
        addKron1(gRe, gIm, 1, ls[a]!)
      } else {
        addKron1(gRe, gIm, 1, rs[a]!)
        addKron1(gRe, gIm, 2, ls[a]!)
      }
      gaussRe.push(gRe)
      gaussIm.push(gIm)
    }
  }
  // Exact bare-link Gauss negative control: max_abs([G_0^3, U01_{00} otimes I otimes I]) = 0.5
  let tsBareLinkGaussErr = 0
  const g0zRe = gaussRe[2]!
  const g0zIm = gaussIm[2]!
  for (let r0 = 0; r0 < 4; r0++) {
    for (let r1 = 0; r1 < 4; r1++) {
      for (let r2 = 0; r2 < 4; r2++) {
        const row = r0 + 4 * r1 + 16 * r2
        for (let c0 = 0; c0 < 4; c0++) {
          const col = c0 + 4 * r1 + 16 * r2
          let dr = 0
          let di = 0
          for (let m0 = 0; m0 < 4; m0++) {
            const mid = m0 + 4 * r1 + 16 * r2
            const uR = us[0]![0]![m0]![c0]!
            const uL = us[0]![0]![r0]![m0]!
            const gr1 = g0zRe[row * dim + mid]!
            const gi1 = g0zIm[row * dim + mid]!
            const gr2 = g0zRe[mid * dim + col]!
            const gi2 = g0zIm[mid * dim + col]!
            dr += gr1 * uR[0] - gi1 * uR[1] - (uL[0] * gr2 - uL[1] * gi2)
            di += gr1 * uR[1] + gi1 * uR[0] - (uL[0] * gi2 + uL[1] * gr2)
          }
          tsBareLinkGaussErr = Math.max(tsBareLinkGaussErr, Math.hypot(dr, di))
        }
      }
    }
  }
  assert(
    Math.abs(tsBareLinkGaussErr - 0.5) < 1e-14,
    `Expected TS bare_link_gauss_err = 0.5, got ${tsBareLinkGaussErr}`,
  )

  // Exact Frobenius distance from continuous irrational SU(2) rotation exp(i th0 . tau) to 2T
  const gTh0 = tsSu2Exp2x2(th0)
  const quats2t: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu++) {
    for (const s of [-1, 1]) {
      const q: [number, number, number, number] = [0, 0, 0, 0]
      q[mu] = s
      quats2t.push(q)
    }
  }
  for (let mask = 0; mask < 16; mask++) {
    quats2t.push([
      (mask & 1) === 1 ? 0.5 : -0.5,
      ((mask >> 1) & 1) === 1 ? 0.5 : -0.5,
      ((mask >> 2) & 1) === 1 ? 0.5 : -0.5,
      ((mask >> 3) & 1) === 1 ? 0.5 : -0.5,
    ])
  }
  let ts2tDist = Infinity
  for (const q of quats2t) {
    const m: readonly [readonly [C64, C64], readonly [C64, C64]] = [
      [
        [q[0], q[3]],
        [q[2], q[1]],
      ],
      [
        [-q[2], q[1]],
        [q[0], -q[3]],
      ],
    ]
    let d2 = 0
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        d2 += cNormSq(cSub(gTh0[i]![j]!, m[i]![j]!))
      }
    }
    ts2tDist = Math.min(ts2tDist, Math.sqrt(d2))
  }
  assert(ts2tDist > 0.4, `Expected TS discrete 2T irrational rotation distance > 0.4, got ${ts2tDist}`)

  // Exact 64x64 all-vertex Casimir sum C_all = sum_{v,a} (G_v^a)^2 and kernel dim (= 0)
  const cAllRe = new Float64Array(dim * dim)
  const cAllIm = new Float64Array(dim * dim)
  for (let gIdx = 0; gIdx < 9; gIdx++) {
    const gRe = gaussRe[gIdx]!
    const gIm = gaussIm[gIdx]!
    const rowNz: [number, number, number][][] = Array.from({ length: dim }, () => [])
    for (let r = 0; r < dim; r++) {
      for (let c = 0; c < dim; c++) {
        const rv = gRe[r * dim + c]!
        const iv = gIm[r * dim + c]!
        if (rv !== 0 || iv !== 0) rowNz[r]!.push([c, rv, iv])
      }
    }
    for (let r = 0; r < dim; r++) {
      for (const [m, r1, i1] of rowNz[r]!) {
        for (const [c, r2, i2] of rowNz[m]!) {
          cAllRe[r * dim + c] = cAllRe[r * dim + c]! + (r1 * r2 - i1 * i2)
          cAllIm[r * dim + c] = cAllIm[r * dim + c]! + (r1 * i2 + i1 * r2)
        }
      }
    }
  }
  let cAllMaxIm = 0
  for (let i = 0; i < dim * dim; i++) cAllMaxIm = Math.max(cAllMaxIm, Math.abs(cAllIm[i]!))
  assert(cAllMaxIm < 1e-14, `Expected real-symmetric C_all on 64-dim triangle, maxIm=${cAllMaxIm}`)
  const { vals: tsAllEigs } = tsJacobiSymEig(dim, cAllRe)
  const tsAllSingletDim = tsAllEigs.filter((e) => Math.abs(e) < 1e-9).length
  assert(
    tsAllSingletDim === 0,
    `Expected exact TS 64-dim all-singlet kernel dim = 0, got ${tsAllSingletDim}`,
  )

  // Project H_tri into the 4-dim 1-source sector (G_1 = G_2 = 0, G_0^2 = 3/4)
  const invS2 = Math.SQRT1_2
  const b4 = Array.from({ length: 4 }, () => new Float64Array(dim))
  for (let s = 0; s < 2; s++) {
    b4[s]![2 + 4 * 1 + 16 * (2 + s)] = invS2
    b4[s]![3 + 4 * 0 + 16 * (2 + s)] = -invS2
    b4[2 + s]![s + 4 * 2 + 16 * 1] = invS2
    b4[2 + s]![s + 4 * 3 + 16 * 0] = -invS2
  }
  const h4Re = new Float64Array(16)
  const h4Im = new Float64Array(16)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let ar = 0
      let ai = 0
      for (let r = 0; r < dim; r++) {
        const bi = b4[i]![r]!
        if (bi === 0) continue
        for (let c = 0; c < dim; c++) {
          const bj = b4[j]![c]!
          if (bj === 0) continue
          ar += bi * hRe[r * dim + c]! * bj
          ai += bi * hIm[r * dim + c]! * bj
        }
      }
      h4Re[i * 4 + j] = ar
      h4Im[i * 4 + j] = ai
    }
  }
  const tsEigs4 = tsHermEigvals(4, h4Re, h4Im)
  assert(
    Math.abs(tsEigs4[1]! - tsEigs4[0]!) < 1e-12 && Math.abs(tsEigs4[3]! - tsEigs4[2]!) < 1e-12,
    `TS 1-source triangle spectrum must form two exact Kramers doublets: ${tsEigs4.join(', ')}`,
  )
  const tsE0 = tsEigs4[0]!
  const tsE1 = tsEigs4[2]!
  const tsGap = tsE1 - tsE0
  assert(tsGap > 1.5, `Expected 1-source triangle gap > 1.5, got ${tsGap}`)

  // Audit Rust single_link_algebra and single_triangle_ed
  const rAlg = art.part2_so5_quantum_link_dtheory.single_link_algebra
  assert(
    rAlg.link_dim === 4 &&
      rAlg.clifford_max_err < 1e-14 &&
      rAlg.gamma_herm_max_err < 1e-14 &&
      rAlg.su2_lie_max_err < 1e-14 &&
      rAlg.lr_comm_max_err < 1e-14 &&
      rAlg.casimir_sum_err < 1e-14 &&
      rAlg.casimir_diff_err < 1e-14 &&
      rAlg.left_cov_max_err < 1e-14 &&
      rAlg.right_cov_max_err < 1e-14 &&
      rAlg.reality_max_err < 1e-14 &&
      rAlg.quantum_det_err < 1e-14 &&
      rAlg.clifford_decomp_err < 1e-14 &&
      Math.abs(rAlg.noncommutativity_norm - 2.0) < 1e-14,
    'Rust SO(5) single-link algebra checks failed',
  )
  const rTri = art.part2_so5_quantum_link_dtheory.single_triangle_ed
  assert(
    rTri.hilbert_dim === 64 &&
      rTri.herm_err < 1e-14 &&
      rTri.gauss_comm_max_err < 1e-13 &&
      rTri.continuous_su2_rot_err < 1e-13 &&
      Math.abs(rTri.bare_link_gauss_err - tsBareLinkGaussErr) < 1e-12 &&
      Math.abs(rTri.discrete_2t_irrational_rot_dist - ts2tDist) < 1e-12 &&
      rTri.all_singlet_dim === tsAllSingletDim &&
      rTri.all_singlet_dim === 0 &&
      rTri.one_source_sector_dim === 4 &&
      Math.abs(rTri.one_source_e0 - tsE0) < 1e-11 &&
      Math.abs(rTri.one_source_e1 - tsE1) < 1e-11 &&
      Math.abs(rTri.one_source_gap - tsGap) < 1e-11,
    'Rust single-triangle SO(5) QLM ED mismatch vs TS',
  )

  recordGate(
    'RQD-G2',
    'Tier A+B',
    'Exact 4x4 SO(5) Quantum-Link Algebra & 64x64 Single-Triangle Continuous SU(2) ED',
    true,
    `Clifford err=${cliffErr.toExponential(1)}, SU(2) cov err=${covErr.toExponential(1)}, 64-dim continuous irrational rot err=${tsRotErr.toExponential(2)}, bare ctrl=${rTri.bare_link_gauss_err.toFixed(2)}, 2T dist=${rTri.discrete_2t_irrational_rot_dist.toFixed(3)}, 1-source gap=${tsGap.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: 4-FACE D_4 TETRAHEDRON 8-DIM SINGLET ED, ENTANGLEMENT & CLASSICAL 5D WILSON-SLAB PROXY
// =================================================================================================

function gate3TetrahedronAndDTheoryScaling(art: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const { us, usDag } = buildTsSo5Matrices()
  const edges: readonly (readonly [number, number])[] = [
    [0, 1],
    [1, 2],
    [2, 0],
    [0, 3],
    [1, 3],
    [2, 3],
  ]
  const faces: readonly (readonly (readonly [number, boolean])[])[] = [
    [
      [0, true],
      [1, true],
      [2, true],
    ],
    [
      [0, true],
      [4, true],
      [3, false],
    ],
    [
      [1, true],
      [5, true],
      [4, false],
    ],
    [
      [2, true],
      [3, true],
      [5, false],
    ],
  ]

  // Independent TS construction of all 8 orthonormal SU(2) singlet basis states in C^4096
  const basis8: Float64Array[] = []
  const ampMag = 1 / (2 * Math.SQRT2)
  for (let locMask = 0; locMask < 64; locMask++) {
    const atVert: [number, boolean][][] = [[], [], [], []]
    for (let eid = 0; eid < 6; eid++) {
      const atR = ((locMask >> eid) & 1) === 1
      const v = atR ? edges[eid]![1] : edges[eid]![0]
      atVert[v]!.push([eid, atR])
    }
    if (!atVert.every((lst) => lst.length % 2 === 0)) continue
    const pairs = atVert.filter((lst) => lst.length === 2).map((lst) => [lst[0]!, lst[1]!] as const)
    assert(pairs.length === 3, 'Expected 3 vertex pairs in even K_4 rishon sector')
    const vec = new Float64Array(4096)
    for (let sbits = 0; sbits < 8; sbits++) {
      let sign = 1
      let idx = 0
      for (let p = 0; p < 3; p++) {
        const [[eA, rA], [eB, rB]] = pairs[p]!
        const flip = ((sbits >> p) & 1) === 1
        const sa = flip ? 1 : 0
        const sb = flip ? 0 : 1
        if (flip) sign = -sign
        const stA = (rA ? 2 : 0) + sa
        const stB = (rB ? 2 : 0) + sb
        idx |= (stA << (2 * eA)) | (stB << (2 * eB))
      }
      vec[idx] = sign * ampMag
    }
    basis8.push(vec)
  }
  assert(basis8.length === 8, `Expected 8 singlet basis vectors, got ${basis8.length}`)

  // Apply H_tet sparsely to each of the 8 singlet basis states (each has only 8 nonzero entries)
  const h8 = new Float64Array(64)
  for (let j = 0; j < 8; j++) {
    const psi = basis8[j]!
    const nonzero: [number, number][] = []
    for (let idx = 0; idx < 4096; idx++) {
      const val = psi[idx]!
      if (val !== 0) nonzero.push([idx, val])
    }
    const out = new Float64Array(4096)
    for (const face of faces) {
      const [e0, d0] = face[0]!
      const [e1, d1] = face[1]!
      const [e2, d2] = face[2]!
      const sh0 = 2 * e0
      const sh1 = 2 * e1
      const sh2 = 2 * e2
      const mask = ~((3 << sh0) | (3 << sh1) | (3 << sh2))
      const getOp = (dir: boolean, a: number, b: number): Mat4 => (dir ? us[a]![b]! : usDag[a]![b]!)
      const getRev = (dir: boolean, a: number, b: number): Mat4 => (dir ? usDag[a]![b]! : us[a]![b]!)
      for (let al = 0; al < 2; al++) {
        for (let be = 0; be < 2; be++) {
          for (let ga = 0; ga < 2; ga++) {
            const m0 = getOp(d0, al, be)
            const m1 = getOp(d1, be, ga)
            const m2 = getOp(d2, ga, al)
            const rOp0 = getRev(d0, be, al)
            const rOp1 = getRev(d1, ga, be)
            const rOp2 = getRev(d2, al, ga)
            for (const [idx, amp] of nonzero) {
              const c0 = (idx >> sh0) & 3
              const c1 = (idx >> sh1) & 3
              const c2 = (idx >> sh2) & 3
              const base = idx & mask
              for (const [op0, op1, op2] of [
                [m0, m1, m2],
                [rOp0, rOp1, rOp2],
              ] as const) {
                for (let r0 = 0; r0 < 4; r0++) {
                  const v0 = op0[r0]![c0]![0]
                  if (v0 === 0) continue
                  for (let r1 = 0; r1 < 4; r1++) {
                    const v1 = op1[r1]![c1]![0]
                    if (v1 === 0) continue
                    for (let r2 = 0; r2 < 4; r2++) {
                      const v2 = op2[r2]![c2]![0]
                      if (v2 === 0) continue
                      const dst = base | (r0 << sh0) | (r1 << sh1) | (r2 << sh2)
                      out[dst] = out[dst]! - v0 * v1 * v2 * amp
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < 8; i++) {
      let acc = 0
      const bi = basis8[i]!
      for (let idx = 0; idx < 4096; idx++) {
        if (bi[idx]! !== 0) acc += bi[idx]! * out[idx]!
      }
      h8[i * 8 + j] = acc
    }
  }

  const { vals: tsEigs8, vecs: tsVecs8 } = tsJacobiSymEig(8, h8)
  const gs4096 = new Float64Array(4096)
  for (let k = 0; k < 8; k++) {
    const ck = tsVecs8[k * 8]!
    const bk = basis8[k]!
    for (let idx = 0; idx < 4096; idx++) gs4096[idx] = gs4096[idx]! + ck * bk[idx]!
  }
  const tsComputeVn = (st: Float64Array): number => {
    const rhoA = new Float64Array(64 * 64)
    for (let ia = 0; ia < 64; ia++) {
      for (let ja = 0; ja < 64; ja++) {
        let acc = 0
        for (let ib = 0; ib < 64; ib++) acc += st[ia + 64 * ib]! * st[ja + 64 * ib]!
        rhoA[ia * 64 + ja] = acc
      }
    }
    const { vals } = tsJacobiSymEig(64, rhoA)
    let ent = 0
    for (const lam of vals) {
      if (lam > 1e-12) ent -= lam * Math.log(lam)
    }
    return ent
  }
  const tsVnCoupled = tsComputeVn(gs4096)
  const tsVnStatic = tsComputeVn(basis8[0]!)
  const tsVnExcess = tsVnCoupled - tsVnStatic

  const rTet = art.part2_so5_quantum_link_dtheory.tetrahedron_d4_ed
  assert(
    rTet.n_vertices === 4 &&
      rTet.n_links === 6 &&
      rTet.n_triangles === 4 &&
      rTet.full_hilbert_dim === 4096 &&
      rTet.singlet_dim === 8 &&
      rTet.full_gauss_comm_max_err < 1e-12 &&
      rTet.singlet_continuous_rot_err < 1e-12 &&
      rTet.singlet_herm_err < 1e-13 &&
      rTet.singlet_eigenvalues.length === 8,
    'Rust D_4 tetrahedron ED structural invariants failed',
  )
  let maxTetEigErr = 0
  for (let k = 0; k < 8; k++) {
    maxTetEigErr = Math.max(maxTetEigErr, Math.abs(tsEigs8[k]! - rTet.singlet_eigenvalues[k]!))
  }
  assert(maxTetEigErr < 1e-10, `TS vs Rust tetrahedron 8-dim eigenvalue mismatch: ${maxTetEigErr}`)
  assert(
    Math.abs(tsVnCoupled - rTet.bipartite_vn_entropy_coupled) < 1e-10 &&
      Math.abs(tsVnStatic - rTet.bipartite_vn_entropy_static_singlet) < 1e-10 &&
      Math.abs(
        rTet.dynamical_excess_entropy -
          (rTet.bipartite_vn_entropy_coupled - rTet.bipartite_vn_entropy_static_singlet),
      ) < 1e-11 &&
      Math.abs(rTet.dynamical_excess_entropy - tsVnExcess) < 1e-10 &&
      Math.abs(rTet.singlet_e0 - tsEigs8[0]!) < 1e-10 &&
      Math.abs(rTet.singlet_e1 - tsEigs8[1]!) < 1e-10 &&
      Math.abs(rTet.singlet_gap - (rTet.singlet_e1 - rTet.singlet_e0)) < 1e-11 &&
      rTet.singlet_gap > 3.9 &&
      rTet.dynamical_excess_entropy > 0.34 &&
      rTet.bipartite_vn_entropy_decoupled_ctrl < 1e-12,
    `Tetrahedron bipartite entanglement check failed: coupled=${tsVnCoupled}, static=${tsVnStatic}, gap=${rTet.singlet_gap}`,
  )

  // Fail-closed audit of the classical 5D continuous SU(2) Wilson-action slab proxy & SU(2) vs 2T freezing
  // (tests coupling accumulation across slab geometries, NOT full 5D SO(5) QLM meron QMC)
  const mc = art.part2_so5_quantum_link_dtheory.dtheory_dimensional_reduction
  const isFull = modeLabel === 'full'
  assert(mc.su2_vs_2t_freezing.points.length >= 6, 'Expected >= 6 beta points in freezing sweep')
  let tsSu2MaxHyst = 0
  let tsSub2tMaxHyst = 0
  let tsSub2tBetaEst = 0
  for (const fp of mc.su2_vs_2t_freezing.points) {
    const hSu2 = Math.abs(fp.su2_cold - fp.su2_warm)
    const h2t = Math.abs(fp.sub2t_cold - fp.sub2t_warm)
    assert(
      Math.abs(fp.su2_hyst - hSu2) < 1e-11 && Math.abs(fp.sub2t_hyst - h2t) < 1e-11,
      `Freezing point hysteresis arithmetic mismatch at beta=${fp.beta}`,
    )
    if (hSu2 > tsSu2MaxHyst) tsSu2MaxHyst = hSu2
    if (h2t > tsSub2tMaxHyst) {
      tsSub2tMaxHyst = h2t
      tsSub2tBetaEst = fp.beta
    }
  }
  assert(
    Math.abs(mc.su2_vs_2t_freezing.su2_max_hysteresis - tsSu2MaxHyst) < 1e-11 &&
      Math.abs(mc.su2_vs_2t_freezing.sub2t_max_hysteresis - tsSub2tMaxHyst) < 1e-11 &&
      Math.abs(mc.su2_vs_2t_freezing.sub2t_beta_freeze_est - tsSub2tBetaEst) < 1e-12,
    'Freezing summary max hysteresis or argmax beta mismatch vs recomputed points',
  )
  assert(
    mc.su2_vs_2t_freezing.su2_max_hysteresis < (isFull ? 0.025 : 0.045),
    `Continuous SU(2) hysteresis too large: ${mc.su2_vs_2t_freezing.su2_max_hysteresis}`,
  )
  assert(
    mc.su2_vs_2t_freezing.sub2t_max_hysteresis > 0.20,
    `Discrete 2T must exhibit strong freezing hysteresis (>0.20), got ${mc.su2_vs_2t_freezing.sub2t_max_hysteresis}`,
  )

  // Strict monotonicity of 4D D_4 reference curve (both beta and plaq_mean strictly increasing)
  const refCurve = mc.d4_4d_reference_curve
  assert(refCurve.length >= 9, `Expected >= 9 points in d4_4d_reference_curve, got ${refCurve.length}`)
  for (let i = 1; i < refCurve.length; i++) {
    const prev = refCurve[i - 1]!
    const cur = refCurve[i]!
    assert(
      cur.beta > prev.beta && cur.plaq_mean > prev.plaq_mean,
      `d4_4d_reference_curve must be strictly monotone: beta ${prev.beta}->${cur.beta}, plaq ${prev.plaq_mean}->${cur.plaq_mean}`,
    )
  }
  const tsInterpBetaEff = (plaq: number): number => {
    const c0 = refCurve[0]!
    if (plaq <= c0.plaq_mean) {
      return c0.beta * (plaq / Math.max(c0.plaq_mean, 1e-9))
    }
    for (let i = 1; i < refCurve.length; i++) {
      const prev = refCurve[i - 1]!
      const cur = refCurve[i]!
      if (plaq <= cur.plaq_mean) {
        const frac = (plaq - prev.plaq_mean) / Math.max(cur.plaq_mean - prev.plaq_mean, 1e-12)
        return prev.beta + frac * (cur.beta - prev.beta)
      }
    }
    const last = refCurve[refCurve.length - 1]!
    const prev = refCurve[refCurve.length - 2]!
    const slope = (last.beta - prev.beta) / Math.max(last.plaq_mean - prev.plaq_mean, 1e-6)
    return last.beta + slope * (plaq - last.plaq_mean)
  }

  assert(
    mc.uniform_stack.length === 4 &&
      mc.hyperbolic_decaying_warp_stack.length === 4 &&
      mc.growing_shell_area_stack.length === 4,
    'Expected L_5 = 1..4 for all 3 D-Theory slab stacks',
  )
  const expectedLam = 3 + 2 * Math.SQRT2
  assert(Math.abs(mc.lambda_3434 - expectedLam) < 1e-12, 'lambda_3434 mismatch')
  const expectedCap = (mc.beta5 * expectedLam) / (expectedLam - 1)
  assert(
    Math.abs(mc.decaying_warp_asymptotic_cap - expectedCap) < 1e-12 &&
      expectedCap < 1.21 * mc.beta5,
    'Decaying warp cap mismatch',
  )

  // Independent TS recomputation of ALL derived slab fields across all 3 stacks (L_5 = 1..4)
  const verifySlabStack = (
    name: string,
    stack: readonly SlabPointJson[],
    weightFn: (s: number) => number,
  ): void => {
    for (let i = 0; i < 4; i++) {
      const p = stack[i]!
      const l5 = i + 1
      assert(p.l5 === l5, `${name}[${i}] l5 mismatch: ${p.l5}`)
      let wSum = 0
      for (let s = 0; s < l5; s++) wSum += weightFn(s)
      assert(
        Math.abs(p.weight_sum - wSum) < 1e-11,
        `${name} l5=${l5} weight_sum mismatch: ${p.weight_sum} vs ${wSum}`,
      )
      assert(
        p.plaq_err >= 0 &&
          Number.isFinite(p.plaq_err) &&
          p.plaq_slice0_err >= 0 &&
          Number.isFinite(p.plaq_slice0_err),
        `${name} l5=${l5} invalid block-averaged SE`,
      )
      const tsBetaEff = tsInterpBetaEff(p.plaq_slice0)
      assert(
        Math.abs(p.beta_eff_matched - tsBetaEff) < 1e-11,
        `${name} l5=${l5} beta_eff_matched mismatch: ${p.beta_eff_matched} vs ${tsBetaEff}`,
      )
      const tsSigma = -0.5 * Math.log(Math.max(p.diamond_slice0, 1e-9))
      assert(
        Math.abs(p.sigma_diamond - tsSigma) < 1e-11,
        `${name} l5=${l5} sigma_diamond mismatch: ${p.sigma_diamond} vs ${tsSigma}`,
      )
      const tsXi = 1 / Math.sqrt(Math.max(tsSigma, 1e-9))
      assert(
        Math.abs(p.xi_diamond - tsXi) < 1e-11,
        `${name} l5=${l5} xi_diamond mismatch: ${p.xi_diamond} vs ${tsXi}`,
      )
      const tsChi =
        -0.5 *
        Math.log(
          Math.pow(Math.max(p.diamond_slice0, 1e-12), 3) /
            Math.pow(Math.max(p.plaq_slice0, 1e-12), 4),
        )
      assert(
        Math.abs(p.chi_rhombus - tsChi) < 1e-11,
        `${name} l5=${l5} chi_rhombus mismatch: ${p.chi_rhombus} vs ${tsChi}`,
      )
    }
  }
  verifySlabStack('uniform_stack', mc.uniform_stack, () => 1)
  verifySlabStack('hyperbolic_decaying_warp_stack', mc.hyperbolic_decaying_warp_stack, (s) =>
    Math.pow(expectedLam, -s),
  )
  verifySlabStack('growing_shell_area_stack', mc.growing_shell_area_stack, (s) => Math.pow(1.5, s))

  // Assert decaying {3,4,3,4} warp strictly obeys beta_eff_matched < expectedCap at EVERY L_5 = 1..4
  for (const p of mc.hyperbolic_decaying_warp_stack) {
    assert(
      p.beta_eff_matched < expectedCap,
      `Decaying warp violated asymptotic cap at L_5=${p.l5}: beta_eff=${p.beta_eff_matched} >= cap=${expectedCap}`,
    )
  }

  // Strict monotonicity of uniform stack plaq_slice0, beta_eff_matched, and xi_diamond across L_5 = 1..4
  for (let i = 1; i < 4; i++) {
    const prev = mc.uniform_stack[i - 1]!
    const cur = mc.uniform_stack[i]!
    assert(
      cur.plaq_slice0 > prev.plaq_slice0 + 0.02,
      `Uniform stack plaq_slice0 must grow strictly with L_5 (${prev.plaq_slice0} -> ${cur.plaq_slice0})`,
    )
    assert(
      cur.beta_eff_matched > prev.beta_eff_matched + 0.10,
      `Uniform stack beta_eff_matched must grow strictly with L_5 (${prev.beta_eff_matched} -> ${cur.beta_eff_matched})`,
    )
    assert(
      cur.xi_diamond > prev.xi_diamond,
      `Uniform stack xi_diamond must grow strictly with L_5 (${prev.xi_diamond} -> ${cur.xi_diamond})`,
    )
  }

  // Independent TS recomputation of all 4 summary growth/saturation ratios (< 1e-11)
  const tsUniXiRatio =
    mc.uniform_stack[3]!.xi_diamond / Math.max(mc.uniform_stack[0]!.xi_diamond, 1e-9)
  const tsUniBetaRatio =
    mc.uniform_stack[3]!.beta_eff_matched / Math.max(mc.uniform_stack[0]!.beta_eff_matched, 1e-9)
  const tsWarpMaxOverL1 =
    Math.max(...mc.hyperbolic_decaying_warp_stack.map((p) => p.beta_eff_matched)) /
    Math.max(mc.hyperbolic_decaying_warp_stack[0]!.beta_eff_matched, 1e-9)
  const tsGrowOverUniL4 =
    mc.growing_shell_area_stack[3]!.beta_eff_matched /
    Math.max(mc.uniform_stack[3]!.beta_eff_matched, 1e-9)
  assert(
    Math.abs(mc.uniform_xi_growth_ratio - tsUniXiRatio) < 1e-11 &&
      Math.abs(mc.uniform_beta_eff_growth_ratio - tsUniBetaRatio) < 1e-11 &&
      Math.abs(mc.warped_beta_eff_max_over_l1 - tsWarpMaxOverL1) < 1e-11 &&
      Math.abs(mc.growing_beta_eff_l4_over_uniform_l4 - tsGrowOverUniL4) < 1e-11,
    'Slab summary ratio mismatch vs independent TS recomputation',
  )
  assert(
    mc.uniform_xi_growth_ratio > 1.35 && mc.uniform_beta_eff_growth_ratio > 2.2,
    `Uniform D-Theory growth ratios too small: xi=${mc.uniform_xi_growth_ratio}, beta=${mc.uniform_beta_eff_growth_ratio}`,
  )
  assert(
    mc.warped_beta_eff_max_over_l1 < 1.40,
    `Decaying {3,4,3,4} warp must saturate (< 1.40x L_5=1), got ${mc.warped_beta_eff_max_over_l1}`,
  )
  assert(
    mc.growing_beta_eff_l4_over_uniform_l4 > 1.06 &&
      mc.growing_shell_area_stack[3]!.plaq_mean > mc.uniform_stack[3]!.plaq_mean + 0.12,
    `Growing shell-area stack must exceed uniform stack at L_5=4 (slice0 beta ratio=${mc.growing_beta_eff_l4_over_uniform_l4}, plaq_mean=${mc.growing_shell_area_stack[3]!.plaq_mean} vs ${mc.uniform_stack[3]!.plaq_mean})`,
  )

  recordGate(
    'RQD-G3',
    'Tier A+B',
    'D_4 Tetrahedron 8-Dim Singlet ED, Entanglement & Classical 5D Wilson-Slab Proxy Scaling',
    true,
    `Tet 8-dim eig err=${maxTetEigErr.toExponential(1)}, S_vN=${tsVnCoupled.toFixed(3)} (excess=${tsVnExcess.toFixed(3)} over static ${tsVnStatic.toFixed(3)}, decoupled=0), SU(2) hyst=${mc.su2_vs_2t_freezing.su2_max_hysteresis.toFixed(4)} vs 2T=${mc.su2_vs_2t_freezing.sub2t_max_hysteresis.toFixed(3)}, uni beta_eff=${mc.uniform_beta_eff_growth_ratio.toFixed(2)}x / xi=${mc.uniform_xi_growth_ratio.toFixed(2)}x vs warp sat=${mc.warped_beta_eff_max_over_l1.toFixed(2)}x`,
    t0,
  )
}

// =================================================================================================
// GATE 4: EXACT 4D CHESSBOARD BOUND (Q_4 65,536 STATES) & ROOT-MIRROR KERNEL NEGATIVE CONTROL
// =================================================================================================

function gate4ChessboardAndRootKernel(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_d4_reflection_positivity

  // 1. Independent TS exact 8x8 Q_8 root-mirror crossing kernel across beta = +1.0, +0.5, -2.0
  assert(p1.root_mirror_kernel.length === 3, 'Expected 3 beta points in root_mirror_kernel')
  let maxRkErr = 0
  for (const rk of p1.root_mirror_kernel) {
    const m = new Float64Array(64)
    for (let um = 0; um < 8; um++) {
      for (let up = 0; up < 8; up++) {
        m[um * 8 + up] = Math.exp(rk.beta * tsQ8ReTrHalf(tsQ8Mul(up, tsQ8Inv(um))))
      }
    }
    const { vals } = tsJacobiSymEig(8, m)
    const tsMin = vals[0]!
    const tsMax = vals[7]!
    const exactSpinHalf = 2 * Math.sinh(rk.beta)
    maxRkErr = Math.max(
      maxRkErr,
      Math.abs(tsMin - rk.lambda_min),
      Math.abs(tsMax - rk.lambda_max),
      Math.abs(exactSpinHalf - rk.exact_spin_half_eig),
    )
    assert(maxRkErr < 1e-11, `Root kernel mismatch at beta=${rk.beta}: ${maxRkErr}`)
    if (rk.beta > 0) {
      assert(tsMin > 0 && rk.psd_holds, `Root kernel must be PSD at beta=${rk.beta}`)
    } else {
      assert(
        tsMin < -7.0 && Math.abs(tsMin - exactSpinHalf) < 1e-11 && !rk.psd_holds,
        `Root kernel beta=${rk.beta} negative control must fail with lambda_min = 2 sinh(-2)`,
      )
    }
  }

  // 2. Independent TS exact 4D hypercube Q_4 (65,536 states) chessboard check
  const q4Edges: [number, number][] = []
  for (let v = 0; v < 16; v++) {
    for (let b = 0; b < 4; b++) {
      const u = v ^ (1 << b)
      if (v < u) q4Edges.push([v, u])
    }
  }
  const popcount4 = (v: number): number =>
    (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1) + ((v >> 3) & 1)
  const stagSign = Array.from({ length: 16 }, (_, v) => (popcount4(v) % 2 === 0 ? 1 : -1))
  // Single pass over 65,536 states computes bond sum B(cfg), uniform sum U(cfg), and staggered sum S(cfg)
  const bArr = new Int8Array(65536)
  const uArr = new Int8Array(65536)
  const sArr = new Int8Array(65536)
  for (let cfg = 0; cfg < 65536; cfg++) {
    let eb = 0
    for (let k = 0; k < 32; k++) {
      const [u, v] = q4Edges[k]!
      eb += ((cfg >> u) & 1) === ((cfg >> v) & 1) ? 1 : -1
    }
    let eu = 0
    let es = 0
    for (let v = 0; v < 16; v++) {
      const sv = ((cfg >> v) & 1) === 1 ? 1 : -1
      eu += sv
      es += stagSign[v]! * sv
    }
    bArr[cfg] = eb
    uArr[cfg] = eu
    sArr[cfg] = es
  }
  const logZFrom = (jBond: number, h: number, staggered: boolean): number => {
    const fArr = staggered ? sArr : uArr
    let maxE = -Infinity
    for (let cfg = 0; cfg < 65536; cfg++) {
      const e = jBond * bArr[cfg]! + h * fArr[cfg]!
      if (e > maxE) maxE = e
    }
    let sum = 0
    for (let cfg = 0; cfg < 65536; cfg++) {
      sum += Math.exp(jBond * bArr[cfg]! + h * fArr[cfg]! - maxE)
    }
    return maxE + Math.log(sum)
  }

  const cb = p1.chessboard_4d_q4
  const tsFerroInhom = logZFrom(0.25, 0.8, true)
  const tsFerroHom = logZFrom(0.25, 0.8, false)
  const tsFerroMargin = tsFerroHom - tsFerroInhom
  const tsAfInhom = logZFrom(-0.8, 0.8, true)
  const tsAfHom = logZFrom(-0.8, 0.8, false)
  const tsAfViol = tsAfInhom - tsAfHom

  const cbErr = Math.max(
    Math.abs(tsFerroInhom - cb.ferro_log_z_inhom),
    Math.abs(tsFerroHom - cb.ferro_mean_log_z_hom),
    Math.abs(tsFerroMargin - cb.ferro_margin),
    Math.abs(tsAfInhom - cb.antiferro_log_z_inhom),
    Math.abs(tsAfHom - cb.antiferro_mean_log_z_hom),
    Math.abs(tsAfViol - cb.antiferro_violation),
  )
  assert(cbErr < 1e-10, `4D Q_4 chessboard TS vs Rust mismatch: ${cbErr}`)
  assert(
    tsFerroMargin > 0.5 && cb.ferro_bound_holds && tsAfViol > 10.0 && cb.antiferro_neg_ctrl_violates,
    `4D Q_4 chessboard compliance / AF control failed: margin=${tsFerroMargin}, viol=${tsAfViol}`,
  )

  recordGate(
    'RQD-G4',
    'Tier A+B',
    'Exact 4D Hypercube Q_4 Chessboard Bound & Root-Mirror beta >= 0 vs beta < 0 Control',
    true,
    `Root kernel err=${maxRkErr.toExponential(1)} (beta=-2 eig=${(2 * Math.sinh(-2)).toFixed(4)} < 0), Q_4 65,536-state chessboard err=${cbErr.toExponential(1)} (ferro margin=+${tsFerroMargin.toFixed(3)}, AF viol=+${tsAfViol.toFixed(2)})`,
    t0,
  )
}

// =================================================================================================
// GATE 5: HONEST TIER-A / TIER-B / TIER-C EPISTEMIC SCOPE LEDGER AUDIT
// =================================================================================================

function gate5EpistemicLedgerAudit(art: RustArtifact): void {
  const t0 = performance.now()
  const tc = art.tier_c_honest_boundary
  assert(
    art.part2_so5_quantum_link_dtheory.dtheory_dimensional_reduction.mc_model ===
      'classical_5d_su2_wilson_slab_proxy',
    'Part 2C mc_model must explicitly declare classical_5d_su2_wilson_slab_proxy',
  )
  assert(tc.d4_site_mirror_rp_all_real_beta === true, 'd4_site_mirror_rp_all_real_beta must be true')
  assert(tc.d4_root_mirror_rp_nonneg_beta === true, 'd4_root_mirror_rp_nonneg_beta must be true')
  assert(
    tc.so5_qlm_zero_freezing_continuous_su2 === true,
    'so5_qlm_zero_freezing_continuous_su2 must be true',
  )
  assert(tc.qlm_5d_qmc_simulated === false, 'qlm_5d_qmc_simulated must be false')
  assert(
    tc.dtheory_5d_coulomb_proved_analytically === false,
    'dtheory_5d_coulomb_proved_analytically must be false',
  )
  assert(tc.su3_d4_qlm_closed === false, 'su3_d4_qlm_closed must be false')
  assert(tc.bare_u_derives_qlm === false, 'bare_u_derives_qlm must be false')
  assert(tc.clay_millennium_proved === false, 'clay_millennium_proved must be false')
  assert(tc.proved_in_tier_a.length > 40, 'proved_in_tier_a summary too short')
  assert(tc.remaining_analytic_gap.length > 40, 'remaining_analytic_gap summary too short')

  recordGate(
    'RQD-G5',
    'Tier A/C',
    'Honest Tier-A / Tier-B / Tier-C Epistemic Scope Ledger Audit',
    true,
    'mc_model=classical_5d_su2_wilson_slab_proxy, qlm_5d_qmc_simulated=false, clay_millennium_proved=false, dtheory_5d_coulomb_proved_analytically=false, su3_d4_qlm_closed=false, bare_u_derives_qlm=false',
    t0,
  )
}

// =================================================================================================
// GATE 6: LEAN 4.35.0 STATIC AUDIT, ZERO-DEP CARGO, ZERO-PRNG AUDIT, 24-RULE HYGIENE & BUDGETS
// =================================================================================================

function splitLeanCodeAndComments(src: string): {
  readonly codeOnly: string
  readonly commentsOnly: string
} {
  let code = ''
  let comments = ''
  let i = 0
  let inLineComment = false
  let blockDepth = 0
  let inString = false
  const n = src.length
  while (i < n) {
    const ch = src[i]!
    const next = i + 1 < n ? src[i + 1]! : ''
    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        code += '\n'
        comments += '\n'
      } else {
        comments += ch
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') code += '\n'
        comments += ch
        i++
      }
      continue
    }
    if (inString) {
      code += ch
      if (ch === '\\' && i + 1 < n) {
        code += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '"') {
      inString = true
      code += ch
      i++
      continue
    }
    code += ch
    i++
  }
  assert(blockDepth === 0, 'Unclosed Lean block comment')
  return { codeOnly: code, commentsOnly: comments }
}

function extractAllComments(src: string, lang: 'rust' | 'ts'): string {
  let out = ''
  let i = 0
  let lastNonWs = ''
  const regexPrevChars = '=(,[!&|?:;{}'
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''

    // Rust raw string literal r"..." or r#"..."#
    if (lang === 'rust' && ch === 'r' && (next === '"' || next === '#')) {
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

    // Single-quoted string (TS) or char literal (Rust, skipping lifetimes)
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

    // Regex literal in TS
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

function gate6LeanCargoHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // 1. Lean 4.35.0 static audit
  const { codeOnly, commentsOnly } = splitLeanCodeAndComments(leanRaw)
  assert(/^module\s*$/m.test(codeOnly), 'Lean module must start with module header')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNs = false
  let headlineCount = 0
  const publicTheorems: string[] = []
  const declIdentifiers: string[] = []
  const vibeImports: string[] = []

  for (const rawLine of codeOnly.split('\n')) {
    const line = rawLine.trim()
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
      if (name === 'D4ReflectionPositivityAndQuantumLinkDTheory') hasSubNs = true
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
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.D4ReflectionPositivityAndQuantumLinkDTheory namespace')
  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_rqd_d4_site_mirror_reflection_positivity_and_t2_psd',
    'thm_rqd_d4_root_mirror_reflection_positivity_and_4d_chessboard',
    'thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance',
    'thm_rqd_qlm_plaquette_triangle_gauss_commutation',
    'thm_rqd_dtheory_dimensional_reduction_exponential_xi_and_hyperbolic_depth',
    'thm_rqd_tier_c_dtheory_5d_coulomb_and_clay_scope',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }

  // Verify every imported Vibe.* module is actively referenced in proof code
  const activeVibeRefs: readonly (readonly [string, string])[] = [
    ['Vibe.Geometry', 'Vibe.thm_d4_no_straddling_triangles'],
    ['Vibe.Base.D4Roots', 'Vibe.Base.D4.root24'],
    ['Vibe.Base.Q8', 'Vibe.Base.Q8.gToC'],
    ['Vibe.Base.LinearAlgebra', 'Vibe.Base.LA.frobSqC'],
    ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.geomPartialSumReal'],
    ['Vibe.D4YangMillsMassGapAnd24CellGauge', 'Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0'],
    ['Vibe.AllLoopLorentzAndScaleHierarchy', 'Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR'],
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

  // 3. Deterministic fixed-seed MC + zero-PRNG Parts 1 / 2A / 2B audit
  for (const banned of ['rand::', 'StdRng', 'SmallRng', 'thread_rng', 'SystemTime', 'UNIX_EPOCH']) {
    assert(!rustRaw.includes(banned), `Forbidden non-deterministic Rust token ${banned}`)
  }
  assert(
    rustRaw.includes('pub const FIXED_MC_BASE_SEED: u64 ='),
    'Part 2C slab MC must declare explicit compile-time FIXED_MC_BASE_SEED',
  )
  const p1Start = rustRaw.indexOf('mod d4_reflection_positivity {')
  const mcStart = rustRaw.indexOf('mod dtheory_slab_mc {')
  assert(p1Start > 0 && mcStart > p1Start, 'Could not locate Part 1 / 2A / 2B slice in Rust')
  const exactSlice = rustRaw.slice(p1Start, mcStart)
  for (const qPrng of ['DetRng', 'splitmix', 'xorshift', 'xoshiro', 'FIXED_MC_BASE_SEED', 'next_f64']) {
    assert(
      !exactSlice.toLowerCase().includes(qPrng.toLowerCase()),
      `Exact Parts 1/2A/2B must be zero-PRNG, found token ${qPrng}`,
    )
  }

  // 4. Zero negative-zero JSON & upgraded extractAllComments zero-semicolon audit
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) found in JSON artifact')
  assert(!extractAllComments(rustRaw, 'rust').includes(semiChar), 'Prose semicolon in Rust comments')
  assert(!extractAllComments(verifierRaw, 'ts').includes(semiChar), 'Prose semicolon in TS comments')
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
    ['british-spelling', new RegExp('\\b(analy' + 'se|behav' + 'iour|col' + 'our|normal' + 'ise|real' + 'ise|cen' + 'tre|flav' + 'our|neigh' + 'bour|minim' + 'ise|maxim' + 'ise)\\b', 'i')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['D4ReflectionPositivityAndQuantumLinkDTheory.lean', leanRaw],
    ['d4-rp-quantum-link-dtheory-rust/Cargo.toml', cargoRaw],
    ['d4-rp-quantum-link-dtheory-rust/src/main.rs', rustRaw],
    ['test/verify/d4-rp-quantum-link-dtheory.ts', verifierRaw],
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
    'RQD-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, PRNG Separation, 24-Rule Hygiene & Budgets',
    true,
    `6/6 thm_rqd_* + ${vibeImports.length}/${vibeImports.length} active Vibe imports, 0 forbidden, 0 Cargo deps, 0-PRNG Parts 1/2A/2B, 0 neg-zero, 0 comment semicolons, 0/24 hygiene leaks x 5 files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1D4TorusAndTransferMatrixT2(rustArtifact)
gate2So5AlgebraAndSingleTriangle(rustArtifact)
gate3TetrahedronAndDTheoryScaling(rustArtifact, modeLabel)
gate4ChessboardAndRootKernel(rustArtifact)
gate5EpistemicLedgerAudit(rustArtifact)
gate6LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (d4-rp-quantum-link-dtheory / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'd4-rp-quantum-link-dtheory',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
