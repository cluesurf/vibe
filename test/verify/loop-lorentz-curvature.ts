// =================================================================================================
// ONE-LOOP W(F_4) LORENTZ PROTECTION, COLLINS O_h NEGATIVE CONTROL, {4,3,4} HOROSPHERE FLATNESS
// AND N-STEP REGGE CURVATURE-HIERARCHY VERIFICATION SUITE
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
//   - LLP-G1: Independent TS L = 8 4D D_4* 1-loop fermion-gauge quadrature verifying exact W(F_4)
//             isotropy (< 1e-13) on both full 4,096-point and W(F_4)-closed 2,048-point even grids,
//             pointwise H_4 Hadamard invariance, exact Rust match (< 1e-10), and Rust L in
//             {8, 12, 16, 24} isotropy (< 1e-14).
//   - LLP-G2: Independent TS L = 8 Collins et al. (2004) O_h-foliation negative control across
//             a_t / a_s in {0.8, 0.9, 1.1, 1.25} (exact tree-level speed matching < 1e-14, exact
//             spatial O_h isotropy < 1e-13, nonzero 1-loop |Delta c| > 1e-4 at a_t/a_s = 1.25
//             violating Crab Nebula > 10^{11}x, exact alpha linearity = 2.0), matching Rust
//             (< 1e-10) plus Rust L = 12 convergence audit.
//   - LLP-G3: Independent TS exact BigInt Z[sqrt(2)] verification of O^+(4,1; Z[sqrt(2)]) {4,3,4}
//             horosphere translations T_1, T_2, T_3 (T_i^T eta T_i = eta, T_i v_inf = v_inf,
//             T_i T_i^{-1} = I_5, [T_i, T_j] = 0, zero plaquette holonomy), Coxeter F_0 F_1 /
//             F_4 F_5 / F_8 F_9 commutation, and bulk hyperbolic non-commutation contrast
//             ([B_1, B_2]_{1,2} = 8, F_0 F_2 != F_2 F_0, C_4 Levi-Civita SO(4) angle = 2 pi / 3).
//   - LLP-G4: Independent TS OLS log-log regression on Rust N in {1, 2, 4, 8, 16, 32} Regge
//             subdivision Dirac walk sweep (plaquette angle, single-hop spin defect, and Jacobi
//             |c_eff(N)^2 - 1| all scaling as O(N^{-2}) with slope -2.00 +/- 0.05; N = 1 defect
//             > 0.5; N >= 4e7 clearing < 1e-15) plus independent TS verification of Crab Nebula,
//             Fermi-LAT GRB 090510, and LHAASO 2024 GRB 221009A bounds.
//   - LLP-G5: Static audit of code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean (module,
//             @[expose] public section, 6 exact pure-ASCII thm_llp_* headline theorems, base/Coxeter
//             reuse imports, 0 forbidden tokens, 0 if_pos/if_neg), zero-dep Cargo.toml, zero-PRNG
//             Rust src/main.rs, and open-source/timeless hygiene scan across all owned files.
//   - LLP-G6: Honest Tier-C boundary audit (Euclidean S_{01} vs Minkowski eta_4 non-invariance,
//             bare eta_0 > 1.7, R_H / a < 10/17 < 1, bare N = 1 speed defect > 0.5) plus runtime
//             (< 5000 ms) and accurate macOS peak RSS (maxRSS / 1024 < 256 MB) budgets.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/loop-lorentz-curvature-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/LoopLorentzProtectionAndHierarchy.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/loop-lorentz-curvature-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/loop-lorentz-curvature-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_MB = 256
const METRICS_PREFIX = '__VIBE_METRICS__='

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

const ALPHA_QED = 1 / 137
const M_FERM = 0.35
const R_WILSON = 1.0
const MU_IR = 0.35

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

type OneLoopRow = {
  readonly l: number
  readonly a_t: number
  readonly a_s: number
  readonly alpha: number
  readonly even_subgrid_only: boolean
  readonly n_points: number
  readonly tree_level_speed_mismatch: number
  readonly z_psi_00: number
  readonly z_psi_spatial_mean: number
  readonly z_psi_offdiag_max: number
  readonly z_psi_spatial_aniso: number
  readonly z_psi_time_space_split: number
  readonly c_fermion_1loop: number
  readonly z_gamma_0: number
  readonly z_gamma_s: number
  readonly z_gamma_spatial_aniso: number
  readonly z_gamma_time_space_split: number
  readonly c_gauge_1loop: number
  readonly delta_c_1loop: number
  readonly abs_delta_c_1loop: number
  readonly kappa_asym_eff: number
  readonly crab_violation_ratio: number
}

type ReggeRow = {
  readonly n_steps: number
  readonly kappa_n: number
  readonly plaquette_unitary_err: number
  readonly plaquette_holonomy_angle_rad: number
  readonly plaquette_trace_defect: number
  readonly plaquette_frob_from_id: number
  readonly single_hop_spin_defect: number
  readonly single_hop_analytic_bound: number
  readonly dirac_eigenpair_err: number
  readonly c_eff_sq: number
  readonly abs_c_eff_sq_minus_1: number
  readonly c_eff_sq_analytic_bound: number
}

type RustArtifact = {
  readonly engine: string
  readonly mode: string
  readonly deterministic: boolean
  readonly runtime_ms: number
  readonly part1_one_loop_lorentz_protection: {
    readonly alpha_qed: number
    readonly m_ferm: number
    readonly r_wilson: number
    readonly mu_ir: number
    readonly wf4_hadamard_l8_max_err: number
    readonly alpha_linearity_ratio: number
    readonly alpha_linearity_err: number
    readonly wf4_even_d4_l8: OneLoopRow
    readonly wf4_isotropic_sweep: readonly OneLoopRow[]
    readonly collins_oh_l8_sweep: readonly OneLoopRow[]
    readonly collins_oh_l12_sweep: readonly OneLoopRow[]
  }
  readonly part2_horosphere_and_regge_hierarchy: {
    readonly horosphere_minkowski_zsqrt2: {
      readonly max_lorentz_err: number
      readonly max_cusp_fix_err: number
      readonly max_inv_err: number
      readonly max_comm_err: number
      readonly max_plaquette_holonomy_err: number
      readonly horo_holonomy_angle_rad: number
      readonly horo_step_cosh_vals: readonly number[]
      readonly horo_orbit_125_max_err: number
    }
    readonly horosphere_coxeter_zsqrt2: {
      readonly max_lorentz_err: number
      readonly max_cusp_fix_err: number
      readonly max_comm_err: number
    }
    readonly bulk_hyperbolic_contrast: {
      readonly bulk_lorentz_err: number
      readonly bulk_cosh_eta0: number
      readonly bulk_comm_entry_12: number
      readonly bulk_plaquette_frob_from_id: number
      readonly bulk_c4_so4_angle_rad: number
    }
    readonly bare_eta0: number
    readonly slope_plaquette_angle_vs_n: number
    readonly slope_single_hop_defect_vs_n: number
    readonly slope_c_eff_sq_defect_vs_n: number
    readonly n_required_for_1e_15: number
    readonly regge_subdivision_sweep: readonly ReggeRow[]
  }
  readonly part3_astrophysical_bounds: {
    readonly e_planck_gev: number
    readonly crab_nebula: {
      readonly e_electron_gev: number
      readonly limit_abs_dc: number
      readonly wf4_model_dc: number
      readonly wf4_margin_factor: number
      readonly collins_lattice_dc: number
      readonly collins_lattice_violation_factor: number
      readonly collins_bare_beat_dc: number
      readonly collins_bare_beat_violation_factor: number
    }
    readonly fermi_lat_grb090510: {
      readonly e_gev: number
      readonly z: number
      readonly kappa2_s: number
      readonly limit_dt_s: number
      readonly wf4_dt2_s: number
      readonly wf4_margin_factor: number
      readonly collins_dt0_s: number
    }
    readonly lhaaso_grb221009a: {
      readonly e_gev: number
      readonly z: number
      readonly kappa2_s: number
      readonly kappa4_s: number
      readonly limit_eqg2_gev: number
      readonly wf4_eqg2_ratio: number
      readonly wf4_dt2_s: number
      readonly wf4_dt4_aniso_s: number
      readonly collins_dt0_s: number
    }
  }
  readonly tier_c_boundary: {
    readonly bare_eta0: number
    readonly bare_curvature_radius_over_a: number
    readonly bare_n1_c_eff_sq_defect: number
    readonly all_loop_lorentzian_open: boolean
    readonly bare_n1_bulk_curvature_open: boolean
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
  assert(
    parsed.engine === 'loop-lorentz-curvature-rust',
    `unexpected engine: ${parsed.engine}`,
  )
  assert(parsed.deterministic === true, 'Rust artifact must declare deterministic=true')
  if (!opts.allowSmoke) {
    assert(parsed.mode === 'full', `expected mode=full (got ${parsed.mode})`)
  }
  return { data: parsed, raw }
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT 4D D_4* 1-LOOP QUADRATURE
// =================================================================================================

type TsOneLoopOut = {
  readonly nPoints: number
  readonly treeErr: number
  readonly zPsi00: number
  readonly zPsiSpatialMean: number
  readonly zPsiOffdiagMax: number
  readonly zPsiSpatialAniso: number
  readonly zPsiSplit: number
  readonly zGamma0: number
  readonly zGammaS: number
  readonly zGammaSpatialAniso: number
  readonly zGammaSplit: number
  readonly deltaC: number
}

function evalD4OneLoopTs(
  l: number,
  aT: number,
  alpha: number,
  evenSubgridOnly: boolean,
): TsOneLoopOut {
  const aS = 1.0
  const a: readonly [number, number, number, number] = [aT, aS, aS, aS]
  const eSq = 4 * Math.PI * alpha
  const w0s = 1 / (3 * aT * aT)
  const wSs = 0.5 * (1 / (aS * aS) - w0s)
  assert(w0s > 0 && wSs > 0, 'TS link weights must be strictly positive')

  const wRoot: number[] = POS_D4_ROOTS.map((r) => (r[0] !== 0 ? w0s : wSs))

  let treeErr = 0
  for (let mu = 0; mu < 4; mu++) {
    const aMu = a[mu]!
    for (let nu = 0; nu < 4; nu++) {
      const aNu = a[nu]!
      let s = 0
      for (const r of POS_D4_ROOTS) {
        s += r[mu]! * r[nu]!
      }
      const dp = (aNu / (6 * aMu)) * s
      treeErr = Math.max(treeErr, Math.abs(dp - (mu === nu ? 1 : 0)))
    }
    let kg2 = 0
    for (let idx = 0; idx < 12; idx++) {
      const rMu = POS_D4_ROOTS[idx]![mu]!
      kg2 += wRoot[idx]! * aMu * aMu * rMu * rMu
    }
    treeErr = Math.max(treeErr, Math.abs(0.5 * kg2 - 1))
  }

  const angles = Array.from({ length: l }, (_, n) => (2 * Math.PI * n) / l)
  const inv6a: readonly [number, number, number, number] = [
    1 / (6 * a[0]),
    1 / (6 * a[1]),
    1 / (6 * a[2]),
    1 / (6 * a[3]),
  ]

  const zPsiAcc = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  const pi2Acc = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  let nPoints = 0

  for (let n0 = 0; n0 < l; n0++) {
    const t0 = angles[n0]!
    for (let n1 = 0; n1 < l; n1++) {
      const t1 = angles[n1]!
      for (let n2 = 0; n2 < l; n2++) {
        const t2 = angles[n2]!
        for (let n3 = 0; n3 < l; n3++) {
          if (evenSubgridOnly && ((n0 + n1 + n2 + n3) & 1) !== 0) {
            continue
          }
          nPoints++
          const t3 = angles[n3]!
          const dots = [
            t0 + t1,
            t0 - t1,
            t0 + t2,
            t0 - t2,
            t0 + t3,
            t0 - t3,
            t1 + t2,
            t1 - t2,
            t1 + t3,
            t1 - t3,
            t2 + t3,
            t2 - t3,
          ]

          let kg = 0
          const pVec = [0, 0, 0, 0]
          const dm = [0, 0, 0, 0]
          const d2m = [0, 0, 0, 0]
          const dp = [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ]
          const d2p = [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ]

          for (let idx = 0; idx < 12; idx++) {
            const dot = dots[idx]!
            const sv = Math.sin(dot)
            const cv = Math.cos(dot)
            const wr = wRoot[idx]!
            kg += wr * (1 - cv)
            const r = POS_D4_ROOTS[idx]!
            for (let mu = 0; mu < 4; mu++) {
              const rmu = r[mu]!
              if (rmu === 0) continue
              pVec[mu]! += rmu * sv
              dm[mu]! += wr * rmu * sv
              d2m[mu]! += wr * cv
              const dpRow = dp[mu]!
              const d2pRow = d2p[mu]!
              for (let nu = 0; nu < 4; nu++) {
                const rnu = r[nu]!
                if (rnu === 0) continue
                dpRow[nu]! += rmu * rnu * cv
                d2pRow[nu]! -= rmu * sv
              }
            }
          }

          for (let mu = 0; mu < 4; mu++) {
            const aMu = a[mu]!
            const i6 = inv6a[mu]!
            pVec[mu]! *= i6
            dm[mu]! *= 0.5 * R_WILSON * aMu
            d2m[mu]! *= 0.5 * R_WILSON * aMu * aMu
            const dpRow = dp[mu]!
            const d2pRow = d2p[mu]!
            for (let nu = 0; nu < 4; nu++) {
              const aNu = a[nu]!
              dpRow[nu]! *= aNu * i6
              d2pRow[nu]! *= aNu * aNu * i6
            }
          }

          const invDg = 1 / (kg + MU_IR * MU_IR)
          const mVal = M_FERM + 0.5 * R_WILSON * kg
          const dF =
            mVal * mVal +
            pVec[0]! * pVec[0]! +
            pVec[1]! * pVec[1]! +
            pVec[2]! * pVec[2]! +
            pVec[3]! * pVec[3]!
          const invDf = 1 / dF
          const gVec = [pVec[0]! * invDf, pVec[1]! * invDf, pVec[2]! * invDf, pVec[3]! * invDf]
          const hVal = mVal * invDf

          const ddf = [0, 0, 0, 0]
          const d2df = [0, 0, 0, 0]
          for (let nu = 0; nu < 4; nu++) {
            let s1 = mVal * dm[nu]!
            let s2 = dm[nu]! * dm[nu]! + mVal * d2m[nu]!
            for (let lam = 0; lam < 4; lam++) {
              const dpl = dp[lam]![nu]!
              s1 += pVec[lam]! * dpl
              s2 += dpl * dpl + pVec[lam]! * d2p[lam]![nu]!
            }
            ddf[nu] = 2 * s1
            d2df[nu] = 2 * s2
          }

          for (let nu = 0; nu < 4; nu++) {
            const ddfNu = ddf[nu]!
            const d2dfNu = d2df[nu]!
            const dhNu = (dm[nu]! - hVal * ddfNu) * invDf
            const d2hNu = (d2m[nu]! - 2 * dhNu * ddfNu - hVal * d2dfNu) * invDf
            const hTerm = hVal * d2hNu - dhNu * dhNu

            const gTerms = [0, 0, 0, 0]
            let sumG = 0
            for (let mu = 0; mu < 4; mu++) {
              const gMu = gVec[mu]!
              const dgm = (dp[mu]![nu]! - gMu * ddfNu) * invDf
              const d2gm = (d2p[mu]![nu]! - 2 * dgm * ddfNu - gMu * d2dfNu) * invDf
              zPsiAcc[mu]![nu]! += invDg * dgm
              const gt = gMu * d2gm - dgm * dgm
              gTerms[mu] = gt
              sumG += gt
            }
            for (let alphaPol = 0; alphaPol < 4; alphaPol++) {
              pi2Acc[alphaPol]![nu]! += -2 * gTerms[alphaPol]! + sumG + hTerm
            }
          }
        }
      }
    }
  }

  const dvol = 1 / (aT * aS * aS * aS * nPoints)
  const zPsi = zPsiAcc.map((row) => row.map((v) => 2 * eSq * dvol * v))
  const pi2 = pi2Acc.map((row) => row.map((v) => -eSq * dvol * v))

  const zPsi00 = zPsi[0]![0]!
  const zPsiSpatialMean = (zPsi[1]![1]! + zPsi[2]![2]! + zPsi[3]![3]!) / 3
  let zPsiOffdiagMax = 0
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      if (mu !== nu) {
        zPsiOffdiagMax = Math.max(zPsiOffdiagMax, Math.abs(zPsi[mu]![nu]!))
      }
    }
  }
  const zPsiSpatialAniso = Math.max(
    Math.abs(zPsi[1]![1]! - zPsi[2]![2]!),
    Math.abs(zPsi[2]![2]! - zPsi[3]![3]!),
    Math.abs(zPsi[1]![1]! - zPsi[3]![3]!),
  )
  const zPsiSplit = zPsiSpatialMean - zPsi00

  const zGamma0 = (pi2[1]![0]! + pi2[2]![0]! + pi2[3]![0]!) / 3
  const spPairs = [pi2[1]![2]!, pi2[1]![3]!, pi2[2]![1]!, pi2[2]![3]!, pi2[3]![1]!, pi2[3]![2]!]
  const zGammaS = spPairs.reduce((acc, v) => acc + v, 0) / 6
  let zGammaSpatialAniso = 0
  for (const v of spPairs) {
    zGammaSpatialAniso = Math.max(zGammaSpatialAniso, Math.abs(v - zGammaS))
  }
  for (const v of [pi2[1]![0]!, pi2[2]![0]!, pi2[3]![0]!]) {
    zGammaSpatialAniso = Math.max(zGammaSpatialAniso, Math.abs(v - zGamma0))
  }
  const zGammaSplit = zGammaS - zGamma0
  const deltaC = 0.5 * (zPsiSplit - zGammaSplit)

  return {
    nPoints,
    treeErr,
    zPsi00,
    zPsiSpatialMean,
    zPsiOffdiagMax,
    zPsiSpatialAniso,
    zPsiSplit,
    zGamma0,
    zGammaS,
    zGammaSpatialAniso,
    zGammaSplit,
    deltaC,
  }
}

function checkHadamardInvarianceTs(l: number): number {
  let maxErr = 0
  const evalDenoms = (t: readonly [number, number, number, number]): readonly [number, number] => {
    let kg = 0
    const p = [0, 0, 0, 0]
    for (const r of POS_D4_ROOTS) {
      const dot = r[0] * t[0] + r[1] * t[1] + r[2] * t[2] + r[3] * t[3]
      const sv = Math.sin(dot)
      const cv = Math.cos(dot)
      kg += (1 / 3) * (1 - cv)
      for (let mu = 0; mu < 4; mu++) {
        p[mu]! += (r[mu]! * sv) / 6
      }
    }
    const m = M_FERM + 0.5 * R_WILSON * kg
    const df = m * m + p[0]! * p[0]! + p[1]! * p[1]! + p[2]! * p[2]! + p[3]! * p[3]!
    const dg = kg + MU_IR * MU_IR
    return [df, dg]
  }
  const scale = (2 * Math.PI) / l
  for (let n0 = 0; n0 < l; n0++) {
    for (let n1 = 0; n1 < l; n1++) {
      for (let n2 = 0; n2 < l; n2++) {
        for (let n3 = 0; n3 < l; n3++) {
          if (((n0 + n1 + n2 + n3) & 1) !== 0) continue
          const t: readonly [number, number, number, number] = [
            n0 * scale,
            n1 * scale,
            n2 * scale,
            n3 * scale,
          ]
          const ht: readonly [number, number, number, number] = [
            0.5 * (t[0] + t[1] + t[2] + t[3]),
            0.5 * (t[0] - t[1] + t[2] - t[3]),
            0.5 * (t[0] + t[1] - t[2] - t[3]),
            0.5 * (t[0] - t[1] - t[2] + t[3]),
          ]
          const [df1, dg1] = evalDenoms(t)
          const [df2, dg2] = evalDenoms(ht)
          maxErr = Math.max(maxErr, Math.abs(df1 - df2), Math.abs(dg1 - dg2))
        }
      }
    }
  }
  return maxErr
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT EXACT BigInt Z[sqrt(2)] 5x5 ALGEBRA
// =================================================================================================

type Z2 = readonly [bigint, bigint]
type Vec5Z2 = readonly [Z2, Z2, Z2, Z2, Z2]
type Mat5Z2 = readonly (readonly Z2[])[]

const Z2_ZERO: Z2 = [0n, 0n]
const Z2_ONE: Z2 = [1n, 0n]

function z2Of(k: bigint): Z2 {
  return [k, 0n]
}

function z2Add(x: Z2, y: Z2): Z2 {
  return [x[0] + y[0], x[1] + y[1]]
}

function z2Sub(x: Z2, y: Z2): Z2 {
  return [x[0] - y[0], x[1] - y[1]]
}

function z2Mul(x: Z2, y: Z2): Z2 {
  return [x[0] * y[0] + 2n * x[1] * y[1], x[0] * y[1] + x[1] * y[0]]
}

function z2Eq(x: Z2, y: Z2): boolean {
  return x[0] === y[0] && x[1] === y[1]
}

function mat5Z2Id(): Mat5Z2 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? Z2_ONE : Z2_ZERO)),
  )
}

function mat5Z2Transpose(a: Mat5Z2): Mat5Z2 {
  return Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => a[j]![i]!))
}

function mat5Z2Mul(a: Mat5Z2, b: Mat5Z2): Mat5Z2 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      let acc = Z2_ZERO
      for (let k = 0; k < 5; k++) {
        acc = z2Add(acc, z2Mul(a[i]![k]!, b[k]![j]!))
      }
      return acc
    }),
  )
}

function mat5Z2Vec(a: Mat5Z2, v: Vec5Z2): Vec5Z2 {
  const out: Z2[] = []
  for (let i = 0; i < 5; i++) {
    let acc = Z2_ZERO
    for (let k = 0; k < 5; k++) {
      acc = z2Add(acc, z2Mul(a[i]![k]!, v[k]!))
    }
    out.push(acc)
  }
  return [out[0]!, out[1]!, out[2]!, out[3]!, out[4]!]
}

function vec5Z2Dot(u: Vec5Z2, v: Vec5Z2): Z2 {
  let acc = Z2_ZERO
  for (let i = 0; i < 5; i++) {
    acc = z2Add(acc, z2Mul(u[i]!, v[i]!))
  }
  return acc
}

function mat5Z2Eq(a: Mat5Z2, b: Mat5Z2): boolean {
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (!z2Eq(a[i]![j]!, b[i]![j]!)) return false
    }
  }
  return true
}

function vec5Z2Eq(u: Vec5Z2, v: Vec5Z2): boolean {
  for (let i = 0; i < 5; i++) {
    if (!z2Eq(u[i]!, v[i]!)) return false
  }
  return true
}

function buildEta5Z2(): Mat5Z2 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? (i === 0 ? z2Of(-1n) : Z2_ONE) : Z2_ZERO)),
  )
}

function buildHoroTZ2(axis: number, sign: bigint): Mat5Z2 {
  const k = axis + 1
  const s = 2n * sign
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      if (i === 0 && j === 0) return z2Of(3n)
      if (i === 0 && j === k) return z2Of(s)
      if (i === 0 && j === 4) return z2Of(-2n)
      if (i === k && j === 0) return z2Of(s)
      if (i === k && j === k) return z2Of(1n)
      if (i === k && j === 4) return z2Of(-s)
      if (i === 4 && j === 0) return z2Of(2n)
      if (i === 4 && j === k) return z2Of(s)
      if (i === 4 && j === 4) return z2Of(-1n)
      return i === j ? Z2_ONE : Z2_ZERO
    }),
  )
}

function buildBulkBoostZ2(axis: number, sign: bigint): Mat5Z2 {
  const k = axis + 1
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      if (i === 0 && j === 0) return z2Of(3n)
      if (i === 0 && j === k) return [0n, 2n * sign]
      if (i === k && j === 0) return [0n, 2n * sign]
      if (i === k && j === k) return z2Of(3n)
      return i === j ? Z2_ONE : Z2_ZERO
    }),
  )
}

function buildCoxeterTwiceGramZ2(): Mat5Z2 {
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => {
      if (i === j) return z2Of(2n)
      if ((i === 0 && j === 1) || (i === 1 && j === 0)) return z2Of(-1n)
      if ((i === 1 && j === 2) || (i === 2 && j === 1)) return [0n, -1n]
      if ((i === 2 && j === 3) || (i === 3 && j === 2)) return z2Of(-1n)
      if ((i === 3 && j === 4) || (i === 4 && j === 3)) return [0n, -1n]
      return Z2_ZERO
    }),
  )
}

function coxeterReflZ2(g2: Mat5Z2, n: Vec5Z2): Mat5Z2 {
  const gn = mat5Z2Vec(g2, n)
  const id = mat5Z2Id()
  return Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => z2Sub(id[i]![j]!, z2Mul(n[i]!, gn[j]!))),
  )
}

function olsLogLogSlopeTs(xs: readonly number[], ys: readonly number[]): number {
  assert(xs.length === ys.length && xs.length >= 2, 'OLS requires >= 2 points')
  const n = xs.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i++) {
    const lx = Math.log(xs[i]!)
    const ly = Math.log(ys[i]!)
    sx += lx
    sy += ly
    sxx += lx * lx
    sxy += lx * ly
  }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

// =================================================================================================
// GATE LLP-G1: INDEPENDENT TS L=8 W(F_4) 1-LOOP ISOTROPY & RUST CROSS-CHECK
// =================================================================================================

function gate1Wf4OneLoopIsotropy(art: RustArtifact, allowSmoke: boolean): void {
  const t0 = performance.now()
  const p1 = art.part1_one_loop_lorentz_protection

  const tsIso8 = evalD4OneLoopTs(8, 1.0, ALPHA_QED, false)
  const tsEven8 = evalD4OneLoopTs(8, 1.0, ALPHA_QED, true)
  const tsHad8 = checkHadamardInvarianceTs(8)

  assert(tsIso8.nPoints === 4096, `expected 4096 points at L=8, got ${tsIso8.nPoints}`)
  assert(tsEven8.nPoints === 2048, `expected 2048 even D4 points at L=8, got ${tsEven8.nPoints}`)
  assert(tsIso8.treeErr < 1e-14, `TS tree speed mismatch too large: ${tsIso8.treeErr}`)
  assert(tsIso8.zPsiOffdiagMax < 1e-13, `TS W(F4) offdiag too large: ${tsIso8.zPsiOffdiagMax}`)
  assert(tsIso8.zPsiSpatialAniso < 1e-13, `TS W(F4) spatial aniso too large: ${tsIso8.zPsiSpatialAniso}`)
  assert(Math.abs(tsIso8.zPsiSplit) < 1e-13, `TS W(F4) Z_psi split too large: ${tsIso8.zPsiSplit}`)
  assert(Math.abs(tsIso8.zGammaSplit) < 1e-13, `TS W(F4) Z_gamma split too large: ${tsIso8.zGammaSplit}`)
  assert(Math.abs(tsIso8.deltaC) < 1e-13, `TS W(F4) |deltaC| too large: ${Math.abs(tsIso8.deltaC)}`)
  assert(Math.abs(tsEven8.deltaC) < 1e-13, `TS even-D4 W(F4) |deltaC| too large: ${Math.abs(tsEven8.deltaC)}`)
  assert(tsHad8 < 1e-13, `TS H_4 Hadamard invariance error too large: ${tsHad8}`)

  // Cross-check Rust L = 8 full & even grids against independent TS (< 1e-10)
  const rustIso8 = p1.wf4_isotropic_sweep.find((r) => r.l === 8)
  assert(rustIso8 !== undefined, 'Rust artifact missing L=8 W(F4) row')
  assert(
    Math.abs(rustIso8.z_psi_00 - tsIso8.zPsi00) < 1e-10,
    `Rust/TS L=8 z_psi_00 mismatch: ${rustIso8.z_psi_00} vs ${tsIso8.zPsi00}`,
  )
  assert(
    Math.abs(rustIso8.z_gamma_0 - tsIso8.zGamma0) < 1e-10,
    `Rust/TS L=8 z_gamma_0 mismatch: ${rustIso8.z_gamma_0} vs ${tsIso8.zGamma0}`,
  )
  assert(
    Math.abs(rustIso8.delta_c_1loop - tsIso8.deltaC) < 1e-10,
    `Rust/TS L=8 delta_c mismatch: ${rustIso8.delta_c_1loop} vs ${tsIso8.deltaC}`,
  )
  assert(
    Math.abs(p1.wf4_even_d4_l8.z_psi_00 - tsEven8.zPsi00) < 1e-10,
    `Rust/TS even-D4 L=8 z_psi_00 mismatch`,
  )
  assert(
    Math.abs(p1.wf4_even_d4_l8.delta_c_1loop - tsEven8.deltaC) < 1e-10,
    `Rust/TS even-D4 L=8 delta_c mismatch`,
  )
  assert(p1.wf4_hadamard_l8_max_err < 1e-13, `Rust H_4 error too large: ${p1.wf4_hadamard_l8_max_err}`)

  const expectedLs = allowSmoke ? [8, 12] : [8, 12, 16, 24]
  assert(
    p1.wf4_isotropic_sweep.length === expectedLs.length,
    `expected ${expectedLs.length} W(F4) lattice sizes, got ${p1.wf4_isotropic_sweep.length}`,
  )
  let maxRustDc = 0
  for (let i = 0; i < expectedLs.length; i++) {
    const row = p1.wf4_isotropic_sweep[i]!
    assert(row.l === expectedLs[i], `expected L=${expectedLs[i]}, got ${row.l}`)
    assert(row.n_points === row.l ** 4, `unexpected point count ${row.n_points}`)
    assert(row.tree_level_speed_mismatch < 1e-14, `Rust tree mismatch at L=${row.l}`)
    assert(row.z_psi_offdiag_max < 1e-14, `Rust offdiag at L=${row.l}: ${row.z_psi_offdiag_max}`)
    assert(Math.abs(row.z_psi_time_space_split) < 1e-14, `Rust Z_psi split at L=${row.l}`)
    assert(Math.abs(row.z_gamma_time_space_split) < 1e-14, `Rust Z_gamma split at L=${row.l}`)
    assert(row.abs_delta_c_1loop < 1e-14, `Rust |deltaC| at L=${row.l}: ${row.abs_delta_c_1loop}`)
    maxRustDc = Math.max(maxRustDc, row.abs_delta_c_1loop)
  }

  recordGate(
    'LLP-G1',
    'Tier A/B',
    'Independent TS L=8 4D D_4* 1-Loop W(F_4) Isotropy, H_4 Invariance & Rust L=8..24 Audit',
    true,
    `TS L=8 |dc|=${Math.abs(tsIso8.deltaC).toExponential(2)}, even-D4 |dc|=${Math.abs(tsEven8.deltaC).toExponential(2)}, H_4 err=${tsHad8.toExponential(2)}, Rust max |dc| across L={${expectedLs.join(',')}}=${maxRustDc.toExponential(2)} (<1e-14), Rust/TS match <1e-10`,
    t0,
  )
}

// =================================================================================================
// GATE LLP-G2: INDEPENDENT TS COLLINS O_h-FOLIATION NEGATIVE CONTROL & ALPHA SCALING
// =================================================================================================

function gate2CollinsOhNegativeControl(art: RustArtifact, allowSmoke: boolean): void {
  const t0 = performance.now()
  const p1 = art.part1_one_loop_lorentz_protection
  const ratios = [0.8, 0.9, 1.1, 1.25] as const

  assert(
    p1.collins_oh_l8_sweep.length === ratios.length,
    `expected ${ratios.length} L=8 Collins rows`,
  )

  let maxTsRustDiff = 0
  let dcAt125Ts = 0
  for (let i = 0; i < ratios.length; i++) {
    const ratio = ratios[i]!
    const rustRow = p1.collins_oh_l8_sweep[i]!
    assert(Math.abs(rustRow.a_t - ratio) < 1e-12, `ratio mismatch at index ${i}`)

    const tsRow = evalD4OneLoopTs(8, ratio, ALPHA_QED, false)
    // Tree-level speeds MUST match identically even under O_h breaking
    assert(tsRow.treeErr < 1e-14, `TS Collins tree speed mismatch at a_t=${ratio}: ${tsRow.treeErr}`)
    assert(rustRow.tree_level_speed_mismatch < 1e-14, `Rust Collins tree mismatch at a_t=${ratio}`)
    // Spatial O_h isotropy MUST stay exact
    assert(tsRow.zPsiOffdiagMax < 1e-13, `TS Collins offdiag at a_t=${ratio}`)
    assert(tsRow.zPsiSpatialAniso < 1e-13, `TS Collins spatial Z_psi aniso at a_t=${ratio}`)
    assert(tsRow.zGammaSpatialAniso < 1e-13, `TS Collins spatial Z_gamma aniso at a_t=${ratio}`)
    // Sign flip across a_t = 1
    if (ratio < 1) {
      assert(tsRow.deltaC < -1e-5, `expected negative deltaC at a_t=${ratio}, got ${tsRow.deltaC}`)
    } else {
      assert(tsRow.deltaC > 1e-5, `expected positive deltaC at a_t=${ratio}, got ${tsRow.deltaC}`)
    }
    const diffPsi = Math.abs(rustRow.z_psi_00 - tsRow.zPsi00)
    const diffGam = Math.abs(rustRow.z_gamma_0 - tsRow.zGamma0)
    const diffDc = Math.abs(rustRow.delta_c_1loop - tsRow.deltaC)
    maxTsRustDiff = Math.max(maxTsRustDiff, diffPsi, diffGam, diffDc)
    assert(diffPsi < 1e-10 && diffGam < 1e-10 && diffDc < 1e-10, `Rust/TS Collins mismatch at a_t=${ratio}`)
    if (ratio === 1.25) {
      dcAt125Ts = Math.abs(tsRow.deltaC)
    }
  }

  // Must strictly exceed 1e-4 (> 10^{11}x Crab Nebula limit) at a_t / a_s = 1.25
  assert(dcAt125Ts > 1e-4, `TS Collins |deltaC| at a_t=1.25 must exceed 1e-4, got ${dcAt125Ts}`)

  // Independent TS linear scaling in alpha
  const tsDoubleAlpha = evalD4OneLoopTs(8, 1.25, 2 * ALPHA_QED, false)
  const tsAlphaRatio = Math.abs(tsDoubleAlpha.deltaC) / dcAt125Ts
  assert(Math.abs(tsAlphaRatio - 2.0) < 1e-12, `TS alpha linearity failed: ${tsAlphaRatio}`)
  assert(p1.alpha_linearity_err < 1e-12, `Rust alpha linearity failed: ${p1.alpha_linearity_err}`)

  let dcL12Str = 'smoke'
  if (!allowSmoke) {
    assert(p1.collins_oh_l12_sweep.length === ratios.length, 'full mode requires L=12 Collins sweep')
    const r12 = p1.collins_oh_l12_sweep[ratios.length - 1]!
    assert(r12.l === 12 && Math.abs(r12.a_t - 1.25) < 1e-12, 'expected L=12 a_t=1.25 row')
    assert(r12.abs_delta_c_1loop > 1e-4, `Rust L=12 Collins |dc| must exceed 1e-4: ${r12.abs_delta_c_1loop}`)
    assert(r12.crab_violation_ratio > 1e11, `Rust L=12 Crab violation must exceed 1e11x`)
    dcL12Str = `${r12.abs_delta_c_1loop.toExponential(3)} (${r12.crab_violation_ratio.toExponential(2)}x Crab)`
  }

  recordGate(
    'LLP-G2',
    'Tier A/B',
    'Independent TS Collins O_h-Foliation Negative Control, alpha-Linearity & Crab Violation',
    true,
    `TS L=8 Collins(1.25) |dc|=${dcAt125Ts.toExponential(3)} (>1e-4, ${(dcAt125Ts / 1e-15).toExponential(2)}x Crab), alpha ratio=${tsAlphaRatio.toFixed(12)}, Rust L=12=${dcL12Str}, max TS/Rust diff=${maxTsRustDiff.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE LLP-G3: INDEPENDENT TS BigInt Z[sqrt(2)] O^+(4,1) HOROSPHERE FLATNESS VS BULK CONTRAST
// =================================================================================================

function gate3BigIntHorosphereFlatness(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_horosphere_and_regge_hierarchy

  const eta = buildEta5Z2()
  const id = mat5Z2Id()
  const vInf: Vec5Z2 = [Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE]
  const c0: Vec5Z2 = [Z2_ONE, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO]

  // Lightlike cusp v_inf^T eta v_inf = 0
  assert(z2Eq(vec5Z2Dot(vInf, mat5Z2Vec(eta, vInf)), Z2_ZERO), 'v_inf must be null')

  const tMats = [buildHoroTZ2(0, 1n), buildHoroTZ2(1, 1n), buildHoroTZ2(2, 1n)]
  const tInvs = [buildHoroTZ2(0, -1n), buildHoroTZ2(1, -1n), buildHoroTZ2(2, -1n)]
  const etaC0 = mat5Z2Vec(eta, c0)

  for (let i = 0; i < 3; i++) {
    const ti = tMats[i]!
    const tiInv = tInvs[i]!
    const lhs = mat5Z2Mul(mat5Z2Transpose(ti), mat5Z2Mul(eta, ti))
    assert(mat5Z2Eq(lhs, eta), `T_${i + 1} failed Minkowski preservation`)
    assert(vec5Z2Eq(mat5Z2Vec(ti, vInf), vInf), `T_${i + 1} failed to fix v_inf`)
    assert(mat5Z2Eq(mat5Z2Mul(ti, tiInv), id), `T_${i + 1} * T_${i + 1}^{-1} != I`)
    assert(mat5Z2Eq(mat5Z2Mul(tiInv, ti), id), `T_${i + 1}^{-1} * T_${i + 1} != I`)
    const stepDot = vec5Z2Dot(mat5Z2Vec(ti, c0), etaC0)
    assert(z2Eq(stepDot, z2Of(-3n)), `T_${i + 1} c_0 pairing != -3`)

    for (let j = 0; j < 3; j++) {
      const tj = tMats[j]!
      const tjInv = tInvs[j]!
      const tij = mat5Z2Mul(ti, tj)
      const tji = mat5Z2Mul(tj, ti)
      assert(mat5Z2Eq(tij, tji), `[T_${i + 1}, T_${j + 1}] != 0`)
      const hol = mat5Z2Mul(mat5Z2Mul(tij, tiInv), tjInv)
      assert(mat5Z2Eq(hol, id), `horosphere plaquette holonomy (${i + 1},${j + 1}) != I`)
    }
  }

  // Exact Coxeter twiceGram horosphere translations F_0 F_1, F_4 F_5, F_8 F_9
  const g2 = buildCoxeterTwiceGramZ2()
  const vCusp: Vec5Z2 = [Z2_ZERO, Z2_ONE, [0n, 1n], [0n, 1n], Z2_ONE]
  const n0: Vec5Z2 = [Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ZERO, Z2_ONE]
  const n1: Vec5Z2 = [Z2_ZERO, z2Of(2n), [0n, 2n], [0n, 2n], Z2_ONE]
  const n2: Vec5Z2 = [z2Of(4n), z2Of(6n), [0n, 4n], [0n, 2n], Z2_ONE]
  const n4: Vec5Z2 = [Z2_ZERO, Z2_ZERO, Z2_ZERO, [0n, 1n], Z2_ONE]
  const n5: Vec5Z2 = [Z2_ZERO, z2Of(2n), [0n, 2n], [0n, 1n], Z2_ONE]
  const n8: Vec5Z2 = [Z2_ZERO, Z2_ZERO, [0n, 1n], [0n, 1n], Z2_ONE]
  const n9: Vec5Z2 = [Z2_ZERO, z2Of(2n), [0n, 1n], [0n, 1n], Z2_ONE]

  const f0 = coxeterReflZ2(g2, n0)
  const f1 = coxeterReflZ2(g2, n1)
  const f2 = coxeterReflZ2(g2, n2)
  const f4 = coxeterReflZ2(g2, n4)
  const f5 = coxeterReflZ2(g2, n5)
  const f8 = coxeterReflZ2(g2, n8)
  const f9 = coxeterReflZ2(g2, n9)
  const coxT = [mat5Z2Mul(f0, f1), mat5Z2Mul(f4, f5), mat5Z2Mul(f8, f9)]
  for (let i = 0; i < 3; i++) {
    const ci = coxT[i]!
    assert(
      mat5Z2Eq(mat5Z2Mul(mat5Z2Transpose(ci), mat5Z2Mul(g2, ci)), g2),
      `Coxeter horo T_${i} failed twiceGram preservation`,
    )
    assert(vec5Z2Eq(mat5Z2Vec(ci, vCusp), vCusp), `Coxeter horo T_${i} failed to fix v_cusp`)
    for (let j = i + 1; j < 3; j++) {
      assert(
        mat5Z2Eq(mat5Z2Mul(ci, coxT[j]!), mat5Z2Mul(coxT[j]!, ci)),
        `Coxeter horo [T_${i}, T_${j}] != 0`,
      )
    }
  }
  // Bulk non-commuting Coxeter reflections F_0 F_2 != F_2 F_0
  const f02 = mat5Z2Mul(f0, f2)
  const f20 = mat5Z2Mul(f2, f0)
  assert(!mat5Z2Eq(f02, f20), 'bulk F_0 and F_2 must not commute')
  assert(z2Eq(f02[0]![4]!, z2Of(8n)) && z2Eq(f20[0]![4]!, z2Of(-8n)), 'F_0 F_2 (0,4) witness != 8 vs -8')

  // Bulk hyperbolic boosts B_1, B_2 (cosh eta_0 = 3, sinh eta_0 = 2 sqrt(2))
  const b1 = buildBulkBoostZ2(0, 1n)
  const b2 = buildBulkBoostZ2(1, 1n)
  const b1Inv = buildBulkBoostZ2(0, -1n)
  const b2Inv = buildBulkBoostZ2(1, -1n)
  assert(mat5Z2Eq(mat5Z2Mul(mat5Z2Transpose(b1), mat5Z2Mul(eta, b1)), eta), 'B_1 Lorentz fail')
  assert(mat5Z2Eq(mat5Z2Mul(mat5Z2Transpose(b2), mat5Z2Mul(eta, b2)), eta), 'B_2 Lorentz fail')
  assert(z2Eq(vec5Z2Dot(mat5Z2Vec(b1, c0), etaC0), z2Of(-3n)), 'B_1 cosh eta_0 != 3')
  const b12 = mat5Z2Mul(b1, b2)
  const b21 = mat5Z2Mul(b2, b1)
  assert(!mat5Z2Eq(b12, b21), 'bulk B_1, B_2 must not commute')
  assert(z2Eq(z2Sub(b12[1]![2]!, b21[1]![2]!), z2Of(8n)), '[B_1, B_2]_{1,2} != 8')
  const bHol = mat5Z2Mul(mat5Z2Mul(b12, b1Inv), b2Inv)
  assert(!mat5Z2Eq(bHol, id), 'bulk B_1 B_2 B_1^{-1} B_2^{-1} must be != I')

  // Cross-check Rust Part 2 exact integer audit & C_4 SO(4) Levi-Civita angle = 2 pi / 3
  const hm = p2.horosphere_minkowski_zsqrt2
  assert(hm.max_lorentz_err === 0 && hm.max_cusp_fix_err === 0 && hm.max_inv_err === 0, 'Rust Minkowski horo err != 0')
  assert(hm.max_comm_err === 0 && hm.max_plaquette_holonomy_err === 0, 'Rust Minkowski horo comm/plaq != 0')
  assert(hm.horo_holonomy_angle_rad === 0 && hm.horo_orbit_125_max_err === 0, 'Rust horo orbit/angle err')
  const hc = p2.horosphere_coxeter_zsqrt2
  assert(hc.max_lorentz_err === 0 && hc.max_cusp_fix_err === 0 && hc.max_comm_err === 0, 'Rust Coxeter horo err != 0')
  const bc = p2.bulk_hyperbolic_contrast
  assert(bc.bulk_lorentz_err === 0 && bc.bulk_cosh_eta0 === 3 && bc.bulk_comm_entry_12 === 8, 'Rust bulk contrast mismatch')
  assert(
    Math.abs(bc.bulk_c4_so4_angle_rad - (2 * Math.PI) / 3) < 1e-12,
    `Rust C_4 Levi-Civita SO(4) angle != 2pi/3: ${bc.bulk_c4_so4_angle_rad}`,
  )

  recordGate(
    'LLP-G3',
    'Tier A',
    'Independent TS BigInt Z[sqrt(2)] O^+(4,1) {4,3,4} Horosphere Flatness vs Bulk Curvature',
    true,
    `Minkowski T_1..T_3 & Coxeter F_0F_1/F_4F_5/F_8F_9 exact BigInt err=0n (comm=0, hol=I_5), vs bulk [B_1,B_2]_{1,2}=8n, F_0F_2!=F_2F_0, C_4 SO(4) angle=${bc.bulk_c4_so4_angle_rad.toFixed(6)} rad (=2pi/3)`,
    t0,
  )
}

// =================================================================================================
// GATE LLP-G4: N-STEP REGGE SUBDIVISION CONVERGENCE & ASTROPHYSICAL BOUNDS AUDIT
// =================================================================================================

function gate4ReggeSubdivisionAndAstroBounds(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_horosphere_and_regge_hierarchy
  const p3 = art.part3_astrophysical_bounds

  const eta0 = Math.log(3 + 2 * Math.SQRT2)
  assert(Math.abs(p2.bare_eta0 - eta0) < 1e-12, `bare_eta0 mismatch: ${p2.bare_eta0}`)

  const expectedNs = [1, 2, 4, 8, 16, 32] as const
  assert(p2.regge_subdivision_sweep.length === expectedNs.length, 'expected 6 Regge subdivision rows')
  for (let i = 0; i < expectedNs.length; i++) {
    const row = p2.regge_subdivision_sweep[i]!
    const n = expectedNs[i]!
    assert(row.n_steps === n, `expected N=${n}, got ${row.n_steps}`)
    assert(Math.abs(row.kappa_n - eta0 / n) < 1e-12, `kappa_n mismatch at N=${n}`)
    assert(row.plaquette_unitary_err < 1e-13, `plaquette unitary err at N=${n}`)
    assert(row.dirac_eigenpair_err < 1e-13, `Dirac Jacobi eigenpair err at N=${n}`)
    const boundHop = (eta0 * eta0) / (8 * n * n)
    const boundCeff = (eta0 * eta0) / (2 * n * n)
    assert(row.single_hop_spin_defect <= boundHop + 1e-15, `single-hop bound violated at N=${n}`)
    assert(row.abs_c_eff_sq_minus_1 <= boundCeff + 1e-11, `c_eff^2 bound violated at N=${n}`)
    if (i > 0) {
      const prev = p2.regge_subdivision_sweep[i - 1]!
      assert(row.plaquette_holonomy_angle_rad < prev.plaquette_holonomy_angle_rad, 'plaquette angle not decreasing')
      assert(row.abs_c_eff_sq_minus_1 < prev.abs_c_eff_sq_minus_1, 'c_eff^2 defect not decreasing')
    }
  }
  // Bare N = 1 must show O(1) speed defect > 0.5
  assert(p2.regge_subdivision_sweep[0]!.abs_c_eff_sq_minus_1 > 0.5, 'bare N=1 defect must exceed 0.5')

  // Independent TS OLS log-log slope verification over N in {4, 8, 16, 32}
  const tail = p2.regge_subdivision_sweep.slice(2)
  const ns = tail.map((r) => r.n_steps)
  const tsSlopePlaq = olsLogLogSlopeTs(ns, tail.map((r) => r.plaquette_holonomy_angle_rad))
  const tsSlopeHop = olsLogLogSlopeTs(ns, tail.map((r) => r.single_hop_spin_defect))
  const tsSlopeCeff = olsLogLogSlopeTs(ns, tail.map((r) => r.abs_c_eff_sq_minus_1))

  assert(Math.abs(tsSlopePlaq - p2.slope_plaquette_angle_vs_n) < 1e-10, 'plaquette slope mismatch')
  assert(Math.abs(tsSlopeHop - p2.slope_single_hop_defect_vs_n) < 1e-10, 'single-hop slope mismatch')
  assert(Math.abs(tsSlopeCeff - p2.slope_c_eff_sq_defect_vs_n) < 1e-10, 'c_eff^2 slope mismatch')
  assert(Math.abs(tsSlopePlaq + 2.0) < 0.05, `plaquette slope not -2: ${tsSlopePlaq}`)
  assert(Math.abs(tsSlopeHop + 2.0) < 0.05, `single-hop slope not -2: ${tsSlopeHop}`)
  assert(Math.abs(tsSlopeCeff + 2.0) < 0.05, `c_eff^2 slope not -2: ${tsSlopeCeff}`)

  const n4e7 = 4e7
  const defectAt4e7 = (eta0 * eta0) / (2 * n4e7 * n4e7)
  assert(defectAt4e7 < 1e-15, `N=4e7 bound must be < 1e-15: ${defectAt4e7}`)
  assert(p2.n_required_for_1e_15 < 40_000_000, `n_required must be < 4e7: ${p2.n_required_for_1e_15}`)

  // Independent TS verification of all 3 astrophysical bounds
  const ePl = 1.22089e19
  assert(Math.abs(p3.e_planck_gev - ePl) < 1e10, 'E_Pl mismatch')

  const crabModelDc = (1e5 / ePl) ** 2
  assert(crabModelDc < 1e-27 && crabModelDc < 1e-15, 'Crab W(F4) bound fail')
  assert(Math.abs(p3.crab_nebula.wf4_model_dc - crabModelDc) < 1e-35, 'Rust Crab model mismatch')
  assert(p3.crab_nebula.collins_lattice_violation_factor > 1e11, 'Collins Crab violation < 1e11x')
  assert(p3.crab_nebula.collins_bare_beat_violation_factor > 1e12, 'Collins bare-beat Crab violation < 1e12x')

  const fermiDt2 = (31 / ePl) ** 2 * 6.69e17
  assert(fermiDt2 < 1e-17 && fermiDt2 < 0.859, 'Fermi-LAT GRB 090510 bound fail')
  assert(Math.abs(p3.fermi_lat_grb090510.wf4_dt2_s - fermiDt2) < 1e-25, 'Rust Fermi dt2 mismatch')

  const lhaasoRatio = ePl / 6e10
  const lhaasoDt2 = (18000 / ePl) ** 2 * 7.71e16
  const lhaasoDt4 = (18000 / ePl) ** 4 * 8.97e16
  assert(lhaasoRatio > 2e8 && lhaasoDt2 < 2e-13 && lhaasoDt4 < 1e-42, 'LHAASO GRB 221009A bound fail')
  assert(Math.abs(p3.lhaaso_grb221009a.wf4_dt2_s - lhaasoDt2) < 1e-21, 'Rust LHAASO dt2 mismatch')
  assert(Math.abs(p3.lhaaso_grb221009a.wf4_dt4_aniso_s - lhaasoDt4) < 1e-50, 'Rust LHAASO dt4 mismatch')

  recordGate(
    'LLP-G4',
    'Tier A/B',
    'N-Step Regge Subdivision O(N^{-2}) Slopes & Crab/Fermi-LAT/LHAASO Bounds Audit',
    true,
    `Regge slopes=(${tsSlopePlaq.toFixed(3)}, ${tsSlopeHop.toFixed(3)}, ${tsSlopeCeff.toFixed(3)}), N_req=${p2.n_required_for_1e_15} (<4e7), Crab W(F4)=${crabModelDc.toExponential(2)} (<1e-15), Fermi=${fermiDt2.toExponential(2)} s (<0.859 s), LHAASO E_Pl/E_QG2=${lhaasoRatio.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE LLP-G5: STATIC LEAN 4 PURITY, ZERO-DEP/ZERO-PRNG RUST & OPEN-SOURCE HYGIENE AUDIT
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        out += '  '
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        out += '  '
        i += 2
      } else {
        out += ch === '\n' ? '\n' : ' '
        i++
      }
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      out += '  '
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      while (i < src.length && src[i] !== '\n') {
        out += ' '
        i++
      }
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
  let blockDepth = 0
  let inStr = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inStr) {
      out += ch
      if (ch === '\\' && i + 1 < src.length) {
        out += src[i + 1]!
        i += 2
        continue
      }
      if (ch === '"') inStr = false
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '*') {
        blockDepth++
        out += '  '
        i += 2
      } else if (ch === '*' && next === '/') {
        blockDepth--
        out += '  '
        i += 2
      } else {
        out += ch === '\n' ? '\n' : ' '
        i++
      }
      continue
    }
    if (ch === '"') {
      inStr = true
      out += ch
      i++
      continue
    }
    if (ch === '/' && next === '*') {
      blockDepth = 1
      out += '  '
      i += 2
      continue
    }
    if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') {
        out += ' '
        i++
      }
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

function gate5LeanRustAndHygieneAudit(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(
    existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(),
    `Missing Lean module: ${LEAN_MODULE_PATH}`,
  )
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  assert(/^\s*module\b/.test(leanCode), 'Lean module must start with `module`')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing `set_option autoImplicit false`')
  assert(/@\[expose\]\s+public\s+section\b/.test(leanCode), 'Missing `@[expose] public section`')

  for (const baseImport of [
    'public import Vibe.Base.D4Roots',
    'public import Vibe.Base.LinearAlgebra',
    'public import Vibe.Base.RealAnalysis',
    'public import Vibe.Base.MathlibBridges',
    'public import Vibe.CoxeterTransport',
    'public import Vibe.CuspGrowth',
  ]) {
    assert(leanCode.includes(baseImport), `Lean module missing required reuse import: ${baseImport}`)
  }

  const rawLines = leanRaw.split('\n')
  const codeLines = leanCode.split('\n')
  const scopeStack: string[] = []
  const headlineNames: string[] = []
  let hasRootVibe = false
  let hasTargetNs = false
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
      if (name === 'LoopLorentzProtectionAndHierarchy') {
        hasTargetNs = true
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
    const declMatch = /^(?:(?:private|public|protected|noncomputable)\s+)*(?:theorem|def|abbrev|structure|inductive)\s+(\S+)/.exec(line)
    if (declMatch) {
      const declName = declMatch[1] ?? ''
      assert(
        /^[A-Za-z0-9_']+$/.test(declName),
        `Non-ASCII or invalid Lean identifier detected: ${declName}`,
      )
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
  assert(hasTargetNs, 'Lean module missing `namespace LoopLorentzProtectionAndHierarchy`')

  const requiredTheorems = [
    'thm_llp_wf4_one_loop_kinetic_isotropy',
    'thm_llp_collins_oh_foliation_liv_negative_control',
    'thm_llp_horosphere_zero_intrinsic_curvature',
    'thm_llp_regge_subdivision_curvature_suppression',
    'thm_llp_astrophysical_crab_lhaaso_fermi_bounds',
    'thm_llp_tier_c_all_loop_and_bare_bulk_boundary',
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
    ['if_pos', new RegExp('\\bif_' + 'pos\\b')],
    ['if_neg', new RegExp('\\bif_' + 'neg\\b')],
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
    ['LoopLorentzProtectionAndHierarchy.lean', leanRaw],
    ['loop-lorentz-curvature-rust/src/main.rs', rustRaw],
    ['loop-lorentz-curvature-rust/Cargo.toml', cargoRaw],
    ['test/verify/loop-lorentz-curvature.ts', verifierRaw],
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

  recordGate(
    'LLP-G5',
    'Tier A',
    'Static Lean 4 Module Audit (6 Pure-ASCII Theorems), Zero-Dep/Zero-PRNG Rust & Hygiene Scan',
    true,
    `6/6 thm_llp_* theorems + 6 reuse imports verified, 0 forbidden Lean constructs (0 if_pos/if_neg), 0 Cargo deps, 0 PRNG tokens, 0 hygiene leaks across ${scannedFiles.length} files`,
    t0,
  )
}

// =================================================================================================
// GATE LLP-G6: TIER-C ALL-LOOP LORENTZIAN & BARE N=1 BULK BOUNDARY + RESOURCE BUDGETS
// =================================================================================================

function gate6TierCBoundaryAndBudgets(art: RustArtifact): void {
  const t0 = performance.now()
  const tc = art.tier_c_boundary

  // Verify Euclidean W(F_4) space-time swap S_{01} fails to preserve Minkowski eta_4 = diag(-1,1,1,1)
  const eta4: readonly (readonly number[])[] = [
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  const s01: readonly (readonly number[])[] = [
    [0, 1, 0, 0],
    [1, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
  let conj00 = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      conj00 += s01[i]![0]! * eta4[i]![j]! * s01[j]![0]!
    }
  }
  assert(conj00 === 1 && eta4[0]![0] === -1, 'S_{01}^T eta_4 S_{01} must flip (0,0) from -1 to +1')

  const exactEta0 = Math.log(3 + 2 * Math.SQRT2)
  assert(exactEta0 > 1.7 && exactEta0 < 1.78, `bare eta_0 out of bracket: ${exactEta0}`)
  assert(Math.abs(tc.bare_eta0 - exactEta0) < 1e-10, `Rust bare_eta0 mismatch`)
  const rhOverA = 1 / exactEta0
  assert(rhOverA < 10 / 17 && rhOverA < 1.0, `bare R_H / a must be < 10/17: ${rhOverA}`)
  assert(Math.abs(tc.bare_curvature_radius_over_a - rhOverA) < 1e-10, `Rust R_H / a mismatch`)
  assert(tc.bare_n1_c_eff_sq_defect > 0.5, `bare N=1 speed defect must exceed 0.5`)
  assert(tc.all_loop_lorentzian_open === true, 'Tier C must keep all-loop Lorentzian QFT open')
  assert(tc.bare_n1_bulk_curvature_open === true, 'Tier C must keep bare N=1 bulk curvature open')

  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(peakRssMb < MAX_RSS_MB, `verifier peak RSS ${peakRssMb.toFixed(1)} MB exceeded ${MAX_RSS_MB} MB`)

  recordGate(
    'LLP-G6',
    'Tier C',
    'All-Loop Lorentzian & Bare N=1 Bulk Curvature Boundary + Runtime/RSS Budgets',
    true,
    `S_01^T eta_4 S_01 (0,0)=+1!=-1, bare eta_0=${exactEta0.toFixed(6)} (>1.7), R_H/a=${rhOverA.toFixed(6)} (<10/17), N=1 defect=${tc.bare_n1_c_eff_sq_defect.toFixed(4)} (>0.5), wall=${wallMs.toFixed(0)} ms (<5000 ms), peak RSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1Wf4OneLoopIsotropy(rustArtifact, cliOpts.allowSmoke)
gate2CollinsOhNegativeControl(rustArtifact, cliOpts.allowSmoke)
gate3BigIntHorosphereFlatness(rustArtifact)
gate4ReggeSubdivisionAndAstroBounds(rustArtifact)
gate5LeanRustAndHygieneAudit(rawRustJson, cliOpts.rustJsonPath)
gate6TierCBoundaryAndBudgets(rustArtifact)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (loop-lorentz-curvature / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'loop-lorentz-curvature',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
