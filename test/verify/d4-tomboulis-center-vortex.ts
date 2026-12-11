// =================================================================================================
// SELF-DUAL 24-CELL TOMBOULIS CENTER-VORTEX PERCOLATION ON 4D D_4 VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins + local TS mirror + mutant harness, zero external packages),
// strictly deterministic (zero Math.random), strict TypeScript clean (--strict
// --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters), zero cwd dependence
// (import.meta.url), fast (< 10 s, < 350 MB RSS), fail-closed, supporting both full mode and
// `--allow-smoke`, ending with `export {}`.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning test/verify/d4-tomboulis-center-vortex.ts
//   npx tsx --no-warnings=ExperimentalWarning test/verify/d4-tomboulis-center-vortex.ts --allow-smoke
// =================================================================================================

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  D4_VS_Z4_EXACT_CONSTANTS,
  SELF_DUAL_M,
  auditCohomology,
  buildD4Complex,
  checkTomboulisRpSpectrum,
  computeChessboardTable,
  evalSinglePlaqSu2,
  evaluateTierCRgCountermodels,
  verifyD4SelfDuality,
  verifySu2DecompositionParity,
} from '../../code/compute/physics/d4-tomboulis-center-vortex'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

export const VERIFIER_METADATA = {
  id: 'd4-tomboulis-center-vortex',
  strictStandalone: true,
  maxWallMs: 10_000,
  maxRssMb: 350,
} as const

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '../..')

const ALLOW_SMOKE = process.argv.includes('--allow-smoke')
const RUST_DIR = path.join(ROOT, 'code/compute/physics/d4-tomboulis-center-vortex-rust')
const JSON_PATH = path.join(RUST_DIR, ALLOW_SMOKE ? 'results-smoke.json' : 'results-full.json')
const SMOKE_JSON_PATH = path.join(RUST_DIR, 'results-smoke.json')
const FULL_JSON_PATH = path.join(RUST_DIR, 'results-full.json')
const CARGO_PATH = path.join(RUST_DIR, 'Cargo.toml')
const RUST_SRC_PATH = path.join(RUST_DIR, 'src/main.rs')
const TS_MIRROR_PATH = path.join(ROOT, 'code/compute/physics/d4-tomboulis-center-vortex.ts')
const LEAN_PATH = path.join(ROOT, 'code/proof/Vibe/D4TomboulisCenterVortex.lean')
const NOTE_PATH = path.join(ROOT, 'note/d4-tomboulis-center-vortex.md')

let passedChecks = 0
function check(label: string, cond: boolean, detail?: string): void {
  if (!cond) {
    throw new Error(`FAIL [${label}]${detail ? `: ${detail}` : ''}`)
  }
  passedChecks++
}

function assertClose(label: string, actual: number, expected: number, tol = 1e-9): void {
  const err = Math.abs(actual - expected)
  if (!Number.isFinite(actual) || !Number.isFinite(expected) || err > tol) {
    throw new Error(
      `PARITY FAIL [${label}]: actual=${actual} expected=${expected} |diff|=${err.toExponential(3)} > tol=${tol.toExponential(3)}`,
    )
  }
  passedChecks++
}

interface RustChessboardRow {
  beta_d4: number
  beta_z4_matched_g0: number
  d4_r_neg_single_plaq: number
  z4_r_neg_matched_g0: number
  d4_single_plaq_mean_abs_w: number
  d4_cage_action_matched_g0: number
  z4_cage_action_matched_g0: number
  cage_boltzmann_enhancement_d4_over_z4: number
  jensen_f_vortex_upper_bound_trivial: number
}

interface RustMcPoint {
  label: string
  beta: number
  kappa_higgs: number
  plaq_hot: number
  plaq_hot_err: number
  plaq_cold: number
  plaq_cold_err: number
  hot_cold_sigma: number
  plaq_mean: number
  plaq_err: number
  tau_int_plaq: number
  rho_thin_vortex: number
  rho_thin_monopole: number
  rho_mcg_vortex: number
  rho_mcg_vortex_err: number
  mcg_functional_r: number
  mcg_bianchi_violations: number
  largest_cluster_fraction: number
  largest_cluster_fraction_err: number
  percolation_fraction: number
  w_full: number[]
  w_full_err: number[]
  w_proj: number[]
  w_proj_err: number[]
  chi_22_full: number | null
  chi_22_full_err: number | null
  chi_22_proj: number | null
  chi_22_proj_err: number | null
  center_dominance_ratio: number | null
  eff_decay_12_full: number | null
  eff_decay_12_proj: number | null
  eff_decay_12_center_ratio: number | null
  f_vortex: number
  f_vortex_err: number
  f_vortex_ti_crosscheck: number
  z_ratio_minus_over_plus: number
  z_ratio_err: number
  min_stage_ess_frac: number
  jensen_f_upper_live: number
}

interface RustOutput {
  schema: string
  mode: string
  prng: string
  zero_unsafe_code: boolean
  zero_hashmap: boolean
  elapsed_seconds: number
  epistemic_boundaries: {
    d4_self_duality_bijection_exact: boolean
    z2_cohomology_and_bianchi_exact: boolean
    tomboulis_rp_vortex_free_energy_nonneg_unconditional: boolean
    d4_minimal_vortex_cage_action_strictly_below_z4_at_matched_g0: boolean
    live_l4_confining_percolation_and_z_ratio_near_one: boolean
    live_l4_higgs_control_suppresses_z_ratio: boolean
    total_mcg_bianchi_violations: number
    max_hot_cold_sigma: number
    all_scale_beta_to_infinity_vortex_rg_flow_proved: boolean
    continuum_4d_ym_mass_gap_proved: boolean
  }
  part1_self_duality_and_cohomology: {
    self_duality: {
      q_orth_max_err: number
      q_sq_identity_max_err: number
      q_det: number
      m_det_exact: number
      mapped_count: number
      axial_dual_count: number
      spinor_dual_count: number
      distinct_dual_count: number
      all_dual_norm_sq_one: boolean
      all_dual_pairing_integer: boolean
      gram_ratio_half_max_err: number
    }
    cellular_cohomology_l4: {
      l: number
      n_sites: number
      n_links: number
      n_tris: number
      n_tets: number
      n_16cells: number
      euler_characteristic: number
      d1_d0_violations: number
      d2_d1_violations: number
      d1_omega0_violations: number
      d1_omega1_violations: number
      d2_twist_eta_violations: number
      twist_support_size: number
      sigma_cycle_size: number
      sigma_boundary_violations: number
      eta_sigma_pairing_mod2: number
      eta_is_non_coboundary: boolean
      pure_reflection_orbits_count: number
      pure_reflection_orbit_size: number
      reflection_translation_orbits_count: number
      reflection_translation_orbit_size: number
      rhombus_planes_count: number
      all_triangles_in_two_unit_cubes: boolean
    }
  }
  part2_tomboulis_decomposition_and_chessboard: {
    decomposition_parity: {
      plaq_sign_flip_max_err: number
      monopole_invariance_violations: number
      twisted_action_cohomology_shift_err: number
      mcg_bianchi_violations: number
      mcg_functional_r_before: number
      mcg_functional_r_after: number
    }
    d4_vs_z4_exact_constants: {
      d4_links_per_site: number
      z4_links_per_site: number
      d4_plaqs_per_site: number
      z4_plaqs_per_site: number
      d4_edges_per_plaq: number
      z4_edges_per_plaq: number
      d4_plaqs_per_link_cage_size: number
      z4_plaqs_per_link_cage_size: number
      d4_unit_cubes_per_plaq: number
      z4_unit_cubes_per_plaq: number
      d4_pure_reflection_orbits: number
      z4_pure_reflection_orbits: number
      d4_reflection_translation_orbits: number
      z4_reflection_translation_orbits: number
      d4_hexagonal_2plane_classes: number
      tree_level_beta_ratio_d4_over_z4: number
      minimal_cage_action_ratio_d4_over_z4: number
      minimal_cage_embedding_cube_density_ratio_d4_over_z4: number
      unit_cube_sharing_ratio_d4_over_z4: number
      one_loop_equipartition_c1_d4: number
      one_loop_equipartition_c1_z4: number
    }
    chessboard_comparison_table: RustChessboardRow[]
  }
  part3_live_l4_d4_mc: {
    lattice_l: number
    pure_ym_sweep: RustMcPoint[]
    higgs_broken_controls: RustMcPoint[]
  }
}

async function main(): Promise<void> {
  const t0 = performance.now()
  const raw = fs.readFileSync(JSON_PATH, 'utf8')
  const data = JSON.parse(raw) as RustOutput

  // ===============================================================================================
  // GATE 1: SCHEMA, EPISTEMIC HONESTY, AND STATIC RUST / TS / LEAN / NOTE HYGIENE
  // ===============================================================================================
  check('schema.exact', data.schema === 'vibe.d4_tomboulis_center_vortex.v1')
  check('mode.matches_flag', data.mode === (ALLOW_SMOKE ? 'smoke' : 'full'))
  check('prng.candid_splitmix64', data.prng === 'deterministic_splitmix64_fixed_seed')
  check('flags.safe_and_deterministic', data.zero_unsafe_code && data.zero_hashmap)

  const eb = data.epistemic_boundaries
  check('epistemic.tier_a_flags', eb.d4_self_duality_bijection_exact && eb.z2_cohomology_and_bianchi_exact)
  check(
    'epistemic.rp_and_cage',
    eb.tomboulis_rp_vortex_free_energy_nonneg_unconditional &&
      eb.d4_minimal_vortex_cage_action_strictly_below_z4_at_matched_g0,
  )
  check('epistemic.live_confining_b120', eb.live_l4_confining_percolation_and_z_ratio_near_one === true)
  check('epistemic.live_higgs_suppressed', eb.live_l4_higgs_control_suppresses_z_ratio === true)
  check('epistemic.zero_bianchi_violations', eb.total_mcg_bianchi_violations === 0)
  check('epistemic.hot_cold_thermalized', eb.max_hot_cold_sigma <= 3.0, `max=${eb.max_hot_cold_sigma}`)
  check('epistemic.tier_c_rg_open', eb.all_scale_beta_to_infinity_vortex_rg_flow_proved === false)
  check('epistemic.tier_c_mass_gap_open', eb.continuum_4d_ym_mass_gap_proved === false)

  const rustSrc = fs.readFileSync(RUST_SRC_PATH, 'utf8')
  const cargoSrc = fs.readFileSync(CARGO_PATH, 'utf8')
  const tsMirrorSrc = fs.readFileSync(TS_MIRROR_PATH, 'utf8')
  const leanSrc = fs.readFileSync(LEAN_PATH, 'utf8')
  const noteSrc = fs.readFileSync(NOTE_PATH, 'utf8')

  check('rust.forbid_unsafe', rustSrc.includes('#![forbid(unsafe_code)]'))
  check('rust.deny_warnings', rustSrc.includes('#![deny(warnings)]'))
  const rustCodeOnly = rustSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  check('rust.no_hashmap', !/\bHashMap\b|\bHashSet\b/.test(rustCodeOnly))
  const curatedRustDeps = new Set([
    'vibe-core',
    'serde',
    'serde_json',
    'nalgebra',
    'faer',
    'num-complex',
    'num-bigint',
    'num-rational',
    'num-traits',
    'half',
    'rand',
    'rand_chacha',
    'rayon',
    'clap',
    'sha2',
  ])
  const depLines: string[] = []
  let inDepsSection = false
  for (const rawLine of cargoSrc.split('\n')) {
    const line = rawLine.trim()
    if (line.startsWith('[')) {
      inDepsSection = line === '[dependencies]'
      continue
    }
    if (!inDepsSection || line.length === 0 || line.startsWith('#')) {
      continue
    }
    const keyMatch = /^([A-Za-z0-9_-]+)\s*(?:\.workspace)?\s*=/.exec(line)
    if (keyMatch && keyMatch[1]) {
      depLines.push(keyMatch[1])
    }
  }
  const disallowedDeps = depLines.filter((k) => !curatedRustDeps.has(k))
  check(
    'rust.curated_standard_deps',
    depLines.length > 0 && disallowedDeps.length === 0,
    disallowedDeps.length > 0 ? `disallowed deps: ${disallowedDeps.join(', ')}` : `deps=${depLines.join(',')}`,
  )

  const tsCodeOnly = tsMirrorSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n')
  check('ts.no_math_random', !/\bMath\.random\b/.test(tsCodeOnly))

  check('lean.module_line1', leanSrc.startsWith('module\n'))
  check(
    'lean.no_forbidden_tokens',
    !/\bsorry\b|\badmit\b|\baxiom\b|\bopaque\b|\bnative_decide\b|\bopen Classical\b|\blemma\b|\bunsafe\b|\bimplemented_by\b/.test(
      leanSrc,
    ),
  )
  check('lean.no_blanket_mathlib', !/^\s*(public\s+)?import Mathlib\s*$/m.test(leanSrc))
  const leanLines = leanSrc.split('\n')
  const docCloseIdx = leanLines.findIndex((l) => l.trim() === '-/')
  check('lean.doc_close_under_58', docCloseIdx > 0 && docCloseIdx + 1 < 58, `closes at line ${docCloseIdx + 1}`)
  check('lean.has_scope_and_does_not_prove', leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'))
  check('lean.genuine_jensen_helper', leanSrc.includes('finite_ensemble_jensen_exp') && leanSrc.includes('Real.add_one_le_exp'))
  check('lean.full_4x4_det', leanSrc.includes('def det4Int') && leanSrc.includes('det4Int selfDualM = 4'))
  const expectedHeadlines = [
    'thm_dtcv_d4_self_duality_orthogonal_matrix',
    'thm_dtcv_z2_center_vortex_gauge_invariance_and_bianchi',
    'thm_dtcv_tomboulis_rp_vortex_free_energy_positivity',
    'thm_dtcv_d4_vs_z4_vortex_chessboard_sufficiency_bound',
    'thm_dtcv_tier_c_vortex_rg_flow_independence',
  ]
  const thmMatches = leanSrc.match(/^theorem thm_dtcv_[a-z0-9_]+/gm) ?? []
  check('lean.five_headlines', thmMatches.length === 5, `found ${thmMatches.length}`)
  for (const name of expectedHeadlines) {
    check(`lean.headline_${name}`, leanSrc.includes(`theorem ${name}`))
  }

  const privateRe = /\/Users\/|\.worktree\/|note\/project\/|mac-mini|MacBook/
  check('hygiene.no_private_code', !privateRe.test(rustSrc + tsMirrorSrc + leanSrc + noteSrc))
  check('hygiene.no_private_json', !privateRe.test(raw))
  if (fs.existsSync(SMOKE_JSON_PATH)) {
    check('hygiene.no_private_smoke', !privateRe.test(fs.readFileSync(SMOKE_JSON_PATH, 'utf8')))
  }
  if (fs.existsSync(FULL_JSON_PATH)) {
    check('hygiene.no_private_full', !privateRe.test(fs.readFileSync(FULL_JSON_PATH, 'utf8')))
  }

  // ===============================================================================================
  // GATE 2: PART 1 - SELF-DUALITY Q AND L = 4 CELLULAR COHOMOLOGY TS <-> RUST PARITY
  // ===============================================================================================
  const tsSd = verifyD4SelfDuality()
  const rSd = data.part1_self_duality_and_cohomology.self_duality
  check('p1.ts_sd_valid', tsSd.valid)
  assertClose('p1.sd.q_orth', tsSd.qOrthMaxErr, rSd.q_orth_max_err, 1e-14)
  assertClose('p1.sd.q_sq', tsSd.qSqIdentityMaxErr, rSd.q_sq_identity_max_err, 1e-14)
  assertClose('p1.sd.q_det', tsSd.qDet, rSd.q_det, 1e-14)
  check(
    'p1.sd.counts',
    tsSd.mDetExact === 4 &&
      rSd.m_det_exact === 4 &&
      tsSd.mappedCount === 24 &&
      rSd.mapped_count === 24 &&
      tsSd.distinctDualCount === 24 &&
      rSd.distinct_dual_count === 24 &&
      tsSd.axialDualCount === 8 &&
      rSd.axial_dual_count === 8 &&
      tsSd.spinorDualCount === 16 &&
      rSd.spinor_dual_count === 16 &&
      rSd.all_dual_norm_sq_one &&
      rSd.all_dual_pairing_integer,
  )
  assertClose('p1.sd.gram_half', tsSd.gramRatioHalfMaxErr, rSd.gram_ratio_half_max_err, 1e-14)

  const cx = buildD4Complex(4)
  const tsCoh = auditCohomology(cx)
  const rCoh = data.part1_self_duality_and_cohomology.cellular_cohomology_l4
  check(
    'p1.coh.cells',
    cx.vol === 128 &&
      cx.nLinks === 1536 &&
      cx.nTris === 4096 &&
      cx.nTets === 3072 &&
      cx.n16Cells === 384 &&
      rCoh.n_sites === 128 &&
      rCoh.n_links === 1536 &&
      rCoh.n_tris === 4096 &&
      rCoh.n_tets === 3072 &&
      rCoh.n_16cells === 384,
  )
  check('p1.coh.euler_zero', tsCoh.eulerCharacteristic === 0 && rCoh.euler_characteristic === 0)
  check(
    'p1.coh.zero_violations',
    tsCoh.d1D0Violations === 0 &&
      rCoh.d1_d0_violations === 0 &&
      tsCoh.d2D1Violations === 0 &&
      rCoh.d2_d1_violations === 0 &&
      tsCoh.d1Omega0Violations === 0 &&
      rCoh.d1_omega0_violations === 0 &&
      tsCoh.d1Omega1Violations === 0 &&
      rCoh.d1_omega1_violations === 0 &&
      tsCoh.d2TwistEtaViolations === 0 &&
      rCoh.d2_twist_eta_violations === 0 &&
      tsCoh.sigmaBoundaryViolations === 0 &&
      rCoh.sigma_boundary_violations === 0,
  )
  check(
    'p1.coh.twist_non_coboundary',
    tsCoh.twistSupportSize === 64 &&
      rCoh.twist_support_size === 64 &&
      tsCoh.sigmaCycleSize === 32 &&
      rCoh.sigma_cycle_size === 32 &&
      tsCoh.etaSigmaPairingMod2 === 1 &&
      rCoh.eta_sigma_pairing_mod2 === 1 &&
      tsCoh.etaIsNonCoboundary &&
      rCoh.eta_is_non_coboundary,
  )
  check(
    'p1.coh.orbits_and_cubes',
    tsCoh.pureReflectionOrbitsCount === 32 &&
      rCoh.pure_reflection_orbits_count === 32 &&
      tsCoh.pureReflectionOrbitSize === 128 &&
      rCoh.pure_reflection_orbit_size === 128 &&
      tsCoh.reflectionTranslationOrbitsCount === 4 &&
      rCoh.reflection_translation_orbits_count === 4 &&
      tsCoh.reflectionTranslationOrbitSize === 1024 &&
      rCoh.reflection_translation_orbit_size === 1024 &&
      rCoh.rhombus_planes_count === 16 &&
      tsCoh.allTrianglesInTwoUnitCubes &&
      rCoh.all_triangles_in_two_unit_cubes,
  )

  // ===============================================================================================
  // GATE 3: PART 2 - SU(2) -> SO(3) x Z_2 DECOMPOSITION AND D_4 VS Z^4 CHESSBOARD PARITY
  // ===============================================================================================
  const tsDec = verifySu2DecompositionParity(cx)
  const rDec = data.part2_tomboulis_decomposition_and_chessboard.decomposition_parity
  assertClose('p2.dec.plaq_flip', tsDec.plaqSignFlipMaxErr, rDec.plaq_sign_flip_max_err, 1e-13)
  assertClose(
    'p2.dec.cohom_shift',
    tsDec.twistedActionCohomologyShiftErr,
    rDec.twisted_action_cohomology_shift_err,
    1e-11,
  )
  check(
    'p2.dec.invariants',
    tsDec.monopoleInvarianceViolations === 0 &&
      rDec.monopole_invariance_violations === 0 &&
      tsDec.mcgBianchiViolations === 0 &&
      rDec.mcg_bianchi_violations === 0,
  )
  assertClose('p2.dec.mcg_r_before', tsDec.mcgFunctionalRBefore, rDec.mcg_functional_r_before, 1e-10)
  assertClose('p2.dec.mcg_r_after', tsDec.mcgFunctionalRAfter, rDec.mcg_functional_r_after, 1e-9)
  check('p2.dec.mcg_improves_r', tsDec.mcgFunctionalRAfter > tsDec.mcgFunctionalRBefore + 0.15)

  const rc = data.part2_tomboulis_decomposition_and_chessboard.d4_vs_z4_exact_constants
  check(
    'p2.const.integers',
    rc.d4_links_per_site === D4_VS_Z4_EXACT_CONSTANTS.d4LinksPerSite &&
      rc.z4_links_per_site === D4_VS_Z4_EXACT_CONSTANTS.z4LinksPerSite &&
      rc.d4_plaqs_per_site === D4_VS_Z4_EXACT_CONSTANTS.d4PlaqsPerSite &&
      rc.z4_plaqs_per_site === D4_VS_Z4_EXACT_CONSTANTS.z4PlaqsPerSite &&
      rc.d4_edges_per_plaq === D4_VS_Z4_EXACT_CONSTANTS.d4EdgesPerPlaq &&
      rc.z4_edges_per_plaq === D4_VS_Z4_EXACT_CONSTANTS.z4EdgesPerPlaq &&
      rc.d4_plaqs_per_link_cage_size === D4_VS_Z4_EXACT_CONSTANTS.d4PlaqsPerLinkCageSize &&
      rc.z4_plaqs_per_link_cage_size === D4_VS_Z4_EXACT_CONSTANTS.z4PlaqsPerLinkCageSize &&
      rc.d4_unit_cubes_per_plaq === D4_VS_Z4_EXACT_CONSTANTS.d4UnitCubesPerPlaq &&
      rc.z4_unit_cubes_per_plaq === D4_VS_Z4_EXACT_CONSTANTS.z4UnitCubesPerPlaq &&
      rc.d4_pure_reflection_orbits === D4_VS_Z4_EXACT_CONSTANTS.d4PureReflectionOrbits &&
      rc.z4_pure_reflection_orbits === D4_VS_Z4_EXACT_CONSTANTS.z4PureReflectionOrbits &&
      rc.d4_reflection_translation_orbits === D4_VS_Z4_EXACT_CONSTANTS.d4ReflectionTranslationOrbits &&
      rc.z4_reflection_translation_orbits === D4_VS_Z4_EXACT_CONSTANTS.z4ReflectionTranslationOrbits &&
      rc.d4_hexagonal_2plane_classes === D4_VS_Z4_EXACT_CONSTANTS.d4Hexagonal2PlaneClasses,
  )
  assertClose(
    'p2.const.beta_ratio',
    rc.tree_level_beta_ratio_d4_over_z4,
    D4_VS_Z4_EXACT_CONSTANTS.treeLevelBetaRatioD4OverZ4,
    1e-12,
  )
  assertClose(
    'p2.const.cage_ratio',
    rc.minimal_cage_action_ratio_d4_over_z4,
    D4_VS_Z4_EXACT_CONSTANTS.minimalCageActionRatioD4OverZ4,
    1e-12,
  )
  assertClose(
    'p2.const.embedding_cube_density',
    rc.minimal_cage_embedding_cube_density_ratio_d4_over_z4,
    D4_VS_Z4_EXACT_CONSTANTS.minimalCageEmbeddingCubeDensityRatioD4OverZ4,
    1e-12,
  )
  assertClose('p2.const.c1_d4', rc.one_loop_equipartition_c1_d4, D4_VS_Z4_EXACT_CONSTANTS.oneLoopEquipartitionC1D4, 1e-12)
  assertClose('p2.const.c1_z4', rc.one_loop_equipartition_c1_z4, D4_VS_Z4_EXACT_CONSTANTS.oneLoopEquipartitionC1Z4, 1e-12)

  const betas = [0.3, 0.5, 0.8, 1.2, 1.6, 2.0, 2.5, 3.5]
  const tsChess = computeChessboardTable(betas, cx.twistSupport.length)
  const rChess = data.part2_tomboulis_decomposition_and_chessboard.chessboard_comparison_table
  check('p2.chess.len', rChess.length === betas.length)
  for (let i = 0; i < betas.length; i++) {
    const tc = tsChess[i]!
    const rcRow = rChess[i]!
    assertClose(`p2.chess.${i}.d4_r_neg`, tc.d4RNegSinglePlaq, rcRow.d4_r_neg_single_plaq, 1e-11)
    assertClose(`p2.chess.${i}.z4_r_neg`, tc.z4RNegMatchedG0, rcRow.z4_r_neg_matched_g0, 1e-11)
    assertClose(`p2.chess.${i}.abs_w`, tc.d4SinglePlaqMeanAbsW, rcRow.d4_single_plaq_mean_abs_w, 1e-11)
    assertClose(`p2.chess.${i}.d4_cage`, tc.d4CageActionMatchedG0, rcRow.d4_cage_action_matched_g0, 1e-11)
    assertClose(`p2.chess.${i}.z4_cage`, tc.z4CageActionMatchedG0, rcRow.z4_cage_action_matched_g0, 1e-11)
    const relEnh =
      Math.abs(tc.cageBoltzmannEnhancementD4OverZ4 - rcRow.cage_boltzmann_enhancement_d4_over_z4) /
      tc.cageBoltzmannEnhancementD4OverZ4
    check(`p2.chess.${i}.enh_parity`, relEnh < 1e-10, `relErr=${relEnh}`)
    check(`p2.chess.${i}.d4_more_vortices`, rcRow.d4_r_neg_single_plaq > rcRow.z4_r_neg_matched_g0)
    check(`p2.chess.${i}.d4_lower_cage_action`, rcRow.d4_cage_action_matched_g0 < rcRow.z4_cage_action_matched_g0)
  }

  // ===============================================================================================
  // GATE 4: PART 3 - LIVE THERMALIZED L = 4 D_4 SU(2) MONTE CARLO, OVERLAP, AND HIGGS CONTROL
  // ===============================================================================================
  const ym = data.part3_live_l4_d4_mc.pure_ym_sweep
  const higgs = data.part3_live_l4_d4_mc.higgs_broken_controls
  check('p3.counts', data.part3_live_l4_d4_mc.lattice_l === 4 && ym.length === 8 && higgs.length === 2)

  const essFloor = ALLOW_SMOKE ? 0.25 : 0.90
  const tiTol = ALLOW_SMOKE ? 0.50 : 0.05

  for (let i = 0; i < ym.length; i++) {
    const pt = ym[i]!
    assertClose(`p3.ym.${i}.beta`, pt.beta, betas[i]!, 1e-9)
    check(`p3.ym.${i}.kappa_zero`, pt.kappa_higgs === 0)
    check(`p3.ym.${i}.bianchi_zero`, pt.mcg_bianchi_violations === 0)
    check(`p3.ym.${i}.tau_valid`, pt.tau_int_plaq >= 0.5 && pt.plaq_err > 0)
    check(`p3.ym.${i}.jensen_bound`, pt.f_vortex <= pt.jensen_f_upper_live)
    check(`p3.ym.${i}.z_ratio_consistency`, Math.abs(pt.z_ratio_minus_over_plus - Math.exp(-pt.f_vortex)) < 1e-9)
    check(`p3.ym.${i}.ess_overlap`, pt.min_stage_ess_frac >= essFloor, `ess=${pt.min_stage_ess_frac}`)
    check(
      `p3.ym.${i}.ti_parity`,
      Math.abs(pt.f_vortex - pt.f_vortex_ti_crosscheck) <= tiTol,
      `|F - F_TI|=${Math.abs(pt.f_vortex - pt.f_vortex_ti_crosscheck)}`,
    )
    if (i > 0) {
      check(`p3.ym.${i}.plaq_monotone`, pt.plaq_mean > ym[i - 1]!.plaq_mean)
      check(`p3.ym.${i}.thin_vortex_monotone`, pt.rho_thin_vortex < ym[i - 1]!.rho_thin_vortex)
      check(`p3.ym.${i}.mcg_vortex_monotone`, pt.rho_mcg_vortex < ym[i - 1]!.rho_mcg_vortex)
    }
  }

  for (const h of higgs) {
    check(`p3.higgs.${h.label}.bianchi_zero`, h.mcg_bianchi_violations === 0)
    check(`p3.higgs.${h.label}.jensen_bound`, h.f_vortex <= h.jensen_f_upper_live)
    check(`p3.higgs.${h.label}.suppressed_z`, h.z_ratio_minus_over_plus < 1e-6 && h.f_vortex > 15.0)
    check(`p3.higgs.${h.label}.percolation_killed`, h.percolation_fraction === 0)
    check(`p3.higgs.${h.label}.ess_overlap`, h.min_stage_ess_frac >= essFloor, `ess=${h.min_stage_ess_frac}`)
    check(
      `p3.higgs.${h.label}.ti_parity`,
      Math.abs(h.f_vortex - h.f_vortex_ti_crosscheck) <= tiTol,
      `|F - F_TI|=${Math.abs(h.f_vortex - h.f_vortex_ti_crosscheck)}`,
    )
  }

  const ymB080 = ym.find((p) => Math.abs(p.beta - 0.8) < 1e-6)!
  const ymB120 = ym.find((p) => Math.abs(p.beta - 1.2) < 1e-6)!
  const ymB160 = ym.find((p) => Math.abs(p.beta - 1.6) < 1e-6)!
  const ymB350 = ym.find((p) => Math.abs(p.beta - 3.5) < 1e-6)!
  const higgsK150 = higgs[1]!

  check('p3.confining_percolates', ymB080.percolation_fraction === 1 && ymB120.percolation_fraction === 1)
  check('p3.confining_lcf', ymB120.largest_cluster_fraction > 0.99 && ymB120.rho_mcg_vortex > 0.25)
  check('p3.crossover_drop', ymB160.rho_mcg_vortex < 0.05 && ymB160.percolation_fraction < 0.2)
  check('p3.higgs_vs_ym_f_jump', higgsK150.f_vortex > 35.0 && higgsK150.f_vortex > ymB120.f_vortex + 35.0)

  if (!ALLOW_SMOKE) {
    check('p3.full.center_dominance_chi22_120', (ymB120.center_dominance_ratio ?? 0) > 0.75)
    check('p3.full.center_dominance_080', (ymB080.eff_decay_12_center_ratio ?? 0) > 0.9)
    check('p3.full.center_dominance_120', (ymB120.eff_decay_12_center_ratio ?? 0) > 0.8)
    check('p3.full.higgs_k150_f_gt_39', higgsK150.f_vortex > 39.0 && higgsK150.z_ratio_minus_over_plus < 1e-16)
    // Sync check against ALL 8 Lean rational bounds in D4TomboulisCenterVortex.lean (literal + numeric)
    const leanLitChecks: readonly [string, string, number, number][] = [
      ['ym_b120_rho', 'def liveYmB120RhoMcgRat : ℚ := 279541 / 1000000', ymB120.rho_mcg_vortex, 279541 / 1_000_000],
      ['ym_b120_lcf', 'def liveYmB120LargestClusterRat : ℚ := 995246 / 1000000', ymB120.largest_cluster_fraction, 995246 / 1_000_000],
      ['ym_b120_chi22_cd', 'def liveYmB120Chi22CenterDominanceRat : ℚ := 776909 / 1000000', ymB120.center_dominance_ratio ?? 0, 776909 / 1_000_000],
      ['ym_b080_cd', 'def liveYmB080CenterDominanceRat : ℚ := 976952 / 1000000', ymB080.eff_decay_12_center_ratio ?? 0, 976952 / 1_000_000],
      ['ym_b120_cd', 'def liveYmB120CenterDominanceRat : ℚ := 833105 / 1000000', ymB120.eff_decay_12_center_ratio ?? 0, 833105 / 1_000_000],
      ['ym_b350_ess', 'def liveYmB350MinEssRat : ℚ := 916131 / 1000000', ymB350.min_stage_ess_frac, 916131 / 1_000_000],
      ['higgs_k150_f', 'def liveHiggsB120K150FVortexRat : ℚ := 39869136 / 1000000', higgsK150.f_vortex, 39869136 / 1_000_000],
      ['higgs_k150_rho', 'def liveHiggsB120K150RhoMcgRat : ℚ := 7363 / 1000000', higgsK150.rho_mcg_vortex, 7363 / 1_000_000],
    ]
    for (const [tag, lit, actual, expected] of leanLitChecks) {
      check(`p3.lean_lit.${tag}`, leanSrc.includes(lit), `missing literal: ${lit}`)
      assertClose(`p3.lean_sync.${tag}`, actual, expected, 1e-5)
    }
  }

  // Exact RP spectral positivity & Tier C countermodel checks in TS
  const rpOk = checkTomboulisRpSpectrum([0.9, 0.5, 0.3, 0.1], [1, -1, 1, -1], 4)
  check('p3.ts_rp_ok', rpOk.satisfiesRpBounds && rpOk.fVortex >= 0 && rpOk.ratio > 0 && rpOk.ratio <= 1)

  const tierC = evaluateTierCRgCountermodels(20)
  check('p4.tier_c_countermodel', tierC.identicalAtScale0 && tierC.oppositeContinuumGap)

  // ===============================================================================================
  // GATE 5: 11/11 LIVE PERTURBED-COMPUTATION MUTANTS KILLED (ZERO SURVIVORS)
  // ===============================================================================================
  const mutants: MutantCase[] = [
    {
      id: 'M01',
      name: 'perturbed_self_dual_matrix_breaks_orthogonality',
      description: 'Changing M[0][1] from 1 to 2 breaks Q^T Q = I_4 and dual norm-1 bijection',
      run: () => {
        const badM: [number, number, number, number][] = [
          [1, 2, 0, 0],
          [1, -1, 0, 0],
          [0, 0, 1, 1],
          [0, 0, 1, -1],
        ]
        assertMutantRejected(() => verifyD4SelfDuality(badM).valid, 'M01_bad_self_dual_entry')
      },
    },
    {
      id: 'M02',
      name: 'singular_self_dual_matrix_kills_bijection',
      description: 'Flipping M[1][1] from -1 to +1 collapses det(M)=0 and reduces distinct dual image below 24',
      run: () => {
        const singM: [number, number, number, number][] = [
          [1, 1, 0, 0],
          [1, 1, 0, 0],
          [0, 0, 1, 1],
          [0, 0, 1, -1],
        ]
        const res = verifyD4SelfDuality(singM)
        assertMutantRejected(() => res.distinctDualCount === 24 && res.mDetExact === 4, 'M02_singular_M')
      },
    },
    {
      id: 'M03',
      name: 'single_plaquette_flip_breaks_twist_cocycle_bianchi',
      description: 'Flipping one triangle in eta = omega_0 cup omega_1 breaks d^2 eta = 0 (mod 2)',
      run: () => {
        const bad = auditCohomology(cx, 0)
        assertMutantRejected(() => bad.d2TwistEtaViolations === 0, 'M03_corrupted_twist_eta')
      },
    },
    {
      id: 'M04',
      name: 'corrupted_center_flip_sign_breaks_su2_covariance',
      description: 'Inverting one plaquette Z_2 flip factor breaks SU(2) -> SO(3) x Z_2 trace covariance',
      run: () => {
        const bad = verifySu2DecompositionParity(cx, true)
        assertNumericMutantRejected(bad.plaqSignFlipMaxErr, 0, 1e-6, 'M04_bad_plaq_flip_sign')
      },
    },
    {
      id: 'M05',
      name: 'wrong_continuum_beta_matching_destroys_d4_cage_advantage',
      description: 'Using beta_{Z4} = beta_{D4} instead of 2 beta_{D4} reverses minimal vortex cage action ordering',
      run: () => {
        const bad = computeChessboardTable([1.2], cx.twistSupport.length, 1.0)[0]!
        assertMutantRejected(
          () => bad.d4CageActionMatchedG0 < bad.z4CageActionMatchedG0,
          'M05_wrong_beta_ratio',
        )
      },
    },
    {
      id: 'M06',
      name: 'non_unitary_twist_sign_breaks_rp_upper_bound',
      description: 'Setting twist eigenvalue s_0 = 2 > 1 produces Z_- > Z_+ and negative F_vortex',
      run: () => {
        const bad = checkTomboulisRpSpectrum([0.9, 0.5], [2, 1], 4)
        assertMutantRejected(() => bad.satisfiesRpBounds, 'M06_non_unitary_twist')
      },
    },
    {
      id: 'M07',
      name: 'odd_torus_length_with_negative_eig_breaks_rp_positivity',
      description: 'Odd L = 3 with negative dominant transfer eigenvalue violates Z_+ > 0 and Z_- > 0',
      run: () => {
        const bad = checkTomboulisRpSpectrum([-0.9, 0.2], [1, 1], 3)
        assertMutantRejected(() => bad.satisfiesRpBounds, 'M07_odd_L_negative_eig')
      },
    },
    {
      id: 'M08',
      name: 'all_negative_twist_signs_breaks_z_minus_positivity',
      description: 'Assigning s_i = -1 to every eigenstate gives Z_- = -Z_+ < 0 and undefined F_vortex',
      run: () => {
        const bad = checkTomboulisRpSpectrum([0.9, 0.4, 0.2], [-1, -1, -1], 4)
        assertMutantRejected(() => bad.satisfiesRpBounds, 'M08_all_negative_signs')
      },
    },
    {
      id: 'M09',
      name: 'negative_beta_inverts_single_plaq_hemisphere_ratio',
      description: 'Evaluating single-plaquette SU(2) at beta = -1.2 pushes negative-trace probability above 0.5',
      run: () => {
        const bad = evalSinglePlaqSu2(-1.2)
        assertMutantRejected(() => bad.rNeg < 0.5, 'M09_negative_beta_r_neg')
      },
    },
    {
      id: 'M10',
      name: 'dropped_sigma_triangle_breaks_closed_cycle_boundary',
      description: 'Dropping one triangle from closed 2-cycle Sigma_{a,b} creates 3 open boundary edges and rejects non-coboundary proof',
      run: () => {
        const bad = auditCohomology(cx, undefined, true)
        assertMutantRejected(
          () => bad.sigmaBoundaryViolations === 0 && bad.etaIsNonCoboundary,
          'M10_open_sigma_cycle',
        )
      },
    },
    {
      id: 'M11',
      name: 'disabled_mcg_sweeps_fails_center_fixing_gain',
      description: 'Skipping Direct Maximal Center Gauge sweeps leaves functional R unimproved at Haar baseline ~0.25',
      run: () => {
        const bad = verifySu2DecompositionParity(cx, false, 0)
        assertMutantRejected(
          () => bad.mcgFunctionalRAfter > bad.mcgFunctionalRBefore + 0.15,
          'M11_disabled_mcg',
        )
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  const survivors = mutSummary.results
    .filter((r) => !r.killed)
    .map((r) => `${r.id}:${r.name}`)
    .join(',')
  check(
    'mutants.11_of_11_killed',
    mutSummary.killed === 11 && mutSummary.survived === 0 && mutSummary.total === 11,
    `${mutSummary.killed}/${mutSummary.total} killed (survivors: ${survivors})`,
  )

  // ===============================================================================================
  // GATE 6: NOTE HYGIENE, VERBATIM SYNC, AND PERFORMANCE BUDGET
  // ===============================================================================================
  check('note.no_em_dash', !noteSrc.includes('\u2014'))
  const noteProseLines = noteSrc
    .split('\n')
    .filter((l) => !l.trim().startsWith('|') && !l.trim().startsWith('```') && !l.trim().startsWith('#'))
  check('note.no_semicolon_in_prose', noteProseLines.every((l) => !l.includes(';')))
  const noteHeadings = noteSrc.split('\n').filter((l) => /^#{1,6}\s+/.test(l))
  check('note.no_commas_in_headings', noteHeadings.every((h) => !h.includes(',')))
  if (!ALLOW_SMOKE) {
    check('note.sync_ym_b120_rho', noteSrc.includes(ymB120.rho_mcg_vortex.toFixed(4)))
    check('note.sync_ym_b350_f', noteSrc.includes(ymB350.f_vortex.toFixed(3)))
    check('note.sync_higgs_k150_f', noteSrc.includes(higgsK150.f_vortex.toFixed(3)))
    check('note.sync_max_hc_sigma', noteSrc.includes(eb.max_hot_cold_sigma.toFixed(2)))
    check('note.sync_min_ess', noteSrc.includes(ymB350.min_stage_ess_frac.toFixed(3)))
  }

  check('ts.self_dual_m_4x4', SELF_DUAL_M.length === 4)

  const elapsedMs = performance.now() - t0
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  check('budget.wall_ms', elapsedMs < VERIFIER_METADATA.maxWallMs, `elapsed=${elapsedMs.toFixed(1)}ms`)
  check('budget.rss_mb', rssMb < VERIFIER_METADATA.maxRssMb, `rss=${rssMb.toFixed(1)}MB`)

  console.log(
    `PASS [d4-tomboulis-center-vortex] mode=${data.mode} checks=${passedChecks} mutants=${mutSummary.killed}/${mutSummary.total} elapsed=${elapsedMs.toFixed(1)}ms rss=${rssMb.toFixed(1)}MB`,
  )
}

await main()

export {}
