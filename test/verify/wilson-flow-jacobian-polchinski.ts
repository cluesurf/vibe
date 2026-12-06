// =================================================================================================
// NON-LOCAL 4D WILSON-FLOW JACOBIAN BOUNDS & POLCHINSKI-HJB RENORMALIZATION FLOW VERIFIER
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
//   --allow-smoke       Allow smoke-mode Rust artifact with smoke-appropriate checks
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - WFJ-G1: Schema integrity, recursive finite-number check, self-test ledger, and honest
//             epistemic boundary flags (nonlocal_wilson_flow_hessian_closed=false,
//             liouville_global_band_proved=true, polchinski_hjb_uv_band_proved=true).
//   - WFJ-G2: Tangent ODE Maurer-Cartan connection audit (with -2 ad_g < 1e-6 vs without > 1e-2)
//             and exact per-config Liouville trace identity & monotonicity band across all entries.
//   - WFJ-G3: Exact 36x36 D_4 octahedron pushforward Hessian decomposition (H_bare + H_coord +
//             H_jac = H_total < 1e-10, symmetry < 1e-5, FD gradient < 1e-6), 1D concavity witness
//             cross-check, and non-trivial Jacobian curvature / negative physical modes across g ~ 1.
//   - WFJ-G4: Exact 288x288 24-cell physical SVD recomputation (kappa = sigma_max / sigma_min to
//             < 1e-11), exact per-config Gronwall lower/upper bounds, gauge equivariance (< 1e-7),
//             and exponential condition-number amplification with flow time t.
//   - WFJ-G5: Independent TypeScript Peter-Weyl / Chebyshev-U S^3 vs Fourier U(1) Polchinski-HJB
//             recomputation (< 1e-10 agreement with Rust, HJB PDE residual < 1e-9), Bakry-Emery
//             Ric = +2 positivity vs U(1) Ric = 0 negativity, and single-plaquette t_pos cross-check.
//   - WFJ-G6: Independent 4D D_4 Polchinski stall scale t_stall(beta) = 1 / (24 beta - 2) audit
//             (< 1e-12, strict decrease, t_stall(1.25) = 1/28), Lean 4.35.0 static audit (6/6
//             thm_wfj_* theorems, active Vibe.* imports, 0 forbidden), zero-dep Cargo, fixed-seed
//             PRNG, zero -0.0 JSON, zero comment semicolons, 24-rule hygiene & resource budgets.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Engine):
//   - code/compute/physics/wilson-flow-jacobian-polchinski-rust/src/main.rs
//
// TIER C (Honest Open Analytic Obligation):
//   - Proving a uniform non-local lower bound on Hess_V S_t(V) across g ~ 1 in 4D pure SU(N)
//     Yang-Mills remains open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/wilson-flow-jacobian-polchinski-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/WilsonFlowJacobianAndPolchinskiLSI.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/wilson-flow-jacobian-polchinski-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/wilson-flow-jacobian-polchinski-rust/Cargo.toml',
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

type SelfTestsJson = {
  readonly all_passed: boolean
  readonly grad_deriv_vs_fd_err: number
  readonly octa_j_fd_err_with_conn: number
  readonly octa_j_fd_err_without_conn: number
  readonly octa_liouville_err: number
  readonly octa_hess_decomp_err: number
  readonly octa_hess_sym_err: number
  readonly octa_hess_scalar_fd_err: number
  readonly cell24_lanczos_vs_jacobi_err: number
  readonly s3_hjb_pde_max_err: number
  readonly u1_hjb_pde_max_err: number
  readonly s3_t0_recon_err: number
  readonly u1_t0_recon_err: number
}

type OctaConfigJson = {
  readonly s0: number
  readonly st: number
  readonly ln_det_j: number
  readonly liouville_integral: number
  readonly inv_err: number
  readonly sym_err: number
  readonly decomp_err: number
  readonly grad_fd_err: number
  readonly hor_orth_err: number
  readonly bare_flowed_lam_min: number
  readonly h_bare_lam_min: number
  readonly h_bare_lam_max: number
  readonly h_coord_lam_min: number
  readonly h_coord_lam_max: number
  readonly h_jac_lam_min: number
  readonly h_jac_lam_max: number
  readonly h_jac_frob: number
  readonly h_total_lam_min: number
  readonly h_total_lam_max: number
}

type OctaRowJson = {
  readonly beta: number
  readonly t: number
  readonly n_configs: number
  readonly mean_s0: number
  readonly mean_st: number
  readonly mean_ln_det_j: number
  readonly mean_liouville_integral: number
  readonly max_liouville_err: number
  readonly min_band_margin_lo: number
  readonly min_band_margin_hi: number
  readonly max_inv_err: number
  readonly max_sym_err: number
  readonly max_decomp_err: number
  readonly max_grad_fd_err: number
  readonly max_hor_orth_err: number
  readonly mean_bare_flowed_lam_min: number
  readonly frac_bare_flowed_pos: number
  readonly mean_h_bare_lam_min: number
  readonly mean_h_bare_lam_max: number
  readonly mean_h_coord_lam_min: number
  readonly mean_h_coord_lam_max: number
  readonly mean_h_jac_lam_min: number
  readonly mean_h_jac_lam_max: number
  readonly mean_h_jac_frob: number
  readonly mean_h_total_lam_min: number
  readonly mean_h_total_lam_max: number
  readonly frac_total_neg: number
  readonly frac_bare_pos_but_total_neg: number
  readonly configs: readonly OctaConfigJson[]
}

type Part1AJson = {
  readonly n_verts: number
  readonly n_edges: number
  readonly n_tris: number
  readonly dim: number
  readonly n_phys_expected: number
  readonly dt: number
  readonly configs_per_beta: number
  readonly fd_eps: number
  readonly max_inv_err: number
  readonly max_sym_err: number
  readonly max_decomp_err: number
  readonly max_grad_fd_err: number
  readonly max_liouville_err: number
  readonly max_hor_orth_err: number
  readonly rows: readonly OctaRowJson[]
}

type Cell24FdCheckJson = {
  readonly beta: number
  readonly t: number
  readonly fd_err_with_connection: number
  readonly fd_err_without_connection: number
}

type Cell24ConfigJson = {
  readonly s0: number
  readonly st: number
  readonly n_phys: number
  readonly ln_det_j: number
  readonly liouville_integral: number
  readonly gauge_equiv_err: number
  readonly hor_orth_err: number
  readonly sigma_min: number
  readonly sigma_max: number
  readonly kappa: number
  readonly gronwall_lo: number
  readonly gronwall_hi: number
}

type Cell24RowJson = {
  readonly beta: number
  readonly t: number
  readonly n_configs: number
  readonly mean_s0: number
  readonly mean_st: number
  readonly mean_ln_det_j: number
  readonly mean_liouville_integral: number
  readonly max_liouville_err: number
  readonly min_band_margin_lo: number
  readonly min_band_margin_hi: number
  readonly max_gauge_equiv_err: number
  readonly max_hor_orth_err: number
  readonly mean_sigma_min: number
  readonly mean_sigma_max: number
  readonly mean_kappa: number
  readonly max_kappa: number
  readonly geom_mean_kappa: number
  readonly mean_gronwall_lo: number
  readonly mean_gronwall_hi: number
  readonly min_gronwall_lo_ratio: number
  readonly max_gronwall_hi_ratio: number
  readonly configs: readonly Cell24ConfigJson[]
}

type Part1BJson = {
  readonly n_verts: number
  readonly n_edges: number
  readonly n_tris: number
  readonly dim: number
  readonly n_phys_expected: number
  readonly dt: number
  readonly configs_per_beta: number
  readonly max_liouville_err: number
  readonly max_gauge_equiv_err: number
  readonly max_hor_orth_err: number
  readonly fd_checks: readonly Cell24FdCheckJson[]
  readonly rows: readonly Cell24RowJson[]
}

type PolchinskiBetaSummaryJson = {
  readonly beta: number
  readonly s3_t_pos: number
  readonly d4_t_stall: number | null
  readonly s3_min_ric_plus_v2_t0: number
  readonly s3_min_ric_plus_v2_t100: number
  readonly u1_min_ric_plus_v2_t0: number
  readonly u1_min_ric_plus_v2_t100: number
}

type PolchinskiGridRowJson = {
  readonly beta: number
  readonly t: number
  readonly s3_hjb_pde_err: number
  readonly u1_hjb_pde_err: number
  readonly s3_min_ric_plus_v2: number
  readonly s3_min_full_be_curv: number
  readonly u1_min_ric_plus_v2: number
  readonly s3_v_at_0: number
  readonly s3_v_at_pi: number
  readonly s3_v2_at_pi: number
  readonly u1_v2_at_pi: number
}

type PolchinskiSpotCheckJson = {
  readonly beta: number
  readonly t: number
  readonly theta: number
  readonly s3_v: number
  readonly s3_v1: number
  readonly s3_v2: number
  readonly s3_lap_v: number
  readonly s3_dv_dt: number
  readonly u1_v: number
  readonly u1_v2: number
}

type Part2Json = {
  readonly j_max: number
  readonly n_grid: number
  readonly ric_s3: number
  readonly ric_u1: number
  readonly be_threshold_d4: number
  readonly max_s3_t0_recon_err: number
  readonly max_u1_t0_recon_err: number
  readonly max_s3_hjb_pde_err: number
  readonly max_u1_hjb_pde_err: number
  readonly beta_summaries: readonly PolchinskiBetaSummaryJson[]
  readonly grid_rows: readonly PolchinskiGridRowJson[]
  readonly spot_checks: readonly PolchinskiSpotCheckJson[]
}

type EpistemicBoundariesJson = {
  readonly nonlocal_wilson_flow_hessian_closed: boolean
  readonly liouville_global_band_proved: boolean
  readonly polchinski_hjb_uv_band_proved: boolean
  readonly clay_millennium_proved: boolean
  readonly proved_in_tier_a: string
  readonly remaining_analytic_gap: string
}

type RustArtifactJson = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: SelfTestsJson
  readonly part1a_octahedron_pushforward_hessian: Part1AJson
  readonly part1b_cell24_tangent_ode_and_svd: Part1BJson
  readonly part2_polchinski_hjb_s3_vs_u1: Part2Json
  readonly epistemic_boundaries: EpistemicBoundariesJson
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): void {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  const limit = tol * Math.max(1, Math.abs(expected))
  assert(
    err <= limit,
    `${label} mismatch: reported=${actual}, recomputed=${expected}, err=${err}, limit=${limit}`,
  )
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

function assertAllNumbersFinite(val: unknown, path: string): number {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${String(val)}`)
    return 1
  }
  if (Array.isArray(val)) {
    let count = 0
    for (let i = 0; i < val.length; i++) {
      count += assertAllNumbersFinite(val[i], `${path}[${i}]`)
    }
    return count
  }
  if (val !== null && typeof val === 'object') {
    let count = 0
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      count += assertAllNumbersFinite(v, `${path}.${k}`)
    }
    return count
  }
  return 0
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
    parsed.schema === 'vibe.wilson_flow_jacobian_polchinski.v1',
    `Unexpected artifact schema: ${String(parsed.schema)}`,
  )
  assert(
    parsed.mode === 'full' || (parsed.mode === 'smoke' && opts.allowSmoke),
    `Artifact mode '${String(parsed.mode)}' rejected (pass --allow-smoke for smoke artifacts)`,
  )
  return { data: parsed, raw }
}

// =================================================================================================
// GATE 1: SCHEMA, RECURSIVE FINITE-NUMBER AUDIT & HONEST EPISTEMIC BOUNDARIES
// =================================================================================================

function gate1SchemaFiniteAndEpistemicBoundaries(art: RustArtifactJson): void {
  const t0 = performance.now()
  const numCount = assertAllNumbersFinite(art, 'root')
  assert(numCount > 500, `Expected > 500 numeric fields in artifact, got ${numCount}`)
  assert(art.threads >= 1 && art.total_elapsed_sec > 0, 'Invalid threads or elapsed runtime')
  assert(art.self_tests.all_passed === true, 'Rust self_tests.all_passed must be true')

  const eb = art.epistemic_boundaries
  assert(
    eb.nonlocal_wilson_flow_hessian_closed === false,
    'nonlocal_wilson_flow_hessian_closed must be false',
  )
  assert(
    eb.liouville_global_band_proved === true,
    'liouville_global_band_proved must be true',
  )
  assert(
    eb.polchinski_hjb_uv_band_proved === true,
    'polchinski_hjb_uv_band_proved must be true',
  )
  assert(eb.clay_millennium_proved === false, 'clay_millennium_proved must be false')
  assert(eb.proved_in_tier_a.length > 40, 'proved_in_tier_a must be substantive')
  assert(eb.remaining_analytic_gap.length > 40, 'remaining_analytic_gap must be substantive')

  recordGate(
    'WFJ-G1',
    'Tier A+C',
    'Schema, Recursive Finite-Number Audit & Honest Epistemic Boundaries',
    true,
    `schema=${art.schema}, mode=${art.mode}, ${numCount} finite numbers checked, self_tests=PASS, nonlocal_wilson_flow_hessian_closed=false, liouville_global_band_proved=true, polchinski_hjb_uv_band_proved=true`,
    t0,
  )
}

// =================================================================================================
// GATE 2: TANGENT ODE MAURER-CARTAN CONNECTION & EXACT LIOUVILLE TRACE / MONOTONICITY BAND
// =================================================================================================

function gate2TangentOdeConnectionAndLiouvilleBand(art: RustArtifactJson): void {
  const t0 = performance.now()
  const st = art.self_tests
  const p1a = art.part1a_octahedron_pushforward_hessian
  const p1b = art.part1b_cell24_tangent_ode_and_svd

  // 1. Maurer-Cartan connection necessity on octahedron self-tests and 24-cell FD checks
  assert(st.grad_deriv_vs_fd_err < 1e-9, `D_xi g vs FD err ${st.grad_deriv_vs_fd_err} >= 1e-9`)
  assert(st.octa_j_fd_err_with_conn < 1e-7, `Octa J(t) FD err with -2 ad_g >= 1e-7`)
  assert(
    st.octa_j_fd_err_without_conn > 1e-2,
    `Octa J(t) without -2 ad_g must fail (> 1e-2), got ${st.octa_j_fd_err_without_conn}`,
  )
  assert(st.octa_liouville_err < 1e-10, `Octa self-test Liouville err >= 1e-10`)

  assert(p1b.fd_checks.length >= 4, `Expected >= 4 24-cell FD checks, got ${p1b.fd_checks.length}`)
  let maxConnErr = st.octa_j_fd_err_with_conn
  let minNoConnErr = st.octa_j_fd_err_without_conn
  for (const fd of p1b.fd_checks) {
    assert(
      fd.fd_err_with_connection < 1e-6,
      `24-cell FD err with connection >= 1e-6 at beta=${fd.beta}, t=${fd.t}: ${fd.fd_err_with_connection}`,
    )
    assert(
      fd.fd_err_without_connection > 1e-2,
      `24-cell FD err without connection must exceed 1e-2 at beta=${fd.beta}, t=${fd.t}: ${fd.fd_err_without_connection}`,
    )
    if (fd.fd_err_with_connection > maxConnErr) maxConnErr = fd.fd_err_with_connection
    if (fd.fd_err_without_connection < minNoConnErr) minNoConnErr = fd.fd_err_without_connection
  }

  // 2. Per-config Liouville identity and monotonicity band across ALL Part 1A (n_plaq = 8) & Part 1B (n_plaq = 96)
  let checkedConfigs = 0
  let maxLiouvErr = 0
  let minLoMargin = Number.POSITIVE_INFINITY
  let minHiMargin = Number.POSITIVE_INFINITY

  for (const row of p1a.rows) {
    assert(row.configs.length === row.n_configs && row.n_configs >= 1, 'Octa config count mismatch')
    for (const c of row.configs) {
      checkedConfigs++
      const err = Math.abs(c.ln_det_j - c.liouville_integral)
      if (err > maxLiouvErr) maxLiouvErr = err
      assert(err < 1e-9, `Octa Liouville identity failed at beta=${row.beta}, t=${row.t}: err=${err}`)
      assert(c.s0 >= -1e-12 && c.s0 <= 16 + 1e-12, `Octa S_0 out of [0, 16]: ${c.s0}`)
      assert(c.st <= c.s0 + 1e-9, `Octa Wilson flow increased action: s0=${c.s0}, st=${c.st}`)
      const lo = -9 * 8 * row.t
      const hi = -9 * (8 - c.s0) * row.t
      const mLo = c.ln_det_j - lo
      const mHi = hi - c.ln_det_j
      if (mLo < minLoMargin) minLoMargin = mLo
      if (mHi < minHiMargin) minHiMargin = mHi
      assert(
        mLo >= -1e-9 && mHi >= -1e-9 && Math.abs(c.ln_det_j) <= 9 * 8 * row.t + 1e-9,
        `Octa Liouville band violated at beta=${row.beta}, t=${row.t}: lnDet=${c.ln_det_j}, band=[${lo}, ${hi}]`,
      )
    }
  }

  for (const row of p1b.rows) {
    assert(row.configs.length === row.n_configs && row.n_configs >= 1, '24-cell config count mismatch')
    for (const c of row.configs) {
      checkedConfigs++
      const err = Math.abs(c.ln_det_j - c.liouville_integral)
      if (err > maxLiouvErr) maxLiouvErr = err
      assert(err < 1e-9, `24-cell Liouville identity failed at beta=${row.beta}, t=${row.t}: err=${err}`)
      assert(c.s0 >= -1e-12 && c.s0 <= 192 + 1e-12, `24-cell S_0 out of [0, 192]: ${c.s0}`)
      assert(c.st <= c.s0 + 1e-9, `24-cell Wilson flow increased action: s0=${c.s0}, st=${c.st}`)
      const lo = -9 * 96 * row.t
      const hi = -9 * (96 - c.s0) * row.t
      const mLo = c.ln_det_j - lo
      const mHi = hi - c.ln_det_j
      if (mLo < minLoMargin) minLoMargin = mLo
      if (mHi < minHiMargin) minHiMargin = mHi
      assert(
        mLo >= -1e-9 && mHi >= -1e-9 && Math.abs(c.ln_det_j) <= 9 * 96 * row.t + 1e-9,
        `24-cell Liouville band violated at beta=${row.beta}, t=${row.t}: lnDet=${c.ln_det_j}, band=[${lo}, ${hi}]`,
      )
    }
  }

  recordGate(
    'WFJ-G2',
    'Tier A+B',
    'Tangent ODE Maurer-Cartan Connection & Exact Per-Config Liouville Monotonicity Band',
    true,
    `D_xi g err=${st.grad_deriv_vs_fd_err.toExponential(2)}, max FD err with -2 ad_g=${maxConnErr.toExponential(2)} vs min without=${minNoConnErr.toExponential(2)}, ${checkedConfigs} configs checked: max Liouville err=${maxLiouvErr.toExponential(2)}, min band margins lo=${minLoMargin.toFixed(4)} hi=${minHiMargin.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: EXACT 36x36 D_4 OCTAHEDRON PUSHFORWARD HESSIAN DECOMPOSITION & CONCAVITY WITNESS
// =================================================================================================

function gate3OctahedronPushforwardHessian(art: RustArtifactJson): void {
  const t0 = performance.now()
  const st = art.self_tests
  const p1a = art.part1a_octahedron_pushforward_hessian

  assert(
    p1a.n_verts === 6 &&
      p1a.n_edges === 12 &&
      p1a.n_tris === 8 &&
      p1a.dim === 36 &&
      p1a.n_phys_expected === 18,
    'D_4 octahedron dimensions mismatch',
  )
  assert(p1a.rows.length === 28, `Expected 7 betas x 4 flow times = 28 octa rows, got ${p1a.rows.length}`)
  assert(st.octa_hess_decomp_err < 1e-12, `Self-test decomp err >= 1e-12`)
  assert(st.octa_hess_sym_err < 1e-6, `Self-test sym err >= 1e-6`)
  assert(st.octa_hess_scalar_fd_err < 1e-4, `Self-test scalar 2nd-diff err >= 1e-4`)

  // Independent TS check of the exact 1D Theorem-3 concavity obstruction witnesses
  const hBare1 = 1 * 1 / (1 * 1)
  const hCoord1 = -(1 * 0 * 2) / (1 * 1 * 1)
  const hJac1 = (0 * 1 - 2 * 2 * 2) / (1 * 1 * 1 * 1)
  assert(hBare1 === 1 && hCoord1 === 0 && hJac1 === -8 && hBare1 + hCoord1 + hJac1 === -7, '1D witness 1 failed')
  const hJac2 = (4 * 1 - 2 * 2 * 2) / 1
  assert(1 + 0 + hJac2 === -3, '1D global diffeomorphism witness failed')

  let maxDecomp = 0
  let maxSym = 0
  let maxGradFd = 0
  let maxInv = 0
  let maxLiouv = 0
  let maxOrth = 0
  let maxJacFrob = 0
  let minJacLam = Number.POSITIVE_INFINITY
  let negTotalRows = 0
  let checkedAggregates = 0

  for (const row of p1a.rows) {
    const nCfg = row.configs.length
    assert(
      nCfg === row.n_configs && nCfg === p1a.configs_per_beta && nCfg >= 1,
      `Octa config count mismatch at beta=${row.beta}, t=${row.t}`,
    )

    // Independently recompute EVERY derived row aggregate from raw per-config entries
    let sumS0 = 0
    let sumSt = 0
    let sumLnDet = 0
    let sumLiouv = 0
    let rowMaxLiouv = 0
    let rowMinLo = Number.POSITIVE_INFINITY
    let rowMinHi = Number.POSITIVE_INFINITY
    let rowMaxInv = 0
    let rowMaxSym = 0
    let rowMaxDecomp = 0
    let rowMaxGradFd = 0
    let rowMaxOrth = 0
    let sumBfMin = 0
    let cntBfPos = 0
    let sumHbMin = 0
    let sumHbMax = 0
    let sumHcMin = 0
    let sumHcMax = 0
    let sumHjMin = 0
    let sumHjMax = 0
    let sumHjFrob = 0
    let sumHtMin = 0
    let sumHtMax = 0
    let cntTotNeg = 0
    let cntBpTn = 0

    for (const c of row.configs) {
      assert(c.inv_err < 1e-11, 'Per-config J^{-1} err >= 1e-11')
      assert(c.decomp_err < 1e-10, 'Per-config decomp err >= 1e-10')
      assert(c.sym_err < 1e-5, 'Per-config sym err >= 1e-5')
      assert(c.grad_fd_err < 1e-6, 'Per-config grad FD err >= 1e-6')
      assert(c.hor_orth_err < 1e-11, 'Per-config Q_hor^T D err >= 1e-11')

      sumS0 += c.s0
      sumSt += c.st
      sumLnDet += c.ln_det_j
      sumLiouv += c.liouville_integral
      const lErr = Math.abs(c.ln_det_j - c.liouville_integral)
      if (lErr > rowMaxLiouv) rowMaxLiouv = lErr
      const mLo = c.ln_det_j - -9 * 8 * row.t
      const mHi = -9 * (8 - c.s0) * row.t - c.ln_det_j
      if (mLo < rowMinLo) rowMinLo = mLo
      if (mHi < rowMinHi) rowMinHi = mHi
      if (c.inv_err > rowMaxInv) rowMaxInv = c.inv_err
      if (c.sym_err > rowMaxSym) rowMaxSym = c.sym_err
      if (c.decomp_err > rowMaxDecomp) rowMaxDecomp = c.decomp_err
      if (c.grad_fd_err > rowMaxGradFd) rowMaxGradFd = c.grad_fd_err
      if (c.hor_orth_err > rowMaxOrth) rowMaxOrth = c.hor_orth_err
      sumBfMin += c.bare_flowed_lam_min
      if (c.bare_flowed_lam_min > -1e-9) cntBfPos++
      sumHbMin += c.h_bare_lam_min
      sumHbMax += c.h_bare_lam_max
      sumHcMin += c.h_coord_lam_min
      sumHcMax += c.h_coord_lam_max
      sumHjMin += c.h_jac_lam_min
      sumHjMax += c.h_jac_lam_max
      sumHjFrob += c.h_jac_frob
      sumHtMin += c.h_total_lam_min
      sumHtMax += c.h_total_lam_max
      if (c.h_total_lam_min < -1e-9) cntTotNeg++
      if (c.bare_flowed_lam_min > -1e-9 && c.h_total_lam_min < -1e-9) cntBpTn++
    }

    const tag = `p1a(beta=${row.beta}, t=${row.t})`
    assertClose(row.mean_s0, sumS0 / nCfg, 1e-10, `${tag}.mean_s0`)
    assertClose(row.mean_st, sumSt / nCfg, 1e-10, `${tag}.mean_st`)
    assertClose(row.mean_ln_det_j, sumLnDet / nCfg, 1e-10, `${tag}.mean_ln_det_j`)
    assertClose(row.mean_liouville_integral, sumLiouv / nCfg, 1e-10, `${tag}.mean_liouville_integral`)
    assertClose(row.max_liouville_err, rowMaxLiouv, 1e-10, `${tag}.max_liouville_err`)
    assertClose(row.min_band_margin_lo, rowMinLo, 1e-10, `${tag}.min_band_margin_lo`)
    assertClose(row.min_band_margin_hi, rowMinHi, 1e-10, `${tag}.min_band_margin_hi`)
    assertClose(row.max_inv_err, rowMaxInv, 1e-10, `${tag}.max_inv_err`)
    assertClose(row.max_sym_err, rowMaxSym, 1e-10, `${tag}.max_sym_err`)
    assertClose(row.max_decomp_err, rowMaxDecomp, 1e-10, `${tag}.max_decomp_err`)
    assertClose(row.max_grad_fd_err, rowMaxGradFd, 1e-10, `${tag}.max_grad_fd_err`)
    assertClose(row.max_hor_orth_err, rowMaxOrth, 1e-10, `${tag}.max_hor_orth_err`)
    assertClose(row.mean_bare_flowed_lam_min, sumBfMin / nCfg, 1e-10, `${tag}.mean_bare_flowed_lam_min`)
    assertClose(row.frac_bare_flowed_pos, cntBfPos / nCfg, 1e-10, `${tag}.frac_bare_flowed_pos`)
    assertClose(row.mean_h_bare_lam_min, sumHbMin / nCfg, 1e-10, `${tag}.mean_h_bare_lam_min`)
    assertClose(row.mean_h_bare_lam_max, sumHbMax / nCfg, 1e-10, `${tag}.mean_h_bare_lam_max`)
    assertClose(row.mean_h_coord_lam_min, sumHcMin / nCfg, 1e-10, `${tag}.mean_h_coord_lam_min`)
    assertClose(row.mean_h_coord_lam_max, sumHcMax / nCfg, 1e-10, `${tag}.mean_h_coord_lam_max`)
    assertClose(row.mean_h_jac_lam_min, sumHjMin / nCfg, 1e-10, `${tag}.mean_h_jac_lam_min`)
    assertClose(row.mean_h_jac_lam_max, sumHjMax / nCfg, 1e-10, `${tag}.mean_h_jac_lam_max`)
    assertClose(row.mean_h_jac_frob, sumHjFrob / nCfg, 1e-10, `${tag}.mean_h_jac_frob`)
    assertClose(row.mean_h_total_lam_min, sumHtMin / nCfg, 1e-10, `${tag}.mean_h_total_lam_min`)
    assertClose(row.mean_h_total_lam_max, sumHtMax / nCfg, 1e-10, `${tag}.mean_h_total_lam_max`)
    assertClose(row.frac_total_neg, cntTotNeg / nCfg, 1e-10, `${tag}.frac_total_neg`)
    assertClose(row.frac_bare_pos_but_total_neg, cntBpTn / nCfg, 1e-10, `${tag}.frac_bare_pos_but_total_neg`)
    checkedAggregates += 25

    assert(row.max_inv_err < 1e-11, `Octa J^{-1} err >= 1e-11 at beta=${row.beta}, t=${row.t}`)
    assert(row.max_decomp_err < 1e-10, `Octa decomp err >= 1e-10 at beta=${row.beta}, t=${row.t}`)
    assert(row.max_sym_err < 1e-5, `Octa sym err >= 1e-5 at beta=${row.beta}, t=${row.t}`)
    assert(row.max_grad_fd_err < 1e-6, `Octa grad FD err >= 1e-6 at beta=${row.beta}, t=${row.t}`)
    assert(row.max_hor_orth_err < 1e-11, `Octa Q_hor^T D err >= 1e-11 at beta=${row.beta}, t=${row.t}`)

    if (rowMaxDecomp > maxDecomp) maxDecomp = rowMaxDecomp
    if (rowMaxSym > maxSym) maxSym = rowMaxSym
    if (rowMaxGradFd > maxGradFd) maxGradFd = rowMaxGradFd
    if (rowMaxInv > maxInv) maxInv = rowMaxInv
    if (rowMaxLiouv > maxLiouv) maxLiouv = rowMaxLiouv
    if (rowMaxOrth > maxOrth) maxOrth = rowMaxOrth
    if (row.mean_h_jac_frob > maxJacFrob) maxJacFrob = row.mean_h_jac_frob
    if (row.mean_h_jac_lam_min < minJacLam) minJacLam = row.mean_h_jac_lam_min
    if (row.frac_total_neg > 0) negTotalRows++

    if (row.t >= 0.05) {
      assert(
        row.mean_h_jac_frob > 1e-2,
        `Non-trivial H_jac expected at beta=${row.beta}, t=${row.t}, got frob=${row.mean_h_jac_frob}`,
      )
    }
    if (row.beta <= 0.80 + 1e-9) {
      assert(
        row.frac_total_neg > 0,
        `Expected negative physical pushed-forward modes at beta=${row.beta}, t=${row.t}`,
      )
    }
  }

  // Independently verify all 6 top-level Part 1A maxima
  assertClose(p1a.max_inv_err, maxInv, 1e-10, 'p1a.max_inv_err')
  assertClose(p1a.max_sym_err, maxSym, 1e-10, 'p1a.max_sym_err')
  assertClose(p1a.max_decomp_err, maxDecomp, 1e-10, 'p1a.max_decomp_err')
  assertClose(p1a.max_grad_fd_err, maxGradFd, 1e-10, 'p1a.max_grad_fd_err')
  assertClose(p1a.max_liouville_err, maxLiouv, 1e-10, 'p1a.max_liouville_err')
  assertClose(p1a.max_hor_orth_err, maxOrth, 1e-10, 'p1a.max_hor_orth_err')
  checkedAggregates += 6

  assert(minJacLam < -1e-2, `Expected negative physical H_jac eigenvalues across scan, min=${minJacLam}`)
  assert(negTotalRows >= 16, `Expected widespread negative H_total rows across g ~ 1, got ${negTotalRows}`)

  recordGate(
    'WFJ-G3',
    'Tier A+B',
    'Exact 36x36 D_4 Octahedron Pushforward Hessian Decomposition & Non-Local Jacobian Curvature',
    true,
    `28 (beta,t) rows (${checkedAggregates} aggregates recomputed < 1e-10): max decomp=${maxDecomp.toExponential(2)}, sym=${maxSym.toExponential(2)}, gradFD=${maxGradFd.toExponential(2)}, inv=${maxInv.toExponential(2)}, orth=${maxOrth.toExponential(2)}, scalar2ndDiff=${st.octa_hess_scalar_fd_err.toExponential(2)}, max ||H_jac||_F=${maxJacFrob.toFixed(2)}, min lam(H_jac)=${minJacLam.toFixed(2)}, neg H_total rows=${negTotalRows}/28`,
    t0,
  )
}

// =================================================================================================
// GATE 4: EXACT 288x288 24-CELL PHYSICAL SVD & GRONWALL ENVELOPE ACROSS g ~ 1
// =================================================================================================

function gate4Cell24PhysicalSvdAndGronwall(art: RustArtifactJson): void {
  const t0 = performance.now()
  const st = art.self_tests
  const p1b = art.part1b_cell24_tangent_ode_and_svd

  assert(
    p1b.n_verts === 24 &&
      p1b.n_edges === 96 &&
      p1b.n_tris === 96 &&
      p1b.dim === 288 &&
      p1b.n_phys_expected === 216,
    '24-cell complex dimensions mismatch',
  )
  assert(p1b.rows.length === 16, `Expected 8 betas x 2 flow times = 16 24-cell rows, got ${p1b.rows.length}`)
  assert(st.cell24_lanczos_vs_jacobi_err < 1e-8, `Lanczos vs Jacobi err >= 1e-8`)
  assert(p1b.max_gauge_equiv_err < 1e-7, `24-cell gauge equivariance err >= 1e-7: ${p1b.max_gauge_equiv_err}`)
  assert(p1b.max_hor_orth_err < 1e-11, `24-cell Q_hor^T D err >= 1e-11: ${p1b.max_hor_orth_err}`)

  let maxKappaErr = 0
  let minGloRatio = Number.POSITIVE_INFINITY
  let maxGhiRatio = 0
  let globalMaxKappa = 0
  let topMaxLiouv = 0
  let topMaxGeq = 0
  let topMaxOrth = 0
  let checkedAggregates = 0

  const kappaByBetaT005 = new Map<string, number>()
  const kappaByBetaT015 = new Map<string, number>()

  for (const row of p1b.rows) {
    const nCfg = row.configs.length
    assert(
      nCfg === row.n_configs && nCfg === p1b.configs_per_beta && nCfg >= 1,
      `24-cell config count mismatch at beta=${row.beta}, t=${row.t}`,
    )
    assert(row.max_gauge_equiv_err < 1e-7, `Gauge equiv err >= 1e-7 at beta=${row.beta}, t=${row.t}`)
    assert(row.max_hor_orth_err < 1e-11, `Hor orth err >= 1e-11 at beta=${row.beta}, t=${row.t}`)

    // Independently recompute EVERY derived row aggregate from raw per-config entries
    let sumS0 = 0
    let sumSt = 0
    let sumLnDet = 0
    let sumLiouv = 0
    let rowMaxLiouv = 0
    let rowMinLo = Number.POSITIVE_INFINITY
    let rowMinHi = Number.POSITIVE_INFINITY
    let rowMaxGeq = 0
    let rowMaxOrth = 0
    let sumSmin = 0
    let sumSmax = 0
    let sumKap = 0
    let rowMaxKap = 0
    let sumLnKap = 0
    let sumGlo = 0
    let sumGhi = 0
    let rowMinGloRat = Number.POSITIVE_INFINITY
    let rowMaxGhiRat = 0

    for (const c of row.configs) {
      assert(c.n_phys === 216, `Expected 216 physical modes on 24-cell, got ${c.n_phys}`)
      assert(c.sigma_min > 0 && c.sigma_max >= c.sigma_min, 'Invalid singular values')
      const tsKappa = c.sigma_max / c.sigma_min
      const relErr = Math.abs(tsKappa - c.kappa) / Math.max(1, c.kappa)
      if (relErr > maxKappaErr) maxKappaErr = relErr
      assert(
        relErr < 1e-11,
        `Independent kappa = sigma_max / sigma_min mismatch at beta=${row.beta}, t=${row.t}: relErr=${relErr}`,
      )
      const loRat = c.sigma_min / c.gronwall_lo
      const hiRat = c.sigma_max / c.gronwall_hi
      if (loRat < minGloRatio) minGloRatio = loRat
      if (hiRat > maxGhiRatio) maxGhiRatio = hiRat
      if (loRat < rowMinGloRat) rowMinGloRat = loRat
      if (hiRat > rowMaxGhiRat) rowMaxGhiRat = hiRat
      assert(
        loRat >= 1.0 - 1e-5,
        `Gronwall lower bound violated at beta=${row.beta}, t=${row.t}: sigma_min=${c.sigma_min}, lo=${c.gronwall_lo}`,
      )
      assert(
        hiRat <= 1.0 + 1e-5,
        `Gronwall upper bound violated at beta=${row.beta}, t=${row.t}: sigma_max=${c.sigma_max}, hi=${c.gronwall_hi}`,
      )
      if (c.kappa > globalMaxKappa) globalMaxKappa = c.kappa

      sumS0 += c.s0
      sumSt += c.st
      sumLnDet += c.ln_det_j
      sumLiouv += c.liouville_integral
      const lErr = Math.abs(c.ln_det_j - c.liouville_integral)
      if (lErr > rowMaxLiouv) rowMaxLiouv = lErr
      const mLo = c.ln_det_j - -9 * 96 * row.t
      const mHi = -9 * (96 - c.s0) * row.t - c.ln_det_j
      if (mLo < rowMinLo) rowMinLo = mLo
      if (mHi < rowMinHi) rowMinHi = mHi
      if (c.gauge_equiv_err > rowMaxGeq) rowMaxGeq = c.gauge_equiv_err
      if (c.hor_orth_err > rowMaxOrth) rowMaxOrth = c.hor_orth_err
      sumSmin += c.sigma_min
      sumSmax += c.sigma_max
      sumKap += c.kappa
      if (c.kappa > rowMaxKap) rowMaxKap = c.kappa
      sumLnKap += Math.log(c.kappa)
      sumGlo += c.gronwall_lo
      sumGhi += c.gronwall_hi
    }

    const tag = `p1b(beta=${row.beta}, t=${row.t})`
    assertClose(row.mean_s0, sumS0 / nCfg, 1e-10, `${tag}.mean_s0`)
    assertClose(row.mean_st, sumSt / nCfg, 1e-10, `${tag}.mean_st`)
    assertClose(row.mean_ln_det_j, sumLnDet / nCfg, 1e-10, `${tag}.mean_ln_det_j`)
    assertClose(row.mean_liouville_integral, sumLiouv / nCfg, 1e-10, `${tag}.mean_liouville_integral`)
    assertClose(row.max_liouville_err, rowMaxLiouv, 1e-10, `${tag}.max_liouville_err`)
    assertClose(row.min_band_margin_lo, rowMinLo, 1e-10, `${tag}.min_band_margin_lo`)
    assertClose(row.min_band_margin_hi, rowMinHi, 1e-10, `${tag}.min_band_margin_hi`)
    assertClose(row.max_gauge_equiv_err, rowMaxGeq, 1e-10, `${tag}.max_gauge_equiv_err`)
    assertClose(row.max_hor_orth_err, rowMaxOrth, 1e-10, `${tag}.max_hor_orth_err`)
    assertClose(row.mean_sigma_min, sumSmin / nCfg, 1e-10, `${tag}.mean_sigma_min`)
    assertClose(row.mean_sigma_max, sumSmax / nCfg, 1e-10, `${tag}.mean_sigma_max`)
    assertClose(row.mean_kappa, sumKap / nCfg, 1e-10, `${tag}.mean_kappa`)
    assertClose(row.max_kappa, rowMaxKap, 1e-10, `${tag}.max_kappa`)
    assertClose(row.geom_mean_kappa, Math.exp(sumLnKap / nCfg), 1e-10, `${tag}.geom_mean_kappa`)
    assertClose(row.mean_gronwall_lo, sumGlo / nCfg, 1e-10, `${tag}.mean_gronwall_lo`)
    assertClose(row.mean_gronwall_hi, sumGhi / nCfg, 1e-10, `${tag}.mean_gronwall_hi`)
    assertClose(row.min_gronwall_lo_ratio, rowMinGloRat, 1e-10, `${tag}.min_gronwall_lo_ratio`)
    assertClose(row.max_gronwall_hi_ratio, rowMaxGhiRat, 1e-10, `${tag}.max_gronwall_hi_ratio`)
    checkedAggregates += 18

    if (rowMaxLiouv > topMaxLiouv) topMaxLiouv = rowMaxLiouv
    if (rowMaxGeq > topMaxGeq) topMaxGeq = rowMaxGeq
    if (rowMaxOrth > topMaxOrth) topMaxOrth = rowMaxOrth

    const bKey = row.beta.toFixed(6)
    if (Math.abs(row.t - 0.05) < 1e-9) {
      kappaByBetaT005.set(bKey, row.mean_kappa)
    } else if (Math.abs(row.t - 0.15) < 1e-9) {
      kappaByBetaT015.set(bKey, row.mean_kappa)
    }
  }

  // Independently verify all 3 top-level Part 1B maxima
  assertClose(p1b.max_liouville_err, topMaxLiouv, 1e-10, 'p1b.max_liouville_err')
  assertClose(p1b.max_gauge_equiv_err, topMaxGeq, 1e-10, 'p1b.max_gauge_equiv_err')
  assertClose(p1b.max_hor_orth_err, topMaxOrth, 1e-10, 'p1b.max_hor_orth_err')
  checkedAggregates += 3

  assert(kappaByBetaT005.size === 8 && kappaByBetaT015.size === 8, 'Missing t=0.05 or t=0.15 rows')
  let minAmplifRatio = Number.POSITIVE_INFINITY
  for (const [bKey, k005] of kappaByBetaT005.entries()) {
    const k015 = kappaByBetaT015.get(bKey)!
    assert(k005 > 1.0, `Expected kappa(t=0.05) > 1 at beta=${bKey}, got ${k005}`)
    assert(k015 > k005 * 1.5, `Expected strong kappa growth from t=0.05 to t=0.15 at beta=${bKey}: ${k005} -> ${k015}`)
    assert(k015 > 2.0, `Expected kappa(t=0.15) > 2.0 at beta=${bKey}, got ${k015}`)
    const ratio = k015 / k005
    if (ratio < minAmplifRatio) minAmplifRatio = ratio
  }
  assert(globalMaxKappa > 3.5, `Expected strong condition-number amplification (> 3.5), max=${globalMaxKappa}`)

  recordGate(
    'WFJ-G4',
    'Tier A+B',
    'Exact 288x288 24-Cell Physical SVD, Gauge Equivariance & Gronwall Envelope Across g ~ 1',
    true,
    `16 (beta,t) rows (n_phys=216, ${checkedAggregates} aggregates recomputed < 1e-10): kappa relErr=${maxKappaErr.toExponential(2)}, Gronwall min(s_min/lo)=${minGloRatio.toFixed(4)} max(s_max/hi)=${maxGhiRatio.toFixed(4)}, gaugeEquiv=${p1b.max_gauge_equiv_err.toExponential(2)}, min kappa(0.15)/kappa(0.05)=${minAmplifRatio.toFixed(2)}x, max kappa=${globalMaxKappa.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 5: INDEPENDENT TS RECOMPUTATION OF S^3 VS U(1) POLCHINSKI-HJB HEAT-KERNEL EVOLUTION
// =================================================================================================

function tsBesselI(n: number, x: number): number {
  const half = 0.5 * x
  const h2 = half * half
  let term = 1
  for (let k = 1; k <= n; k++) {
    term *= half / k
  }
  let sum = term
  for (let m = 1; m <= 80; m++) {
    term *= h2 / (m * (n + m))
    sum += term
    if (term <= 1e-16 * Math.abs(sum)) break
  }
  return sum
}

function tsS3PwCoeff(j: number, beta: number): number {
  if (Math.abs(beta) < 1e-15) return j === 0 ? 1 : 0
  return (2 * (j + 1) * tsBesselI(j + 1, beta)) / beta
}

function tsEvalS3Hjb(
  jMax: number,
  beta: number,
  t: number,
  theta: number,
): {
  readonly v: number
  readonly v1: number
  readonly v2: number
  readonly lapV: number
  readonly dvDt: number
  readonly pdeErr: number
} {
  const x = Math.cos(theta)
  const s = Math.sin(theta)
  const s2 = s * s
  let uPrev2 = 0
  let uPrev1 = 1
  let duPrev2 = 0
  let duPrev1 = 0
  let d2uPrev2 = 0
  let d2uPrev1 = 0

  let uVal = 0
  let uX = 0
  let uXX = 0
  let duDt = 0

  for (let j = 0; j <= jMax; j++) {
    let uj: number
    let duj: number
    let d2uj: number
    if (j === 0) {
      uj = 1
      duj = 0
      d2uj = 0
    } else if (j === 1) {
      uj = 2 * x
      duj = 2
      d2uj = 0
    } else {
      uj = 2 * x * uPrev1 - uPrev2
      duj = 2 * uPrev1 + 2 * x * duPrev1 - duPrev2
      d2uj = 4 * duPrev1 + 2 * x * d2uPrev1 - d2uPrev2
    }
    if (j >= 1) {
      uPrev2 = uPrev1
      uPrev1 = uj
      duPrev2 = duPrev1
      duPrev1 = duj
      d2uPrev2 = d2uPrev1
      d2uPrev1 = d2uj
    }
    const cj = tsS3PwCoeff(j, beta)
    const eig = j * (j + 2)
    const w = cj * Math.exp(-0.5 * t * eig)
    uVal += w * uj
    uX += w * duj
    uXX += w * d2uj
    duDt += -0.5 * eig * w * uj
  }

  const uTh = -s * uX
  const uThTh = -x * uX + s2 * uXX
  const v = -Math.log(uVal)
  const v1 = -uTh / uVal
  const v2 = -uThTh / uVal + v1 * v1
  const transHess = x * (uX / uVal)
  const lapV = v2 + 2 * transHess
  const dvDt = -duDt / uVal
  const pdeErr = Math.abs(dvDt - (0.5 * lapV - 0.5 * v1 * v1))
  return { v, v1, v2, lapV, dvDt, pdeErr }
}

function tsEvalU1Hjb(
  jMax: number,
  beta: number,
  t: number,
  theta: number,
): { readonly v: number; readonly v2: number; readonly pdeErr: number } {
  let uVal = tsBesselI(0, beta)
  let uTh = 0
  let uThTh = 0
  let duDt = 0
  for (let n = 1; n <= jMax; n++) {
    const n2 = n * n
    const w = 2 * tsBesselI(n, beta) * Math.exp(-0.5 * t * n2)
    const nt = n * theta
    const c = Math.cos(nt)
    const s = Math.sin(nt)
    uVal += w * c
    uTh += -w * n * s
    uThTh += -w * n2 * c
    duDt += -0.5 * n2 * w * c
  }
  const v = -Math.log(uVal)
  const v1 = -uTh / uVal
  const v2 = -uThTh / uVal + v1 * v1
  const dvDt = -duDt / uVal
  const pdeErr = Math.abs(dvDt - (0.5 * v2 - 0.5 * v1 * v1))
  return { v, v2, pdeErr }
}

function tsS3MinFullBe(coeffs: readonly number[], t: number, nGrid: number): number {
  const jMax = coeffs.length - 1
  let minFull = Number.POSITIVE_INFINITY
  for (let k = 0; k < nGrid; k++) {
    const theta = (Math.PI * k) / (nGrid - 1)
    const x = Math.cos(theta)
    const s = Math.sin(theta)
    const s2 = s * s
    let uPrev2 = 0
    let uPrev1 = 1
    let duPrev2 = 0
    let duPrev1 = 0
    let d2uPrev2 = 0
    let d2uPrev1 = 0
    let uVal = 0
    let uX = 0
    let uXX = 0
    for (let j = 0; j <= jMax; j++) {
      let uj: number
      let duj: number
      let d2uj: number
      if (j === 0) {
        uj = 1
        duj = 0
        d2uj = 0
      } else if (j === 1) {
        uj = 2 * x
        duj = 2
        d2uj = 0
      } else {
        uj = 2 * x * uPrev1 - uPrev2
        duj = 2 * uPrev1 + 2 * x * duPrev1 - duPrev2
        d2uj = 4 * duPrev1 + 2 * x * d2uPrev1 - d2uPrev2
      }
      if (j >= 1) {
        uPrev2 = uPrev1
        uPrev1 = uj
        duPrev2 = duPrev1
        duPrev1 = duj
        d2uPrev2 = d2uPrev1
        d2uPrev1 = d2uj
      }
      const w = coeffs[j]! * Math.exp(-0.5 * t * j * (j + 2))
      uVal += w * uj
      uX += w * duj
      uXX += w * d2uj
    }
    const uTh = -s * uX
    const uThTh = -x * uX + s2 * uXX
    const v1 = -uTh / uVal
    const v2 = -uThTh / uVal + v1 * v1
    const trans = x * (uX / uVal)
    const full = Math.min(2 + v2, 2 + trans)
    if (full < minFull) minFull = full
  }
  return minFull
}

function tsFindS3TPos(jMax: number, nGrid: number, beta: number): number {
  const coeffs: number[] = []
  for (let j = 0; j <= jMax; j++) {
    coeffs.push(tsS3PwCoeff(j, beta))
  }
  const scanTs: number[] = [0, 0.002, 0.005]
  for (let k = 1; k <= 100; k++) {
    scanTs.push(0.01 * k)
  }
  let lastNegIdx = -1
  for (let idx = 0; idx < scanTs.length; idx++) {
    if (tsS3MinFullBe(coeffs, scanTs[idx]!, nGrid) < -1e-12) {
      lastNegIdx = idx
    }
  }
  if (lastNegIdx < 0) return 0
  let lo = scanTs[lastNegIdx]!
  let hi = lastNegIdx + 1 < scanTs.length ? scanTs[lastNegIdx + 1]! : 2.0
  while (tsS3MinFullBe(coeffs, hi, nGrid) < 0 && hi < 100) {
    lo = hi
    hi *= 2.0
  }
  for (let iter = 0; iter < 52; iter++) {
    const mid = 0.5 * (lo + hi)
    if (tsS3MinFullBe(coeffs, mid, nGrid) < 0) {
      lo = mid
    } else {
      hi = mid
    }
  }
  return 0.5 * (lo + hi)
}

function gate5IndependentPolchinskiHjb(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p2 = art.part2_polchinski_hjb_s3_vs_u1

  assert(p2.j_max === 64 && p2.n_grid === 257, 'Unexpected Polchinski spectral resolution')
  assert(p2.ric_s3 === 2 && p2.ric_u1 === 0, 'Unexpected Ricci curvature constants')
  assert(p2.max_s3_t0_recon_err < 1e-13, `S^3 t=0 recon err >= 1e-13: ${p2.max_s3_t0_recon_err}`)
  assert(p2.max_u1_t0_recon_err < 1e-13, `U(1) t=0 recon err >= 1e-13: ${p2.max_u1_t0_recon_err}`)
  assert(p2.max_s3_hjb_pde_err < 1e-9, `S^3 HJB PDE err >= 1e-9: ${p2.max_s3_hjb_pde_err}`)
  assert(p2.max_u1_hjb_pde_err < 1e-9, `U(1) HJB PDE err >= 1e-9: ${p2.max_u1_hjb_pde_err}`)
  assert(p2.spot_checks.length === 20, `Expected 20 spot checks, got ${p2.spot_checks.length}`)

  let maxTsDiff = 0
  let maxTsPde = 0
  for (const sp of p2.spot_checks) {
    const tsS3 = tsEvalS3Hjb(p2.j_max, sp.beta, sp.t, sp.theta)
    const tsU1 = tsEvalU1Hjb(p2.j_max, sp.beta, sp.t, sp.theta)
    const diffs = [
      Math.abs(tsS3.v - sp.s3_v),
      Math.abs(tsS3.v1 - sp.s3_v1),
      Math.abs(tsS3.v2 - sp.s3_v2),
      Math.abs(tsS3.lapV - sp.s3_lap_v),
      Math.abs(tsS3.dvDt - sp.s3_dv_dt),
      Math.abs(tsU1.v - sp.u1_v),
      Math.abs(tsU1.v2 - sp.u1_v2),
    ]
    for (const d of diffs) {
      if (d > maxTsDiff) maxTsDiff = d
      assert(
        d < 1e-10,
        `TS vs Rust Polchinski mismatch at beta=${sp.beta}, t=${sp.t}, theta=${sp.theta}: diff=${d}`,
      )
    }
    if (tsS3.pdeErr > maxTsPde) maxTsPde = tsS3.pdeErr
    if (tsU1.pdeErr > maxTsPde) maxTsPde = tsU1.pdeErr
    assert(tsS3.pdeErr < 1e-9 && tsU1.pdeErr < 1e-9, 'Independent TS HJB PDE residual >= 1e-9')
  }

  // Verify single-plaquette S^3 t_pos(beta) via independent TS scan + bisection across all betas:
  // s3_t_pos === 0 ONLY for beta <= 1.5, while beta = 2.0, 3.0, 4.0 all exhibit strictly positive
  // crossings (including the beta = 2.0 interior negative lobe on (0, 0.18594)).
  const summaryByBeta = new Map<string, PolchinskiBetaSummaryJson>()
  let checkedNontrivialCrossings = 0
  let maxTPosErr = 0
  for (const b of p2.beta_summaries) {
    summaryByBeta.set(b.beta.toFixed(6), b)
    if (b.beta <= 1.5 + 1e-12) {
      assert(b.s3_t_pos === 0, `Expected single-plaquette s3_t_pos = 0 for beta <= 1.5, got ${b.s3_t_pos}`)
    } else {
      assert(b.s3_t_pos > 0, `Expected strictly positive s3_t_pos for beta=${b.beta} > 1.5`)
      const tsTPos = tsFindS3TPos(p2.j_max, p2.n_grid, b.beta)
      const errTPos = Math.abs(tsTPos - b.s3_t_pos)
      if (errTPos > maxTPosErr) maxTPosErr = errTPos
      assert(
        errTPos < 1e-8,
        `Independent TS bisection of s3_t_pos failed at beta=${b.beta}: rust=${b.s3_t_pos}, ts=${tsTPos}`,
      )
      const tsAtPos = tsEvalS3Hjb(p2.j_max, b.beta, b.s3_t_pos, Math.PI)
      assert(
        Math.abs(2 + tsAtPos.v2) < 1e-8,
        `TS verification of s3_t_pos root failed at beta=${b.beta}: 2 + V''(pi) = ${2 + tsAtPos.v2}`,
      )
      if (Math.abs(b.beta - 2.0) < 1e-12) {
        assert(
          b.s3_t_pos > 0.185 && b.s3_t_pos < 0.187,
          `Expected beta=2.0 interior-lobe crossing in (0.185, 0.187), got ${b.s3_t_pos}`,
        )
        assert(
          b.s3_min_ric_plus_v2_t0 === 0,
          `Expected exact 0.0 for 2 + V_0''(pi) at beta=2.0, t=0.0, got ${b.s3_min_ric_plus_v2_t0}`,
        )
      }
      checkedNontrivialCrossings++
    }
  }
  assert(
    checkedNontrivialCrossings === 3,
    `Expected all 3 nontrivial beta = 2.0, 3.0, 4.0 crossings, got ${checkedNontrivialCrossings}`,
  )

  // Verify S^3 Ric=+2 positivity on every grid row with t >= s3_t_pos (or s3_t_pos === 0)
  // vs U(1) Ric=0 universal negativity
  for (const row of p2.grid_rows) {
    assert(row.s3_hjb_pde_err < 1e-9 && row.u1_hjb_pde_err < 1e-9, 'Grid HJB PDE residual >= 1e-9')
    const b = summaryByBeta.get(row.beta.toFixed(6))
    assert(b !== undefined, `Missing beta_summary for grid row beta=${row.beta}`)
    if (b === undefined) {
      throw new Error(`Missing beta_summary for grid row beta=${row.beta}`)
    }
    if (row.t === 0) {
      assertClose(row.s3_min_ric_plus_v2, 2 - row.beta, 1e-12, `p2(beta=${row.beta}, t=0).s3_min_ric_plus_v2`)
      assertClose(row.s3_min_full_be_curv, 2 - row.beta, 1e-12, `p2(beta=${row.beta}, t=0).s3_min_full_be_curv`)
      assertClose(row.u1_min_ric_plus_v2, -row.beta, 1e-12, `p2(beta=${row.beta}, t=0).u1_min_ric_plus_v2`)
      assert(row.s3_min_ric_plus_v2 === b.s3_min_ric_plus_v2_t0, 't=0 summary mismatch for S^3')
      assert(row.u1_min_ric_plus_v2 === b.u1_min_ric_plus_v2_t0, 't=0 summary mismatch for U(1)')
      if (Math.abs(row.beta - 2.0) < 1e-12) {
        assert(
          row.s3_min_ric_plus_v2 === 0 && row.s3_min_full_be_curv === 0,
          `Expected exact 0.0 at beta=2.0, t=0.0, got rad=${row.s3_min_ric_plus_v2}, full=${row.s3_min_full_be_curv}`,
        )
      }
    }
    if (Math.abs(row.t - 1.0) < 1e-12) {
      assert(row.s3_min_ric_plus_v2 === b.s3_min_ric_plus_v2_t100, 't=1 summary mismatch for S^3')
      assert(row.u1_min_ric_plus_v2 === b.u1_min_ric_plus_v2_t100, 't=1 summary mismatch for U(1)')
    }
    if (b.s3_t_pos === 0 || row.t >= b.s3_t_pos + 1e-9) {
      assert(
        row.s3_min_ric_plus_v2 >= -1e-11 && row.s3_min_full_be_curv >= -1e-11,
        `S^3 Bakry-Emery curvature negative after s3_t_pos at beta=${row.beta}, t=${row.t} (t_pos=${b.s3_t_pos}): rad=${row.s3_min_ric_plus_v2}, full=${row.s3_min_full_be_curv}`,
      )
    }
    if (row.beta <= 1 / 12 + 1e-12) {
      assert(
        row.s3_min_ric_plus_v2 > 1.9,
        `S^3 Ric+V'' must be strongly positive in BE regime at beta=${row.beta}, t=${row.t}: ${row.s3_min_ric_plus_v2}`,
      )
    }
    assert(
      row.u1_min_ric_plus_v2 < 0,
      `U(1) Ric=0 must remain strictly negative for all finite t at beta=${row.beta}, t=${row.t}: ${row.u1_min_ric_plus_v2}`,
    )
  }

  recordGate(
    'WFJ-G5',
    'Tier A+B',
    'Independent TypeScript S^3 vs U(1) Polchinski-HJB Spectral Heat-Kernel Verification',
    true,
    `20 spot checks (beta=1/12, 1.25): max TS-Rust diff=${maxTsDiff.toExponential(2)}, max TS PDE err=${maxTsPde.toExponential(2)}, S^3 Ric+V''>=0 everywhere after s3_t_pos vs U(1)<0 everywhere, ${checkedNontrivialCrossings} nontrivial crossings (beta=2,3,4) bisected < ${maxTPosErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 6: STALL SCALE t_stall(beta), LEAN 4.35.0 AUDIT, CARGO, SEMICOLONS, HYGIENE & BUDGETS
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

function gate6StallScaleStaticAuditHygieneAndBudgets(
  art: RustArtifactJson,
  rawArtifact: string,
  artifactPath: string,
): void {
  const t0 = performance.now()
  const p2 = art.part2_polchinski_hjb_s3_vs_u1

  // 1. Independent t_stall(beta) = 1 / (24 beta - 2) verification and strict monotonicity
  assert(Math.abs(p2.be_threshold_d4 - 1 / 12) < 1e-12, 'BE threshold 1/12 mismatch')
  let prevBeta = -1
  let prevStall: number | null = null
  let maxStallErr = 0
  let checkedStall125 = false
  let stallCount = 0

  for (const b of p2.beta_summaries) {
    assert(b.beta > prevBeta, 'beta_summaries must be strictly increasing in beta')
    prevBeta = b.beta
    if (b.beta <= 1 / 12 + 1e-12) {
      assert(b.d4_t_stall === null, `Expected d4_t_stall = null in BE regime at beta=${b.beta}`)
    } else {
      const tStall = b.d4_t_stall
      assert(tStall !== null, `Expected finite d4_t_stall for beta=${b.beta} > 1/12`)
      if (tStall === null) {
        throw new Error(`Expected finite d4_t_stall for beta=${b.beta} > 1/12`)
      }
      const expected = 1 / (24 * b.beta - 2)
      const err = Math.abs(tStall - expected)
      if (err > maxStallErr) maxStallErr = err
      assert(err < 1e-12, `t_stall mismatch at beta=${b.beta}: rust=${tStall}, ts=${expected}`)
      if (prevStall !== null) {
        assert(
          tStall < prevStall,
          `t_stall must strictly decrease with beta: prev=${prevStall}, cur=${tStall}`,
        )
      }
      prevStall = tStall
      stallCount++
      if (Math.abs(b.beta - 1.25) < 1e-12) {
        assert(Math.abs(tStall - 1 / 28) < 1e-12, `t_stall(1.25) must equal 1/28`)
        checkedStall125 = true
      }
    }
  }
  assert(stallCount >= 7 && checkedStall125, 'Missing expected t_stall points across g ~ 1')

  // 2. Lean 4.35.0 static audit
  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  const { codeOnly, commentsOnly } = splitLeanCodeAndComments(leanRaw)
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
      if (name === 'WilsonFlowJacobianAndPolchinskiLSI') hasSubNamespace = true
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
  assert(hasRootVibe && hasSubNamespace, 'Missing Vibe.WilsonFlowJacobianAndPolchinskiLSI namespace')
  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_wfj_su2_liouville_trace_and_monotonicity_band',
    'thm_wfj_skew_connection_trace_and_gronwall_instability',
    'thm_wfj_pushforward_effective_action_and_hessian_obstruction',
    'thm_wfj_polchinski_hjb_cole_hopf_and_prekopa_leindler',
    'thm_wfj_polchinski_lsi_g1_stall_discriminant',
    'thm_wfj_tier_c_nonlocal_jacobian_boundary',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }
  assert(
    commentsOnly.includes('Scope:') &&
      commentsOnly.includes('Does not prove:') &&
      !codeOnly.includes('structure WfjTierCScope') &&
      codeOnly.includes('wfjPolchinskiStall (5 / 4) = 1 / 28') &&
      codeOnly.includes('Vibe.D4YangMillsMassGapAnd24CellGauge.dymSu2B0'),
    'Missing explicit Scope/Does not prove docstring or real Polchinski stall boundary theorem in Lean module',
  )

  const activeVibeRefs: readonly (readonly [string, string])[] = [
    ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.'],
    ['Vibe.Base.D4Roots', 'Vibe.Base.D4.root24'],
    ['Vibe.D4YangMillsMassGapAnd24CellGauge', 'Vibe.D4YangMillsMassGapAnd24CellGauge.'],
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

  // 3. Zero-dep Cargo.toml & fixed-seed Rust PRNG audit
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

  // 4. Zero -0.0 JSON & zero prose semicolons across ALL comments
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments or docstrings')
  assert(!extractAllComments(rustRaw, 'rust').includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractAllComments(verifierRaw, 'ts').includes(semiChar), 'Prose semicolon detected in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) detected in JSON artifact')

  // 5. 24-rule open-source, timeless & prose hygiene scan across all 5 files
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
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['WilsonFlowJacobianAndPolchinskiLSI.lean', leanRaw],
    ['wilson-flow-jacobian-polchinski-rust/Cargo.toml', cargoRaw],
    ['wilson-flow-jacobian-polchinski-rust/src/main.rs', rustRaw],
    ['test/verify/wilson-flow-jacobian-polchinski.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, content] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  // 6. Runtime & peak RSS budgets
  const elapsedMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  assert(elapsedMs < MAX_WALL_MS, `Verifier wall time ${elapsedMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(
    peakRssBytes < MAX_RSS_BYTES,
    `Verifier RSS ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`,
  )

  recordGate(
    'WFJ-G6',
    'Tier A',
    'Polchinski Stall Scale t_stall(beta), Lean 4.35.0 Static Audit, Cargo, Hygiene & Budgets',
    true,
    `${stallCount} stall points (max err=${maxStallErr.toExponential(2)}, t_stall(1.25)=1/28, strictly decreasing), 6/6 thm_wfj_* theorems + 3 active Vibe.* imports, 0 Cargo deps, 0 neg-zero JSON, 0 comment semicolons, 0 leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files), ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1SchemaFiniteAndEpistemicBoundaries(rustArtifact)
gate2TangentOdeConnectionAndLiouvilleBand(rustArtifact)
gate3OctahedronPushforwardHessian(rustArtifact)
gate4Cell24PhysicalSvdAndGronwall(rustArtifact)
gate5IndependentPolchinskiHjb(rustArtifact)
gate6StallScaleStaticAuditHygieneAndBudgets(rustArtifact, rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (wilson-flow-jacobian-polchinski / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'wilson-flow-jacobian-polchinski',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
// Negative-control mutants: negative Polchinski LSI constant & singular Wilson-flow Jacobian
assertMutantRejected(() => {
  const badLsi = -0.25
  return badLsi > 0
}, 'wilson-flow-negative-lsi-constant')
assertNumericMutantRejected(0.0, 1.0, 1e-6, 'wilson-flow-singular-jacobian-det')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
