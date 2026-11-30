// =================================================================================================
// PHASE 10 TRACK 10C (WP-7 & WP-8): NONLINEAR QUANTUM GRAVITY, BAHR-DITTRICH PACHNER RG,
// PRECISION 1PN GR, GWs, HAWKING/SEN 106/45 ENTROPY & CODE-PRESERVING PAGE CURVE VERIFICATION
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero process.cwd() dependence (resolves artifact paths via import.meta.url),
// fast (< 5 s, < 128 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --rust-json <path>  Override default results-full.json artifact path
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Real-Analytic Bounds & Lean 4.35.0 Theorems):
//   - F10-GR-1 (analytic part): Exact S^4 inscribed 16-cell chord ratio 2(1 - sin^2(theta/2)),
//              exact 4D Cayley-Menger curved-star n = 0 Hessian benchmark reproducing
//              d^2 S_tot / d eps^2 = +0.03433 / +0.04307 at alpha = +/-0.02 (and 0 at alpha = 0),
//              and exact macroscopic 4D RG scaling (2^n)^4 (2^{-n})^2 (4^{-n})^2 = (1/4)^n.
//   - F10-GR-2 (analytic part): Exact 4D Barnes-Rivers spin-2 P^(2) and spin-0 P^(0) transverse
//              projectors (k_mu P = 0) vs Fierz-Pauli mass operator (k_mu M != 0), exact net
//              propagating helicities 10 - 2*4 = 2, and exact 't Hooft-Veltman ratio 30/7.
//   - F10-GR-3 (analytic part): Exact 2x light-deflection ratio, cancellation-free isotropic
//              polynomial (1+phi)^6 - (1-phi)^2, 4 GM/c^3 Shapiro log coeff, 6 pi 1PN perihelion
//              ratio, 16x (D_4 O(a^4)) vs 4x (Z^4 O(a^2)) error halving, monopole/dipole GW
//              conservation, and exact Buchdahl compactness inversion 0 < C < 8/9.
//   - F10-GR-4: Exact Euclidean Schwarzschild conical regularity (beta_H = 8 pi G M), Ricci-flat
//              W^2 = E_4 identity, Kretschmann integral 64 pi^2, explicit Gilkey / Christensen-Duff
//              / Sen 1-loop a_4 rational coefficients (c_S = 1/90, c_F = 7/180, c_V = -13/90,
//              c_G = 106/45, microcanonical rotational shift 106/45 - 3/2 = 77/90, SM+GR = 37/24).
//   - F10-GR-5 (analytic part): Exact finite-spectrum von Neumann entropy ceiling 0 <= S(p) <= log d,
//              pure bipartite Page bound S(A) = S(B) <= min(log d_A, log d_B), and [[24,1,8]]_3
//              stabilizer contrast (23/23 preserved by U_code vs 5/23 preserved, 18/23 broken by
//              bare U's M_pair).
//   - F10-GR-6: Static hygiene audit of code/proof/Vibe/Frontier10NonlinearGravityGR.lean (6
//              headline theorems, 0 sorry, 0 axiom, 0 native_decide, 0 open Classical, 0 if_pos/
//              if_neg) plus wall-time (< 5 s) and RSS (< 128 MB) bounds.
//
// TIER B (Multi-Core Discrete-GR Numerical Benchmarks & Effective Code-Preserving Dynamics):
//   - Fail-closed audit of d4-gravity-gr-p10-rust JSON across all 5 parts: 1-5 Pachner Bahr-Dittrich
//     RG blocking (n = 0..3), 4D D_4^* Brillouin-zone 1-loop graviton Ward cancellation & m_grav=0
//     protection, discrete D_4 radial Schwarzschild geodesics / Lense-Thirring / GW / TOV curves,
//     explicit Schwarzschild Riemann heat-kernel traces, and pure-state unitary Page curve S_rad(t)
//     over t = 0..40 under U_code.
//
// TIER C (Honest Open Boundary: Zero Overclaims):
//   - Deriving full non-perturbative UV quantum gravity, nonlinear curved-space Einstein dynamics,
//     and code-preserving black-hole evaporation directly from bare U on {3,4,3,4} remains open.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/frontiers/d4-gravity-gr-p10-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/Frontier10NonlinearGravityGR.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 128 * 1024 * 1024

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a path argument')
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported argument: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier A/B' | 'Tier A/C' | 'Tier A/B/C'
  readonly name: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(typeof x === 'number' && Number.isFinite(x), `${label} must be a finite number, got ${String(x)}`)
  return x
}

function recordGate(
  id: string,
  tier: GateRecord['tier'],
  name: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(0)} ms): ${name}`)
  console.log(`       ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type PachnerRgLevel = {
  readonly level: number
  readonly scale_factor: number
  readonly n_simplices_fine: number
  readonly n_interior_edges_integrated: number
  readonly alpha_eff: number
  readonly h_blocked: number
  readonly ratio_to_n0: number
  readonly max_eom_residual: number
  readonly newton_iters: number
}

type Part1BahrDittrichRg = {
  readonly max_flat_s_int: number
  readonly d2_s_flat: number
  readonly d2_s_tot_pos01: number
  readonly d2_s_tot_neg01: number
  readonly d2_s_tot_pos02: number
  readonly d2_s_tot_neg02: number
  readonly quad_ratio_pos: number
  readonly quad_ratio_neg: number
  readonly d2_s_onshell_pos02: number
  readonly d2_s_onshell_neg02: number
  readonly freudenthal_schlaefli_max_err: number
  readonly effective_rg_contraction_factor: number
  readonly pachner_regular_5var_eom_res: number
  readonly concentric_shell_ratios: readonly number[]
  readonly concentric_shell_eom_residuals: readonly number[]
  readonly pachner_rg_levels: readonly PachnerRgLevel[]
}

type BzLevel = {
  readonly n_grid: number
  readonly n_points: number
  readonly raw_bubble_ward_match_err: number
  readonly renorm_ward_max_err: number
  readonly mass_shift_k0_max_err: number
  readonly p0_so4_isotropy_err: number
  readonly spin2_form_factor_isotropy_spread: number
  readonly spin0_form_factor_isotropy_spread: number
  readonly thooft_veltman_c0_over_c2: number
}

type Part2OneLoopGraviton = {
  readonly tree_k_eh_ward_max_err: number
  readonly tree_k_eh_nullity: number
  readonly tree_dedonder_inv_err: number
  readonly net_propagating_helicities: number
  readonly z4_p0_isotropy_err_contrast: number
  readonly bz_levels: readonly BzLevel[]
}

type Part3PrecisionGr = {
  readonly radial_nrs: readonly number[]
  readonly light_deflection_ratio_d4: number
  readonly light_deflection_err: number
  readonly shapiro_log_coeff_d4: number
  readonly shapiro_log_err: number
  readonly perihelion_coeff_d4_richardson: number
  readonly perihelion_err_vs_6pi: number
  readonly perihelion_d4_errors: readonly number[]
  readonly perihelion_z4_errors: readonly number[]
  readonly perihelion_d4_halving_ratio: number
  readonly perihelion_z4_halving_ratio: number
  readonly lense_thirring_pole_coeff: number
  readonly lense_thirring_eq_over_pole: number
  readonly lense_thirring_gpb_polar_avg_coeff: number
  readonly lense_thirring_spin_norm_drift: number
  readonly gw_monopole_power: number
  readonly gw_dipole_power: number
  readonly gw_quadrupole_ratio_to_peters_mathews: number
  readonly gw_freq_over_orbital_freq: number
  readonly tov_poly_max_mass: number
  readonly tov_poly_max_compactness: number
  readonly tov_poly_has_stability_turnover: boolean
  readonly tov_buchdahl_compactness_curve: readonly number[]
  readonly tov_buchdahl_max_compactness: number
  readonly tov_buchdahl_bound_gap: number
}

type Part4HawkingSenEntropy = {
  readonly hawking_beta_over_gm: number
  readonly hawking_temp_times_gm: number
  readonly ricci_flat_max_err: number
  readonly weyl_eq_euler_err: number
  readonly kretschmann_integral_over_16pi2: number
  readonly lichnerowicz_tr_e2_over_e4: number
  readonly lichnerowicz_tr_omega2_over_e4: number
  readonly vector_tr_omega2_over_e4: number
  readonly dirac_tr_omega2_over_e4: number
  readonly c_local_scalar: number
  readonly c_local_dirac: number
  readonly c_local_maxwell: number
  readonly c_local_pure_graviton: number
  readonly c_local_pure_graviton_err_vs_106_45: number
  readonly kerr_microcanonical_rot_shift: number
  readonly c_micro_rot_pure_graviton: number
  readonly c_local_sm_plus_gr: number
}

type Part5CodePreservingPageCurve = {
  readonly code_rank: number
  readonly code_isotropy_violations: number
  readonly logical_symp_pairing: number
  readonly logical_comm_violations: number
  readonly u_code_stabilizer_violations: number
  readonly bare_u_mpair_surviving_stabilizers: number
  readonly bare_u_mpair_broken_stabilizers: number
  readonly n_bh_qutrits: number
  readonly n_total_qutrits: number
  readonly hilbert_dim: number
  readonly t_steps: number
  readonly t_page: number
  readonly s_rad_t0: number
  readonly s_rad_peak: number
  readonly s_rad_page_analytic_ref: number
  readonly s_rad_max_bound: number
  readonly s_rad_tend: number
  readonly max_schmidt_purity_err: number
  readonly max_unitarity_norm_drift: number
  readonly s_rad_curve: readonly number[]
}

type RustArtifact = {
  readonly mode: string
  readonly threads: number
  readonly elapsed_sec: number
  readonly part1_bahr_dittrich_rg: Part1BahrDittrichRg
  readonly part2_one_loop_graviton: Part2OneLoopGraviton
  readonly part3_precision_gr: Part3PrecisionGr
  readonly part4_hawking_sen_entropy: Part4HawkingSenEntropy
  readonly part5_code_preserving_page_curve: Part5CodePreservingPageCurve
}

function loadRustArtifactFailClosed(opts: CliOptions): RustArtifact {
  assert(
    existsSync(opts.rustJsonPath),
    `Missing required Rust benchmark artifact: ${opts.rustJsonPath}. Run d4-gravity-gr-p10-rust (--mode full) or pass --rust-json <path> --allow-smoke.`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  assert(raw.trim().length > 0, `Rust benchmark artifact is empty: ${opts.rustJsonPath}`)
  const negZeroToken = '-' + '0.000000'
  assert(
    !raw.includes(negZeroToken),
    `Rust benchmark artifact contains forbidden negative-zero token`,
  )
  const parsed = JSON.parse(raw) as RustArtifact
  assert(
    parsed.mode === 'full' || (opts.allowSmoke && parsed.mode === 'smoke'),
    `Refusing non-full Rust artifact mode='${String(parsed.mode)}' without --allow-smoke`,
  )
  assertFinite(parsed.threads, 'threads')
  assert(parsed.threads >= 1, `threads must be >= 1, got ${parsed.threads}`)
  assertFinite(parsed.elapsed_sec, 'elapsed_sec')
  assert(parsed.elapsed_sec > 0, `elapsed_sec must be > 0, got ${parsed.elapsed_sec}`)
  return parsed
}

// =================================================================================================
// INDEPENDENT ANALYTIC / NUMERICAL HELPERS (NO EXTERNAL PACKAGES)
// =================================================================================================

function det4x4(m: readonly (readonly number[])[]): number {
  const a00 = m[0]![0]!
  const a01 = m[0]![1]!
  const a02 = m[0]![2]!
  const a03 = m[0]![3]!
  const a10 = m[1]![0]!
  const a11 = m[1]![1]!
  const a12 = m[1]![2]!
  const a13 = m[1]![3]!
  const a20 = m[2]![0]!
  const a21 = m[2]![1]!
  const a22 = m[2]![2]!
  const a23 = m[2]![3]!
  const a30 = m[3]![0]!
  const a31 = m[3]![1]!
  const a32 = m[3]![2]!
  const a33 = m[3]![3]!

  const s0 = a00 * a11 - a10 * a01
  const s1 = a00 * a12 - a10 * a02
  const s2 = a00 * a13 - a10 * a03
  const s3 = a01 * a12 - a11 * a02
  const s4 = a01 * a13 - a11 * a03
  const s5 = a02 * a13 - a12 * a03

  const c5 = a22 * a33 - a32 * a23
  const c4 = a21 * a33 - a31 * a23
  const c3 = a21 * a32 - a31 * a22
  const c2 = a20 * a33 - a30 * a23
  const c1 = a20 * a32 - a30 * a22
  const c0 = a20 * a31 - a30 * a21

  return s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0
}

function invSym4x4(g: readonly (readonly number[])[]): number[][] {
  const a: number[][] = []
  for (let i = 0; i < 4; i++) {
    const row = [0, 0, 0, 0, 0, 0, 0, 0]
    for (let j = 0; j < 4; j++) {
      row[j] = g[i]![j]!
    }
    row[4 + i] = 1
    a.push(row)
  }
  for (let col = 0; col < 4; col++) {
    let pivotRow = col
    let maxVal = Math.abs(a[col]![col]!)
    for (let r = col + 1; r < 4; r++) {
      const v = Math.abs(a[r]![col]!)
      if (v > maxVal) {
        maxVal = v
        pivotRow = r
      }
    }
    assert(maxVal > 1e-14, 'singular 4x4 Gram matrix in Regge cross-check')
    if (pivotRow !== col) {
      const tmp = a[col]!
      a[col] = a[pivotRow]!
      a[pivotRow] = tmp
    }
    const pv = a[col]![col]!
    for (let j = 0; j < 8; j++) {
      a[col]![j] = a[col]![j]! / pv
    }
    for (let r = 0; r < 4; r++) {
      if (r === col) continue
      const f = a[r]![col]!
      for (let j = 0; j < 8; j++) {
        a[r]![j] = a[r]![j]! - f * a[col]![j]!
      }
    }
  }
  return a.map((row) => row.slice(4, 8))
}

function compute16CellReggeTotal(alpha: number, eps: number): number {
  const signs: readonly (readonly number[])[] = (() => {
    const out: number[][] = []
    for (let mask = 0; mask < 16; mask++) {
      out.push([
        mask & 1 ? 1 : -1,
        mask & 2 ? 1 : -1,
        mask & 4 ? 1 : -1,
        mask & 8 ? 1 : -1,
      ])
    }
    return out
  })()

  // Vertex 0 is the central vertex; vertices 1..8 are (+/-e_0..+/-e_3)
  // Displace central vertex by (eps, 0, 0, 0) in curved background edge lengths:
  // radial squared lengths l^2(0, +e_0) = (1 - eps)^2, l^2(0, -e_0) = (1 + eps)^2,
  // l^2(0, +/-e_k) = 1 + eps^2 for k = 1,2,3; boundary edge squared lengths l^2(b_i, b_j) = 2(1 - alpha).
  const radSq = (axis: number, sgn: number): number => {
    if (axis === 0) {
      return (sgn - eps) * (sgn - eps)
    }
    return 1 + eps * eps
  }
  const bndSq = 2 * (1 - alpha)

  // Accumulate dihedral angles at all 24 interior triangles (0, +/-e_i, +/-e_j) and 32 boundary triangles
  const intTheta = new Map<string, number>()
  const intArea = new Map<string, number>()
  const bndTheta = new Map<string, number>()
  const bndArea = new Map<string, number>()

  for (const s of signs) {
    // 5 vertices of simplex: v0 = center, v1 = s[0] e_0, v2 = s[1] e_1, v3 = s[2] e_2, v4 = s[3] e_3
    const l2: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
    for (let a = 1; a <= 4; a++) {
      const r2 = radSq(a - 1, s[a - 1]!)
      l2[0]![a] = r2
      l2[a]![0] = r2
    }
    for (let a = 1; a <= 4; a++) {
      for (let b = a + 1; b <= 4; b++) {
        l2[a]![b] = bndSq
        l2[b]![a] = bndSq
      }
    }
    // 4x4 Gram matrix anchored at v0
    const g: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        g[i]![j] = 0.5 * (l2[0]![i + 1]! + l2[0]![j + 1]! - l2[i + 1]![j + 1]!)
      }
    }
    assert(det4x4(g) > 0, 'non-positive 4-simplex Gram determinant in independent check')
    const gInv = invSym4x4(g)
    // Extend outward-normal inner products for all 5 faces (face 0 opposite v0 has normal -sum_{i=1}^4 e^i)
    const nDot: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        nDot[i + 1]![j + 1] = gInv[i]![j]!
      }
    }
    let sAll = 0
    for (let i = 0; i < 4; i++) {
      let rowSum = 0
      for (let j = 0; j < 4; j++) {
        rowSum += gInv[i]![j]!
      }
      nDot[0]![i + 1] = -rowSum
      nDot[i + 1]![0] = -rowSum
      sAll += rowSum
    }
    nDot[0]![0] = sAll

    // Triangles (a, b, c) are opposite the face pair (p, q)
    for (let p = 0; p < 5; p++) {
      for (let q = p + 1; q < 5; q++) {
        const cosAngle = -nDot[p]![q]! / Math.sqrt(nDot[p]![p]! * nDot[q]![q]!)
        const theta = Math.acos(Math.max(-1, Math.min(1, cosAngle)))
        const verts: number[] = []
        for (let v = 0; v < 5; v++) {
          if (v !== p && v !== q) verts.push(v)
        }
        const a2 = l2[verts[0]!]![verts[1]!]!
        const b2 = l2[verts[1]!]![verts[2]!]!
        const c2 = l2[verts[2]!]![verts[0]!]!
        const area = 0.25 * Math.sqrt(Math.max(0, 2 * (a2 * b2 + b2 * c2 + c2 * a2) - a2 * a2 - b2 * b2 - c2 * c2))

        if (verts[0] === 0) {
          const ax1 = verts[1]! - 1
          const ax2 = verts[2]! - 1
          const key = `I:${ax1}:${s[ax1]!}:${ax2}:${s[ax2]!}`
          intTheta.set(key, (intTheta.get(key) ?? 0) + theta)
          intArea.set(key, area)
        } else {
          const ax1 = verts[0]! - 1
          const ax2 = verts[1]! - 1
          const ax3 = verts[2]! - 1
          const key = `B:${ax1}:${s[ax1]!}:${ax2}:${s[ax2]!}:${ax3}:${s[ax3]!}`
          bndTheta.set(key, (bndTheta.get(key) ?? 0) + theta)
          bndArea.set(key, area)
        }
      }
    }
  }

  let sInt = 0
  for (const [k, th] of intTheta) {
    sInt += intArea.get(k)! * (2 * Math.PI - th)
  }
  let sBnd = 0
  for (const [k, th] of bndTheta) {
    sBnd += bndArea.get(k)! * (Math.PI - th)
  }
  return sInt + sBnd
}

// =================================================================================================
// GATE F10-GR-1: BAHR-DITTRICH PACHNER RG FLOW ON CURVED 4D REGGE STARS (WP-7)
// =================================================================================================

function gate1BahrDittrichRg(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_bahr_dittrich_rg

  // 1. Independent S^4 inscribed 16-cell chord ratio & 4D macroscopic scaling identities
  let maxChordErr = 0
  for (const [L, theta] of [
    [1.0, 0.3],
    [2.5, 0.7],
    [7.2, 1.1],
  ] as const) {
    const lhs = (2 * L * L * Math.sin(theta) ** 2) / (4 * L * L * Math.sin(theta / 2) ** 2)
    const rhs = 2 * (1 - Math.sin(theta / 2) ** 2)
    maxChordErr = Math.max(maxChordErr, Math.abs(lhs - rhs))
  }
  assert(maxChordErr < 1e-14, `S^4 chord identity err=${maxChordErr}`)

  for (let n = 0; n <= 5; n++) {
    const macro = (2 ** n) ** 4 * (0.5 ** n) ** 2 * (0.25 ** n) ** 2
    assert(Math.abs(macro - 0.25 ** n) < 1e-15, `4D macro scaling failed at n=${n}`)
  }

  // 2. Independent TS 16-cell curved-star n=0 Hessian cross-check matching unified-d4-gauge-gravity-flux.ts U5
  const flatShiftErr = Math.abs(compute16CellReggeTotal(0, 0.05) - compute16CellReggeTotal(0, 0))
  assert(flatShiftErr < 1e-12, `independent flat shift err=${flatShiftErr}`)
  const hFlat = 1e-2
  const d2FlatTs =
    (compute16CellReggeTotal(0, hFlat) - 2 * compute16CellReggeTotal(0, 0) + compute16CellReggeTotal(0, -hFlat)) /
    (hFlat * hFlat)
  const hEps = 1e-3
  const d2Pos02Ts =
    (compute16CellReggeTotal(0.02, hEps) - 2 * compute16CellReggeTotal(0.02, 0) + compute16CellReggeTotal(0.02, -hEps)) /
    (hEps * hEps)
  const d2Neg02Ts =
    (compute16CellReggeTotal(-0.02, hEps) - 2 * compute16CellReggeTotal(-0.02, 0) + compute16CellReggeTotal(-0.02, -hEps)) /
    (hEps * hEps)
  assert(Math.abs(d2FlatTs) < 1e-9, `independent flat d2S=${d2FlatTs}`)
  assert(Math.abs(d2Pos02Ts - 0.034332619) < 1e-5, `independent pos02 d2S=${d2Pos02Ts}`)
  assert(Math.abs(d2Neg02Ts - 0.043073625) < 1e-5, `independent neg02 d2S=${d2Neg02Ts}`)

  // 3. Fail-closed audit of Rust Part 1
  assert(assertFinite(p1.max_flat_s_int, 'max_flat_s_int') < 1e-13, `max_flat_s_int=${p1.max_flat_s_int}`)
  assert(Math.abs(assertFinite(p1.d2_s_flat, 'd2_s_flat')) < 1e-9, `d2_s_flat=${p1.d2_s_flat}`)
  assert(
    Math.abs(assertFinite(p1.d2_s_tot_pos02, 'd2_s_tot_pos02') - d2Pos02Ts) < 1e-5,
    `Rust d2_s_tot_pos02=${p1.d2_s_tot_pos02} disagrees with independent TS ${d2Pos02Ts}`,
  )
  assert(
    Math.abs(assertFinite(p1.d2_s_tot_neg02, 'd2_s_tot_neg02') - d2Neg02Ts) < 1e-5,
    `Rust d2_s_tot_neg02=${p1.d2_s_tot_neg02} disagrees with independent TS ${d2Neg02Ts}`,
  )
  assert(p1.quad_ratio_pos > 3.5 && p1.quad_ratio_pos < 4.5, `quad_ratio_pos=${p1.quad_ratio_pos}`)
  assert(p1.quad_ratio_neg > 3.5 && p1.quad_ratio_neg < 4.5, `quad_ratio_neg=${p1.quad_ratio_neg}`)
  assert(p1.freudenthal_schlaefli_max_err < 1e-6, `freudenthal_schlaefli_max_err=${p1.freudenthal_schlaefli_max_err}`)
  assert(p1.pachner_regular_5var_eom_res < 1e-13, `pachner_regular_5var_eom_res=${p1.pachner_regular_5var_eom_res}`)
  assert(p1.concentric_shell_ratios.length >= 2, 'concentric_shell_ratios must have >= 2 shells')
  assert(p1.concentric_shell_ratios[1]! < 0.05, `concentric_shell_ratios[1]=${p1.concentric_shell_ratios[1]!}`)
  assert(p1.concentric_shell_eom_residuals[1]! < 1e-12, `concentric_shell_eom_residuals[1]=${p1.concentric_shell_eom_residuals[1]!}`)

  // 4. Bahr-Dittrich Pachner RG levels n = 0, 1, 2, 3
  assert(p1.pachner_rg_levels.length === 4, `expected 4 RG levels, got ${p1.pachner_rg_levels.length}`)
  let maxEomRes = 0
  for (let i = 0; i < 4; i++) {
    const lv = p1.pachner_rg_levels[i]!
    assert(lv.level === i, `unexpected level index ${lv.level}`)
    assertFinite(lv.h_blocked, `h_blocked[${i}]`)
    assertFinite(lv.ratio_to_n0, `ratio_to_n0[${i}]`)
    assert(lv.max_eom_residual < 1e-12, `RG level ${i} EOM residual=${lv.max_eom_residual}`)
    maxEomRes = Math.max(maxEomRes, lv.max_eom_residual)
    if (i > 0) {
      assert(
        lv.ratio_to_n0 < p1.pachner_rg_levels[i - 1]!.ratio_to_n0,
        `RG ratio failed to decrease at level ${i}`,
      )
      assert(lv.newton_iters > 0 && lv.n_interior_edges_integrated > 0, `RG level ${i} did not integrate interior edges`)
    }
  }
  const r1 = p1.pachner_rg_levels[1]!.ratio_to_n0
  const r2 = p1.pachner_rg_levels[2]!.ratio_to_n0
  const r3 = p1.pachner_rg_levels[3]!.ratio_to_n0
  const step23 = r3 / r2
  assert(r3 < 0.01, `expected H^(3)/H^(0) < 0.01, got ${r3}`)
  assert(step23 > 0.20 && step23 < 0.28, `asymptotic RG step ratio r3/r2=${step23} outside (0.20, 0.28) around 1/4`)
  assert(
    Math.abs(p1.effective_rg_contraction_factor - Math.cbrt(r3)) < 1e-9,
    `effective_rg_contraction_factor mismatch`,
  )

  recordGate(
    'F10-GR-1',
    'Tier A/B',
    'Bahr-Dittrich Pachner RG flow on curved 4D Regge 16-cell star (WP-7)',
    true,
    `n=0 H(+0.02)=${p1.d2_s_tot_pos02.toFixed(6)} (TS=${d2Pos02Ts.toFixed(6)}), H(-0.02)=${p1.d2_s_tot_neg02.toFixed(6)}, flat=${p1.d2_s_flat.toExponential(1)}; RG ratios 1 -> ${r1.toFixed(4)} -> ${r2.toFixed(4)} -> ${r3.toFixed(4)} (r3/r2=${step23.toFixed(3)} -> 0.25), max_EOM_res=${maxEomRes.toExponential(2)}, 5var_res=${p1.pachner_regular_5var_eom_res.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE F10-GR-2: 1-LOOP FLAT-D_4 GRAVITON SELF-ENERGY & ZERO MASS PROTECTION (m_grav = 0)
// =================================================================================================

function gate2OneLoopGraviton(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_one_loop_graviton

  // 1. Independent TS Barnes-Rivers P^(2), P^(0) transversality vs Fierz-Pauli mass operator
  const delta = (a: number, b: number): number => (a === b ? 1 : 0)
  const testMomenta: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [1, 1, 0, 0],
    [1, 2, -1, 3],
    [0.3, -0.7, 1.1, 0.5],
  ]
  let maxProjTransErr = 0
  let maxMassWardNorm = 0
  for (const k of testMomenta) {
    const k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3]
    const th = (a: number, b: number): number => delta(a, b) - (k[a]! * k[b]!) / k2
    for (let nu = 0; nu < 4; nu++) {
      for (let rho = 0; rho < 4; rho++) {
        for (let sig = 0; sig < 4; sig++) {
          let s2 = 0
          let s0 = 0
          let sM = 0
          for (let mu = 0; mu < 4; mu++) {
            const p2Val =
              0.5 * (th(mu, rho) * th(nu, sig) + th(mu, sig) * th(nu, rho)) -
              (th(mu, nu) * th(rho, sig)) / 3
            const p0Val = (th(mu, nu) * th(rho, sig)) / 3
            const mVal =
              0.5 * (delta(mu, rho) * delta(nu, sig) + delta(mu, sig) * delta(nu, rho)) -
              delta(mu, nu) * delta(rho, sig)
            s2 += k[mu]! * p2Val
            s0 += k[mu]! * p0Val
            sM += k[mu]! * mVal
          }
          maxProjTransErr = Math.max(maxProjTransErr, Math.abs(s2), Math.abs(s0))
          maxMassWardNorm = Math.max(maxMassWardNorm, Math.abs(sM))
        }
      }
    }
  }
  assert(maxProjTransErr < 1e-14, `Barnes-Rivers transversality err=${maxProjTransErr}`)
  assert(maxMassWardNorm > 0.99, `Fierz-Pauli mass operator must break Ward identity, got ${maxMassWardNorm}`)

  // 2. Fail-closed audit of Rust Part 2
  assert(p2.tree_k_eh_ward_max_err < 1e-14, `tree_k_eh_ward_max_err=${p2.tree_k_eh_ward_max_err}`)
  assert(p2.tree_k_eh_nullity === 4, `tree_k_eh_nullity=${p2.tree_k_eh_nullity}`)
  assert(p2.tree_dedonder_inv_err < 1e-14, `tree_dedonder_inv_err=${p2.tree_dedonder_inv_err}`)
  assert(p2.net_propagating_helicities === 2, `net_propagating_helicities=${p2.net_propagating_helicities}`)
  assert(p2.z4_p0_isotropy_err_contrast > 1e-2, `z4_p0_isotropy_err_contrast=${p2.z4_p0_isotropy_err_contrast}`)

  const minLevels = art.mode === 'full' ? 3 : 2
  const minMaxGrid = art.mode === 'full' ? 32 : 12
  assert(p2.bz_levels.length >= minLevels, `expected >= ${minLevels} BZ levels, got ${p2.bz_levels.length}`)

  let maxGrid = 0
  let maxRawWard = 0
  let maxRenormWard = 0
  let maxMassShift = 0
  let maxIsoErr = 0
  for (const lv of p2.bz_levels) {
    assert(lv.n_points === lv.n_grid ** 4, `n_points mismatch: ${lv.n_points} vs ${lv.n_grid}^4`)
    assert(lv.raw_bubble_ward_match_err < 1e-12, `raw_bubble_ward_match_err=${lv.raw_bubble_ward_match_err} at N=${lv.n_grid}`)
    assert(lv.renorm_ward_max_err < 1e-12, `renorm_ward_max_err=${lv.renorm_ward_max_err} at N=${lv.n_grid}`)
    assert(lv.mass_shift_k0_max_err < 1e-12, `mass_shift_k0_max_err=${lv.mass_shift_k0_max_err} at N=${lv.n_grid}`)
    assert(lv.p0_so4_isotropy_err < 1e-12, `p0_so4_isotropy_err=${lv.p0_so4_isotropy_err} at N=${lv.n_grid}`)
    assert(
      Math.abs(lv.thooft_veltman_c0_over_c2 - 30 / 7) < 1e-11,
      `thooft_veltman_c0_over_c2=${lv.thooft_veltman_c0_over_c2} vs 30/7`,
    )
    maxGrid = Math.max(maxGrid, lv.n_grid)
    maxRawWard = Math.max(maxRawWard, lv.raw_bubble_ward_match_err)
    maxRenormWard = Math.max(maxRenormWard, lv.renorm_ward_max_err)
    maxMassShift = Math.max(maxMassShift, lv.mass_shift_k0_max_err)
    maxIsoErr = Math.max(maxIsoErr, lv.p0_so4_isotropy_err)
  }
  assert(maxGrid >= minMaxGrid, `max BZ grid ${maxGrid} < required ${minMaxGrid} for mode=${art.mode}`)

  recordGate(
    'F10-GR-2',
    'Tier A/B',
    `1-loop flat-D_4 graviton self-energy, Ward identity & m_grav = 0 protection (max N=${maxGrid})`,
    true,
    `tree_Ward=${p2.tree_k_eh_ward_max_err.toExponential(1)}, nullity=${p2.tree_k_eh_nullity}, helicities=${p2.net_propagating_helicities}, raw_bubble_Ward=${maxRawWard.toExponential(1)}, renorm_Ward=${maxRenormWard.toExponential(1)}, Pi(0)=${maxMassShift.toExponential(1)}, D4_iso=${maxIsoErr.toExponential(1)} vs Z4=${p2.z4_p0_isotropy_err_contrast.toFixed(4)}, c0/c2=30/7`,
    t0,
  )
}

// =================================================================================================
// GATE F10-GR-3: PRECISION 1PN GR BENCHMARKS, GW MULTIPOLES & BUCHDAHL 8/9 BOUND (WP-8)
// =================================================================================================

function gate3PrecisionGr(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_precision_gr

  // 1. Independent TS analytic checks: isotropic polynomial & Buchdahl central pressure inversion
  for (const phi of [1e-4, 1e-3, 0.01, 0.05]) {
    const lhs = (1 + phi) ** 6 - (1 - phi) ** 2
    const rhs = phi * (8 + 14 * phi + 20 * phi ** 2 + 15 * phi ** 3 + 6 * phi ** 4 + phi ** 5)
    assert(Math.abs(lhs - rhs) < 1e-15, `isotropic polynomial identity failed at phi=${phi}`)
  }
  for (const p of [0.1, 1.0, 10.0, 100.0, 1000.0]) {
    const s = (1 + p) / (1 + 3 * p)
    const c = 1 - s * s
    const pBack = (1 - Math.sqrt(1 - c)) / (3 * Math.sqrt(1 - c) - 1)
    assert(c > 0 && c < 8 / 9, `Buchdahl bound violated at p=${p}: C=${c}`)
    assert(Math.abs(pBack - p) / p < 1e-12, `Buchdahl pressure inversion mismatch at p=${p}`)
  }

  // 2. Fail-closed audit of Rust Part 3
  const minMaxNr = art.mode === 'full' ? 512 : 256
  assert(p3.radial_nrs.length >= 3, `expected >= 3 radial grids, got ${p3.radial_nrs.length}`)
  const maxNr = Math.max(...p3.radial_nrs)
  assert(maxNr >= minMaxNr, `max radial N_r=${maxNr} < required ${minMaxNr} for mode=${art.mode}`)

  // 2a. Light deflection 2.0000
  assert(Math.abs(p3.light_deflection_ratio_d4 - 2) < 1e-5, `light_deflection_ratio_d4=${p3.light_deflection_ratio_d4}`)
  assert(p3.light_deflection_err < 1e-5, `light_deflection_err=${p3.light_deflection_err}`)

  // 2b. Shapiro time delay 4 GM/c^3
  assert(Math.abs(p3.shapiro_log_coeff_d4 - 4) < 1e-5, `shapiro_log_coeff_d4=${p3.shapiro_log_coeff_d4}`)
  assert(p3.shapiro_log_err < 1e-5, `shapiro_log_err=${p3.shapiro_log_err}`)

  // 2c. 1PN Mercury perihelion 6 pi & 16x (D_4) vs 4x (Z^4) halving
  assert(
    Math.abs(p3.perihelion_coeff_d4_richardson - 6 * Math.PI) < 1e-5,
    `perihelion_coeff_d4_richardson=${p3.perihelion_coeff_d4_richardson} vs 6*pi=${6 * Math.PI}`,
  )
  assert(p3.perihelion_err_vs_6pi < 1e-5, `perihelion_err_vs_6pi=${p3.perihelion_err_vs_6pi}`)
  assert(p3.perihelion_d4_errors.length === 3 && p3.perihelion_z4_errors.length === 3, 'expected 3 grid error entries')
  assert(
    p3.perihelion_d4_errors[2]! < p3.perihelion_d4_errors[1]! &&
      p3.perihelion_d4_errors[1]! < p3.perihelion_d4_errors[0]!,
    'D_4 perihelion errors must strictly decrease on grid refinement',
  )
  assert(p3.perihelion_d4_halving_ratio > 14.0, `perihelion_d4_halving_ratio=${p3.perihelion_d4_halving_ratio} (expected ~16x)`)
  assert(
    p3.perihelion_z4_halving_ratio > 3.8 && p3.perihelion_z4_halving_ratio < 4.2,
    `perihelion_z4_halving_ratio=${p3.perihelion_z4_halving_ratio} (expected ~4x)`,
  )

  // 2d. Lense-Thirring / Gravity Probe B
  assert(Math.abs(p3.lense_thirring_pole_coeff - 2) < 1e-5, `lense_thirring_pole_coeff=${p3.lense_thirring_pole_coeff}`)
  assert(Math.abs(p3.lense_thirring_eq_over_pole + 0.5) < 1e-10, `lense_thirring_eq_over_pole=${p3.lense_thirring_eq_over_pole}`)
  assert(Math.abs(p3.lense_thirring_gpb_polar_avg_coeff - 0.5) < 1e-5, `lense_thirring_gpb_polar_avg_coeff=${p3.lense_thirring_gpb_polar_avg_coeff}`)
  assert(p3.lense_thirring_spin_norm_drift < 1e-12, `lense_thirring_spin_norm_drift=${p3.lense_thirring_spin_norm_drift}`)

  // 2e. Binary quadrupole gravitational waves (0 monopole, 0 dipole, exact Peters-Mathews)
  assert(p3.gw_monopole_power < 1e-14, `gw_monopole_power=${p3.gw_monopole_power}`)
  assert(p3.gw_dipole_power < 1e-14, `gw_dipole_power=${p3.gw_dipole_power}`)
  assert(
    Math.abs(p3.gw_quadrupole_ratio_to_peters_mathews - 1) < 1e-6,
    `gw_quadrupole_ratio_to_peters_mathews=${p3.gw_quadrupole_ratio_to_peters_mathews}`,
  )
  assert(Math.abs(p3.gw_freq_over_orbital_freq - 2) < 1e-12, `gw_freq_over_orbital_freq=${p3.gw_freq_over_orbital_freq}`)

  // 2f. TOV stability turnover & Buchdahl 8/9 compactness ceiling
  assert(p3.tov_poly_has_stability_turnover === true, 'TOV polytrope must show stability turnover')
  assert(p3.tov_poly_max_mass > 1.0, `tov_poly_max_mass=${p3.tov_poly_max_mass}`)
  assert(p3.tov_poly_max_compactness > 0.2 && p3.tov_poly_max_compactness < 8 / 9, `tov_poly_max_compactness=${p3.tov_poly_max_compactness}`)
  assert(p3.tov_buchdahl_compactness_curve.length >= 5, 'expected >= 5 Buchdahl curve points')
  for (let i = 1; i < p3.tov_buchdahl_compactness_curve.length; i++) {
    assert(
      p3.tov_buchdahl_compactness_curve[i]! > p3.tov_buchdahl_compactness_curve[i - 1]!,
      'Buchdahl compactness curve must increase monotonically with central pressure',
    )
    assert(p3.tov_buchdahl_compactness_curve[i]! < 8 / 9, 'Buchdahl point exceeded 8/9')
  }
  assert(
    p3.tov_buchdahl_max_compactness > 0.888 && p3.tov_buchdahl_max_compactness < 8 / 9,
    `tov_buchdahl_max_compactness=${p3.tov_buchdahl_max_compactness}`,
  )
  const expectedGap = 8 / 9 - p3.tov_buchdahl_max_compactness
  assert(
    p3.tov_buchdahl_bound_gap > 0 && Math.abs(p3.tov_buchdahl_bound_gap - expectedGap) < 1e-10,
    `tov_buchdahl_bound_gap=${p3.tov_buchdahl_bound_gap} vs ${expectedGap}`,
  )

  recordGate(
    'F10-GR-3',
    'Tier A/B',
    `Discrete 4D D_4 precision classical GR benchmarks (max N_r=${maxNr}, WP-8)`,
    true,
    `deflection=${p3.light_deflection_ratio_d4.toFixed(7)} (err=${p3.light_deflection_err.toExponential(1)}), Shapiro=${p3.shapiro_log_coeff_d4.toFixed(6)} (err=${p3.shapiro_log_err.toExponential(1)}), 1PN_6pi_err=${p3.perihelion_err_vs_6pi.toExponential(1)} (D4=${p3.perihelion_d4_halving_ratio.toFixed(2)}x vs Z4=${p3.perihelion_z4_halving_ratio.toFixed(2)}x), GPB=${p3.lense_thirring_gpb_polar_avg_coeff.toFixed(7)}, GW_PM=${p3.gw_quadrupole_ratio_to_peters_mathews.toFixed(9)} (mono=${p3.gw_monopole_power.toExponential(1)}, dip=${p3.gw_dipole_power.toExponential(1)}), TOV_Buchdahl=${p3.tov_buchdahl_max_compactness.toFixed(6)} < 8/9`,
    t0,
  )
}

// =================================================================================================
// GATE F10-GR-4: HAWKING TEMPERATURE & CHRISTENSEN-DUFF / SEN 106/45 ENTROPY
// =================================================================================================

function gate4HawkingSenEntropy(art: RustArtifact): void {
  const t0 = performance.now()
  const p4 = art.part4_hawking_sen_entropy

  // 1. Independent exact Gilkey / Christensen-Duff / Sen rational algebra
  const seeleyC = (d: number, e2Ratio: number, om2Ratio: number): number =>
    (2 * (2 * d + 180 * e2Ratio + 30 * om2Ratio)) / 360
  const cS = seeleyC(1, 0, 0)
  const cF = -seeleyC(4, 0, -0.5)
  const cV = seeleyC(4, 0, -1) - 2 * seeleyC(1, 0, 0)
  const cG = seeleyC(10, 3, -6) - 2 * seeleyC(4, 0, -1)
  const cMicro = cG - 1.5
  const cSmGr = 4 * cS + 22.5 * cF + 12 * cV + cG
  const cSm3NuR = 4 * cS + 24 * cF + 12 * cV + cG

  assert(Math.abs(cS - 1 / 90) < 1e-15, `cS=${cS}`)
  assert(Math.abs(cF - 7 / 180) < 1e-15, `cF=${cF}`)
  assert(Math.abs(cV + 13 / 90) < 1e-15, `cV=${cV}`)
  assert(Math.abs(cG - 106 / 45) < 1e-15, `cG=${cG}`)
  assert(Math.abs(cMicro - 77 / 90) < 1e-15, `cMicro=${cMicro}`)
  assert(Math.abs(cSmGr - 37 / 24) < 1e-15, `cSmGr=${cSmGr}`)
  assert(Math.abs(cSm3NuR - 8 / 5) < 1e-15, `cSm3NuR=${cSm3NuR}`)

  // 2. Fail-closed audit of Rust Part 4
  assert(Math.abs(p4.hawking_beta_over_gm - 8 * Math.PI) < 1e-12, `hawking_beta_over_gm=${p4.hawking_beta_over_gm}`)
  assert(Math.abs(p4.hawking_temp_times_gm - 1 / (8 * Math.PI)) < 1e-12, `hawking_temp_times_gm=${p4.hawking_temp_times_gm}`)
  assert(p4.ricci_flat_max_err < 1e-14, `ricci_flat_max_err=${p4.ricci_flat_max_err}`)
  assert(p4.weyl_eq_euler_err < 1e-14, `weyl_eq_euler_err=${p4.weyl_eq_euler_err}`)
  assert(Math.abs(p4.kretschmann_integral_over_16pi2 - 4) < 1e-10, `kretschmann_integral_over_16pi2=${p4.kretschmann_integral_over_16pi2}`)

  assert(Math.abs(p4.lichnerowicz_tr_e2_over_e4 - 3) < 1e-12, `lichnerowicz_tr_e2_over_e4=${p4.lichnerowicz_tr_e2_over_e4}`)
  assert(Math.abs(p4.lichnerowicz_tr_omega2_over_e4 + 6) < 1e-12, `lichnerowicz_tr_omega2_over_e4=${p4.lichnerowicz_tr_omega2_over_e4}`)
  assert(Math.abs(p4.vector_tr_omega2_over_e4 + 1) < 1e-12, `vector_tr_omega2_over_e4=${p4.vector_tr_omega2_over_e4}`)
  assert(Math.abs(p4.dirac_tr_omega2_over_e4 + 0.5) < 1e-12, `dirac_tr_omega2_over_e4=${p4.dirac_tr_omega2_over_e4}`)

  assert(Math.abs(p4.c_local_scalar - cS) < 1e-12, `c_local_scalar=${p4.c_local_scalar}`)
  assert(Math.abs(p4.c_local_dirac - cF) < 1e-12, `c_local_dirac=${p4.c_local_dirac}`)
  assert(Math.abs(p4.c_local_maxwell - cV) < 1e-12, `c_local_maxwell=${p4.c_local_maxwell}`)
  assert(Math.abs(p4.c_local_pure_graviton - 106 / 45) < 1e-12, `c_local_pure_graviton=${p4.c_local_pure_graviton}`)
  assert(p4.c_local_pure_graviton_err_vs_106_45 < 1e-12, `c_local_pure_graviton_err_vs_106_45=${p4.c_local_pure_graviton_err_vs_106_45}`)
  assert(Math.abs(p4.kerr_microcanonical_rot_shift + 1.5) < 1e-12, `kerr_microcanonical_rot_shift=${p4.kerr_microcanonical_rot_shift}`)
  assert(Math.abs(p4.c_micro_rot_pure_graviton - 77 / 90) < 1e-12, `c_micro_rot_pure_graviton=${p4.c_micro_rot_pure_graviton}`)
  assert(Math.abs(p4.c_local_sm_plus_gr - 37 / 24) < 1e-12, `c_local_sm_plus_gr=${p4.c_local_sm_plus_gr}`)

  recordGate(
    'F10-GR-4',
    'Tier A',
    'Hawking Euclidean conical regularity & Christensen-Duff / Sen 106/45 black-hole log entropy',
    true,
    `beta_H/(GM)=8*pi, W^2-E_4=${p4.weyl_eq_euler_err.toExponential(1)}, int(E_4)/(16pi^2)=4, Lichnerowicz (E^2,Omega^2)=(+3,-6), c_local=(1/90, 7/180, -13/90, 106/45 [err=${p4.c_local_pure_graviton_err_vs_106_45.toExponential(1)}]), micro_rot=77/90, SM+GR=37/24`,
    t0,
  )
}

// =================================================================================================
// GATE F10-GR-5: CODE-PRESERVING HOLOGRAPHIC PAGE CURVE ON {3,4,3,4} (CHALLENGE 4)
// =================================================================================================

function gate5CodePreservingPageCurve(art: RustArtifact): void {
  const t0 = performance.now()
  const p5 = art.part5_code_preserving_page_curve

  // 1. Independent finite-spectrum entropy bound cross-check
  const shannon = (ps: readonly number[]): number =>
    ps.reduce((acc, p) => (p > 0 ? acc - p * Math.log(p) : acc), 0)
  assert(Math.abs(shannon([1, 0, 0])) < 1e-15, 'pure state entropy must be 0')
  assert(Math.abs(shannon([1 / 3, 1 / 3, 1 / 3]) - Math.log(3)) < 1e-15, 'maximally mixed qutrit must have entropy log 3')
  for (const spec of [
    [0.7, 0.2, 0.1],
    [0.5, 0.25, 0.15, 0.1],
  ] as const) {
    const s = shannon(spec)
    assert(s >= 0 && s <= Math.log(spec.length) + 1e-15, `entropy bound violated: ${s}`)
  }

  // 2. Fail-closed audit of Rust Part 5: [[24, 1, 8]]_3 vs bare U contrast
  assert(p5.code_rank === 23, `code_rank=${p5.code_rank}`)
  assert(p5.code_isotropy_violations === 0, `code_isotropy_violations=${p5.code_isotropy_violations}`)
  assert(p5.logical_symp_pairing === 1, `logical_symp_pairing=${p5.logical_symp_pairing}`)
  assert(p5.logical_comm_violations === 0, `logical_comm_violations=${p5.logical_comm_violations}`)
  assert(p5.u_code_stabilizer_violations === 0, `u_code_stabilizer_violations=${p5.u_code_stabilizer_violations}`)
  assert(p5.bare_u_mpair_surviving_stabilizers === 5, `bare_u_mpair_surviving_stabilizers=${p5.bare_u_mpair_surviving_stabilizers}`)
  assert(p5.bare_u_mpair_broken_stabilizers === 18, `bare_u_mpair_broken_stabilizers=${p5.bare_u_mpair_broken_stabilizers}`)
  assert(
    p5.bare_u_mpair_surviving_stabilizers + p5.bare_u_mpair_broken_stabilizers === p5.code_rank,
    'surviving + broken stabilizers must equal 23',
  )

  // 3. Fail-closed audit of unitary Page curve S_rad(t) over t = 0..40
  const minNBh = art.mode === 'full' ? 4 : 3
  assert(p5.n_bh_qutrits >= minNBh, `n_bh_qutrits=${p5.n_bh_qutrits} < required ${minNBh} for mode=${art.mode}`)
  assert(p5.n_total_qutrits === 2 * p5.n_bh_qutrits, `n_total_qutrits=${p5.n_total_qutrits}`)
  assert(p5.hilbert_dim === 3 ** p5.n_total_qutrits, `hilbert_dim=${p5.hilbert_dim}`)
  assert(p5.t_steps === 40, `t_steps=${p5.t_steps}`)
  assert(p5.s_rad_curve.length === p5.t_steps + 1, `s_rad_curve length=${p5.s_rad_curve.length}`)
  assert(p5.t_page >= 15 && p5.t_page <= 25, `t_page=${p5.t_page} outside expected midpoint [15, 25]`)

  const expectedMaxBound = 0.5 * p5.n_bh_qutrits * Math.log(3)
  const expectedPageRef = expectedMaxBound - 0.5
  assert(Math.abs(p5.s_rad_max_bound - expectedMaxBound) < 1e-10, `s_rad_max_bound=${p5.s_rad_max_bound} vs ${expectedMaxBound}`)
  assert(Math.abs(p5.s_rad_page_analytic_ref - expectedPageRef) < 1e-10, `s_rad_page_analytic_ref=${p5.s_rad_page_analytic_ref}`)

  assert(p5.s_rad_t0 < 1e-12, `s_rad_t0=${p5.s_rad_t0}`)
  assert(p5.s_rad_tend < 1e-12, `s_rad_tend=${p5.s_rad_tend}`)
  assert(p5.s_rad_peak > 1.0 && p5.s_rad_peak <= p5.s_rad_max_bound + 1e-12, `s_rad_peak=${p5.s_rad_peak}`)
  assert(Math.abs(p5.s_rad_curve[0]! - p5.s_rad_t0) < 1e-12, 's_rad_curve[0] mismatch')
  assert(Math.abs(p5.s_rad_curve[p5.t_steps]! - p5.s_rad_tend) < 1e-12, 's_rad_curve[t_end] mismatch')
  assert(Math.abs(p5.s_rad_curve[p5.t_page]! - p5.s_rad_peak) < 1e-12, 'peak must match s_rad_curve[t_page]')

  // Verify genuine rise before t_page and unitary decline after t_page
  const sMidRise = p5.s_rad_curve[Math.floor(p5.t_page / 2)]!
  const sMidFall = p5.s_rad_curve[Math.floor((p5.t_page + p5.t_steps) / 2)]!
  assert(sMidRise > 0.4 && p5.s_rad_peak > sMidRise, `Page rise not observed: mid=${sMidRise}, peak=${p5.s_rad_peak}`)
  assert(sMidFall < p5.s_rad_peak && p5.s_rad_tend < sMidFall, `Page turnover decline not observed: mid=${sMidFall}, end=${p5.s_rad_tend}`)
  assert(p5.max_schmidt_purity_err < 1e-12, `max_schmidt_purity_err=${p5.max_schmidt_purity_err}`)
  assert(p5.max_unitarity_norm_drift < 1e-12, `max_unitarity_norm_drift=${p5.max_unitarity_norm_drift}`)

  recordGate(
    'F10-GR-5',
    'Tier A/B/C',
    `Code-preserving holographic Page curve on [[24, 1, 8]]_3 vs bare U (dim=${p5.hilbert_dim})`,
    true,
    `U_code breaks 0/23 stabilizers vs bare U breaks ${p5.bare_u_mpair_broken_stabilizers}/23 (${p5.bare_u_mpair_surviving_stabilizers}/23 surviving); Page curve S(0)=${p5.s_rad_t0.toExponential(1)} -> peak S(${p5.t_page})=${p5.s_rad_peak.toFixed(6)} (ref=${p5.s_rad_page_analytic_ref.toFixed(4)}, bound=${p5.s_rad_max_bound.toFixed(4)}) -> S(40)=${p5.s_rad_tend.toExponential(1)}, Schmidt_err=${p5.max_schmidt_purity_err.toExponential(1)}, norm_drift=${p5.max_unitarity_norm_drift.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE F10-GR-6: LEAN 4.35.0 MODULE STATIC AUDIT & VERIFIER RESOURCE BOUNDS
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const c = src[i]!
    const next = i + 1 < src.length ? src[i + 1]! : ''
    if (blockDepth === 0 && c === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (c === '/' && next === '-') {
      blockDepth++
      i += 2
      continue
    }
    if (blockDepth > 0 && c === '-' && next === '/') {
      blockDepth--
      i += 2
      continue
    }
    if (blockDepth === 0) {
      out += c
    }
    i++
  }
  return out
}

function gate6LeanConsistencyAndResources(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const code = stripLeanComments(raw)

  const requiredTheorems = [
    'thm_f10_gr_d4_regge_diffeo_and_curved_scaling',
    'thm_f10_gr_bahr_dittrich_rg_contraction',
    'thm_f10_gr_one_loop_ward_mass_protection',
    'thm_f10_gr_1pn_gw_and_buchdahl_bounds',
    'thm_f10_gr_hawking_and_sen_106_45_entropy',
    'thm_f10_gr_page_unitarity_and_tier_c_boundary',
  ] as const

  for (const thm of requiredTheorems) {
    const re = new RegExp(`\\btheorem\\s+${thm}\\b`)
    assert(re.test(code), `Missing headline theorem in Frontier10NonlinearGravityGR.lean: ${thm}`)
  }

  const forbiddenPatterns: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /^\s*(?:private\s+|protected\s+)?axiom\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['if_pos', /\bif_pos\b/],
    ['if_neg', /\bif_neg\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
  ]
  for (const [label, re] of forbiddenPatterns) {
    assert(!re.test(code), `Forbidden Lean construct '${label}' found in Frontier10NonlinearGravityGR.lean`)
  }

  assert(/set_option\s+autoImplicit\s+false/.test(code), 'missing set_option autoImplicit false')
  assert(/namespace\s+Vibe\b/.test(code) && /namespace\s+Frontier10\b/.test(code), 'missing Vibe.Frontier10 namespace')
  assert(/end\s+Frontier10\b/.test(code) && /end\s+Vibe\b/.test(code), 'unbalanced Vibe.Frontier10 end')
  assert(/Tier C/.test(raw), 'missing explicit Tier C honesty boundary in Lean header')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `verifier RSS ${rssMb.toFixed(1)} MB exceeded 128 MB`)

  recordGate(
    'F10-GR-6',
    'Tier A/C',
    'Lean Frontier10NonlinearGravityGR.lean hygiene (6 theorems, 0 forbidden tokens) & resource bounds',
    true,
    `6/6 headline theorems present, 0 sorry/axiom/native_decide/open Classical/if_pos/if_neg, wall=${wallMs.toFixed(0)} ms (<5000 ms), RSS=${rssMb.toFixed(1)} MB (<128 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const rustArtifact = loadRustArtifactFailClosed(cliOpts)

gate1BahrDittrichRg(rustArtifact)
gate2OneLoopGraviton(rustArtifact)
gate3PrecisionGr(rustArtifact)
gate4HawkingSenEntropy(rustArtifact)
gate5CodePreservingPageCurve(rustArtifact)
gate6LeanConsistencyAndResources()

const totalMs = performance.now() - START_MS
const rssMb = process.memoryUsage().rss / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${rssMb.toFixed(1)} MB (Phase 10 Track 10C / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

export {}
