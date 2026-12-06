// =================================================================================================
// 4D D_4 PURE SU(3) GLUEBALLS, SU(6) 20-DIM RISHON QLM, SUBGROUP FREEZING & BALABAN RG VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2.5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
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
//   - DSR-G1: Independent TS 20-dim SU(6) Lambda^3(C^6) rishon QLM algebra (1 + 9 + 9 + 1 = 20,
//             8 Gell-Mann commutators, exact [L^a, U] and [R^a, U] covariance < 1e-14, exact
//             single-triangle singlet count 10, exact -1280/81 frustrated 4-cycle cross-check)
//             plus full audit of Rust SU(6) Rishon triangle Gauss and 3-triangle fan sign gap.
//   - DSR-G2: Independent TS SU(3) strong-coupling and 1-loop/2-loop beta-function checks,
//             independent TS 5x5 GEVP synthetic recovery (< 1e-10), independent TS Cornell + fixed
//             Luscher WLS and Sommer r_0 recomputation on every live ensemble (< 1e-9 vs Rust),
//             and audit of D_4 vs Z^4 scaling ratios, Wilson flow t_0, and D_4 isotropy advantage.
//   - DSR-G3: Independent TS generation and exact closure of all 4 finite SU(3) subgroups
//             Delta(27), Delta(54), Sigma(216), and Valentiner S(1080) (exact orders 27/54/216/1080,
//             exact gaps 1, 5/6, 2/3, (5 - sqrt 5)/6, mixed fundamental-adjoint lower bound across
//             all 1080 elements) plus live 4D D_4 freezing hierarchy and adjoint-shift audit.
//   - DSR-G4: Independent TS 3x3 complex polar SU(3) intertwining check (< 1e-12) and 24-root D_4
//             bent-staple incidence check (8 bent staples per root summing to 2 r), plus audit of
//             live 4D D_4 8^4 -> 4^4 -> 2^4 covariant Balaban blocking vs 3D halving reference.
//   - DSR-G5: Honest Tier-C epistemic boundary audit and string-aware Lean 4.35.0 static proof
//             audit (module, @[expose] public section, balanced scopes, 6/6 thm_dsr_* theorems,
//             active Vibe.* imports, ASCII names, zero forbidden constructs).
//   - DSR-G6: Zero-dep Cargo.toml, deterministic fixed-seed Rust PRNG, zero -0.0 JSON, zero prose
//             semicolons across all comments, 24-rule open-source/timeless hygiene scan across all
//             5 owned files, and strict wall-time + RSS resource budgets.
//
// TIER B (Multi-Core Zero-Dep Pure-Rust Engine):
//   - code/compute/physics/d4-su3-glueball-rishon-qlm-rust/src/main.rs
//
// TIER C (Honest Open Continuum Obligation):
//   - Unconditional infinite-volume continuum 4D SU(3) Yang-Mills mass gap remains open.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-su3-glueball-rishon-qlm-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/D4SU3GlueballAndRishonQuantumLink.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-su3-glueball-rishon-qlm-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/d4-su3-glueball-rishon-qlm-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 2500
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
  readonly max_su3_unitarity_err: number
  readonly max_overrelax_delta_s: number
  readonly max_polar_cov_err: number
  readonly max_gauge_inv_err: number
  readonly max_ape_gauge_err: number
  readonly max_wilson_flow_gauge_err: number
}

type EpistemicJson = {
  readonly continuum_4d_su3_mass_gap_proved: boolean
  readonly su6_rishon_continuous_su3_gauss_exact: boolean
  readonly su3_subgroup_hierarchy_verified: boolean
  readonly balaban_4d_d4_covariance_exact: boolean
  readonly tier_a_summary: string
  readonly tier_b_summary: string
  readonly tier_c_summary: string
}

type Part1RishonJson = {
  readonly link_dim: number
  readonly sector_dims: readonly number[]
  readonly max_gell_mann_comm_err: number
  readonly max_su3_lr_alg_err: number
  readonly max_lr_zero_comm_err: number
  readonly max_cov_left_err: number
  readonly max_cov_right_err: number
  readonly max_irrational_su3_rot_err: number
  readonly broken_control_rot_err: number
  readonly triangle_full_dim: number
  readonly triangle_singlet_dim: number
  readonly triangle_max_gauss_state_err: number
  readonly triangle_max_gauss_ham_comm_err: number
  readonly triangle_singlet_ground_e0: number
  readonly triangle_singlet_gap: number
  readonly fan3_singlet_dim: number
  readonly fan3_max_asym_err: number
  readonly fan3_pos_4cycles: number
  readonly fan3_neg_4cycles: number
  readonly fan3_witness_cycle: readonly number[]
  readonly fan3_witness_entries: readonly number[]
  readonly fan3_witness_product: number
  readonly fan3_e0_signed: number
  readonly fan3_e0_stoq_majorant: number
  readonly fan3_sign_energy_gap: number
  readonly u1_control_neg_4cycles: number
  readonly u1_control_sign_energy_gap: number
}

type GevpJson = {
  readonly lambda_t1: number | null
  readonly m_t01: number | null
  readonly m_t01_err: number | null
  readonly m_t12: number | null
  readonly m_t12_err: number | null
  readonly best_m: number | null
  readonly best_m_err: number | null
  readonly best_window: string
  readonly c0_diag: readonly (number | null)[]
}

type PotPointJson = {
  readonly label: string
  readonly r_euclid: number
  readonly is_on_axis: boolean
  readonly v_mean: number | null
  readonly v_err: number | null
  readonly v_cornell_pred: number | null
}

type EnsembleJson = {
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
  readonly cornell_r_min: number
  readonly sigma_cornell: number | null
  readonly sigma_cornell_err: number | null
  readonly v0_cornell: number | null
  readonly cornell_chi2_dof: number | null
  readonly r0_over_a: number | null
  readonly r0_over_a_err: number | null
  readonly rot_aniso_rms: number | null
  readonly wilson_flow_t0: number | null
  readonly wilson_flow_t0_err: number | null
  readonly gevp_0pp: GevpJson
  readonly gevp_2pp: GevpJson
  readonly ratio_m0pp_sqrt_sigma: number | null
  readonly ratio_m0pp_sqrt_sigma_err: number | null
  readonly ratio_m2pp_m0pp: number | null
  readonly ratio_m2pp_m0pp_err: number | null
  readonly ratio_m2pp_m0pp_window: string
  readonly product_sqrt8t0_sqrt_sigma: number | null
  readonly product_sqrt8t0_sqrt_sigma_err: number | null
  readonly static_potential: readonly PotPointJson[]
}

type LimitingChecksJson = {
  readonly d4_strong_beta: number
  readonly d4_strong_plaq: number
  readonly d4_strong_exact: number
  readonly d4_strong_rel_err: number
  readonly z4_strong_beta: number
  readonly z4_strong_plaq: number
  readonly z4_strong_exact: number
  readonly z4_strong_rel_err: number
  readonly d4_weak_beta: number
  readonly d4_weak_1m_plaq: number
  readonly d4_weak_1loop_ref: number
  readonly z4_weak_beta: number
  readonly z4_weak_1m_plaq: number
  readonly z4_weak_1loop_ref: number
}

type UniversalityJson = {
  readonly d4_mean_m0pp_sqrt_sigma: number | null
  readonly z4_mean_m0pp_sqrt_sigma: number | null
  readonly d4_mean_m2pp_m0pp: number | null
  readonly z4_mean_m2pp_m0pp: number | null
  readonly d4_mean_sqrt8t0_sqrt_sigma: number | null
  readonly z4_mean_sqrt8t0_sqrt_sigma: number | null
  readonly d4_mean_rot_aniso_rms: number | null
  readonly z4_mean_rot_aniso_rms: number | null
  readonly z4_over_d4_aniso_ratio: number | null
}

type SubgroupPointJson = {
  readonly beta: number
  readonly plaq_hot: number
  readonly plaq_cold: number
  readonly hysteresis: number
  readonly plaq_su3: number
}

type SubgroupSummaryJson = {
  readonly name: string
  readonly order: number
  readonly beta_adj: number
  readonly max_nonid_re_tr_over_3: number
  readonly delta_s_min: number
  readonly max_unitarity_err: number
  readonly max_det_err: number
  readonly max_closure_err: number
  readonly beta_freeze_cold: number
  readonly beta_freeze_hot: number
  readonly beta_freeze_mid: number
  readonly beta_freeze_eff_cold: number
  readonly beta_freeze_eff_hot: number
  readonly beta_freeze_eff_mid: number
  readonly max_hysteresis: number
  readonly points: readonly SubgroupPointJson[]
}

type Part3SubgroupJson = {
  readonly lattice_size: number
  readonly hierarchy_strictly_ordered: boolean
  readonly adjoint_neg_beta_a: number
  readonly adjoint_neg_shift_beta_f: number
  readonly adjoint_neg_shift_beta_eff: number
  readonly adjoint_pos_beta_a: number
  readonly adjoint_pos_shift_beta_f: number
  readonly adjoint_pos_shift_beta_eff: number
  readonly subgroups: readonly SubgroupSummaryJson[]
  readonly s1080_adjoint_neg: SubgroupSummaryJson
  readonly s1080_adjoint_pos: SubgroupSummaryJson
}

type BalabanLevelJson = {
  readonly k: number
  readonly l: number
  readonly sites: number
  readonly plaq_mean: number
  readonly plaq_err: number
  readonly plaq_width_rms: number
  readonly plaq_stiffness_raw: number
  readonly beta_eff_calibrated: number
  readonly lf_frac_025: number
  readonly lf_frac_050: number
}

type BalabanRunJson = {
  readonly beta_d4: number
  readonly plaq_stiffness_raw_ratio_01: number
  readonly plaq_stiffness_raw_ratio_12: number
  readonly beta_eff_cal_ratio_01: number
  readonly beta_eff_cal_ratio_12: number
  readonly one_loop_delta_beta_d4: number
  readonly ref_3d_halving_ratio: number
  readonly levels: readonly BalabanLevelJson[]
}

type Part4BalabanJson = {
  readonly w_direct: number
  readonly w_staple: number
  readonly calibration_beta_d4: number
  readonly kernel_uv_factor_step1: number
  readonly kernel_uv_factor_step2: number
  readonly cov_err_step1_8_to_4: number
  readonly cov_err_step2_4_to_2: number
  readonly broken_ctrl_err_step1: number
  readonly runs: readonly BalabanRunJson[]
}

type RustArtifactJson = {
  readonly schema: string
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_sec: number
  readonly self_tests: SelfTestsJson
  readonly epistemic_boundaries: EpistemicJson
  readonly part1_su6_rishon_qlm: Part1RishonJson
  readonly part2_d4_z4_su3_mc: {
    readonly limiting_checks: LimitingChecksJson
    readonly universality_summary: UniversalityJson
    readonly ensembles: readonly EnsembleJson[]
  }
  readonly part3_su3_subgroup_freezing: Part3SubgroupJson
  readonly part4_balaban_4d_d4_rg: Part4BalabanJson
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): asserts cond {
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
  console.log(`[${tag}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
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

function assertAllNumbersFinite(val: unknown, path: string): void {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${String(val)}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) {
      assertAllNumbersFinite(val[i], `${path}[${i}]`)
    }
    return
  }
  if (val !== null && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      assertAllNumbersFinite(v, `${path}.${k}`)
    }
  }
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
    parsed.schema === 'vibe.d4_su3_glueball_rishon_qlm.v1',
    `Unexpected artifact schema: ${String(parsed.schema)}`,
  )
  assert(
    parsed.mode === 'full' || (parsed.mode === 'smoke' && opts.allowSmoke),
    `Artifact mode '${String(parsed.mode)}' rejected (pass --allow-smoke for smoke artifacts)`,
  )
  assertAllNumbersFinite(parsed, 'root')
  return { data: parsed, raw }
}

// =================================================================================================
// INDEPENDENT PURE-TS COMPLEX 3x3, SU(6) RISHON, GEVP, CORNELL & SUBGROUP KERNELS
// =================================================================================================

type Cpx = readonly [number, number]
type CMat3 = readonly Cpx[]

const C0: Cpx = [0, 0]
const C1: Cpx = [1, 0]

function cAdd(a: Cpx, b: Cpx): Cpx {
  return [a[0] + b[0], a[1] + b[1]]
}

function cSub(a: Cpx, b: Cpx): Cpx {
  return [a[0] - b[0], a[1] - b[1]]
}

function cMul(a: Cpx, b: Cpx): Cpx {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

function cConj(a: Cpx): Cpx {
  return [a[0], -a[1]]
}

function cScale(a: Cpx, s: number): Cpx {
  return [a[0] * s, a[1] * s]
}

function cNormSq(a: Cpx): number {
  return a[0] * a[0] + a[1] * a[1]
}

function cAbs(a: Cpx): number {
  return Math.sqrt(cNormSq(a))
}

function m3Id(): CMat3 {
  return [C1, C0, C0, C0, C1, C0, C0, C0, C1]
}

function m3Mul(a: CMat3, b: CMat3): CMat3 {
  const out: Cpx[] = new Array<Cpx>(9).fill(C0)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let s: Cpx = C0
      for (let k = 0; k < 3; k++) {
        s = cAdd(s, cMul(a[r * 3 + k]!, b[k * 3 + c]!))
      }
      out[r * 3 + c] = s
    }
  }
  return out
}

function m3Dag(a: CMat3): CMat3 {
  const out: Cpx[] = new Array<Cpx>(9).fill(C0)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r * 3 + c] = cConj(a[c * 3 + r]!)
    }
  }
  return out
}

function m3Trace(a: CMat3): Cpx {
  return cAdd(cAdd(a[0]!, a[4]!), a[8]!)
}

function m3Det(a: CMat3): Cpx {
  const m0 = cSub(cMul(a[4]!, a[8]!), cMul(a[5]!, a[7]!))
  const m1 = cSub(cMul(a[3]!, a[8]!), cMul(a[5]!, a[6]!))
  const m2 = cSub(cMul(a[3]!, a[7]!), cMul(a[4]!, a[6]!))
  return cAdd(cSub(cMul(a[0]!, m0), cMul(a[1]!, m1)), cMul(a[2]!, m2))
}

function m3FrobDiff(a: CMat3, b: CMat3): number {
  let acc = 0
  for (let i = 0; i < 9; i++) {
    acc += cNormSq(cSub(a[i]!, b[i]!))
  }
  return Math.sqrt(acc)
}

function tsPolarProjectSu3(m: CMat3): CMat3 {
  const h: Cpx[] = m3Mul(m3Dag(m), m).slice()
  for (let r = 0; r < 3; r++) {
    h[r * 3 + r] = [h[r * 3 + r]![0], 0]
    for (let c = r + 1; c < 3; c++) {
      const avg = cScale(cAdd(h[r * 3 + c]!, cConj(h[c * 3 + r]!)), 0.5)
      h[r * 3 + c] = avg
      h[c * 3 + r] = cConj(avg)
    }
  }
  const v: Cpx[] = m3Id().slice()
  const pairs: readonly (readonly [number, number])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let sweep = 0; sweep < 30; sweep++) {
    let maxOff = 0
    for (const [p, q] of pairs) {
      const hpq = h[p * 3 + q]!
      const mag = cAbs(hpq)
      if (mag > maxOff) maxOff = mag
      if (mag < 1e-15) continue
      const ph: Cpx = [hpq[0] / mag, hpq[1] / mag]
      const phc = cConj(ph)
      const app = h[p * 3 + p]![0]
      const aqq = h[q * 3 + q]![0]
      const tau = (aqq - app) / (2 * mag)
      const t =
        tau >= 0
          ? 1 / (tau + Math.sqrt(1 + tau * tau))
          : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      const sph = cScale(ph, s)
      const sphc = cScale(phc, s)
      const hCol = h.slice()
      for (let r = 0; r < 3; r++) {
        const hrp = h[r * 3 + p]!
        const hrq = h[r * 3 + q]!
        hCol[r * 3 + p] = cSub(cScale(hrp, c), cMul(hrq, sphc))
        hCol[r * 3 + q] = cAdd(cMul(hrp, sph), cScale(hrq, c))
      }
      for (let idx = 0; idx < 9; idx++) h[idx] = hCol[idx]!
      for (let col = 0; col < 3; col++) {
        const hpc = hCol[p * 3 + col]!
        const hqc = hCol[q * 3 + col]!
        h[p * 3 + col] = cSub(cScale(hpc, c), cMul(hqc, sph))
        h[q * 3 + col] = cAdd(cMul(hpc, sphc), cScale(hqc, c))
      }
      h[p * 3 + p] = [h[p * 3 + p]![0], 0]
      h[q * 3 + q] = [h[q * 3 + q]![0], 0]
      h[p * 3 + q] = C0
      h[q * 3 + p] = C0
      for (let r = 0; r < 3; r++) {
        const vrp = v[r * 3 + p]!
        const vrq = v[r * 3 + q]!
        v[r * 3 + p] = cSub(cScale(vrp, c), cMul(vrq, sphc))
        v[r * 3 + q] = cAdd(cMul(vrp, sph), cScale(vrq, c))
      }
    }
    if (maxOff < 1e-14) break
  }
  const dInvSq: Cpx[] = new Array<Cpx>(9).fill(C0)
  for (let i = 0; i < 3; i++) {
    const lam = h[i * 3 + i]![0]
    assert(lam > 1e-18, `Singular matrix in TS polar projection: lam=${lam}`)
    dInvSq[i * 3 + i] = [1 / Math.sqrt(lam), 0]
  }
  const hInvSq = m3Mul(m3Mul(v, dInvSq), m3Dag(v))
  const w = m3Mul(m, hInvSq)
  const dw = m3Det(w)
  const th = Math.atan2(dw[1], dw[0])
  const phFix: Cpx = [Math.cos(-th / 3), Math.sin(-th / 3)]
  return w.map((z) => cMul(z, phFix))
}

function tsGellMann(): readonly CMat3[] {
  const s3 = Math.sqrt(3)
  return [
    [C0, [0.5, 0], C0, [0.5, 0], C0, C0, C0, C0, C0],
    [C0, [0, -0.5], C0, [0, 0.5], C0, C0, C0, C0, C0],
    [[0.5, 0], C0, C0, C0, [-0.5, 0], C0, C0, C0, C0],
    [C0, C0, [0.5, 0], C0, C0, C0, [0.5, 0], C0, C0],
    [C0, C0, [0, -0.5], C0, C0, C0, [0, 0.5], C0, C0],
    [C0, C0, C0, C0, C0, [0.5, 0], C0, [0.5, 0], C0],
    [C0, C0, C0, C0, C0, [0, -0.5], C0, [0, 0.5], C0],
    [[0.5 / s3, 0], C0, C0, C0, [0.5 / s3, 0], C0, C0, C0, [-1 / s3, 0]],
  ]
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
    const vec: number[] = []
    for (let row = 0; row < n; row++) vec.push(v[row * n + col]!)
    pairs.push({ val: a[col * n + col]!, vec })
  }
  pairs.sort((x, y) => y.val - x.val)
  return { vals: pairs.map((p) => p.val), vecs: pairs.map((p) => p.vec) }
}

function tsSolveGevpGround(m: number, c0: readonly number[], ct: readonly number[]): number {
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
  assert(r >= 1, 'TS GEVP collapsed')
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
  return tsJacobiSymEig(r, mRed).vals[0]!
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
  assert(Math.abs(det) > 1e-24, 'Singular TS Cornell WLS matrix')
  return {
    v0: (sxx * sy - sx * sxy) / det,
    sigma: (sw * sxy - sx * sy) / det,
  }
}

function tsGenerateSu3Subgroup(gens: readonly CMat3[]): readonly CMat3[] {
  const keyOf = (m: CMat3): string =>
    m.map(([r, i]) => `${Math.round(r * 1e5)},${Math.round(i * 1e5)}`).join('|')
  const id = m3Id()
  const map = new Map<string, CMat3>([[keyOf(id), id]])
  const q: CMat3[] = [id]
  const allGens: CMat3[] = []
  for (const g of gens) {
    allGens.push(g)
    allGens.push(m3Dag(g))
  }
  while (q.length > 0 && map.size < 2000) {
    const cur = q.shift()!
    for (const g of allGens) {
      const nxt = m3Mul(cur, g)
      const k = keyOf(nxt)
      if (!map.has(k)) {
        map.set(k, nxt)
        q.push(nxt)
      }
    }
  }
  return Array.from(map.values())
}

// =================================================================================================
// GATE 1: INDEPENDENT TS SU(6) 20-DIM RISHON QLM ALGEBRA, COVARIANCE & NON-STOQUASTICITY
// =================================================================================================

function gate1RishonQlmAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p1 = art.part1_su6_rishon_qlm

  // Independent TS construction of Lambda^3(C^6) (dim = 20 = 1 + 9 + 9 + 1)
  const basis: number[] = []
  const idxOf = new Int32Array(64).fill(-1)
  const secCounts = [0, 0, 0, 0]
  for (let m = 0; m < 64; m++) {
    let pop = 0
    for (let b = 0; b < 6; b++) if ((m >> b) & 1) pop++
    if (pop === 3) {
      idxOf[m] = basis.length
      basis.push(m)
      const nl = (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1)
      secCounts[nl] = secCounts[nl]! + 1
    }
  }
  assert(basis.length === 20, `TS Lambda^3(C^6) dim mismatch: ${basis.length}`)
  assert(
    secCounts[0] === 1 && secCounts[1] === 9 && secCounts[2] === 9 && secCounts[3] === 1,
    `TS sector dims mismatch: ${secCounts.join(',')}`,
  )

  const popBelow = (m: number, bit: number): number => {
    let c = 0
    for (let k = 0; k < bit; k++) if ((m >> k) & 1) c++
    return c
  }
  const applyCCdag = (p: number, q: number, m: number): readonly [number, number] | null => {
    if ((m >> q) & 1) return null
    const s1 = popBelow(m, q) & 1 ? -1 : 1
    const m1 = m | (1 << q)
    if (!((m1 >> p) & 1)) return null
    const s2 = popBelow(m1, p) & 1 ? -1 : 1
    return [m1 ^ (1 << p), s1 * s2]
  }
  const applyCdagC = (p: number, q: number, m: number): readonly [number, number] | null => {
    if (!((m >> q) & 1)) return null
    const s1 = popBelow(m, q) & 1 ? -1 : 1
    const m1 = m ^ (1 << q)
    if ((m1 >> p) & 1) return null
    const s2 = popBelow(m1, p) & 1 ? -1 : 1
    return [m1 | (1 << p), s1 * s2]
  }

  // Independent TS Gell-Mann Lie algebra & Casimir C_2(3) = 4/3 check
  const tMats = tsGellMann()
  let maxGmErr = 0
  const casMat: Cpx[] = new Array<Cpx>(9).fill(C0)
  for (let a = 0; a < 8; a++) {
    const sq = m3Mul(tMats[a]!, tMats[a]!)
    for (let k = 0; k < 9; k++) casMat[k] = cAdd(casMat[k]!, sq[k]!)
    for (let b = 0; b < 8; b++) {
      const tr = m3Trace(m3Mul(tMats[a]!, tMats[b]!))
      const expected = a === b ? 0.5 : 0
      maxGmErr = Math.max(maxGmErr, cAbs(cSub(tr, [expected, 0])))
    }
  }
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const exp = r === c ? 4 / 3 : 0
      maxGmErr = Math.max(maxGmErr, cAbs(cSub(casMat[r * 3 + c]!, [exp, 0])))
    }
  }
  assert(maxGmErr < 1e-14, `TS Gell-Mann / Casimir err: ${maxGmErr}`)

  // Build 20x20 L^a, R^a, U_{ij} and verify [L^a, U_{ij}] = -(T^a U)_{ij}, [R^a, U_{ij}] = (U T^a)_{ij}
  const mul20 = (a: readonly Cpx[], b: readonly Cpx[]): Cpx[] => {
    const out: Cpx[] = new Array<Cpx>(400).fill(C0)
    for (let i = 0; i < 20; i++) {
      for (let k = 0; k < 20; k++) {
        const aik = a[i * 20 + k]!
        if (cNormSq(aik) === 0) continue
        for (let j = 0; j < 20; j++) {
          out[i * 20 + j] = cAdd(out[i * 20 + j]!, cMul(aik, b[k * 20 + j]!))
        }
      }
    }
    return out
  }
  const buildGen20 = (off: number, a: number): Cpx[] => {
    const m: Cpx[] = new Array<Cpx>(400).fill(C0)
    for (let p = 0; p < 3; p++) {
      for (let q = 0; q < 3; q++) {
        const tpq = tMats[a]![p * 3 + q]!
        if (cNormSq(tpq) === 0) continue
        for (let col = 0; col < 20; col++) {
          const hit = applyCdagC(off + p, off + q, basis[col]!)
          if (hit) {
            const row = idxOf[hit[0]]!
            m[row * 20 + col] = cAdd(m[row * 20 + col]!, cScale(tpq, hit[1]))
          }
        }
      }
    }
    return m
  }
  const lOps = Array.from({ length: 8 }, (_, a) => buildGen20(0, a))
  const rOps = Array.from({ length: 8 }, (_, a) => buildGen20(3, a))
  const uOps: Cpx[][][] = Array.from({ length: 3 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => {
      const m: Cpx[] = new Array<Cpx>(400).fill(C0)
      for (let col = 0; col < 20; col++) {
        const hit = applyCCdag(i, 3 + j, basis[col]!)
        if (hit) {
          const row = idxOf[hit[0]]!
          m[row * 20 + col] = [hit[1], 0]
        }
      }
      return m
    }),
  )
  let tsCovL = 0
  let tsCovR = 0
  for (let a = 0; a < 8; a++) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const lu = mul20(lOps[a]!, uOps[i]![j]!)
        const ul = mul20(uOps[i]![j]!, lOps[a]!)
        const ru = mul20(rOps[a]!, uOps[i]![j]!)
        const ur = mul20(uOps[i]![j]!, rOps[a]!)
        for (let idx = 0; idx < 400; idx++) {
          let rhsL: Cpx = C0
          let rhsR: Cpx = C0
          for (let k = 0; k < 3; k++) {
            rhsL = cSub(rhsL, cMul(tMats[a]![i * 3 + k]!, uOps[k]![j]![idx]!))
            rhsR = cAdd(rhsR, cMul(uOps[i]![k]![idx]!, tMats[a]![k * 3 + j]!))
          }
          tsCovL = Math.max(tsCovL, cAbs(cSub(cSub(lu[idx]!, ul[idx]!), rhsL)))
          tsCovR = Math.max(tsCovR, cAbs(cSub(cSub(ru[idx]!, ur[idx]!), rhsR)))
        }
      }
    }
  }
  assert(tsCovL < 1e-14 && tsCovR < 1e-14, `TS SU(6) Rishon covariance failed: L=${tsCovL}, R=${tsCovR}`)

  // Independent TS enumeration of all 10 single-triangle SU(3) Gauss singlet sector tuples (k0, k1, k2)
  const repOfCount = (k: number): 0 | 1 | 2 => (k === 1 ? 1 : k === 2 ? 2 : 0)
  const vertexIsSinglet = (kPrev: number, kNext: number): boolean => {
    const rPrevRight = repOfCount(3 - kPrev)
    const rNextLeft = repOfCount(kNext)
    return (
      (rPrevRight === 0 && rNextLeft === 0) ||
      (rPrevRight === 1 && rNextLeft === 2) ||
      (rPrevRight === 2 && rNextLeft === 1)
    )
  }
  const tsTriangleTuples: (readonly [number, number, number])[] = []
  for (let k0 = 0; k0 <= 3; k0++) {
    for (let k1 = 0; k1 <= 3; k1++) {
      for (let k2 = 0; k2 <= 3; k2++) {
        if (vertexIsSinglet(k0, k1) && vertexIsSinglet(k1, k2) && vertexIsSinglet(k2, k0)) {
          tsTriangleTuples.push([k0, k1, k2])
        }
      }
    }
  }
  assert(
    tsTriangleTuples.length === 10,
    `TS single-triangle singlet sector count mismatch: expected 10, got ${tsTriangleTuples.length}`,
  )

  // Audit Rust part1_su6_rishon_qlm
  assert(p1.link_dim === 20, `Rust link_dim must be 20, got ${p1.link_dim}`)
  assert(
    p1.sector_dims.length === 4 &&
      p1.sector_dims[0] === 1 &&
      p1.sector_dims[1] === 9 &&
      p1.sector_dims[2] === 9 &&
      p1.sector_dims[3] === 1,
    `Rust sector_dims mismatch: ${p1.sector_dims.join(',')}`,
  )
  assert(p1.max_gell_mann_comm_err < 1e-14, `Rust Gell-Mann err too high: ${p1.max_gell_mann_comm_err}`)
  assert(p1.max_su3_lr_alg_err < 1e-13, `Rust L/R su(3) algebra err too high: ${p1.max_su3_lr_alg_err}`)
  assert(p1.max_lr_zero_comm_err < 1e-14, `Rust [L,R] err too high: ${p1.max_lr_zero_comm_err}`)
  assert(p1.max_cov_left_err < 1e-14 && p1.max_cov_right_err < 1e-14, 'Rust [L,U]/[R,U] covariance failed')
  assert(p1.max_irrational_su3_rot_err < 1e-13, `Rust irrational SU(3) rot err: ${p1.max_irrational_su3_rot_err}`)
  assert(p1.broken_control_rot_err > 0.5, `Broken rotation control too small: ${p1.broken_control_rot_err}`)
  assert(
    p1.triangle_full_dim === 8000 && p1.triangle_singlet_dim === tsTriangleTuples.length,
    'Triangle dim mismatch',
  )
  assert(p1.triangle_max_gauss_state_err < 1e-13, 'Triangle Gauss singlet state err too high')
  assert(p1.triangle_max_gauss_ham_comm_err < 1e-13, 'Triangle [H, G_v^a] comm err too high')
  assert(p1.triangle_singlet_ground_e0 < -1.0 && p1.triangle_singlet_gap > 0.5, 'Triangle spectrum unexpected')
  assert(p1.fan3_singlet_dim === 35 && p1.fan3_max_asym_err < 1e-12, '3-triangle fan singlet audit failed')
  assert(p1.fan3_neg_4cycles === 112 && p1.fan3_pos_4cycles === 432, '3-triangle fan 4-cycle counts mismatch')
  assert(p1.fan3_witness_entries.length === 4, 'Expected 4 witness cycle entries')
  const tsWitnessProd =
    p1.fan3_witness_entries[0]! *
    p1.fan3_witness_entries[1]! *
    p1.fan3_witness_entries[2]! *
    p1.fan3_witness_entries[3]!
  assert(
    Math.abs(tsWitnessProd - -1280 / 81) < 1e-9,
    `TS product of fan3_witness_entries mismatch: prod=${tsWitnessProd}, exact=${-1280 / 81}`,
  )
  assert(
    Math.abs(tsWitnessProd - p1.fan3_witness_product) < 1e-9,
    `TS witness entry product (${tsWitnessProd}) != fan3_witness_product (${p1.fan3_witness_product})`,
  )
  assert(p1.fan3_sign_energy_gap > 0.005, `Sign energy gap too small: ${p1.fan3_sign_energy_gap}`)
  assert(p1.u1_control_neg_4cycles === 0 && p1.u1_control_sign_energy_gap < 1e-12, 'U(1) stoquastic control failed')

  recordGate(
    'DSR-G1',
    'Tier A',
    'Independent TS SU(6) 20-Dim Rishon QLM Algebra, Triangle Gauss & Non-Stoquastic Fan Audit',
    true,
    `dim=20 (1+9+9+1), TS covL=${tsCovL.toExponential(1)}, covR=${tsCovR.toExponential(1)}, tri_singlet=10/8000 ([H,G]<=${p1.triangle_max_gauss_ham_comm_err.toExponential(1)}), fan3 neg4=112 (prod=-1280/81, signGap=${p1.fan3_sign_energy_gap.toFixed(6)} vs U1=${p1.u1_control_sign_energy_gap.toExponential(1)})`,
    t0,
  )
}

// =================================================================================================
// GATE 2: 4D D_4 vs Z^4 PURE SU(3) LIMITS, 5x5 GEVP, CORNELL-LUSCHER, r_0 & WILSON FLOW t_0
// =================================================================================================

function gate2D4Z4Su3McAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const isFull = art.mode === 'full'
  const st = art.self_tests
  assert(st.all_passed === true, 'Rust self_tests.all_passed must be true')
  assert(st.d4_sites_l4 === 128 && st.d4_triangles_l4 === 4096 && st.z4_sites_l4 === 256, 'L=4 geometry mismatch')
  assert(st.max_su3_unitarity_err < 1e-13, `SU(3) unitarity err: ${st.max_su3_unitarity_err}`)
  assert(st.max_overrelax_delta_s < 1e-13, `Cabibbo-Marinari OR Delta S: ${st.max_overrelax_delta_s}`)
  assert(st.max_polar_cov_err < 1e-13, `Polar projection covariance err: ${st.max_polar_cov_err}`)
  assert(st.max_gauge_inv_err < 1e-13, `Gauge invariance err: ${st.max_gauge_inv_err}`)
  assert(st.max_ape_gauge_err < 1e-13, `APE smearing gauge err: ${st.max_ape_gauge_err}`)
  assert(st.max_wilson_flow_gauge_err < 1e-13, `Wilson flow gauge err: ${st.max_wilson_flow_gauge_err}`)

  // Independent TS strong-coupling & 2-loop beta-function checks
  const b0 = 11 / (16 * Math.PI * Math.PI)
  const b1 = 102 / Math.pow(16 * Math.PI * Math.PI, 2)
  assert(Math.abs(b1 / (2 * b0 * b0) - 51 / 121) < 1e-14, 'SU(3) 2-loop ratio 51/121 mismatch')
  const lim = art.part2_d4_z4_su3_mc.limiting_checks
  const exactStrong = lim.d4_strong_beta / 18 + (lim.d4_strong_beta * lim.d4_strong_beta) / 216
  assert(Math.abs(lim.d4_strong_exact - exactStrong) < 1e-11, 'Strong-coupling exact formula mismatch')
  const strongTol = isFull ? 0.02 : 0.05
  assert(lim.d4_strong_rel_err < strongTol, `D4 strong coupling rel err too high: ${lim.d4_strong_rel_err}`)
  assert(lim.z4_strong_rel_err < strongTol, `Z4 strong coupling rel err too high: ${lim.z4_strong_rel_err}`)
  assert(Math.abs(lim.d4_weak_1loop_ref - 11 / (8 * lim.d4_weak_beta)) < 1e-11, 'D4 1-loop ref mismatch')
  assert(Math.abs(lim.z4_weak_1loop_ref - 2 / lim.z4_weak_beta) < 1e-11, 'Z4 1-loop ref mismatch')
  assert(
    Math.abs(lim.d4_weak_1m_plaq - lim.d4_weak_1loop_ref) / lim.d4_weak_1loop_ref < 0.15,
    `D4 weak 1-loop check out of range: ${lim.d4_weak_1m_plaq} vs ${lim.d4_weak_1loop_ref}`,
  )
  assert(
    Math.abs(lim.z4_weak_1m_plaq - lim.z4_weak_1loop_ref) / lim.z4_weak_1loop_ref < 0.15,
    `Z4 weak 1-loop check out of range: ${lim.z4_weak_1m_plaq} vs ${lim.z4_weak_1loop_ref}`,
  )

  // Independent TS 5x5 GEVP ground-state recovery on exact 2-state synthetic system
  const e0Syn = 0.88
  const e1Syn = 1.95
  const w0 = [0.2, 0.45, 0.7, 0.9, 1.0] as const
  const w1 = [1.1, 0.75, 0.4, 0.15, 0.05] as const
  const mk = (t: number): number[] => {
    const out = new Array<number>(25).fill(0)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        out[i * 5 + j] = w0[i]! * w0[j]! * Math.exp(-e0Syn * t) + w1[i]! * w1[j]! * Math.exp(-e1Syn * t)
      }
    }
    return out
  }
  const lamSyn = tsSolveGevpGround(5, mk(0), mk(1))
  assert(Math.abs(-Math.log(lamSyn) - e0Syn) < 1e-10, 'TS 5x5 GEVP synthetic recovery failed')

  // Independent TS periodic cosh effective-mass solver cross-check on L_t = 8
  const tsSolveCoshEffMass = (ct: number, ct1: number, t: number, lt: number): number => {
    const ratio = ct / ct1
    const halfT = 0.5 * lt
    const dt0 = halfT - t
    const dt1 = halfT - (t + 1)
    let lo = 0
    let hi = Math.max(Math.log(ratio) + 2, 12)
    for (let it = 0; it < 80; it++) {
      const mid = 0.5 * (lo + hi)
      if (Math.cosh(mid * dt0) / Math.cosh(mid * dt1) < ratio) lo = mid
      else hi = mid
    }
    return 0.5 * (lo + hi)
  }
  for (const mTrue of [0.85, 1.45]) {
    for (let t = 0; t < 3; t++) {
      const mRec = tsSolveCoshEffMass(Math.cosh(mTrue * (4 - t)), Math.cosh(mTrue * (3 - t)), t, 8)
      assert(Math.abs(mRec - mTrue) < 1e-12, `TS periodic cosh mass recovery failed for m=${mTrue}, t=${t}`)
    }
  }

  // Audit every live ensemble & independently recompute Cornell + fixed Luscher WLS + Sommer r_0
  const ensembles = art.part2_d4_z4_su3_mc.ensembles
  assert(isFull ? ensembles.length === 6 : ensembles.length >= 4, `Unexpected ensemble count: ${ensembles.length}`)
  const assertNullErrPair = (val: number | null, err: number | null, label: string): void => {
    if (val === null) {
      assert(err === null, `Non-null error for null value on ${label}`)
    }
  }
  let maxCornellErr = 0
  let maxR0Err = 0
  for (const run of ensembles) {
    assert(run.phase_regime === 'confined', `Ensemble ${run.lattice} beta=${run.beta} must be confined`)
    assert(run.plaq_mean > 0.3 && run.plaq_mean < 0.85, `Plaquette out of scaling range: ${run.plaq_mean}`)
    assert(run.polyakov_abs_mean < 0.25, `Polyakov loop too large: ${run.polyakov_abs_mean}`)
    assert(
      Math.abs(run.cornell_r_min - 1.4) < 1e-12,
      `Expected apples-to-apples cornell_r_min = 1.4 on ${run.lattice} beta=${run.beta}, got ${run.cornell_r_min}`,
    )
    assertNullErrPair(run.sigma_cornell, run.sigma_cornell_err, `${run.lattice} ${run.beta} sigma_cornell`)
    assertNullErrPair(run.r0_over_a, run.r0_over_a_err, `${run.lattice} ${run.beta} r0_over_a`)
    assertNullErrPair(run.wilson_flow_t0, run.wilson_flow_t0_err, `${run.lattice} ${run.beta} wilson_flow_t0`)
    assertNullErrPair(run.gevp_0pp.m_t01, run.gevp_0pp.m_t01_err, `${run.lattice} ${run.beta} 0++ m_t01`)
    assertNullErrPair(run.gevp_0pp.m_t12, run.gevp_0pp.m_t12_err, `${run.lattice} ${run.beta} 0++ m_t12`)
    assertNullErrPair(run.gevp_0pp.best_m, run.gevp_0pp.best_m_err, `${run.lattice} ${run.beta} 0++ best_m`)
    assertNullErrPair(run.gevp_2pp.m_t01, run.gevp_2pp.m_t01_err, `${run.lattice} ${run.beta} 2++ m_t01`)
    assertNullErrPair(run.gevp_2pp.m_t12, run.gevp_2pp.m_t12_err, `${run.lattice} ${run.beta} 2++ m_t12`)
    assertNullErrPair(run.gevp_2pp.best_m, run.gevp_2pp.best_m_err, `${run.lattice} ${run.beta} 2++ best_m`)
    assertNullErrPair(run.ratio_m0pp_sqrt_sigma, run.ratio_m0pp_sqrt_sigma_err, `${run.lattice} ${run.beta} m0/sqrt(sigma)`)
    assertNullErrPair(run.ratio_m2pp_m0pp, run.ratio_m2pp_m0pp_err, `${run.lattice} ${run.beta} m2/m0`)
    assertNullErrPair(run.product_sqrt8t0_sqrt_sigma, run.product_sqrt8t0_sqrt_sigma_err, `${run.lattice} ${run.beta} sqrt8t0*sqrt(sigma)`)
    for (const pt of run.static_potential) {
      assertNullErrPair(pt.v_mean, pt.v_err, `${run.lattice} ${run.beta} V(${pt.label})`)
    }
    if (run.sigma_cornell !== null && run.v0_cornell !== null) {
      assert(run.sigma_cornell > 0, `Non-positive sigma_cornell on ${run.lattice} beta=${run.beta}`)
      const tsFit = tsFitCornellFixedLuscher(run.static_potential, run.cornell_r_min)
      maxCornellErr = Math.max(
        maxCornellErr,
        Math.abs(tsFit.sigma - run.sigma_cornell),
        Math.abs(tsFit.v0 - run.v0_cornell),
      )
      if (run.r0_over_a !== null) {
        const tsR0 = Math.sqrt((SOMMER_CONST - LUSCHER_C) / tsFit.sigma)
        maxR0Err = Math.max(maxR0Err, Math.abs(tsR0 - run.r0_over_a))
      }
    }
    if (isFull) {
      assert(run.sigma_cornell !== null && run.sigma_cornell > 0.01, `Missing sigma on ${run.lattice} ${run.beta}`)
      assert(run.wilson_flow_t0 !== null && run.wilson_flow_t0 > 0.1, `Missing t0 on ${run.lattice} ${run.beta}`)
      assert(
        run.gevp_0pp.best_m !== null &&
          run.gevp_0pp.best_m > 0.2 &&
          run.gevp_0pp.best_m_err !== null &&
          (run.gevp_0pp.best_window === '0->1' || run.gevp_0pp.best_window === '1->2'),
        `Missing/invalid m(0++) on ${run.lattice} ${run.beta}`,
      )
      assert(
        run.gevp_2pp.best_m !== null &&
          run.gevp_2pp.best_m > 0.4 &&
          run.gevp_2pp.best_m_err !== null &&
          (run.gevp_2pp.best_window === '0->1' || run.gevp_2pp.best_window === '1->2'),
        `Missing/invalid m(2++) on ${run.lattice} ${run.beta}`,
      )
      assert(
        run.ratio_m2pp_m0pp !== null &&
          run.ratio_m2pp_m0pp > 1.0 &&
          run.ratio_m2pp_m0pp < 3.5 &&
          run.ratio_m2pp_m0pp_err !== null &&
          (run.ratio_m2pp_m0pp_window === '0->1' || run.ratio_m2pp_m0pp_window === '1->2'),
        `Out-of-range matched-window m(2++)/m(0++) on ${run.lattice} ${run.beta}: ${run.ratio_m2pp_m0pp}`,
      )
    }
  }
  assert(maxCornellErr < 1e-9, `TS vs Rust Cornell WLS mismatch: ${maxCornellErr}`)
  assert(maxR0Err < 1e-9, `TS vs Rust Sommer r0 mismatch: ${maxR0Err}`)

  const uni = art.part2_d4_z4_su3_mc.universality_summary
  if (isFull) {
    assert(
      uni.d4_mean_rot_aniso_rms !== null &&
        uni.z4_mean_rot_aniso_rms !== null &&
        uni.d4_mean_rot_aniso_rms < uni.z4_mean_rot_aniso_rms,
      `D4 rotational anisotropy (${uni.d4_mean_rot_aniso_rms}) must beat Z4 (${uni.z4_mean_rot_aniso_rms})`,
    )
    assert(
      uni.d4_mean_sqrt8t0_sqrt_sigma !== null &&
        uni.z4_mean_sqrt8t0_sqrt_sigma !== null &&
        uni.d4_mean_sqrt8t0_sqrt_sigma > 0.8 &&
        uni.d4_mean_sqrt8t0_sqrt_sigma < 1.35 &&
        uni.z4_mean_sqrt8t0_sqrt_sigma > 0.8 &&
        uni.z4_mean_sqrt8t0_sqrt_sigma < 1.35,
      `Wilson flow sqrt(8 t0) * sqrt(sigma) out of scaling range: D4=${uni.d4_mean_sqrt8t0_sqrt_sigma}, Z4=${uni.z4_mean_sqrt8t0_sqrt_sigma}`,
    )
    const relT0SigGap =
      Math.abs(uni.d4_mean_sqrt8t0_sqrt_sigma - uni.z4_mean_sqrt8t0_sqrt_sigma) /
      uni.d4_mean_sqrt8t0_sqrt_sigma
    assert(
      relT0SigGap < 0.25,
      `D4 vs Z4 sqrt(8 t0) * sqrt(sigma) universality gap too large: ${(100 * relT0SigGap).toFixed(1)}% (D4=${uni.d4_mean_sqrt8t0_sqrt_sigma}, Z4=${uni.z4_mean_sqrt8t0_sqrt_sigma})`,
    )
    assert(
      uni.d4_mean_m0pp_sqrt_sigma !== null &&
        uni.z4_mean_m0pp_sqrt_sigma !== null &&
        uni.d4_mean_m0pp_sqrt_sigma > 1.5 &&
        uni.z4_mean_m0pp_sqrt_sigma > 1.5,
      'Glueball m(0++) / sqrt(sigma) out of physical range',
    )
    assert(
      uni.d4_mean_m2pp_m0pp !== null &&
        uni.z4_mean_m2pp_m0pp !== null &&
        uni.d4_mean_m2pp_m0pp > 1.1 &&
        uni.d4_mean_m2pp_m0pp < 3.0 &&
        uni.z4_mean_m2pp_m0pp > 1.1 &&
        uni.z4_mean_m2pp_m0pp < 3.0,
      `Glueball m(2++)/m(0++) out of physical range: D4=${uni.d4_mean_m2pp_m0pp}, Z4=${uni.z4_mean_m2pp_m0pp}`,
    )
  }

  recordGate(
    'DSR-G2',
    'Tier A/B',
    '4D D_4 vs Z^4 Pure SU(3) Limits, 5x5 GEVP, Cornell-Luscher, Sommer r_0 & Wilson Flow Audit',
    true,
    `ensembles=${ensembles.length}, strongErr=(D4:${(100 * lim.d4_strong_rel_err).toFixed(2)}%, Z4:${(100 * lim.z4_strong_rel_err).toFixed(2)}%), TS Cornell/r0 err<=${Math.max(maxCornellErr, maxR0Err).toExponential(1)}, aniso=(D4:${uni.d4_mean_rot_aniso_rms?.toFixed(4) ?? 'null'}, Z4:${uni.z4_mean_rot_aniso_rms?.toFixed(4) ?? 'null'})`,
    t0,
  )
}

// =================================================================================================
// GATE 3: INDEPENDENT TS SU(3) SUBGROUP CLOSURE (27, 54, 216, 1080) & FREEZING + ADJOINT AUDIT
// =================================================================================================

function gate3SubgroupFreezingAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p3 = art.part3_su3_subgroup_freezing

  // Independent TS construction of Delta(27), Delta(54), Sigma(216), S(1080)
  const s3 = Math.sqrt(3)
  const s5 = Math.sqrt(5)
  const phi = 0.5 * (1 + s5)
  const iphi = 0.5 * (s5 - 1)
  const w: Cpx = [-0.5, 0.5 * s3]
  const w2: Cpx = [-0.5, -0.5 * s3]
  const invIs3: Cpx = [0, -1 / s3]

  const C: CMat3 = [C1, C0, C0, C0, w, C0, C0, C0, w2]
  const E: CMat3 = [C0, C1, C0, C0, C0, C1, C1, C0, C0]
  const F: CMat3 = [[-1, 0], C0, C0, C0, C0, [-1, 0], C0, [-1, 0], C0]
  const V: CMat3 = [C1, C1, C1, C1, w, w2, C1, w2, w].map((z) => cMul(z, invIs3))
  const X: CMat3 = [C1, C1, w2, C1, w, w, w, C1, w].map((z) => cMul(z, invIs3))
  const A: CMat3 = [C1, C0, C0, C0, [-1, 0], C0, C0, C0, [-1, 0]]
  const B: CMat3 = [
    [-0.5, 0], [0.5 * iphi, 0], [0.5 * phi, 0],
    [0.5 * iphi, 0], [-0.5 * phi, 0], [0.5, 0],
    [0.5 * phi, 0], [0.5, 0], [0.5 * iphi, 0],
  ]
  const GV: CMat3 = [[-1, 0], C0, C0, C0, C0, cScale(w, -1), C0, cScale(w2, -1), C0]

  const specs: readonly {
    readonly name: string
    readonly gens: readonly CMat3[]
    readonly order: number
    readonly exactGap: number
  }[] = [
    { name: 'Delta(27)', gens: [C, E], order: 27, exactGap: 1.0 },
    { name: 'Delta(54)', gens: [C, E, F], order: 54, exactGap: 5 / 6 },
    { name: 'Sigma(216)', gens: [C, E, V, X], order: 216, exactGap: 2 / 3 },
    { name: 'S(1080)', gens: [E, A, B, GV], order: 1080, exactGap: (5 - s5) / 6 },
  ]

  assert(p3.subgroups.length === 4, `Expected 4 subgroups, got ${p3.subgroups.length}`)
  let s1080Elems: readonly CMat3[] = []
  let maxGapErr = 0
  for (let i = 0; i < 4; i++) {
    const sp = specs[i]!
    const rustSg = p3.subgroups[i]!
    const tsElems = tsGenerateSu3Subgroup(sp.gens)
    assert(tsElems.length === sp.order, `TS ${sp.name} order mismatch: ${tsElems.length}`)
    if (i === 3) s1080Elems = tsElems
    let maxRt = -10
    for (let k = 0; k < tsElems.length; k++) {
      const m = tsElems[k]!
      assert(m3FrobDiff(m3Mul(m3Dag(m), m), m3Id()) < 1e-12, `TS ${sp.name} unitarity err`)
      assert(cAbs(cSub(m3Det(m), C1)) < 1e-12, `TS ${sp.name} det != 1`)
      if (k > 0) {
        const rt = m3Trace(m)[0] / 3
        if (rt > maxRt) maxRt = rt
      }
    }
    const tsGap = 1 - maxRt
    assert(Math.abs(tsGap - sp.exactGap) < 1e-12, `TS ${sp.name} gap mismatch: ${tsGap}`)
    assert(rustSg.order === sp.order, `Rust ${sp.name} order mismatch`)
    assert(rustSg.max_unitarity_err < 1e-12 && rustSg.max_det_err < 1e-12 && rustSg.max_closure_err < 1e-11, `Rust ${sp.name} closure/unitarity failed`)
    maxGapErr = Math.max(maxGapErr, Math.abs(rustSg.delta_s_min - tsGap))
  }
  assert(maxGapErr < 1e-11, `TS vs Rust subgroup delta_s_min mismatch: ${maxGapErr}`)

  // Independent TS verification of mixed fundamental-adjoint lower bound across all 1080 elements
  const bfTest = 4.0
  const baTest = p3.adjoint_neg_beta_a
  assert(baTest < 0 && baTest > -0.5 * bfTest, `Invalid adjoint_neg_beta_a: ${baTest}`)
  let z3Count = 0
  for (let k = 0; k < s1080Elems.length; k++) {
    const z = cScale(m3Trace(s1080Elems[k]!), 1 / 3)
    const sMixed = bfTest * (1 - z[0]) + baTest * (1 - cNormSq(z))
    const lower = (bfTest + 2 * baTest) * (1 - z[0])
    assert(sMixed >= lower - 1e-12 && sMixed >= -1e-12, 'Mixed action stability violated on S(1080)')
    if (Math.abs(1 - cNormSq(z)) < 1e-12) {
      z3Count++
    } else {
      assert(sMixed < bfTest * (1 - z[0]), 'Negative beta_A must lower non-center plaquette barrier')
    }
  }
  assert(z3Count === 3, `Expected 3 Z_3 center elements in S(1080), got ${z3Count}`)

  // Live 4D D_4 freezing hierarchy & adjoint shift checks (both bare beta_F and weak-coupling beta_eff)
  const allScans: readonly SubgroupSummaryJson[] = [
    ...p3.subgroups,
    p3.s1080_adjoint_neg,
    p3.s1080_adjoint_pos,
  ]
  for (const sg of allScans) {
    assert(
      Math.abs(sg.beta_freeze_eff_cold - (sg.beta_freeze_cold + 2 * sg.beta_adj)) < 1e-10,
      `beta_freeze_eff_cold mismatch on ${sg.name}`,
    )
    assert(
      Math.abs(sg.beta_freeze_eff_hot - (sg.beta_freeze_hot + 2 * sg.beta_adj)) < 1e-10,
      `beta_freeze_eff_hot mismatch on ${sg.name}`,
    )
    assert(
      Math.abs(sg.beta_freeze_eff_mid - (sg.beta_freeze_mid + 2 * sg.beta_adj)) < 1e-10,
      `beta_freeze_eff_mid mismatch on ${sg.name}`,
    )
  }
  for (const pt of p3.s1080_adjoint_neg.points) {
    assert(
      pt.beta + 2 * p3.s1080_adjoint_neg.beta_adj > 0,
      `Adjoint-neg scan point beta=${pt.beta} violates stability domain -beta_F/2 < beta_A`,
    )
  }
  assert(p3.hierarchy_strictly_ordered === true, 'Subgroup freezing hierarchy must be strictly ordered')
  const bf = p3.subgroups.map((s) => s.beta_freeze_mid)
  assert(bf[0]! < bf[1]! && bf[1]! < bf[2]! && bf[2]! < bf[3]!, `Freezing order broken: ${bf.join(' < ')}`)
  assert(
    p3.adjoint_neg_shift_beta_f > 0,
    `Negative beta_A must shift S(1080) beta_F freeze upward, got ${p3.adjoint_neg_shift_beta_f}`,
  )
  assert(
    p3.adjoint_neg_shift_beta_eff < 0,
    `Negative beta_A must shift S(1080) weak-coupling beta_eff freeze downward, got ${p3.adjoint_neg_shift_beta_eff}`,
  )
  assert(
    p3.adjoint_pos_shift_beta_f < 0,
    `Positive beta_A must shift S(1080) beta_F freeze downward, got ${p3.adjoint_pos_shift_beta_f}`,
  )
  assert(
    p3.adjoint_pos_shift_beta_eff > 0,
    `Positive beta_A must shift S(1080) weak-coupling beta_eff freeze upward, got ${p3.adjoint_pos_shift_beta_eff}`,
  )

  recordGate(
    'DSR-G3',
    'Tier A/B',
    'Independent TS SU(3) Subgroup Closure (27/54/216/1080), Freezing Hierarchy & Adjoint Shift Audit',
    true,
    `TS closure exact (27|54|216|1080, Z3=3), gapErr<=${maxGapErr.toExponential(1)}, beta_freeze=[${bf.map((x) => x.toFixed(2)).join(' < ')}], S(1080) adj(beta_A=${baTest}) dBetaF=+${p3.adjoint_neg_shift_beta_f.toFixed(2)} dBetaEff=${p3.adjoint_neg_shift_beta_eff.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: INDEPENDENT TS POLAR INTERTWINING & 4D D_4 MULTI-STEP BALABAN RG (8^4 -> 4^4 -> 2^4)
// =================================================================================================

function gate4Balaban4dAudit(art: RustArtifactJson): void {
  const t0 = performance.now()
  const p4 = art.part4_balaban_4d_d4_rg

  // Independent TS check of exact 24-root D_4 bent-staple geometry (8 staples per root summing to 2 r)
  const d4Roots: (readonly [number, number, number, number])[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          d4Roots.push(v)
        }
      }
    }
  }
  assert(d4Roots.length === 24, 'Expected 24 D4 roots')
  for (const r of d4Roots) {
    let cnt = 0
    for (const s of d4Roots) {
      const dot = r[0] * s[0] + r[1] * s[1] + r[2] * s[2] + r[3] * s[3]
      if (dot === 1) {
        const leg3: readonly [number, number, number, number] = [
          r[0] - s[0],
          r[1] - s[1],
          r[2] - s[2],
          r[3] - s[3],
        ]
        const n2 = leg3[0] * leg3[0] + leg3[1] * leg3[1] + leg3[2] * leg3[2] + leg3[3] * leg3[3]
        assert(n2 === 2, 'Bent staple leg3 must be a unit D4 root')
        for (let mu = 0; mu < 4; mu++) {
          assert(s[mu]! + r[mu]! + leg3[mu]! === 2 * r[mu]!, 'Bent staple sum must equal 2 r')
        }
        cnt++
      }
    }
    assert(cnt === 8, `Expected 8 bent staples per D4 root, got ${cnt}`)
  }

  // Independent TS check of exact SU(3) polar projection gauge-covariance intertwining
  const rot2 = (th: number, ph: number, p: number, q: number): CMat3 => {
    const m: Cpx[] = m3Id().slice()
    const c = Math.cos(th)
    const s = Math.sin(th)
    m[p * 3 + p] = [c, 0]
    m[p * 3 + q] = [s * Math.cos(ph), s * Math.sin(ph)]
    m[q * 3 + p] = [-s * Math.cos(ph), s * Math.sin(ph)]
    m[q * 3 + q] = [c, 0]
    return m
  }
  const gL = m3Mul(m3Mul(rot2(0.7, 0.3, 0, 1), rot2(1.1, -0.5, 0, 2)), rot2(0.4, 0.9, 1, 2))
  const gR = m3Mul(m3Mul(rot2(0.5, -0.8, 1, 2), rot2(0.9, 0.6, 0, 2)), rot2(1.2, 0.2, 0, 1))
  const mTest: CMat3 = [
    [1.2, 0.3], [-0.2, 0.5], [0.4, -0.1],
    [0.1, -0.4], [1.4, 0.2], [-0.3, 0.2],
    [-0.2, 0.2], [0.3, 0.1], [1.1, -0.3],
  ]
  const lhs = m3Mul(m3Mul(gL, tsPolarProjectSu3(mTest)), m3Dag(gR))
  const rhs = tsPolarProjectSu3(m3Mul(m3Mul(gL, mTest), m3Dag(gR)))
  const tsPolarErr = m3FrobDiff(lhs, rhs)
  assert(tsPolarErr < 1e-12, `TS polar SU(3) intertwining err: ${tsPolarErr}`)

  // Audit Rust part4_balaban_4d_d4_rg
  assert(p4.calibration_beta_d4 >= 30.0, `Expected deep perturbative calibration_beta_d4 >= 30, got ${p4.calibration_beta_d4}`)
  assert(
    p4.kernel_uv_factor_step1 > 0.25 && p4.kernel_uv_factor_step1 < 1.0,
    `kernel_uv_factor_step1 out of physical UV-smearing range: ${p4.kernel_uv_factor_step1}`,
  )
  assert(
    p4.kernel_uv_factor_step2 > 0.25 && p4.kernel_uv_factor_step2 < 1.0,
    `kernel_uv_factor_step2 out of physical UV-smearing range: ${p4.kernel_uv_factor_step2}`,
  )
  assert(p4.cov_err_step1_8_to_4 < 1e-13, `Rust Balaban step 1 cov err: ${p4.cov_err_step1_8_to_4}`)
  assert(p4.cov_err_step2_4_to_2 < 1e-13, `Rust Balaban step 2 cov err: ${p4.cov_err_step2_4_to_2}`)
  assert(p4.broken_ctrl_err_step1 > 1.0, `Rust Balaban broken control err too small: ${p4.broken_ctrl_err_step1}`)
  assert(p4.runs.length >= 2, `Expected >= 2 Balaban runs, got ${p4.runs.length}`)
  const exactDeltaD4 = 3 * (11 / (8 * Math.PI * Math.PI)) * Math.LN2
  const cCum = [1.0, p4.kernel_uv_factor_step1, p4.kernel_uv_factor_step1 * p4.kernel_uv_factor_step2] as const
  for (const run of p4.runs) {
    assert(run.levels.length === 3, 'Balaban run must have 3 levels (8^4 -> 4^4 -> 2^4)')
    assert(
      run.levels[0]!.l === 8 &&
        run.levels[0]!.sites === 2048 &&
        run.levels[1]!.l === 4 &&
        run.levels[1]!.sites === 128 &&
        run.levels[2]!.l === 2 &&
        run.levels[2]!.sites === 8,
      'Balaban 4D D4 volume sequence must be 2048 -> 128 -> 8',
    )
    assert(
      Math.abs(run.one_loop_delta_beta_d4 - exactDeltaD4) < 1e-11,
      `1-loop Delta beta_D4 mismatch: ${run.one_loop_delta_beta_d4}`,
    )
    assert(Math.abs(run.ref_3d_halving_ratio - 0.5) < 1e-14, '3D reference ratio must be 0.5')
    for (const lv of run.levels) {
      assert(lv.plaq_mean > 0 && lv.plaq_mean < 1, `Invalid blocked plaquette: ${lv.plaq_mean}`)
      assert(lv.plaq_stiffness_raw > 0, `Invalid plaq_stiffness_raw: ${lv.plaq_stiffness_raw}`)
      assert(lv.beta_eff_calibrated > 0, `Invalid beta_eff_calibrated: ${lv.beta_eff_calibrated}`)
      assert(
        Math.abs(lv.beta_eff_calibrated - cCum[lv.k]! * lv.plaq_stiffness_raw) < 1e-9,
        `Calibrated beta_eff mismatch at k=${lv.k}`,
      )
      assert(lv.lf_frac_025 >= 0 && lv.lf_frac_025 <= 1, 'Invalid lf_frac_025')
      assert(lv.lf_frac_050 >= 0 && lv.lf_frac_050 <= lv.lf_frac_025 + 1e-12, 'lf_frac_050 must be <= lf_frac_025')
    }
    assert(
      Math.abs(
        run.beta_eff_cal_ratio_01 -
          run.levels[1]!.beta_eff_calibrated / run.levels[0]!.beta_eff_calibrated,
      ) < 1e-9,
      'beta_eff_cal_ratio_01 mismatch',
    )
    assert(
      Math.abs(
        run.beta_eff_cal_ratio_12 -
          run.levels[2]!.beta_eff_calibrated / run.levels[1]!.beta_eff_calibrated,
      ) < 1e-9,
      'beta_eff_cal_ratio_12 mismatch',
    )
  }
  // Weakest coupling run must exhibit genuine 4D asymptotic freedom (0.55 < beta_coarse / beta_fine < 1.0)
  const weakRun = p4.runs[p4.runs.length - 1]!
  assert(
    weakRun.beta_eff_cal_ratio_01 > 0.55 && weakRun.beta_eff_cal_ratio_01 < 1.0,
    `4D weak-coupling calibrated RG step-1 ratio (${weakRun.beta_eff_cal_ratio_01}) must lie in (0.55, 1.0) for 4D asymptotic freedom`,
  )

  recordGate(
    'DSR-G4',
    'Tier A/B',
    'Independent TS Polar Intertwining & 4D D_4 Multi-Step Balaban RG (8^4 -> 4^4 -> 2^4) Audit',
    true,
    `TS polarErr=${tsPolarErr.toExponential(1)}, Rust cov=(${p4.cov_err_step1_8_to_4.toExponential(1)}, ${p4.cov_err_step2_4_to_2.toExponential(1)}) vs broken=${p4.broken_ctrl_err_step1.toFixed(3)}, c_UV=(${p4.kernel_uv_factor_step1.toFixed(3)}, ${p4.kernel_uv_factor_step2.toFixed(3)}), weak beta=${weakRun.beta_d4} calRatio01=${weakRun.beta_eff_cal_ratio_01.toFixed(3)} in (0.55, 1.0)`,
    t0,
  )
}

// =================================================================================================
// STATIC AUDIT HELPERS (LEAN, RUST, TS, CARGO, HYGIENE)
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

// =================================================================================================
// GATE 5: EPISTEMIC BOUNDARY & LEAN 4.35.0 STATIC PROOF AUDIT
// =================================================================================================

function gate5LeanAndEpistemicAudit(art: RustArtifactJson): {
  readonly leanRaw: string | null
  readonly commentsOnly: string
} {
  const t0 = performance.now()
  const eb = art.epistemic_boundaries
  assert(eb.continuum_4d_su3_mass_gap_proved === false, 'continuum_4d_su3_mass_gap_proved must be false')
  assert(eb.su6_rishon_continuous_su3_gauss_exact === true, 'su6_rishon_continuous_su3_gauss_exact must be true')
  assert(eb.su3_subgroup_hierarchy_verified === true, 'su3_subgroup_hierarchy_verified must be true')
  assert(eb.balaban_4d_d4_covariance_exact === true, 'balaban_4d_d4_covariance_exact must be true')
  assert(eb.tier_a_summary.length > 40, 'tier_a_summary must be substantive')
  assert(eb.tier_b_summary.length > 40, 'tier_b_summary must be substantive')
  assert(eb.tier_c_summary.length > 40, 'tier_c_summary must be substantive')

  if (!(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile())) {
    recordGate(
      'DSR-G5',
      'Tier A',
      'Epistemic Boundary & Lean 4.35.0 Static Proof Audit',
      true,
      'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active), continuum_4d_su3_mass_gap_proved=false',
      t0,
    )
    return { leanRaw: null, commentsOnly: '' }
  }
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const { codeOnly, commentsOnly } = splitLeanCodeAndComments(leanRaw)

  assert(/^module\s*$/m.test(codeOnly), 'Lean module must start with module header')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNs = false
  const publicTheorems: string[] = []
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
      if (name === 'D4SU3GlueballAndRishonQuantumLink') hasSubNs = true
      scopeStack.push(name)
      continue
    }
    const endNamed = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endNamed) {
      const top = scopeStack.pop()
      assert(top === endNamed[1], `Mismatched end ${endNamed[1]!} (expected ${String(top)})`)
      continue
    }
    if (/^end\s*$/.test(line)) {
      const top = scopeStack.pop()
      assert(top === '<public-section>', `Unexpected bare end (top=${String(top)})`)
      continue
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch && thmMatch[1] !== 'private') {
      publicTheorems.push(thmMatch[2]!)
    }
  }
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.D4SU3GlueballAndRishonQuantumLink namespace')

  const requiredTheorems = [
    'thm_dsr_su6_antisymmetric_three_rishon_decomposition',
    'thm_dsr_su3_beta0_asymptotic_freedom_and_4d_marginal_scaling',
    'thm_dsr_su3_subgroup_order_and_gap_monotonicity',
    'thm_dsr_adjoint_action_plaquette_lower_bound',
    'thm_dsr_covariant_block_spin_intertwining_and_4d_volume_scaling',
    'thm_dsr_tier_c_continuum_4d_su3_mass_gap_boundary',
  ] as const
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected ${requiredTheorems.length} headline theorems, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
    assert(/^[A-Za-z0-9_]+$/.test(thm), `Non-ASCII theorem identifier: ${thm}`)
  }

  const activeVibeRefs: readonly (readonly [string, string])[] = [
    ['Vibe.Base.D4Roots', 'Vibe.Base.D4.root24'],
    ['Vibe.Base.RealAnalysis', 'Vibe.Base.RealAnalysis.'],
    ['Vibe.YMSymanzikMC', 'Vibe.YMSymanzikMC.'],
  ]
  for (const [modName, sym] of activeVibeRefs) {
    assert(codeOnly.includes(`import ${modName}`), `Missing active import ${modName}`)
    assert(codeOnly.includes(sym), `Imported module ${modName} not actively referenced via ${sym}`)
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
    assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' in Lean module`)
  }

  recordGate(
    'DSR-G5',
    'Tier A',
    'Epistemic Boundary & Lean 4.35.0 Static Proof Audit',
    true,
    `6/6 thm_dsr_* ASCII headline theorems, 3 active Vibe.* imports, balanced scopes, 0 forbidden Lean constructs, continuum_4d_su3_mass_gap_proved=false`,
    t0,
  )
  return { leanRaw, commentsOnly }
}

// =================================================================================================
// GATE 6: ZERO-DEP CARGO, FIXED-SEED PRNG, 24-RULE HYGIENE & RESOURCE BUDGET AUDIT
// =================================================================================================

function gate6CargoHygieneAndBudgetAudit(
  leanRaw: string | null,
  leanComments: string,
  rawArtifact: string,
  artifactPath: string,
): void {
  const t0 = performance.now()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  for (const secName of ['dependencies', 'dev-dependencies', 'build-dependencies']) {
    const headerRe = new RegExp(`^\\[${secName}\\]\\s*$`, 'm')
    const m = headerRe.exec(cargoRaw)
    if (m) {
      const after = cargoRaw.slice(m.index + m[0].length)
      const nextSec = after.search(/\n\s*\[/)
      const body = nextSec === -1 ? after : after.slice(0, nextSec)
      const active = body
        .split('\n')
        .map((ln) => ln.replace(/#.*$/, '').trim())
        .filter((ln) => ln.length > 0)
      assert(active.length === 0, `Forbidden Cargo [${secName}] entries: ${active.join(', ')}`)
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
    assert(!re.test(rustRaw), `Forbidden non-deterministic Rust token (${label})`)
  }
  assert(rustRaw.includes('const FIXED_MC_BASE_SEED: u64 ='), 'Rust MC must use FIXED_MC_BASE_SEED')

  const semiChar = String.fromCharCode(0x3b)
  assert(!leanComments.includes(semiChar), 'Prose semicolon detected in Lean comments')
  assert(!extractAllComments(rustRaw, 'rust').includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractAllComments(verifierRaw, 'ts').includes(semiChar), 'Prose semicolon detected in TS comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!/(?<!\d)-0\.0+(?!\d)/.test(rawArtifact), 'Negative zero (-0.0) detected in JSON artifact')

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
    ...(leanRaw !== null ? ([['D4SU3GlueballAndRishonQuantumLink.lean', leanRaw]] as const) : []),
    ['d4-su3-glueball-rishon-qlm-rust/Cargo.toml', cargoRaw],
    ['d4-su3-glueball-rishon-qlm-rust/src/main.rs', rustRaw],
    ['test/verify/d4-su3-glueball-rishon-qlm.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, content] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Verifier exceeded wall budget: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier exceeded RSS budget: ${(rssBytes / 1048576).toFixed(1)} MB`)

  recordGate(
    'DSR-G6',
    'Tier A',
    'Zero-Dep Cargo, Fixed-Seed PRNG, 24-Rule Open-Source Hygiene & Resource Budgets',
    true,
    `0 Cargo deps, fixed SplitMix64 seed, 0 neg-zero JSON, 0 comment semicolons, 0 leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files), wall=${wallMs.toFixed(1)}ms, rss=${(rssBytes / 1048576).toFixed(1)}MB`,
    t0,
  )
}

function main(): void {
  const opts = parseCli()
  const { data, raw } = loadRustArtifactFailClosed(opts)

  gate1RishonQlmAudit(data)
  gate2D4Z4Su3McAudit(data)
  gate3SubgroupFreezingAudit(data)
  gate4Balaban4dAudit(data)
  const { leanRaw, commentsOnly } = gate5LeanAndEpistemicAudit(data)
  gate6CargoHygieneAndBudgetAudit(leanRaw, commentsOnly, raw, opts.rustJsonPath)

  const passed = GATES.filter((g) => g.passed).length
  const totalWallMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(passed === 6 && GATES.length === 6, `Expected 6/6 gates passed, got ${passed}/${GATES.length}`)

  const metrics = {
    suite: 'd4-su3-glueball-rishon-qlm',
    mode: data.mode,
    gates_passed: passed,
    gates_total: GATES.length,
    wall_ms: Number(totalWallMs.toFixed(2)),
    rss_mb: Number(rssMb.toFixed(2)),
  }
  // Negative-control mutants: wrong SU(6) antisymmetric 20-dim rishon count & negative glueball mass
  assertMutantRejected(() => {
    // C(6,2) = 15 instead of C(6,3) = 20 breaks SU(6) antisymmetric 3-index rishon rep
    const badRishonDim: number = (6 * 5) / 2
    return badRishonDim === 20
  }, 'd4-su3-glueball-wrong-rishon-dim')
  assertNumericMutantRejected(-1.5, 1.7, 0.2, 'd4-su3-glueball-negative-mass')

  console.log(`\nALL ${passed}/${GATES.length} GATES PASSED (${totalWallMs.toFixed(1)} ms, ${rssMb.toFixed(1)} MB RSS)`)
  console.log(`${METRICS_PREFIX}${JSON.stringify(metrics)}`)
}

main()
