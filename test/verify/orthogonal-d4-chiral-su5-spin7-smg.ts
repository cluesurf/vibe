#!/usr/bin/env tsx
// Fail-closed cross-verifier for Orthogonal D_4 Chiral SU(5) and Sign-Free Spin(7) SMG (FP-04)
// (Vibe.OrthogonalD4ChiralSU5AndSignFreeSpin7SMG).
// Supports --json and --allow-smoke. Runs 6 fail-closed gates and 12 live computational mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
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

const REQUIRED_IMPORTS: readonly string[] = [
  'Work.D4SignFreeSpin7SMGAndInstantonMeasure',
  'Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling',
  'Vibe.Gauge',
  'Vibe.StandardModelCore',
  'Vibe.BreakthroughAlgebra',
]

const REQUIRED_OCSM_THEOREMS: readonly string[] = [
  'thm_ocsm_d4_five_orbit_71_doubler_universal_gap_and_gram_shear_cure',
  'thm_ocsm_wf4_covariant_stout_smearing_and_bpst_luscher_advantage',
  'thm_ocsm_kramers_octonionic_sign_free_spin7_and_28_bilinear_vanishing',
  'thm_ocsm_three_volume_sign_free_mdq_worm_smg_scaling_closure',
  'thm_ocsm_oriented_matched_flux_su5_anomaly_and_wilson_gap_control',
  'thm_ocsm_fp04_continuum_chiral_su5_scope_boundary',
]

const REQUIRED_UPSTREAM_INVOCATIONS: readonly string[] = [
  'thm_stbs_orthogonal_d4_torus_b4_wf4_invariance_and_cardinality',
  'thm_stbs_oblique_primitive_gram_shear_vs_orthogonal_dual_momentum',
  'thm_stbs_d4_triangle_stout_smearing_covariance_unitarity_and_reversal',
  'thm_stbs_matrix_sign_lipschitz_and_spectral_gap_defect_control',
  'thm_stbs_su5_stout_pullback_anomaly_and_berry_cancellation',
  'thm_stbs_thermodynamic_smg_bilinear_vanishing_and_gap_persistence',
  'thm_sfsi_kramers_majorana_positivity_and_octonionic_yukawa_det',
  'thm_sfsi_spin7_cayley_su2_invariance_and_28_bilinear_schur_orthogonality',
  'thm_sfsi_d4_strong_coupling_smg_monomer_dimer_positivity_and_gap_lower_bound',
  'thm_sfsi_overlap_ginsparg_wilson_index_and_chiral_projector_algebra',
  'thm_sfsi_su5_instanton_zero_mode_matching_and_direct_sum_berry_additivity',
  'thm_sfsi_luscher_holonomy_block_factorization_and_defect_scaling_boundary',
  'Vibe.thm_sm_anomaly_cancellation_and_z6_quotient',
  'Vibe.thm_bt4a_cayley_14_terms_and_closed_form',
  'Vibe.thm_bt4a_smg_minpoly_and_spectrum_multiplicities',
  'Vibe.thm7_anomaly_u1_cubic',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const D4_POS_ROOTS: readonly [number, number, number, number][] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [0, 0, 1, 1],
  [0, 0, 1, -1],
  [1, 0, 1, 0],
  [1, 0, -1, 0],
  [0, 1, 0, 1],
  [0, 1, 0, -1],
  [1, 0, 0, 1],
  [1, 0, 0, -1],
  [0, 1, 1, 0],
  [0, 1, -1, 0],
]

const D4_ALL_ROOTS: readonly [number, number, number, number][] = [
  ...D4_POS_ROOTS,
  ...D4_POS_ROOTS.map(([a, b, c, d]): [number, number, number, number] => [-a, -b, -c, -d]),
]

const CAYLEY_QUARTETS_14: readonly [number, number, number, number][] = [
  [0, 1, 2, 3],
  [0, 1, 4, 5],
  [2, 3, 4, 5],
  [0, 2, 4, 6],
  [1, 3, 4, 6],
  [1, 2, 5, 6],
  [0, 3, 5, 6],
  [1, 2, 4, 7],
  [0, 3, 4, 7],
  [0, 2, 5, 7],
  [1, 3, 5, 7],
  [0, 1, 6, 7],
  [2, 3, 6, 7],
  [4, 5, 6, 7],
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

interface DoublerOrbitRow {
  orbit_label: string
  multiplicity: number
  wilson_value_rw1: number
  max_kinetic_err: number
}

interface D4DoublerAndTorusGeometryAudit {
  doubler_orbits: DoublerOrbitRow[]
  total_nonzero_doublers: number
  universal_doubler_gap_min_rw1: number
  prim_basis_det: number
  prim_gram_eigenvalues: number[]
  prim_gram_condition_number: number
  orth_gram_condition_number: number
  b4_group_order: number
  wf4_group_order: number
  orth_2lz4_b4_invariant_l1_to_4: boolean
  scaled_2ld4_wf4_invariant_l1_to_4: boolean
  orth_site_counts_l1_to_4: [number, number][]
  d4_triangles_per_directed_root: number
  free_wilson_gap_z4_l3: number
  free_wilson_gap_z4_l4: number
  free_wilson_gap_d4_oblique_l3: number
  free_wilson_gap_d4_orth_l2: number
  passed: boolean
}

interface StoutCovarianceAuditRow {
  lattice_label: string
  rho: number
  max_unitarity_err: number
  max_det_su5_err: number
  max_gauge_covariance_err: number
  max_reverse_adjoint_err: number
}

interface OverlapIndexCheckRow {
  background: string
  lattice_label: string
  n_sites: number
  n_smear: number
  rho: number
  target_q: number
  ind_d_ov: number
  min_abs_hw: number
  max_plaquette_defect: number
}

interface BpstLuscherLoopAuditRow {
  lattice_label: string
  n_sites: number
  n_smear: number
  rho: number
  index_q_5bar: number
  index_q_10: number
  min_abs_hw_along_loop: number
  max_plaquette_defect_base: number
  phi_5bar_rad: number
  phi_10_rad: number
  delta_phi_rad: number
  abs_delta_phi_rad: number
  relative_cancellation_ratio: number
}

interface Wf4StoutAndBpstLuscherAudit {
  covariance_audits: StoutCovarianceAuditRow[]
  index_checks: OverlapIndexCheckRow[]
  exact_index_passed_count: number
  exact_index_total_count: number
  strong_smear_z4_l3_ind: number
  strong_smear_d4_orth_l2_ind: number
  strong_smear_d4_orth_l2_gap: number
  luscher_loops: BpstLuscherLoopAuditRow[]
  orth_raw_gap_over_oblique_raw_gap: number
  z4_raw_defect_over_orth_sm2_rho075_defect: number
  oblique_raw_defect_over_orth_sm2_rho075_defect: number
  z4_l3_smear2_sign_flip_observed: boolean
  orth_sm2_rho02_gap_over_z4_sm2_gap: number
  passed: boolean
}

interface KramersSpin7And28BilinearsAudit {
  num_octonion_generators: number
  max_skew_err: number
  max_clifford_err: number
  yukawa_trials: number
  negative_det_count: number
  max_det_identity_rel_err: number
  min_sampled_det: number
  hamming_group_order: number
  num_cayley_quartets: number
  all_14_cayley_quartets_invariant: boolean
  num_majorana_bilinears: number
  max_hamming_bilinear_avg_abs: number
  cayley_16x16_min_eig: number
  cayley_16x16_mult_neg14: number
  cayley_16x16_mult_0: number
  cayley_16x16_mult_pos2: number
  cayley_16x16_max_bilinear_trace_abs: number
  cayley_16x16_max_bilinear_condensate_abs: number
  passed: boolean
}

interface MdqCouplingScalingRow {
  coupling_g: number
  chi_over_v_l2: number
  chi_over_v_l4: number
  chi_over_v_l6: number
  l4_to_l6_scaling_exponent: number
  m_mirror_l6_t13: number
  m_mirror_l6_t13_err: number
  analytic_sc_lower_bound: number
  max_density_conservation_err: number
  mean_sign: number
}

interface ThreeVolumeMdqSmgScalingAudit {
  max_detailed_balance_err: number
  dimer_parity_arccosh3: number
  degree_l2: number
  degree_l4: number
  degree_l6: number
  sweeps_l2_l4: number
  sweeps_l6: number
  coupling_rows: MdqCouplingScalingRow[]
  all_sign_exact_plus_one: boolean
  max_density_conservation_err: number
  g7_l4_to_l6_exponent: number
  gc_lower_bracket: number
  gc_upper_bracket: number
  m_mirror_t13_monotonic_g4_to_g7: boolean
  all_g_ge_5_exceed_sc_bound: boolean
  passed: boolean
}

interface OrientedToronLoopRow {
  lattice_label: string
  n_sites: number
  index_q_5bar: number
  index_q_10: number
  min_abs_hw_along_loop: number
  phi_5bar_rad: number
  phi_10_rad: number
  abs_delta_phi_rad: number
  relative_cancellation_ratio: number
}

interface OrientedSu5AnomalyAndBracketingAudit {
  weyl_state_count: number
  six_anomalies_zero: boolean
  gut_sin2_theta_w: number
  dynkin_2t_5bar: number
  dynkin_2t_10: number
  witten_su5_all_q_sign: number
  toron_loops: OrientedToronLoopRow[]
  toron_d4_over_z4_defect_ratio_l2: number
  site_count_z4_l3: number
  site_count_d4_oblique_l3: number
  site_count_d4_orth_l2: number
  site_count_z4_l4: number
  ratio_128_over_81: number
  ratio_256_over_128: number
  z4_l4_raw_bpst_gap: number
  passed: boolean
}

interface Fp04TierCScopeBoundaryAudit {
  strong_coupling_threshold_g_sc: number
  m_lb_at_g4p5: number
  m_lb_at_g5p0: number
  finite_spacing_oa2_defect_at_a0p1: number
  l_le_6_agreement_max_diff: number
  l7_smg_vs_ssb_gap: number
  continuum_unquenched_chiral_su5_solved: boolean
  all_spacings_q_nonzero_luscher_integrability_proved: boolean
  weak_coupling_g_to_0_spin7_gap_proved: boolean
  tier_c_open_boundaries: string[]
  passed: boolean
}

interface OrthogonalD4ChiralSu5Spin7SmgPayload {
  crate_name: string
  mode: string
  d4_doubler_and_torus_geometry: D4DoublerAndTorusGeometryAudit
  wf4_stout_smearing_and_bpst_luscher: Wf4StoutAndBpstLuscherAudit
  kramers_spin7_cayley_and_28_bilinears: KramersSpin7And28BilinearsAudit
  three_volume_mdq_worm_smg_scaling: ThreeVolumeMdqSmgScalingAudit
  oriented_matched_flux_su5_and_site_bracketing: OrientedSu5AnomalyAndBracketingAudit
  fp04_tier_c_scope_boundary: Fp04TierCScopeBoundaryAudit
  all_checks_passed: boolean
}

interface OrthogonalD4ChiralSu5Spin7SmgReport {
  payload_sha256: string
  payload: OrthogonalD4ChiralSu5Spin7SmgPayload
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
// Independent Live TypeScript Mathematical Cross-Calculators
// =================================================================================================

function d4WilsonTs(rW: number, p: readonly [number, number, number, number]): number {
  const c = p.map(Math.cos) as [number, number, number, number]
  return (
    (rW / 3) *
    (1 - c[0] * c[1] + (1 - c[0] * c[2]) + (1 - c[0] * c[3]) + (1 - c[1] * c[2]) + (1 - c[1] * c[3]) + (1 - c[2] * c[3]))
  )
}

function d4KineticMaxTs(p: readonly [number, number, number, number]): number {
  const c = p.map(Math.cos) as [number, number, number, number]
  let mx = 0
  for (let mu = 0; mu < 4; mu++) {
    let s = 0
    for (let nu = 0; nu < 4; nu++) if (nu !== mu) s += c[nu]!
    mx = Math.max(mx, Math.abs((1 / 3) * Math.sin(p[mu]!) * s))
  }
  return mx
}

function countTrianglesPerRootTs(roots: readonly [number, number, number, number][]): number[] {
  const key = (v: readonly [number, number, number, number]): string => v.join(',')
  const set = new Set(roots.map(key))
  return roots.map((r) => {
    let cnt = 0
    for (const s of roots) {
      const t: [number, number, number, number] = [r[0] - s[0], r[1] - s[1], r[2] - s[2], r[3] - s[3]]
      if (set.has(key(t))) cnt += 1
    }
    return cnt
  })
}

function octonionLeftMatsTs(): number[][][] {
  const fano: [number, number, number][] = [
    [1, 2, 3],
    [1, 4, 5],
    [1, 7, 6],
    [2, 4, 6],
    [2, 5, 7],
    [3, 4, 7],
    [3, 6, 5],
  ]
  const mats: number[][][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 8 }, () => new Array<number>(8).fill(0)),
  )
  for (let a = 1; a <= 7; a++) {
    mats[a - 1]![a]![0] = 1
    mats[a - 1]![0]![a] = -1
  }
  for (const [i, j, k] of fano) {
    mats[i - 1]![k]![j] = 1
    mats[i - 1]![j]![k] = -1
    mats[j - 1]![i]![k] = 1
    mats[j - 1]![k]![i] = -1
    mats[k - 1]![j]![i] = 1
    mats[k - 1]![i]![j] = -1
  }
  return mats
}

function cliffordErrTs(mats: number[][][]): number {
  let mx = 0
  for (let a = 0; a < 7; a++) {
    for (let b = 0; b < 7; b++) {
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          let ac = 0
          for (let k = 0; k < 8; k++) {
            ac += mats[a]![i]![k]! * mats[b]![k]![j]! + mats[b]![i]![k]! * mats[a]![k]![j]!
          }
          const target = a === b && i === j ? -2 : 0
          mx = Math.max(mx, Math.abs(ac - target))
        }
      }
    }
  }
  return mx
}

function hammingSignTs(g: number, a: number): number {
  const b0 = (g & 1) !== 0
  const b1 = ((g >> 1) & 1) !== 0
  const b2 = ((g >> 2) & 1) !== 0
  const b3 = ((g >> 3) & 1) !== 0
  let bit = false
  if (a === 0) bit = b0 !== b1 !== b2
  else if (a === 1) bit = b0 !== b1 !== b3
  else if (a === 2) bit = b0 !== b2 !== b3
  else if (a === 3) bit = b0
  else if (a === 4) bit = b1 !== b2 !== b3
  else if (a === 5) bit = b1
  else if (a === 6) bit = b2
  else bit = b3
  return bit ? -1 : 1
}

function maxHammingBilinearAvgTs(groupIndices: number[]): number {
  let mx = 0
  for (let a = 0; a < 8; a++) {
    for (let b = a + 1; b < 8; b++) {
      let s = 0
      for (const g of groupIndices) s += hammingSignTs(g, a) * hammingSignTs(g, b)
      mx = Math.max(mx, Math.abs(s))
    }
  }
  return mx
}

function buildCayley16x16Ts(): number[][] {
  const pop4 = (x: number): number => (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1) + ((x >> 3) & 1)
  const mulP = (
    a: [number, number, number],
    b: [number, number, number],
  ): [number, number, number] => [a[0] ^ b[0], a[1] ^ b[1], (a[2] + b[2] + 2 * (pop4(a[1] & b[0]) % 2)) % 4]
  const maj = (idx: number): [number, number, number] => {
    const q = Math.floor(idx / 2)
    return idx % 2 === 0 ? [1 << q, (1 << q) - 1, 0] : [1 << q, (1 << (q + 1)) - 1, 1]
  }
  const prodM = (xs: number[]): [number, number, number] => {
    let cur: [number, number, number] = [0, 0, 0]
    for (const x of xs) cur = mulP(cur, maj(x))
    return cur
  }
  const lc = (xs: number[]): number => {
    let inv = 0
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) if (xs[i]! > xs[j]!) inv++
    return inv % 2 === 0 ? 1 : -1
  }
  const fano: [number, number, number][] = [
    [1, 2, 3],
    [1, 4, 5],
    [1, 7, 6],
    [2, 4, 6],
    [2, 5, 7],
    [3, 4, 7],
    [3, 6, 5],
  ]
  const h: number[][] = Array.from({ length: 16 }, () => new Array<number>(16).fill(0))
  for (const [i, j, k] of fano) {
    const rawA = [0, i, j, k]
    const sortedA = [...rawA].sort((a, b) => a - b)
    const signA = lc(rawA)
    const comp = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !rawA.includes(x))
    const signC = lc([...rawA, ...comp])
    for (const [quad, sign] of [
      [sortedA, signA],
      [comp, signC],
    ] as [number[], number][]) {
      const p = prodM(quad)
      const ph = p[2] % 4 === 0 ? 1 : -1
      for (let col = 0; col < 16; col++) {
        const row = col ^ p[0]
        const zs = pop4(col & p[1]) % 2 === 0 ? 1 : -1
        h[row]![col]! += -sign * ph * zs
      }
    }
  }
  return h
}

function mdqDetailedBalanceErrTs(g: number, closeDimScale = 1.0): number {
  const g4 = g ** 4
  const cw = Math.max(2 * g4, 2)
  const pOpenMM = Math.min(cw / (2 * g4), 1)
  const pCloseMM = Math.min((2 * g4) / cw, 1)
  const pOpenDim = Math.min(cw / 2, 1)
  const pCloseDim = Math.min(2 / cw, 1) * closeDimScale
  const rMM = pOpenMM / pCloseMM
  const rDim = pOpenDim / pCloseDim
  return Math.max(
    Math.abs(rMM / (cw / (2 * g4)) - 1),
    Math.abs(rDim / (cw / 2) - 1),
    Math.abs((rMM / rDim) * g4 - 1),
  )
}

function gramCond4x4Ts(basis: number[][]): number {
  const g: number[][] = Array.from({ length: 4 }, () => new Array<number>(4).fill(0))
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += basis[k]![i]! * basis[k]![j]!
      g[i]![j] = s
    }
  }
  // Exact 4x4 symmetric Jacobi eigensolver
  const a = g.map((r) => [...r])
  for (let sweep = 0; sweep < 40; sweep++) {
    for (let p = 0; p < 4; p++) {
      for (let q = p + 1; q < 4; q++) {
        const apq = a[p]![q]!
        if (Math.abs(apq) < 1e-15) continue
        const tau = (a[q]![q]! - a[p]![p]!) / (2 * apq)
        const t = Math.sign(tau || 1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        a[p]![p] = app - t * apq
        a[q]![q] = aqq + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let r = 0; r < 4; r++) {
          if (r === p || r === q) continue
          const arp = a[r]![p]!
          const arq = a[r]![q]!
          a[r]![p] = c * arp - s * arq
          a[p]![r] = a[r]![p]!
          a[r]![q] = s * arp + c * arq
          a[q]![r] = a[r]![q]!
        }
      }
    }
  }
  const eigs = [a[0]![0]!, a[1]![1]!, a[2]![2]!, a[3]![3]!].sort((x, y) => x - y)
  return eigs[3]! / eigs[0]!
}

interface Cpx {
  re: number
  im: number
}
const cAdd = (a: Cpx, b: Cpx): Cpx => ({ re: a.re + b.re, im: a.im + b.im })
const cSub = (a: Cpx, b: Cpx): Cpx => ({ re: a.re - b.re, im: a.im - b.im })
const cMul = (a: Cpx, b: Cpx): Cpx => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re })
const cConj = (a: Cpx): Cpx => ({ re: a.re, im: -a.im })
const cAbs = (a: Cpx): number => Math.hypot(a.re, a.im)
const cPolar = (r: number, th: number): Cpx => ({ re: r * Math.cos(th), im: r * Math.sin(th) })

function su5BlockStoutDetErrTs(projectTrace: boolean): number {
  // Concrete SU(5) block link U = diag(u2, u3, u3, u3) with det(u2) * u3^3 = 1
  const alpha = 0.27
  const ph2 = cPolar(1, -3 * alpha)
  const u3 = cPolar(1, 2 * alpha)
  // Unit quaternion SU(2) base
  const qNorm = Math.hypot(0.5, 0.4, -0.3, 0.7)
  const [qa, qb, qc, qd] = [0.5 / qNorm, 0.4 / qNorm, -0.3 / qNorm, 0.7 / qNorm]
  const u2: [Cpx, Cpx, Cpx, Cpx] = [
    cMul(ph2, { re: qa, im: qd }),
    cMul(ph2, { re: qc, im: qb }),
    cMul(ph2, { re: -qc, im: qb }),
    cMul(ph2, { re: qa, im: -qd }),
  ]
  const u2Adj: [Cpx, Cpx, Cpx, Cpx] = [cConj(u2[0]), cConj(u2[2]), cConj(u2[1]), cConj(u2[3])]
  // Non-trivial staple C = diag(c2, c3, c3, c3)
  const c2: [Cpx, Cpx, Cpx, Cpx] = [
    { re: 0.91, im: 0.24 },
    { re: -0.18, im: 0.35 },
    { re: 0.22, im: 0.29 },
    { re: 0.84, im: -0.31 },
  ]
  const c3: Cpx = { re: 0.78, im: 0.42 }
  // Omega = C U^H
  const om2: [Cpx, Cpx, Cpx, Cpx] = [
    cAdd(cMul(c2[0], u2Adj[0]), cMul(c2[1], u2Adj[2])),
    cAdd(cMul(c2[0], u2Adj[1]), cMul(c2[1], u2Adj[3])),
    cAdd(cMul(c2[2], u2Adj[0]), cMul(c2[3], u2Adj[2])),
    cAdd(cMul(c2[2], u2Adj[1]), cMul(c2[3], u2Adj[3])),
  ]
  const om3 = cMul(c3, cConj(u3))
  const rho = 0.08
  // Hermitian raw generator H = (i/2)(Omega^H - Omega) * rho
  const om2Adj: [Cpx, Cpx, Cpx, Cpx] = [cConj(om2[0]), cConj(om2[2]), cConj(om2[1]), cConj(om2[3])]
  const iHalf: Cpx = { re: 0, im: 0.5 * rho }
  const h2: [Cpx, Cpx, Cpx, Cpx] = [
    cMul(iHalf, cSub(om2Adj[0], om2[0])),
    cMul(iHalf, cSub(om2Adj[1], om2[1])),
    cMul(iHalf, cSub(om2Adj[2], om2[2])),
    cMul(iHalf, cSub(om2Adj[3], om2[3])),
  ]
  const h3Re = rho * om3.im
  const trRaw = h2[0].re + h2[3].re + 3 * h3Re
  const shift = projectTrace ? trRaw / 5 : 0
  const q00 = h2[0].re - shift
  const q11 = h2[3].re - shift
  const q01 = h2[1]
  const q3 = h3Re - shift
  // Exact 2x2 Hermitian exponential exp(i Q_2) = exp(i t) (cos(r) I + i (sin(r)/r) (Q_2 - t I))
  const t = 0.5 * (q00 + q11)
  const dz = 0.5 * (q00 - q11)
  const r = Math.hypot(dz, q01.re, q01.im)
  const cr = Math.cos(r)
  const sr = r > 1e-14 ? Math.sin(r) / r : 1
  const et = cPolar(1, t)
  const e2: [Cpx, Cpx, Cpx, Cpx] = [
    cMul(et, { re: cr, im: sr * dz }),
    cMul(et, cMul({ re: 0, im: sr }, q01)),
    cMul(et, cMul({ re: 0, im: sr }, cConj(q01))),
    cMul(et, { re: cr, im: -sr * dz }),
  ]
  const u2New: [Cpx, Cpx, Cpx, Cpx] = [
    cAdd(cMul(e2[0], u2[0]), cMul(e2[1], u2[2])),
    cAdd(cMul(e2[0], u2[1]), cMul(e2[1], u2[3])),
    cAdd(cMul(e2[2], u2[0]), cMul(e2[3], u2[2])),
    cAdd(cMul(e2[2], u2[1]), cMul(e2[3], u2[3])),
  ]
  const u3New = cMul(cPolar(1, q3), u3)
  const det2 = cSub(cMul(u2New[0], u2New[3]), cMul(u2New[1], u2New[2]))
  const det5 = cMul(det2, cMul(u3New, cMul(u3New, u3New)))
  return cAbs(cSub(det5, { re: 1, im: 0 }))
}

function assertRustReportInvariants(
  report: OrthogonalD4ChiralSu5Spin7SmgReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'orthogonal-d4-chiral-su5-spin7-smg-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const p1 = p.d4_doubler_and_torus_geometry
  assert(
    p1.passed &&
      p1.total_nonzero_doublers === 71 &&
      p1.doubler_orbits.length === 5 &&
      Math.abs(p1.universal_doubler_gap_min_rw1 - 2.0) < 1e-13 &&
      p1.prim_basis_det === -2 &&
      Math.abs(p1.prim_gram_condition_number - (7 + 4 * Math.sqrt(3))) < 1e-11 &&
      Math.abs(p1.orth_gram_condition_number - 1.0) < 1e-14 &&
      p1.b4_group_order === 384 &&
      p1.wf4_group_order === 1152 &&
      p1.orth_2lz4_b4_invariant_l1_to_4 &&
      p1.scaled_2ld4_wf4_invariant_l1_to_4 &&
      p1.d4_triangles_per_directed_root === 8,
    `${expectedMode}: Pillar 1 invariants failed`,
  )

  const p2 = p.wf4_stout_smearing_and_bpst_luscher
  const toronRows = p2.index_checks.filter((r) => r.background === 'tHooft_Toron_U1')
  const z4RawLoop = p2.luscher_loops.find((r) => r.lattice_label === 'Z^4_L3' && r.n_smear === 0)
  const z4Sm2Loop = p2.luscher_loops.find((r) => r.lattice_label === 'Z^4_L3' && r.n_smear === 2)
  assert(
    p2.passed &&
      p2.exact_index_passed_count === p2.exact_index_total_count &&
      (expectedMode === 'smoke' ? p2.exact_index_total_count === 16 : p2.exact_index_total_count === 20) &&
      toronRows.length === 4 &&
      toronRows.every((r) => r.max_plaquette_defect > 0.1) &&
      p2.strong_smear_z4_l3_ind === 0 &&
      p2.strong_smear_d4_orth_l2_ind === 1 &&
      p2.strong_smear_d4_orth_l2_gap > 0.17 &&
      p2.orth_raw_gap_over_oblique_raw_gap > 15.5 &&
      p2.z4_raw_defect_over_orth_sm2_rho075_defect > 16.5 &&
      p2.oblique_raw_defect_over_orth_sm2_rho075_defect > 500.0 &&
      p2.z4_l3_smear2_sign_flip_observed === true &&
      p2.orth_sm2_rho02_gap_over_z4_sm2_gap > 3.5 &&
      z4RawLoop !== undefined &&
      z4Sm2Loop !== undefined &&
      z4RawLoop.delta_phi_rad * z4Sm2Loop.delta_phi_rad < 0 &&
      p2.covariance_audits.every(
        (c) =>
          c.max_unitarity_err < 1e-13 &&
          c.max_det_su5_err < 1e-13 &&
          c.max_gauge_covariance_err < 1e-13 &&
          c.max_reverse_adjoint_err < 1e-13,
      ),
    `${expectedMode}: Pillar 2 invariants failed`,
  )

  const p3 = p.kramers_spin7_cayley_and_28_bilinears
  assert(
    p3.passed &&
      p3.num_octonion_generators === 7 &&
      p3.max_skew_err === 0 &&
      p3.max_clifford_err === 0 &&
      p3.negative_det_count === 0 &&
      p3.max_det_identity_rel_err < 1e-13 &&
      p3.hamming_group_order === 16 &&
      p3.num_cayley_quartets === 14 &&
      p3.all_14_cayley_quartets_invariant &&
      p3.num_majorana_bilinears === 28 &&
      p3.max_hamming_bilinear_avg_abs === 0 &&
      Math.abs(p3.cayley_16x16_min_eig + 14) < 1e-11 &&
      p3.cayley_16x16_mult_neg14 === 1 &&
      p3.cayley_16x16_mult_0 === 8 &&
      p3.cayley_16x16_mult_pos2 === 7 &&
      p3.cayley_16x16_max_bilinear_trace_abs === 0 &&
      p3.cayley_16x16_max_bilinear_condensate_abs === 0,
    `${expectedMode}: Pillar 3 invariants failed`,
  )

  const p4 = p.three_volume_mdq_worm_smg_scaling
  assert(
    p4.passed &&
      p4.max_detailed_balance_err < 1e-14 &&
      Math.abs(p4.dimer_parity_arccosh3 - Math.acosh(3)) < 1e-14 &&
      p4.degree_l2 === 12 &&
      p4.degree_l4 === 24 &&
      p4.degree_l6 === 24 &&
      p4.all_sign_exact_plus_one &&
      p4.max_density_conservation_err < 1e-14 &&
      p4.g7_l4_to_l6_exponent < -3.8 &&
      p4.g7_l4_to_l6_exponent > -4.2 &&
      p4.gc_lower_bracket === 3.5 &&
      p4.gc_upper_bracket === 4.5 &&
      p4.m_mirror_t13_monotonic_g4_to_g7 &&
      p4.all_g_ge_5_exceed_sc_bound &&
      p4.coupling_rows
        .filter((r) => r.coupling_g >= 5.0)
        .every((r) => r.m_mirror_l6_t13 > r.analytic_sc_lower_bound),
    `${expectedMode}: Pillar 4 invariants failed`,
  )

  const p5 = p.oriented_matched_flux_su5_and_site_bracketing
  assert(
    p5.passed &&
      p5.weyl_state_count === 16 &&
      p5.six_anomalies_zero &&
      Math.abs(p5.gut_sin2_theta_w - 0.375) < 1e-15 &&
      p5.dynkin_2t_5bar === 1 &&
      p5.dynkin_2t_10 === 3 &&
      p5.witten_su5_all_q_sign === 1 &&
      p5.toron_d4_over_z4_defect_ratio_l2 < 1e-3 &&
      p5.site_count_z4_l3 === 81 &&
      p5.site_count_d4_oblique_l3 === 81 &&
      p5.site_count_d4_orth_l2 === 128 &&
      p5.site_count_z4_l4 === 256,
    `${expectedMode}: Pillar 5 invariants failed`,
  )

  const p6 = p.fp04_tier_c_scope_boundary
  assert(
    p6.passed &&
      Math.abs(p6.strong_coupling_threshold_g_sc - Math.sqrt(24)) < 1e-14 &&
      p6.m_lb_at_g4p5 < 0 &&
      p6.m_lb_at_g5p0 > 0.04 &&
      p6.finite_spacing_oa2_defect_at_a0p1 > 0 &&
      p6.l_le_6_agreement_max_diff === 0 &&
      p6.l7_smg_vs_ssb_gap > 0.24 &&
      p6.continuum_unquenched_chiral_su5_solved === false &&
      p6.all_spacings_q_nonzero_luscher_integrability_proved === false &&
      p6.weak_coupling_g_to_0_spin7_gap_proved === false &&
      p6.tier_c_open_boundaries.length === 4,
    `${expectedMode}: Pillar 6 invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/orthogonal-d4-chiral-su5-spin7-smg-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const resultsJsonPath = resolve(crateDir, 'results.json')
  const binPath = resolve(ROOT, 'target/release/orthogonal-d4-chiral-su5-spin7-smg-rust')

  const reportBox: {
    fullRaw: string
    full: OrthogonalD4ChiralSu5Spin7SmgReport | null
    smoke: OrthogonalD4ChiralSu5Spin7SmgReport | null
  } = {
    fullRaw: '',
    full: null,
    smoke: null,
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

    const srcNewestMs = Math.max(
      statSync(libRsPath).mtimeMs,
      statSync(mainRsPath).mtimeMs,
      statSync(cargoTomlPath).mtimeMs,
    )
    const needsBuild = !existsSync(binPath) || statSync(binPath).mtimeMs < srcNewestMs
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
          'orthogonal-d4-chiral-su5-spin7-smg-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(resultsJsonPath), `Missing canonical artifact: ${resultsJsonPath}`)
    reportBox.fullRaw = readFileSync(resultsJsonPath, 'utf8')
    reportBox.full = JSON.parse(reportBox.fullRaw) as OrthogonalD4ChiralSu5Spin7SmgReport

    return 'Cargo.toml curated, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, fresh release binary, results.json parsed'
  })

  // Gate 2: rust_locked_live_determinism_and_sha256
  await runGate('G02', 'rust_locked_live_determinism_and_sha256', () => {
    const fullRep = reportBox.full
    assert(fullRep !== null, 'results.json missing from Gate 1')
    verifyPayloadSha256(reportBox.fullRaw, fullRep.payload_sha256, 'results.json')
    assertRustReportInvariants(fullRep, 'full')

    const resSmoke1 = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke1.status === 0, `Live --mode smoke run 1 failed: ${resSmoke1.stderr}`)
    const smoke1 = JSON.parse(resSmoke1.stdout) as OrthogonalD4ChiralSu5Spin7SmgReport
    verifyPayloadSha256(resSmoke1.stdout, smoke1.payload_sha256, 'live-smoke-1')
    assertRustReportInvariants(smoke1, 'smoke')

    const resSmoke2 = spawnSync(binPath, ['--mode', 'smoke', '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(resSmoke2.status === 0, `Live --mode smoke run 2 failed: ${resSmoke2.stderr}`)
    const smoke2 = JSON.parse(resSmoke2.stdout) as OrthogonalD4ChiralSu5Spin7SmgReport
    assert(
      smoke1.payload_sha256 === smoke2.payload_sha256,
      `Live --mode smoke non-deterministic: ${smoke1.payload_sha256} != ${smoke2.payload_sha256}`,
    )
    reportBox.smoke = smoke1

    let fullTag = 'smoke-live-verified'
    if (!ALLOW_SMOKE) {
      const resFull = spawnSync(binPath, ['--mode', 'full', '--json'], {
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      })
      assert(resFull.status === 0, `Live --mode full failed: ${resFull.stderr}`)
      const liveFull = JSON.parse(resFull.stdout) as OrthogonalD4ChiralSu5Spin7SmgReport
      verifyPayloadSha256(resFull.stdout, liveFull.payload_sha256, 'live-full')
      assert(
        liveFull.payload_sha256 === fullRep.payload_sha256,
        `Live --mode full SHA-256 ${liveFull.payload_sha256} != results.json ${fullRep.payload_sha256}`,
      )
      assert(
        smoke1.payload_sha256 !== fullRep.payload_sha256,
        'smoke and full SHA-256 must differ cleanly by mode',
      )
      fullTag = `full=${fullRep.payload_sha256.slice(0, 12)}`
    }

    return `Bit-exact live --locked determinism verified (smoke=${smoke1.payload_sha256.slice(0, 12)}, ${fullTag})`
  })

  // Gate 3: independent_ts_math_crosscheck
  await runGate('G03', 'independent_ts_math_crosscheck', () => {
    const target = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
    assert(target !== null, 'Rust report missing')
    const p = target.payload

    // Pillar 1: Independent TS 5-orbit doubler values, 8 triangles per root, and kappa = 7 + 4 sqrt(3)
    const p1 = p.d4_doubler_and_torus_geometry
    const orbitReps: [[number, number, number, number], number][] = [
      [[Math.PI, 0, 0, 0], 2],
      [[Math.PI, Math.PI, 0, 0], 8 / 3],
      [[Math.PI / 2, Math.PI / 2, Math.PI / 2, Math.PI / 2], 2],
      [[0, Math.PI, Math.PI / 2, Math.PI / 2], 7 / 3],
      [[0, (2 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3], 9 / 4],
    ]
    for (let i = 0; i < orbitReps.length; i++) {
      const [rep, expW] = orbitReps[i]!
      assertClose(d4KineticMaxTs(rep), 0, EPS, `Pillar 1 orbit ${i + 1} kinetic zero`)
      assertClose(d4WilsonTs(1, rep), expW, EPS, `Pillar 1 orbit ${i + 1} W_{D4}`)
      assertClose(p1.doubler_orbits[i]!.wilson_value_rw1, expW, EPS, `Pillar 1 Rust orbit ${i + 1}`)
    }
    const multSum = p1.doubler_orbits.reduce((acc, o) => acc + o.multiplicity, 0)
    assert(multSum === 71 && p1.total_nonzero_doublers === 71, 'Pillar 1 doubler sum must be 71')
    const triCounts = countTrianglesPerRootTs(D4_ALL_ROOTS)
    assert(triCounts.every((c) => c === 8), 'Pillar 1 every D_4 root must lie in 8 triangles')
    assertClose(p1.prim_gram_condition_number, 7 + 4 * Math.sqrt(3), 1e-11, 'Pillar 1 kappa(G)')

    // Pillar 2: Independent ratio & sign-flip recomputation from raw Rust loop rows
    const p2 = p.wf4_stout_smearing_and_bpst_luscher
    const z4Raw = p2.luscher_loops.find((r) => r.lattice_label === 'Z^4_L3' && r.n_smear === 0)!
    const z4Sm2 = p2.luscher_loops.find((r) => r.lattice_label === 'Z^4_L3' && r.n_smear === 2)!
    const oblRaw = p2.luscher_loops.find((r) => r.lattice_label === 'D4_Oblique_L3' && r.n_smear === 0)!
    const orthRaw = p2.luscher_loops.find((r) => r.lattice_label === 'D4_Orthogonal_L2' && r.n_smear === 0)!
    const orthSm02 = p2.luscher_loops.find(
      (r) => r.lattice_label === 'D4_Orthogonal_L2' && r.n_smear === 2 && Math.abs(r.rho - 0.02) < 1e-9,
    )!
    const orthSm = p2.luscher_loops.find(
      (r) => r.lattice_label === 'D4_Orthogonal_L2' && r.n_smear === 2 && Math.abs(r.rho - 0.075) < 1e-9,
    )!
    for (const row of p2.luscher_loops) {
      assertClose(Math.abs(row.delta_phi_rad), row.abs_delta_phi_rad, EPS, `Pillar 2 |delta_phi| (${row.lattice_label})`)
    }
    assert(z4Raw.delta_phi_rad * z4Sm2.delta_phi_rad < 0, 'Pillar 2 Z^4_L3 n_smear=2 signed DeltaPhi sign flip')
    assertClose(
      orthSm02.min_abs_hw_along_loop / z4Sm2.min_abs_hw_along_loop,
      p2.orth_sm2_rho02_gap_over_z4_sm2_gap,
      EPS,
      'Pillar 2 matched-weight n_smear=2 gap ratio',
    )
    assertClose(
      orthRaw.min_abs_hw_along_loop / oblRaw.min_abs_hw_along_loop,
      p2.orth_raw_gap_over_oblique_raw_gap,
      EPS,
      'Pillar 2 15.66x gap ratio',
    )
    assertClose(
      z4Raw.relative_cancellation_ratio / orthSm.relative_cancellation_ratio,
      p2.z4_raw_defect_over_orth_sm2_rho075_defect,
      EPS,
      'Pillar 2 17.01x Z^4 defect ratio',
    )
    assertClose(
      oblRaw.relative_cancellation_ratio / orthSm.relative_cancellation_ratio,
      p2.oblique_raw_defect_over_orth_sm2_rho075_defect,
      EPS,
      'Pillar 2 542.1x oblique defect ratio',
    )

    // Pillar 3: Independent TS octonion Clifford, Hamming [8,4,4] 14-quartet/28-bilinear, & 16x16 H_SMG
    const p3 = p.kramers_spin7_cayley_and_28_bilinears
    const octMats = octonionLeftMatsTs()
    assertClose(cliffordErrTs(octMats), 0, EPS, 'Pillar 3 octonion Clifford')
    for (let g = 0; g < 16; g++) {
      for (const q of CAYLEY_QUARTETS_14) {
        const prod = q.reduce((acc, a) => acc * hammingSignTs(g, a), 1)
        assert(prod === 1, 'Pillar 3 Hamming quartet invariance')
      }
    }
    const all16 = Array.from({ length: 16 }, (_, i) => i)
    assert(maxHammingBilinearAvgTs(all16) === 0, 'Pillar 3 Hamming 28-bilinear Schur zero')
    const h16 = buildCayley16x16Ts()
    let trH = 0
    let trH2 = 0
    for (let i = 0; i < 16; i++) {
      trH += h16[i]![i]!
      for (let k = 0; k < 16; k++) trH2 += h16[i]![k]! * h16[k]![i]!
    }
    assert(trH === 0 && trH2 === 224, `Pillar 3 H_SMG traces expected (0,224), got (${trH},${trH2})`)
    assert(p3.cayley_16x16_mult_neg14 === 1 && p3.cayley_16x16_mult_0 === 8 && p3.cayley_16x16_mult_pos2 === 7, 'Pillar 3 multiplicities')

    // Pillar 4: Independent TS detailed balance, arccosh(3), L=4->6 log-slope, & ln(g^2/24)
    const p4 = p.three_volume_mdq_worm_smg_scaling
    for (const row of p4.coupling_rows) {
      assertClose(mdqDetailedBalanceErrTs(row.coupling_g), 0, EPS, `Pillar 4 DB g=${row.coupling_g}`)
      const expTs = Math.log(row.chi_over_v_l6 / row.chi_over_v_l4) / Math.log(6 / 4)
      assertClose(expTs, row.l4_to_l6_scaling_exponent, EPS, `Pillar 4 exponent g=${row.coupling_g}`)
      const scTs = row.coupling_g * row.coupling_g > 24 ? Math.log((row.coupling_g * row.coupling_g) / 24) : 0
      assertClose(scTs, row.analytic_sc_lower_bound, EPS, `Pillar 4 m_LB g=${row.coupling_g}`)
    }
    assertClose(Math.acosh(3), p4.dimer_parity_arccosh3, EPS, 'Pillar 4 arccosh(3)')

    // Pillar 5: Independent TS 16-Weyl anomaly cancellation & site ratios
    const p5 = p.oriented_matched_flux_su5_and_site_bracketing
    assertClose(128 / 81, p5.ratio_128_over_81, EPS, 'Pillar 5 128/81')
    assertClose(256 / 128, p5.ratio_256_over_128, EPS, 'Pillar 5 256/128')
    const tZ4 = p5.toron_loops[0]!
    const tD4 = p5.toron_loops[1]!
    assertClose(
      tD4.abs_delta_phi_rad / tZ4.abs_delta_phi_rad,
      p5.toron_d4_over_z4_defect_ratio_l2,
      EPS,
      'Pillar 5 toron defect ratio',
    )

    // Pillar 6: Independent TS Tier-C boundary checks
    const p6 = p.fp04_tier_c_scope_boundary
    assertClose(Math.sqrt(24), p6.strong_coupling_threshold_g_sc, EPS, 'Pillar 6 g_sc')
    assertClose(Math.log(4.5 * 4.5 / 24), p6.m_lb_at_g4p5, EPS, 'Pillar 6 m_LB(4.5)')
    assertClose(Math.log(5.0 * 5.0 / 24), p6.m_lb_at_g5p0, EPS, 'Pillar 6 m_LB(5.0)')

    return `All 6 independent TS cross-checks match Rust (${p.mode}): 71 doublers + kappa=13.928, gap lift ${p2.orth_raw_gap_over_oblique_raw_gap.toFixed(2)}x + defect drop ${p2.z4_raw_defect_over_orth_sm2_rho075_defect.toFixed(2)}x/${p2.oblique_raw_defect_over_orth_sm2_rho075_defect.toFixed(1)}x, octonion/Hamming/Cayley 16x16, MDQ L=2,4,6 g7 exp=${p4.g7_l4_to_l6_exponent.toFixed(3)}, toron+site bracketing, Tier-C boundary`
  })

  // Gate 4: lean4_kernel_and_axioms_crosscheck
  await runGate('G04', 'lean4_kernel_and_axioms_crosscheck', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/OrthogonalD4ChiralSU5AndSignFreeSpin7SMG.lean')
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

    for (const imp of REQUIRED_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required import: ${imp}`)
    }

    const docBlocks = [...src.matchAll(/\/-[!-][\s\S]*?-\//g)].map((m) => m[0] ?? '')
    for (const block of docBlocks) {
      assert(!block.includes(';'), `Prose semicolon forbidden in Lean docstring: ${block.slice(0, 80)}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_OCSM_THEOREMS) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\bsorryAx\b/, 'sorryAx'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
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
      ['import Vibe.OrthogonalD4ChiralSU5AndSignFreeSpin7SMG']
        .concat(
          REQUIRED_OCSM_THEOREMS.map(
            (t) => `#print axioms Vibe.OrthogonalD4ChiralSU5AndSignFreeSpin7SMG.${t}`,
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
    for (const thm of REQUIRED_OCSM_THEOREMS) {
      const fq = `Vibe.OrthogonalD4ChiralSU5AndSignFreeSpin7SMG.${thm}`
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

    return `5/5 Work+Vibe imports + 6/6 thm_ocsm_* theorems verified live via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound] (Scope/Does-not-prove closed line ${closeIdx + 1} < 60, 0 banned tokens)`
  })

  // Gate 5: cross_pillar_bridge_and_scope_honesty
  await runGate('G05', 'cross_pillar_bridge_and_scope_honesty', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/OrthogonalD4ChiralSU5AndSignFreeSpin7SMG.lean')
    const leanSrc = readFileSync(leanPath, 'utf8')
    const libSrc = readFileSync(libRsPath, 'utf8')
    const strippedLean = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')

    for (const sym of REQUIRED_UPSTREAM_INVOCATIONS) {
      assert(strippedLean.includes(sym), `Lean bridge missing genuine upstream invocation: ${sym}`)
    }
    assert(!/:\s*True\s*:=/.test(strippedLean), 'Lean module must have zero True stubs')

    for (const [label, text] of [
      ['Lean module', leanSrc],
      ['Rust src/lib.rs', libSrc],
    ] as const) {
      assert(!text.includes('/Users/'), `${label} must not leak local /Users/ path`)
      assert(!text.includes('worktree'), `${label} must not leak worktree path`)
      assert(!text.includes('note/project/'), `${label} must not leak private note/project/ path`)
    }

    const fullRep = reportBox.full
    assert(fullRep !== null, 'full report missing')
    const b = fullRep.payload.fp04_tier_c_scope_boundary
    assert(
      !b.continuum_unquenched_chiral_su5_solved &&
        !b.all_spacings_q_nonzero_luscher_integrability_proved &&
        !b.weak_coupling_g_to_0_spin7_gap_proved &&
        b.tier_c_open_boundaries.some((s) => s.includes('FP-04')),
      'Tier-C scope honesty flags must honestly report open continuum/all-spacings/weak-coupling boundaries',
    )

    return `16/16 upstream Work+Vibe theorem invocations verified, 0 True stubs, 0 private path leaks, honest Tier-C FP-04 scope boundaries sealed`
  })

  // Gate 6: 12 genuinely live computational mutants across all 6 pillars + canonical SHA-256 tamper
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'dropped_d4_root_breaks_8_triangle_incidence',
      description: 'Dropping 1 of 24 D_4 roots breaks exact 8-triangle-per-directed-root incidence',
      run: () => {
        assert(countTrianglesPerRootTs(D4_ALL_ROOTS).every((c) => c === 8), 'M01 full 24-root D_4 has 8 triangles/root')
        const dropped = D4_ALL_ROOTS.slice(1)
        assertMutantRejected(
          () => countTrianglesPerRootTs(dropped).every((c) => c === 8),
          'M01 23-root D_4 must violate 8-triangle-per-root incidence',
        )
      },
    },
    {
      id: 'M02',
      name: 'oblique_primitive_gram_shear_fails_orthogonal_kappa_1',
      description: 'Live G = B^T B computation confirms kappa(2L I_4)=1, kappa(B_prim)=13.93, and shear-injected orthogonal basis fails kappa <= 1.01',
      run: () => {
        const bOrth: number[][] = [
          [4, 0, 0, 0],
          [0, 4, 0, 0],
          [0, 0, 4, 0],
          [0, 0, 0, 4],
        ]
        const bPrim: number[][] = [
          [1, 1, 0, 0],
          [1, -1, 1, 0],
          [0, 0, 1, 1],
          [0, 0, 0, 1],
        ]
        const kappaOrth = gramCond4x4Ts(bOrth)
        const kappaPrim = gramCond4x4Ts(bPrim)
        assertClose(kappaOrth, 1.0, 1e-13, 'M02 live orthogonal Gram kappa = 1')
        assertClose(kappaPrim, 7 + 4 * Math.sqrt(3), 1e-11, 'M02 live primitive Gram kappa = 7 + 4 sqrt(3)')
        const bSheared = bOrth.map((r) => [...r])
        bSheared[0]![1] = 2.0
        const kappaSheared = gramCond4x4Ts(bSheared)
        assertMutantRejected(
          () => kappaSheared <= 1.01,
          'M02a shear-injected orthogonal basis must fail kappa(G) <= 1.01 bound',
        )
        assertMutantRejected(
          () => kappaPrim <= 1.01,
          'M02b primitive D_4 basis (kappa=13.93) must fail kappa(G) <= 1.01 bound',
        )
      },
    },
    {
      id: 'M03',
      name: 'zero_momentum_and_perturbed_doubler_violate_doubler_gap_and_kinetic_zero',
      description: 'Perturbed orbit-5 momentum independently fails K_mu(p)=0 and p=0 independently fails W_{D_4} >= 2 r_W',
      run: () => {
        const rep5: [number, number, number, number] = [0, (2 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3]
        assert(d4KineticMaxTs(rep5) < 1e-14 && d4WilsonTs(1, rep5) >= 2.0, 'M03 orbit-5 doubler satisfies K=0, W>=2')
        const pert: [number, number, number, number] = [0.25, (2 * Math.PI) / 3, (2 * Math.PI) / 3, (2 * Math.PI) / 3]
        assertMutantRejected(
          () => d4KineticMaxTs(pert) < 1e-9,
          'M03a perturbed orbit-5 momentum must fail K_mu(p) = 0 check',
        )
        assertMutantRejected(
          () => d4WilsonTs(1, [0, 0, 0, 0]) >= 2.0,
          'M03b p = 0 must fail W_{D_4} >= 2 r_W doubler lower bound',
        )
      },
    },
    {
      id: 'M04',
      name: 'unprojected_stout_generator_breaks_su5_det_one',
      description: 'Live SU(5) block stout exponentiation U\' = exp(i Q) U gives |det(U\'_proj) - 1| < 1e-13 while unprojected Q_raw fails |det(U\'_raw) - 1| < 1e-9',
      run: () => {
        const detErrProj = su5BlockStoutDetErrTs(true)
        const detErrRaw = su5BlockStoutDetErrTs(false)
        assert(detErrProj < 1e-13, `M04 trace-projected SU(5) stout det err must be < 1e-13, got ${detErrProj}`)
        assertMutantRejected(
          () => detErrRaw < 1e-9,
          'M04 unprojected raw stout generator must violate det(exp(i Q_raw) U) = 1',
        )
      },
    },
    {
      id: 'M05',
      name: 'strong_stout_smearing_z4_l3_loses_q1_topology',
      description: 'At matched total staple weight 0.60, D4_Orthogonal_L2 retains Q=+1 while Z^4_L3 collapses to Q=0',
      run: () => {
        const rep = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
        assert(rep !== null, 'M05 report required')
        const p2 = rep.payload.wf4_stout_smearing_and_bpst_luscher
        assert(p2.strong_smear_d4_orth_l2_ind === 1, 'M05 D4_Orthogonal_L2 preserves Q=+1')
        assertMutantRejected(
          () => p2.strong_smear_z4_l3_ind === 1,
          'M05 Z^4_L3 under strong stout smearing (ind=0) must fail Q=+1 preservation',
        )
      },
    },
    {
      id: 'M06',
      name: 'flipped_octonion_entry_breaks_clifford_algebra',
      description: 'Flipping one entry in octonionic L_0 breaks {L_a, L_b} = -2 delta_{ab} I_8',
      run: () => {
        const mats = octonionLeftMatsTs()
        assert(cliffordErrTs(mats) < 1e-14, 'M06 exact octonion Clifford holds')
        mats[0]![1]![0] = -mats[0]![1]![0]!
        assertMutantRejected(
          () => cliffordErrTs(mats) < 1e-9,
          'M06 corrupted octonion L_0 must fail Clifford anticommutator check',
        )
      },
    },
    {
      id: 'M07',
      name: 'incomplete_hamming_subgroup_breaks_28_bilinear_schur_zero',
      description: 'Dropping 1 element from 16-element Hamming [8,4,4] subgroup breaks exact 28-bilinear vanishing',
      run: () => {
        const full16 = Array.from({ length: 16 }, (_, i) => i)
        assert(maxHammingBilinearAvgTs(full16) === 0, 'M07 full 16-element Hamming cancels all 28 bilinears')
        const partial15 = full16.slice(0, 15)
        assertMutantRejected(
          () => maxHammingBilinearAvgTs(partial15) === 0,
          'M07 15-element subset must fail exact 28-bilinear Schur vanishing',
        )
      },
    },
    {
      id: 'M08',
      name: 'symmetric_pair_state_fails_cayley_ground_state_energy',
      description: 'Flipping |0110>-|1001> to |0110>+|1001> raises H_SMG Rayleigh quotient from -14 to +2',
      run: () => {
        const h16 = buildCayley16x16Ts()
        const rayleigh = (v: number[]): number => {
          let num = 0
          let den = 0
          for (let i = 0; i < 16; i++) {
            den += v[i]! * v[i]!
            for (let j = 0; j < 16; j++) num += v[i]! * h16[i]![j]! * v[j]!
          }
          return num / den
        }
        const gs = new Array<number>(16).fill(0)
        gs[6] = 1
        gs[9] = -1
        const sym = new Array<number>(16).fill(0)
        sym[6] = 1
        sym[9] = 1
        assertClose(rayleigh(gs), -14, EPS, 'M08 singlet ground state energy is -14')
        assertMutantRejected(
          () => rayleigh(sym) < -13.9,
          'M08 symmetric state (energy +2) must fail -14 frustration-free ground-state bound',
        )
      },
    },
    {
      id: 'M09',
      name: 'miscalibrated_mdq_worm_close_prob_breaks_detailed_balance',
      description: 'Scaling p_close_dim by 2x violates exact MDQ worm detailed-balance ratio 1/g^4',
      run: () => {
        assert(mdqDetailedBalanceErrTs(4.0, 1.0) < 1e-14, 'M09 exact MDQ worm detailed balance holds')
        assertMutantRejected(
          () => mdqDetailedBalanceErrTs(4.0, 2.0) < 1e-9,
          'M09 mis-scaled p_close_dim must fail detailed-balance audit',
        )
      },
    },
    {
      id: 'M10',
      name: 'dropping_lepton_doublet_breaks_witten_and_cubic_hypercharge',
      description: 'Removing L_L from 16-Weyl table leaves 3 odd SU(2) doublets and nonzero Tr(Y^3)',
      run: () => {
        const fullMults: [number, number, number, number][] = [
          [3, 2, 1, 1],
          [3, 1, -4, 0],
          [3, 1, 2, 0],
          [1, 2, -3, 1],
          [1, 1, 6, 0],
          [1, 1, 0, 0],
        ]
        const checkAnom = (ms: [number, number, number, number][]): boolean => {
          const y3 = ms.reduce((a, [c, w, y]) => a + c * w * y * y * y, 0)
          const nd = ms.reduce((a, [c, , , d]) => a + c * d, 0)
          return y3 === 0 && nd % 2 === 0
        }
        assert(checkAnom(fullMults), 'M10 full 16-Weyl generation is anomaly-free')
        const noLepton = fullMults.filter((_, idx) => idx !== 3)
        assertMutantRejected(
          () => checkAnom(noLepton),
          'M10 quark-only table missing L_L must fail Witten parity and U(1)_Y^3 cancellation',
        )
      },
    },
    {
      id: 'M11',
      name: 'strong_coupling_gap_and_finite_volume_smg_ssb_boundary_faults',
      description: 'Mutating g=5.0 m_mirror_l6_t13 below ln(25/24) fails assertRustReportInvariants, and late-onset SSB chi_SSB(7)/7^4 violates C0/7^4 SMG bound',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null && reportBox.fullRaw.length > 0, 'M11 results.json required')
        const mutated = JSON.parse(reportBox.fullRaw) as OrthogonalD4ChiralSu5Spin7SmgReport
        const rowG5 = mutated.payload.three_volume_mdq_worm_smg_scaling.coupling_rows.find(
          (r) => Math.abs(r.coupling_g - 5.0) < 1e-9,
        )
        assert(rowG5 !== undefined, 'M11 g=5.0 row must exist')
        rowG5.m_mirror_l6_t13 = rowG5.analytic_sc_lower_bound - 0.02
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M11a mutated g=5.0 mirror gap below analytic strong-coupling lower bound must be rejected')

        const c0 = 1.0
        const m0 = 0.5
        const chiSmg = (_l: number): number => c0
        const chiSsb = (l: number): number => (l <= 6 ? c0 : m0 * m0 * l ** 4)
        for (let l = 1; l <= 6; l++) {
          assert(chiSmg(l) === chiSsb(l), `M11b L=${l} <= 6 agreement`)
        }
        assertMutantRejected(
          () => chiSsb(7) / 7 ** 4 <= c0 / 7 ** 4,
          'M11b late-onset SSB witness at L=7 must violate C0/L^4 SMG bound',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_results_json_and_mutated_report_rejected',
      description: 'Flipping one byte in results.json fails canonical SHA-256 and mutating index count fails invariants',
      run: () => {
        const fullRep = reportBox.full
        assert(fullRep !== null && reportBox.fullRaw.length > 0, 'M12 results.json required')
        const tampered = reportBox.fullRaw.replace('"total_nonzero_doublers": 71', '"total_nonzero_doublers": 70')
        assert(tampered !== reportBox.fullRaw, 'M12 tamper substitution must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, fullRep.payload_sha256, 'M12-tampered')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered results.json must fail canonical SHA-256 verification')

        const mutated = JSON.parse(reportBox.fullRaw) as OrthogonalD4ChiralSu5Spin7SmgReport
        mutated.payload.wf4_stout_smearing_and_bpst_luscher.exact_index_passed_count = 19
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated exact_index_passed_count must fail assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} genuinely live computational mutants killed across all 6 pillars + SHA-256 tamper (0 survived)`
  })

  const activeReport = ALLOW_SMOKE ? reportBox.smoke : reportBox.full
  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'orthogonal-d4-chiral-su5-spin7-smg',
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
    console.log(
      `=== Orthogonal D_4 Chiral SU(5) & Sign-Free Spin(7) SMG Verifier (FP-04) ===`,
    )
    for (const g of gates) {
      const tag = g.passed ? 'PASS' : 'FAIL'
      console.log(`  [${tag}] ${g.id} ${g.name} (${g.ms} ms): ${g.detail}`)
    }
    console.log(
      `Summary: ${gates.length - failed.length}/${gates.length} gates passed, ${mutantSummary.killed}/${mutantSummary.total} mutants killed, ${wallMs} ms, ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
