// =================================================================================================
// LARGE-SCALE NATIVE 4D D_4 SIMPLE-QUOTIENT GAUGE (N = 128, 256, 648), SIMPLE-D_4 GAUGED Spin(7)
// SMG (N = 128, 256), AND NATIVE 4D D_4 MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP LABORATORY
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Orchestrates the compiled multithreaded safe-Rust engine
// (`code/compute/physics/d4-large-scale-gauge-chiral-rust`) and executes independent pure-TypeScript
// dual-method cross-checks across:
//   (1) Exact D_4 simple-quotient topology (N = 128 [4,4,4,4], N = 256 D_4/4D_4, N = 648 [6,6,6,6]),
//   (2) Exact Bethe-Peierls Bessel cavity threshold beta_BP(z_h = 24) and free-leaf IR disorder,
//   (3) Exact native 4D D_4 vs Z^4 momentum-space Wilson doubler spectrum, and
//   (4) Independent pure-TypeScript N = 8 ([2,2,2,2], 32x32) native 4D D_4 massless Neuberger
//       overlap operator + Kramers polar frame + complex LU determinant parity against Rust (< 1e-11).
// =================================================================================================

import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  computeComplexLuDeterminant,
  evaluateScaledModifiedBesselI,
  RADIAL_SLAB_DEPTH_L5,
  SHALLOW_FUNNEL_UV_BETA,
} from './branching-orthoplex-chiral-smg-lab'
import {
  computeIsometricRadialBeta,
  solveCriticalHorosphereBeta,
} from './isometric-branching-gauge-and-thermodynamic-d4-smg-lab'

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')

export interface ParameterDisclosure {
  readonly k_continuous: number
  readonly k_discrete: number
  readonly deterministic_prng_spec: string
  readonly continuous_controls: readonly string[]
  readonly discrete_controls: readonly string[]
  readonly regulators_and_tolerances: readonly string[]
}

export interface PartATopologyAudit {
  readonly label: string
  readonly kind: string
  readonly site_count: number
  readonly coordination: number
  readonly horizontal_edge_count: number
  readonly simple_edge_count: number
  readonly parallel_two_cycle_count: number
  readonly distinct_neighbors_per_site: number
  readonly root_triangle_count: number
  readonly simple_triangle_count: number
  readonly local_gauge_invariance_error: number
}

export interface PartAScanPoint {
  readonly graph_label: string
  readonly graph_kind: string
  readonly site_count: number
  readonly beta_horiz: number
  readonly horizontal_plaquette_u: number
  readonly horizontal_plaquette_se: number
  readonly abs_holonomy_m: number
  readonly abs_holonomy_se: number
  readonly susceptibility_chi: number
  readonly susceptibility_chi_se: number
  readonly raw_susceptibility_n_m2: number
  readonly raw_susceptibility_n_m2_se: number
  readonly binder_u4: number
  readonly binder_u4_se: number
  readonly hot_vs_cold_abs_m_diff: number
  readonly ir_radial_disorder_1_minus_u5: number
  readonly ir_radial_disorder_se: number
}

export interface BinderCrossing {
  readonly family: string
  readonly smaller_volume: number
  readonly larger_volume: number
  readonly pair_label: string
  readonly bracket_found: boolean
  readonly sign_change_count_in_critical_window: number
  readonly crossing_beta: number | null
  readonly crossing_se: number | null
  readonly delta_beta_vs_bp: number | null
  readonly susceptibility_gamma_over_d_nu: number | null
  readonly susceptibility_gamma_over_d_nu_se: number | null
}

export interface BinderShiftComparison {
  readonly pair_label: string
  readonly same_torus_shape_family: boolean
  readonly d4_crossing_beta: number
  readonly d4_crossing_se: number
  readonly bipartite_crossing_beta: number
  readonly bipartite_crossing_se: number
  readonly delta_d4_minus_bipartite: number
  readonly combined_se: number
  readonly z_sigma: number
}

export interface PartAResult {
  readonly beta_uv: number
  readonly warp_factor_w: number
  readonly slab_depth_l5: number
  readonly bethe_peierls_beta_c_z24: number
  readonly exact_free_leaf_radial_disorder_ir5: number
  readonly overrelaxation_action_conservation_error: number
  readonly topology_audits: readonly PartATopologyAudit[]
  readonly beta_horiz_grid: readonly number[]
  readonly d4_128_rows: readonly PartAScanPoint[]
  readonly d4_256_rows: readonly PartAScanPoint[]
  readonly d4_648_rows: readonly PartAScanPoint[]
  readonly bipartite_128_rows: readonly PartAScanPoint[]
  readonly bipartite_256_rows: readonly PartAScanPoint[]
  readonly bipartite_648_rows: readonly PartAScanPoint[]
  readonly d4_binder_crossings: readonly BinderCrossing[]
  readonly bipartite_binder_crossings: readonly BinderCrossing[]
  readonly d4_vs_bipartite_comparisons: readonly BinderShiftComparison[]
  readonly max_hot_vs_cold_near_critical_diff: number
  readonly free_leaf_zero_horiz_bessel_residual_max: number
  readonly congruent_unwarped_d4_128_gauge_inv_error: number
  readonly congruent_unwarped_d4_128_u_h: number
  readonly congruent_unwarped_d4_128_abs_m: number
  readonly congruent_unwarped_d4_128_radial_disorder: number
  readonly congruent_unwarped_d4_128_radial_disorder_se: number
}

export interface PartBGaugeInvAudit {
  readonly label: string
  readonly site_count: number
  readonly simple_edge_count: number
  readonly simple_triangle_count: number
  readonly parallel_two_cycle_count: number
  readonly action_error: number
  readonly link_overlap_error: number
  readonly plaquette_error: number
  readonly chi_gauge_error: number
  readonly chi_stag_gauge_error: number
}

export interface PartBGribovAudit {
  readonly label: string
  readonly site_count: number
  readonly beta_gauge: number
  readonly orbit_copies: number
  readonly max_landau_grad: number
  readonly max_landau_sweeps: number
  readonly chi_landau_orbit_spread: number
  readonly chi_stag_landau_orbit_spread: number
  readonly strict_gauge_inv_diff: number
}

export interface PartBVolumePoint {
  readonly site_count: number
  readonly mean_plaquette: number
  readonly link_higgs_overlap: number
  readonly link_higgs_overlap_se: number
  readonly chi_gauge: number
  readonly chi_stag_gauge: number
  readonly chi_landau: number
  readonly chi_landau_se: number
  readonly chi_stag_landau: number
  readonly chi_stag_landau_se: number
  readonly max_landau_grad: number
  readonly hot_vs_cold_link_overlap_diff: number
  readonly hot_vs_cold_chi_landau_rel_diff: number
  readonly hot_vs_cold_chi_stag_landau_rel_diff: number
  readonly mean_mirror_gap: number
  readonly mean_delta_smg: number
  readonly exact_zero_beta_overlap: number | null
  readonly zero_beta_z_score: number | null
}

export interface PartBFssRow {
  readonly regime_label: string
  readonly beta_rotor: number
  readonly four_fermion_g: number
  readonly beta_gauge_label: string
  readonly beta_gauge_finite: number | null
  readonly volume_128: PartBVolumePoint
  readonly volume_256: PartBVolumePoint
  readonly alpha_chi_landau_128_to_256: number
  readonly alpha_chi_stag_landau_128_to_256: number
  readonly verdict: string
}

export interface PartBResult {
  readonly gauge_invariance_audits: readonly PartBGaugeInvAudit[]
  readonly gribov_orbit_audits: readonly PartBGribovAudit[]
  readonly max_zero_beta_abs_residual: number
  readonly max_zero_beta_z_score: number
  readonly max_landau_grad_all_runs: number
  readonly max_hot_vs_cold_smg_link_overlap_diff: number
  readonly max_hot_vs_cold_smg_chi_rel_diff: number
  readonly fss_rows: readonly PartBFssRow[]
}

export interface PartCTopologyAudit {
  readonly lattice_label: string
  readonly family: string
  readonly site_count: number
  readonly dirs_per_site: number
  readonly distinct_neighbors_per_site: number
  readonly parallel_two_cycle_count: number
  readonly self_loop_count: number
  readonly is_self_loop_free: boolean
  readonly is_two_cycle_free: boolean
}

export interface DoublerSpectrumComparison {
  readonly d4_w_zero: number
  readonly d4_w_min_doubler: number
  readonly d4_w_max_bz: number
  readonly d4_doubler_levels: Readonly<Record<string, number>>
  readonly d4_optimal_m0_midpoint: number
  readonly d4_condition_ratio_at_m0_1: number
  readonly z4_w_zero: number
  readonly z4_w_min_doubler: number
  readonly z4_w_max_bz: number
  readonly z4_doubler_levels: Readonly<Record<string, number>>
  readonly z4_condition_ratio_at_m0_1: number
  readonly d4_vs_z4_bandwidth_compression_factor: number
}

export interface NativeD4IdentityAudit {
  readonly lattice_label: string
  readonly site_count: number
  readonly singlet_dim: number
  readonly doublet_dim: number
  readonly gw_identity_frob_error: number
  readonly gamma_hat_5_sq_frob_error: number
  readonly modified_chiral_sym_frob_error: number
  readonly v_frame_orthonormality_error: number
  readonly v0_orthonormality_error: number
  readonly v0_projector_error: number
  readonly v0_kramers_error: number
  readonly lu_vs_qr_log_det_error: number
  readonly lu_vs_qr_phase_error: number
  readonly charge_conjugation_odd_error: number
  readonly su2_doublet_y0_kramers_accepted: number
  readonly su2_doublet_y0_kramers_max_sin_arg: number
  readonly luscher_modulus_gauge_inv_error: number
  readonly luscher_cocycle_phase_error: number
}

export interface NativeD4SmoothAnomalyAudit {
  readonly lattice_label: string
  readonly site_count: number
  readonly singlet_dim: number
  readonly free_gw_err: number
  readonly interacting_g08_gw_err: number
  readonly smooth_g03_sm16_rms: number
  readonly smooth_g08_sm16_rms: number
  readonly sm16_scaling_exponent: number
  readonly smooth_g03_cubic_anom_rms: number
  readonly smooth_g08_cubic_anom_rms: number
  readonly cubic_anom_scaling_exponent: number
  readonly smooth_g03_linear_anom_rms: number
  readonly smooth_g08_linear_anom_rms: number
  readonly linear_anom_scaling_exponent: number
  readonly curved_gauge_var_g03_sm16: number
  readonly curved_gauge_var_sm16_exponent: number
  readonly curved_gauge_var_g03_cubic_anom: number
  readonly curved_gauge_var_cubic_anom_exponent: number
  readonly curved_gauge_var_g03_linear_anom: number
  readonly curved_gauge_var_linear_anom_exponent: number
  readonly vector_like_rms_max: number
}

export interface RoughHaarComparisonRow {
  readonly volume_n: number
  readonly singlet_dim: number
  readonly ensemble_mode: string
  readonly d4_label: string
  readonly z4_label: string
  readonly d4_accepted: number
  readonly d4_rejected: number
  readonly d4_min_abs_hw: number
  readonly d4_sm16_mean_cos: number
  readonly d4_sm16_rms_phase: number
  readonly d4_sm16_rms_phase_se: number
  readonly d4_vector_like_rms: number
  readonly z4_accepted: number
  readonly z4_rejected: number
  readonly z4_min_abs_hw: number
  readonly z4_sm16_mean_cos: number
  readonly z4_sm16_rms_phase: number
  readonly z4_sm16_rms_phase_se: number
  readonly z4_vector_like_rms: number
  readonly rms_ratio_d4_over_z4: number
  readonly rms_ratio_d4_over_z4_se: number
}

export interface TsCrossParitySample {
  readonly lattice_label: string
  readonly q6y: number
  readonly u1_angles: readonly number[]
  readonly free_min_abs_hw: number
  readonly gw_err: number
  readonly log_det: number
  readonly phase_rad: number
}

export interface PartCResult {
  readonly overlap_mass_m0: number
  readonly wilson_r: number
  readonly topology_audits: readonly PartCTopologyAudit[]
  readonly doubler_spectrum: DoublerSpectrumComparison
  readonly native_d4_identity_audit_n16: NativeD4IdentityAudit
  readonly native_d4_smooth_anomaly_audit_n32: NativeD4SmoothAnomalyAudit
  readonly rough_haar_head_to_head: readonly RoughHaarComparisonRow[]
  readonly ts_cross_parity_n8: TsCrossParitySample
}

export interface RustEngineOutput {
  readonly disclosure: ParameterDisclosure
  readonly part_a: PartAResult
  readonly part_b: PartBResult
  readonly part_c: PartCResult
}

export interface TsIndependentCrossCheck {
  readonly topologyExactMatchCount: number
  readonly besselBetaBpDiff: number
  readonly freeLeafRadialDisorderDiff: number
  readonly d4MinDoublerW: number
  readonly d4MaxBzW: number
  readonly tsN8FreeMinAbsHwDiff: number
  readonly tsN8OverlapGwError: number
  readonly tsN8LogDetParityError: number
  readonly tsN8PhaseParityError: number
}

export interface D4LargeScaleGaugeChiralLabResult {
  readonly rust: RustEngineOutput
  readonly tsCrossCheck: TsIndependentCrossCheck
}

// =================================================================================================
// INDEPENDENT PURE-TYPESCRIPT DUAL-METHOD CROSS-CHECKS
// =================================================================================================

const D4_POS_ROOTS: readonly (readonly [number, number, number, number])[] = (() => {
  const out: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const s of [-1, 1]) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[mu] = 1
        v[nu] = s
        out.push(v)
      }
    }
  }
  return out
})()

const D4_ALL_ROOTS: readonly (readonly [number, number, number, number])[] = (() => {
  const out: (readonly [number, number, number, number])[] = []
  for (const r of D4_POS_ROOTS) {
    out.push(r, [-r[0], -r[1], -r[2], -r[3]])
  }
  return out
})()

function verifySimpleD4TopologyTs(kind: 'N128' | 'N256_ISO' | 'N648'): {
  readonly siteCount: number
  readonly distinctNeighbors: number
  readonly parallelTwoCycles: number
  readonly simpleEdges: number
  readonly simpleTriangles: number
} {
  const sites: [number, number, number, number][] = []
  const indexByKey = new Map<string, number>()

  let canon: (x: readonly [number, number, number, number]) => string
  if (kind === 'N128' || kind === 'N648') {
    const L = kind === 'N128' ? 4 : 6
    canon = (x) =>
      `${((x[0] % L) + L) % L},${((x[1] % L) + L) % L},${((x[2] % L) + L) % L},${((x[3] % L) + L) % L}`
    for (let x0 = 0; x0 < L; x0 += 1) {
      for (let x1 = 0; x1 < L; x1 += 1) {
        for (let x2 = 0; x2 < L; x2 += 1) {
          for (let x3 = 0; x3 < L; x3 += 1) {
            if (((x0 + x1 + x2 + x3) & 1) === 0) {
              indexByKey.set(`${x0},${x1},${x2},${x3}`, sites.length)
              sites.push([x0, x1, x2, x3])
            }
          }
        }
      }
    }
  } else {
    const k = 4
    canon = (x) => {
      const r0 = ((x[0] % k) + k) % k
      const r1 = ((x[1] % k) + k) % k
      const r2 = ((x[2] % k) + k) % k
      const r3 = ((x[3] % k) + k) % k
      const qSum =
        Math.floor(x[0] / k) + Math.floor(x[1] / k) + Math.floor(x[2] / k) + Math.floor(x[3] / k)
      const p = ((qSum % 2) + 2) % 2
      return `${r0},${r1},${r2},${r3},${p}`
    }
    for (let p = 0; p < 2; p += 1) {
      for (let r0 = 0; r0 < k; r0 += 1) {
        for (let r1 = 0; r1 < k; r1 += 1) {
          for (let r2 = 0; r2 < k; r2 += 1) {
            for (let r3 = 0; r3 < k; r3 += 1) {
              if (((r0 + r1 + r2 + r3) & 1) === 0) {
                indexByKey.set(`${r0},${r1},${r2},${r3},${p}`, sites.length)
                sites.push([r0 + k * p, r1, r2, r3])
              }
            }
          }
        }
      }
    }
  }

  const pairCount = new Map<string, number>()
  const nbr0 = new Set<number>()
  for (let s = 0; s < sites.length; s += 1) {
    const x = sites[s]!
    for (const r of D4_POS_ROOTS) {
      const tgt = indexByKey.get(canon([x[0] + r[0], x[1] + r[1], x[2] + r[2], x[3] + r[3]]))!
      if (s === 0) nbr0.add(tgt)
      if (tgt === 0) nbr0.add(s)
      const lo = s < tgt ? s : tgt
      const hi = s < tgt ? tgt : s
      const key = `${lo}:${hi}`
      pairCount.set(key, (pairCount.get(key) ?? 0) + 1)
    }
  }
  let twoCycles = 0
  for (const m of pairCount.values()) twoCycles += (m * (m - 1)) / 2

  const rootSet = new Set(D4_ALL_ROOTS.map((r) => r.join(',')))
  const triKeys = new Set<string>()
  for (let s = 0; s < sites.length; s += 1) {
    const x = sites[s]!
    for (const r1 of D4_ALL_ROOTS) {
      const y = indexByKey.get(canon([x[0] + r1[0], x[1] + r1[1], x[2] + r1[2], x[3] + r1[3]]))!
      for (const r2 of D4_ALL_ROOTS) {
        if (!rootSet.has(`${r1[0] - r2[0]},${r1[1] - r2[1]},${r1[2] - r2[2]},${r1[3] - r2[3]}`)) {
          continue
        }
        const z = indexByKey.get(canon([x[0] + r2[0], x[1] + r2[1], x[2] + r2[2], x[3] + r2[3]]))!
        if (s !== y && s !== z && y !== z) {
          const a = Math.min(s, y, z)
          const c = Math.max(s, y, z)
          const b = s + y + z - a - c
          triKeys.add(`${a}:${b}:${c}`)
        }
      }
    }
  }

  return {
    siteCount: sites.length,
    distinctNeighbors: nbr0.size,
    parallelTwoCycles: twoCycles,
    simpleEdges: pairCount.size,
    simpleTriangles: triKeys.size,
  }
}

interface ComplexMat {
  readonly rows: number
  readonly cols: number
  readonly re: Float64Array
  readonly im: Float64Array
}

function makeMat(rows: number, cols: number): ComplexMat {
  return { rows, cols, re: new Float64Array(rows * cols), im: new Float64Array(rows * cols) }
}

function mulMat(a: ComplexMat, b: ComplexMat): ComplexMat {
  const out = makeMat(a.rows, b.cols)
  for (let i = 0; i < a.rows; i += 1) {
    for (let k = 0; k < a.cols; k += 1) {
      const ar = a.re[i * a.cols + k]!
      const ai = a.im[i * a.cols + k]!
      if (ar === 0 && ai === 0) continue
      for (let j = 0; j < b.cols; j += 1) {
        const br = b.re[k * b.cols + j]!
        const bi = b.im[k * b.cols + j]!
        const idx = i * b.cols + j
        out.re[idx] = out.re[idx]! + (ar * br - ai * bi)
        out.im[idx] = out.im[idx]! + (ar * bi + ai * br)
      }
    }
  }
  return out
}

function dagMat(a: ComplexMat): ComplexMat {
  const out = makeMat(a.cols, a.rows)
  for (let r = 0; r < a.rows; r += 1) {
    for (let c = 0; c < a.cols; c += 1) {
      out.re[c * a.rows + r] = a.re[r * a.cols + c]!
      out.im[c * a.rows + r] = -a.im[r * a.cols + c]!
    }
  }
  return out
}

function frobNorm(a: ComplexMat): number {
  let s = 0
  for (let i = 0; i < a.re.length; i += 1) s += a.re[i]! * a.re[i]! + a.im[i]! * a.im[i]!
  return Math.sqrt(s)
}

function hermitianJacobiTs(mat: ComplexMat): {
  readonly vals: Float64Array
  readonly vecRe: Float64Array
  readonly vecIm: Float64Array
} {
  const n = mat.rows
  const ar = new Float64Array(mat.re)
  const ai = new Float64Array(mat.im)
  const vr = new Float64Array(n * n)
  const vi = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) vr[i * n + i] = 1

  for (let sweep = 0; sweep < 120; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const m = Math.hypot(ar[p * n + q]!, ai[p * n + q]!)
        if (m > maxOff) maxOff = m
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apqr = ar[p * n + q]!
        const apqi = ai[p * n + q]!
        const mag = Math.hypot(apqr, apqi)
        if (mag < 1e-16) continue
        const ur = apqr / mag
        const ui = apqi / mag
        const app = ar[p * n + p]!
        const aqq = ar[q * n + q]!
        const tau = (aqq - app) / (2 * mag)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        ar[p * n + p] = app - t * mag
        ai[p * n + p] = 0
        ar[q * n + q] = aqq + t * mag
        ai[q * n + q] = 0
        ar[p * n + q] = 0
        ai[p * n + q] = 0
        ar[q * n + p] = 0
        ai[q * n + p] = 0
        for (let k = 0; k < n; k += 1) {
          if (k === p || k === q) continue
          const akpr = ar[k * n + p]!
          const akpi = ai[k * n + p]!
          const akqr = ar[k * n + q]!
          const akqi = ai[k * n + q]!
          const ubqR = ur * akqr + ui * akqi
          const ubqI = ur * akqi - ui * akqr
          const upR = ur * akpr - ui * akpi
          const upI = ur * akpi + ui * akpr
          const nkpr = c * akpr - s * ubqR
          const nkpi = c * akpi - s * ubqI
          const nkqr = s * upR + c * akqr
          const nkqi = s * upI + c * akqi
          ar[k * n + p] = nkpr
          ai[k * n + p] = nkpi
          ar[p * n + k] = nkpr
          ai[p * n + k] = -nkpi
          ar[k * n + q] = nkqr
          ai[k * n + q] = nkqi
          ar[q * n + k] = nkqr
          ai[q * n + k] = -nkqi
        }
        for (let k = 0; k < n; k += 1) {
          const vkpr = vr[k * n + p]!
          const vkpi = vi[k * n + p]!
          const vkqr = vr[k * n + q]!
          const vkqi = vi[k * n + q]!
          const ubvR = ur * vkqr + ui * vkqi
          const ubvI = ur * vkqi - ui * vkqr
          const uvR = ur * vkpr - ui * vkpi
          const uvI = ur * vkpi + ui * vkpr
          vr[k * n + p] = c * vkpr - s * ubvR
          vi[k * n + p] = c * vkpi - s * ubvI
          vr[k * n + q] = s * uvR + c * vkqr
          vi[k * n + q] = s * uvI + c * vkqi
        }
      }
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => ar[a * n + a]! - ar[b * n + b]!)
  const vals = new Float64Array(n)
  const vecRe = new Float64Array(n * n)
  const vecIm = new Float64Array(n * n)
  for (let k = 0; k < n; k += 1) {
    const idx = order[k]!
    vals[k] = ar[idx * n + idx]!
    for (let r = 0; r < n; r += 1) {
      vecRe[k * n + r] = vr[r * n + idx]!
      vecIm[k * n + r] = vi[r * n + idx]!
    }
  }
  return { vals, vecRe, vecIm }
}

function runIndependentTsN8D4OverlapParity(sample: TsCrossParitySample): {
  readonly freeMinAbsHw: number
  readonly gwErr: number
  readonly logDet: number
  readonly phaseRad: number
} {
  // Build N = 8 [2,2,2,2] D_4 torus identically in pure TS
  const sites: [number, number, number, number][] = []
  const idxMap = new Map<string, number>()
  for (let x0 = 0; x0 < 2; x0 += 1) {
    for (let x1 = 0; x1 < 2; x1 += 1) {
      for (let x2 = 0; x2 < 2; x2 += 1) {
        for (let x3 = 0; x3 < 2; x3 += 1) {
          if (((x0 + x1 + x2 + x3) & 1) === 0) {
            idxMap.set(`${x0},${x1},${x2},${x3}`, sites.length)
            sites.push([x0, x1, x2, x3])
          }
        }
      }
    }
  }
  const nSites = 8
  const n = 32
  const m = 16

  const gR = [new Float64Array(16), new Float64Array(16), new Float64Array(16), new Float64Array(16)]
  const gI = [new Float64Array(16), new Float64Array(16), new Float64Array(16), new Float64Array(16)]
  gR[0]![2] = 1; gR[0]![7] = 1; gR[0]![8] = 1; gR[0]![13] = 1
  gI[1]![3] = 1; gI[1]![6] = 1; gI[1]![9] = -1; gI[1]![12] = -1
  gR[2]![3] = 1; gR[2]![6] = -1; gR[2]![9] = -1; gR[2]![12] = 1
  gI[3]![2] = 1; gI[3]![7] = -1; gI[3]![8] = -1; gI[3]![13] = 1

  const buildOp = (angles: readonly number[], q6y: number) => {
    const dw = makeMat(n, n)
    for (let i = 0; i < n; i += 1) dw.re[i * n + i] = 1.0 // 2*r - m0 = 2 - 1 = 1
    for (let s = 0; s < nSites; s += 1) {
      const x = sites[s]!
      for (let d = 0; d < 12; d += 1) {
        const rv = D4_POS_ROOTS[d]!
        const nx0 = x[0] + rv[0]
        const tgt = idxMap.get(
          `${((nx0 % 2) + 2) % 2},${(((x[1] + rv[1]) % 2) + 2) % 2},${(((x[2] + rv[2]) % 2) + 2) % 2},${(((x[3] + rv[3]) % 2) + 2) % 2}`,
        )!
        const bc = (Math.floor(nx0 / 2) & 1) !== 0 ? -1 : 1
        const theta = q6y * angles[s * 12 + d]!
        const cU = bc * Math.cos(theta)
        const sU = bc * Math.sin(theta)
        for (let sr = 0; sr < 4; sr += 1) {
          for (let sc = 0; sc < 4; sc += 1) {
            let grSum = 0
            let giSum = 0
            for (let mu = 0; mu < 4; mu += 1) {
              if (rv[mu] !== 0) {
                grSum += rv[mu]! * gR[mu]![sr * 4 + sc]!
                giSum += rv[mu]! * gI[mu]![sr * 4 + sc]!
              }
            }
            const ds = sr === sc ? -1 : 0
            const fR = (ds + grSum) / 12
            const fI = giSum / 12
            const bR = (ds - grSum) / 12
            const bI = -giSum / 12
            const fr = s * 4 + sr
            const fc = tgt * 4 + sc
            dw.re[fr * n + fc] = dw.re[fr * n + fc]! + (fR * cU - fI * sU)
            dw.im[fr * n + fc] = dw.im[fr * n + fc]! + (fR * sU + fI * cU)
            const br = tgt * 4 + sr
            const bcIdx = s * 4 + sc
            dw.re[br * n + bcIdx] = dw.re[br * n + bcIdx]! + (bR * cU + bI * sU)
            dw.im[br * n + bcIdx] = dw.im[br * n + bcIdx]! + (-bR * sU + bI * cU)
          }
        }
      }
    }
    const hw = makeMat(n, n)
    for (let i = 0; i < n; i += 1) {
      const g5 = (i & 3) < 2 ? 1 : -1
      for (let j = 0; j < n; j += 1) {
        hw.re[i * n + j] = g5 * dw.re[i * n + j]!
        hw.im[i * n + j] = g5 * dw.im[i * n + j]!
      }
    }
    const eig = hermitianJacobiTs(hw)
    let minAbs = Infinity
    for (let k = 0; k < n; k += 1) minAbs = Math.min(minAbs, Math.abs(eig.vals[k]!))
    const sgn = makeMat(n, n)
    for (let k = 0; k < n; k += 1) {
      const sk = eig.vals[k]! >= 0 ? 1 : -1
      for (let i = 0; i < n; i += 1) {
        const vir = eig.vecRe[k * n + i]! * sk
        const vii = eig.vecIm[k * n + i]! * sk
        for (let j = 0; j < n; j += 1) {
          const vjr = eig.vecRe[k * n + j]!
          const vji = -eig.vecIm[k * n + j]!
          sgn.re[i * n + j] = sgn.re[i * n + j]! + (vir * vjr - vii * vji)
          sgn.im[i * n + j] = sgn.im[i * n + j]! + (vir * vji + vii * vjr)
        }
      }
    }
    const dOv = makeMat(n, n)
    const pHatL = makeMat(n, n)
    for (let i = 0; i < n; i += 1) {
      const gi = (i & 3) < 2 ? 1 : -1
      for (let j = 0; j < n; j += 1) {
        const id = i === j ? 1 : 0
        const dr = id + gi * sgn.re[i * n + j]!
        const di = gi * sgn.im[i * n + j]!
        dOv.re[i * n + j] = dr
        dOv.im[i * n + j] = di
        pHatL.re[i * n + j] = 0.5 * (id - gi * (id - dr))
        pHatL.im[i * n + j] = 0.5 * gi * di
      }
    }
    return { dOv, pHatL, minAbs }
  }

  const zero = new Array<number>(96).fill(0)
  const freeOp = buildOp(zero, 0)
  const w0 = makeMat(n, m)
  let cw = 0
  for (let s = 0; s < nSites; s += 1) {
    for (let sp = 0; sp < 2; sp += 1) {
      w0.re[(s * 4 + sp) * m + cw] = 1
      cw += 1
    }
  }
  const pEig = hermitianJacobiTs(freeOp.pHatL)
  const poolR: Float64Array[] = []
  const poolI: Float64Array[] = []
  for (let k = 0; k < n; k += 1) {
    if (Math.abs(pEig.vals[k]! - 1) < 1e-10) {
      const vr = new Float64Array(n)
      const vi = new Float64Array(n)
      for (let i = 0; i < n; i += 1) {
        vr[i] = pEig.vecRe[k * n + i]!
        vi[i] = pEig.vecIm[k * n + i]!
      }
      poolR.push(vr)
      poolI.push(vi)
    }
  }
  const applyK = (ur: Float64Array, ui: Float64Array) => {
    const or = new Float64Array(n)
    const oi = new Float64Array(n)
    for (let s = 0; s < nSites; s += 1) {
      const b = s * 4
      or[b] = ur[b + 1]!; oi[b] = -ui[b + 1]!
      or[b + 1] = -ur[b]!; oi[b + 1] = ui[b]!
      or[b + 2] = ur[b + 3]!; oi[b + 2] = -ui[b + 3]!
      or[b + 3] = -ur[b + 2]!; oi[b + 3] = ui[b + 2]!
    }
    return { r: or, i: oi }
  }
  const chR: Float64Array[] = []
  const chI: Float64Array[] = []
  for (let pair = 0; pair < m / 2; pair += 1) {
    let bestNorm = -1
    let bR: Float64Array | null = null
    let bI: Float64Array | null = null
    for (let idx = 0; idx < poolR.length; idx += 1) {
      const cr = new Float64Array(poolR[idx]!)
      const ci = new Float64Array(poolI[idx]!)
      for (let pass = 0; pass < 2; pass += 1) {
        for (let c = 0; c < chR.length; c += 1) {
          let dr = 0
          let di = 0
          for (let i = 0; i < n; i += 1) {
            dr += chR[c]![i]! * cr[i]! + chI[c]![i]! * ci[i]!
            di += chR[c]![i]! * ci[i]! - chI[c]![i]! * cr[i]!
          }
          for (let i = 0; i < n; i += 1) {
            cr[i] = cr[i]! - (dr * chR[c]![i]! - di * chI[c]![i]!)
            ci[i] = ci[i]! - (dr * chI[c]![i]! + di * chR[c]![i]!)
          }
        }
      }
      let nSq = 0
      for (let i = 0; i < n; i += 1) nSq += cr[i]! * cr[i]! + ci[i]! * ci[i]!
      const nm = Math.sqrt(nSq)
      if (nm > bestNorm) {
        bestNorm = nm
        bR = cr
        bI = ci
      }
    }
    for (let i = 0; i < n; i += 1) {
      bR![i] = bR![i]! / bestNorm
      bI![i] = bI![i]! / bestNorm
    }
    const partner = applyK(bR!, bI!)
    chR.push(bR!, partner.r)
    chI.push(bI!, partner.i)
  }
  const v0 = makeMat(n, m)
  for (let c = 0; c < m; c += 1) {
    for (let r = 0; r < n; r += 1) {
      v0.re[r * m + c] = chR[c]![r]!
      v0.im[r * m + c] = chI[c]![r]!
    }
  }
  let w0Dag = dagMat(w0)
  const v0Dag = dagMat(v0)
  const mFree = mulMat(mulMat(w0Dag, freeOp.dOv), v0)
  const freeDet = computeComplexLuDeterminant(m, mFree.re, mFree.im)
  if (Math.cos(freeDet.phaseRadians) < 0) {
    for (let r = 0; r < n; r += 1) {
      w0.re[r * m] = -w0.re[r * m]!
      w0.im[r * m] = -w0.im[r * m]!
    }
    w0Dag = dagMat(w0)
  }

  const curOp = buildOp(sample.u1_angles, sample.q6y)
  const g5D = makeMat(n, n)
  for (let i = 0; i < n; i += 1) {
    const gi = (i & 3) < 2 ? 1 : -1
    for (let j = 0; j < n; j += 1) {
      g5D.re[i * n + j] = gi * curOp.dOv.re[i * n + j]!
      g5D.im[i * n + j] = gi * curOp.dOv.im[i * n + j]!
    }
  }
  const dg5d = mulMat(curOp.dOv, g5D)
  const gwRes = makeMat(n, n)
  for (let i = 0; i < n; i += 1) {
    const gi = (i & 3) < 2 ? 1 : -1
    for (let j = 0; j < n; j += 1) {
      const gj = (j & 3) < 2 ? 1 : -1
      gwRes.re[i * n + j] = curOp.dOv.re[i * n + j]! * (gi + gj) - dg5d.re[i * n + j]!
      gwRes.im[i * n + j] = curOp.dOv.im[i * n + j]! * (gi + gj) - dg5d.im[i * n + j]!
    }
  }

  const pV0 = mulMat(curOp.pHatL, v0)
  const gMat = mulMat(v0Dag, pV0)
  const gEig = hermitianJacobiTs(gMat)
  const gInvSqrt = makeMat(m, m)
  for (let k = 0; k < m; k += 1) {
    const sc = 1 / Math.sqrt(gEig.vals[k]!)
    for (let i = 0; i < m; i += 1) {
      const uir = gEig.vecRe[k * m + i]! * sc
      const uii = gEig.vecIm[k * m + i]! * sc
      for (let j = 0; j < m; j += 1) {
        const ujr = gEig.vecRe[k * m + j]!
        const uji = -gEig.vecIm[k * m + j]!
        gInvSqrt.re[i * m + j] = gInvSqrt.re[i * m + j]! + (uir * ujr - uii * uji)
        gInvSqrt.im[i * m + j] = gInvSqrt.im[i * m + j]! + (uir * uji + uii * ujr)
      }
    }
  }
  const mOv = mulMat(mulMat(w0Dag, curOp.dOv), mulMat(pV0, gInvSqrt))
  const det = computeComplexLuDeterminant(m, mOv.re, mOv.im)
  return {
    freeMinAbsHw: freeOp.minAbs,
    gwErr: frobNorm(gwRes),
    logDet: det.logMagnitude,
    phaseRad: det.phaseRadians,
  }
}

export function resolveRustBinaryPath(): string {
  const candidates = [
    resolve(REPO_ROOT, 'target/release/d4-large-scale-gauge-chiral-rust'),
    resolve(REPO_ROOT, 'code/compute/physics/d4-large-scale-gauge-chiral-rust/target/release/d4-large-scale-gauge-chiral-rust'),
  ]
  for (const cand of candidates) {
    if (existsSync(cand)) return cand
  }
  throw new Error(
    `Compiled Rust binary not found. Build with: cargo build --release -p d4-large-scale-gauge-chiral-rust (checked: ${candidates.join(', ')})`,
  )
}

export function runD4LargeScaleGaugeChiralLab(binaryOverride?: string): D4LargeScaleGaugeChiralLabResult {
  const binPath = binaryOverride ?? resolveRustBinaryPath()
  const proc = spawnSync(binPath, ['--json'], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  })
  if (proc.error) {
    throw new Error(`Failed to execute Rust engine ${binPath}: ${proc.error.message}`)
  }
  if (proc.status !== 0) {
    throw new Error(`Rust engine exited with code ${proc.status}:\n${proc.stderr}`)
  }
  const rust = JSON.parse(proc.stdout) as RustEngineOutput

  // Independent pure-TypeScript dual-method cross-checks
  const t128 = verifySimpleD4TopologyTs('N128')
  const t256 = verifySimpleD4TopologyTs('N256_ISO')
  const t648 = verifySimpleD4TopologyTs('N648')
  let topoMatches = 0
  for (const [tsT, expectedN] of [
    [t128, 128],
    [t256, 256],
    [t648, 648],
  ] as const) {
    const rT = rust.part_a.topology_audits.find(
      (x) => x.kind === 'LOOPY_D4_SIMPLE' && x.site_count === expectedN,
    )
    if (
      rT !== undefined &&
      tsT.siteCount === rT.site_count &&
      tsT.distinctNeighbors === rT.distinct_neighbors_per_site &&
      tsT.parallelTwoCycles === 0 &&
      rT.parallel_two_cycle_count === 0 &&
      tsT.simpleEdges === rT.simple_edge_count &&
      tsT.simpleTriangles === rT.simple_triangle_count &&
      tsT.simpleTriangles === 32 * expectedN
    ) {
      topoMatches += 1
    }
  }

  const tsBetaBp = solveCriticalHorosphereBeta(24)
  const ir5Beta = computeIsometricRadialBeta(SHALLOW_FUNNEL_UV_BETA, RADIAL_SLAB_DEPTH_L5 - 1)
  const tsFreeLeafDis =
    1 - evaluateScaledModifiedBesselI(2, ir5Beta) / evaluateScaledModifiedBesselI(1, ir5Beta)

  const wD4 = (p0: number, p1: number, p2: number, p3: number): number => {
    const c = [Math.cos(p0), Math.cos(p1), Math.cos(p2), Math.cos(p3)]
    return (
      2 -
      (c[0]! * c[1]! + c[0]! * c[2]! + c[0]! * c[3]! + c[1]! * c[2]! + c[1]! * c[3]! + c[2]! * c[3]!) /
        3
    )
  }
  const doublerValues = [
    wD4(Math.PI, 0, 0, 0),
    wD4(Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2),
    wD4((2 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3, 0),
    wD4(Math.PI / 2, Math.PI / 2, 0, Math.PI),
    wD4(Math.PI, Math.PI, 0, 0),
  ]
  const d4MinDoublerW = Math.min(...doublerValues)
  const d4MaxBzW = Math.max(...doublerValues)

  const tsN8 = runIndependentTsN8D4OverlapParity(rust.part_c.ts_cross_parity_n8)
  const phaseDist = (a: number, b: number): number =>
    Math.hypot(Math.cos(a) - Math.cos(b), Math.sin(a) - Math.sin(b))

  return {
    rust,
    tsCrossCheck: {
      topologyExactMatchCount: topoMatches,
      besselBetaBpDiff: Math.abs(tsBetaBp - rust.part_a.bethe_peierls_beta_c_z24),
      freeLeafRadialDisorderDiff: Math.abs(
        tsFreeLeafDis - rust.part_a.exact_free_leaf_radial_disorder_ir5,
      ),
      d4MinDoublerW,
      d4MaxBzW,
      tsN8FreeMinAbsHwDiff: Math.abs(tsN8.freeMinAbsHw - rust.part_c.ts_cross_parity_n8.free_min_abs_hw),
      tsN8OverlapGwError: tsN8.gwErr,
      tsN8LogDetParityError: Math.abs(tsN8.logDet - rust.part_c.ts_cross_parity_n8.log_det),
      tsN8PhaseParityError: phaseDist(tsN8.phaseRad, rust.part_c.ts_cross_parity_n8.phase_rad),
    },
  }
}
