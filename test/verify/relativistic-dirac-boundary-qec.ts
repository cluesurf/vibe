// =================================================================================================
// RELATIVISTIC 4D D_4 DIRAC WALK, OPEN-BATH 4D QEC & GAUSSIAN SSA EEG VERIFICATION SUITE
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
//   - RDQ-G1: Palindromic 4D D_4 relativistic Dirac speed lock (c_Dirac = 1, closing 46.4x gap),
//             bounded unitarity, Clifford algebra, and k = 0 mass gap.
//   - RDQ-G2: Palindromic PT symmetry (|k_CP| = 0), 4th-order SO(4) isotropy on D_4^+ vs 2:1
//             Z^4 rotational breaking, O(|k|^6) remainder envelope, and Fermi-LAT GRB 090510 /
//             LHAASO GRB 221009A LIV arrival-time clearance vs bare non-palindromic violation.
//   - RDQ-G3: Closed unitary purity conservation no-go across 200 beats and Stinespring 4x4
//             unitary SWAP open-bath purification resolution.
//   - RDQ-G4: Autonomous 4D Peierls syndrome-cooling QEC survival (M(t) >= Delta_* > 0 for all
//             t = 0..200), gamma = 0 uncooled collapse control, and [[24,1,8]]_3 + 4D membrane
//             exponential lifetime scaling (R^2 > 0.999999).
//   - RDQ-G5: Gaussian differential-entropy SSA (3x3 Hadamard-Fischer identity & Markov iff),
//             anesthesia monotone collapse (2ch, 8ch, 16ch/32,767 cuts), 8ch split-brain
//             callosotomy fission (unified -> nested -> split, 0 laminar overlaps), white-noise
//             and shuffled negative controls, and --eeg-cov JSON parser round-trip audit.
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
const MPC_TO_LIGHT_SEC = 3.085677581491367e22 / 2.99792458e8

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
  readonly distance_mpc: number
  readonly light_travel_s: number
  readonly observed_bound_s: number
  readonly d4_linear_delay_s: number
  readonly d4_quadratic_iso_delay_s: number
  readonly d4_quartic_aniso_delay_s: number
  readonly d4_clears_bound: boolean
  readonly bare_nonpalindromic_delay_s: number
  readonly bare_nonpalindromic_violates: boolean
}

type RustArtifact = {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly part1_palindromic_d4_dirac: {
    readonly d4_positive_root_count: number
    readonly clifford_anticommutator_max_err: number
    readonly unitary_max_err_50_dirs: number
    readonly directions_tested: number
    readonly q_small: number
    readonly q_probe: number
    readonly d4_speed_c_min: number
    readonly d4_speed_c_max: number
    readonly d4_group_velocity_min: number
    readonly d4_group_velocity_max: number
    readonly d4_max_pt_asymmetry_k_cp: number
    readonly d4_o4_coeff_min: number
    readonly d4_o4_coeff_max: number
    readonly d4_o4_rotational_anisotropy: number
    readonly z4_speed_c_min: number
    readonly z4_speed_c_max: number
    readonly z4_o4_coeff_axis: number
    readonly z4_o4_coeff_face_diag: number
    readonly z4_o4_coeff_body_diag: number
    readonly z4_o4_rotational_anisotropy: number
    readonly z4_quartic_sum_axis: number
    readonly z4_quartic_sum_face_diag: number
    readonly z4_quartic_sum_body_diag: number
    readonly bare_cusp_control: {
      readonly c_eff: number
      readonly c_universal: number
      readonly speed_gap_vs_c_universal: number
      readonly speed_gap_vs_c_dirac: number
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
      readonly planck_energy_gev: number
      readonly fermi_lat_grb_090510: GrbAuditEntry
      readonly lhaaso_grb_221009a: GrbAuditEntry
    }
    readonly canonical_directions: readonly {
      readonly direction: string
      readonly c_small: number
      readonly vg_small: number
      readonly c_probe_d4: number
      readonly c_probe_z4: number
      readonly d4_o4_coeff: number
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
    readonly peierls_code_lifetime_scaling: {
      readonly p: number
      readonly gamma: number
      readonly beta: number
      readonly coupling_j: number
      readonly code_label: string
      readonly e_star: number
      readonly code_block_logical_err_rate: number
      readonly sizes: readonly {
        readonly l: number
        readonly peierls_barrier: number
        readonly effective_logical_rate: number
        readonly lifetime_tau: number
        readonly log_tau: number
      }[]
      readonly log_tau_slope_per_l: number
      readonly log_tau_linear_r2: number
    }
  }
  readonly part3_gaussian_ssa_eeg_estimator: {
    readonly markov_blanket_3ch_audit: {
      readonly markov_partial_corr: number
      readonly markov_cmi_nats: number
      readonly markov_schur_residual: number
      readonly markov_petz_fidelity_lb: number
      readonly non_markov_partial_corr: number
      readonly non_markov_cmi_nats: number
      readonly non_markov_schur_residual: number
      readonly non_markov_petz_fidelity_lb: number
    }
    readonly propofol_anesthesia_8ch: readonly {
      readonly stage: string
      readonly alpha: number
      readonly channels: number
      readonly min_ssa_cmi_nats: number
      readonly max_ssa_cmi_nats: number
      readonly b_int_whole: number
      readonly e_ext_whole: number
      readonly margin_whole: number
      readonly graded_unity_whole: number
      readonly autonomous_count: number
      readonly laminar_overlaps: number
      readonly petz_fidelity_lb_max_cmi: number
    }[]
    readonly propofol_anesthesia_16ch: {
      readonly channels: number
      readonly bipartitions_evaluated: number
      readonly awake_b_int: number
      readonly awake_unity: number
      readonly deep_b_int: number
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

function dot4(a: readonly [number, number, number, number], b: readonly [number, number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function d4UnitKinetic(k: readonly [number, number, number, number]): number {
  const invS2 = Math.SQRT1_2
  let sum = 0
  for (const r of D4_POS_ROOTS) {
    const s = Math.sin(dot4(r, k) * invS2)
    sum += s * s
  }
  return sum / 12
}

function d4DispersionS(k: readonly [number, number, number, number], m: number): number {
  const m2 = m * m
  return m2 + (1 - m2) * d4UnitKinetic(k)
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
// Gate RDQ-G1: Palindromic 4D D_4 Relativistic Dirac Speed Lock & Bounded Unitarity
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

  // 2. Bounded unitarity 0 <= m^2 <= S_D4(k, m) <= 1 and k = 0 mass gap across test grid
  const testVecs: readonly (readonly [number, number, number, number])[] = [
    [0, 0, 0, 0],
    [1e-3, 0, 0, 0],
    [Math.PI / 2, Math.PI / 2, 0, 0],
    [Math.PI, Math.PI, 0, 0],
    [0.7, -1.1, 0.4, 2.3],
    [1.5, 1.5, 1.5, 1.5],
  ]
  for (const m of [0, 0.1, 0.25, 0.5, 1.0]) {
    const sZero = d4DispersionS([0, 0, 0, 0], m)
    assert(Math.abs(sZero - m * m) < 1e-15, `k=0 mass gap mismatch for m=${m}`)
    for (const k of testVecs) {
      const s = d4DispersionS(k, m)
      assert(s >= m * m - 1e-15 && s <= 1 + 1e-15, `S_D4 out of [m^2, 1]: ${s}`)
    }
  }

  // 3. Cross-check Rust Part 1 metrics
  assert(p1.d4_positive_root_count === 12, 'expected 12 positive D_4 roots')
  assert(p1.clifford_anticommutator_max_err < 1e-14, 'Clifford anticommutator error too large')
  assert(p1.unitary_max_err_50_dirs < 1e-13, `Bloch-Floquet unitary error ${p1.unitary_max_err_50_dirs}`)
  assert(p1.directions_tested === 50, `expected 50 S^3 directions, got ${p1.directions_tested}`)
  assert(
    Math.abs(p1.d4_speed_c_min - 1.0) < 1e-6 && Math.abs(p1.d4_speed_c_max - 1.0) < 1e-6,
    `D_4 Dirac phase speed must lock to 1.0: [${p1.d4_speed_c_min}, ${p1.d4_speed_c_max}]`,
  )
  assert(
    Math.abs(p1.d4_group_velocity_min - 1.0) < 1e-6 &&
      Math.abs(p1.d4_group_velocity_max - 1.0) < 1e-6,
    `D_4 Dirac group velocity must lock to 1.0: [${p1.d4_group_velocity_min}, ${p1.d4_group_velocity_max}]`,
  )
  assert(
    p1.bare_cusp_control.speed_gap_vs_c_universal > 46 &&
      p1.bare_cusp_control.speed_gap_vs_c_universal < 47,
    'expected ~46.3x bare cusp speed gap vs c_u',
  )
  assert(
    p1.bare_cusp_control.speed_gap_vs_c_dirac > 46 && p1.bare_cusp_control.speed_gap_vs_c_dirac < 47,
    'expected ~46.9x bare cusp speed gap vs c_Dirac=1',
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
    'Palindromic 4D D_4 Relativistic Dirac Speed Lock & Unitarity',
    true,
    `12 D_4^+ moments exact, Clifford err=${p1.clifford_anticommutator_max_err.toExponential(1)}, 4x4 unitary err=${p1.unitary_max_err_50_dirs.toExponential(2)}, c_Dirac=${p1.d4_speed_c_min.toFixed(9)}, vg=${p1.d4_group_velocity_min.toFixed(9)} (closes ${p1.bare_cusp_control.speed_gap_vs_c_universal.toFixed(2)}x cusp gap)`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G2: Palindromic PT Symmetry, 4th-Order SO(4) Isotropy & GRB LIV Clearance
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

  // 2. Exact parity-inversion PT symmetry and O(|k|^6) remainder envelope on test momenta
  const probeVecs: readonly (readonly [number, number, number, number])[] = [
    [0.2, 0, 0, 0],
    [0.1414213562373095, 0.1414213562373095, 0, 0],
    [0.1, 0.1, 0.1, 0.1],
    [0.13, -0.07, 0.21, -0.05],
  ]
  for (const k of probeVecs) {
    const negK: readonly [number, number, number, number] = [-k[0], -k[1], -k[2], -k[3]]
    const sPos = d4DispersionS(k, 0.25)
    const sNeg = d4DispersionS(negK, 0.25)
    assert(Math.abs(sPos - sNeg) < 1e-15, `PT asymmetry found: ${Math.abs(sPos - sNeg)}`)

    const k2 = dot4(k, k)
    const s0 = d4UnitKinetic(k)
    const approx = 0.25 * k2 - (k2 * k2) / 24
    let sum6 = 0
    for (const r of D4_POS_ROOTS) {
      sum6 += Math.pow(dot4(r, k), 6)
    }
    const rem = s0 - approx
    assert(rem >= -1e-15, `O(|k|^6) remainder negative: ${rem}`)
    assert(rem <= sum6 / 2160 + 1e-15, `O(|k|^6) remainder exceeded envelope: ${rem} > ${sum6 / 2160}`)
  }

  // 3. Cross-check Rust isotropy vs Z^4 breaking and GRB LIV bounds
  assert(p1.d4_max_pt_asymmetry_k_cp < 1e-14, `nonzero PT asymmetry: ${p1.d4_max_pt_asymmetry_k_cp}`)
  assert(
    Math.abs(p1.d4_o4_coeff_min - 1 / 24) < 1e-12 &&
      Math.abs(p1.d4_o4_coeff_max - 1 / 24) < 1e-12,
    'D_4 O(k^4) coefficient must equal 1/24 across all directions',
  )
  assert(
    p1.d4_o4_rotational_anisotropy < 1e-14,
    `D_4 O(k^4) anisotropy too large: ${p1.d4_o4_rotational_anisotropy}`,
  )
  assert(
    Math.abs(p1.z4_o4_coeff_axis - 1 / 8) < 1e-12 &&
      Math.abs(p1.z4_o4_coeff_face_diag - 1 / 24) < 1e-12 &&
      Math.abs(p1.z4_o4_coeff_body_diag) < 1e-12 &&
      Math.abs(p1.z4_o4_rotational_anisotropy - 1 / 8) < 1e-12,
    'Z^4 O(k^4) rotational-breaking control values mismatch',
  )
  assert(
    p1.z4_quartic_sum_axis === 1.0 &&
      p1.z4_quartic_sum_face_diag === 0.5 &&
      p1.z4_quartic_sum_body_diag === 0.25,
    'Z^4 2:1 and 4:1 quartic-sum controls mismatch',
  )

  // Independent GRB delay check
  const fermi = p1.grb_liv_audit.fermi_lat_grb_090510
  const lhaaso = p1.grb_liv_audit.lhaaso_grb_221009a

  const fermiT = 5840 * MPC_TO_LIGHT_SEC
  const fermiR = 31 / PLANCK_ENERGY_GEV
  const fermiDt2 = (1 / 24) * fermiT * fermiR * fermiR
  const fermiDt4 = (1 / 24) * fermiT * Math.pow(fermiR, 4)
  const fermiBare = 0.717 * fermiT * fermiR

  const lhaasoT = 740 * MPC_TO_LIGHT_SEC
  const lhaasoR = 18000 / PLANCK_ENERGY_GEV
  const lhaasoDt2 = (1 / 24) * lhaasoT * lhaasoR * lhaasoR
  const lhaasoDt4 = (1 / 24) * lhaasoT * Math.pow(lhaasoR, 4)
  const lhaasoBare = 0.717 * lhaasoT * lhaasoR

  assert(fermi.d4_linear_delay_s === 0 && lhaaso.d4_linear_delay_s === 0, 'linear delay must be 0')
  assert(Math.abs(fermi.d4_quadratic_iso_delay_s - fermiDt2) / fermiDt2 < 1e-5, 'Fermi dt2 mismatch')
  assert(Math.abs(fermi.d4_quartic_aniso_delay_s - fermiDt4) / fermiDt4 < 1e-5, 'Fermi dt4 mismatch')
  assert(Math.abs(fermi.bare_nonpalindromic_delay_s - fermiBare) / fermiBare < 1e-5, 'Fermi bare mismatch')
  assert(Math.abs(lhaaso.d4_quadratic_iso_delay_s - lhaasoDt2) / lhaasoDt2 < 1e-5, 'LHAASO dt2 mismatch')
  assert(Math.abs(lhaaso.d4_quartic_aniso_delay_s - lhaasoDt4) / lhaasoDt4 < 1e-5, 'LHAASO dt4 mismatch')
  assert(Math.abs(lhaaso.bare_nonpalindromic_delay_s - lhaasoBare) / lhaasoBare < 1e-5, 'LHAASO bare mismatch')

  assert(fermi.d4_clears_bound && fermi.d4_quadratic_iso_delay_s < 2e-19, 'Fermi-LAT clearance failed')
  assert(fermi.bare_nonpalindromic_violates && fermi.bare_nonpalindromic_delay_s > 0.859, 'Fermi bare must violate')
  assert(
    lhaaso.d4_clears_bound &&
      lhaaso.d4_quadratic_iso_delay_s < 1e-14 &&
      lhaaso.d4_quartic_aniso_delay_s < 1e-25,
    'LHAASO GRB 221009A clearance failed',
  )
  assert(lhaaso.bare_nonpalindromic_violates && lhaaso.bare_nonpalindromic_delay_s > 80, 'LHAASO bare must violate')

  recordGate(
    'RDQ-G2',
    'Tier A/B',
    'PT Symmetry, 4th-Order SO(4) Isotropy & Fermi-LAT / LHAASO GRB Clearance',
    true,
    `256/256 4th moments exact, |k_CP|=${p1.d4_max_pt_asymmetry_k_cp.toExponential(1)}, D_4 O(k^4) aniso=${p1.d4_o4_rotational_anisotropy.toExponential(2)} vs Z^4=${p1.z4_o4_rotational_anisotropy.toFixed(3)}, LHAASO dt2=${lhaaso.d4_quadratic_iso_delay_s.toExponential(2)} s, dt4=${lhaaso.d4_quartic_aniso_delay_s.toExponential(2)} s (bare=${lhaaso.bare_nonpalindromic_delay_s.toFixed(1)} s violates)`,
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
    [cAdd(cMul(a[0][0], b[0][0]), cMul(a[0][1], b[1][0])), cAdd(cMul(a[0][0], b[0][1]), cMul(a[0][1], b[1][1]))],
    [cAdd(cMul(a[1][0], b[0][0]), cMul(a[1][1], b[1][0])), cAdd(cMul(a[1][0], b[0][1]), cMul(a[1][1], b[1][1]))],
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
// Gate RDQ-G4: Autonomous 4D Peierls QEC Survival, Uncooled Collapse & Lifetime Scaling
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
  assert(firstCollapse === 54 && ctrl.first_collapse_tick === 54, `expected collapse at t=54, got ${ctrl.first_collapse_tick}`)
  assert(Math.abs(ctrl.e_t200 - eUnc) < 1e-10, 'uncooled e_t200 mismatch')
  assert(ctrl.margin_t200 < -5.3 && ctrl.collapses_in_finite_time, 'uncooled control must collapse')

  // 3. Independently verify [[24,1,8]]_3 + 4D Peierls exponential lifetime scaling
  const sc = p2.peierls_code_lifetime_scaling
  const eStarSc = sc.p / (sc.p + sc.gamma)
  let blockRate = 0
  for (let w = 4; w <= 24; w++) {
    blockRate += binom(24, w) * Math.pow(eStarSc, w) * Math.pow(1 - eStarSc, 24 - w)
  }
  assert(
    Math.abs(sc.code_block_logical_err_rate - blockRate) / blockRate < 1e-5,
    '[[24,1,8]]_3 logical rate mismatch',
  )
  assert(sc.sizes.length === 5, 'expected 5 membrane sizes L=4,6,8,10,12')
  for (const sRow of sc.sizes) {
    const barrier = 2 * sc.coupling_j * sRow.l
    const eff = blockRate * Math.exp(-sc.beta * barrier)
    const tau = 1 / eff
    assert(Math.abs(sRow.peierls_barrier - barrier) < 1e-9, `barrier mismatch at L=${sRow.l}`)
    assert(Math.abs(sRow.log_tau - Math.log(tau)) < 1e-6, `log_tau mismatch at L=${sRow.l}`)
  }
  assert(Math.abs(sc.log_tau_slope_per_l - 2 * sc.beta * sc.coupling_j) < 1e-9, 'Peierls slope mismatch')
  assert(sc.log_tau_linear_r2 > 0.999999, `Peierls log-linear R^2 too low: ${sc.log_tau_linear_r2}`)

  recordGate(
    'RDQ-G4',
    'Tier A/B',
    'Autonomous 4D Peierls QEC All-Time Survival & Uncooled Collapse Control',
    true,
    `9/9 active sweeps survive t=0..200 (exact contraction err <1e-13), gamma=0 collapses at t=${ctrl.first_collapse_tick} (M(200)=${ctrl.margin_t200.toFixed(3)}), [[24,1,8]]_3 Peierls slope=${sc.log_tau_slope_per_l.toFixed(3)}/L R^2=${sc.log_tau_linear_r2.toFixed(9)}`,
    t0,
  )
}

// =================================================================================================
// Gate RDQ-G5: Gaussian SSA, Anesthesia Monotone Collapse, Split-Brain Fission & Controls
// =================================================================================================

function gate5GaussianSsaAnesthesiaSplitBrain(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_gaussian_ssa_eeg_estimator

  // 1. Independent 3x3 Hadamard-Fischer SSA & Markov blanket check
  const a = 1.5
  const b = 2.0
  const c = 1.8
  const x = 0.9
  const y = 0.8
  const zMark = (x * y) / b
  const zNon = zMark + 0.45

  const check3 = (z: number): { readonly cmi: number; readonly resid: number } => {
    const cov = [
      [a, x, z],
      [x, b, y],
      [z, y, c],
    ]
    const det3 = a * b * c + 2 * x * y * z - a * y * y - b * z * z - c * x * x
    const resid = Math.abs((a * b - x * x) * (b * c - y * y) - b * det3 - Math.pow(b * z - x * y, 2))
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
    return { cmi: 0.5 * (ldXY + ldYZ - ldY - ldXYZ), resid }
  }
  const mTs = check3(zMark)
  const nTs = check3(zNon)
  assert(mTs.resid < 1e-13 && Math.abs(mTs.cmi) < 1e-14, 'TS Markov blanket CMI must be 0')
  assert(nTs.resid < 1e-13 && nTs.cmi > 0.06, 'TS non-Markov CMI must be > 0')

  const mb = p3.markov_blanket_3ch_audit
  assert(Math.abs(mb.markov_cmi_nats) < 1e-14 && Math.abs(mb.markov_petz_fidelity_lb - 1.0) < 1e-12, 'Rust Markov audit mismatch')
  assert(Math.abs(mb.non_markov_cmi_nats - nTs.cmi) < 1e-10, 'Rust non-Markov CMI mismatch')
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

  // 3. Cross-check 8ch propofol anesthesia ladder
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
    assert(st.min_ssa_cmi_nats >= -1e-12, `SSA violation at stage ${st.stage}`)
    assert(st.laminar_overlaps === 0, `laminar overlap at stage ${st.stage}`)
  }

  // 4. Cross-check 16ch exhaustive bipartition (32,767 cuts) propofol benchmark
  const p16 = p3.propofol_anesthesia_16ch
  assert(p16.channels === 16 && p16.bipartitions_evaluated === 32767, '16ch exact cut count mismatch')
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

  // 6. Negative controls & --eeg-cov parser round-trip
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
  assert(p3.clinical_dataset_targets.length === 3, 'expected 3 clinical EEG dataset targets')

  recordGate(
    'RDQ-G5',
    'Tier A/B',
    'Gaussian SSA, Propofol Anesthesia Collapse, Split-Brain Fission & Controls',
    true,
    `3ch Schur resid=${mTs.resid.toExponential(1)}, 8ch propofol u=${awake.graded_unity_whole.toFixed(3)}->0.000->${recovery.graded_unity_whole.toFixed(3)}, 16ch (${p16.bipartitions_evaluated} cuts) u=${p16.awake_unity.toFixed(3)}->0, callosotomy unified->nested->split (u_L+u_R=${lastSb.fission_sum_u.toFixed(3)} > u_whole=0), 0 laminar overlaps, --eeg-cov round-trip OK`,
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

  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Missing Lean module: ${LEAN_MODULE_PATH}`,
  )
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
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

  const scannedFiles: readonly (readonly [string, string])[] = [
    ['RelativisticDiracAndBoundaryQEC.lean', leanRaw],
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
    `6/6 headline theorems verified, 0 forbidden Lean constructs, 0 external Cargo deps, 0 PRNG tokens, 0 em-dash/private/timeless leaks across ${scannedFiles.length} files, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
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
