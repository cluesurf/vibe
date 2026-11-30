// =================================================================================================
// BARE-U MULTI-BODY BOUND STATES & ZERO-PARAMETER SPIN-1
// OBSTRUCTION VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero cwd dependence (resolves paths via import.meta.url), fast
// (< 5 s, < 128 MB RSS), and fail-closed (hard assert() on every gate G1..G6).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --allow-smoke       Allow smoke-mode Rust artifact during fast smoke verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Independent Algebraic Identities & Lean 4.35.0 Machine-Checked Theorems):
//   - G1 (analytic): Independent explicit 4x4 matrix commutator [P_0, U] = 0 for Z_2 line-parity
//         transverse obstruction (with unitary transverse-mixing negative control), exact 12x12
//         M_pair(zeta_18) unitarity (< 1e-14), |hop|^2 = 4 sin^2(pi/18)/144, P_cross = 11 |hop|^2 > 0.008,
//         |keep|^2 + P_cross = 1, and cot(pi/18) cross-check.
//   - G2 (analytic): Independent Z[omega][1/7] k = 3 Sym^3 trion eigenvalue lambda_3 = -(8+3w)/7,
//         |lambda_3|^2 = 1, |r|^2 = 1/7, IPR = 9/32, p_pair = 6/7.
//   - G3 (analytic): Independent k = 4 Sym^4 BIC candidate lambda_4 = (16-39w)/49 = lambda_3^{-2},
//         |lambda_4|^2 = 1, clean phase separation from k = 3 Sym^3 trion, and C4 truncation check.
//   - G4 (analytic): Exact 1^{--} inter-band flat weight limit 2 sqrt(3) - 3 and exact count of
//         6 transverse D_4 positive roots orthogonal to q = (q_0, 0, 0, 0).
//   - G5 (analytic): Two distinct controls: (i) discrete GF(3) (Z_3) plaquette Gauss neutrality &
//         2-step covariant single-particle transverse transport sin^4(alpha) (gapped topological or
//         confined bulk in 3+1D), and (ii) linearized continuous U(1) 3D lattice Maxwell curl-curl
//         operator K(q) = |q_hat|^2 I - q_hat q_hat^dag, exact q_hat^dag K(q) = 0, exact trace
//         2 |q_hat|^2, and isotropic linear speed c_1 = 1 cross-check.
//   - G6 (hygiene): Comment-stripped Lean 4.35.0 static audit (exact 6 headline theorems, 0 forbidden
//         constructs), raw JSON negative-zero/non-finite regex check, 5-target open-source private &
//         timeless-naming hygiene scan, and wall-time (< 5000 ms) / RSS (< 128 MB) bounds.
//
// TIER B (Multi-Core Pure-Rust Numerical Audits):
//   - Fail-closed audit of bare-u-multibody-spin1-rust JSON across Parts 1-3: 4D {3,4,3,4}
//     Coxeter ball (B_2 smoke / B_3 full) k = 2 M_pair(zeta_18) survival, Dyson-Volterra match,
//     Bethe cavity Feshbach width & Fano zero, k = 3 (Sym^3 vs Alt^3, 1D Q = +1 ring) & k = 4
//     (1D Q = 0_V ring, all 4 chiral Phi_odd 4-line classes with C4 truncation check, P-mirror
//     splitting, Sym^4 BIC), coupled multi-line D_4 star transverse current response Pi_T(q) at
//     small q & 1D finite-ring longitudinal P-odd current audits, plus separate discrete GF(3)
//     covariant plaquette QCA and linearized continuous U(1) 3D lattice Maxwell controls.
//
// TIER C (Honest Open Frontier):
//   - Finite-ball B_r and fixed-k (k <= 4) spectral audits cannot unconditionally rule out arbitrary
//     finite-density thermodynamic string-net or dipole-condensate phases without an infinite-volume
//     no-go theorem (formalized in thm_bu_tier_c_spin1_and_bound_state_boundary).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE_PATH), '../..')
const RUST_CRATE_DIR = resolve(
  REPO_ROOT,
  'code/compute/frontiers/bare-u-multibody-spin1-rust',
)
const DEFAULT_RUST_JSON_PATH = resolve(RUST_CRATE_DIR, 'results-full.json')
const RUST_CARGO_PATH = resolve(RUST_CRATE_DIR, 'Cargo.toml')
const RUST_SOURCE_PATH = resolve(RUST_CRATE_DIR, 'src/main.rs')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/BareUMultiBodySpin1.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024
const RAW_JSON_FORBIDDEN_RE = /-0\.0+(?![0-9])|\bNaN\b|\bInfinity\b/

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON_PATH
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
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be finite number, got ${String(x)}`,
  )
  return x
}

function assertInt(x: unknown, label: string): number {
  const v = assertFinite(x, label)
  assert(Number.isInteger(v), `${label} must be integer, got ${String(x)}`)
  return v
}

function assertNear(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (abs err ${err})`,
  )
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly description: string
  readonly passed: boolean
  readonly details: string
  readonly elapsedMs: number
}

const GATES: GateRecord[] = []

function recordGate(
  id: string,
  tier: string,
  description: string,
  passed: boolean,
  details: string,
  t0: number,
): void {
  const elapsedMs = performance.now() - t0
  GATES.push({ id, tier, description, passed, details, elapsedMs })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${elapsedMs.toFixed(1)} ms): ${description}`)
  console.log(`       ${details}`)
}

// =================================================================================================
// STRICT ARTIFACT SCHEMA TYPES
// =================================================================================================

type Part1Json = {
  readonly patch_radius: number
  readonly patch_docks: number
  readonly patch_shell_counts: readonly number[]
  readonly patch_wf4_orbits: number
  readonly orbit_sym_err: number
  readonly mpair_unitarity_err: number
  readonly mpair_hop_sq_exact: number
  readonly mpair_keep_sq_exact: number
  readonly mpair_cross_prob_11: number
  readonly mpair_prob_sum_err: number
  readonly g0_finite_chain_max_err: number
  readonly all_p_gap_sup_t_hat: number
  readonly cot_pi_over_18: number
  readonly bethe_ne_grid: number
  readonly bethe_sum_rule: number
  readonly feshbach_peak_e: number
  readonly feshbach_peak_rho: number
  readonly feshbach_gamma_fwhm: number
  readonly feshbach_tau_beats: number
  readonly patch_fano_zero_rho: number
  readonly patch_peak_rho_1e4: number
  readonly patch_peak_rho_1e6: number
  readonly coxeter_evolution_steps: number
  readonly coxeter_max_norm_err: number
  readonly coxeter_dv_max_match_err: number
  readonly coxeter_survival_prob: readonly number[]
  readonly elapsed_ms: number
}

type K3Q1RowJson = {
  readonly l: number
  readonly dim: number
  readonly p: number
  readonly unitarity_err: number
  readonly w_j_0: number
  readonly min_abs_e_j: number
  readonly quad_scale_l2_e: number
}

type K4NeutralRowJson = {
  readonly l: number
  readonly dim: number
  readonly p: number
  readonly unitarity_err: number
  readonly w_j_0: number
  readonly min_abs_e_j: number
  readonly max_ipr: number
}

type Chiral4LineClassJson = {
  readonly label: string
  readonly lines: readonly number[]
  readonly tones: readonly number[]
  readonly active_masks: number
  readonly unitarity_err: number
  readonly min_det_abs: number
  readonly min_det_e: number
  readonly surv_on_16: number
  readonly surv_off_16: number
  readonly surv_on_32: number
  readonly trap_boost_16: number
}

type Part2Json = {
  readonly wf4_order: number
  readonly trion_m_max: number
  readonly trion_unitarity_err: number
  readonly trion_e_exact: number
  readonly trion_e_measured: number
  readonly trion_e_err: number
  readonly trion_ipr_exact: number
  readonly trion_ipr_measured: number
  readonly trion_ipr_err: number
  readonly trion_p_pair_exact: number
  readonly trion_p_pair_measured: number
  readonly trion_p_pair_err: number
  readonly trion_p_far: number
  readonly alt3_max_unitarity_err: number
  readonly alt3_max_iprs: readonly number[]
  readonly k3_q1_rows: readonly K3Q1RowJson[]
  readonly k4_q0_l5_p0: K4NeutralRowJson
  readonly k4_q0_l5_p1: K4NeutralRowJson
  readonly chiral_max_unitarity_err: number
  readonly chiral_4line_classes: readonly Chiral4LineClassJson[]
  readonly c4_t_sum_base: number
  readonly c4_t_sum_ref: number
  readonly c4_min_det_abs_tref: number
  readonly c4_min_det_trunc_delta: number
  readonly k4_q0_rho_j0_eps1e3: number
  readonly k4_q0_rho_j0_eps1e4: number
  readonly k4_q0_rho_j0_off: number
  readonly k4_q0_mirror_rho_pos: number
  readonly k4_q0_mirror_rho_neg: number
  readonly k4_q0_mirror_split_ratio: number
  readonly k4_sym4_bic_m: number
  readonly k4_sym4_bic_unitarity_err: number
  readonly k4_sym4_bic_e_cand: number
  readonly k4_sym4_bic_e_measured: number
  readonly k4_sym4_bic_res: number
  readonly k4_sym4_bic_ipr: number
  readonly elapsed_ms: number
}

type BarePiTRowJson = {
  readonly sector: string
  readonly l_star: number
  readonly q: number
  readonly w_t_0: number
  readonly pi_t_static: number
  readonly min_active_e: number
}

type LongitudinalRingRowJson = {
  readonly sector: string
  readonly l: number
  readonly p_long: number
  readonly w_j_0: number
  readonly pi_long_static: number
  readonly finite_size_min_e: number
  readonly l2_scaled_e: number
}

type Part3Json = {
  readonly bare_k2_1mm_free_diff_max: number
  readonly bare_k2_transverse_disp_drift_max: number
  readonly bare_k2_w_t_0_max: number
  readonly bare_k2_w_2pi3_l11: number
  readonly bare_3d_star_unitarity_err: number
  readonly bare_4d_d4_star_unitarity_err: number
  readonly bare_4d_d4_w_t_0_max: number
  readonly bare_4d_d4_min_gap_pole: number
  readonly bare_pi_t_response: readonly BarePiTRowJson[]
  readonly bare_1d_longitudinal_ring_audits: readonly LongitudinalRingRowJson[]
  readonly gf3_plaquette_dim: number
  readonly gf3_plaquette_unitarity_err: number
  readonly gf3_plaquette_gauss_comm_err: number
  readonly gf3_plaquette_reversal_err: number
  readonly gf3_plaquette_transverse_prob_t1: number
  readonly gf3_plaquette_transverse_prob_t2: number
  readonly gf3_plaquette_transverse_prob_max: number
  readonly u1_maxwell_bz_n: number
  readonly u1_maxwell_max_long_eig: number
  readonly u1_maxwell_max_div_curl_err: number
  readonly u1_maxwell_max_trans_split: number
  readonly u1_maxwell_c_1_100: number
  readonly u1_maxwell_c_1_110: number
  readonly u1_maxwell_c_1_111: number
  readonly u1_maxwell_linear_dispersion_rel_err: number
  readonly tier_c_disclosure: string
  readonly elapsed_ms: number
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_ms: number
  readonly part1_coxeter_mpair_feshbach: Part1Json
  readonly part2_k3_k4_chiral_clusters: Part2Json
  readonly part3_transverse_spin1_and_gf3_control: Part3Json
}

type LoadedArtifact = {
  readonly rawText: string
  readonly data: RustArtifact
}

function loadRustArtifactFailClosed(opts: CliOptions): LoadedArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Rust artifact not found at ${opts.rustJsonPath}. Run bare-u-multibody-spin1-rust first.`,
  )
  assert(
    statSync(opts.rustJsonPath).isFile(),
    `Rust artifact path is not a regular file: ${opts.rustJsonPath}`,
  )
  const rawText = readFileSync(opts.rustJsonPath, 'utf8')
  assert(
    !RAW_JSON_FORBIDDEN_RE.test(rawText),
    'Rust JSON contains forbidden negative-zero (-0.0...) or non-finite NaN/Infinity token',
  )

  const parsed: unknown = JSON.parse(rawText)
  assert(parsed !== null && typeof parsed === 'object', 'Rust JSON root must be an object')
  const data = parsed as RustArtifact

  assert(
    data.mode === 'full' || data.mode === 'smoke',
    `Rust artifact mode must be 'full' or 'smoke', got '${String(data.mode)}'`,
  )
  if (data.mode !== 'full') {
    assert(
      opts.allowSmoke,
      'Rust artifact mode is not full; pass --allow-smoke explicitly for smoke verification',
    )
  }
  const threads = assertInt(data.threads, 'threads')
  assert(threads >= 1, `threads must be >= 1, got ${threads}`)
  const totalElapsed = assertFinite(data.total_elapsed_ms, 'total_elapsed_ms')
  assert(totalElapsed >= 0, 'total_elapsed_ms must be >= 0')
  assert(
    data.part1_coxeter_mpair_feshbach && typeof data.part1_coxeter_mpair_feshbach === 'object',
    'missing part1_coxeter_mpair_feshbach',
  )
  assert(
    data.part2_k3_k4_chiral_clusters && typeof data.part2_k3_k4_chiral_clusters === 'object',
    'missing part2_k3_k4_chiral_clusters',
  )
  assert(
    data.part3_transverse_spin1_and_gf3_control &&
      typeof data.part3_transverse_spin1_and_gf3_control === 'object',
    'missing part3_transverse_spin1_and_gf3_control',
  )

  return { rawText, data }
}

// =================================================================================================
// GATE G1: Z_2 LINE-PARITY OBSTRUCTION, M_PAIR(ZETA_18) DEFECT, COXETER PATCH & FESHBACH WIDTH
// =================================================================================================

function gate1LineParityMPairFeshbach(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_coxeter_mpair_feshbach
  const isFull = art.mode === 'full'

  // Independent Tier-A algebraic verification of Z_2 line-parity transverse obstruction via
  // explicit 4x4 matrix commutator P_0 U = U P_0 on 2 antipodal lines (line 0: {0,1}, line 1: {2,3}):
  const p0MatRe: readonly (readonly number[])[] = [
    [-1, 0, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  type Mat4C = { readonly re: number[][]; readonly im: number[][] }
  const makeZeroMat4 = (): Mat4C => ({
    re: Array.from({ length: 4 }, () => [0, 0, 0, 0]),
    im: Array.from({ length: 4 }, () => [0, 0, 0, 0]),
  })
  const mulMat4 = (a: Mat4C, b: Mat4C): Mat4C => {
    const out = makeZeroMat4()
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let sr = 0
        let si = 0
        for (let k = 0; k < 4; k++) {
          const ar = a.re[i]![k]!
          const ai = a.im[i]![k]!
          const br = b.re[k]![j]!
          const bi = b.im[k]![j]!
          sr += ar * br - ai * bi
          si += ar * bi + ai * br
        }
        out.re[i]![j] = sr
        out.im[i]![j] = si
      }
    }
    return out
  }
  const unitaryErrMat4 = (u: Mat4C): number => {
    let err = 0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let sr = 0
        let si = 0
        for (let k = 0; k < 4; k++) {
          const ar = u.re[k]![i]!
          const ai = -u.im[k]![i]!
          const br = u.re[k]![j]!
          const bi = u.im[k]![j]!
          sr += ar * br - ai * bi
          si += ar * bi + ai * br
        }
        err = Math.max(err, Math.hypot(sr - (i === j ? 1 : 0), si))
      }
    }
    return err
  }
  const p0Mat: Mat4C = {
    re: p0MatRe.map((row) => [...row]),
    im: Array.from({ length: 4 }, () => [0, 0, 0, 0]),
  }
  const commErrP0 = (u: Mat4C): number => {
    const pu = mulMat4(p0Mat, u)
    const up = mulMat4(u, p0Mat)
    let maxErr = 0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        maxErr = Math.max(
          maxErr,
          Math.hypot(pu.re[i]![j]! - up.re[i]![j]!, pu.im[i]![j]! - up.im[i]![j]!),
        )
      }
    }
    return maxErr
  }

  // Concrete bare-U 2-line single-particle unitary U_bare = C_line0 (+) C_line1
  const s3 = Math.sqrt(3)
  const ckRe = 0.25
  const ckIm = s3 * 0.25
  const ccRe = 0.75
  const ccIm = -s3 * 0.25
  const uBare = makeZeroMat4()
  for (const off of [0, 2]) {
    uBare.re[off]![off] = ckRe
    uBare.im[off]![off] = ckIm
    uBare.re[off]![off + 1] = ccRe
    uBare.im[off]![off + 1] = ccIm
    uBare.re[off + 1]![off] = ccRe
    uBare.im[off + 1]![off] = ccIm
    uBare.re[off + 1]![off + 1] = ckRe
    uBare.im[off + 1]![off + 1] = ckIm
  }
  assert(unitaryErrMat4(uBare) < 1e-14, 'TS 4x4 bare 2-line unitary failed unitarity check')
  assert(commErrP0(uBare) < 1e-14, 'TS 4x4 bare 2-line unitary must satisfy P_0 U = U P_0')
  let uPow = uBare
  for (let t = 1; t <= 6; t++) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if ((i < 2 && j >= 2) || (i >= 2 && j < 2)) {
          assert(
            Math.hypot(uPow.re[i]![j]!, uPow.im[i]![j]!) < 1e-14,
            `TS bare (U^${t})[${i}][${j}] transverse single-particle amplitude must vanish`,
          )
        }
      }
    }
    uPow = mulMat4(uBare, uPow)
  }
  // Adversarial negative control: transverse-mixing 4x4 unitary U_mix violates P_0 U = U P_0
  const alphaMix = Math.PI / 6
  const uMix = makeZeroMat4()
  uMix.re[0]![0] = Math.cos(alphaMix)
  uMix.re[0]![2] = -Math.sin(alphaMix)
  uMix.re[2]![0] = Math.sin(alphaMix)
  uMix.re[2]![2] = Math.cos(alphaMix)
  uMix.re[1]![1] = 1
  uMix.re[3]![3] = 1
  assert(unitaryErrMat4(uMix) < 1e-14, 'TS 4x4 transverse-mixing negative control must be unitary')
  assert(uMix.re[2]![0]! ** 2 > 0.2, 'TS 4x4 negative control must carry nonzero transverse probability')
  assert(
    commErrP0(uMix) > 0.9,
    'TS 4x4 transverse-mixing unitary must violate [P_0, U] = 0 (negative control)',
  )

  // Independent Tier-A construction of 12x12 M_pair(zeta_18)
  const theta = Math.PI / 9
  const z18Re = Math.cos(theta)
  const z18Im = Math.sin(theta)
  const hopRe = (z18Re - 1) / 12
  const hopIm = z18Im / 12
  const keepRe = 1 + hopRe
  const keepIm = hopIm
  const hopSqTs = hopRe * hopRe + hopIm * hopIm
  const hopSqTrig = (4 * Math.sin(Math.PI / 18) ** 2) / 144
  assertNear(hopSqTs, hopSqTrig, 1e-15, 'TS |hop|^2 vs 4 sin^2(pi/18)/144')
  const keepSqTs = keepRe * keepRe + keepIm * keepIm
  const crossProbTs = 11 * hopSqTs
  assert(crossProbTs > 0.008 && crossProbTs < 0.01, `TS P_cross out of bounds: ${crossProbTs}`)
  assertNear(keepSqTs + crossProbTs, 1, 1e-15, 'TS |keep|^2 + 11|hop|^2 = 1')

  // Verify full 12x12 unitarity M_pair^dag M_pair = I in TS
  let tsMPairUniErr = 0
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 12; k++) {
        const ar = k === i ? keepRe : hopRe
        const ai = -(k === i ? keepIm : hopIm)
        const br = k === j ? keepRe : hopRe
        const bi = k === j ? keepIm : hopIm
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      tsMPairUniErr = Math.max(tsMPairUniErr, Math.hypot(sr - (i === j ? 1 : 0), si))
    }
  }
  assert(tsMPairUniErr < 1e-14, `TS 12x12 M_pair unitarity failed: ${tsMPairUniErr}`)

  const cotPi18Ts = 1 / Math.tan(Math.PI / 18)

  // Fail-closed Tier-B checks against Rust Part 1 JSON
  const patchRadius = assertInt(p1.patch_radius, 'part1.patch_radius')
  const patchDocks = assertInt(p1.patch_docks, 'part1.patch_docks')
  const patchOrbits = assertInt(p1.patch_wf4_orbits, 'part1.patch_wf4_orbits')
  const betheNe = assertInt(p1.bethe_ne_grid, 'part1.bethe_ne_grid')
  const coxSteps = assertInt(p1.coxeter_evolution_steps, 'part1.coxeter_evolution_steps')

  assert(Array.isArray(p1.patch_shell_counts), 'part1.patch_shell_counts must be array')
  if (isFull) {
    assert(patchRadius === 3, `full patch_radius must be 3, got ${patchRadius}`)
    assert(patchDocks === 8857, `full B_3 patch_docks must be 8857, got ${patchDocks}`)
    assert(patchOrbits === 31, `full B_3 patch_wf4_orbits must be 31, got ${patchOrbits}`)
    assert(betheNe === 480, `full bethe_ne_grid must be 480, got ${betheNe}`)
    assert(coxSteps === 6, `full coxeter_evolution_steps must be 6, got ${coxSteps}`)
    assert(
      p1.patch_shell_counts.length === 4 &&
        p1.patch_shell_counts[0] === 1 &&
        p1.patch_shell_counts[1] === 24 &&
        p1.patch_shell_counts[2] === 456 &&
        p1.patch_shell_counts[3] === 8376,
      `full B_3 shell counts mismatch: ${JSON.stringify(p1.patch_shell_counts)}`,
    )
  } else {
    assert(patchRadius === 2, `smoke patch_radius must be 2, got ${patchRadius}`)
    assert(patchDocks === 481, `smoke B_2 patch_docks must be 481, got ${patchDocks}`)
    assert(patchOrbits === 6, `smoke B_2 patch_wf4_orbits must be 6, got ${patchOrbits}`)
    assert(betheNe === 240, `smoke bethe_ne_grid must be 240, got ${betheNe}`)
    assert(coxSteps === 4, `smoke coxeter_evolution_steps must be 4, got ${coxSteps}`)
    assert(
      p1.patch_shell_counts.length === 3 &&
        p1.patch_shell_counts[0] === 1 &&
        p1.patch_shell_counts[1] === 24 &&
        p1.patch_shell_counts[2] === 456,
      `smoke B_2 shell counts mismatch: ${JSON.stringify(p1.patch_shell_counts)}`,
    )
  }

  assert(assertFinite(p1.orbit_sym_err, 'orbit_sym_err') < 1e-13, 'orbit symmetry error too large')
  assert(assertFinite(p1.mpair_unitarity_err, 'mpair_unitarity_err') < 1e-14, 'M_pair unitarity err too large')
  assertNear(assertFinite(p1.mpair_hop_sq_exact, 'mpair_hop_sq_exact'), hopSqTs, 1e-12, 'mpair_hop_sq_exact')
  assertNear(assertFinite(p1.mpair_keep_sq_exact, 'mpair_keep_sq_exact'), keepSqTs, 1e-12, 'mpair_keep_sq_exact')
  assertNear(assertFinite(p1.mpair_cross_prob_11, 'mpair_cross_prob_11'), crossProbTs, 1e-12, 'mpair_cross_prob_11')
  assert(assertFinite(p1.mpair_prob_sum_err, 'mpair_prob_sum_err') < 1e-14, 'mpair_prob_sum_err too large')

  assert(assertFinite(p1.g0_finite_chain_max_err, 'g0_finite_chain_max_err') < 1e-12, 'G_0 finite-chain err too large')
  const supGap = assertFinite(p1.all_p_gap_sup_t_hat, 'all_p_gap_sup_t_hat')
  const cotRust = assertFinite(p1.cot_pi_over_18, 'cot_pi_over_18')
  assertNear(cotRust, cotPi18Ts, 1e-10, 'cot_pi_over_18')
  assert(supGap < 0.6 && supGap < cotRust, `all_p_gap_sup_t_hat=${supGap} must be < 0.6 << cot(pi/18)`)

  const sumRule = assertFinite(p1.bethe_sum_rule, 'bethe_sum_rule')
  assertNear(sumRule, 1.0, isFull ? 0.01 : 0.02, 'bethe_sum_rule')
  const peakE = assertFinite(p1.feshbach_peak_e, 'feshbach_peak_e')
  const peakRho = assertFinite(p1.feshbach_peak_rho, 'feshbach_peak_rho')
  const gamma = assertFinite(p1.feshbach_gamma_fwhm, 'feshbach_gamma_fwhm')
  const tau = assertFinite(p1.feshbach_tau_beats, 'feshbach_tau_beats')
  assert(peakE > 1.55 && peakE < 1.75, `feshbach_peak_e out of range: ${peakE}`)
  assert(peakRho > 1.0, `feshbach_peak_rho must be > 1, got ${peakRho}`)
  assert(gamma > 0.01 && gamma < 0.5, `feshbach_gamma_fwhm must be positive finite width, got ${gamma}`)
  assertNear(tau, 1 / gamma, 1e-9, 'feshbach_tau_beats = 1 / Gamma')
  assert(tau > 2 && tau < 100, `feshbach_tau_beats out of range: ${tau}`)

  const fanoRho = assertFinite(p1.patch_fano_zero_rho, 'patch_fano_zero_rho')
  const peak1e4 = assertFinite(p1.patch_peak_rho_1e4, 'patch_peak_rho_1e4')
  const peak1e6 = assertFinite(p1.patch_peak_rho_1e6, 'patch_peak_rho_1e6')
  assert(fanoRho >= -1e-6 && fanoRho < 0.02, `Fano zero rho must be near 0, got ${fanoRho}`)
  assert(peak1e4 > 0.5 && peak1e6 > 0.5, `patch Feshbach peak rho too small: ${peak1e4}, ${peak1e6}`)
  assert(
    Math.abs(peak1e6 - peak1e4) < (isFull ? 0.02 : 0.05),
    `patch Feshbach peak must stay finite/smooth as eps 1e-4 -> 1e-6: ${peak1e4} -> ${peak1e6}`,
  )

  assert(assertFinite(p1.coxeter_max_norm_err, 'coxeter_max_norm_err') < 1e-12, 'Coxeter evolution norm error')
  assert(assertFinite(p1.coxeter_dv_max_match_err, 'coxeter_dv_max_match_err') < 1e-12, 'Coxeter vs DV mismatch')
  assert(
    Array.isArray(p1.coxeter_survival_prob) && p1.coxeter_survival_prob.length === coxSteps + 1,
    'coxeter_survival_prob length mismatch',
  )
  const surv0 = assertFinite(p1.coxeter_survival_prob[0], 'coxeter_survival_prob[0]')
  const surv2 = assertFinite(p1.coxeter_survival_prob[2], 'coxeter_survival_prob[2]')
  const survLast = assertFinite(p1.coxeter_survival_prob[coxSteps], 'coxeter_survival_prob[last]')
  assertNear(surv0, 1.0, 1e-12, 'coxeter_survival_prob[0]')
  assert(surv2 > 0 && surv2 < 1.0, `coxeter_survival_prob[2] must show strictly positive decay: ${surv2}`)
  assert(survLast > 0 && survLast < 1.0, `coxeter_survival_prob[last] must remain < 1: ${survLast}`)
  assertFinite(p1.elapsed_ms, 'part1.elapsed_ms')

  recordGate(
    'G1',
    'Tier A/B',
    'Z_2 line-parity obstruction, M_pair(zeta_18) cross-line leakage, Coxeter ball & Feshbach resonance',
    true,
    `B_${patchRadius}(${patchDocks} docks, ${patchOrbits} orbits), P_cross=${crossProbTs.toFixed(6)}, Bethe sum=${sumRule.toFixed(4)}, E_res=${peakE.toFixed(4)}, Gamma=${gamma.toFixed(4)} (tau=${tau.toFixed(2)} beats), Fano=${fanoRho.toExponential(2)}, DV_err=${p1.coxeter_dv_max_match_err.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE G2: k = 3 SYM^3 TRION IN Z[OMEGA][1/7] vs ALT^3 CONTROL & Q = +1 VECTOR-CURRENT AUDIT
// =================================================================================================

function gate2K3TrionAndQ1(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_k3_k4_chiral_clusters
  const isFull = art.mode === 'full'

  // Independent Tier-A algebraic verification of Z[omega][1/7] k = 3 Sym^3 trion
  const sqrt3 = Math.sqrt(3)
  const lam3Re = -13 / 14
  const lam3Im = (-3 * sqrt3) / 14
  assertNear(lam3Re * lam3Re + lam3Im * lam3Im, 1.0, 1e-15, 'TS |lambda_3|^2 = 1')
  const rRe = (-3 - 2 * -0.5) / 7
  const rIm = (-2 * (sqrt3 / 2)) / 7
  assertNear(rRe * rRe + rIm * rIm, 1 / 7, 1e-15, 'TS |r|^2 = 1/7')
  const e3ExactTs = Math.atan2(lam3Im, lam3Re)
  const iprExactTs = 9 / 32
  const pPairExactTs = 6 / 7

  assert(assertInt(p2.wf4_order, 'part2.wf4_order') === 1152, 'W(F_4) order must be 1152')
  const mMax = assertInt(p2.trion_m_max, 'part2.trion_m_max')
  assert(mMax === (isFull ? 10 : 7), `trion_m_max mismatch: got ${mMax}`)
  assert(assertFinite(p2.trion_unitarity_err, 'trion_unitarity_err') < 1e-13, 'trion unitarity error too large')

  assertNear(assertFinite(p2.trion_e_exact, 'trion_e_exact'), e3ExactTs, 1e-12, 'trion_e_exact')
  const trionEMeas = assertFinite(p2.trion_e_measured, 'trion_e_measured')
  const trionEErr = assertFinite(p2.trion_e_err, 'trion_e_err')
  assertNear(trionEErr, Math.abs(trionEMeas - e3ExactTs), 1e-11, 'trion_e_err consistency')
  assert(trionEErr < (isFull ? 1e-5 : 2e-3), `trion_e_err too large: ${trionEErr}`)

  assertNear(assertFinite(p2.trion_ipr_exact, 'trion_ipr_exact'), iprExactTs, 1e-12, 'trion_ipr_exact')
  const trionIprMeas = assertFinite(p2.trion_ipr_measured, 'trion_ipr_measured')
  const trionIprErr = assertFinite(p2.trion_ipr_err, 'trion_ipr_err')
  assertNear(trionIprErr, Math.abs(trionIprMeas - iprExactTs), 1e-11, 'trion_ipr_err consistency')
  assert(trionIprErr < (isFull ? 5e-5 : 5e-3), `trion_ipr_err too large: ${trionIprErr}`)

  assertNear(assertFinite(p2.trion_p_pair_exact, 'trion_p_pair_exact'), pPairExactTs, 1e-12, 'trion_p_pair_exact')
  const trionPPairMeas = assertFinite(p2.trion_p_pair_measured, 'trion_p_pair_measured')
  const trionPPairErr = assertFinite(p2.trion_p_pair_err, 'trion_p_pair_err')
  assertNear(trionPPairErr, Math.abs(trionPPairMeas - pPairExactTs), 1e-11, 'trion_p_pair_err consistency')
  assert(trionPPairErr < (isFull ? 5e-5 : 5e-3), `trion_p_pair_err too large: ${trionPPairErr}`)

  const trionPFar = assertFinite(p2.trion_p_far, 'trion_p_far')
  assert(trionPFar >= 0 && trionPFar < (isFull ? 1e-4 : 5e-3), `trion_p_far must decay as (1/7)^(M/2): ${trionPFar}`)

  // Alt^3 negative control: strictly decreasing IPR -> 0
  assert(assertFinite(p2.alt3_max_unitarity_err, 'alt3_max_unitarity_err') < 1e-13, 'Alt^3 unitarity error')
  assert(
    Array.isArray(p2.alt3_max_iprs) && p2.alt3_max_iprs.length === (isFull ? 3 : 2),
    'alt3_max_iprs length mismatch',
  )
  for (let i = 0; i < p2.alt3_max_iprs.length; i++) {
    const v = assertFinite(p2.alt3_max_iprs[i], `alt3_max_iprs[${i}]`)
    assert(v > 0 && v < trionIprMeas, `Alt^3 IPR must lie strictly below Sym^3 trion IPR: ${v}`)
    if (i > 0) {
      assert(v < p2.alt3_max_iprs[i - 1]!, `Alt^3 IPR must strictly decrease with M: ${p2.alt3_max_iprs}`)
    }
  }
  const altLast = p2.alt3_max_iprs[p2.alt3_max_iprs.length - 1]!
  assert(altLast < (isFull ? 0.05 : 0.12), `Alt^3 largest-M IPR too large: ${altLast}`)

  // 1D finite-ring longitudinal P-odd current audit for k = 3 Q = +1 (finite-size 1/L^2 spacing)
  assert(
    Array.isArray(p2.k3_q1_rows) && p2.k3_q1_rows.length === (isFull ? 6 : 4),
    'k3_q1_rows length mismatch',
  )
  let maxK3W0 = 0
  for (let i = 0; i < p2.k3_q1_rows.length; i++) {
    const row = p2.k3_q1_rows[i]!
    const l = assertInt(row.l, `k3_q1_rows[${i}].l`)
    const dim = assertInt(row.dim, `k3_q1_rows[${i}].dim`)
    assert(l >= 5 && l % 2 === 1, `k3 Q=+1 L must be odd >= 5, got ${l}`)
    assert(dim > 0, `k3 Q=+1 dim must be > 0, got ${dim}`)
    assertFinite(row.p, `k3_q1_rows[${i}].p`)
    assert(assertFinite(row.unitarity_err, `k3_q1_rows[${i}].unitarity_err`) < 1e-13, 'k3 Q=+1 unitarity err')
    const w0 = assertFinite(row.w_j_0, `k3_q1_rows[${i}].w_j_0`)
    assert(w0 < 1e-12, `k3 Q=+1 W_J(0) must vanish: ${w0}`)
    maxK3W0 = Math.max(maxK3W0, w0)
    const minE = assertFinite(row.min_abs_e_j, `k3_q1_rows[${i}].min_abs_e_j`)
    const qScale = assertFinite(row.quad_scale_l2_e, `k3_q1_rows[${i}].quad_scale_l2_e`)
    assert(
      minE > 0.02,
      `k3 Q=+1 1D finite-ring longitudinal min_abs_e_j (finite-size 1/L^2 spacing) too small: ${minE}`,
    )
    assertNear(qScale, l * l * minE, 1e-9, `k3_q1_rows[${i}].quad_scale_l2_e`)
    assert(qScale > 1.0 && qScale < 20.0, `k3 Q=+1 quadratic L^2|E| out of range: ${qScale}`)
  }
  if (isFull) {
    const l7P0 = p2.k3_q1_rows.find((r) => r.l === 7 && Math.abs(r.p) < 1e-12)
    const l9P0 = p2.k3_q1_rows.find((r) => r.l === 9 && Math.abs(r.p) < 1e-12)
    assert(l7P0 && l9P0, 'missing L=7/L=9 P=0 rows in full mode')
    assert(
      Math.abs(l9P0.quad_scale_l2_e - l7P0.quad_scale_l2_e) < 0.08,
      `k3 Q=+1 L^2|E| convergence failed: L=7 (${l7P0.quad_scale_l2_e}) vs L=9 (${l9P0.quad_scale_l2_e})`,
    )
  }

  recordGate(
    'G2',
    'Tier A/B',
    'k = 3 Sym^3 trion in Z[omega][1/7] vs Alt^3 control & 1D finite-ring Q = +1 longitudinal current audit',
    true,
    `M=${mMax}: |dE|=${trionEErr.toExponential(2)}, IPR=${trionIprMeas.toFixed(5)} (9/32), p_pair=${trionPPairMeas.toFixed(5)} (6/7), Alt^3_last=${altLast.toFixed(4)}, Q=+1 1D ring max W_J(0)=${maxK3W0.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE G3: k = 4 NEUTRAL Q = 0_V, ALL 4 CHIRAL PHI_ODD 4-LINE CLASSES, P-MIRROR SPLIT & SYM^4 BIC
// =================================================================================================

function gate3K4ChiralClustersAndBic(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_k3_k4_chiral_clusters
  const isFull = art.mode === 'full'

  // Independent Tier-A algebraic verification of Sym^4 candidate lambda_4 = (16 - 39 w)/49 = lambda_3^{-2}
  const sqrt3 = Math.sqrt(3)
  const lam3Re = -13 / 14
  const lam3Im = (-3 * sqrt3) / 14
  const lam4Re = 71 / 98
  const lam4Im = (-39 * sqrt3) / 98
  assertNear(lam4Re * lam4Re + lam4Im * lam4Im, 1.0, 1e-15, 'TS |lambda_4|^2 = 1')
  const lam3SqRe = lam3Re * lam3Re - lam3Im * lam3Im
  const lam3SqIm = 2 * lam3Re * lam3Im
  const prodRe = lam4Re * lam3SqRe - lam4Im * lam3SqIm
  const prodIm = lam4Re * lam3SqIm + lam4Im * lam3SqRe
  assertNear(prodRe, 1.0, 1e-14, 'TS Re(lambda_4 * lambda_3^2) = 1')
  assertNear(prodIm, 0.0, 1e-14, 'TS Im(lambda_4 * lambda_3^2) = 0')
  const e4CandTs = Math.atan2(lam4Im, lam4Re)
  const e3ExactTs = Math.atan2(lam3Im, lam3Re)
  assert(Math.abs(e4CandTs - e3ExactTs) > 1.5, 'Sym^4 BIC phase must be cleanly separated from Sym^3 trion')

  // 1D finite-ring longitudinal P-odd current audit for k = 4 Q = 0_V on L = 5 (P = 0, 2pi/5)
  for (const [tag, row, minEFloor] of [
    ['k4_q0_l5_p0', p2.k4_q0_l5_p0, 0.2],
    ['k4_q0_l5_p1', p2.k4_q0_l5_p1, 0.1],
  ] as const) {
    assert(assertInt(row.l, `${tag}.l`) === 5, `${tag}.l must be 5`)
    assert(assertInt(row.dim, `${tag}.dim`) === 252, `${tag}.dim must be 252`)
    assertFinite(row.p, `${tag}.p`)
    assert(assertFinite(row.unitarity_err, `${tag}.unitarity_err`) < 1e-13, `${tag} unitarity error`)
    assert(assertFinite(row.w_j_0, `${tag}.w_j_0`) < 1e-12, `${tag} 1D ring W_J(0) must vanish`)
    assert(
      assertFinite(row.min_abs_e_j, `${tag}.min_abs_e_j`) > minEFloor,
      `${tag} 1D finite-ring longitudinal min_abs_e_j too small`,
    )
    const maxIpr = assertFinite(row.max_ipr, `${tag}.max_ipr`)
    assert(maxIpr > 0 && maxIpr < 0.25, `${tag} max_ipr out of continuum range: ${maxIpr}`)
  }

  // All 4 chiral Phi_odd 4-line classes
  assert(assertFinite(p2.chiral_max_unitarity_err, 'chiral_max_unitarity_err') < 1e-13, 'chiral unitarity error')
  assert(
    Array.isArray(p2.chiral_4line_classes) && p2.chiral_4line_classes.length === 4,
    'expected exactly 4 chiral 4-line classes',
  )
  const expectedSpecs = [
    { label: 'C1_Q4_0_1_2_5', minDetFloor: 0.05 },
    { label: 'C2_Q0V_0_1_6_10', minDetFloor: 0.008 },
    { label: 'C3_Q0V_0_1_2_4', minDetFloor: 0.005 },
    { label: 'C4_Q4_0_1_2_8_FULL16', minDetFloor: 4e-4 },
  ] as const

  for (let i = 0; i < 4; i++) {
    const cls = p2.chiral_4line_classes[i]!
    const spec = expectedSpecs[i]!
    assert(cls.label === spec.label, `chiral class[${i}] label mismatch: ${cls.label}`)
    assert(Array.isArray(cls.lines) && cls.lines.length === 4, `${cls.label} lines must have length 4`)
    assert(Array.isArray(cls.tones) && cls.tones.length === 4, `${cls.label} tones must have length 4`)
    const active = assertInt(cls.active_masks, `${cls.label}.active_masks`)
    assert(active > 0 && active <= 16, `${cls.label} active_masks out of bounds: ${active}`)
    assert(assertFinite(cls.unitarity_err, `${cls.label}.unitarity_err`) < 1e-13, `${cls.label} unitarity error`)
    const minDet = assertFinite(cls.min_det_abs, `${cls.label}.min_det_abs`)
    assert(minDet > spec.minDetFloor, `${cls.label} min_det_abs=${minDet} <= ${spec.minDetFloor}`)
    assertFinite(cls.min_det_e, `${cls.label}.min_det_e`)
    const survOn16 = assertFinite(cls.surv_on_16, `${cls.label}.surv_on_16`)
    const survOff16 = assertFinite(cls.surv_off_16, `${cls.label}.surv_off_16`)
    const survOn32 = assertFinite(cls.surv_on_32, `${cls.label}.surv_on_32`)
    const boost = assertFinite(cls.trap_boost_16, `${cls.label}.trap_boost_16`)
    assert(survOn16 > 0 && survOff16 > 0 && survOn32 > 0, `${cls.label} survivals must be positive`)
    assertNear(boost, survOn16 / survOff16, 1e-5, `${cls.label}.trap_boost_16`)
  }
  const c4 = p2.chiral_4line_classes[3]!
  assert(c4.active_masks === 16, `C4 must have 16/16 active chiral masks, got ${c4.active_masks}`)
  assert(c4.trap_boost_16 > 200, `C4 trap_boost_16 must exceed 200x, got ${c4.trap_boost_16}`)
  assert(c4.surv_on_32 < 5e-4, `C4 surv_on_32 must decay (< 5e-4, transient resonance not bound pole), got ${c4.surv_on_32}`)

  // C4 truncation stability check at 2x longer series cutoff (t_sum_ref = 360 smoke / 600 full)
  const c4TSumBase = assertInt(p2.c4_t_sum_base, 'part2.c4_t_sum_base')
  const c4TSumRef = assertInt(p2.c4_t_sum_ref, 'part2.c4_t_sum_ref')
  assert(c4TSumBase === (isFull ? 300 : 180), `c4_t_sum_base mismatch: ${c4TSumBase}`)
  assert(c4TSumRef === (isFull ? 600 : 360), `c4_t_sum_ref mismatch: ${c4TSumRef}`)
  const c4MinDetTref = assertFinite(p2.c4_min_det_abs_tref, 'part2.c4_min_det_abs_tref')
  const c4TruncDelta = assertFinite(p2.c4_min_det_trunc_delta, 'part2.c4_min_det_trunc_delta')
  assert(
    c4MinDetTref > 4e-4,
    `C4 min_det_abs at t_sum=${c4TSumRef} must stay > 4e-4, got ${c4MinDetTref}`,
  )
  assertNear(
    c4TruncDelta,
    Math.abs(c4MinDetTref - c4.min_det_abs),
    1e-11,
    'c4_min_det_trunc_delta consistency',
  )
  assert(
    c4TruncDelta < (isFull ? 5e-3 : 1e-2),
    `C4 min_det_abs truncation delta (${c4TSumBase} -> ${c4TSumRef}) too large: ${c4TruncDelta}`,
  )

  // Smooth Q = 0_V continuum spectral density at E = 0 & P-mirror chiral splitting
  const rhoE3 = assertFinite(p2.k4_q0_rho_j0_eps1e3, 'k4_q0_rho_j0_eps1e3')
  const rhoE4 = assertFinite(p2.k4_q0_rho_j0_eps1e4, 'k4_q0_rho_j0_eps1e4')
  const rhoOff = assertFinite(p2.k4_q0_rho_j0_off, 'k4_q0_rho_j0_off')
  assert(rhoE3 > 0 && rhoE4 > 0 && rhoOff > 0, 'Q=0_V rho_J(0) must be positive')
  assert(
    Math.abs(rhoE4 - rhoE3) < 0.015,
    `Q=0_V rho_J(0) must stay smooth as eps 1e-3 -> 1e-4: ${rhoE3} -> ${rhoE4}`,
  )
  const mirPos = assertFinite(p2.k4_q0_mirror_rho_pos, 'k4_q0_mirror_rho_pos')
  const mirNeg = assertFinite(p2.k4_q0_mirror_rho_neg, 'k4_q0_mirror_rho_neg')
  const mirSplit = assertFinite(p2.k4_q0_mirror_split_ratio, 'k4_q0_mirror_split_ratio')
  assert(mirPos > 0 && mirNeg > 0, 'P-mirror chiral spectral densities must be positive')
  assertNear(mirSplit, mirNeg / mirPos, 1e-9, 'k4_q0_mirror_split_ratio')
  assert(mirSplit > 4.0, `P-mirror chiral splitting must exceed 4.0x, got ${mirSplit}`)

  // k = 4 Sym^4 single-line BIC separation
  const bicM = assertInt(p2.k4_sym4_bic_m, 'k4_sym4_bic_m')
  assert(bicM === (isFull ? 8 : 6), `k4_sym4_bic_m mismatch: ${bicM}`)
  assert(assertFinite(p2.k4_sym4_bic_unitarity_err, 'k4_sym4_bic_unitarity_err') < 1e-13, 'Sym^4 BIC unitarity error')
  assertNear(assertFinite(p2.k4_sym4_bic_e_cand, 'k4_sym4_bic_e_cand'), e4CandTs, 1e-12, 'k4_sym4_bic_e_cand')
  const bicEMeas = assertFinite(p2.k4_sym4_bic_e_measured, 'k4_sym4_bic_e_measured')
  const bicRes = assertFinite(p2.k4_sym4_bic_res, 'k4_sym4_bic_res')
  const bicIpr = assertFinite(p2.k4_sym4_bic_ipr, 'k4_sym4_bic_ipr')
  assert(bicRes < 1e-11, `Sym^4 BIC residual too large: ${bicRes}`)
  assert(
    Math.abs(bicEMeas - e4CandTs) < (isFull ? 5e-4 : 5e-3),
    `Sym^4 BIC energy drift too large: |${bicEMeas} - ${e4CandTs}|`,
  )
  assert(bicIpr > 0.14, `Sym^4 BIC IPR too small: ${bicIpr}`)
  assertFinite(p2.elapsed_ms, 'part2.elapsed_ms')

  recordGate(
    'G3',
    'Tier A/B',
    'k = 4 1D Q = 0_V ring audit, all 4 chiral Phi_odd classes (+ C4 t_sum check), P-mirror split & Sym^4 BIC',
    true,
    `L=5 dim=252 W_J(0)=0, C4(16/16) minDet=${c4.min_det_abs.toExponential(2)} (dDet=${c4TruncDelta.toExponential(1)}@t=${c4TSumRef}) trap16=${c4.trap_boost_16.toFixed(1)}x surv32=${c4.surv_on_32.toExponential(2)}, P-split=${mirSplit.toFixed(2)}x, Sym^4(M=${bicM}) IPR=${bicIpr.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE G4: COUPLED MULTI-LINE D_4 TRANSVERSE RESPONSE Pi_T(q) & 1D FINITE-RING LONGITUDINAL AUDITS
// =================================================================================================

function gate4BareTransverseResponse(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_transverse_spin1_and_gf3_control
  const isFull = art.mode === 'full'

  // Independent Tier-A D_4 transverse root count (r_0 = 0 for q = (q_0, 0, 0, 0)) & exact W_inf(2pi/3)
  let posRoots = 0
  let transRoots = 0
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const r = [0, 0, 0, 0]
          r[i] = si
          r[j] = sj
          const firstNz = r.find((x) => x !== 0) ?? 0
          if (firstNz > 0) {
            posRoots++
            if (r[0] === 0) transRoots++
          }
        }
      }
    }
  }
  assert(posRoots === 12 && transRoots === 6, `D_4 positive/transverse roots mismatch: ${posRoots}/${transRoots}`)
  const wInf2Pi3 = 2 * Math.sqrt(3) - 3
  assert(wInf2Pi3 > 0.464 && wInf2Pi3 < 0.465, 'exact W_inf(2pi/3) = 2 sqrt(3) - 3 sanity check')

  // Fail-closed Tier-B checks against Rust Part 3A JSON
  assert(assertFinite(p3.bare_k2_1mm_free_diff_max, 'bare_k2_1mm_free_diff_max') < 1e-13, '1^{--} K-cancellation failed')
  assert(
    assertFinite(p3.bare_k2_transverse_disp_drift_max, 'bare_k2_transverse_disp_drift_max') < 1e-13,
    'multi-line coupled star transverse dispersion drift must vanish (v_T = 0)',
  )
  assert(assertFinite(p3.bare_k2_w_t_0_max, 'bare_k2_w_t_0_max') < 1e-12, 'k=2 W_T(0) must vanish')
  const w2pi3 = assertFinite(p3.bare_k2_w_2pi3_l11, 'bare_k2_w_2pi3_l11')
  assert(w2pi3 > 0.45 && w2pi3 < 0.50, `k=2 L=11 flat inter-band W(2pi/3) out of range: ${w2pi3}`)

  assert(assertFinite(p3.bare_3d_star_unitarity_err, 'bare_3d_star_unitarity_err') < 1e-13, '3D star unitarity error')
  assert(assertFinite(p3.bare_4d_d4_star_unitarity_err, 'bare_4d_d4_star_unitarity_err') < 1e-13, '4D D_4 star unitarity error')
  assert(assertFinite(p3.bare_4d_d4_w_t_0_max, 'bare_4d_d4_w_t_0_max') < 1e-12, '4D D_4 star W_T(0) must vanish')
  const d4MinGap = assertFinite(p3.bare_4d_d4_min_gap_pole, 'bare_4d_d4_min_gap_pole')
  assert(d4MinGap > 0.5, `4D D_4 coupled star must stay strictly gapped (> 0.5 rad), got ${d4MinGap}`)

  // Direct multi-line coupled 12-line D_4 star transverse response Pi_T(q) at small transverse q
  assert(
    Array.isArray(p3.bare_pi_t_response) && p3.bare_pi_t_response.length === 3,
    'bare_pi_t_response must contain 3 small-q probes on the coupled 12-line D_4 star',
  )
  const expectedPiTSectors = [
    'd4_12line_k2_transverse_q005',
    'd4_12line_k2_transverse_q015',
    'd4_12line_k2_transverse_q2pi_l',
  ] as const
  const expectedLStar = isFull ? 5 : 3
  let maxWT0 = 0
  let prevQ = 0
  let refPiT = 0
  for (let i = 0; i < 3; i++) {
    const row = p3.bare_pi_t_response[i]!
    assert(row.sector === expectedPiTSectors[i], `bare_pi_t_response[${i}] sector mismatch: ${row.sector}`)
    const lStar = assertInt(row.l_star, `bare_pi_t_response[${i}].l_star`)
    assert(lStar === expectedLStar, `bare_pi_t_response[${i}].l_star mismatch: expected ${expectedLStar}, got ${lStar}`)
    const qVal = assertFinite(row.q, `bare_pi_t_response[${i}].q`)
    assert(qVal > prevQ, `bare_pi_t_response q values must be strictly positive and increasing: ${qVal} <= ${prevQ}`)
    prevQ = qVal
    const wt0 = assertFinite(row.w_t_0, `bare_pi_t_response[${i}].w_t_0`)
    const piStatic = assertFinite(row.pi_t_static, `bare_pi_t_response[${i}].pi_t_static`)
    const minActive = assertFinite(row.min_active_e, `bare_pi_t_response[${i}].min_active_e`)
    assert(wt0 < 1e-12, `${row.sector} W_T(0) must vanish: ${wt0}`)
    assert(piStatic > 0.1 && piStatic < 100, `${row.sector} static Pi_T must be finite positive: ${piStatic}`)
    assert(minActive > 0.1, `${row.sector} finite-star active frequency too small: ${minActive}`)
    if (i === 0) {
      refPiT = piStatic
    } else {
      assertNear(piStatic, refPiT, 1e-10, `${row.sector} Pi_T(q) flatness (v_T = 0 on D_4 star)`)
    }
    maxWT0 = Math.max(maxWT0, wt0)
  }

  // Separate 1D finite-ring longitudinal P-odd current audits (reporting W_J(0) = 0 and 1/L^2 spacing)
  assert(
    Array.isArray(p3.bare_1d_longitudinal_ring_audits) &&
      p3.bare_1d_longitudinal_ring_audits.length === 3,
    'bare_1d_longitudinal_ring_audits must contain 3 1D finite-ring sectors (k=2, k=3, k=4)',
  )
  const expectedLongSectors = ['k2_1d_ring_1mm', 'k3_1d_ring_q1', 'k4_1d_ring_q0_v'] as const
  let maxLongWJ0 = 0
  for (let i = 0; i < 3; i++) {
    const row = p3.bare_1d_longitudinal_ring_audits[i]!
    assert(
      row.sector === expectedLongSectors[i],
      `bare_1d_longitudinal_ring_audits[${i}] sector mismatch: ${row.sector}`,
    )
    const lRing = assertInt(row.l, `bare_1d_longitudinal_ring_audits[${i}].l`)
    assert(lRing >= 5 && lRing % 2 === 1, `${row.sector} ring length must be odd >= 5, got ${lRing}`)
    assertFinite(row.p_long, `bare_1d_longitudinal_ring_audits[${i}].p_long`)
    const wj0 = assertFinite(row.w_j_0, `bare_1d_longitudinal_ring_audits[${i}].w_j_0`)
    const piLong = assertFinite(row.pi_long_static, `bare_1d_longitudinal_ring_audits[${i}].pi_long_static`)
    const minE = assertFinite(
      row.finite_size_min_e,
      `bare_1d_longitudinal_ring_audits[${i}].finite_size_min_e`,
    )
    const l2E = assertFinite(row.l2_scaled_e, `bare_1d_longitudinal_ring_audits[${i}].l2_scaled_e`)
    assert(wj0 < 1e-12, `${row.sector} 1D longitudinal W_J(0) must vanish: ${wj0}`)
    assert(piLong > 0 && piLong < 1000, `${row.sector} static longitudinal susceptibility out of range: ${piLong}`)
    assert(minE > 0.02, `${row.sector} 1D finite-ring min active frequency too small: ${minE}`)
    assertNear(l2E, lRing * lRing * minE, 1e-8, `${row.sector} L^2 finite-size scaling`)
    maxLongWJ0 = Math.max(maxLongWJ0, wj0)
  }

  assert(
    typeof p3.tier_c_disclosure === 'string' &&
      p3.tier_c_disclosure.includes('Tier C') &&
      p3.tier_c_disclosure.includes('infinite-volume'),
    'missing honest Tier C disclosure string in part3 JSON',
  )

  recordGate(
    'G4',
    'Tier A/B',
    'Coupled multi-line D_4 star transverse response Pi_T(q) & 1D finite-ring longitudinal current audits',
    true,
    `1^{--} K-cancel<1e-13, multi-line v_T_drift=${p3.bare_k2_transverse_disp_drift_max.toExponential(1)}, D_4(L=${expectedLStar}) Pi_T=${refPiT.toFixed(4)} max W_T(0)=${maxWT0.toExponential(1)}, 1D rings max W_J(0)=${maxLongWJ0.toExponential(1)}, W(2pi/3)=${w2pi3.toFixed(4)}, 4D D_4 gap=${d4MinGap.toFixed(4)} rad`,
    t0,
  )
}

// =================================================================================================
// GATE G5: SEPARATE POSITIVE CONTROLS: DISCRETE GF(3) PLAQUETTE QCA vs LINEARIZED CONTINUOUS U(1)
//          3D LATTICE MAXWELL CURL-CURL DISPERSION
// =================================================================================================

function gate5LinkRegisterControls(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_transverse_spin1_and_gf3_control
  const isFull = art.mode === 'full'

  // Control (i) Tier-A: discrete GF(3) (Z_3) plaquette Gauss neutrality along 0 -> 1 -> 2 & 2-step
  // covariant transport probability sin^4(alpha). Note: discrete Z_3 gauge theory in 3+1D lies in a
  // gapped topological or confined phase (NOT a gapless U(1) Maxwell photon phase).
  const gf3States: readonly { readonly pos: number; readonly e: readonly [number, number, number, number] }[] = [
    { pos: 0, e: [0, 0, 0, 0] },
    { pos: 1, e: [2, 0, 0, 0] },
    { pos: 2, e: [2, 2, 0, 0] },
  ]
  for (const st of gf3States) {
    for (let v = 0; v < 4; v++) {
      const eOut = st.e[v]!
      const eIn = st.e[(v + 3) & 3]!
      const qNet = (st.pos === v ? 1 : 0) - (v === 0 ? 1 : 0)
      const g = (((eOut - eIn - qNet) % 3) + 3) % 3
      assert(g === 0, `GF(3) Gauss law violated at pos=${st.pos}, v=${v}: g=${g}`)
    }
  }
  const tsStep2Prob = Math.sin(0.55) ** 4
  assert(tsStep2Prob > 0.07, 'TS 2-step covariant GF(3) transport sin^4(0.55) must be > 0.07')

  // Control (ii) Tier-A: separate linearized continuous U(1) 3D lattice Maxwell curl-curl operator
  // K(q) = |q_hat|^2 I - q_hat q_hat^dag
  const evalMaxwellTs = (qx: number, qy: number, qz: number) => {
    const qhr = [1 - Math.cos(-qx), 1 - Math.cos(-qy), 1 - Math.cos(-qz)] as const
    const qhi = [-Math.sin(-qx), -Math.sin(-qy), -Math.sin(-qz)] as const
    const qSq =
      qhr[0] ** 2 + qhi[0] ** 2 + qhr[1] ** 2 + qhi[1] ** 2 + qhr[2] ** 2 + qhi[2] ** 2
    let tr = 0
    let divErr = 0
    for (let j = 0; j < 3; j++) {
      let sr = 0
      let si = 0
      for (let i = 0; i < 3; i++) {
        const pr = qhr[i]! * qhr[j]! + qhi[i]! * qhi[j]!
        const pi = qhi[i]! * qhr[j]! - qhr[i]! * qhi[j]!
        const kr = (i === j ? qSq : 0) - pr
        const ki = -pi
        if (i === j) tr += kr
        // q_hat[i]^* * K_{ij}
        sr += qhr[i]! * kr + qhi[i]! * ki
        si += qhr[i]! * ki - qhi[i]! * kr
      }
      divErr = Math.max(divErr, Math.hypot(sr, si))
    }
    return { qSq, tr, divErr }
  }
  const genMax = evalMaxwellTs(0.37, -0.51, 0.89)
  assert(genMax.divErr < 1e-14, `TS U(1) Maxwell div(curl) failed: ${genMax.divErr}`)
  assertNear(genMax.tr, 2 * genMax.qSq, 1e-14, 'TS U(1) Maxwell trace = 2 |q_hat|^2')

  const qProbe = 1e-3
  const speedTs = (dx: number, dy: number, dz: number): number => {
    const { qSq } = evalMaxwellTs(qProbe * dx, qProbe * dy, qProbe * dz)
    const omega = 4 * Math.asin(0.5 * Math.sqrt(0.25 * qSq))
    return omega / qProbe
  }
  const tsC100 = speedTs(1, 0, 0)
  const tsC110 = speedTs(Math.SQRT1_2, Math.SQRT1_2, 0)
  const tsC111 = speedTs(1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3))

  // Fail-closed Tier-B checks: Control (i) discrete GF(3) plaquette QCA
  assert(assertInt(p3.gf3_plaquette_dim, 'gf3_plaquette_dim') === 648, 'GF(3) plaquette dim must be 648')
  assert(
    assertFinite(p3.gf3_plaquette_unitarity_err, 'gf3_plaquette_unitarity_err') < 1e-13,
    'GF(3) plaquette unitarity error too large',
  )
  assert(
    assertFinite(p3.gf3_plaquette_gauss_comm_err, 'gf3_plaquette_gauss_comm_err') < 1e-13,
    'GF(3) plaquette Gauss commutation error too large',
  )
  assert(
    assertFinite(p3.gf3_plaquette_reversal_err, 'gf3_plaquette_reversal_err') < 1e-13,
    'GF(3) plaquette reversal error too large',
  )
  const pT1 = assertFinite(p3.gf3_plaquette_transverse_prob_t1, 'gf3_plaquette_transverse_prob_t1')
  const pT2 = assertFinite(p3.gf3_plaquette_transverse_prob_t2, 'gf3_plaquette_transverse_prob_t2')
  const pMax = assertFinite(p3.gf3_plaquette_transverse_prob_max, 'gf3_plaquette_transverse_prob_max')
  assert(pT1 > 0.1 && pT1 <= 1.0, `GF(3) plaquette transverse_prob_t1 must be > 0.1, got ${pT1}`)
  assert(pT2 > 0.01 && pT2 <= 1.0, `GF(3) plaquette transverse_prob_t2 must be > 0.01, got ${pT2}`)
  assert(pMax >= pT2 - 1e-12 && pMax <= 1.0, `GF(3) plaquette transverse_prob_max inconsistent: ${pMax}`)

  // Fail-closed Tier-B checks: Control (ii) linearized continuous U(1) 3D lattice Maxwell dispersion
  const bzN = assertInt(p3.u1_maxwell_bz_n, 'u1_maxwell_bz_n')
  assert(bzN === (isFull ? 12 : 8), `u1_maxwell_bz_n mismatch: ${bzN}`)
  assert(assertFinite(p3.u1_maxwell_max_long_eig, 'u1_maxwell_max_long_eig') < 1e-13, 'U(1) Maxwell longitudinal eig nonzero')
  assert(assertFinite(p3.u1_maxwell_max_div_curl_err, 'u1_maxwell_max_div_curl_err') < 1e-13, 'U(1) Maxwell div(curl) error')
  assert(assertFinite(p3.u1_maxwell_max_trans_split, 'u1_maxwell_max_trans_split') < 1e-13, 'U(1) Maxwell transverse split nonzero')

  const c100 = assertFinite(p3.u1_maxwell_c_1_100, 'u1_maxwell_c_1_100')
  const c110 = assertFinite(p3.u1_maxwell_c_1_110, 'u1_maxwell_c_1_110')
  const c111 = assertFinite(p3.u1_maxwell_c_1_111, 'u1_maxwell_c_1_111')
  assertNear(c100, tsC100, 1e-11, 'u1_maxwell_c_1_100 vs TS')
  assertNear(c110, tsC110, 1e-11, 'u1_maxwell_c_1_110 vs TS')
  assertNear(c111, tsC111, 1e-11, 'u1_maxwell_c_1_111 vs TS')
  const relErr = assertFinite(p3.u1_maxwell_linear_dispersion_rel_err, 'u1_maxwell_linear_dispersion_rel_err')
  assert(relErr < 1e-5, `U(1) Maxwell linear dispersion rel err too large: ${relErr}`)
  assertFinite(p3.elapsed_ms, 'part3.elapsed_ms')

  recordGate(
    'G5',
    'Tier A/B',
    'Discrete GF(3) plaquette QCA (dim=648, exact Gauss, gapped/confined in 3+1D) vs continuous U(1) 3D lattice Maxwell',
    true,
    `GF(3) plaquette uni=${p3.gf3_plaquette_unitarity_err.toExponential(1)}, Gauss=${p3.gf3_plaquette_gauss_comm_err.toExponential(1)}, P_T(t1=${pT1.toFixed(4)}, t2=${pT2.toFixed(4)}); U(1) Maxwell BZ_${bzN}: long<1e-13, c_1=[${c100.toFixed(6)}, ${c110.toFixed(6)}, ${c111.toFixed(6)}]`,
    t0,
  )
}

// =================================================================================================
// GATE G6: RAW JSON CLEANLINESS, LEAN 4.35.0 STATIC AUDIT, 5-TARGET HYGIENE SCAN & RESOURCE BOUNDS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false

  while (i < src.length) {
    const ch = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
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
      inLineComment = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function gate6LeanHygieneAndResources(rawJson: string): void {
  const t0 = performance.now()

  assert(
    !RAW_JSON_FORBIDDEN_RE.test(rawJson),
    'raw Rust JSON matched forbidden negative-zero or non-finite pattern',
  )
  assert(existsSync(LEAN_MODULE_PATH), `Lean module not found at ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_CARGO_PATH), `Rust Cargo.toml not found at ${RUST_CARGO_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Rust source not found at ${RUST_SOURCE_PATH}`)
  assert(existsSync(THIS_FILE_PATH), `Verifier source not found at ${THIS_FILE_PATH}`)

  const rawLean = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rawCargo = readFileSync(RUST_CARGO_PATH, 'utf8')
  const rawRust = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const rawTs = readFileSync(THIS_FILE_PATH, 'utf8')
  const code = stripLeanComments(rawLean)

  const requiredTheorems = [
    'thm_bu_line_parity_transverse_obstruction',
    'thm_bu_mpair_cross_line_scattering_defect',
    'thm_bu_k3_k4_chiral_cluster_norm_bounds',
    'thm_bu_feshbach_resonance_width_positivity',
    'thm_bu_dynamical_link_minimal_extension',
    'thm_bu_tier_c_spin1_and_bound_state_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`^theorem\\s+${thm}\\b`, 'm')
    assert(re.test(code), `Missing headline theorem in BareUMultiBodySpin1.lean: ${thm}`)
  }

  const publicTheorems = code.match(/^theorem\s+\w+/gm) ?? []
  assert(
    publicTheorems.length === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} public headline theorems, found ${publicTheorems.length}`,
  )

  const forbiddenLeanPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /^\s*(?:private\s+|protected\s+)?axiom\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['if_pos', /\bif_pos\b/],
    ['if_neg', /\bif_neg\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ]
  for (const [label, re] of forbiddenLeanPatterns) {
    assert(!re.test(code), `Forbidden Lean construct '${label}' found in BareUMultiBodySpin1.lean`)
  }

  assert(/^\s*module\s*$/m.test(code), 'missing Lean 4.35.0 module header')
  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section/.test(code), 'missing @[expose] public section')
  assert(
    /namespace\s+Vibe\b/.test(code) && /namespace\s+BareUMultiBodySpin1\b/.test(code),
    'missing Vibe.BareUMultiBodySpin1 namespace',
  )
  assert(
    /end\s+BareUMultiBodySpin1\b/.test(code) && /end\s+Vibe\b/.test(code),
    'unbalanced Vibe.BareUMultiBodySpin1 end',
  )
  assert(/Tier C/.test(rawLean), 'missing explicit Tier C honesty boundary in Lean header')

  // Open-source private-token & timeless-naming hygiene scan across ALL 5 targets (split fragments avoid self-match)
  const privateTokenPatterns: readonly (readonly [string, RegExp])[] = [
    ['host_arm', new RegExp(['\\bM', '3\\b'].join(''))],
    ['host_apple_l', new RegExp(['Mac', 'Book'].join(''), 'i')],
    ['host_apple_m', new RegExp(['mac', '-mini'].join(''), 'i')],
    ['host_mdns', new RegExp(['\\.', 'local\\b'].join(''))],
    ['abs_home', new RegExp(['/Us', 'ers/'].join(''))],
    ['internal_note', new RegExp(['note/', 'project'].join(''))],
    ['infra_node', new RegExp(['\\bdrop', 'let\\b'].join(''), 'i')],
    ['dev_box', new RegExp(['\\blap', 'top\\b'].join(''), 'i')],
    ['cwd_call', new RegExp(['process\\.', 'cwd\\('].join(''))],
    ['allcaps_brand', new RegExp(['\\bV', 'IBE\\b'].join(''))],
    ['timeless_f_num', new RegExp(['fron', 'tier11'].join(''), 'i')],
    ['timeless_p_tag', new RegExp(['-p', '11-'].join(''), 'i')],
    ['timeless_f_tag', new RegExp(['\\bf', '11\\b'].join(''), 'i')],
    ['timeless_ph_num', new RegExp(['\\bPha', 'se\\s+11\\b'].join(''), 'i')],
    ['timeless_tr_num', new RegExp(['\\bTra', 'ck\\s+11[A-H]?\\b'].join(''), 'i')],
    ['timeless_wp_num', new RegExp(['\\bW', 'P-\\d'].join(''))],
    ['timeless_sub_tag', new RegExp(['\\b11', '[A-H]\\b'].join(''))],
  ]
  const scannedTargets: readonly (readonly [string, string])[] = [
    ['Cargo.toml', rawCargo],
    ['src/main.rs', rawRust],
    ['BareUMultiBodySpin1.lean', rawLean],
    ['bare-u-multibody-spin1.ts', rawTs],
    ['results.json', rawJson],
  ]
  for (const [fileLabel, srcText] of scannedTargets) {
    for (const [tokLabel, re] of privateTokenPatterns) {
      assert(!re.test(srcText), `Private/hygiene token (${tokLabel}) found in ${fileLabel}`)
    }
  }
  const tsOnlyForbidden: readonly (readonly [string, string])[] = [
    ['nondet_rng', ['Math.', 'random('].join('')],
    ['workspace_alias_import', ['from \'@', '/'].join('')],
    ['workspace_alias_import_dq', ['from "@', '/'].join('')],
  ]
  for (const [tokLabel, needle] of tsOnlyForbidden) {
    assert(
      !rawTs.includes(needle),
      `Forbidden verifier token (${tokLabel}) found in bare-u-multibody-spin1.ts`,
    )
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'G6',
    'Tier A/C',
    'Raw JSON regex audit, Lean 4.35.0 static hygiene (6 theorems), 5-target leak scan & resource bounds',
    true,
    `6/6 headline theorems present, 0 forbidden Lean tokens, 0 private leaks across 5 targets, 0 negative-zero/non-finite JSON tokens, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { rawText, data: rustArtifact } = loadRustArtifactFailClosed(cliOpts)

gate1LineParityMPairFeshbach(rustArtifact)
gate2K3TrionAndQ1(rustArtifact)
gate3K4ChiralClustersAndBic(rustArtifact)
gate4BareTransverseResponse(rustArtifact)
gate5LinkRegisterControls(rustArtifact)
gate6LeanHygieneAndResources(rawText)

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (bare-u-multibody-spin1 / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
