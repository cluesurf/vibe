// =================================================================================================
// SO(5) SPINOR QUANTUM-LINK SIGN-PROBLEM OBSTRUCTION & 5D COULOMB BOUNDARY VERIFIER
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
//   - SQC-G1: Schema, recursive finite-number check, self-tests (Clifford, Z^5 and D_4 x Z_4
//             twisted gauge invariance, staples, overrelaxation, 6,144 planar rhombuses, 0 Z_2
//             cocycle defects), and honest epistemic boundary flags.
//   - SQC-G2: Independent TS 8x8 3-square SO(5) QLM Hamiltonian construction and Jacobi
//             diagonalization (-512 4-cycle, E_0 = -4 sqrt(10), E_0_abs = -16), plus audit of
//             single square, 2-square ladder (singlet_dim = 0), K_4, 3D cube (-2 sqrt(61)),
//             D_4 octahedron (dim = 230, Gauss comm < 1e-11), cube U(1) twist, and U(1) controls.
//   - SQC-G3: Independent TS thermal sign curve <sgn>(beta) cross-check (< 1e-11) and strict
//             monotonic exponential sign decay (<sgn>(1.0) < 0.1) on all frustrated SO(5) lattices.
//   - SQC-G4: Independent TS 5D Watson/FSS Schwinger quadrature cross-check (< 1e-10 vs Rust),
//             5D midpoint grid convergence, beta_FSS(O(5)) in (0.288, 0.290), and 4D/5D U(1)
//             Villain monopole-suppression Peierls stiffness table verification.
//   - SQC-G5: 5D Z^5 bulk first-order hysteresis near beta_c ~ 1.642, global Z_2 Polyakov order
//             parameter, confining vs Coulomb static potential and Creutz ratio separation, plus
//             independent TS trapezoid recomputation of Z_2 't Hooft twist free energy Delta F
//             on Z^5 and D_4 x Z_4 (< 1e-11).
//   - SQC-G6: Lean 4.35.0 static audit (6 thm_sqc_* theorems, active Vibe.* imports, 0 forbidden),
//             zero-dep Cargo, zero-PRNG Parts 1 & 2, zero -0.0 JSON, zero comment semicolons,
//             24-rule hygiene scan across all 5 files, and wall-time / RSS budgets.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Exact Algebraic, Quadrature & 5D SU(2) MC Engine):
//   - code/compute/physics/so5-qlm-sign-5d-coulomb-rust/src/main.rs
//
// TIER C (Honest Open Analytic Boundary):
//   - An unconditional constructive analytic proof of the 5D non-Abelian Coulomb phase (rho_s > 0)
//     remains explicitly open (coulomb_5d_nonabelian_proved === false).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/so5-qlm-sign-5d-coulomb-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/SO5QuantumLinkSignAnd5DCoulomb.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/so5-qlm-sign-5d-coulomb-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/so5-qlm-sign-5d-coulomb-rust/Cargo.toml',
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

type AvgSignPointJson = {
  readonly beta: number
  readonly avg_sign: number
}

type LatticeSignJson = {
  readonly name: string
  readonly model: string
  readonly n_vertices: number
  readonly n_links: number
  readonly n_plaquettes: number
  readonly singlet_dim: number
  readonly herm_err: number
  readonly gauss_comm_max_err: number
  readonly singlet_leakage_max_err: number
  readonly e0: number
  readonly e1: number
  readonly e0_abs: number
  readonly delta_e0: number
  readonly total_4cycles: number
  readonly frustrated_4cycles: number
  readonly bfs_frustrated_edges: number
  readonly witness_4cycle_product: number
  readonly avg_sign_points: readonly AvgSignPointJson[]
}

type CubeTwistJson = {
  readonly phi: number
  readonly e0: number
  readonly tr_h2: number
  readonly delta_f_l5_025: number
  readonly delta_f_l5_050: number
  readonly delta_f_l5_100: number
}

type O5MagPointJson = {
  readonly beta: number
  readonly m_sq_lower: number
}

type VillainPeierlsJson = {
  readonly dim: number
  readonly c_d: number
  readonly c_mon: number
  readonly beta_strong_coupling_bound: number
  readonly beta_0: number
  readonly beta_stiff_thresh: number
  readonly beta_eval: number
  readonly w_mon: number
  readonly rho_s: number
}

type HysteresisPointJson = {
  readonly beta: number
  readonly plaq_hot: number
  readonly plaq_hot_se: number
  readonly plaq_cold: number
  readonly plaq_cold_se: number
  readonly hysteresis: number
  readonly polyakov_hot: number
  readonly polyakov_hot_se: number
  readonly polyakov_cold: number
  readonly polyakov_cold_se: number
}

type StaticPotentialJson = {
  readonly regime: string
  readonly beta: number
  readonly l_size: number
  readonly w11: number
  readonly w11_se: number
  readonly w21: number
  readonly w21_se: number
  readonly w31: number
  readonly w31_se: number
  readonly w12: number
  readonly w12_se: number
  readonly w22: number
  readonly w22_se: number
  readonly w32: number
  readonly w32_se: number
  readonly v_r1: number
  readonly v_r2: number
  readonly v_r3: number
  readonly chi_22: number
}

type TwistPointJson = {
  readonly beta: number
  readonly s_periodic: number
  readonly s_periodic_se: number
  readonly s_twisted: number
  readonly s_twisted_se: number
  readonly delta_e_twist: number
  readonly delta_e_se: number
  readonly delta_f_twist: number
}

type TwistCurveJson = {
  readonly lattice_label: string
  readonly dims_label: string
  readonly twist_plane: string
  readonly points: readonly TwistPointJson[]
}

type RustArtifact = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: {
    readonly all_passed: boolean
    readonly so5_clifford_max_err: number
    readonly z5_twist_gauge_inv_err: number
    readonly z5_staple_identity_err: number
    readonly z5_overrelax_delta_s_err: number
    readonly d4_l4_planar_rhombuses: number
    readonly d4_l4_nonplanar_rhombuses: number
    readonly d4_z2_cocycle_defects: number
    readonly d4_5d_twist_gauge_inv_err: number
    readonly d4_5d_staple_identity_err: number
    readonly d4_5d_overrelax_delta_s_err: number
  }
  readonly part1_so5_qlm_sign: {
    readonly so5_lattices: readonly LatticeSignJson[]
    readonly cube_u1_twist: readonly CubeTwistJson[]
    readonly u1_controls: readonly LatticeSignJson[]
  }
  readonly part2_watson_fss_and_villain: {
    readonly i5_schwinger: number
    readonly i5_schwinger_coarse_diff: number
    readonly w5_watson: number
    readonly i5_grid_n16: number
    readonly i5_grid_n24: number
    readonly beta_fss_o5: number
    readonly o5_magnetization_table: readonly O5MagPointJson[]
    readonly u1_villain_table: readonly VillainPeierlsJson[]
  }
  readonly part3_5d_classical_su2_mc: {
    readonly fixed_seed_hex: string
    readonly z5_hysteresis_l: number
    readonly z5_max_hysteresis: number
    readonly z5_beta_peak_hysteresis: number
    readonly z5_hysteresis_scan: readonly HysteresisPointJson[]
    readonly z5_static_potential: readonly StaticPotentialJson[]
    readonly twist_curves: readonly TwistCurveJson[]
  }
  readonly epistemic_boundaries: {
    readonly so5_qlm_sign_problem_obstructed: boolean
    readonly o5_5d_fss_proved: boolean
    readonly u1_5d_coulomb_peierls_proved: boolean
    readonly elitzur_link_vanishing_proved: boolean
    readonly coulomb_5d_nonabelian_proved: boolean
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
    parsed.schema === 'so5-qlm-sign-5d-coulomb-v1',
    `Unexpected JSON schema: ${parsed.schema}`,
  )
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
// INDEPENDENT PURE-TS LINEAR ALGEBRA & 5D WATSON QUADRATURE KERNELS
// =================================================================================================

function tsJacobiSymEigvals(n: number, mat: Float64Array): number[] {
  const a = new Float64Array(mat)
  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const mag = Math.abs(a[p * n + q]!)
        if (mag > maxOff) maxOff = mag
      }
    }
    if (maxOff < 1e-14) break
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
        }
      }
    }
  }
  const vals: number[] = []
  for (let i = 0; i < n; i++) vals.push(a[i * n + i]!)
  vals.sort((x, y) => x - y)
  return vals
}

function buildTsStrip3Hamiltonian(): {
  readonly h: Float64Array
  readonly hAbs: Float64Array
  readonly eigs: readonly number[]
  readonly eigsAbs: readonly number[]
} {
  const n = 8
  const h = new Float64Array(n * n)
  const edges: readonly (readonly [number, number, number])[] = [
    [0, 1, -8],
    [0, 3, -4],
    [0, 6, -4],
    [1, 2, 4],
    [1, 7, -4],
    [2, 3, -4],
    [2, 4, -8],
    [3, 5, -8],
    [4, 5, -4],
    [4, 7, -4],
    [5, 6, 4],
    [6, 7, -8],
  ]
  for (const [i, j, w] of edges) {
    h[i * n + j] = w
    h[j * n + i] = w
  }
  const hAbs = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      hAbs[i * n + j] = i === j ? h[i * n + j]! : -Math.abs(h[i * n + j]!)
    }
  }
  return {
    h,
    hAbs,
    eigs: tsJacobiSymEigvals(n, h),
    eigsAbs: tsJacobiSymEigvals(n, hAbs),
  }
}

const TS_GL8_X: readonly number[] = [
  -0.9602898564975362,
  -0.7966664774136267,
  -0.525532409916329,
  -0.1834346424956498,
  0.1834346424956498,
  0.525532409916329,
  0.7966664774136267,
  0.9602898564975362,
]

const TS_GL8_W: readonly number[] = [
  0.10122853629037626,
  0.22238103445337447,
  0.3137066458778873,
  0.362683783378362,
  0.362683783378362,
  0.3137066458778873,
  0.22238103445337447,
  0.10122853629037626,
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

function tsExpNegI0Power(t: number): number {
  const x = 0.25 * t * t
  let term = 1
  let sum = 1
  for (let k = 1; k <= 160; k++) {
    term *= x / (k * k)
    sum += term
    if (term < sum * 1e-16) break
  }
  return sum * Math.exp(-t)
}

function tsComputeI5Schwinger(): number {
  const tCut = 36
  const fMain = (t: number): number => {
    const f = tsExpNegI0Power(t)
    return 0.5 * f * f * f * f * f
  }
  const inv2pi52 = Math.pow(2 * Math.PI, -2.5)
  const fTail = (s: number): number => {
    const sq = s * s
    let term = 1
    let poly = 1
    for (let k = 1; k <= 14; k++) {
      const m = 2 * k - 1
      term *= (m * m * sq) / (8 * k)
      poly += term
    }
    const p5 = poly * poly * poly * poly * poly
    return sq * inv2pi52 * p5
  }
  return (
    tsGl8Composite(0, 4, 24, fMain) +
    tsGl8Composite(4, tCut, 48, fMain) +
    tsGl8Composite(0, 1 / Math.sqrt(tCut), 12, fTail)
  )
}

// =================================================================================================
// GATE 1: SCHEMA, FINITE NUMBERS, SELF-TESTS & HONEST EPISTEMIC BOUNDARIES
// =================================================================================================

function gate1SchemaSelfTestsAndBoundaries(art: RustArtifact): void {
  const t0 = performance.now()
  const finiteCount = assertAllNumbersFinite(art, 'root')
  assert(finiteCount >= 100, `Expected >= 100 finite numbers in artifact, got ${finiteCount}`)

  const st = art.self_tests
  assert(st.all_passed === true, 'self_tests.all_passed must be true')
  assert(st.so5_clifford_max_err < 1e-14, `so5_clifford_max_err=${st.so5_clifford_max_err}`)
  assert(st.z5_twist_gauge_inv_err < 1e-12, `z5_twist_gauge_inv_err=${st.z5_twist_gauge_inv_err}`)
  assert(st.z5_staple_identity_err < 1e-12, `z5_staple_identity_err=${st.z5_staple_identity_err}`)
  assert(st.z5_overrelax_delta_s_err < 1e-12, `z5_overrelax_delta_s_err=${st.z5_overrelax_delta_s_err}`)
  assert(st.d4_l4_planar_rhombuses === 6144, `Expected 6144 D_4 planar rhombuses, got ${st.d4_l4_planar_rhombuses}`)
  assert(st.d4_l4_nonplanar_rhombuses === 0, `Non-planar rhombuses: ${st.d4_l4_nonplanar_rhombuses}`)
  assert(st.d4_z2_cocycle_defects === 0, `D_4 x Z_4 Z_2 cocycle defects: ${st.d4_z2_cocycle_defects}`)
  assert(st.d4_5d_twist_gauge_inv_err < 1e-12, `d4_5d_twist_gauge_inv_err=${st.d4_5d_twist_gauge_inv_err}`)
  assert(st.d4_5d_staple_identity_err < 1e-12, `d4_5d_staple_identity_err=${st.d4_5d_staple_identity_err}`)
  assert(st.d4_5d_overrelax_delta_s_err < 1e-12, `d4_5d_overrelax_delta_s_err=${st.d4_5d_overrelax_delta_s_err}`)

  const eb = art.epistemic_boundaries
  assert(eb.so5_qlm_sign_problem_obstructed === true, 'so5_qlm_sign_problem_obstructed must be true')
  assert(eb.o5_5d_fss_proved === true, 'o5_5d_fss_proved must be true')
  assert(eb.u1_5d_coulomb_peierls_proved === true, 'u1_5d_coulomb_peierls_proved must be true')
  assert(eb.elitzur_link_vanishing_proved === true, 'elitzur_link_vanishing_proved must be true')
  assert(eb.coulomb_5d_nonabelian_proved === false, 'coulomb_5d_nonabelian_proved must be false')
  assert(eb.proved_in_tier_a.length > 40, 'proved_in_tier_a summary too short')
  assert(eb.remaining_analytic_gap.length > 40, 'remaining_analytic_gap summary too short')

  recordGate(
    'SQC-G1',
    'Tier A/C',
    'Schema, Clean Finite Numbers, Self-Tests & Honest Epistemic Boundaries',
    true,
    `${finiteCount} finite numbers, 6144 D_4 planar rhombuses (0 cocycle defects), gauge/staple/OR < 1e-12, coulomb_5d_nonabelian_proved=false`,
    t0,
  )
}

// =================================================================================================
// GATE 2: EXACT SO(5) QLM SIGN-PROBLEM SPECTRA, CUBE TWIST & U(1) CONTROLS
// =================================================================================================

function gate2So5QlmSpectraAndU1Controls(art: RustArtifact): {
  readonly tsStrip3Eigs: readonly number[]
  readonly tsStrip3EigsAbs: readonly number[]
} {
  const t0 = performance.now()
  const byName = new Map<string, LatticeSignJson>()
  for (const lat of art.part1_so5_qlm_sign.so5_lattices) {
    byName.set(lat.name, lat)
  }

  const sq1 = byName.get('single_square')
  const lad2 = byName.get('ladder_2square')
  const strip3 = byName.get('strip_3square')
  const k4 = byName.get('k4_tetrahedron')
  const cube = byName.get('cube_3d')
  const oct = byName.get('d4_octahedron')
  assert(
    sq1 !== undefined &&
      lad2 !== undefined &&
      strip3 !== undefined &&
      k4 !== undefined &&
      cube !== undefined &&
      oct !== undefined,
    'Missing required SO(5) lattice report in part1_so5_qlm_sign.so5_lattices',
  )

  // Independent TS diagonalization of 8x8 3-square open strip
  const tsStrip3 = buildTsStrip3Hamiltonian()
  const tsCycProd =
    tsStrip3.h[0 * 8 + 1]! *
    tsStrip3.h[1 * 8 + 2]! *
    tsStrip3.h[2 * 8 + 3]! *
    tsStrip3.h[3 * 8 + 0]!
  assert(tsCycProd === -512, `TS 3-square 4-cycle product must be -512, got ${tsCycProd}`)
  const exactStrip3E0 = -4 * Math.sqrt(10)
  assert(Math.abs(tsStrip3.eigs[0]! - exactStrip3E0) < 1e-11, 'TS strip3 E_0 mismatch')
  assert(Math.abs(tsStrip3.eigsAbs[0]! - -16) < 1e-11, 'TS strip3 E_0_abs mismatch')

  // 1. Single square
  assert(sq1.singlet_dim === 2, `single_square singlet_dim=${sq1.singlet_dim}`)
  assert(Math.abs(sq1.e0 - -8) < 1e-11, `single_square e0=${sq1.e0}`)
  assert(Math.abs(sq1.e0_abs - -8) < 1e-11, `single_square e0_abs=${sq1.e0_abs}`)
  assert(Math.abs(sq1.delta_e0) < 1e-11, `single_square delta_e0=${sq1.delta_e0}`)
  assert(sq1.frustrated_4cycles === 0, `single_square frustrated_4cycles=${sq1.frustrated_4cycles}`)

  // 2. 2-square ladder (odd |E| = 7 parity selection rule)
  assert(lad2.n_links === 7 && lad2.singlet_dim === 0, `ladder_2square must have 7 links and singlet_dim=0`)

  // 3. 3-square strip
  assert(strip3.singlet_dim === 8, `strip_3square singlet_dim=${strip3.singlet_dim}`)
  assert(Math.abs(strip3.e0 - exactStrip3E0) < 1e-11, `strip_3square e0=${strip3.e0}`)
  assert(Math.abs(strip3.e0_abs - -16) < 1e-11, `strip_3square e0_abs=${strip3.e0_abs}`)
  assert(
    Math.abs(strip3.delta_e0 - (16 - 4 * Math.sqrt(10))) < 1e-11,
    `strip_3square delta_e0=${strip3.delta_e0}`,
  )
  assert(
    Math.abs(strip3.witness_4cycle_product - -512) < 1e-9,
    `strip_3square witness_4cycle_product=${strip3.witness_4cycle_product}`,
  )
  assert(strip3.frustrated_4cycles > 0, 'strip_3square must have frustrated 4-cycles')
  assert(strip3.gauss_comm_max_err < 1e-11, `strip_3square gauss_comm=${strip3.gauss_comm_max_err}`)

  // 4. K_4 tetrahedron
  assert(k4.singlet_dim === 8, `k4 singlet_dim=${k4.singlet_dim}`)
  assert(Math.abs(k4.e0 - -10) < 1e-11, `k4 e0=${k4.e0}`)
  assert(Math.abs(k4.e0_abs - -14) < 1e-11, `k4 e0_abs=${k4.e0_abs}`)
  assert(Math.abs(k4.delta_e0 - 4) < 1e-11, `k4 delta_e0=${k4.delta_e0}`)
  assert(k4.frustrated_4cycles > 0 && k4.gauss_comm_max_err < 1e-11, 'k4 frustration or Gauss check failed')

  // 5. 3D Cube
  const exactCubeE0 = -2 * Math.sqrt(61)
  assert(cube.singlet_dim === 32, `cube singlet_dim=${cube.singlet_dim}`)
  assert(Math.abs(cube.e0 - exactCubeE0) < 1e-11, `cube e0=${cube.e0}`)
  assert(cube.e0_abs < -25.5 && cube.delta_e0 > 9.8, `cube e0_abs=${cube.e0_abs}, delta_e0=${cube.delta_e0}`)
  assert(cube.frustrated_4cycles > 0 && cube.gauss_comm_max_err < 1e-11, 'cube frustration or Gauss check failed')

  // 6. D_4 single octahedron
  assert(oct.singlet_dim === 230, `d4_octahedron singlet_dim=${oct.singlet_dim}`)
  assert(oct.gauss_comm_max_err < 1e-11, `d4_octahedron gauss_comm=${oct.gauss_comm_max_err}`)
  assert(oct.singlet_leakage_max_err < 1e-10, `d4_octahedron leakage=${oct.singlet_leakage_max_err}`)
  assert(oct.delta_e0 > 9.0 && oct.frustrated_4cycles > 0, `d4_octahedron delta_e0=${oct.delta_e0}`)

  // Cube U(1) threaded boundary twist free-energy stiffness
  const tw = art.part1_so5_qlm_sign.cube_u1_twist
  assert(tw.length === 4, `Expected 4 cube twist angles, got ${tw.length}`)
  assert(Math.abs(tw[0]!.phi) < 1e-12 && Math.abs(tw[0]!.delta_f_l5_100) < 1e-12, 'Cube twist phi=0 must have Delta F = 0')
  for (let i = 1; i < tw.length; i++) {
    assert(tw[i]!.delta_f_l5_100 > tw[i - 1]!.delta_f_l5_100, 'Cube twist Delta F must increase strictly with phi')
    assert(tw[i]!.delta_f_l5_050 > tw[i - 1]!.delta_f_l5_050, 'Cube twist Delta F (L5=0.5) must increase with phi')
  }

  // Positive control: U(1) spin-1/2 QLM on 3-square strip and 3D cube
  const ctrls = art.part1_so5_qlm_sign.u1_controls
  assert(ctrls.length === 2, `Expected 2 U(1) QLM controls, got ${ctrls.length}`)
  for (const c of ctrls) {
    assert(c.singlet_dim >= 5, `U(1) control ${c.name} dim=${c.singlet_dim}`)
    assert(c.frustrated_4cycles === 0 && c.bfs_frustrated_edges === 0, `U(1) control ${c.name} must have 0 frustration`)
    assert(Math.abs(c.delta_e0) < 1e-11, `U(1) control ${c.name} delta_e0=${c.delta_e0}`)
    for (const pt of c.avg_sign_points) {
      assert(Math.abs(pt.avg_sign - 1.0) < 1e-11, `U(1) control ${c.name} avg_sign(${pt.beta})=${pt.avg_sign}`)
    }
  }

  recordGate(
    'SQC-G2',
    'Tier A',
    'Exact SO(5) QLM Sign-Problem Spectra, Cube U(1) Twist & U(1) Stoquastic Controls',
    true,
    `1sq=-8, 2sq dim=0, 3sq=-4*sqrt(10) (cyc=-512), K4=-10/-14, Cube=-2*sqrt(61) (dE0=${cube.delta_e0.toFixed(3)}), Oct dim=230 (dE0=${oct.delta_e0.toFixed(3)}, Gauss<1e-11), U(1) ctrl dE0=0 & <sgn>=1`,
    t0,
  )
  return { tsStrip3Eigs: tsStrip3.eigs, tsStrip3EigsAbs: tsStrip3.eigsAbs }
}

// =================================================================================================
// GATE 3: EXACT THERMAL AVERAGE SIGN BOUNDS
// =================================================================================================

function gate3ThermalSignBounds(
  art: RustArtifact,
  tsStrip3Eigs: readonly number[],
  tsStrip3EigsAbs: readonly number[],
): void {
  const t0 = performance.now()
  const frustratedNames = new Set(['strip_3square', 'k4_tetrahedron', 'cube_3d', 'd4_octahedron'])
  let checkedCount = 0

  for (const lat of art.part1_so5_qlm_sign.so5_lattices) {
    if (!frustratedNames.has(lat.name)) continue
    checkedCount++
    assert(lat.avg_sign_points.length === 4, `${lat.name} must report 4 beta points`)
    let prevBeta = -1
    let prevSgn = 2
    for (const pt of lat.avg_sign_points) {
      assert(pt.beta > prevBeta, `${lat.name} beta values must be strictly increasing`)
      assert(pt.avg_sign > 0 && pt.avg_sign <= 1 + 1e-12, `${lat.name} avg_sign out of (0,1]: ${pt.avg_sign}`)
      assert(pt.avg_sign < prevSgn, `${lat.name} avg_sign must decrease strictly with beta`)
      const varUpper = lat.singlet_dim * Math.exp(-pt.beta * lat.delta_e0)
      assert(
        pt.avg_sign <= varUpper + 1e-11,
        `${lat.name} avg_sign(${pt.beta})=${pt.avg_sign} exceeds variational bound ${varUpper}`,
      )
      if (lat.name === 'strip_3square') {
        const e0Abs = tsStrip3EigsAbs[0]!
        const zH = tsStrip3Eigs.reduce((acc, e) => acc + Math.exp(-pt.beta * (e - e0Abs)), 0)
        const zAbs = tsStrip3EigsAbs.reduce((acc, e) => acc + Math.exp(-pt.beta * (e - e0Abs)), 0)
        const tsSgn = zH / zAbs
        assert(
          Math.abs(pt.avg_sign - tsSgn) < 1e-11,
          `strip_3square avg_sign(${pt.beta}) TS mismatch: rust=${pt.avg_sign} ts=${tsSgn}`,
        )
      }
      prevBeta = pt.beta
      prevSgn = pt.avg_sign
    }
    const atBeta1 = lat.avg_sign_points.find((p) => Math.abs(p.beta - 1.0) < 1e-12)
    assert(atBeta1 !== undefined && atBeta1.avg_sign < 0.1, `${lat.name} <sgn>(1.0) must be < 0.1`)
  }
  assert(checkedCount === 4, `Expected 4 frustrated lattices, checked ${checkedCount}`)

  recordGate(
    'SQC-G3',
    'Tier A',
    'Exact Thermal Average Sign Decay & Variational Bounds',
    true,
    '4/4 frustrated SO(5) lattices strictly decreasing in (0, 1], variational bound satisfied, strip_3square TS match < 1e-11, all <sgn>(1.0) < 0.1',
    t0,
  )
}

// =================================================================================================
// GATE 4: INDEPENDENT 5D WATSON/FSS QUADRATURE & U(1) VILLAIN PEIERLS CROSS-CHECK
// =================================================================================================

function gate4WatsonFssAndVillainCrossCheck(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_watson_fss_and_villain
  const i5Ts = tsComputeI5Schwinger()
  const diff = Math.abs(p2.i5_schwinger - i5Ts)
  assert(diff < 1e-10, `5D Watson I_5 mismatch: rust=${p2.i5_schwinger}, ts=${i5Ts}, diff=${diff}`)
  assert(p2.i5_schwinger_coarse_diff < 1e-12, `I_5 coarse diff too large: ${p2.i5_schwinger_coarse_diff}`)
  assert(Math.abs(p2.w5_watson - 2 * i5Ts) < 1e-10, `W_5 = 2 I_5 mismatch`)

  const err16 = Math.abs(p2.i5_grid_n16 - i5Ts)
  const err24 = Math.abs(p2.i5_grid_n24 - i5Ts)
  assert(err24 < 1e-4 && err24 < err16, `5D midpoint grid convergence failed: err16=${err16}, err24=${err24}`)

  const betaFssTs = 2.5 * i5Ts
  assert(Math.abs(p2.beta_fss_o5 - betaFssTs) < 1e-10, `beta_FSS mismatch`)
  assert(p2.beta_fss_o5 > 0.288 && p2.beta_fss_o5 < 0.290, `beta_FSS out of (0.288, 0.290): ${p2.beta_fss_o5}`)

  assert(p2.o5_magnetization_table.length >= 4, 'Expected >= 4 O(5) magnetization points')
  for (const row of p2.o5_magnetization_table) {
    const expected = 1 - (5 / (2 * row.beta)) * i5Ts
    assert(Math.abs(row.m_sq_lower - expected) < 1e-10, `O(5) M^2(${row.beta}) mismatch`)
    if (row.beta >= 0.3) {
      assert(row.m_sq_lower > 0, `O(5) M^2(${row.beta}) must be > 0`)
    }
  }

  assert(p2.u1_villain_table.length === 4, `Expected 4 Villain Peierls rows, got ${p2.u1_villain_table.length}`)
  for (const row of p2.u1_villain_table) {
    assert(row.dim === 4 || row.dim === 5, `Unexpected Villain dim ${row.dim}`)
    const scExp = 1 / (2 * (2 * row.dim - 2))
    const b0Exp = Math.log(row.c_mon) / row.c_d
    const bStiffExp = Math.log(2 * row.c_mon) / row.c_d
    const wExp = row.c_mon * Math.exp(-row.c_d * row.beta_eval)
    const rhoExp = row.beta_eval * (1 - wExp / (1 - wExp))
    assert(Math.abs(row.beta_strong_coupling_bound - scExp) < 1e-12, 'Villain strong-coupling bound mismatch')
    assert(Math.abs(row.beta_0 - b0Exp) < 1e-11, 'Villain beta_0 mismatch')
    assert(Math.abs(row.beta_stiff_thresh - bStiffExp) < 1e-11, 'Villain beta_stiff_thresh mismatch')
    assert(Math.abs(row.w_mon - wExp) < 1e-11 && row.w_mon > 0 && row.w_mon < 0.5, 'Villain w_mon check failed')
    assert(Math.abs(row.rho_s - rhoExp) < 1e-11 && row.rho_s > 0, 'Villain rho_s positivity check failed')
  }

  recordGate(
    'SQC-G4',
    'Tier A',
    'Independent 5D Watson/FSS Quadrature & 4D/5D U(1) Villain Peierls Cross-Check',
    true,
    `I_5=${i5Ts.toFixed(12)} (TS diff=${diff.toExponential(2)}), grid24 err=${err24.toExponential(2)} < grid16 err=${err16.toExponential(2)}, beta_FSS=${betaFssTs.toFixed(6)}, 4/4 Villain rho_s > 0`,
    t0,
  )
}

// =================================================================================================
// GATE 5: 5D Z^5 BULK TRANSITION, STATIC POTENTIAL & Z_2 't HOOFT TWIST FREE-ENERGY STIFFNESS
// =================================================================================================

function gate5Classical5dSu2BulkPotentialAndTwist(art: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const p3 = art.part3_5d_classical_su2_mc
  const isFull = modeLabel === 'full'

  // 1. 5D Z^5 hot/cold hysteresis scan & global Z_2 Polyakov order parameter
  assert(p3.z5_hysteresis_scan.length === 7, `Expected 7 Z^5 hysteresis beta points`)
  assert(p3.z5_hysteresis_l === (isFull ? 6 : 4), `Unexpected z5_hysteresis_l=${p3.z5_hysteresis_l}`)
  let maxHystCheck = -Infinity
  let peakBetaCheck = 0
  for (const pt of p3.z5_hysteresis_scan) {
    assert(
      Math.abs(pt.hysteresis - (pt.plaq_cold - pt.plaq_hot)) < 1e-11,
      `Hysteresis arithmetic mismatch at beta=${pt.beta}`,
    )
    assert(pt.plaq_hot_se > 0 && pt.plaq_cold_se > 0, `10-block SE must be positive at beta=${pt.beta}`)
    assert(
      pt.polyakov_hot >= 0 && pt.polyakov_hot <= 1 && pt.polyakov_cold >= 0 && pt.polyakov_cold <= 1,
      `Global Polyakov out of [0,1] at beta=${pt.beta}`,
    )
    if (pt.hysteresis > maxHystCheck) {
      maxHystCheck = pt.hysteresis
      peakBetaCheck = pt.beta
    }
  }
  assert(Math.abs(p3.z5_max_hysteresis - maxHystCheck) < 1e-11, 'z5_max_hysteresis mismatch')
  assert(Math.abs(p3.z5_beta_peak_hysteresis - peakBetaCheck) < 1e-11, 'z5_beta_peak_hysteresis mismatch')
  assert(p3.z5_max_hysteresis > (isFull ? 0.08 : 0.05), `Z^5 max hysteresis too small: ${p3.z5_max_hysteresis}`)
  assert(
    p3.z5_beta_peak_hysteresis >= 1.55 && p3.z5_beta_peak_hysteresis <= 1.72,
    `Z^5 peak hysteresis beta=${p3.z5_beta_peak_hysteresis} not near 1.642`,
  )
  const ptLow = p3.z5_hysteresis_scan[0]!
  const ptHigh = p3.z5_hysteresis_scan[p3.z5_hysteresis_scan.length - 1]!
  assert(Math.abs(ptLow.hysteresis) < 0.03, `Confining beta=${ptLow.beta} hysteresis too large: ${ptLow.hysteresis}`)
  assert(ptLow.polyakov_hot < 0.15, `Confining global Polyakov too large: ${ptLow.polyakov_hot}`)
  assert(ptHigh.plaq_cold > 0.65, `Coulomb beta=${ptHigh.beta} plaquette too small: ${ptHigh.plaq_cold}`)
  assert(
    ptHigh.polyakov_cold > ptLow.polyakov_hot + 0.15,
    `Coulomb Polyakov (${ptHigh.polyakov_cold}) must exceed confining (${ptLow.polyakov_hot})`,
  )

  // 2. 5D Static potential & Creutz ratio chi(2,2)
  const potConf = p3.z5_static_potential.find((s) => s.regime === 'confining')
  const potCoul = p3.z5_static_potential.find((s) => s.regime === 'coulomb')
  assert(potConf !== undefined && potCoul !== undefined, 'Missing confining or coulomb static potential report')
  for (const sp of [potConf, potCoul]) {
    const v1Check = -Math.log(Math.max(sp.w12, 1e-12) / Math.max(sp.w11, 1e-12))
    const v2Check = -Math.log(Math.max(sp.w22, 1e-12) / Math.max(sp.w21, 1e-12))
    const v3Check = -Math.log(Math.max(sp.w32, 1e-12) / Math.max(sp.w31, 1e-12))
    const chiCheck = -Math.log(
      (Math.max(sp.w22, 1e-12) * Math.max(sp.w11, 1e-12)) /
        (Math.max(sp.w21, 1e-12) * Math.max(sp.w12, 1e-12)),
    )
    assert(Math.abs(sp.v_r1 - v1Check) < 1e-11, `${sp.regime} v_r1 recomputation mismatch`)
    assert(Math.abs(sp.v_r2 - v2Check) < 1e-11, `${sp.regime} v_r2 recomputation mismatch`)
    assert(Math.abs(sp.v_r3 - v3Check) < 1e-11, `${sp.regime} v_r3 recomputation mismatch`)
    assert(Math.abs(sp.chi_22 - chiCheck) < 1e-11, `${sp.regime} chi_22 recomputation mismatch`)
  }
  assert(potConf.chi_22 > 0.55, `Confining chi(2,2)=${potConf.chi_22} too small`)
  assert(potCoul.chi_22 < 0.30, `Coulomb chi(2,2)=${potCoul.chi_22} too large`)
  assert(potConf.chi_22 > 2.5 * potCoul.chi_22, 'Confining/Coulomb Creutz separation insufficient')
  assert(potConf.v_r2 > potCoul.v_r2 + 0.4, 'Confining/Coulomb V(2) separation insufficient')

  // 3. Z_2 't Hooft twist free-energy curves on Z^5 and D_4 x Z_4
  const expectedCurves = isFull ? ['z5_4x4', 'z5_6x4', 'd4_l4_x_z4'] : ['z5_4x4', 'd4_l4_x_z4']
  for (const label of expectedCurves) {
    const curve = p3.twist_curves.find((c) => c.lattice_label === label)
    assert(curve !== undefined, `Missing twist curve: ${label}`)
    assert(curve.points.length === 4, `Curve ${label} must have 4 beta points`)
    let prevBeta = 0
    let prevDe = 0
    let dfAcc = 0
    for (const pt of curve.points) {
      const deExp = pt.s_twisted - pt.s_periodic
      const deSeExp = Math.hypot(pt.s_twisted_se, pt.s_periodic_se)
      dfAcc += 0.5 * (prevDe + deExp) * (pt.beta - prevBeta)
      assert(Math.abs(pt.delta_e_twist - deExp) < 1e-11, `${label} delta_e_twist mismatch at beta=${pt.beta}`)
      assert(Math.abs(pt.delta_e_se - deSeExp) < 1e-11, `${label} delta_e_se mismatch at beta=${pt.beta}`)
      assert(Math.abs(pt.delta_f_twist - dfAcc) < 1e-11, `${label} trapezoid delta_f_twist mismatch at beta=${pt.beta}`)
      prevBeta = pt.beta
      prevDe = deExp
    }
    const lowPt = curve.points[0]!
    const highPt = curve.points[curve.points.length - 1]!
    assert(
      highPt.delta_e_twist > 3.0,
      `${label} Coulomb-phase delta_e_twist(${highPt.beta})=${highPt.delta_e_twist} must be > 3.0`,
    )
    assert(
      highPt.delta_e_twist > Math.abs(lowPt.delta_e_twist) + 2.0,
      `${label} Coulomb delta_e (${highPt.delta_e_twist}) must clearly exceed confining screening (${lowPt.delta_e_twist})`,
    )
    assert(
      highPt.delta_f_twist > 1.0,
      `${label} Coulomb-phase integrated Delta F=${highPt.delta_f_twist} must be > 1.0`,
    )
  }

  const d4Curve = p3.twist_curves.find((c) => c.lattice_label === 'd4_l4_x_z4')!
  const z4Curve = p3.twist_curves.find((c) => c.lattice_label === 'z5_4x4')!
  recordGate(
    'SQC-G5',
    'Tier B',
    '5D Z^5 Bulk Transition, Static Potential & Z_2 Twist Free-Energy Stiffness (Z^5 and D_4 x Z_4)',
    true,
    `Z^5 peak hyst=${p3.z5_max_hysteresis.toFixed(4)} at beta=${p3.z5_beta_peak_hysteresis}, chi22=${potConf.chi_22.toFixed(3)} vs ${potCoul.chi_22.toFixed(3)}, DeltaF(Z^5)=${z4Curve.points[3]!.delta_f_twist.toFixed(2)}, DeltaF(D_4xZ_4)=${d4Curve.points[3]!.delta_f_twist.toFixed(2)}`,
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
      if (name === 'SO5QuantumLinkSignAnd5DCoulomb') hasSubNs = true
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
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.SO5QuantumLinkSignAnd5DCoulomb namespace')
  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_sqc_nonstoquastic_cycle_obstruction',
    'thm_sqc_so5_square_plaquette_gauss_and_even_link_selection',
    'thm_sqc_fss_5d_o5_infrared_bound_and_mermin_wagner',
    'thm_sqc_u1_villain_4d_5d_coulomb_peierls_stiffness',
    'thm_sqc_elitzur_gauge_orbit_obstruction',
    'thm_sqc_tier_c_5d_nonabelian_coulomb_boundary',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }

  const activeVibeRefs: readonly (readonly [string, string])[] = [
    ['Vibe.Base.Q8', 'Vibe.Base.Q8.plaq4_trace_inv'],
    ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.one_sub_cos_ge_jordan'],
    [
      'Vibe.D4ReflectionPositivityAndQuantumLinkDTheory',
      'Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.rqdLinkU',
    ],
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

  // 3. Deterministic fixed-seed MC + zero-PRNG Parts 1 & 2 audit
  for (const banned of ['rand::', 'StdRng', 'SmallRng', 'thread_rng', 'SystemTime', 'UNIX_EPOCH']) {
    assert(!rustRaw.includes(banned), `Forbidden non-deterministic Rust token ${banned}`)
  }
  assert(
    rustRaw.includes('pub const FIXED_MC_BASE_SEED: u64 ='),
    'Part 3 MC must declare explicit compile-time FIXED_MC_BASE_SEED',
  )
  const p1Start = rustRaw.indexOf('mod part1_so5_qlm_sign {')
  const p3Start = rustRaw.indexOf('mod part3_5d_classical_su2_mc {')
  assert(p1Start > 0 && p3Start > p1Start, 'Could not locate Parts 1 & 2 slice in Rust source')
  const exactSlice = rustRaw.slice(p1Start, p3Start)
  for (const qPrng of ['DetRng', 'splitmix', 'xorshift', 'xoshiro', 'FIXED_MC_BASE_SEED', 'next_f64']) {
    assert(
      !exactSlice.toLowerCase().includes(qPrng.toLowerCase()),
      `Exact Parts 1 & 2 must be zero-PRNG, found token ${qPrng}`,
    )
  }

  // 4. Zero negative-zero JSON & zero-semicolon comment audit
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
    ['SO5QuantumLinkSignAnd5DCoulomb.lean', leanRaw],
    ['so5-qlm-sign-5d-coulomb-rust/Cargo.toml', cargoRaw],
    ['so5-qlm-sign-5d-coulomb-rust/src/main.rs', rustRaw],
    ['test/verify/so5-qlm-sign-5d-coulomb.ts', verifierRaw],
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
    'SQC-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, PRNG Separation, 24-Rule Hygiene & Budgets',
    true,
    `6/6 thm_sqc_* + ${vibeImports.length}/${vibeImports.length} active Vibe imports, 0 forbidden, 0 Cargo deps, 0-PRNG Parts 1 & 2, 0 neg-zero, 0 comment semicolons, 0/24 hygiene leaks x 5 files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1SchemaSelfTestsAndBoundaries(rustArtifact)
const { tsStrip3Eigs, tsStrip3EigsAbs } = gate2So5QlmSpectraAndU1Controls(rustArtifact)
gate3ThermalSignBounds(rustArtifact, tsStrip3Eigs, tsStrip3EigsAbs)
gate4WatsonFssAndVillainCrossCheck(rustArtifact)
gate5Classical5dSu2BulkPotentialAndTwist(rustArtifact, modeLabel)
gate6LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (so5-qlm-sign-5d-coulomb / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'so5-qlm-sign-5d-coulomb',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
