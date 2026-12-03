// =================================================================================================
// 4D D_4 YANG-MILLS MASS GAP, VARIATIONAL GEVP, 2T/2O/2I BRIDGE & 24-CELL GAUGE QCA VERIFIER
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
//   - DYM-G1: Independent TS SU(2) Miller Bessel multi-hit ratio cross-check (< 1e-13 vs Haar
//             quadrature), independent 5x5 Jacobi GEVP solver cross-check, independent Cornell +
//             fixed universal Luscher (-pi / (12 R)) WLS & Sommer r_0 cross-check on every live
//             ensemble (< 1e-10 vs Rust), audit of D_4 vs Z^4 continuum ratios, Creutz Coulomb
//             bias, rotational anisotropy, and deconfined L_t = 2 negative controls.
//   - DYM-G2: Independent TS native 4D D_4 b = 2 4-sub-triangle symmetric MK-RG cross-check
//             (< 1e-11 vs Rust) + U(1) deconfining critical point cross-check + independent
//             non-perturbative Lambda_{D_4} / Lambda_{Z^4} 2-loop bare and tadpole audit.
//   - DYM-G3: Independent TS construction of finite binary polyhedral subgroups of SU(2):
//             Hurwitz binary tetrahedral 2T (24), crystallographic binary octahedral 2O (48, 2T < 2O),
//             and non-crystallographic binary icosahedral 2I (120, 2T < 2I, 48 does not divide 120),
//             exact group closure and minimal Wilson excitations, and audit of live 4D D_4
//             freezing hierarchy beta_freeze(2T) < beta_freeze(2O) < beta_freeze(2I).
//   - DYM-G4: Independent TS single-octahedron (7x7) and full 24-cell (73x73) axial-tree Hessian
//             Jacobi spectra (< 1e-10 vs Rust, lambda_min > 0), independent GF(3) and Q_8 Bianchi
//             plus native BigInt Z[zeta_9][1/6] 6+6 beat reversal (0 drift), empirical large-field
//             defect monotonicity, and honest Tier-C Clay open-boundary audit.
//   - DYM-G5: String-aware Lean 4.35.0 static audit (module, @[expose] public section, balanced
//             scopes, exact 6 thm_dym_* headline theorems, ASCII decl identifiers, 0 forbidden).
//   - DYM-G6: Zero-dep Cargo.toml, deterministic fixed-seed Rust PRNG audit, full 23-rule
//             open-source / timeless / prose / -0.0 hygiene scan across all 5 owned artifacts,
//             and strict wall (< 1.5 s) + RSS (< 256 MB) resource budgets.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Monte Carlo & Algebraic Engine):
//   - code/compute/physics/d4-ym-massgap-vibe-rust/src/main.rs
//
// TIER C (Honest Open Continuum Obligation):
//   - Unconditional infinite-volume continuum 4D Yang-Mills mass gap (a -> 0+) remains open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-ym-massgap-vibe-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/D4YangMillsMassGapAnd24CellGauge.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-ym-massgap-vibe-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-ym-massgap-vibe-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='
const LUSCHER_C = Math.PI / 12
const SOMMER_CONST = 1.65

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
  readonly d4_sites_l4: number
  readonly d4_triangles_l4: number
  readonly z4_sites_l4: number
  readonly max_staple_identity_err: number
  readonly max_gauge_invariance_err: number
  readonly max_overrelax_delta_s: number
  readonly max_multihit_bessel_err: number
  readonly max_multihit_gauge_err: number
  readonly max_ape_smear_gauge_err: number
  readonly max_wilson_flow_gauge_err: number
}

type GevpJson = {
  readonly c0_matrix_diag: readonly (number | null)[]
  readonly c1_matrix_diag: readonly (number | null)[]
  readonly lambda_t1: number | null
  readonly v0_weights: readonly (number | null)[]
  readonly c_proj: readonly (number | null)[]
  readonly c_proj_err: readonly (number | null)[]
  readonly m_t01: number | null
  readonly m_t01_err: number | null
  readonly m_t12: number | null
  readonly m_t12_err: number | null
  readonly m_t23: number | null
  readonly m_t23_err: number | null
  readonly best_m: number | null
  readonly best_m_err: number | null
  readonly selected_window: string
}

type PotPointJson = {
  readonly label: string
  readonly r_vec: readonly [number, number, number]
  readonly r_euclid: number
  readonly is_on_axis: boolean
  readonly v_mean: number | null
  readonly v_err: number | null
  readonly v_cornell_pred: number | null
  readonly rel_aniso_residual: number | null
}

type DefectPointJson = {
  readonly eps: number
  readonly empirical_frac: number
  readonly peierls_exp_factor: number
}

type ScalingRunJson = {
  readonly lattice: string
  readonly ls: number
  readonly lt: number
  readonly beta: number
  readonly n_meas: number
  readonly elapsed_sec: number
  readonly plaq_mean: number
  readonly plaq_err: number
  readonly polyakov_abs_mean: number
  readonly polyakov_abs_err: number
  readonly phase_regime: string
  readonly sigma_cornell_a2: number | null
  readonly sigma_cornell_a2_err: number | null
  readonly v0_cornell: number | null
  readonly cornell_chi2_dof: number | null
  readonly cornell_c_free_fit: number | null
  readonly sigma_creutz_proxy_a2: number | null
  readonly creutz_over_cornell_ratio: number | null
  readonly r0_over_a: number | null
  readonly r0_over_a_err: number | null
  readonly rot_aniso_rms: number | null
  readonly equal_radius_r: number | null
  readonly equal_radius_rel_split: number | null
  readonly wilson_flow_t0: number | null
  readonly wilson_flow_t0_err: number | null
  readonly gevp_0pp: GevpJson
  readonly gevp_2pp: GevpJson
  readonly ratio_m0pp_sqrt_sigma: number | null
  readonly ratio_m0pp_sqrt_sigma_err: number | null
  readonly ratio_m2pp_m0pp: number | null
  readonly ratio_m2pp_m0pp_err: number | null
  readonly product_m0pp_r0: number | null
  readonly product_m0pp_r0_err: number | null
  readonly product_m0pp_sqrt_t0: number | null
  readonly product_m0pp_sqrt_t0_err: number | null
  readonly static_potential: readonly PotPointJson[]
  readonly large_field_defects: readonly DefectPointJson[]
}

type DeconfinedControlJson = {
  readonly lattice: string
  readonly ls: number
  readonly lt: number
  readonly beta: number
  readonly plaq_mean: number
  readonly polyakov_abs_mean: number
  readonly polyakov_abs_err: number
  readonly phase_regime: string
}

type UniversalitySummaryJson = {
  readonly d4_mean_m0pp_sqrt_sigma: number | null
  readonly z4_mean_m0pp_sqrt_sigma: number | null
  readonly d4_mean_m2pp_m0pp: number | null
  readonly z4_mean_m2pp_m0pp: number | null
  readonly d4_mean_m0pp_r0: number | null
  readonly z4_mean_m0pp_r0: number | null
  readonly d4_mean_m0pp_sqrt_t0: number | null
  readonly z4_mean_m0pp_sqrt_t0: number | null
  readonly d4_mean_rot_aniso_rms: number | null
  readonly z4_mean_rot_aniso_rms: number | null
  readonly d4_aniso_suppression_over_z4: number | null
}

type MkRgRowJson = {
  readonly beta_d4: number
  readonly beta_prime: number
  readonly u_fund_prime: number
  readonly min_char_weight: number
  readonly min_decimated_f: number
  readonly steps_to_dobrushin: number
  readonly beta_at_dobrushin: number
  readonly sigma_rg: number
  readonly m_rg: number
}

type U1ControlRowJson = {
  readonly beta: number
  readonly beta_prime: number
  readonly flows_to_strong_coupling: boolean
  readonly sigma_u1_rg: number
}

type LambdaScaleRatioJson = {
  readonly bare_r0_lambda_d4: number | null
  readonly bare_r0_lambda_z4: number | null
  readonly bare_lambda_d4_over_z4_from_r0: number | null
  readonly bare_lambda_d4_over_z4_from_t0: number | null
  readonly tadpole_r0_lambda_d4: number | null
  readonly tadpole_r0_lambda_z4: number | null
  readonly tadpole_lambda_d4_over_z4_from_r0: number | null
  readonly tadpole_lambda_d4_over_z4_from_t0: number | null
}

type SubgroupPointJson = {
  readonly beta: number
  readonly plaq_warm: number
  readonly plaq_cold: number
  readonly hysteresis: number
  readonly plaq_su2: number
  readonly abs_diff_from_su2: number
}

type SubgroupSummaryJson = {
  readonly name: string
  readonly order: number
  readonly a0_max_nonid: number
  readonly delta_s_min: number
  readonly max_closure_err: number
  readonly beta_freeze: number
  readonly max_confined_tracking_err: number
  readonly tracks_scaling_window: boolean
  readonly points: readonly SubgroupPointJson[]
}

type GaugeQcaJson = {
  readonly oct_vertices: number
  readonly oct_edges: number
  readonly oct_faces: number
  readonly oct_tree_edges: number
  readonly oct_phys_links: number
  readonly oct_hessian_lambda_min: number
  readonly oct_hessian_lambda_max: number
  readonly cell24_vertices: number
  readonly cell24_edges: number
  readonly cell24_triangles: number
  readonly cell24_tree_edges: number
  readonly cell24_phys_links: number
  readonly cell24_hessian_lambda_min: number
  readonly cell24_hessian_lambda_max: number
  readonly gf3_d1_d0_max_err: number
  readonly gf3_closed_bianchi_max_err: number
  readonly gf3_open7_bianchi_nonzero: number
  readonly gf3_gauss_comm_max_err: number
  readonly q8_bianchi_all_pass: boolean
  readonly q8_misordered_control_fails: boolean
  readonly two_oct_vertices: number
  readonly two_oct_edges: number
  readonly two_oct_faces: number
  readonly lightcone_outside_comm_max: number
  readonly lightcone_inside_comm_max: number
  readonly z9_bigint_6plus6_reversal_exact_zero_drift: boolean
  readonly z9_unitarity_norm_sq_err: number
}

type RustArtifact = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: SelfTestsJson
  readonly tier_c_honest_boundary: {
    readonly clay_millennium_proved: boolean
    readonly unconditional_continuum_gap_open: boolean
    readonly proved_in_tier_a: string
    readonly remaining_analytic_gap: string
  }
  readonly universality_summary: UniversalitySummaryJson
  readonly scaling_runs: readonly ScalingRunJson[]
  readonly deconfined_controls: readonly DeconfinedControlJson[]
  readonly d4_mk_rg: {
    readonly dobrushin_basin: number
    readonly u1_beta_c: number
    readonly su2_flow: readonly MkRgRowJson[]
    readonly u1_control: readonly U1ControlRowJson[]
    readonly lambda_scale_ratio: LambdaScaleRatioJson
  }
  readonly subgroup_bridge: {
    readonly lattice_size: number
    readonly scaling_window_min: number
    readonly scaling_window_max: number
    readonly hierarchy_strictly_ordered: boolean
    readonly subgroups: readonly SubgroupSummaryJson[]
  }
  readonly gauge_qca_and_balaban: GaugeQcaJson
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
  assert(parsed.schema === 'd4-ym-massgap-vibe-v1', `Unexpected JSON schema: ${parsed.schema}`)
  if (parsed.mode === 'smoke') {
    assert(opts.allowSmoke, 'Smoke artifact requires --allow-smoke')
  } else {
    assert(parsed.mode === 'full', `Unexpected Rust run mode: ${parsed.mode}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

// =================================================================================================
// INDEPENDENT PURE-TS NUMERICAL & ALGEBRAIC KERNELS
// =================================================================================================

function tsBesselIScaled(x: number, nMax: number): number[] {
  if (x === 0) {
    const out = new Array<number>(nMax + 1).fill(0)
    out[0] = 1
    return out
  }
  const mTop = Math.max(nMax + 50, Math.ceil(2 * x) + 70)
  const f = new Array<number>(mTop + 2).fill(0)
  f[mTop] = 1
  for (let k = mTop; k >= 1; k--) {
    f[k - 1] = ((2 * k) / x) * f[k]! + f[k + 1]!
    if (f[k - 1]! > 1e100) {
      for (let j = k - 1; j <= mTop; j++) {
        f[j] = f[j]! * 1e-100
      }
    }
  }
  let norm = f[0]!
  for (let k = 1; k <= mTop; k++) {
    norm += 2 * f[k]!
  }
  const out = new Array<number>(nMax + 1).fill(0)
  for (let n = 0; n <= nMax; n++) {
    out[n] = f[n]! / norm
  }
  return out
}

function tsSu2MultiHitRatio(x: number): number {
  if (x < 1e-6) {
    const x2 = x * x
    return 0.25 * x * (1 - x2 / 24 + (x2 * x2) / 384)
  }
  const b = tsBesselIScaled(x, 2)
  return b[2]! / b[1]!
}

function tsSu2InvertUF(target: number): number {
  if (target <= 1e-15) return 0
  let lo = 0
  let hi = 1
  while (tsSu2MultiHitRatio(hi) < target && hi < 4000) hi *= 2
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (lo + hi)
    if (tsSu2MultiHitRatio(mid) < target) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

function tsU1Ratio(beta: number): number {
  if (beta <= 1e-12) return 0.5 * beta
  const b = tsBesselIScaled(beta, 1)
  return b[1]! / b[0]!
}

function tsU1InvertRatio(target: number): number {
  if (target <= 1e-15) return 0
  let lo = 0
  let hi = 1
  while (tsU1Ratio(hi) < target && hi < 4000) hi *= 2
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (lo + hi)
    if (tsU1Ratio(mid) < target) lo = mid
    else hi = mid
  }
  return 0.5 * (lo + hi)
}

function tsJacobiSymEig(n: number, mat: readonly number[]): {
  readonly vals: number[]
  readonly vecs: number[][]
} {
  const a = mat.slice()
  const v = new Array<number>(n * n).fill(0)
  for (let i = 0; i < n; i++) v[i * n + i] = 1
  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = Math.abs(a[p * n + q]!)
        if (apq > maxOff) maxOff = apq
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
            const np = c * arp - s * arq
            const nq = s * arp + c * arq
            a[r * n + p] = np
            a[p * n + r] = np
            a[r * n + q] = nq
            a[q * n + r] = nq
          }
          const vrp = v[r * n + p]!
          const vrq = v[r * n + q]!
          v[r * n + p] = c * vrp - s * vrq
          v[r * n + q] = s * vrp + c * vrq
        }
      }
    }
  }
  const pairs: { val: number; vec: number[] }[] = []
  for (let col = 0; col < n; col++) {
    const colVec: number[] = []
    for (let row = 0; row < n; row++) colVec.push(v[row * n + col]!)
    pairs.push({ val: a[col * n + col]!, vec: colVec })
  }
  pairs.sort((x, y) => y.val - x.val)
  return { vals: pairs.map((p) => p.val), vecs: pairs.map((p) => p.vec) }
}

function tsSolveGevpGround(m: number, c0: readonly number[], ct: readonly number[]): {
  readonly lambda0: number
  readonly v0: number[]
} {
  const dInv = new Array<number>(m).fill(1)
  for (let i = 0; i < m; i++) {
    const diag = c0[i * m + i]!
    if (diag > 1e-24) dInv[i] = 1 / Math.sqrt(diag)
  }
  const a = new Array<number>(m * m).fill(0)
  const b = new Array<number>(m * m).fill(0)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      const s = dInv[i]! * dInv[j]!
      a[i * m + j] = 0.5 * (c0[i * m + j]! + c0[j * m + i]!) * s
      b[i * m + j] = 0.5 * (ct[i * m + j]! + ct[j * m + i]!) * s
    }
  }
  const eigA = tsJacobiSymEig(m, a)
  const thresh = 1e-4 * Math.max(eigA.vals[0]!, 1e-18)
  const kept: { val: number; vec: number[] }[] = []
  for (let k = 0; k < m; k++) {
    if (eigA.vals[k]! > thresh) kept.push({ val: eigA.vals[k]!, vec: eigA.vecs[k]! })
  }
  const r = kept.length
  assert(r >= 1, 'GEVP basis collapsed to empty subspace')
  const pMat = new Array<number>(m * r).fill(0)
  for (let k = 0; k < r; k++) {
    const invSq = 1 / Math.sqrt(kept[k]!.val)
    for (let i = 0; i < m; i++) pMat[i * r + k] = kept[k]!.vec[i]! * invSq
  }
  const mRed = new Array<number>(r * r).fill(0)
  for (let k1 = 0; k1 < r; k1++) {
    for (let k2 = 0; k2 < r; k2++) {
      let acc = 0
      for (let i = 0; i < m; i++) {
        const pi = pMat[i * r + k1]!
        for (let j = 0; j < m; j++) acc += pi * b[i * m + j]! * pMat[j * r + k2]!
      }
      mRed[k1 * r + k2] = acc
    }
  }
  const eigM = tsJacobiSymEig(r, mRed)
  const u0 = eigM.vecs[0]!
  const v0 = new Array<number>(m).fill(0)
  for (let i = 0; i < m; i++) {
    let acc = 0
    for (let k = 0; k < r; k++) acc += pMat[i * r + k]! * u0[k]!
    v0[i] = dInv[i]! * acc
  }
  return { lambda0: eigM.vals[0]!, v0 }
}

function tsFitCornellFixedLuscher(pts: readonly PotPointJson[], rMin: number): {
  readonly v0: number
  readonly sigma: number
} {
  let sw = 0
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (const p of pts) {
    if (p.r_euclid < rMin || p.v_mean === null || p.v_err === null || p.v_err <= 1e-15) continue
    const y = p.v_mean + LUSCHER_C / p.r_euclid
    const w = 1 / (p.v_err * p.v_err)
    sw += w
    sx += w * p.r_euclid
    sy += w * y
    sxx += w * p.r_euclid * p.r_euclid
    sxy += w * p.r_euclid * y
  }
  const det = sw * sxx - sx * sx
  assert(Math.abs(det) > 1e-24, 'Singular Cornell WLS design matrix')
  return {
    v0: (sxx * sy - sx * sxy) / det,
    sigma: (sw * sxy - sx * sy) / det,
  }
}

function tsSu2F2Loop(gSq: number): number {
  const b0 = 11 / (24 * Math.PI * Math.PI)
  return Math.pow(b0 * gSq, -51 / 121) * Math.exp(-1 / (2 * b0 * gSq))
}

function tsD4Su2MkRgStep(beta: number): { readonly betaPrime: number; readonly uFundPrime: number } {
  const twoJMax = 40
  const b = tsBesselIScaled(2 * beta, twoJMax + 1)
  const uPow4 = new Array<number>(twoJMax + 1).fill(0)
  for (let twoJ = 0; twoJ <= twoJMax; twoJ++) {
    const u = b[twoJ + 1]! / b[1]!
    const u2 = u * u
    uPow4[twoJ] = u2 * u2
  }
  const nQuad = 256
  const dth = Math.PI / nQuad
  let c0 = 0
  let cFund = 0
  for (let k = 0; k < nQuad; k++) {
    const th = (k + 0.5) * dth
    const s = Math.sin(th)
    const w = (2 / Math.PI) * s * s * dth
    let fDec = 0
    for (let twoJ = 0; twoJ <= twoJMax; twoJ++) {
      const d = twoJ + 1
      fDec += d * uPow4[twoJ]! * (Math.sin(d * th) / s)
    }
    const fNext = fDec * fDec
    const chiFund = Math.sin(2 * th) / s
    c0 += w * fNext
    cFund += w * fNext * chiFund
  }
  const uFundPrime = Math.min(1 - 1e-15, Math.max(1e-15, cFund / (2 * c0)))
  return { betaPrime: tsSu2InvertUF(uFundPrime), uFundPrime }
}

function tsD4U1MkRgStep(beta: number): number {
  const nMax = 40
  const b = tsBesselIScaled(2 * beta, nMax)
  const uPow4 = new Array<number>(nMax + 1).fill(0)
  for (let n = 0; n <= nMax; n++) {
    const u = b[n]! / b[0]!
    const u2 = u * u
    uPow4[n] = u2 * u2
  }
  const nQuad = 256
  const dth = Math.PI / nQuad
  let c0 = 0
  let c1 = 0
  for (let k = 0; k < nQuad; k++) {
    const th = (k + 0.5) * dth
    let fDec = uPow4[0]!
    for (let n = 1; n <= nMax; n++) {
      fDec += 2 * uPow4[n]! * Math.cos(n * th)
    }
    const fNext = fDec * fDec
    c0 += (fNext * dth) / Math.PI
    c1 += (fNext * Math.cos(th) * dth) / Math.PI
  }
  const u1 = Math.min(1 - 1e-15, Math.max(1e-15, c1 / c0))
  return tsU1InvertRatio(u1)
}

type Quat4 = readonly [number, number, number, number]

function qMul(p: Quat4, q: Quat4): Quat4 {
  return [
    p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
    p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
    p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
    p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
  ]
}

function qKey(q: Quat4): string {
  return q.map((x) => Math.round(x * 1e6).toString()).join(',')
}

function buildTsSubgroup(kind: '2T' | '2O' | '2I'): readonly Quat4[] {
  const seen = new Map<string, Quat4>()
  const add = (q: Quat4): void => {
    const k = qKey(q)
    if (!seen.has(k)) seen.set(k, q)
  }
  for (let axis = 0; axis < 4; axis++) {
    for (const sgn of [-1, 1]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[axis] = sgn
      add(v)
    }
  }
  for (const s0 of [-0.5, 0.5]) {
    for (const s1 of [-0.5, 0.5]) {
      for (const s2 of [-0.5, 0.5]) {
        for (const s3 of [-0.5, 0.5]) {
          add([s0, s1, s2, s3])
        }
      }
    }
  }
  if (kind === '2O') {
    const invS2 = Math.SQRT1_2
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        for (const si of [-invS2, invS2]) {
          for (const sj of [-invS2, invS2]) {
            const v: [number, number, number, number] = [0, 0, 0, 0]
            v[i] = si
            v[j] = sj
            add(v)
          }
        }
      }
    }
  } else if (kind === '2I') {
    const phi = 0.5 * (1 + Math.sqrt(5))
    const a = 0.5 * phi
    const b = 0.5
    const c = 0.5 / phi
    const evenPerms: readonly (readonly [number, number, number, number])[] = [
      [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
      [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
      [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
      [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0],
    ]
    for (const perm of evenPerms) {
      for (const sa of [-a, a]) {
        for (const sb of [-b, b]) {
          for (const sc of [-c, c]) {
            const base = [sa, sb, sc, 0] as const
            add([base[perm[0]]!, base[perm[1]]!, base[perm[2]]!, base[perm[3]]!])
          }
        }
      }
    }
  }
  return Array.from(seen.values())
}

// =================================================================================================
// GATE 1: MULTI-HIT CORNELL/SOMMER, 5x5 GEVP, CONTINUUM RATIOS & DECONFINED CONTROLS
// =================================================================================================

function gate1GevpCornellAndScaling(art: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const st = art.self_tests
  assert(st.all_passed, 'Rust self_tests.all_passed must be true')
  assert(st.d4_sites_l4 === 128 && st.d4_triangles_l4 === 4096, 'D4 L=4 incidence mismatch')
  assert(st.z4_sites_l4 === 256, 'Z4 L=4 site count mismatch')
  assert(st.max_staple_identity_err < 1e-13, 'Staple identity error >= 1e-13')
  assert(st.max_gauge_invariance_err < 1e-13, 'Gauge invariance error >= 1e-13')
  assert(st.max_overrelax_delta_s < 1e-13, 'Overrelaxation Delta S >= 1e-13')
  assert(st.max_multihit_bessel_err < 1e-13, 'Multi-hit Bessel error >= 1e-13')
  assert(st.max_multihit_gauge_err < 1e-13, 'Multi-hit gauge covariance error >= 1e-13')
  assert(st.max_ape_smear_gauge_err < 1e-13, 'APE smearing gauge error >= 1e-13')
  assert(st.max_wilson_flow_gauge_err < 1e-13, 'Wilson flow gauge error >= 1e-13')

  // Independent TS check of multi-hit Bessel ratio vs 512-point Haar quadrature
  let maxTsBesselErr = 0
  for (const x of [0.1, 1.0, 4.0, 12.0]) {
    let num = 0
    let den = 0
    for (let k = 0; k < 512; k++) {
      const th = ((k + 0.5) * Math.PI) / 512
      const s = Math.sin(th)
      const c = Math.cos(th)
      const w = s * s * Math.exp(x * (c - 1))
      num += c * w
      den += w
    }
    maxTsBesselErr = Math.max(maxTsBesselErr, Math.abs(tsSu2MultiHitRatio(x) - num / den))
  }
  assert(maxTsBesselErr < 1e-13, `TS multi-hit Bessel quadrature mismatch: ${maxTsBesselErr}`)

  // Independent TS check of 5x5 GEVP ground-state recovery on exact 2-state synthetic system
  const e0Syn = 0.85
  const e1Syn = 1.9
  const w0Syn = [0.2, 0.4, 0.7, 0.9, 1.0] as const
  const w1Syn = [1.2, 0.8, 0.4, 0.15, 0.05] as const
  const makeSyn = (t: number): number[] => {
    const m = new Array<number>(25).fill(0)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        m[i * 5 + j] =
          w0Syn[i]! * w0Syn[j]! * Math.exp(-e0Syn * t) +
          w1Syn[i]! * w1Syn[j]! * Math.exp(-e1Syn * t)
      }
    }
    return m
  }
  const synRes = tsSolveGevpGround(5, makeSyn(0), makeSyn(1))
  const synMassErr = Math.abs(-Math.log(synRes.lambda0) - e0Syn)
  assert(synMassErr < 1e-10, `TS 5x5 GEVP synthetic recovery failed: err=${synMassErr}`)

  // Audit every live scaling ensemble and independently cross-check Cornell + Sommer r_0
  const isFull = modeLabel === 'full'
  assert(
    isFull ? art.scaling_runs.length === 10 : art.scaling_runs.length >= 4,
    `Unexpected scaling_runs count: ${art.scaling_runs.length}`,
  )
  let maxCornellErr = 0
  let maxR0Err = 0
  let creutzBiasVerified = 0
  for (const run of art.scaling_runs) {
    assert(run.phase_regime === 'confined', `Scaling run ${run.lattice} beta=${run.beta} must be confined`)
    assert(run.polyakov_abs_mean < 0.08, `Scaling run <|P|>=${run.polyakov_abs_mean} exceeded 0.08`)
    assert(run.sigma_cornell_a2 !== null && run.sigma_cornell_a2 > 0, 'sigma_cornell_a2 must be positive')
    assert(run.r0_over_a !== null && run.r0_over_a > 1.0, 'r0_over_a must exceed 1.0')
    assert(run.wilson_flow_t0 !== null && run.wilson_flow_t0 > 0, 'wilson_flow_t0 must be positive')
    assert(run.gevp_0pp.best_m !== null && run.gevp_0pp.best_m > 0, 'GEVP 0++ mass must be positive')
    for (const g of [run.gevp_0pp, run.gevp_2pp]) {
      if (g.selected_window === '1->2') {
        const c2 = g.c_proj[2]
        const c2Err = g.c_proj_err[2]
        assert(
          c2 !== null &&
            c2 !== undefined &&
            c2Err !== null &&
            c2Err !== undefined &&
            c2 > 0 &&
            c2 / Math.max(c2Err, 1e-12) >= 3.0 - 1e-9,
          `Selected 1->2 window violates c_proj[2] SNR >= 3.0 on ${run.lattice} beta=${run.beta}`,
        )
        assert(
          g.m_t01 !== null &&
            g.m_t01_err !== null &&
            g.m_t12 !== null &&
            g.m_t12_err !== null &&
            g.m_t12 <= g.m_t01 + 2.0 * g.m_t01_err + 1e-9 &&
            g.m_t12_err / Math.max(g.m_t12, 1e-12) < 0.25 + 1e-9,
          `Selected 1->2 window violates variational monotonicity or <25% error on ${run.lattice} beta=${run.beta}`,
        )
      }
    }

    const tsFit = tsFitCornellFixedLuscher(run.static_potential, 1.4)
    maxCornellErr = Math.max(maxCornellErr, Math.abs(tsFit.sigma - run.sigma_cornell_a2))
    const tsR0 = Math.sqrt((SOMMER_CONST - LUSCHER_C) / tsFit.sigma)
    maxR0Err = Math.max(maxR0Err, Math.abs(tsR0 - run.r0_over_a))
    if (
      run.sigma_creutz_proxy_a2 !== null &&
      run.sigma_creutz_proxy_a2 > run.sigma_cornell_a2
    ) {
      creutzBiasVerified++
    }
    if (isFull) {
      assert(run.r0_over_a > 1.8 && run.r0_over_a < 6.5, `Full run r0/a out of scaling window: ${run.r0_over_a}`)
      assert(run.gevp_2pp.best_m !== null && run.gevp_2pp.best_m > run.gevp_0pp.best_m, '2++ must exceed 0++')
    }
  }
  assert(maxCornellErr < 1e-10, `TS vs Rust Cornell WLS sigma mismatch: ${maxCornellErr}`)
  assert(maxR0Err < 1e-10, `TS vs Rust Sommer r_0 mismatch: ${maxR0Err}`)
  assert(creutzBiasVerified >= art.scaling_runs.length - 1, 'Expected short-distance Creutz > Cornell bias')

  // Deconfined L_t = 2 negative controls
  assert(art.deconfined_controls.length === 2, 'Expected 2 deconfined L_t = 2 controls')
  for (const dc of art.deconfined_controls) {
    assert(dc.lt === 2, 'Deconfined control must have L_t = 2')
    assert(dc.phase_regime === 'deconfined', `Control ${dc.lattice} must be deconfined`)
    assert(
      dc.polyakov_abs_mean > (isFull ? 0.25 : 0.15),
      `Deconfined control ${dc.lattice} <|P|>=${dc.polyakov_abs_mean} too small`,
    )
  }

  // Universality summary & rotational anisotropy
  const u = art.universality_summary
  assert(
    u.d4_mean_m0pp_sqrt_sigma !== null && u.z4_mean_m0pp_sqrt_sigma !== null,
    'Missing m0++/sqrt(sigma) summary',
  )
  if (isFull) {
    assert(
      u.d4_mean_m0pp_sqrt_sigma > 2.6 && u.d4_mean_m0pp_sqrt_sigma < 4.8,
      `D4 m0++/sqrt(sigma) out of continuum band: ${u.d4_mean_m0pp_sqrt_sigma}`,
    )
    assert(
      u.z4_mean_m0pp_sqrt_sigma > 2.6 && u.z4_mean_m0pp_sqrt_sigma < 4.8,
      `Z4 m0++/sqrt(sigma) out of continuum band: ${u.z4_mean_m0pp_sqrt_sigma}`,
    )
    assert(
      u.d4_mean_m2pp_m0pp !== null && u.d4_mean_m2pp_m0pp > 1.15 && u.d4_mean_m2pp_m0pp < 2.2,
      `D4 m2++/m0++ out of band: ${String(u.d4_mean_m2pp_m0pp)}`,
    )
    assert(
      u.d4_mean_m0pp_r0 !== null && u.d4_mean_m0pp_r0 > 3.0 && u.d4_mean_m0pp_r0 < 5.8,
      `D4 m0++*r0 out of band: ${String(u.d4_mean_m0pp_r0)}`,
    )
    assert(
      u.d4_mean_m0pp_sqrt_t0 !== null && u.d4_mean_m0pp_sqrt_t0 > 0.7 && u.d4_mean_m0pp_sqrt_t0 < 1.8,
      `D4 m0++*sqrt(t0) out of band: ${String(u.d4_mean_m0pp_sqrt_t0)}`,
    )
    assert(
      u.d4_mean_rot_aniso_rms !== null &&
        u.z4_mean_rot_aniso_rms !== null &&
        u.d4_mean_rot_aniso_rms < u.z4_mean_rot_aniso_rms,
      `Expected D4 rot_aniso_rms (${String(u.d4_mean_rot_aniso_rms)}) < Z4 (${String(u.z4_mean_rot_aniso_rms)})`,
    )
  }

  recordGate(
    'DYM-G1',
    'Tier A/B',
    'Multi-hit Cornell/Luscher, 5x5 GEVP, continuum ratios, rotational anisotropy & deconfined controls',
    true,
    `Bessel err=${maxTsBesselErr.toExponential(1)}, GEVP syn err=${synMassErr.toExponential(1)}, Cornell/r0 TS-vs-Rust err=${maxCornellErr.toExponential(1)}/${maxR0Err.toExponential(1)}, D4 m0++/sqrt(sig)=${u.d4_mean_m0pp_sqrt_sigma.toFixed(3)}, Z4=${u.z4_mean_m0pp_sqrt_sigma.toFixed(3)}, Creutz>Cornell on ${creutzBiasVerified}/${art.scaling_runs.length} runs`,
    t0,
  )
}

// =================================================================================================
// GATE 2: NATIVE 4D D_4 TRIANGULAR MK-RG, U(1) DECONFINING CONTROL & LAMBDA RATIO
// =================================================================================================

function gate2NativeD4MkRgAndLambda(art: RustArtifact): void {
  const t0 = performance.now()
  const mk = art.d4_mk_rg
  assert(Math.abs(mk.dobrushin_basin - 0.285) < 1e-12, 'Unexpected Dobrushin basin threshold')
  assert(mk.su2_flow.length === 12, `Expected 12 SU(2) MK-RG rows, got ${mk.su2_flow.length}`)
  let maxSu2Err = 0
  for (const row of mk.su2_flow) {
    const tsStep = tsD4Su2MkRgStep(row.beta_d4)
    maxSu2Err = Math.max(maxSu2Err, Math.abs(tsStep.betaPrime - row.beta_prime))
    assert(row.beta_prime < row.beta_d4, `SU(2) MK-RG failed strict descent at beta=${row.beta_d4}`)
    assert(row.min_char_weight > 0 && row.min_decimated_f > 0, 'MK-RG positivity violated')
    assert(row.beta_at_dobrushin <= mk.dobrushin_basin, 'SU(2) MK-RG failed to reach Dobrushin basin')
    assert(row.sigma_rg > 0 && row.m_rg > 0, 'MK-RG positive gap violated')
  }
  assert(maxSu2Err < 1e-11, `TS vs Rust D4 SU(2) MK-RG mismatch: ${maxSu2Err}`)

  assert(mk.u1_beta_c > 0.95 && mk.u1_beta_c < 1.2, `U(1) beta_c out of range: ${mk.u1_beta_c}`)
  let maxU1Err = 0
  let sawConfinedU1 = false
  let sawDeconfinedU1 = false
  for (const row of mk.u1_control) {
    const tsB1 = tsD4U1MkRgStep(row.beta)
    maxU1Err = Math.max(maxU1Err, Math.abs(tsB1 - row.beta_prime))
    if (row.beta < mk.u1_beta_c) {
      assert(row.flows_to_strong_coupling && row.sigma_u1_rg > 0, 'U(1) below beta_c must confine')
      sawConfinedU1 = true
    } else {
      assert(!row.flows_to_strong_coupling && row.sigma_u1_rg === 0, 'U(1) above beta_c must deconfine')
      sawDeconfinedU1 = true
    }
  }
  assert(maxU1Err < 1e-11, `TS vs Rust U(1) MK-RG mismatch: ${maxU1Err}`)
  assert(sawConfinedU1 && sawDeconfinedU1, 'U(1) control must bracket beta_c on both sides')

  // Independent TS recomputation of bare & tadpole-improved Lambda_{D4} / Lambda_{Z4}
  let d4BareR0 = 0
  let d4Cnt = 0
  let z4BareR0 = 0
  let z4Cnt = 0
  let d4TadR0 = 0
  let z4TadR0 = 0
  for (const r of art.scaling_runs) {
    if (r.phase_regime !== 'confined' || r.r0_over_a === null) continue
    const avgTr = Math.max(1 - r.plaq_mean, 1e-6)
    if (r.lattice === 'D4') {
      const gSq = 2 / r.beta
      const u0 = Math.cbrt(avgTr)
      d4BareR0 += r.r0_over_a * tsSu2F2Loop(gSq)
      d4TadR0 += r.r0_over_a * tsSu2F2Loop(gSq / (u0 * u0 * u0))
      d4Cnt++
    } else {
      const gSq = 4 / r.beta
      const u0 = Math.pow(avgTr, 0.25)
      z4BareR0 += r.r0_over_a * tsSu2F2Loop(gSq)
      z4TadR0 += r.r0_over_a * tsSu2F2Loop(gSq / (u0 * u0 * u0 * u0))
      z4Cnt++
    }
  }
  const tsBareRatio = d4BareR0 / d4Cnt / (z4BareR0 / z4Cnt)
  const tsTadRatio = d4TadR0 / d4Cnt / (z4TadR0 / z4Cnt)
  const lr = mk.lambda_scale_ratio
  assert(
    lr.bare_lambda_d4_over_z4_from_r0 !== null && lr.tadpole_lambda_d4_over_z4_from_r0 !== null,
    'Missing Lambda ratio entries',
  )
  const bareRatioErr = Math.abs(tsBareRatio - lr.bare_lambda_d4_over_z4_from_r0)
  const tadRatioErr = Math.abs(tsTadRatio - lr.tadpole_lambda_d4_over_z4_from_r0)
  assert(bareRatioErr < 1e-10 && tadRatioErr < 1e-10, 'TS vs Rust Lambda ratio mismatch')

  recordGate(
    'DYM-G2',
    'Tier A/B',
    'Native 4D D_4 triangular MK-RG cross-check, U(1) deconfining control & Lambda_{D4}/Lambda_{Z4}',
    true,
    `SU(2) MK-RG err=${maxSu2Err.toExponential(1)} (12/12 into Dobrushin), U(1) err=${maxU1Err.toExponential(1)} (beta_c=${mk.u1_beta_c.toFixed(4)}), Lambda bare=${tsBareRatio.toFixed(3)}, tadpole=${tsTadRatio.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: FINITE BINARY POLYHEDRAL SUBGROUPS 2T (24), 2O (48), 2I (120) < SU(2) & FREEZING HIERARCHY
// =================================================================================================

function gate3SubgroupBridge(art: RustArtifact): void {
  const t0 = performance.now()
  const expectedDefs: readonly (readonly ['2T' | '2O' | '2I', number, number])[] = [
    ['2T', 24, 0.5],
    ['2O', 48, 1 - Math.SQRT1_2],
    ['2I', 120, (3 - Math.sqrt(5)) / 4],
  ]
  assert(art.subgroup_bridge.subgroups.length === 3, 'Expected exactly 3 subgroups (2T, 2O, 2I)')

  const subgroupSets = new Map<'2T' | '2O' | '2I', Set<string>>()
  for (let idx = 0; idx < 3; idx++) {
    const [name, order, deltaSExpect] = expectedDefs[idx]!
    const elems = buildTsSubgroup(name)
    assert(elems.length === order, `TS subgroup ${name} order mismatch: ${elems.length}`)
    const lookup = new Set(elems.map(qKey))
    subgroupSets.set(name, lookup)
    let maxNonIdA0 = -2
    for (const g of elems) {
      const isId = Math.abs(g[0] - 1) < 1e-12 && Math.abs(g[1]) < 1e-12 && Math.abs(g[2]) < 1e-12 && Math.abs(g[3]) < 1e-12
      if (!isId && g[0] > maxNonIdA0) maxNonIdA0 = g[0]
      for (const h of elems) {
        assert(lookup.has(qKey(qMul(g, h))), `TS subgroup ${name} failed multiplication closure`)
      }
    }
    const tsDeltaS = 1 - maxNonIdA0
    assert(Math.abs(tsDeltaS - deltaSExpect) < 1e-12, `TS Delta S_min mismatch for ${name}`)

    const rustSg = art.subgroup_bridge.subgroups[idx]!
    assert(rustSg.name === name && rustSg.order === order, `Rust subgroup metadata mismatch for ${name}`)
    assert(rustSg.max_closure_err < 1e-12, `Rust subgroup ${name} closure err >= 1e-12`)
    assert(Math.abs(rustSg.delta_s_min - deltaSExpect) < 1e-12, `Rust Delta S_min mismatch for ${name}`)
    assert(rustSg.max_confined_tracking_err < 0.05, `Rust ${name} confined tracking error >= 0.05`)
  }

  // Verify true branching poset: 2T < 2O < SU(2) and 2T < 2I < SU(2), while 2O is not a subgroup of 2I
  const set2T = subgroupSets.get('2T')!
  const set2O = subgroupSets.get('2O')!
  const set2I = subgroupSets.get('2I')!
  for (const k of set2T) {
    assert(set2O.has(k), '2T must embed in 2O')
    assert(set2I.has(k), '2T must embed in 2I')
  }
  assert(set2I.size % set2O.size !== 0, 'Lagrange obstruction: |2O| = 48 must not divide |2I| = 120')
  let outside2I = 0
  for (const k of set2O) {
    if (!set2I.has(k)) outside2I++
  }
  assert(outside2I > 0, '2O cannot be a subset of 2I')
  const leanWitness2I: Quat4 = [(1 + Math.sqrt(5)) / 4, 0.5, (Math.sqrt(5) - 1) / 4, 0]
  assert(set2I.has(qKey(leanWitness2I)), 'Lean even-permutation dymWitness2I must belong to 2I')

  const bf2T = art.subgroup_bridge.subgroups[0]!.beta_freeze
  const bf2O = art.subgroup_bridge.subgroups[1]!.beta_freeze
  const bf2I = art.subgroup_bridge.subgroups[2]!.beta_freeze
  assert(art.subgroup_bridge.hierarchy_strictly_ordered, 'Subgroup freezing hierarchy not strictly ordered')
  assert(bf2T < bf2O && bf2O < bf2I, `Freezing hierarchy violated: ${bf2T} < ${bf2O} < ${bf2I}`)
  assert(
    art.subgroup_bridge.subgroups[1]!.tracks_scaling_window &&
      art.subgroup_bridge.subgroups[2]!.tracks_scaling_window,
    '2O and 2I must track past the D4 scaling window',
  )

  recordGate(
    'DYM-G3',
    'Tier A/B',
    'Finite binary polyhedral 2T (24), 2O (48), 2I (120) < SU(2) closure & live 4D D_4 freezing hierarchy',
    true,
    `Exact closure verified for 24, 48, 120 elements (2T < 2O, 2T < 2I, 2O not < 2I), live beta_freeze: 2T=${bf2T.toFixed(3)} < 2O=${bf2O.toFixed(3)} < 2I=${bf2I.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: 24-CELL AXIAL HESSIAN, WEIGHT-3 GF(3)/Q8/Z[zeta_9][1/6] QCA & TIER-C BOUNDARY
// =================================================================================================

function gate4GaugeQcaAndBalaban(art: RustArtifact): void {
  const t0 = performance.now()
  const q = art.gauge_qca_and_balaban

  // 1. Independent TS octahedron (6v, 12e, 8f, 5 tree, 7 phys) GF(3) & 7x7 Hessian check
  const octEdges: readonly (readonly [number, number])[] = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [2, 4], [4, 3], [3, 5], [5, 2],
    [2, 1], [4, 1], [3, 1], [5, 1],
  ]
  const octFaces: readonly (readonly (readonly [number, number])[])[] = [
    [[8, -1], [4, 1], [9, 1]],
    [[9, -1], [5, 1], [10, 1]],
    [[10, -1], [6, 1], [11, 1]],
    [[11, -1], [7, 1], [8, 1]],
    [[0, 1], [7, -1], [3, -1]],
    [[3, 1], [6, -1], [1, -1]],
    [[1, 1], [5, -1], [2, -1]],
    [[2, 1], [4, -1], [0, -1]],
  ]
  const d0 = Array.from({ length: 12 }, () => new Array<number>(6).fill(0))
  for (let e = 0; e < 12; e++) {
    const [u, v] = octEdges[e]!
    d0[e]![v] = 1
    d0[e]![u] = -1
  }
  const d1 = Array.from({ length: 8 }, () => new Array<number>(12).fill(0))
  for (let f = 0; f < 8; f++) {
    for (const [e, sgn] of octFaces[f]!) d1[f]![e] = sgn
  }
  for (let f = 0; f < 8; f++) {
    for (let v = 0; v < 6; v++) {
      let s = 0
      for (let e = 0; e < 12; e++) s += d1[f]![e]! * d0[e]![v]!
      assert(((s % 3) + 3) % 3 === 0, 'TS GF(3) d1 * d0 != 0')
    }
  }
  let openNz = 0
  for (let e = 0; e < 12; e++) {
    let sc = 0
    let so = 0
    for (let f = 0; f < 8; f++) {
      sc += d1[f]![e]!
      if (f < 7) so += d1[f]![e]!
    }
    assert(((sc % 3) + 3) % 3 === 0, 'TS GF(3) closed octahedron Bianchi != 0')
    if (((so % 3) + 3) % 3 !== 0) openNz++
  }
  assert(openNz > 0, 'TS GF(3) open 7-face control must be nonzero')

  const physEdges = [4, 5, 6, 7, 9, 10, 11] as const
  const lOct = new Array<number>(49).fill(0)
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      let acc = 0
      for (let f = 0; f < 8; f++) acc += d1[f]![physEdges[i]!]! * d1[f]![physEdges[j]!]!
      lOct[i * 7 + j] = acc
    }
  }
  const octEig = tsJacobiSymEig(7, lOct)
  const tsOctMin = octEig.vals[6]!
  const tsOctMax = octEig.vals[0]!
  assert(tsOctMin > 1 / 9, `Octahedron Hessian min eigenvalue <= 1/9: ${tsOctMin}`)
  assert(Math.abs(tsOctMin - q.oct_hessian_lambda_min) < 1e-10, 'Octahedron lambda_min mismatch')
  assert(Math.abs(tsOctMax - q.oct_hessian_lambda_max) < 1e-10, 'Octahedron lambda_max mismatch')

  // 2. Independent TS 24-cell (24v, 96e, 96t, 23 tree, 73 phys) Hessian spectrum
  const v24 = buildTsSubgroup('2T')
  const edgeMap = new Map<string, number>()
  const edges24: [number, number][] = []
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      const a = v24[i]!
      const b = v24[j]!
      const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
      if (Math.abs(dot - 0.5) < 1e-12) {
        edgeMap.set(`${i},${j}`, edges24.length)
        edges24.push([i, j])
      }
    }
  }
  assert(edges24.length === 96, `24-cell edge count must be 96, got ${edges24.length}`)
  const visited = new Array<boolean>(24).fill(false)
  const queue = [0]
  visited[0] = true
  const isTree = new Array<boolean>(96).fill(false)
  let qHead = 0
  while (qHead < queue.length) {
    const u = queue[qHead++]!
    for (let v = 0; v < 24; v++) {
      if (visited[v]) continue
      const a = v24[u]!
      const b = v24[v]!
      const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
      if (Math.abs(dot - 0.5) < 1e-12) {
        visited[v] = true
        queue.push(v)
        const key = u < v ? `${u},${v}` : `${v},${u}`
        isTree[edgeMap.get(key)!] = true
      }
    }
  }
  const edgeToPhys = new Array<number>(96).fill(-1)
  let nPhys = 0
  for (let eid = 0; eid < 96; eid++) {
    if (!isTree[eid]) edgeToPhys[eid] = nPhys++
  }
  assert(nPhys === 73, `Expected 73 physical links on 24-cell, got ${nPhys}`)
  const l24 = new Array<number>(73 * 73).fill(0)
  let nTris24 = 0
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (!edgeMap.has(`${i},${j}`)) continue
      for (let k = j + 1; k < 24; k++) {
        if (edgeMap.has(`${i},${k}`) && edgeMap.has(`${j},${k}`)) {
          nTris24++
          const terms: readonly (readonly [number, number])[] = [
            [edgeMap.get(`${i},${j}`)!, 1],
            [edgeMap.get(`${j},${k}`)!, 1],
            [edgeMap.get(`${i},${k}`)!, -1],
          ]
          for (const [ea, sa] of terms) {
            const pa = edgeToPhys[ea]!
            if (pa < 0) continue
            for (const [eb, sb] of terms) {
              const pb = edgeToPhys[eb]!
              if (pb < 0) continue
              l24[pa * 73 + pb] = l24[pa * 73 + pb]! + sa * sb
            }
          }
        }
      }
    }
  }
  assert(nTris24 === 96, `24-cell triangle count must be 96, got ${nTris24}`)
  const eig24 = tsJacobiSymEig(73, l24)
  const ts24Min = eig24.vals[72]!
  const ts24Max = eig24.vals[0]!
  assert(ts24Min > 0, `24-cell Hessian must be strictly positive definite: ${ts24Min}`)
  assert(Math.abs(ts24Min - q.cell24_hessian_lambda_min) < 1e-10, '24-cell lambda_min mismatch')
  assert(Math.abs(ts24Max - q.cell24_hessian_lambda_max) < 1e-10, '24-cell lambda_max mismatch')

  // 3. Independent native-BigInt Z[zeta_9][1/6] 6+6 beat reversal check
  type Z9Big = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
  const z9Zero: Z9Big = [0n, 0n, 0n, 0n, 0n, 0n]
  const z9Add = (a: Z9Big, b: Z9Big): Z9Big => [
    a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5],
  ]
  const z9Mul = (a: Z9Big, b: Z9Big): Z9Big => {
    const raw = new Array<bigint>(11).fill(0n)
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) raw[i + j] = raw[i + j]! + a[i]! * b[j]!
    }
    for (let k = 10; k >= 6; k--) {
      const v = raw[k]!
      if (v !== 0n) {
        raw[k - 6] = raw[k - 6]! - v
        raw[k - 3] = raw[k - 3]! - v
        raw[k] = 0n
      }
    }
    return [raw[0]!, raw[1]!, raw[2]!, raw[3]!, raw[4]!, raw[5]!]
  }
  const z9Div6 = (a: Z9Big): Z9Big => {
    for (const c of a) assert(c % 6n === 0n, 'BigInt Z[zeta_9][1/6] non-exact division by 6')
    return [a[0] / 6n, a[1] / 6n, a[2] / 6n, a[3] / 6n, a[4] / 6n, a[5] / 6n]
  }
  const numC0: Z9Big = [2n, 2n, -2n, 0n, 0n, -2n]
  const numC1: Z9Big = [2n, -2n, 2n, 0n, -2n, 0n]
  const numC2: Z9Big = [2n, 0n, 0n, 0n, 2n, 2n]
  const circMul = (a: readonly [Z9Big, Z9Big, Z9Big], b: readonly [Z9Big, Z9Big, Z9Big]): [Z9Big, Z9Big, Z9Big] => [
    z9Div6(z9Add(z9Add(z9Mul(a[0], b[0]), z9Mul(a[1], b[2])), z9Mul(a[2], b[1]))),
    z9Div6(z9Add(z9Add(z9Mul(a[0], b[1]), z9Mul(a[1], b[0])), z9Mul(a[2], b[2]))),
    z9Div6(z9Add(z9Add(z9Mul(a[0], b[2]), z9Mul(a[1], b[1])), z9Mul(a[2], b[0]))),
  ]
  const uFwd: readonly [Z9Big, Z9Big, Z9Big] = [numC0, numC1, numC2]
  const uRev: readonly [Z9Big, Z9Big, Z9Big] = [numC0, numC2, numC1]
  let stZ9: [Z9Big, Z9Big, Z9Big] = [[6n, 0n, 0n, 0n, 0n, 0n], z9Zero, z9Zero]
  for (let k = 0; k < 6; k++) stZ9 = circMul(stZ9, uFwd)
  for (let k = 0; k < 6; k++) stZ9 = circMul(stZ9, uRev)
  const expectedId: Z9Big = [6n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i++) {
    assert(stZ9[0][i] === expectedId[i] && stZ9[1][i] === 0n && stZ9[2][i] === 0n, 'TS BigInt 6+6 reversal drifted')
  }

  // 4. Audit Rust QCA flags, empirical large-field defects & honest Tier-C Clay boundary
  assert(q.gf3_d1_d0_max_err === 0 && q.gf3_closed_bianchi_max_err === 0, 'Rust GF(3) Bianchi failed')
  assert(q.gf3_open7_bianchi_nonzero > 0 && q.gf3_gauss_comm_max_err === 0, 'Rust GF(3) Gauss/control failed')
  assert(q.q8_bianchi_all_pass && q.q8_misordered_control_fails, 'Rust Q8 Bianchi or control failed')
  assert(q.two_oct_vertices === 9 && q.two_oct_edges === 21 && q.two_oct_faces === 15, '2-octahedron counts mismatch')
  assert(q.lightcone_outside_comm_max === 0 && q.lightcone_inside_comm_max > 0.5, 'Light-cone separation failed')
  assert(q.z9_bigint_6plus6_reversal_exact_zero_drift && q.z9_unitarity_norm_sq_err < 1e-14, 'Z[zeta_9] beat failed')

  for (const r of art.scaling_runs) {
    if (r.lattice !== 'D4') continue
    assert(r.large_field_defects.length === 4, 'Expected 4 large-field defect thresholds on D4')
    for (let k = 1; k < r.large_field_defects.length; k++) {
      assert(
        r.large_field_defects[k]!.empirical_frac <= r.large_field_defects[k - 1]!.empirical_frac + 1e-12,
        'Large-field defect fraction must decrease monotonically with eps',
      )
    }
  }

  assert(art.tier_c_honest_boundary.clay_millennium_proved === false, 'Tier-C Clay proved flag must be false')
  assert(art.tier_c_honest_boundary.unconditional_continuum_gap_open === true, 'Tier-C open flag must be true')

  recordGate(
    'DYM-G4',
    'Tier A/C',
    '24-cell & octahedron axial-tree Hessian, weight-3 GF(3)/Q8/Z[zeta_9] QCA & Tier-C Clay boundary',
    true,
    `L_oct min=${tsOctMin.toFixed(4)} (>1/9), L_24cell (73x73) min=${ts24Min.toFixed(4)} (>0), GF(3)/Q8/BigInt 6+6 reversal 0 drift, Tier-C clay_millennium_proved=false`,
    t0,
  )
}

// =================================================================================================
// GATE 5: STRING-AWARE LEAN 4.35.0 STATIC AUDIT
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

function gate5StaticLeanAudit(): void {
  const t0 = performance.now()
  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Missing Lean module: ${LEAN_MODULE_PATH}`,
  )
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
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
      if (name === 'D4YangMillsMassGapAnd24CellGauge') hasSubNamespace = true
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
  assert(hasRootVibe && hasSubNamespace, 'Missing Vibe.D4YangMillsMassGapAnd24CellGauge namespace')

  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_dym_d4_triangular_mk_rg_positivity_and_scaling',
    'thm_dym_24cell_balaban_small_large_field_stability',
    'thm_dym_hurwitz_2t_2o_2i_su2_freezing_hierarchy',
    'thm_dym_gevp_variational_bound_and_cornell_sommer',
    'thm_dym_24cell_weight3_gauge_qca_bianchi_and_lightcone',
    'thm_dym_clay_constructive_rg_obstruction_and_scope',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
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
    ['deprecated-complex-import', new RegExp('Mathlib\\.Data\\.' + 'Complex\\.Basic')],
    ['deprecated-if-pos', new RegExp('\\bif_' + 'pos\\b')],
    ['deprecated-if-neg', new RegExp('\\bif_' + 'neg\\b')],
    ['deprecated-ite-cond', new RegExp('\\bite_cond_' + 'eq_true\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found in Lean module`)
  }
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected inside Lean comments or docstrings')

  recordGate(
    'DYM-G5',
    'Tier A',
    'String-aware Lean 4.35.0 static audit (6 thm_dym_* theorems, ASCII decl identifiers, 0 forbidden)',
    true,
    `6/6 headline theorems present, ${declIdentifiers.length} ASCII declaration identifiers, balanced scopes, 0 forbidden constructs, 0 comment semicolons`,
    t0,
  )
}

// =================================================================================================
// GATE 6: ZERO-DEP CARGO, FIXED-SEED DETERMINISM, 23-RULE HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const trimmed = rawLine.replace(/#.*$/, '').trim()
    if (trimmed.length === 0) continue
    if (trimmed.startsWith('[')) {
      inDeps =
        trimmed === '[dependencies]' ||
        trimmed === '[dev-dependencies]' ||
        trimmed === '[build-dependencies]'
      continue
    }
    if (inDeps) {
      throw new Error(`Forbidden external Cargo dependency entry: ${trimmed}`)
    }
  }
}

function extractLineComments(src: string): string {
  const out: string[] = []
  for (const line of src.split('\n')) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith('//')) out.push(trimmed)
  }
  return out.join('\n')
}

function gate6HygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)

  // Monte Carlo engine must use fixed-seed deterministic streams (zero rand crate / wall-clock seeding)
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

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-0\\d+', 'i')],
    ['timeless-fp-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['timeless-phase-cap', new RegExp('\\bPha' + 'se\\b')],
    ['timeless-frontier-cap', new RegExp('\\bFront' + 'ier\\b')],
    ['timeless-track-cap', new RegExp('\\bTra' + 'ck\\b')],
    ['timeless-workpkg-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['D4YangMillsMassGapAnd24CellGauge.lean', leanRaw],
    ['d4-ym-massgap-vibe-rust/Cargo.toml', cargoRaw],
    ['d4-ym-massgap-vibe-rust/src/main.rs', rustRaw],
    ['test/verify/d4-ym-massgap-vibe.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
  }

  const semiChar = String.fromCharCode(0x3b)
  assert(!extractLineComments(rustRaw).includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractLineComments(verifierRaw).includes(semiChar), 'Prose semicolon detected in verifier comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!rawArtifact.includes('-0.' + '0'), 'Negative zero (-0.0) detected in JSON artifact')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'DYM-G6',
    'Tier A/C',
    'Zero-dep Cargo, fixed-seed determinism, 23-rule hygiene scan & resource budgets',
    true,
    `0 external Cargo deps, 0 non-det RNG, 0 hygiene/em-dash/en-dash/prose-semicolon/-0.0 leaks across 5 files, wall=${wallMs.toFixed(0)} ms (<1500 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1GevpCornellAndScaling(rustArtifact, modeLabel)
gate2NativeD4MkRgAndLambda(rustArtifact)
gate3SubgroupBridge(rustArtifact)
gate4GaugeQcaAndBalaban(rustArtifact)
gate5StaticLeanAudit()
gate6HygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (d4-ym-massgap-vibe / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
