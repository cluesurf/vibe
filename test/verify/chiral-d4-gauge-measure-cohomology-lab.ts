#!/usr/bin/env tsx
// Fail-closed, strictly deterministic verification lab for:
//   - code/compute/physics/chiral-d4-gauge-measure-cohomology-rust/
//   - code/proof/Vibe/ChiralD4GaugeMeasureCohomology.lean
//
// Zero Math.random(), zero wall-clock timestamps on stdout (bit-identical across runs).

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { parseLeanDeclarations, scanStaticVacuity } from '../../task/check-lean-refuto'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

// ================================================================================================
// INDEPENDENT MATHEMATICAL RECOMPUTATION HELPERS (ZERO SHARED CODE WITH RUST)
// ================================================================================================

type Vec4 = readonly [number, number, number, number]
type Vec5 = readonly [number, number, number, number, number]

/** Construct the exact 24 nearest-neighbor vectors `+-e_mu +- e_nu` (`mu < nu`) of 4D `D_4`. */
function buildD4Vectors24(): Vec4[] {
  const vectors: Vec4[] = []
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      for (const sMu of [1, -1]) {
        for (const sNu of [1, -1]) {
          const entry: [number, number, number, number] = [0, 0, 0, 0]
          entry[mu] = sMu
          entry[nu] = sNu
          vectors.push(entry)
        }
      }
    }
  }
  return vectors
}

/** Construct the exact 8 nearest-neighbor axial vectors `+-e_mu` of 4D `Z^4`. */
function buildZ4Vectors8(): Vec4[] {
  const vectors: Vec4[] = []
  for (let mu = 0; mu < 4; mu++) {
    for (const sign of [1, -1]) {
      const entry: [number, number, number, number] = [0, 0, 0, 0]
      entry[mu] = sign
      vectors.push(entry)
    }
  }
  return vectors
}

function dot4(first: Vec4, second: Vec4): number {
  return (
    first[0] * second[0] +
    first[1] * second[1] +
    first[2] * second[2] +
    first[3] * second[3]
  )
}

function d4WilsonBandwidth(p: Vec4, d4Vectors: readonly Vec4[]): number {
  let sum = 0
  for (const vec of d4Vectors) {
    sum += 1 - Math.cos(dot4(vec, p))
  }
  return sum / 12
}

function z4WilsonBandwidth(p: Vec4, z4Vectors: readonly Vec4[]): number {
  let sum = 0
  for (const vec of z4Vectors) {
    sum += 1 - Math.cos(dot4(vec, p))
  }
  return sum / 2
}

/**
 * Compute `(mass(k), s_0(k), s_1(k), s_2(k), s_3(k))` for the continuum-normalized free 4D
 * Wilson-Dirac kernel `H_W(k) = gamma_5 (mass(k) I + i gamma . s(k))`.
 * Since `{gamma_mu, gamma_nu} = 2 delta_{mu nu}` and `{gamma_5, gamma_mu} = 0`,
 * `H_W(k)^2 = (mass(k)^2 + |s(k)|^2) I_4`, so `min_abs_hw^2 = mass^2 + |s|^2` exactly,
 * and `||[dP_n, dP_t]||_F = |d_n u ^ d_t u|` on the unit 4-sphere `u(k) = (mass, s) / E(k)`.
 */
function freeKernelVector5(
  latticeFamily: 'D4' | 'Z4',
  k: Vec4,
  rWilson: number,
  m0: number,
  d4Vectors: readonly Vec4[],
  z4Vectors: readonly Vec4[],
): Vec5 {
  if (latticeFamily === 'D4') {
    const mass = rWilson * d4WilsonBandwidth(k, d4Vectors) - m0
    const s: [number, number, number, number] = [0, 0, 0, 0]
    for (const vec of d4Vectors) {
      const sinDot = Math.sin(dot4(vec, k)) / 12
      s[0] += vec[0] * sinDot
      s[1] += vec[1] * sinDot
      s[2] += vec[2] * sinDot
      s[3] += vec[3] * sinDot
    }
    return [mass, s[0], s[1], s[2], s[3]]
  }
  const mass = rWilson * z4WilsonBandwidth(k, z4Vectors) - m0
  return [mass, Math.sin(k[0]), Math.sin(k[1]), Math.sin(k[2]), Math.sin(k[3])]
}

function freeMomentumObservables(
  latticeFamily: 'D4' | 'Z4',
  pNorm: number,
  nHat: Vec4,
  tHat: Vec4,
  rWilson: number,
  m0: number,
  d4Vectors: readonly Vec4[],
  z4Vectors: readonly Vec4[],
): { readonly dispSq: number; readonly curvatureFrob: number } {
  const k: Vec4 = [pNorm * nHat[0], pNorm * nHat[1], pNorm * nHat[2], pNorm * nHat[3]]
  const v0 = freeKernelVector5(latticeFamily, k, rWilson, m0, d4Vectors, z4Vectors)
  const dispSq =
    v0[0] * v0[0] + v0[1] * v0[1] + v0[2] * v0[2] + v0[3] * v0[3] + v0[4] * v0[4]

  // Exact analytic unit-sphere derivative via central difference at h = 1e-6 on S^4:
  const h = 1e-6
  const unit5 = (pt: Vec4): Vec5 => {
    const v = freeKernelVector5(latticeFamily, pt, rWilson, m0, d4Vectors, z4Vectors)
    const norm = Math.sqrt(
      v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3] + v[4] * v[4],
    )
    return [v[0] / norm, v[1] / norm, v[2] / norm, v[3] / norm, v[4] / norm]
  }
  const knp: Vec4 = [k[0] + h * nHat[0], k[1] + h * nHat[1], k[2] + h * nHat[2], k[3] + h * nHat[3]]
  const knm: Vec4 = [k[0] - h * nHat[0], k[1] - h * nHat[1], k[2] - h * nHat[2], k[3] - h * nHat[3]]
  const ktp: Vec4 = [k[0] + h * tHat[0], k[1] + h * tHat[1], k[2] + h * tHat[2], k[3] + h * tHat[3]]
  const ktm: Vec4 = [k[0] - h * tHat[0], k[1] - h * tHat[1], k[2] - h * tHat[2], k[3] - h * tHat[3]]
  const unp = unit5(knp)
  const unm = unit5(knm)
  const utp = unit5(ktp)
  const utm = unit5(ktm)
  const dn: Vec5 = [
    (unp[0] - unm[0]) / (2 * h),
    (unp[1] - unm[1]) / (2 * h),
    (unp[2] - unm[2]) / (2 * h),
    (unp[3] - unm[3]) / (2 * h),
    (unp[4] - unm[4]) / (2 * h),
  ]
  const dt: Vec5 = [
    (utp[0] - utm[0]) / (2 * h),
    (utp[1] - utm[1]) / (2 * h),
    (utp[2] - utm[2]) / (2 * h),
    (utp[3] - utm[3]) / (2 * h),
    (utp[4] - utm[4]) / (2 * h),
  ]
  const dnSq = dn[0] * dn[0] + dn[1] * dn[1] + dn[2] * dn[2] + dn[3] * dn[3] + dn[4] * dn[4]
  const dtSq = dt[0] * dt[0] + dt[1] * dt[1] + dt[2] * dt[2] + dt[3] * dt[3] + dt[4] * dt[4]
  const dnDotDt = dn[0] * dt[0] + dn[1] * dt[1] + dn[2] * dt[2] + dn[3] * dt[3] + dn[4] * dt[4]
  const wedgeSq = Math.max(0, dnSq * dtSq - dnDotDt * dnDotDt)
  return { dispSq, curvatureFrob: Math.sqrt(wedgeSq) }
}

/** Ordinary least squares linear slope matching `y = slope * x + intercept`. */
function ordinaryLeastSquaresSlope(xs: readonly number[], ys: readonly number[]): number {
  if (xs.length !== ys.length || xs.length < 2) {
    throw new Error(`gate_ols_input: invalid array lengths ${xs.length} vs ${ys.length}`)
  }
  const n = xs.length
  let sumX = 0
  let sumY = 0
  for (let i = 0; i < n; i++) {
    sumX += xs[i] ?? 0
    sumY += ys[i] ?? 0
  }
  const meanX = sumX / n
  const meanY = sumY / n
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i++) {
    const dx = (xs[i] ?? 0) - meanX
    const dy = (ys[i] ?? 0) - meanY
    sxx += dx * dx
    sxy += dx * dy
  }
  if (!(sxx > 1e-30)) {
    throw new Error('gate_ols_degenerate: zero x variance')
  }
  return sxy / sxx
}

function wrapAngleRad(angle: number): number {
  const twoPi = 2 * Math.PI
  let wrapped = ((((angle + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI
  if (wrapped <= -Math.PI) wrapped += twoPi
  return wrapped
}

function circularPhaseDistance(first: number, second: number): number {
  return Math.abs(wrapAngleRad(first - second))
}

interface MultipletSpecies {
  readonly charge: number
  readonly signedMultiplicity: number
  readonly isSu2Doublet: boolean
  readonly isSu3Triplet: boolean
}

const MULTIPLET_2D_3450: readonly MultipletSpecies[] = [
  { charge: 3, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 4, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 5, signedMultiplicity: -1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 0, signedMultiplicity: -1, isSu2Doublet: false, isSu3Triplet: false },
]

const MULTIPLET_2D_3440: readonly MultipletSpecies[] = [
  { charge: 3, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 4, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 4, signedMultiplicity: -1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 0, signedMultiplicity: -1, isSu2Doublet: false, isSu3Triplet: false },
]

const MULTIPLET_2D_SINGLE_Q3: readonly MultipletSpecies[] = [
  { charge: 3, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
]

// 4D Standard Model 16_L in integer 6Y units:
// Q_L: 6 Weyl at +1 (3 colors x 2 weak); u_R^c: 3 at -4; d_R^c: 3 at +2; L_L: 2 at -3; e_R^c: 1 at +6; nu_R^c: 1 at 0.
const MULTIPLET_4D_SM16: readonly MultipletSpecies[] = [
  { charge: 1, signedMultiplicity: 6, isSu2Doublet: true, isSu3Triplet: true },
  { charge: -4, signedMultiplicity: 3, isSu2Doublet: false, isSu3Triplet: true },
  { charge: 2, signedMultiplicity: 3, isSu2Doublet: false, isSu3Triplet: true },
  { charge: -3, signedMultiplicity: 2, isSu2Doublet: true, isSu3Triplet: false },
  { charge: 6, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
  { charge: 0, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
]

const MULTIPLET_4D_SM15_NO_ER: readonly MultipletSpecies[] = MULTIPLET_4D_SM16.filter(
  sp => sp.charge !== 6,
)

const MULTIPLET_4D_14_WEYL_NO_LL: readonly MultipletSpecies[] = MULTIPLET_4D_SM16.filter(
  sp => sp.charge !== -3,
)

const MULTIPLET_4D_13_WEYL_NO_UR: readonly MultipletSpecies[] = MULTIPLET_4D_SM16.filter(
  sp => sp.charge !== -4,
)

const MULTIPLET_4D_SINGLE_6Y6: readonly MultipletSpecies[] = [
  { charge: 6, signedMultiplicity: 1, isSu2Doublet: false, isSu3Triplet: false },
]

function anomalySumPower(species: readonly MultipletSpecies[], power: number): number {
  let total = 0
  for (const sp of species) {
    total += sp.signedMultiplicity * Math.pow(sp.charge, power)
  }
  return total
}

function anomalySumSu2Mixed(species: readonly MultipletSpecies[]): number {
  let total = 0
  for (const sp of species) {
    if (sp.isSu2Doublet) total += sp.signedMultiplicity * sp.charge
  }
  return total
}

function anomalySumSu3Mixed(species: readonly MultipletSpecies[]): number {
  let total = 0
  for (const sp of species) {
    if (sp.isSu3Triplet) total += sp.signedMultiplicity * sp.charge
  }
  return total
}

// ================================================================================================
// PAYLOAD INTERFACES (EXACT RUST JSON SCHEMA)
// ================================================================================================

interface TorusTopologyAudit {
  name: string
  lattice_family: string
  spacetime_dimension: number
  volume_sites: number
  degree_directed: number
  distinct_neighbors_per_site_minimum: number
  distinct_neighbors_per_site_maximum: number
  self_loops_total: number
  two_cycle_collisions_total: number
  strictly_simple_two_cycle_free: boolean
  shortest_cycle_length: number
  plaquette_count: number
}

interface BaseIdentityAudit {
  lattice_name: string
  matrix_dimension: number
  ginsparg_wilson_error: number
  projector_idempotence_error: number
  projector_hermiticity_error: number
  polar_vs_eig_sign_error: number
  lu_vs_qr_log_det_error: number
  lu_vs_qr_phase_error: number
  daleckii_krein_vs_fd_projector_deriv_error: number
  gl12_vs_gl8_homotopy_max_diff: number
  integrability_curvature_defect: number
  projector_gauge_curvature_identity_error: number
}

interface GaugeOrbitComparisonRow {
  multiplet_name: string
  anomaly_free: boolean
  raw_polar_frame_gauge_variation: number
  homotopy_corrected_gauge_variation: number
  homotopy_identity_cross_check_error: number
  cohomology_corrected_gauge_variation: number | null
  hodge_poisson_residual: number | null
  q1_global_anomaly_zero_mode: number
}

interface ModelCohomologyVerification {
  label: string
  topology: TorusTopologyAudit
  identities: BaseIdentityAudit
  gauge_orbit_comparisons: GaugeOrbitComparisonRow[]
}

interface AdmissibleToHaarRow {
  epsilon_label: string
  d4_epsilon_used: number | null
  z4_epsilon_used: number | null
  samples_per_lattice: number
  d4_max_plaquette_observed: number
  z4_max_plaquette_observed: number
  d4_raw_polar_sm16_rms: number
  d4_raw_polar_sm16_se: number
  z4_raw_polar_sm16_rms: number
  z4_raw_polar_sm16_se: number
  raw_polar_ratio_d4_over_z4: number
  d4_raw_orbit_variation_rms: number
  z4_raw_orbit_variation_rms: number
  d4_homotopy_orbit_residual_rms: number
  z4_homotopy_orbit_residual_rms: number
  d4_cohomology_orbit_residual_rms: number
  z4_cohomology_orbit_residual_rms: number
  homotopy_orbit_ratio_d4_over_z4: number
  d4_min_abs_hw_path: number
  z4_min_abs_hw_path: number
  d4_homotopy_crossing_fraction: number
  z4_homotopy_crossing_fraction: number
}

interface Wf4Rank4IsotropyAudit {
  vector_count: number
  rank2_max_error: number
  rank4_max_error: number
  z4_rank4_anisotropy_max_error: number
  exact_rank4_isotropic: boolean
}

interface IsotropyWavevectorRow {
  momentum_norm: number
  d4_axis_vs_face_dispersion_rel_anisotropy: number
  z4_axis_vs_face_dispersion_rel_anisotropy: number
  d4_axis_vs_face_curvature_rel_anisotropy: number
  z4_axis_vs_face_curvature_rel_anisotropy: number
  d4_axis_vs_diag_triality_exact_err: number
  z4_axis_vs_diag_dispersion_rel_anisotropy: number
  axis_vs_face_suppression_z4_over_d4: number
}

interface Wf4IsotropyScalingResult {
  tensor_audit: Wf4Rank4IsotropyAudit
  momentum_rows: IsotropyWavevectorRow[]
  d4_dispersion_loglog_slope: number
  z4_dispersion_loglog_slope: number
  d4_curvature_loglog_slope: number
  z4_curvature_loglog_slope: number
  d4_triality_axis_vs_diag_max_err: number
  real_space_v81_d4_sm16_anomaly_rms: number
  real_space_v81_z4_sm16_anomaly_rms: number
  real_space_v81_anomaly_ratio_z4_over_d4: number
}

interface U1SectorAudit {
  lattice_name: string
  lattice_family: string
  volume_sites: number
  target_q: number
  measured_index_q: number
  ginsparg_wilson_error: number
  background_min_abs_hw: number
  perturbed_min_abs_hw_path: number
  sector_stayed_constant: boolean
  gl12_vs_gl8_max_diff: number
  sector_integrability_defect: number
  topology_wall_delta_max: number
}

interface Su2BpstSectorAudit {
  lattice_name: string
  lattice_family: string
  volume_sites: number
  overlap_mass_m0: number
  measured_doublet_index_q: number
  anti_instanton_index_q: number
  ginsparg_wilson_error: number
  background_min_abs_hw: number
  perturbed_min_abs_hw_path: number
  sector_stayed_constant: boolean
  sector_integrability_defect: number
  topology_wall_delta_max: number
  sm16_q1_global_anomaly_sum: number
  anom14_no_ll_q1_global_anomaly_sum: number
  sm16_homotopy_orbit_defect_constant_alpha: number
  anom14_no_ll_homotopy_orbit_defect_constant_alpha: number
  sm16_homotopy_orbit_defect_inhomogeneous: number
  sm15_no_er_homotopy_orbit_defect_inhomogeneous: number
  anom14_no_ll_homotopy_orbit_defect_inhomogeneous: number
  sm16_cohomology_orbit_defect_inhomogeneous: number | null
  sm16_hodge_poisson_residual: number | null
}

interface NonAbelianEpsilonRow {
  u1_amplitude_epsilon: number
  d4_sm16_orbit_defect: number
  d4_anom14_no_ll_orbit_defect: number
  d4_single_ql_orbit_defect: number
  z4_sm16_orbit_defect: number
  z4_anom14_no_ll_orbit_defect: number
  z4_single_ql_orbit_defect: number
  sm16_defect_ratio_d4_over_z4: number
  d4_min_abs_hw: number
  z4_min_abs_hw: number
}

interface NonAbelianObstructionResult {
  d4_lattice_name: string
  z4_lattice_name: string
  d4_w8_pure_su2_real_structure_imag_err: number
  z4_w8_pure_su2_real_structure_imag_err: number
  d4_nonabelian_integrability_defect: number
  z4_nonabelian_integrability_defect: number
  epsilon_sweep: NonAbelianEpsilonRow[]
  d4_sm16_loglog_slope: number
  d4_anom14_loglog_slope: number
  z4_sm16_loglog_slope: number
  z4_anom14_loglog_slope: number
}

interface LocalityShellRow {
  graph_distance: number
  mean_euclidean_distance: number
  link_count_in_shell: number
  max_abs_dj_du: number
  rms_abs_dj_du: number
  max_abs_omega: number
  rms_abs_omega: number
}

interface SpatialLocalityProfile {
  label: string
  lattice_name: string
  direct_fd_spot_check_max_rel_err: number
  shells: LocalityShellRow[]
  fitted_dj_du_decay_length_xi: number
  fitted_omega_decay_length_xi: number
  dj_du_tail_ratio_far_over_origin: number
  omega_tail_ratio_far_over_origin: number
}

interface Pi4DeformationRow {
  g1_coupling: number
  min_abs_hw_along_path: number
  single_doublet_ql_phase_rad: number
  single_doublet_ql_re: number
  single_doublet_ql_im: number
  single_doublet_ll_phase_rad: number
  three_doublets_ql_phase_rad: number
  three_doublets_ql_im_abs: number
  sm_four_doublets_phase_rad: number
  sm_four_doublets_re: number
  sm_four_doublets_im_abs: number
  hopf_ablated_control_phase_rad: number
}

interface Pi4ComplexDeformationResult {
  lattice_name: string
  m_steps: number
  m0_used: number
  g1_sweep: Pi4DeformationRow[]
  g1_zero_single_doublet_exact_minus_one_err: number
  g1_zero_sm_four_doublets_exact_plus_one_err: number
  g1_zero_ablated_control_exact_plus_one_err: number
  single_doublet_im_loglog_slope: number
  sm_four_doublets_im_loglog_slope: number
}

interface ChiralLabPayload {
  crate_name: string
  mode: string
  deterministic_parallel_aggregation: boolean
  wilson_parameter_r: number
  overlap_mass_m0: number
  pillar_1_abelian_homotopy_and_isotropy: {
    model_2d_z2_l4: ModelCohomologyVerification
    model_4d_d4_v81: ModelCohomologyVerification
    model_4d_z4_v81: ModelCohomologyVerification
    admissible_to_haar_v81: AdmissibleToHaarRow[]
    wf4_isotropy_scaling: Wf4IsotropyScalingResult
  }
  pillar_2_nonzero_q_sectors: {
    u1_sectors: U1SectorAudit[]
    bpst_m0_1_0_d4_v81_resolved_q: number
    bpst_m0_1_0_z4_v81_max_resolved_q: number
    su2_bpst_d4_v81: Su2BpstSectorAudit
    su2_bpst_z4_v81: Su2BpstSectorAudit
    bpst_gap_ratio_d4_over_z4_v81: number
    bpst_delta_max_ratio_d4_over_z4_v81: number
  }
  pillar_3_electroweak_locality_and_pi4: {
    nonabelian_obstruction: NonAbelianObstructionResult
    locality_abelian_d4_v81: SpatialLocalityProfile
    locality_abelian_z4_v81: SpatialLocalityProfile
    locality_electroweak_d4_v32: SpatialLocalityProfile
    locality_electroweak_z4_v32: SpatialLocalityProfile
    pi4_complex_deformation: Pi4ComplexDeformationResult
  }
}

// ================================================================================================
// INDEPENDENT ALGEBRAIC & GEOMETRIC PRE-CHECK (ZERO DEPENDENCY ON JSON PAYLOAD)
// ================================================================================================

interface IndependentGeometryReference {
  readonly d4Vectors: readonly Vec4[]
  readonly z4Vectors: readonly Vec4[]
  readonly d4Rank2MaxErr: number
  readonly d4Rank4MaxErr: number
  readonly z4Rank4AnisoMaxErr: number
  readonly checks: number
}

function runIndependentAlgebraAndGeometryAudit(): IndependentGeometryReference {
  let checks = 0
  const check = (cond: boolean, message: string): void => {
    if (!cond) throw new Error(message)
    checks += 1
  }

  const d4Vectors = buildD4Vectors24()
  const z4Vectors = buildZ4Vectors8()
  check(d4Vectors.length === 24, 'gate_indep_d4_count')
  check(z4Vectors.length === 8, 'gate_indep_z4_count')

  for (const vec of d4Vectors) {
    const normSq = dot4(vec, vec)
    const coordSum = vec[0] + vec[1] + vec[2] + vec[3]
    check(normSq === 2 && Math.abs(coordSum) % 2 === 0, 'gate_indep_d4_vector_norm_and_parity')
  }
  for (const vec of z4Vectors) {
    check(dot4(vec, vec) === 1, 'gate_indep_z4_vector_norm')
  }

  // Exact rank-2 and rank-4 spherical 5-design isotropy tensors on D_4 vs Z^4:
  let d4Rank2MaxErr = 0
  let z4Rank2MaxErr = 0
  let d4Rank4MaxErr = 0
  let z4Rank4AnisoMaxErr = 0
  let d4_0000 = 0
  let d4_0011 = 0
  let z4_0000 = 0
  let z4_0011 = 0

  for (let mu = 0; mu < 4; mu++) {
    for (let nu = 0; nu < 4; nu++) {
      let s2D4 = 0
      let s2Z4 = 0
      for (const v of d4Vectors) s2D4 += (v[mu] ?? 0) * (v[nu] ?? 0)
      for (const v of z4Vectors) s2Z4 += (v[mu] ?? 0) * (v[nu] ?? 0)
      const deltaMuNu = mu === nu ? 1 : 0
      d4Rank2MaxErr = Math.max(d4Rank2MaxErr, Math.abs(s2D4 - 12 * deltaMuNu))
      z4Rank2MaxErr = Math.max(z4Rank2MaxErr, Math.abs(s2Z4 - 2 * deltaMuNu))

      for (let rho = 0; rho < 4; rho++) {
        for (let sig = 0; sig < 4; sig++) {
          let s4D4 = 0
          let s4Z4 = 0
          for (const v of d4Vectors) {
            s4D4 += (v[mu] ?? 0) * (v[nu] ?? 0) * (v[rho] ?? 0) * (v[sig] ?? 0)
          }
          for (const v of z4Vectors) {
            s4Z4 += (v[mu] ?? 0) * (v[nu] ?? 0) * (v[rho] ?? 0) * (v[sig] ?? 0)
          }
          if (mu === 0 && nu === 0 && rho === 0 && sig === 0) {
            d4_0000 = s4D4
            z4_0000 = s4Z4
          }
          if (mu === 0 && nu === 0 && rho === 1 && sig === 1) {
            d4_0011 = s4D4
            z4_0011 = s4Z4
          }
          const d = (a: number, b: number): number => (a === b ? 1 : 0)
          const iso = d(mu, nu) * d(rho, sig) + d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho)
          d4Rank4MaxErr = Math.max(d4Rank4MaxErr, Math.abs(s4D4 - 4 * iso))
          z4Rank4AnisoMaxErr = Math.max(z4Rank4AnisoMaxErr, Math.abs(s4Z4 - (2 / 3) * iso))
        }
      }
    }
  }

  check(d4Rank2MaxErr === 0 && z4Rank2MaxErr === 0, 'gate_indep_rank2_isotropy')
  check(
    d4Rank4MaxErr === 0 && d4_0000 === 12 && d4_0011 === 4 && d4_0000 === 3 * d4_0011,
    'gate_indep_d4_rank4_3_to_1',
  )
  check(
    z4_0000 === 2 && z4_0011 === 0 && Math.abs(z4Rank4AnisoMaxErr - 2 / 3) < 1e-14,
    'gate_indep_z4_rank4_anisotropy_2_to_0',
  )

  // Verify exact O(4) quartic polynomial contraction sum_i (d_i . v)^4 = 12 |v|^4:
  const testVectors: readonly Vec4[] = [
    [1, 0, 0, 0],
    [Math.SQRT1_2, Math.SQRT1_2, 0, 0],
    [0.5, 0.5, 0.5, 0.5],
    [0.3, -0.7, 0.5, 0.4],
  ]
  for (const tv of testVectors) {
    let quartic = 0
    for (const d of d4Vectors) {
      const dp = dot4(d, tv)
      quartic += dp * dp * dp * dp
    }
    const vSq = dot4(tv, tv)
    check(Math.abs(quartic - 12 * vSq * vSq) < 1e-12, 'gate_indep_o4_quartic_contraction')
  }

  // Exact Wilson bandwidth bounds & attainment on D_4 ([0, 8/3]) vs Z^4 ([0, 8]):
  check(Math.abs(d4WilsonBandwidth([0, 0, 0, 0], d4Vectors)) < 1e-15, 'gate_indep_bw_d4_zero')
  check(
    Math.abs(d4WilsonBandwidth([0, 0, Math.PI, Math.PI], d4Vectors) - 8 / 3) < 1e-14,
    'gate_indep_bw_d4_max_8_over_3',
  )
  check(
    Math.abs(d4WilsonBandwidth([Math.PI, 0, 0, 0], d4Vectors) - 2) < 1e-14,
    'gate_indep_bw_d4_doubler_2',
  )
  check(Math.abs(z4WilsonBandwidth([0, 0, 0, 0], z4Vectors)) < 1e-15, 'gate_indep_bw_z4_zero')
  check(
    Math.abs(z4WilsonBandwidth([Math.PI, Math.PI, Math.PI, Math.PI], z4Vectors) - 8) < 1e-14,
    'gate_indep_bw_z4_max_8',
  )
  check(
    Math.abs(z4WilsonBandwidth([Math.PI, 0, 0, 0], z4Vectors) - 2) < 1e-14,
    'gate_indep_bw_z4_doubler_2',
  )

  // Verify all 16 {0, pi}^4 Brillouin corners and dense grid bounds:
  for (let mask = 0; mask < 16; mask++) {
    const corner: Vec4 = [
      (mask & 1) !== 0 ? Math.PI : 0,
      (mask & 2) !== 0 ? Math.PI : 0,
      (mask & 4) !== 0 ? Math.PI : 0,
      (mask & 8) !== 0 ? Math.PI : 0,
    ]
    const wD4 = d4WilsonBandwidth(corner, d4Vectors)
    const wZ4 = z4WilsonBandwidth(corner, z4Vectors)
    check(wD4 >= -1e-14 && wD4 <= 8 / 3 + 1e-14, 'gate_indep_bw_d4_corner_bound')
    check(wZ4 >= -1e-14 && wZ4 <= 8 + 1e-14, 'gate_indep_bw_z4_corner_bound')
    if (mask !== 0 && mask !== 15) {
      check(wD4 >= 2 - 1e-14, 'gate_indep_bw_d4_nontrivial_corner_floor')
    }
    if (mask !== 0) {
      check(wZ4 >= 2 - 1e-14, 'gate_indep_bw_z4_nonzero_corner_floor')
    }
  }
  const gridSteps = 6
  let gridMaxD4 = 0
  let gridMaxZ4 = 0
  for (let i0 = 0; i0 < gridSteps; i0++) {
    for (let i1 = 0; i1 < gridSteps; i1++) {
      for (let i2 = 0; i2 < gridSteps; i2++) {
        for (let i3 = 0; i3 < gridSteps; i3++) {
          const pt: Vec4 = [
            (Math.PI * i0) / (gridSteps - 1),
            (Math.PI * i1) / (gridSteps - 1),
            (Math.PI * i2) / (gridSteps - 1),
            (Math.PI * i3) / (gridSteps - 1),
          ]
          const wD4 = d4WilsonBandwidth(pt, d4Vectors)
          const wZ4 = z4WilsonBandwidth(pt, z4Vectors)
          check(wD4 >= -1e-14 && wD4 <= 8 / 3 + 1e-14, 'gate_indep_bw_d4_grid_bound')
          check(wZ4 >= -1e-14 && wZ4 <= 8 + 1e-14, 'gate_indep_bw_z4_grid_bound')
          gridMaxD4 = Math.max(gridMaxD4, wD4)
          gridMaxZ4 = Math.max(gridMaxZ4, wZ4)
        }
      }
    }
  }
  check(
    Math.abs(gridMaxZ4 / gridMaxD4 - 3) < 1e-12 &&
      Math.abs((gridMaxZ4 - 2) / (gridMaxD4 - 2) - 9) < 1e-12,
    'gate_indep_bw_ratios_3x_and_9x',
  )

  // Exact on-site diagonal shift at (r_W, m_0) = (1, 1): (2 r_W - m_0) / (4 r_W - m_0) = 1/3:
  const center: Vec4 = [Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2]
  const wCenterD4 = d4WilsonBandwidth(center, d4Vectors)
  const wCenterZ4 = z4WilsonBandwidth(center, z4Vectors)
  check(
    Math.abs(wCenterD4 - 2) < 1e-14 &&
      Math.abs(wCenterZ4 - 4) < 1e-14 &&
      Math.abs((wCenterD4 * 1 - 1) / (wCenterZ4 * 1 - 1) - 1 / 3) < 1e-14,
    'gate_indep_onsite_diagonal_shift_one_third',
  )

  // Exact independent anomaly-cancellation algebra across all 2D & 4D multiplets and controls:
  check(
    anomalySumPower(MULTIPLET_2D_3450, 2) === 0 &&
      anomalySumPower(MULTIPLET_2D_3440, 2) === 9 &&
      anomalySumPower(MULTIPLET_2D_SINGLE_Q3, 2) === 9,
    'gate_indep_anomaly_2d_sums',
  )
  check(
    anomalySumPower(MULTIPLET_4D_SM16, 1) === 0 &&
      anomalySumPower(MULTIPLET_4D_SM16, 3) === 0 &&
      anomalySumSu2Mixed(MULTIPLET_4D_SM16) === 0 &&
      anomalySumSu3Mixed(MULTIPLET_4D_SM16) === 0,
    'gate_indep_anomaly_sm16_exact_zero',
  )
  check(
    anomalySumPower(MULTIPLET_4D_SM15_NO_ER, 1) === -6 &&
      anomalySumPower(MULTIPLET_4D_SM15_NO_ER, 3) === -216 &&
      anomalySumPower(MULTIPLET_4D_SINGLE_6Y6, 3) === 216,
    'gate_indep_anomaly_sm15_and_single_weyl',
  )
  check(
    anomalySumPower(MULTIPLET_4D_14_WEYL_NO_LL, 1) === 6 &&
      anomalySumPower(MULTIPLET_4D_14_WEYL_NO_LL, 3) === 54 &&
      anomalySumSu2Mixed(MULTIPLET_4D_14_WEYL_NO_LL) === 6 &&
      anomalySumSu3Mixed(MULTIPLET_4D_13_WEYL_NO_UR) === 12,
    'gate_indep_anomaly_14w_and_13w_controls',
  )

  return {
    d4Vectors,
    z4Vectors,
    d4Rank2MaxErr,
    d4Rank4MaxErr,
    z4Rank4AnisoMaxErr,
    checks,
  }
}

// ================================================================================================
// FAIL-CLOSED PAYLOAD AUDITOR (RETURNS EXACT ASSERTION COUNT)
// ================================================================================================

function validatePayload(
  data: ChiralLabPayload,
  isFull: boolean,
  geom: IndependentGeometryReference,
): number {
  let checks = 0
  const check = (cond: boolean, message: string): void => {
    if (!cond) throw new Error(message)
    checks += 1
  }

  check(
    data.crate_name === 'chiral-d4-gauge-measure-cohomology-rust',
    `gate_crate_name: unexpected ${data.crate_name}`,
  )
  check(data.mode === (isFull ? 'full' : 'smoke'), `gate_mode: unexpected mode ${data.mode}`)
  check(data.deterministic_parallel_aggregation === true, 'gate_deterministic_parallel_aggregation')
  check(
    Math.abs(data.wilson_parameter_r - 1.0) < 1e-12 && Math.abs(data.overlap_mass_m0 - 1.0) < 1e-12,
    'gate_canonical_r_and_m0',
  )
  // On-site diagonal shift ratio at the payload's (r_W, m_0):
  check(
    Math.abs(
      (2 * data.wilson_parameter_r - data.overlap_mass_m0) /
        (4 * data.wilson_parameter_r - data.overlap_mass_m0) -
        1 / 3,
    ) < 1e-12,
    'gate_payload_onsite_diagonal_shift_ratio',
  )

  // ----------------------------------------------------------------------------------------------
  // PILLAR 1: ABELIAN HOMOTOPY, LOCAL COHOMOLOGY, ADMISSIBLE-TO-HAAR SWEEP, AND W(F_4) ISOTROPY
  // ----------------------------------------------------------------------------------------------
  const p1 = data.pillar_1_abelian_homotopy_and_isotropy

  const auditModel = (
    model: ModelCohomologyVerification,
    expectedFamily: string,
    expectedDim: number,
    expectedVol: number,
    expectedDeg: number,
    expectedPlaqs: number,
    expectedShortestCycle: number,
    expectedMatDim: number,
    expectedZeroModes: Record<string, { readonly anomalyFree: boolean; readonly q1ZeroMode: number }>,
  ): void => {
    const topo = model.topology
    check(
      topo.lattice_family === expectedFamily &&
        topo.spacetime_dimension === expectedDim &&
        topo.volume_sites === expectedVol &&
        topo.degree_directed === expectedDeg &&
        topo.distinct_neighbors_per_site_minimum === expectedDeg &&
        topo.distinct_neighbors_per_site_maximum === expectedDeg &&
        topo.self_loops_total === 0 &&
        topo.two_cycle_collisions_total === 0 &&
        topo.strictly_simple_two_cycle_free &&
        topo.shortest_cycle_length === expectedShortestCycle &&
        topo.plaquette_count === expectedPlaqs,
      `gate_p1_topology: ${model.label}`,
    )

    const id = model.identities
    check(id.matrix_dimension === expectedMatDim, `gate_p1_identities_dim: ${id.lattice_name}`)
    check(
      id.ginsparg_wilson_error < 1e-12 &&
        id.projector_idempotence_error < 1e-12 &&
        id.projector_hermiticity_error < 1e-12,
      `gate_p1_identities_gw: ${id.lattice_name} gw=${id.ginsparg_wilson_error}`,
    )
    check(
      id.polar_vs_eig_sign_error < 1e-12 &&
        id.lu_vs_qr_log_det_error < 1e-12 &&
        id.lu_vs_qr_phase_error < 1e-12,
      `gate_p1_identities_polar_lu_qr: ${id.lattice_name}`,
    )
    check(
      id.daleckii_krein_vs_fd_projector_deriv_error < 1e-8,
      `gate_p1_identities_dk_vs_fd: ${id.lattice_name} err=${id.daleckii_krein_vs_fd_projector_deriv_error}`,
    )
    check(
      id.gl12_vs_gl8_homotopy_max_diff < 1e-12,
      `gate_p1_identities_gl12_vs_gl8: ${id.lattice_name} diff=${id.gl12_vs_gl8_homotopy_max_diff}`,
    )
    check(
      id.integrability_curvature_defect < 1e-8,
      `gate_p1_identities_integrability: ${id.lattice_name} defect=${id.integrability_curvature_defect}`,
    )
    check(
      id.projector_gauge_curvature_identity_error < 1e-12,
      `gate_p1_identities_gauge_curvature: ${id.lattice_name} err=${id.projector_gauge_curvature_identity_error}`,
    )

    check(
      model.gauge_orbit_comparisons.length === Object.keys(expectedZeroModes).length,
      `gate_p1_orbit_count: ${model.label}`,
    )
    let anomalyFreeHom = 0
    for (const row of model.gauge_orbit_comparisons) {
      const spec = expectedZeroModes[row.multiplet_name]
      check(spec !== undefined, `gate_p1_orbit_known_multiplet: ${row.multiplet_name}`)
      if (spec === undefined) continue
      check(
        row.anomaly_free === spec.anomalyFree,
        `gate_p1_orbit_anomaly_flag: ${row.multiplet_name}`,
      )
      check(
        Math.abs(row.q1_global_anomaly_zero_mode - spec.q1ZeroMode) < 1e-12,
        `gate_p1_orbit_q1_zero_mode: ${row.multiplet_name} got=${row.q1_global_anomaly_zero_mode} expected=${spec.q1ZeroMode}`,
      )
      check(
        row.homotopy_identity_cross_check_error < 1e-5,
        `gate_p1_orbit_homotopy_crosscheck: ${row.multiplet_name}`,
      )
      if (spec.anomalyFree) {
        anomalyFreeHom = row.homotopy_corrected_gauge_variation
        check(
          row.cohomology_corrected_gauge_variation !== null &&
            row.cohomology_corrected_gauge_variation < 1e-12 &&
            row.hodge_poisson_residual !== null &&
            row.hodge_poisson_residual < 1e-12,
          `gate_p1_anomaly_free_hodge_exact: ${row.multiplet_name}`,
        )
      } else {
        check(
          row.cohomology_corrected_gauge_variation === null &&
            row.hodge_poisson_residual === null,
          `gate_p1_anomalous_must_refuse_hodge: ${row.multiplet_name}`,
        )
        check(
          row.homotopy_corrected_gauge_variation > 1e-6 &&
            row.raw_polar_frame_gauge_variation > 1e-6,
          `gate_p1_anomalous_nonzero_orbit_variation: ${row.multiplet_name}`,
        )
      }
    }
    for (const row of model.gauge_orbit_comparisons) {
      if (!row.anomaly_free) {
        check(
          row.homotopy_corrected_gauge_variation > 100 * anomalyFreeHom,
          `gate_p1_anomalous_dominates_anomaly_free: ${row.multiplet_name}`,
        )
      }
    }
  }

  // Cross-check every q1_zero_mode directly from our independent multiplet definitions!
  auditModel(p1.model_2d_z2_l4, 'Z2', 2, 16, 4, 16, 4, 32, {
    '2d_3450_anomaly_free': {
      anomalyFree: true,
      q1ZeroMode: -anomalySumPower(MULTIPLET_2D_3450, 2),
    },
    '2d_3440_anomalous': {
      anomalyFree: false,
      q1ZeroMode: -anomalySumPower(MULTIPLET_2D_3440, 2),
    },
    '2d_single_weyl_q3': {
      anomalyFree: false,
      q1ZeroMode: -anomalySumPower(MULTIPLET_2D_SINGLE_Q3, 2),
    },
  })
  auditModel(p1.model_4d_d4_v81, 'D4', 4, 81, 24, 2592, 3, 324, {
    '4d_sm16_anomaly_free': {
      anomalyFree: true,
      q1ZeroMode: -anomalySumPower(MULTIPLET_4D_SM16, 3),
    },
    '4d_sm15_no_er_anomalous': {
      anomalyFree: false,
      q1ZeroMode: -anomalySumPower(MULTIPLET_4D_SM15_NO_ER, 3),
    },
    '4d_single_weyl_6y6': {
      anomalyFree: false,
      q1ZeroMode: -anomalySumPower(MULTIPLET_4D_SINGLE_6Y6, 3),
    },
  })
  auditModel(p1.model_4d_z4_v81, 'Z4', 4, 81, 8, 486, 3, 324, {
    '4d_sm16_anomaly_free': {
      anomalyFree: true,
      q1ZeroMode: -anomalySumPower(MULTIPLET_4D_SM16, 3),
    },
    '4d_sm15_no_er_anomalous': {
      anomalyFree: false,
      q1ZeroMode: -anomalySumPower(MULTIPLET_4D_SM15_NO_ER, 3),
    },
    '4d_single_weyl_6y6': {
      anomalyFree: false,
      q1ZeroMode: -anomalySumPower(MULTIPLET_4D_SINGLE_6Y6, 3),
    },
  })

  // Admissible-to-rough-Haar sweep on V = 81:
  const expectedSweepLabels = [
    'adm_0.10',
    'adm_0.30',
    'adm_0.60',
    'adm_0.80',
    'near_crit_1.40',
    'near_crit_1.80',
    'rough_haar_inf',
  ]
  const areaRatio = Math.sqrt(3) / 2
  check(
    p1.admissible_to_haar_v81.length === expectedSweepLabels.length,
    'gate_p1_sweep_row_count',
  )
  for (let i = 0; i < expectedSweepLabels.length; i++) {
    const row = p1.admissible_to_haar_v81[i]
    const expectedLabel = expectedSweepLabels[i]
    check(row !== undefined && row.epsilon_label === expectedLabel, `gate_p1_sweep_label_${i}`)
    if (row === undefined) continue
    check(
      row.samples_per_lattice === (isFull ? 8 : 2),
      `gate_p1_sweep_samples_${row.epsilon_label}`,
    )
    if (row.z4_raw_polar_sm16_rms > 1e-15) {
      check(
        Math.abs(
          row.raw_polar_ratio_d4_over_z4 - row.d4_raw_polar_sm16_rms / row.z4_raw_polar_sm16_rms,
        ) < 1e-11,
        `gate_p1_sweep_raw_ratio_${row.epsilon_label}`,
      )
    }
    if (row.z4_homotopy_orbit_residual_rms > 1e-15) {
      check(
        Math.abs(
          row.homotopy_orbit_ratio_d4_over_z4 -
            row.d4_homotopy_orbit_residual_rms / row.z4_homotopy_orbit_residual_rms,
        ) < 1e-11,
        `gate_p1_sweep_hom_ratio_${row.epsilon_label}`,
      )
    }
    if (row.epsilon_label === 'rough_haar_inf') {
      check(
        row.d4_epsilon_used === null && row.z4_epsilon_used === null,
        'gate_p1_rough_haar_null_epsilon',
      )
      check(
        row.d4_max_plaquette_observed > 1.9 && row.z4_max_plaquette_observed > 1.9,
        'gate_p1_rough_haar_plaquette_saturation',
      )
    } else {
      check(
        row.d4_epsilon_used !== null &&
          row.z4_epsilon_used !== null &&
          Math.abs(row.d4_epsilon_used - areaRatio * row.z4_epsilon_used) < 1e-12,
        `gate_p1_sweep_area_flux_matching_${row.epsilon_label}`,
      )
      if (row.d4_epsilon_used !== null && row.z4_epsilon_used !== null) {
        check(
          row.d4_max_plaquette_observed <= row.d4_epsilon_used + 1e-9 &&
            row.z4_max_plaquette_observed <= row.z4_epsilon_used + 1e-9,
          `gate_p1_sweep_admissibility_respected_${row.epsilon_label}`,
        )
      }
      if (row.epsilon_label.startsWith('adm_')) {
        check(
          row.d4_cohomology_orbit_residual_rms < 1e-11 &&
            row.z4_cohomology_orbit_residual_rms < 1e-11 &&
            row.d4_min_abs_hw_path > 0.8 &&
            row.z4_min_abs_hw_path > 0.75 &&
            row.d4_min_abs_hw_path > row.z4_min_abs_hw_path &&
            row.d4_raw_polar_sm16_rms < row.z4_raw_polar_sm16_rms &&
            row.d4_homotopy_crossing_fraction === 0 &&
            row.z4_homotopy_crossing_fraction === 0,
          `gate_p1_admissible_window_clean_${row.epsilon_label}`,
        )
      } else {
        check(
          row.d4_min_abs_hw_path > row.z4_min_abs_hw_path &&
            row.d4_raw_polar_sm16_rms < row.z4_raw_polar_sm16_rms,
          `gate_p1_near_crit_d4_advantage_${row.epsilon_label}`,
        )
      }
    }
  }
  // Paired rough-Haar negative control vs smooth admissible baseline:
  const adm010 = p1.admissible_to_haar_v81[0]
  const roughHaar = p1.admissible_to_haar_v81[6]
  check(
    adm010 !== undefined &&
      roughHaar !== undefined &&
      roughHaar.d4_min_abs_hw_path < 0.6 * adm010.d4_min_abs_hw_path &&
      roughHaar.z4_min_abs_hw_path < 0.6 * adm010.z4_min_abs_hw_path,
    'gate_p1_rough_haar_gap_collapse: rough Haar negative control must show spectral gap collapse',
  )
  check(
    roughHaar !== undefined &&
      (roughHaar.d4_homotopy_crossing_fraction > 0 ||
        roughHaar.d4_cohomology_orbit_residual_rms > 1e-4) &&
      (roughHaar.z4_homotopy_crossing_fraction > 0 ||
        roughHaar.z4_cohomology_orbit_residual_rms > 1e-4),
    'gate_p1_rough_haar_cohomology_breakdown: rough Haar must break smooth cohomology or cross topology wall',
  )

  // W(F_4) rank-4 isotropy tensor & independent momentum-space O(a^4) vs O(a^2) recomputation:
  const iso = p1.wf4_isotropy_scaling
  check(
    iso.tensor_audit.vector_count === 24 &&
      iso.tensor_audit.rank2_max_error === geom.d4Rank2MaxErr &&
      iso.tensor_audit.rank4_max_error === geom.d4Rank4MaxErr &&
      Math.abs(iso.tensor_audit.z4_rank4_anisotropy_max_error - geom.z4Rank4AnisoMaxErr) < 1e-12 &&
      iso.tensor_audit.exact_rank4_isotropic === true,
    'gate_p1_wf4_tensor_audit: mismatch against independent D_4 vs Z^4 rank-4 tensor calculation',
  )

  const nAxis: Vec4 = [1, 0, 0, 0]
  const tAxis: Vec4 = [0, 1, 0, 0]
  const nFace: Vec4 = [Math.SQRT1_2, Math.SQRT1_2, 0, 0]
  const tFace: Vec4 = [Math.SQRT1_2, -Math.SQRT1_2, 0, 0]
  const nDiag: Vec4 = [0.5, 0.5, 0.5, 0.5]
  const tDiag: Vec4 = [0.5, -0.5, 0.5, -0.5]

  check(iso.momentum_rows.length === 4, 'gate_p1_wf4_momentum_row_count')
  const logP: number[] = []
  const logD4Disp: number[] = []
  const logZ4Disp: number[] = []
  const logD4Curv: number[] = []
  const logZ4Curv: number[] = []
  let recomputedTrialityMax = 0

  for (const row of iso.momentum_rows) {
    const pNorm = row.momentum_norm
    const d4Axis = freeMomentumObservables(
      'D4',
      pNorm,
      nAxis,
      tAxis,
      data.wilson_parameter_r,
      data.overlap_mass_m0,
      geom.d4Vectors,
      geom.z4Vectors,
    )
    const d4Face = freeMomentumObservables(
      'D4',
      pNorm,
      nFace,
      tFace,
      data.wilson_parameter_r,
      data.overlap_mass_m0,
      geom.d4Vectors,
      geom.z4Vectors,
    )
    const d4Diag = freeMomentumObservables(
      'D4',
      pNorm,
      nDiag,
      tDiag,
      data.wilson_parameter_r,
      data.overlap_mass_m0,
      geom.d4Vectors,
      geom.z4Vectors,
    )
    const z4Axis = freeMomentumObservables(
      'Z4',
      pNorm,
      nAxis,
      tAxis,
      data.wilson_parameter_r,
      data.overlap_mass_m0,
      geom.d4Vectors,
      geom.z4Vectors,
    )
    const z4Face = freeMomentumObservables(
      'Z4',
      pNorm,
      nFace,
      tFace,
      data.wilson_parameter_r,
      data.overlap_mass_m0,
      geom.d4Vectors,
      geom.z4Vectors,
    )
    const z4Diag = freeMomentumObservables(
      'Z4',
      pNorm,
      nDiag,
      tDiag,
      data.wilson_parameter_r,
      data.overlap_mass_m0,
      geom.d4Vectors,
      geom.z4Vectors,
    )

    const refD4DispRel = Math.abs(d4Axis.dispSq - d4Face.dispSq) / (pNorm * pNorm)
    const refZ4DispRel = Math.abs(z4Axis.dispSq - z4Face.dispSq) / (pNorm * pNorm)
    const refD4CurvRel =
      Math.abs(d4Axis.curvatureFrob - d4Face.curvatureFrob) / Math.max(d4Axis.curvatureFrob, 1e-12)
    const refZ4CurvRel =
      Math.abs(z4Axis.curvatureFrob - z4Face.curvatureFrob) / Math.max(z4Axis.curvatureFrob, 1e-12)
    const refZ4DiagRel = Math.abs(z4Axis.dispSq - z4Diag.dispSq) / (pNorm * pNorm)
    const refTriality = Math.abs(d4Axis.dispSq - d4Diag.dispSq)
    const refSupp = refZ4DispRel / Math.max(refD4DispRel, 1e-16)

    const jsonSupp =
      row.z4_axis_vs_face_dispersion_rel_anisotropy /
      Math.max(row.d4_axis_vs_face_dispersion_rel_anisotropy, 1e-16)

    check(
      Math.abs(row.d4_axis_vs_face_dispersion_rel_anisotropy - refD4DispRel) < 1e-12 &&
        Math.abs(row.z4_axis_vs_face_dispersion_rel_anisotropy - refZ4DispRel) < 1e-12 &&
        Math.abs(row.z4_axis_vs_diag_dispersion_rel_anisotropy - refZ4DiagRel) < 1e-12 &&
        Math.abs(row.axis_vs_face_suppression_z4_over_d4 - jsonSupp) < 1e-10 &&
        Math.abs(row.axis_vs_face_suppression_z4_over_d4 - refSupp) / Math.max(refSupp, 1) < 1e-6,
      `gate_p1_wf4_momentum_recomputation: p=${pNorm}`,
    )
    check(
      Math.abs(row.d4_axis_vs_face_curvature_rel_anisotropy - refD4CurvRel) < 1e-6 &&
        Math.abs(row.z4_axis_vs_face_curvature_rel_anisotropy - refZ4CurvRel) < 1e-6,
      `gate_p1_wf4_curvature_s4_recomputation: p=${pNorm}`,
    )
    check(
      refTriality < 1e-14 && row.d4_axis_vs_diag_triality_exact_err < 1e-13,
      `gate_p1_wf4_row_triality_zero: p=${pNorm}`,
    )
    recomputedTrialityMax = Math.max(recomputedTrialityMax, row.d4_axis_vs_diag_triality_exact_err)

    logP.push(Math.log(pNorm))
    logD4Disp.push(Math.log(Math.max(row.d4_axis_vs_face_dispersion_rel_anisotropy, 1e-16)))
    logZ4Disp.push(Math.log(Math.max(row.z4_axis_vs_face_dispersion_rel_anisotropy, 1e-16)))
    logD4Curv.push(Math.log(Math.max(row.d4_axis_vs_face_curvature_rel_anisotropy, 1e-16)))
    logZ4Curv.push(Math.log(Math.max(row.z4_axis_vs_face_curvature_rel_anisotropy, 1e-16)))
  }

  check(
    iso.d4_triality_axis_vs_diag_max_err < 1e-13 &&
      Math.abs(iso.d4_triality_axis_vs_diag_max_err - recomputedTrialityMax) < 1e-14,
    'gate_p1_wf4_triality_exact_zero',
  )

  const refD4DispSlope = ordinaryLeastSquaresSlope(logP, logD4Disp)
  const refZ4DispSlope = ordinaryLeastSquaresSlope(logP, logZ4Disp)
  const refD4CurvSlope = ordinaryLeastSquaresSlope(logP, logD4Curv)
  const refZ4CurvSlope = ordinaryLeastSquaresSlope(logP, logZ4Curv)

  check(
    Math.abs(iso.d4_dispersion_loglog_slope - refD4DispSlope) < 1e-10,
    `gate_p1_wf4_d4_disp_slope_recomputation: json=${iso.d4_dispersion_loglog_slope} ref=${refD4DispSlope}`,
  )
  check(
    Math.abs(iso.z4_dispersion_loglog_slope - refZ4DispSlope) < 1e-10 &&
      Math.abs(iso.d4_curvature_loglog_slope - refD4CurvSlope) < 1e-10 &&
      Math.abs(iso.z4_curvature_loglog_slope - refZ4CurvSlope) < 1e-10,
    'gate_p1_wf4_remaining_slopes_recomputation',
  )
  check(
    iso.d4_dispersion_loglog_slope > 3.7 &&
      iso.d4_dispersion_loglog_slope < 4.3 &&
      iso.z4_dispersion_loglog_slope > 1.8 &&
      iso.z4_dispersion_loglog_slope < 2.2 &&
      iso.d4_curvature_loglog_slope > 3.3 &&
      iso.d4_curvature_loglog_slope < 4.3 &&
      iso.z4_curvature_loglog_slope > 3.5 &&
      iso.z4_curvature_loglog_slope < 4.3,
    'gate_p1_wf4_o4_vs_o2_scaling',
  )
  check(
    Math.abs(
      iso.real_space_v81_anomaly_ratio_z4_over_d4 -
        iso.real_space_v81_z4_sm16_anomaly_rms /
          Math.max(iso.real_space_v81_d4_sm16_anomaly_rms, 1e-16),
    ) < 1e-10 && iso.real_space_v81_anomaly_ratio_z4_over_d4 > 1.5,
    'gate_p1_wf4_real_space_anomaly_suppression',
  )

  // ----------------------------------------------------------------------------------------------
  // PILLAR 2: Q != 0 TOPOLOGICAL SECTORS (U(1) Q=+1,+2 AND SU(2) BPST Q=+1)
  // ----------------------------------------------------------------------------------------------
  const p2 = data.pillar_2_nonzero_q_sectors
  check(p2.u1_sectors.length === 4, 'gate_p2_u1_sector_count')
  const expectedU1Sectors: ReadonlyArray<{
    readonly family: string
    readonly vol: number
    readonly q: number
  }> = [
    { family: 'D4', vol: 32, q: 1 },
    { family: 'D4', vol: 32, q: 2 },
    { family: 'Z4', vol: 64, q: 1 },
    { family: 'Z4', vol: 128, q: 2 },
  ]
  for (let i = 0; i < expectedU1Sectors.length; i++) {
    const sec = p2.u1_sectors[i]
    const exp = expectedU1Sectors[i]
    check(sec !== undefined && exp !== undefined, `gate_p2_u1_sector_present_${i}`)
    if (sec === undefined || exp === undefined) continue
    check(
      sec.lattice_family === exp.family &&
        sec.volume_sites === exp.vol &&
        sec.target_q === exp.q,
      `gate_p2_u1_sector_meta_${i}`,
    )
    check(
      sec.measured_index_q === sec.target_q && sec.sector_stayed_constant,
      `gate_p2_u1_sector_index_exact: ${sec.lattice_name} Q=${sec.target_q} measured=${sec.measured_index_q}`,
    )
    check(
      sec.ginsparg_wilson_error < 1e-12 &&
        sec.gl12_vs_gl8_max_diff < 1e-12 &&
        sec.sector_integrability_defect < 1e-8 &&
        sec.background_min_abs_hw > 0.1 &&
        sec.perturbed_min_abs_hw_path > 0.1 &&
        sec.topology_wall_delta_max > 0.2,
      `gate_p2_u1_sector_precision_and_gap: ${sec.lattice_name} Q=${sec.target_q}`,
    )
  }

  // Paired m_0 = 1.0 resolution control: D_4 resolves BPST Q=+1 at m_0=1.0 whereas Z^4 does not:
  check(
    p2.bpst_m0_1_0_d4_v81_resolved_q === 1 && p2.bpst_m0_1_0_z4_v81_max_resolved_q === 0,
    `gate_p2_bpst_m0_1_d4_vs_z4_separation: d4=${p2.bpst_m0_1_0_d4_v81_resolved_q} z4=${p2.bpst_m0_1_0_z4_v81_max_resolved_q}`,
  )

  // Independent expected Q=+1 global anomaly sums from doublet hypercharge sums:
  // In Q = +1, each SU(2)_L doublet has Tr(sgn(H_W)) = +2 Q = +2, and a_site_sum = -0.5 * sum_doublets(mult * q_y * 2).
  // Wait: in 6Y units, SM 16_L doublets are 3 * (+1) + 1 * (-3) = 0, while 14-Weyl (no L_L) is 3 * (+1) = +3,
  // giving global anomaly sum = -0.5 * (3 * 1 * 2) = -3.0 (and at alpha = 0.25, defect = 0.75)!
  const expectedSm16BpstGlobalSum = -0.5 * anomalySumSu2Mixed(MULTIPLET_4D_SM16)
  const expectedAnom14BpstGlobalSum = -0.5 * anomalySumSu2Mixed(MULTIPLET_4D_14_WEYL_NO_LL)
  check(
    expectedSm16BpstGlobalSum === 0 && expectedAnom14BpstGlobalSum === -3,
    'gate_p2_indep_bpst_global_anomaly_formula',
  )

  const auditBpst = (bpst: Su2BpstSectorAudit, expectedFamily: string): void => {
    check(
      bpst.lattice_family === expectedFamily &&
        bpst.volume_sites === 81 &&
        Math.abs(bpst.overlap_mass_m0 - 1.5) < 1e-12 &&
        bpst.measured_doublet_index_q === 1 &&
        bpst.anti_instanton_index_q === -1 &&
        bpst.sector_stayed_constant,
      `gate_p2_bpst_index_and_meta: ${expectedFamily}`,
    )
    check(
      bpst.ginsparg_wilson_error < 1e-12 &&
        bpst.sector_integrability_defect < 1e-8 &&
        bpst.background_min_abs_hw > 0.15 &&
        bpst.perturbed_min_abs_hw_path > 0.15 &&
        bpst.topology_wall_delta_max > 0.3,
      `gate_p2_bpst_precision_and_gap: ${expectedFamily}`,
    )
    check(
      Math.abs(bpst.sm16_q1_global_anomaly_sum - expectedSm16BpstGlobalSum) < 1e-10 &&
        bpst.sm16_homotopy_orbit_defect_constant_alpha < 1e-10,
      `gate_p2_bpst_sm16_global_sum: ${expectedFamily}`,
    )
    check(
      Math.abs(bpst.anom14_no_ll_q1_global_anomaly_sum - expectedAnom14BpstGlobalSum) < 1e-10 &&
        Math.abs(bpst.anom14_no_ll_homotopy_orbit_defect_constant_alpha - 0.25 * Math.abs(expectedAnom14BpstGlobalSum)) <
          1e-10,
      `gate_p2_bpst_anom14_global_sum: ${expectedFamily}`,
    )
    check(
      bpst.sm16_cohomology_orbit_defect_inhomogeneous !== null &&
        bpst.sm16_cohomology_orbit_defect_inhomogeneous < 1e-12 &&
        bpst.sm16_hodge_poisson_residual !== null &&
        bpst.sm16_hodge_poisson_residual < 1e-12 &&
        bpst.sm16_homotopy_orbit_defect_inhomogeneous < 1e-4,
      `gate_p2_bpst_sm16_cohomology_exact: ${expectedFamily}`,
    )
    check(
      bpst.anom14_no_ll_homotopy_orbit_defect_inhomogeneous > 1e-3 &&
        bpst.sm15_no_er_homotopy_orbit_defect_inhomogeneous >
          5 * bpst.sm16_homotopy_orbit_defect_inhomogeneous,
      `gate_p2_bpst_anomalous_controls_fail: ${expectedFamily}`,
    )
  }

  auditBpst(p2.su2_bpst_d4_v81, 'D4')
  auditBpst(p2.su2_bpst_z4_v81, 'Z4')

  const refGapRatio =
    p2.su2_bpst_d4_v81.background_min_abs_hw / p2.su2_bpst_z4_v81.background_min_abs_hw
  const refDeltaRatio =
    p2.su2_bpst_d4_v81.topology_wall_delta_max / p2.su2_bpst_z4_v81.topology_wall_delta_max
  check(
    Math.abs(p2.bpst_gap_ratio_d4_over_z4_v81 - refGapRatio) < 1e-12 &&
      p2.bpst_gap_ratio_d4_over_z4_v81 > 1.3 &&
      Math.abs(p2.bpst_delta_max_ratio_d4_over_z4_v81 - refDeltaRatio) < 1e-12 &&
      p2.bpst_delta_max_ratio_d4_over_z4_v81 > 1.5,
    'gate_p2_bpst_d4_over_z4_ratios',
  )

  // ----------------------------------------------------------------------------------------------
  // PILLAR 3: NON-ABELIAN OBSTRUCTION, SPATIAL LOCALITY PROFILES, AND PI_4(SU(2)) DEFORMATION
  // ----------------------------------------------------------------------------------------------
  const p3 = data.pillar_3_electroweak_locality_and_pi4

  // 3A. Non-Abelian SU(2)_L x U(1)_Y obstruction:
  const na = p3.nonabelian_obstruction
  check(
    na.d4_w8_pure_su2_real_structure_imag_err < 1e-14 &&
      na.z4_w8_pure_su2_real_structure_imag_err < 1e-14,
    'gate_p3_nonabelian_w8_real_structure',
  )
  check(
    na.d4_nonabelian_integrability_defect < 1e-8 && na.z4_nonabelian_integrability_defect < 1e-8,
    'gate_p3_nonabelian_integrability',
  )
  check(na.epsilon_sweep.length === 5, 'gate_p3_nonabelian_sweep_count')

  const logEps: number[] = []
  const logD4Sm16: number[] = []
  const logD4Anom14: number[] = []
  const logZ4Sm16: number[] = []
  const logZ4Anom14: number[] = []

  for (const row of na.epsilon_sweep) {
    check(row.d4_min_abs_hw > 0.5 && row.z4_min_abs_hw > 0.5, 'gate_p3_nonabelian_gapped')
    check(
      Math.abs(row.d4_anom14_no_ll_orbit_defect - 3 * row.d4_single_ql_orbit_defect) < 1e-12 &&
        Math.abs(row.z4_anom14_no_ll_orbit_defect - 3 * row.z4_single_ql_orbit_defect) < 1e-12,
      `gate_p3_nonabelian_anom14_triple_ql: eps=${row.u1_amplitude_epsilon}`,
    )
    if (row.u1_amplitude_epsilon === 0) {
      check(
        row.d4_sm16_orbit_defect < 1e-13 &&
          row.d4_anom14_no_ll_orbit_defect < 1e-13 &&
          row.z4_sm16_orbit_defect < 1e-13 &&
          row.z4_anom14_no_ll_orbit_defect < 1e-13,
        'gate_p3_nonabelian_eps_zero_vanishes_by_w8',
      )
    } else {
      check(
        Math.abs(
          row.sm16_defect_ratio_d4_over_z4 - row.d4_sm16_orbit_defect / row.z4_sm16_orbit_defect,
        ) < 1e-11 && row.sm16_defect_ratio_d4_over_z4 < 0.25,
        `gate_p3_nonabelian_d4_over_z4_ratio: eps=${row.u1_amplitude_epsilon}`,
      )
      check(
        row.d4_sm16_orbit_defect < 0.01 * row.d4_anom14_no_ll_orbit_defect &&
          row.z4_sm16_orbit_defect < 0.01 * row.z4_anom14_no_ll_orbit_defect,
        `gate_p3_nonabelian_sm16_cancels_linear_term: eps=${row.u1_amplitude_epsilon}`,
      )
      logEps.push(Math.log(row.u1_amplitude_epsilon))
      logD4Sm16.push(Math.log(Math.max(row.d4_sm16_orbit_defect, 1e-16)))
      logD4Anom14.push(Math.log(Math.max(row.d4_anom14_no_ll_orbit_defect, 1e-16)))
      logZ4Sm16.push(Math.log(Math.max(row.z4_sm16_orbit_defect, 1e-16)))
      logZ4Anom14.push(Math.log(Math.max(row.z4_anom14_no_ll_orbit_defect, 1e-16)))
    }
  }

  const refNaD4Sm16Slope = ordinaryLeastSquaresSlope(logEps, logD4Sm16)
  const refNaD4Anom14Slope = ordinaryLeastSquaresSlope(logEps, logD4Anom14)
  const refNaZ4Sm16Slope = ordinaryLeastSquaresSlope(logEps, logZ4Sm16)
  const refNaZ4Anom14Slope = ordinaryLeastSquaresSlope(logEps, logZ4Anom14)

  check(
    Math.abs(na.d4_sm16_loglog_slope - refNaD4Sm16Slope) < 1e-10,
    `gate_p3_nonabelian_d4_sm16_slope_recomputation: json=${na.d4_sm16_loglog_slope} ref=${refNaD4Sm16Slope}`,
  )
  check(
    Math.abs(na.d4_anom14_loglog_slope - refNaD4Anom14Slope) < 1e-10 &&
      Math.abs(na.z4_sm16_loglog_slope - refNaZ4Sm16Slope) < 1e-10 &&
      Math.abs(na.z4_anom14_loglog_slope - refNaZ4Anom14Slope) < 1e-10,
    'gate_p3_nonabelian_remaining_slopes_recomputation',
  )
  check(
    na.d4_sm16_loglog_slope > 2.85 &&
      na.d4_sm16_loglog_slope < 3.15 &&
      na.z4_sm16_loglog_slope > 2.85 &&
      na.z4_sm16_loglog_slope < 3.15,
    'gate_p3_nonabelian_sm16_o3_scaling: SM 16_L electroweak obstruction must scale as O(eps^3)',
  )
  check(
    na.d4_anom14_loglog_slope > 0.9 &&
      na.d4_anom14_loglog_slope < 1.1 &&
      na.z4_anom14_loglog_slope > 0.9 &&
      na.z4_anom14_loglog_slope < 1.1,
    'gate_p3_nonabelian_anom14_o1_scaling: anomalous 14-Weyl must scale linearly O(eps^1)',
  )

  // 3B. Direct spatial locality profiles (integrability shortcut cross-checked against direct FD):
  const auditLocality = (profile: SpatialLocalityProfile, expectedTotalLinks: number): void => {
    check(
      profile.direct_fd_spot_check_max_rel_err < 1e-4,
      `gate_p3_locality_fd_spot_check: ${profile.label} rel_err=${profile.direct_fd_spot_check_max_rel_err}`,
    )
    check(profile.shells.length >= 3, `gate_p3_locality_shell_count: ${profile.label}`)
    let linkTotal = 0
    const fitD: number[] = []
    const fitLogDj: number[] = []
    const fitLogOm: number[] = []
    for (let i = 0; i < profile.shells.length; i++) {
      const sh = profile.shells[i]
      check(sh !== undefined && sh.graph_distance === i, `gate_p3_locality_shell_order: ${profile.label}`)
      if (sh === undefined) continue
      linkTotal += sh.link_count_in_shell
      check(
        sh.max_abs_dj_du > 0 && sh.rms_abs_dj_du > 0 && sh.max_abs_omega > 0 && sh.rms_abs_omega > 0,
        `gate_p3_locality_shell_positive: ${profile.label} d=${i}`,
      )
      if (i > 0) {
        const prev = profile.shells[i - 1]
        check(
          prev !== undefined && sh.rms_abs_dj_du < prev.rms_abs_dj_du,
          `gate_p3_locality_rms_monotone_decay: ${profile.label} d=${i}`,
        )
      }
      fitD.push(sh.mean_euclidean_distance)
      fitLogDj.push(Math.log(sh.max_abs_dj_du))
      fitLogOm.push(Math.log(sh.max_abs_omega))
    }
    check(
      linkTotal === expectedTotalLinks,
      `gate_p3_locality_total_links: ${profile.label} got=${linkTotal} expected=${expectedTotalLinks}`,
    )
    const refSlopeDj = ordinaryLeastSquaresSlope(fitD, fitLogDj)
    const refSlopeOm = ordinaryLeastSquaresSlope(fitD, fitLogOm)
    const refXiDj = refSlopeDj < -1e-9 ? -1 / refSlopeDj : 0
    const refXiOm = refSlopeOm < -1e-9 ? -1 / refSlopeOm : 0
    check(
      refXiDj > 0 &&
        refXiOm > 0 &&
        Math.abs(profile.fitted_dj_du_decay_length_xi - refXiDj) < 1e-10 &&
        Math.abs(profile.fitted_omega_decay_length_xi - refXiOm) < 1e-10,
      `gate_p3_locality_decay_xi_recomputation: ${profile.label}`,
    )
    const firstShell = profile.shells[0]
    const lastShell = profile.shells[profile.shells.length - 1]
    check(
      firstShell !== undefined &&
        lastShell !== undefined &&
        Math.abs(
          profile.dj_du_tail_ratio_far_over_origin -
            lastShell.max_abs_dj_du / firstShell.max_abs_dj_du,
        ) < 1e-12 &&
        Math.abs(
          profile.omega_tail_ratio_far_over_origin -
            lastShell.max_abs_omega / firstShell.max_abs_omega,
        ) < 1e-12 &&
        profile.dj_du_tail_ratio_far_over_origin < 0.6 &&
        profile.omega_tail_ratio_far_over_origin < 0.6,
      `gate_p3_locality_tail_suppression: ${profile.label}`,
    )
  }

  auditLocality(p3.locality_abelian_d4_v81, 81 * 12)
  auditLocality(p3.locality_abelian_z4_v81, 81 * 4)
  auditLocality(p3.locality_electroweak_d4_v32, 32 * 12)
  auditLocality(p3.locality_electroweak_z4_v32, 32 * 4)

  // 3C. Global pi_4(SU(2)) Witten holonomy complex-phase deformation under U(1)_Y (g_1 sweep):
  const pi4 = p3.pi4_complex_deformation
  check(
    pi4.m_steps === (isFull ? 10 : 4) && Math.abs(pi4.m0_used - 1.8) < 1e-12,
    'gate_p3_pi4_meta',
  )
  check(pi4.g1_sweep.length === 4, 'gate_p3_pi4_sweep_count')

  const g0 = pi4.g1_sweep[0]
  check(g0 !== undefined && g0.g1_coupling === 0, 'gate_p3_pi4_g0_present')
  if (g0 !== undefined) {
    const refErrMinus1 = Math.hypot(g0.single_doublet_ql_re + 1, g0.single_doublet_ql_im)
    const refErrSmPlus1 = Math.hypot(g0.sm_four_doublets_re - 1, g0.sm_four_doublets_im_abs)
    const refErrCtrlPlus1 = Math.hypot(
      Math.cos(g0.hopf_ablated_control_phase_rad) - 1,
      Math.sin(g0.hopf_ablated_control_phase_rad),
    )
    check(
      Math.abs(pi4.g1_zero_single_doublet_exact_minus_one_err - refErrMinus1) < 1e-12 &&
        pi4.g1_zero_single_doublet_exact_minus_one_err < 1e-9 &&
        g0.single_doublet_ql_re < -0.999999 &&
        Math.cos(g0.three_doublets_ql_phase_rad) < -0.999999,
      'gate_p3_pi4_single_doublet_minus_one',
    )
    check(
      Math.abs(pi4.g1_zero_sm_four_doublets_exact_plus_one_err - refErrSmPlus1) < 1e-12 &&
        pi4.g1_zero_sm_four_doublets_exact_plus_one_err < 1e-9 &&
        g0.sm_four_doublets_re > 0.999999,
      'gate_p3_pi4_sm4_plus_one',
    )
    check(
      Math.abs(pi4.g1_zero_ablated_control_exact_plus_one_err - refErrCtrlPlus1) < 1e-12 &&
        pi4.g1_zero_ablated_control_exact_plus_one_err < 1e-9 &&
        Math.cos(g0.hopf_ablated_control_phase_rad) > 0.999999,
      'gate_p3_pi4_ablated_control_plus_one: Hopf-ablated control must yield +1',
    )
  }

  const logG1: number[] = []
  const logSingleIm: number[] = []
  const logSm4Im: number[] = []
  for (const row of pi4.g1_sweep) {
    check(row.min_abs_hw_along_path > 0.01, `gate_p3_pi4_gapped: g1=${row.g1_coupling}`)
    check(
      Math.abs(row.single_doublet_ql_re - Math.cos(row.single_doublet_ql_phase_rad)) < 1e-12 &&
        Math.abs(row.single_doublet_ql_im - Math.sin(row.single_doublet_ql_phase_rad)) < 1e-12 &&
        Math.abs(row.sm_four_doublets_re - Math.cos(row.sm_four_doublets_phase_rad)) < 1e-12 &&
        Math.abs(row.sm_four_doublets_im_abs - Math.abs(Math.sin(row.sm_four_doublets_phase_rad))) <
          1e-12 &&
        Math.abs(
          row.three_doublets_ql_im_abs - Math.abs(Math.sin(row.three_doublets_ql_phase_rad)),
        ) < 1e-12,
      `gate_p3_pi4_trig_identities: g1=${row.g1_coupling}`,
    )
    check(
      circularPhaseDistance(row.three_doublets_ql_phase_rad, 3 * row.single_doublet_ql_phase_rad) <
        1e-11 &&
        circularPhaseDistance(
          row.sm_four_doublets_phase_rad,
          3 * row.single_doublet_ql_phase_rad + row.single_doublet_ll_phase_rad,
        ) < 1e-11,
      `gate_p3_pi4_phase_additivity: g1=${row.g1_coupling}`,
    )
    if (row.g1_coupling > 0) {
      logG1.push(Math.log(row.g1_coupling))
      logSingleIm.push(Math.log(Math.max(Math.abs(row.single_doublet_ql_im), 1e-16)))
      logSm4Im.push(Math.log(Math.max(row.sm_four_doublets_im_abs, 1e-16)))
    }
  }

  const refPi4SingleSlope = ordinaryLeastSquaresSlope(logG1, logSingleIm)
  const refPi4Sm4Slope = ordinaryLeastSquaresSlope(logG1, logSm4Im)
  check(
    Math.abs(pi4.single_doublet_im_loglog_slope - refPi4SingleSlope) < 1e-10 &&
      Math.abs(pi4.sm_four_doublets_im_loglog_slope - refPi4Sm4Slope) < 1e-10,
    'gate_p3_pi4_slopes_recomputation',
  )
  check(
    pi4.single_doublet_im_loglog_slope > 0.9 && pi4.single_doublet_im_loglog_slope < 1.1,
    'gate_p3_pi4_single_o1_scaling: single doublet Im(H) must drift as O(g_1^1)',
  )
  check(
    pi4.sm_four_doublets_im_loglog_slope > 2.85 && pi4.sm_four_doublets_im_loglog_slope < 3.2,
    'gate_p3_pi4_sm4_o3_scaling: SM 4-doublet Im(H) must cancel O(g_1) and scale as O(g_1^3)',
  )

  return checks
}

// ================================================================================================
// SMOKE-VS-FULL CROSS-CHECK AUDITOR (REQUIRED ON EVERY RUN)
// ================================================================================================

function validateSmokeVsFullCrossChecks(
  smoke: ChiralLabPayload,
  full: ChiralLabPayload,
): number {
  let checks = 0
  const check = (cond: boolean, message: string): void => {
    if (!cond) throw new Error(message)
    checks += 1
  }

  const auditModelMatch = (
    sM: ModelCohomologyVerification,
    fM: ModelCohomologyVerification,
    label: string,
  ): void => {
    check(JSON.stringify(sM.topology) === JSON.stringify(fM.topology), `gate_cross_${label}_topology`)
    check(
      sM.identities.lattice_name === fM.identities.lattice_name &&
        sM.identities.matrix_dimension === fM.identities.matrix_dimension &&
        sM.gauge_orbit_comparisons.length === fM.gauge_orbit_comparisons.length,
      `gate_cross_${label}_meta`,
    )
    for (let i = 0; i < sM.gauge_orbit_comparisons.length; i++) {
      const sRow = sM.gauge_orbit_comparisons[i]
      const fRow = fM.gauge_orbit_comparisons[i]
      check(
        sRow !== undefined &&
          fRow !== undefined &&
          sRow.multiplet_name === fRow.multiplet_name &&
          sRow.anomaly_free === fRow.anomaly_free &&
          sRow.q1_global_anomaly_zero_mode === fRow.q1_global_anomaly_zero_mode &&
          Math.abs(sRow.raw_polar_frame_gauge_variation - fRow.raw_polar_frame_gauge_variation) < 1e-11 &&
          Math.abs(sRow.homotopy_corrected_gauge_variation - fRow.homotopy_corrected_gauge_variation) < 1e-12,
        `gate_cross_${label}_orbit_${i}`,
      )
    }
  }

  auditModelMatch(
    smoke.pillar_1_abelian_homotopy_and_isotropy.model_2d_z2_l4,
    full.pillar_1_abelian_homotopy_and_isotropy.model_2d_z2_l4,
    'p1_2d',
  )
  auditModelMatch(
    smoke.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81,
    full.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81,
    'p1_4d_d4',
  )
  auditModelMatch(
    smoke.pillar_1_abelian_homotopy_and_isotropy.model_4d_z4_v81,
    full.pillar_1_abelian_homotopy_and_isotropy.model_4d_z4_v81,
    'p1_4d_z4',
  )

  // W(F_4) isotropy scaling is mode-independent (single-point deterministic observables match to 1e-12):
  const sIso = smoke.pillar_1_abelian_homotopy_and_isotropy.wf4_isotropy_scaling
  const fIso = full.pillar_1_abelian_homotopy_and_isotropy.wf4_isotropy_scaling
  check(
    JSON.stringify(sIso.tensor_audit) === JSON.stringify(fIso.tensor_audit) &&
      JSON.stringify(sIso.momentum_rows) === JSON.stringify(fIso.momentum_rows) &&
      Math.abs(sIso.d4_dispersion_loglog_slope - fIso.d4_dispersion_loglog_slope) < 1e-12 &&
      Math.abs(sIso.z4_dispersion_loglog_slope - fIso.z4_dispersion_loglog_slope) < 1e-12 &&
      Math.abs(sIso.real_space_v81_d4_sm16_anomaly_rms - fIso.real_space_v81_d4_sm16_anomaly_rms) < 1e-12 &&
      Math.abs(sIso.real_space_v81_z4_sm16_anomaly_rms - fIso.real_space_v81_z4_sm16_anomaly_rms) < 1e-12 &&
      Math.abs(sIso.real_space_v81_anomaly_ratio_z4_over_d4 - fIso.real_space_v81_anomaly_ratio_z4_over_d4) < 1e-8,
    'gate_cross_p1_wf4_isotropy_drift',
  )

  // U(1) Q != 0 sectors are mode-independent (deterministic single-point observables match to 1e-12):
  const sU1 = smoke.pillar_2_nonzero_q_sectors.u1_sectors
  const fU1 = full.pillar_2_nonzero_q_sectors.u1_sectors
  check(sU1.length === fU1.length, 'gate_cross_p2_u1_len')
  for (let i = 0; i < sU1.length; i++) {
    const a = sU1[i]
    const b = fU1[i]
    check(
      a !== undefined &&
        b !== undefined &&
        a.lattice_name === b.lattice_name &&
        a.target_q === b.target_q &&
        a.measured_index_q === b.measured_index_q &&
        Math.abs(a.background_min_abs_hw - b.background_min_abs_hw) < 1e-12 &&
        Math.abs(a.perturbed_min_abs_hw_path - b.perturbed_min_abs_hw_path) < 1e-12 &&
        Math.abs(a.topology_wall_delta_max - b.topology_wall_delta_max) < 1e-12,
      `gate_cross_p2_u1_sector_${i}_drift`,
    )
  }
  check(
    smoke.pillar_2_nonzero_q_sectors.bpst_m0_1_0_d4_v81_resolved_q ===
      full.pillar_2_nonzero_q_sectors.bpst_m0_1_0_d4_v81_resolved_q &&
      smoke.pillar_2_nonzero_q_sectors.bpst_m0_1_0_z4_v81_max_resolved_q ===
        full.pillar_2_nonzero_q_sectors.bpst_m0_1_0_z4_v81_max_resolved_q &&
      Math.abs(
        smoke.pillar_2_nonzero_q_sectors.bpst_gap_ratio_d4_over_z4_v81 -
          full.pillar_2_nonzero_q_sectors.bpst_gap_ratio_d4_over_z4_v81,
      ) < 1e-12,
    'gate_cross_p2_bpst_m0_1_and_gap_ratio_drift',
  )

  // BPST fixed-background observables match to 1e-12; bisection wall delta_max matches within smoke bracket:
  for (const [label, sB, fB] of [
    ['d4', smoke.pillar_2_nonzero_q_sectors.su2_bpst_d4_v81, full.pillar_2_nonzero_q_sectors.su2_bpst_d4_v81],
    ['z4', smoke.pillar_2_nonzero_q_sectors.su2_bpst_z4_v81, full.pillar_2_nonzero_q_sectors.su2_bpst_z4_v81],
  ] as const) {
    check(
      Math.abs(sB.background_min_abs_hw - fB.background_min_abs_hw) < 1e-12 &&
        Math.abs(sB.ginsparg_wilson_error - fB.ginsparg_wilson_error) < 1e-12 &&
        Math.abs(sB.sm16_q1_global_anomaly_sum - fB.sm16_q1_global_anomaly_sum) < 1e-11 &&
        Math.abs(sB.anom14_no_ll_q1_global_anomaly_sum - fB.anom14_no_ll_q1_global_anomaly_sum) < 1e-11 &&
        Math.abs(sB.sm16_homotopy_orbit_defect_inhomogeneous - fB.sm16_homotopy_orbit_defect_inhomogeneous) < 1e-10 &&
        Math.abs(sB.topology_wall_delta_max - fB.topology_wall_delta_max) < 0.05,
      `gate_cross_p2_bpst_${label}_consistency`,
    )
  }

  // Admissible sweep sample count strictly grows from smoke (2) to full (8) on identical epsilon schedule:
  for (let i = 0; i < smoke.pillar_1_abelian_homotopy_and_isotropy.admissible_to_haar_v81.length; i++) {
    const sRow = smoke.pillar_1_abelian_homotopy_and_isotropy.admissible_to_haar_v81[i]
    const fRow = full.pillar_1_abelian_homotopy_and_isotropy.admissible_to_haar_v81[i]
    check(
      sRow !== undefined &&
        fRow !== undefined &&
        sRow.epsilon_label === fRow.epsilon_label &&
        sRow.d4_epsilon_used === fRow.d4_epsilon_used &&
        sRow.z4_epsilon_used === fRow.z4_epsilon_used &&
        fRow.samples_per_lattice > sRow.samples_per_lattice,
      `gate_cross_p1_sweep_samples_${i}`,
    )
  }

  // Electroweak locality profiles are mode-independent (match to 1e-12); Abelian locality shells match closely:
  for (const [label, sL, fL, tol] of [
    [
      'ew_d4',
      smoke.pillar_3_electroweak_locality_and_pi4.locality_electroweak_d4_v32,
      full.pillar_3_electroweak_locality_and_pi4.locality_electroweak_d4_v32,
      1e-12,
    ],
    [
      'ew_z4',
      smoke.pillar_3_electroweak_locality_and_pi4.locality_electroweak_z4_v32,
      full.pillar_3_electroweak_locality_and_pi4.locality_electroweak_z4_v32,
      1e-12,
    ],
    [
      'ab_d4',
      smoke.pillar_3_electroweak_locality_and_pi4.locality_abelian_d4_v81,
      full.pillar_3_electroweak_locality_and_pi4.locality_abelian_d4_v81,
      1e-7,
    ],
    [
      'ab_z4',
      smoke.pillar_3_electroweak_locality_and_pi4.locality_abelian_z4_v81,
      full.pillar_3_electroweak_locality_and_pi4.locality_abelian_z4_v81,
      1e-7,
    ],
  ] as const) {
    check(
      sL.lattice_name === fL.lattice_name &&
        sL.shells.length === fL.shells.length &&
        Math.abs(sL.fitted_dj_du_decay_length_xi - fL.fitted_dj_du_decay_length_xi) < tol &&
        Math.abs(sL.fitted_omega_decay_length_xi - fL.fitted_omega_decay_length_xi) < tol &&
        Math.abs(sL.dj_du_tail_ratio_far_over_origin - fL.dj_du_tail_ratio_far_over_origin) < tol &&
        Math.abs(sL.omega_tail_ratio_far_over_origin - fL.omega_tail_ratio_far_over_origin) < tol,
      `gate_cross_p3_locality_${label}_consistency`,
    )
  }

  const sNa = smoke.pillar_3_electroweak_locality_and_pi4.nonabelian_obstruction
  const fNa = full.pillar_3_electroweak_locality_and_pi4.nonabelian_obstruction
  check(
    Math.abs(sNa.d4_w8_pure_su2_real_structure_imag_err - fNa.d4_w8_pure_su2_real_structure_imag_err) < 1e-12 &&
      Math.abs(sNa.z4_w8_pure_su2_real_structure_imag_err - fNa.z4_w8_pure_su2_real_structure_imag_err) < 1e-12 &&
      Math.abs(sNa.d4_nonabelian_integrability_defect - fNa.d4_nonabelian_integrability_defect) < 1e-12 &&
      Math.abs(sNa.z4_nonabelian_integrability_defect - fNa.z4_nonabelian_integrability_defect) < 1e-12 &&
      Math.abs(sNa.d4_sm16_loglog_slope - fNa.d4_sm16_loglog_slope) < 1e-4 &&
      Math.abs(sNa.z4_sm16_loglog_slope - fNa.z4_sm16_loglog_slope) < 1e-4,
    'gate_cross_p3_nonabelian_consistency',
  )

  const sPi4 = smoke.pillar_3_electroweak_locality_and_pi4.pi4_complex_deformation
  const fPi4 = full.pillar_3_electroweak_locality_and_pi4.pi4_complex_deformation
  check(
    fPi4.m_steps > sPi4.m_steps &&
      Math.abs(sPi4.single_doublet_im_loglog_slope - fPi4.single_doublet_im_loglog_slope) < 0.05 &&
      Math.abs(sPi4.sm_four_doublets_im_loglog_slope - fPi4.sm_four_doublets_im_loglog_slope) < 0.05,
    'gate_cross_p3_pi4_consistency',
  )

  return checks
}

// ================================================================================================
// MAIN VERIFIER + LEAN 4 DECLARATION AUDIT + 20 TARGET-GATE-GUARDED PAYLOAD MUTANTS
// ================================================================================================

function clonePayload(payload: ChiralLabPayload): ChiralLabPayload {
  return JSON.parse(JSON.stringify(payload)) as ChiralLabPayload
}

function assertTargetGateRejected(
  label: string,
  fn: () => void,
  expectedGate: RegExp,
): void {
  assertMutantRejected(() => {
    try {
      fn()
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (!expectedGate.test(msg)) {
        return `wrong_gate:${msg}`
      }
      throw err
    }
    return 'survived_no_throw'
  }, label)
}

async function main(): Promise<void> {
  const crateDir = resolve(REPO_ROOT, 'code/compute/physics/chiral-d4-gauge-measure-cohomology-rust')
  const smokePath = resolve(crateDir, 'data/results-smoke.json')
  const fullPath = process.env.CHIRAL_FULL_JSON_PATH
    ? resolve(process.env.CHIRAL_FULL_JSON_PATH)
    : resolve(crateDir, 'data/results-full.json')
  const leanPath = resolve(REPO_ROOT, 'code/proof/Vibe/ChiralD4GaugeMeasureCohomology.lean')

  if (!existsSync(smokePath) || !statSync(smokePath).isFile()) {
    throw new Error(`Missing smoke payload file: ${smokePath}`)
  }
  if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
    throw new Error(`Missing full payload file: ${fullPath}`)
  }
  if (!existsSync(leanPath) || !statSync(leanPath).isFile()) {
    throw new Error(`Missing Lean formalization file: ${leanPath}`)
  }

  const geom = runIndependentAlgebraAndGeometryAudit()

  const smokeData = JSON.parse(readFileSync(smokePath, 'utf8')) as ChiralLabPayload
  const fullData = JSON.parse(readFileSync(fullPath, 'utf8')) as ChiralLabPayload

  const smokeChecks = validatePayload(smokeData, false, geom)
  const fullChecks = validatePayload(fullData, true, geom)
  const crossChecks = validateSmokeVsFullCrossChecks(smokeData, fullData)
  const mutantBase: ChiralLabPayload = fullData
  const mutantIsFull = true

  // Lean 4 static & declaration bridge audit:
  let leanChecks = 0
  const leanSrc = readFileSync(leanPath, 'utf8')
  const parsed = parseLeanDeclarations(leanSrc)
  const expectedTheorems = [
    'thm_cd4gm_projector_curvature_gauge_identity_and_anomaly_cancellation',
    'thm_cd4gm_wf4_isotropy_bandwidth_and_onsite_diagonal_shift',
    'thm_cd4gm_nonzero_sector_rank_shift_and_nonabelian_obstruction',
    'thm_cd4gm_constructive_nonvacuity_and_scope_boundary',
  ]
  for (const name of expectedTheorems) {
    if (!parsed.theorems.some(t => t.name === name && !t.isPrivate)) {
      throw new Error(`gate_lean_missing_theorem: ${name}`)
    }
    leanChecks += 1
  }
  const vacuityFindings = scanStaticVacuity(
    'ChiralD4GaugeMeasureCohomology',
    leanSrc,
    parsed.defs,
    parsed.theorems,
  )
  const vacuityErrors = vacuityFindings.filter(f => f.severity === 'error')
  if (vacuityErrors.length > 0) {
    throw new Error(
      `gate_lean_vacuity: ${vacuityErrors.map(e => `${e.rule}:${e.symbol}`).join(', ')}`,
    )
  }
  leanChecks += 1
  if (/\bsorry\b|\badmit\b|^\s*axiom\b/m.test(leanSrc)) {
    throw new Error('gate_lean_forbidden_token: sorry/admit/axiom found')
  }
  leanChecks += 1

  // 20 strictly target-gate-guarded payload mutants covering every pillar, dual-method tolerance,
  // independent recomputation, slope, negative control, sector, locality, and Witten deformation:
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'M01_corrupted_wf4_rank4_tensor',
      description: 'Forging isotropic Z^4 rank-4 error 0 must trigger gate_p1_wf4_tensor_audit',
      run: () =>
        assertTargetGateRejected(
          'M01_corrupted_wf4_rank4_tensor',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.wf4_isotropy_scaling.tensor_audit.z4_rank4_anisotropy_max_error = 0.0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_wf4_tensor_audit/,
        ),
    },
    {
      id: 'M02',
      name: 'M02_broken_gw_identity_4d_d4',
      description: 'Inflating 4D D_4 Ginsparg-Wilson error must trigger gate_p1_identities_gw',
      run: () =>
        assertTargetGateRejected(
          'M02_broken_gw_identity_4d_d4',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81.identities.ginsparg_wilson_error = 1e-5
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_identities_gw/,
        ),
    },
    {
      id: 'M03',
      name: 'M03_broken_dk_vs_fd_projector_deriv',
      description: 'Inflating Daleckii-Krein vs FD error must trigger gate_p1_identities_dk_vs_fd',
      run: () =>
        assertTargetGateRejected(
          'M03_broken_dk_vs_fd_projector_deriv',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81.identities.daleckii_krein_vs_fd_projector_deriv_error = 1e-4
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_identities_dk_vs_fd/,
        ),
    },
    {
      id: 'M04',
      name: 'M04_broken_integrability_curvature_defect',
      description: 'Inflating homotopy integrability defect must trigger gate_p1_identities_integrability',
      run: () =>
        assertTargetGateRejected(
          'M04_broken_integrability_curvature_defect',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81.identities.integrability_curvature_defect = 1e-4
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_identities_integrability/,
        ),
    },
    {
      id: 'M05',
      name: 'M05_broken_projector_gauge_curvature_identity',
      description: 'Inflating projector gauge-curvature identity error must trigger gate_p1_identities_gauge_curvature',
      run: () =>
        assertTargetGateRejected(
          'M05_broken_projector_gauge_curvature_identity',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81.identities.projector_gauge_curvature_identity_error = 1e-6
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_identities_gauge_curvature/,
        ),
    },
    {
      id: 'M06',
      name: 'M06_forged_anomalous_hodge_counterterm',
      description: 'Supplying a Hodge counterterm for anomalous SM 15_L must trigger gate_p1_anomalous_must_refuse_hodge',
      run: () =>
        assertTargetGateRejected(
          'M06_forged_anomalous_hodge_counterterm',
          () => {
            const m = clonePayload(mutantBase)
            const row = m.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81.gauge_orbit_comparisons.find(
              r => r.multiplet_name === '4d_sm15_no_er_anomalous',
            )
            if (row === undefined) throw new Error('setup_missing_sm15')
            row.cohomology_corrected_gauge_variation = 1e-15
            row.hodge_poisson_residual = 1e-15
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_anomalous_must_refuse_hodge/,
        ),
    },
    {
      id: 'M07',
      name: 'M07_corrupted_sm15_anomaly_zero_mode',
      description: 'Zeroing SM 15_L anomaly zero-mode sum must trigger gate_p1_orbit_q1_zero_mode',
      run: () =>
        assertTargetGateRejected(
          'M07_corrupted_sm15_anomaly_zero_mode',
          () => {
            const m = clonePayload(mutantBase)
            const row = m.pillar_1_abelian_homotopy_and_isotropy.model_4d_d4_v81.gauge_orbit_comparisons.find(
              r => r.multiplet_name === '4d_sm15_no_er_anomalous',
            )
            if (row === undefined) throw new Error('setup_missing_sm15')
            row.q1_global_anomaly_zero_mode = 0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_orbit_q1_zero_mode/,
        ),
    },
    {
      id: 'M08',
      name: 'M08_rough_haar_lacks_gap_collapse',
      description: 'Forging large spectral gap on rough_haar_inf must trigger gate_p1_rough_haar_gap_collapse',
      run: () =>
        assertTargetGateRejected(
          'M08_rough_haar_lacks_gap_collapse',
          () => {
            const m = clonePayload(mutantBase)
            const rough = m.pillar_1_abelian_homotopy_and_isotropy.admissible_to_haar_v81.find(
              r => r.epsilon_label === 'rough_haar_inf',
            )
            if (rough === undefined) throw new Error('setup_missing_rough')
            rough.d4_min_abs_hw_path = 0.99
            rough.z4_min_abs_hw_path = 0.98
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_rough_haar_gap_collapse/,
        ),
    },
    {
      id: 'M09',
      name: 'M09_corrupted_wf4_momentum_dispersion_row',
      description: 'Perturbing momentum-space D_4 dispersion anisotropy must trigger gate_p1_wf4_momentum_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M09_corrupted_wf4_momentum_dispersion_row',
          () => {
            const m = clonePayload(mutantBase)
            const row = m.pillar_1_abelian_homotopy_and_isotropy.wf4_isotropy_scaling.momentum_rows[0]
            if (row === undefined) throw new Error('setup_missing_mom0')
            row.d4_axis_vs_face_dispersion_rel_anisotropy *= 1.25
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_wf4_momentum_recomputation/,
        ),
    },
    {
      id: 'M10',
      name: 'M10_corrupted_wf4_d4_dispersion_slope',
      description: 'Corrupting reported D_4 dispersion log-log slope must trigger gate_p1_wf4_d4_disp_slope_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M10_corrupted_wf4_d4_dispersion_slope',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.wf4_isotropy_scaling.d4_dispersion_loglog_slope = 2.0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_wf4_d4_disp_slope_recomputation/,
        ),
    },
    {
      id: 'M11',
      name: 'M11_broken_wf4_triality_zero',
      description: 'Inflating D_4 axis-vs-diagonal triality max error must trigger gate_p1_wf4_triality_exact_zero',
      run: () =>
        assertTargetGateRejected(
          'M11_broken_wf4_triality_zero',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_1_abelian_homotopy_and_isotropy.wf4_isotropy_scaling.d4_triality_axis_vs_diag_max_err = 1e-3
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p1_wf4_triality_exact_zero/,
        ),
    },
    {
      id: 'M12',
      name: 'M12_u1_sector_index_mismatch',
      description: 'Corrupting U(1) Q=+2 measured index to +1 must trigger gate_p2_u1_sector_index_exact',
      run: () =>
        assertTargetGateRejected(
          'M12_u1_sector_index_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            const sec = m.pillar_2_nonzero_q_sectors.u1_sectors[1]
            if (sec === undefined) throw new Error('setup_missing_u1_sec1')
            sec.measured_index_q = 1
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p2_u1_sector_index_exact/,
        ),
    },
    {
      id: 'M13',
      name: 'M13_z4_falsely_resolves_bpst_at_m0_1',
      description: 'Forging Z^4 BPST Q=+1 resolution at m_0=1.0 must trigger gate_p2_bpst_m0_1_d4_vs_z4_separation',
      run: () =>
        assertTargetGateRejected(
          'M13_z4_falsely_resolves_bpst_at_m0_1',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_2_nonzero_q_sectors.bpst_m0_1_0_z4_v81_max_resolved_q = 1
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p2_bpst_m0_1_d4_vs_z4_separation/,
        ),
    },
    {
      id: 'M14',
      name: 'M14_bpst_anom14_forged_zero_anomaly',
      description: 'Zeroing 14-Weyl Q=+1 global anomaly sum must trigger gate_p2_bpst_anom14_global_sum',
      run: () =>
        assertTargetGateRejected(
          'M14_bpst_anom14_forged_zero_anomaly',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_2_nonzero_q_sectors.su2_bpst_d4_v81.anom14_no_ll_q1_global_anomaly_sum = 0.0
            m.pillar_2_nonzero_q_sectors.su2_bpst_d4_v81.anom14_no_ll_homotopy_orbit_defect_constant_alpha = 0.0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p2_bpst_anom14_global_sum/,
        ),
    },
    {
      id: 'M15',
      name: 'M15_nonabelian_w8_real_structure_broken',
      description: 'Inflating pure SU(2)_L W_8 real-structure imaginary error must trigger gate_p3_nonabelian_w8_real_structure',
      run: () =>
        assertTargetGateRejected(
          'M15_nonabelian_w8_real_structure_broken',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_3_electroweak_locality_and_pi4.nonabelian_obstruction.d4_w8_pure_su2_real_structure_imag_err = 1e-4
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p3_nonabelian_w8_real_structure/,
        ),
    },
    {
      id: 'M16',
      name: 'M16_electroweak_sm16_slope_mismatch',
      description: 'Corrupting reported SM 16_L log-log slope must trigger gate_p3_nonabelian_d4_sm16_slope_recomputation',
      run: () =>
        assertTargetGateRejected(
          'M16_electroweak_sm16_slope_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_3_electroweak_locality_and_pi4.nonabelian_obstruction.d4_sm16_loglog_slope = 1.0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p3_nonabelian_d4_sm16_slope_recomputation/,
        ),
    },
    {
      id: 'M17',
      name: 'M17_electroweak_sm16_degraded_to_o1',
      description: 'Degrading SM 16_L electroweak orbit defect to O(eps^1) must trigger gate_p3_nonabelian_sm16_o3_scaling',
      run: () =>
        assertTargetGateRejected(
          'M17_electroweak_sm16_degraded_to_o1',
          () => {
            const m = clonePayload(mutantBase)
            const na = m.pillar_3_electroweak_locality_and_pi4.nonabelian_obstruction
            for (const row of na.epsilon_sweep) {
              if (row.u1_amplitude_epsilon > 0) {
                row.d4_sm16_orbit_defect = 1e-11 * row.u1_amplitude_epsilon
                row.sm16_defect_ratio_d4_over_z4 =
                  row.d4_sm16_orbit_defect / row.z4_sm16_orbit_defect
              }
            }
            na.d4_sm16_loglog_slope = 1.0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p3_nonabelian_sm16_o3_scaling/,
        ),
    },
    {
      id: 'M18',
      name: 'M18_locality_shortcut_fd_mismatch',
      description: 'Inflating Abelian D_4 locality shortcut-vs-FD error must trigger gate_p3_locality_fd_spot_check',
      run: () =>
        assertTargetGateRejected(
          'M18_locality_shortcut_fd_mismatch',
          () => {
            const m = clonePayload(mutantBase)
            m.pillar_3_electroweak_locality_and_pi4.locality_abelian_d4_v81.direct_fd_spot_check_max_rel_err = 0.05
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p3_locality_fd_spot_check/,
        ),
    },
    {
      id: 'M19',
      name: 'M19_pi4_hopf_ablated_control_not_plus_one',
      description: 'Setting Hopf-ablated pi_4 control phase to pi (-1) must trigger gate_p3_pi4_ablated_control_plus_one',
      run: () =>
        assertTargetGateRejected(
          'M19_pi4_hopf_ablated_control_not_plus_one',
          () => {
            const m = clonePayload(mutantBase)
            const pi4 = m.pillar_3_electroweak_locality_and_pi4.pi4_complex_deformation
            const g0 = pi4.g1_sweep[0]
            if (g0 === undefined) throw new Error('setup_missing_g0')
            g0.hopf_ablated_control_phase_rad = Math.PI
            pi4.g1_zero_ablated_control_exact_plus_one_err = 2.0
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p3_pi4_ablated_control_plus_one/,
        ),
    },
    {
      id: 'M20',
      name: 'M20_pi4_sm4_im_degraded_to_o1',
      description: 'Degrading SM 4-doublet pi_4 complex drift to O(g_1^1) must trigger gate_p3_pi4_sm4_o3_scaling',
      run: () =>
        assertTargetGateRejected(
          'M20_pi4_sm4_im_degraded_to_o1',
          () => {
            const m = clonePayload(mutantBase)
            const pi4 = m.pillar_3_electroweak_locality_and_pi4.pi4_complex_deformation
            for (const row of pi4.g1_sweep) {
              if (row.g1_coupling > 0) {
                const phSm4 = 1e-4 * row.g1_coupling
                row.sm_four_doublets_phase_rad = phSm4
                row.sm_four_doublets_re = Math.cos(phSm4)
                row.sm_four_doublets_im_abs = Math.abs(Math.sin(phSm4))
                row.single_doublet_ll_phase_rad = wrapAngleRad(
                  phSm4 - 3 * row.single_doublet_ql_phase_rad,
                )
              }
            }
            const logG1 = pi4.g1_sweep
              .filter(r => r.g1_coupling > 0)
              .map(r => Math.log(r.g1_coupling))
            const logIm = pi4.g1_sweep
              .filter(r => r.g1_coupling > 0)
              .map(r => Math.log(Math.max(r.sm_four_doublets_im_abs, 1e-16)))
            pi4.sm_four_doublets_im_loglog_slope = ordinaryLeastSquaresSlope(logG1, logIm)
            validatePayload(m, mutantIsFull, geom)
          },
          /gate_p3_pi4_sm4_o3_scaling/,
        ),
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  if (mutantSummary.survived > 0 || mutantSummary.killed !== mutants.length) {
    const survivors = mutantSummary.results
      .filter(r => !r.killed)
      .map(r => `${r.id}:${r.reason}`)
      .join('; ')
    throw new Error(`gate_mutants_survived: ${survivors}`)
  }

  const totalChecks = geom.checks + smokeChecks + fullChecks + crossChecks + leanChecks
  console.log(
    `PASS chiral-d4-gauge-measure-cohomology-lab: ${totalChecks} deterministic assertions (indep=${geom.checks}, smoke=${smokeChecks}, full=${fullChecks}, cross=${crossChecks}, lean=${leanChecks}) + ${mutantSummary.killed}/${mutantSummary.total} target-gate-guarded mutants killed`,
  )
}

void main().catch(err => {
  console.error(err)
  process.exit(1)
})
