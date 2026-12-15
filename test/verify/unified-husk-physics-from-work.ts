#!/usr/bin/env tsx
// Fail-closed cross-verifier for Unified Husk Physics from Frontier Work.
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

const EPS = 1e-12

const REQUIRED_WORK_IMPORTS: readonly string[] = [
  'Work.D4DynamicalQCAGaugeConfinement',
  'Work.CurvedD4InducedGravityAndModularSign',
  'Work.GhostFreeDiscreteGravityAndPageCurve',
  'Work.Spin7MirrorDynamicalGapAndD4Continuum',
  'Work.Spin10UnificationModularFlavorAndStrongCP',
  'Work.HaldaneHomotopyDisentanglerGapClosure',
]

const REQUIRED_UHP_THEOREMS: readonly string[] = [
  'thm_uhp_vibe_husk_link_qca_and_waveguide_free_bell_dichotomy',
  'thm_uhp_induced_gravity_weyl_ghost_pivot_to_horosphere_rs2_and_page_curve',
  'thm_uhp_chiral_spin7_d4_continuum_and_spin10_survival_windows',
  'thm_uhp_higgs_strong_cp_scalar_sequestration_and_seesaw_flip',
  'thm_uhp_2t_inelastic_majorana_dark_sector_clears_lz2024',
  'thm_uhp_nonff_spectral_gap_bridge_and_honest_tier_c_boundaries',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const D4_POS_ROOTS: readonly [number, number, number, number][] = [
  [1, -1, 0, 0],
  [1, 1, 0, 0],
  [1, 0, -1, 0],
  [1, 0, 1, 0],
  [1, 0, 0, -1],
  [1, 0, 0, 1],
  [0, 1, -1, 0],
  [0, 1, 1, 0],
  [0, 1, 0, -1],
  [0, 1, 0, 1],
  [0, 0, 1, -1],
  [0, 0, 1, 1],
]

const D4_PLAQ_LAYERS: readonly [number, number, number, number][] = [
  [0, 6, 16, 26],
  [1, 7, 12, 25],
  [2, 4, 18, 31],
  [3, 5, 21, 29],
  [8, 13, 20, 27],
  [9, 15, 22, 24],
  [10, 14, 19, 28],
  [11, 17, 23, 30],
]

// =================================================================================================
// Report Schema Types
// =================================================================================================

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

interface FluxTubeRow {
  g2_over_j: number
  exact_min_eta: number
  analytic_star_bound: number
  garg_mermin_s: number
  eberhard_rational_ch: number
  beats_eberhard: boolean
  beats_garg_mermin_chsh: boolean
}

interface D4LinkQcaAndBellAudit {
  d4_root_count: number
  canonical_triangles: number
  plaquette_layers: number
  triangles_per_layer: number
  uniform_root_incidence: number
  layer_edge_collisions: number
  so5_triangle_dim: number
  p_tri_hermiticity_err: number
  p_tri_real_skew_hermiticity_err: number
  max_su2_gauss_plaq_comm_err: number
  max_su2_gauss_elec_comm_err: number
  floquet_unitarity_err: number
  floquet_nonfolding_gap: number
  floquet_zone_folding_gap: number
  bare_24port_eta: number
  bare_24port_s_gm: number
  flux_tube_zperp22_rows: FluxTubeRow[]
  string_breaking_ratio_l3: number
  passed: boolean
}

interface GravityPivotAndPageCurveAudit {
  sm_minimal_a0: number
  sm_minimal_w_spin_xi0: number
  sm_minimal_ghost_ratio_l1: number
  universal_xi_ge0_log_ceiling: number
  seesaw_product_at_xi_neg10_l5: number
  seesaw_ceiling_5_over_l2: number
  idg2_zero_count_disk_r3: number
  stelle_zero_count_disk_r3: number
  idg2_residue_at_zero: number
  stelle_ghost_residue: number
  idg2_timelike_uv_damping: number
  rs2_zero_mode_energy: number
  rs2_infinite_throat_norm_err: number
  rs2_hardy_kk_lower_bound: number
  rs2_exact_first_kk_eigenvalue: number
  hayward_k0_exact: number
  flrw_bounce_k0_finite: number
  flrw_bounce_max_k_ratio: number
  qutrit_page_max_complementarity_err: number
  qutrit_page_initial_entropy: number
  qutrit_page_peak_entropy: number
  qutrit_page_final_entropy: number
  hawking_control_final_entropy: number
  hyperbolic_3434_shell_d6: number
  pless_sym24_ortho_errors: number
  pless_sym23_css_errors: number
  rotated_petz_recovery_err_t0: number
  rotated_petz_recovery_err_t05: number
  rotated_petz_recovery_err: number
  passed: boolean
}

interface Spin10ChainRow {
  key: string
  det_exact_num: number
  det_exact_den: number
  det_positive: boolean
  log10_mi_gev: number | null
  log10_mu_gev: number | null
  alpha_u_inv: number | null
  tau_p_yr: number | null
  survives_super_k: boolean
}

interface ChiralSpin7AndSpin10SurvivalAudit {
  spin7_ground_eigenvalue: number
  spin7_gap_to_zero: number
  spin7_zero_multiplicity: number
  spin7_pos2_multiplicity: number
  spin7_quartic_suppression_l5_4: number
  spin7_bilinear_suppression_l5_4: number
  d4_proj_ghost_decay_factor: number
  d4_quartic_anisotropy_err: number
  z4_quartic_anisotropy_mag: number
  su5_d4_window_low: number
  su5_d4_window_high: number
  su5_z4_window_low: number
  su5_z4_window_high: number
  sm_b_ratio_exact: number
  g3221_cplx10_log10_mi: number
  g3221_cplx10_log10_mu: number
  g3221_cplx10_tau_p_yr: number
  g3221d_tau_p_yr: number
  minimal_su5_tau_p_yr: number
  chains: Spin10ChainRow[]
  passed: boolean
}

interface HiggsStrongCpAndSeesawAudit {
  sm_higgs_log10_mu_inst_gev: number
  sm_higgs_lam_min: number
  nelson_barr_tree_im_det: number
  nelson_barr_tree_theta_bar: number
  c_cp_benchmark: number
  pv_i1_at_1: number
  nelson_barr_portal_ceiling: number
  g3221_delta_lam_required: number
  sequestration_incompatibility_gap: number
  a4_syzygy_invariance_err: number
  a4_gcp_leading_jarlskog_cp: number
  a4_gcp_v_ub_mag: number
  a4_gcp_v_cb_mag: number
  a4_single_modulus_tension_ratio: number
  tau_i_neutrino_det_err: number
  tau_i_weinberg_no_ratio: number
  tau_i_seesaw_no_ratio: number
  passed: boolean
}

interface SingletDoubletCoannRow {
  label: string
  m_chi_gev: number
  y_eff: number
  sigma_si_total_cm2: number
  lz2024_limit_cm2: number
  ratio_to_lz: number
  passes_lz: boolean
  ratio_to_xlzd: number
}

interface DarkMatter2TInelasticAudit {
  thermal_doublet_mass_gev: number
  thermal_doublet_omega_h2: number
  xe131_delta_m_kin_kev: number
  inelastic_splitting_kev: number
  inelastic_sigma_si_1loop_cm2: number
  lz2024_si_limit_cm2: number
  inelastic_lz2024_margin_factor: number
  inelastic_xlzd_ratio: number
  singlet_doublet_coann_benchmarks: SingletDoubletCoannRow[]
  pure_dirac_higgs_admix_lz_exclusion_factor: number
  pure_dirac_higgs_portal_y0p015_lz_exclusion_factor: number
  pure_dirac_axial_z_lz_exclusion_factor: number
  pure_dirac_vector_z_lz_exclusion_factor: number
  passed: boolean
}

interface NonFfGapAndTierCAudit {
  knabe_m11_weight_sum: number
  knabe_m11_a0: number
  knabe_m11_a1: number
  knabe_m11_max_ad_ge2: number
  knabe_m11_gamma_open_bound: number
  lean_two_stage_lambda_max: number
  lean_two_stage_contraction_lhs: number
  lean_two_stage_alpha_tot: number
  lean_two_stage_gap_lower: number
  lean_gain_over_gaussian_baseline: number
  rust_volterra_lambda_max: number
  rust_gain_over_gaussian_baseline: number
  mobius_euler_c: number
  mobius_euler_w1_sq: number
  mobius_euler_tb_ratio: number
  mobius_euler_mr_l6_ratio: number
  mobius_euler_mr_l8_ratio: number
  tier_c_open_boundaries: string[]
  passed: boolean
}

interface UnifiedHuskPhysicsPayload {
  crate_name: string
  mode: string
  d4_link_qca_and_bell: D4LinkQcaAndBellAudit
  gravity_pivot_and_page_curve: GravityPivotAndPageCurveAudit
  chiral_spin7_and_spin10_survival: ChiralSpin7AndSpin10SurvivalAudit
  higgs_strong_cp_and_seesaw: HiggsStrongCpAndSeesawAudit
  dark_matter_2t_inelastic: DarkMatter2TInelasticAudit
  nonff_gap_and_tier_c: NonFfGapAndTierCAudit
  all_checks_passed: boolean
}

interface UnifiedHuskPhysicsReport {
  payload_sha256: string
  payload: UnifiedHuskPhysicsPayload
}

// =================================================================================================
// Gate Harness Helpers
// =================================================================================================

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(
  id: string,
  name: string,
  fn: () => string | Promise<string>,
): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

function stripRustComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  assert(/^[0-9a-f]{64}$/.test(expectedHex), `${label}: invalid 64-hex payload_sha256`)
  const lines = rawJson.split('\n')
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: missing canonical "payload": { block`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && l === '  },')
  assert(endIdx > startIdx, `${label}: missing closing "  }," for payload block`)
  const inner = lines.slice(startIdx + 1, endIdx).map((l) => {
    assert(l.startsWith('  '), `${label}: unexpected indent inside payload block`)
    return l.slice(2)
  })
  const canonicalPayload = ['{', ...inner, '}', ''].join('\n')
  const computedHex = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedHex === expectedHex,
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact payload_sha256 ${expectedHex}`,
  )
}

// =================================================================================================
// Independent TypeScript Pillar Cross-Calculators
// =================================================================================================

function buildD4TrianglesTs(): [number, number, number][] {
  const tris: [number, number, number][] = []
  for (let a = 0; a < 12; a++) {
    const ra = D4_POS_ROOTS[a]!
    for (let b = a + 1; b < 12; b++) {
      const rb = D4_POS_ROOTS[b]!
      const diff: [number, number, number, number] = [
        rb[0] - ra[0],
        rb[1] - ra[1],
        rb[2] - ra[2],
        rb[3] - ra[3],
      ]
      for (let c = 0; c < 12; c++) {
        const rc = D4_POS_ROOTS[c]!
        const posEq = diff[0] === rc[0] && diff[1] === rc[1] && diff[2] === rc[2] && diff[3] === rc[3]
        const negEq =
          diff[0] === -rc[0] && diff[1] === -rc[1] && diff[2] === -rc[2] && diff[3] === -rc[3]
        if (posEq || negEq) {
          tris.push([a, b, c])
        }
      }
    }
  }
  return tris
}

function checkD4LayerPartitionTs(
  layers: readonly (readonly number[])[],
): { triangles: number; collisions: number; uniformIncidence: number } {
  const tris = buildD4TrianglesTs()
  const inc = new Array<number>(12).fill(0)
  for (const [a, b, c] of tris) {
    inc[a]! += 1
    inc[b]! += 1
    inc[c]! += 1
  }
  const uniformIncidence = inc.every((x) => x === 8) ? 8 : 0
  let collisions = 0
  for (const layer of layers) {
    const seen = new Set<number>()
    for (const tIdx of layer) {
      const tri = tris[tIdx]!
      for (const r of tri) {
        if (seen.has(r)) collisions += 1
        seen.add(r)
      }
    }
  }
  return { triangles: tris.length, collisions, uniformIncidence }
}

function gargMerminChshTs(eta: number): number {
  return 2 * Math.SQRT2 * eta * eta + 2 * (1 - eta) * (1 - eta)
}

function fluxTubeAnalyticStarBoundTs(g2OverJ: number, zPerp: number): number {
  if (g2OverJ === 0) return 0
  const g2 = g2OverJ * g2OverJ
  return g2 / (g2 + 16 * zPerp)
}

function legendre11Mod3Ts(x: number): number {
  const r = ((x % 11) + 11) % 11
  if (r === 0) return 0
  if (r === 1 || r === 3 || r === 4 || r === 5 || r === 9) return 1
  return 2
}

function checkPlessSym24And23Ts(corruptEntry?: { row: number; col: number }): {
  sym24Errors: number
  sym23Errors: number
} {
  const g: number[][] = Array.from({ length: 12 }, () => new Array<number>(24).fill(0))
  for (let i = 0; i < 12; i++) {
    g[i]![i] = 1
  }
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      let val: number
      if (i === 0 && j === 0) {
        val = 0
      } else if (i === 0) {
        val = 1
      } else if (j === 0) {
        val = 2
      } else {
        val = legendre11Mod3Ts(j - i)
      }
      g[i]![12 + j] = val
    }
  }
  if (corruptEntry) {
    g[corruptEntry.row]![corruptEntry.col] = (g[corruptEntry.row]![corruptEntry.col]! + 1) % 3
  }
  let sym24Errors = 0
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      let dot = 0
      for (let c = 0; c < 24; c++) {
        dot += g[i]![c]! * g[j]![c]!
      }
      if (((dot % 3) + 3) % 3 !== 0) sym24Errors += 1
    }
  }
  const sym23: number[][] = Array.from({ length: 11 }, () => new Array<number>(23).fill(0))
  for (let i = 0; i < 11; i++) {
    for (let j = 0; j < 23; j++) {
      const v = g[i + 1]![j]! - g[i + 1]![23]! * g[0]![j]!
      sym23[i]![j] = ((v % 3) + 3) % 3
    }
  }
  let sym23Errors = 0
  for (let i = 0; i < 11; i++) {
    for (let j = 0; j < 11; j++) {
      let dot = 0
      for (let c = 0; c < 23; c++) {
        dot += sym23[i]![c]! * sym23[j]![c]!
      }
      if (((dot % 3) + 3) % 3 !== 0) sym23Errors += 1
    }
  }
  return { sym24Errors, sym23Errors }
}

function knabeOpenBoundTs(weights: readonly number[], gamma11Cert: number): {
  sum: number
  a0: number
  a1: number
  maxAdGe2: number
  gammaOpen: number
} {
  const sum = weights.reduce((acc, w) => acc + w, 0)
  const autocorr = (d: number): number => {
    let s = 0
    for (let r = 0; r < weights.length; r++) {
      if (r + d < weights.length) {
        s += weights[r]! * weights[r + d]!
      }
    }
    return s
  }
  const a0 = autocorr(0)
  const a1 = autocorr(1)
  let maxAdGe2 = 0
  for (let d = 2; d < weights.length; d++) {
    const ad = autocorr(d)
    if (ad > maxAdGe2) maxAdGe2 = ad
  }
  const gammaOpen = (sum * gamma11Cert - 2 * (a0 - a1)) / a1
  return { sum, a0, a1, maxAdGe2, gammaOpen }
}

function mobiusEulerModSqTs(c: number, x: number, y: number): number {
  const r2 = x * x + y * y
  return r2 / (1 + 2 * c * x + c * c * r2)
}

function assertRustReportInvariants(
  report: UnifiedHuskPhysicsReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'unified-husk-physics-from-work-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const p1 = p.d4_link_qca_and_bell
  assert(
    p1.passed &&
      p1.d4_root_count === 24 &&
      p1.canonical_triangles === 32 &&
      p1.plaquette_layers === 8 &&
      p1.triangles_per_layer === 4 &&
      p1.uniform_root_incidence === 8 &&
      p1.layer_edge_collisions === 0 &&
      p1.so5_triangle_dim === 125 &&
      p1.p_tri_hermiticity_err < 1e-13 &&
      p1.p_tri_real_skew_hermiticity_err < 1e-13 &&
      p1.max_su2_gauss_plaq_comm_err < 1e-13 &&
      p1.max_su2_gauss_elec_comm_err < 1e-13 &&
      p1.bare_24port_eta < 0.05 &&
      p1.bare_24port_s_gm < 2.0,
    `${expectedMode}: Pillar 1 invariants failed`,
  )

  const p2 = p.gravity_pivot_and_page_curve
  assert(
    p2.passed &&
      p2.sm_minimal_a0 === -62 &&
      p2.universal_xi_ge0_log_ceiling === 5.0 &&
      p2.seesaw_product_at_xi_neg10_l5 <= p2.seesaw_ceiling_5_over_l2 &&
      Math.abs(p2.idg2_zero_count_disk_r3 - 1.0) < 1e-5 &&
      Math.abs(p2.stelle_zero_count_disk_r3 - 2.0) < 1e-5 &&
      Math.abs(p2.idg2_residue_at_zero - 1.0) < 1e-6 &&
      Math.abs(p2.stelle_ghost_residue + 1.0) < 1e-6 &&
      p2.rs2_exact_first_kk_eigenvalue >= p2.rs2_hardy_kk_lower_bound &&
      p2.qutrit_page_max_complementarity_err < 1e-14 &&
      p2.qutrit_page_initial_entropy >= 0 &&
      Math.abs(p2.qutrit_page_initial_entropy) < 1e-13 &&
      p2.qutrit_page_peak_entropy > 2.0 &&
      p2.qutrit_page_final_entropy >= 0 &&
      Math.abs(p2.qutrit_page_final_entropy) < 1e-13 &&
      p2.hawking_control_final_entropy > 6.5 &&
      p2.pless_sym24_ortho_errors === 0 &&
      p2.pless_sym23_css_errors === 0 &&
      p2.rotated_petz_recovery_err_t0 < 1e-14 &&
      p2.rotated_petz_recovery_err_t05 < 1e-14 &&
      p2.rotated_petz_recovery_err < 1e-14,
    `${expectedMode}: Pillar 2 invariants failed`,
  )

  const p3 = p.chiral_spin7_and_spin10_survival
  assert(
    p3.passed &&
      Math.abs(p3.spin7_ground_eigenvalue + 14.0) < 1e-12 &&
      p3.spin7_zero_multiplicity === 8 &&
      p3.spin7_pos2_multiplicity === 7 &&
      p3.d4_quartic_anisotropy_err < 1e-15 &&
      p3.g3221_cplx10_log10_mi < 10.218 &&
      p3.g3221_cplx10_tau_p_yr > 5.79e36 &&
      p3.g3221d_tau_p_yr < 2.4e34 &&
      p3.minimal_su5_tau_p_yr < 2.4e34,
    `${expectedMode}: Pillar 3 invariants failed`,
  )

  const p4 = p.higgs_strong_cp_and_seesaw
  assert(
    p4.passed &&
      Math.abs(p4.sm_higgs_log10_mu_inst_gev - 10.218) < 0.002 &&
      Math.abs(p4.sm_higgs_lam_min - -0.01269) < 0.0005 &&
      p4.nelson_barr_tree_im_det < 1e-14 &&
      p4.nelson_barr_tree_theta_bar < 1e-14 &&
      p4.nelson_barr_portal_ceiling < 8.0e-8 &&
      p4.sequestration_incompatibility_gap > 1.0e11 &&
      p4.a4_gcp_v_ub_mag > 0.05 &&
      p4.a4_gcp_v_cb_mag > 0.1 &&
      p4.a4_gcp_leading_jarlskog_cp < 1e-15 &&
      p4.a4_single_modulus_tension_ratio > 13.1 &&
      p4.tau_i_weinberg_no_ratio > 0.6 &&
      p4.tau_i_seesaw_no_ratio < 0.036,
    `${expectedMode}: Pillar 4 invariants failed`,
  )

  const p5 = p.dark_matter_2t_inelastic
  assert(
    p5.passed &&
      Math.abs(p5.thermal_doublet_omega_h2 - 0.12) < 1e-4 &&
      p5.xe131_delta_m_kin_kev < p5.inelastic_splitting_kev &&
      p5.inelastic_lz2024_margin_factor > 39.0 &&
      p5.inelastic_xlzd_ratio > 0.22 &&
      p5.inelastic_xlzd_ratio < 0.25 &&
      p5.singlet_doublet_coann_benchmarks.length === 3 &&
      p5.singlet_doublet_coann_benchmarks.every(
        (b) => b.passes_lz && b.ratio_to_lz < 1.0 && b.ratio_to_xlzd > 3.8 && b.ratio_to_xlzd < 8.6,
      ) &&
      p5.pure_dirac_higgs_admix_lz_exclusion_factor > 6.0 &&
      p5.pure_dirac_higgs_portal_y0p015_lz_exclusion_factor > 3.5 &&
      p5.pure_dirac_axial_z_lz_exclusion_factor > 450.0 &&
      p5.pure_dirac_vector_z_lz_exclusion_factor > 1.0e7,
    `${expectedMode}: Pillar 5 invariants failed`,
  )

  const p6 = p.nonff_gap_and_tier_c
  assert(
    p6.passed &&
      p6.knabe_m11_weight_sum === 203 &&
      p6.knabe_m11_a0 === 3791 &&
      p6.knabe_m11_a1 === 3556 &&
      p6.knabe_m11_gamma_open_bound >= 0.651577 &&
      p6.lean_two_stage_contraction_lhs <= 0.74 &&
      p6.lean_two_stage_alpha_tot <= 0.03 &&
      p6.lean_two_stage_gap_lower >= 0.68 &&
      p6.lean_gain_over_gaussian_baseline > 6666.0 &&
      p6.rust_gain_over_gaussian_baseline > 10860.0 &&
      p6.tier_c_open_boundaries.length === 6,
    `${expectedMode}: Pillar 6 invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/unified-husk-physics-from-work-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const smokeJsonPath = resolve(crateDir, 'results-smoke.json')
  const fullJsonPath = resolve(crateDir, 'results-full.json')
  const binPath = resolve(ROOT, 'target/release/unified-husk-physics-from-work-rust')

  const reportBox: {
    smokeRaw: string
    fullRaw: string
    smoke: UnifiedHuskPhysicsReport | null
    full: UnifiedHuskPhysicsReport | null
  } = {
    smokeRaw: '',
    fullRaw: '',
    smoke: null,
    full: null,
  }

  // Gate 1: rust_crate_hygiene_and_artifacts
  await runGate('G01', 'rust_crate_hygiene_and_artifacts', () => {
    assert(existsSync(cargoTomlPath), `Missing ${cargoTomlPath}`)
    assert(existsSync(libRsPath), `Missing ${libRsPath}`)
    assert(existsSync(mainRsPath), `Missing ${mainRsPath}`)
    assertCuratedRustCargoToml(readFileSync(cargoTomlPath, 'utf8'), cargoTomlPath)

    const libSrc = readFileSync(libRsPath, 'utf8')
    const mainSrc = readFileSync(mainRsPath, 'utf8')
    assert(libSrc.includes('#![forbid(unsafe_code)]'), 'src/lib.rs missing #![forbid(unsafe_code)]')
    assert(libSrc.includes('#![deny(warnings)]'), 'src/lib.rs missing #![deny(warnings)]')
    assert(mainSrc.includes('#![forbid(unsafe_code)]'), 'src/main.rs missing #![forbid(unsafe_code)]')
    assert(mainSrc.includes('#![deny(warnings)]'), 'src/main.rs missing #![deny(warnings)]')

    const codeOnly = stripRustComments(libSrc) + '\n' + stripRustComments(mainSrc)
    assert(!/\brand\b/.test(codeOnly), 'PRNG/rand token forbidden in deterministic Rust engine')
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap/deterministic order)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet/deterministic order)')

    if (!existsSync(binPath)) {
      const buildRes = spawnSync(
        'cargo',
        [
          'build',
          '--manifest-path',
          resolve(ROOT, 'Cargo.toml'),
          '--release',
          '--locked',
          '-p',
          'unified-husk-physics-from-work-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(smokeJsonPath), `Missing smoke artifact: ${smokeJsonPath}`)
    reportBox.smokeRaw = readFileSync(smokeJsonPath, 'utf8')
    reportBox.smoke = JSON.parse(reportBox.smokeRaw) as UnifiedHuskPhysicsReport

    if (!ALLOW_SMOKE) {
      assert(existsSync(fullJsonPath), `Missing full artifact: ${fullJsonPath}`)
      reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as UnifiedHuskPhysicsReport
    } else if (existsSync(fullJsonPath)) {
      reportBox.fullRaw = readFileSync(fullJsonPath, 'utf8')
      reportBox.full = JSON.parse(reportBox.fullRaw) as UnifiedHuskPhysicsReport
    }

    return `Cargo.toml curated, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, smoke + ${reportBox.full ? 'full' : 'smoke-only'} JSON parsed`
  })

  // Gate 2: rust_locked_live_determinism_and_sha256
  await runGate('G02', 'rust_locked_live_determinism_and_sha256', () => {
    const smokeRep = reportBox.smoke
    assert(smokeRep !== null, 'smokeReport missing from Gate 1')
    verifyPayloadSha256(reportBox.smokeRaw, smokeRep.payload_sha256, 'results-smoke.json')
    assertRustReportInvariants(smokeRep, 'smoke')

    const resSmoke = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke.status === 0, `Live Rust binary --mode smoke failed: ${resSmoke.stderr}`)
    const liveSmoke = JSON.parse(resSmoke.stdout) as UnifiedHuskPhysicsReport
    verifyPayloadSha256(resSmoke.stdout, liveSmoke.payload_sha256, 'live-smoke')
    assert(
      liveSmoke.payload_sha256 === smokeRep.payload_sha256,
      `Live --mode smoke SHA-256 ${liveSmoke.payload_sha256} != results-smoke.json ${smokeRep.payload_sha256}`,
    )

    let fullTag = 'smoke-only'
    const fullRep = reportBox.full
    if (!ALLOW_SMOKE && fullRep !== null) {
      verifyPayloadSha256(reportBox.fullRaw, fullRep.payload_sha256, 'results-full.json')
      assertRustReportInvariants(fullRep, 'full')
      const resFull = spawnSync(binPath, ['--mode', 'full', '--json'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(resFull.status === 0, `Live Rust binary --mode full failed: ${resFull.stderr}`)
      const liveFull = JSON.parse(resFull.stdout) as UnifiedHuskPhysicsReport
      verifyPayloadSha256(resFull.stdout, liveFull.payload_sha256, 'live-full')
      assert(
        liveFull.payload_sha256 === fullRep.payload_sha256,
        `Live --mode full SHA-256 ${liveFull.payload_sha256} != results-full.json ${fullRep.payload_sha256}`,
      )
      assert(
        smokeRep.payload_sha256 !== fullRep.payload_sha256,
        'smoke and full SHA-256 must differ cleanly by mode',
      )
      fullTag = `full=${fullRep.payload_sha256.slice(0, 12)}`
    }

    return `Bit-exact live --locked determinism verified (smoke=${smokeRep.payload_sha256.slice(0, 12)}, ${fullTag})`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload

    // Pillar 1: D_4 8x4 partition, bare 24-port dispersal, z_perp=22 flux-tube Bell channeling
    const d4Part = checkD4LayerPartitionTs(D4_PLAQ_LAYERS)
    assert(
      d4Part.triangles === p.d4_link_qca_and_bell.canonical_triangles &&
        d4Part.collisions === 0 &&
        d4Part.uniformIncidence === 8,
      'Pillar 1 D_4 triangle partition mismatch',
    )
    assertClose(1 / 24, p.d4_link_qca_and_bell.bare_24port_eta, EPS, 'Pillar 1 bare 24-port eta')
    assertClose(
      gargMerminChshTs(1 / 24),
      p.d4_link_qca_and_bell.bare_24port_s_gm,
      EPS,
      'Pillar 1 bare 24-port S_GM',
    )
    for (const row of p.d4_link_qca_and_bell.flux_tube_zperp22_rows) {
      const bound = fluxTubeAnalyticStarBoundTs(row.g2_over_j, 22)
      assertClose(bound, row.analytic_star_bound, EPS, `Pillar 1 analytic_star_bound g2/J=${row.g2_over_j}`)
      assert(
        row.exact_min_eta + 1e-12 >= bound,
        `Pillar 1 exact_min_eta below analytic bound at g2/J=${row.g2_over_j}`,
      )
      assertClose(
        gargMerminChshTs(row.exact_min_eta),
        row.garg_mermin_s,
        1e-11,
        `Pillar 1 S_GM at g2/J=${row.g2_over_j}`,
      )
    }

    // Pillar 2: Induced-gravity ceiling, RS-II throat norm, Hayward/FLRW bounce, {3,4,3,4}, Pless Sym(24)/(23)
    const p2 = p.gravity_pivot_and_page_curve
    assertClose(5 / 283, p2.sm_minimal_ghost_ratio_l1, EPS, 'Pillar 2 minimal SM ghost ratio')
    assertClose(5 / 25, p2.seesaw_ceiling_5_over_l2, EPS, 'Pillar 2 5/L^2 seesaw ceiling')
    assertClose(24 / 0.5 ** 4, p2.hayward_k0_exact, EPS, 'Pillar 2 Hayward K(0)')
    const flrwK0 = 192 * Math.PI * Math.PI * (4 / 3) * (4 / 3)
    assertClose(flrwK0, p2.flrw_bounce_k0_finite, 1e-9, 'Pillar 2 FLRW bounce K(0)')
    assert(18 ** 6 === p2.hyperbolic_3434_shell_d6, 'Pillar 2 {3,4,3,4} D=6 shell mismatch')
    assertClose(6 * Math.log(3), p2.hawking_control_final_entropy, EPS, 'Pillar 2 Hawking entropy')
    const pless = checkPlessSym24And23Ts()
    assert(
      pless.sym24Errors === 0 &&
        pless.sym23Errors === 0 &&
        p2.pless_sym24_ortho_errors === 0 &&
        p2.pless_sym23_css_errors === 0,
      'Pillar 2 Pless Sym(24)/Sym(23) orthogonality mismatch',
    )

    // Pillar 3: Spin(7) quartic decay, root-summed D_4 isotropy, SU(5) windows, SM slope ratio
    const p3 = p.chiral_spin7_and_spin10_survival
    assertClose(Math.exp(-4 * 0.8 * 4), p3.spin7_quartic_suppression_l5_4, EPS, 'Pillar 3 Spin(7) quartic')
    assertClose(Math.exp(-2 * 0.8 * 4), p3.spin7_bilinear_suppression_l5_4, EPS, 'Pillar 3 Spin(7) bilinear')
    assertClose(3 - 2 * Math.SQRT2, p3.d4_proj_ghost_decay_factor, EPS, 'Pillar 3 D_4 ghost decay')
    const evalD4QuarticFromRoots = (vec: readonly [number, number, number, number]): number => {
      let s2 = 0
      let s4 = 0
      for (const r of D4_POS_ROOTS) {
        const dot = r[0] * vec[0] + r[1] * vec[1] + r[2] * vec[2] + r[3] * vec[3]
        const d2 = dot * dot
        s2 += d2
        s4 += d2 * d2
      }
      return s2 / 6 + (0.25 - 1 / 3) * (s4 / 3)
    }
    assertClose(
      Math.abs(evalD4QuarticFromRoots([0.2, 0, 0, 0]) - evalD4QuarticFromRoots([0.1, 0.1, 0.1, 0.1])),
      p3.d4_quartic_anisotropy_err,
      EPS,
      'Pillar 3 root-summed D_4 quartic isotropy',
    )
    assertClose(115 / 218, p3.sm_b_ratio_exact, EPS, 'Pillar 3 SM b ratio')
    const chainMap = new Map(p3.chains.map((c) => [c.key, c]))
    assert(
      chainMap.get('G_3221_126_cplx10')?.det_exact_num === 29 &&
        chainMap.get('G_3221_126_cplx10')?.det_exact_den === 2 &&
        chainMap.get('G_3221_126_cplx10')?.survives_super_k === true &&
        chainMap.get('G_3221D_126_real10')?.survives_super_k === false &&
        chainMap.get('G_3211_126')?.det_exact_num === -23 &&
        chainMap.get('Flipped_SU5')?.det_exact_num === -989,
      'Pillar 3 Spin(10) chain classification mismatch',
    )

    // Pillar 4: Live Yukawa c_CP, Nelson-Barr portal ceiling, 1.011e11x gap, live m_e/m_tau tension
    const p4 = p.higgs_strong_cp_and_seesaw
    const g1Nb = [0.42, -0.31, 0.55]
    const g2Nb = [0.27, 0.48, -0.19]
    const alphaNb = 1.15
    let cCpIm = 0
    for (let j = 0; j < 3; j++) {
      const aRe = g1Nb[j]! * Math.cos(alphaNb) + g2Nb[j]! * Math.cos(-alphaNb)
      const aIm = g1Nb[j]! * Math.sin(alphaNb) + g2Nb[j]! * Math.sin(-alphaNb)
      const bRe = g1Nb[j]! * Math.cos(alphaNb)
      const bIm = g1Nb[j]! * Math.sin(alphaNb)
      cCpIm += aRe * bIm + aIm * bRe
    }
    const cCpExpected = Math.abs(cCpIm)
    assertClose(cCpExpected, p4.c_cp_benchmark, EPS, 'Pillar 4 live c_CP benchmark')
    const portalExpected = (16 * Math.PI * Math.PI * 1e-10) / (cCpExpected * 0.5)
    assertClose(portalExpected, p4.nelson_barr_portal_ceiling, 1e-15, 'Pillar 4 portal ceiling')
    const gapExpected = p4.g3221_delta_lam_required / (p4.nelson_barr_portal_ceiling ** 2 / (4 * 0.01))
    assertClose(gapExpected, p4.sequestration_incompatibility_gap, 1e-2, 'Pillar 4 sequestration gap')
    assertClose(
      0.225 / Math.sqrt(0.51099895 / 1776.86),
      p4.a4_single_modulus_tension_ratio,
      EPS,
      'Pillar 4 live A_4 m_e/m_tau tension',
    )
    assert(
      p4.tau_i_weinberg_no_ratio > 0.6 && p4.tau_i_seesaw_no_ratio < 0.036,
      'Pillar 4 live Weinberg vs Type-I seesaw NO flip failed',
    )

    // Pillar 5: Xe-131 kinematic ceiling, LZ 2024 margin, XLZD ratio
    const p5 = p.dark_matter_2t_inelastic
    const mXe = 131.293 * 0.931494
    const vMaxC = (544.0 + 238.0) / 299792.458
    const muXe = (p5.thermal_doublet_mass_gev * mXe) / (p5.thermal_doublet_mass_gev + mXe)
    const dmKin = 0.5 * muXe * vMaxC * vMaxC * 1e6
    assertClose(dmKin, p5.xe131_delta_m_kin_kev, 1e-10, 'Pillar 5 Xe-131 kinematic ceiling')
    assertClose(
      p5.lz2024_si_limit_cm2 / p5.inelastic_sigma_si_1loop_cm2,
      p5.inelastic_lz2024_margin_factor,
      EPS,
      'Pillar 5 LZ 2024 margin',
    )

    // Pillar 6: Weighted open-chain Knabe M=11, Lean/Rust gains, Mobius-Euler c=3/5
    const p6 = p.nonff_gap_and_tier_c
    const kn = knabeOpenBoundTs([15, 17, 19, 20, 20, 21, 20, 20, 19, 17, 15], 13.729104)
    assertClose(kn.sum, p6.knabe_m11_weight_sum, EPS, 'Pillar 6 Knabe sum')
    assertClose(kn.a0, p6.knabe_m11_a0, EPS, 'Pillar 6 Knabe A0')
    assertClose(kn.a1, p6.knabe_m11_a1, EPS, 'Pillar 6 Knabe A1')
    assertClose(kn.maxAdGe2, p6.knabe_m11_max_ad_ge2, EPS, 'Pillar 6 Knabe max Ad>=2')
    assertClose(kn.gammaOpen, p6.knabe_m11_gamma_open_bound, EPS, 'Pillar 6 Knabe gamma_open')
    const w1Sq = 1 / 1.6 ** 2
    assertClose(w1Sq, p6.mobius_euler_w1_sq, EPS, 'Pillar 6 Mobius-Euler w1^2')
    assertClose(w1Sq / mobiusEulerModSqTs(0.6, -1.0, 0.0), p6.mobius_euler_tb_ratio, EPS, 'Pillar 6 TB ratio')
    assertClose(
      w1Sq / mobiusEulerModSqTs(0.6, -0.4164, 0.7212),
      p6.mobius_euler_mr_l6_ratio,
      EPS,
      'Pillar 6 MR L=6 ratio',
    )
    assertClose(
      w1Sq / mobiusEulerModSqTs(0.6, -0.1371, 0.9591),
      p6.mobius_euler_mr_l8_ratio,
      EPS,
      'Pillar 6 MR L=8 ratio',
    )

    return `All 6 independent TS cross-checks match Rust (${p.mode}) within tolerance: D_4 8x4 + z_perp=22 Bell, IDG2/RS-II/bounce/Page/Pless, Spin(7)+Spin(10), 1.011e11x sequestration + tau=i seesaw, 2T inelastic DM, Knabe M=11 + Mobius-Euler`
  })

  // Gate 4: lean4_kernel_and_axioms_crosscheck
  await runGate('G04', 'lean4_kernel_and_axioms_crosscheck', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/UnifiedHuskPhysicsFromWork.lean')
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 80, `Top /-! ... -/ must close before line 80 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    for (const imp of REQUIRED_WORK_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required Work import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_UHP_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    // Live #print axioms verification against the Lean 4.35.0 kernel
    const axiomInput =
      ['import Vibe.UnifiedHuskPhysicsFromWork']
        .concat(REQUIRED_UHP_THEOREMS.map((t) => `#print axioms Vibe.UnifiedHuskPhysicsFromWork.${t}`))
        .join('\n') + '\n'
    const axRes = spawnSync(
      'elan',
      [
        'run',
        'leanprover/lean4:v4.35.0',
        'lake',
        '--dir',
        resolve(ROOT, 'code/proof'),
        'env',
        'lean',
        '--stdin',
      ],
      {
        input: axiomInput,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      },
    )
    assert(axRes.status === 0, `Lean #print axioms failed: ${axRes.stderr || axRes.stdout}`)
    const normalizedOut = axRes.stdout.replace(/\r?\n\s*/g, ' ')
    for (const thm of REQUIRED_UHP_THEOREMS) {
      const fq = `Vibe.UnifiedHuskPhysicsFromWork.${thm}`
      const re = new RegExp(`'${fq.replace(/\./g, '\\.')}' depends on axioms: \\[([^\\]]+)\\]`)
      const m = normalizedOut.match(re)
      assert(m !== null, `Missing #print axioms output for ${fq}`)
      const axioms = m[1]!
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
      assert(axioms.length > 0, `Empty axiom list for ${fq}`)
      for (const ax of axioms) {
        assert(ALLOWED_LEAN_AXIOMS.has(ax), `Disallowed axiom ${ax} on ${fq}`)
      }
    }

    return '6/6 Work.* imports + 6/6 thm_uhp_* theorems verified live via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound] (0 sorry/admit/axiom/native_decide)'
  })

  // Gate 5: note_hygiene_and_crosscheck
  await runGate('G05', 'note_hygiene_and_crosscheck', () => {
    const notePath = resolve(ROOT, 'note/unified-husk-physics-from-work.md')
    assert(existsSync(notePath), `Missing synthesis note: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')
    assert(!note.includes('\u2014'), 'Synthesis note must not contain em-dashes')
    assert(!note.includes(';'), 'Synthesis note must not contain semicolons')
    assert(!/\bcores?\b/i.test(note), 'Synthesis note must not contain the banned word core/cores')
    assert(!note.includes('/Users/'), 'Synthesis note must not leak local machine paths')
    assert(!note.includes('worktree'), 'Synthesis note must not leak worktree paths')
    assert(!note.includes('note/project/'), 'Synthesis note must not leak private note/project/ paths')
    for (const thm of REQUIRED_UHP_THEOREMS) {
      assert(note.includes(thm), `Synthesis note missing theorem citation ${thm}`)
    }
    const smokeRep = reportBox.smoke
    assert(smokeRep !== null, 'smokeReport missing')
    assert(note.includes(smokeRep.payload_sha256), 'Synthesis note missing smoke payload_sha256')
    if (reportBox.full !== null) {
      assert(note.includes(reportBox.full.payload_sha256), 'Synthesis note missing full payload_sha256')
    }
    assert(note.includes('Tier C'), 'Synthesis note missing honest Tier C open-boundary section')
    assert(note.includes('depth-9'), 'Synthesis note must state depth-9 pure-gauge schedule')
    assert(note.includes('Born rule'), 'Synthesis note must state Key 8 posited Born rule')
    assert(note.includes('Key 6'), 'Synthesis note must state Key 6 flat-to-curved stand-in boundary')
    assert(note.includes('M_s = 1.5'), 'Synthesis note must specify M_s = 1.5 for IDG2 damping')
    assert(note.includes('10.218') && note.includes('-0.01269'), 'Synthesis note must cite canonical 2-loop Higgs instability')
    assert(note.includes('0.237x') && note.includes('coannihilation'), 'Synthesis note must separate sub-XLZD pure doublet from XLZD coannihilation window')
    return 'Synthesis note verified: 0 em-dashes/semicolons/core(s)/private leaks, 6/6 theorems, Key 6/Key 8/depth-9/M_s=1.5/XLZD separation, full+smoke SHA-256'
  })

  // Gate 6: 12 live computational mutants across all 6 pillars + canonical SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'd4_layer_partition_collision_breaks_schedule',
      description: 'Swapping two triangles across D_4 layers creates root collisions inside a parallel layer',
      run: () => {
        const base = checkD4LayerPartitionTs(D4_PLAQ_LAYERS)
        assert(base.collisions === 0, 'M01 baseline must have 0 collisions')
        const badLayers = D4_PLAQ_LAYERS.map((l) => [...l])
        const tmp = badLayers[0]![0]!
        badLayers[0]![0] = badLayers[1]![0]!
        badLayers[1]![0] = tmp
        const mut = checkD4LayerPartitionTs(badLayers)
        assertMutantRejected(() => mut.collisions === 0, 'M01 swapped D_4 layer must fail 0-collision check')
      },
    },
    {
      id: 'M02',
      name: 'bare_24port_dispersal_fails_eberhard_and_chsh',
      description: 'Bare 0-link 24-port dispersal eta=1/24 violates both Eberhard (>2/3) and CHSH (S_GM>2)',
      run: () => {
        const etaFlux = fluxTubeAnalyticStarBoundTs(50, 22)
        assert(etaFlux > 2 / 3 && gargMerminChshTs(etaFlux) > 2.0, 'M02 baseline g2/J=50 must beat Eberhard+CHSH')
        const etaBare = 1 / 24
        assertMutantRejected(
          () => etaBare > 2 / 3 && gargMerminChshTs(etaBare) > 2.0,
          'M02 bare 24-port eta=1/24 must fail Bell violation thresholds',
        )
      },
    },
    {
      id: 'M03',
      name: 'weak_coupling_g2_over_j_20_fails_eberhard',
      description: 'Dropping flux-tube coupling from g^2/J=35 to 20 drops channeling below Eberhard 2/3',
      run: () => {
        assert(fluxTubeAnalyticStarBoundTs(35, 22) > 2 / 3, 'M03 baseline g^2/J=35 must beat 2/3')
        assertMutantRejected(
          () => fluxTubeAnalyticStarBoundTs(20, 22) > 2 / 3,
          'M03 g^2/J=20 must fail Eberhard 2/3 threshold',
        )
      },
    },
    {
      id: 'M04',
      name: 'naive_1loop_induced_gravity_above_log_ceiling_5_has_ghost',
      description: 'Evaluating m_2^2 / Lambda^2 = w_spin(n0, nw, n1, xi) / (24 c_tot L) at L=6.0 drops below 1, forcing a sub-cutoff Weyl ghost',
      run: () => {
        const inducedGhostRatio = (n0: number, nw: number, n1: number, xi: number, logL: number): number => {
          const wSpin = n0 * (1 - 6 * xi) + nw - 4 * n1
          const cTot = (n0 + 3 * nw + 12 * n1) / 120
          return wSpin / (24 * cTot * logL)
        }
        // Maximal xi >= 0 scalar-only spectrum (nw=0, n1=0, xi=0): m_2^2 / Lambda^2 = 5 / L >= 1 at L = 4.5
        assert(inducedGhostRatio(4, 0, 0, 0, 4.5) >= 1.0, 'M04 baseline L=4.5 sits above ghost cutoff')
        // Pushing L past 5 (L = 6.0) forces m_2^2 / Lambda^2 = 5/6 < 1 (ghost below UV cutoff)
        assertMutantRejected(
          () => inducedGhostRatio(4, 0, 0, 0, 6.0) >= 1.0,
          'M04a L=6.0 must fail ghost-free IR condition m_2^2 / Lambda^2 >= 1',
        )
        // Minimal SM spectrum (4, 45, 12, xi=0) already fails at L=1 (5/283 < 1)
        assertMutantRejected(
          () => inducedGhostRatio(4, 45, 12, 0, 1.0) >= 1.0,
          'M04b minimal SM at L=1.0 must fail ghost-free IR condition (5/283 < 1)',
        )
      },
    },
    {
      id: 'M05',
      name: 'stelle_negative_ghost_residue_fails_idg2_positive_pole_audit',
      description: 'Substituting Stelle quadratic gravity (2 poles, -1 ghost residue) fails ghost-free IDG2 criteria',
      run: () => {
        const p2 = reportBox.smoke!.payload.gravity_pivot_and_page_curve
        const isGhostFree = (zeros: number, res: number): boolean =>
          Math.abs(zeros - 1.0) < 1e-4 && res > 0.5
        assert(isGhostFree(p2.idg2_zero_count_disk_r3, p2.idg2_residue_at_zero), 'M05 IDG2 baseline must pass')
        assertMutantRejected(
          () => isGhostFree(p2.stelle_zero_count_disk_r3, p2.stelle_ghost_residue),
          'M05 Stelle ghost control must fail positive-residue single-pole audit',
        )
      },
    },
    {
      id: 'M06',
      name: 'hawking_monotonic_entropy_fails_unitary_page_return',
      description: 'Monotonic Hawking final entropy 6*ln(3) violates unitary Page return to zero entropy',
      run: () => {
        const p2 = reportBox.smoke!.payload.gravity_pivot_and_page_curve
        assert(Math.abs(p2.qutrit_page_final_entropy) < 1e-12, 'M06 unitary baseline must return to 0')
        assertMutantRejected(
          () => Math.abs(p2.hawking_control_final_entropy) < 1e-12,
          'M06 Hawking monotonic control must fail unitary zero-entropy return',
        )
      },
    },
    {
      id: 'M07',
      name: 'corrupted_pless_sym24_breaks_ternary_css_orthogonality',
      description: 'Flipping a single GF(3) entry in Pless Sym(24) breaks self-orthogonality and [[23,1,8]]_3 CSS check',
      run: () => {
        const base = checkPlessSym24And23Ts()
        assert(base.sym24Errors === 0 && base.sym23Errors === 0, 'M07 baseline Pless must have 0 errors')
        const mut = checkPlessSym24And23Ts({ row: 3, col: 17 })
        assertMutantRejected(
          () => mut.sym24Errors === 0 && mut.sym23Errors === 0,
          'M07 corrupted Pless Sym(24) entry must break mod-3 orthogonality',
        )
      },
    },
    {
      id: 'M08',
      name: 'd_parity_g3221d_and_negative_det_chains_fail_spin10_survival',
      description: 'Switching from broken-D-parity G_3221 to G_3221D or G_3211 fails Super-K or determinant positivity',
      run: () => {
        const chains = reportBox.smoke!.payload.chiral_spin7_and_spin10_survival.chains
        const g3221 = chains.find((c) => c.key === 'G_3221_126_cplx10')!
        const g3221d = chains.find((c) => c.key === 'G_3221D_126_real10')!
        const g3211 = chains.find((c) => c.key === 'G_3211_126')!
        assert(g3221.det_positive && g3221.survives_super_k, 'M08 baseline G_3221 must survive')
        assertMutantRejected(
          () => g3221d.det_positive && g3221d.survives_super_k,
          'M08 G_3221D must fail Super-K proton-decay survival',
        )
        assertMutantRejected(
          () => g3211.det_positive && g3211.survives_super_k,
          'M08 G_3211 must fail determinant positivity',
        )
      },
    },
    {
      id: 'M09',
      name: 'identifying_delta_r_equals_sigma_violates_sequestration_no_go',
      description: 'Setting Delta_R = Sigma with Nelson-Barr portal ceiling fails Higgs stability threshold by >10^11x',
      run: () => {
        const p4 = reportBox.smoke!.payload.higgs_strong_cp_and_seesaw
        const maxStabilizingShift = p4.nelson_barr_portal_ceiling ** 2 / (4 * 0.01)
        assert(p4.g3221_delta_lam_required > 0.013, 'M09 baseline requires Delta_lam > 0.013')
        assertMutantRejected(
          () => maxStabilizingShift >= p4.g3221_delta_lam_required,
          'M09 unified scalar Delta_R = Sigma cannot stabilize Higgs under Nelson-Barr nEDM bound',
        )
      },
    },
    {
      id: 'M10',
      name: 'pure_dirac_higgs_and_z_portal_dark_twins_fail_lz2024',
      description: 'Reverting from 500 keV inelastic Majorana 2T sector to live-computed pure-Dirac dark twins violates LZ 2024',
      run: () => {
        const p5 = reportBox.smoke!.payload.dark_matter_2t_inelastic
        assert(
          p5.inelastic_lz2024_margin_factor > 39.0 &&
            p5.singlet_doublet_coann_benchmarks.every((b) => b.passes_lz && b.ratio_to_xlzd > 3.8),
          'M10 inelastic Majorana doublet + singlet-doublet coannihilation baseline clears LZ 2024',
        )
        assertMutantRejected(
          () => p5.pure_dirac_higgs_portal_y0p015_lz_exclusion_factor < 1.0,
          'M10a pure-Dirac Higgs-portal (3.85x over LZ) must be rejected',
        )
        assertMutantRejected(
          () => p5.pure_dirac_higgs_admix_lz_exclusion_factor < 1.0,
          'M10b pure-Dirac Higgs-admixed c_A=1/3 twin (6.40x over LZ) must be rejected',
        )
        assertMutantRejected(
          () => p5.pure_dirac_axial_z_lz_exclusion_factor < 1.0,
          'M10c pure-Dirac axial Z-portal (460.5x over LZ) must be rejected',
        )
        assertMutantRejected(
          () => p5.pure_dirac_vector_z_lz_exclusion_factor < 1.0,
          'M10d pure-Dirac vector Z-portal (1.45e7x over LZ) must be rejected',
        )
      },
    },
    {
      id: 'M11',
      name: 'flat_knabe_weights_fail_optimized_m11_open_gap_bound',
      description: 'Replacing optimized M=11 dome weights with equal-budget flat weights [1,...,1] fails the >= 0.651577 Knabe bound',
      run: () => {
        const opt = knabeOpenBoundTs([15, 17, 19, 20, 20, 21, 20, 20, 19, 17, 15], 13.729104)
        assert(opt.gammaOpen >= 0.651577, 'M11 optimized M=11 weights must certify >= 0.651577')
        const flat = knabeOpenBoundTs([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], (11 * 13.729104) / 203)
        assertMutantRejected(
          () => flat.gammaOpen >= 0.651577,
          'M11 unoptimized flat weights must fail >= 0.651577 open-chain Knabe threshold',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_json_payload_and_mutated_report_rejected',
      description: 'Flipping one byte in serialized artifact fails canonical SHA-256 and invariant audit',
      run: () => {
        const smokeRep = reportBox.smoke
        assert(smokeRep !== null && reportBox.smokeRaw.length > 0, 'M12 smoke artifact required')
        const tampered = reportBox.smokeRaw.replace('"canonical_triangles": 32', '"canonical_triangles": 31')
        assert(tampered !== reportBox.smokeRaw, 'M12 tamper substitution must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, smokeRep.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered JSON payload must fail canonical SHA-256 verification')

        const mutated = JSON.parse(reportBox.smokeRaw) as UnifiedHuskPhysicsReport
        mutated.payload.gravity_pivot_and_page_curve.pless_sym24_ortho_errors = 1
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated Pless orthogonality error must fail assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed across all 6 pillars + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'unified-husk-physics-from-work',
          mode: activeReport?.payload.mode ?? 'unknown',
          payload_sha256: activeReport?.payload_sha256 ?? null,
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`\n=== unified-husk-physics-from-work (${activeReport?.payload.mode ?? 'unknown'}) ===`)
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
