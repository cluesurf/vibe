#!/usr/bin/env tsx
// Fail-closed cross-verifier for Warped Thick-Slice Lorentz Closure
// (Vibe.WarpedThickSliceLorentzClosure, VR-02 / B-41).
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
const ALPHA_EM = 1 / 137.035999
const ASTRO_BOUND = 1e-15
const M_PLANCK_GEV = 1.22e19

const REQUIRED_IMPORTS: readonly string[] = [
  'Work.WarpedHorosphereAndOSLorentzRestoration',
  'Work.D4ThickSliceOSPositivityAndRadiativeHurwitzLorentz',
  'Vibe.Chirality',
  'Vibe.CuspGrowth',
  'Vibe.CoxeterTransport',
]

const REQUIRED_THEOREMS: readonly string[] = [
  'thm_wtlc_wf4_all_loop_sym2_sym4_annihilation_on_vibe_dock',
  'thm_wtlc_single_hop_dw_obstruction_vs_second_order_kfg_24plane_os_positivity',
  'thm_wtlc_hurwitz_irrational_clock_and_six_prime_lps_hecke_crab_clearance',
  'thm_wtlc_warped_3434_horosphere_spin2_bulk_crab_clearance',
  'thm_wtlc_dual_route_lorentz_closure_and_negative_controls',
  'thm_wtlc_tier_c_interacting_clover_and_continuum_scope_boundary',
]

const ALLOWED_LEAN_AXIOMS: ReadonlySet<string> = new Set([
  'propext',
  'Classical.choice',
  'Quot.sound',
])

const D4_POS_ROOTS: readonly [number, number, number, number][] = [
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

const D4_ALL_ROOTS: readonly [number, number, number, number][] = [
  ...D4_POS_ROOTS,
  ...D4_POS_ROOTS.map(([a, b, c, d]): [number, number, number, number] => [-a, -b, -c, -d]),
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

interface Wf4Sym2Sym4Audit {
  wf4_order: number
  b4_order: number
  wd4_order: number
  oh_order: number
  wf4_sym2_0_dim: number
  wf4_sym4_0_dim: number
  b4_sym2_0_dim: number
  b4_sym4_0_dim: number
  oh_sym2_0_dim: number
  oh_sym4_0_dim: number
  wf4_reynolds_efol_frob: number
  wd4_reynolds_efol_frob: number
  oh_reynolds_efol_frob: number
  wf4_quartic_h4_max_residual: number
  b4_quartic_h4_max_residual: number
  dim8_aniso_e0: number
  dim8_aniso_e0_plus_e1: number
  dim8_suppression_at_100tev: number
  passed: boolean
}

interface DwObstructionRow {
  r_wilson: number
  bare_mass_m0: number
  schur_zero_min_eig: number
  cauchy_h22_alpha_star: number
  numeric_thick_hankel_min_eig_alpha_star: number
  violates_rp: boolean
}

interface KfgPositivityRow {
  bare_mass_m0: number
  min_x_plus_bz: number
  max_x_minus_bz: number
  max_z_plus_sq: number
  max_z_minus_sq: number
  min_e_minus_heavy: number
  min_long_root_hankel_eig: number
  min_short_root_thick_hankel_eig: number
  doubler_gap: number
  passes_24_plane_os: boolean
}

interface KfgVsDw24PlaneAudit {
  long_root_normals: number
  short_root_normals: number
  triangles_at_origin: number
  thick_slice_link_violations: number
  thick_slice_triangle_violations: number
  short_root_histogram_6_12_6: boolean
  theta1_theta0_equals_t2a_all_12: boolean
  dw_obstruction_rows: DwObstructionRow[]
  all_dw_violate_rp: boolean
  kfg_positivity_rows: KfgPositivityRow[]
  all_kfg_pass_24_plane_os: boolean
  global_min_e_minus_heavy: number
  passed: boolean
}

interface LpsHeckeDepthRow {
  depth_d: number
  exact_15_inv_pow: number
  max_sym2_basis_residual: number
  dc_psi_physical: number
  dc_gamma_physical: number
  clears_crab_bound: boolean
}

interface HurwitzLpsHeckeAudit {
  bz_grid_n: number
  xi_anisotropic: number
  fixed_clock_dc_psi_per_alpha: number
  fixed_clock_dc_gamma_per_alpha: number
  fixed_clock_net_splitting_per_alpha: number
  arctan2_aperiodic_min_dist_t256: number
  arctan2_cesaro_norm_sq_t256: number
  vi_vj_vk_orthogonality_max_err: number
  single_prime_efol_stall_t4096: number
  lps_hecke_eigenvalue_exact: number
  lps_hecke_eigenvalue_max_err: number
  lps_depth_rows: LpsHeckeDepthRow[]
  lps_qed_clear_depth: number
  lps_qed_residual_at_d11: number
  lps_uncoupled_residual_at_d13: number
  passed: boolean
}

interface WarpedDepthRow {
  depth_d: number
  cusp_shell_ratio_ge_18: boolean
  z_ir_warp_factor: number
  bvp_ratio_gamma_15_17: number
  bvp_ratio_gamma_1: number
  clears_crab_at_15_17: boolean
}

interface Spin2GammaRow {
  gamma_lv: number
  continuum_mass_sq: number
  discrete_mass_sq: number
  bvp_ratio_d23: number
  analytic_bound_d23: number
  min_dirichlet_eig_d23: number
  clears_crab_d23: boolean
}

interface Warped3434Spin2BulkAudit {
  horosphere_lambda: number
  horosphere_dy: number
  cusp_shell_0_to_4: number[]
  all_cusp_ratios_ge_18_through_d25: boolean
  continuum_bf_bound: number
  discrete_bf_bound: number
  discrete_bf_min_dirichlet_eig_d23: number
  critical_mass_sq_15_17_continuum: number
  critical_mass_sq_15_17_discrete: number
  flat_qed_log_wall: number
  flat_qcd_log_wall: number
  depth_rows_1_to_25: WarpedDepthRow[]
  spin2_gamma_rows_d23: Spin2GammaRow[]
  first_crab_clear_depth_at_15_17: number
  bvp_ratio_d23_at_15_17: number
  passed: boolean
}

interface NegativeControlsAudit {
  fixed_clock_oh_efol_frob: number
  fixed_clock_qed_net_splitting_per_alpha: number
  single_prime_hurwitz_stall_frob: number
  dw_rw1_schur_min_eig: number
  dw_rw05_cauchy_h22: number
  banks_zaks_su3_nf16_gamma: number
  banks_zaks_su3_nf14_gamma: number
  uv_localized_c075_floor_d23: number
  all_negative_controls_verified: boolean
}

interface WarpedThickSlicePayload {
  crate_name: string
  mode: string
  wf4_sym2_sym4_projection: Wf4Sym2Sym4Audit
  kfg_vs_dw_24plane_rp: KfgVsDw24PlaneAudit
  hurwitz_clock_and_lps_hecke: HurwitzLpsHeckeAudit
  warped_3434_spin2_bulk: Warped3434Spin2BulkAudit
  negative_controls: NegativeControlsAudit
  tier_c_scope_boundaries: string[]
  all_checks_passed: boolean
}

interface WarpedThickSliceReport {
  payload_sha256: string
  payload: WarpedThickSlicePayload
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

type Mat4 = [
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
  [number, number, number, number],
]

function mat4ConjTs(r: Mat4, t: Mat4): Mat4 {
  const tmp: Mat4 = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += r[i]![k]! * t[k]![j]!
      tmp[i]![j] = s
    }
  }
  const out: Mat4 = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0
      for (let k = 0; k < 4; k++) s += tmp[i]![k]! * r[j]![k]!
      out[i]![j] = s
    }
  }
  return out
}

function mat4FrobTs(m: Mat4): number {
  let s = 0
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) s += m[i]![j]! * m[i]![j]!
  }
  return Math.sqrt(s)
}

function quatLeftMatTs(a: number, b: number, c: number, d: number): Mat4 {
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

function wf4Degree6AnisoTs(k: readonly [number, number, number, number]): number {
  let s6 = 0
  for (const r of D4_ALL_ROOTS) {
    const dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]
    s6 += dot ** 6
  }
  const k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3]
  return s6 - 15 * k2 ** 3
}

function dwCauchyH22Ts(rW: number, m0: number): number {
  const a = m0 + 13 * rW
  const disc = Math.sqrt(a * a + 1 - rW * rW)
  const wPlus = (a + disc) / (rW + 1)
  const wMinus = (a - disc) / (rW + 1)
  return (2 / ((rW + 1) * (wMinus - wPlus))) * wMinus * wMinus
}

function kfgHeavyGhostMinEnergyTs(m0: number, gridN: number): number {
  let maxZm2 = -Infinity
  for (let i = 0; i <= gridN; i++) {
    const a1 = (0.5 * Math.PI * i) / gridN
    for (let j = i; j <= gridN; j++) {
      const a2 = (0.5 * Math.PI * j) / gridN
      for (let k = j; k <= gridN; k++) {
        const a3 = (0.5 * Math.PI * k) / gridN
        const cAl = 8 * Math.cos(a1) * Math.cos(a2) * Math.cos(a3)
        const wPerp = 2 * (Math.sin(a1) ** 2 + Math.sin(a2) ** 2 + Math.sin(a3) ** 2)
        const disc = Math.sqrt(cAl * cAl + 8 * (m0 * m0 + 10 + wPerp))
        const xM = (-cAl - disc) / 4
        const zM = xM + Math.sqrt(xM * xM - 1)
        maxZm2 = Math.max(maxZm2, zM * zM)
      }
    }
  }
  return -Math.log(maxZm2) / Math.SQRT2
}

function lpsHeckeT5ApplyTs(t: Mat4): Mat4 {
  const th = Math.atan(2)
  const c = Math.cos(th)
  const s = Math.sin(th)
  const s5: Mat4[] = [
    quatLeftMatTs(c, s, 0, 0),
    quatLeftMatTs(c, -s, 0, 0),
    quatLeftMatTs(c, 0, s, 0),
    quatLeftMatTs(c, 0, -s, 0),
    quatLeftMatTs(c, 0, 0, s),
    quatLeftMatTs(c, 0, 0, -s),
  ]
  const out: Mat4 = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (const g of s5) {
    const conj = mat4ConjTs(g, t)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) out[i]![j]! += conj[i]![j]! / 6
    }
  }
  return out
}

function discreteSpin2MassSqTs(gamma: number, dy: number): number {
  return (2 * Math.cosh((2 + gamma) * dy) - 2 * Math.cosh(2 * dy)) / (dy * dy)
}

function solveDiscreteSpin2ThomasBvpTs(depthD: number, dy: number, m2Disc: number): {
  ratio: number
  minDirEig: number
} {
  const lam = Math.exp(dy)
  const lam2 = lam * lam
  const invLam2 = 1 / lam2
  const dy2 = dy * dy
  const diag = lam2 + invLam2 + dy2 * m2Disc
  const diagEnd = lam2 + dy2 * m2Disc

  const cPrime = new Array<number>(depthD).fill(0)
  const dPrime = new Array<number>(depthD).fill(0)
  cPrime[0] = -1 / diag
  dPrime[0] = 1 / diag
  for (let i = 1; i < depthD; i++) {
    const bi = i + 1 === depthD ? diagEnd : diag
    const denom = bi + cPrime[i - 1]!
    cPrime[i] = i + 1 === depthD ? 0 : -1 / denom
    dPrime[i] = dPrime[i - 1]! / denom
  }
  const chi = new Array<number>(depthD).fill(0)
  chi[depthD - 1] = dPrime[depthD - 1]!
  for (let i = depthD - 2; i >= 0; i--) {
    chi[i] = dPrime[i]! - cPrime[i]! * chi[i + 1]!
  }
  const ratio = Math.exp(Math.log(chi[depthD - 1]!) + 2 * depthD * dy)
  const minDirEig = (lam2 + invLam2 - 2 * Math.cos(Math.PI / depthD)) / dy2 + m2Disc
  return { ratio, minDirEig }
}

function banksZaksGammaLvTs(nc: number, nf: number): number {
  const b0 = (11 * nc - 2 * nf) / 3
  const b1 = (34 / 3) * nc * nc - ((10 / 3) * nc + (nc * nc - 1) / nc) * nf
  const aStar = -b0 / b1
  return aStar * ((8 * (nc * nc - 1)) / (3 * nc) + (4 * nf) / 3)
}

function assertReportInvariants(report: WarpedThickSliceReport, expectedMode: 'smoke' | 'full'): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.crate_name === 'warped-thick-slice-lorentz-closure-rust',
    `${expectedMode}: unexpected crate_name=${p.crate_name}`,
  )
  assert(p.mode === expectedMode, `${expectedMode}: expected mode=${expectedMode}, got ${p.mode}`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const a1 = p.wf4_sym2_sym4_projection
  assert(
    a1.passed &&
      a1.wf4_order === 1152 &&
      a1.b4_order === 384 &&
      a1.wd4_order === 192 &&
      a1.oh_order === 48 &&
      a1.wf4_sym2_0_dim === 0 &&
      a1.wf4_sym4_0_dim === 0 &&
      a1.b4_sym4_0_dim === 1 &&
      a1.oh_sym2_0_dim === 1 &&
      a1.wf4_reynolds_efol_frob < 1e-14 &&
      a1.wf4_quartic_h4_max_residual < 1e-14 &&
      a1.b4_quartic_h4_max_residual > 0.2 &&
      a1.dim8_suppression_at_100tev < 1e-56,
    `${expectedMode}: W(F_4) Sym^2_0/Sym^4_0 invariants failed`,
  )

  const a2 = p.kfg_vs_dw_24plane_rp
  assert(
    a2.passed &&
      a2.long_root_normals === 12 &&
      a2.short_root_normals === 12 &&
      a2.triangles_at_origin === 96 &&
      a2.thick_slice_link_violations === 0 &&
      a2.thick_slice_triangle_violations === 0 &&
      a2.short_root_histogram_6_12_6 &&
      a2.theta1_theta0_equals_t2a_all_12 &&
      a2.all_dw_violate_rp &&
      a2.all_kfg_pass_24_plane_os &&
      a2.global_min_e_minus_heavy > 2.184 &&
      a2.kfg_positivity_rows[1]!.min_e_minus_heavy > 2.185,
    `${expectedMode}: K_FG vs D_W 24-plane RP invariants failed`,
  )

  const a3 = p.hurwitz_clock_and_lps_hecke
  assert(
    a3.passed &&
      a3.fixed_clock_net_splitting_per_alpha > 1e-3 &&
      a3.arctan2_aperiodic_min_dist_t256 > 1e-4 &&
      a3.vi_vj_vk_orthogonality_max_err < 1e-14 &&
      Math.abs(a3.single_prime_efol_stall_t4096 - 0.5) < 1e-3 &&
      a3.lps_hecke_eigenvalue_max_err < 1e-14 &&
      a3.lps_depth_rows.length === 13 &&
      a3.lps_qed_clear_depth <= 11 &&
      a3.lps_qed_residual_at_d11 < 1e-16 &&
      a3.lps_uncoupled_residual_at_d13 < ASTRO_BOUND,
    `${expectedMode}: Hurwitz clock & LPS Hecke invariants failed`,
  )

  const a4 = p.warped_3434_spin2_bulk
  assert(
    a4.passed &&
      a4.all_cusp_ratios_ge_18_through_d25 &&
      a4.discrete_bf_min_dirichlet_eig_d23 > 0 &&
      a4.depth_rows_1_to_25.length === 25 &&
      a4.first_crab_clear_depth_at_15_17 === 23 &&
      a4.bvp_ratio_d23_at_15_17 < ASTRO_BOUND &&
      a4.flat_qed_log_wall > 0.25 &&
      a4.flat_qcd_log_wall > 0.025,
    `${expectedMode}: Warped {3,4,3,4} spin-2 bulk invariants failed`,
  )

  const neg = p.negative_controls
  assert(
    neg.all_negative_controls_verified &&
      neg.fixed_clock_oh_efol_frob > 0.8 &&
      neg.fixed_clock_qed_net_splitting_per_alpha > 1e-3 &&
      Math.abs(neg.single_prime_hurwitz_stall_frob - 0.5) < 1e-3 &&
      neg.dw_rw1_schur_min_eig < -0.4 &&
      neg.dw_rw05_cauchy_h22 < -1e-4 &&
      neg.banks_zaks_su3_nf16_gamma < 15 / 17 &&
      neg.banks_zaks_su3_nf14_gamma < 15 / 17 &&
      neg.uv_localized_c075_floor_d23 > 0.5,
    `${expectedMode}: Negative control invariants failed`,
  )
}

// =================================================================================================
// Main Fail-Closed Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const crateDir = resolve(ROOT, 'code/compute/physics/warped-thick-slice-lorentz-closure-rust')
  const cargoTomlPath = resolve(crateDir, 'Cargo.toml')
  const libRsPath = resolve(crateDir, 'src/lib.rs')
  const mainRsPath = resolve(crateDir, 'src/main.rs')
  const resultsJsonPath = resolve(crateDir, 'results.json')
  const binPath = resolve(ROOT, 'target/release/warped-thick-slice-lorentz-closure-rust')
  const leanPath = resolve(ROOT, 'code/proof/Vibe/WarpedThickSliceLorentzClosure.lean')

  const box: { raw: string; report: WarpedThickSliceReport | null; leanSrc: string } = {
    raw: '',
    report: null,
    leanSrc: '',
  }

  // Gate 1: Lean 4.35.0 module structure, imports, 6 theorems, 0 banned tokens, live #print axioms
  await runGate('G01', 'lean4_kernel_and_axioms_crosscheck', () => {
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    box.leanSrc = src
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close before line 60 (got ${closeIdx + 1})`)
    const first60 = lines.slice(0, 60).join('\n')
    assert(/Scope:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Scope:')
    assert(/Does not prove:\s+\S+/.test(first60), 'Top 60 lines missing non-empty Does not prove:')

    for (const imp of REQUIRED_IMPORTS) {
      assert(src.includes(`import ${imp}`), `Missing required import: ${imp}`)
    }

    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 6,
      `Expected exactly 6 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of REQUIRED_THEOREMS) {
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
      [/\bpartial\b/, 'partial'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }

    const axiomInput =
      ['import Vibe.WarpedThickSliceLorentzClosure']
        .concat(
          REQUIRED_THEOREMS.map(
            (t) => `#print axioms Vibe.WarpedThickSliceLorentzClosure.${t}`,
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
      { input: axiomInput, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    )
    assert(axRes.status === 0, `Lean #print axioms failed: ${axRes.stderr || axRes.stdout}`)
    const normalizedOut = axRes.stdout.replace(/\r?\n\s*/g, ' ')
    for (const thm of REQUIRED_THEOREMS) {
      const fq = `Vibe.WarpedThickSliceLorentzClosure.${thm}`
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

    return `5/5 Work+Vibe imports + 6/6 thm_wtlc_* theorems verified via Lean 4.35.0 #print axioms strictly in [propext, Classical.choice, Quot.sound]`
  })

  // Gate 2: Rust crate hygiene, Cargo.toml allowlist, results.json SHA-256 & live determinism
  await runGate('G02', 'rust_crate_hygiene_and_live_sha256', () => {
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
    assert(!/\bHashMap\b/.test(codeOnly), 'HashMap forbidden (use BTreeMap)')
    assert(!/\bHashSet\b/.test(codeOnly), 'HashSet forbidden (use BTreeSet)')

    const srcNewestMs = Math.max(
      statSync(libRsPath).mtimeMs,
      statSync(mainRsPath).mtimeMs,
      statSync(cargoTomlPath).mtimeMs,
    )
    if (!existsSync(binPath) || statSync(binPath).mtimeMs < srcNewestMs) {
      const buildRes = spawnSync(
        'cargo',
        [
          'build',
          '--manifest-path',
          resolve(ROOT, 'Cargo.toml'),
          '--release',
          '--locked',
          '-p',
          'warped-thick-slice-lorentz-closure-rust',
        ],
        { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(buildRes.status === 0, `cargo build --release --locked failed: ${buildRes.stderr}`)
    }

    assert(existsSync(resultsJsonPath), `Missing results artifact: ${resultsJsonPath}`)
    box.raw = readFileSync(resultsJsonPath, 'utf8')
    box.report = JSON.parse(box.raw) as WarpedThickSliceReport
    verifyPayloadSha256(box.raw, box.report.payload_sha256, 'results.json')
    assertReportInvariants(box.report, 'full')

    const liveMode = ALLOW_SMOKE ? 'smoke' : 'full'
    const liveRes = spawnSync(binPath, ['--mode', liveMode, '--json'], {
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    })
    assert(liveRes.status === 0, `Live Rust binary --mode ${liveMode} failed: ${liveRes.stderr}`)
    const liveReport = JSON.parse(liveRes.stdout) as WarpedThickSliceReport
    verifyPayloadSha256(liveRes.stdout, liveReport.payload_sha256, `live-${liveMode}`)
    assertReportInvariants(liveReport, liveMode)
    if (!ALLOW_SMOKE) {
      assert(
        liveReport.payload_sha256 === box.report.payload_sha256,
        `Live --mode full SHA-256 ${liveReport.payload_sha256} != results.json ${box.report.payload_sha256}`,
      )
    }

    return `Curated Cargo.toml, #![forbid(unsafe_code)] + #![deny(warnings)], 0 rand/HashMap/HashSet, live --mode ${liveMode} bit-exact SHA-256=${box.report.payload_sha256.slice(0, 16)}`
  })

  // Gate 3: Independent TypeScript algebraic & spectral recomputation
  await runGate('G03', 'independent_ts_algebraic_and_spectral_crosscheck', () => {
    const rep = box.report
    assert(rep !== null, 'Rust results.json missing')
    const p = rep.payload

    // 1. W(F_4) dim-8 anisotropy & suppression
    assertClose(wf4Degree6AnisoTs([1, 0, 0, 0]), p.wf4_sym2_sym4_projection.dim8_aniso_e0, EPS, 'dim8 e0')
    assertClose(wf4Degree6AnisoTs([1, 1, 0, 0]), p.wf4_sym2_sym4_projection.dim8_aniso_e0_plus_e1, EPS, 'dim8 e0+e1')
    assertClose((1e5 / M_PLANCK_GEV) ** 4, p.wf4_sym2_sym4_projection.dim8_suppression_at_100tev, 1e-65, 'dim8 100 TeV')

    // 2. D_W Cauchy residue & K_FG heavy ghost floor
    for (const row of p.kfg_vs_dw_24plane_rp.dw_obstruction_rows) {
      assertClose(dwCauchyH22Ts(row.r_wilson, row.bare_mass_m0), row.cauchy_h22_alpha_star, EPS, `D_W H22 rW=${row.r_wilson}`)
      if (Math.abs(row.r_wilson - 1.0) < 1e-9) {
        assertClose(-4 / (row.bare_mass_m0 + 9), row.schur_zero_min_eig, EPS, 'D_W rW=1 Schur')
      }
    }
    const tsHeavyMin = kfgHeavyGhostMinEnergyTs(0.1, 16)
    const tsHeavyMin015 = kfgHeavyGhostMinEnergyTs(0.15, 16)
    assertClose(tsHeavyMin, p.kfg_vs_dw_24plane_rp.global_min_e_minus_heavy, 1e-10, 'K_FG heavy ghost E_- min')
    assert(tsHeavyMin > 2.184 && tsHeavyMin015 > 2.185, `TS heavy ghost E_- (${tsHeavyMin}, ${tsHeavyMin015}) below floor`)

    // 3. 6-prime LPS Hecke T_5 live iteration d = 1..13
    const eFol: Mat4 = [
      [-0.75, 0, 0, 0],
      [0, 0.25, 0, 0],
      [0, 0, 0.25, 0],
      [0, 0, 0, 0.25],
    ]
    const eFolNorm = mat4FrobTs(eFol)
    let cur = eFol
    for (let d = 1; d <= 13; d++) {
      cur = lpsHeckeT5ApplyTs(cur)
      const ratio = mat4FrobTs(cur) / eFolNorm
      assertClose(ratio, (1 / 15) ** d, 1e-13 * (1 / 15) ** (d - 1) + 5e-18, `LPS T_5^${d}`)
      const rustRow = p.hurwitz_clock_and_lps_hecke.lps_depth_rows[d - 1]!
      assertClose(ratio, rustRow.max_sym2_basis_residual, 1e-13 * (1 / 15) ** d + 5e-18, `LPS Rust match d=${d}`)
    }
    const tsQedD11 =
      ALPHA_EM *
      Math.max(
        Math.abs(p.hurwitz_clock_and_lps_hecke.fixed_clock_dc_psi_per_alpha),
        Math.abs(p.hurwitz_clock_and_lps_hecke.fixed_clock_dc_gamma_per_alpha),
      ) *
      (1 / 15) ** 11
    assertClose(tsQedD11, p.hurwitz_clock_and_lps_hecke.lps_qed_residual_at_d11, 1e-20, 'LPS QED d=11')

    // 4. Discrete AdS_5 {3,4,3,4} spin-2 Thomas BVP at D = 23
    const lam = 3 + 2 * Math.SQRT2
    const dy = Math.log(lam)
    assertClose(lam, p.warped_3434_spin2_bulk.horosphere_lambda, EPS, 'horosphere lambda')
    assertClose(-32 / (dy * dy), p.warped_3434_spin2_bulk.discrete_bf_bound, EPS, 'discrete BF bound')
    const m2Disc15 = discreteSpin2MassSqTs(15 / 17, dy)
    assertClose(m2Disc15, p.warped_3434_spin2_bulk.critical_mass_sq_15_17_discrete, 1e-11, 'discrete m2 at 15/17')
    const bvpTs = solveDiscreteSpin2ThomasBvpTs(23, dy, m2Disc15)
    assertClose(bvpTs.ratio, p.warped_3434_spin2_bulk.bvp_ratio_d23_at_15_17, 1e-22, 'Thomas BVP D=23 15/17')
    assert(bvpTs.ratio < ASTRO_BOUND && bvpTs.minDirEig > 0, 'TS Thomas BVP D=23 must clear 10^-15 with positive Dirichlet eig')

    return `All 4 independent TS cross-checks match Rust within tolerance (E_-=${tsHeavyMin.toFixed(6)}, LPS d=11=${tsQedD11.toExponential(3)}, BVP D=23=${bvpTs.ratio.toExponential(3)})`
  })

  // Gate 4: Explicit Negative Controls Gate
  await runGate('G04', 'negative_controls_gate', () => {
    const rep = box.report
    assert(rep !== null, 'Rust results.json missing')
    const neg = rep.payload.negative_controls
    assertClose(neg.fixed_clock_oh_efol_frob, Math.sqrt(0.75), EPS, 'NC1 O_h E_fol norm')
    assert(neg.fixed_clock_qed_net_splitting_per_alpha > 1e-3, 'NC1 fixed-clock 12^4 QED splitting must be nonzero')
    assert(Math.abs(neg.single_prime_hurwitz_stall_frob - 0.5) < 1e-3, 'NC2 single-prime Hurwitz must stall at 0.5')
    assert(neg.dw_rw1_schur_min_eig < -0.4 && neg.dw_rw05_cauchy_h22 < -1e-4, 'NC3 single-hop D_W must violate RP')
    assertClose(banksZaksGammaLvTs(3, 16), neg.banks_zaks_su3_nf16_gamma, EPS, 'NC4 BZ SU(3) Nf=16')
    assertClose(banksZaksGammaLvTs(3, 14), neg.banks_zaks_su3_nf14_gamma, EPS, 'NC4 BZ SU(3) Nf=14')
    assert(neg.banks_zaks_su3_nf16_gamma < 15 / 17 && neg.banks_zaks_su3_nf14_gamma < 15 / 17, 'NC4 BZ ceiling < 15/17')
    assert(neg.uv_localized_c075_floor_d23 > 0.5, 'NC4 UV-localized c=0.75 must retain O(1) floor')
    return `All 4 negative controls verified (O_h=${neg.fixed_clock_oh_efol_frob.toFixed(4)}, QED12^4=${neg.fixed_clock_qed_net_splitting_per_alpha.toExponential(3)}, 1-prime=${neg.single_prime_hurwitz_stall_frob.toFixed(4)}, BZ_14=${neg.banks_zaks_su3_nf14_gamma.toFixed(4)}<15/17)`
  })

  // Gate 5: Tier-C Honesty Gate
  await runGate('G05', 'tier_c_honesty_gate', () => {
    const rep = box.report
    assert(rep !== null, 'Rust results.json missing')
    const bounds = rep.payload.tier_c_scope_boundaries
    assert(bounds.length >= 4, `Expected >= 4 Tier-C boundaries, got ${bounds.length}`)
    const joined = bounds.join(' | ').toLowerCase()
    assert(joined.includes('clover') && joined.includes('sigma . f'), 'Tier-C must explicitly disclose interacting sigma . F clover positivity')
    assert(joined.includes('wightman') || joined.includes('continuum'), 'Tier-C must explicitly disclose continuum 4D QFT / Wightman boundary')
    assert(joined.includes('gamma_lv >= 15/17') || joined.includes('rg convergence'), 'Tier-C must explicitly disclose 4D QFT RG convergence boundary')
    assert(
      box.leanSrc.includes('thm_wtlc_tier_c_interacting_clover_and_continuum_scope_boundary') &&
        box.leanSrc.includes('Does not prove:'),
      'Lean module must carry explicit Tier-C theorem and Does not prove block',
    )
    assert(!joined.includes('/users/') && !joined.includes('worktree'), 'Tier-C text must not leak local machine paths')
    return `Tier-C scope boundary verified in both Lean and Rust (${bounds.length} candid open boundaries)`
  })

  // Gate 6: 12 Live Computational Mutants via runMutantSuite
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'b4_384_fails_sym4_0_annihilation',
      description: 'Hypercubic B_4 retains a 1D Sym^4_0 invariant (quartic residual > 0.2) unlike W(F_4)',
      run: () => {
        const rep = box.report!
        assert(rep.payload.wf4_sym2_sym4_projection.wf4_sym4_0_dim === 0, 'M01 W(F_4) kills Sym^4_0')
        assertMutantRejected(
          () =>
            rep.payload.wf4_sym2_sym4_projection.b4_sym4_0_dim === 0 &&
            rep.payload.wf4_sym2_sym4_projection.b4_quartic_h4_max_residual < 1e-12,
          'M01 B_4 must NOT annihilate Sym^4_0',
        )
      },
    },
    {
      id: 'M02',
      name: 'oh_48_fixed_axis_fails_sym2_0_annihilation',
      description: 'Fixed-foliation O_h retains sqrt(3/4) on E_fol unlike W(F_4)',
      run: () => {
        const rep = box.report!
        assert(rep.payload.wf4_sym2_sym4_projection.wf4_reynolds_efol_frob < 1e-14, 'M02 W(F_4) kills E_fol')
        assertMutantRejected(
          () => rep.payload.wf4_sym2_sym4_projection.oh_reynolds_efol_frob < 0.05,
          'M02 O_h must NOT annihilate E_fol',
        )
      },
    },
    {
      id: 'M03',
      name: 'single_hop_dw_rw1_schur_violates_rp',
      description: 'Live 4x4 Hermitian Schur effective RP kernel gamma_0 (K_+ + L_+ M_intra(0)^{-1} L_+) at r_W = 1 violates positivity across m_0 > 0',
      run: () => {
        const evalSchurMinEigAtZero = (rW: number, m0: number): number => {
          // Dirac representation gamma_0 = diag(1, 1, -1, -1); at alpha = 0, K_spatial = 0 and
          // M_intra(0) = (m_0 + 9 r_W) I_4, K_+ = (r_W I + gamma_0)/2, L_+ = 4 r_W I + 2 gamma_0.
          const ms = m0 + 9 * rW
          const g0Diag = [1, 1, -1, -1]
          let minEig = Infinity
          for (const g0 of g0Diag) {
            const kPlus = 0.5 * (rW + g0)
            const lPlus = 4 * rW + 2 * g0
            const hermDiag = g0 * (kPlus + (lPlus * lPlus) / ms)
            minEig = Math.min(minEig, hermDiag)
          }
          return minEig
        }
        const rep = box.report!
        const liveM01 = evalSchurMinEigAtZero(1.0, 0.1)
        assertClose(liveM01, rep.payload.negative_controls.dw_rw1_schur_min_eig, EPS, 'M03 live Schur kernel match')
        const sweep = [0.05, 0.1, 0.5, 1.0, 2.0].map((m0) => evalSchurMinEigAtZero(1.0, m0))
        assertMutantRejected(() => sweep.some((ev) => ev >= 0), 'M03 live single-hop D_W r_W=1 Schur kernel must violate RP for all m_0 > 0')
      },
    },
    {
      id: 'M04',
      name: 'single_hop_dw_rw_ne1_cauchy_h22_violates_rp',
      description: 'Single-hop D_W for all r_W in {0, 0.25, 0.5, 0.75} yields Cauchy H_{2,2} < 0 at alpha_*',
      run: () => {
        const vals = [0.0, 0.25, 0.5, 0.75].map((rw) => dwCauchyH22Ts(rw, 0.1))
        assertMutantRejected(() => vals.every((v) => v >= 0), 'M04 single-hop D_W r_W != 1 must violate RP')
      },
    },
    {
      id: 'M05',
      name: 'kfg_heavy_ghost_wrong_mass_floor_rejected',
      description: 'Live BZ scan proves K_FG heavy ghost E_- > 2.184 at m0=0.10 and > 2.185 at m0=0.15 (no light ghost < 2.0)',
      run: () => {
        const eMin = kfgHeavyGhostMinEnergyTs(0.15, 12)
        assert(eMin > 2.185, 'M05 K_FG heavy ghost clears 2.185 at m0=0.15')
        assertMutantRejected(() => eMin < 2.0, 'M05 K_FG must NOT have a light ghost below 2.0')
      },
    },
    {
      id: 'M06',
      name: 'periodic_floquet_clock_opens_bragg_gap',
      description: 'Live rational periodic clock theta = 2 pi / 12 returns to 1 (minDist = 0) and 2x2 Floquet Hamiltonian opens Bragg gap 2|V_1| > 0 while arctan(2) stays strictly aperiodic',
      run: () => {
        const minReturnDist = (theta: number, steps: number): number => {
          let d = Infinity
          for (let t = 1; t <= steps; t++) {
            d = Math.min(d, Math.hypot(Math.cos(t * theta) - 1, Math.sin(t * theta)))
          }
          return d
        }
        const irrDist = minReturnDist(Math.atan(2), 128)
        assert(irrDist > 1e-4, 'M06 arctan(2) stays strictly aperiodic')
        const periodicDist = minReturnDist((2 * Math.PI) / 12, 128)
        // Live 2x2 Hermitian Floquet Bragg matrix H(dk) = [[dk, V1], [V1, -dk]] at zone edge dk = 0
        const floquetGap = (dk: number, v1: number): number => {
          const tr = 0
          const det = -(dk * dk + v1 * v1)
          const disc = Math.sqrt(tr * tr - 4 * det)
          const ePlus = 0.5 * (tr + disc)
          const eMinus = 0.5 * (tr - disc)
          return ePlus - eMinus
        }
        const liveGap = floquetGap(0.0, 0.05)
        assertMutantRejected(
          () => periodicDist > 1e-4 && liveGap < 1e-9,
          'M06 live periodic clock must return to 1 and open nonzero Floquet Bragg gap',
        )
      },
    },
    {
      id: 'M07',
      name: 'single_prime_hurwitz_stalls_at_half_frob',
      description: 'Live single-prime R_i(t arctan 2) averaging stalls at Frobenius norm 0.5 on E_fol',
      run: () => {
        const th = Math.atan(2)
        const eFol: Mat4 = [
          [-0.75, 0, 0, 0],
          [0, 0.25, 0, 0],
          [0, 0, 0.25, 0],
          [0, 0, 0, 0.25],
        ]
        const avg: Mat4 = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]
        const n = 1024
        for (let t = 0; t < n; t++) {
          const r = quatLeftMatTs(Math.cos(t * th), Math.sin(t * th), 0, 0)
          const c = mat4ConjTs(r, eFol)
          for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) avg[i]![j]! += c[i]![j]! / n
          }
        }
        const frob = mat4FrobTs(avg)
        assertMutantRejected(() => frob < 0.4, 'M07 single-prime Hurwitz averaging must stall near 0.5')
      },
    },
    {
      id: 'M08',
      name: 'lps_hecke_depth12_and_broken_4prime_subset_fail',
      description: 'Live 4x4 matrix iteration of lpsHeckeT5ApplyTs fails 10^-15 at d = 12 (clears at d = 13), and dropping a prime pair from S_5 breaks isotropic Sym^2_0 contraction',
      run: () => {
        const eFol: Mat4 = [
          [-0.75, 0, 0, 0],
          [0, 0.25, 0, 0],
          [0, 0, 0.25, 0],
          [0, 0, 0, 0.25],
        ]
        const eFolNorm = mat4FrobTs(eFol)
        let cur = eFol
        let res12 = 0
        let res13 = 0
        for (let d = 1; d <= 13; d++) {
          cur = lpsHeckeT5ApplyTs(cur)
          const r = mat4FrobTs(cur) / eFolNorm
          if (d === 12) res12 = r
          if (d === 13) res13 = r
        }
        assert(res13 < ASTRO_BOUND, 'M08 live d=13 matrix iteration clears 10^-15')
        // Also drop the k-axis prime pair from S_5 and act on basis V_k[0] = diag(1,-1,-1,1)
        const th = Math.atan(2)
        const c = Math.cos(th)
        const s = Math.sin(th)
        const broken4: Mat4[] = [
          quatLeftMatTs(c, s, 0, 0),
          quatLeftMatTs(c, -s, 0, 0),
          quatLeftMatTs(c, 0, s, 0),
          quatLeftMatTs(c, 0, -s, 0),
        ]
        const vk0: Mat4 = [
          [1, 0, 0, 0],
          [0, -1, 0, 0],
          [0, 0, -1, 0],
          [0, 0, 0, 1],
        ]
        const avg4: Mat4 = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]
        for (const g of broken4) {
          const conj = mat4ConjTs(g, vk0)
          for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) avg4[i]![j]! += conj[i]![j]! / 4
          }
        }
        const brokenRatio = mat4FrobTs(avg4) / mat4FrobTs(vk0)
        assertMutantRejected(
          () => res12 < ASTRO_BOUND || Math.abs(brokenRatio - 1 / 15) < 1e-6,
          'M08 live d=12 iteration must stay > 10^-15 and broken 4-prime operator must lose -1/15 isotropic contraction',
        )
      },
    },
    {
      id: 'M09',
      name: 'flat_4d_log_walls_fail_crab_bound',
      description: 'Flat 4D logarithmic QED and QCD RG walls remain > 13 orders above 10^-15',
      run: () => {
        const qedWall = (1 / 3) ** (5 / 4)
        const qcdWall = (1 / 30) ** (68 / 63)
        assertMutantRejected(
          () => qedWall < ASTRO_BOUND || qcdWall < ASTRO_BOUND,
          'M09 flat 4D log walls must NOT clear 10^-15',
        )
      },
    },
    {
      id: 'M10',
      name: 'warped_spin2_below_15_17_or_depth22_fails_crab',
      description: 'Live TS Thomas BVP fails 10^-15 at gamma=0.50 (D=23) and at D=22 (gamma=15/17)',
      run: () => {
        const dy = Math.log(3 + 2 * Math.SQRT2)
        const ok23 = solveDiscreteSpin2ThomasBvpTs(23, dy, discreteSpin2MassSqTs(15 / 17, dy)).ratio
        assert(ok23 < ASTRO_BOUND, 'M10 D=23 at 15/17 clears Crab')
        const failGamma = solveDiscreteSpin2ThomasBvpTs(23, dy, discreteSpin2MassSqTs(0.5, dy)).ratio
        const failD22 = solveDiscreteSpin2ThomasBvpTs(22, dy, discreteSpin2MassSqTs(15 / 17, dy)).ratio
        assertMutantRejected(
          () => failGamma < ASTRO_BOUND || failD22 < ASTRO_BOUND,
          'M10 gamma=0.50 or D=22 must NOT clear 10^-15',
        )
      },
    },
    {
      id: 'M11',
      name: 'banks_zaks_ceiling_and_uv_c075_floor_fail_restoration',
      description: 'Perturbative SU(3) Banks-Zaks Nf=14,16 fall below 15/17 and UV c=0.75 stays > 0.5',
      run: () => {
        const g16 = banksZaksGammaLvTs(3, 16)
        const g14 = banksZaksGammaLvTs(3, 14)
        const lam = 3 + 2 * Math.SQRT2
        const rUv = lam ** -0.5
        const uvFloor = (1 - rUv) / (1 - rUv ** 23)
        assertMutantRejected(
          () => g16 >= 15 / 17 || g14 >= 15 / 17 || uvFloor < 0.1,
          'M11 Banks-Zaks Nf=14,16 and UV c=0.75 must NOT pass restoration',
        )
      },
    },
    {
      id: 'M12',
      name: 'tampered_results_json_rejected',
      description: 'Flipping one byte in results.json fails canonical SHA-256 and mutated field fails invariants',
      run: () => {
        const rep = box.report!
        const tampered = box.raw.replace('"wf4_order": 1152', '"wf4_order": 1151')
        assert(tampered !== box.raw, 'M12 tamper must alter JSON')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, rep.payload_sha256, 'M12-tamper')
            return true
          } catch {
            return false
          }
        }, 'M12a tampered results.json must fail SHA-256')

        const mutated = JSON.parse(box.raw) as WarpedThickSliceReport
        mutated.payload.warped_3434_spin2_bulk.first_crab_clear_depth_at_15_17 = 22
        assertMutantRejected(() => {
          try {
            assertReportInvariants(mutated, 'full')
            return true
          } catch {
            return false
          }
        }, 'M12b mutated depth must fail assertReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', 'live_mutant_negative_controls', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === mutants.length, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'warped-thick-slice-lorentz-closure',
          mode: ALLOW_SMOKE ? 'smoke' : 'full',
          payload_sha256: box.report?.payload_sha256 ?? null,
          all_passed: failed.length === 0,
          passed_gates: gates.length - failed.length,
          total_gates: gates.length,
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
    for (const g of gates) {
      const tag = g.passed ? 'PASS' : 'FAIL'
      console.log(`[${tag}] ${g.id} ${g.name} (${g.ms} ms): ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed, ${mutantSummary.killed}/${mutantSummary.total} mutants killed, wall=${wallMs} ms, rss=${rssMb} MB`,
    )
  }

  if (failed.length > 0) process.exit(1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
