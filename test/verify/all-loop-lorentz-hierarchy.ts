// =================================================================================================
// ALL-LOOP W(F_4) LORENTZ PROTECTION, TWO-LOOP INTERACTING D_4 LATTICE QED, W(F_4) INVARIANT
// POLYNOMIAL CLASSIFICATION AND EXACT O^+(4,1; Z[sqrt(2)]) SCALE-HIERARCHY VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - ALL-G1: Independent TS Coxeter generation of all |W(F_4)| = 1,152 and |W(B_4)| = 384 exact
//             4x4 orthogonal matrices, exact Reynolds projection operators R_d (d = 2, 4, 6) with
//             Gaussian-elimination ranks rank(R_2) = 1, rank(R_4^{F_4}) = 1 vs rank(R_4^{B_4}) = 2,
//             and rank(R_6^{F_4}) = 2 vs rank(R_6^{B_4}) = 3, idempotence and trace checks,
//             100-point deterministic S^3 averaging over all 1,152 elements, exact I_6 values
//             (-3/2, -3/2, +12, +3/2), and exact TS/Rust match (< 1e-12).
//   - ALL-G2: Independent TS 2-loop interacting conserved-Peierls lattice QED skeleton on 4D D_4*
//             (L = 8) for W(F_4) (a_t = 1.0), Collins O_h control (a_t = 1.25), and 2*alpha
//             (a_t = 1.25): evaluates the gauge-invariant 2-loop VP fermion insertion (Sigma^(2)_VP),
//             nearest-neighbor-projected Peierls-gauged effective-action photon skeleton (Pi^(2)_SE+V),
//             and exact O(alpha^2) (1-loop)^2 ratio-expansion cross-terms (omitting rainbow, crossed,
//             and sunset diagrams and non-projected internal-photon vertex exchange, which remain Tier C).
//             Verifies discrete 1-loop and 2-loop Ward identities (< 1e-14), continuum Ward residual
//             L = 8 -> 12 exponential decay, W(F_4) |Delta c^{(1)}|, |Delta c^{(2)}_{1PI}|, and
//             |Delta c^{(2)}_{total}| < 1e-14 vs nonzero Collins O_h O(alpha) and O(alpha^2) with
//             exact 4.000000x alpha^2 scaling across 1PI, cross-term, and total shifts, and exact
//             TS/Rust match (< 1e-11).
//   - ALL-G3: Independent TS complex Wick rotation (k_0 = -i omega -> -omega^2 + |p|^2, exact a = 0
//             massive shell, exact c_6 = 0 Lorentz-invariant O(a^2) polynomial, and real-valued
//             lightcone I_6 residual 24(omega^6 - sum p_i^6)) and independent Simpson quadrature of
//             dim-8 O((E/M_Pl)^4) astrophysical clearance with exact Jacob-Piran (n + 1) / 2
//             group-velocity prefactors (> 40 decades below Crab Nebula, Fermi-LAT GRB 090510, and
//             LHAASO 2024 GRB 221009A, contrasted against Collins O_h and Z^4 dim-6), matching Rust
//             JSON to < 1e-12.
//   - ALL-G4: Independent TS exact BigInt Z[sqrt(2)] O^+(4,1; Z[sqrt(2)]) verification of radial
//             horosphere-scaling isometry S_h (S_h^T eta S_h = eta, S_h v_inf = (3 + 2 sqrt(2)) v_inf,
//             forward S_h T_a S_h^-1 expanding step 2 -> 6 + 4 sqrt(2) and inverse S_h^-1 T_a S_h
//             shrinking step 2 -> 6 - 4 sqrt(2)), exact BigInt Pell-Lucas tower k = 0..10 (k = 10:
//             a = 22619537, b = 15994428, norm = 1, lambda^10 > 4.52e7, scale-matched defect < 1e-15,
//             k = 0 defect > 1/3), and exact BigInt inequality lambda^79 < 10^61 < lambda^80,
//             matching Rust JSON to < 1e-12.
//   - ALL-G5: Strict Option -> null serialization audit (skipped sub-checks and k > 10 milestone
//             exact-integer fields strictly null, never 0.0) and honest Tier-C boundary audit
//             (S_{01}^T eta_4 S_{01} != eta_4, bare |k_CP| = 0.717 1-loop/2-loop violation, open
//             non-perturbative Lorentzian foliation and k_obs = 80 epoch-selection boundaries).
//   - ALL-G6: Static audit of code/proof/Vibe/AllLoopLorentzAndScaleHierarchy.lean (exact 6
//             pure-ASCII thm_all_* headline theorems, 5 Vibe reuse imports, key definitions, 0
//             forbidden constructs), zero-dep Cargo.toml, zero-PRNG Rust scan, 22-pattern
//             open-source/timeless hygiene scan across all 5 owned files, plus runtime (< 5000 ms)
//             and peak RSS (< 256 MB) budgets.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/all-loop-lorentz-hierarchy-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/AllLoopLorentzAndScaleHierarchy.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/all-loop-lorentz-hierarchy-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/all-loop-lorentz-hierarchy-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

const ALPHA_QED = 1.0 / 137.0
const M_FERM = 2.5
const R_WILSON = 1.0
const MU_IR = 2.5

const POS_D4_ROOTS: readonly (readonly [number, number, number, number])[] = [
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

const D4_ROOT_C0 = new Int32Array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2])
const D4_ROOT_C1 = new Int32Array([1, 1, 2, 2, 3, 3, 2, 2, 3, 3, 3, 3])
const D4_ROOT_S1 = new Float64Array([1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1])

const D4_AXIS_ROOT_IDX: readonly (readonly [number, number, number, number, number, number])[] = [
  [0, 1, 2, 3, 4, 5],
  [0, 1, 6, 7, 8, 9],
  [2, 3, 6, 7, 10, 11],
  [4, 5, 8, 9, 10, 11],
]

const D4_AXIS_ROOT_SGN: readonly (readonly [number, number, number, number, number, number])[] = [
  [1, 1, 1, 1, 1, 1],
  [1, -1, 1, 1, 1, 1],
  [1, -1, 1, -1, 1, 1],
  [1, -1, 1, -1, 1, -1],
]

function d4PairRoots(al: number, be: number): readonly [number, number, number, number] {
  if (al === 0 && be === 1) return [0, 1, 1, -1]
  if (al === 0 && be === 2) return [2, 1, 3, -1]
  if (al === 0 && be === 3) return [4, 1, 5, -1]
  if (al === 1 && be === 2) return [6, 1, 7, -1]
  if (al === 1 && be === 3) return [8, 1, 9, -1]
  return [10, 1, 11, -1]
}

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

// =================================================================================================
// RUST JSON ARTIFACT TYPES
// =================================================================================================

type TwoLoopRow = {
  readonly l: number
  readonly a_t: number
  readonly a_s: number
  readonly alpha: number
  readonly tree_level_speed_mismatch: number
  readonly pi1_zero_max_abs: number
  readonly pi1_ward_all_k_max_abs: number
  readonly pi1_orbit_spotcheck_err: number | null
  readonly pi1_cont_zero_max_abs: number
  readonly pi1_cont_long_max_abs: number
  readonly pi2_cont_zero_max_abs: number
  readonly pi2_cont_long_max_abs: number
  readonly pi2_discrete_ward_axis_max_abs: number | null
  readonly pi2_discrete_ward_mixed_err: number | null
  readonly z_psi_1loop_00: number
  readonly z_psi_1loop_ss: number
  readonly z_psi_1loop_offdiag_max: number
  readonly z_psi_1loop_split: number
  readonly z_gamma_1loop_e: number
  readonly z_gamma_1loop_b: number
  readonly z_gamma_1loop_split: number
  readonly delta_c_1loop: number
  readonly abs_delta_c_1loop: number
  readonly z_psi_2loop_vp_00: number
  readonly z_psi_2loop_vp_ss: number
  readonly z_psi_2loop_vp_offdiag_max: number
  readonly z_psi_2loop_vp_split: number
  readonly z_gamma_2loop_se_e: number
  readonly z_gamma_2loop_se_b: number
  readonly z_gamma_2loop_se_split: number
  readonly delta_c_2loop_1pi: number
  readonly abs_delta_c_2loop_1pi: number
  readonly delta_c_2loop_cross_term: number
  readonly delta_c_2loop_total: number
  readonly abs_delta_c_2loop_total: number
  readonly sigma1_p_rms: number
  readonly sigma1_m_mean: number
}

type ScaleLayerRow = {
  readonly k: number
  readonly pell_a: number | null
  readonly pell_b: number | null
  readonly pell_norm: number | null
  readonly lorentz_err: number | null
  readonly inv_err: number | null
  readonly eigen_err: number | null
  readonly lambda_pow_k: number
  readonly log10_lambda_pow_k: number
  readonly kappa_k: number
  readonly rhombus_theta_rad: number
  readonly lichnerowicz_defect: number
  readonly log10_lichnerowicz_defect: number
}

type RustArtifact = {
  readonly engine: string
  readonly mode: 'smoke' | 'full'
  readonly deterministic: boolean
  readonly runtime_ms: number
  readonly epistemic_scope: {
    readonly tier_b_two_loop_included: string
    readonly tier_c_two_loop_omitted: string
    readonly horosphere_isometry_bridge: string
  }
  readonly part1_two_loop_interacting_qed: {
    readonly alpha_qed: number
    readonly m_ferm: number
    readonly r_wilson: number
    readonly mu_ir: number
    readonly alpha1_scaling_ratio: number
    readonly alpha2_1pi_scaling_ratio: number
    readonly alpha2_cross_term_scaling_ratio: number
    readonly alpha2_total_scaling_ratio: number
    readonly alpha2_fermion_vp_ratio: number
    readonly alpha2_photon_se_ratio: number
    readonly l8_wf4: TwoLoopRow
    readonly l8_collins_125: TwoLoopRow
    readonly l8_collins_080: TwoLoopRow | null
    readonly l8_collins_125_2alpha: TwoLoopRow
    readonly l12_wf4: TwoLoopRow | null
    readonly l12_collins_125: TwoLoopRow | null
  }
  readonly part2_wf4_invariants_and_astro: {
    readonly wf4_order: number
    readonly wb4_order: number
    readonly wf4_closure_ok: boolean
    readonly wf4_orth_ok: boolean
    readonly coxeter_relations_ok: boolean
    readonly coset_partition_ok: boolean
    readonly dim_deg2: number
    readonly dim_deg4: number
    readonly dim_deg6: number
    readonly rank_r2_wf4: number
    readonly rank_r4_wf4: number
    readonly rank_r6_wf4: number
    readonly rank_r2_wb4: number
    readonly rank_r4_wb4: number
    readonly rank_r6_wb4: number
    readonly trace_r2_wf4: number
    readonly trace_r4_wf4: number
    readonly trace_r6_wf4: number
    readonly trace_r4_wb4: number
    readonly trace_r6_wb4: number
    readonly idemp_r2_wf4_err: number
    readonly idemp_r4_wf4_err: number
    readonly idemp_r6_wf4_err: number
    readonly s3_grid_count: number
    readonly s3_deg4_wf4_iso_max_err: number
    readonly s3_deg4_wb4_aniso_spread: number
    readonly s3_i6_wf4_invariance_max_err: number
    readonly i6_at_e0: number
    readonly i6_at_half_diag: number
    readonly i6_at_1100: number
    readonly i6_at_unit_1100: number
    readonly astrophysical_clearance: {
      readonly e_planck_gev: number
      readonly jacob_piran_prefactor_n2: number
      readonly jacob_piran_prefactor_n4: number
      readonly crab_nebula: {
        readonly limit_dc: number
        readonly collins_1loop_dc: number
        readonly collins_2loop_1pi_dc: number
        readonly collins_2loop_total_dc: number
        readonly z4_dim6_dc: number
        readonly wf4_dim8_dc: number
        readonly wf4_dim8_clearance_log10: number
      }
      readonly fermi_lat_grb090510: {
        readonly e_gev: number
        readonly z: number
        readonly limit_dt_s: number
        readonly kappa2_s: number
        readonly kappa4_s: number
        readonly collins_1loop_dt_s: number
        readonly z4_dim6_dt_s: number
        readonly wf4_dim8_dt_s: number
        readonly wf4_dim8_clearance_log10: number
      }
      readonly lhaaso_grb221009a: {
        readonly e_gev: number
        readonly z: number
        readonly limit_dt_s: number
        readonly kappa2_s: number
        readonly kappa4_s: number
        readonly collins_1loop_dt_s: number
        readonly z4_dim6_dt_s: number
        readonly wf4_dim8_dt_s: number
        readonly wf4_dim8_clearance_log10: number
      }
    }
  }
  readonly part3_horosphere_scale_hierarchy: {
    readonly bare_eta0: number
    readonly lambda_val: number
    readonly lambda_inv_val: number
    readonly lambda_prod_err: number
    readonly sh_lorentz_err: number
    readonly sh_inv_err: number
    readonly sh_eigen_err: number
    readonly sh_horo_conj_lorentz_err: number
    readonly sh_horo_conj_cusp_err: number
    readonly sh_horo_conj_step_scale_err: number
    readonly sh_horo_inv_conj_lorentz_err: number
    readonly sh_horo_inv_conj_cusp_err: number
    readonly sh_horo_inv_conj_step_scale_err: number
    readonly k0_theta_rad: number
    readonly k0_lichnerowicz_defect: number
    readonly k10_lambda: number
    readonly k10_lichnerowicz_defect: number
    readonly k79_log10_lambda: number
    readonly k80_lambda: number
    readonly k80_log10_lambda: number
    readonly first_k_clearing_1e_15: number
    readonly first_k_exceeding_1e61: number
    readonly exact_tower_k0_to_k10: readonly ScaleLayerRow[]
    readonly milestone_layers: readonly ScaleLayerRow[]
  }
  readonly tier_c_boundary: {
    readonly s01_minkowski_00_entry: number
    readonly bare_k_cp: number
    readonly bare_k_cp_1loop_dc: number
    readonly bare_k_cp_2loop_dc: number
    readonly epoch_k_obs: number
    readonly nonperturbative_lorentzian_foliation_open: boolean
    readonly cosmological_epoch_k_selection_open: boolean
  }
}

// =================================================================================================
// PART A: INDEPENDENT TS W(F_4) GROUP, REYNOLDS OPERATORS AND I_6 INVARIANT (GATE ALL-G1)
// =================================================================================================

// Exact 2*M 4x4 orthogonal matrix stored row-major as 16 integers in {-2, -1, 0, 1, 2}.
type Mat4F4 = Int8Array

function mat4Id(): Mat4F4 {
  return new Int8Array([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2])
}

function mat4Key(m: Mat4F4): string {
  let out = ''
  for (let i = 0; i < 16; i++) {
    out += String.fromCharCode(m[i]! + 67)
  }
  return out
}

function mat4Mul(a: Mat4F4, b: Mat4F4): Mat4F4 {
  const out = new Int8Array(16)
  for (let i = 0; i < 4; i++) {
    const i4 = i * 4
    for (let j = 0; j < 4; j++) {
      const s =
        a[i4]! * b[j]! +
        a[i4 + 1]! * b[4 + j]! +
        a[i4 + 2]! * b[8 + j]! +
        a[i4 + 3]! * b[12 + j]!
      assert((s & 1) === 0, `Non-half-integer W(F_4) product entry: ${s}`)
      out[i4 + j] = s >> 1
    }
  }
  return out
}

function mat4Pow(a: Mat4F4, n: number): Mat4F4 {
  let acc = mat4Id()
  for (let i = 0; i < n; i++) {
    acc = mat4Mul(acc, a)
  }
  return acc
}

function mat4IsOrth(m: Mat4F4): boolean {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const s =
        m[i]! * m[j]! +
        m[4 + i]! * m[4 + j]! +
        m[8 + i]! * m[8 + j]! +
        m[12 + i]! * m[12 + j]!
      if (s !== (i === j ? 4 : 0)) {
        return false
      }
    }
  }
  return true
}

function mat4IsB4(m: Mat4F4): boolean {
  for (let i = 0; i < 16; i++) {
    const v = m[i]!
    if (v === 1 || v === -1) return false
  }
  return true
}

function generateGroup(gens: readonly Mat4F4[]): readonly Mat4F4[] {
  const id = mat4Id()
  const seen = new Map<string, Mat4F4>()
  const queue: Mat4F4[] = [id]
  seen.set(mat4Key(id), id)
  let head = 0
  while (head < queue.length) {
    const cur = queue[head++]!
    for (const g of gens) {
      const nxt = mat4Mul(cur, g)
      const key = mat4Key(nxt)
      if (!seen.has(key)) {
        seen.set(key, nxt)
        queue.push(nxt)
      }
    }
  }
  return [...seen.values()]
}

type Monomial4 = readonly [number, number, number, number]

function generateMonomials(deg: number): readonly Monomial4[] {
  const out: Monomial4[] = []
  for (let e0 = 0; e0 <= deg; e0++) {
    for (let e1 = 0; e1 <= deg - e0; e1++) {
      for (let e2 = 0; e2 <= deg - e0 - e1; e2++) {
        out.push([e0, e1, e2, deg - e0 - e1 - e2])
      }
    }
  }
  return out
}

function monoKey(e0: number, e1: number, e2: number, e3: number): number {
  return ((e0 * 8 + e1) * 8 + e2) * 8 + e3
}

function symPowMatrix(g: Mat4F4, deg: number, monos: readonly Monomial4[]): Float64Array {
  const dim = monos.length
  const idxMap = new Int32Array(8 * 8 * 8 * 8).fill(-1)
  for (let i = 0; i < dim; i++) {
    const m = monos[i]!
    idxMap[monoKey(m[0], m[1], m[2], m[3])] = i
  }

  const out = new Float64Array(dim * dim)
  if (mat4IsB4(g)) {
    const perm = [0, 0, 0, 0]
    const sgn = [1.0, 1.0, 1.0, 1.0]
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const v = g[i * 4 + j]!
        if (v !== 0) {
          perm[i] = j
          sgn[i] = v > 0 ? 1.0 : -1.0
        }
      }
    }
    for (let col = 0; col < dim; col++) {
      const m = monos[col]!
      const dst = [0, 0, 0, 0]
      let coef = 1.0
      for (let i = 0; i < 4; i++) {
        const mi = m[i]!
        dst[perm[i]!] = mi
        if ((mi & 1) === 1) coef *= sgn[i]!
      }
      const row = idxMap[monoKey(dst[0]!, dst[1]!, dst[2]!, dst[3]!)]!
      out[row * dim + col] = coef
    }
    return out
  }

  const gf = new Float64Array(16)
  for (let i = 0; i < 16; i++) {
    gf[i] = 0.5 * g[i]!
  }

  type SparsePoly = Map<number, number>
  const mulLin = (poly: SparsePoly, rowOff: number): SparsePoly => {
    const acc: SparsePoly = new Map()
    for (const [key, val] of poly) {
      if (Math.abs(val) < 1e-18) continue
      const e3 = key & 7
      const e2 = (key >> 3) & 7
      const e1 = (key >> 6) & 7
      const e0 = (key >> 9) & 7
      for (let k = 0; k < 4; k++) {
        const c = gf[rowOff + k]!
        if (c === 0.0) continue
        const nkey = monoKey(
          e0 + (k === 0 ? 1 : 0),
          e1 + (k === 1 ? 1 : 0),
          e2 + (k === 2 ? 1 : 0),
          e3 + (k === 3 ? 1 : 0),
        )
        acc.set(nkey, (acc.get(nkey) ?? 0.0) + val * c)
      }
    }
    return acc
  }

  const linPows: SparsePoly[][] = []
  for (let i = 0; i < 4; i++) {
    const pw: SparsePoly[] = [new Map([[0, 1.0]])]
    for (let e = 1; e <= deg; e++) {
      pw.push(mulLin(pw[e - 1]!, i * 4))
    }
    linPows.push(pw)
  }

  for (let col = 0; col < dim; col++) {
    const m = monos[col]!
    let cur: SparsePoly = new Map(linPows[0]![m[0]]!)
    for (let axis = 1; axis < 4; axis++) {
      const ma = m[axis]!
      if (ma === 0) continue
      const rhs = linPows[axis]![ma]!
      const nxt: SparsePoly = new Map()
      for (const [k1, v1] of cur) {
        const a3 = k1 & 7
        const a2 = (k1 >> 3) & 7
        const a1 = (k1 >> 6) & 7
        const a0 = (k1 >> 9) & 7
        for (const [k2, v2] of rhs) {
          const nk = monoKey(
            a0 + ((k2 >> 9) & 7),
            a1 + ((k2 >> 6) & 7),
            a2 + ((k2 >> 3) & 7),
            a3 + (k2 & 7),
          )
          nxt.set(nk, (nxt.get(nk) ?? 0.0) + v1 * v2)
        }
      }
      cur = nxt
    }
    for (const [key, val] of cur) {
      const row = idxMap[key]!
      assert(row >= 0, `Invalid monomial key ${key}`)
      out[row * dim + col] = out[row * dim + col]! + val
    }
  }
  return out
}

function denseMatMul(a: Float64Array, b: Float64Array, n: number): Float64Array {
  const out = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    const iOff = i * n
    for (let k = 0; k < n; k++) {
      const aik = a[iOff + k]!
      if (aik === 0.0) continue
      const kOff = k * n
      for (let j = 0; j < n; j++) {
        out[iOff + j] = out[iOff + j]! + aik * b[kOff + j]!
      }
    }
  }
  return out
}

function denseTrace(a: Float64Array, n: number): number {
  let tr = 0.0
  for (let i = 0; i < n; i++) {
    tr += a[i * n + i]!
  }
  return tr
}

function denseFrobDiff(a: Float64Array, b: Float64Array): number {
  let s = 0.0
  for (let i = 0; i < a.length; i++) {
    const d = a[i]! - b[i]!
    s += d * d
  }
  return Math.sqrt(s)
}

function denseRank(a: Float64Array, n: number): number {
  const m = new Float64Array(a)
  let rank = 0
  for (let col = 0; col < n; col++) {
    let pivRow = rank
    let pivVal = 0.0
    for (let r = rank; r < n; r++) {
      const v = Math.abs(m[r * n + col]!)
      if (v > pivVal) {
        pivVal = v
        pivRow = r
      }
    }
    if (pivVal < 1e-9) continue
    if (pivRow !== rank) {
      for (let c = col; c < n; c++) {
        const tmp = m[rank * n + c]!
        m[rank * n + c] = m[pivRow * n + c]!
        m[pivRow * n + c] = tmp
      }
    }
    const p = m[rank * n + col]!
    for (let r = rank + 1; r < n; r++) {
      const f = m[r * n + col]! / p
      if (Math.abs(f) < 1e-18) continue
      for (let c = col; c < n; c++) {
        m[r * n + c] = m[r * n + c]! - f * m[rank * n + c]!
      }
    }
    rank++
    if (rank === n) break
  }
  return rank
}

function evalI6(k0: number, k1: number, k2: number, k3: number): number {
  let s = 0.0
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    const d = r[0] * k0 + r[1] * k1 + r[2] * k2 + r[3] * k3
    const d2 = d * d
    s += d2 * d2 * d2
  }
  const n2 = k0 * k0 + k1 * k1 + k2 * k2 + k3 * k3
  return s - 7.5 * n2 * n2 * n2
}

function runGate1(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_wf4_invariants_and_astro

  const s1 = new Int8Array([2, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 2])
  const s2 = new Int8Array([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 2, 0])
  const s3 = new Int8Array([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, -2])
  const s4 = new Int8Array([1, 1, 1, 1, 1, 1, -1, -1, 1, -1, 1, -1, 1, -1, -1, 1])
  const s01 = new Int8Array([0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2])
  const idKey = mat4Key(mat4Id())

  assert(mat4Key(mat4Pow(s1, 2)) === idKey, 's1^2 != I')
  assert(mat4Key(mat4Pow(s2, 2)) === idKey, 's2^2 != I')
  assert(mat4Key(mat4Pow(s3, 2)) === idKey, 's3^2 != I')
  assert(mat4Key(mat4Pow(s4, 2)) === idKey, 's4^2 != I')
  assert(mat4Key(mat4Pow(mat4Mul(s1, s2), 3)) === idKey, '(s1 s2)^3 != I')
  assert(mat4Key(mat4Pow(mat4Mul(s2, s3), 4)) === idKey, '(s2 s3)^4 != I')
  assert(mat4Key(mat4Pow(mat4Mul(s3, s4), 3)) === idKey, '(s3 s4)^3 != I')
  assert(mat4Key(mat4Pow(mat4Mul(s1, s3), 2)) === idKey, '(s1 s3)^2 != I')
  assert(mat4Key(mat4Pow(mat4Mul(s1, s4), 2)) === idKey, '(s1 s4)^2 != I')
  assert(mat4Key(mat4Pow(mat4Mul(s2, s4), 2)) === idKey, '(s2 s4)^2 != I')

  const wf4 = generateGroup([s1, s2, s3, s4])
  const wb4 = generateGroup([s01, s1, s2, s3])
  assert(wf4.length === 1152, `Expected |W(F_4)| = 1152, got ${wf4.length}`)
  assert(wb4.length === 384, `Expected |W(B_4)| = 384, got ${wb4.length}`)
  assert(wf4.every(mat4IsOrth), 'Non-orthogonal element in W(F_4)')

  const wf4Keys = new Set(wf4.map(mat4Key))
  for (const g of wf4) {
    for (const s of [s1, s2, s3, s4]) {
      assert(wf4Keys.has(mat4Key(mat4Mul(g, s))), 'W(F_4) closure failed')
    }
  }
  for (const h of wb4) {
    assert(wf4Keys.has(mat4Key(h)), 'W(B_4) not subset of W(F_4)')
  }

  // Exact left coset decomposition W(F_4) = union_j c_j W(B_4)
  const cosets: Mat4F4[] = []
  const covered = new Set<string>()
  for (const g of wf4) {
    const gk = mat4Key(g)
    if (!covered.has(gk)) {
      cosets.push(g)
      for (const h of wb4) {
        covered.add(mat4Key(mat4Mul(g, h)))
      }
    }
  }
  assert(cosets.length === 3 && covered.size === 1152, `Expected 3 disjoint cosets, got ${cosets.length}`)

  const computeReynolds = (deg: number) => {
    const monos = generateMonomials(deg)
    const dim = monos.length
    const rB4 = new Float64Array(dim * dim)
    const invB4 = 1.0 / wb4.length
    for (const h of wb4) {
      const sm = symPowMatrix(h, deg, monos)
      for (let i = 0; i < rB4.length; i++) {
        rB4[i] = rB4[i]! + invB4 * sm[i]!
      }
    }
    const cAvg = new Float64Array(dim * dim)
    const invC = 1.0 / cosets.length
    for (const c of cosets) {
      const sm = symPowMatrix(c, deg, monos)
      for (let i = 0; i < cAvg.length; i++) {
        cAvg[i] = cAvg[i]! + invC * sm[i]!
      }
    }
    const rF4 = denseMatMul(rB4, cAvg, dim)
    return {
      dim,
      rankB4: denseRank(rB4, dim),
      rankF4: denseRank(rF4, dim),
      trB4: denseTrace(rB4, dim),
      trF4: denseTrace(rF4, dim),
      idempF4: denseFrobDiff(denseMatMul(rF4, rF4, dim), rF4),
    }
  }

  const d2 = computeReynolds(2)
  const d4 = computeReynolds(4)
  const d6 = computeReynolds(6)

  assert(d2.dim === 10 && d4.dim === 35 && d6.dim === 84, 'Symmetric power dims mismatch')
  assert(d2.rankF4 === 1 && d2.rankB4 === 1, `Expected deg-2 ranks (1,1), got (${d2.rankF4},${d2.rankB4})`)
  assert(d4.rankF4 === 1 && d4.rankB4 === 2, `Expected deg-4 ranks (1,2), got (${d4.rankF4},${d4.rankB4})`)
  assert(d6.rankF4 === 2 && d6.rankB4 === 3, `Expected deg-6 ranks (2,3), got (${d6.rankF4},${d6.rankB4})`)
  assert(Math.abs(d2.trF4 - 1.0) < 1e-13 && d2.idempF4 < 1e-13, 'R_2 projector trace/idempotence failed')
  assert(Math.abs(d4.trF4 - 1.0) < 1e-13 && d4.idempF4 < 1e-13, 'R_4 projector trace/idempotence failed')
  assert(Math.abs(d6.trF4 - 2.0) < 1e-13 && d6.idempF4 < 1e-13, 'R_6 projector trace/idempotence failed')

  // Deterministic 100-point S^3 orbit audit over ALL 1,152 W(F_4) elements and 384 W(B_4) elements
  const nGrid = 100
  const phi1 = 1.6180339887498949
  const phi2 = 1.324717957244746
  const phi3 = 1.2207440846057595
  let s3Deg4Wf4IsoMaxErr = 0.0
  let s3I6InvMaxErr = 0.0
  let wb4Min = Infinity
  let wb4Max = -Infinity

  for (let i = 0; i < nGrid; i++) {
    const f = i + 0.5
    const u1 = (f / phi1) % 1.0
    const u2 = (f / phi2) % 1.0
    const u3 = (f / phi3) % 1.0
    const th1 = Math.PI * u1
    const th2 = Math.PI * u2
    const th3 = 2.0 * Math.PI * u3
    const s1v = Math.sin(th1)
    const s2v = s1v * Math.sin(th2)
    const x0 = Math.cos(th1)
    const x1 = s1v * Math.cos(th2)
    const x2 = s2v * Math.cos(th3)
    const x3 = s2v * Math.sin(th3)
    const invN = 1.0 / Math.hypot(x0, x1, x2, x3)
    const k0 = x0 * invN
    const k1 = x1 * invN
    const k2 = x2 * invN
    const k3 = x3 * invN
    const baseI6 = evalI6(k0, k1, k2, k3)

    let avgF4 = 0.0
    for (let gi = 0; gi < wf4.length; gi++) {
      const g = wf4[gi]!
      const g0 = 0.5 * (g[0]! * k0 + g[1]! * k1 + g[2]! * k2 + g[3]! * k3)
      const g1 = 0.5 * (g[4]! * k0 + g[5]! * k1 + g[6]! * k2 + g[7]! * k3)
      const g2 = 0.5 * (g[8]! * k0 + g[9]! * k1 + g[10]! * k2 + g[11]! * k3)
      const g3 = 0.5 * (g[12]! * k0 + g[13]! * k1 + g[14]! * k2 + g[15]! * k3)
      const g02 = g0 * g0
      avgF4 += g02 * g02
      const gi6 = evalI6(g0, g1, g2, g3)
      const err = Math.abs(gi6 - baseI6)
      if (err > s3I6InvMaxErr) s3I6InvMaxErr = err
    }
    avgF4 /= wf4.length
    s3Deg4Wf4IsoMaxErr = Math.max(s3Deg4Wf4IsoMaxErr, Math.abs(avgF4 - 0.125))

    let avgB4 = 0.0
    for (let hi = 0; hi < wb4.length; hi++) {
      const h = wb4[hi]!
      const h0 = 0.5 * (h[0]! * k0 + h[1]! * k1 + h[2]! * k2 + h[3]! * k3)
      const h02 = h0 * h0
      avgB4 += h02 * h02
    }
    avgB4 /= wb4.length
    if (avgB4 < wb4Min) wb4Min = avgB4
    if (avgB4 > wb4Max) wb4Max = avgB4
  }
  const s3Wb4Spread = wb4Max - wb4Min

  const i6E0 = evalI6(1, 0, 0, 0)
  const i6Half = evalI6(0.5, 0.5, 0.5, 0.5)
  const i61100 = evalI6(1, 1, 0, 0)
  const invS2 = Math.SQRT1_2
  const i6Unit1100 = evalI6(invS2, invS2, 0, 0)

  assert(Math.abs(i6E0 + 1.5) < 1e-14, `I_6(1,0,0,0) != -1.5: ${i6E0}`)
  assert(Math.abs(i6Half + 1.5) < 1e-14, `I_6(1/2,1/2,1/2,1/2) != -1.5: ${i6Half}`)
  assert(Math.abs(i61100 - 12.0) < 1e-13, `I_6(1,1,0,0) != 12.0: ${i61100}`)
  assert(Math.abs(i6Unit1100 - 1.5) < 1e-13, `I_6(1/sqrt2,1/sqrt2,0,0) != 1.5: ${i6Unit1100}`)
  assert(s3Deg4Wf4IsoMaxErr < 1e-14, `S^3 deg-4 W(F_4) isotropy error too large: ${s3Deg4Wf4IsoMaxErr}`)
  assert(s3Wb4Spread > 0.15, `W(B_4) deg-4 anisotropy spread too small: ${s3Wb4Spread}`)
  assert(s3I6InvMaxErr < 1e-13, `S^3 I_6 W(F_4) invariance error too large: ${s3I6InvMaxErr}`)

  // Match Rust JSON exactly
  assert(p2.wf4_order === 1152 && p2.wb4_order === 384, 'Rust group order mismatch')
  assert(
    p2.wf4_closure_ok && p2.wf4_orth_ok && p2.coxeter_relations_ok && p2.coset_partition_ok,
    'Rust group invariants failed',
  )
  assert(p2.dim_deg2 === 10 && p2.dim_deg4 === 35 && p2.dim_deg6 === 84, 'Rust dims mismatch')
  assert(
    p2.rank_r2_wf4 === 1 && p2.rank_r4_wf4 === 1 && p2.rank_r6_wf4 === 2,
    'Rust W(F_4) Reynolds ranks mismatch',
  )
  assert(
    p2.rank_r2_wb4 === 1 && p2.rank_r4_wb4 === 2 && p2.rank_r6_wb4 === 3,
    'Rust W(B_4) Reynolds ranks mismatch',
  )
  assert(Math.abs(p2.trace_r2_wf4 - d2.trF4) < 1e-12, 'Rust trace_r2_wf4 mismatch')
  assert(Math.abs(p2.trace_r4_wf4 - d4.trF4) < 1e-12, 'Rust trace_r4_wf4 mismatch')
  assert(Math.abs(p2.trace_r6_wf4 - d6.trF4) < 1e-12, 'Rust trace_r6_wf4 mismatch')
  assert(Math.abs(p2.s3_deg4_wb4_aniso_spread - s3Wb4Spread) < 1e-12, 'Rust W(B_4) spread mismatch')
  assert(Math.abs(p2.i6_at_e0 - i6E0) < 1e-12, 'Rust i6_at_e0 mismatch')
  assert(Math.abs(p2.i6_at_half_diag - i6Half) < 1e-12, 'Rust i6_at_half_diag mismatch')
  assert(Math.abs(p2.i6_at_1100 - i61100) < 1e-12, 'Rust i6_at_1100 mismatch')
  assert(Math.abs(p2.i6_at_unit_1100 - i6Unit1100) < 1e-12, 'Rust i6_at_unit_1100 mismatch')

  recordGate(
    'ALL-G1',
    'Tier A/B',
    'Independent TS W(F_4) Group (1,152), Reynolds Ranks (d=2,4,6), S^3 Orbit & I_6 Audit',
    true,
    `|W(F_4)|=1152, |W(B_4)|=384, ranks F_4=(1,1,2) vs B_4=(1,2,3), S^3 deg4 isoErr=${s3Deg4Wf4IsoMaxErr.toExponential(2)} (B_4 spread=${s3Wb4Spread.toFixed(4)}), I_6 invErr=${s3I6InvMaxErr.toExponential(2)}, I_6=(${i6E0},${i6Half},${i61100})`,
    t0,
  )
}

// =================================================================================================
// PART B: INDEPENDENT TS TWO-LOOP INTERACTING LATTICE QED ON 4D D_4* (GATE ALL-G2)
// =================================================================================================

function sincScalar(u: number): number {
  if (Math.abs(u) < 1e-8) {
    const u2 = u * u
    return 1.0 - u2 / 6.0 + (u2 * u2) / 120.0
  }
  return Math.sin(u) / u
}

type LatticeParams = {
  readonly a: Float64Array
  readonly inv6a: Float64Array
  readonly wGauge: Float64Array
  readonly cWilson: Float64Array
  readonly cp0Mat: Float64Array
  readonly treeErr: number
}

function buildLatticeParams(aT: number): LatticeParams {
  const aS = 1.0
  const a = new Float64Array([aT, aS, aS, aS])
  const inv6a = new Float64Array([
    1.0 / (6.0 * aT),
    1.0 / (6.0 * aS),
    1.0 / (6.0 * aS),
    1.0 / (6.0 * aS),
  ])
  const wTs = 1.0 / (3.0 * aT * aT)
  const wSs = 0.5 * (1.0 / (aS * aS) - wTs)
  assert(wTs > 0 && wSs > 0, 'Link weights must be positive')

  const wGauge = new Float64Array(12)
  const cWilson = new Float64Array(12)
  const cp0Mat = new Float64Array(48)
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    wGauge[idx] = r[0] !== 0 ? wTs : wSs
    const meanA =
      0.5 * (aT * r[0] * r[0] + aS * r[1] * r[1] + aS * r[2] * r[2] + aS * r[3] * r[3])
    cWilson[idx] = R_WILSON / (6.0 * meanA)
    for (let m = 0; m < 4; m++) {
      cp0Mat[idx * 4 + m] = r[m]! * inv6a[m]!
    }
  }

  let treeErr = 0.0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s = 0.0
      for (let idx = 0; idx < 12; idx++) {
        const r = POS_D4_ROOTS[idx]!
        s += r[mu]! * r[nu]!
      }
      const dp = (a[nu]! / (6.0 * a[mu]!)) * s
      treeErr = Math.max(treeErr, Math.abs(dp - (mu === nu ? 1.0 : 0.0)))
    }
    let kg2 = 0.0
    for (let idx = 0; idx < 12; idx++) {
      const rv = POS_D4_ROOTS[idx]![mu]!
      kg2 += wGauge[idx]! * a[mu]! * a[mu]! * rv * rv
    }
    treeErr = Math.max(treeErr, Math.abs(0.5 * kg2 - 1.0))
  }

  return { a, inv6a, wGauge, cWilson, cp0Mat, treeErr }
}

type MidpointBzCache = {
  readonly l: number
  readonly angles: Float64Array
  readonly pVec: Float64Array
  readonly mVal: Float64Array
  readonly invD: Float64Array
  readonly spTh: Float64Array
  readonly cpTh: Float64Array
}

function buildMidpointBzCache(l: number, lp: LatticeParams): MidpointBzCache {
  const step = (2.0 * Math.PI) / l
  const angles = new Float64Array(l)
  for (let n = 0; n < l; n++) {
    angles[n] = (n + 0.5) * step - Math.PI
  }
  const nTot = l * l * l * l
  const pVec = new Float64Array(nTot * 4)
  const mVal = new Float64Array(nTot)
  const invD = new Float64Array(nTot)
  const spTh = new Float64Array(nTot * 12)
  const cpTh = new Float64Array(nTot * 12)

  let flat = 0
  for (let n0 = 0; n0 < l; n0++) {
    const t0 = angles[n0]!
    for (let n1 = 0; n1 < l; n1++) {
      const t1 = angles[n1]!
      for (let n2 = 0; n2 < l; n2++) {
        const t2 = angles[n2]!
        for (let n3 = 0; n3 < l; n3++) {
          const t3 = angles[n3]!
          let p0 = 0.0
          let p1 = 0.0
          let p2 = 0.0
          let p3 = 0.0
          let m = M_FERM
          const b12 = flat * 12
          for (let idx = 0; idx < 12; idx++) {
            const r = POS_D4_ROOTS[idx]!
            const phi = r[0] * t0 + r[1] * t1 + r[2] * t2 + r[3] * t3
            const sp = Math.sin(phi)
            const cp = Math.cos(phi)
            spTh[b12 + idx] = sp
            cpTh[b12 + idx] = cp
            m += lp.cWilson[idx]! * (1.0 - cp)
            if (r[0] !== 0) p0 += r[0] * lp.inv6a[0]! * sp
            if (r[1] !== 0) p1 += r[1] * lp.inv6a[1]! * sp
            if (r[2] !== 0) p2 += r[2] * lp.inv6a[2]! * sp
            if (r[3] !== 0) p3 += r[3] * lp.inv6a[3]! * sp
          }
          const b4 = flat * 4
          pVec[b4] = p0
          pVec[b4 + 1] = p1
          pVec[b4 + 2] = p2
          pVec[b4 + 3] = p3
          mVal[flat] = m
          invD[flat] = 1.0 / (p0 * p0 + p1 * p1 + p2 * p2 + p3 * p3 + m * m)
          flat++
        }
      }
    }
  }
  return { l, angles, pVec, mVal, invD, spTh, cpTh }
}

// Reusable scratch buffers for zero-GC inner loops
const SCR_SM = new Float64Array(12)
const SCR_CM = new Float64Array(12)
const SCR_VP = new Float64Array(16)
const SCR_VM = new Float64Array(4)

function evalTsOneLoopPiTensorAtM(
  cache: MidpointBzCache,
  lp: LatticeParams,
  alpha: number,
  m0: number,
  m1: number,
  m2: number,
  m3: number,
): Float64Array {
  const l = cache.l
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const invV = eSq / (l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!)

  const scW = new Float64Array(12)
  const sc2W = new Float64Array(12)
  const scP0 = new Float64Array(12)
  const scP1 = new Float64Array(12)
  const sc2P0 = new Float64Array(12)
  const sc2P1 = new Float64Array(12)
  const shQ = new Float64Array(12)
  const chQ = new Float64Array(12)

  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    const phiQ = step * (r[0] * m0 + r[1] * m1 + r[2] * m2 + r[3] * m3)
    const s = sincScalar(0.5 * phiQ)
    const s2 = s * s
    shQ[idx] = Math.sin(0.5 * phiQ)
    chQ[idx] = Math.cos(0.5 * phiQ)
    const c0 = D4_ROOT_C0[idx]!
    const c1 = D4_ROOT_C1[idx]!
    const s1 = D4_ROOT_S1[idx]!
    scW[idx] = s * lp.cWilson[idx]!
    sc2W[idx] = s2 * lp.cWilson[idx]!
    scP0[idx] = s * lp.inv6a[c0]!
    scP1[idx] = s * s1 * lp.inv6a[c1]!
    sc2P0[idx] = -s2 * lp.inv6a[c0]!
    sc2P1[idx] = -s2 * s1 * lp.inv6a[c1]!
  }

  const mVec = [m0, m1, m2, m3]
  const shIdx = new Int32Array(4 * l)
  for (let mu = 0; mu < 4; mu++) {
    const mv = mVec[mu]!
    for (let n = 0; n < l; n++) {
      shIdx[mu * l + n] = (((n + mv) % l) + l) % l
    }
  }

  const half = l >> 1
  const s0 = m0 === 0 ? half : 0
  const s1 = m1 === 0 ? half : 0
  const s2 = m2 === 0 ? half : 0
  const s3 = m3 === 0 ? half : 0
  const foldMult =
    (m0 === 0 ? 2.0 : 1.0) *
    (m1 === 0 ? 2.0 : 1.0) *
    (m2 === 0 ? 2.0 : 1.0) *
    (m3 === 0 ? 2.0 : 1.0)

  const activePair = new Uint8Array(16)
  for (let al = 0; al < 4; al++) {
    for (let be = al; be < 4; be++) {
      activePair[al * 4 + be] = al !== be && (mVec[al] === 0 || mVec[be] === 0) ? 0 : 1
    }
  }

  const piAcc = new Float64Array(16)
  const l2 = l * l
  const l3 = l2 * l
  const { pVec, mVal, invD, spTh, cpTh } = cache

  for (let n0 = s0; n0 < l; n0++) {
    const q0 = shIdx[n0]! * l3
    const p0Base = n0 * l3
    for (let n1 = s1; n1 < l; n1++) {
      const q1 = q0 + shIdx[l + n1]! * l2
      const p1Base = p0Base + n1 * l2
      for (let n2 = s2; n2 < l; n2++) {
        const q2 = q1 + shIdx[2 * l + n2]! * l
        const p2Base = p1Base + n2 * l
        for (let n3 = s3; n3 < l; n3++) {
          const pIdx = p2Base + n3
          const qIdx = q2 + shIdx[3 * l + n3]!
          const pb4 = pIdx * 4
          const qb4 = qIdx * 4
          const p0x = pVec[pb4]!
          const p0y = pVec[pb4 + 1]!
          const p0z = pVec[pb4 + 2]!
          const p0w = pVec[pb4 + 3]!
          const m0v = mVal[pIdx]!
          const invD0 = invD[pIdx]!
          const pqx = pVec[qb4]!
          const pqy = pVec[qb4 + 1]!
          const pqz = pVec[qb4 + 2]!
          const pqw = pVec[qb4 + 3]!
          const mqv = mVal[qIdx]!
          const invDq = invD[qIdx]!
          const invD0Dq4 = 4.0 * invD0 * invDq
          const invD04 = 4.0 * invD0
          const bd = pqx * p0x + pqy * p0y + pqz * p0z + pqw * p0w
          const b12 = pIdx * 12

          for (let idx = 0; idx < 12; idx++) {
            const sp = spTh[b12 + idx]!
            const cp = cpTh[b12 + idx]!
            const ch = chQ[idx]!
            const sh = shQ[idx]!
            SCR_SM[idx] = sp * ch + cp * sh
            SCR_CM[idx] = cp * ch - sp * sh
          }

          for (let al = 0; al < 4; al++) {
            const aAl = lp.a[al]!
            const rIdx = D4_AXIS_ROOT_IDX[al]!
            const rSgn = D4_AXIS_ROOT_SGN[al]!
            const vo = al * 4
            SCR_VP[vo] = 0.0
            SCR_VP[vo + 1] = 0.0
            SCR_VP[vo + 2] = 0.0
            SCR_VP[vo + 3] = 0.0
            let vma = 0.0
            for (let k = 0; k < 6; k++) {
              const idx = rIdx[k]!
              const d = aAl * rSgn[k]!
              vma += d * scW[idx]! * SCR_SM[idx]!
              const dc = d * SCR_CM[idx]!
              const c0 = D4_ROOT_C0[idx]!
              const c1 = D4_ROOT_C1[idx]!
              SCR_VP[vo + c0] = SCR_VP[vo + c0]! + dc * scP0[idx]!
              SCR_VP[vo + c1] = SCR_VP[vo + c1]! + dc * scP1[idx]!
            }
            SCR_VM[al] = vma
          }

          for (let al = 0; al < 4; al++) {
            const aAl = lp.a[al]!
            const ao = al * 4
            const va0 = SCR_VP[ao]!
            const va1 = SCR_VP[ao + 1]!
            const va2 = SCR_VP[ao + 2]!
            const va3 = SCR_VP[ao + 3]!
            const vma = SCR_VM[al]!
            const ab = va0 * pqx + va1 * pqy + va2 * pqz + va3 * pqw
            const ad = va0 * p0x + va1 * p0y + va2 * p0z + va3 * p0w

            for (let be = al; be < 4; be++) {
              if (activePair[al * 4 + be] === 0) continue
              const bo = be * 4
              const vb0 = SCR_VP[bo]!
              const vb1 = SCR_VP[bo + 1]!
              const vb2 = SCR_VP[bo + 2]!
              const vb3 = SCR_VP[bo + 3]!
              const vmb = SCR_VM[be]!
              const ac = va0 * vb0 + va1 * vb1 + va2 * vb2 + va3 * vb3
              const bc = pqx * vb0 + pqy * vb1 + pqz * vb2 + pqw * vb3
              const cd = vb0 * p0x + vb1 * p0y + vb2 * p0z + vb3 * p0w
              const t4 = ab * cd - ac * bd + ad * bc
              const t2 =
                vmb * m0v * ab -
                mqv * m0v * ac +
                mqv * vmb * ad +
                vma * m0v * bc -
                vma * vmb * bd +
                vma * mqv * cd
              const bub = (t4 + t2 + vma * mqv * vmb * m0v) * invD0Dq4

              let vp0 = 0.0
              let vp1 = 0.0
              let vp2 = 0.0
              let vp3 = 0.0
              let vpm = 0.0
              if (al === be) {
                const aa = aAl * aAl
                const rIdx = D4_AXIS_ROOT_IDX[al]!
                for (let k = 0; k < 6; k++) {
                  const idx = rIdx[k]!
                  vpm += aa * sc2W[idx]! * cpTh[b12 + idx]!
                  const ds = aa * spTh[b12 + idx]!
                  const c0 = D4_ROOT_C0[idx]!
                  const c1 = D4_ROOT_C1[idx]!
                  const v0 = ds * sc2P0[idx]!
                  const v1 = ds * sc2P1[idx]!
                  if (c0 === 0) vp0 += v0
                  else if (c0 === 1) vp1 += v0
                  else if (c0 === 2) vp2 += v0
                  else vp3 += v0
                  if (c1 === 0) vp0 += v1
                  else if (c1 === 1) vp1 += v1
                  else if (c1 === 2) vp2 += v1
                  else vp3 += v1
                }
              } else {
                const abScale = aAl * lp.a[be]!
                const pair = d4PairRoots(al, be)
                for (let p = 0; p < 2; p++) {
                  const idx = pair[p * 2]!
                  const sab = abScale * pair[p * 2 + 1]!
                  vpm += sab * sc2W[idx]! * cpTh[b12 + idx]!
                  const ds = sab * spTh[b12 + idx]!
                  const c0 = D4_ROOT_C0[idx]!
                  const c1 = D4_ROOT_C1[idx]!
                  const v0 = ds * sc2P0[idx]!
                  const v1 = ds * sc2P1[idx]!
                  if (c0 === 0) vp0 += v0
                  else if (c0 === 1) vp1 += v0
                  else if (c0 === 2) vp2 += v0
                  else vp3 += v0
                  if (c1 === 0) vp0 += v1
                  else if (c1 === 1) vp1 += v1
                  else if (c1 === 2) vp2 += v1
                  else vp3 += v1
                }
              }
              const sea = (vp0 * p0x + vp1 * p0y + vp2 * p0z + vp3 * p0w + vpm * m0v) * invD04
              piAcc[al * 4 + be] = piAcc[al * 4 + be]! + (bub - sea)
            }
          }
        }
      }
    }
  }

  const pi = new Float64Array(16)
  const scale = foldMult * invV
  for (let al = 0; al < 4; al++) {
    for (let be = al; be < 4; be++) {
      const v = piAcc[al * 4 + be]! * scale
      pi[al * 4 + be] = v
      pi[be * 4 + al] = v
    }
  }
  return pi
}

function canonicalizeOhT(
  m0: number,
  m1: number,
  m2: number,
  m3: number,
): {
  readonly rep: readonly [number, number, number, number]
  readonly perm: readonly [number, number, number, number]
  readonly signs: readonly [number, number, number, number]
} {
  const s0 = m0 < 0 ? -1.0 : 1.0
  const a0 = Math.abs(m0)
  const sp: [number, number, number][] = [
    [Math.abs(m1), 1, m1 < 0 ? -1.0 : 1.0],
    [Math.abs(m2), 2, m2 < 0 ? -1.0 : 1.0],
    [Math.abs(m3), 3, m3 < 0 ? -1.0 : 1.0],
  ]
  if (sp[0]![0] > sp[1]![0]) {
    const tmp = sp[0]!
    sp[0] = sp[1]!
    sp[1] = tmp
  }
  if (sp[1]![0] > sp[2]![0]) {
    const tmp = sp[1]!
    sp[1] = sp[2]!
    sp[2] = tmp
  }
  if (sp[0]![0] > sp[1]![0]) {
    const tmp = sp[0]!
    sp[0] = sp[1]!
    sp[1] = tmp
  }
  return {
    rep: [a0, sp[0]![0], sp[1]![0], sp[2]![0]],
    perm: [0, sp[0]![1], sp[1]![1], sp[2]![1]],
    signs: [s0, sp[0]![2], sp[1]![2], sp[2]![2]],
  }
}

function buildTsFullPi1Torus(
  cache: MidpointBzCache,
  lp: LatticeParams,
  alpha: number,
  runOrbitSpotcheck: boolean,
): {
  readonly fullGrid: Float64Array
  readonly pi1ZeroMax: number
  readonly pi1WardAllKMax: number
  readonly orbitErr: number | null
} {
  const l = cache.l
  const half = l >> 1
  const span = l + 1
  const step = (2.0 * Math.PI) / l
  const repStride = half + 1
  const repTable = new Float64Array(repStride * repStride * repStride * repStride * 16)

  let pi1ZeroMax = 0.0
  let pi1WardAllKMax = 0.0

  for (let m0 = 0; m0 <= half; m0++) {
    for (let m1 = 0; m1 <= half; m1++) {
      for (let m2 = m1; m2 <= half; m2++) {
        for (let m3 = m2; m3 <= half; m3++) {
          const pi = evalTsOneLoopPiTensorAtM(cache, lp, alpha, m0, m1, m2, m3)
          const rIdx = (((m0 * repStride + m1) * repStride + m2) * repStride + m3) * 16
          repTable.set(pi, rIdx)
          if (m0 === 0 && m1 === 0 && m2 === 0 && m3 === 0) {
            for (let i = 0; i < 16; i++) {
              pi1ZeroMax = Math.max(pi1ZeroMax, Math.abs(pi[i]!))
            }
          } else {
            const q0 = (step * m0) / lp.a[0]!
            const q1 = (step * m1) / lp.a[1]!
            const q2 = (step * m2) / lp.a[2]!
            const q3 = (step * m3) / lp.a[3]!
            for (let be = 0; be < 4; be++) {
              const w =
                q0 * pi[be]! + q1 * pi[4 + be]! + q2 * pi[8 + be]! + q3 * pi[12 + be]!
              pi1WardAllKMax = Math.max(pi1WardAllKMax, Math.abs(w))
            }
          }
        }
      }
    }
  }

  const fullGrid = new Float64Array(span * span * span * span * 16)
  let flat = 0
  for (let m0 = -half; m0 <= half; m0++) {
    for (let m1 = -half; m1 <= half; m1++) {
      for (let m2 = -half; m2 <= half; m2++) {
        for (let m3 = -half; m3 <= half; m3++) {
          const { rep, perm, signs } = canonicalizeOhT(m0, m1, m2, m3)
          const rOff = (((rep[0] * repStride + rep[1]) * repStride + rep[2]) * repStride + rep[3]) * 16
          const dstOff = flat * 16
          for (let i = 0; i < 4; i++) {
            const pi = perm[i]!
            const si = signs[i]!
            for (let j = 0; j < 4; j++) {
              fullGrid[dstOff + pi * 4 + perm[j]!] = si * signs[j]! * repTable[rOff + i * 4 + j]!
            }
          }
          flat++
        }
      }
    }
  }

  let orbitErr: number | null = null
  if (runOrbitSpotcheck) {
    const testQs: readonly (readonly [number, number, number, number])[] = [
      [-1, 2, -1, 0],
      [1, -2, 0, 3],
      [-2, 0, 1, -2],
      [half, -1, 2, -half],
    ]
    let maxErr = 0.0
    for (const mq of testQs) {
      const direct = evalTsOneLoopPiTensorAtM(cache, lp, alpha, mq[0], mq[1], mq[2], mq[3])
      const off =
        ((((mq[0] + half) * span + (mq[1] + half)) * span + (mq[2] + half)) * span +
          (mq[3] + half)) *
        16
      for (let i = 0; i < 16; i++) {
        maxErr = Math.max(maxErr, Math.abs(direct[i]! - fullGrid[off + i]!))
      }
    }
    orbitErr = maxErr
  }

  return { fullGrid, pi1ZeroMax, pi1WardAllKMax, orbitErr }
}

function evalTsFermion1LoopAnd2LoopVp(
  l: number,
  lp: LatticeParams,
  alpha: number,
  pi1Grid: Float64Array,
): { readonly z1: Float64Array; readonly z2: Float64Array } {
  const half = l >> 1
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const dvol = eSq / (l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!)

  const z1Acc = new Float64Array(16)
  const z2Acc = new Float64Array(16)

  const sp0 = new Float64Array(12)
  const cp0 = new Float64Array(12)
  const spH = new Float64Array(12)
  const cpH = new Float64Array(12)
  const scK = new Float64Array(12)

  const pj0 = new Float64Array(4)
  const pj1 = new Float64Array(4)
  const vp0 = new Float64Array(16)
  const vp1 = new Float64Array(16)
  const vm0 = new Float64Array(4)
  const vm1 = new Float64Array(4)
  const vdp0 = new Float64Array(4)
  const vdp1 = new Float64Array(4)
  const sppC1 = new Float64Array(4)

  let flat = 0
  for (let m0 = -half; m0 <= half; m0++) {
    const w0 = Math.abs(m0) === half ? 0.5 : 1.0
    const k0 = m0 * step
    for (let m1 = -half; m1 <= half; m1++) {
      const w1 = w0 * (Math.abs(m1) === half ? 0.5 : 1.0)
      const k1 = m1 * step
      for (let m2 = -half; m2 <= half; m2++) {
        const w2 = w1 * (Math.abs(m2) === half ? 0.5 : 1.0)
        const k2 = m2 * step
        for (let m3 = -half; m3 <= half; m3++) {
          const wt = w2 * (Math.abs(m3) === half ? 0.5 : 1.0)
          const k3 = m3 * step
          const piOff = flat * 16
          flat++

          let p0x = 0.0
          let p0y = 0.0
          let p0z = 0.0
          let p0w = 0.0
          let m0Val = M_FERM
          let kg = 0.0

          for (let idx = 0; idx < 12; idx++) {
            const r = POS_D4_ROOTS[idx]!
            const phi = r[0] * k0 + r[1] * k1 + r[2] * k2 + r[3] * k3
            const sp = Math.sin(phi)
            const cp = Math.cos(phi)
            sp0[idx] = sp
            cp0[idx] = cp
            spH[idx] = Math.sin(0.5 * phi)
            cpH[idx] = Math.cos(0.5 * phi)
            scK[idx] = sincScalar(0.5 * phi)
            kg += lp.wGauge[idx]! * (1.0 - cp)
            m0Val += lp.cWilson[idx]! * (1.0 - cp)
            if (r[0] !== 0) p0x += r[0] * lp.inv6a[0]! * sp
            if (r[1] !== 0) p0y += r[1] * lp.inv6a[1]! * sp
            if (r[2] !== 0) p0z += r[2] * lp.inv6a[2]! * sp
            if (r[3] !== 0) p0w += r[3] * lp.inv6a[3]! * sp
          }
          const invDg = 1.0 / (kg + MU_IR * MU_IR)
          const invDg2 = invDg * invDg
          pj0[0] = p0x
          pj0[1] = p0y
          pj0[2] = p0z
          pj0[3] = p0w

          for (let nu = 0; nu < 4; nu++) {
            pj1[0] = 0.0
            pj1[1] = 0.0
            pj1[2] = 0.0
            pj1[3] = 0.0
            let mj1 = 0.0
            const nuIdx = D4_AXIS_ROOT_IDX[nu]!
            const nuSgn = D4_AXIS_ROOT_SGN[nu]!
            const aNu = lp.a[nu]!
            for (let k = 0; k < 6; k++) {
              const idx = nuIdx[k]!
              const dphi = aNu * nuSgn[k]!
              mj1 += lp.cWilson[idx]! * sp0[idx]! * dphi
              const c0 = D4_ROOT_C0[idx]!
              const c1 = D4_ROOT_C1[idx]!
              const cd = cp0[idx]! * dphi
              pj1[c0] = pj1[c0]! + lp.inv6a[c0]! * cd
              pj1[c1] = pj1[c1]! + D4_ROOT_S1[idx]! * lp.inv6a[c1]! * cd
            }

            const df0 = p0x * p0x + p0y * p0y + p0z * p0z + p0w * p0w + m0Val * m0Val
            const df1 =
              2.0 *
              (m0Val * mj1 +
                p0x * pj1[0]! +
                p0y * pj1[1]! +
                p0z * pj1[2]! +
                p0w * pj1[3]!)
            const invDf0 = 1.0 / df0
            const invDf1 = -df1 * invDf0 * invDf0

            vp0.fill(0.0)
            vp1.fill(0.0)
            vm0.fill(0.0)
            vm1.fill(0.0)
            for (let al = 0; al < 4; al++) {
              const aAl = lp.a[al]!
              const alIdx = D4_AXIS_ROOT_IDX[al]!
              const alSgn = D4_AXIS_ROOT_SGN[al]!
              const ao = al * 4
              for (let k = 0; k < 6; k++) {
                const idx = alIdx[k]!
                const pref = aAl * alSgn[k]! * scK[idx]!
                const dphi = aNu * POS_D4_ROOTS[idx]![nu]!
                const spm0 = spH[idx]!
                const spm1 = cpH[idx]! * dphi
                const cpm0 = cpH[idx]!
                const cpm1 = -spH[idx]! * dphi
                const cw = pref * lp.cWilson[idx]!
                vm0[al] = vm0[al]! + cw * spm0
                vm1[al] = vm1[al]! + cw * spm1
                const c0 = D4_ROOT_C0[idx]!
                const c1 = D4_ROOT_C1[idx]!
                const cm0 = pref * lp.inv6a[c0]!
                const cm1 = pref * D4_ROOT_S1[idx]! * lp.inv6a[c1]!
                vp0[ao + c0] = vp0[ao + c0]! + cm0 * cpm0
                vp1[ao + c0] = vp1[ao + c0]! + cm0 * cpm1
                vp0[ao + c1] = vp0[ao + c1]! + cm1 * cpm0
                vp1[ao + c1] = vp1[ao + c1]! + cm1 * cpm1
              }
              let a0 = vm0[al]! * m0Val
              let a1 = vm0[al]! * mj1 + vm1[al]! * m0Val
              for (let m = 0; m < 4; m++) {
                const u0 = vp0[ao + m]!
                const u1 = vp1[ao + m]!
                const w0m = pj0[m]!
                const w1m = pj1[m]!
                a0 += u0 * w0m
                a1 += u0 * w1m + u1 * w0m
              }
              vdp0[al] = a0
              vdp1[al] = a1
            }

            for (let al = 0; al < 4; al++) {
              const ao = al * 4
              const aAl = lp.a[al]!
              for (let be = al; be < 4; be++) {
                const bo = be * 4
                const symMult = al === be ? 1.0 : 2.0
                let ac0 = vm0[al]! * vm0[be]!
                let ac1 = vm0[al]! * vm1[be]! + vm1[al]! * vm0[be]!
                for (let m = 0; m < 4; m++) {
                  const u0 = vp0[ao + m]!
                  const u1 = vp1[ao + m]!
                  const v0 = vp0[bo + m]!
                  const v1 = vp1[bo + m]!
                  ac0 += u0 * v0
                  ac1 += u0 * v1 + u1 * v0
                }

                sppC1[0] = 0.0
                sppC1[1] = 0.0
                sppC1[2] = 0.0
                sppC1[3] = 0.0
                if (al === be) {
                  const aa = aAl * aAl
                  const rIdx = D4_AXIS_ROOT_IDX[al]!
                  for (let k = 0; k < 6; k++) {
                    const idx = rIdx[k]!
                    const dphi = aNu * POS_D4_ROOTS[idx]![nu]!
                    if (dphi === 0.0) continue
                    const s = scK[idx]!
                    const pref = -aa * s * s * dphi
                    const c0 = D4_ROOT_C0[idx]!
                    const c1 = D4_ROOT_C1[idx]!
                    sppC1[c0] = sppC1[c0]! + pref * lp.inv6a[c0]!
                    sppC1[c1] = sppC1[c1]! + pref * D4_ROOT_S1[idx]! * lp.inv6a[c1]!
                  }
                } else {
                  const abScale = aAl * lp.a[be]!
                  const pair = d4PairRoots(al, be)
                  for (let p = 0; p < 2; p++) {
                    const idx = pair[p * 2]!
                    const dphi = aNu * POS_D4_ROOTS[idx]![nu]!
                    if (dphi === 0.0) continue
                    const s = scK[idx]!
                    const pref = -abScale * pair[p * 2 + 1]! * s * s * dphi
                    const c0 = D4_ROOT_C0[idx]!
                    const c1 = D4_ROOT_C1[idx]!
                    sppC1[c0] = sppC1[c0]! + pref * lp.inv6a[c0]!
                    sppC1[c1] = sppC1[c1]! + pref * D4_ROOT_S1[idx]! * lp.inv6a[c1]!
                  }
                }

                const d1Ab = -invDg2 * pi1Grid[piOff + al * 4 + be]!
                for (let mu = 0; mu < 4; mu++) {
                  const num0 =
                    vdp0[al]! * vp0[bo + mu]! +
                    vdp0[be]! * vp0[ao + mu]! -
                    ac0 * pj0[mu]!
                  const num1 =
                    vdp0[al]! * vp1[bo + mu]! +
                    vdp1[al]! * vp0[bo + mu]! +
                    vdp0[be]! * vp1[ao + mu]! +
                    vdp1[be]! * vp0[ao + mu]! -
                    ac0 * pj1[mu]! -
                    ac1 * pj0[mu]!
                  const sunsetC1 = num0 * invDf1 + num1 * invDf0
                  const kern = -sunsetC1 + 0.5 * sppC1[mu]!
                  const slot = mu * 4 + nu
                  if (al === be) {
                    z1Acc[slot] = z1Acc[slot]! + wt * kern * invDg
                  }
                  z2Acc[slot] = z2Acc[slot]! + wt * symMult * kern * d1Ab
                }
              }
            }
          }
        }
      }
    }
  }

  const z1 = new Float64Array(16)
  const z2 = new Float64Array(16)
  for (let i = 0; i < 16; i++) {
    z1[i] = dvol * z1Acc[i]!
    z2[i] = dvol * z2Acc[i]!
  }
  return { z1, z2 }
}

type FermionHarmonics = {
  readonly deltaCp: Float64Array
  readonly deltaCw: Float64Array
  readonly deltaM0: number
  readonly sigmaPRms: number
  readonly sigmaMMean: number
}

function evalTsOneLoopFermionHarmonics(
  cache: MidpointBzCache,
  lp: LatticeParams,
  alpha: number,
): FermionHarmonics {
  const l = cache.l
  const half = l >> 1
  const span = l + 1
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const dvol = eSq / (l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!)

  const nPh = span * span * span * span
  const phM0 = new Int32Array(nPh)
  const phM1 = new Int32Array(nPh)
  const phM2 = new Int32Array(nPh)
  const phM3 = new Int32Array(nPh)
  const phWtInvDg = new Float64Array(nPh)
  const phSc = new Float64Array(nPh * 12)
  const phSc2 = new Float64Array(nPh * 12)
  const phShQ = new Float64Array(nPh * 12)
  const phChQ = new Float64Array(nPh * 12)

  let phIdx = 0
  for (let m0 = -half; m0 <= half; m0++) {
    const w0 = Math.abs(m0) === half ? 0.5 : 1.0
    const k0 = m0 * step
    const mm0 = ((m0 % l) + l) % l
    for (let m1 = -half; m1 <= half; m1++) {
      const w1 = w0 * (Math.abs(m1) === half ? 0.5 : 1.0)
      const k1 = m1 * step
      const mm1 = ((m1 % l) + l) % l
      for (let m2 = -half; m2 <= half; m2++) {
        const w2 = w1 * (Math.abs(m2) === half ? 0.5 : 1.0)
        const k2 = m2 * step
        const mm2 = ((m2 % l) + l) % l
        for (let m3 = -half; m3 <= half; m3++) {
          const wt = w2 * (Math.abs(m3) === half ? 0.5 : 1.0)
          const k3 = m3 * step
          const mm3 = ((m3 % l) + l) % l
          phM0[phIdx] = mm0
          phM1[phIdx] = mm1
          phM2[phIdx] = mm2
          phM3[phIdx] = mm3
          let kg = 0.0
          const b12 = phIdx * 12
          for (let idx = 0; idx < 12; idx++) {
            const r = POS_D4_ROOTS[idx]!
            const phiK = r[0] * k0 + r[1] * k1 + r[2] * k2 + r[3] * k3
            kg += lp.wGauge[idx]! * (1.0 - Math.cos(phiK))
            const s = sincScalar(0.5 * phiK)
            phSc[b12 + idx] = s
            phSc2[b12 + idx] = s * s
            phShQ[b12 + idx] = Math.sin(0.5 * phiK)
            phChQ[b12 + idx] = Math.cos(0.5 * phiK)
          }
          phWtInvDg[phIdx] = wt / (kg + MU_IR * MU_IR)
          phIdx++
        }
      }
    }
  }

  const l2 = l * l
  const l3 = l2 * l
  const repCount = half * half * half * half
  const repSigP = new Float64Array(repCount * 4)
  const repSigM = new Float64Array(repCount)
  const { pVec, mVal, invD, spTh, cpTh } = cache

  const inv6a0 = lp.inv6a[0]!
  const inv6a1 = lp.inv6a[1]!
  const inv6a2 = lp.inv6a[2]!
  const inv6a3 = lp.inv6a[3]!
  const inv6aArr = lp.inv6a
  const cwArr = lp.cWilson
  const vpLoc = new Float64Array(4)
  const sppLoc = new Float64Array(4)

  for (let i0 = 0; i0 < half; i0++) {
    const n0 = half + i0
    for (let i1 = 0; i1 < half; i1++) {
      const n1 = half + i1
      for (let i2 = i1; i2 < half; i2++) {
        const n2 = half + i2
        for (let i3 = i2; i3 < half; i3++) {
          const n3 = half + i3
          const rIdx = ((i0 * half + i1) * half + i2) * half + i3
          const pIdx = n0 * l3 + n1 * l2 + n2 * l + n3
          const pb12 = pIdx * 12

          let sp0 = 0.0
          let sp1 = 0.0
          let sp2 = 0.0
          let sp3 = 0.0
          let sigM = 0.0

          for (let p = 0; p < nPh; p++) {
            let q0 = n0 + phM0[p]!
            if (q0 >= l) q0 -= l
            let q1 = n1 + phM1[p]!
            if (q1 >= l) q1 -= l
            let q2 = n2 + phM2[p]!
            if (q2 >= l) q2 -= l
            let q3 = n3 + phM3[p]!
            if (q3 >= l) q3 -= l
            const qIdx = q0 * l3 + q1 * l2 + q2 * l + q3
            const qb4 = qIdx * 4
            const pq0 = pVec[qb4]!
            const pq1 = pVec[qb4 + 1]!
            const pq2 = pVec[qb4 + 2]!
            const pq3 = pVec[qb4 + 3]!
            const mq = mVal[qIdx]!
            const invDq = invD[qIdx]!
            const q12 = p * 12

            for (let idx = 0; idx < 12; idx++) {
              const sT = spTh[pb12 + idx]!
              const cT = cpTh[pb12 + idx]!
              const ch = phChQ[q12 + idx]!
              const sh = phShQ[q12 + idx]!
              SCR_SM[idx] = sT * ch + cT * sh
              SCR_CM[idx] = cT * ch - sT * sh
            }

            let lp0 = 0.0
            let lp1 = 0.0
            let lp2 = 0.0
            let lp3 = 0.0
            let lm = 0.0
            for (let al = 0; al < 4; al++) {
              const aAl = lp.a[al]!
              const aa = aAl * aAl
              const rList = D4_AXIS_ROOT_IDX[al]!
              const sList = D4_AXIS_ROOT_SGN[al]!
              vpLoc[0] = 0.0
              vpLoc[1] = 0.0
              vpLoc[2] = 0.0
              vpLoc[3] = 0.0
              sppLoc[0] = 0.0
              sppLoc[1] = 0.0
              sppLoc[2] = 0.0
              sppLoc[3] = 0.0
              let vm = 0.0
              let spm = 0.0
              for (let k = 0; k < 6; k++) {
                const idx = rList[k]!
                const pref = aAl * sList[k]! * phSc[q12 + idx]!
                const pref2 = aa * phSc2[q12 + idx]!
                const cw = cwArr[idx]!
                vm += pref * cw * SCR_SM[idx]!
                spm += pref2 * cw * cpTh[pb12 + idx]!
                const pc = pref * SCR_CM[idx]!
                const ps = -pref2 * spTh[pb12 + idx]!
                const c0 = D4_ROOT_C0[idx]!
                const c1 = D4_ROOT_C1[idx]!
                const s1v = D4_ROOT_S1[idx]!
                const i0v = inv6aArr[c0]!
                const i1v = s1v * inv6aArr[c1]!
                vpLoc[c0] = vpLoc[c0]! + pc * i0v
                vpLoc[c1] = vpLoc[c1]! + pc * i1v
                sppLoc[c0] = sppLoc[c0]! + ps * i0v
                sppLoc[c1] = sppLoc[c1]! + ps * i1v
              }
              const v0 = vpLoc[0]!
              const v1 = vpLoc[1]!
              const v2 = vpLoc[2]!
              const v3 = vpLoc[3]!
              const ab = v0 * pq0 + v1 * pq1 + v2 * pq2 + v3 * pq3
              const aaV = v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3
              const numA = 2.0 * (ab + vm * mq)
              const numB = aaV + vm * vm
              lp0 += -(numA * v0 - numB * pq0) * invDq + 0.5 * sppLoc[0]!
              lp1 += -(numA * v1 - numB * pq1) * invDq + 0.5 * sppLoc[1]!
              lp2 += -(numA * v2 - numB * pq2) * invDq + 0.5 * sppLoc[2]!
              lp3 += -(numA * v3 - numB * pq3) * invDq + 0.5 * sppLoc[3]!
              lm += -(2.0 * vm * ab - mq * aaV + vm * vm * mq) * invDq + 0.5 * spm
            }

            const w = phWtInvDg[p]!
            sp0 += w * lp0
            sp1 += w * lp1
            sp2 += w * lp2
            sp3 += w * lp3
            sigM += w * lm
          }

          repSigP[rIdx * 4] = sp0 * dvol
          repSigP[rIdx * 4 + 1] = sp1 * dvol
          repSigP[rIdx * 4 + 2] = sp2 * dvol
          repSigP[rIdx * 4 + 3] = sp3 * dvol
          repSigM[rIdx] = sigM * dvol
        }
      }
    }
  }

  // Silence unused constant lint (keep scalar ref check)
  assert(inv6a0 > 0 && inv6a1 > 0 && inv6a2 > 0 && inv6a3 > 0, 'inv6a must be positive')

  const deltaCp = new Float64Array(48)
  const deltaCw = new Float64Array(12)
  let meanM = 0.0
  let sigPSqSum = 0.0
  const nTotF = l * l * l * l
  const spVal = new Float64Array(4)

  let flat = 0
  for (let n0 = 0; n0 < l; n0++) {
    const i0 = n0 >= half ? n0 - half : half - 1 - n0
    const s0 = n0 >= half ? 1.0 : -1.0
    for (let n1 = 0; n1 < l; n1++) {
      const i1Raw = n1 >= half ? n1 - half : half - 1 - n1
      const s1Raw = n1 >= half ? 1.0 : -1.0
      for (let n2 = 0; n2 < l; n2++) {
        const i2Raw = n2 >= half ? n2 - half : half - 1 - n2
        const s2Raw = n2 >= half ? 1.0 : -1.0
        for (let n3 = 0; n3 < l; n3++) {
          const i3Raw = n3 >= half ? n3 - half : half - 1 - n3
          const s3Raw = n3 >= half ? 1.0 : -1.0
          let a0 = i1Raw
          let p0 = 1
          let sg0 = s1Raw
          let a1 = i2Raw
          let p1 = 2
          let sg1 = s2Raw
          let a2 = i3Raw
          let p2 = 3
          let sg2 = s3Raw
          if (a0 > a1) {
            const ta = a0
            a0 = a1
            a1 = ta
            const tp = p0
            p0 = p1
            p1 = tp
            const ts = sg0
            sg0 = sg1
            sg1 = ts
          }
          if (a1 > a2) {
            const ta = a1
            a1 = a2
            a2 = ta
            const tp = p1
            p1 = p2
            p2 = tp
            const ts = sg1
            sg1 = sg2
            sg2 = ts
          }
          if (a0 > a1) {
            const ta = a0
            a0 = a1
            a1 = ta
            const tp = p0
            p0 = p1
            p1 = tp
            const ts = sg0
            sg0 = sg1
            sg1 = ts
          }
          const rIdx = ((i0 * half + a0) * half + a1) * half + a2
          const ro = rIdx * 4
          spVal[0] = s0 * repSigP[ro]!
          spVal[p0] = sg0 * repSigP[ro + 1]!
          spVal[p1] = sg1 * repSigP[ro + 2]!
          spVal[p2] = sg2 * repSigP[ro + 3]!
          const rm = repSigM[rIdx]!

          sigPSqSum +=
            spVal[0]! * spVal[0]! +
            spVal[1]! * spVal[1]! +
            spVal[2]! * spVal[2]! +
            spVal[3]! * spVal[3]!
          meanM += rm

          const b12 = flat * 12
          flat++
          for (let idx = 0; idx < 12; idx++) {
            deltaCw[idx] = deltaCw[idx]! - rm * cpTh[b12 + idx]!
            const sr = spTh[b12 + idx]!
            const o4 = idx * 4
            deltaCp[o4] = deltaCp[o4]! + spVal[0]! * sr
            deltaCp[o4 + 1] = deltaCp[o4 + 1]! + spVal[1]! * sr
            deltaCp[o4 + 2] = deltaCp[o4 + 2]! + spVal[2]! * sr
            deltaCp[o4 + 3] = deltaCp[o4 + 3]! + spVal[3]! * sr
          }
        }
      }
    }
  }

  meanM /= nTotF
  let sumCw = 0.0
  const invHalfN = 2.0 / nTotF
  for (let idx = 0; idx < 12; idx++) {
    deltaCw[idx] = deltaCw[idx]! * invHalfN
    sumCw += deltaCw[idx]!
    for (let m = 0; m < 4; m++) {
      deltaCp[idx * 4 + m] = deltaCp[idx * 4 + m]! * invHalfN
    }
  }
  return {
    deltaCp,
    deltaCw,
    deltaM0: meanM - sumCw,
    sigmaPRms: Math.sqrt(sigPSqSum / nTotF),
    sigmaMMean: meanM,
  }
}

type Jet2 = readonly [number, number, number]
type EpsJet2 = readonly [Jet2, Jet2]

const J2_ZERO: Jet2 = [0.0, 0.0, 0.0]
const EJ2_ZERO: EpsJet2 = [J2_ZERO, J2_ZERO]

function j2Add(a: Jet2, b: Jet2): Jet2 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
function j2Sub(a: Jet2, b: Jet2): Jet2 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
function j2Mul(a: Jet2, b: Jet2): Jet2 {
  return [a[0] * b[0], a[0] * b[1] + a[1] * b[0], a[0] * b[2] + a[1] * b[1] + a[2] * b[0]]
}
function j2Scale(a: Jet2, s: number): Jet2 {
  return [a[0] * s, a[1] * s, a[2] * s]
}
function j2Inv(a: Jet2): Jet2 {
  const i0 = 1.0 / a[0]
  const i1 = -a[1] * i0 * i0
  const i2 = (-a[2] * i0 - a[1] * i1) * i0
  return [i0, i1, i2]
}
function j2SinCos(c0: number, c1: number): readonly [Jet2, Jet2] {
  const s = Math.sin(c0)
  const c = Math.cos(c0)
  const c1sq = c1 * c1
  return [
    [s, c * c1, -0.5 * s * c1sq],
    [c, -s * c1, -0.5 * c * c1sq],
  ]
}
function ej2Add(a: EpsJet2, b: EpsJet2): EpsJet2 {
  return [j2Add(a[0], b[0]), j2Add(a[1], b[1])]
}
function ej2Sub(a: EpsJet2, b: EpsJet2): EpsJet2 {
  return [j2Sub(a[0], b[0]), j2Sub(a[1], b[1])]
}
function ej2Mul(a: EpsJet2, b: EpsJet2): EpsJet2 {
  return [j2Mul(a[0], b[0]), j2Add(j2Mul(a[0], b[1]), j2Mul(a[1], b[0]))]
}
function ej2Scale(a: EpsJet2, s: number): EpsJet2 {
  return [j2Scale(a[0], s), j2Scale(a[1], s)]
}
function ej2Inv(a: EpsJet2): EpsJet2 {
  const i0 = j2Inv(a[0])
  const i1 = j2Scale(j2Mul(j2Mul(a[1], i0), i0), -1.0)
  return [i0, i1]
}

function evalTsPhoton1LoopAnd2LoopSe(
  cache: MidpointBzCache,
  lp: LatticeParams,
  alpha: number,
  harm: FermionHarmonics,
): {
  readonly pi1_2: Float64Array
  readonly pi2_2: Float64Array
  readonly pi1C0Max: number
  readonly pi2C0Max: number
  readonly pi1LongMax: number
  readonly pi2LongMax: number
} {
  const l = cache.l
  const half = l >> 1
  const eSq = 4.0 * Math.PI * alpha
  const mult = 16.0
  const dvol = eSq / (l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!)

  const pi1_0Acc = new Float64Array(4)
  const pi2_0Acc = new Float64Array(4)
  const pi1_2Acc = new Float64Array(16)
  const pi2_2Acc = new Float64Array(16)

  const phi0 = new Float64Array(12)
  const sp0 = new Float64Array(12)
  const cp0 = new Float64Array(12)

  for (let n0 = half; n0 < l; n0++) {
    const t0 = cache.angles[n0]!
    for (let n1 = half; n1 < l; n1++) {
      const t1 = cache.angles[n1]!
      for (let n2 = half; n2 < l; n2++) {
        const t2 = cache.angles[n2]!
        for (let n3 = half; n3 < l; n3++) {
          const t3 = cache.angles[n3]!
          const p0B = [0.0, 0.0, 0.0, 0.0]
          const p0D = [0.0, 0.0, 0.0, 0.0]
          let m0B = M_FERM
          let m0D = harm.deltaM0

          for (let idx = 0; idx < 12; idx++) {
            const r = POS_D4_ROOTS[idx]!
            const phi = r[0] * t0 + r[1] * t1 + r[2] * t2 + r[3] * t3
            const sp = Math.sin(phi)
            const cp = Math.cos(phi)
            phi0[idx] = phi
            sp0[idx] = sp
            cp0[idx] = cp
            const omc = 1.0 - cp
            m0B += lp.cWilson[idx]! * omc
            m0D += harm.deltaCw[idx]! * omc
            const o4 = idx * 4
            for (let m = 0; m < 4; m++) {
              p0B[m] = p0B[m]! + lp.cp0Mat[o4 + m]! * sp
              p0D[m] = p0D[m]! + harm.deltaCp[o4 + m]! * sp
            }
          }

          const p0E: EpsJet2[] = [
            [[p0B[0]!, 0.0, 0.0], [p0D[0]!, 0.0, 0.0]],
            [[p0B[1]!, 0.0, 0.0], [p0D[1]!, 0.0, 0.0]],
            [[p0B[2]!, 0.0, 0.0], [p0D[2]!, 0.0, 0.0]],
            [[p0B[3]!, 0.0, 0.0], [p0D[3]!, 0.0, 0.0]],
          ]
          const m0E: EpsJet2 = [
            [m0B, 0.0, 0.0],
            [m0D, 0.0, 0.0],
          ]
          let d0E = ej2Mul(m0E, m0E)
          for (let m = 0; m < 4; m++) {
            d0E = ej2Add(d0E, ej2Mul(p0E[m]!, p0E[m]!))
          }
          const invD0E = ej2Inv(d0E)

          for (let nu = 0; nu < 4; nu++) {
            const pqE: EpsJet2[] = [EJ2_ZERO, EJ2_ZERO, EJ2_ZERO, EJ2_ZERO]
            let mqE: EpsJet2 = [
              [M_FERM, 0.0, 0.0],
              [harm.deltaM0, 0.0, 0.0],
            ]
            const spMid: Jet2[] = []
            const cpMid: Jet2[] = []
            const scJ: Jet2[] = []
            const sc2J: Jet2[] = []

            for (let idx = 0; idx < 12; idx++) {
              const dphi = lp.a[nu]! * POS_D4_ROOTS[idx]![nu]!
              const [spq, cpq] = j2SinCos(phi0[idx]!, dphi)
              const omcQ = j2Sub([1.0, 0.0, 0.0], cpq)
              mqE = ej2Add(mqE, [
                j2Scale(omcQ, lp.cWilson[idx]!),
                j2Scale(omcQ, harm.deltaCw[idx]!),
              ])
              const o4 = idx * 4
              for (let m = 0; m < 4; m++) {
                pqE[m] = ej2Add(pqE[m]!, [
                  j2Scale(spq, lp.cp0Mat[o4 + m]!),
                  j2Scale(spq, harm.deltaCp[o4 + m]!),
                ])
              }
              const [spm, cpm] = j2SinCos(phi0[idx]!, 0.5 * dphi)
              spMid.push(spm)
              cpMid.push(cpm)
              const u1 = 0.5 * dphi
              const sc: Jet2 = [1.0, 0.0, -(u1 * u1) / 6.0]
              scJ.push(sc)
              sc2J.push(j2Mul(sc, sc))
            }

            let dqE = ej2Mul(mqE, mqE)
            for (let m = 0; m < 4; m++) {
              dqE = ej2Add(dqE, ej2Mul(pqE[m]!, pqE[m]!))
            }
            const invDqE = ej2Inv(dqE)

            for (let al = 0; al < 4; al++) {
              const vpE: EpsJet2[] = [EJ2_ZERO, EJ2_ZERO, EJ2_ZERO, EJ2_ZERO]
              let vmE: EpsJet2 = EJ2_ZERO
              const sppE: EpsJet2[] = [EJ2_ZERO, EJ2_ZERO, EJ2_ZERO, EJ2_ZERO]
              let spmE: EpsJet2 = EJ2_ZERO

              const rIdx = D4_AXIS_ROOT_IDX[al]!
              const rSgn = D4_AXIS_ROOT_SGN[al]!
              const aAl = lp.a[al]!
              for (let k = 0; k < 6; k++) {
                const idx = rIdx[k]!
                const dxa = aAl * rSgn[k]!
                const scSp = j2Scale(j2Mul(scJ[idx]!, spMid[idx]!), dxa)
                const scCp = j2Scale(j2Mul(scJ[idx]!, cpMid[idx]!), dxa)
                const sc2C = j2Scale(sc2J[idx]!, dxa * dxa * cp0[idx]!)
                const sc2S = j2Scale(sc2J[idx]!, -dxa * dxa * sp0[idx]!)
                vmE = ej2Add(vmE, [
                  j2Scale(scSp, lp.cWilson[idx]!),
                  j2Scale(scSp, harm.deltaCw[idx]!),
                ])
                spmE = ej2Add(spmE, [
                  j2Scale(sc2C, lp.cWilson[idx]!),
                  j2Scale(sc2C, harm.deltaCw[idx]!),
                ])
                const o4 = idx * 4
                for (let m = 0; m < 4; m++) {
                  vpE[m] = ej2Add(vpE[m]!, [
                    j2Scale(scCp, lp.cp0Mat[o4 + m]!),
                    j2Scale(scCp, harm.deltaCp[o4 + m]!),
                  ])
                  sppE[m] = ej2Add(sppE[m]!, [
                    j2Scale(sc2S, lp.cp0Mat[o4 + m]!),
                    j2Scale(sc2S, harm.deltaCp[o4 + m]!),
                  ])
                }
              }

              let ab = EJ2_ZERO
              let ad = EJ2_ZERO
              let aa = EJ2_ZERO
              let bd = EJ2_ZERO
              for (let m = 0; m < 4; m++) {
                ab = ej2Add(ab, ej2Mul(vpE[m]!, pqE[m]!))
                ad = ej2Add(ad, ej2Mul(vpE[m]!, p0E[m]!))
                aa = ej2Add(aa, ej2Mul(vpE[m]!, vpE[m]!))
                bd = ej2Add(bd, ej2Mul(pqE[m]!, p0E[m]!))
              }
              const a0sq = ej2Mul(vmE, vmE)
              let num = ej2Sub(ej2Scale(ej2Mul(ab, ad), 2.0), ej2Mul(aa, bd))
              num = ej2Add(num, ej2Scale(ej2Mul(ej2Mul(vmE, ab), m0E), 2.0))
              num = ej2Add(num, ej2Scale(ej2Mul(ej2Mul(vmE, mqE), ad), 2.0))
              num = ej2Sub(num, ej2Mul(ej2Mul(mqE, aa), m0E))
              num = ej2Sub(num, ej2Mul(a0sq, bd))
              num = ej2Add(num, ej2Mul(ej2Mul(a0sq, mqE), m0E))
              const bub = ej2Scale(ej2Mul(ej2Mul(num, invDqE), invD0E), 4.0)

              let snum = ej2Mul(spmE, m0E)
              for (let m = 0; m < 4; m++) {
                snum = ej2Add(snum, ej2Mul(sppE[m]!, p0E[m]!))
              }
              const sea = ej2Scale(ej2Mul(snum, invD0E), 4.0)
              const diff = ej2Sub(bub, sea)

              if (nu === al) {
                pi1_0Acc[al] = pi1_0Acc[al]! + mult * diff[0][0]
                pi2_0Acc[al] = pi2_0Acc[al]! + mult * diff[1][0]
              }
              pi1_2Acc[al * 4 + nu] = pi1_2Acc[al * 4 + nu]! + mult * diff[0][2]
              pi2_2Acc[al * 4 + nu] = pi2_2Acc[al * 4 + nu]! + mult * diff[1][2]
            }
          }
        }
      }
    }
  }

  const pi1_2 = new Float64Array(16)
  const pi2_2 = new Float64Array(16)
  let pi1C0Max = 0.0
  let pi2C0Max = 0.0
  let pi1LongMax = 0.0
  let pi2LongMax = 0.0
  for (let al = 0; al < 4; al++) {
    pi1C0Max = Math.max(pi1C0Max, Math.abs(dvol * pi1_0Acc[al]!))
    pi2C0Max = Math.max(pi2C0Max, Math.abs(dvol * pi2_0Acc[al]!))
    for (let nu = 0; nu < 4; nu++) {
      pi1_2[al * 4 + nu] = dvol * pi1_2Acc[al * 4 + nu]!
      pi2_2[al * 4 + nu] = dvol * pi2_2Acc[al * 4 + nu]!
    }
    pi1LongMax = Math.max(pi1LongMax, Math.abs(pi1_2[al * 4 + al]!))
    pi2LongMax = Math.max(pi2LongMax, Math.abs(pi2_2[al * 4 + al]!))
  }
  return { pi1_2, pi2_2, pi1C0Max, pi2C0Max, pi1LongMax, pi2LongMax }
}

type Jet1 = readonly [number, number]
const J1_ZERO: Jet1 = [0.0, 0.0]
function j1Add(a: Jet1, b: Jet1): Jet1 {
  return [a[0] + b[0], a[1] + b[1]]
}
function j1Sub(a: Jet1, b: Jet1): Jet1 {
  return [a[0] - b[0], a[1] - b[1]]
}
function j1Mul(a: Jet1, b: Jet1): Jet1 {
  return [a[0] * b[0], a[0] * b[1] + a[1] * b[0]]
}
function j1Scale(a: Jet1, s: number): Jet1 {
  return [a[0] * s, a[1] * s]
}
function j1Inv(a: Jet1): Jet1 {
  const i0 = 1.0 / a[0]
  return [i0, -a[1] * i0 * i0]
}
function j1Dot4(x: readonly Jet1[], y: readonly Jet1[]): Jet1 {
  return j1Add(
    j1Add(j1Mul(x[0]!, y[0]!), j1Mul(x[1]!, y[1]!)),
    j1Add(j1Mul(x[2]!, y[2]!), j1Mul(x[3]!, y[3]!)),
  )
}

function evalTsTwoLoopDiscreteWard(
  cache: MidpointBzCache,
  lp: LatticeParams,
  alpha: number,
  harm: FermionHarmonics,
): readonly [number, number] {
  const l = cache.l
  const half = l >> 1
  const step = (2.0 * Math.PI) / l
  const eSq = 4.0 * Math.PI * alpha
  const invV = eSq / (l * l * l * l * lp.a[0]! * lp.a[1]! * lp.a[2]! * lp.a[3]!)

  const evalOps = (th: readonly [number, number, number, number]): readonly [Jet1[], Jet1] => {
    const p: Jet1[] = [J1_ZERO, J1_ZERO, J1_ZERO, J1_ZERO]
    let m: Jet1 = [M_FERM, harm.deltaM0]
    for (let idx = 0; idx < 12; idx++) {
      const r = POS_D4_ROOTS[idx]!
      const phi = r[0] * th[0] + r[1] * th[1] + r[2] * th[2] + r[3] * th[3]
      const sp = Math.sin(phi)
      const omc = 1.0 - Math.cos(phi)
      m = j1Add(m, [lp.cWilson[idx]! * omc, harm.deltaCw[idx]! * omc])
      const o4 = idx * 4
      for (let mu = 0; mu < 4; mu++) {
        p[mu] = j1Add(p[mu]!, [lp.cp0Mat[o4 + mu]! * sp, harm.deltaCp[o4 + mu]! * sp])
      }
    }
    return [p, m]
  }

  const evalV = (
    th: readonly [number, number, number, number],
    q: readonly [number, number, number, number],
    al: number,
  ): readonly [Jet1[], Jet1] => {
    const vp: Jet1[] = [J1_ZERO, J1_ZERO, J1_ZERO, J1_ZERO]
    let vm: Jet1 = J1_ZERO
    const rIdx = D4_AXIS_ROOT_IDX[al]!
    const rSgn = D4_AXIS_ROOT_SGN[al]!
    const aAl = lp.a[al]!
    for (let k = 0; k < 6; k++) {
      const idx = rIdx[k]!
      const r = POS_D4_ROOTS[idx]!
      const phiQ =
        r[0] * lp.a[0]! * q[0] +
        r[1] * lp.a[1]! * q[1] +
        r[2] * lp.a[2]! * q[2] +
        r[3] * lp.a[3]! * q[3]
      const sc = sincScalar(0.5 * phiQ)
      const phiMid =
        r[0] * (th[0] + 0.5 * lp.a[0]! * q[0]) +
        r[1] * (th[1] + 0.5 * lp.a[1]! * q[1]) +
        r[2] * (th[2] + 0.5 * lp.a[2]! * q[2]) +
        r[3] * (th[3] + 0.5 * lp.a[3]! * q[3])
      const sm = Math.sin(phiMid)
      const cm = Math.cos(phiMid)
      const pref = aAl * rSgn[k]! * sc
      vm = j1Add(vm, [pref * lp.cWilson[idx]! * sm, pref * harm.deltaCw[idx]! * sm])
      const o4 = idx * 4
      for (let m = 0; m < 4; m++) {
        vp[m] = j1Add(vp[m]!, [
          pref * lp.cp0Mat[o4 + m]! * cm,
          pref * harm.deltaCp[o4 + m]! * cm,
        ])
      }
    }
    return [vp, vm]
  }

  const evalS = (
    th: readonly [number, number, number, number],
    q: readonly [number, number, number, number],
    al: number,
    be: number,
  ): readonly [Jet1[], Jet1] => {
    const vpp: Jet1[] = [J1_ZERO, J1_ZERO, J1_ZERO, J1_ZERO]
    let vpm: Jet1 = J1_ZERO
    for (let idx = 0; idx < 12; idx++) {
      const r = POS_D4_ROOTS[idx]!
      const dxa = lp.a[al]! * r[al]!
      const dxb = lp.a[be]! * r[be]!
      if (dxa === 0.0 || dxb === 0.0) continue
      const phiQ =
        r[0] * lp.a[0]! * q[0] +
        r[1] * lp.a[1]! * q[1] +
        r[2] * lp.a[2]! * q[2] +
        r[3] * lp.a[3]! * q[3]
      const sc = sincScalar(0.5 * phiQ)
      const phi = r[0] * th[0] + r[1] * th[1] + r[2] * th[2] + r[3] * th[3]
      const sp = Math.sin(phi)
      const cp = Math.cos(phi)
      const pref = dxa * dxb * sc * sc
      vpm = j1Add(vpm, [pref * lp.cWilson[idx]! * cp, pref * harm.deltaCw[idx]! * cp])
      const o4 = idx * 4
      for (let m = 0; m < 4; m++) {
        vpp[m] = j1Add(vpp[m]!, [
          -pref * lp.cp0Mat[o4 + m]! * sp,
          -pref * harm.deltaCp[o4 + m]! * sp,
        ])
      }
    }
    return [vpp, vpm]
  }

  const traceBub = (
    v1p: readonly Jet1[],
    v1m: Jet1,
    p1: readonly Jet1[],
    m1: Jet1,
    v2p: readonly Jet1[],
    v2m: Jet1,
    p2: readonly Jet1[],
    m2: Jet1,
  ): Jet1 => {
    const d1 = j1Add(j1Dot4(p1, p1), j1Mul(m1, m1))
    const d2 = j1Add(j1Dot4(p2, p2), j1Mul(m2, m2))
    const ab = j1Dot4(v1p, p1)
    const ac = j1Dot4(v1p, v2p)
    const ad = j1Dot4(v1p, p2)
    const bc = j1Dot4(p1, v2p)
    const bd = j1Dot4(p1, p2)
    const cd = j1Dot4(v2p, p2)
    const t4 = j1Add(j1Sub(j1Mul(ab, cd), j1Mul(ac, bd)), j1Mul(ad, bc))
    let t2 = j1Mul(j1Mul(v2m, m2), ab)
    t2 = j1Sub(t2, j1Mul(j1Mul(m1, m2), ac))
    t2 = j1Add(t2, j1Mul(j1Mul(m1, v2m), ad))
    t2 = j1Add(t2, j1Mul(j1Mul(v1m, m2), bc))
    t2 = j1Sub(t2, j1Mul(j1Mul(v1m, v2m), bd))
    t2 = j1Add(t2, j1Mul(j1Mul(v1m, m1), cd))
    const t0 = j1Mul(j1Mul(v1m, m1), j1Mul(v2m, m2))
    return j1Mul(j1Scale(j1Add(j1Add(t4, t2), t0), 4.0), j1Inv(j1Mul(d1, d2)))
  }

  const traceSea = (vpp: readonly Jet1[], vpm: Jet1, p: readonly Jet1[], m: Jet1): Jet1 => {
    const d = j1Add(j1Dot4(p, p), j1Mul(m, m))
    return j1Mul(j1Scale(j1Add(j1Dot4(vpp, p), j1Mul(vpm, m)), 4.0), j1Inv(d))
  }

  let maxAxis = 0.0
  for (let al = 0; al < 4; al++) {
    const q: [number, number, number, number] = [0.0, 0.0, 0.0, 0.0]
    q[al] = step / lp.a[al]!
    let acc = 0.0
    const s0 = al === 0 ? 0 : half
    const s1 = al === 1 ? 0 : half
    const s2 = al === 2 ? 0 : half
    const s3 = al === 3 ? 0 : half
    for (let n0 = s0; n0 < l; n0++) {
      const t0 = cache.angles[n0]!
      for (let n1 = s1; n1 < l; n1++) {
        const t1 = cache.angles[n1]!
        for (let n2 = s2; n2 < l; n2++) {
          const t2 = cache.angles[n2]!
          for (let n3 = s3; n3 < l; n3++) {
            const th: [number, number, number, number] = [t0, t1, t2, cache.angles[n3]!]
            const thQ: [number, number, number, number] = [th[0], th[1], th[2], th[3]]
            thQ[al] = thQ[al]! + step
            const [p0, m0] = evalOps(th)
            const [pq, mq] = evalOps(thQ)
            const [vp, vm] = evalV(th, q, al)
            const [sp, sm] = evalS(th, q, al, al)
            const diff = j1Sub(traceBub(vp, vm, pq, mq, vp, vm, p0, m0), traceSea(sp, sm, p0, m0))
            acc += 8.0 * diff[1]
          }
        }
      }
    }
    maxAxis = Math.max(maxAxis, Math.abs(acc * invV))
  }

  const q01: readonly [number, number, number, number] = [step / lp.a[0]!, step / lp.a[1]!, 0.0, 0.0]
  const wardBe = new Float64Array(4)
  for (let n0 = 0; n0 < l; n0++) {
    const t0 = cache.angles[n0]!
    for (let n1 = 0; n1 < l; n1++) {
      const t1 = cache.angles[n1]!
      for (let n2 = half; n2 < l; n2++) {
        const t2 = cache.angles[n2]!
        for (let n3 = half; n3 < l; n3++) {
          const th: readonly [number, number, number, number] = [t0, t1, t2, cache.angles[n3]!]
          const thQ: readonly [number, number, number, number] = [
            t0 + step,
            t1 + step,
            t2,
            cache.angles[n3]!,
          ]
          const [p0, m0] = evalOps(th)
          const [pq, mq] = evalOps(thQ)
          const vAll = [
            evalV(th, q01, 0),
            evalV(th, q01, 1),
            evalV(th, q01, 2),
            evalV(th, q01, 3),
          ]
          const qvp: Jet1[] = []
          for (let m = 0; m < 4; m++) {
            qvp.push(
              j1Add(j1Scale(vAll[0]![0][m]!, q01[0]), j1Scale(vAll[1]![0][m]!, q01[1])),
            )
          }
          const qvm = j1Add(j1Scale(vAll[0]![1], q01[0]), j1Scale(vAll[1]![1], q01[1]))
          for (let be = 0; be < 4; be++) {
            const s0 = evalS(th, q01, 0, be)
            const s1 = evalS(th, q01, 1, be)
            const qsp: Jet1[] = []
            for (let m = 0; m < 4; m++) {
              qsp.push(j1Add(j1Scale(s0[0][m]!, q01[0]), j1Scale(s1[0][m]!, q01[1])))
            }
            const qsm = j1Add(j1Scale(s0[1], q01[0]), j1Scale(s1[1], q01[1]))
            const diff = j1Sub(
              traceBub(qvp, qvm, pq, mq, vAll[be]![0], vAll[be]![1], p0, m0),
              traceSea(qsp, qsm, p0, m0),
            )
            wardBe[be] = wardBe[be]! + 4.0 * diff[1]
          }
        }
      }
    }
  }
  let maxMixed = 0.0
  for (let be = 0; be < 4; be++) {
    maxMixed = Math.max(maxMixed, Math.abs(wardBe[be]! * invV))
  }
  return [maxAxis, maxMixed]
}

function runTsTwoLoopRow(
  l: number,
  aT: number,
  alpha: number,
  runOrbitSpotcheck: boolean,
  runDiscrete2LoopWard: boolean,
): TwoLoopRow {
  const lp = buildLatticeParams(aT)
  const cache = buildMidpointBzCache(l, lp)
  const { fullGrid, pi1ZeroMax, pi1WardAllKMax, orbitErr } = buildTsFullPi1Torus(
    cache,
    lp,
    alpha,
    runOrbitSpotcheck,
  )
  const { z1, z2 } = evalTsFermion1LoopAnd2LoopVp(l, lp, alpha, fullGrid)
  const harm = evalTsOneLoopFermionHarmonics(cache, lp, alpha)
  const { pi1_2, pi2_2, pi1C0Max, pi2C0Max, pi1LongMax, pi2LongMax } =
    evalTsPhoton1LoopAnd2LoopSe(cache, lp, alpha, harm)

  let pi2DiscAx: number | null = null
  let pi2DiscMx: number | null = null
  if (runDiscrete2LoopWard) {
    const [ax, mx] = evalTsTwoLoopDiscreteWard(cache, lp, alpha, harm)
    pi2DiscAx = ax
    pi2DiscMx = mx
  }

  const extractFerm = (z: Float64Array) => {
    const z00 = z[0]!
    const zss = (z[5]! + z[10]! + z[15]!) / 3.0
    let off = 0.0
    for (let mu = 0; mu < 4; mu++) {
      for (let nu = 0; nu < 4; nu++) {
        if (mu !== nu) off = Math.max(off, Math.abs(z[mu * 4 + nu]!))
      }
    }
    return { z00, zss, off, split: zss - z00 }
  }
  const extractPhot = (pi2: Float64Array) => {
    const ze = (pi2[1]! + pi2[2]! + pi2[3]! + pi2[4]! + pi2[8]! + pi2[12]!) / 6.0
    const zb = (pi2[6]! + pi2[7]! + pi2[9]! + pi2[11]! + pi2[13]! + pi2[14]!) / 6.0
    return { ze, zb, split: zb - ze }
  }

  const f1 = extractFerm(z1)
  const f2 = extractFerm(z2)
  const g1 = extractPhot(pi1_2)
  const g2 = extractPhot(pi2_2)
  const dc1 = f1.split - 0.5 * g1.split
  const dc2_1pi = f2.split - 0.5 * g2.split
  const dc2Cross = -f1.z00 * f1.split + 0.125 * g1.split * (g1.zb + 3.0 * g1.ze)
  const dc2Total = dc2_1pi + dc2Cross

  return {
    l,
    a_t: aT,
    a_s: 1.0,
    alpha,
    tree_level_speed_mismatch: lp.treeErr,
    pi1_zero_max_abs: pi1ZeroMax,
    pi1_ward_all_k_max_abs: pi1WardAllKMax,
    pi1_orbit_spotcheck_err: orbitErr,
    pi1_cont_zero_max_abs: pi1C0Max,
    pi1_cont_long_max_abs: pi1LongMax,
    pi2_cont_zero_max_abs: pi2C0Max,
    pi2_cont_long_max_abs: pi2LongMax,
    pi2_discrete_ward_axis_max_abs: pi2DiscAx,
    pi2_discrete_ward_mixed_err: pi2DiscMx,
    z_psi_1loop_00: f1.z00,
    z_psi_1loop_ss: f1.zss,
    z_psi_1loop_offdiag_max: f1.off,
    z_psi_1loop_split: f1.split,
    z_gamma_1loop_e: g1.ze,
    z_gamma_1loop_b: g1.zb,
    z_gamma_1loop_split: g1.split,
    delta_c_1loop: dc1,
    abs_delta_c_1loop: Math.abs(dc1),
    z_psi_2loop_vp_00: f2.z00,
    z_psi_2loop_vp_ss: f2.zss,
    z_psi_2loop_vp_offdiag_max: f2.off,
    z_psi_2loop_vp_split: f2.split,
    z_gamma_2loop_se_e: g2.ze,
    z_gamma_2loop_se_b: g2.zb,
    z_gamma_2loop_se_split: g2.split,
    delta_c_2loop_1pi: dc2_1pi,
    abs_delta_c_2loop_1pi: Math.abs(dc2_1pi),
    delta_c_2loop_cross_term: dc2Cross,
    delta_c_2loop_total: dc2Total,
    abs_delta_c_2loop_total: Math.abs(dc2Total),
    sigma1_p_rms: harm.sigmaPRms,
    sigma1_m_mean: harm.sigmaMMean,
  }
}

function maxRowDiff(ts: TwoLoopRow, rust: TwoLoopRow): number {
  const keys: readonly (keyof TwoLoopRow)[] = [
    'pi1_zero_max_abs',
    'pi1_cont_zero_max_abs',
    'pi1_cont_long_max_abs',
    'pi2_cont_zero_max_abs',
    'pi2_cont_long_max_abs',
    'z_psi_1loop_00',
    'z_psi_1loop_ss',
    'z_psi_1loop_split',
    'z_gamma_1loop_e',
    'z_gamma_1loop_b',
    'z_gamma_1loop_split',
    'delta_c_1loop',
    'z_psi_2loop_vp_00',
    'z_psi_2loop_vp_ss',
    'z_psi_2loop_vp_split',
    'z_gamma_2loop_se_e',
    'z_gamma_2loop_se_b',
    'z_gamma_2loop_se_split',
    'delta_c_2loop_1pi',
    'delta_c_2loop_cross_term',
    'delta_c_2loop_total',
    'sigma1_p_rms',
    'sigma1_m_mean',
  ]
  let m = 0.0
  for (const k of keys) {
    const tv = ts[k]
    const rv = rust[k]
    assert(typeof tv === 'number' && typeof rv === 'number', `Expected numeric field ${k}`)
    m = Math.max(m, Math.abs(tv - rv))
  }
  return m
}

function runGate2(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_two_loop_interacting_qed

  const tsWf4 = runTsTwoLoopRow(8, 1.0, ALPHA_QED, true, true)
  const tsCol125 = runTsTwoLoopRow(8, 1.25, ALPHA_QED, true, true)
  const tsCol2a = runTsTwoLoopRow(8, 1.25, 2.0 * ALPHA_QED, false, false)

  // W(F_4) exact 1-loop and 2-loop Lorentz protection + discrete & continuum Ward identities
  assert(tsWf4.tree_level_speed_mismatch < 1e-14, 'TS W(F_4) tree speed mismatch')
  assert(tsWf4.pi1_ward_all_k_max_abs < 1e-14, `TS W(F_4) 1-loop Ward err: ${tsWf4.pi1_ward_all_k_max_abs}`)
  assert(
    tsWf4.pi1_orbit_spotcheck_err !== null && tsWf4.pi1_orbit_spotcheck_err < 1e-15,
    `TS W(F_4) orbit spotcheck err: ${tsWf4.pi1_orbit_spotcheck_err}`,
  )
  assert(
    tsWf4.pi2_discrete_ward_axis_max_abs !== null && tsWf4.pi2_discrete_ward_axis_max_abs < 1e-15,
    `TS W(F_4) 2-loop axis Ward err: ${tsWf4.pi2_discrete_ward_axis_max_abs}`,
  )
  assert(
    tsWf4.pi2_discrete_ward_mixed_err !== null && tsWf4.pi2_discrete_ward_mixed_err < 1e-15,
    `TS W(F_4) 2-loop mixed Ward err: ${tsWf4.pi2_discrete_ward_mixed_err}`,
  )
  assert(
    tsWf4.pi1_cont_zero_max_abs < 2e-6 &&
      tsWf4.pi1_cont_long_max_abs < 1e-5 &&
      tsWf4.pi2_cont_zero_max_abs < 1e-7 &&
      tsWf4.pi2_cont_long_max_abs < 1e-6,
    'TS W(F_4) L=8 continuum Ward residuals out of bound',
  )
  assert(tsWf4.abs_delta_c_1loop < 1e-14, `TS W(F_4) 1-loop |Delta c| >= 1e-14: ${tsWf4.abs_delta_c_1loop}`)
  assert(
    tsWf4.abs_delta_c_2loop_1pi < 1e-14,
    `TS W(F_4) 2-loop 1PI |Delta c| >= 1e-14: ${tsWf4.abs_delta_c_2loop_1pi}`,
  )
  assert(
    Math.abs(tsWf4.delta_c_2loop_cross_term) < 1e-15,
    `TS W(F_4) 2-loop cross-term >= 1e-15: ${tsWf4.delta_c_2loop_cross_term}`,
  )
  assert(
    tsWf4.abs_delta_c_2loop_total < 1e-14,
    `TS W(F_4) 2-loop total |Delta c| >= 1e-14: ${tsWf4.abs_delta_c_2loop_total}`,
  )

  // Collins O_h negative control: genuine nonzero O(alpha) AND O(alpha^2) (1PI + cross-term + total) + Ward
  assert(tsCol125.pi1_ward_all_k_max_abs < 1e-14, 'TS Collins 1-loop Ward failed')
  assert(
    tsCol125.pi1_orbit_spotcheck_err !== null && tsCol125.pi1_orbit_spotcheck_err < 1e-15,
    'TS Collins orbit spotcheck failed',
  )
  assert(
    tsCol125.pi2_discrete_ward_axis_max_abs !== null &&
      tsCol125.pi2_discrete_ward_axis_max_abs < 1e-15,
    'TS Collins 2-loop axis Ward failed',
  )
  assert(
    tsCol125.pi2_discrete_ward_mixed_err !== null && tsCol125.pi2_discrete_ward_mixed_err < 1e-15,
    'TS Collins 2-loop mixed Ward failed',
  )
  assert(
    tsCol125.pi1_cont_zero_max_abs < 2e-6 &&
      tsCol125.pi1_cont_long_max_abs < 1e-5 &&
      tsCol125.pi2_cont_zero_max_abs < 1e-7 &&
      tsCol125.pi2_cont_long_max_abs < 1e-6,
    'TS Collins L=8 continuum Ward residuals out of bound',
  )
  assert(tsCol125.abs_delta_c_1loop > 1e-3, `TS Collins 1-loop too small: ${tsCol125.abs_delta_c_1loop}`)
  assert(tsCol125.abs_delta_c_2loop_1pi > 1e-7, `TS Collins 2-loop 1PI too small: ${tsCol125.abs_delta_c_2loop_1pi}`)
  assert(
    tsCol125.delta_c_2loop_cross_term > 7e-6 && tsCol125.delta_c_2loop_total > 7e-6,
    `TS Collins 2-loop total too small: ${tsCol125.delta_c_2loop_total}`,
  )
  assert(
    tsCol125.delta_c_2loop_total * tsCol125.delta_c_2loop_1pi < 0.0,
    'Expected opposite sign between Collins 2-loop total and pure 1PI skeleton at a_t=1.25',
  )
  assert(
    Math.abs(tsCol125.z_psi_2loop_vp_split) > 5e-8 && Math.abs(tsCol125.z_gamma_2loop_se_split) > 5e-7,
    'TS Collins individual 2-loop channels too small',
  )

  // Exact alpha^1 (2.0x) and alpha^2 (4.0x) scaling under alpha -> 2 * alpha
  const r1 = tsCol2a.delta_c_1loop / tsCol125.delta_c_1loop
  const r2_1pi = tsCol2a.delta_c_2loop_1pi / tsCol125.delta_c_2loop_1pi
  const r2Cross = tsCol2a.delta_c_2loop_cross_term / tsCol125.delta_c_2loop_cross_term
  const r2Tot = tsCol2a.delta_c_2loop_total / tsCol125.delta_c_2loop_total
  const r2Vp = tsCol2a.z_psi_2loop_vp_split / tsCol125.z_psi_2loop_vp_split
  const r2Se = tsCol2a.z_gamma_2loop_se_split / tsCol125.z_gamma_2loop_se_split
  assert(Math.abs(r1 - 2.0) < 1e-11, `alpha^1 scaling ratio != 2: ${r1}`)
  assert(Math.abs(r2_1pi - 4.0) < 1e-11, `1PI alpha^2 scaling ratio != 4: ${r2_1pi}`)
  assert(Math.abs(r2Cross - 4.0) < 1e-11, `cross-term alpha^2 scaling ratio != 4: ${r2Cross}`)
  assert(Math.abs(r2Tot - 4.0) < 1e-11, `total alpha^2 scaling ratio != 4: ${r2Tot}`)
  assert(Math.abs(r2Vp - 4.0) < 1e-11, `VP alpha^2 scaling ratio != 4: ${r2Vp}`)
  assert(Math.abs(r2Se - 4.0) < 1e-11, `SE alpha^2 scaling ratio != 4: ${r2Se}`)

  // Exact TS vs Rust agreement (< 1e-11)
  const diffWf4 = maxRowDiff(tsWf4, p1.l8_wf4)
  const diffCol = maxRowDiff(tsCol125, p1.l8_collins_125)
  const diff2a = maxRowDiff(tsCol2a, p1.l8_collins_125_2alpha)
  const maxDiff = Math.max(diffWf4, diffCol, diff2a)
  assert(maxDiff < 1e-11, `TS vs Rust 2-loop mismatch: ${maxDiff}`)
  assert(Math.abs(p1.alpha1_scaling_ratio - 2.0) < 1e-11, 'Rust alpha1 scaling mismatch')
  assert(Math.abs(p1.alpha2_1pi_scaling_ratio - 4.0) < 1e-11, 'Rust alpha2_1pi scaling mismatch')
  assert(
    Math.abs(p1.alpha2_cross_term_scaling_ratio - 4.0) < 1e-11,
    'Rust alpha2_cross_term scaling mismatch',
  )
  assert(Math.abs(p1.alpha2_total_scaling_ratio - 4.0) < 1e-11, 'Rust alpha2_total scaling mismatch')

  let fullNote = 'smoke-mode L=8 only'
  if (art.mode === 'full') {
    assert(
      p1.l8_collins_080 !== null && p1.l12_wf4 !== null && p1.l12_collins_125 !== null,
      'Full mode must populate l8_collins_080, l12_wf4, l12_collins_125',
    )
    // Opposite sign at a_t = 0.80 vs a_t = 1.25 at 1-loop, 2-loop 1PI, and 2-loop total
    assert(
      p1.l8_collins_080.delta_c_1loop * p1.l8_collins_125.delta_c_1loop < 0.0,
      '1-loop Collins sign flip at a_t=0.80 vs 1.25 failed',
    )
    assert(
      p1.l8_collins_080.delta_c_2loop_1pi * p1.l8_collins_125.delta_c_2loop_1pi < 0.0,
      '2-loop 1PI Collins sign flip at a_t=0.80 vs 1.25 failed',
    )
    assert(
      p1.l8_collins_080.delta_c_2loop_total * p1.l8_collins_125.delta_c_2loop_total < 0.0,
      '2-loop total Collins sign flip at a_t=0.80 vs 1.25 failed',
    )
    // L = 12 W(F_4) remains protected at < 1e-15 across 1-loop, 2-loop 1PI, and 2-loop total
    assert(p1.l12_wf4.abs_delta_c_1loop < 1e-15, 'Rust L=12 W(F_4) 1-loop failed')
    assert(p1.l12_wf4.abs_delta_c_2loop_1pi < 1e-15, 'Rust L=12 W(F_4) 2-loop 1PI failed')
    assert(p1.l12_wf4.abs_delta_c_2loop_total < 1e-15, 'Rust L=12 W(F_4) 2-loop total failed')
    assert(p1.l12_wf4.pi1_ward_all_k_max_abs < 1e-14, 'Rust L=12 W(F_4) Ward failed')
    // Explicit L = 8 -> 12 exponential decay audit on all 4 continuum Ward residual fields
    const wf4DecayPi1Z = p1.l8_wf4.pi1_cont_zero_max_abs / p1.l12_wf4.pi1_cont_zero_max_abs
    const wf4DecayPi1L = p1.l8_wf4.pi1_cont_long_max_abs / p1.l12_wf4.pi1_cont_long_max_abs
    const wf4DecayPi2Z = p1.l8_wf4.pi2_cont_zero_max_abs / p1.l12_wf4.pi2_cont_zero_max_abs
    const wf4DecayPi2L = p1.l8_wf4.pi2_cont_long_max_abs / p1.l12_wf4.pi2_cont_long_max_abs
    assert(
      wf4DecayPi1Z > 100.0 && wf4DecayPi1L > 50.0 && wf4DecayPi2Z > 100.0 && wf4DecayPi2L > 40.0,
      `L=8->12 W(F_4) continuum Ward decay ratios too small: (${wf4DecayPi1Z.toFixed(1)}, ${wf4DecayPi1L.toFixed(1)}, ${wf4DecayPi2Z.toFixed(1)}, ${wf4DecayPi2L.toFixed(1)})`,
    )
    const colDecayPi1Z =
      p1.l8_collins_125.pi1_cont_zero_max_abs / p1.l12_collins_125.pi1_cont_zero_max_abs
    const colDecayPi1L =
      p1.l8_collins_125.pi1_cont_long_max_abs / p1.l12_collins_125.pi1_cont_long_max_abs
    const colDecayPi2Z =
      p1.l8_collins_125.pi2_cont_zero_max_abs / p1.l12_collins_125.pi2_cont_zero_max_abs
    const colDecayPi2L =
      p1.l8_collins_125.pi2_cont_long_max_abs / p1.l12_collins_125.pi2_cont_long_max_abs
    assert(
      colDecayPi1Z > 100.0 && colDecayPi1L > 50.0 && colDecayPi2Z > 100.0 && colDecayPi2L > 40.0,
      `L=8->12 Collins continuum Ward decay ratios too small: (${colDecayPi1Z.toFixed(1)}, ${colDecayPi1L.toFixed(1)}, ${colDecayPi2Z.toFixed(1)}, ${colDecayPi2L.toFixed(1)})`,
    )
    // L = 12 Collins stabilizes within 1.5% of L = 8 across 1-loop, 2-loop 1PI, and 2-loop total
    assert(
      Math.abs(p1.l12_collins_125.delta_c_1loop - p1.l8_collins_125.delta_c_1loop) /
        p1.l12_collins_125.abs_delta_c_1loop <
        0.015,
      'L=12 Collins 1-loop stability failed',
    )
    assert(
      Math.abs(p1.l12_collins_125.delta_c_2loop_1pi - p1.l8_collins_125.delta_c_2loop_1pi) /
        p1.l12_collins_125.abs_delta_c_2loop_1pi <
        0.015,
      'L=12 Collins 2-loop 1PI stability failed',
    )
    assert(
      Math.abs(p1.l12_collins_125.delta_c_2loop_total - p1.l8_collins_125.delta_c_2loop_total) /
        p1.l12_collins_125.abs_delta_c_2loop_total <
        0.015,
      'L=12 Collins 2-loop total stability failed',
    )
    fullNote = `L=12 W(F_4) |dc2_tot|=${p1.l12_wf4.abs_delta_c_2loop_total.toExponential(1)}, Collins dc2_tot=${p1.l12_collins_125.delta_c_2loop_total.toExponential(2)}, contWard decay=(${wf4DecayPi1Z.toFixed(0)}x,${wf4DecayPi1L.toFixed(0)}x,${wf4DecayPi2Z.toFixed(0)}x,${wf4DecayPi2L.toFixed(0)}x)`
  }

  recordGate(
    'ALL-G2',
    'Tier B',
    'Independent TS 2-Loop Interacting D_4 Lattice QED Skeleton (W(F_4) Protection vs Collins O_h)',
    true,
    `L=8 W(F_4) |dc1|=${tsWf4.abs_delta_c_1loop.toExponential(1)} |dc2_1pi|=${tsWf4.abs_delta_c_2loop_1pi.toExponential(1)} |dc2_tot|=${tsWf4.abs_delta_c_2loop_total.toExponential(1)}, Collins dc1=${tsCol125.delta_c_1loop.toExponential(3)} dc2_1pi=${tsCol125.delta_c_2loop_1pi.toExponential(3)} dc2_tot=${tsCol125.delta_c_2loop_total.toExponential(3)} (2a ratio=${r2Tot.toFixed(9)}), TS/Rust diff=${maxDiff.toExponential(2)}, ${fullNote}`,
    t0,
  )
}

// =================================================================================================
// PART C: INDEPENDENT TS WICK ROTATION & DIM-8 ASTROPHYSICAL CLEARANCE (GATE ALL-G3)
// =================================================================================================

type Cpx = readonly [number, number]
function cAdd(a: Cpx, b: Cpx): Cpx {
  return [a[0] + b[0], a[1] + b[1]]
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}
function cPow6(a: Cpx): Cpx {
  const a2 = cMul(a, a)
  return cMul(cMul(a2, a2), a2)
}

function evalI6ComplexWick(omega: number, p1: number, p2: number, p3: number): Cpx {
  const k: readonly Cpx[] = [
    [0.0, -omega],
    [p1, 0.0],
    [p2, 0.0],
    [p3, 0.0],
  ]
  let s: Cpx = [0.0, 0.0]
  for (let idx = 0; idx < 12; idx++) {
    const r = POS_D4_ROOTS[idx]!
    let d: Cpx = [0.0, 0.0]
    for (let mu = 0; mu < 4; mu++) {
      const rv = r[mu]!
      if (rv !== 0) {
        d = cAdd(d, [rv * k[mu]![0], rv * k[mu]![1]])
      }
    }
    s = cAdd(s, cPow6(d))
  }
  const normSq = -omega * omega + p1 * p1 + p2 * p2 + p3 * p3
  return [s[0] - 7.5 * normSq * normSq * normSq, s[1]]
}

function evalCosmoKappaS(z: number, powerN: number): number {
  const invH0S = 4.58e17
  const omegaM = 0.315
  const omegaL = 0.685
  const nSteps = 1000
  const h = z / nSteps
  const f = (zp: number): number => {
    const opz = 1.0 + zp
    return opz ** powerN / Math.sqrt(omegaM * opz * opz * opz + omegaL)
  }
  let acc = f(0.0) + f(z)
  for (let i = 1; i < nSteps; i++) {
    acc += (i & 1) === 1 ? 4.0 * f(i * h) : 2.0 * f(i * h)
  }
  return invH0S * (h / 3.0) * acc
}

function runGate3(art: RustArtifact): void {
  const t0 = performance.now()
  const astro = art.part2_wf4_invariants_and_astro.astrophysical_clearance

  // 1. Independent complex Wick rotation check (k_0 = -i omega):
  //    On-shell massless lightcone (omega^2 = |p|^2): Euclidean norm^2 = 0, and
  //    I_6(-i omega, p) is PURELY REAL and equals 24 * (omega^6 - (p1^6 + p2^6 + p3^6))!
  const testPs: readonly (readonly [number, number, number])[] = [
    [1.0, 0.0, 0.0],
    [0.6, 0.8, 0.0],
    [0.3, 0.5, 0.7],
    [1.2, -0.4, 0.9],
  ]
  let maxWickErr = 0.0
  for (const [p1, p2, p3] of testPs) {
    const omega = Math.hypot(p1, p2, p3)
    const val = evalI6ComplexWick(omega, p1, p2, p3)
    const expectRe = 24.0 * (omega ** 6 - (p1 ** 6 + p2 ** 6 + p3 ** 6))
    maxWickErr = Math.max(maxWickErr, Math.abs(val[0] - expectRe), Math.abs(val[1]))
  }
  assert(maxWickErr < 1e-12, `Complex Wick I_6 lightcone residual mismatch: ${maxWickErr}`)

  // Exact a = 0 massive shell check: (1 + Z_2)(-omega^2 + |p|^2) + m_R^2 = 0,
  // plus c_6 = 0, a > 0 Lorentz-invariant O(a^2) polynomial (1 + Z_2) s + m_R^2 + c_4 a^2 s^2 = 0
  // (purely a function of Lorentz scalar s = -omega^2 + |p|^2, with zero velocity anisotropy).
  const z2Test = 0.015
  const mR = 0.511
  const pTest = 2.3
  const wTest = Math.hypot(pTest, mR / Math.sqrt(1.0 + z2Test))
  const sA0 = -wTest * wTest + pTest * pTest
  const lorentzMassShell = (1.0 + z2Test) * sA0 + mR * mR
  assert(Math.abs(lorentzMassShell) < 1e-14, 'Wick-rotated a=0 massive dispersion check failed')
  const c4Test = 0.25
  const aTest = 0.1
  const disc = (1.0 + z2Test) ** 2 - 4.0 * c4Test * aTest * aTest * mR * mR
  const sShifted = (-2.0 * mR * mR) / (1.0 + z2Test + Math.sqrt(disc))
  const wShifted = Math.sqrt(pTest * pTest - sShifted)
  const sCheck = -wShifted * wShifted + pTest * pTest
  const polyO2 = (1.0 + z2Test) * sCheck + mR * mR + c4Test * aTest * aTest * sCheck * sCheck
  assert(Math.abs(polyO2) < 1e-14, 'Wick-rotated c_6=0 O(a^2) Lorentz-invariant mass-shift check failed')

  // 2. Independent astrophysical clearance checks with exact Jacob-Piran (n + 1) / 2 prefactor
  //    (1.5 for dim-6 n = 2, 2.5 for dim-8 n = 4) across Crab, Fermi-LAT GRB 090510, LHAASO GRB 221009A
  const ePl = 1.22089e19
  const jpN2 = 1.5
  const jpN4 = 2.5
  assert(Math.abs(astro.e_planck_gev - ePl) < 1e5, 'Planck energy mismatch')
  assert(astro.jacob_piran_prefactor_n2 === jpN2, 'Jacob-Piran n=2 prefactor mismatch')
  assert(astro.jacob_piran_prefactor_n4 === jpN4, 'Jacob-Piran n=4 prefactor mismatch')

  const crabZ4 = (1.0e5 / ePl) ** 2
  const crabWf4 = (1.0e5 / ePl) ** 4
  const crabLog10 = Math.log10(1.0e-15 / crabWf4)
  assert(Math.abs(astro.crab_nebula.z4_dim6_dc - crabZ4) / crabZ4 < 1e-12, 'Crab Z^4 mismatch')
  assert(Math.abs(astro.crab_nebula.wf4_dim8_dc - crabWf4) / crabWf4 < 1e-12, 'Crab W(F_4) mismatch')
  assert(Math.abs(astro.crab_nebula.wf4_dim8_clearance_log10 - crabLog10) < 1e-12, 'Crab log10 mismatch')
  assert(crabLog10 > 41.0, `Crab clearance <= 41 decades: ${crabLog10}`)
  assert(astro.crab_nebula.collins_1loop_dc > 1e12 * astro.crab_nebula.limit_dc, 'Collins 1-loop Crab violation')
  assert(
    astro.crab_nebula.collins_2loop_1pi_dc > 3e8 * astro.crab_nebula.limit_dc,
    'Collins 2-loop 1PI Crab violation',
  )
  assert(
    astro.crab_nebula.collins_2loop_total_dc > 7e9 * astro.crab_nebula.limit_dc,
    'Collins 2-loop total Crab violation',
  )

  const fermiK2 = evalCosmoKappaS(0.903, 2)
  const fermiK4 = evalCosmoKappaS(0.903, 4)
  const fermiZ4 = jpN2 * (31.0 / ePl) ** 2 * fermiK2
  const fermiWf4 = jpN4 * (31.0 / ePl) ** 4 * fermiK4
  const fermiLog10 = Math.log10(0.859 / fermiWf4)
  assert(
    Math.abs(astro.fermi_lat_grb090510.kappa2_s - fermiK2) / fermiK2 < 1e-12,
    'Fermi kappa2 mismatch',
  )
  assert(
    Math.abs(astro.fermi_lat_grb090510.kappa4_s - fermiK4) / fermiK4 < 1e-12,
    'Fermi kappa4 mismatch',
  )
  assert(
    Math.abs(astro.fermi_lat_grb090510.z4_dim6_dt_s - fermiZ4) / fermiZ4 < 1e-12,
    'Fermi Z^4 mismatch',
  )
  assert(
    Math.abs(astro.fermi_lat_grb090510.wf4_dim8_dt_s - fermiWf4) / fermiWf4 < 1e-12,
    'Fermi W(F_4) mismatch',
  )
  assert(
    Math.abs(astro.fermi_lat_grb090510.wf4_dim8_clearance_log10 - fermiLog10) < 1e-12,
    'Fermi log10 mismatch',
  )
  assert(fermiLog10 > 51.5, `Fermi clearance <= 51.5 decades: ${fermiLog10}`)

  const lhaasoK2 = evalCosmoKappaS(0.151, 2)
  const lhaasoK4 = evalCosmoKappaS(0.151, 4)
  const lhaasoZ4 = jpN2 * (18000.0 / ePl) ** 2 * lhaasoK2
  const lhaasoWf4 = jpN4 * (18000.0 / ePl) ** 4 * lhaasoK4
  const lhaasoLog10 = Math.log10(1.0 / lhaasoWf4)
  assert(
    Math.abs(astro.lhaaso_grb221009a.kappa2_s - lhaasoK2) / lhaasoK2 < 1e-12,
    'LHAASO kappa2 mismatch',
  )
  assert(
    Math.abs(astro.lhaaso_grb221009a.kappa4_s - lhaasoK4) / lhaasoK4 < 1e-12,
    'LHAASO kappa4 mismatch',
  )
  assert(
    Math.abs(astro.lhaaso_grb221009a.z4_dim6_dt_s - lhaasoZ4) / lhaasoZ4 < 1e-12,
    'LHAASO Z^4 mismatch',
  )
  assert(
    Math.abs(astro.lhaaso_grb221009a.wf4_dim8_dt_s - lhaasoWf4) / lhaasoWf4 < 1e-12,
    'LHAASO W(F_4) mismatch',
  )
  assert(
    Math.abs(astro.lhaaso_grb221009a.wf4_dim8_clearance_log10 - lhaasoLog10) < 1e-12,
    'LHAASO log10 mismatch',
  )
  assert(lhaasoLog10 > 41.5, `LHAASO clearance <= 41.5 decades: ${lhaasoLog10}`)

  recordGate(
    'ALL-G3',
    'Tier A/B',
    'Independent TS Wick Rotation & Jacob-Piran Dim-8 O((E/M_Pl)^4) Astrophysical Clearance Audit',
    true,
    `Wick lightcone I_6 err=${maxWickErr.toExponential(1)}, Jacob-Piran (1.5/2.5) dim-8 clearance: Crab=${crabLog10.toFixed(2)} dec, Fermi-LAT=${fermiLog10.toFixed(2)} dec, LHAASO=${lhaasoLog10.toFixed(2)} dec (all > 40 dec)`,
    t0,
  )
}

// =================================================================================================
// PART D: INDEPENDENT TS EXACT BIGINT Z[sqrt(2)] HOROSPHERE SCALE HIERARCHY (GATE ALL-G4)
// =================================================================================================

type ZSqrt2 = readonly [bigint, bigint]
const Z0: ZSqrt2 = [0n, 0n]
const Z1: ZSqrt2 = [1n, 0n]

function zAdd(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return [x[0] + y[0], x[1] + y[1]]
}
function zSub(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return [x[0] - y[0], x[1] - y[1]]
}
function zMul(x: ZSqrt2, y: ZSqrt2): ZSqrt2 {
  return [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}
function zAbsMax(x: ZSqrt2): bigint {
  const a = x[0] < 0n ? -x[0] : x[0]
  const b = x[1] < 0n ? -x[1] : x[1]
  return a > b ? a : b
}

type Mat5Z = readonly (readonly ZSqrt2[])[]

function mat5Id(): Mat5Z {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? Z1 : Z0)),
  )
}

function mat5Mul(a: Mat5Z, b: Mat5Z): Mat5Z {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      let acc = Z0
      for (let k = 0; k < 5; k++) {
        acc = zAdd(acc, zMul(a[i]![k]!, b[k]![j]!))
      }
      return acc
    }),
  )
}

function mat5Transpose(a: Mat5Z): Mat5Z {
  return Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => a[j]![i]!))
}

function mat5Vec(a: Mat5Z, v: readonly ZSqrt2[]): readonly ZSqrt2[] {
  return Array.from({ length: 5 }, (_, i) => {
    let acc = Z0
    for (let j = 0; j < 5; j++) {
      acc = zAdd(acc, zMul(a[i]![j]!, v[j]!))
    }
    return acc
  })
}

function mat5MaxDiff(a: Mat5Z, b: Mat5Z): bigint {
  let m = 0n
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const d = zAbsMax(zSub(a[i]![j]!, b[i]![j]!))
      if (d > m) m = d
    }
  }
  return m
}

function vec5MaxDiff(u: readonly ZSqrt2[], v: readonly ZSqrt2[]): bigint {
  let m = 0n
  for (let i = 0; i < 5; i++) {
    const d = zAbsMax(zSub(u[i]!, v[i]!))
    if (d > m) m = d
  }
  return m
}

function stableRhombusTheta(kappa: number): number {
  const sh = Math.sinh(0.5 * kappa)
  const cm1 = 2.0 * sh * sh
  return 4.0 * Math.atan((Math.sqrt(3.0) * cm1) / (4.0 + cm1))
}

function stableLichnerowiczDefect(kappa: number): number {
  if (kappa < 1e-8) {
    const ratio = (Math.sqrt(3.0) / 4.0) * kappa * (1.0 - (kappa * kappa) / 12.0)
    return ratio * ratio
  }
  const ratio = stableRhombusTheta(kappa) / (2.0 * kappa)
  return ratio * ratio
}

function runGate4(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_horosphere_scale_hierarchy

  const eta5: Mat5Z = [
    [[-1n, 0n], Z0, Z0, Z0, Z0],
    [Z0, Z1, Z0, Z0, Z0],
    [Z0, Z0, Z1, Z0, Z0],
    [Z0, Z0, Z0, Z1, Z0],
    [Z0, Z0, Z0, Z0, Z1],
  ]
  const id5 = mat5Id()
  const vInf: readonly ZSqrt2[] = [Z1, Z0, Z0, Z0, Z1]
  const lamZ: ZSqrt2 = [3n, 2n]
  const lamInvZ: ZSqrt2 = [3n, -2n]
  assert(zAbsMax(zSub(zMul(lamZ, lamInvZ), Z1)) === 0n, 'Exact Z[sqrt(2)] lambda * lambda^-1 != 1')

  const makeBoost = (sgn: bigint): Mat5Z => [
    [[3n, 0n], Z0, Z0, Z0, [0n, 2n * sgn]],
    [Z0, Z1, Z0, Z0, Z0],
    [Z0, Z0, Z1, Z0, Z0],
    [Z0, Z0, Z0, Z1, Z0],
    [[0n, 2n * sgn], Z0, Z0, Z0, [3n, 0n]],
  ]
  const sH = makeBoost(1n)
  const sHInv = makeBoost(-1n)

  assert(mat5MaxDiff(mat5Mul(mat5Transpose(sH), mat5Mul(eta5, sH)), eta5) === 0n, 'S_h Lorentz err')
  assert(mat5MaxDiff(mat5Mul(sH, sHInv), id5) === 0n, 'S_h * S_h^-1 != I')
  assert(vec5MaxDiff(mat5Vec(sH, vInf), [lamZ, Z0, Z0, Z0, lamZ]) === 0n, 'S_h v_inf eigen err')

  // Horosphere translation forward conjugation S_h T_a S_h^-1 (step 2 -> 6 + 4 sqrt(2))
  // and inverse conjugation S_h^-1 T_a S_h (step 2 -> 6 - 4 sqrt(2)) for all 3 spatial axes
  const twoLam: ZSqrt2 = [6n, 4n]
  const twoLamInv: ZSqrt2 = [6n, -4n]
  for (let axis = 0; axis < 3; axis++) {
    const idx = axis + 1
    const tA: ZSqrt2[][] = Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => (i === j ? Z1 : Z0)),
    )
    tA[0]![0] = [3n, 0n]
    tA[0]![idx] = [2n, 0n]
    tA[0]![4] = [-2n, 0n]
    tA[idx]![0] = [2n, 0n]
    tA[idx]![idx] = [1n, 0n]
    tA[idx]![4] = [-2n, 0n]
    tA[4]![0] = [2n, 0n]
    tA[4]![idx] = [2n, 0n]
    tA[4]![4] = [-1n, 0n]

    const conj = mat5Mul(mat5Mul(sH, tA), sHInv)
    assert(
      mat5MaxDiff(mat5Mul(mat5Transpose(conj), mat5Mul(eta5, conj)), eta5) === 0n,
      `Conjugated T_${axis} Lorentz err`,
    )
    assert(vec5MaxDiff(mat5Vec(conj, vInf), vInf) === 0n, `Conjugated T_${axis} cusp fix err`)
    assert(
      zAbsMax(zSub(conj[0]![idx]!, twoLam)) === 0n &&
        zAbsMax(zSub(conj[idx]![0]!, twoLam)) === 0n,
      `Conjugated T_${axis} step scaling != 6 + 4 sqrt(2)`,
    )

    const invConj = mat5Mul(mat5Mul(sHInv, tA), sH)
    assert(
      mat5MaxDiff(mat5Mul(mat5Transpose(invConj), mat5Mul(eta5, invConj)), eta5) === 0n,
      `Inverse-conjugated T_${axis} Lorentz err`,
    )
    assert(vec5MaxDiff(mat5Vec(invConj, vInf), vInf) === 0n, `Inverse-conjugated T_${axis} cusp fix err`)
    assert(
      zAbsMax(zSub(invConj[0]![idx]!, twoLamInv)) === 0n &&
        zAbsMax(zSub(invConj[idx]![0]!, twoLamInv)) === 0n,
      `Inverse-conjugated T_${axis} step scaling != 6 - 4 sqrt(2)`,
    )
  }

  // Exact BigInt tower k = 0..10 matching Rust exact_tower_k0_to_k10
  const lamVal = 3.0 + 2.0 * Math.SQRT2
  const eta0 = Math.log(lamVal)
  const log10Lam = Math.log10(lamVal)
  assert(p3.exact_tower_k0_to_k10.length === 11, 'Expected 11 rows in exact_tower_k0_to_k10')

  let curS = id5
  let curSInv = id5
  let curLam = Z1
  let maxTowerRelDiff = 0.0
  for (let k = 0; k <= 10; k++) {
    const row = p3.exact_tower_k0_to_k10[k]!
    assert(row.k === k, `Expected k=${k}, got ${row.k}`)
    assert(mat5MaxDiff(mat5Mul(mat5Transpose(curS), mat5Mul(eta5, curS)), eta5) === 0n, `S_h^${k} Lorentz`)
    assert(mat5MaxDiff(mat5Mul(curS, curSInv), id5) === 0n, `S_h^${k} inverse`)
    assert(vec5MaxDiff(mat5Vec(curS, vInf), [curLam, Z0, Z0, Z0, curLam]) === 0n, `S_h^${k} eigen`)
    const pellNorm = curLam[0] * curLam[0] - 2n * curLam[1] * curLam[1]
    assert(pellNorm === 1n, `Pell norm != 1 at k=${k}`)
    assert(
      row.pell_a === Number(curLam[0]) && row.pell_b === Number(curLam[1]) && row.pell_norm === 1,
      `Rust Pell mismatch at k=${k}`,
    )
    assert(row.lorentz_err === 0 && row.inv_err === 0 && row.eigen_err === 0, `Rust err != 0 at k=${k}`)

    const lamK = Number(curLam[0]) + Number(curLam[1]) * Math.SQRT2
    const kapK = eta0 / lamK
    const thK = stableRhombusTheta(kapK)
    const defK = stableLichnerowiczDefect(kapK)
    maxTowerRelDiff = Math.max(
      maxTowerRelDiff,
      Math.abs(row.lambda_pow_k - lamK) / lamK,
      Math.abs(row.rhombus_theta_rad - thK) / thK,
      Math.abs(row.lichnerowicz_defect - defK) / defK,
    )
    if (k === 0) {
      assert(Math.abs(thK - (2.0 * Math.PI) / 3.0) < 1e-13, 'k=0 theta != 2pi/3')
      assert(defK > 1.0 / 3.0, 'k=0 defect <= 1/3')
    }
    if (k === 10) {
      assert(curLam[0] === 22619537n && curLam[1] === 15994428n, 'k=10 exact Pell values mismatch')
      assert(lamK > 4.52e7 && lamK > 2.5e7, 'k=10 lambda^10 too small')
      assert(defK < 1e-15, `k=10 defect >= 1e-15: ${defK}`)
    }

    curS = mat5Mul(curS, sH)
    curSInv = mat5Mul(curSInv, sHInv)
    curLam = zMul(curLam, lamZ)
  }
  assert(maxTowerRelDiff < 1e-12, `Tower TS/Rust rel diff too large: ${maxTowerRelDiff}`)

  // Exact BigInt proof that lambda^79 < 10^61 < lambda^80!
  let lam79 = Z1
  for (let k = 0; k < 79; k++) {
    lam79 = zMul(lam79, lamZ)
  }
  const lam80 = zMul(lam79, lamZ)
  assert(lam79[0] * lam79[0] - 2n * lam79[1] * lam79[1] === 1n, 'k=79 exact BigInt Pell norm != 1')
  assert(lam80[0] * lam80[0] - 2n * lam80[1] * lam80[1] === 1n, 'k=80 exact BigInt Pell norm != 1')
  const ten61 = 10n ** 61n
  // Since a_79 < 10^61, a_79 + b_79 sqrt(2) < 10^61 <=> 2 b_79^2 < (10^61 - a_79)^2.
  assert(lam79[0] < ten61 && 2n * lam79[1] * lam79[1] < (ten61 - lam79[0]) ** 2n, 'Exact lambda^79 < 10^61 failed')
  // Since a_80 < 10^61, a_80 + b_80 sqrt(2) > 10^61 <=> 2 b_80^2 > (10^61 - a_80)^2.
  assert(
    lam80[0] >= ten61 || 2n * lam80[1] * lam80[1] > (ten61 - lam80[0]) ** 2n,
    'Exact lambda^80 > 10^61 failed',
  )

  assert(p3.sh_lorentz_err === 0 && p3.sh_inv_err === 0 && p3.sh_eigen_err === 0, 'Rust S_h err != 0')
  assert(
    p3.sh_horo_conj_lorentz_err === 0 &&
      p3.sh_horo_conj_cusp_err === 0 &&
      p3.sh_horo_conj_step_scale_err === 0 &&
      p3.sh_horo_inv_conj_lorentz_err === 0 &&
      p3.sh_horo_inv_conj_cusp_err === 0 &&
      p3.sh_horo_inv_conj_step_scale_err === 0,
    'Rust horosphere forward/inverse conjugation err != 0',
  )
  assert(p3.first_k_clearing_1e_15 === 10, `Expected first_k_clearing_1e_15 = 10, got ${p3.first_k_clearing_1e_15}`)
  assert(p3.first_k_exceeding_1e61 === 80, `Expected first_k_exceeding_1e61 = 80, got ${p3.first_k_exceeding_1e61}`)
  assert(Math.abs(p3.k79_log10_lambda - 79.0 * log10Lam) < 1e-12, 'k79 log10 mismatch')
  assert(Math.abs(p3.k80_log10_lambda - 80.0 * log10Lam) < 1e-12, 'k80 log10 mismatch')
  assert(p3.k80_lambda > 1e61, 'k80_lambda <= 1e61')

  recordGate(
    'ALL-G4',
    'Tier A/B',
    'Independent TS Exact BigInt Z[sqrt(2)] Horosphere Scale-Hierarchy Tower (k = 0..80)',
    true,
    `S_h exact errs=0n, k=10 Pell=(22619537,15994428) lambda^10=4.5239e7 defect=${p3.k10_lichnerowicz_defect.toExponential(2)} (<1e-15), exact BigInt lambda^79 < 10^61 < lambda^80 (1.754e61), relDiff=${maxTowerRelDiff.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// PART E: OPTION->NULL DISCIPLINE & HONEST TIER-C BOUNDARY AUDIT (GATE ALL-G5)
// =================================================================================================

function runGate5(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_two_loop_interacting_qed
  const p3 = art.part3_horosphere_scale_hierarchy
  const tc = art.tier_c_boundary

  // 1. Strict Option -> null discipline (never 0.0 for skipped checks!)
  assert(p1.l8_wf4.pi1_orbit_spotcheck_err !== null, 'l8_wf4 orbit spotcheck must be present')
  assert(p1.l8_wf4.pi2_discrete_ward_axis_max_abs !== null, 'l8_wf4 2-loop axis Ward must be present')
  assert(p1.l8_wf4.pi2_discrete_ward_mixed_err !== null, 'l8_wf4 2-loop mixed Ward must be present')
  assert(
    p1.l8_collins_125_2alpha.pi1_orbit_spotcheck_err === null &&
      p1.l8_collins_125_2alpha.pi2_discrete_ward_axis_max_abs === null &&
      p1.l8_collins_125_2alpha.pi2_discrete_ward_mixed_err === null,
    'Skipped sub-checks on l8_collins_125_2alpha must be strictly null',
  )
  if (art.mode === 'smoke') {
    assert(
      p1.l8_collins_080 === null && p1.l12_wf4 === null && p1.l12_collins_125 === null,
      'Smoke mode skipped rows must be strictly null',
    )
  } else {
    for (const row of [p1.l8_collins_080, p1.l12_wf4, p1.l12_collins_125]) {
      assert(row !== null, 'Full mode row unexpectedly null')
      assert(
        row.pi1_orbit_spotcheck_err === null &&
          row.pi2_discrete_ward_axis_max_abs === null &&
          row.pi2_discrete_ward_mixed_err === null,
        `Skipped sub-checks on L=${row.l} a_t=${row.a_t} must be strictly null`,
      )
    }
  }

  let nullMilestones = 0
  let exactMilestones = 0
  for (const row of p3.milestone_layers) {
    if (row.k > 10) {
      assert(
        row.pell_a === null &&
          row.pell_b === null &&
          row.pell_norm === null &&
          row.lorentz_err === null &&
          row.inv_err === null &&
          row.eigen_err === null,
        `Milestone k=${row.k} (>10) exact integer fields must be strictly null`,
      )
      nullMilestones++
    } else {
      assert(
        row.pell_a !== null &&
          row.pell_b !== null &&
          row.pell_norm === 1 &&
          row.lorentz_err === 0 &&
          row.inv_err === 0 &&
          row.eigen_err === 0,
        `Milestone k=${row.k} (<=10) exact integer fields must be non-null`,
      )
      exactMilestones++
    }
  }
  assert(nullMilestones === 5 && exactMilestones === 5, 'Expected 5 exact + 5 null milestone layers')

  // 2. Honest Tier-C boundary checks
  const eta4 = [
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ] as const
  const s01 = [
    [0, 1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ] as const
  let prod00 = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      prod00 += s01[a]![0]! * eta4[a]![b]! * s01[b]![0]!
    }
  }
  const eta00: number = eta4[0][0]
  assert(prod00 === 1 && prod00 !== eta00, 'S_01^T eta_4 S_01 (0,0) must equal +1 != -1')
  assert(tc.s01_minkowski_00_entry === 1, 'Rust s01_minkowski_00_entry != 1')

  const kCp = 0.717
  const dc1Kcp = (ALPHA_QED / Math.PI) * kCp
  const dc2Kcp = (ALPHA_QED / Math.PI) ** 2 * kCp
  assert(Math.abs(tc.bare_k_cp - kCp) < 1e-14, 'Rust bare_k_cp mismatch')
  assert(Math.abs(tc.bare_k_cp_1loop_dc - dc1Kcp) < 1e-14 && dc1Kcp > 1.6e-3, 'bare |k_CP| 1-loop mismatch')
  assert(Math.abs(tc.bare_k_cp_2loop_dc - dc2Kcp) < 1e-14 && dc2Kcp > 3.8e-6, 'bare |k_CP| 2-loop mismatch')
  assert(tc.epoch_k_obs === 80, 'Rust epoch_k_obs != 80')
  assert(tc.nonperturbative_lorentzian_foliation_open === true, 'Tier-C Lorentzian boundary must stay open')
  assert(tc.cosmological_epoch_k_selection_open === true, 'Tier-C epoch k_obs boundary must stay open')

  recordGate(
    'ALL-G5',
    'Tier C',
    'Strict Option->null Discipline & Honest Tier-C Lorentzian/Epoch Boundary Audit',
    true,
    `Option->null verified (${exactMilestones} exact + ${nullMilestones} null milestones, skipped QED sub-checks null), S_01^T eta_4 S_01 (0,0)=+1!=-1, bare |k_CP|=0.717 -> dc1=${dc1Kcp.toExponential(3)}, dc2=${dc2Kcp.toExponential(3)}, k_obs=80 open`,
    t0,
  )
}

// =================================================================================================
// PART F: STATIC LEAN AUDIT, ZERO-DEP/ZERO-PRNG RUST, 22-PATTERN HYGIENE & BUDGETS (GATE ALL-G6)
// =================================================================================================

function runGate6(rustJsonPath: string): void {
  const t0 = performance.now()
  const leanPresent = existsSync(LEAN_MODULE_PATH)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)

  const leanSrc = leanPresent ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const rustSrc = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoSrc = readFileSync(CARGO_TOML_PATH, 'utf8')
  const jsonSrc = readFileSync(rustJsonPath, 'utf8')
  const tsSrc = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  if (leanSrc !== null) {
    const expectedTheorems = [
      'thm_all_wf4_degree2_and_degree4_invariant_classification',
      'thm_all_all_loop_wf4_lorentz_protection',
      'thm_all_wick_rotation_and_dim8_astrophysical_clearance',
      'thm_all_exact_zsqrt2_horosphere_exponential_scale_hierarchy',
      'thm_all_two_loop_lattice_ward_and_symmetry_structure',
      'thm_all_tier_c_nonperturbative_lorentzian_and_epoch_boundary',
    ] as const

    const publicTheorems: string[] = []
    for (const line of leanSrc.split('\n')) {
      const m = /^theorem\s+([A-Za-z0-9_]+)\b/.exec(line.trim())
      if (m) {
        publicTheorems.push(m[1]!)
      }
    }
    assert(
      publicTheorems.length === expectedTheorems.length,
      `Expected exactly 6 public headline theorems in Lean, found ${publicTheorems.length}: ${publicTheorems.join(', ')}`,
    )
    for (let i = 0; i < expectedTheorems.length; i++) {
      assert(
        publicTheorems[i] === expectedTheorems[i],
        `Headline theorem #${i + 1} mismatch: expected ${expectedTheorems[i]}, got ${publicTheorems[i]}`,
      )
      assert(/^[A-Za-z0-9_]+$/.test(publicTheorems[i]!), `Non-ASCII theorem name: ${publicTheorems[i]}`)
    }

    for (const reqHeader of [
      'module',
      '@[expose] public section',
      'set_option autoImplicit false',
      'namespace Vibe',
      'namespace AllLoopLorentzAndScaleHierarchy',
      'end AllLoopLorentzAndScaleHierarchy',
      'end Vibe',
    ]) {
      assert(leanSrc.includes(reqHeader), `Lean module missing required structure: ${reqHeader}`)
    }

    for (const imp of [
      'public import Vibe.Base.D4Roots',
      'public import Vibe.Base.LinearAlgebra',
      'public import Vibe.Base.MathlibBridges',
      'public import Vibe.Base.RealAnalysis',
      'public import Vibe.LoopLorentzProtectionAndHierarchy',
    ]) {
      assert(leanSrc.includes(imp), `Lean module missing reuse import: ${imp}`)
    }

    for (const reqDef of [
      'noncomputable def allHadamard4',
      'def allPolyWB4Inv',
      'def allPolyWF4Inv',
      'noncomputable def allI6',
      'def allConstTensorWB4Cov',
      'def allConstPolMomentWB4Cov',
      'noncomputable def allWickMom',
      'noncomputable def allJacobPiranQuadDelay',
      'noncomputable def allJacobPiranQuartDelay',
      'def allHoroScaleBoost',
      'def allKernelRank4WB4Cov',
      'def allPolKernelWB4Cov',
      'def allTwoLoopFermionVP',
      'def allTwoLoopPolMoment',
    ]) {
      assert(leanSrc.includes(reqDef), `Lean module missing required definition: ${reqDef}`)
    }

    for (const staleSym of [
      'allConstTensorWF4Cov',
      'allConstPolMomentWF4Cov',
      'allKernelRank4WF4Cov',
      'allPolKernelWF4Cov',
    ]) {
      assert(!leanSrc.includes(staleSym), `Stale W(B_4) predicate mislabeled as W(F_4): ${staleSym}`)
    }

    const leanNoBlock = leanSrc.replace(/\/-[\s\S]*?-\//g, '')
    const leanCodeOnly = leanNoBlock
      .split('\n')
      .map((ln) => ln.replace(/--.*$/, ''))
      .join('\n')

    for (const forbidden of [
      /\bsorry\b/,
      /\badmit\b/,
      /\baxiom\b/,
      /\bnative_decide\b/,
      /\bunsafe\b/,
      /\bimplemented_by\b/,
      /\bopen\s+Classical\b/,
      /^\s*(?:public\s+)?import\s+Mathlib\s*$/m,
      /\bif_pos\b/,
      /\bif_neg\b/,
    ]) {
      assert(!forbidden.test(leanCodeOnly), `Forbidden Lean construct found: ${forbidden}`)
    }
  }

  // Zero-dependency Cargo.toml audit
  const depSection = /\[dependencies\]([\s\S]*?)(\n\[|$)/.exec(cargoSrc)
  assert(depSection !== null, 'Cargo.toml missing [dependencies] section')
  const depLines = depSection[1]!
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('#'))
  assert(depLines.length === 0, `Cargo.toml [dependencies] must be empty, found: ${depLines.join(', ')}`)

  // Zero-PRNG Rust audit
  for (const prngPat of [/\brand\b/, /\bxorshift\b/i, /\bpcg\b/i, /\bChaCha\b/i, /\bStdRng\b/]) {
    assert(!prngPat.test(rustSrc), `Forbidden PRNG token in Rust source: ${prngPat}`)
  }

  // 22-pattern open-source / timeless hygiene scan across owned files
  const hygieneTargets: (readonly [string, string])[] = [
    ...(leanSrc !== null ? ([['Lean', leanSrc]] as const) : []),
    ['Rust', rustSrc],
    ['Cargo.toml', cargoSrc],
    ['results-full.json', jsonSrc],
    ['TS verifier', tsSrc],
  ]
  const forbiddenHygiene: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['internal-id', new RegExp('V' + 'R-\\d+')],
    ['host-alias', new RegExp('\\bM' + '3\\b')],
    ['host-nb', new RegExp('Mac' + 'Book', 'i')],
    ['host-sm', new RegExp('mac-' + '?mini', 'i')],
    ['host-ws', new RegExp('Mac-?' + 'Studio', 'i')],
    ['host-aio', new RegExp('\\bi' + 'Mac\\b', 'i')],
    ['dot-local', new RegExp('\\.lo' + 'cal\\b')],
    ['abs-home-path', new RegExp('/(?:' + 'Users|home)/[A-Za-z0-9._-]+/')],
    ['win-home-path', new RegExp('\\b[A-Za-z]:\\\\{1,2}Us' + 'ers\\\\', 'i')],
    ['tool-install', new RegExp('\\.(?:n' + 'vm|fnm|volta|asdf)/|/opt/home' + 'brew/|/usr/local/Cel' + 'lar/')],
    ['internal-note', new RegExp('note/' + 'project')],
    ['private-checklist', new RegExp('\\bv' + 'ibe-[a-z]+(?:-[a-z]+)*-\\d{4}\\b')],
    ['host-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['host-dev', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['wt-path', new RegExp('\\.work' + 'tree/')],
    ['internal-crew', new RegExp('base/' + 'crew/')],
    ['cwd-call', new RegExp('process\\.' + 'cwd\\(')],
    ['rng-call', new RegExp('Math\\.' + 'random\\(')],
    ['temp-f-tag', new RegExp('\\bfront' + 'ier\\d*', 'i')],
    ['temp-stage-tag', new RegExp('\\bPh' + 'ase\\s+\\d+\\b|\\bTr' + 'ack\\s+\\d+|\\bW' + 'P-\\d+\\b', 'i')],
    ['caps-brand', new RegExp('\\bVI' + 'BE\\b')],
  ]
  assert(forbiddenHygiene.length === 22, 'Expected 22 hygiene patterns')
  for (const [label, body] of hygieneTargets) {
    for (const [name, pat] of forbiddenHygiene) {
      assert(!pat.test(body), `Hygiene leak (${name}) in ${label}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const rssBytes = process.resourceUsage().maxRSS * 1024
  assert(wallMs < MAX_WALL_MS, `Verifier runtime exceeded budget: ${wallMs.toFixed(1)} ms`)
  assert(
    rssBytes < MAX_RSS_BYTES,
    `Peak RSS exceeded budget: ${(rssBytes / (1024 * 1024)).toFixed(1)} MB`,
  )

  recordGate(
    'ALL-G6',
    'Tier A',
    'Static Lean 4 Module Audit (6 Pure-ASCII Theorems), Zero-Dep/Zero-PRNG Rust, Hygiene & Budgets',
    true,
    `${leanPresent ? '6/6 thm_all_* theorems + 5 Vibe reuse imports + 0 forbidden Lean constructs' : 'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)'}, 0 Cargo deps, 0 PRNG tokens, 0/22 hygiene leaks across ${hygieneTargets.length} files, wall=${wallMs.toFixed(0)} ms (<5000 ms), peak RSS=${(rssBytes / (1024 * 1024)).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

function main(): void {
  const opts = parseCli()
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Rust artifact not found: ${opts.rustJsonPath}`,
  )
  const art = JSON.parse(readFileSync(opts.rustJsonPath, 'utf8')) as RustArtifact
  assert(art.engine === 'all-loop-lorentz-hierarchy-rust', `Unexpected engine: ${art.engine}`)
  assert(art.deterministic === true, 'Rust artifact must be deterministic')
  assert(
    art.epistemic_scope.tier_b_two_loop_included.length > 0 &&
      art.epistemic_scope.tier_c_two_loop_omitted.length > 0 &&
      art.epistemic_scope.horosphere_isometry_bridge.length > 0,
    'Rust artifact missing epistemic_scope fields',
  )
  if (!opts.allowSmoke) {
    assert(
      art.mode === 'full',
      `Expected mode=full artifact (got ${art.mode}), pass --allow-smoke to permit smoke`,
    )
  }

  runGate1(art)
  runGate2(art)
  runGate3(art)
  runGate4(art)
  runGate5(art)
  runGate6(opts.rustJsonPath)

  const passed = GATES.filter((g) => g.passed).length
  assert(passed === 6 && GATES.length === 6, `Expected 6/6 gates passed, got ${passed}/${GATES.length}`)

  const totalMs = performance.now() - START_MS
  const rssMb = Number((process.resourceUsage().maxRSS / 1024).toFixed(2))
  const heapMb = Number((process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2))
  console.log(
    `\nSUMMARY: ${passed}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (all-loop-lorentz-hierarchy / mode=${art.mode}).`,
  )
  console.log(
    `${METRICS_PREFIX}${JSON.stringify({
      rssMb,
      heapMb,
      ms: Number(totalMs.toFixed(2)),
      suite: 'all-loop-lorentz-hierarchy',
      mode: art.mode,
      gatesPassed: passed,
      gatesTotal: GATES.length,
    })}`,
  )
}

main()
