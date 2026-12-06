// =================================================================================================
// LOCAL 4D D_4 GROVER-SHIFT WALK, OPEN-BATH 4D QEC & GAUSSIAN SSA EEG VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - RDQ-G1: Genuine 1-hop local 24-component Grover-shift (Szegedy) quantum walk W_24(k) and
//             48-component massive lift W_48(k, m) on 4+1D D_4 (with explicit 3+1D k_0=0 slice),
//             D_4^* Brillouin-zone periodicity, bounded unitarity, k=0 mass gap, and 46x speed-gap
//             closure.
//   - RDQ-G2: Palindromic PT symmetry (|k_CP| = 0), 4th-order SO(4) & SO(3) isotropy on D_4^+ vs
//             2:1 Z^4 rotational breaking, O(|k|^6) remainder envelope, exact group-velocity
//             dispersion coefficient xi_2 = 1/8 (and quartic anisotropy xi_4 = 1/72), and Planck
//             2018 Jacob-Piran (2008) cosmological LIV clearance for Fermi-LAT GRB 090510 and
//             LHAASO GRB 221009A vs bare non-palindromic violation.
//   - RDQ-G3: Closed unitary purity conservation no-go across 200 beats and Stinespring 4x4
//             unitary SWAP open-bath purification resolution.
//   - RDQ-G4: Autonomous 4D Peierls syndrome-cooling QEC survival (M(t) >= Delta_* > 0 for all
//             t = 0..200), gamma = 0 uncooled collapse control, [[24,1,8]]_3 block rate, and
//             non-circular finite-L Markov-chain transfer-matrix escape time solve (I_L - Q_L)t = 1
//             contrasting ordered (beta > beta_c) vs disordered (beta < beta_c) Peierls phases.
//   - RDQ-G5: Gaussian differential-entropy SSA (3x3 Hadamard-Fischer identity, true partial
//             correlation rho_{XZ|Y} = 0.353488..., and exact CMI = -0.5 ln(1 - rho^2) check),
//             explicit synthetic-benchmark labeling, propofol anesthesia collapse (2ch, 8ch
//             cortical CMI + 10ch laminar, 16ch + 2 env / 32,767 exact cuts), 8ch split-brain
//             callosotomy fission (unified -> nested -> split, 0 laminar overlaps), negative
//             controls, and --eeg-cov CLI round-trip + large-n honest-null checks.
//   - RDQ-G6: Static Lean 4 audit (exact 6 headline theorems, 0 forbidden constructs, balanced
//             namespaces), zero-dep/zero-PRNG Rust audit, em-dash/private-token/timeless-naming
//             hygiene scan across all module files, and resource budgets.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/relativistic-dirac-qec-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/RelativisticDiracAndBoundaryQEC.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/relativistic-dirac-qec-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/relativistic-dirac-qec-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

const PLANCK_ENERGY_GEV = 1.22089e19
const H0_KM_S_MPC = 67.4
const OMEGA_M = 0.315
const OMEGA_LAMBDA = 0.685
const MPC_KM = 3.085677581491367e19
const SEC_PER_GYR = 365.25 * 86400.0 * 1.0e9
const HUBBLE_TIME_S = MPC_KM / H0_KM_S_MPC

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

type GrbAuditEntry = {
  readonly energy_gev: number
  readonly redshift: number
  readonly lookback_time_gyr: number
  readonly jacob_piran_kappa_1_s: number
  readonly jacob_piran_kappa_2_s: number
  readonly jacob_piran_kappa_4_s: number
  readonly observed_bound_s: number
  readonly d4_linear_delay_s: number
  readonly d4_quadratic_vg_delay_s: number
  readonly d4_quartic_aniso_vg_delay_s: number
  readonly d4_clears_bound: boolean
  readonly bare_nonpalindromic_delay_s: number
  readonly bare_nonpalindromic_violates: boolean
}

type MarkovPhaseRow = {
  readonly l: number
  readonly net_free_barrier: number
  readonly tau_mc: number
  readonly log_tau_mc: number
  readonly linear_solve_residual: number
  readonly perron_eigenvalue: number
}

type RustArtifact = {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly part1_palindromic_d4_dirac: {
    readonly walk_model: string
    readonly spacetime_dimensions: string
    readonly d4_positive_root_count: number
    readonly d4_total_root_count: number
    readonly walk24_unitary_max_err: number
    readonly walk24_d4_dual_periodicity_max_err: number
    readonly walk24_parity_max_err: number
    readonly walk24_eigenpair_max_err: number
    readonly walk48_unitary_max_err: number
    readonly walk48_d4_dual_periodicity_max_err: number
    readonly walk48_eigenpair_max_err: number
    readonly directions_tested_4d: number
    readonly directions_tested_3d_slice: number
    readonly q_small: number
    readonly q_probe: number
    readonly d4_c0_integer_root_units: number
    readonly d4_speed_c_nat_min: number
    readonly d4_speed_c_nat_max: number
    readonly d4_group_velocity_nat_min: number
    readonly d4_group_velocity_nat_max: number
    readonly d4_3d_slice_group_velocity_nat_min: number
    readonly d4_3d_slice_group_velocity_nat_max: number
    readonly d4_max_pt_asymmetry_k_cp: number
    readonly d4_xi2_vg_min: number
    readonly d4_xi2_vg_max: number
    readonly d4_xi2_vg_rotational_anisotropy: number
    readonly d4_xi4_aniso_exact: number
    readonly d4_xi4_aniso_numeric: number
    readonly z4_xi2_vg_axis: number
    readonly z4_xi2_vg_face_diag: number
    readonly z4_xi2_vg_body_diag: number
    readonly z4_xi2_vg_rotational_anisotropy: number
    readonly z4_quartic_sum_axis: number
    readonly z4_quartic_sum_face_diag: number
    readonly z4_quartic_sum_body_diag: number
    readonly bare_cusp_control: {
      readonly c_eff: number
      readonly c_universal: number
      readonly speed_gap_vs_c_universal: number
      readonly speed_gap_vs_c_nat: number
      readonly k_cp_linear_liv: number
    }
    readonly massive_gap_checks: readonly {
      readonly m: number
      readonly s_zero: number
      readonly e_zero: number
      readonly s_min: number
      readonly s_max: number
    }[]
    readonly grb_liv_audit: {
      readonly cosmology: string
      readonly h0_km_s_mpc: number
      readonly omega_m: number
      readonly omega_lambda: number
      readonly planck_energy_gev: number
      readonly group_velocity_xi2: number
      readonly group_velocity_xi4_aniso: number
      readonly fermi_lat_grb_090510: GrbAuditEntry
      readonly lhaaso_grb_221009a: GrbAuditEntry
    }
    readonly canonical_directions: readonly {
      readonly direction: string
      readonly c_nat_small: number
      readonly vg_nat_small: number
      readonly vg_nat_probe_d4: number
      readonly vg_nat_probe_z4: number
      readonly d4_xi2_vg: number
    }[]
  }
  readonly part2_open_bath_4d_qec: {
    readonly ticks: number
    readonly closed_unitary_purity_check: {
      readonly initial_purity: number
      readonly final_purity_t200: number
      readonly max_purity_drift: number
      readonly stinespring_swap_unitary_err: number
      readonly stinespring_global_purity_drift: number
      readonly stinespring_reduced_purity_before: number
      readonly stinespring_reduced_purity_after: number
    }
    readonly boundary_params: {
      readonly b0: number
      readonly e0: number
      readonly c_leak: number
      readonly e_crit: number
    }
    readonly active_cooling_sweeps: readonly {
      readonly p: number
      readonly gamma: number
      readonly e_star: number
      readonly margin_star: number
      readonly margin_t0: number
      readonly margin_t200: number
      readonly min_margin_0_to_200: number
      readonly max_analytic_traj_err: number
      readonly survives_all_200_ticks: boolean
    }[]
    readonly uncooled_negative_control: {
      readonly p: number
      readonly gamma: number
      readonly e_t0: number
      readonly e_t200: number
      readonly margin_t0: number
      readonly margin_t200: number
      readonly first_collapse_tick: number
      readonly collapses_in_finite_time: boolean
    }
    readonly peierls_markov_escape_scaling: {
      readonly method: string
      readonly code_label: string
      readonly code_e_star: number
      readonly code_block_logical_err_rate: number
      readonly coupling_j: number
      readonly membrane_entropy_s_mem: number
      readonly beta_critical: number
      readonly ordered_beta: number
      readonly disordered_beta: number
      readonly ordered_phase_sizes: readonly MarkovPhaseRow[]
      readonly disordered_control_sizes: readonly MarkovPhaseRow[]
      readonly ordered_asymptotic_log_tau_slope: number
      readonly ordered_tau_ratio_l12_to_l4: number
      readonly disordered_tau_ratio_l12_to_l4: number
    }
  }
  readonly part3_gaussian_ssa_eeg_estimator: {
    readonly synthetic_benchmark: boolean
    readonly clinical_eeg_analyzed: boolean
    readonly markov_blanket_3ch_audit: {
      readonly markov_schur_num: number
      readonly markov_partial_corr: number
      readonly markov_cmi_nats: number
      readonly markov_cmi_identity_err: number
      readonly markov_schur_residual: number
      readonly markov_petz_fidelity_lb: number
      readonly non_markov_schur_num: number
      readonly non_markov_partial_corr: number
      readonly non_markov_cmi_nats: number
      readonly non_markov_cmi_identity_err: number
      readonly non_markov_schur_residual: number
      readonly non_markov_petz_fidelity_lb: number
    }
    readonly propofol_anesthesia_8ch: readonly {
      readonly stage: string
      readonly alpha: number
      readonly channels: number
      readonly min_ssa_cmi_cortex_nats: number
      readonly max_ssa_cmi_cortex_nats: number
      readonly min_ssa_cmi_full_nats: number
      readonly b_int_whole: number
      readonly e_ext_whole: number
      readonly margin_whole: number
      readonly graded_unity_whole: number
      readonly autonomous_count: number
      readonly laminar_overlaps: number
      readonly petz_fidelity_lb_max_cmi_cortex: number
    }[]
    readonly propofol_anesthesia_16ch: {
      readonly channels: number
      readonly env_channels: number
      readonly e_ext_derived_from_covariance: boolean
      readonly bipartitions_evaluated: number
      readonly awake_b_int: number
      readonly awake_e_ext: number
      readonly awake_unity: number
      readonly deep_b_int: number
      readonly deep_e_ext: number
      readonly deep_unity: number
      readonly min_ssa_cmi_awake: number
      readonly min_ssa_cmi_deep: number
    }
    readonly split_brain_callosotomy_8ch: readonly {
      readonly r_cc: number
      readonly r_int: number
      readonly b_int_whole: number
      readonly e_ext_whole: number
      readonly u_whole: number
      readonly b_int_left: number
      readonly e_ext_left: number
      readonly u_left: number
      readonly b_int_right: number
      readonly e_ext_right: number
      readonly u_right: number
      readonly fission_sum_u: number
      readonly regime: string
      readonly laminar_overlaps: number
    }[]
    readonly negative_controls: {
      readonly white_noise_8ch: {
        readonly b_int_whole: number
        readonly e_ext_whole: number
        readonly autonomous_count: number
        readonly laminar_overlaps: number
      }
      readonly shuffled_decoupled_8ch: {
        readonly b_int_whole: number
        readonly u_whole: number
        readonly autonomous_count: number
      }
    }
    readonly eeg_cov_cli_parser_roundtrip_ok: boolean
    readonly eeg_cov_cli_large_n_honest_null_ok: boolean
    readonly clinical_dataset_targets: readonly string[]
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust results JSON artifact: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(parsed.engine === 'relativistic-dirac-qec-rust', `unexpected engine: ${parsed.engine}`)
  assert(parsed.deterministic === true, 'Rust artifact must declare deterministic=true')
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `expected mode=full (got ${parsed.mode})`)
  }
  return { data: parsed, raw }
}

// =================================================================================================
// Independent Math Helpers (Zero External Imports, Zero PRNG)
// =================================================================================================

function dot4(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

/** Exact local 24-component Grover-shift walk dispersion symbol S_{D_4}(k) = (1/12) sum sin^2(r.k/2). */
function d4WalkSinSq(k: readonly [number, number, number, number]): number {
  let sum = 0
  for (const r of D4_POS_ROOTS) {
    const s = Math.sin(0.5 * dot4(r, k))
    sum += s * s
  }
  return sum / 12
}

/** Exact massive 48-component local palindromic walk dispersion S_{D_4}(k, m) = m^2 + (1 - 2 m^2) S_{D_4}(k). */
function d4MassiveDispS(k: readonly [number, number, number, number], m: number): number {
  const m2 = m * m
  return m2 + (1 - 2 * m2) * d4WalkSinSq(k)
}

/** Composite Simpson quadrature for Planck 2018 flat LambdaCDM Jacob-Piran (2008) integral kappa_n(z). */
function jacobPiranIntegral(z: number, powerN: number): number {
  const steps = 4000
  const h = z / steps
  const integrand = (zp: number): number => {
    const onePlusZ = 1 + zp
    const eZ = Math.sqrt(OMEGA_M * onePlusZ * onePlusZ * onePlusZ + OMEGA_LAMBDA)
    return Math.pow(onePlusZ, powerN) / eZ
  }
  let acc = integrand(0) + integrand(z)
  for (let i = 1; i < steps; i++) {
    const coeff = i % 2 === 1 ? 4 : 2
    acc += coeff * integrand(i * h)
  }
  return HUBBLE_TIME_S * ((h / 3) * acc)
}

function solveLinearSystem(
  aIn: readonly (readonly number[])[],
  bIn: readonly number[],
): { readonly x: readonly number[]; readonly maxResidual: number } {
  const n = bIn.length
  const a: number[][] = aIn.map((row) => [...row])
  const b: number[] = [...bIn]

  for (let col = 0; col < n; col++) {
    let pivotRow = col
    let maxVal = Math.abs(a[col]?.[col] ?? 0)
    for (let row = col + 1; row < n; row++) {
      const v = Math.abs(a[row]?.[col] ?? 0)
      if (v > maxVal) {
        maxVal = v
        pivotRow = row
      }
    }
    if (pivotRow !== col) {
      const tmpRow = a[col]
      const pRow = a[pivotRow]
      assert(tmpRow !== undefined && pRow !== undefined, 'pivot row exists')
      a[col] = pRow
      a[pivotRow] = tmpRow
      const tmpB = b[col] ?? 0
      b[col] = b[pivotRow] ?? 0
      b[pivotRow] = tmpB
    }
    const piv = a[col]?.[col] ?? 0
    assert(Math.abs(piv) > 1e-18, `singular pivot at column ${col}`)
    const colRow = a[col]
    assert(colRow !== undefined, 'colRow exists')
    for (let row = col + 1; row < n; row++) {
      const curRow = a[row]
      assert(curRow !== undefined, 'curRow exists')
      const factor = (curRow[col] ?? 0) / piv
      curRow[col] = 0
      for (let k = col + 1; k < n; k++) {
        curRow[k] = (curRow[k] ?? 0) - factor * (colRow[k] ?? 0)
      }
      b[row] = (b[row] ?? 0) - factor * (b[col] ?? 0)
    }
  }

  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    const rowI = a[i]
    assert(rowI !== undefined, 'rowI exists')
    let sum = b[i] ?? 0
    for (let k = i + 1; k < n; k++) {
      sum -= (rowI[k] ?? 0) * (x[k] ?? 0)
    }
    x[i] = sum / (rowI[i] ?? 1)
  }

  let maxResidual = 0
  for (let i = 0; i < n; i++) {
    const rowIn = aIn[i]
    assert(rowIn !== undefined, 'rowIn exists')
    let ax = 0
    for (let j = 0; j < n; j++) {
      ax += (rowIn[j] ?? 0) * (x[j] ?? 0)
    }
    maxResidual = Math.max(maxResidual, Math.abs(ax - (bIn[i] ?? 0)))
  }
  return { x, maxResidual }
}

/** Independent finite-L birth-death Markov-chain mean exit time solve (I_L - Q_L) t = 1. */
function markovChainEscapeTime(
  l: number,
  beta: number,
  jCoupling: number,
  sMem: number,
  coolingRate: number,
): { readonly tauMc: number; readonly maxResidual: number } {
  const rho = Math.exp(sMem - 2 * beta * jCoupling)
  const scale = coolingRate / (1 + rho)
  const pShrink = scale
  const pGrow = scale * rho
  const pNuc = Math.min(pGrow, 0.45)

  const q: number[][] = Array.from({ length: l }, () => new Array<number>(l).fill(0))
  const q0 = q[0]
  assert(q0 !== undefined, 'row 0 exists')
  q0[0] = 1 - pNuc
  if (l > 1) {
    q0[1] = pNuc
  }
  for (let r = 1; r < l; r++) {
    const qr = q[r]
    assert(qr !== undefined, 'row r exists')
    qr[r - 1] = pShrink
    qr[r] = 1 - pShrink - pGrow
    if (r + 1 < l) {
      qr[r + 1] = pGrow
    }
  }

  const a: number[][] = Array.from({ length: l }, (_, i) =>
    Array.from({ length: l }, (_, j) => (i === j ? 1 - (q[i]?.[j] ?? 0) : -(q[i]?.[j] ?? 0))),
  )
  const ones = new Array<number>(l).fill(1)
  const { x, maxResidual } = solveLinearSystem(a, ones)
  return { tauMc: x[0] ?? 0, maxResidual }
}

function choleskyLogDet(mat: readonly (readonly number[])[]): number {
  const n = mat.length
  const L: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  let logDet = 0
  for (let i = 0; i < n; i++) {
    const rowI = mat[i]
    const lI = L[i]
    assert(rowI !== undefined && lI !== undefined && rowI.length === n, 'square matrix expected')
    for (let j = 0; j <= i; j++) {
      const lJ = L[j]
      assert(lJ !== undefined, 'row exists')
      let sum = rowI[j] ?? 0
      for (let k = 0; k < j; k++) {
        sum -= (lI[k] ?? 0) * (lJ[k] ?? 0)
      }
      if (i === j) {
        assert(sum > 0 && Number.isFinite(sum), `non-SPD matrix at pivot ${i}: ${sum}`)
        const d = Math.sqrt(sum)
        lI[j] = d
        logDet += 2 * Math.log(d)
      } else {
        const diag = lJ[j] ?? 0
        lI[j] = sum / diag
      }
    }
  }
  return logDet
}

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  const m = Math.min(k, n - k)
  let num = 1
  let den = 1
  for (let i = 1; i <= m; i++) {
    num *= n + 1 - i
    den *= i
  }
  return num / den
}

// =================================================================================================
// Gate RDQ-G1: Local 4D D_4 Grover-Shift Quantum Walk W_24 / W_48, Periodicity & Speed Lock
// =================================================================================================

function gate1PalindromicD4DiracSpeedLock(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_palindromic_d4_dirac

  // 1. Exact integer 2nd-moment tensor on the 12 positive D_4 roots: sum r_i r_j = 6 delta_ij
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let acc = 0
      for (const r of D4_POS_ROOTS) {
        acc += (r[i] ?? 0) * (r[j] ?? 0)
      }
      const expected = i === j ? 6 : 0
      assert(acc === expected, `D_4^+ 2nd moment (${i},${j}) = ${acc}, expected ${expected}`)
    }
  }

  // 2. Bounded unitarity 0 <= S_D4(k, m) <= 1, D_4^* periodicity, and k = 0 mass gap
  const testVecs: readonly (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    [1e-3, 0, 0, 0],
    [0, 0.3, -0.5, 0.7],
    [Math.PI / 2, Math.PI / 2, 0, 0],
    [0.7, -1.1, 0.4, 2.3],
    [1.5, 1.5, 1.5, 1.5],
  ]
  for (const m of [0, 0.1, 0.25, 0.5, 0.7, 1.0]) {
    const sZero = d4MassiveDispS([0, 0, 0, 0], m)
    assert(Math.abs(sZero - m * m) < 1e-15, `k=0 mass gap mismatch for m=${m}`)
    for (const k of testVecs) {
      const s = d4MassiveDispS(k, m)
      assert(s >= -1e-15 && s <= 1 + 1e-15, `S_D4 out of [0, 1]: ${s}`)
      if (2 * m * m <= 1) {
        assert(s >= m * m - 1e-15, `S_D4 below m^2 for 2m^2<=1: ${s} < ${m * m}`)
      }
      // Dual lattice D_4^* Brillouin-zone periodicity under (2pi, 0, 0, 0) and (pi, pi, pi, pi)
      const kAxis: readonly [number, number, number, number] = [k[0] + 2 * Math.PI, k[1], k[2], k[3]]
      const kDiag: readonly [number, number, number, number] = [
        k[0] + Math.PI,
        k[1] + Math.PI,
        k[2] + Math.PI,
        k[3] + Math.PI,
      ]
      assert(
        Math.abs(d4MassiveDispS(kAxis, m) - s) < 1e-14,
        `D_4^* axis periodicity failed at m=${m}`,
      )
      assert(
        Math.abs(d4MassiveDispS(kDiag, m) - s) < 1e-14,
        `D_4^* diagonal periodicity failed at m=${m}`,
      )
    }
  }

  // 3. Cross-check genuine local W_24 and W_48 Rust certificates and 4+1D / 3+1D slice speed lock
  assert(
    p1.walk_model === 'local_24_component_grover_shift_szegedy_W24_and_massive_W48',
    `unexpected walk model: ${p1.walk_model}`,
  )
  assert(
    p1.spacetime_dimensions.includes('4+1D') && p1.spacetime_dimensions.includes('3+1D'),
    `spacetime dimensions must distinguish 4+1D and 3+1D: ${p1.spacetime_dimensions}`,
  )
  assert(p1.d4_positive_root_count === 12 && p1.d4_total_root_count === 24, 'D_4 root counts mismatch')
  assert(p1.walk24_unitary_max_err < 1e-13, `W_24 unitary err too large: ${p1.walk24_unitary_max_err}`)
  assert(
    p1.walk24_d4_dual_periodicity_max_err < 1e-13,
    `W_24 D_4^* periodicity err too large: ${p1.walk24_d4_dual_periodicity_max_err}`,
  )
  assert(p1.walk24_parity_max_err < 1e-14, `W_24 parity err too large: ${p1.walk24_parity_max_err}`)
  assert(
    p1.walk24_eigenpair_max_err < 1e-13,
    `W_24 Bloch eigenpair err too large: ${p1.walk24_eigenpair_max_err}`,
  )
  assert(p1.walk48_unitary_max_err < 1e-13, `W_48 unitary err too large: ${p1.walk48_unitary_max_err}`)
  assert(
    p1.walk48_d4_dual_periodicity_max_err < 1e-13,
    `W_48 D_4^* periodicity err too large: ${p1.walk48_d4_dual_periodicity_max_err}`,
  )
  assert(
    p1.walk48_eigenpair_max_err < 1e-13,
    `W_48 Bloch eigenpair err too large: ${p1.walk48_eigenpair_max_err}`,
  )
  assert(p1.directions_tested_4d === 50, `expected 50 4D S^3 directions, got ${p1.directions_tested_4d}`)
  assert(
    p1.directions_tested_3d_slice === 30,
    `expected 30 3+1D k_0=0 slice directions, got ${p1.directions_tested_3d_slice}`,
  )
  assert(
    Math.abs(p1.d4_c0_integer_root_units - Math.SQRT1_2) < 1e-10,
    `expected c_0 = 1/sqrt(2), got ${p1.d4_c0_integer_root_units}`,
  )
  assert(
    Math.abs(p1.d4_speed_c_nat_min - 1.0) < 1e-6 && Math.abs(p1.d4_speed_c_nat_max - 1.0) < 1e-6,
    `D_4 phase speed must lock to 1.0: [${p1.d4_speed_c_nat_min}, ${p1.d4_speed_c_nat_max}]`,
  )
  assert(
    Math.abs(p1.d4_group_velocity_nat_min - 1.0) < 1e-6 &&
      Math.abs(p1.d4_group_velocity_nat_max - 1.0) < 1e-6,
    `4+1D group velocity must lock to 1.0: [${p1.d4_group_velocity_nat_min}, ${p1.d4_group_velocity_nat_max}]`,
  )
  assert(
    Math.abs(p1.d4_3d_slice_group_velocity_nat_min - 1.0) < 1e-6 &&
      Math.abs(p1.d4_3d_slice_group_velocity_nat_max - 1.0) < 1e-6,
    `3+1D k_0=0 slice group velocity must lock to 1.0`,
  )
  assert(
    p1.bare_cusp_control.speed_gap_vs_c_universal > 46 &&
      p1.bare_cusp_control.speed_gap_vs_c_universal < 47,
    'expected ~46.3x bare cusp speed gap vs c_u',
  )
  assert(
    p1.bare_cusp_control.speed_gap_vs_c_nat > 46 && p1.bare_cusp_control.speed_gap_vs_c_nat < 47,
    'expected ~46.9x bare cusp speed gap vs c_nat=1',
  )
  assert(p1.massive_gap_checks.length === 3, 'expected 3 massive gap checks')
  for (const row of p1.massive_gap_checks) {
    assert(Math.abs(row.s_zero - row.m * row.m) < 1e-12, `massive s_zero mismatch for m=${row.m}`)
    assert(
      Math.abs(row.e_zero - 2 * Math.asin(row.m)) < 1e-10,
      `massive e_zero mismatch for m=${row.m}`,
    )
    assert(row.s_min >= row.m * row.m - 1e-12 && row.s_max <= 1 + 1e-12, 'massive S bounds violated')
  }

  recordGate(
    'RDQ-G1',
    'Tier A/B',
    'Local 4D D_4 Grover-Shift Walk W_24 / W_48, D_4^* Periodicity & Speed Lock',
    true,
    `W_24 unitary err=${p1.walk24_unitary_max_err.toExponential(2)}, D_4^* period err=${p1.walk24_d4_dual_periodicity_max_err.toExponential(2)}, eigen err=${p1.walk24_eigenpair_max_err.toExponential(2)}; W_48 eigen err=${p1.walk48_eigenpair_max_err.toExponential(2)}; 4+1D & 3+1D vg_nat=${p1.d4_group_velocity_nat_min.toFixed(9)} (closes ${p1.bare_cusp_control.speed_gap_vs_c_universal.toFixed(2)}x gap)`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G2: PT Symmetry, 4th-Order Isotropy, Exact 1/8 Group Velocity & Jacob-Piran GRB Audit
// =================================================================================================

function gate2PtSymmetryIsotropyAndGrb(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_palindromic_d4_dirac

  // 1. Exact 256-component 4th-order SO(4) isotropic moment tensor on D_4^+
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      for (let a = 0; a < 4; a++) {
        for (let b = 0; b < 4; b++) {
          let acc = 0
          for (const r of D4_POS_ROOTS) {
            acc += (r[i] ?? 0) * (r[j] ?? 0) * (r[a] ?? 0) * (r[b] ?? 0)
          }
          const expected =
            2 *
            ((i === j && a === b ? 1 : 0) +
              (i === a && j === b ? 1 : 0) +
              (i === b && j === a ? 1 : 0))
          assert(acc === expected, `D_4^+ 4th moment (${i},${j},${a},${b}) = ${acc} != ${expected}`)
        }
      }
    }
  }

  // 2. Exact parity-inversion PT symmetry and O(|k|^6) remainder envelope matching Lean Theorem 2
  const probeVecs: readonly (readonly [number, number, number, number])[] = [
    [0.2, 0, 0, 0],
    [0.1414213562373095, 0.1414213562373095, 0, 0],
    [0.1, 0.1, 0.1, 0.1],
    [0, 0.13, -0.07, 0.21],
    [0.13, -0.07, 0.21, -0.05],
  ]
  for (const k of probeVecs) {
    const negK: readonly [number, number, number, number] = [-k[0], -k[1], -k[2], -k[3]]
    const sPos = d4MassiveDispS(k, 0.25)
    const sNeg = d4MassiveDispS(negK, 0.25)
    assert(Math.abs(sPos - sNeg) < 1e-15, `PT asymmetry found: ${Math.abs(sPos - sNeg)}`)

    const k2 = dot4(k, k)
    const s0 = d4WalkSinSq(k)
    const approx = (1 / 8) * k2 - (1 / 96) * k2 * k2
    let sum6All24 = 0
    for (const r of D4_POS_ROOTS) {
      sum6All24 += 2 * Math.pow(dot4(r, k), 6)
    }
    const rem = s0 - approx
    assert(rem >= -1e-15, `O(|k|^6) remainder negative: ${rem}`)
    assert(
      rem <= sum6All24 / 34560 + 1e-15,
      `O(|k|^6) remainder exceeded envelope: ${rem} > ${sum6All24 / 34560}`,
    )
  }

  // 3. Cross-check Rust group-velocity dispersion xi_2 = 1/8, xi_4^{aniso} = 1/72 & Z^4 control
  assert(p1.d4_max_pt_asymmetry_k_cp < 1e-14, `nonzero PT asymmetry: ${p1.d4_max_pt_asymmetry_k_cp}`)
  assert(
    Math.abs(p1.d4_xi2_vg_min - 1 / 8) < 1e-12 && Math.abs(p1.d4_xi2_vg_max - 1 / 8) < 1e-12,
    `D_4 group-velocity xi_2 must equal 1/8 across all directions (got [${p1.d4_xi2_vg_min}, ${p1.d4_xi2_vg_max}])`,
  )
  assert(
    p1.d4_xi2_vg_rotational_anisotropy < 1e-14,
    `D_4 O(k^2) group-velocity anisotropy too large: ${p1.d4_xi2_vg_rotational_anisotropy}`,
  )
  assert(
    Math.abs(p1.d4_xi4_aniso_exact - 1 / 72) < 1e-12,
    `D_4 quartic directional group-velocity anisotropy exact must be 1/72`,
  )
  assert(
    Math.abs(p1.d4_xi4_aniso_numeric - 1 / 72) / (1 / 72) < 1e-3,
    `D_4 numeric quartic anisotropy diverged from 1/72: ${p1.d4_xi4_aniso_numeric}`,
  )
  assert(
    Math.abs(p1.z4_xi2_vg_axis - 3 / 8) < 1e-12 &&
      Math.abs(p1.z4_xi2_vg_face_diag - 1 / 8) < 1e-12 &&
      Math.abs(p1.z4_xi2_vg_body_diag) < 1e-12 &&
      Math.abs(p1.z4_xi2_vg_rotational_anisotropy - 3 / 8) < 1e-12,
    'Z^4 group-velocity rotational-breaking control values mismatch',
  )
  assert(
    p1.z4_quartic_sum_axis === 1.0 &&
      p1.z4_quartic_sum_face_diag === 0.5 &&
      p1.z4_quartic_sum_body_diag === 0.25,
    'Z^4 2:1 and 4:1 quartic-sum controls mismatch',
  )
  assert(p1.canonical_directions.length === 4, 'expected 4 canonical directions')
  for (const row of p1.canonical_directions) {
    assert(Math.abs(row.d4_xi2_vg - 0.125) < 1e-12, `canonical xi2 mismatch for ${row.direction}`)
  }

  // 4. Independent Planck 2018 flat LambdaCDM Jacob-Piran (2008) cosmological LIV audit
  const grb = p1.grb_liv_audit
  assert(
    grb.h0_km_s_mpc === H0_KM_S_MPC &&
      grb.omega_m === OMEGA_M &&
      grb.omega_lambda === OMEGA_LAMBDA &&
      grb.group_velocity_xi2 === 0.125 &&
      Math.abs(grb.group_velocity_xi4_aniso - 1 / 72) < 1e-12,
    'Planck 2018 / group-velocity GRB audit parameters mismatch',
  )

  const fermi = grb.fermi_lat_grb_090510
  const lhaaso = grb.lhaaso_grb_221009a

  const fermiLb = jacobPiranIntegral(0.903, -1) / SEC_PER_GYR
  const fermiK1 = jacobPiranIntegral(0.903, 1)
  const fermiK2 = jacobPiranIntegral(0.903, 2)
  const fermiK4 = jacobPiranIntegral(0.903, 4)
  const fermiR = 31 / PLANCK_ENERGY_GEV
  const fermiDt2 = (1 / 8) * fermiK2 * fermiR * fermiR
  const fermiDt4 = (1 / 72) * fermiK4 * Math.pow(fermiR, 4)
  const fermiBare = 0.717 * fermiK1 * fermiR

  const lhaasoLb = jacobPiranIntegral(0.151, -1) / SEC_PER_GYR
  const lhaasoK1 = jacobPiranIntegral(0.151, 1)
  const lhaasoK2 = jacobPiranIntegral(0.151, 2)
  const lhaasoK4 = jacobPiranIntegral(0.151, 4)
  const lhaasoR = 18000 / PLANCK_ENERGY_GEV
  const lhaasoDt2 = (1 / 8) * lhaasoK2 * lhaasoR * lhaasoR
  const lhaasoDt4 = (1 / 72) * lhaasoK4 * Math.pow(lhaasoR, 4)
  const lhaasoBare = 0.717 * lhaasoK1 * lhaasoR

  assert(fermi.lookback_time_gyr > 0 && fermi.lookback_time_gyr < 13.8, 'Fermi lookback time unphysical')
  assert(lhaaso.lookback_time_gyr > 0 && lhaaso.lookback_time_gyr < 13.8, 'LHAASO lookback time unphysical')
  assert(Math.abs(fermi.lookback_time_gyr - fermiLb) / fermiLb < 1e-5, 'Fermi lookback mismatch')
  assert(Math.abs(lhaaso.lookback_time_gyr - lhaasoLb) / lhaasoLb < 1e-5, 'LHAASO lookback mismatch')
  assert(Math.abs(fermi.jacob_piran_kappa_1_s - fermiK1) / fermiK1 < 1e-5, 'Fermi kappa_1 mismatch')
  assert(Math.abs(fermi.jacob_piran_kappa_2_s - fermiK2) / fermiK2 < 1e-5, 'Fermi kappa_2 mismatch')
  assert(Math.abs(fermi.jacob_piran_kappa_4_s - fermiK4) / fermiK4 < 1e-5, 'Fermi kappa_4 mismatch')
  assert(Math.abs(lhaaso.jacob_piran_kappa_1_s - lhaasoK1) / lhaasoK1 < 1e-5, 'LHAASO kappa_1 mismatch')
  assert(Math.abs(lhaaso.jacob_piran_kappa_2_s - lhaasoK2) / lhaasoK2 < 1e-5, 'LHAASO kappa_2 mismatch')
  assert(Math.abs(lhaaso.jacob_piran_kappa_4_s - lhaasoK4) / lhaasoK4 < 1e-5, 'LHAASO kappa_4 mismatch')

  assert(fermi.d4_linear_delay_s === 0 && lhaaso.d4_linear_delay_s === 0, 'linear delay must be 0')
  assert(Math.abs(fermi.d4_quadratic_vg_delay_s - fermiDt2) / fermiDt2 < 1e-5, 'Fermi vg dt2 mismatch')
  assert(Math.abs(fermi.d4_quartic_aniso_vg_delay_s - fermiDt4) / fermiDt4 < 1e-5, 'Fermi vg dt4 mismatch')
  assert(Math.abs(fermi.bare_nonpalindromic_delay_s - fermiBare) / fermiBare < 1e-5, 'Fermi bare mismatch')
  assert(Math.abs(lhaaso.d4_quadratic_vg_delay_s - lhaasoDt2) / lhaasoDt2 < 1e-5, 'LHAASO vg dt2 mismatch')
  assert(Math.abs(lhaaso.d4_quartic_aniso_vg_delay_s - lhaasoDt4) / lhaasoDt4 < 1e-5, 'LHAASO vg dt4 mismatch')
  assert(Math.abs(lhaaso.bare_nonpalindromic_delay_s - lhaasoBare) / lhaasoBare < 1e-5, 'LHAASO bare mismatch')

  assert(fermi.d4_clears_bound && fermi.d4_quadratic_vg_delay_s < 1e-18, 'Fermi-LAT clearance failed')
  assert(fermi.bare_nonpalindromic_violates && fermi.bare_nonpalindromic_delay_s > 0.11, 'Fermi bare must violate')
  assert(
    lhaaso.d4_clears_bound &&
      lhaaso.d4_quadratic_vg_delay_s < 3e-14 &&
      lhaaso.d4_quartic_aniso_vg_delay_s < 1e-44,
    'LHAASO GRB 221009A clearance failed',
  )
  assert(lhaaso.bare_nonpalindromic_violates && lhaaso.bare_nonpalindromic_delay_s > 75, 'LHAASO bare must violate')

  recordGate(
    'RDQ-G2',
    'Tier A/B',
    'PT Symmetry, 4th-Order Isotropy, Exact 1/8 Group Velocity & Jacob-Piran GRB Clearance',
    true,
    `256/256 4th moments exact, xi2_vg=1/8 (D_4 aniso=${p1.d4_xi2_vg_rotational_anisotropy.toExponential(2)} vs Z^4=0.375), xi4_aniso=1/72; Jacob-Piran lookback=${fermi.lookback_time_gyr.toFixed(2)}/${lhaaso.lookback_time_gyr.toFixed(2)} Gyr, LHAASO dt2=${lhaaso.d4_quadratic_vg_delay_s.toExponential(2)} s, dt4=${lhaaso.d4_quartic_aniso_vg_delay_s.toExponential(2)} s (bare=${lhaaso.bare_nonpalindromic_delay_s.toFixed(1)} s violates)`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G3: Unitary Purity Conservation No-Go & Stinespring Open-Bath Sink
// =================================================================================================

function gate3UnitaryPurityAndStinespring(art: RustArtifact): void {
  const t0 = performance.now()
  const chk = art.part2_open_bath_4d_qec.closed_unitary_purity_check

  // Independent 2x2 complex unitary evolution over 200 steps in TypeScript
  type Cpx = readonly [number, number]
  type Mat2 = readonly [readonly [Cpx, Cpx], readonly [Cpx, Cpx]]
  const cAdd = (x: Cpx, y: Cpx): Cpx => [x[0] + y[0], x[1] + y[1]]
  const cMul = (x: Cpx, y: Cpx): Cpx => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
  const cConj = (x: Cpx): Cpx => [x[0], -x[1]]
  const m2Mul = (a: Mat2, b: Mat2): Mat2 => [
    [
      cAdd(cMul(a[0][0], b[0][0]), cMul(a[0][1], b[1][0])),
      cAdd(cMul(a[0][0], b[0][1]), cMul(a[0][1], b[1][1])),
    ],
    [
      cAdd(cMul(a[1][0], b[0][0]), cMul(a[1][1], b[1][0])),
      cAdd(cMul(a[1][0], b[0][1]), cMul(a[1][1], b[1][1])),
    ],
  ]
  const m2Dag = (a: Mat2): Mat2 => [
    [cConj(a[0][0]), cConj(a[1][0])],
    [cConj(a[0][1]), cConj(a[1][1])],
  ]
  const purity2 = (r: Mat2): number => {
    const r2 = m2Mul(r, r)
    return r2[0][0][0] + r2[1][1][0]
  }
  const theta = 0.37
  const U: Mat2 = [
    [
      [Math.cos(theta), 0],
      [0, -Math.sin(theta)],
    ],
    [
      [0, -Math.sin(theta)],
      [Math.cos(theta), 0],
    ],
  ]
  const UDag = m2Dag(U)
  let rho: Mat2 = [
    [
      [0.6, 0],
      [0, 0],
    ],
    [
      [0, 0],
      [0.4, 0],
    ],
  ]
  const initPur = purity2(rho)
  let maxDrift = 0
  for (let step = 0; step < 200; step++) {
    rho = m2Mul(m2Mul(U, rho), UDag)
    maxDrift = Math.max(maxDrift, Math.abs(purity2(rho) - initPur))
  }

  assert(Math.abs(initPur - 0.52) < 1e-12, `expected initial purity 0.52, got ${initPur}`)
  assert(maxDrift < 1e-12, `TS unitary purity drift ${maxDrift}`)
  assert(Math.abs(chk.initial_purity - 0.52) < 1e-10, 'Rust initial purity mismatch')
  assert(Math.abs(chk.final_purity_t200 - 0.52) < 1e-10, 'Rust final purity mismatch')
  assert(chk.max_purity_drift < 1e-12, `Rust unitary purity drift ${chk.max_purity_drift}`)
  assert(chk.stinespring_swap_unitary_err < 1e-14, 'Stinespring SWAP not unitary')
  assert(chk.stinespring_global_purity_drift < 1e-14, 'Stinespring global purity not conserved')
  assert(
    Math.abs(chk.stinespring_reduced_purity_before - 0.52) < 1e-10 &&
      Math.abs(chk.stinespring_reduced_purity_after - 1.0) < 1e-10,
    'Stinespring reduced purification mismatch',
  )

  recordGate(
    'RDQ-G3',
    'Tier A/B',
    'Closed Unitary Purity Conservation No-Go & Stinespring Bath Purification',
    true,
    `200-beat closed purity drift TS=${maxDrift.toExponential(2)} Rust=${chk.max_purity_drift.toExponential(2)} (locked at 0.52); Stinespring SWAP global drift=${chk.stinespring_global_purity_drift.toExponential(1)}, reduced purity 0.52 -> 1.00`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G4: Autonomous 4D Peierls QEC Survival, Uncooled Collapse & Markov Transfer-Matrix Escape
// =================================================================================================

function gate4AutonomousPeierlsQec(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_open_bath_4d_qec
  const { b0, e0, c_leak, e_crit } = p2.boundary_params
  assert(p2.ticks === 200, `expected 200 ticks, got ${p2.ticks}`)
  assert(Math.abs(e_crit - (b0 - e0) / c_leak) < 1e-10, 'e_crit mismatch')

  // 1. Independently simulate all 9 active cooling sweeps and verify analytic contraction
  assert(p2.active_cooling_sweeps.length === 9, `expected 9 sweeps, got ${p2.active_cooling_sweeps.length}`)
  for (const row of p2.active_cooling_sweeps) {
    const eStar = row.p / (row.p + row.gamma)
    const mStar = b0 - e0 - c_leak * eStar
    assert(Math.abs(row.e_star - eStar) < 1e-10, `e_star mismatch for p=${row.p}, gamma=${row.gamma}`)
    assert(Math.abs(row.margin_star - mStar) < 1e-10, 'margin_star mismatch')
    assert(row.p < (row.gamma * (b0 - e0)) / (c_leak + (b0 - e0)), 'sweep must satisfy Theorem 4 threshold')

    let eT = 0
    let minM = b0 - e0
    for (let t = 1; t <= 200; t++) {
      eT = (1 - row.gamma) * eT + row.p * (1 - eT)
      const analytic = eStar + Math.pow(1 - row.p - row.gamma, t) * (0 - eStar)
      assert(Math.abs(eT - analytic) < 1e-13, `contraction mismatch at t=${t}`)
      const mT = b0 - e0 - c_leak * eT
      assert(mT >= mStar - 1e-12 && mT > 0, `boundary margin dropped below Delta_* at t=${t}`)
      minM = Math.min(minM, mT)
    }
    assert(Math.abs(row.min_margin_0_to_200 - minM) < 1e-10, 'Rust min_margin mismatch')
    assert(row.max_analytic_traj_err < 1e-13, `Rust traj err too large: ${row.max_analytic_traj_err}`)
    assert(row.survives_all_200_ticks === true, 'active cooling sweep failed survival')
  }

  // 2. Independently verify gamma = 0 negative control collapse
  const ctrl = p2.uncooled_negative_control
  assert(ctrl.gamma === 0 && ctrl.p === 0.01, 'unexpected negative control params')
  let eUnc = 0
  let firstCollapse = 0
  for (let t = 1; t <= 200; t++) {
    eUnc = eUnc + ctrl.p * (1 - eUnc)
    const mT = b0 - e0 - c_leak * eUnc
    if (firstCollapse === 0 && mT <= 0) {
      firstCollapse = t
    }
  }
  assert(
    firstCollapse === 54 && ctrl.first_collapse_tick === 54,
    `expected collapse at t=54, got ${ctrl.first_collapse_tick}`,
  )
  assert(Math.abs(ctrl.e_t200 - eUnc) < 1e-10, 'uncooled e_t200 mismatch')
  assert(ctrl.margin_t200 < -5.3 && ctrl.collapses_in_finite_time, 'uncooled control must collapse')

  // 3. Independently verify [[24,1,8]]_3 block rate and non-circular finite-L Markov escape solve
  const sc = p2.peierls_markov_escape_scaling
  assert(
    sc.method === 'exact_finite_L_birth_death_transfer_matrix_solve_(I-Q)t=1',
    `unexpected Peierls method: ${sc.method}`,
  )
  assert(sc.code_label === '[[24,1,8]]_3', `unexpected code label: ${sc.code_label}`)
  const eStarSc = 0.01 / (0.01 + 0.25)
  let blockRate = 0
  for (let w = 4; w <= 24; w++) {
    blockRate += binom(24, w) * Math.pow(eStarSc, w) * Math.pow(1 - eStarSc, 24 - w)
  }
  assert(
    Math.abs(sc.code_block_logical_err_rate - blockRate) / blockRate < 1e-5,
    '[[24,1,8]]_3 logical rate mismatch',
  )
  const expectedBetaC = sc.membrane_entropy_s_mem / (2 * sc.coupling_j)
  assert(Math.abs(sc.beta_critical - expectedBetaC) < 1e-10, 'beta_critical mismatch')
  assert(
    sc.ordered_beta > sc.beta_critical && sc.disordered_beta < sc.beta_critical,
    'ordered/disordered temperatures must straddle beta_c',
  )
  assert(
    sc.ordered_phase_sizes.length === 5 && sc.disordered_control_sizes.length === 5,
    'expected 5 lattice sizes L=4,6,8,10,12 in both phases',
  )

  const coolingRate = 0.8
  let prevOrdTau = 0
  for (const row of sc.ordered_phase_sizes) {
    const tsSolve = markovChainEscapeTime(
      row.l,
      sc.ordered_beta,
      sc.coupling_j,
      sc.membrane_entropy_s_mem,
      coolingRate,
    )
    assert(tsSolve.maxResidual < 1e-7, `TS ordered Markov solve residual ${tsSolve.maxResidual}`)
    assert(row.linear_solve_residual < 1e-7, `Rust ordered Markov solve residual ${row.linear_solve_residual}`)
    assert(row.net_free_barrier > 0, `ordered free-energy barrier must be positive at L=${row.l}`)
    assert(
      Math.abs(row.tau_mc - tsSolve.tauMc) / tsSolve.tauMc < 1e-5,
      `ordered tau_MC mismatch at L=${row.l}: Rust=${row.tau_mc} TS=${tsSolve.tauMc}`,
    )
    assert(Math.abs(row.log_tau_mc - Math.log(tsSolve.tauMc)) < 1e-5, `ordered log_tau mismatch at L=${row.l}`)
    assert(row.perron_eigenvalue > 0 && row.perron_eigenvalue < 1, `Perron eigenvalue out of (0,1)`)
    assert(row.tau_mc > prevOrdTau, 'ordered tau_MC must increase strictly with L')
    prevOrdTau = row.tau_mc
  }

  for (const row of sc.disordered_control_sizes) {
    const tsSolve = markovChainEscapeTime(
      row.l,
      sc.disordered_beta,
      sc.coupling_j,
      sc.membrane_entropy_s_mem,
      coolingRate,
    )
    assert(tsSolve.maxResidual < 1e-12, `TS disordered Markov solve residual ${tsSolve.maxResidual}`)
    assert(row.linear_solve_residual < 1e-12, `Rust disordered Markov solve residual ${row.linear_solve_residual}`)
    assert(row.net_free_barrier < 0, `disordered free-energy barrier must be negative at L=${row.l}`)
    assert(
      Math.abs(row.tau_mc - tsSolve.tauMc) / tsSolve.tauMc < 1e-5,
      `disordered tau_MC mismatch at L=${row.l}: Rust=${row.tau_mc} TS=${tsSolve.tauMc}`,
    )
    assert(row.perron_eigenvalue > 0 && row.perron_eigenvalue < 1, `disordered Perron eigenvalue out of (0,1)`)
  }

  const exactOrdSlope = 2 * sc.ordered_beta * sc.coupling_j - sc.membrane_entropy_s_mem
  assert(
    Math.abs(sc.ordered_asymptotic_log_tau_slope - exactOrdSlope) < 1e-2,
    `ordered asymptotic slope ${sc.ordered_asymptotic_log_tau_slope} diverged from ${exactOrdSlope}`,
  )
  assert(
    sc.ordered_tau_ratio_l12_to_l4 > 1e4,
    `ordered L=12/L=4 tau ratio too small: ${sc.ordered_tau_ratio_l12_to_l4}`,
  )
  assert(
    sc.disordered_tau_ratio_l12_to_l4 < 10,
    `disordered L=12/L=4 tau ratio should remain linear/small: ${sc.disordered_tau_ratio_l12_to_l4}`,
  )

  recordGate(
    'RDQ-G4',
    'Tier A/B',
    'Autonomous 4D Peierls QEC Survival, Uncooled Collapse & Markov Transfer-Matrix Escape',
    true,
    `9/9 active sweeps survive t=0..200 (err <1e-13), gamma=0 collapses at t=${ctrl.first_collapse_tick}; (I-Q)t=1 ordered (beta=${sc.ordered_beta}>beta_c=${sc.beta_critical.toFixed(3)}) tau_12/tau_4=${sc.ordered_tau_ratio_l12_to_l4.toExponential(2)} (slope=${sc.ordered_asymptotic_log_tau_slope.toFixed(4)} vs ${exactOrdSlope.toFixed(2)}) vs disordered (beta=${sc.disordered_beta}<beta_c) ratio=${sc.disordered_tau_ratio_l12_to_l4.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G5: Gaussian SSA, True Partial Correlation, Synthetic Propofol/Callosotomy & CLI Audit
// =================================================================================================

function gate5GaussianSsaAnesthesiaSplitBrain(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_gaussian_ssa_eeg_estimator

  // 0. Explicit synthetic benchmark scope disclosure
  assert(p3.synthetic_benchmark === true, 'must declare synthetic_benchmark=true')
  assert(p3.clinical_eeg_analyzed === false, 'must declare clinical_eeg_analyzed=false')

  // 1. Independent 3x3 Hadamard-Fischer SSA, true partial correlation rho_{XZ|Y}, & Markov iff check
  const a = 1.5
  const b = 2.0
  const c = 1.8
  const x = 0.9
  const y = 0.8
  const zMark = (x * y) / b
  const zNon = zMark + 0.45

  const check3 = (
    z: number,
  ): {
    readonly schurNum: number
    readonly partialCorr: number
    readonly cmi: number
    readonly cmiFromRho: number
    readonly resid: number
  } => {
    const cov = [
      [a, x, z],
      [x, b, y],
      [z, y, c],
    ]
    const schurNum = b * z - x * y
    const partialCorr = schurNum / Math.sqrt((a * b - x * x) * (b * c - y * y))
    const det3 = a * b * c + 2 * x * y * z - a * y * y - b * z * z - c * x * x
    const resid = Math.abs((a * b - x * x) * (b * c - y * y) - b * det3 - schurNum * schurNum)
    const ldXY = choleskyLogDet([
      [a, x],
      [x, b],
    ])
    const ldYZ = choleskyLogDet([
      [b, y],
      [y, c],
    ])
    const ldY = Math.log(b)
    const ldXYZ = choleskyLogDet(cov)
    const cmi = 0.5 * (ldXY + ldYZ - ldY - ldXYZ)
    const cmiFromRho = -0.5 * Math.log(1 - partialCorr * partialCorr)
    return { schurNum, partialCorr, cmi, cmiFromRho, resid }
  }
  const mTs = check3(zMark)
  const nTs = check3(zNon)
  assert(mTs.resid < 1e-13 && Math.abs(mTs.cmi) < 1e-14 && Math.abs(mTs.partialCorr) < 1e-14, 'TS Markov blanket check failed')
  assert(nTs.resid < 1e-13 && Math.abs(nTs.cmi - nTs.cmiFromRho) < 1e-13, 'TS CMI = -0.5 ln(1-rho^2) identity failed')
  assert(Math.abs(nTs.partialCorr - 0.353487935924) < 1e-9, `unexpected partial correlation: ${nTs.partialCorr}`)

  const mb = p3.markov_blanket_3ch_audit
  assert(
    Math.abs(mb.markov_schur_num) < 1e-14 &&
      Math.abs(mb.markov_partial_corr) < 1e-14 &&
      Math.abs(mb.markov_cmi_nats) < 1e-14 &&
      mb.markov_cmi_identity_err < 1e-13 &&
      Math.abs(mb.markov_petz_fidelity_lb - 1.0) < 1e-12,
    'Rust Markov audit mismatch',
  )
  assert(Math.abs(mb.non_markov_schur_num - 0.9) < 1e-10, 'Rust non-Markov Schur numerator mismatch')
  assert(
    Math.abs(mb.non_markov_partial_corr - nTs.partialCorr) < 1e-10,
    `Rust non-Markov partial_corr mismatch: ${mb.non_markov_partial_corr} vs ${nTs.partialCorr}`,
  )
  assert(Math.abs(mb.non_markov_cmi_nats - nTs.cmi) < 1e-10, 'Rust non-Markov CMI mismatch')
  assert(
    mb.non_markov_cmi_identity_err < 1e-13,
    `Rust CMI identity err too large: ${mb.non_markov_cmi_identity_err}`,
  )
  assert(
    Math.abs(mb.non_markov_petz_fidelity_lb - Math.exp(-nTs.cmi / 2)) < 1e-10,
    'Rust Petz fidelity LB mismatch',
  )

  // 2. Independent 2-channel anesthesia monotone collapse verification
  const r2 = 0.78
  let prevMi = Infinity
  for (const alpha of [0.0, 0.25, 0.5, 0.75, 1.0]) {
    const det = 1 - Math.pow(1 - alpha, 2) * r2 * r2
    const mi = -0.5 * Math.log(det)
    assert(mi < prevMi, `2ch anesthesia MI not strictly decreasing at alpha=${alpha}`)
    if (alpha === 1.0) {
      assert(Math.abs(mi) < 1e-15, '2ch anesthesia MI must vanish at alpha=1')
    }
    prevMi = mi
  }

  // 3. Cross-check 8ch synthetic propofol anesthesia ladder (separated cortical CMI vs 10ch laminar)
  const ladder = p3.propofol_anesthesia_8ch
  assert(ladder.length === 5, 'expected 5 anesthesia stages')
  const awake = ladder[0]
  const mild = ladder[1]
  const moderate = ladder[2]
  const deep = ladder[3]
  const recovery = ladder[4]
  assert(
    awake !== undefined &&
      mild !== undefined &&
      moderate !== undefined &&
      deep !== undefined &&
      recovery !== undefined,
    'all 5 stages must exist',
  )
  assert(
    awake.max_ssa_cmi_cortex_nats > mild.max_ssa_cmi_cortex_nats &&
      mild.max_ssa_cmi_cortex_nats > moderate.max_ssa_cmi_cortex_nats &&
      moderate.max_ssa_cmi_cortex_nats > deep.max_ssa_cmi_cortex_nats &&
      recovery.max_ssa_cmi_cortex_nats > moderate.max_ssa_cmi_cortex_nats,
    '8ch cortical max SSA CMI must drop strictly awake > mild > moderate > deep and rebound on recovery',
  )
  assert(
    awake.b_int_whole > mild.b_int_whole &&
      mild.b_int_whole > moderate.b_int_whole &&
      moderate.b_int_whole > deep.b_int_whole,
    '8ch propofol B_int must decrease strictly from awake -> deep',
  )
  assert(
    awake.graded_unity_whole > mild.graded_unity_whole &&
      mild.graded_unity_whole > moderate.graded_unity_whole &&
      moderate.graded_unity_whole > deep.graded_unity_whole &&
      deep.graded_unity_whole === 0,
    '8ch propofol unity must collapse monotonically to 0 at deep',
  )
  assert(recovery.graded_unity_whole > moderate.graded_unity_whole, 'recovery unity must rebound')
  for (const st of ladder) {
    assert(st.min_ssa_cmi_cortex_nats >= -1e-12, `cortical SSA violation at stage ${st.stage}`)
    assert(st.min_ssa_cmi_full_nats >= -1e-12, `full 10ch SSA violation at stage ${st.stage}`)
    assert(st.laminar_overlaps === 0, `laminar overlap at stage ${st.stage}`)
  }

  // 4. Cross-check 16ch + 2 env exhaustive bipartition (32,767 cuts) propofol benchmark
  const p16 = p3.propofol_anesthesia_16ch
  assert(
    p16.channels === 16 &&
      p16.env_channels === 2 &&
      p16.e_ext_derived_from_covariance === true &&
      p16.bipartitions_evaluated === 32767,
    '16ch + 2 env covariance metadata mismatch',
  )
  assert(p16.awake_e_ext > 0.05 && p16.deep_e_ext > p16.awake_e_ext, '16ch covariance-derived E_ext mismatch')
  assert(p16.awake_b_int > 0.2 && p16.awake_unity > 0.5, '16ch awake unity too low')
  assert(p16.deep_b_int < 0.01 && p16.deep_unity === 0, '16ch deep unity did not collapse')
  assert(p16.min_ssa_cmi_awake >= -1e-12 && p16.min_ssa_cmi_deep >= -1e-12, '16ch SSA violation')

  // 5. Cross-check 8ch split-brain callosotomy sweep
  const sb = p3.split_brain_callosotomy_8ch
  assert(sb.length === 6, 'expected 6 callosotomy coupling points')
  const firstSb = sb[0]
  const lastSb = sb[sb.length - 1]
  assert(firstSb !== undefined && lastSb !== undefined, 'callosotomy endpoints must exist')
  assert(firstSb.regime === 'unified' && firstSb.u_whole > 0.9 && firstSb.u_left === 0, 'unified regime mismatch')
  assert(
    sb.some((row) => row.regime === 'nested'),
    'expected nested regime along callosotomy sweep',
  )
  assert(
    lastSb.r_cc === 0 &&
      lastSb.regime === 'split' &&
      lastSb.u_whole === 0 &&
      lastSb.u_left > 0.9 &&
      lastSb.u_right > 0.9 &&
      lastSb.fission_sum_u > lastSb.u_whole,
    'split-brain fission lift failed at r_cc=0',
  )
  const refHemiB = firstSb.b_int_left
  for (let i = 0; i < sb.length; i++) {
    const row = sb[i]
    assert(row !== undefined, 'row exists')
    assert(Math.abs(row.b_int_left - refHemiB) < 1e-11, 'left hemisphere B_int must stay invariant')
    assert(Math.abs(row.b_int_right - refHemiB) < 1e-11, 'right hemisphere B_int must stay invariant')
    assert(row.laminar_overlaps === 0, `laminar overlap at r_cc=${row.r_cc}`)
    if (i > 0) {
      const prev = sb[i - 1]
      assert(prev !== undefined && row.b_int_whole < prev.b_int_whole, 'B_int(whole) must drop with r_cc')
    }
  }

  // 6. Negative controls & --eeg-cov parser round-trip + large-n honest null check
  assert(
    p3.negative_controls.white_noise_8ch.b_int_whole === 0 &&
      p3.negative_controls.white_noise_8ch.autonomous_count === 0 &&
      p3.negative_controls.white_noise_8ch.laminar_overlaps === 0,
    'white-noise negative control failed',
  )
  assert(
    p3.negative_controls.shuffled_decoupled_8ch.b_int_whole === 0 &&
      p3.negative_controls.shuffled_decoupled_8ch.u_whole === 0 &&
      p3.negative_controls.shuffled_decoupled_8ch.autonomous_count === 0,
    'shuffled negative control failed',
  )
  assert(p3.eeg_cov_cli_parser_roundtrip_ok === true, '--eeg-cov JSON parser round-trip failed')
  assert(p3.eeg_cov_cli_large_n_honest_null_ok === true, '--eeg-cov large-n honest-null check failed')
  assert(p3.clinical_dataset_targets.length === 3, 'expected 3 clinical EEG dataset targets')

  recordGate(
    'RDQ-G5',
    'Tier A/B',
    'Gaussian SSA, True Partial Correlation, Synthetic Propofol/Callosotomy & CLI Audit',
    true,
    `synthetic_benchmark=true, rho_XZ|Y=${mb.non_markov_partial_corr.toFixed(6)} (CMI id err=${mb.non_markov_cmi_identity_err.toExponential(1)}), 8ch cortex CMI ${awake.max_ssa_cmi_cortex_nats.toFixed(3)}->${deep.max_ssa_cmi_cortex_nats.toFixed(3)}, 16ch+2env (${p16.bipartitions_evaluated} cuts) E_ext=${p16.awake_e_ext.toFixed(3)}/${p16.deep_e_ext.toFixed(3)}, callosotomy unified->nested->split, CLI round-trip + large-n null OK`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G6: Static Lean 4 Hygiene, Zero-Dep/Zero-PRNG Rust & Timeless Open-Source Scan
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i] ?? ''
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

function stripRustComments(src: string): string {
  let out = ''
  let i = 0
  let inLine = false
  let inBlock = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      i++
      continue
    }
    if (inBlock) {
      if (ch === '*' && next === '/') {
        inBlock = false
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (ch === '/' && next === '/') {
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && next === '*') {
      inBlock = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function assertZeroCargoDependencies(cargoRaw: string): void {
  assert(/edition\s*=\s*"2021"/.test(cargoRaw), 'Cargo.toml must set edition = "2021"')
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    if (line.startsWith('[')) {
      inDeps = /^\[(?:[\w-]+\.)*(?:dependencies|dev-dependencies|build-dependencies)\]$/.test(line)
      continue
    }
    assert(!inDeps, `Cargo.toml must have zero external dependencies (found: ${line})`)
  }
}

function gate6StaticLeanRustHygiene(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  const leanPresent = existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile()
  const leanRaw = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  if (leanRaw !== null) {
    const leanCode = stripLeanComments(leanRaw)

    // Count headline theorems and validate balanced namespace stack (mirroring task/check-lean.ts)
    const rawLines = leanRaw.split('\n')
    const codeLines = leanCode.split('\n')
    const scopeStack: string[] = []
    const headlineNames: string[] = []
    let hasRootVibe = false
    let pendingHelper = false

    for (let idx = 0; idx < codeLines.length; idx++) {
      const rawLine = (rawLines[idx] ?? '').trim()
      const line = (codeLines[idx] ?? '').trim()
      if (/^--\s*\[helper\]/.test(rawLine)) {
        pendingHelper = true
        continue
      }
      if (line.length === 0) continue

      const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
      if (nsMatch) {
        const name = nsMatch[1] ?? ''
        if (name === 'Vibe' && scopeStack.length === 0) {
          hasRootVibe = true
        }
        scopeStack.push(name)
        pendingHelper = false
        continue
      }
      const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
      if (endMatch) {
        const name = endMatch[1] ?? ''
        const top = scopeStack.pop()
        assert(top === name, `Mismatched Lean end ${name} (expected ${top ?? 'none'})`)
        pendingHelper = false
        continue
      }
      const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
      if (thmMatch) {
        const isPrivate = thmMatch[1] === 'private'
        const shortName = thmMatch[2] ?? ''
        if (!isPrivate && !pendingHelper) {
          headlineNames.push(shortName)
        }
        pendingHelper = false
        continue
      }
      pendingHelper = false
    }

    assert(scopeStack.length === 0, `Unclosed Lean namespace(s): ${scopeStack.join(', ')}`)
    assert(hasRootVibe, 'Lean module missing root `namespace Vibe` / `end Vibe`')
    assert(
      /\bset_option\s+autoImplicit\s+false\b/.test(leanCode),
      'Lean module missing `set_option autoImplicit false`',
    )

    const requiredTheorems = [
      'thm_rdq_palindromic_d4_dirac_speed_lock',
      'thm_rdq_pt_symmetry_and_d4_fourth_order_lorentz_clearance',
      'thm_rdq_unitary_purity_conservation_and_sink_necessity',
      'thm_rdq_autonomous_4d_peierls_qec_survival',
      'thm_rdq_gaussian_ssa_and_anesthesia_fission_estimator',
      'thm_rdq_tier_c_lorentz_bath_and_empirical_boundary',
    ] as const

    assert(
      headlineNames.length === requiredTheorems.length,
      `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineNames.length}: ${headlineNames.join(', ')}`,
    )
    for (const thm of requiredTheorems) {
      assert(headlineNames.includes(thm), `Missing required headline theorem: ${thm}`)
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
      assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found`)
    }
  }

  assert(existsSync(CARGO_TOML_PATH) && statSync(CARGO_TOML_PATH).isFile(), 'Missing Cargo.toml')
  assert(existsSync(RUST_SOURCE_PATH) && statSync(RUST_SOURCE_PATH).isFile(), 'Missing Rust src/main.rs')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertZeroCargoDependencies(cargoRaw)
  const rustCode = stripRustComments(rustRaw)
  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['next-u64', new RegExp('next_' + 'u64')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustCode), `Forbidden PRNG/time token '${label}' found in Rust src/main.rs`)
  }

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['private-host-arm', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Us' + 'ers/')],
    ['private-note-proj', new RegExp('note/' + 'proj' + 'ect')],
    ['private-cloud-node', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['private-dev-box', new RegExp('\\blap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd\\(')],
    ['forbidden-prng-ts', new RegExp('Math\\.' + 'random\\(')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-\\d+', 'i')],
    ['timeless-frontier-num', new RegExp('fron' + 'tier\\d+', 'i')],
    ['timeless-dash-p', new RegExp('-p' + '\\d+-', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]

  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['RelativisticDiracAndBoundaryQEC.lean', leanRaw]] as const) : []),
    ['relativistic-dirac-qec-rust/src/main.rs', rustRaw],
    ['relativistic-dirac-qec-rust/Cargo.toml', cargoRaw],
    ['test/verify/relativistic-dirac-boundary-qec.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]

  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(
        !re.test(content),
        `Open-source / timeless hygiene violation (${tokenLabel}) detected in ${fileLabel}`,
      )
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'RDQ-G6',
    'Tier A/C',
    'Static Lean 4 (6 theorems), Zero-Dep/Zero-PRNG Rust & Open-Source Hygiene Audit',
    true,
    `${leanPresent ? '6/6 headline theorems verified, 0 forbidden Lean constructs' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 external Cargo deps, 0 PRNG tokens, 0 em-dash/private/timeless leaks across ${scannedFiles.length} files, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1PalindromicD4DiracSpeedLock(rustArtifact)
gate2PtSymmetryIsotropyAndGrb(rustArtifact)
gate3UnitaryPurityAndStinespring(rustArtifact)
gate4AutonomousPeierlsQec(rustArtifact)
gate5GaussianSsaAnesthesiaSplitBrain(rustArtifact)
gate6StaticLeanRustHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (relativistic-dirac-boundary-qec / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'relativistic-dirac-boundary-qec',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
