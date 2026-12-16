#!/usr/bin/env tsx
// Fail-closed cross-verifier for Curved {3,4,3,4} Non-Abelian SU(2) Bell Survival,
// Dynamical Meson/Baryon String Breaking, CurvedFan(3) Confinement, Interacting 1-Loop
// phi^4 Horosphere RG, and Discrete AdS_5 BF Bound (Vibe.Curved3434NonAbelianBellAndHorosphereRG).
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { CURATED_RUST_DEPS, extractCargoDependencyNames } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

const EPS = 1e-12

const REQUIRED_UPSTREAM_IMPORTS: readonly string[] = [
  'Work.Curved3434ManyBodyQCAAndHorosphereContinuum',
  'Work.Curved3434NonAbelianBellAndInteractingHorosphereRG',
  'Vibe.CoxeterTransport',
  'Vibe.CuspGrowth',
  'Vibe.Curved3434GaugeBellAndHorosphereBridge',
]

const REQUIRED_CNBH_THEOREMS: readonly string[] = [
  'thm_cnbh_curved_3434_nonabelian_su2_intertwiner_gauss_closure',
  'thm_cnbh_curved_many_body_bell_survival_and_dynamical_string_breaking',
  'thm_cnbh_curved_fan3_dag_transfer_gap_and_confinement_advantage',
  'thm_cnbh_nested_d3_horosphere_o4_norm_resolvent_and_phi4_loop_rg',
  'thm_cnbh_discrete_ads5_bf_bound_and_horosphere_scaling_lock',
  'thm_cnbh_key6_key8_continuum_and_born_scope_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const WORKSPACE_INTERNAL_ALLOWLIST: ReadonlySet<string> = new Set([
  ...CURATED_RUST_DEPS,
  'coxeter-3434',
])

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

interface NonAbelianVertexAndHingeAudit {
  num_vertices: number
  num_edges: number
  num_triangles: number
  matter_site_dim: number
  link_dim: number
  edge_space_dim: number
  bare_hinge_hilbert_dim: number
  edge_hop_hermiticity_err: number
  edge_hop_gauss_comm_err: number
  edge_hop_unitarity_err: number
  edge_hop_unitary_gauss_comm_err: number
  plaquette_hermiticity_err: number
  singlet_initial_gauss_residual: number
  nonsinglet_initial_gauss_norm: number
  hinge_qca_unitarity_err_singlet: number
  hinge_qca_unitarity_err_nonsinglet: number
  hinge_qca_gauss_comm_err_singlet: number
  hinge_qca_gauss_comm_err_nonsinglet: number
  plaquette_noncommutator_norm_singlet: number
  plaquette_noncommutator_norm_nonsinglet: number
  passed: boolean
}

interface NonAbelianStringBreakingPoint {
  mass: number
  g_sq: number
  string_length_l: number
  ratio_2m_over_sigma_su2_l: number
  phase_label: string
  intact_tube_prob_avg: number
  broken_two_meson_prob_avg: number
  meson_pair_count_avg: number
  baryon_site_avg: number
  total_pair_count_avg: number
  transverse_flux_avg: number
  min_horodecki_chsh: number
  avg_horodecki_chsh: number
  final_horodecki_chsh: number
  avg_garg_mermin_eta_90: number
  avg_concurrence: number
  avg_negativity: number
  avg_purity: number
  bell_violates_horodecki: boolean
  bell_violates_garg_mermin_90: boolean
}

interface U1ClusterBBenchmark {
  full_bulk_hilbert_dim: number
  gauss_invariant_bulk_dim: number
  bell_plus_bulk_sector_dim: number
  confined_avg_horodecki_chsh: number
  confined_avg_garg_mermin_90: number
  broken_avg_horodecki_chsh: number
}

interface NonAbelianManyBodyBellAudit {
  num_vertices: number
  num_edges: number
  num_triangles: number
  bare_color_bulk_dim: number
  su2_gauss_invariant_bulk_dim: number
  bell_plus_bulk_sector_dim: number
  symmetry_compression_ratio: number
  max_basis_gauss_residual: number
  max_basis_orthonormality_err: number
  max_operator_subspace_leakage: number
  phys_plaquette_noncommutator_norm: number
  casimir_c2_fundamental: number
  string_length_l: number
  g_sq: number
  sigma_su2: number
  bare_string_energy: number
  critical_mass_m_c: number
  qca_steps: number
  dt: number
  max_norm_drift: number
  max_rho_trace_err: number
  max_meson_baryon_partition_err: number
  confined_benchmark: NonAbelianStringBreakingPoint
  broken_benchmark: NonAbelianStringBreakingPoint
  scan: NonAbelianStringBreakingPoint[]
  u1_cluster_b_benchmark: U1ClusterBBenchmark
  passed: boolean
}

interface PureGaugeSpectrum {
  parity_subgraph_count: number
  sector_dim: number
  ground_energy: number
  vacuum_energy: number
  static_potential_v_qq: number
  first_excited_energy: number
  transverse_gap: number
  plaquette_energy_shift: number
  bare_string_weight: number
  mean_transverse_links: number
}

interface Su2VsU1LengthRow {
  length_l: number
  g_sq: number
  outer_detour_flat: number
  outer_detour_curved: number
  flat_su2: PureGaugeSpectrum
  curved_su2: PureGaugeSpectrum
  flat_u1: PureGaugeSpectrum
  curved_u1: PureGaugeSpectrum
  su2_gap_diff_curved_minus_flat: number
  su2_gap_rel_advantage: number
  u1_gap_rel_advantage: number
  su2_over_u1_potential_ratio_curved: number
  su2_over_u1_potential_ratio_flat: number
}

interface Su2VsU1CouplingRow {
  g_sq: number
  bare_sigma_su2: number
  bare_sigma_u1: number
  flat_su2_gap_l3: number
  curved_su2_gap_l3: number
  curved_u1_gap_l3: number
  sigma_curved_su2_l1_to_l3: number
  sigma_flat_su2_l1_to_l3: number
  sigma_curved_u1_l1_to_l3: number
  sigma_ratio_su2_over_u1_curved: number
}

interface NonAbelianCurvedVsFlatAudit {
  plaq_k: number
  casimir_su2: number
  casimir_u1: number
  casimir_ratio_exact: number
  curved_fan3_su2_sector_dim: number
  flat_strip3_su2_sector_dim: number
  curved_fan4_u1_sector_dim: number
  flat_strip4_u1_sector_dim: number
  u1_l4_gap_rel_advantage: number
  l1_exact_dense_cross_check_err: number
  length_scan_g2: Su2VsU1LengthRow[]
  coupling_scan: Su2VsU1CouplingRow[]
  passed: boolean
}

interface ResolventDepthRow {
  depth_d: number
  spacing_a_d: number
  err_z3_resolvent: number
  err_d3_18_resolvent: number
  err_d3_18_imp_resolvent: number
  lean_bound_d3_18: number
  lean_bound_d3_18_imp: number
}

interface BallDepthRow {
  depth_d: number
  spacing_a_d: number
  g_eff_d: number
  tadpole_err_z3: number
  tadpole_err_d3_18: number
  tadpole_err_d3_18_imp: number
  tadpole_lean_bound_d3_18: number
  tadpole_lean_bound_d3_18_imp: number
  bubble_err_z3: number
  bubble_err_d3_18: number
  bubble_err_d3_18_imp: number
  bubble_lean_bound_d3_18: number
  bubble_lean_bound_d3_18_imp: number
  bubble_aniso_z3: number
  bubble_aniso_d3_18: number
  isotropy_gain_d3_18_over_z3: number | null
}

interface FullBzDepthRow {
  depth_d: number
  spacing_a_d: number
  tadpole_pv_z3: number
  tadpole_pv_d3_18: number
  tadpole_pv_err_d3_18: number
  tadpole_pv2_err_z3: number
  tadpole_pv2_err_d3_18: number
  bubble_p100_d3_18: number
  bubble_p111_d3_18: number
  bubble_err_d3_18: number
  bubble_sub_err_z3: number
  bubble_sub_err_d3_18: number
  bubble_full_bz_aniso_z3: number
  bubble_full_bz_aniso_d3_18: number
  full_bz_isotropy_gain_d3_18_over_z3: number | null
  one_loop_g_ren_d3_18: number
}

interface InteractingHorosphereAudit {
  lambda_3434: number
  a_0: number
  mass_m: number
  pv_mass_m1: number
  pv_mass_m2: number
  external_p_mag: number
  ball_cutoff_lambda: number
  bare_coupling_g0: number
  tad_fac_exact: number
  continuum_tadpole_pv_exact: number
  continuum_tadpole_pv2_exact: number
  continuum_tadpole_ball_exact: number
  continuum_bubble_exact: number
  continuum_bubble_sub_exact: number
  continuum_bubble_ball_ref: number
  ball_quadrature_check_err: number
  full_bz_volume_check_err: number
  full_bz_quadrature_check_err: number
  full_bz_aniso_d1_refinement_rel_err: number
  full_bz_aniso_d2_refinement_rel_err: number
  all_resolvent_d3_18_within_lean_bound: boolean
  all_resolvent_d3_18_imp_within_lean_bound: boolean
  all_ball_d3_18_within_lean_bound: boolean
  all_ball_d3_18_imp_within_lean_bound: boolean
  resolvent_rows: ResolventDepthRow[]
  ball_rows: BallDepthRow[]
  full_bz_rows: FullBzDepthRow[]
  passed: boolean
}

interface BfStabilityRow {
  mass_sq_l2: number
  above_bf_bound: boolean
  min_eigenvalue_coarse_17: number
  min_eigenvalue_refined_260: number
  radial_bottom_exact_shift: number
}

interface AdsScalingRow {
  mass_sq_l2: number
  delta_continuum_exact: number
  expected_power_2delta_minus_3: number
  delta_discrete_3434: number
  fitted_power_refined: number
  fitted_delta_refined: number
  delta_rel_err_refined: number
  boundary_isotropy_rel_diff_d3_18: number
  boundary_isotropy_rel_diff_z3: number
}

interface BareUCollapseRow {
  depth_l: number
  shell_3434_count: number
  floor_18_pow_l: number
  eta_bare: number
  eta_18_neg_l: number
  s_garg_mermin_bare: number
  violates_bell: boolean
}

interface AdsBfAndBareUControlAudit {
  bf_bound_exact: number
  coarse_shells: number
  coarse_delta_ln_lambda: number
  radial_bottom_at_coarse_delta: number
  refined_shells: number
  refined_delta: number
  coxeter_3434_shells_r0_to_r2: number[]
  coxeter_3434_ball_r2: number
  bf_stability_scan: BfStabilityRow[]
  scaling_dimension_scan: AdsScalingRow[]
  bare_u_unconfined_control: BareUCollapseRow[]
  tier_c_open_boundaries: string[]
  passed: boolean
}

interface CurvedNonAbelianPayload {
  crate_name: string
  mode: string
  nonabelian_vertex_and_hinge: NonAbelianVertexAndHingeAudit
  nonabelian_many_body_bell: NonAbelianManyBodyBellAudit
  nonabelian_curved_vs_flat: NonAbelianCurvedVsFlatAudit
  interacting_horosphere: InteractingHorosphereAudit
  ads_bf_and_bare_u_control: AdsBfAndBareUControlAudit
  all_checks_passed: boolean
}

interface CurvedNonAbelianReport {
  payload: CurvedNonAbelianPayload
  payload_sha256: string
}

// =================================================================================================
// Harness Helpers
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
// Independent Live TypeScript Mathematical Cross-Calculators (Gate 3 & All 12 Mutants)
// =================================================================================================

interface C64 {
  readonly re: number
  readonly im: number
}
const cOf = (re: number, im = 0): C64 => ({ re, im })
const cAdd = (x: C64, y: C64): C64 => ({ re: x.re + y.re, im: x.im + y.im })
const cMul = (x: C64, y: C64): C64 => ({
  re: x.re * y.re - x.im * y.im,
  im: x.re * y.im + x.im * y.re,
})
const cConj = (x: C64): C64 => ({ re: x.re, im: -x.im })

interface CMat {
  readonly n: number
  readonly re: Float64Array
  readonly im: Float64Array
}
const cmatZero = (n: number): CMat => ({ n, re: new Float64Array(n * n), im: new Float64Array(n * n) })
const cmatSet = (m: CMat, r: number, c: number, z: C64): void => {
  m.re[r * m.n + c] = z.re
  m.im[r * m.n + c] = z.im
}
const cmatAdd = (dst: CMat, src: CMat): void => {
  for (let k = 0; k < dst.re.length; k++) {
    dst.re[k] = dst.re[k]! + src.re[k]!
    dst.im[k] = dst.im[k]! + src.im[k]!
  }
}
function cmatMul(a: CMat, b: CMat): CMat {
  const n = a.n
  const out = cmatZero(n)
  for (let i = 0; i < n; i++) {
    const rowA = i * n
    for (let k = 0; k < n; k++) {
      const ar = a.re[rowA + k]!
      const ai = a.im[rowA + k]!
      if (ar === 0 && ai === 0) continue
      const rowB = k * n
      for (let j = 0; j < n; j++) {
        const br = b.re[rowB + j]!
        const bi = b.im[rowB + j]!
        if (br === 0 && bi === 0) continue
        const idx = rowA + j
        out.re[idx] = out.re[idx]! + (ar * br - ai * bi)
        out.im[idx] = out.im[idx]! + (ar * bi + ai * br)
      }
    }
  }
  return out
}
function cmatCommFrob(a: CMat, b: CMat): number {
  const ab = cmatMul(a, b)
  const ba = cmatMul(b, a)
  let s = 0
  for (let k = 0; k < ab.re.length; k++) {
    const dr = ab.re[k]! - ba.re[k]!
    const di = ab.im[k]! - ba.im[k]!
    s += dr * dr + di * di
  }
  return Math.sqrt(s)
}
function cmatHermErr(a: CMat, skew = false): number {
  const n = a.n
  const sign = skew ? 1 : -1
  let s = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const dr = a.re[i * n + j]! + sign * a.re[j * n + i]!
      const di = a.im[i * n + j]! - sign * a.im[j * n + i]!
      s += dr * dr + di * di
    }
  }
  return Math.sqrt(s)
}
function cmatKron3(a: CMat, b: CMat, c: CMat): CMat {
  const n1 = a.n
  const n2 = b.n
  const n3 = c.n
  const n = n1 * n2 * n3
  const out = cmatZero(n)
  for (let i1 = 0; i1 < n1; i1++) {
    for (let j1 = 0; j1 < n1; j1++) {
      const z1 = cOf(a.re[i1 * n1 + j1]!, a.im[i1 * n1 + j1]!)
      if (z1.re === 0 && z1.im === 0) continue
      for (let i2 = 0; i2 < n2; i2++) {
        for (let j2 = 0; j2 < n2; j2++) {
          const z2 = cOf(b.re[i2 * n2 + j2]!, b.im[i2 * n2 + j2]!)
          if (z2.re === 0 && z2.im === 0) continue
          const z12 = cMul(z1, z2)
          for (let i3 = 0; i3 < n3; i3++) {
            for (let j3 = 0; j3 < n3; j3++) {
              const z3 = cOf(c.re[i3 * n3 + j3]!, c.im[i3 * n3 + j3]!)
              if (z3.re === 0 && z3.im === 0) continue
              const z123 = cMul(z12, z3)
              const r = (i1 * n2 + i2) * n3 + i3
              const col = (j1 * n2 + j2) * n3 + j3
              out.re[r * n + col] = z123.re
              out.im[r * n + col] = z123.im
            }
          }
        }
      }
    }
  }
  return out
}

function buildSo5AndEdgeHopTs(opts?: { dropIPhase?: boolean; flipQSign?: boolean }): {
  pTriHermErr: number
  pTriSkewErr: number
  edgeHopGaussErr: number
} {
  const phase = opts?.dropIPhase ? cOf(1, 0) : cOf(0, 1)
  const negPhase = opts?.dropIPhase ? cOf(-1, 0) : cOf(0, -1)
  const U: [[CMat, CMat], [CMat, CMat]] = [
    [cmatZero(5), cmatZero(5)],
    [cmatZero(5), cmatZero(5)],
  ]
  cmatSet(U[0][0], 0, 2, phase)
  cmatSet(U[0][0], 3, 0, phase)
  cmatSet(U[0][1], 0, 1, negPhase)
  cmatSet(U[0][1], 4, 0, phase)
  cmatSet(U[1][0], 0, 4, phase)
  cmatSet(U[1][0], 1, 0, negPhase)
  cmatSet(U[1][1], 0, 3, negPhase)
  cmatSet(U[1][1], 2, 0, negPhase)

  const pTri = cmatZero(125)
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 2; k++) {
        cmatAdd(pTri, cmatKron3(U[i]![j]!, U[j]![k]!, U[k]![i]!))
      }
    }
  }

  // 4-state matter psi & Q^a and 5-state L^a
  const psi: [CMat, CMat] = [cmatZero(4), cmatZero(4)]
  cmatSet(psi[0], 0, 1, cOf(1))
  cmatSet(psi[0], 2, 3, cOf(1))
  cmatSet(psi[1], 0, 2, cOf(1))
  cmatSet(psi[1], 1, 3, cOf(-1))

  const psiDag: [CMat, CMat] = [cmatZero(4), cmatZero(4)]
  for (let c = 0; c < 2; c++) {
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 4; col++) {
        cmatSet(psiDag[c]!, r, col, cConj(cOf(psi[c]!.re[col * 4 + r]!, psi[c]!.im[col * 4 + r]!)))
      }
    }
  }

  const qSign = opts?.flipQSign ? -1 : 1
  const Qz = cmatZero(4)
  cmatSet(Qz, 1, 1, cOf(0.5 * qSign))
  cmatSet(Qz, 2, 2, cOf(-0.5 * qSign))

  const Lz = cmatZero(5)
  cmatSet(Lz, 1, 1, cOf(0.5))
  cmatSet(Lz, 2, 2, cOf(0.5))
  cmatSet(Lz, 3, 3, cOf(-0.5))
  cmatSet(Lz, 4, 4, cOf(-0.5))

  const hHop = cmatZero(80)
  for (let muR = 0; muR < 4; muR++) {
    for (let mvR = 0; mvR < 4; mvR++) {
      for (let lR = 0; lR < 5; lR++) {
        const row = (muR * 4 + mvR) * 5 + lR
        for (let muC = 0; muC < 4; muC++) {
          for (let mvC = 0; mvC < 4; mvC++) {
            for (let lC = 0; lC < 5; lC++) {
              const col = (muC * 4 + mvC) * 5 + lC
              let acc = cOf(0)
              for (let i = 0; i < 2; i++) {
                for (let j = 0; j < 2; j++) {
                  const a1 = cOf(psiDag[i]!.re[muR * 4 + muC]!, psiDag[i]!.im[muR * 4 + muC]!)
                  const a2 = cOf(psi[j]!.re[mvR * 4 + mvC]!, psi[j]!.im[mvR * 4 + mvC]!)
                  const a3 = cOf(U[i]![j]!.re[lR * 5 + lC]!, U[i]![j]!.im[lR * 5 + lC]!)
                  const b1 = cOf(psiDag[j]!.re[mvR * 4 + mvC]!, psiDag[j]!.im[mvR * 4 + mvC]!)
                  const b2 = cOf(psi[i]!.re[muR * 4 + muC]!, psi[i]!.im[muR * 4 + muC]!)
                  const b3 = cConj(cOf(U[i]![j]!.re[lC * 5 + lR]!, U[i]![j]!.im[lC * 5 + lR]!))
                  acc = cAdd(acc, cAdd(cMul(cMul(a1, a2), a3), cMul(cMul(b1, b2), b3)))
                }
              }
              cmatSet(hHop, row, col, acc)
            }
          }
        }
      }
    }
  }

  const eye4 = cmatZero(4)
  const eye5 = cmatZero(5)
  for (let i = 0; i < 4; i++) cmatSet(eye4, i, i, cOf(1))
  for (let i = 0; i < 5; i++) cmatSet(eye5, i, i, cOf(1))
  const gUz = cmatKron3(Qz, eye4, eye5)
  cmatAdd(gUz, cmatKron3(eye4, eye4, Lz))

  return {
    pTriHermErr: cmatHermErr(pTri, false),
    pTriSkewErr: cmatHermErr(pTri, true),
    edgeHopGaussErr: cmatCommFrob(gUz, hHop),
  }
}

function catalanIntertwinerDimTs(k: number): number {
  if (k === 0 || k === 2) return 1
  if (k === 4) return 2
  if (k === 6) return 5
  return 0
}

function diamondHingeSu2DimTs(extA = 1, extB = 1): number {
  let total = 0
  for (let mask = 0; mask < 32; mask++) {
    const bit = (e: number): number => (mask >> e) & 1
    const d0 = bit(0) + bit(3) + extA
    const d1 = bit(0) + bit(1) + bit(4)
    const d2 = bit(1) + bit(2) + bit(3)
    const d3 = bit(2) + bit(4) + extB
    const z =
      (d0 % 2 === 0 ? 1 : 0) +
      (d1 % 2 === 0 ? 1 : 0) +
      (d2 % 2 === 0 ? 1 : 0) +
      (d3 % 2 === 0 ? 1 : 0)
    const fCount = z === 0 ? 1 : z === 2 ? 2 : z === 4 ? 6 : 0
    const k0 = d0 + (d0 % 2)
    const k1 = d1 + (d1 % 2)
    const k2 = d2 + (d2 % 2)
    const k3 = d3 + (d3 % 2)
    total +=
      fCount *
      catalanIntertwinerDimTs(k0) *
      catalanIntertwinerDimTs(k1) *
      catalanIntertwinerDimTs(k2) *
      catalanIntertwinerDimTs(k3)
  }
  return total
}

function flatStrip3Su2SectorDimTs(): { paritySubgraphs: number; sectorDim: number } {
  const l = 3
  const vCount = 2 * l + 2 // 8
  const w = (k: number): number => l + 1 + k
  const edges: [number, number][] = []
  for (let k = 0; k < l; k++) edges.push([k, k + 1])
  edges.push([0, w(0)])
  for (let k = 1; k <= l; k++) edges.push([w(k), k])
  for (let k = 0; k < l; k++) edges.push([w(k), w(k + 1)])
  for (let k = 0; k < l; k++) edges.push([k, w(k + 1)])
  const eCount = edges.length // 13
  let paritySubgraphs = 0
  let sectorDim = 0
  for (let mask = 0; mask < 1 << eCount; mask++) {
    const deg = new Int32Array(vCount)
    for (let e = 0; e < eCount; e++) {
      if ((mask & (1 << e)) !== 0) {
        const [a, b] = edges[e]!
        deg[a] = deg[a]! + 1
        deg[b] = deg[b]! + 1
      }
    }
    let ok = true
    let prod = 1
    for (let v = 0; v < vCount; v++) {
      const k = deg[v]! + (v === 0 || v === l ? 1 : 0)
      if (k % 2 !== 0) {
        ok = false
        break
      }
      prod *= catalanIntertwinerDimTs(k)
    }
    if (ok) {
      paritySubgraphs += 1
      sectorDim += prod
    }
  }
  return { paritySubgraphs, sectorDim }
}

function so5CasimirDiagTs(): number[] {
  const Lx = cmatZero(5)
  const Ly = cmatZero(5)
  const Lz = cmatZero(5)
  // Left SU(2) generators on 5-state SO(5) link {|0>, |++>, |+->, |-+>, |-->}
  cmatSet(Lx, 1, 3, cOf(0.5))
  cmatSet(Lx, 3, 1, cOf(0.5))
  cmatSet(Lx, 2, 4, cOf(0.5))
  cmatSet(Lx, 4, 2, cOf(0.5))
  cmatSet(Ly, 1, 3, cOf(0, -0.5))
  cmatSet(Ly, 3, 1, cOf(0, 0.5))
  cmatSet(Ly, 2, 4, cOf(0, -0.5))
  cmatSet(Ly, 4, 2, cOf(0, 0.5))
  cmatSet(Lz, 1, 1, cOf(0.5))
  cmatSet(Lz, 2, 2, cOf(0.5))
  cmatSet(Lz, 3, 3, cOf(-0.5))
  cmatSet(Lz, 4, 4, cOf(-0.5))
  const e2 = cmatZero(5)
  cmatAdd(e2, cmatMul(Lx, Lx))
  cmatAdd(e2, cmatMul(Ly, Ly))
  cmatAdd(e2, cmatMul(Lz, Lz))
  return [0, 1, 2, 3, 4].map((i) => e2.re[i * 5 + i]!)
}

function curvedFan3Su2SectorDimTs(): { paritySubgraphs: number; sectorDim: number } {
  const l = 3
  const vCount = 3 * l + 1 // 10
  const u = (j: number): number => l + 1 + j
  const edges: [number, number][] = []
  for (let k = 0; k < l; k++) edges.push([k, k + 1])
  for (let j = 0; j < 2 * l - 1; j++) edges.push([u(j), u(j + 1)])
  for (let k = 0; k < l; k++) {
    edges.push([k, u(2 * k)])
    edges.push([k, u(2 * k + 1)])
    edges.push([u(2 * k + 1), k + 1])
  }
  const eCount = edges.length // 17
  let paritySubgraphs = 0
  let sectorDim = 0
  for (let mask = 0; mask < 1 << eCount; mask++) {
    const deg = new Int32Array(vCount)
    for (let e = 0; e < eCount; e++) {
      if ((mask & (1 << e)) !== 0) {
        const [a, b] = edges[e]!
        deg[a] = deg[a]! + 1
        deg[b] = deg[b]! + 1
      }
    }
    let ok = true
    let prod = 1
    for (let v = 0; v < vCount; v++) {
      const k = deg[v]! + (v === 0 || v === l ? 1 : 0)
      if (k % 2 !== 0) {
        ok = false
        break
      }
      prod *= catalanIntertwinerDimTs(k)
    }
    if (ok) {
      paritySubgraphs += 1
      sectorDim += prod
    }
  }
  return { paritySubgraphs, sectorDim }
}

const D3_NN_TS: readonly [number, number, number][] = [
  [1, 1, 0],
  [1, -1, 0],
  [-1, 1, 0],
  [-1, -1, 0],
  [1, 0, 1],
  [1, 0, -1],
  [-1, 0, 1],
  [-1, 0, -1],
  [0, 1, 1],
  [0, 1, -1],
  [0, -1, 1],
  [0, -1, -1],
]
const D3_NNN_TS: readonly [number, number, number][] = [
  [2, 0, 0],
  [-2, 0, 0],
  [0, 2, 0],
  [0, -2, 0],
  [0, 0, 2],
  [0, 0, -2],
]

function lapZ3Ts(k: readonly [number, number, number], a: number): number {
  let s = 0
  for (const ki of k) s += 4 * Math.sin(0.5 * a * ki) ** 2
  return s / (a * a)
}

function lapD318Ts(k: readonly [number, number, number], a: number): number {
  let sNn = 0
  for (const r of D3_NN_TS) {
    const dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2]
    sNn += 2 * Math.sin(0.5 * a * dot) ** 2
  }
  let sNnn = 0
  for (const w of D3_NNN_TS) {
    const dot = w[0] * k[0] + w[1] * k[1] + w[2] * k[2]
    sNnn += 2 * Math.sin(0.5 * a * dot) ** 2
  }
  return (8 * sNn + sNnn) / (36 * a * a)
}

function lapD318ImpTs(k: readonly [number, number, number], a: number): number {
  const l = lapD318Ts(k, a)
  return l + ((a * a) / 9) * l * l
}

function sym3EigenvaluesDesc(m: readonly [number, number, number, number, number, number, number, number, number]): [number, number, number] {
  const a = [...m]
  for (let iter = 0; iter < 40; iter++) {
    let p = 0
    let q = 1
    let maxOff = Math.abs(a[1]!)
    for (const [i, j] of [
      [0, 1],
      [0, 2],
      [1, 2],
    ] as const) {
      const v = Math.abs(a[i * 3 + j]!)
      if (v > maxOff) {
        maxOff = v
        p = i
        q = j
      }
    }
    if (maxOff < 1e-15) break
    const app = a[p * 3 + p]!
    const aqq = a[q * 3 + q]!
    const apq = a[p * 3 + q]!
    const theta = 0.5 * Math.atan2(2 * apq, aqq - app)
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    const next = [...a]
    for (let r = 0; r < 3; r++) {
      if (r === p || r === q) continue
      const arp = a[r * 3 + p]!
      const arq = a[r * 3 + q]!
      const nrp = c * arp - s * arq
      const nrq = s * arp + c * arq
      next[r * 3 + p] = nrp
      next[p * 3 + r] = nrp
      next[r * 3 + q] = nrq
      next[q * 3 + r] = nrq
    }
    next[p * 3 + p] = c * c * app - 2 * s * c * apq + s * s * aqq
    next[q * 3 + q] = s * s * app + 2 * s * c * apq + c * c * aqq
    next[p * 3 + q] = 0
    next[q * 3 + p] = 0
    for (let idx = 0; idx < 9; idx++) a[idx] = next[idx]!
  }
  const eigs = [a[0]!, a[4]!, a[8]!].sort((x, y) => y - x)
  return [eigs[0]!, eigs[1]!, eigs[2]!]
}

function horodeckiChshFromRho4x4Ts(rho: CMat): number {
  const paulis: [CMat, CMat, CMat] = [cmatZero(2), cmatZero(2), cmatZero(2)]
  // sigma_x, sigma_y, sigma_z
  cmatSet(paulis[0], 0, 1, cOf(1))
  cmatSet(paulis[0], 1, 0, cOf(1))
  cmatSet(paulis[1], 0, 1, cOf(0, -1))
  cmatSet(paulis[1], 1, 0, cOf(0, 1))
  cmatSet(paulis[2], 0, 0, cOf(1))
  cmatSet(paulis[2], 1, 1, cOf(-1))

  const T = new Float64Array(9)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const pi = paulis[i]!
      const pj = paulis[j]!
      // Tr(rho * (sigma_i x sigma_j))
      let trRe = 0
      for (let r = 0; r < 4; r++) {
        const ra = r >> 1
        const rb = r & 1
        for (let c = 0; c < 4; c++) {
          const ca = c >> 1
          const cb = c & 1
          const rhoRc = cOf(rho.re[r * 4 + c]!, rho.im[r * 4 + c]!)
          const sigCr = cMul(
            cOf(pi.re[ca * 2 + ra]!, pi.im[ca * 2 + ra]!),
            cOf(pj.re[cb * 2 + rb]!, pj.im[cb * 2 + rb]!),
          )
          trRe += cMul(rhoRc, sigCr).re
        }
      }
      T[i * 3 + j] = trRe
    }
  }
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0] as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = 0
      for (let k = 0; k < 3; k++) s += T[k * 3 + i]! * T[k * 3 + j]!
      m[i * 3 + j] = s
    }
  }
  const [u1, u2] = sym3EigenvaluesDesc(m)
  return 2 * Math.sqrt(Math.max(0, u1 + u2))
}

function buildBellDephasedBitflipRho4x4Ts(px: number, pz: number): CMat {
  // Exact 4x4 Bell-diagonal density matrix after independent bit-flip (px) and phase-flip (pz)
  // acting on |Phi+> = (|00> + |11>) / sqrt(2):
  //   rho = (1-px)(1-pz)|Phi+><Phi+| + (1-px)pz|Phi-><Phi-| + px(1-pz)|Psi+><Psi+| + px pz|Psi-><Psi-|
  const wPp = (1 - px) * (1 - pz)
  const wPm = (1 - px) * pz
  const wSp = px * (1 - pz)
  const wSm = px * pz
  const rho = cmatZero(4)
  cmatSet(rho, 0, 0, cOf(0.5 * (wPp + wPm)))
  cmatSet(rho, 3, 3, cOf(0.5 * (wPp + wPm)))
  cmatSet(rho, 0, 3, cOf(0.5 * (wPp - wPm)))
  cmatSet(rho, 3, 0, cOf(0.5 * (wPp - wPm)))
  cmatSet(rho, 1, 1, cOf(0.5 * (wSp + wSm)))
  cmatSet(rho, 2, 2, cOf(0.5 * (wSp + wSm)))
  cmatSet(rho, 1, 2, cOf(0.5 * (wSp - wSm)))
  cmatSet(rho, 2, 1, cOf(0.5 * (wSp - wSm)))
  return rho
}

function gargMerminTs(sH: number, eta: number): number {
  return eta * eta * sH + 2 * (1 - eta) * (1 - eta)
}

function radialMinEigTridiagTs(nShells: number, delta: number, mSqL2: number): number {
  const q = Math.exp(delta)
  const kappa = (4 / 3) * Math.sinh(0.75 * delta)
  const invK2 = 1 / (kappa * kappa)
  const diag = invK2 * (q ** 1.5 + q ** -1.5) + mSqL2
  // Exact Dirichlet tridiagonal lowest eigenvalue: diag - 2 * invK2 * cos(pi / (n + 1))
  return diag - 2 * invK2 * Math.cos(Math.PI / (nShells + 1))
}

function assertRustReportInvariants(
  report: CurvedNonAbelianReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'curved-3434-nonabelian-bell-horosphere-rg-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const p1 = p.nonabelian_vertex_and_hinge
  assert(
    p1.passed &&
      p1.num_vertices === 4 &&
      p1.num_edges === 5 &&
      p1.num_triangles === 2 &&
      p1.edge_space_dim === 80 &&
      p1.bare_hinge_hilbert_dim === 800_000 &&
      p1.edge_hop_hermiticity_err < 1e-14 &&
      p1.edge_hop_gauss_comm_err < 1e-14 &&
      p1.edge_hop_unitarity_err < 1e-13 &&
      p1.plaquette_hermiticity_err < 1e-14 &&
      p1.singlet_initial_gauss_residual < 1e-14 &&
      p1.nonsinglet_initial_gauss_norm > 0.2 &&
      p1.hinge_qca_unitarity_err_singlet < 1e-13 &&
      p1.hinge_qca_gauss_comm_err_singlet < 1e-13 &&
      p1.hinge_qca_gauss_comm_err_nonsinglet < 1e-13 &&
      p1.plaquette_noncommutator_norm_singlet > 0.05,
    `${expectedMode}: non-Abelian hinge Gauss invariants failed`,
  )

  const p2 = p.nonabelian_many_body_bell
  assert(
    p2.passed &&
      p2.bare_color_bulk_dim === 3_200_000 &&
      p2.su2_gauss_invariant_bulk_dim === 139 &&
      p2.bell_plus_bulk_sector_dim === 556 &&
      p2.max_basis_gauss_residual < 1e-14 &&
      p2.max_basis_orthonormality_err < 1e-14 &&
      p2.max_operator_subspace_leakage < 1e-13 &&
      p2.phys_plaquette_noncommutator_norm > 1.0 &&
      p2.max_norm_drift < 1e-12 &&
      p2.max_rho_trace_err < 1e-12 &&
      p2.max_meson_baryon_partition_err < 1e-12 &&
      p2.scan.length >= 4 &&
      p2.scan.every(
        (pt) => Math.abs(pt.meson_pair_count_avg + pt.baryon_site_avg - pt.total_pair_count_avg) < 1e-11,
      ) &&
      p2.confined_benchmark.avg_horodecki_chsh > 2.75 &&
      p2.confined_benchmark.avg_garg_mermin_eta_90 > 2.26 &&
      p2.broken_benchmark.avg_horodecki_chsh < 1.0 &&
      p2.u1_cluster_b_benchmark.full_bulk_hilbert_dim === 32_768 &&
      p2.u1_cluster_b_benchmark.gauss_invariant_bulk_dim === 67,
    `${expectedMode}: SU(2) many-body Bell and string-breaking invariants failed`,
  )

  const p3 = p.nonabelian_curved_vs_flat
  const strongRow = p3.coupling_scan[p3.coupling_scan.length - 1]
  const l3Row = p3.length_scan_g2[2]
  assert(
    p3.passed &&
      l3Row !== undefined &&
      strongRow !== undefined &&
      p3.curved_fan3_su2_sector_dim === 883 &&
      p3.flat_strip3_su2_sector_dim === 169 &&
      p3.curved_fan4_u1_sector_dim === 153 &&
      p3.flat_strip4_u1_sector_dim === 55 &&
      p3.u1_l4_gap_rel_advantage > 0.67 &&
      p3.l1_exact_dense_cross_check_err < 1e-13 &&
      p3.length_scan_g2.length === 3 &&
      l3Row.outer_detour_flat === 5 &&
      l3Row.outer_detour_curved === 7 &&
      l3Row.curved_su2.transverse_gap - l3Row.flat_su2.transverse_gap > 0.8 &&
      (l3Row.curved_su2.transverse_gap - l3Row.flat_su2.transverse_gap) / l3Row.flat_su2.transverse_gap > 0.64 &&
      l3Row.su2_gap_rel_advantage > 0.64 &&
      l3Row.su2_gap_diff_curved_minus_flat > 0.8 &&
      l3Row.su2_over_u1_potential_ratio_curved > 1.35 &&
      Math.abs(strongRow.sigma_ratio_su2_over_u1_curved - 1.5) < 0.05,
    `${expectedMode}: curved-fan vs flat-strip confinement invariants failed`,
  )

  const p4 = p.interacting_horosphere
  const g0 = p4.full_bz_rows[0]?.full_bz_isotropy_gain_d3_18_over_z3
  const g1 = p4.full_bz_rows[1]?.full_bz_isotropy_gain_d3_18_over_z3
  const g2 = p4.full_bz_rows[2]?.full_bz_isotropy_gain_d3_18_over_z3
  assert(
    p4.passed &&
      p4.ball_quadrature_check_err < 1e-11 &&
      p4.full_bz_volume_check_err < 1e-13 &&
      p4.full_bz_quadrature_check_err < 1e-11 &&
      p4.full_bz_aniso_d1_refinement_rel_err < 0.01 &&
      p4.full_bz_aniso_d2_refinement_rel_err < 0.01 &&
      p4.all_resolvent_d3_18_within_lean_bound &&
      p4.all_resolvent_d3_18_imp_within_lean_bound &&
      p4.all_ball_d3_18_within_lean_bound &&
      p4.all_ball_d3_18_imp_within_lean_bound &&
      typeof g0 === 'number' &&
      g0 > 25 &&
      typeof g1 === 'number' &&
      g1 > 900 &&
      typeof g2 === 'number' &&
      g2 > 30_000,
    `${expectedMode}: interacting horosphere phi^4 RG invariants failed`,
  )

  const p5 = p.ads_bf_and_bare_u_control
  assert(
    p5.passed &&
      p5.bf_bound_exact === -2.25 &&
      Math.abs(p5.radial_bottom_at_coarse_delta - 2.25) < 1e-13 &&
      p5.coxeter_3434_ball_r2 === 481 &&
      p5.bare_u_unconfined_control.length === 6 &&
      p5.bare_u_unconfined_control.every((r) => !r.violates_bell && r.eta_bare < 2 / 3) &&
      p5.tier_c_open_boundaries.length >= 5,
    `${expectedMode}: AdS_5 BF bound and bare-U negative control invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/curved-3434-nonabelian-bell-horosphere-rg-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const srcDir = resolve(crateDir, 'src')
  const resultsJsonPath = resolve(crateDir, 'results.json')
  const binPath = resolve(ROOT, 'target/release/curved-3434-nonabelian-bell-horosphere-rg-rust')
  const leanPath = resolve(ROOT, 'code/proof/Vibe/Curved3434NonAbelianBellAndHorosphereRG.lean')

  const reportBox: {
    artifactRaw: string
    artifact: CurvedNonAbelianReport | null
    smoke: CurvedNonAbelianReport | null
  } = {
    artifactRaw: '',
    artifact: null,
    smoke: null,
  }

  // Gate 1: rust_crate_hygiene_and_artifacts
  await runGate('G01', 'rust_crate_hygiene_and_artifacts', () => {
    assert(existsSync(cargoTomlPath), `Missing ${cargoTomlPath}`)
    assert(existsSync(srcDir), `Missing ${srcDir}`)

    const cargoToml = readFileSync(cargoTomlPath, 'utf8')
    assert(
      /edition\s*=\s*"2021"/.test(cargoToml) || /edition\.workspace\s*=\s*true/.test(cargoToml),
      'Cargo.toml must set edition = 2021 or edition.workspace = true',
    )
    const deps = extractCargoDependencyNames(cargoToml)
    const badDeps = deps.filter((d) => !WORKSPACE_INTERNAL_ALLOWLIST.has(d))
    assert(badDeps.length === 0, `Non-allowlisted Rust dependencies: ${badDeps.join(', ')}`)

    const rsFiles = readdirSync(srcDir)
      .filter((f) => f.endsWith('.rs'))
      .sort()
    assert(rsFiles.includes('lib.rs') && rsFiles.includes('main.rs'), 'Missing lib.rs or main.rs')

    let newestSrcMs = statSync(cargoTomlPath).mtimeMs
    for (const f of rsFiles) {
      const p = resolve(srcDir, f)
      newestSrcMs = Math.max(newestSrcMs, statSync(p).mtimeMs)
      const src = readFileSync(p, 'utf8')
      assert(src.includes('#![forbid(unsafe_code)]'), `${f} missing #![forbid(unsafe_code)]`)
      assert(src.includes('#![deny(warnings)]'), `${f} missing #![deny(warnings)]`)
      const codeOnly = stripRustComments(src)
      assert(!/\brand\b/.test(codeOnly), `${f}: PRNG/rand token forbidden`)
      assert(!/\bHashMap\b/.test(codeOnly), `${f}: HashMap forbidden (use BTreeMap)`)
      assert(!/\bHashSet\b/.test(codeOnly), `${f}: HashSet forbidden (use BTreeSet)`)
    }

    const needsBuild = !existsSync(binPath) || statSync(binPath).mtimeMs < newestSrcMs
    if (needsBuild) {
      const buildRes = spawnSync(
        'cargo',
        [
          'build',
          '--manifest-path',
          resolve(ROOT, 'Cargo.toml'),
          '--release',
          '--locked',
          '-p',
          'curved-3434-nonabelian-bell-horosphere-rg-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(resultsJsonPath), `Missing results artifact: ${resultsJsonPath}`)
    reportBox.artifactRaw = readFileSync(resultsJsonPath, 'utf8')
    reportBox.artifact = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport

    return `Cargo.toml curated (${deps.length} deps), ${rsFiles.length} Rust files with #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, fresh release binary, results.json parsed`
  })

  // Gate 2: rust_locked_live_determinism_and_sha256
  await runGate('G02', 'rust_locked_live_determinism_and_sha256', () => {
    const art = reportBox.artifact
    assert(art !== null, 'results.json missing from Gate 1')
    verifyPayloadSha256(reportBox.artifactRaw, art.payload_sha256, 'results.json')
    assertRustReportInvariants(art, 'full')

    const resSmoke = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke.status === 0, `Live binary --mode smoke failed: ${resSmoke.stderr}`)
    const liveSmoke = JSON.parse(resSmoke.stdout) as CurvedNonAbelianReport
    verifyPayloadSha256(resSmoke.stdout, liveSmoke.payload_sha256, 'live-smoke')
    assertRustReportInvariants(liveSmoke, 'smoke')
    reportBox.smoke = liveSmoke

    let fullTag = 'smoke-only'
    if (!ALLOW_SMOKE) {
      const resFull = spawnSync(binPath, ['--mode', 'full', '--json'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(resFull.status === 0, `Live binary --mode full failed: ${resFull.stderr}`)
      const liveFull = JSON.parse(resFull.stdout) as CurvedNonAbelianReport
      verifyPayloadSha256(resFull.stdout, liveFull.payload_sha256, 'live-full')
      assert(
        liveFull.payload_sha256 === art.payload_sha256,
        `Live --mode full SHA-256 ${liveFull.payload_sha256} != results.json ${art.payload_sha256}`,
      )
      assert(
        liveSmoke.payload_sha256 !== art.payload_sha256,
        'smoke and full SHA-256 must differ cleanly by mode',
      )
      fullTag = `full=${art.payload_sha256.slice(0, 12)}`
    }

    return `Bit-exact live --locked determinism verified (smoke=${liveSmoke.payload_sha256.slice(0, 12)}, ${fullTag})`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.artifact
    assert(target !== null, 'Rust report missing')
    const p = target.payload

    // 1. Live TS SO(5) triangle Hermiticity, 80x80 edge hopping Gauss commutator, & 139 intertwiners
    const alg = buildSo5AndEdgeHopTs()
    assert(alg.pTriHermErr < 1e-14, `TS P_tri not Hermitian: ${alg.pTriHermErr}`)
    assert(alg.edgeHopGaussErr < 1e-14, `TS [G_u^z, H_hop] nonzero: ${alg.edgeHopGaussErr}`)
    assert(diamondHingeSu2DimTs(1, 1) === 139, 'TS diamond hinge SU(2) intertwiner count != 139')
    assert(p.nonabelian_many_body_bell.su2_gauss_invariant_bulk_dim === 139, 'Rust SU(2) dim != 139')
    assertClose(
      3_200_000 / 139,
      p.nonabelian_many_body_bell.symmetry_compression_ratio,
      1e-9,
      'SU(2) compression ratio',
    )

    // 2. Live TS Bell thresholds & non-overlapping meson + baryon sum
    const etaCrit = 2 / (1 + Math.SQRT2)
    assertClose(gargMerminTs(2 * Math.SQRT2, etaCrit), 2.0, EPS, 'Garg-Mermin critical efficiency')
    for (const pt of p.nonabelian_many_body_bell.scan) {
      assertClose(
        pt.meson_pair_count_avg + pt.baryon_site_avg,
        pt.total_pair_count_avg,
        1e-11,
        `Non-overlapping meson+baryon at m=${pt.mass}`,
      )
    }

    // 3. Live TS FlatStrip(3) = 169 & CurvedFan(3) = 883 exact Catalan spin-network sectors
    const fs3 = flatStrip3Su2SectorDimTs()
    assert(fs3.paritySubgraphs === 64, `TS FlatStrip(3) parity subgraphs ${fs3.paritySubgraphs} != 64`)
    assert(fs3.sectorDim === 169, `TS FlatStrip(3) sector dim ${fs3.sectorDim} != 169`)
    assert(p.nonabelian_curved_vs_flat.flat_strip3_su2_sector_dim === 169, 'Rust FlatStrip(3) != 169')
    const cf3 = curvedFan3Su2SectorDimTs()
    assert(cf3.paritySubgraphs === 256, `TS CurvedFan(3) parity subgraphs ${cf3.paritySubgraphs} != 256`)
    assert(cf3.sectorDim === 883, `TS CurvedFan(3) sector dim ${cf3.sectorDim} != 883`)
    assert(p.nonabelian_curved_vs_flat.curved_fan3_su2_sector_dim === 883, 'Rust CurvedFan(3) != 883')

    // 4. Live TS SO(5) Casimir E^2 = 3/4 on fundamental links (3:2 ratio over U(1) 1/2)
    const casimirDiag = so5CasimirDiagTs()
    assertClose(casimirDiag[0]!, 0, EPS, 'SO(5) singlet link Casimir')
    for (let i = 1; i < 5; i++) assertClose(casimirDiag[i]!, 0.75, EPS, `SO(5) fundamental link Casimir[${i}]`)

    // 5. Live TS nested D_3 horosphere resolvent, tad_fac, & continuum 1-loop phi^4 identities
    const lam = 3 + 2 * Math.SQRT2
    assertClose(lam, p.interacting_horosphere.lambda_3434, EPS, 'lambda_3434')
    assertClose(1 + 1 / 16, p.interacting_horosphere.tad_fac_exact, EPS, 'tad_fac = 1/m^4 + 1/M^4')
    assertClose(1 / (4 * Math.PI), p.interacting_horosphere.continuum_tadpole_pv_exact, EPS, 'cont tadpole PV')
    assertClose(
      Math.atan(0.5) / (4 * Math.PI),
      p.interacting_horosphere.continuum_bubble_exact,
      EPS,
      'cont 4-point bubble',
    )
    const a0 = 0.25
    const kProbe: [number, number, number] = [2.0, 0.0, 0.0]
    const err18 = Math.abs(1 / (lapD318Ts(kProbe, a0) + 1) - 1 / 5)
    const errImp = Math.abs(1 / (lapD318ImpTs(kProbe, a0) + 1) - 1 / 5)
    assert(err18 <= (16 / 9) * a0 * a0 + 1e-15, 'TS D3-18 O(a^2) resolvent bound')
    assert(errImp <= (128 / 81) * a0 ** 4 + 1e-15, 'TS D3-18Imp O(a^4) resolvent bound')

    // 5. Live TS discrete AdS_5 BF bound (-9/4), radial bottom 9/4, & bare-U collapse
    const deltaCoarse = Math.log(lam)
    const kappa = (4 / 3) * Math.sinh(0.75 * deltaCoarse)
    const radShift = (Math.exp(0.75 * deltaCoarse) - Math.exp(-0.75 * deltaCoarse)) ** 2 / (kappa * kappa)
    assertClose(radShift, 2.25, EPS, 'Discrete AdS_5 radial bottom 9/4')
    assertClose(radShift, p.ads_bf_and_bare_u_control.radial_bottom_at_coarse_delta, EPS, 'Rust radial bottom')
    assert(radialMinEigTridiagTs(260, 0.05, -2.25) > 0, 'BF saturated m^2 L^2 = -9/4 must stay positive')
    assert(radialMinEigTridiagTs(260, 0.05, -2.35) < 0, 'Below BF m^2 L^2 = -2.35 must go tachyonic')

    for (const row of p.ads_bf_and_bare_u_control.bare_u_unconfined_control) {
      assertClose(1 / row.shell_3434_count, row.eta_bare, 1e-15, `bare eta L=${row.depth_l}`)
      assertClose(
        gargMerminTs(2 * Math.SQRT2, row.eta_bare),
        row.s_garg_mermin_bare,
        1e-12,
        `bare S_GM L=${row.depth_l}`,
      )
    }

    return `All independent TS cross-checks match Rust (${p.mode}): SO(5) 80/125 algebra + E^2=3/4 + 139 intertwiners, non-overlapping meson+baryon, FlatStrip(3)=169 vs CurvedFan(3)=883, D3-18/Imp resolvent + phi^4 1-loop, AdS_5 BF -9/4 + bare-U 18^-L`
  })

  // Gate 4: lean4_kernel_and_axioms_crosscheck
  await runGate('G04', 'lean4_kernel_and_axioms_crosscheck', () => {
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close strictly before line 60 (got line ${closeIdx + 1})`)
    const first60 = lines.slice(0, 60).join('\n')
    assert(/Scope:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Scope:')
    assert(/Does not prove:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Does not prove:')

    for (const imp of REQUIRED_UPSTREAM_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required upstream import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    // Verify genuine symbol invocations from Vibe.CoxeterTransport and Vibe.CuspGrowth (not dead imports)
    assert(
      stripped.includes('Vibe.thm_coxeter_word_lorentz_and_inverse') &&
        stripped.includes('Vibe.thm_cusp_dock0_split_and_ratio'),
      'Lean proofs must genuinely invoke Vibe.CoxeterTransport theorems (not unused import)',
    )
    assert(
      stripped.includes('Vibe.thm_unconditional_cusp_shell_exp') &&
        stripped.includes('Vibe.thm_cusp_layer_stabilizer_exact'),
      'Lean proofs must genuinely invoke Vibe.CuspGrowth theorems',
    )
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_CNBH_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }
    assert(!/:\s*True\s*:=/.test(stripped), 'Zero True stubs allowed in Lean headline theorems')

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\bsorryAx\b/, 'sorryAx'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/^\s*(?:private\s+)?partial\b/m, 'partial'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/\bimplemented_by\b/, 'implemented_by'],
      [/^\s*(?:public\s+)?import\s+Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/\bopen scoped Classical\b/, 'open scoped Classical'],
      [/^\s*classical\b/m, 'classical tactic'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    const axiomInput =
      ['import Vibe.Curved3434NonAbelianBellAndHorosphereRG']
        .concat(
          REQUIRED_CNBH_THEOREMS.map(
            (t) => `#print axioms Vibe.Curved3434NonAbelianBellAndHorosphereRG.${t}`,
          ),
        )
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
    for (const thm of REQUIRED_CNBH_THEOREMS) {
      const fq = `Vibe.Curved3434NonAbelianBellAndHorosphereRG.${thm}`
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

    return `5/5 upstream imports + Vibe.CoxeterTransport/CuspGrowth invocations + 6/6 thm_cnbh_* theorems verified live via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound] (docblock closed line ${closeIdx + 1} < 60, 0 banned tokens)`
  })

  // Gate 5: cross_sector_lock_and_tier_c_honesty
  await runGate('G05', 'cross_sector_lock_and_tier_c_honesty', () => {
    const art = reportBox.artifact
    assert(art !== null, 'results.json missing')
    const p = art.payload
    const leanCode = readFileSync(leanPath, 'utf8')
      .replace(/\/-[\s\S]*?-\//g, '')
      .replace(/--.*$/gm, '')

    // Verify exact Lean <-> Rust numerical cross-locks against comment-stripped Lean code
    assert(
      p.nonabelian_vertex_and_hinge.bare_hinge_hilbert_dim === 800_000 &&
        /4 \^ 4 \* 5 \^ 5 = 800000/.test(leanCode),
      '800k hinge mismatch',
    )
    assert(
      p.nonabelian_many_body_bell.bare_color_bulk_dim === 3_200_000 &&
        /2 \^ 2 \* 4 \^ 4 \* 5 \^ 5 = 3200000/.test(leanCode),
      '3.2M color bulk mismatch',
    )
    assert(
      p.nonabelian_many_body_bell.su2_gauss_invariant_bulk_dim === 139 &&
        /diamondHingeSu2PhysDim = 139/.test(leanCode),
      '139 intertwiner mismatch',
    )
    assert(
      p.nonabelian_curved_vs_flat.flat_strip3_su2_sector_dim === 169 &&
        /flatStrip3Su2SectorDim = 169/.test(leanCode),
      '169 FlatStrip(3) mismatch',
    )
    assert(
      p.nonabelian_curved_vs_flat.curved_fan3_su2_sector_dim === 883 &&
        /curvedFan3Su2SectorDim = 883/.test(leanCode),
      '883 CurvedFan(3) mismatch',
    )
    assert(
      p.ads_bf_and_bare_u_control.bf_bound_exact === -2.25 &&
        /-\(9 \/ 4 : ℝ\)/.test(leanCode),
      'AdS_5 BF -9/4 mismatch',
    )

    // Verify full-BZ D=0..2 anisotropy gains match converged smooth O_h quadrature expectations
    const g0 = p.interacting_horosphere.full_bz_rows[0]!.full_bz_isotropy_gain_d3_18_over_z3
    const g1 = p.interacting_horosphere.full_bz_rows[1]!.full_bz_isotropy_gain_d3_18_over_z3
    const g2 = p.interacting_horosphere.full_bz_rows[2]!.full_bz_isotropy_gain_d3_18_over_z3
    assert(typeof g0 === 'number' && g0 > 28 && g0 < 31, `Expected D=0 full-BZ gain ~29.3x, got ${String(g0)}`)
    assert(typeof g1 === 'number' && g1 > 940 && g1 < 1010, `Expected D=1 full-BZ gain ~974x, got ${String(g1)}`)
    assert(typeof g2 === 'number' && g2 > 32_000 && g2 < 35_500, `Expected D=2 full-BZ gain ~33,682x, got ${String(g2)}`)

    // Verify candid Tier C open boundaries cover continuum S->infinity & Key 8 Born rule
    const joined = p.ads_bf_and_bare_u_control.tier_c_open_boundaries.join(' ')
    assert(joined.includes('S -> infinity') && joined.includes('Key 8') && joined.includes('AxiomE'), 'Tier C boundary missing continuum/Key 8/AxiomE disclosures')

    return `Lean <-> Rust cross-lock verified (comment-stripped): 800k/3.2M->139, FlatStrip(3)=169 < CurvedFan(3)=883, full-BZ gains (${g0.toFixed(1)}x, ${g1.toFixed(0)}x, ${g2.toFixed(0)}x), BF=-9/4, candid Tier C boundaries`
  })

  // Gate 6: 12 genuinely live computational mutants across all 6 theorems + SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'drop_so5_i_phase_breaks_triangle_hermiticity',
      description: 'Dropping the canonical i-phase turns P_tri skew-Hermitian instead of Hermitian',
      run: () => {
        const good = buildSo5AndEdgeHopTs({ dropIPhase: false })
        const bad = buildSo5AndEdgeHopTs({ dropIPhase: true })
        assert(good.pTriHermErr < 1e-14, 'M01 baseline i-phased P_tri must be Hermitian')
        assertMutantRejected(
          () => bad.pTriHermErr < 1e-6,
          'M01 real-link P_tri must fail Hermiticity (it is skew-Hermitian)',
        )
      },
    },
    {
      id: 'M02',
      name: 'flip_matter_q_sign_breaks_80dim_gauss_commutation',
      description: 'Flipping Q_u^z sign on 4-state matter breaks [G_u^z, H_hop] = 0 on 80-dim edge space',
      run: () => {
        const good = buildSo5AndEdgeHopTs({ flipQSign: false })
        const bad = buildSo5AndEdgeHopTs({ flipQSign: true })
        assert(good.edgeHopGaussErr < 1e-14, 'M02 baseline [G_u^z, H_hop] must vanish')
        assertMutantRejected(
          () => bad.edgeHopGaussErr < 1e-6,
          'M02 flipped-sign matter Q^z must violate non-Abelian Gauss commutation',
        )
      },
    },
    {
      id: 'M03',
      name: 'remove_external_doublet_alters_139_intertwiner_dim',
      description: 'Removing external SU(2) doublet at v_3 changes exact curved-hinge intertwiner dimension away from 139',
      run: () => {
        assert(diamondHingeSu2DimTs(1, 1) === 139, 'M03 baseline dim is 139')
        const mutatedDim = diamondHingeSu2DimTs(1, 0)
        assertMutantRejected(
          () => mutatedDim === 139,
          'M03 missing external color doublet must not yield 139 intertwiner states',
        )
      },
    },
    {
      id: 'M04',
      name: 'bare_u_unconfined_collapse_fails_bell_chsh',
      description: 'Live Coxeter {3,4,3,4} shell efficiencies 1/S_L collapse strictly below S_GM = 2 and mutating bare-U control fails invariants',
      run: () => {
        const art = reportBox.artifact
        assert(art !== null && reportBox.artifactRaw.length > 0, 'M04 results.json required')
        const rows = art.payload.ads_bf_and_bare_u_control.bare_u_unconfined_control
        const sConf = gargMerminTs(art.payload.nonabelian_many_body_bell.confined_benchmark.avg_horodecki_chsh, 0.9)
        assert(sConf > 2.26, 'M04 confined S_GM(0.90) > 2.26')
        for (const r of rows) {
          const sLive = gargMerminTs(2 * Math.SQRT2, 1 / r.shell_3434_count)
          assert(sLive < 2.0, `M04 live Coxeter L=${r.depth_l} must stay below 2`)
        }
        const mutated = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport
        mutated.payload.ads_bf_and_bare_u_control.bare_u_unconfined_control[0]!.eta_bare = 0.9
        mutated.payload.ads_bf_and_bare_u_control.bare_u_unconfined_control[0]!.violates_bell = true
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M04 unconfined bare-U claiming Bell violation must be rejected by assertRustReportInvariants')
      },
    },
    {
      id: 'M05',
      name: 'broken_string_decoherence_kills_4x4_rho_horodecki_chsh',
      description: 'Exact 4x4 two-qubit density-matrix Horodecki eigensolver collapses S_H <= 2 under screened pair-creation decoherence',
      run: () => {
        const rhoConf = buildBellDephasedBitflipRho4x4Ts(0.02, 0.02)
        const rhoBroken = buildBellDephasedBitflipRho4x4Ts(0.35, 0.35)
        const sConf = horodeckiChshFromRho4x4Ts(rhoConf)
        const sBroken = horodeckiChshFromRho4x4Ts(rhoBroken)
        assert(sConf > 2.5, `M05 4x4 density matrix confined S_H=${sConf} must exceed 2.5`)
        assertMutantRejected(
          () => sBroken > 2.0,
          'M05 4x4 density matrix under broken-string decoherence must collapse S_H <= 2',
        )
        const mutated = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport
        mutated.payload.nonabelian_many_body_bell.broken_benchmark.avg_horodecki_chsh = 2.4
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M05 mutating broken-string CHSH above 2.0 must fail assertRustReportInvariants')
      },
    },
    {
      id: 'M06',
      name: 'double_counting_baryon_breaks_81_state_and_live_scan_partition',
      description: 'Exhausts all 3^4 = 81 Fin 4 -> Fin 3 hinge configs and mutates a live Rust scan row to double-count baryons in meson_pair_count_avg',
      run: () => {
        let checked = 0
        let baryonConfigs = 0
        let badFailures = 0
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            for (let c = 0; c < 3; c++) {
              for (let d = 0; d < 3; d++) {
                const exc = [a, b, c, d]
                const mesonGood = exc.filter((e) => e === 1).length * 0.5
                const baryonGood = exc.filter((e) => e === 2).length
                const total = (a + b + c + d) * 0.5
                assert(Math.abs(mesonGood + baryonGood - total) < 1e-12, `M06 exact partition failed on ${exc}`)
                const mesonBad = exc.filter((e) => e >= 1).length * 0.5
                if (baryonGood > 0) {
                  baryonConfigs += 1
                  if (Math.abs(mesonBad + baryonGood - total) > 1e-9) badFailures += 1
                }
                checked += 1
              }
            }
          }
        }
        assert(checked === 81 && baryonConfigs === 65 && badFailures === 65, 'M06 all 65 baryon configs must fail overlapping meson count')

        const mutated = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport
        const row0 = mutated.payload.nonabelian_many_body_bell.scan[0]!
        row0.meson_pair_count_avg += row0.baryon_site_avg * 0.5
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M06 live scan row double-counting baryons must be rejected by assertRustReportInvariants')
      },
    },
    {
      id: 'M07',
      name: 'flat_strip3_loses_curved_fan3_sector_and_gap_advantage',
      description: 'Live FlatStrip(3)=169 vs CurvedFan(3)=883 enumeration plus mutating curved_su2.transverse_gap to flat_su2.transverse_gap fails invariants',
      run: () => {
        const fs3 = flatStrip3Su2SectorDimTs()
        const cf3 = curvedFan3Su2SectorDimTs()
        assert(fs3.sectorDim === 169 && cf3.sectorDim === 883 && fs3.sectorDim < cf3.sectorDim, 'M07 baseline 169 < 883')
        assertMutantRejected(
          () => fs3.sectorDim === cf3.sectorDim,
          'M07 FlatStrip(3) spin-network sector (169) cannot match CurvedFan(3) (883)',
        )
        const mutated = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport
        const l3 = mutated.payload.nonabelian_curved_vs_flat.length_scan_g2[2]!
        l3.curved_su2.transverse_gap = l3.flat_su2.transverse_gap
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M07 replacing curved_su2.transverse_gap with flat_su2.transverse_gap must fail assertRustReportInvariants')
      },
    },
    {
      id: 'M08',
      name: 'u1_casimir_fails_so5_casimir_and_live_ratio_invariant',
      description: 'Live 5x5 SO(5) Casimir operator E^2 = 3/4 rejects U(1) 1/2 substitution and mutating live SU(2)/U(1) ratios fails invariants',
      run: () => {
        const e2Diag = so5CasimirDiagTs()
        const fundCasimir = e2Diag[1]!
        assertClose(fundCasimir / 0.5, 1.5, EPS, 'M08 exact SO(5) Casimir ratio 3/2')
        assertMutantRejected(
          () => Math.abs(fundCasimir - 0.5) < 1e-6,
          'M08 live SO(5) Casimir eigenvalue (3/4) must reject U(1) value (1/2)',
        )
        const mutated = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport
        const lastRow =
          mutated.payload.nonabelian_curved_vs_flat.coupling_scan[
            mutated.payload.nonabelian_curved_vs_flat.coupling_scan.length - 1
          ]!
        lastRow.sigma_ratio_su2_over_u1_curved = 1.0
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M08 mutating strong-coupling sigma_ratio_su2_over_u1_curved to 1.0 must fail assertRustReportInvariants')
      },
    },
    {
      id: 'M09',
      name: 'z3_stencil_violates_d3_18_quartic_o3_isotropy',
      description: 'Simple cubic Z^3 Laplacian breaks O(3) quartic isotropy between (1,0,0) and (1,1,1)/sqrt(3)',
      run: () => {
        const a = 0.25
        const kAx: [number, number, number] = [1, 0, 0]
        const s = 1 / Math.sqrt(3)
        const kDg: [number, number, number] = [s, s, s]
        const aniso18 = Math.abs(lapD318Ts(kAx, a) - lapD318Ts(kDg, a))
        const anisoZ3 = Math.abs(lapZ3Ts(kAx, a) - lapZ3Ts(kDg, a))
        assert(aniso18 < 1e-4 && anisoZ3 / aniso18 > 100, 'M09 D3-18 beats Z^3 isotropy by >100x')
        assertMutantRejected(
          () => anisoZ3 < 1e-4,
          'M09 Z^3 stencil must fail O(3) quartic isotropy threshold',
        )
      },
    },
    {
      id: 'M10',
      name: 'dropping_symanzik_counterterm_violates_o_a4_bound',
      description: 'Unimproved D3-18 violates the O(a^4) Symanzik norm-resolvent bound (2 Lambda^6 / 81) a^4 at depth D = 1 (a_1 = 0.25 / lambda)',
      run: () => {
        const a = 0.25 / (3 + 2 * Math.SQRT2)
        const k: [number, number, number] = [2, 0, 0]
        const boundA4 = (128 / 81) * a ** 4
        const errImp = Math.abs(1 / (lapD318ImpTs(k, a) + 1) - 1 / 5)
        const errUnimp = Math.abs(1 / (lapD318Ts(k, a) + 1) - 1 / 5)
        assert(errImp <= boundA4, 'M10 Symanzik-improved D3-18 satisfies O(a^4) bound at D = 1')
        assertMutantRejected(
          () => errUnimp <= boundA4,
          'M10 unimproved D3-18 must violate tight O(a^4) Symanzik bound at D = 1',
        )
      },
    },
    {
      id: 'M11',
      name: 'below_ads5_bf_bound_triggers_tachyonic_eigenvalue',
      description: 'Lowering m^2 L^2 from -9/4 to -2.35 drives the discrete AdS_5 radial minimum eigenvalue negative',
      run: () => {
        const eigSat = radialMinEigTridiagTs(260, 0.05, -2.25)
        const eigTach = radialMinEigTridiagTs(260, 0.05, -2.35)
        assert(eigSat > 0, 'M11 BF-saturated m^2 L^2 = -9/4 stays positive')
        assertMutantRejected(
          () => eigTach > 0,
          'M11 m^2 L^2 = -2.35 < -9/4 must fail radial positivity (tachyonic instability)',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_json_payload_and_mutated_report_rejected',
      description: 'Flipping one byte in results.json fails canonical payload_sha256 and mutating 139 fails invariant audit',
      run: () => {
        const art = reportBox.artifact
        assert(art !== null && reportBox.artifactRaw.length > 0, 'M12 results.json required')
        const tampered = reportBox.artifactRaw.replace(
          '"su2_gauss_invariant_bulk_dim": 139',
          '"su2_gauss_invariant_bulk_dim": 138',
        )
        assert(tampered !== reportBox.artifactRaw, 'M12 tamper substitution must alter JSON')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, art.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered results.json must fail canonical SHA-256 verification')

        const mutated = JSON.parse(reportBox.artifactRaw) as CurvedNonAbelianReport
        mutated.payload.nonabelian_curved_vs_flat.curved_fan3_su2_sector_dim = 882
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated CurvedFan(3) dim must fail assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} genuinely live computational mutants killed across all 6 theorems + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.artifact
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'curved-3434-nonabelian-bell-horosphere-rg',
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
    console.log('\nCurved {3,4,3,4} Non-Abelian Bell & Interacting Horosphere RG Verifier')
    console.log('======================================================================')
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms): ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed, ` +
        `${mutantSummary.killed}/${mutantSummary.total} live mutants killed, ` +
        `wall=${wallMs} ms, rss=${rssMb} MB`,
    )
  }

  if (failed.length > 0) {
    process.exit(1)
  }
}

void main()
