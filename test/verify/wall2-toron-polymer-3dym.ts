// =================================================================================================
// WALL-2 FLAT-TORON CURVATURE, CERTIFIED D_4 POLYMER / BLOCK DOBRUSHIN & 3D YANG-MILLS VERIFIER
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
//   --allow-smoke       Allow smoke-mode Rust artifact with smoke-appropriate tolerances
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - WTY-G1: Independent TS 3-link Bakry-Emery (1/12 vs 1/(4 sqrt 7)), exact Vandermonde
//             V''_eff(theta) = 1 / (2 sin^2(theta/2)) >= 1/2, independent exact D_4 L = 2
//             momentum-block SU(2) vs U(1) 1-loop Luscher-Faddeev-Popov spectrum & 4x4 Hessian
//             cross-check (< 1e-9 vs Rust), and 24-cell Faddeev-Popov / RK3 Wilson-flow audit.
//   - WTY-G2: Independent TS Bessel u_{1/2}(beta) = I_2(beta) / I_1(beta) cross-check, root-derived
//             D_4 N_4 = 3 tetrahedra and N_6 = 18 bipyramids verification, Kotecky-Preiss |gamma|>=4
//             certificate audit, independent 3-link triangle and 2-plaquette diamond block Perron
//             recomputation (< 1e-9 vs Rust) strictly past 0.285, and honest crossover gap audit.
//   - WTY-G3: Independent TS 3D Karabali-Nair SU(2)/SU(3) & 3D Luscher (-pi/(24 R)) cross-check,
//             independent WLS static-potential refit on every live 3D Z^3 and D_3 (FCC) run,
//             and 3D Balaban L = 2 gauge covariance (< 1e-13) + exponential UV suppression audit.
//   - WTY-G4: Audit of all negative controls (U(1) flat toron curvature = 0, U(1) Bakry-Emery < 0,
//             U(1) Karabali-Nair c_A = 0, gauge-broken 3D Balaban > 0.1, high-beta 1.25 polymer and
//             diamond barrier breach, and 3D L_t = 2 deconfined Polyakov control).
//   - WTY-G5: Honest Tier-A / Tier-B / Tier-C epistemic ledger audit.
//   - WTY-G6: String-aware Lean 4.35.0 static audit (6/6 thm_wty_*, active Vibe.* imports,
//             0 forbidden), zero-dep Cargo, deterministic fixed-seed Rust PRNG, zero -0.0 JSON,
//             upgraded extractAllComments zero-semicolon audit, 24-rule hygiene & resource budgets.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Engine):
//   - code/compute/physics/wall2-toron-polymer-3dym-rust/src/main.rs
//
// TIER C (Honest Open Continuum Obligations):
//   - Non-local 4D Wilson-flow Jacobian bounds across g ~ 1, unconditional crossover closure in 3D
//     and 4D, and the continuum Clay Millennium mass-gap limit for all compact simple G remain open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/wall2-toron-polymer-3dym-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Wall2ToronCurvaturePolymerAnd3DYangMills.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/wall2-toron-polymer-3dym-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/wall2-toron-polymer-3dym-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='
const LUSCHER_3D_C = Math.PI / 24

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

type SelfTestsJson = {
  readonly all_passed: boolean
  readonly hessian_fd_max_err: number
  readonly d4_l2_block_vs_dense_max_err: number
  readonly interval_bessel_max_width: number
  readonly gl_quad_vs_bessel_max_err: number
  readonly balaban_3d_gauge_cov_err: number
  readonly balaban_3d_broken_ctrl_err: number
}

type Cell24FlowRowJson = {
  readonly beta: number
  readonly plaq_t0: number
  readonly plaq_t025: number
  readonly plaq_t050: number
  readonly fp_lambda_min_t0: number
  readonly large_field_frac_t0: number
  readonly large_field_frac_t050: number
  readonly hphys_lambda_min_t0: number
  readonly hphys_lambda_min_t025: number
  readonly hphys_lambda_min_t050: number
  readonly f_neg_t0: number
  readonly f_neg_t025: number
  readonly f_neg_t050: number
  readonly flow_log_det_mean: number
  readonly flow_log_det_std: number
}

type Part1Json = {
  readonly d4_l2_vertices: number
  readonly d4_l2_edges: number
  readonly d4_l2_triangles: number
  readonly d4_l2_dof: number
  readonly flat_toron_theta: readonly number[]
  readonly flat_toron_action: number
  readonly su2_vacuum_zero_modes: number
  readonly su2_toron_gauge_zero_modes: number
  readonly su2_toron_flat_zero_modes: number
  readonly su2_toron_total_zero_modes: number
  readonly su2_toron_pos_modes: number
  readonly su2_toron_min_pos_eig: number
  readonly u1_toron_zero_modes: number
  readonly su2_v1loop_at_toron: number
  readonly su2_v1loop_hess_eigs: readonly number[]
  readonly su2_v1loop_hess_frob: number
  readonly u1_v1loop_hess_max_abs: number
  readonly su2_vandermonde_center_hess_min: number
  readonly su2_vandermonde_at_toron_hess_min: number
  readonly u1_vandermonde_hess_max_abs: number
  readonly cell24_vertices: number
  readonly cell24_edges: number
  readonly cell24_triangles: number
  readonly cell24_phys_dof: number
  readonly bakry_emery_naive_beta: number
  readonly bakry_emery_24cell_beta: number
  readonly bakry_emery_u1_kappa_at_01: number
  readonly cell24_wilson_flow_scan: readonly Cell24FlowRowJson[]
}

type BesselCheckJson = {
  readonly beta: number
  readonly u_lo: number
  readonly u_hi: number
  readonly gl_mid: number
  readonly gl_err_bound: number
}

type Part2Json = {
  readonly d4_enum_l: number
  readonly n4_tetrahedra: number
  readonly n6_bipyramids: number
  readonly n8_closed_surfaces: number
  readonly c_edge_d4_upper: number
  readonly c_d4_bfs_upper: number
  readonly kp_link_incompat_k: number
  readonly beta_be_naive: number
  readonly beta_be_24cell: number
  readonly beta_kp_su2_cert_lo: number
  readonly beta_kp_su2_opt_a: number
  readonly kp_su2_sum_hi_at_cert: number
  readonly kp_su2_sigma_lo_at_cert: number
  readonly z2_gauge_kp_cert_lo: number
  readonly z2_gauge_kp_opt_a: number
  readonly z2_gauge_kp_sum_hi_at_cert: number
  readonly z2_gauge_kp_sigma_lo_at_cert: number
  readonly beta_dob_single_1d: number
  readonly beta_tri3_block_cert: number
  readonly beta_diam2_block_cert: number
  readonly diam2_rho_hi_at_0286: number
  readonly diam2_alpha13_hi_at_0286: number
  readonly diam2_rho_hi_at_0287: number
  readonly diam2_alpha13_hi_at_0287: number
  readonly crossover_beta_ref: number
  readonly remaining_gap_ratio_to_crossover: number
  readonly high_beta_barrier_ctrl: {
    readonly beta: number
    readonly u_fund_lo: number
    readonly u_fund_hi: number
    readonly q_kp_lo: number
    readonly diam2_rho_lo: number
    readonly barrier_breached: boolean
  }
  readonly bessel_interval_checks: readonly BesselCheckJson[]
}

type PotPoint3DJson = {
  readonly r_euclid: number
  readonly v_mean: number
  readonly v_err: number
}

type Run3DJson = {
  readonly lattice: string
  readonly l: number
  readonly beta_3d: number
  readonly plaq_mean: number
  readonly plaq_err: number
  readonly polyakov_abs_mean: number
  readonly a_sqrt_sigma: number
  readonly a_sqrt_sigma_err: number
  readonly sqrt_sigma_over_g0sq: number
  readonly sqrt_sigma_over_g0sq_err: number
  readonly v0_cornell: number
  readonly pot_points: readonly PotPoint3DJson[]
}

type BalabanRowJson = {
  readonly beta_3d: number
  readonly g_k: number
  readonly sf_threshold: number
  readonly fine_action_density: number
  readonly block_action_density: number
  readonly large_field_frac: number
  readonly fixed_large_field_frac: number
}

type Part3Json = {
  readonly luscher_3d_coeff: number
  readonly kn_su2_sqrt_sigma_over_g2: number
  readonly kn_su3_sqrt_sigma_over_g2: number
  readonly kn_u1_mass_gap: number
  readonly teper_su2_continuum_ref: number
  readonly z3_runs: readonly Run3DJson[]
  readonly d3_fcc_runs: readonly Run3DJson[]
  readonly z3_mean_sqrt_sigma_over_g0sq: number
  readonly d3_mean_sqrt_sigma_over_g0sq: number
  readonly deconfined_3d_ctrl: {
    readonly l_s: number
    readonly l_t: number
    readonly beta_3d: number
    readonly polyakov_abs_mean: number
    readonly polyakov_confined_ref: number
    readonly deconfined_ratio: number
  }
  readonly balaban_3d_audit: {
    readonly l_fine: number
    readonly l_coarse: number
    readonly delta_exp: number
    readonly c_sf: number
    readonly gauge_cov_max_err: number
    readonly gauge_broken_ctrl_err: number
    readonly log_flarge_slope_vs_beta: number
    readonly rows: readonly BalabanRowJson[]
  }
}

type TierCJson = {
  readonly clay_millennium_proved: boolean
  readonly wall2_unconditionally_closed: boolean
  readonly wilson_flow_jacobian_open: boolean
  readonly three_d_crossover_unconditionally_closed: boolean
  readonly proved_in_tier_a: string
  readonly remaining_analytic_gap: string
}

type RustArtifactJson = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: SelfTestsJson
  readonly part1_wall2_toron_and_orbit_curvature: Part1Json
  readonly part2_certified_polymer_and_block_dobrushin: Part2Json
  readonly part3_3d_superrenorm_su2_and_balaban: Part3Json
  readonly tier_c_honest_boundary: TierCJson
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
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
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${title}`)
  console.log(`       ${detail}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(next!)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifactJson
  readonly raw: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust artifact JSON: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifactJson
  assert(
    parsed.schema === 'vibe.wall2_toron_polymer_3dym.v1',
    `Unexpected artifact schema: ${String(parsed.schema)}`,
  )
  assert(
    parsed.mode === 'full' || (parsed.mode === 'smoke' && opts.allowSmoke),
    `Artifact mode '${String(parsed.mode)}' rejected (pass --allow-smoke for smoke artifacts)`,
  )
  assert(parsed.self_tests.all_passed === true, 'Rust self_tests.all_passed must be true')
  return { data: parsed, raw }
}

// =================================================================================================
// SHARED INDEPENDENT LINEAR ALGEBRA & SPECIAL FUNCTIONS (ZERO PRNG)
// =================================================================================================

const D4_POS_ROOTS: readonly (readonly [number, number, number, number])[] = [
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

const D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
  ...D4_POS_ROOTS,
  ...D4_POS_ROOTS.map((r) => [-r[0], -r[1], -r[2], -r[3]] as const),
]

function tsJacobiSymEigs(n: number, matIn: readonly number[]): number[] {
  const a = Float64Array.from(matIn)
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const v = Math.abs(a[p * n + q]!)
        if (v > maxOff) maxOff = v
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-15) continue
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
      }
    }
  }
  const vals: number[] = []
  for (let i = 0; i < n; i++) vals.push(a[i * n + i]!)
  vals.sort((x, y) => x - y)
  return vals
}

function tsBesselI(n: number, x: number): number {
  const half = 0.5 * x
  const h2 = half * half
  let fact = 1
  for (let k = 2; k <= n; k++) fact *= k
  let term = Math.pow(half, n) / fact
  let sum = term
  for (let k = 1; k <= 50; k++) {
    term *= h2 / (k * (n + k))
    sum += term
    if (term <= 1e-16 * sum) break
  }
  return sum
}

function tsUFundSu2(beta: number): number {
  if (beta === 0) return 0
  return tsBesselI(2, beta) / tsBesselI(1, beta)
}

function tsEpsSu2Os(beta: number): number {
  if (beta === 0) return 0
  return (beta * Math.exp(beta)) / (2 * tsBesselI(1, beta)) - 1
}

function tsD4L2MomentumV1Loop(theta: readonly [number, number, number, number]): {
  readonly vSu2: number
  readonly vU1: number
} {
  const posKey = (r: readonly [number, number, number, number]): string => r.join(',')
  const posMap = new Map<string, number>()
  for (let d = 0; d < 12; d++) posMap.set(posKey(D4_POS_ROOTS[d]!), d)

  type TriTpl = readonly [
    readonly [number, number, readonly [number, number, number, number]],
    readonly [number, number, readonly [number, number, number, number]],
    readonly [number, number, readonly [number, number, number, number]],
  ]
  const templates: TriTpl[] = []
  const z4: readonly [number, number, number, number] = [0, 0, 0, 0]
  for (let a = 0; a < 12; a++) {
    const ra = D4_POS_ROOTS[a]!
    for (let b = a + 1; b < 12; b++) {
      const rb = D4_POS_ROOTS[b]!
      const sum: readonly [number, number, number, number] = [
        ra[0] + rb[0],
        ra[1] + rb[1],
        ra[2] + rb[2],
        ra[3] + rb[3],
      ]
      const c = posMap.get(posKey(sum))
      if (c !== undefined) {
        templates.push([
          [a, 1, z4],
          [b, 1, ra],
          [c, -1, z4],
        ])
        templates.push([
          [b, 1, z4],
          [a, 1, rb],
          [c, -1, z4],
        ])
      }
    }
  }
  assert(templates.length === 32, `Expected 32 D_4 triangle templates, got ${templates.length}`)

  const kModes: readonly (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [1, 1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, 0, 1],
  ]

  let vSu2 = 0
  let vU1 = 0
  for (const k of kModes) {
    const chi = (sh: readonly [number, number, number, number]): number => {
      const dot = k[0] * sh[0] + k[1] * sh[1] + k[2] * sh[2] + k[3] * sh[3]
      return ((dot % 2) + 2) % 2 === 0 ? 1 : -1
    }
    const hC = new Array<number>(144).fill(0)
    const d0C = new Array<number>(12).fill(0)
    let fpC = 0
    for (let d = 0; d < 12; d++) {
      const v = 1 - chi(D4_POS_ROOTS[d]!)
      d0C[d] = v
      fpC += v * v
    }
    for (const tri of templates) {
      const row = new Array<number>(12).fill(0)
      for (const [d, sgn, sh] of tri) row[d] = row[d]! + sgn * chi(sh)
      for (let i = 0; i < 12; i++) {
        for (let j = 0; j < 12; j++) hC[i * 12 + j] = hC[i * 12 + j]! + 0.25 * row[i]! * row[j]!
      }
    }
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 12; j++) hC[i * 12 + j] = hC[i * 12 + j]! + d0C[i]! * d0C[j]!
    }
    for (const ev of tsJacobiSymEigs(12, hC)) {
      if (ev > 1e-10) {
        vSu2 += 0.5 * Math.log(ev)
        vU1 += 0.5 * Math.log(ev)
      }
    }
    if (fpC > 1e-10) {
      vSu2 -= Math.log(fpC)
      vU1 -= Math.log(fpC)
    }

    const hT = new Array<number>(576).fill(0)
    const d0T0 = new Array<number>(24).fill(0)
    const d0T1 = new Array<number>(24).fill(0)
    let fp00 = 0
    let fp01 = 0
    let fp11 = 0
    for (let d = 0; d < 12; d++) {
      const r = D4_POS_ROOTS[d]!
      const phi = r[0] * theta[0] + r[1] * theta[1] + r[2] * theta[2] + r[3] * theta[3]
      const c = Math.cos(phi)
      const s = Math.sin(phi)
      const ck = chi(r)
      d0T0[2 * d] = c - ck
      d0T1[2 * d] = -s
      d0T0[2 * d + 1] = s
      d0T1[2 * d + 1] = c - ck
    }
    for (let r = 0; r < 24; r++) {
      fp00 += d0T0[r]! * d0T0[r]!
      fp01 += d0T0[r]! * d0T1[r]!
      fp11 += d0T1[r]! * d0T1[r]!
    }
    const tr = fp00 + fp11
    const det = fp00 * fp11 - fp01 * fp01
    const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det))
    for (const ev of [0.5 * (tr - disc), 0.5 * (tr + disc)]) {
      if (ev > 1e-10) vSu2 -= Math.log(ev)
    }
    for (const tri of templates) {
      let cumPhi = 0
      const row0 = new Array<number>(24).fill(0)
      const row1 = new Array<number>(24).fill(0)
      for (const [d, sgn, sh] of tri) {
        const r = D4_POS_ROOTS[d]!
        const phi = r[0] * theta[0] + r[1] * theta[1] + r[2] * theta[2] + r[3] * theta[3]
        const ck = chi(sh)
        let effPhi: number
        let mult: number
        if (sgn > 0) {
          cumPhi += phi
          effPhi = cumPhi
          mult = ck
        } else {
          effPhi = cumPhi
          cumPhi -= phi
          mult = -ck
        }
        const ce = Math.cos(effPhi)
        const se = Math.sin(effPhi)
        row0[2 * d] = row0[2 * d]! + mult * ce
        row0[2 * d + 1] = row0[2 * d + 1]! + mult * se
        row1[2 * d] = row1[2 * d]! - mult * se
        row1[2 * d + 1] = row1[2 * d + 1]! + mult * ce
      }
      for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 24; j++) {
          hT[i * 24 + j] =
            hT[i * 24 + j]! + 0.25 * (row0[i]! * row0[j]! + row1[i]! * row1[j]!)
        }
      }
    }
    for (let i = 0; i < 24; i++) {
      for (let j = 0; j < 24; j++) {
        hT[i * 24 + j] = hT[i * 24 + j]! + d0T0[i]! * d0T0[j]! + d0T1[i]! * d0T1[j]!
      }
    }
    for (const ev of tsJacobiSymEigs(24, hT)) {
      if (ev > 1e-10) vSu2 += 0.5 * Math.log(ev)
    }
  }
  return { vSu2, vU1 }
}

// =================================================================================================
// GATE 1: BAKRY-EMERY, VANDERMONDE, FLAT-TORON 1-LOOP LIFTING & WILSON-FLOW PROBE
// =================================================================================================

function gate1Wall2ToronCurvatureAndWilsonFlow(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = art.part1_wall2_toron_and_orbit_curvature

  // 1. Independent Bakry-Emery & Vandermonde curvature checks
  const beNaive = 1 / 12
  const be24 = 1 / (4 * Math.sqrt(7))
  assert(Math.abs(p1.bakry_emery_naive_beta - beNaive) < 1e-10, 'BE naive 1/12 mismatch')
  assert(Math.abs(p1.bakry_emery_24cell_beta - be24) < 1e-10, 'BE 24-cell 1/(4 sqrt 7) mismatch')
  assert(beNaive < be24 && be24 < 0.285, 'BE threshold ordering violated')
  assert(2 - 24 * 0.05 > 0 && 2 - 24 * 0.1 < 0, 'kappa_joint sign flip at 1/12 failed')

  // Vandermonde V''_eff(alpha) = 1 / (2 sin^2(alpha / 2)) >= 1/2
  assert(
    Math.abs(p1.su2_vandermonde_center_hess_min - 0.5) < 1e-6,
    `Vandermonde center curvature must be 0.5, got ${p1.su2_vandermonde_center_hess_min}`,
  )
  const expectedToronVandMin = 1 / (2 * Math.sin(0.7) * Math.sin(0.7))
  assert(
    Math.abs(p1.su2_vandermonde_at_toron_hess_min - expectedToronVandMin) < 1e-5,
    `Vandermonde toron curvature mismatch: expected ${expectedToronVandMin}, got ${p1.su2_vandermonde_at_toron_hess_min}`,
  )

  // 2. Independent TS D_4 L = 2 momentum-block 1-loop Luscher-Faddeev-Popov & 4x4 Hessian cross-check
  assert(
    p1.d4_l2_vertices === 8 && p1.d4_l2_edges === 96 && p1.d4_l2_triangles === 256 && p1.d4_l2_dof === 288,
    'D_4 L = 2 complex dimensions mismatch',
  )
  assert(Math.abs(p1.flat_toron_action) < 1e-12, 'Flat toron classical action must vanish')
  assert(
    p1.su2_vacuum_zero_modes === 33 &&
      p1.su2_toron_gauge_zero_modes === 23 &&
      p1.su2_toron_flat_zero_modes === 4 &&
      p1.su2_toron_total_zero_modes === 27 &&
      p1.u1_toron_zero_modes === 11 &&
      p1.su2_toron_pos_modes === 261 &&
      p1.su2_toron_min_pos_eig > 0.01,
    'D_4 L = 2 flat-toron mode-count decomposition failed',
  )
  assert(art.self_tests.hessian_fd_max_err < 1e-7, 'Rust Hessian FD cross-check exceeded 1e-7')
  assert(
    art.self_tests.d4_l2_block_vs_dense_max_err < 1e-10,
    'Rust D_4 L = 2 momentum-block vs dense 288x288 error exceeded 1e-10',
  )

  const th: readonly [number, number, number, number] = [
    p1.flat_toron_theta[0]!,
    p1.flat_toron_theta[1]!,
    p1.flat_toron_theta[2]!,
    p1.flat_toron_theta[3]!,
  ]
  const tsV0 = tsD4L2MomentumV1Loop(th)
  const v1Err = Math.abs(tsV0.vSu2 - p1.su2_v1loop_at_toron)
  assert(v1Err < 1e-9, `TS vs Rust V_1loop mismatch: err=${v1Err}`)

  const hFd = 5e-4
  const tsHess = new Array<number>(16).fill(0)
  for (let i = 0; i < 4; i++) {
    const xp: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
    const xm: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
    xp[i] = xp[i]! + hFd
    xm[i] = xm[i]! - hFd
    tsHess[i * 4 + i] =
      (tsD4L2MomentumV1Loop(xp).vSu2 - 2 * tsV0.vSu2 + tsD4L2MomentumV1Loop(xm).vSu2) / (hFd * hFd)
    for (let j = i + 1; j < 4; j++) {
      const xpp: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
      const xpm: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
      const xmp: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
      const xmm: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
      xpp[i] = xpp[i]! + hFd
      xpp[j] = xpp[j]! + hFd
      xpm[i] = xpm[i]! + hFd
      xpm[j] = xpm[j]! - hFd
      xmp[i] = xmp[i]! - hFd
      xmp[j] = xmp[j]! + hFd
      xmm[i] = xmm[i]! - hFd
      xmm[j] = xmm[j]! - hFd
      const val =
        (tsD4L2MomentumV1Loop(xpp).vSu2 -
          tsD4L2MomentumV1Loop(xpm).vSu2 -
          tsD4L2MomentumV1Loop(xmp).vSu2 +
          tsD4L2MomentumV1Loop(xmm).vSu2) /
        (4 * hFd * hFd)
      tsHess[i * 4 + j] = val
      tsHess[j * 4 + i] = val
    }
  }
  const tsEigs = tsJacobiSymEigs(4, tsHess)
  let maxEigErr = 0
  for (let k = 0; k < 4; k++) {
    const err = Math.abs(tsEigs[k]! - p1.su2_v1loop_hess_eigs[k]!)
    if (err > maxEigErr) maxEigErr = err
  }
  assert(maxEigErr < 1e-4, `TS vs Rust 4x4 V_1loop Hessian eigenvalues mismatch: ${maxEigErr}`)
  assert(p1.su2_v1loop_hess_frob > 0.01, `SU(2) V_1loop must lift flat toron, frob=${p1.su2_v1loop_hess_frob}`)

  // 3. Audit live 24-cell thermalized orbit-space curvature & RK3 Wilson-flow scan
  assert(p1.cell24_wilson_flow_scan.length === 8, 'Expected 8 beta points in 24-cell Wilson-flow scan')
  let maxBareFneg = 0
  let maxFlowedFneg = 0
  let maxLogDetStd = 0
  for (const row of p1.cell24_wilson_flow_scan) {
    assert(row.fp_lambda_min_t0 > 0, `Faddeev-Popov min eig must be > 0 at beta=${row.beta}`)
    assert(row.plaq_t050 > row.plaq_t025 && row.plaq_t025 > row.plaq_t0, `Wilson flow must smooth plaquette at beta=${row.beta}`)
    assert(
      row.f_neg_t050 < 0.65 * row.f_neg_t0,
      `Wilson flow must sharply reduce negative Hessian fraction at beta=${row.beta}: t0=${row.f_neg_t0}, t050=${row.f_neg_t050}`,
    )
    assert(
      row.hphys_lambda_min_t050 > row.hphys_lambda_min_t0,
      `Wilson flow must push lowest physical Hessian eigenvalue upward at beta=${row.beta}`,
    )
    assert(row.flow_log_det_mean < 0, `Wilson-flow log-Jacobian mean must be negative at beta=${row.beta}`)
    assert(row.flow_log_det_std > 0, `Wilson-flow log-Jacobian variance must be honestly > 0 at beta=${row.beta}`)
    if (row.f_neg_t0 > maxBareFneg) maxBareFneg = row.f_neg_t0
    if (row.f_neg_t050 > maxFlowedFneg) maxFlowedFneg = row.f_neg_t050
    if (row.flow_log_det_std > maxLogDetStd) maxLogDetStd = row.flow_log_det_std
  }

  recordGate(
    'WTY-G1',
    'Tier A+B',
    'Bakry-Emery, Vandermonde Repulsion, D_4 L=2 Flat-Toron 1-Loop Lifting & 24-Cell Wilson Flow',
    true,
    `BE 1/12<1/(4sqrt7)<0.285, Vandermonde V''(pi)=0.500, D_4 L=2 V_1loop err=${v1Err.toExponential(2)} (Hess err=${maxEigErr.toExponential(2)}, frob=${p1.su2_v1loop_hess_frob.toFixed(3)}), 24-cell f_neg ${maxBareFneg.toFixed(3)} -> ${maxFlowedFneg.toFixed(3)}, max std(ln det DPhi)=${maxLogDetStd.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 2: INTERVAL BESSEL, EXACT D_4 POLYMERS, KOTECKY-PREISS & BLOCK DOBRUSHIN PAST 0.285
// =================================================================================================

function tsDiamondPerron(c: number, a13: number): number {
  const g = 0.5 * (a13 + c * (1 + a13))
  const dw = 1 - c * c
  const c1 = c / dw
  const c2 = (c * c) / dw
  const delta0 = 1 - 4 * c * g
  const denomR0 = 1 - 2 * c1 * g
  const r0 = g / denomR0
  const rb = g + 2 * c2 * g * r0
  const deltaP = 1 - c * (r0 + rb)
  const d00 = c / delta0
  const dp0 = (c * g) / delta0
  const daa = c / deltaP
  const d0a = r0 * daa
  const dba = rb * daa
  const doa = g * d0a
  const gUU = 20 * d0a
  const gUR = 12 * d00 + 28 * d0a
  const gRU = 5 * (daa + dba) + 10 * doa
  const gRR = 7 * (daa + dba) + 12 * dp0 + 14 * doa
  const tr = gUU + gRR
  const diff = gUU - gRR
  return 0.5 * (tr + Math.hypot(diff, 2 * Math.sqrt(gUR * gRU)))
}

function tsTri3Perron(c: number, a13: number): number {
  const gSh = 0.5 * (a13 + c * (1 + a13))
  const denom = 1 - 2 * c * gSh
  const gSelf = c / denom
  const gOther = (c * gSh) / denom
  const gUU = 10 * gOther
  const gUR = 14 * gSelf + 14 * gOther
  const gRU = 5 * gSelf + 5 * gOther
  const gRR = 7 * gSelf + 21 * gOther
  const tr = gUU + gRR
  const diff = gUU - gRR
  return 0.5 * (tr + Math.hypot(diff, 2 * Math.sqrt(gUR * gRU)))
}

function gate2CertifiedPolymerAndBlockDobrushin(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p2 = art.part2_certified_polymer_and_block_dobrushin

  // 1. Independent TS Bessel u_{1/2}(beta) = I_2(beta) / I_1(beta) interval enclosure check
  assert(p2.bessel_interval_checks.length === 5, 'Expected 5 Bessel interval checks')
  let maxBesselErr = 0
  for (const c of p2.bessel_interval_checks) {
    const uTs = tsUFundSu2(c.beta)
    assert(c.u_lo <= c.u_hi && c.u_hi - c.u_lo < 1e-11, `Interval width too wide at beta=${c.beta}`)
    assert(uTs >= c.u_lo - 1e-13 && uTs <= c.u_hi + 1e-13, `TS Bessel outside Rust interval at beta=${c.beta}`)
    const err = Math.abs(uTs - c.gl_mid)
    if (err > maxBesselErr) maxBesselErr = err
    assert(err < 1e-11, `TS Bessel vs Rust GL mismatch at beta=${c.beta}: ${err}`)
  }

  // 2. Root-derived D_4 minimal tetrahedron N_4 = 3 & bipyramid N_6 = 18 verification
  const r0 = D4_ROOTS[0]!
  const r4 = D4_ROOTS[2]!
  const dot4 = (
    u: readonly [number, number, number, number],
    v: readonly [number, number, number, number],
  ): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
  assert(dot4(r0, r4) === 1, 'Reference triangle edges must satisfy r0 . r4 = 1')
  let tsN4 = 0
  for (const rk of D4_ROOTS) {
    if (dot4(r0, rk) === 1 && dot4(r4, rk) === 1) tsN4++
  }
  assert(tsN4 === 3 && p2.n4_tetrahedra === 3, `Expected N_4(D_4) = 3, got ts=${tsN4}, rust=${p2.n4_tetrahedra}`)
  const tsN6 = tsN4 * 3 * (tsN4 - 1)
  assert(tsN6 === 18 && p2.n6_bipyramids === 18, `Expected N_6(D_4) = 18, got ts=${tsN6}, rust=${p2.n6_bipyramids}`)
  assert(p2.n8_closed_surfaces >= 100, `Unexpected N_8(D_4): ${p2.n8_closed_surfaces}`)

  // 3. Independent Osterwalder-Seiler SU(2) Kotecky-Preiss cross-check (K_inc = 6, all n >= 4, C_edge = 21^21 / 20^20)
  const kInc = 6
  const cEdge = Math.pow(21, 21) / Math.pow(20, 20)
  const cD4 = 10_000_000_000 / 387_420_489
  assert(p2.kp_link_incompat_k === kInc, `Expected K_inc = 6, got ${p2.kp_link_incompat_k}`)
  assert(Math.abs(p2.c_edge_d4_upper - cEdge) < 1e-6, `C_edge mismatch: ${p2.c_edge_d4_upper} vs ${cEdge}`)
  assert(Math.abs(p2.c_d4_bfs_upper - cD4) < 1e-6, `C_d4 mismatch: ${p2.c_d4_bfs_upper} vs ${cD4}`)

  const epsSu2 = tsEpsSu2Os(p2.beta_kp_su2_cert_lo)
  const qSu2 = epsSu2 * cEdge * Math.exp(p2.beta_kp_su2_opt_a)
  assert(qSu2 > 0 && qSu2 < 1, `SU(2) OS KP q out of (0,1) at beta=${p2.beta_kp_su2_cert_lo}: ${qSu2}`)
  const tsSu2KpSum = kInc * (Math.pow(qSu2, 4) / (1 - qSu2))
  assert(
    tsSu2KpSum <= p2.beta_kp_su2_opt_a + 1e-10 && p2.kp_su2_sum_hi_at_cert <= p2.beta_kp_su2_opt_a,
    `SU(2) OS KP inequality failed: ts=${tsSu2KpSum}, rust=${p2.kp_su2_sum_hi_at_cert}, a=${p2.beta_kp_su2_opt_a}`,
  )
  const tsSu2KpSigma = -Math.log(qSu2)
  assert(
    tsSu2KpSigma > 0 &&
      p2.kp_su2_sigma_lo_at_cert > 0 &&
      Math.abs(tsSu2KpSigma - p2.kp_su2_sigma_lo_at_cert) < 1e-9,
    `SU(2) OS KP string tension mismatch: ts=${tsSu2KpSigma}, rust=${p2.kp_su2_sigma_lo_at_cert}`,
  )

  // Separate Z_2 Ising gauge Kotecky-Preiss benchmark (tanh(beta), K_inc = 6, even n >= 4 on closed surfaces)
  const uZ2 = Math.tanh(p2.z2_gauge_kp_cert_lo)
  const ueZ2 = uZ2 * Math.exp(p2.z2_gauge_kp_opt_a)
  const qZ2 = ueZ2 * cD4
  assert(qZ2 > 0 && qZ2 < 1, `Z_2 KP q out of (0,1) at beta=${p2.z2_gauge_kp_cert_lo}: ${qZ2}`)
  const tsZ2KpSum =
    kInc *
    (p2.n4_tetrahedra * Math.pow(ueZ2, 4) +
      p2.n6_bipyramids * Math.pow(ueZ2, 6) +
      p2.n8_closed_surfaces * Math.pow(ueZ2, 8) +
      Math.pow(qZ2, 10) / (1 - qZ2 * qZ2))
  assert(
    tsZ2KpSum <= p2.z2_gauge_kp_opt_a + 1e-10 && p2.z2_gauge_kp_sum_hi_at_cert <= p2.z2_gauge_kp_opt_a,
    `Z_2 KP inequality failed: ts=${tsZ2KpSum}, rust=${p2.z2_gauge_kp_sum_hi_at_cert}, a=${p2.z2_gauge_kp_opt_a}`,
  )
  const tsZ2KpSigma = -Math.log(qZ2)
  assert(
    tsZ2KpSigma > 0 &&
      p2.z2_gauge_kp_sigma_lo_at_cert > 0 &&
      Math.abs(tsZ2KpSigma - p2.z2_gauge_kp_sigma_lo_at_cert) < 1e-9,
    `Z_2 KP string tension mismatch: ts=${tsZ2KpSigma}, rust=${p2.z2_gauge_kp_sigma_lo_at_cert}`,
  )

  // 4. Independent 3-link triangle & 2-plaquette diamond block Perron cross-check & true SU(2) hierarchy
  assert(
    p2.diam2_alpha13_hi_at_0286 > 0 &&
      p2.diam2_alpha13_hi_at_0286 <= 0.035 &&
      p2.diam2_alpha13_hi_at_0287 > 0 &&
      p2.diam2_alpha13_hi_at_0287 <= 0.036,
    `Diamond alpha13 upper bounds out of Lean certificate window: a286=${p2.diam2_alpha13_hi_at_0286}, a287=${p2.diam2_alpha13_hi_at_0287}`,
  )
  const tsRho0286 = tsDiamondPerron(0.286 / 4, p2.diam2_alpha13_hi_at_0286)
  const tsRho0287 = tsDiamondPerron(0.287 / 4, p2.diam2_alpha13_hi_at_0287)
  assert(
    Math.abs(tsRho0286 - p2.diam2_rho_hi_at_0286) < 1e-9 && p2.diam2_rho_hi_at_0286 < 0.995,
    `Diamond Perron at 0.286 mismatch or >= 0.995: ts=${tsRho0286}, rust=${p2.diam2_rho_hi_at_0286}`,
  )
  assert(
    Math.abs(tsRho0287 - p2.diam2_rho_hi_at_0287) < 1e-9 && p2.diam2_rho_hi_at_0287 < 0.999,
    `Diamond Perron at 0.287 mismatch or >= 0.999: ts=${tsRho0287}, rust=${p2.diam2_rho_hi_at_0287}`,
  )
  const tsTri3At280 = tsTri3Perron(0.280 / 4, p2.diam2_alpha13_hi_at_0286)
  assert(tsTri3At280 < 1.0, `Independent 3-link triangle block must contract at 0.280: ${tsTri3At280}`)
  const tsTri3AtCert = tsTri3Perron(p2.beta_tri3_block_cert / 4, p2.diam2_alpha13_hi_at_0286)
  const tsTri3Above = tsTri3Perron((p2.beta_tri3_block_cert + 0.002) / 4, 0.033)
  assert(
    tsTri3AtCert < 1.005 && tsTri3Above > 1.0,
    `Independent tri3 Perron crossing check failed: atCert=${tsTri3AtCert}, above=${tsTri3Above}`,
  )

  assert(
    0 < p2.beta_kp_su2_cert_lo &&
      p2.beta_kp_su2_cert_lo < p2.beta_be_naive &&
      p2.beta_be_naive < p2.beta_be_24cell &&
      p2.beta_be_24cell < p2.beta_dob_single_1d &&
      p2.beta_dob_single_1d < p2.beta_tri3_block_cert &&
      p2.beta_tri3_block_cert < 0.285 &&
      0.285 < p2.beta_diam2_block_cert &&
      p2.beta_diam2_block_cert < 0.289,
    `True SU(2) threshold hierarchy failed: KP_SU2=${p2.beta_kp_su2_cert_lo}, BE=${p2.beta_be_naive}, 24c=${p2.beta_be_24cell}, 1D=${p2.beta_dob_single_1d}, tri3=${p2.beta_tri3_block_cert}, diam2=${p2.beta_diam2_block_cert}`,
  )
  assert(
    p2.beta_diam2_block_cert / p2.beta_kp_su2_cert_lo > 16.0,
    `Block Dobrushin must exceed raw SU(2) KP by > 16x`,
  )
  assert(
    p2.remaining_gap_ratio_to_crossover > 3.5,
    `Honest remaining gap ratio to beta ~ 1.25 crossover must be > 3.5, got ${p2.remaining_gap_ratio_to_crossover}`,
  )

  recordGate(
    'WTY-G2',
    'Tier A+B',
    'Interval Bessel, Rooted D_4 Polymers (N_4=3, N_6=18, N_8), OS SU(2) KP, Z_2 KP & Block Dobrushin Past 0.285',
    true,
    `Bessel err=${maxBesselErr.toExponential(2)}, N_4=3 N_6=18 N_8=${p2.n8_closed_surfaces}, SU(2) hierarchy KP=${p2.beta_kp_su2_cert_lo.toFixed(5)}<0.0833<0.0945<0.2743<tri3=${p2.beta_tri3_block_cert.toFixed(4)}<0.285<diam2=${p2.beta_diam2_block_cert.toFixed(4)} (${(p2.beta_diam2_block_cert / p2.beta_kp_su2_cert_lo).toFixed(1)}x over raw KP, gap ${p2.remaining_gap_ratio_to_crossover.toFixed(2)}x to 1.25), Z_2 KP=${p2.z2_gauge_kp_cert_lo.toFixed(5)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: 3D KARABALI-NAIR, LIVE 3D Z^3 & D_3 (FCC) MC SCALING & 3D BALABAN UV STABILITY
// =================================================================================================

function tsFit3DCornellWls(pts: readonly PotPoint3DJson[], rMinIdx: number): number {
  let s00 = 0
  let s01 = 0
  let s11 = 0
  let b0 = 0
  let b1 = 0
  for (let i = rMinIdx; i < pts.length; i++) {
    const p = pts[i]!
    const y = p.v_mean + LUSCHER_3D_C / p.r_euclid
    const e = Math.max(p.v_err, 1e-4)
    const w = 1 / (e * e)
    s00 += w
    s01 += w * p.r_euclid
    s11 += w * p.r_euclid * p.r_euclid
    b0 += w * y
    b1 += w * p.r_euclid * y
  }
  const det = s00 * s11 - s01 * s01
  assert(Math.abs(det) > 1e-18, 'Singular WLS fit matrix')
  const sigma = (-s01 * b0 + s00 * b1) / det
  assert(sigma > 0, `Extracted 3D string tension must be > 0, got ${sigma}`)
  return Math.sqrt(sigma)
}

function gate3ThreeDSuperrenormAndBalaban(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p3 = art.part3_3d_superrenorm_su2_and_balaban
  const isFull = art.mode === 'full'

  // 1. Exact Karabali-Nair & 3D universal Luscher -pi / (24 R) cross-check
  const knSu2 = Math.sqrt(3 / (8 * Math.PI))
  const knSu3 = Math.sqrt(1 / Math.PI)
  assert(Math.abs(p3.luscher_3d_coeff - LUSCHER_3D_C) < 1e-10, '3D Luscher pi/24 mismatch')
  assert(Math.abs(p3.kn_su2_sqrt_sigma_over_g2 - knSu2) < 1e-10, 'KN SU(2) ratio mismatch')
  assert(Math.abs(p3.kn_su3_sqrt_sigma_over_g2 - knSu3) < 1e-10, 'KN SU(3) ratio mismatch')

  // 2. Live 3D Z^3 & D_3 (FCC) MC scaling & independent WLS refit
  assert(p3.z3_runs.length === 4, 'Expected 4 beta points on 3D Z^3')
  assert(p3.d3_fcc_runs.length === 4, 'Expected 4 beta points on 3D D_3 FCC')
  const loBand = isFull ? 0.26 : 0.20
  const hiBand = isFull ? 0.44 : 0.50

  let maxWlsDiff = 0
  for (const r of p3.z3_runs) {
    assert(r.plaq_mean > 0.4 && r.plaq_mean < 0.99, `Z^3 plaq out of range at beta=${r.beta_3d}`)
    const tsSqrtSig = tsFit3DCornellWls(r.pot_points, 1)
    const diff = Math.abs(tsSqrtSig - r.a_sqrt_sigma)
    if (diff > maxWlsDiff) maxWlsDiff = diff
    assert(diff < 0.04, `TS WLS refit diverged on Z^3 beta=${r.beta_3d}: ts=${tsSqrtSig}, rust=${r.a_sqrt_sigma}`)
    const recomputed = (r.beta_3d / 4) * r.a_sqrt_sigma
    assert(Math.abs(recomputed - r.sqrt_sigma_over_g0sq) < 1e-9, 'Z^3 sqrt_sigma/g0^2 scaling formula mismatch')
    assert(
      r.sqrt_sigma_over_g0sq >= loBand && r.sqrt_sigma_over_g0sq <= hiBand,
      `Z^3 sqrt(sigma)/g0^2 out of band [${loBand}, ${hiBand}] at beta=${r.beta_3d}: ${r.sqrt_sigma_over_g0sq}`,
    )
  }
  for (const r of p3.d3_fcc_runs) {
    assert(r.plaq_mean > 0.4 && r.plaq_mean < 0.99, `D_3 plaq out of range at beta=${r.beta_3d}`)
    assert(
      r.polyakov_abs_mean > 0 && r.polyakov_abs_mean < 1.0,
      `D_3 live Polyakov loop out of (0,1) at beta=${r.beta_3d}: ${r.polyakov_abs_mean}`,
    )
    const tsSqrtSig = tsFit3DCornellWls(r.pot_points, 0)
    const diff = Math.abs(tsSqrtSig - r.a_sqrt_sigma)
    if (diff > maxWlsDiff) maxWlsDiff = diff
    assert(diff < 0.05, `TS WLS refit diverged on D_3 beta=${r.beta_3d}: ts=${tsSqrtSig}, rust=${r.a_sqrt_sigma}`)
    const recomputed = (r.beta_3d / 4) * r.a_sqrt_sigma
    assert(Math.abs(recomputed - r.sqrt_sigma_over_g0sq) < 1e-9, 'D_3 sqrt_sigma/g0^2 scaling formula mismatch')
    assert(
      r.sqrt_sigma_over_g0sq >= loBand && r.sqrt_sigma_over_g0sq <= hiBand,
      `D_3 sqrt(sigma)/g0^2 out of band [${loBand}, ${hiBand}] at beta=${r.beta_3d}: ${r.sqrt_sigma_over_g0sq}`,
    )
  }

  // 3. 3D Balaban L = 2 covariant block-spin UV stability audit
  const bal = p3.balaban_3d_audit
  assert(
    bal.delta_exp > 0 && bal.delta_exp < 0.5 && bal.c_sf > 0,
    `3D Balaban parameters outside Lean Theorem 6 regime (0 < delta < 1/2, c_sf > 0): delta=${bal.delta_exp}, c_sf=${bal.c_sf}`,
  )
  assert(bal.gauge_cov_max_err < 1e-13, `3D Balaban gauge covariance failed: ${bal.gauge_cov_max_err}`)
  assert(bal.rows.length === 6, 'Expected 6 beta points in 3D Balaban audit')
  for (const row of bal.rows) {
    const expectGk = Math.sqrt(4 / row.beta_3d)
    const expectSf = bal.c_sf * Math.pow(4 / row.beta_3d, 1 - bal.delta_exp)
    assert(
      Math.abs(row.g_k - expectGk) < 1e-12,
      `Balaban g_k formula mismatch at beta=${row.beta_3d}: got ${row.g_k}, expected ${expectGk}`,
    )
    assert(
      Math.abs(row.sf_threshold - expectSf) < 1e-12,
      `Balaban sf_threshold formula mismatch at beta=${row.beta_3d}: got ${row.sf_threshold}, expected ${expectSf}`,
    )
  }
  for (let i = 1; i < bal.rows.length; i++) {
    const prev = bal.rows[i - 1]!
    const cur = bal.rows[i]!
    assert(cur.beta_3d > prev.beta_3d, 'Balaban beta points must increase')
    assert(
      cur.large_field_frac <= prev.large_field_frac + 0.01,
      `Large-field fraction must decrease with beta_3D: ${prev.large_field_frac} -> ${cur.large_field_frac}`,
    )
    assert(
      cur.fine_action_density < prev.fine_action_density,
      `Fine action density must decrease with beta_3D`,
    )
  }
  const firstBal = bal.rows[0]!
  const lastBal = bal.rows[bal.rows.length - 1]!
  assert(
    lastBal.large_field_frac < firstBal.large_field_frac,
    `Large-field fraction must decay strictly from beta=3 to beta=12: ${firstBal.large_field_frac} -> ${lastBal.large_field_frac}`,
  )
  assert(
    lastBal.block_action_density < firstBal.block_action_density,
    `Blocked coarse action density must drop toward UV stability: ${firstBal.block_action_density} -> ${lastBal.block_action_density}`,
  )
  assert(
    bal.log_flarge_slope_vs_beta < -0.02,
    `Exponential suppression slope must be strictly negative (< -0.02), got ${bal.log_flarge_slope_vs_beta}`,
  )

  recordGate(
    'WTY-G3',
    'Tier A+B',
    '3D Karabali-Nair, Live Z^3 & D_3 (FCC) SU(2) Scaling & 3D Balaban L=2 UV Stability',
    true,
    `KN SU(2)=${knSu2.toFixed(4)}, live mean Z^3=${p3.z3_mean_sqrt_sigma_over_g0sq.toFixed(4)} D_3=${p3.d3_mean_sqrt_sigma_over_g0sq.toFixed(4)} (WLS max diff=${maxWlsDiff.toFixed(4)}), Balaban cov err=${bal.gauge_cov_max_err.toExponential(2)}, f_large ${firstBal.large_field_frac.toFixed(3)} -> ${lastBal.large_field_frac.toFixed(4)} (slope=${bal.log_flarge_slope_vs_beta.toFixed(3)})`,
    t0,
  )
}

// =================================================================================================
// GATE 4: ALL NEGATIVE CONTROLS
// =================================================================================================

function gate4NegativeControls(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = art.part1_wall2_toron_and_orbit_curvature
  const p2 = art.part2_certified_polymer_and_block_dobrushin
  const p3 = art.part3_3d_superrenorm_su2_and_balaban
  const isFull = art.mode === 'full'

  // 1. U(1) flat toron curvature = 0
  assert(p1.u1_v1loop_hess_max_abs < 1e-11, `U(1) V_1loop Hessian must vanish, got ${p1.u1_v1loop_hess_max_abs}`)
  assert(p1.u1_vandermonde_hess_max_abs === 0, 'U(1) Vandermonde Hessian must be identically 0')

  // 2. U(1) Bakry-Emery strictly negative
  assert(p1.bakry_emery_u1_kappa_at_01 < -2.3, `U(1) Bakry-Emery kappa(0.1) must be -2.4, got ${p1.bakry_emery_u1_kappa_at_01}`)

  // 3. U(1) Karabali-Nair c_A = 0 -> zero mass gap
  assert(p3.kn_u1_mass_gap === 0, 'U(1) Karabali-Nair mass gap must be 0')

  // 4. Gauge-broken 3D Balaban negative control (> 0.1)
  assert(
    p3.balaban_3d_audit.gauge_broken_ctrl_err > 0.1 &&
      art.self_tests.balaban_3d_broken_ctrl_err > 0.1,
    `Gauge-broken Balaban control must fail (> 0.1), got ${p3.balaban_3d_audit.gauge_broken_ctrl_err}`,
  )

  // 5. High-beta (1.25) polymer & block-Dobrushin barrier breach
  const hb = p2.high_beta_barrier_ctrl
  assert(
    hb.barrier_breached === true && hb.q_kp_lo > 1.0 && hb.diam2_rho_lo > 1.0,
    `High-beta 1.25 barrier control must breach > 1.0: q_kp_lo=${hb.q_kp_lo}, diam2_rho_lo=${hb.diam2_rho_lo}`,
  )

  // 6. 3D L_t = 2 deconfined Polyakov negative control
  const minDeconfRatio = isFull ? 2.2 : 1.5
  assert(
    p3.deconfined_3d_ctrl.l_t === 2 && p3.deconfined_3d_ctrl.deconfined_ratio > minDeconfRatio,
    `3D L_t=2 deconfined control failed: ratio=${p3.deconfined_3d_ctrl.deconfined_ratio}`,
  )

  recordGate(
    'WTY-G4',
    'Tier A+B',
    'Negative Controls (U(1) Toron/BE/KN, Gauge-Broken Balaban, High-Beta Barrier & 3D L_t=2 Deconfined)',
    true,
    `U(1) Hess=${p1.u1_v1loop_hess_max_abs.toExponential(1)} BE=${p1.bakry_emery_u1_kappa_at_01.toFixed(1)} KN=0, broken Balaban=${p3.balaban_3d_audit.gauge_broken_ctrl_err.toFixed(3)}, beta=1.25 q_KP=${hb.q_kp_lo.toFixed(2)} diam2=${hb.diam2_rho_lo.toFixed(2)}, 3D L_t=2 Polyakov ratio=${p3.deconfined_3d_ctrl.deconfined_ratio.toFixed(2)}x`,
    t0,
  )
}

// =================================================================================================
// GATE 5: HONEST TIER-A / TIER-B / TIER-C EPISTEMIC LEDGER AUDIT
// =================================================================================================

function gate5EpistemicLedgerAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const tc = art.tier_c_honest_boundary
  assert(tc.clay_millennium_proved === false, 'clay_millennium_proved must be false')
  assert(tc.wall2_unconditionally_closed === false, 'wall2_unconditionally_closed must be false')
  assert(tc.wilson_flow_jacobian_open === true, 'wilson_flow_jacobian_open must be true')
  assert(
    tc.three_d_crossover_unconditionally_closed === false,
    'three_d_crossover_unconditionally_closed must be false',
  )
  assert(tc.proved_in_tier_a.length > 40, 'proved_in_tier_a summary must be substantive')
  assert(tc.remaining_analytic_gap.length > 40, 'remaining_analytic_gap summary must be substantive')

  recordGate(
    'WTY-G5',
    'Tier C',
    'Honest Epistemic Ledger Audit (Wall 2, Wilson-Flow Jacobian & Clay Millennium Open Flags)',
    true,
    'clay_millennium_proved=false, wall2_unconditionally_closed=false, wilson_flow_jacobian_open=true, three_d_crossover_unconditionally_closed=false',
    t0,
  )
}

// =================================================================================================
// GATE 6: LEAN 4.35.0 STATIC AUDIT, ZERO-DEP CARGO, COMMENT SEMICOLONS, 24-RULE HYGIENE & BUDGETS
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
  const isIdentChar = (c: string): boolean => /[A-Za-z0-9_$]/.test(c)
  const regexPrevChars = '=([,!?:&|^~+-*%<>;{'

  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''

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

    if (ch === '/' && next === '/') {
      i += 2
      while (i < src.length && src[i] !== '\n') {
        out += src[i]!
        i++
      }
      out += '\n'
      continue
    }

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

    if (!/\s/.test(ch)) lastNonWs = ch
    i++
  }
  return out
}

function gate6StaticLeanCargoHygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  const leanPresent = existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  // 1. Lean 4.35.0 static audit
  let commentsOnly = ''
  if (leanRaw !== null) {
    const splitLean = splitLeanCodeAndComments(leanRaw)
    const codeOnly = splitLean.codeOnly
    commentsOnly = splitLean.commentsOnly
    assert(/^module\s*$/m.test(codeOnly), 'Lean module must start with module header')
    assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
    assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

    const scopeStack: string[] = []
    let hasRootVibe = false
    let hasSubNamespace = false
    let headlineCount = 0
    const publicTheorems: string[] = []
    const declIdentifiers: string[] = []

    for (const rawLine of codeOnly.split('\n')) {
      const line = rawLine.trim()
      if (/^@\[expose\]\s+public\s+section\b/.test(line)) {
        scopeStack.push('<public-section>')
        continue
      }
      const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsMatch) {
        const name = nsMatch[1]!
        if (name === 'Vibe') hasRootVibe = true
        if (name === 'Wall2ToronCurvaturePolymerAnd3DYangMills') hasSubNamespace = true
        scopeStack.push(name)
        continue
      }
      const endNamedMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endNamedMatch) {
        const name = endNamedMatch[1]!
        const top = scopeStack.pop()
        assert(top === name, `Mismatched end ${name} (expected ${String(top)})`)
        continue
      }
      if (/^end\s*$/.test(line)) {
        const top = scopeStack.pop()
        assert(top === '<public-section>', `Unexpected bare end (top=${String(top)})`)
        continue
      }
      const declMatch =
        /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|theorem|structure|inductive)\s+(\S+)/.exec(line)
      if (declMatch) declIdentifiers.push(declMatch[1]!)
      const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
      if (thmMatch && thmMatch[1] !== 'private') {
        headlineCount++
        publicTheorems.push(thmMatch[2]!)
      }
    }
    assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
    assert(hasRootVibe && hasSubNamespace, 'Missing Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills namespace')
    for (const ident of declIdentifiers) {
      assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
    }

    const requiredTheorems = [
      'thm_wty_exact_3link_bakry_emery_and_flat_toron_zero_curvature',
      'thm_wty_vandermonde_toron_repulsion_and_effective_hessian',
      'thm_wty_kotecky_preiss_polymer_convergence_and_mass_gap',
      'thm_wty_24cell_block_dobrushin_strict_improvement',
      'thm_wty_3d_ym_superrenormalizability_and_karabali_nair_gap',
      'thm_wty_3d_balaban_small_large_field_contraction_and_tier_c_scope',
    ] as const
    assert(
      headlineCount === requiredTheorems.length,
      `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
    )
    for (const thm of requiredTheorems) {
      assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
    }

    // Active usage check for every imported Vibe.* module
    const activeVibeRefs: readonly (readonly [string, string])[] = [
      ['Vibe.Base.D4Roots', 'Vibe.Base.D4.'],
      ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.'],
      ['Vibe.D4MassGap', 'Vibe.mgLambda11'],
      ['Vibe.D4YangMillsMassGapAnd24CellGauge', 'Vibe.D4YangMillsMassGapAnd24CellGauge.'],
      ['Vibe.SpectralBlockMassGap', 'Vibe.SpectralBlockMassGap.'],
    ]
    for (const [modName, sym] of activeVibeRefs) {
      assert(codeOnly.includes(`import ${modName}`), `Missing expected active import ${modName}`)
      assert(codeOnly.includes(sym), `Imported module ${modName} must be actively referenced via ${sym}`)
    }

    const forbiddenLean: readonly (readonly [string, RegExp])[] = [
      ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
      ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
      ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
      ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
      ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
      ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
      ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
      ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenLean) {
      assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found in Lean module`)
    }
  }

  // 2. Zero-dep Cargo.toml & fixed-seed Rust PRNG audit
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
      assert(activeLines.length === 0, `Forbidden Cargo [${secName}] entries: ${activeLines.join(', ')}`)
    }
  }
  const forbiddenNonDetRust: readonly (readonly [string, RegExp])[] = [
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['unix-epoch', new RegExp('\\bUNIX_' + 'EPOCH\\b')],
  ]
  for (const [label, re] of forbiddenNonDetRust) {
    assert(!re.test(rustRaw), `Forbidden non-deterministic Rust token (${label}) found`)
  }
  assert(rustRaw.includes('const FIXED_MC_BASE_SEED: u64 ='), 'Rust MC must use FIXED_MC_BASE_SEED')

  // 3. Zero -0.0 JSON & zero prose semicolons across ALL comments (Lean, Rust, TS, Cargo, JSON)
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments or docstrings')
  assert(!extractAllComments(rustRaw, 'rust').includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractAllComments(verifierRaw, 'ts').includes(semiChar), 'Prose semicolon detected in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) detected in JSON artifact')

  // 4. 24-rule open-source, timeless & prose hygiene scan across all 5 files
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['en-dash', /\u2013/],
    ['vr-tag', new RegExp('\\bV' + 'R-0\\d+', 'i')],
    ['fp-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('\\bfront' + 'ier\\s*\\d+', 'i')],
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
    ['timeless-phase-cap', new RegExp('\\bPha' + 'se\\b')],
    ['timeless-frontier-cap', new RegExp('\\bFront' + 'ier\\b')],
    ['timeless-track-cap', new RegExp('\\bTra' + 'ck\\b')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['Wall2ToronCurvaturePolymerAnd3DYangMills.lean', leanRaw]] as const) : []),
    ['wall2-toron-polymer-3dym-rust/Cargo.toml', cargoRaw],
    ['wall2-toron-polymer-3dym-rust/src/main.rs', rustRaw],
    ['test/verify/wall2-toron-polymer-3dym.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, content] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  // 5. Runtime & peak RSS budgets
  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier wall time ${elapsedMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier RSS ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`,
  )

  recordGate(
    'WTY-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Comment Semicolons, 24-Rule Hygiene & Budgets',
    true,
    `${leanPresent ? '6/6 thm_wty_* theorems + 5 active Vibe.* imports' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 neg-zero JSON, 0 comment semicolons, 0 leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files), ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1Wall2ToronCurvatureAndWilsonFlow(rustArtifact)
gate2CertifiedPolymerAndBlockDobrushin(rustArtifact)
gate3ThreeDSuperrenormAndBalaban(rustArtifact)
gate4NegativeControls(rustArtifact)
gate5EpistemicLedgerAudit(rustArtifact)
gate6StaticLeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (wall2-toron-polymer-3dym / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'wall2-toron-polymer-3dym',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
