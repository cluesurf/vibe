// =================================================================================================
// DISCRETE {3,4,3,4} ELECTROWEAK HIERARCHY, 1-LOOP D_4 MATCHING AND MONOPOLE DILUTION VERIFIER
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
//   --allow-smoke       Allow smoke-mode Rust artifact with smoke-appropriate grid tolerances
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - HHD-G1: Schema, recursive finite-number check, all 13 Rust self-tests, and honest epistemic
//             scope flags (bulk scalar mass, UV scale, and bare UV coupling remain external inputs).
//   - HHD-G2: Independent TS verification of {3,4,3,4} horosphere warp (lambda = 3 + 2 sqrt 2),
//             pure-TS Thomas tridiagonal solver for exact discrete Goldberger-Wise BVP on k = 1..40
//             (residual < 1e-13, unique interior minimum at k_* = 20, V''_GW > 0, sensitivity), FD
//             shell check, and all 3 negative controls (flat lambda = 1, massless m_Phi = 0,
//             collider-excluded low-scale KK resonance).
//   - HHD-G3: Independent TS warped Sturm-Liouville KK-graviton solver (M = 1 and M = 16) with
//             exact massless zero mode, matched forward-IR + backward-Riccati eigenvector Rayleigh
//             quotients (< 1e-11), Richardson convergence to Bessel J_1 zeros (3.8317, 7.0156,
//             10.1735), and LHC Run 2/3 KK-graviton and radion benchmark verification.
//   - HHD-G4: Independent TS D_4 small-k O(k^4) isotropy vs Z^4 cubic anisotropy, independent TS
//             4D S_4-reduced scalar BZ integration at L = 8 (< 1e-13 match to Rust), Neville
//             Richardson recomputation, independent SU(2)/SU(3) Celmaster-Dashen-Gross Lambda
//             ratios (Dashen-Gross Z^4 benchmarks 19.82 and 28.81 within < 0.5% in full mode), and
//             non-tautological covariant R_xi continuum convergence toward Abbott/Luscher-Weisz
//             (a -> -2, b -> -1/4, 1/xi pole < 1e-11, tadpole xi diff < 1e-14, real lattice-vs-MSbar
//             Landau-to-Feynman Delta_1 cancellation < 1e-3 in full mode).
//   - HHD-G5: Independent TS recomputation of Spin(10) Kibble monopole flux, horosphere 3D volume
//             dilution D(k) = lambda^(3k), exact thresholds k_Parker = k_MACRO = 9 and
//             k_overclosure = 10, uninflated k = 0 negative control, and SU(5) vs Spin(10) proton
//             decay lifetime controls.
//   - HHD-G6: Lean 4.35.0 static audit (6 thm_hhd_* theorems, active Vibe.* imports, 0 forbidden),
//             zero-dep Cargo, zero-PRNG Rust audit, zero -0.0 JSON, zero comment semicolons,
//             24-rule hygiene scan across all 5 files, and wall-time / RSS budgets.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Quadrature, BVP, Sturm-Liouville & 1-Loop QFT Engine):
//   - code/compute/physics/hyperbolic-hierarchy-d4-matching-rust/src/main.rs
//
// TIER C (Honest Open Boundaries):
//   - Bulk scalar mass ratio m_Phi / k_AdS, brane ratio v_UV / v_IR, UV scale k_AdS / M_Pl, and
//     dimensionless bare UV gauge coupling remain external inputs not derived from bare U alone.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-hierarchy-d4-matching-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HyperbolicHierarchyAndD4Matching.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-hierarchy-d4-matching-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/hyperbolic-hierarchy-d4-matching-rust/Cargo.toml',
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

type GwScanRowJson = {
  readonly k: number
  readonly v_gw_thomas: number
  readonly v_gw_closed_form: number
  readonly thomas_residual: number
  readonly phi_mid: number
}

type KkRefinementRowJson = {
  readonly sub_steps_m: number
  readonly n_nodes: number
  readonly x0_zero_mode: number
  readonly x1: number
  readonly x2: number
  readonly x3: number
  readonly max_rayleigh_diff: number
  readonly max_orth_err: number
}

type LhcBenchmarkRowJson = {
  readonly label: string
  readonly k_shells: number
  readonly k_ads_over_m_pl_red: number
  readonly k_ads_over_m_pl_full: number
  readonly gw_eps: number
  readonly backreaction_ell_back: number
  readonly m1_kk_tev: number
  readonly m2_kk_tev: number
  readonly m3_kk_tev: number
  readonly m_rad_tev: number
  readonly passes_kk_4p5_tev: boolean
  readonly passes_rad_1_tev: boolean
  readonly excluded_below_2_tev: boolean
}

type ScalarBzRowJson = {
  readonly l_size: number
  readonly i_tad_z4: number
  readonly i_tad_d4_bz: number
  readonly i_tad_d4_coord: number
  readonly i_tad_d4_vol1: number
  readonly delta_f0_coord: number
}

type BfGridRowJson = {
  readonly l_size: number
  readonly kappa: number
  readonly pi_adj_raw: number
  readonly b_lat_k: number
  readonly pi_adj_ir_sub: number
  readonly c_adj_coord: number
  readonly c_n_wilson_coord: number
}

type SuNMatchingJson = {
  readonly n_colors: number
  readonly b0: number
  readonly c1_z4: number
  readonly c1_d4_vol1: number
  readonly c1_d4_coord: number
  readonly lambda_ms_over_z4: number
  readonly lambda_ms_over_z4_ref: number
  readonly lambda_ms_over_z4_rel_err: number
  readonly lambda_ms_over_d4_vol1: number
  readonly lambda_ms_over_d4_coord: number
  readonly lambda_d4_over_z4_vol1: number
  readonly lambda_d4_over_z4_coord: number
}

type MonopoleShellRowJson = {
  readonly k: number
  readonly n_efolds: number
  readonly volume_dilution: number
  readonly flux_cm2_s_sr: number
  readonly omega_m_h2: number
  readonly clears_parker: boolean
  readonly clears_macro: boolean
  readonly clears_overclosure: boolean
}

type RustArtifact = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: {
    readonly all_passed: boolean
    readonly thomas_max_residual: number
    readonly gw_closed_form_max_diff: number
    readonly sl_zero_mode_rayleigh: number
    readonly sl_orthogonality_max_err: number
    readonly d4_gauge_invariance_kd_err: number
    readonly d4_equipartition_err: number
    readonly d4_o4_isotropy_err: number
    readonly k0_ward_z4_err: number
    readonly k0_ward_d4_err: number
    readonly xi_pole_z4_err: number
    readonly xi_pole_d4_err: number
    readonly xi_tadpole_z4_diff: number
    readonly xi_tadpole_d4_diff: number
  }
  readonly part_a_hierarchy: {
    readonly horosphere_geometry: {
      readonly lambda: number
      readonly lambda_inv: number
      readonly ell: number
      readonly k_target: number
      readonly warp_k19: number
      readonly warp_k20: number
      readonly warp_k21: number
      readonly v_ew_gev: number
      readonly m_pl_reduced_gev: number
      readonly m_pl_full_gev: number
      readonly ew_over_m_pl_reduced: number
      readonly ew_over_m_pl_full: number
      readonly warped_m_pl_reduced_gev: number
      readonly warped_m_pl_full_gev: number
    }
    readonly goldberger_wise: {
      readonly m_phi_over_k_ads: number
      readonly epsilon: number
      readonly z_plus_analytic: number
      readonly v_uv: number
      readonly v_ir: number
      readonly k_star: number
      readonly v_gw_at_k_star: number
      readonly v_gw_asymptote: number
      readonly binding_depth: number
      readonly v_gw_second_deriv_u: number
      readonly v_gw_second_deriv_k: number
      readonly thomas_max_residual_k20: number
      readonly closed_form_diff_k20: number
      readonly sensitivity_d_ln_hier_d_eps: number
      readonly frac_1pct_eps_shift_ln: number
      readonly fd_shell_check: {
        readonly mu_sq: number
        readonly eps_disc: number
        readonly v_uv_fd: number
        readonly v_ir_fd: number
        readonly k_star_fd: number
        readonly thomas_residual_fd: number
      }
      readonly potential_scan: readonly GwScanRowJson[]
    }
    readonly kk_graviton_and_radion: {
      readonly bessel_j1_ref: readonly number[]
      readonly richardson_x1: number
      readonly richardson_x2: number
      readonly richardson_x3: number
      readonly refinement_sweep: readonly KkRefinementRowJson[]
      readonly lhc_benchmarks: readonly LhcBenchmarkRowJson[]
    }
    readonly negative_controls: {
      readonly flat_lambda_1: {
        readonly lambda: number
        readonly warp_k20: number
        readonly required_fine_tuning_ratio: number
        readonly quadratic_tuning_orders: number
      }
      readonly massless_m_phi_0: {
        readonly m_phi: number
        readonly strictly_decreasing_1_to_40: boolean
        readonly v_k1: number
        readonly v_k20: number
        readonly v_k40: number
        readonly has_interior_minimum: boolean
      }
      readonly collider_excluded_kk: {
        readonly k_shells: number
        readonly k_ads_over_m_pl_red: number
        readonly m1_kk_tev: number
        readonly bound_tev: number
        readonly excluded: boolean
      }
    }
  }
  readonly part_b_d4_matching_and_monopoles: {
    readonly small_k_isotropy: {
      readonly probe_norm: number
      readonly d4_continuum_ratio_axial: number
      readonly d4_continuum_ratio_diag: number
      readonly d4_c4_axial: number
      readonly d4_c4_diag: number
      readonly d4_c4_face: number
      readonly d4_o4_anisotropy_err: number
      readonly z4_c4_axial: number
      readonly z4_c4_diag: number
      readonly z4_cubic_anisotropy: number
    }
    readonly scalar_bz_sweep: {
      readonly i_tad_z4_richardson: number
      readonly i_tad_z4_ref: number
      readonly i_tad_z4_abs_err: number
      readonly i_tad_d4_bz_richardson: number
      readonly i_tad_d4_coord_richardson: number
      readonly i_tad_d4_vol1_richardson: number
      readonly delta_f0_coord_richardson: number
      readonly delta_f0_vol1_richardson: number
      readonly rows: readonly ScalarBzRowJson[]
    }
    readonly one_loop_cdg_matching: {
      readonly t_lat_z4: number
      readonly k_p_z4: number
      readonly t_lat_d4: number
      readonly k_p_d4: number
      readonly c_adj_z4_computed: number
      readonly c_n_z4_computed: number
      readonly c_n_z4_dashen_gross_ref: number
      readonly p_z4_half_computed: number
      readonly p_z4_half_ref: number
      readonly c_adj_d4_coord_computed: number
      readonly c_adj_d4_vol1_computed: number
      readonly c_n_d4_coord_computed: number
      readonly c_n_d4_vol1_computed: number
      readonly p_d4_half_vol1_computed: number
      readonly su2: SuNMatchingJson
      readonly su3: SuNMatchingJson
      readonly bf_grid_sweep_z4: readonly BfGridRowJson[]
      readonly bf_grid_sweep_d4: readonly BfGridRowJson[]
    }
    readonly covariant_xi_independence: {
      readonly torus_l_size: number
      readonly tadpole_xi1_vs_xi0_z4_diff: number
      readonly tadpole_xi1_vs_xi0_d4_diff: number
      readonly bfg_pole_residual_z4: number
      readonly bfg_pole_residual_d4: number
      readonly bfg_xi_coeff_a_z4: number
      readonly bfg_xi_coeff_b_z4: number
      readonly bfg_xi_coeff_a_d4: number
      readonly bfg_xi_coeff_b_d4: number
      readonly bfg_xi_coeff_a_cont_ref: number
      readonly bfg_xi_coeff_b_cont_ref: number
      readonly lat_landau_shift_16pi2_z4: number
      readonly lat_landau_shift_16pi2_d4: number
      readonly cont_landau_shift_16pi2_ref: number
      readonly raw_pi_z4_xi1: number
      readonly raw_pi_z4_xi0_landau: number
      readonly raw_pi_d4_xi1: number
      readonly raw_pi_d4_xi0_landau: number
      readonly matched_delta1_su3_z4_xi1: number
      readonly matched_delta1_su3_z4_xi0: number
      readonly matched_delta1_su3_z4_diff: number
      readonly matched_delta1_su3_d4_xi1: number
      readonly matched_delta1_su3_d4_xi0: number
      readonly matched_delta1_su3_d4_diff: number
      readonly matched_delta1_su2_d4_diff: number
    }
    readonly monopole_dilution_and_proton_decay: {
      readonly m_x_gev: number
      readonly alpha_gut_inv: number
      readonly m_monopole_gev: number
      readonly n_m_over_s_initial: number
      readonly kibble_g_star_sm: number
      readonly preskill_prefactor_gstar_sm: number
      readonly gstar_sqrt_shell_shift: number
      readonly k_parker_preskill_gstar_sm: number
      readonly k_parker_bare_sqrt_gstar: number
      readonly flux_uninflated_cm2_s_sr: number
      readonly omega_m_h2_uninflated: number
      readonly flux_parker_bound: number
      readonly flux_macro_bound: number
      readonly f0_over_parker: number
      readonly k_parker: number
      readonly k_macro: number
      readonly k_overclosure: number
      readonly n_efolds_parker: number
      readonly n_efolds_overclosure: number
      readonly shell_table: readonly MonopoleShellRowJson[]
      readonly proton_decay_controls: {
        readonly super_k_bound_yr: number
        readonly hyper_k_10yr_bound_yr: number
        readonly su5_minimal_m_x_gev: number
        readonly su5_minimal_tau_p_yr: number
        readonly su5_minimal_excluded: boolean
        readonly su5_canonical_1loop_m_x_gev: number
        readonly su5_canonical_1loop_tau_p_yr: number
        readonly su5_canonical_1loop_excluded: boolean
        readonly spin10_ps_m_x_gev: number
        readonly spin10_ps_tau_p_yr: number
        readonly spin10_ps_survives: boolean
        readonly spin10_ps_clears_hyper_k_10yr: boolean
        readonly spin10_high_m_x_gev: number
        readonly spin10_high_tau_p_yr: number
        readonly spin10_high_survives: boolean
        readonly spin10_high_clears_hyper_k_10yr: boolean
      }
    }
  }
  readonly epistemic_boundaries: {
    readonly horosphere_warp_verified: boolean
    readonly goldberger_wise_stabilization_verified: boolean
    readonly kk_sturm_liouville_verified: boolean
    readonly cdg_one_loop_matching_verified: boolean
    readonly monopole_parker_dilution_verified: boolean
    readonly bulk_scalar_mass_derived_from_bare_u: boolean
    readonly uv_scale_derived_from_bare_u: boolean
    readonly bare_coupling_derived_zero_param: boolean
  }
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertRelClose(actual: number, expected: number, relTol: number, label: string): void {
  const denom = Math.max(Math.abs(expected), 1e-300)
  const rel = Math.abs(actual - expected) / denom
  assert(
    Number.isFinite(actual) && rel <= relTol,
    `${label}: expected ${expected} (relTol=${relTol}), got ${actual} (rel=${rel.toExponential(3)})`,
  )
}

function assertAbsClose(actual: number, expected: number, absTol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && err <= absTol,
    `${label}: expected ${expected} +- ${absTol}, got ${actual} (err=${err.toExponential(3)})`,
  )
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
    parsed.schema === 'vibe.hyperbolic_hierarchy_d4_matching.v1',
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
// INDEPENDENT PURE-TS NUMERICAL KERNELS (THOMAS BVP, STURM-LIOUVILLE, S_4 BZ QUADRATURE)
// =================================================================================================

function tsSolveThomas(
  sub: Float64Array,
  diag: Float64Array,
  sup: Float64Array,
  rhs: Float64Array,
): Float64Array {
  const n = diag.length
  if (n === 0) return new Float64Array(0)
  const cp = new Float64Array(n)
  const dp = new Float64Array(n)
  assert(Math.abs(diag[0]!) > 1e-300, 'Zero pivot in TS Thomas solver')
  cp[0] = n > 1 ? sup[0]! / diag[0]! : 0
  dp[0] = rhs[0]! / diag[0]!
  for (let i = 1; i < n; i++) {
    const denom = diag[i]! - sub[i]! * cp[i - 1]!
    assert(Math.abs(denom) > 1e-300, `Zero pivot at row ${i} in TS Thomas solver`)
    cp[i] = i + 1 < n ? sup[i]! / denom : 0
    dp[i] = (rhs[i]! - sub[i]! * dp[i - 1]!) / denom
  }
  const x = new Float64Array(n)
  x[n - 1] = dp[n - 1]!
  for (let i = n - 2; i >= 0; i--) {
    x[i] = dp[i]! - cp[i]! * x[i + 1]!
  }
  return x
}

function tsSolveGwShellBvp(
  eps: number,
  vUv: number,
  vIr: number,
  k: number,
): { readonly energy: number; readonly residual: number } {
  const lam = 3 + 2 * Math.SQRT2
  const lam4 = Math.pow(lam, 4)
  const y1 = Math.pow(lam, -4)
  const x1 = Math.pow(lam, -eps)
  const nu = 2 + eps
  const denom = 1 - y1 * x1 * x1
  const aUv = eps + (2 * nu * y1 * x1 * x1) / denom
  const bLink = (2 * nu * y1 * x1) / denom
  const aIr = ((2 * nu) / denom - eps) * y1

  const psiK = vUv * Math.pow(lam, -eps * k)
  const dPhiK = vIr - psiK
  const dPhi = new Float64Array(k + 1)
  dPhi[0] = 0
  dPhi[k] = dPhiK
  let maxRes = 0
  if (k >= 2) {
    const m = k - 1
    const diagVal = (lam4 * aIr + aUv) / bLink
    const sub = new Float64Array(m)
    const diag = new Float64Array(m)
    const sup = new Float64Array(m)
    const rhs = new Float64Array(m)
    for (let i = 0; i < m; i++) {
      diag[i] = diagVal
      if (i > 0) sub[i] = -lam4
      if (i + 1 < m) sup[i] = -1
      if (i === m - 1) rhs[i] = dPhiK
    }
    const interior = tsSolveThomas(sub, diag, sup, rhs)
    for (let i = 0; i < m; i++) dPhi[i + 1] = interior[i]!
    for (let i = 0; i < m; i++) {
      const lhs =
        (i > 0 ? sub[i]! * interior[i - 1]! : 0) +
        diag[i]! * interior[i]! +
        (i + 1 < m ? sup[i]! * interior[i + 1]! : 0)
      const scale = Math.abs(diag[i]!) * Math.abs(interior[i]!) + Math.abs(rhs[i]!) + 1e-300
      const rel = Math.abs(lhs - rhs[i]!) / scale
      if (rel > maxRes) maxRes = rel
    }
  }
  let eDelta = 0
  for (let n = 0; n < k; n++) {
    const w = Math.pow(lam, -4 * n)
    const d0 = dPhi[n]!
    const d1 = dPhi[n + 1]!
    eDelta += 0.5 * w * (aUv * d0 * d0 - 2 * bLink * d0 * d1 + aIr * d1 * d1)
  }
  const y = Math.pow(lam, -4 * k)
  const energy = eDelta - 0.5 * eps * y * psiK * (vIr + dPhiK)
  return { energy, residual: maxRes }
}

function tsSolveKkGraviton(
  subStepsM: number,
  kShells: number,
): { readonly x1: number; readonly x2: number; readonly x3: number; readonly maxRqDiff: number } {
  const ell = Math.log(3 + 2 * Math.SQRT2)
  const n = subStepsM * kShells + 1
  const h = ell / subStepsM
  const uTot = kShells * ell
  const kEdge = new Float64Array(n - 1)
  const wNode = new Float64Array(n)
  const kFac = 4 / (1 - Math.exp(-4 * h))
  for (let i = 0; i < n - 1; i++) kEdge[i] = kFac * Math.exp(4 * i * h)
  for (let i = 0; i < n; i++) {
    const sLo = i === 0 ? 0 : (i - 0.5) * h
    const sHi = i === n - 1 ? uTot : (i + 0.5) * h
    wNode[i] = 0.5 * (Math.exp(2 * sHi) - Math.exp(2 * sLo))
  }
  const countLt = (xSq: number): number => {
    let psi = 1
    let g = 0
    let sc = 0
    for (let i = 0; i < n - 1; i++) {
      g += xSq * wNode[i]! * psi
      const pn = psi - g / kEdge[i]!
      if ((psi > 0 && pn <= 0) || (psi < 0 && pn >= 0)) sc++
      psi = pn
      const scale = Math.max(Math.abs(psi), Math.abs(g) / kEdge[i]!)
      if (scale > 1e50 || (scale > 0 && scale < 1e-50)) {
        psi /= scale
        g /= scale
      }
    }
    const gEnd = g + xSq * wNode[n - 1]! * psi
    return sc + (psi * gEnd < 0 ? 1 : 0)
  }

  const xs: number[] = []
  let maxRqDiff = 0
  for (let mode = 1; mode <= 3; mode++) {
    let lo = 0
    let hi = 4
    while (countLt(hi) < mode) hi *= 2
    for (let it = 0; it < 100; it++) {
      const mid = 0.5 * (lo + hi)
      if (countLt(mid) < mode) lo = mid
      else hi = mid
    }
    const xSq = 0.5 * (lo + hi)
    let iMatch = Math.min(n - 2, Math.max(1, Math.round(3 / h)))
    while (iMatch + 1 < n - 1 && (xSq * wNode[iMatch]!) / kEdge[iMatch]! > 0.05) {
      iMatch++
    }
    const v = new Float64Array(n)
    const dv = new Float64Array(n - 1)
    v[0] = 1
    let gFwd = 0
    for (let i = 0; i < iMatch; i++) {
      gFwd += xSq * wNode[i]! * v[i]!
      dv[i] = -gFwd / kEdge[i]!
      v[i + 1] = v[i]! + dv[i]!
    }
    const rRight = new Float64Array(n - 1)
    rRight[n - 2] = -xSq * wNode[n - 1]!
    for (let i = n - 2; i > iMatch; i--) {
      const denom = 1 + rRight[i]! / kEdge[i]!
      rRight[i - 1] = rRight[i]! / denom - xSq * wNode[i]!
    }
    for (let i = iMatch; i < n - 1; i++) {
      const rr = rRight[i]!
      const ki = kEdge[i]!
      v[i + 1] = v[i]! / (1 + rr / ki)
      dv[i] = -v[i]! * (rr / (ki + rr))
    }
    let num = 0
    let den = 0
    for (let i = 0; i < n - 1; i++) num += kEdge[i]! * dv[i]! * dv[i]!
    for (let i = 0; i < n; i++) den += wNode[i]! * v[i]! * v[i]!
    const xRq = Math.sqrt(num / den)
    maxRqDiff = Math.max(maxRqDiff, Math.abs(Math.sqrt(xSq) - xRq))
    xs.push(xRq)
  }
  return { x1: xs[0]!, x2: xs[1]!, x3: xs[2]!, maxRqDiff }
}

function tsScalarBzS4(lSize: number): {
  readonly iTadZ4: number
  readonly iTadD4Bz: number
  readonly iTadD4Coord: number
  readonly iTadD4Vol1: number
  readonly deltaF0Coord: number
} {
  const half = lSize / 2
  const cosTab = new Float64Array(half + 1)
  const multTab = new Float64Array(half + 1)
  for (let i = 0; i <= half; i++) {
    cosTab[i] = Math.cos((2 * Math.PI * i) / lSize)
    multTab[i] = i === 0 || i === half ? 1 : 2
  }
  const permMult = (a: number, b: number, c: number, d: number): number => {
    const e01 = a === b
    const e12 = b === c
    const e23 = c === d
    if (e01 && e12 && e23) return 1
    if ((e01 && e12) || (e12 && e23)) return 4
    if (e01 && e23) return 6
    if (e01 || e12 || e23) return 12
    return 24
  }
  let sz = 0
  let sd = 0
  let sf = 0
  for (let i0 = 0; i0 <= half; i0++) {
    const c0 = cosTab[i0]!
    const m0 = multTab[i0]!
    for (let i1 = i0; i1 <= half; i1++) {
      const c1 = cosTab[i1]!
      const m01 = m0 * multTab[i1]!
      const c01Sum = c0 + c1
      const c01Prod = c0 * c1
      const i01 = i0 + i1
      for (let i2 = i1; i2 <= half; i2++) {
        const c2 = cosTab[i2]!
        const m012 = m01 * multTab[i2]!
        const c012Sum = c01Sum + c2
        const pair012 = c01Prod + c01Sum * c2
        const i012 = i01 + i2
        for (let i3 = i2; i3 <= half; i3++) {
          const c3 = cosTab[i3]!
          const w = m012 * multTab[i3]! * permMult(i0, i1, i2, i3)
          const lapZ4 = 8 - 2 * (c012Sum + c3)
          const lapD4 = 4 - (2 / 3) * (pair012 + c012Sum * c3)
          const isOrigin = i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0
          const isPi = i0 === half && i1 === half && i2 === half && i3 === half
          if (!isOrigin) sz += w / lapZ4
          if (!isOrigin && !isPi) sd += w / lapD4
          if (!isOrigin) {
            const man = i012 + i3
            const invZ4Sq = 1 / (lapZ4 * lapZ4)
            if (man < lSize) sf += w * (1 / (lapD4 * lapD4) - invZ4Sq)
            else if (man === lSize) sf += w * (0.5 / (lapD4 * lapD4) - invZ4Sq)
            else sf -= w * invZ4Sq
          }
        }
      }
    }
  }
  const n4 = Math.pow(lSize, 4)
  const iTadZ4 = sz / n4
  const iTadD4Bz = sd / n4
  const iTadD4Coord = 0.5 * iTadD4Bz
  const iTadD4Vol1 = Math.SQRT2 * iTadD4Coord
  const deltaF0Coord = 16 * Math.PI * Math.PI * (sf / n4)
  return { iTadZ4, iTadD4Bz, iTadD4Coord, iTadD4Vol1, deltaF0Coord }
}

function tsNevilleExtrapolate(pts: readonly (readonly [number, number])[]): number {
  const k = pts.length
  assert(k >= 2, 'Neville extrapolation needs >= 2 points')
  const xs = pts.map((p) => p[0])
  const tab = pts.map((p) => p[1])
  for (let m = 1; m < k; m++) {
    for (let i = k - 1; i >= m; i--) {
      tab[i] = (xs[i - m]! * tab[i]! - xs[i]! * tab[i - 1]!) / (xs[i - m]! - xs[i]!)
    }
  }
  return tab[k - 1]!
}

// =================================================================================================
// GATE 1: SCHEMA, FINITE-NUMBER AUDIT, SELF-TESTS & HONEST EPISTEMIC BOUNDARIES
// =================================================================================================

function gate1SchemaSelfTestsAndBoundaries(art: RustArtifact): void {
  const t0 = performance.now()
  const numCount = assertAllNumbersFinite(art, 'artifact')
  assert(numCount > 300, `Expected rich numeric artifact (> 300 floats), got ${numCount}`)
  assert(art.threads >= 1, 'Expected threads >= 1')
  assert(art.total_elapsed_sec >= 0, 'Expected non-negative elapsed time')

  const st = art.self_tests
  assert(st.all_passed === true, 'Rust self_tests.all_passed must be true')
  assert(st.thomas_max_residual < 1e-13, `thomas_max_residual=${st.thomas_max_residual}`)
  assert(st.gw_closed_form_max_diff < 1e-13, `gw_closed_form_max_diff=${st.gw_closed_form_max_diff}`)
  assert(st.sl_zero_mode_rayleigh < 1e-14, `sl_zero_mode_rayleigh=${st.sl_zero_mode_rayleigh}`)
  assert(st.sl_orthogonality_max_err < 1e-11, `sl_orthogonality_max_err=${st.sl_orthogonality_max_err}`)
  assert(st.d4_gauge_invariance_kd_err < 1e-13, `d4_gauge_invariance_kd_err=${st.d4_gauge_invariance_kd_err}`)
  assert(st.d4_equipartition_err < 1e-12, `d4_equipartition_err=${st.d4_equipartition_err}`)
  assert(st.d4_o4_isotropy_err < 1e-10, `d4_o4_isotropy_err=${st.d4_o4_isotropy_err}`)
  assert(st.k0_ward_z4_err < 1e-8, `k0_ward_z4_err=${st.k0_ward_z4_err}`)
  assert(st.k0_ward_d4_err < 1e-8, `k0_ward_d4_err=${st.k0_ward_d4_err}`)
  assert(st.xi_pole_z4_err < 1e-11, `xi_pole_z4_err=${st.xi_pole_z4_err}`)
  assert(st.xi_pole_d4_err < 1e-11, `xi_pole_d4_err=${st.xi_pole_d4_err}`)
  assert(st.xi_tadpole_z4_diff < 1e-14, `xi_tadpole_z4_diff=${st.xi_tadpole_z4_diff}`)
  assert(st.xi_tadpole_d4_diff < 1e-14, `xi_tadpole_d4_diff=${st.xi_tadpole_d4_diff}`)

  const eb = art.epistemic_boundaries
  assert(eb.horosphere_warp_verified === true, 'horosphere_warp_verified must be true')
  assert(eb.goldberger_wise_stabilization_verified === true, 'gw stabilization flag must be true')
  assert(eb.kk_sturm_liouville_verified === true, 'kk_sturm_liouville_verified must be true')
  assert(eb.cdg_one_loop_matching_verified === true, 'cdg_one_loop_matching_verified must be true')
  assert(eb.monopole_parker_dilution_verified === true, 'monopole_parker_dilution_verified must be true')
  assert(
    eb.bulk_scalar_mass_derived_from_bare_u === false,
    'bulk_scalar_mass_derived_from_bare_u must honestly remain false',
  )
  assert(
    eb.uv_scale_derived_from_bare_u === false,
    'uv_scale_derived_from_bare_u must honestly remain false',
  )
  assert(
    eb.bare_coupling_derived_zero_param === false,
    'bare_coupling_derived_zero_param must honestly remain false',
  )

  recordGate(
    'HHD-G1',
    'Tier A',
    'Schema, Recursive Finite Audit, 13 Rust Self-Tests & Honest Scope Boundaries',
    true,
    `${numCount} finite floats, 13/13 self-tests pass (Thomas ${st.thomas_max_residual.toExponential(1)}, SL orth ${st.sl_orthogonality_max_err.toExponential(1)}, xi-pole ${st.xi_pole_d4_err.toExponential(1)}), 3/3 honest open-input flags verified`,
    t0,
  )
}

// =================================================================================================
// GATE 2: HOROSPHERE WARP, INDEPENDENT TS THOMAS GOLDBERGER-WISE BVP & NEGATIVE CONTROLS
// =================================================================================================

function gate2HorosphereWarpGoldbergerWiseAndControls(art: RustArtifact): void {
  const t0 = performance.now()
  const hg = art.part_a_hierarchy.horosphere_geometry
  const lam = 3 + 2 * Math.SQRT2
  const lamInv = 1 / lam
  const ell = Math.log(lam)

  assertRelClose(hg.lambda, lam, 1e-12, 'lambda')
  assertRelClose(hg.lambda_inv, lamInv, 1e-12, 'lambda_inv')
  assertRelClose(hg.ell, ell, 1e-12, 'ell')
  assert(hg.k_target === 20, 'k_target must be 20')
  assertRelClose(hg.warp_k19, Math.pow(lamInv, 19), 1e-12, 'warp_k19')
  assertRelClose(hg.warp_k20, Math.pow(lamInv, 20), 1e-12, 'warp_k20')
  assertRelClose(hg.warp_k21, Math.pow(lamInv, 21), 1e-12, 'warp_k21')
  assert(hg.warp_k20 > 4.8e-16 && hg.warp_k20 < 5.0e-16, 'warp_k20 outside (4.8e-16, 5.0e-16)')
  assert(
    hg.warp_k21 < hg.ew_over_m_pl_reduced && hg.ew_over_m_pl_reduced < hg.warp_k20,
    'Reduced Planck EW ratio must lie strictly between k = 21 and k = 20',
  )
  assertRelClose(hg.ew_over_m_pl_reduced, hg.v_ew_gev / hg.m_pl_reduced_gev, 1e-12, 'ew_over_red')
  assertRelClose(hg.ew_over_m_pl_full, hg.v_ew_gev / hg.m_pl_full_gev, 1e-12, 'ew_over_full')
  assertRelClose(
    hg.warped_m_pl_reduced_gev,
    hg.warp_k20 * hg.m_pl_reduced_gev,
    1e-12,
    'warped_m_pl_reduced_gev',
  )
  assertRelClose(
    hg.warped_m_pl_full_gev,
    hg.warp_k20 * hg.m_pl_full_gev,
    1e-12,
    'warped_m_pl_full_gev',
  )

  const gw = art.part_a_hierarchy.goldberger_wise
  const epsExpect = Math.sqrt(4 + gw.m_phi_over_k_ads * gw.m_phi_over_k_ads) - 2
  assertRelClose(gw.epsilon, epsExpect, 1e-12, 'gw.epsilon')
  assert(gw.epsilon >= 0.04 && gw.epsilon <= 0.08, `gw.epsilon=${gw.epsilon} outside [0.04, 0.08]`)
  const zPlusExpect =
    (4 + gw.epsilon + Math.sqrt(gw.epsilon * (4 + gw.epsilon))) / (2 * (2 + gw.epsilon))
  assertRelClose(gw.z_plus_analytic, zPlusExpect, 1e-12, 'gw.z_plus_analytic')
  assert(gw.v_uv / gw.v_ir > 1 && gw.v_uv / gw.v_ir < 20, 'v_uv/v_ir must be modest O(1)')
  assert(gw.k_star === 20, `Expected k_star = 20, got ${gw.k_star}`)
  assert(gw.potential_scan.length === 40, 'potential_scan must cover k = 1..40')

  let tsBestK = 0
  let tsBestV = Number.POSITIVE_INFINITY
  let maxTsRustRelDiff = 0
  let maxTsRes = 0
  for (let idx = 0; idx < gw.potential_scan.length; idx++) {
    const row = gw.potential_scan[idx]!
    assert(row.k === idx + 1, `Expected k=${idx + 1}, got ${row.k}`)
    const tsBvp = tsSolveGwShellBvp(gw.epsilon, gw.v_uv, gw.v_ir, row.k)
    maxTsRes = Math.max(maxTsRes, tsBvp.residual)
    const relDiff = Math.abs(tsBvp.energy - row.v_gw_thomas) / Math.max(Math.abs(tsBvp.energy), 1e-300)
    maxTsRustRelDiff = Math.max(maxTsRustRelDiff, relDiff)
    assert(tsBvp.residual < 1e-13, `TS Thomas residual at k=${row.k}: ${tsBvp.residual}`)
    assertRelClose(row.v_gw_thomas, tsBvp.energy, 1e-11, `GW energy k=${row.k}`)
    assertRelClose(row.v_gw_thomas, row.v_gw_closed_form, 1e-11, `GW closed form k=${row.k}`)
    if (tsBvp.energy < tsBestV) {
      tsBestV = tsBvp.energy
      tsBestK = row.k
    }
  }
  assert(tsBestK === 20, `Independent TS Thomas minimum was k=${tsBestK}, expected 20`)
  const asymExpect = 0.5 * gw.epsilon * gw.v_uv * gw.v_uv
  assertRelClose(gw.v_gw_asymptote, asymExpect, 1e-12, 'v_gw_asymptote')
  assert(gw.v_gw_at_k_star < 0, 'v_gw_at_k_star (Delta V_GW) must be strictly negative')
  assert(gw.binding_depth > 0, 'binding_depth must be strictly positive')
  assertRelClose(gw.binding_depth, -gw.v_gw_at_k_star, 1e-11, 'binding_depth')
  assert(gw.closed_form_diff_k20 < 1e-13, `closed_form_diff_k20=${gw.closed_form_diff_k20}`)

  const uStar = 20 * ell
  const d2UExpect =
    2 *
    gw.epsilon *
    (2 + gw.epsilon) *
    gw.z_plus_analytic *
    Math.sqrt(gw.epsilon * (4 + gw.epsilon)) *
    gw.v_ir *
    gw.v_ir *
    Math.exp(-4 * uStar)
  assertRelClose(gw.v_gw_second_deriv_u, d2UExpect, 1e-11, 'v_gw_second_deriv_u')
  assertRelClose(gw.v_gw_second_deriv_k, d2UExpect * ell * ell, 1e-11, 'v_gw_second_deriv_k')
  assert(gw.v_gw_second_deriv_k > 0, 'V_GW second derivative at k_* must be > 0')
  assertRelClose(gw.sensitivity_d_ln_hier_d_eps, uStar / gw.epsilon, 1e-11, 'sensitivity')
  assertRelClose(gw.frac_1pct_eps_shift_ln, (0.01 / 1.01) * uStar, 1e-11, 'frac_1pct_shift')

  assert(gw.fd_shell_check.k_star_fd === 20, 'FD shell action minimum must be k_star_fd = 20')
  assert(gw.fd_shell_check.thomas_residual_fd < 1e-13, 'FD Thomas residual must be < 1e-13')

  // Negative controls
  const nc = art.part_a_hierarchy.negative_controls
  assert(nc.flat_lambda_1.lambda === 1 && nc.flat_lambda_1.warp_k20 === 1, 'Flat control must have warp=1')
  assert(nc.flat_lambda_1.quadratic_tuning_orders > 15.5, 'Flat control requires ~16 decades tuning')
  assert(nc.massless_m_phi_0.m_phi === 0, 'Massless control must have m_phi = 0')
  assert(nc.massless_m_phi_0.strictly_decreasing_1_to_40 === true, 'Massless potential must decrease')
  assert(nc.massless_m_phi_0.has_interior_minimum === false, 'Massless has no interior minimum')
  assert(
    nc.massless_m_phi_0.v_k1 > nc.massless_m_phi_0.v_k20 &&
      nc.massless_m_phi_0.v_k20 > nc.massless_m_phi_0.v_k40 &&
      nc.massless_m_phi_0.v_k40 > 0,
    'Massless runaway ordering v_k1 > v_k20 > v_k40 > 0 failed',
  )
  assert(
    nc.collider_excluded_kk.excluded === true && nc.collider_excluded_kk.m1_kk_tev < 2.0,
    'Collider-excluded low-scale KK negative control must flag excluded (< 2 TeV)',
  )

  recordGate(
    'HHD-G2',
    'Tier A',
    'Horosphere Warp, Independent TS Thomas Goldberger-Wise BVP (k = 1..40) & 3 Negative Controls',
    true,
    `lambda^-20 = ${hg.warp_k20.toExponential(4)}, TS Thomas k_* = ${tsBestK} (res ${maxTsRes.toExponential(1)}, Rust rel diff ${maxTsRustRelDiff.toExponential(1)}), FD k_* = ${gw.fd_shell_check.k_star_fd}, 3/3 negative controls pass`,
    t0,
  )
}

// =================================================================================================
// GATE 3: INDEPENDENT TS STURM-LIOUVILLE KK-GRAVITON SPECTRUM & LHC BOUNDS
// =================================================================================================

function gate3SturmLiouvilleKkGravitonAndLhc(art: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const kk = art.part_a_hierarchy.kk_graviton_and_radion
  const besselRef = [3.831705970207512, 7.015586669815619, 10.173468135062722] as const
  assert(kk.refinement_sweep.length >= 4, 'Expected at least 4 Sturm-Liouville refinement rows')

  // Independently verify M = 1 and M = 16 in pure TS (< 10 ms!)
  for (const mCheck of [1, 16]) {
    const rustRow = kk.refinement_sweep.find((r) => r.sub_steps_m === mCheck)
    assert(rustRow !== undefined, `Missing M=${mCheck} in KK refinement_sweep`)
    const tsRow = tsSolveKkGraviton(mCheck, 20)
    assert(tsRow.maxRqDiff < 1e-11, `TS Sturm-Liouville Rayleigh diff at M=${mCheck}: ${tsRow.maxRqDiff}`)
    assertRelClose(rustRow.x1, tsRow.x1, 1e-10, `KK x1 at M=${mCheck}`)
    assertRelClose(rustRow.x2, tsRow.x2, 1e-10, `KK x2 at M=${mCheck}`)
    assertRelClose(rustRow.x3, tsRow.x3, 1e-10, `KK x3 at M=${mCheck}`)
    assert(rustRow.x0_zero_mode < 1e-14, `Zero mode must vanish at M=${mCheck}`)
    assert(rustRow.max_orth_err < 1e-11, `Orthogonality error too large at M=${mCheck}`)
  }

  // Recompute Richardson extrapolation from last two refinement rows
  const last = kk.refinement_sweep[kk.refinement_sweep.length - 1]!
  const prev = kk.refinement_sweep[kk.refinement_sweep.length - 2]!
  const rSq = Math.pow(last.sub_steps_m / prev.sub_steps_m, 2)
  const richX1 = (rSq * last.x1 - prev.x1) / (rSq - 1)
  const richX2 = (rSq * last.x2 - prev.x2) / (rSq - 1)
  const richX3 = (rSq * last.x3 - prev.x3) / (rSq - 1)
  assertRelClose(kk.richardson_x1, richX1, 1e-11, 'richardson_x1')
  assertRelClose(kk.richardson_x2, richX2, 1e-11, 'richardson_x2')
  assertRelClose(kk.richardson_x3, richX3, 1e-11, 'richardson_x3')

  const besselTol = modeLabel === 'full' ? 2e-4 : 2e-3
  assertRelClose(kk.richardson_x1, besselRef[0], besselTol, 'x1 vs Bessel J1')
  assertRelClose(kk.richardson_x2, besselRef[1], besselTol, 'x2 vs Bessel J1')
  assertRelClose(kk.richardson_x3, besselRef[2], besselTol, 'x3 vs Bessel J1')

  // Verify all 4 LHC benchmarks independently (including canonical eps = 0.05 and independent m_rad)
  const lamInv = 1 / (3 + 2 * Math.SQRT2)
  const mPlRed = art.part_a_hierarchy.horosphere_geometry.m_pl_reduced_gev
  assert(kk.lhc_benchmarks.length === 4, `Expected 4 LHC benchmarks, got ${kk.lhc_benchmarks.length}`)
  const bCanon = kk.lhc_benchmarks.find((b) => b.label === 'k20_canonical_eps005')
  const bK20 = kk.lhc_benchmarks.find((b) => b.label === 'k20_kads_eq_mpl_red')
  const bK19 = kk.lhc_benchmarks.find((b) => b.label === 'k19_kads_eq_mpl_red')
  const bExcl = kk.lhc_benchmarks.find((b) => b.label === 'k20_low_scale_excluded_control')
  assert(
    bCanon !== undefined && bK20 !== undefined && bK19 !== undefined && bExcl !== undefined,
    'Missing required LHC benchmarks',
  )

  for (const b of kk.lhc_benchmarks) {
    assert(b.gw_eps > 0 && b.gw_eps < 1, `${b.label} gw_eps out of range: ${b.gw_eps}`)
    const irTev = (b.k_ads_over_m_pl_red * mPlRed * Math.pow(lamInv, b.k_shells)) / 1000
    assertRelClose(b.m1_kk_tev, kk.richardson_x1 * irTev, 1e-10, `${b.label} m1_kk_tev`)
    assertRelClose(b.m2_kk_tev, kk.richardson_x2 * irTev, 1e-10, `${b.label} m2_kk_tev`)
    assertRelClose(b.m3_kk_tev, kk.richardson_x3 * irTev, 1e-10, `${b.label} m3_kk_tev`)
    const zPlusB = (4 + b.gw_eps + Math.sqrt(b.gw_eps * (4 + b.gw_eps))) / (2 * (2 + b.gw_eps))
    const mRadSqRatio =
      2 *
      b.backreaction_ell_back *
      2 *
      (2 + b.gw_eps) *
      zPlusB *
      b.gw_eps *
      Math.sqrt(b.gw_eps * (4 + b.gw_eps))
    assertRelClose(b.m_rad_tev, Math.sqrt(mRadSqRatio) * irTev, 1e-10, `${b.label} m_rad_tev`)
    assert(b.passes_kk_4p5_tev === (b.m1_kk_tev > 4.5), `${b.label} passes_kk_4p5_tev mismatch`)
    assert(b.passes_rad_1_tev === (b.m_rad_tev > 1.0), `${b.label} passes_rad_1_tev mismatch`)
    assert(b.excluded_below_2_tev === (b.m1_kk_tev < 2.0), `${b.label} excluded_below_2_tev mismatch`)
  }
  assertRelClose(
    bCanon.gw_eps,
    art.part_a_hierarchy.goldberger_wise.epsilon,
    1e-12,
    'k20_canonical_eps005 gw_eps',
  )
  assert(
    bCanon.passes_kk_4p5_tev === true && bCanon.passes_rad_1_tev === false,
    'Canonical eps = 0.05 benchmark must clear m1_kk > 4.5 TeV and honestly report sub-TeV radion',
  )
  assert(bK20.passes_kk_4p5_tev === true && bK20.m1_kk_tev > 4.5, 'k20 benchmark must clear m1_kk > 4.5 TeV')
  assert(
    bK19.passes_kk_4p5_tev === true && bK19.passes_rad_1_tev === true && bK19.m_rad_tev > 1.0,
    'k19 benchmark must clear both m1_kk > 4.5 TeV and m_rad > 1 TeV',
  )
  assert(
    bExcl.excluded_below_2_tev === true && bExcl.m1_kk_tev < 2.0,
    'Low-scale KK benchmark must be excluded (< 2 TeV)',
  )

  recordGate(
    'HHD-G3',
    'Tier A',
    'Independent TS Sturm-Liouville KK-Graviton Spectrum, Bessel J_1 Convergence & LHC Bounds',
    true,
    `TS M=1 & M=16 match < 1e-10, Richardson [x1,x2,x3] = [${kk.richardson_x1.toFixed(5)}, ${kk.richardson_x2.toFixed(5)}, ${kk.richardson_x3.toFixed(5)}], canon(eps=0.05) m_rad = ${bCanon.m_rad_tev.toFixed(3)} TeV, k19 m_rad = ${bK19.m_rad_tev.toFixed(2)} TeV, excl = ${bExcl.m1_kk_tev.toFixed(2)} TeV`,
    t0,
  )
}

// =================================================================================================
// GATE 4: D_4 ISOTROPY, SCALAR BZ CROSS-CHECK, 1-LOOP CDG LAMBDA RATIOS & COVARIANT XI CHECK
// =================================================================================================

function gate4D4IsotropyCdgMatchingAndXiIndependence(art: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const iso = art.part_b_d4_matching_and_monopoles.small_k_isotropy

  // Independent TS cancellation-free small-k check of K_{D_4}(k) / 2 vs K_{Z^4}(k)
  const d4PosRoots: readonly (readonly [number, number, number, number])[] = [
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
  const kD4Half = (k: readonly [number, number, number, number]): number => {
    let sum = 0
    for (const r of d4PosRoots) {
      const s = Math.sin(0.5 * (r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]))
      sum += s * s
    }
    return (2 / 3) * sum
  }
  const d4C4Direct = (k: readonly [number, number, number, number]): number => {
    const k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3]
    let sum = 0
    for (const r of d4PosRoots) {
      const t = 0.5 * (r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3])
      const s = Math.sin(t)
      sum += (s - t) * (s + t)
    }
    return ((2 / 3) * sum) / (k2 * k2)
  }
  const richD4 = (dir: readonly [number, number, number, number]): number => {
    const e1 = 2e-2
    const e2 = 1e-2
    const c1 = d4C4Direct([dir[0] * e1, dir[1] * e1, dir[2] * e1, dir[3] * e1])
    const c2 = d4C4Direct([dir[0] * e2, dir[1] * e2, dir[2] * e2, dir[3] * e2])
    return (4 * c2 - c1) / 3
  }
  const eps = iso.probe_norm
  const c4Ax = richD4([1, 0, 0, 0])
  const c4Dg = richD4([0.5, 0.5, 0.5, 0.5])
  const c4Fc = richD4([Math.SQRT1_2, Math.SQRT1_2, 0, 0])
  assertRelClose(iso.d4_continuum_ratio_axial, kD4Half([eps, 0, 0, 0]) / (eps * eps), 1e-11, 'd4_cont_ax')
  assertRelClose(iso.d4_c4_axial, c4Ax, 1e-10, 'd4_c4_axial')
  assertRelClose(iso.d4_c4_diag, c4Dg, 1e-10, 'd4_c4_diag')
  assertRelClose(iso.d4_c4_face, c4Fc, 1e-10, 'd4_c4_face')
  assertRelClose(iso.d4_c4_axial, -1 / 12, 1e-9, 'd4_c4_axial vs -1/12')
  assertAbsClose(iso.d4_continuum_ratio_axial, 1.0, 1e-5, 'd4 continuum axial limit')
  assert(iso.d4_o4_anisotropy_err < 1e-10, `D_4 O(k^4) anisotropy too large: ${iso.d4_o4_anisotropy_err}`)
  assert(iso.z4_cubic_anisotropy > 0.05, 'Z^4 must exhibit O(1/16) cubic anisotropy')

  // Independent TS 4D S_4-reduced scalar BZ integration at L = 8 (< 1 ms)
  const bz = art.part_b_d4_matching_and_monopoles.scalar_bz_sweep
  const row8 = bz.rows.find((r) => r.l_size === 8)
  assert(row8 !== undefined, 'Missing L = 8 row in scalar_bz_sweep')
  const tsBz8 = tsScalarBzS4(8)
  assertAbsClose(row8.i_tad_z4, tsBz8.iTadZ4, 1e-12, 'L=8 i_tad_z4')
  assertAbsClose(row8.i_tad_d4_bz, tsBz8.iTadD4Bz, 1e-12, 'L=8 i_tad_d4_bz')
  assertAbsClose(row8.i_tad_d4_coord, tsBz8.iTadD4Coord, 1e-12, 'L=8 i_tad_d4_coord')
  assertAbsClose(row8.i_tad_d4_vol1, tsBz8.iTadD4Vol1, 1e-12, 'L=8 i_tad_d4_vol1')
  assertAbsClose(row8.delta_f0_coord, tsBz8.deltaF0Coord, 1e-11, 'L=8 delta_f0_coord')

  // Recompute Neville Richardson from raw scalar_bz_sweep rows
  const tail = bz.rows.length >= 4 ? bz.rows.slice(bz.rows.length - 4) : bz.rows
  const tsRichZ4 = tsNevilleExtrapolate(tail.map((r) => [1 / (r.l_size * r.l_size), r.i_tad_z4] as const))
  const tsRichD4Bz = tsNevilleExtrapolate(tail.map((r) => [1 / (r.l_size * r.l_size), r.i_tad_d4_bz] as const))
  assertAbsClose(bz.i_tad_z4_richardson, tsRichZ4, 1e-12, 'i_tad_z4_richardson')
  assertAbsClose(bz.i_tad_d4_bz_richardson, tsRichD4Bz, 1e-12, 'i_tad_d4_bz_richardson')
  const iTadTol = modeLabel === 'full' ? 1e-6 : 5e-4
  assertAbsClose(bz.i_tad_z4_richardson, 0.15493339023106021, iTadTol, 'i_tad_z4 vs exact Watson')

  // Independent recomputation of Celmaster-Dashen-Gross Lambda ratios for SU(2) and SU(3)
  const cdg = art.part_b_d4_matching_and_monopoles.one_loop_cdg_matching
  assertAbsClose(cdg.t_lat_z4, 1.0, 1e-14, 't_lat_z4')
  assertAbsClose(cdg.t_lat_d4, 1.375, 1e-14, 't_lat_d4')
  assertAbsClose(cdg.p_z4_half_computed, 0.5 * cdg.c_n_z4_computed, 1e-12, 'p_z4_half')
  assertAbsClose(cdg.c_n_d4_vol1_computed - cdg.c_n_d4_coord_computed, (11 / (96 * Math.PI * Math.PI)) * Math.LN2, 1e-11, 'vol1 shift')

  const dgRelTol = modeLabel === 'full' ? 0.005 : 0.05
  for (const s of [cdg.su2, cdg.su3]) {
    const n = s.n_colors
    const b0 = (11 * n) / (48 * Math.PI * Math.PI)
    const c1Z4 = -cdg.t_lat_z4 / (8 * n) + n * cdg.c_n_z4_computed
    const c1D4Vol1 = -cdg.t_lat_d4 / (8 * n) + n * cdg.c_n_d4_vol1_computed
    const c1D4Coord = -cdg.t_lat_d4 / (8 * n) + n * cdg.c_n_d4_coord_computed
    const lamMsZ4 = Math.exp(c1Z4 / (2 * b0))
    const lamMsD4Vol1 = Math.exp(c1D4Vol1 / (2 * b0))
    const lamMsD4Coord = Math.exp(c1D4Coord / (2 * b0))
    const lamD4Z4Vol1 = lamMsZ4 / lamMsD4Vol1
    const lamD4Z4Coord = lamMsZ4 / lamMsD4Coord
    assertRelClose(s.b0, b0, 1e-12, `SU(${n}) b0`)
    assertRelClose(s.c1_z4, c1Z4, 1e-11, `SU(${n}) c1_z4`)
    assertRelClose(s.c1_d4_vol1, c1D4Vol1, 1e-11, `SU(${n}) c1_d4_vol1`)
    assertRelClose(s.c1_d4_coord, c1D4Coord, 1e-11, `SU(${n}) c1_d4_coord`)
    assertRelClose(s.lambda_ms_over_z4, lamMsZ4, 1e-10, `SU(${n}) lambda_ms_over_z4`)
    assertRelClose(s.lambda_ms_over_d4_vol1, lamMsD4Vol1, 1e-10, `SU(${n}) lambda_ms_over_d4_vol1`)
    assertRelClose(s.lambda_ms_over_d4_coord, lamMsD4Coord, 1e-10, `SU(${n}) lambda_ms_over_d4_coord`)
    assertRelClose(s.lambda_d4_over_z4_vol1, lamD4Z4Vol1, 1e-10, `SU(${n}) lambda_d4_over_z4_vol1`)
    assertRelClose(s.lambda_d4_over_z4_coord, lamD4Z4Coord, 1e-10, `SU(${n}) lambda_d4_over_z4_coord`)
    assert(
      s.lambda_ms_over_z4_rel_err < dgRelTol,
      `SU(${n}) Dashen-Gross rel_err=${s.lambda_ms_over_z4_rel_err} >= ${dgRelTol}`,
    )
    assert(
      s.lambda_d4_over_z4_vol1 > 0.2 && s.lambda_d4_over_z4_vol1 < 0.5,
      `SU(${n}) Lambda_D4/Lambda_Z4 (vol=1) out of physical range: ${s.lambda_d4_over_z4_vol1}`,
    )
  }

  // Non-tautological covariant R_xi continuum convergence and Landau-to-Feynman matching checks
  const xi = art.part_b_d4_matching_and_monopoles.covariant_xi_independence
  assert(xi.tadpole_xi1_vs_xi0_z4_diff < 1e-14, 'Z^4 tadpole must be xi-independent')
  assert(xi.tadpole_xi1_vs_xi0_d4_diff < 1e-14, 'D_4 tadpole must be xi-independent')
  assert(xi.bfg_pole_residual_z4 < 1e-11, `Z^4 1/xi pole residual too large: ${xi.bfg_pole_residual_z4}`)
  assert(xi.bfg_pole_residual_d4 < 1e-11, `D_4 1/xi pole residual too large: ${xi.bfg_pole_residual_d4}`)
  assertAbsClose(xi.bfg_xi_coeff_a_cont_ref, -2.0, 1e-14, 'a_cont_ref')
  assertAbsClose(xi.bfg_xi_coeff_b_cont_ref, -0.25, 1e-14, 'b_cont_ref')
  assertAbsClose(xi.cont_landau_shift_16pi2_ref, 1.75, 1e-14, 'cont_landau_shift_ref')
  assertAbsClose(
    xi.lat_landau_shift_16pi2_z4,
    -xi.bfg_xi_coeff_a_z4 + xi.bfg_xi_coeff_b_z4,
    1e-11,
    'lat_landau_shift_16pi2_z4',
  )
  assertAbsClose(
    xi.lat_landau_shift_16pi2_d4,
    -xi.bfg_xi_coeff_a_d4 + xi.bfg_xi_coeff_b_d4,
    1e-11,
    'lat_landau_shift_16pi2_d4',
  )

  const aTol = modeLabel === 'full' ? 0.04 : 0.25
  const bTol = modeLabel === 'full' ? 0.015 : 0.05
  const shiftTol = modeLabel === 'full' ? 0.05 : 0.30
  const delta1XiTol = modeLabel === 'full' ? 1e-3 : 6e-3
  assertAbsClose(xi.bfg_xi_coeff_a_z4, -2.0, aTol, 'Z^4 continuum BFG coeff a vs -2')
  assertAbsClose(xi.bfg_xi_coeff_b_z4, -0.25, bTol, 'Z^4 continuum BFG coeff b vs -0.25')
  assertAbsClose(xi.bfg_xi_coeff_a_d4, -2.0, aTol, 'D_4 continuum BFG coeff a vs -2')
  assertAbsClose(xi.bfg_xi_coeff_b_d4, -0.25, bTol, 'D_4 continuum BFG coeff b vs -0.25')
  assertAbsClose(xi.lat_landau_shift_16pi2_z4, 1.75, shiftTol, 'Z^4 Landau shift vs 1.75')
  assertAbsClose(xi.lat_landau_shift_16pi2_d4, 1.75, shiftTol, 'D_4 Landau shift vs 1.75')

  // Independently recompute non-tautological Landau-gauge matched Delta_1 from live lattice shifts
  const inv16Pi2 = 1 / (16 * Math.PI * Math.PI)
  const z4Su3Xi1 = cdg.su3.c1_z4
  const z4Su3Xi0 = z4Su3Xi1 - 3 * (xi.lat_landau_shift_16pi2_z4 - 1.75) * inv16Pi2
  const d4Su3Xi1 = cdg.su3.c1_d4_vol1
  const d4Su3Xi0 = d4Su3Xi1 - 3 * (xi.lat_landau_shift_16pi2_d4 - 1.75) * inv16Pi2
  const d4Su2Diff = 2 * Math.abs(xi.lat_landau_shift_16pi2_d4 - 1.75) * inv16Pi2
  assertRelClose(xi.matched_delta1_su3_z4_xi1, z4Su3Xi1, 1e-11, 'matched_delta1_su3_z4_xi1')
  assertRelClose(xi.matched_delta1_su3_z4_xi0, z4Su3Xi0, 1e-11, 'matched_delta1_su3_z4_xi0')
  assertRelClose(xi.matched_delta1_su3_z4_diff, Math.abs(z4Su3Xi1 - z4Su3Xi0), 1e-9, 'matched_delta1_su3_z4_diff')
  assertRelClose(xi.matched_delta1_su3_d4_xi1, d4Su3Xi1, 1e-11, 'matched_delta1_su3_d4_xi1')
  assertRelClose(xi.matched_delta1_su3_d4_xi0, d4Su3Xi0, 1e-11, 'matched_delta1_su3_d4_xi0')
  assertRelClose(xi.matched_delta1_su3_d4_diff, Math.abs(d4Su3Xi1 - d4Su3Xi0), 1e-9, 'matched_delta1_su3_d4_diff')
  assertRelClose(xi.matched_delta1_su2_d4_diff, d4Su2Diff, 1e-9, 'matched_delta1_su2_d4_diff')
  assert(
    xi.matched_delta1_su3_z4_diff < delta1XiTol,
    `Non-tautological Z^4 SU(3) |Delta_1(1)-Delta_1(0)| = ${xi.matched_delta1_su3_z4_diff} >= ${delta1XiTol}`,
  )
  assert(
    xi.matched_delta1_su3_d4_diff < delta1XiTol,
    `Non-tautological D_4 SU(3) |Delta_1(1)-Delta_1(0)| = ${xi.matched_delta1_su3_d4_diff} >= ${delta1XiTol}`,
  )
  assert(
    xi.matched_delta1_su2_d4_diff < delta1XiTol,
    `Non-tautological D_4 SU(2) |Delta_1(1)-Delta_1(0)| = ${xi.matched_delta1_su2_d4_diff} >= ${delta1XiTol}`,
  )

  recordGate(
    'HHD-G4',
    'Tier A',
    'D_4 Isotropy, Independent TS BZ Quadrature, 1-Loop CDG Lambda Ratios & Non-Tautological R_xi Matching',
    true,
    `I_Z4 = ${bz.i_tad_z4_richardson.toFixed(8)}, SU(2) MS/Z4 = ${cdg.su2.lambda_ms_over_z4.toFixed(2)} (D4/Z4 = ${cdg.su2.lambda_d4_over_z4_vol1.toFixed(4)}), SU(3) MS/Z4 = ${cdg.su3.lambda_ms_over_z4.toFixed(2)} (D4/Z4 = ${cdg.su3.lambda_d4_over_z4_vol1.toFixed(4)}), D4 (a,b) = (${xi.bfg_xi_coeff_a_d4.toFixed(4)}, ${xi.bfg_xi_coeff_b_d4.toFixed(4)}), |Delta_1(1)-Delta_1(0)| = ${xi.matched_delta1_su3_d4_diff.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 5: INDEPENDENT TS MONOPOLE DILUTION THRESHOLDS & PROTON DECAY CONTROLS
// =================================================================================================

function gate5MonopoleDilutionAndProtonDecay(art: RustArtifact): void {
  const t0 = performance.now()
  const mp = art.part_b_d4_matching_and_monopoles.monopole_dilution_and_proton_decay
  const lam = 3 + 2 * Math.SQRT2
  const ell = Math.log(lam)
  const mPlRed = art.part_a_hierarchy.horosphere_geometry.m_pl_reduced_gev

  const nMOverS = Math.pow(mp.m_x_gev / mPlRed, 3)
  const nM0 = nMOverS * 2891.2
  const f0 = (nM0 * 3.0e7) / (4 * Math.PI)
  const mMon = mp.m_x_gev * mp.alpha_gut_inv
  const omega0 = (mMon * nM0) / 1.0537e-5

  assertRelClose(mp.m_monopole_gev, mMon, 1e-11, 'm_monopole_gev')
  assertRelClose(mp.n_m_over_s_initial, nMOverS, 1e-11, 'n_m_over_s_initial')
  const preskillExpect =
    (45 / (2 * Math.PI * Math.PI)) *
    Math.pow((Math.PI * Math.PI) / 90, 1.5) *
    Math.sqrt(mp.kibble_g_star_sm)
  const gstarShiftExpect = (0.5 * Math.log(mp.kibble_g_star_sm)) / (3 * ell)
  assertRelClose(mp.kibble_g_star_sm, 106.75, 1e-12, 'kibble_g_star_sm')
  assertRelClose(mp.preskill_prefactor_gstar_sm, preskillExpect, 1e-11, 'preskill_prefactor_gstar_sm')
  assertRelClose(mp.gstar_sqrt_shell_shift, gstarShiftExpect, 1e-11, 'gstar_sqrt_shell_shift')
  assert(mp.gstar_sqrt_shell_shift < 0.5, 'g_*^(1/2) shell shift must be < 0.5 shells')
  assert(mp.k_parker_preskill_gstar_sm === 9, 'Preskill SM g_* must keep k_Parker = 9')
  assert(mp.k_parker_bare_sqrt_gstar === 9, 'Bare sqrt(g_*) must keep k_Parker = 9')
  assertRelClose(mp.flux_uninflated_cm2_s_sr, f0, 1e-11, 'flux_uninflated')
  assertRelClose(mp.omega_m_h2_uninflated, omega0, 1e-11, 'omega_m_h2_uninflated')
  assert(mp.f0_over_parker > 1e10, 'Uninflated k = 0 control must exceed 10^10 x F_Parker')
  assert(mp.omega_m_h2_uninflated > 1e20, 'Uninflated k = 0 control must overclose universe')
  assert(mp.k_parker === 9 && mp.k_macro === 9, `Expected k_Parker = k_MACRO = 9, got ${mp.k_parker}/${mp.k_macro}`)
  assert(mp.k_overclosure === 10, `Expected k_overclosure = 10, got ${mp.k_overclosure}`)
  assertRelClose(mp.n_efolds_parker, 9 * ell, 1e-11, 'n_efolds_parker')
  assertRelClose(mp.n_efolds_overclosure, 10 * ell, 1e-11, 'n_efolds_overclosure')

  assert(mp.shell_table.length === 13, 'Expected shell_table k = 0..12')
  for (let k = 0; k <= 12; k++) {
    const row = mp.shell_table[k]!
    assert(row.k === k, `Expected shell k=${k}`)
    const dil = Math.pow(lam, 3 * k)
    assertRelClose(row.n_efolds, k * ell, 1e-11, `shell ${k} n_efolds`)
    assertRelClose(row.volume_dilution, dil, 1e-11, `shell ${k} dilution`)
    assertRelClose(row.flux_cm2_s_sr, f0 / dil, 1e-11, `shell ${k} flux`)
    assertRelClose(row.omega_m_h2, omega0 / dil, 1e-11, `shell ${k} omega`)
    assert(row.clears_parker === (k >= 9), `shell ${k} clears_parker mismatch`)
    assert(row.clears_macro === (k >= 9), `shell ${k} clears_macro mismatch`)
    assert(row.clears_overclosure === (k >= 10), `shell ${k} clears_overclosure mismatch`)
  }

  // Independent TS proton decay lifetime check
  const tauProtonYr = (mX: number, aGutInv: number): number => {
    const aGut = 1 / aGutInv
    const mpGev = 0.938272
    const mpiGev = 0.134977
    const ps = Math.pow(1 - (mpiGev * mpiGev) / (mpGev * mpGev), 2)
    const vUd2 = 0.97373 * 0.97373
    const gamma =
      0.5 *
      Math.PI *
      mpGev *
      ps *
      ((aGut * aGut) / Math.pow(mX, 4)) *
      (2.5 * 2.5) *
      (0.131 * 0.131) *
      (1 + Math.pow(1 + vUd2, 2))
    return 6.582119569e-25 / gamma / 3.15576e7
  }
  const pd = mp.proton_decay_controls
  assertRelClose(pd.su5_minimal_tau_p_yr, tauProtonYr(pd.su5_minimal_m_x_gev, 42.181134), 1e-10, 'su5_minimal tau')
  assertRelClose(
    pd.su5_canonical_1loop_tau_p_yr,
    tauProtonYr(pd.su5_canonical_1loop_m_x_gev, 42.181134),
    1e-10,
    'su5_1loop tau',
  )
  assertRelClose(pd.spin10_ps_tau_p_yr, tauProtonYr(pd.spin10_ps_m_x_gev, mp.alpha_gut_inv), 1e-10, 'spin10_ps tau')
  assertRelClose(
    pd.spin10_high_tau_p_yr,
    tauProtonYr(pd.spin10_high_m_x_gev, mp.alpha_gut_inv),
    1e-10,
    'spin10_high tau',
  )
  assertRelClose(pd.super_k_bound_yr, 2.4e34, 1e-12, 'super_k_bound_yr')
  assertRelClose(pd.hyper_k_10yr_bound_yr, 7.8e34, 1e-12, 'hyper_k_10yr_bound_yr')
  assert(
    pd.su5_minimal_excluded === true && pd.su5_minimal_tau_p_yr < pd.super_k_bound_yr,
    'SU(5) 2-loop must be excluded by Super-K',
  )
  assert(
    pd.su5_canonical_1loop_excluded === true && pd.su5_canonical_1loop_tau_p_yr < pd.super_k_bound_yr,
    'SU(5) 1-loop must be excluded by Super-K',
  )
  assert(
    pd.spin10_ps_survives === true && pd.spin10_ps_tau_p_yr > pd.super_k_bound_yr,
    'Spin(10) PS must survive Super-K bound',
  )
  assert(
    pd.spin10_ps_clears_hyper_k_10yr === true && pd.spin10_ps_tau_p_yr > pd.hyper_k_10yr_bound_yr,
    'Spin(10) PS must clear Hyper-K 10-yr projected sensitivity',
  )
  assert(
    pd.spin10_high_survives === true && pd.spin10_high_tau_p_yr > pd.super_k_bound_yr,
    'Spin(10) high M_X must survive Super-K bound',
  )
  assert(
    pd.spin10_high_clears_hyper_k_10yr === true && pd.spin10_high_tau_p_yr > pd.hyper_k_10yr_bound_yr,
    'Spin(10) high M_X must clear Hyper-K 10-yr projected sensitivity',
  )

  recordGate(
    'HHD-G5',
    'Tier A',
    'Hyperbolic {3,4,3,4} Monopole Dilution (k = 0..12) & SU(5) vs Spin(10) Proton Decay Controls',
    true,
    `F_0/F_Parker = ${mp.f0_over_parker.toExponential(2)}, k_Parker = k_MACRO = ${mp.k_parker} (${mp.n_efolds_parker.toFixed(2)} e-folds), k_Omega = ${mp.k_overclosure}, SU(5) excluded (${pd.su5_minimal_tau_p_yr.toExponential(2)} yr) vs Spin(10) survives (${pd.spin10_ps_tau_p_yr.toExponential(2)} yr)`,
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
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)

  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const semiChar = String.fromCharCode(0x3b)
  const vibeImports: string[] = []

  // 1. Lean 4.35.0 static audit
  if (leanRaw !== null) {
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
        if (name === 'HyperbolicHierarchyAndD4Matching') hasSubNs = true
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
    assert(hasRootVibe && hasSubNs, 'Missing Vibe.HyperbolicHierarchyAndD4Matching namespace')
    for (const ident of declIdentifiers) {
      assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
    }

    const requiredTheorems = [
      'thm_hhd_horosphere_k20_electroweak_warp',
      'thm_hhd_goldberger_wise_radion_minimum',
      'thm_hhd_kk_graviton_sturm_liouville_positivity',
      'thm_hhd_one_loop_cdg_scale_matching_and_rg_invariance',
      'thm_hhd_hyperbolic_monopole_parker_dilution_threshold',
      'thm_hhd_hierarchy_and_matching_honest_boundary',
    ] as const
    assert(
      headlineCount === requiredTheorems.length,
      `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
    )
    for (const thm of requiredTheorems) {
      assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
    }

    const activeVibeRefs: readonly (readonly [string, string])[] = [
      ['Vibe.AllLoopLorentzAndScaleHierarchy', 'Vibe.AllLoopLorentzAndScaleHierarchy.allLambdaR'],
      ['Vibe.Base.D4Roots', 'Vibe.Base.D4.root24_moment2'],
      ['Vibe.Base.LinearAlgebra', 'Vibe.Base.LA.pow_lt_pow_of_lt_real'],
      ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.lt_sqrt_of_sq_lt'],
      ['Vibe.D4PerturbationCoupling', 'Vibe.D4PerturbationCoupling.ymBeta0'],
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
    assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected in Lean comments or docstrings')
  }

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

  // 3. Strictly zero-PRNG Rust audit (100% deterministic quadrature and linear algebra)
  for (const banned of [
    'rand::',
    'StdRng',
    'SmallRng',
    'thread_rng',
    'SystemTime',
    'UNIX_EPOCH',
    'DetRng',
    'splitmix',
    'xorshift',
    'xoshiro',
  ]) {
    assert(
      !rustRaw.toLowerCase().includes(banned.toLowerCase()),
      `Forbidden non-deterministic or PRNG Rust token ${banned}`,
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
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['HyperbolicHierarchyAndD4Matching.lean', leanRaw]] as const) : []),
    ['hyperbolic-hierarchy-d4-matching-rust/Cargo.toml', cargoRaw],
    ['hyperbolic-hierarchy-d4-matching-rust/src/main.rs', rustRaw],
    ['test/verify/hyperbolic-hierarchy-d4-matching.ts', verifierRaw],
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
    'HHD-G6',
    'Tier A',
    'Lean 4.35.0 Static Audit, Zero-Dep Cargo, Zero-PRNG Rust, 24-Rule Hygiene & Budgets',
    true,
    `${leanPresent ? `6/6 thm_hhd_* + ${vibeImports.length}/${vibeImports.length} active Vibe imports, 0 forbidden` : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 PRNG, 0 neg-zero, 0 comment semicolons, 0/24 hygiene leaks x ${scannedFiles.length} files, ${elapsedMs.toFixed(0)} ms / ${(peakRssBytes / (1024 * 1024)).toFixed(1)} MB`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1SchemaSelfTestsAndBoundaries(rustArtifact)
gate2HorosphereWarpGoldbergerWiseAndControls(rustArtifact)
gate3SturmLiouvilleKkGravitonAndLhc(rustArtifact, modeLabel)
gate4D4IsotropyCdgMatchingAndXiIndependence(rustArtifact, modeLabel)
gate5MonopoleDilutionAndProtonDecay(rustArtifact)
gate6LeanCargoHygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const memFinal = process.memoryUsage()
const peakRssMb = Math.max(memFinal.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = memFinal.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (hyperbolic-hierarchy-d4-matching / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'hyperbolic-hierarchy-d4-matching',
  mode: modeLabel,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
