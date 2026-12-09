// =================================================================================================
// UNIFIED U_* MICROSCOPIC COMPOSITES: FAIL-CLOSED VERIFIER
// =================================================================================================
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript,
// zero cwd dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), supports full & --allow-smoke.
//
// Verifies:
//   - Live TS 5-part microscopic engine `code/physics/unified-u-star-microscopic-composites.ts`
//   - Zero-dep Rust crate `code/compute/physics/unified-u-star-composites-rust/` (< 1e-9 parity)
//   - Constructive Lean 4.35.0 hygiene of `code/proof/Vibe/UnifiedUStarMicroscopicComposites.lean`
//   - Dossier prose hygiene & private-path hygiene across all 8 owned files
//   - 10/10 live perturbed-computation mutants KILLED (`runMutantSuite`, 0 survivors)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  runPart1ColorSingletComposites,
  runPart2LatticeGaussMicroAtom,
  runPart3TwoCompositePauliMolecule,
  runPart4MicroscopicRadiativeCapture,
  runPart52dKsAndContinuum,
  runUnifiedUStarMicroscopicPipeline,
} from '../../code/physics/unified-u-star-microscopic-composites'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/UnifiedUStarMicroscopicComposites.lean')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/unified-u-star-microscopic-composites.md')
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/unified-u-star-composites-rust/results-smoke.json'
    : 'code/compute/physics/unified-u-star-composites-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024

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
  const err = Math.abs(a - b)
  assert(
    Number.isFinite(a) && Number.isFinite(b) && err <= tol,
    `${label}: |${a} - ${b}| = ${err.toExponential(3)} > ${tol.toExponential(3)}`,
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

interface RustJson {
  readonly mode: string
  readonly wall_ms: number
  readonly part1: {
    readonly t_hop: number
    readonly g_e_sq: number
    readonly c2_fund: number
    readonly sigma_link_expected: number
    readonly sigma_link_measured: number
    readonly string_linearity_r2: number
    readonly unrestricted_meson_dim: number
    readonly physical_meson_dim: number
    readonly physical_baryon_dim: number
    readonly isolated_quark_physical_dim: number
    readonly max_gauss_commutator_norm: number
    readonly meson_ground_energy: number
    readonly meson_bound_prob_d0: number
    readonly meson_mean_separation: number
    readonly meson_pinned_d0_energy: number
    readonly meson_pinned_d1_energy: number
    readonly meson_pinned_d2_energy: number
    readonly meson_binding_gap_vs_d1: number
    readonly meson_unitarity_err: number
    readonly meson_rewind_err: number
    readonly baryon_ground_energy: number
    readonly baryon_compact_prob_d0: number
    readonly baryon_pinned_compact_energy: number
    readonly baryon_pinned_separated_energy: number
    readonly baryon_binding_gap: number
    readonly chain_v_link: readonly number[]
  }
  readonly part2: {
    readonly lattice_side: number
    readonly d4_gauss_residual: number
    readonly z3_gauss_residual: number
    readonly d4_pot_on_axis_r3: number
    readonly d4_pot_off_axis_r3: number
    readonly d4_pot_rel_anisotropy: number
    readonly z3_pot_on_axis_r3: number
    readonly z3_pot_off_axis_r3: number
    readonly z3_pot_rel_anisotropy: number
    readonly gauss_pot_isotropy_gain: number
    readonly d4_e_1s: number
    readonly d4_e_2s: number
    readonly d4_e_2p: number
    readonly d4_e_3d_t2g: number
    readonly d4_e_3d_eg: number
    readonly d4_3d_crystal_split: number
    readonly z3_e_1s: number
    readonly z3_e_2s: number
    readonly z3_e_2p: number
    readonly z3_e_3d_t2g: number
    readonly z3_e_3d_eg: number
    readonly z3_3d_crystal_split: number
    readonly crystal_split_suppression: number
    readonly microscopic_omega_21: number
    readonly microscopic_dipole_1s_2p: number
    readonly max_full_lattice_eig_residual: number
  }
  readonly part3: {
    readonly chain_sites: number
    readonly green_lattice_side: number
    readonly singlet_fock_dim: number
    readonly triplet_fock_dim: number
    readonly r_eq: number
    readonly e_singlet_eq: number
    readonly e_triplet_eq: number
    readonly e_singlet_dissoc: number
    readonly e_triplet_dissoc: number
    readonly dissociation_energy: number
    readonly singlet_triplet_split_eq: number
    readonly singlet_double_occ_eq: number
    readonly triplet_double_occ_eq: number
    readonly bosonic_collapse_energy_eq: number
    readonly bosonic_collapse_split_eq: number
    readonly three_fermion_core_energy: number
    readonly three_boson_core_energy: number
    readonly three_particle_pauli_gap: number
    readonly curve: readonly {
      readonly r: number
      readonly e_singlet: number
      readonly e_triplet: number
      readonly split_triplet_minus_singlet: number
      readonly singlet_double_occ: number
      readonly triplet_double_occ: number
    }[]
  }
  readonly part4: {
    readonly branching_b: number
    readonly depth_d: number
    readonly tree_bath_sites: number
    readonly box_bath_sites: number
    readonly omega_21_from_part2: number
    readonly dipole_1s_2p_from_part2: number
    readonly g_dip_bare: number
    readonly g_eff_microscopic: number
    readonly tree_final_p2p: number
    readonly tree_final_p1s: number
    readonly tree_late_mean_p1s: number
    readonly tree_late_peak_p2p: number
    readonly box_revival_peak_p2p: number
    readonly revival_suppression_ratio: number
    readonly unphased_tree_late_peak_p2p: number
    readonly phased_box_revival_peak_p2p: number
    readonly fair_phased_revival_suppression_ratio: number
    readonly unitarity_err: number
    readonly max_norm_drift: number
    readonly max_energy_drift: number
    readonly rewind_err: number
    readonly zero_dipole_final_p1s: number
    readonly detuned_final_p1s: number
  }
  readonly part5: {
    readonly ks_physical_dim: number
    readonly ks_gauss_violations: number
    readonly p_loop_initial: number
    readonly p_loop_mean: number
    readonly p_loop_max: number
    readonly p_matter_mean: number
    readonly c_odd_cycle_mean: number
    readonly c_odd_peak_abs: number
    readonly c_odd_null_cycle_mean: number
    readonly c_odd_null_max_abs: number
    readonly c_odd_flipped_cycle_mean: number
    readonly c_odd_sign_flip_err: number
    readonly ks_unitarity_err: number
    readonly ks_max_norm_drift: number
    readonly ks_max_energy_drift: number
    readonly ks_rewind_err: number
    readonly d4_aniso_halving_ratio_1: number
    readonly d4_aniso_halving_ratio_2: number
    readonly z3_aniso_halving_ratio_1: number
    readonly z3_aniso_halving_ratio_2: number
    readonly bound_energy_richardson_ratio: number
    readonly bound_energy_extrapolated: number
    readonly continuum_levels: readonly {
      readonly spacing_a: number
      readonly grid_l: number
      readonly d4_pot_aniso: number
      readonly z3_pot_aniso: number
      readonly bound_chain_sites: number
      readonly bound_ground_energy: number
    }[]
    readonly bohr_over_planck_ratio: number
    readonly direct_3d_sites_10_bohr_box: number
    readonly direct_planck_to_bohr_single_tick_possible: boolean
    readonly tier_c_scale_ceiling_open: boolean
  }
  readonly epistemic_ledger: {
    readonly zero_external_cornell_formula: boolean
    readonly zero_external_malfliet_tjon_formula: boolean
    readonly zero_external_slater_formula: boolean
    readonly zero_external_coulomb_formula: boolean
    readonly direct_planck_to_bohr_single_tick_simulation_possible: boolean
    readonly nonperturbative_4d_su3_continuum_proved: boolean
  }
}

async function main(): Promise<void> {
  const modeLabel = ALLOW_SMOKE ? 'smoke' : 'full'
  console.log(`=== UNIFIED U_* MICROSCOPIC COMPOSITES VERIFIER (mode=${modeLabel}) ===`)

  assert(existsSync(RUST_JSON_PATH), `Missing Rust results JSON: ${RUST_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustJson
  assert(rust.mode === modeLabel, `Rust JSON mode mismatch: got ${rust.mode}, expected ${modeLabel}`)

  const report = runUnifiedUStarMicroscopicPipeline(ALLOW_SMOKE)
  const PARITY_TOL = 1e-9

  // Gate 1: Part 1 — Color-Singlet Composite Binding & Link-String Casimir Tension
  {
    const t0 = performance.now()
    const p1 = report.part1
    const r1 = rust.part1
    assert(p1.unrestrictedMesonDim === 1296 && r1.unrestricted_meson_dim === 1296, 'unrestricted dim')
    assert(p1.physicalMesonDim === 48 && r1.physical_meson_dim === 48, 'physical meson dim')
    assert(p1.physicalBaryonDim === 81 && r1.physical_baryon_dim === 81, 'physical baryon dim')
    assert(p1.isolatedQuarkPhysicalDim === 0 && r1.isolated_quark_physical_dim === 0, 'isolated quark forbidden')
    assert(p1.maxGaussCommutatorNorm < 1e-14 && r1.max_gauss_commutator_norm < 1e-14, '[H, G_x] = 0')
    assertClose(p1.sigmaLinkMeasured, p1.sigmaLinkExpected, 1e-13, 'sigma_link exact')
    assertClose(p1.stringLinearityR2, 1.0, 1e-14, 'string linearity R^2')
    assert(p1.mesonPinnedD0Energy < p1.mesonPinnedD1Energy && p1.mesonPinnedD1Energy < p1.mesonPinnedD2Energy, 'meson string ordering')
    assert(p1.mesonBoundProbD0 > 0.60, 'meson bound at d=0')
    assert(p1.baryonPinnedCompactEnergy < p1.baryonPinnedSeparatedEnergy, 'baryon singlet < separated')
    assert(p1.mesonUnitarityErr < 1e-13 && p1.mesonRewindErr < 1e-13, 'Part 1 unitarity/rewind')

    assertClose(p1.sigmaLinkMeasured, r1.sigma_link_measured, PARITY_TOL, 'P1 sigma_link parity')
    assertClose(p1.mesonGroundEnergy, r1.meson_ground_energy, PARITY_TOL, 'P1 meson E0 parity')
    assertClose(p1.mesonBoundProbD0, r1.meson_bound_prob_d0, PARITY_TOL, 'P1 meson P(d=0) parity')
    assertClose(p1.mesonBindingGapVsD1, r1.meson_binding_gap_vs_d1, PARITY_TOL, 'P1 meson gap parity')
    assertClose(p1.baryonGroundEnergy, r1.baryon_ground_energy, PARITY_TOL, 'P1 baryon E0 parity')
    assertClose(p1.baryonBindingGap, r1.baryon_binding_gap, PARITY_TOL, 'P1 baryon gap parity')
    for (let i = 0; i < p1.chainVLink.length; i++) {
      assertClose(at(p1.chainVLink, i), at(r1.chain_v_link, i), PARITY_TOL, `P1 chain_v_link[${i}]`)
    }
    recordGate(
      'UUMC-G1',
      'Part 1: Color-singlet meson/baryon binding & linear U_* link-string tension',
      `[H,G_x]=${p1.maxGaussCommutatorNorm.toExponential(1)}, isolated_q=0, sigma=${p1.sigmaLinkMeasured.toFixed(4)} (R^2=1.0), meson gap=${p1.mesonBindingGapVsD1.toFixed(4)}, baryon gap=${p1.baryonBindingGap.toFixed(4)}, TS<->Rust < 1e-9`,
      t0,
    )
  }

  // Gate 2: Part 2 — Discrete 3D Lattice Gauss-Law 1/r Micro-Atom (1s, 2s, 2p, 3d)
  {
    const t0 = performance.now()
    const p2 = report.part2
    const r2 = rust.part2
    assert(p2.latticeSide === (ALLOW_SMOKE ? 8 : 12), 'lattice side')
    assert(p2.d4GaussResidual < 1e-14 && p2.z3GaussResidual < 1e-14, 'Gauss Poisson residual')
    assert(p2.maxFullLatticeEigResidual < 1e-12, 'full L^3 eigen residual')
    assert(p2.d4E1s < p2.d4E2s && p2.d4E2s < p2.d4E2p && p2.d4E2p < -0.2, '1s < 2s < 2p < 0 bound')
    assert(p2.gaussPotIsotropyGain > (ALLOW_SMOKE ? 2.0 : 8.0), 'D_4 Gauss potential isotropy gain')
    assert(p2.crystalSplitSuppression > 1.3, 'D_4 3d crystal-field suppression')
    assert(p2.microscopicDipole1s2p > 0.03, 'nonzero microscopic dipole')

    assertClose(p2.d4PotRelAnisotropy, r2.d4_pot_rel_anisotropy, PARITY_TOL, 'P2 D4 pot aniso parity')
    assertClose(p2.z3PotRelAnisotropy, r2.z3_pot_rel_anisotropy, PARITY_TOL, 'P2 Z3 pot aniso parity')
    assertClose(p2.gaussPotIsotropyGain, r2.gauss_pot_isotropy_gain, PARITY_TOL, 'P2 iso gain parity')
    assertClose(p2.d4E1s, r2.d4_e_1s, PARITY_TOL, 'P2 D4 E_1s parity')
    assertClose(p2.d4E2s, r2.d4_e_2s, PARITY_TOL, 'P2 D4 E_2s parity')
    assertClose(p2.d4E2p, r2.d4_e_2p, PARITY_TOL, 'P2 D4 E_2p parity')
    assertClose(p2.d43dCrystalSplit, r2.d4_3d_crystal_split, PARITY_TOL, 'P2 D4 3d split parity')
    assertClose(p2.z33dCrystalSplit, r2.z3_3d_crystal_split, PARITY_TOL, 'P2 Z3 3d split parity')
    assertClose(p2.microscopicDipole1s2p, r2.microscopic_dipole_1s_2p, PARITY_TOL, 'P2 dipole parity')
    recordGate(
      'UUMC-G2',
      'Part 2: 3D discrete lattice Gauss-law micro-atom (1s, 2s, 2p) on D_4 vs Z^3',
      `L=${p2.latticeSide}, Gauss res=${p2.d4GaussResidual.toExponential(1)}, 1s=${p2.d4E1s.toFixed(4)}, 2s=${p2.d4E2s.toFixed(4)}, 2p=${p2.d4E2p.toFixed(4)}, D_4 pot gain=${p2.gaussPotIsotropyGain.toFixed(2)}x, 3d split suppr=${p2.crystalSplitSuppression.toFixed(2)}x`,
      t0,
    )
  }

  // Gate 3: Part 3 — Two-Composite Pauli-Excluded Molecular Splitting vs Bosonic Collapse
  {
    const t0 = performance.now()
    const p3 = report.part3
    const r3 = rust.part3
    assert(at(p3.curve, 0).r === 0 && at(r3.curve, 0).r === 0, 'P3 curve starts at R=0')
    assert(at(p3.curve, 0).eSinglet > p3.eSingletEq, 'P3 repulsive inner wall E_singlet(0) > E_singlet(R_eq)')
    assert(p3.rEq === 1, 'P3 equilibrium R_eq = 1')
    assert(p3.eSingletEq < p3.eTripletEq, 'E_singlet(R_eq) < E_triplet(R_eq)')
    assert(p3.dissociationEnergy > 0.3, 'molecular binding dissociation energy')
    assert(p3.singletTripletSplitEq > 0.8, 'singlet-triplet Pauli splitting')
    assert(p3.singletDoubleOccEq > 0.1 && p3.tripletDoubleOccEq === 0.0, 'Pauli zero coincidence')
    assert(p3.bosonicCollapseSplitEq === 0.0, 'bosonic collapse kills splitting')
    assert(p3.threeParticlePauliGap > 10.0, '3-particle bosonic collapse gap')

    assert(p3.rEq === r3.r_eq, 'P3 r_eq parity')
    assertClose(p3.eSingletEq, r3.e_singlet_eq, PARITY_TOL, 'P3 E_singlet_eq parity')
    assertClose(p3.eTripletEq, r3.e_triplet_eq, PARITY_TOL, 'P3 E_triplet_eq parity')
    assertClose(p3.dissociationEnergy, r3.dissociation_energy, PARITY_TOL, 'P3 D_e parity')
    assertClose(p3.singletTripletSplitEq, r3.singlet_triplet_split_eq, PARITY_TOL, 'P3 split parity')
    assertClose(p3.singletDoubleOccEq, r3.singlet_double_occ_eq, PARITY_TOL, 'P3 double occ parity')
    assertClose(p3.threeFermionCoreEnergy, r3.three_fermion_core_energy, PARITY_TOL, 'P3 3-fermion parity')
    assertClose(p3.threeBosonCoreEnergy, r3.three_boson_core_energy, PARITY_TOL, 'P3 3-boson parity')
    assert(p3.curve.length === r3.curve.length, 'P3 curve length parity')
    for (let i = 0; i < p3.curve.length; i++) {
      assertClose(at(p3.curve, i).eSinglet, at(r3.curve, i).e_singlet, PARITY_TOL, `P3 curve[${i}] sing`)
      assertClose(at(p3.curve, i).eTriplet, at(r3.curve, i).e_triplet, PARITY_TOL, `P3 curve[${i}] trip`)
    }
    recordGate(
      'UUMC-G3',
      'Part 3: Two-composite Pauli-excluded molecular splitting vs bosonic collapse',
      `R_eq=${p3.rEq}, E_sing=${p3.eSingletEq.toFixed(4)} < E_trip=${p3.eTripletEq.toFixed(4)} (split=${p3.singletTripletSplitEq.toFixed(4)}, D_e=${p3.dissociationEnergy.toFixed(4)}), 3-body Pauli gap=${p3.threeParticlePauliGap.toFixed(4)}`,
      t0,
    )
  }

  // Gate 4: Part 4 — Autonomous Microscopic 2p -> 1s Radiative Capture into Branching-Tree Bath
  {
    const t0 = performance.now()
    const p4 = report.part4
    const r4 = rust.part4
    assert(p4.treeBathSites === 364 && p4.boxBathSites === 6, 'bath sizes 364 vs 6')
    assert(p4.treeFinalP1s > 0.99 && p4.treeLateMeanP1s > 0.98, 'P_1s capture saturation')
    assert(p4.revivalSuppressionRatio > 10.0, '> 10x revival suppression vs equal-depth unphased 1D chain')
    assert(
      Math.abs(p4.unphasedTreeLatePeakP2p - p4.boxRevivalPeakP2p) < 1e-12,
      'exact S_3 s-wave collapse on unphased b=3 tree matching b=1 chain (< 1e-12)',
    )
    assert(
      Math.abs(r4.unphased_tree_late_peak_p2p - r4.box_revival_peak_p2p) < 1e-12,
      'Rust exact S_3 s-wave collapse on unphased b=3 tree (< 1e-12)',
    )
    assert(p4.phasedBoxRevivalPeakP2p > 0.75, 'phased b=1 chain still suffers coherent revivals')
    assert(
      p4.fairPhasedRevivalSuppressionRatio > 10.0,
      '> 10x fair phased revival suppression vs equal-depth phased 1D chain (dephase_w=0.78)',
    )
    assert(p4.unitarityErr < 1e-14 && p4.maxNormDrift < 1e-13 && p4.rewindErr < 1e-13, 'Part 4 exact unitarity/rewind')
    assert(Math.abs(p4.zeroDipoleFinalP1s) < 1e-13, 'zero dipole control')
    assert(p4.detunedFinalP1s < 0.05, 'off-resonant detuned control')

    assertClose(p4.omega21FromPart2, r4.omega_21_from_part2, PARITY_TOL, 'P4 omega_21 parity')
    assertClose(p4.gEffMicroscopic, r4.g_eff_microscopic, PARITY_TOL, 'P4 g_eff parity')
    assertClose(p4.treeFinalP1s, r4.tree_final_p1s, PARITY_TOL, 'P4 tree_final_p1s parity')
    assertClose(p4.treeLateMeanP1s, r4.tree_late_mean_p1s, PARITY_TOL, 'P4 tree_late_mean_p1s parity')
    assertClose(p4.boxRevivalPeakP2p, r4.box_revival_peak_p2p, PARITY_TOL, 'P4 box_revival_peak parity')
    assertClose(p4.revivalSuppressionRatio, r4.revival_suppression_ratio, PARITY_TOL, 'P4 suppression parity')
    assertClose(
      p4.unphasedTreeLatePeakP2p,
      r4.unphased_tree_late_peak_p2p,
      PARITY_TOL,
      'P4 unphased_tree_late_peak parity',
    )
    assertClose(
      p4.phasedBoxRevivalPeakP2p,
      r4.phased_box_revival_peak_p2p,
      PARITY_TOL,
      'P4 phased_box_revival_peak parity',
    )
    assertClose(
      p4.fairPhasedRevivalSuppressionRatio,
      r4.fair_phased_revival_suppression_ratio,
      PARITY_TOL,
      'P4 fair_phased_suppression parity',
    )
    assertClose(p4.detunedFinalP1s, r4.detuned_final_p1s, PARITY_TOL, 'P4 detuned parity')
    recordGate(
      'UUMC-G4',
      'Part 4: Autonomous microscopic 2p -> 1s radiative capture into b=3, D=5 tree bath',
      `P_1s(T)=${p4.treeFinalP1s.toFixed(4)}, late_mean=${p4.treeLateMeanP1s.toFixed(4)}, fair phased suppression=${p4.fairPhasedRevivalSuppressionRatio.toFixed(2)}x (phased box=${p4.phasedBoxRevivalPeakP2p.toFixed(4)}, unphased s-wave collapse diff=${Math.abs(p4.unphasedTreeLatePeakP2p - p4.boxRevivalPeakP2p).toExponential(1)}), unitarity=${p4.unitarityErr.toExponential(1)}, rewind=${p4.rewindErr.toExponential(1)}`,
      t0,
    )
  }

  // Gate 5: Part 5 — Unconstrained 2x2 KS Nucleation, C-Odd Value Arrow, & Continuum Scaling
  {
    const t0 = performance.now()
    const p5 = report.part5
    const r5 = rust.part5
    assert(p5.ksPhysicalDim === 729 && p5.ksGaussViolations === 0, '729 physical states, 0 Gauss violations')
    assert(p5.pLoopInitial === 0.0 && p5.pLoopMean > 0.50 && p5.pLoopMax > 0.80, 'spontaneous cold-vacuum nucleation')
    assert(p5.pMatterMean > 0.25, 'dynamical matter excitation')
    assert(Math.abs(p5.cOddCycleMean) > 1e-3, 'sustained C-odd cycle mean')
    assert(p5.cOddNullMaxAbs < 1e-14 && Math.abs(p5.cOddNullCycleMean) < 1e-14, 'exact 0.0 null at phi_C=0')
    assert(p5.cOddSignFlipErr < 1e-13, 'exact odd flip phi_C -> -phi_C')
    assert(p5.ksUnitarityErr < 1e-14 && p5.ksMaxNormDrift < 1e-13 && p5.ksRewindErr < 1e-13, 'Part 5 unitarity/rewind')
    assert(p5.d4AnisoHalvingRatio1 > 10.0 && p5.d4AnisoHalvingRatio2 > 10.0, 'D_4 O(a^4) halving')
    assert(p5.z3AnisoHalvingRatio1 > 3.5 && p5.z3AnisoHalvingRatio2 > 3.5, 'Z^3 O(a^2) halving')
    assert(p5.boundEnergyRichardsonRatio > 3.5, 'bound-state O(a^2) continuum convergence')
    assert(p5.direct3dSites10BohrBox > 1e75 && !p5.directPlanckToBohrSingleTickPossible && p5.tierCScaleCeilingOpen, 'Tier C ceiling candor')
    assert(
      rust.epistemic_ledger.zero_external_cornell_formula &&
        rust.epistemic_ledger.zero_external_malfliet_tjon_formula &&
        rust.epistemic_ledger.zero_external_slater_formula &&
        rust.epistemic_ledger.zero_external_coulomb_formula &&
        !rust.epistemic_ledger.direct_planck_to_bohr_single_tick_simulation_possible &&
        !rust.epistemic_ledger.nonperturbative_4d_su3_continuum_proved,
      'epistemic ledger flags',
    )

    assertClose(p5.pLoopMean, r5.p_loop_mean, PARITY_TOL, 'P5 p_loop_mean parity')
    assertClose(p5.pLoopMax, r5.p_loop_max, PARITY_TOL, 'P5 p_loop_max parity')
    assertClose(p5.pMatterMean, r5.p_matter_mean, PARITY_TOL, 'P5 p_matter_mean parity')
    assertClose(p5.cOddCycleMean, r5.c_odd_cycle_mean, PARITY_TOL, 'P5 c_odd_cycle_mean parity')
    assertClose(p5.cOddNullMaxAbs, r5.c_odd_null_max_abs, 1e-13, 'P5 c_odd_null parity')
    assertClose(p5.d4AnisoHalvingRatio2, r5.d4_aniso_halving_ratio_2, PARITY_TOL, 'P5 D4 halving parity')
    assertClose(p5.boundEnergyRichardsonRatio, r5.bound_energy_richardson_ratio, PARITY_TOL, 'P5 Richardson parity')
    for (let i = 0; i < p5.continuumLevels.length; i++) {
      assertClose(at(p5.continuumLevels, i).d4PotAniso, at(r5.continuum_levels, i).d4_pot_aniso, PARITY_TOL, `P5 cont[${i}] d4`)
      assertClose(at(p5.continuumLevels, i).boundGroundEnergy, at(r5.continuum_levels, i).bound_ground_energy, PARITY_TOL, `P5 cont[${i}] E0`)
    }
    recordGate(
      'UUMC-G5',
      'Part 5: 2x2 KS cold-vacuum nucleation, C-odd value arrow, & a -> a/2 -> a/4 scaling',
      `dim=729 (0 Gauss viol), P_loop=${p5.pLoopMean.toFixed(4)} (max ${p5.pLoopMax.toFixed(4)}), C-odd mean=${p5.cOddCycleMean.toFixed(5)} (null=${p5.cOddNullMaxAbs.toExponential(1)}), D_4 halving=${p5.d4AnisoHalvingRatio2.toFixed(2)}x, Richardson=${p5.boundEnergyRichardsonRatio.toFixed(2)}`,
      t0,
    )
  }

  // Gate 6: Constructive Lean 4.35.0 Hygiene, Dossier Prose Hygiene, & Private-Path Hygiene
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
      'thm_uumc_z3_link_matter_gauss_commutation_and_string_tension',
      'thm_uumc_d4_3d_stencil_rank4_isotropy_and_gauss_poisson_uniqueness',
      'thm_uumc_two_fermion_pauli_exchange_splitting_and_bosonic_collapse',
      'thm_uumc_microscopic_dipole_tree_unitarity_and_exponential_bath_growth',
      'thm_uumc_2d_plaquette_ks_exact_curl_gauss_c_odd_null_and_scale_ceiling',
    ]
    assert(
      pubThms.length === 5 && expectedThms.every((n) => pubThms.includes(n)),
      `Expected exact 5 public theorems, found: ${pubThms.join(', ')}`,
    )

    assert(existsSync(DOSSIER_PATH), `Missing dossier: ${DOSSIER_PATH}`)
    const dossier = readFileSync(DOSSIER_PATH, 'utf8')
    assert(!dossier.includes('\u2014'), 'Dossier must contain ZERO em-dashes')
    assert(!dossier.includes(';'), 'Dossier must contain ZERO semicolons in prose')
    for (const line of dossier.split('\n')) {
      if (line.startsWith('#')) {
        assert(!line.includes(','), `Dossier heading must contain ZERO commas: ${line}`)
      }
    }

    const ownedFiles = [
      'code/proof/Vibe/UnifiedUStarMicroscopicComposites.lean',
      'code/compute/physics/unified-u-star-composites-rust/Cargo.toml',
      'code/compute/physics/unified-u-star-composites-rust/src/main.rs',
      'code/compute/physics/unified-u-star-composites-rust/results-smoke.json',
      'code/compute/physics/unified-u-star-composites-rust/results-full.json',
      'code/physics/unified-u-star-microscopic-composites.ts',
      'test/verify/unified-u-star-microscopic-composites.ts',
      'note/unified-u-star-microscopic-composites.md',
    ]
    const leaks = scanOwnedFilesForPrivateLeaks(REPO_ROOT, ownedFiles)
    assert(leaks.length === 0, `Private-path leak(s) detected: ${leaks.join(', ')}`)
    recordGate(
      'UUMC-G6',
      'Constructive Lean 4.35.0 hygiene (5 thms, 0 bans), dossier prose, & 0 private leaks',
      'module line 1, 5/5 thm_uumc_* clean, 0 banned tokens, 0 em-dashes/semicolons/comma-headings, 0 leaks across 8 files',
      t0,
    )
  }

  // Gate 7: 10/10 Live Perturbed-Computation Mutants Killed (0 JSON-tamper mutants)
  {
    const t0 = performance.now()
    const baseP2Smoke = runPart2LatticeGaussMicroAtom({ smoke: true })

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'corrupt-quark-hop-link-shift',
        description: 'Dropping covariant Peierls link shift breaks [H, G_x] = 0',
        run: () => {
          const m1 = runPart1ColorSingletComposites({ corruptQuarkHopLinkShift: true })
          assertMutantRejected(() => m1.maxGaussCommutatorNorm < 1e-14, 'M01-gauss-commutator')
        },
      },
      {
        id: 'M02',
        name: 'zero-electric-link-coupling',
        description: 'Setting g_E^2 = 0 kills linear string tension and singlet binding gap',
        run: () => {
          const m1 = runPart1ColorSingletComposites({ zeroElectricCoupling: true })
          assertMutantRejected(
            () => m1.sigmaLinkMeasured > 1.0 && m1.mesonBindingGapVsD1 > 1.0,
            'M02-string-tension',
          )
        },
      },
      {
        id: 'M03',
        name: 'replace-d4-atom-stencil-with-z3',
        description: 'Replacing 3D D_4-projected stencil with Z^3 destroys Gauss potential isotropy gain',
        run: () => {
          const m2 = runPart2LatticeGaussMicroAtom({ smoke: true, useZ3ForD4Atom: true })
          assertMutantRejected(
            () => m2.gaussPotIsotropyGain > 1.5 && m2.crystalSplitSuppression > 1.1,
            'M03-d4-atom-isotropy',
          )
        },
      },
      {
        id: 'M04',
        name: 'corrupt-lattice-gauss-poisson-source',
        description: 'Perturbing Poisson solve breaks real-space discrete Gauss divergence residual',
        run: () => {
          const m2 = runPart2LatticeGaussMicroAtom({ smoke: true, corruptGaussPoisson: true })
          assertMutantRejected(() => m2.d4GaussResidual < 1e-14, 'M04-gauss-poisson-residual')
        },
      },
      {
        id: 'M05',
        name: 'remove-pauli-antisymmetrization-bosonic-collapse',
        description: 'Removing fermionic antisymmetry collapses singlet-triplet splitting and 3-particle Pauli gap',
        run: () => {
          const m3 = runPart3TwoCompositePauliMolecule({ smoke: true, bosonicSpinAlignedControl: true })
          assertMutantRejected(
            () => m3.singletTripletSplitEq > 0.5 && m3.tripletDoubleOccEq === 0.0 && m3.threeParticlePauliGap > 5.0,
            'M05-pauli-collapse',
          )
        },
      },
      {
        id: 'M06',
        name: 'zero-molecular-gauss-attraction',
        description: 'Turning off lattice Gauss-law core attraction kills molecular binding',
        run: () => {
          const m3 = runPart3TwoCompositePauliMolecule({ smoke: true, zeroMolecularAttraction: true })
          assertMutantRejected(() => m3.dissociationEnergy > 0.2, 'M06-molecular-binding')
        },
      },
      {
        id: 'M07',
        name: 'collapse-branching-tree-to-1d-chain',
        description: 'Collapsing b=3, D=5 phased tree to equal-depth phased 1D chain destroys fair revival suppression',
        run: () => {
          const m4 = runPart4MicroscopicRadiativeCapture(baseP2Smoke, { collapseTreeTo1D: true })
          assertMutantRejected(
            () => m4.fairPhasedRevivalSuppressionRatio > 10.0 && m4.revivalSuppressionRatio > 10.0 && m4.treeLateMeanP1s > 0.90,
            'M07-tree-revival-suppression',
          )
        },
      },
      {
        id: 'M08',
        name: 'zero-dipole-and-detuned-radiative-controls',
        description: 'Zeroing g_dip or detuning off resonance kills microscopic 2p -> 1s radiative capture',
        run: () => {
          const m4Zero = runPart4MicroscopicRadiativeCapture(baseP2Smoke, { zeroDipoleCoupling: true })
          const m4Det = runPart4MicroscopicRadiativeCapture(baseP2Smoke, { detuneCapture: true })
          assertMutantRejected(
            () => m4Zero.treeFinalP1s > 0.5 && m4Det.treeFinalP1s > 0.5,
            'M08-dipole-and-detuning',
          )
        },
      },
      {
        id: 'M09',
        name: 'zero-chiral-phase-kills-c-odd-arrow',
        description: 'Setting phi_C = 0 on 2x2 KS lattice forces exact 0.0 C-odd cycle mean',
        run: () => {
          const m5 = runPart52dKsAndContinuum({ smoke: true, zeroChiralPhase: true })
          assertMutantRejected(() => Math.abs(m5.cOddCycleMean) > 1e-3, 'M09-c-odd-arrow')
        },
      },
      {
        id: 'M10',
        name: 'corrupt-2x2-ks-gauss-and-d4-continuum-scaling',
        description: 'Breaking 2x2 boundary dipole Gauss charge matching and D_4 continuum scaling triggers violations',
        run: () => {
          const m5 = runPart52dKsAndContinuum({
            smoke: true,
            corruptKs2x2GaussShift: true,
            useZ3ContinuumScaling: true,
          })
          assertMutantRejected(
            () => m5.ksGaussViolations === 0 && m5.d4AnisoHalvingRatio2 > 10.0,
            'M10-ks-gauss-and-d4-scaling',
          )
        },
      },
    ]

    const suite = await runMutantSuite(mutants)
    assert(
      suite.killed === 10 && suite.survived === 0,
      `Mutant suite failed: killed=${suite.killed}/${suite.total} (${suite.results.filter((r) => !r.killed).map((r) => r.id).join(', ')})`,
    )
    recordGate(
      'UUMC-G7',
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
      'UUMC-G8',
      'Wall-clock (< 5 s) and RSS memory (< 256 MB) resource budget',
      `total wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`,
      t0,
    )
  }

  console.log('\nALL 8/8 GATES PASSED (FAIL-CLOSED).')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
