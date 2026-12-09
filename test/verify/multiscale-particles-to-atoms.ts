// =================================================================================================
// MULTISCALE PARTICLES TO ATOMS (FIVE COUPLED RUNGS + LIVE 5-ZOOM PLAYGROUND): FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd
// dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), supports full + --allow-smoke.
//
// Verifies:
//   - Live TS 5-rung engine `code/physics/multiscale-particles-to-atoms.ts`
//   - Zero-dep Rust crate `code/compute/physics/multiscale-particles-to-atoms-rust/` (< 1e-9 parity
//     across all 5 rungs + exact 64-bit FNV-1a parity on zero-snapshot H_2 lifting-Verlet)
//   - Standalone zero-CDN live 5-zoom browser playground
//     `view/multiscale-particles-to-atoms-playground.html` via Node `vm.Script` + strict mock DOM
//     (0 external URLs, 0 Math.random, 0 missing DOM IDs, live interactions, exact FNV-1a parity)
//   - Constructive Lean 4.35.0 hygiene of `code/proof/Vibe/MultiscaleParticlesToAtoms.lean` (5 thms)
//   - Private-path hygiene across all 9 owned files (`scanFiles`)
//   - 10/10 live perturbed-computation mutants KILLED (`runMutantSuite`, 0 JSON-tamper mutants)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import {
  runFullMultiscalePipeline,
  runRung0Microscopic,
  runRung1RgTelescope,
  runRung2HadronicNuclear,
  runRung3AtomsAndEmission,
  runRung4CaptureAndChemistry,
} from '../../code/physics/multiscale-particles-to-atoms'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const PRIVATE_PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: 'home-path', re: new RegExp('/(Users|home)/[A-Za-z0-9._-]+/') },
  { name: 'local-hostname', re: new RegExp('\\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\\.loc' + 'al\\b') },
  { name: 'private-notes', re: new RegExp('\\bnote/' + 'project/') },
  { name: 'parent-workspace', re: new RegExp('\\bbase/' + 'crew/|\\btask/' + 'term/') },
  { name: 'worktree-path', re: new RegExp('\\b[A-Za-z0-9_-]+\\.work' + 'tree/') },
]

function scanOwnedFilesForPrivateLeaks(root: string, relFiles: readonly string[]): string[] {
  const hits: string[] = []
  for (const rel of relFiles) {
    const full = resolve(root, rel)
    if (!existsSync(full)) continue
    const txt = readFileSync(full, 'utf8')
    const lines = txt.split('\n')
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? ''
      for (const p of PRIVATE_PATTERNS) {
        if (p.re.test(line)) {
          hits.push(`${rel}:${i + 1}:${p.name}`)
        }
      }
    }
  }
  return hits
}

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/MultiscaleParticlesToAtoms.lean')
const PLAYGROUND_PATH = resolve(REPO_ROOT, 'view/multiscale-particles-to-atoms-playground.html')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/multiscale-particles-to-atoms.md')
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/multiscale-particles-to-atoms-rust/results-smoke.json'
    : 'code/compute/physics/multiscale-particles-to-atoms-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const err = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && err <= tol,
    `${label}: |${a} - ${b}| = ${err.toExponential(3)} > ${tol.toExponential(3)}`,
  )
}

function assertRelClose(a: number, b: number, relTol: number, label: string): void {
  const scale = Math.max(Math.abs(a), Math.abs(b), 1e-12)
  const rel = Math.abs(a - b) / scale
  assert(
    Number.isFinite(a) && Number.isFinite(b) && rel <= relTol,
    `${label}: rel=${rel.toExponential(3)} > ${relTol.toExponential(3)} (${a} vs ${b})`,
  )
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) throw new Error(`Out of bounds ${label}: ${idx}`)
  return v
}

function recordGate(id: string, title: string, detail: string, t0: number): void {
  const ms = (performance.now() - t0).toFixed(1)
  console.log(`[PASS] ${id} (${ms} ms) | ${title}`)
  console.log(`       ${detail}`)
}

interface RustPayload {
  readonly mode: string
  readonly wall_ms: number
  readonly rung0: {
    readonly d4_root_count: number
    readonly d4_rank2_error: number
    readonly d4_rank4_tensor_error: number
    readonly d4_rotational_defect_o_a2: number
    readonly z4_rotational_defect_o_a2: number
    readonly d4_slice_3d_weight_sum: number
    readonly d4_slice_3d_rotational_defect: number
    readonly u_star_v1_vacuum_drift_64: number
    readonly u_star_pocket_unitarity_error: number
    readonly u_star_pocket_rewind_error: number
    readonly u_star_excited_displacement: number
    readonly u_star_gauge_covariance_diffs: number
    readonly u_star_identical_pair_unit_norm: boolean
    readonly horosphere_lateral_ports: number
    readonly horosphere_bulk_ports: number
    readonly lambda_bulk_floor: number
    readonly horosphere_scale_factor: number
    readonly spinor_2t_order: number
    readonly spinor_2t_exchange_sign: number
    readonly provenance: string
  }
  readonly rung1: {
    readonly lambda_r_26: number
    readonly lambda_r_33: number
    readonly length_layer_26_m: number
    readonly length_layer_33_m: number
    readonly d4_symanzik_26: number
    readonly z4_symanzik_26: number
    readonly d4_symanzik_33: number
    readonly z4_symanzik_33: number
    readonly schur_stiffness_ir: number
    readonly schur_fixed_point_residual: number
    readonly schur_det_identity_error: number
    readonly alpha_s_at_planck: number
    readonly alpha_s_at_mz: number
    readonly alpha_s_at_m_charm: number
    readonly mu_conf_alpha_s1_gev: number
    readonly alpha_em_inv_at_planck: number
    readonly alpha_em_inv_at_mz: number
    readonly alpha_em_ir: number
    readonly cornell_sigma_gev2: number
    readonly cornell_coulomb_a: number
    readonly electron_mass_mev: number
    readonly electron_over_planck_mass: number
    readonly crossover_seam_provenance: string
  }
  readonly rung2: {
    readonly lattice_side: number
    readonly coulomb_pairs: readonly {
      readonly radius: number
      readonly d4_on_axis: number
      readonly d4_off_axis: number
      readonly d4_rel_anisotropy: number
      readonly z3_on_axis: number
      readonly z3_off_axis: number
      readonly z3_rel_anisotropy: number
      readonly isotropy_gain_factor: number
    }[]
    readonly charmonium_1s_gev: number
    readonly charmonium_2s_gev: number
    readonly charmonium_1p_gev: number
    readonly charmonium_virial_error: number
    readonly y_equilateral_length: number
    readonly y_equilateral_delta_full: number
    readonly y_equilateral_delta_half: number
    readonly y_equilateral_ratio_full: number
    readonly y_equilateral_ratio_half: number
    readonly y_equilateral_force_residual: number
    readonly y_scalene_ratio_full: number
    readonly y_obtuse_ratio_full: number
    readonly proton_eigenvalue_gev: number
    readonly proton_rms_radius_fm: number
    readonly deuteron_binding_mev: number
    readonly deuteron_rms_radius_fm: number
    readonly deuteron_bound_count: number
    readonly dineutron_bound_count: number
    readonly dineutron_lowest_box_energy_mev: number
    readonly deuteron_provenance: string
  }
  readonly rung3: {
    readonly amr_enclosed_charge: number
    readonly amr_fine_shell_flux: number
    readonly amr_coarse_shell_flux: number
    readonly amr_coarse_exterior_shell_flux: number
    readonly amr_conservative_seam_leakage: number
    readonly amr_non_conservative_leakage: number
    readonly wilson_min_corner_energy: number
    readonly wilson_doubler_count: number
    readonly naive_min_corner_energy: number
    readonly naive_doubler_count: number
    readonly grid_half_width: number
    readonly d4_e_1s: number
    readonly d4_e_2s: number
    readonly d4_e_2p: number
    readonly d4_e_3d_t2g: number
    readonly d4_e_3d_eg: number
    readonly d4_crystal_field_split_3d: number
    readonly z3_crystal_field_split_3d: number
    readonly crystal_field_suppression: number
    readonly dirac_fs_2p_ev: number
    readonly dirac_fs_2p_ghz: number
    readonly darwin_1s_uev: number
    readonly darwin_2s_uev: number
    readonly darwin_numerical_1s_uev: number
    readonly darwin_rel_agreement: number
    readonly he_ground_ha: number
    readonly he_j_1s2s_ha: number
    readonly he_k_1s2s_ha: number
    readonly he_ortho_para_split_ha: number
    readonly he_bosonic_control_split_ha: number
    readonly li_zeta1_optimal: number
    readonly li_zeta2_optimal: number
    readonly li_fermionic_ha: number
    readonly li_bosonic_collapsed_ha: number
    readonly h2_r_eq_bohr: number
    readonly h2_d_e_ev: number
    readonly h2_morse_a_inv_bohr: number
    readonly h2_morse_fit_rmse_ev: number
    readonly h2_triplet_at_req_ev: number
    readonly h2_triplet_min_excess_ev: number
    readonly se_tree_branching: number
    readonly se_tree_depth: number
    readonly se_tree_bath_sites: number
    readonly se_box_depth: number
    readonly se_box_bath_sites: number
    readonly se_gamma_fgr: number
    readonly se_gamma_fitted: number
    readonly se_exp_decay_r2: number
    readonly se_late_mean_pop_tree: number
    readonly se_late_peak_pop_tree: number
    readonly se_final_pop_tree: number
    readonly se_box_revival_peak: number
    readonly se_revival_suppression_ratio: number
    readonly se_unitarity_err: number
    readonly se_max_norm_drift: number
    readonly se_max_energy_drift: number
    readonly se_time_reversal_err: number
  }
  readonly rung4: {
    readonly cap_scatter_sites: number
    readonly cap_bath_shells: number
    readonly cap_well_bound_energy: number
    readonly cap_incoming_scattering_energy: number
    readonly cap_dipole_coupling_g: number
    readonly cap_detuning_control_delta: number
    readonly cap_initial_bound_pop: number
    readonly cap_final_bound_open_sink: number
    readonly cap_final_bound_closed_bounce: number
    readonly cap_final_bound_small_cavity: number
    readonly cap_final_bound_detuned: number
    readonly cap_weak_coupling_p1: number
    readonly cap_weak_coupling_p2: number
    readonly cap_weak_coupling_fgr_ratio: number
    readonly cap_unitarity_err: number
    readonly cap_max_norm_drift: number
    readonly cap_max_energy_drift: number
    readonly cap_time_reversal_err: number
    readonly verlet_atom_count: number
    readonly verlet_forward_ticks: number
    readonly verlet_snapshots_stored: number
    readonly verlet_r_eq_int: number
    readonly verlet_k2_int: number
    readonly verlet_k3_int: number
    readonly verlet_initial_fnv1a_hex: string
    readonly verlet_forward_fnv1a_hex: string
    readonly verlet_rewound_fnv1a_hex: string
    readonly verlet_q_mismatches: number
    readonly verlet_p_mismatches: number
    readonly verlet_exact_bit_match: boolean
    readonly verlet_max_bond_stretch_bohr: number
    readonly verlet_min_bond_compress_bohr: number
    readonly verlet_float32_max_drift: number
    readonly verlet_float32_exact_match: boolean
  }
  readonly epistemic_ledger: {
    readonly tier_a_constructive_theorems: number
    readonly tier_b_simulated_rungs: number
    readonly open_crossover_window_bridged_analytically: boolean
    readonly electron_to_planck_mass_zero_param_derived: boolean
    readonly alpha_em_zero_param_derived: boolean
    readonly full_4d_dynamical_many_body_atom_on_3434: boolean
  }
}

interface MockElement {
  id: string
  textContent: string
  innerHTML: string
  value: string
  width: number
  height: number
  classList: { toggle: (c: string, f?: boolean) => void }
  listeners: Record<string, ((ev: unknown) => void)[]>
  addEventListener: (ev: string, fn: (ev: unknown) => void) => void
  click: () => void
  getContext: () => Record<string, unknown>
  getBoundingClientRect: () => { left: number; top: number; width: number; height: number }
}

function makeMockElement(id: string, initValue = '0'): MockElement {
  const el: MockElement = {
    id,
    textContent: '',
    innerHTML: '',
    value: initValue,
    width: 560,
    height: 340,
    classList: { toggle: () => {} },
    listeners: {},
    addEventListener(ev: string, fn: (e: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    click() {
      for (const fn of this.listeners['click'] ?? []) {
        fn({ target: el, currentTarget: el, clientX: 180, clientY: 160 })
      }
    },
    getContext() {
      return {
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
        font: '',
        fillRect: () => {},
        clearRect: () => {},
        beginPath: () => {},
        closePath: () => {},
        arc: () => {},
        moveTo: () => {},
        lineTo: () => {},
        stroke: () => {},
        fill: () => {},
        fillText: () => {},
        setLineDash: () => {},
      }
    },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 560, height: 340 }),
  }
  return el
}

function auditAndRunPlayground(html: string): Map<string, MockElement> {
  assert(!/\bhttps?:\/\//i.test(html), 'Playground HTML contains external http(s) URL')
  assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'Playground HTML contains external stylesheet')
  assert(!/\/(Users|home)\/[A-Za-z0-9._-]+\//.test(html), 'Playground HTML contains private path')

  // Extract all id="..." declarations in HTML markup so mock DOM rejects ANY missing ID!
  const declaredIds = new Map<string, string>()
  const tagRe = /<[a-z0-9]+\b([^>]*)>/gi
  let tagMatch: RegExpExecArray | null
  while ((tagMatch = tagRe.exec(html)) !== null) {
    const attrs = tagMatch[1] ?? ''
    const idMatch = /\bid=["']([^"']+)["']/.exec(attrs)
    if (idMatch && idMatch[1]) {
      const valMatch = /\bvalue=["']([^"']+)["']/.exec(attrs)
      declaredIds.set(idMatch[1], valMatch?.[1] ?? '0')
    }
  }
  assert(declaredIds.size >= 40, `Expected >= 40 DOM IDs in playground, found ${declaredIds.size}`)

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
  let scriptCount = 0
  const scripts: string[] = []
  let m: RegExpExecArray | null
  while ((m = scriptRe.exec(html)) !== null) {
    scriptCount++
    const attrs = m[1] ?? ''
    const body = m[2] ?? ''
    assert(!/\bsrc\s*=/i.test(attrs), 'Playground <script> has external src attribute')
    assert(!/\bMath\.random\b/.test(body), 'Playground script uses Math.random')
    new vm.Script(body, { filename: 'multiscale-particles-to-atoms-playground.html' })
    scripts.push(body)
  }
  assert(scriptCount === 1, `Expected 1 inline script in playground, got ${scriptCount}`)

  const elements = new Map<string, MockElement>()
  const missingIds: string[] = []
  const getEl = (id: string): MockElement => {
    if (!declaredIds.has(id)) {
      missingIds.push(id)
      throw new Error(`Playground references missing DOM ID: ${id}`)
    }
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id, declaredIds.get(id) ?? '0')
      elements.set(id, el)
    }
    return el
  }

  const sandbox = {
    document: { getElementById: getEl },
    Math,
    BigInt,
    Float64Array,
    Float32Array,
    Int32Array,
    Number,
    String,
    Array,
    Object,
    Map,
    Set,
    Error,
    console,
  }
  const ctx = vm.createContext(sandbox)
  for (const body of scripts) {
    vm.runInContext(body, ctx, { filename: 'multiscale-particles-to-atoms-playground.html' })
  }
  assert(missingIds.length === 0, `Missing DOM IDs: ${missingIds.join(', ')}`)
  return elements
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('MULTISCALE PARTICLES TO ATOMS (5 COUPLED RUNGS + PLAYGROUND): FAIL-CLOSED VERIFIER')
  console.log(`Mode: ${ALLOW_SMOKE ? 'SMOKE (--allow-smoke)' : 'FULL'}`)
  console.log('=================================================================================')

  assert(existsSync(RUST_JSON_PATH), `Missing Rust results file: ${RUST_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustPayload
  assert(
    rust.mode === (ALLOW_SMOKE ? 'smoke' : 'full'),
    `Rust mode mismatch: got ${rust.mode}`,
  )

  const report = runFullMultiscalePipeline(ALLOW_SMOKE)

  // Gate 1: Rung 0 Microscopic U_* & D_4 Isotropy
  {
    const t0 = performance.now()
    const ts = report.rung0
    const rs = rust.rung0
    assert(ts.d4RootCount === 24 && rs.d4_root_count === 24, 'Expected 24 D_4 roots')
    assert(ts.d4Rank2Error === 0 && ts.d4Rank4TensorError === 0, 'D_4 rank-2/4 tensor error != 0')
    assert(ts.d4RotationalDefectOA2 < 1e-13, `D_4 defect=${ts.d4RotationalDefectOA2}`)
    assert(ts.z4RotationalDefectOA2 > 1.49, `Z^4 defect=${ts.z4RotationalDefectOA2}`)
    assert(ts.d4Slice3DWeightSum === 24 && ts.d4Slice3DRotationalDefect < 1e-13, '3D D_4 slice failed')
    assert(ts.uStarV1VacuumDrift64 < 1e-14, `V1 vacuum drift=${ts.uStarV1VacuumDrift64}`)
    assert(ts.uStarPocketUnitarityError < 1e-14, `U_* unitarity=${ts.uStarPocketUnitarityError}`)
    assert(ts.uStarPocketRewindError < 1e-14, `U_* rewind=${ts.uStarPocketRewindError}`)
    assert(ts.uStarExcitedDisplacement > 0.5, 'U_* excited sector trivial')
    assert(ts.uStarGaugeCovarianceDiffs === 0 && rs.u_star_gauge_covariance_diffs === 0, 'U_* W_2 x Z_2 gauge covariance failed')
    assert(ts.uStarIdenticalPairUnitNorm && rs.u_star_identical_pair_unit_norm, 'U_* identical-species pair unit norm failed')
    assert(ts.horosphereLateralPorts === 6 && ts.horosphereBulkPorts === 18, 'Port split != 6+18')
    assert(ts.spinor2TOrder === 24 && ts.spinor2TExchangeSign === -1, '2T spinor sign mismatch')
    assertClose(ts.horosphereScaleFactor, rs.horosphere_scale_factor, 1e-12, 'r0.lambda_R')
    assertClose(ts.uStarExcitedDisplacement, rs.u_star_excited_displacement, 1e-11, 'r0.excited_disp')
    assertClose(ts.z4RotationalDefectOA2, rs.z4_rotational_defect_o_a2, 1e-12, 'r0.z4_defect')
    recordGate(
      'MPA-G1',
      'Rung 0 (10^-35 m): Real Z[zeta_9][1/6] W_2 x Z_2 U_* |V1>, D_4 isotropy, 24=6+18 ports',
      `D4 defect=${ts.d4RotationalDefectOA2.toExponential(2)} vs Z4=${ts.z4RotationalDefectOA2.toFixed(2)}, V1 drift=${ts.uStarV1VacuumDrift64.toExponential(1)}, gauge_diffs=0, pair_unit=true, disp=${ts.uStarExcitedDisplacement.toFixed(4)}`,
      t0,
    )
  }

  // Gate 2: Rung 1 33-Layer Horosphere RG Telescope, Real 3x3 Schur Complement & Explicit Seam Tags
  {
    const t0 = performance.now()
    const ts = report.rung1
    const rs = rust.rung1
    assert(ts.lambdaR26 > 7e19 && ts.lambdaR26 < 9e19, `lambdaR26=${ts.lambdaR26}`)
    assert(ts.lambdaR33 > 1e25 && ts.lambdaR33 < 2e25, `lambdaR33=${ts.lambdaR33}`)
    assert(ts.d4Symanzik26 * 1e40 < ts.z4Symanzik26, 'D4 26-layer Symanzik advantage failed')
    assert(ts.d4Symanzik33 * 1e51 < ts.z4Symanzik33, 'D4 33-layer Symanzik advantage failed')
    assert(ts.schurStiffnessIr > 0.85 && ts.schurFixedPointResidual < 1e-45, '3x3 Schur block flow failed')
    assert(ts.schurDetIdentityError < 1e-13 && rs.schur_det_identity_error < 1e-13, 'Schur det identity failed')
    assert(ts.alphaSAtPlanck < 0.025 && ts.alphaSAtMCharm > 0.30, '2-loop QCD running failed')
    assert(ts.alphaEmInvAtMz > 126 && ts.alphaEmInvAtMz < 130, '1-loop QED M_Z running failed')
    assert(rs.crossover_seam_provenance === 'MATCHED_CROSSOVER_SEAM', 'Missing MATCHED_CROSSOVER_SEAM tag')
    assert(
      ts.taggedParams.some((p) => p.name === 'alpha_s_mz' && p.provenance === 'EMPIRICAL_EFT_INPUT'),
      'alpha_s(M_Z) must be tagged EMPIRICAL_EFT_INPUT',
    )
    assert(
      ts.taggedParams.some((p) => p.name === 'm_e_over_m_pl' && p.provenance === 'MATCHED_CROSSOVER_SEAM'),
      'm_e/M_Pl must be tagged MATCHED_CROSSOVER_SEAM',
    )
    assert(
      ts.taggedParams.some((p) => p.name === 'alpha_em_ir' && p.provenance === 'MATCHED_CROSSOVER_SEAM'),
      'alpha_EM(0) must be tagged MATCHED_CROSSOVER_SEAM',
    )
    assertRelClose(ts.lambdaR26, rs.lambda_r_26, 1e-12, 'r1.lambda_r_26')
    assertRelClose(ts.lambdaR33, rs.lambda_r_33, 1e-12, 'r1.lambda_r_33')
    assertRelClose(ts.schurStiffnessIr, rs.schur_stiffness_ir, 1e-12, 'r1.schur')
    assertRelClose(ts.alphaSAtPlanck, rs.alpha_s_at_planck, 1e-11, 'r1.alpha_s_planck')
    assertRelClose(ts.alphaSAtMCharm, rs.alpha_s_at_m_charm, 1e-11, 'r1.alpha_s_charm')
    assertRelClose(ts.muConfAlphaS1GeV, rs.mu_conf_alpha_s1_gev, 1e-11, 'r1.mu_conf_alpha_s1')
    assertRelClose(ts.alphaEmInvAtMz, rs.alpha_em_inv_at_mz, 1e-12, 'r1.alpha_em_mz')
    recordGate(
      'MPA-G2',
      'Rung 1 (10^-35 -> 10^-10 m): 33-layer horosphere RG, 3x3 Schur complement, honest seam tags',
      `lam^26=${ts.lambdaR26.toExponential(3)}, lam^33=${ts.lambdaR33.toExponential(3)}, schur_ir=${ts.schurStiffnessIr.toFixed(4)} (det_err=${ts.schurDetIdentityError.toExponential(1)}), mu_conf(a_s=1)=${ts.muConfAlphaS1GeV.toFixed(4)} GeV`,
      t0,
    )
  }

  // Gate 3: Rung 2 Hadronic & Nuclear Bridge
  {
    const t0 = performance.now()
    const ts = report.rung2
    const rs = rust.rung2
    const p3 = at(ts.coulombPairs, 0)
    const p5 = at(ts.coulombPairs, 1)
    const rp3 = at(rs.coulomb_pairs, 0)
    const rp5 = at(rs.coulomb_pairs, 1)
    assert(p3.isotropyGainFactor > 12.0, `r=3 Coulomb gain=${p3.isotropyGainFactor}`)
    // Smoke L=16 has periodic-image interference at r=5 > L/4 (relaxing r=5 gain floor from >12.0 at L=24 to >2.0)
    assert(p5.isotropyGainFactor > (ALLOW_SMOKE ? 2.0 : 12.0), `r=5 Coulomb gain=${p5.isotropyGainFactor}`)
    assert(ts.charmonium1SGev < ts.charmonium1PGev && ts.charmonium1PGev < ts.charmonium2SGev, 'Charmonium ordering failed')
    assert(ts.charmoniumVirialError < 1e-3, `Virial err=${ts.charmoniumVirialError}`)
    assertClose(ts.yJunctionEquilateral.ratioYToFull, 1.0 / Math.sqrt(3.0), 1e-13, 'Y/Delta_full equilateral')
    assert(ts.yJunctionEquilateral.forceBalanceResidual < 1e-13, 'Y-junction force balance failed')
    assert(ts.yJunctionScalene.ratioYToFull < 1.0 / Math.sqrt(3.0), 'Scalene Y-junction ratio bound failed')
    assert(ts.yJunctionObtuse.ratioYToFull < 1.0 / Math.sqrt(3.0), 'Obtuse Y-junction ratio bound failed')
    assert(ts.protonRmsRadiusFm > 0.35 && ts.protonRmsRadiusFm < 1.2, `r_p=${ts.protonRmsRadiusFm}`)
    assert(ts.deuteronBoundCount === 1 && ts.deuteronBindingMev < -2.0 && ts.deuteronBindingMev > -2.5, 'Deuteron binding failed')
    assert(ts.dineutronBoundCount === 0 && ts.dineutronLowestBoxEnergyMev > 0.0, 'Dineutron negative control failed')
    assert(
      rs.deuteron_provenance === 'EMPIRICAL_EFT_INPUT' &&
        ts.taggedParams.some((p) => p.name === 'deuteron_binding_mev' && p.provenance === 'EMPIRICAL_EFT_INPUT'),
      'Malfliet-Tjon deuteron must be tagged EMPIRICAL_EFT_INPUT',
    )

    assertRelClose(p3.isotropyGainFactor, rp3.isotropy_gain_factor, 1e-10, 'r2.gain_r3')
    assertRelClose(p5.isotropyGainFactor, rp5.isotropy_gain_factor, 1e-10, 'r2.gain_r5')
    assertRelClose(ts.charmonium1SGev, rs.charmonium_1s_gev, 1e-10, 'r2.charm_1s')
    assertRelClose(ts.charmonium2SGev, rs.charmonium_2s_gev, 1e-10, 'r2.charm_2s')
    assertRelClose(ts.charmonium1PGev, rs.charmonium_1p_gev, 1e-10, 'r2.charm_1p')
    assertRelClose(ts.protonEigenvalueGev, rs.proton_eigenvalue_gev, 1e-10, 'r2.proton_eig')
    assertRelClose(ts.protonRmsRadiusFm, rs.proton_rms_radius_fm, 1e-10, 'r2.r_p')
    assertRelClose(ts.deuteronBindingMev, rs.deuteron_binding_mev, 1e-10, 'r2.deuteron_e')
    assertRelClose(ts.dineutronLowestBoxEnergyMev, rs.dineutron_lowest_box_energy_mev, 1e-10, 'r2.nn_e')
    recordGate(
      'MPA-G3',
      'Rung 2 (10^-15 m): D_4 Coulomb/Cornell, charmonium, S^5 Y-junction r_p, ^2H EFT vs nn',
      `Coulomb gain=${p3.isotropyGainFactor.toFixed(1)}x (r=3) / ${p5.isotropyGainFactor.toFixed(1)}x (r=5, L=${ts.latticeSide}), r_p=${ts.protonRmsRadiusFm.toFixed(4)} fm (E_0=${ts.protonEigenvalueGev.toFixed(4)} GeV), ^2H=${ts.deuteronBindingMev.toFixed(3)} MeV [EMPIRICAL_EFT_INPUT] vs nn (0 bound)`,
      t0,
    )
  }

  // Gate 4: Rung 3 AMR Gauss, Wilson-D_4, 3D Atomic Crystal Field, Live Pauli He/Li/H_2, Branching Tree Emission
  {
    const t0 = performance.now()
    const ts = report.rung3
    const rs = rust.rung3

    assert(ts.amrGauss.conservativeSeamLeakage < 1e-13, `AMR seam leakage=${ts.amrGauss.conservativeSeamLeakage}`)
    assert(Math.abs(ts.amrGauss.coarseExteriorShellFlux - ts.amrGauss.enclosedCharge) < 1e-13, 'Coarse exterior Gauss failed')
    assert(ts.amrGauss.nonConservativeControlLeakage > 1e-2, 'AMR single-point non-conservative control too small')
    assert(ts.wilsonDoublers.wilsonD4DoublerCount === 0, 'Wilson-D_4 has doublers')
    assert(ts.wilsonDoublers.naiveDiracDoublerCount === 7, 'Naive Dirac doubler count != 7')
    assert(ts.wilsonDoublers.wilsonD4MinCornerEnergy > 1.0, 'Wilson-D_4 corner mass too small')

    assert(ts.atomicSpectrum.crystalFieldSuppressionFactor > 12.0, `Crystal-field suppression=${ts.atomicSpectrum.crystalFieldSuppressionFactor}`)
    assert(ts.atomicSpectrum.diracFineStructure2pGhz > 10.9 && ts.atomicSpectrum.diracFineStructure2pGhz < 11.0, 'Fine structure out of range')
    assert(ts.atomicSpectrum.finiteProtonDarwinAgreementRel < 1e-5, `Darwin rel err=${ts.atomicSpectrum.finiteProtonDarwinAgreementRel}`)

    assert(ts.pauliChemistry.heOrthoParaSplitHa > 0.08, `He split=${ts.pauliChemistry.heOrthoParaSplitHa}`)
    assert(Math.abs(ts.pauliChemistry.heBosonicControlSplitHa) < 1e-14, 'He bosonic control split != 0')
    assert(ts.pauliChemistry.heOrthoCoincidenceAmp === 0, 'He ortho coincidence != 0')
    assert(ts.pauliChemistry.liFermionicShellHa > -7.45 && ts.pauliChemistry.liFermionicShellHa < -7.40, `Live Li 1s^2 2s=${ts.pauliChemistry.liFermionicShellHa}`)
    assert(ts.pauliChemistry.liBosonicCollapsedHa < ts.pauliChemistry.liFermionicShellHa - 0.8, 'Bosonic Li did not collapse')
    assert(ts.pauliChemistry.h2REqBohr > 1.35 && ts.pauliChemistry.h2REqBohr < 1.50, `H2 R_eq=${ts.pauliChemistry.h2REqBohr}`)
    assert(ts.pauliChemistry.h2DeEv > 3.6 && ts.pauliChemistry.h2DeEv < 4.0, `H2 D_e=${ts.pauliChemistry.h2DeEv}`)
    assert(ts.pauliChemistry.h2TripletMinExcessEv > 0.0 && !ts.pauliChemistry.h2BosonicTripletCollapsed, 'H2 triplet not repulsive')

    assert(ts.spontaneousEmission.treeDepth === ts.spontaneousEmission.boxDepth, 'Tree vs 1D box must compare equal depth')
    assert(ts.spontaneousEmission.treeBathSites === 364 && ts.spontaneousEmission.boxBathSites === 6, 'Expected 364-site b=3 D=5 tree vs 6-site D=5 box')
    assert(ts.spontaneousEmission.unitarityOpError < 1e-13, `SE unitarity=${ts.spontaneousEmission.unitarityOpError}`)
    assert(ts.spontaneousEmission.maxNormDrift < 1e-13, `SE norm drift=${ts.spontaneousEmission.maxNormDrift}`)
    assert(ts.spontaneousEmission.maxEnergyDrift < 1e-13, `SE energy drift=${ts.spontaneousEmission.maxEnergyDrift}`)
    assert(ts.spontaneousEmission.timeReversalReturnError < 1e-13, `SE time-rev=${ts.spontaneousEmission.timeReversalReturnError}`)
    assert(ts.spontaneousEmission.expDecayR2 > 0.98, `SE exp R2=${ts.spontaneousEmission.expDecayR2}`)
    assert(ts.spontaneousEmission.lateTimePeakPopTree < 0.08, `SE tree late peak=${ts.spontaneousEmission.lateTimePeakPopTree}`)
    assert(ts.spontaneousEmission.boxRevivalPeakPop > 0.90, `SE equal-depth box revival=${ts.spontaneousEmission.boxRevivalPeakPop}`)
    assert(ts.spontaneousEmission.revivalSuppressionRatio > 10.0, `SE revival suppression=${ts.spontaneousEmission.revivalSuppressionRatio}`)

    assertClose(ts.amrGauss.nonConservativeControlLeakage, rs.amr_non_conservative_leakage, 1e-12, 'r3.amr_noncons')
    assertRelClose(ts.atomicSpectrum.d4CrystalFieldSplit3d, rs.d4_crystal_field_split_3d, 1e-9, 'r3.d4_cf')
    assertRelClose(ts.atomicSpectrum.z3CrystalFieldSplit3d, rs.z3_crystal_field_split_3d, 1e-9, 'r3.z3_cf')
    assertRelClose(ts.atomicSpectrum.finiteProtonDarwin1sUev, rs.darwin_1s_uev, 1e-11, 'r3.darwin_1s')
    assertRelClose(ts.pauliChemistry.heOrthoParaSplitHa, rs.he_ortho_para_split_ha, 1e-11, 'r3.he_split')
    assertRelClose(ts.pauliChemistry.liFermionicShellHa, rs.li_fermionic_ha, 1e-10, 'r3.li_ferm')
    assertRelClose(ts.pauliChemistry.h2REqBohr, rs.h2_r_eq_bohr, 1e-10, 'r3.h2_req')
    assertRelClose(ts.pauliChemistry.h2DeEv, rs.h2_d_e_ev, 1e-10, 'r3.h2_de')
    assertRelClose(ts.pauliChemistry.h2TripletAtReqEv, rs.h2_triplet_at_req_ev, 1e-10, 'r3.h2_trip_req')
    assertRelClose(ts.spontaneousEmission.gammaFitted, rs.se_gamma_fitted, 1e-10, 'r3.se_gamma')
    assertRelClose(ts.spontaneousEmission.lateTimePeakPopTree, rs.se_late_peak_pop_tree, 1e-10, 'r3.se_tree_peak')
    assertRelClose(ts.spontaneousEmission.boxRevivalPeakPop, rs.se_box_revival_peak, 1e-10, 'r3.se_box_peak')
    recordGate(
      'MPA-G4',
      'Rung 3 (10^-10 m): AMR Gauss, Wilson-D_4, 3D atoms, live Pauli He/Li/H_2, phased b=3 D=5 tree emission',
      `AMR=${ts.amrGauss.conservativeSeamLeakage.toExponential(1)}, Li=${ts.pauliChemistry.liFermionicShellHa.toFixed(5)} Ha, Tree(364) latePeak=${ts.spontaneousEmission.lateTimePeakPopTree.toFixed(4)} vs Box(6) ${ts.spontaneousEmission.boxRevivalPeakPop.toFixed(4)} (${ts.spontaneousEmission.revivalSuppressionRatio.toFixed(1)}x supp)`,
      t0,
    )
  }

  // Gate 5: Rung 4 Genuine Two-Channel Radiative Capture & Zero-Snapshot H_2 Lifting-Verlet
  {
    const t0 = performance.now()
    const ts = report.rung4
    const rs = rust.rung4
    assert(ts.radiativeCapture.wellBoundEnergy < -0.1, `Capture well E_bound=${ts.radiativeCapture.wellBoundEnergy}`)
    assert(ts.radiativeCapture.incomingScatteringEnergy > 0.5, `Capture E_in=${ts.radiativeCapture.incomingScatteringEnergy}`)
    assert(ts.radiativeCapture.dipoleCouplingG < 0.5, `Capture dipole g=${ts.radiativeCapture.dipoleCouplingG} must be weak << t_bath`)
    assert(ts.radiativeCapture.initialBoundPop < 1e-20, 'Capture initial bound pop != 0')
    assert(ts.radiativeCapture.finalBoundPopOpenSink > 0.12, `Capture resonant open P_bound=${ts.radiativeCapture.finalBoundPopOpenSink}`)
    assert(ts.radiativeCapture.finalBoundPopClosedBounce < 1e-12, 'Zero-dipole bounce control falsely bound')
    assert(ts.radiativeCapture.finalBoundPopDetuned < 0.005, `Off-resonant detuned control not suppressed: ${ts.radiativeCapture.finalBoundPopDetuned}`)
    assert(ts.radiativeCapture.finalBoundPopSmallCavity < 0.05, `Small cavity did not re-ionize: ${ts.radiativeCapture.finalBoundPopSmallCavity}`)
    assert(
      ts.radiativeCapture.weakCouplingFgrRatio > 3.5 && ts.radiativeCapture.weakCouplingFgrRatio < 4.2,
      `Weak-coupling FGR g^2 scaling ratio=${ts.radiativeCapture.weakCouplingFgrRatio} (expected ~4.0)`,
    )
    assert(ts.radiativeCapture.unitarityOpError < 1e-14, `Cap unitarity=${ts.radiativeCapture.unitarityOpError}`)
    assert(ts.radiativeCapture.maxEnergyDrift < 1e-13, `Cap energy drift=${ts.radiativeCapture.maxEnergyDrift}`)
    assert(ts.radiativeCapture.timeReversalReturnError < 1e-13, `Cap time-rev=${ts.radiativeCapture.timeReversalReturnError}`)

    assert(ts.liftingVerlet.snapshotsStored === 0, 'Verlet stored snapshots')
    assert(ts.liftingVerlet.exactBitMatch && ts.liftingVerlet.qMismatches === 0 && ts.liftingVerlet.pMismatches === 0, 'Verlet rewind mismatch')
    assert(!ts.liftingVerlet.float32ControlExactMatch && ts.liftingVerlet.float32ControlMaxDrift > 1e-7, 'Float32 control did not drift')

    assertRelClose(ts.radiativeCapture.wellBoundEnergy, rs.cap_well_bound_energy, 1e-11, 'r4.cap_ebound')
    assertRelClose(ts.radiativeCapture.finalBoundPopOpenSink, rs.cap_final_bound_open_sink, 1e-10, 'r4.cap_open')
    assertRelClose(ts.radiativeCapture.finalBoundPopDetuned, rs.cap_final_bound_detuned, 1e-9, 'r4.cap_detuned')
    assertRelClose(ts.radiativeCapture.weakCouplingFgrRatio, rs.cap_weak_coupling_fgr_ratio, 1e-10, 'r4.cap_fgr')
    assert(ts.liftingVerlet.initialFnv1aHex === rs.verlet_initial_fnv1a_hex, `Initial FNV-1a mismatch: ${ts.liftingVerlet.initialFnv1aHex} vs ${rs.verlet_initial_fnv1a_hex}`)
    assert(ts.liftingVerlet.forwardFnv1aHex === rs.verlet_forward_fnv1a_hex, `Forward FNV-1a mismatch: ${ts.liftingVerlet.forwardFnv1aHex} vs ${rs.verlet_forward_fnv1a_hex}`)
    assert(ts.liftingVerlet.rewoundFnv1aHex === rs.verlet_rewound_fnv1a_hex, `Rewound FNV-1a mismatch: ${ts.liftingVerlet.rewoundFnv1aHex} vs ${rs.verlet_rewound_fnv1a_hex}`)
    recordGate(
      'MPA-G5',
      'Rung 4 (10^-8 m): two-channel radiative capture (well + weak g + detuning) & zero-snapshot Verlet',
      `E_b=${ts.radiativeCapture.wellBoundEnergy.toFixed(4)}, P_res=${ts.radiativeCapture.finalBoundPopOpenSink.toFixed(4)} vs det=${ts.radiativeCapture.finalBoundPopDetuned.toFixed(5)} vs cav=${ts.radiativeCapture.finalBoundPopSmallCavity.toFixed(4)}, FGR(2g/g)=${ts.radiativeCapture.weakCouplingFgrRatio.toFixed(3)}x, Verlet=${ts.liftingVerlet.forwardFnv1aHex}`,
      t0,
    )
  }

  // Gate 6: Epistemic Honesty Ledger & Private-Path Hygiene
  {
    const t0 = performance.now()
    const tl = report.epistemicLedger
    const rl = rust.epistemic_ledger
    assert(!tl.openCrossoverWindowBridgedAnalytically && !rl.open_crossover_window_bridged_analytically, 'Tier C crossover flag must be false')
    assert(!tl.electronToPlanckMassZeroParamDerived && !rl.electron_to_planck_mass_zero_param_derived, 'Tier C m_e/M_Pl flag must be false')
    assert(!tl.alphaEmZeroParamDerived && !rl.alpha_em_zero_param_derived, 'Tier C alpha_EM flag must be false')
    assert(!tl.full4DDynamicalManyBodyAtomOn3434 && !rl.full_4d_dynamical_many_body_atom_on_3434, 'Tier C 4D many-body flag must be false')

    const ownedRelFiles = [
      'code/physics/multiscale-particles-to-atoms.ts',
      'code/compute/physics/multiscale-particles-to-atoms-rust/Cargo.toml',
      'code/compute/physics/multiscale-particles-to-atoms-rust/src/main.rs',
      'code/compute/physics/multiscale-particles-to-atoms-rust/results-smoke.json',
      'code/compute/physics/multiscale-particles-to-atoms-rust/results-full.json',
      'code/proof/Vibe/MultiscaleParticlesToAtoms.lean',
      'test/verify/multiscale-particles-to-atoms.ts',
      'note/multiscale-particles-to-atoms.md',
      'view/multiscale-particles-to-atoms-playground.html',
    ]
    const hits = scanOwnedFilesForPrivateLeaks(REPO_ROOT, ownedRelFiles)
    assert(hits.length === 0, `Private-path scan found ${hits.length} hits: ${hits.join(', ')}`)
    recordGate(
      'MPA-G6',
      'Epistemic Tier A/B/C honesty ledger & zero private-path scan across all 9 files',
      `4/4 Tier C open flags strictly false; 0 private-path hits across ${ownedRelFiles.length} owned files`,
      t0,
    )
  }

  // Gate 7: Standalone 5-Zoom Browser Playground VM + Mock DOM + Exact FNV-1a Parity
  {
    const t0 = performance.now()
    assert(existsSync(PLAYGROUND_PATH), `Missing playground HTML: ${PLAYGROUND_PATH}`)
    const html = readFileSync(PLAYGROUND_PATH, 'utf8')
    const elements = auditAndRunPlayground(html)

    // Verify exact FNV-1a parity between Browser JS, TypeScript, and Rust!
    const pgInit = elements.get('stat-fnv-init')?.textContent ?? ''
    const pgFwd = elements.get('stat-fnv-fwd')?.textContent ?? ''
    const pgRew = elements.get('stat-fnv-rew')?.textContent ?? ''
    assert(
      pgInit === report.rung4.liftingVerlet.initialFnv1aHex,
      `Playground init FNV-1a mismatch: ${pgInit} vs ${report.rung4.liftingVerlet.initialFnv1aHex}`,
    )
    assert(
      pgFwd === report.rung4.liftingVerlet.forwardFnv1aHex,
      `Playground forward FNV-1a mismatch: ${pgFwd} vs ${report.rung4.liftingVerlet.forwardFnv1aHex}`,
    )
    assert(
      pgRew === report.rung4.liftingVerlet.rewoundFnv1aHex,
      `Playground rewind FNV-1a mismatch: ${pgRew} vs ${report.rung4.liftingVerlet.rewoundFnv1aHex}`,
    )

    // Exercise interactive zoom tabs and controls in mock DOM
    for (let z = 0; z < 5; z++) {
      elements.get(`tab-${z}`)?.click()
    }
    // Verify Pane 0 executes real 4-vertex Z[zeta_9][1/6] W_2 x Z_2 pocket beat on button click
    const r0Before = elements.get('stat-r0-bulk')?.textContent ?? ''
    elements.get('btn-r0-step')?.click()
    const r0After = elements.get('stat-r0-bulk')?.textContent ?? ''
    assert(r0Before.includes('disp=') && r0After.includes('disp=') && r0Before !== r0After, `Pane 0 U_* pocket did not evolve live: ${r0Before} -> ${r0After}`)
    assert((elements.get('stat-r0-v1')?.textContent ?? '').startsWith('0.00e+0'), 'Pane 0 V1 vacuum drift != 0')

    // Verify Pane 2 live browser radial eigensolvers for proton r_p & deuteron E_d
    const pgRpText = elements.get('stat-r2-rp')?.textContent ?? ''
    const pgRp = parseFloat(pgRpText)
    assert(Number.isFinite(pgRp) && Math.abs(pgRp - report.rung2.protonRmsRadiusFm) < 0.01, `Playground live r_p=${pgRp} vs TS=${report.rung2.protonRmsRadiusFm}`)
    assert((elements.get('r2-nn-meta')?.textContent ?? '').includes('1 bound'), 'Playground live deuteron bound count missing')

    elements.get('btn-y-scalene')?.click()
    const scaleneRatio = Number(elements.get('stat-y-ratio')?.textContent ?? 'NaN')
    assert(Number.isFinite(scaleneRatio) && scaleneRatio < 0.5774 && scaleneRatio > 0.5, `Scalene ratio=${scaleneRatio}`)
    elements.get('btn-y-equil')?.click()
    const equilRatio = Number(elements.get('stat-y-ratio')?.textContent ?? 'NaN')
    assertClose(equilRatio, 1.0 / Math.sqrt(3.0), 1e-5, 'Playground equilateral Y/Delta ratio')

    const pgSeDecay = Number(elements.get('stat-se-decay')?.textContent ?? 'NaN')
    const pgSeRev = Number(elements.get('stat-se-revival')?.textContent ?? 'NaN')
    assert(pgSeDecay < 0.08 && pgSeRev > 0.90, `Playground SE tree latePeak=${pgSeDecay}, box rev=${pgSeRev}`)

    // Re-trigger reset -> +200 -> -200 via UI buttons
    elements.get('btn-verlet-reset')?.click()
    elements.get('btn-verlet-200')?.click()
    elements.get('btn-verlet-rewind')?.click()
    assert(
      elements.get('stat-fnv-fwd')?.textContent === report.rung4.liftingVerlet.forwardFnv1aHex &&
        elements.get('stat-fnv-rew')?.textContent === report.rung4.liftingVerlet.initialFnv1aHex,
      'Playground UI button roundtrip FNV-1a mismatch',
    )

    recordGate(
      'MPA-G7',
      'Live 5-zoom browser playground VM audit, DOM integrity, & 3-way FNV-1a parity',
      `0 external URLs, 0 Math.random, 0 missing IDs, TS=Rust=Browser FNV-1a=${pgFwd}, Y/Delta=${equilRatio.toFixed(6)}, SE decay=${pgSeDecay.toFixed(4)} vs box=${pgSeRev.toFixed(3)}`,
      t0,
    )
  }

  // Gate 8: Static Constructive Lean 4.35.0 Hygiene Audit
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean file: ${LEAN_PATH}`)
    const leanSrc = readFileSync(LEAN_PATH, 'utf8')
    const lines = leanSrc.split('\n')
    assert(lines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
    const head60 = lines.slice(0, 60).join('\n')
    assert(head60.includes('Scope:') && head60.includes('Does not prove:'), 'Lean top 60 lines must include Scope: and Does not prove:')
    assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')

    // Strip comments before checking banned tokens
    const stripped = leanSrc
      .replace(/\/-[\s\S]*?-\//g, '')
      .replace(/--[^\n]*/g, '')
    for (const bad of [
      /\bsorry\b/,
      /\badmit\b/,
      /\baxiom\b/,
      /\bopaque\b/,
      /\bnative_decide\b/,
      /\blemma\b/,
      /\bopen\s+Classical\b/,
      /^\s*import\s+Mathlib\s*$/m,
    ]) {
      assert(!bad.test(stripped), `Lean file matched forbidden pattern: ${bad}`)
    }
    const pubThms = [...stripped.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1])
    const expectedThms = [
      'thm_mpa_horosphere_33_layer_scale_span_and_symanzik_decay',
      'thm_mpa_amr_patch_gauss_flux_conservation',
      'thm_mpa_fermat_y_junction_beats_delta_string_and_triangle',
      'thm_mpa_pauli_antisymmetry_excludes_double_occupancy_and_splits_he',
      'thm_mpa_unitary_radiative_capture_and_energy_conservation',
    ]
    assert(
      pubThms.length === 5 && expectedThms.every((n) => pubThms.includes(n)),
      `Expected exact 5 public theorems, found: ${pubThms.join(', ')}`,
    )
    assert(existsSync(DOSSIER_PATH), `Missing dossier: ${DOSSIER_PATH}`)
    recordGate(
      'MPA-G8',
      'Constructive Lean 4.35.0 module hygiene (5 exact public theorems, 0 bans) & dossier',
      `module line 1, Scope/Does not prove verified, 5/5 public theorems clean, 0 banned tokens`,
      t0,
    )
  }

  // Gate 9: 10/10 Live Perturbed-Computation Mutants Killed (0 JSON-tamper mutants)
  {
    const t0 = performance.now()
    const baseR0 = report.rung0
    const baseR1 = report.rung1
    const baseR2 = report.rung2
    const baseR3 = report.rung3

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'corrupt-d4-roots-to-z4',
        description: 'Replacing D_4 24-root stencil with Z^4 breaks rank-4 isotropy',
        run: () => {
          const m0 = runRung0Microscopic({ corruptD4ToZ4: true })
          assertMutantRejected(
            () => m0.d4RotationalDefectOA2 < 1e-13 && m0.d4Rank4TensorError === 0,
            'M01-D4-isotropy',
          )
        },
      },
      {
        id: 'M02',
        name: 'break-u-star-v1-fixed-point',
        description: 'Coupling |V1> to excited sector breaks zero vacuum drift',
        run: () => {
          const m0 = runRung0Microscopic({ breakUStarVacuumFixedPoint: true })
          assertMutantRejected(() => m0.uStarV1VacuumDrift64 < 1e-14, 'M02-V1-vacuum')
        },
      },
      {
        id: 'M03',
        name: 'corrupt-horosphere-scale-factor',
        description: 'Changing lambda_R from 3 + 2 sqrt(2) to 4.5 misses proton/atomic span',
        run: () => {
          const m1 = runRung1RgTelescope(baseR0, { wrongScaleFactor: 4.5 })
          assertMutantRejected(
            () => m1.lambdaR26 > 7e19 && m1.lambdaR33 > 1e25,
            'M03-horosphere-span',
          )
        },
      },
      {
        id: 'M04',
        name: 'replace-d4-3d-coulomb-with-z3',
        description: 'Using cubic Z^3 Green function destroys D_4 Coulomb isotropy gain',
        run: () => {
          const m2 = runRung2HadronicNuclear(baseR0, baseR1, { smoke: true, useZ3ForD4Coulomb: true })
          assertMutantRejected(() => at(m2.coulombPairs, 0).isotropyGainFactor > 10.0, 'M04-coulomb-gain')
        },
      },
      {
        id: 'M05',
        name: 'overstrengthen-dineutron-singlet',
        description: 'Over-strengthening singlet NN attraction falsely binds dineutron negative control',
        run: () => {
          const m2 = runRung2HadronicNuclear(baseR0, baseR1, { smoke: true, strengthenDineutron: true })
          assertMutantRejected(() => m2.dineutronBoundCount === 0, 'M05-dineutron-unbound')
        },
      },
      {
        id: 'M06',
        name: 'break-amr-conservative-refluxing',
        description: 'Switching AMR coarse face from 2x2 refluxing to single-point 4*f00 stencil leaks Gauss flux',
        run: () => {
          const m3 = runRung3AtomsAndEmission(baseR0, baseR1, baseR2, { smoke: true, breakAmrRefluxing: true })
          assertMutantRejected(() => m3.amrGauss.conservativeSeamLeakage < 1e-13, 'M06-amr-gauss')
        },
      },
      {
        id: 'M07',
        name: 'remove-wilson-d4-mass-term',
        description: 'Setting r_W = 0 restores 7 spurious Brillouin-zone fermion doublers',
        run: () => {
          const m3 = runRung3AtomsAndEmission(baseR0, baseR1, baseR2, { smoke: true, rWilsonOverride: 0.0 })
          assertMutantRejected(() => m3.wilsonDoublers.wilsonD4DoublerCount === 0, 'M07-wilson-doublers')
        },
      },
      {
        id: 'M08',
        name: 'bosonic-spinor-sign-collapse',
        description: 'Flipping 2T spinor sign -1 -> +1 collapses He splitting, H_2 triplet, and live variational Li shell',
        run: () => {
          const m0 = runRung0Microscopic({ bosonicSpinorSign: true })
          const m3 = runRung3AtomsAndEmission(m0, baseR1, baseR2, { smoke: true })
          assertMutantRejected(
            () =>
              m3.pauliChemistry.heOrthoParaSplitHa > 0.05 &&
              !m3.pauliChemistry.h2BosonicTripletCollapsed &&
              m3.pauliChemistry.liFermionicShellHa > -7.5,
            'M08-pauli-collapse',
          )
        },
      },
      {
        id: 'M09',
        name: 'close-tree-sink-and-detune-or-zero-capture-dipole',
        description: 'Collapsing b=3 tree to equal-depth 1D chain, setting g_dip=0, or detuning off resonance kills emission and capture',
        run: () => {
          const m3 = runRung3AtomsAndEmission(baseR0, baseR1, baseR2, { smoke: true, closeSpontaneousSink: true })
          const m4ZeroG = runRung4CaptureAndChemistry(baseR0, baseR3, { smoke: true, disableCaptureSink: true })
          const m4Det = runRung4CaptureAndChemistry(baseR0, baseR3, { smoke: true, detuneCaptureOffResonance: true })
          assertMutantRejected(
            () =>
              m3.spontaneousEmission.lateTimePeakPopTree < 0.08 &&
              m4ZeroG.radiativeCapture.finalBoundPopOpenSink > 0.10 &&
              m4Det.radiativeCapture.finalBoundPopOpenSink > 0.10,
            'M09-tree-and-capture-controls',
          )
        },
      },
      {
        id: 'M10',
        name: 'corrupt-integer-lifting-verlet',
        description: 'Injecting +1 bit non-bijective kick destroys zero-snapshot +200/-200 rewind',
        run: () => {
          const m4 = runRung4CaptureAndChemistry(baseR0, baseR3, { smoke: true, corruptVerletBijection: true })
          assertMutantRejected(
            () => m4.liftingVerlet.exactBitMatch && m4.liftingVerlet.qMismatches === 0 && m4.liftingVerlet.pMismatches === 0,
            'M10-verlet-bijection',
          )
        },
      },
    ]

    const suite = await runMutantSuite(mutants)
    assert(
      suite.killed === 10 && suite.survived === 0,
      `Mutant suite failed: killed=${suite.killed}/${suite.total}`,
    )
    recordGate(
      'MPA-G9',
      'Live perturbed-computation negative-control mutant suite (0 JSON-tamper)',
      `${suite.killed}/${suite.total} live mutants killed (${suite.survived} survived)`,
      t0,
    )
  }

  // Gate 10: Wall-Clock & RSS Resource Budget
  {
    const t0 = performance.now()
    const wallMs = performance.now() - START_MS
    const rssBytes = process.memoryUsage().rss
    const rssMb = rssBytes / (1024 * 1024)
    assert(wallMs < MAX_WALL_MS, `Runtime ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
    assert(rssBytes < MAX_RSS_BYTES, `RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)
    recordGate(
      'MPA-G10',
      'Wall-clock (< 5 s) and RSS memory (< 256 MB) resource budget',
      `total wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`,
      t0,
    )
  }

  console.log('\nALL 10/10 GATES PASSED (FAIL-CLOSED).')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
