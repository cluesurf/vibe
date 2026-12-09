// =================================================================================================
// RENORMALIZED U_* TTN & MULTISCALE ATOMS: FAIL-CLOSED VERIFIER
// =================================================================================================
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript,
// zero cwd dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), supports full & --allow-smoke.
//
// Verifies:
//   - Live TS 3-part engine `code/physics/renormalized-u-star-ttn-and-multiscale-atoms.ts`
//   - Zero-dep Rust crate `code/compute/physics/renormalized-u-star-ttn-rust/` (< 1e-9 parity)
//   - Constructive Lean 4.35.0 hygiene of `code/proof/Vibe/RenormalizedUStarTTNAndMultiscaleAtoms.lean`
//   - Dossier prose hygiene, private-path scan across all 8 owned files, & verbatim dossier sync gate
//   - 10/10 live perturbed-computation mutants KILLED (`runMutantSuite`, 0 survivors)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ALPHA_EM_IR,
  runPart1ExactTtnDecimation,
  runPart284StepRgFlow,
  runPart3MultiscaleAtomsAndMolecules,
  runRenormalizedUStarTtnPipeline,
  type TtnRunResult,
} from '../../code/physics/renormalized-u-star-ttn-and-multiscale-atoms'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/RenormalizedUStarTTNAndMultiscaleAtoms.lean')
const RUST_SRC_PATH = resolve(REPO_ROOT, 'code/compute/physics/renormalized-u-star-ttn-rust/src/main.rs')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/renormalized-u-star-ttn-and-multiscale-atoms.md')
const RUST_FULL_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/renormalized-u-star-ttn-rust/results-full.json',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/renormalized-u-star-ttn-rust/results-smoke.json'
    : 'code/compute/physics/renormalized-u-star-ttn-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const PARITY_TOL = 1e-9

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
    const lines = readFileSync(full, 'utf8').split('\n')
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? ''
      for (const p of PRIVATE_PATTERNS) {
        if (p.re.test(line)) hits.push(`${rel}:${i + 1}:${p.name}`)
      }
    }
  }
  return hits
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
}

function assertClose(a: number, b: number, tol: number, label: string): void {
  const scale = Math.max(1.0, Math.abs(a), Math.abs(b))
  const err = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && err <= tol * scale,
    `${label}: |${a} - ${b}| = ${err.toExponential(3)} > ${(tol * scale).toExponential(3)}`,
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

interface RustTtnLevel {
  readonly level: number
  readonly dim_in: number
  readonly dim_kept: number
  readonly dim_discarded: number
  readonly isometry_err: number
  readonly b_op_norm: number
  readonly delta_gap_0: number
  readonly delta_gap_1: number
  readonly eps_0: number
  readonly eps_1: number
  readonly certified: boolean
}

interface RustTtnRun {
  readonly label: string
  readonly n_sites: number
  readonly chi: number
  readonly full_dim: number
  readonly e0_exact: number
  readonly e1_exact: number
  readonly gap_exact: number
  readonly e0_ttn: number
  readonly e1_ttn: number
  readonly gap_ttn: number
  readonly e0_err: number
  readonly gap_err: number
  readonly eps_0_sum: number
  readonly eps_1_sum: number
  readonly max_isometry_err: number
  readonly min_delta_gap_0: number
  readonly bound_e0_satisfied: boolean
  readonly bound_gap_satisfied: boolean
  readonly certified: boolean
  readonly levels: readonly RustTtnLevel[]
}

interface RustRgStep {
  readonly n: number
  readonly regime_tag: string
  readonly length_m: number
  readonly energy_gev: number
  readonly t_eff: number
  readonly g_eff: number
  readonly alpha_s: number
  readonly alpha_em: number
  readonly m_eff: number
  readonly c_aniso_d4: number
  readonly c_aniso_z3: number
  readonly eps_step: number
  readonly eps_cum: number
  readonly step_certified: boolean
}

interface RustCurvePoint {
  readonly r: number
  readonly e_h2_plus_bonding: number
  readonly e_h2_plus_antibonding: number
  readonly e_h2_singlet: number
  readonly e_h2_triplet: number
  readonly h2_singlet_double_occ: number
  readonly h2_triplet_double_occ: number
}

interface RustJson {
  readonly schema: string
  readonly mode: string
  readonly wall_ms: number
  readonly part1_exact_ttn: {
    readonly max_full_chi_energy_err: number
    readonly max_full_chi_gap_err: number
    readonly max_isometry_err_all: number
    readonly aggressive_error_jump_ratio: number
    readonly all_certified_bounds_hold: boolean
    readonly block8_full: RustTtnRun
    readonly block8_compressed: readonly RustTtnRun[]
    readonly block16_full: RustTtnRun
    readonly block16_compressed: readonly RustTtnRun[]
    readonly block32_full: RustTtnRun
    readonly block32_compressed: readonly RustTtnRun[]
    readonly block32_aggressive_chi1_control: RustTtnRun
    readonly block32_bad_projector_control: RustTtnRun
    readonly cube3d_d4_full: RustTtnRun
    readonly cube3d_d4_compressed: readonly RustTtnRun[]
  }
  readonly part2_rg_flow_84: {
    readonly n_rg_steps: number
    readonly scale_factor_2_pow_84: number
    readonly bohr_over_planck_ratio: number
    readonly direct_3d_sites_10_bohr_box: number
    readonly algorithmic_compression_vs_steps: number
    readonly algorithmic_compression_vs_ttn_dof: number
    readonly alpha_s_at_mz: number
    readonly alpha_em_uv_planck: number
    readonly alpha_em_ir_bohr: number
    readonly t_eff_84: number
    readonly g_eff_84: number
    readonly m_eff_84: number
    readonly c_aniso_d4_0: number
    readonly c_aniso_z3_0: number
    readonly c_aniso_d4_84: number
    readonly c_aniso_z3_84: number
    readonly d4_step_contraction_ratio: number
    readonly z3_step_contraction_ratio: number
    readonly d4_over_z3_anisotropy_advantage_84: number
    readonly eps_cum_84: number
    readonly all_85_points_certified: boolean
    readonly qcd_step_n66_length_fm: number
    readonly bohr_step_n84_in_a0: number
    readonly steps: readonly RustRgStep[]
  }
  readonly part3_atoms_and_molecules: {
    readonly lattice_side: number
    readonly d4_gauss_residual: number
    readonly z3_gauss_residual: number
    readonly d4_pot_rel_anisotropy_r3: number
    readonly z3_pot_rel_anisotropy_r3: number
    readonly d4_isotropy_gain_over_z3: number
    readonly h_d4_e_1s: number
    readonly h_d4_e_2s: number
    readonly h_d4_e_2p: number
    readonly h_z3_e_1s: number
    readonly h_z3_e_2s: number
    readonly h_z3_e_2p: number
    readonly h_max_full_lattice_residual: number
    readonly green_lattice_side: number
    readonly he_chain_sites: number
    readonly h_1d_slice_e_1s: number
    readonly he_plus_e_1s: number
    readonly he_singlet_1s2_energy: number
    readonly he_triplet_1s2s_energy: number
    readonly he_no_ee_energy: number
    readonly he_coulomb_repulsion_shift: number
    readonly he_pauli_singlet_triplet_split: number
    readonly he_first_ionization_energy: number
    readonly h_slice_ionization_energy: number
    readonly he_singlet_double_occ: number
    readonly he_triplet_double_occ: number
    readonly mol_chain_sites: number
    readonly h2_plus_r_eq: number
    readonly h2_plus_e_eq: number
    readonly h2_plus_e_dissoc: number
    readonly h2_plus_dissociation_energy: number
    readonly h2_plus_inner_wall_barrier: number
    readonly h2_plus_antibond_gap_eq: number
    readonly h2_r_eq: number
    readonly h2_singlet_e_eq: number
    readonly h2_singlet_e_dissoc: number
    readonly h2_singlet_dissociation_energy: number
    readonly h2_singlet_inner_wall_barrier: number
    readonly h2_triplet_e_eq: number
    readonly h2_triplet_e_dissoc: number
    readonly h2_triplet_is_unbound: boolean
    readonly h2_triplet_min_above_dissoc: number
    readonly h2_singlet_triplet_split_eq: number
    readonly curve: readonly RustCurvePoint[]
  }
  readonly epistemic_ledger: {
    readonly zero_external_cornell_or_coulomb_formula: boolean
    readonly zero_external_slater_fit: boolean
    readonly exact_schur_complement_ttn_bound_verified: boolean
    readonly certified_84_step_rg_compression_verified: boolean
    readonly every_rg_regime_explicitly_tagged: boolean
    readonly qcd_confinement_step_derived_analytically_from_scratch: boolean
    readonly direct_planck_to_bohr_single_tick_simulation_possible: boolean
  }
}

function checkTtnRunParity(ts: TtnRunResult, rs: RustTtnRun, label: string): void {
  assert(ts.label === rs.label, `${label} label parity`)
  assert(ts.nSites === rs.n_sites && ts.chi === rs.chi && ts.fullDim === rs.full_dim, `${label} dims parity`)
  assert(ts.certified === rs.certified, `${label} certified parity`)
  assert(ts.boundE0Satisfied === rs.bound_e0_satisfied, `${label} bound_e0 parity`)
  assert(ts.boundGapSatisfied === rs.bound_gap_satisfied, `${label} bound_gap parity`)
  assertClose(ts.e0Exact, rs.e0_exact, PARITY_TOL, `${label} e0_exact`)
  assertClose(ts.e1Exact, rs.e1_exact, PARITY_TOL, `${label} e1_exact`)
  assertClose(ts.e0Ttn, rs.e0_ttn, PARITY_TOL, `${label} e0_ttn`)
  assertClose(ts.e1Ttn, rs.e1_ttn, PARITY_TOL, `${label} e1_ttn`)
  assertClose(ts.e0Err, rs.e0_err, PARITY_TOL, `${label} e0_err`)
  assertClose(ts.gapErr, rs.gap_err, PARITY_TOL, `${label} gap_err`)
  assertClose(ts.eps0Sum, rs.eps_0_sum, PARITY_TOL, `${label} eps_0_sum`)
  assertClose(ts.eps1Sum, rs.eps_1_sum, PARITY_TOL, `${label} eps_1_sum`)
  assert(ts.levels.length === rs.levels.length, `${label} level count parity`)
  for (let i = 0; i < ts.levels.length; i++) {
    const tl = at(ts.levels, i)
    const rl = at(rs.levels, i)
    assert(tl.dimIn === rl.dim_in && tl.dimKept === rl.dim_kept, `${label}[${i}] dims`)
    assertClose(tl.bOpNorm, rl.b_op_norm, PARITY_TOL, `${label}[${i}] b_op_norm`)
    assertClose(tl.eps0, rl.eps_0, PARITY_TOL, `${label}[${i}] eps_0`)
  }
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Missing Rust JSON artifact: ${RUST_JSON_PATH}`)
  assert(existsSync(RUST_FULL_JSON_PATH), `Missing Rust full JSON artifact: ${RUST_FULL_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustJson
  const rustFull = JSON.parse(readFileSync(RUST_FULL_JSON_PATH, 'utf8')) as RustJson
  const ts = runRenormalizedUStarTtnPipeline(ALLOW_SMOKE)

  // Gate 1: Schema & Explicit Tier C Epistemic Honesty
  {
    const t0 = performance.now()
    const expectedMode = ALLOW_SMOKE ? 'smoke' : 'full'
    assert(rust.schema === 'vibe.renormalized_u_star_ttn_and_multiscale_atoms.v1', `Bad schema: ${rust.schema}`)
    assert(rust.mode === expectedMode, `Mode mismatch: expected ${expectedMode}, got ${rust.mode}`)
    const el = rust.epistemic_ledger
    assert(el.zero_external_cornell_or_coulomb_formula === true, 'Zero external Cornell/Coulomb must be true')
    assert(el.zero_external_slater_fit === true, 'Zero external Slater fit must be true')
    assert(el.exact_schur_complement_ttn_bound_verified === true, 'Schur-complement TTN bound must be true')
    assert(el.certified_84_step_rg_compression_verified === true, '84-step RG compression must be true')
    assert(el.every_rg_regime_explicitly_tagged === true, 'Every RG regime must be explicitly tagged')
    assert(
      el.qcd_confinement_step_derived_analytically_from_scratch === false,
      'Tier C honesty: QCD confinement step must stay explicitly false',
    )
    assert(
      el.direct_planck_to_bohr_single_tick_simulation_possible === false,
      'Tier C honesty: literal 3.51e76 single-tick simulation must stay false',
    )
    recordGate(
      'RUSTTN-G1',
      'Schema and explicit Tier C epistemic ledger honesty',
      `mode=${rust.mode}, rust_wall=${rust.wall_ms.toFixed(1)} ms, literal_single_tick=false, qcd_analytic=false`,
      t0,
    )
  }

  // Gate 2: Part 1 Exact-Error Certified Microscopic TTN Decimation & TS-vs-Rust Parity
  {
    const t0 = performance.now()
    const p1 = ts.part1
    const r1 = rust.part1_exact_ttn
    assert(p1.maxFullChiEnergyErr < 1e-12 && r1.max_full_chi_energy_err < 1e-12, 'Full-chi energy err < 1e-12')
    assert(p1.maxFullChiGapErr < 1e-12 && r1.max_full_chi_gap_err < 1e-12, 'Full-chi gap err < 1e-12')
    assert(p1.maxIsometryErrAll < 1e-13 && r1.max_isometry_err_all < 1e-13, 'Isometry err < 1e-13')
    assert(p1.allCertifiedBoundsHold && r1.all_certified_bounds_hold, 'All certified Schur bounds hold')
    assert(p1.aggressiveErrorJumpRatio > 100.0, `Expected >100x aggressive chi=1 jump, got ${p1.aggressiveErrorJumpRatio}`)
    assert(!p1.block32AggressiveChi1Control.boundGapSatisfied, 'Aggressive chi=1 must break excited gap bound')
    assert(!p1.block32BadProjectorControl.certified, 'Bad-projector control must fail certification')

    checkTtnRunParity(p1.block8Full, r1.block8_full, 'block8_full')
    checkTtnRunParity(p1.block16Full, r1.block16_full, 'block16_full')
    checkTtnRunParity(p1.block32Full, r1.block32_full, 'block32_full')
    checkTtnRunParity(p1.cube3dD4Full, r1.cube3d_d4_full, 'cube3d_d4_full')
    checkTtnRunParity(p1.block32AggressiveChi1Control, r1.block32_aggressive_chi1_control, 'aggressive_chi1')
    checkTtnRunParity(p1.block32BadProjectorControl, r1.block32_bad_projector_control, 'bad_projector')
    for (let i = 0; i < p1.block8Compressed.length; i++) {
      checkTtnRunParity(at(p1.block8Compressed, i), at(r1.block8_compressed, i), `block8_c[${i}]`)
    }
    for (let i = 0; i < p1.block16Compressed.length; i++) {
      checkTtnRunParity(at(p1.block16Compressed, i), at(r1.block16_compressed, i), `block16_c[${i}]`)
    }
    for (let i = 0; i < p1.block32Compressed.length; i++) {
      checkTtnRunParity(at(p1.block32Compressed, i), at(r1.block32_compressed, i), `block32_c[${i}]`)
    }
    for (let i = 0; i < p1.cube3dD4Compressed.length; i++) {
      checkTtnRunParity(at(p1.cube3dD4Compressed, i), at(r1.cube3d_d4_compressed, i), `cube3d_c[${i}]`)
    }
    recordGate(
      'RUSTTN-G2',
      'Part 1: Exact-error certified TTN decimation (2^3, 2^4, 2^5, 3D D_4) & < 1e-9 parity',
      `full_err=${p1.maxFullChiEnergyErr.toExponential(2)}, iso_err=${p1.maxIsometryErrAll.toExponential(2)}, chi1_jump=${p1.aggressiveErrorJumpRatio.toFixed(1)}x, bad_proj_cert=false`,
      t0,
    )
  }

  // Gate 3: Part 2 Continuous 84-Step Scale-Doubling RG Flow & Exact Anisotropy Contraction
  {
    const t0 = performance.now()
    const p2 = ts.part2
    const r2 = rust.part2_rg_flow_84
    assert(p2.nRgSteps === 84 && r2.n_rg_steps === 84, 'N_RG = 84')
    assert(p2.steps.length === 85 && r2.steps.length === 85, '85 flow points (n = 0..84)')
    assert(p2.all85PointsCertified && r2.all_85_points_certified, 'All 85 RG points certified')
    assert(p2.direct3dSites10BohrBox > 3.5e76, 'Tier C literal site count > 3.5e76')
    assert(p2.algorithmicCompressionVsSteps > 4e74, 'Algorithmic step compression > 4e74x')
    assert(p2.d4OverZ3AnisotropyAdvantage84 > 3e50, 'D_4 over Z^3 advantage > 3e50x')
    assertClose(p2.d4StepContractionRatio, 0.0625, 1e-14, 'D_4 1/16 step contraction')
    assertClose(p2.z3StepContractionRatio, 0.25, 1e-14, 'Z^3 1/4 step contraction')
    assertClose(p2.alphaSAtMz, 0.118, 1e-6, 'alpha_s(M_Z) = 0.118')
    assertClose(p2.alphaEmIrBohr, ALPHA_EM_IR, 1e-12, 'alpha_em(84) = 1/137.035999084')

    assertClose(p2.scaleFactor2Pow84, r2.scale_factor_2_pow_84, PARITY_TOL, '2^84 parity')
    assertClose(p2.direct3dSites10BohrBox, r2.direct_3d_sites_10_bohr_box, PARITY_TOL, 'literal sites parity')
    assertClose(p2.alphaSAtMz, r2.alpha_s_at_mz, PARITY_TOL, 'alpha_s_at_mz parity')
    assertClose(p2.alphaEmUvPlanck, r2.alpha_em_uv_planck, PARITY_TOL, 'alpha_em_uv parity')
    assertClose(p2.alphaEmIrBohr, r2.alpha_em_ir_bohr, PARITY_TOL, 'alpha_em_ir parity')
    assertClose(p2.cAnisoD484, r2.c_aniso_d4_84, PARITY_TOL, 'c_aniso_d4_84 parity')
    assertClose(p2.cAnisoZ384, r2.c_aniso_z3_84, PARITY_TOL, 'c_aniso_z3_84 parity')
    assertClose(p2.epsCum84, r2.eps_cum_84, PARITY_TOL, 'eps_cum_84 parity')

    for (let i = 0; i < p2.steps.length; i++) {
      const tsS = at(p2.steps, i)
      const rsS = at(r2.steps, i)
      assert(tsS.n === rsS.n && tsS.regimeTag === rsS.regime_tag, `RG step ${i} tag parity`)
      assert(tsS.stepCertified && rsS.step_certified, `RG step ${i} certified`)
      assertClose(tsS.tEff, rsS.t_eff, PARITY_TOL, `RG[${i}] t_eff`)
      assertClose(tsS.gEff, rsS.g_eff, PARITY_TOL, `RG[${i}] g_eff`)
      assertClose(tsS.cAnisoD4, rsS.c_aniso_d4, PARITY_TOL, `RG[${i}] c_aniso_d4`)
      assertClose(tsS.epsCum, rsS.eps_cum, PARITY_TOL, `RG[${i}] eps_cum`)
      if (i > 0) {
        assert(tsS.epsCum >= at(p2.steps, i - 1).epsCum, `RG[${i}] eps_cum monotonic`)
      }
    }
    recordGate(
      'RUSTTN-G3',
      'Part 2: 84-step scale-doubling RG flow (ell_P -> a_0), D_4/Z^3 scaling, & < 1e-9 parity',
      `comp=${p2.algorithmicCompressionVsSteps.toExponential(2)}x, D4_adv=${p2.d4OverZ3AnisotropyAdvantage84.toExponential(2)}x, eps_cum=${p2.epsCum84.toFixed(6)}, r_66=${p2.qcdStepN66LengthFm.toFixed(2)} fm`,
      t0,
    )
  }

  // Gate 4: Part 3 Live H, He, H_2^+, H_2 Spectra from n = 84 D_4 Operator & TS-vs-Rust Parity
  {
    const t0 = performance.now()
    const p3 = ts.part3
    const r3 = rust.part3_atoms_and_molecules
    assert(p3.d4GaussResidual < 1e-14 && p3.z3GaussResidual < 1e-14, 'Gauss residuals < 1e-14')
    assert(p3.hMaxFullLatticeResidual < 1e-12, 'H full-lattice eigen residual < 1e-12')
    const minIsoGain = ALLOW_SMOKE ? 2.0 : 8.0
    assert(p3.d4IsotropyGainOverZ3 > minIsoGain, `Expected D_4 isotropy gain > ${minIsoGain}x`)
    assert(p3.hD4E1s < p3.hD4E2s && p3.hD4E2s < p3.hD4E2p && p3.hD4E2p < 0.0, 'H D_4 bound ordering')

    assert(p3.heCoulombRepulsionShift > 4.0, 'He live e-e Coulomb repulsion shift > 4.0')
    assert(p3.hePauliSingletTripletSplit > 3.0, 'He Pauli singlet-triplet split > 3.0')
    assert(p3.heFirstIonizationEnergy > p3.hSliceIonizationEnergy, 'IE_1(He) > IE_1(H)')
    assert(p3.heSingletDoubleOcc > 0.5 && p3.heTripletDoubleOcc === 0.0, 'He double occupancy & Pauli 0')

    assert(p3.h2PlusREq >= 1 && p3.h2PlusREq < 6, 'H_2^+ interior minimum')
    assert(p3.h2PlusDissociationEnergy > 0.5 && p3.h2PlusInnerWallBarrier > 0.5, 'H_2^+ bonding well')
    assert(p3.h2PlusAntibondGapEq > 1.0, 'H_2^+ antibonding gap > 1.0')

    assert(p3.h2REq >= 1 && p3.h2REq < 6, 'H_2 interior covalent minimum')
    assert(p3.h2SingletDissociationEnergy > 0.3 && p3.h2SingletInnerWallBarrier > 0.3, 'H_2 bonding well')
    assert(p3.h2TripletIsUnbound && r3.h2_triplet_is_unbound, 'H_2 Pauli triplet ^3 Sigma_u^+ unbound')
    assert(p3.h2SingletTripletSplitEq > 0.7, 'H_2 singlet-triplet splitting > 0.7')

    assertClose(p3.d4PotRelAnisotropyR3, r3.d4_pot_rel_anisotropy_r3, PARITY_TOL, 'P3 d4 aniso')
    assertClose(p3.d4IsotropyGainOverZ3, r3.d4_isotropy_gain_over_z3, PARITY_TOL, 'P3 isotropy gain')
    assertClose(p3.hD4E1s, r3.h_d4_e_1s, PARITY_TOL, 'P3 H 1s')
    assertClose(p3.hD4E2s, r3.h_d4_e_2s, PARITY_TOL, 'P3 H 2s')
    assertClose(p3.hD4E2p, r3.h_d4_e_2p, PARITY_TOL, 'P3 H 2p')
    assertClose(p3.heSinglet1s2Energy, r3.he_singlet_1s2_energy, PARITY_TOL, 'P3 He ^1S')
    assertClose(p3.heTriplet1s2sEnergy, r3.he_triplet_1s2s_energy, PARITY_TOL, 'P3 He ^3S')
    assertClose(p3.heCoulombRepulsionShift, r3.he_coulomb_repulsion_shift, PARITY_TOL, 'P3 He dE_ee')
    assertClose(p3.h2PlusDissociationEnergy, r3.h2_plus_dissociation_energy, PARITY_TOL, 'P3 H2+ D_e')
    assertClose(p3.h2SingletDissociationEnergy, r3.h2_singlet_dissociation_energy, PARITY_TOL, 'P3 H2 D_e')
    assertClose(p3.h2SingletTripletSplitEq, r3.h2_singlet_triplet_split_eq, PARITY_TOL, 'P3 H2 split')
    assert(p3.curve.length === r3.curve.length, 'P3 curve length parity')
    for (let i = 0; i < p3.curve.length; i++) {
      const tc = at(p3.curve, i)
      const rc = at(r3.curve, i)
      assert(tc.r === rc.r, `curve[${i}] r`)
      assert(tc.h2TripletDoubleOcc === 0.0 && rc.h2_triplet_double_occ === 0.0, `curve[${i}] triplet occ = 0`)
      assertClose(tc.eH2PlusBonding, rc.e_h2_plus_bonding, PARITY_TOL, `curve[${i}] H2+`)
      assertClose(tc.eH2Singlet, rc.e_h2_singlet, PARITY_TOL, `curve[${i}] H2 singlet`)
      assertClose(tc.eH2Triplet, rc.e_h2_triplet, PARITY_TOL, `curve[${i}] H2 triplet`)
    }
    recordGate(
      'RUSTTN-G4',
      'Part 3: Live H, He, H_2^+, H_2 spectra from n = 84 D_4 operator & < 1e-9 parity',
      `D4_iso=${p3.d4IsotropyGainOverZ3.toFixed(3)}x, He_split=${p3.hePauliSingletTripletSplit.toFixed(3)}, H2+_De=${p3.h2PlusDissociationEnergy.toFixed(3)}, H2_De=${p3.h2SingletDissociationEnergy.toFixed(3)}, triplet_unbound=true`,
      t0,
    )
  }

  // Gate 5: Constructive Lean 4.35.0 & Rust Static Source Integrity
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean file: ${LEAN_PATH}`)
    const leanSrc = readFileSync(LEAN_PATH, 'utf8')
    const leanLines = leanSrc.split('\n')
    assert(leanLines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
    const head60 = leanLines.slice(0, 60).join('\n')
    assert(head60.includes('Scope:') && head60.includes('Does not prove:'), 'Lean top 60 lines need Scope:/Does not prove:')
    assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')

    const stripped = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--[^\n]*/g, '')
    for (const bad of [
      /\bsorry\b/,
      /\badmit\b/,
      /\baxiom\b/,
      /\bopaque\b/,
      /\bnative_decide\b/,
      /\bunsafe\b/,
      /\bimplemented_by\b/,
      /\blemma\b/,
      /\bopen\s+Classical\b/,
      /^\s*import\s+Mathlib\s*$/m,
    ]) {
      assert(!bad.test(stripped), `Lean file matched forbidden pattern: ${bad}`)
    }
    const pubThms = [...stripped.matchAll(/^(?!private\s+)theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1])
    const expectedThms = [
      'thm_rusttn_isometric_block_decimation_rayleigh_and_schur_error_bound',
      'thm_rusttn_scale_doubling_84_step_compression_and_tier_c_ceiling',
      'thm_rusttn_d4_o_a4_vs_z3_o_a2_rg_anisotropy_suppression',
      'thm_rusttn_helium_two_electron_pauli_exclusion_and_coulomb_repulsion',
      'thm_rusttn_h2_covalent_bonding_minimum_and_pauli_triplet_repulsion',
    ]
    assert(
      pubThms.length === 5 && expectedThms.every((n) => pubThms.includes(n)),
      `Expected exact 5 public thm_rusttn_* theorems, found: ${pubThms.join(', ')}`,
    )

    assert(existsSync(RUST_SRC_PATH), `Missing Rust src: ${RUST_SRC_PATH}`)
    const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
    const rustCode = rustSrc.replace(/\/\/[^\n]*/g, '')
    assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust missing #![forbid(unsafe_code)]')
    assert(rustSrc.includes('#![deny(warnings)]'), 'Rust missing #![deny(warnings)]')
    assert(!/\bHashMap\b|\bHashSet\b/.test(rustCode), 'Rust must not use HashMap or HashSet')

    recordGate(
      'RUSTTN-G5',
      'Constructive Lean 4.35.0 (5 thm_rusttn_*) & Rust source integrity',
      'module line 1, 5/5 thm_rusttn_* clean, 0 banned tokens, Rust forbid(unsafe_code)+deny(warnings)+0 HashMap',
      t0,
    )
  }

  // Gate 6: Dossier Prose Hygiene, Private-Path Scan, & Verbatim Dossier Sync Gate
  {
    const t0 = performance.now()
    assert(existsSync(DOSSIER_PATH), `Missing dossier: ${DOSSIER_PATH}`)
    const dossier = readFileSync(DOSSIER_PATH, 'utf8')
    assert(!dossier.includes('\u2014'), 'Dossier must contain ZERO em-dashes')
    const proseOnly = dossier.replace(/`[^`]*`/g, '')
    assert(!proseOnly.includes(';'), 'Dossier must contain ZERO semicolons in prose')
    for (const line of dossier.split('\n')) {
      if (/^#{1,6}\s+/.test(line)) {
        assert(!line.includes(','), `Dossier heading must contain ZERO commas: ${line}`)
      }
    }
    assert(!/\b(Phase\s+\d|Frontier\s+\d|WP-\d|FP-\d)\b/i.test(dossier), 'Dossier must have 0 phase/frontier/WP tags')

    // Verbatim dossier sync gate against results-full.json
    const f1 = rustFull.part1_exact_ttn
    const f2 = rustFull.part2_rg_flow_84
    const f3 = rustFull.part3_atoms_and_molecules
    const syncTokens = [
      f1.aggressive_error_jump_ratio.toFixed(2),
      f2.eps_cum_84.toFixed(6),
      f2.qcd_step_n66_length_fm.toFixed(6),
      f2.bohr_step_n84_in_a0.toFixed(6),
      f3.d4_isotropy_gain_over_z3.toFixed(6),
      Math.abs(f3.h_d4_e_1s).toFixed(6),
      Math.abs(f3.he_singlet_1s2_energy).toFixed(6),
      f3.he_coulomb_repulsion_shift.toFixed(6),
      f3.he_pauli_singlet_triplet_split.toFixed(6),
      f3.h2_plus_dissociation_energy.toFixed(6),
      f3.h2_singlet_dissociation_energy.toFixed(6),
      f3.h2_singlet_triplet_split_eq.toFixed(6),
      'thm_rusttn_isometric_block_decimation_rayleigh_and_schur_error_bound',
      'thm_rusttn_scale_doubling_84_step_compression_and_tier_c_ceiling',
      'thm_rusttn_d4_o_a4_vs_z3_o_a2_rg_anisotropy_suppression',
      'thm_rusttn_helium_two_electron_pauli_exclusion_and_coulomb_repulsion',
      'thm_rusttn_h2_covalent_bonding_minimum_and_pauli_triplet_repulsion',
    ]
    for (const tok of syncTokens) {
      assert(dossier.includes(tok), `Dossier verbatim sync missing token: ${tok}`)
    }

    const ownedFiles = [
      'code/proof/Vibe/RenormalizedUStarTTNAndMultiscaleAtoms.lean',
      'code/compute/physics/renormalized-u-star-ttn-rust/Cargo.toml',
      'code/compute/physics/renormalized-u-star-ttn-rust/src/main.rs',
      'code/compute/physics/renormalized-u-star-ttn-rust/results-smoke.json',
      'code/compute/physics/renormalized-u-star-ttn-rust/results-full.json',
      'code/physics/renormalized-u-star-ttn-and-multiscale-atoms.ts',
      'test/verify/renormalized-u-star-ttn-and-multiscale-atoms.ts',
      'note/renormalized-u-star-ttn-and-multiscale-atoms.md',
    ]
    const leaks = scanOwnedFilesForPrivateLeaks(REPO_ROOT, ownedFiles)
    assert(leaks.length === 0, `Private-path leak(s) detected: ${leaks.join(', ')}`)
    recordGate(
      'RUSTTN-G6',
      'Dossier prose hygiene, verbatim sync gate, & 0 private leaks across 8 owned files',
      `0 em-dashes, 0 semicolons, 0 comma-headings, ${syncTokens.length}/${syncTokens.length} verbatim sync tokens, 0 leaks`,
      t0,
    )
  }

  // Gate 7: 10/10 Live Perturbed-Computation Negative-Control Mutants Killed (0 survivors)
  {
    const t0 = performance.now()
    const baseP1 = ts.part1
    const baseP2 = ts.part2

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'non-unitary-isometry-scaling',
        description: 'Scaling block isometry W by 1.05x breaks W^T W = I and full-chi energy parity',
        run: () => {
          const m1 = runPart1ExactTtnDecimation({ scaleIsometryNonUnit: true })
          assertMutantRejected(
            () => m1.maxIsometryErrAll < 1e-13 && m1.maxFullChiEnergyErr < 1e-12,
            'M01-non-unitary-isometry',
          )
        },
      },
      {
        id: 'M02',
        name: 'bad-projector-high-energy-selection',
        description: 'Keeping highest local eigenstates instead of lowest violates Delta_gap > 0 certification',
        run: () => {
          const m1 = runPart1ExactTtnDecimation({ keepHighestBadProjector: true })
          assertMutantRejected(() => m1.allCertifiedBoundsHold, 'M02-bad-projector')
        },
      },
      {
        id: 'M03',
        name: 'underestimate-schur-complement-bound',
        description: 'Shrinking Schur-complement eps_n by 1e-4 violates 0 <= E_TTN - E_exact <= sum eps_n',
        run: () => {
          const m1 = runPart1ExactTtnDecimation({ shrinkErrorBoundMutant: true })
          assertMutantRejected(() => m1.allCertifiedBoundsHold, 'M03-shrunk-schur-bound')
        },
      },
      {
        id: 'M04',
        name: 'downgrade-d4-rg-anisotropy-to-z3-rate',
        description: 'Downgrading D_4 O(a^4) contraction to 2^{-2n} destroys 1/16 step ratio and 4^84 advantage',
        run: () => {
          const m2 = runPart284StepRgFlow(baseP1, { downgradeD4ToZ3Decay: true })
          assertMutantRejected(
            () => Math.abs(m2.d4StepContractionRatio - 0.0625) < 1e-6 && m2.d4OverZ3AnisotropyAdvantage84 > 1e10,
            'M04-d4-rg-decay',
          )
        },
      },
      {
        id: 'M05',
        name: 'flip-qcd-two-loop-beta-sign',
        description: 'Flipping 2-loop SU(3) beta-function sign destroys alpha_s(M_Z) = 0.1180 asymptotic freedom',
        run: () => {
          const m2 = runPart284StepRgFlow(baseP1, { flipQcdBetaSign: true })
          assertMutantRejected(() => Math.abs(m2.alphaSAtMz - 0.118) < 1e-3, 'M05-qcd-beta-sign')
        },
      },
      {
        id: 'M06',
        name: 'zero-ir-n84-gauge-coupling',
        description: 'Zeroing n = 84 g_eff kills atomic Hydrogen binding and molecular H_2 dissociation',
        run: () => {
          const m2 = runPart284StepRgFlow(baseP1, { zeroIrGaugeCoupling: true })
          const m3 = runPart3MultiscaleAtomsAndMolecules(m2, { smoke: true })
          assertMutantRejected(
            () => m3.hD4E1s < -5.0 && m3.h2SingletDissociationEnergy > 0.1,
            'M06-zero-ir-coupling',
          )
        },
      },
      {
        id: 'M07',
        name: 'replace-d4-atom-stencil-with-z3',
        description: 'Replacing 3D D_4 stencil with Z^3 collapses Gauss-potential isotropy gain to 1.0x',
        run: () => {
          const m3 = runPart3MultiscaleAtomsAndMolecules(baseP2, { smoke: true, replaceD4WithZ3Atom: true })
          assertMutantRejected(() => m3.d4IsotropyGainOverZ3 > 1.5, 'M07-d4-atom-isotropy')
        },
      },
      {
        id: 'M08',
        name: 'corrupt-3d-gauss-poisson-potential',
        description: 'Perturbing 3D Gauss-Poisson solution breaks discrete divergence residual < 1e-14',
        run: () => {
          const m3 = runPart3MultiscaleAtomsAndMolecules(baseP2, { smoke: true, corruptGaussPoisson: true })
          assertMutantRejected(() => m3.d4GaussResidual < 1e-14, 'M08-gauss-residual')
        },
      },
      {
        id: 'M09',
        name: 'disable-live-electron-electron-repulsion',
        description: 'Turning off V_ee collapses Helium live Coulomb repulsion shift to 0.0',
        run: () => {
          const m3 = runPart3MultiscaleAtomsAndMolecules(baseP2, { smoke: true, disableEeRepulsion: true })
          assertMutantRejected(() => m3.heCoulombRepulsionShift > 0.5, 'M09-he-coulomb-repulsion')
        },
      },
      {
        id: 'M10',
        name: 'remove-pauli-antisymmetry-and-nuclear-repulsion',
        description: 'Dropping Pauli antisymmetry and V_nn collapses singlet-triplet splitting and inner-wall barrier',
        run: () => {
          const m3 = runPart3MultiscaleAtomsAndMolecules(baseP2, {
            smoke: true,
            removePauliAntisymmetry: true,
            zeroNuclearRepulsion: true,
          })
          assertMutantRejected(
            () =>
              m3.hePauliSingletTripletSplit > 0.5 &&
              m3.h2SingletInnerWallBarrier > 0.1 &&
              m3.h2TripletIsUnbound,
            'M10-pauli-and-vnn',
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
      'RUSTTN-G7',
      'Live perturbed-computation negative-control mutant suite (0 JSON-tamper)',
      `${suite.killed}/${suite.total} live mutants killed (${suite.survived} survived)`,
      t0,
    )
  }

  // Gate 8: Wall-Clock (< 5 s) & RSS (< 256 MB) Budget
  {
    const t0 = performance.now()
    const wallMs = performance.now() - START_MS
    const rssBytes = process.memoryUsage().rss
    const rssMb = rssBytes / (1024 * 1024)
    assert(wallMs < MAX_WALL_MS, `Runtime ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
    assert(rssBytes < MAX_RSS_BYTES, `RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)
    recordGate(
      'RUSTTN-G8',
      'Wall-clock (< 5 s) and RSS memory (< 256 MB) resource budget',
      `total wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`,
      t0,
    )
  }

  console.log(`\nALL 8/8 GATES PASSED (FAIL-CLOSED, mode=${ALLOW_SMOKE ? 'smoke' : 'full'}).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
