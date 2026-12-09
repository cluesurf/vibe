// =================================================================================================
// MANY-BODY 3^N TENSOR-PRODUCT TTN & FULL 3D D_4 TWO-ELECTRON ATOMS: FAIL-CLOSED VERIFIER
// =================================================================================================
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript,
// zero cwd dependence (import.meta.url), fast (< 4.5 s, < 240 MB RSS), full & --allow-smoke.
//
// Verifies:
//   - Live TS 2-part engine `code/physics/many-body-tensor-product-ttn-and-3d-atoms.ts`
//   - Zero-dep Rust crate `code/compute/physics/many-body-ttn-3d-atoms-rust/` (< 1e-9 parity)
//   - Constructive Lean 4.35.0 hygiene of `code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean`
//   - Dossier prose hygiene, private-path scan across all 8 owned files, & verbatim dossier sync
//   - 10/10 live perturbed-computation mutants KILLED (`runMutantSuite`, 0 survivors)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  G_COUL_3D,
  runManyBodyTtnAnd3DAtomsPipeline,
  runPart1ManyBodyTtn,
  runPart2Full3DAtoms,
  type ManyBodyTtnRun,
} from '../../code/physics/many-body-tensor-product-ttn-and-3d-atoms'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean')
const RUST_SRC_PATH = resolve(REPO_ROOT, 'code/compute/physics/many-body-ttn-3d-atoms-rust/src/main.rs')
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/many-body-tensor-product-ttn-and-3d-atoms.md')
const RUST_FULL_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/many-body-ttn-3d-atoms-rust/results-full.json',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/many-body-ttn-3d-atoms-rust/results-smoke.json'
    : 'code/compute/physics/many-body-ttn-3d-atoms-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 4_500
const MAX_RSS_BYTES = 240 * 1024 * 1024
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

interface RustTtnRun {
  readonly n_sites: number
  readonly hilbert_dim: number
  readonly chi: number
  readonly ttn_params: number
  readonly compression_ratio: number
  readonly e0_exact: number
  readonly e1_exact: number
  readonly gap_exact: number
  readonly e0_ttn_tree: number
  readonly e0_ttn_full_eval: number
  readonly tree_vs_full_consistency: number
  readonly e0_err: number
  readonly variational_bound_holds: boolean
  readonly energy_variance: number
  readonly energy_std: number
  readonly weinstein_lower_bound: number
  readonly temple_lower_bound: number
  readonly temple_gap_margin: number
  readonly temple_bound_holds: boolean
  readonly schmidt_entropy_central: number
  readonly max_isometry_err: number
  readonly state_norm_err: number
}

interface RustSizeSuite {
  readonly n_sites: number
  readonly hilbert_dim: number
  readonly e0_exact: number
  readonly e1_exact: number
  readonly gap_exact: number
  readonly ed_res0: number
  readonly ed_res1: number
  readonly product_chi1_control: RustTtnRun
  readonly runs: readonly RustTtnRun[]
  readonly monotonic_convergence: boolean
  readonly all_variational_bounds_hold: boolean
  readonly all_temple_bounds_hold: boolean
}

interface RustCurvePt {
  readonly r: number
  readonly e_h2_plus_bonding: number
  readonly e_h2_plus_antibonding: number
  readonly e_h2_rhf: number
  readonly e_h2_rhf_bare: number
  readonly h2_rhf_commutator_err: number
  readonly e_h2_fci_singlet: number
  readonly e_h2_fci_triplet: number
  readonly h2_corr_energy: number
  readonly h2_singlet_double_occ: number
  readonly h2_triplet_double_occ: number
}

interface RustOrientSample {
  readonly label: string
  readonly dx: number
  readonly dy: number
  readonly dz: number
  readonly euclid_r: number
  readonly e_d4_singlet: number
  readonly e_z3_singlet: number
  readonly bind_d4: number
  readonly bind_z3: number
}

interface RustJson {
  readonly schema: string
  readonly mode: string
  readonly wall_ms: number
  readonly part1_many_body_ttn: {
    readonly hilbert_space_structure: string
    readonly many_body_3_pow_n_tensor_product: boolean
    readonly j_clock: number
    readonly h_transverse: number
    readonly g_chiral: number
    readonly max_isometry_err_all: number
    readonly max_tree_vs_full_consistency: number
    readonly n10_chi18_err: number
    readonly n10_chi18_temple_width: number
    readonly n10_chi18_schmidt_entropy: number
    readonly n10_chi1_schmidt_entropy: number
    readonly n10_chi12_compression_ratio: number
    readonly all_suites_verified: boolean
    readonly suites: readonly RustSizeSuite[]
  }
  readonly part2_full_3d_atoms: {
    readonly solver_geometry: string
    readonly units_convention: string
    readonly lattice_side: number
    readonly num_sites: number
    readonly num_orbitals_m: number
    readonly singlet_fci_dim: number
    readonly triplet_fci_dim: number
    readonly g_coul_unified: number
    readonly d4_gauss_residual: number
    readonly z3_gauss_residual: number
    readonly d4_pot_rel_anisotropy_r3: number
    readonly z3_pot_rel_anisotropy_r3: number
    readonly d4_pot_isotropy_gain_over_z3: number
    readonly max_core_residual: number
    readonly max_all_orbital_residual: number
    readonly max_rhf_commutator_err: number
    readonly all_rhf_variational_bounds_hold: boolean
    readonly h_d4_e_1s: number
    readonly h_d4_e_2s: number
    readonly h_d4_e_2p: number
    readonly h_z3_e_1s: number
    readonly h_d4_ionization_energy: number
    readonly he_plus_e_1s: number
    readonly he_plus_e_2s: number
    readonly he_plus_e_2p: number
    readonly he_no_ee_energy: number
    readonly he_rhf_1s2_energy: number
    readonly he_fci_1s2_singlet_energy: number
    readonly he_corr_energy: number
    readonly he_coulomb_repulsion_shift: number
    readonly he_first_ionization_energy: number
    readonly he_fci_1s2s_triplet_energy: number
    readonly he_fci_1s2s_singlet_energy: number
    readonly he_hund_ortho_para_split: number
    readonly he_j_11: number
    readonly he_j_12: number
    readonly he_k_12: number
    readonly he_singlet_double_occ: number
    readonly he_triplet_double_occ: number
    readonly h2_plus_r_eq: number
    readonly h2_plus_e_eq: number
    readonly h2_plus_dissociation_energy: number
    readonly h2_plus_inner_wall_barrier: number
    readonly h2_plus_antibond_gap_eq: number
    readonly h2_r_eq: number
    readonly h2_singlet_e_eq: number
    readonly h2_rhf_e_eq: number
    readonly h2_two_h_threshold: number
    readonly h2_singlet_dissociation_energy: number
    readonly h2_singlet_inner_wall_barrier: number
    readonly h2_triplet_is_unbound: boolean
    readonly h2_triplet_min_above_two_h: number
    readonly h2_singlet_triplet_split_eq: number
    readonly h2_rhf_static_corr_error_far: number
    readonly h2_d4_r3_rotational_anisotropy: number
    readonly h2_z3_r3_rotational_anisotropy: number
    readonly h2_d4_r3_isotropy_gain_over_z3: number
    readonly h2_d4_axial_vs_diag_bind_diff: number
    readonly h2_z3_axial_vs_diag_bind_diff: number
    readonly curve: readonly RustCurvePt[]
    readonly orientations: readonly RustOrientSample[]
  }
  readonly epistemic_ledger: {
    readonly part1_genuine_3_pow_n_tensor_product_ttn: boolean
    readonly part1_zero_direct_sum_shortcut: boolean
    readonly part2_full_3d_d4_two_electron_fci_eliminates_1d_slice: boolean
    readonly part2_unified_g_coul_across_h_he_h2plus_h2: boolean
    readonly zero_external_slater_or_cornell_fit: boolean
    readonly zero_prng_strictly_deterministic: boolean
    readonly continuum_infinite_volume_limit_derived_analytically: boolean
  }
}

function checkTtnRunParity(ts: ManyBodyTtnRun, rs: RustTtnRun, label: string): void {
  assert(
    ts.nSites === rs.n_sites &&
      ts.hilbertDim === rs.hilbert_dim &&
      ts.chi === rs.chi &&
      ts.ttnParams === rs.ttn_params,
    `${label} dims/params parity`,
  )
  assert(
    ts.variationalBoundHolds === rs.variational_bound_holds && ts.templeBoundHolds === rs.temple_bound_holds,
    `${label} bound flags parity`,
  )
  assertClose(ts.e0Exact, rs.e0_exact, PARITY_TOL, `${label} e0_exact`)
  assertClose(ts.e1Exact, rs.e1_exact, PARITY_TOL, `${label} e1_exact`)
  assertClose(ts.e0TtnFullEval, rs.e0_ttn_full_eval, PARITY_TOL, `${label} e0_ttn_full_eval`)
  assertClose(ts.e0TtnTree, rs.e0_ttn_tree, PARITY_TOL, `${label} e0_ttn_tree`)
  assertClose(ts.energyVariance, rs.energy_variance, PARITY_TOL, `${label} energy_variance`)
  assertClose(ts.templeLowerBound, rs.temple_lower_bound, PARITY_TOL, `${label} temple_lower_bound`)
  assertClose(ts.schmidtEntropyCentral, rs.schmidt_entropy_central, PARITY_TOL, `${label} S_vN`)
  assertClose(ts.compressionRatio, rs.compression_ratio, PARITY_TOL, `${label} compression`)
}

async function main(): Promise<void> {
  assert(existsSync(RUST_JSON_PATH), `Missing Rust JSON artifact: ${RUST_JSON_PATH}`)
  assert(existsSync(RUST_FULL_JSON_PATH), `Missing Rust full JSON artifact: ${RUST_FULL_JSON_PATH}`)
  const rust = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustJson
  const rustFull = JSON.parse(readFileSync(RUST_FULL_JSON_PATH, 'utf8')) as RustJson
  const ts = runManyBodyTtnAnd3DAtomsPipeline(ALLOW_SMOKE)

  // Gate 1: Schema & Epistemic Ledger Honesty
  {
    const t0 = performance.now()
    const expectedMode = ALLOW_SMOKE ? 'smoke' : 'full'
    assert(rust.schema === 'vibe.many_body_tensor_product_ttn_and_3d_atoms.v1', `Bad schema: ${rust.schema}`)
    assert(rust.mode === expectedMode, `Mode mismatch: expected ${expectedMode}, got ${rust.mode}`)
    const el = rust.epistemic_ledger
    assert(el.part1_genuine_3_pow_n_tensor_product_ttn === true, 'Part 1 genuine 3^N TTN must be true')
    assert(el.part1_zero_direct_sum_shortcut === true, 'Zero direct-sum shortcut must be true')
    assert(el.part2_full_3d_d4_two_electron_fci_eliminates_1d_slice === true, 'Full 3D D_4 FCI must be true')
    assert(el.part2_unified_g_coul_across_h_he_h2plus_h2 === true, 'Unified g_coul must be true')
    assert(el.zero_external_slater_or_cornell_fit === true, 'Zero external Slater/Cornell fit must be true')
    assert(el.zero_prng_strictly_deterministic === true, 'Zero PRNG deterministic must be true')
    assert(
      el.continuum_infinite_volume_limit_derived_analytically === false,
      'Tier C honesty: continuum limit must stay false',
    )
    recordGate(
      'MBTN-G1',
      'Schema and Tier A/B/C epistemic ledger honesty',
      `mode=${rust.mode}, rust_wall=${rust.wall_ms.toFixed(1)} ms, genuine_3powN=true, full_3d_d4_fci=true`,
      t0,
    )
  }

  // Gate 2: Part 1 Many-Body 3^N Tensor-Product TTN (N = 4, 6, 8, 10) & < 1e-9 Parity
  {
    const t0 = performance.now()
    const p1 = ts.part1
    const r1 = rust.part1_many_body_ttn
    assert(
      p1.hilbertSpaceStructure === 'many_body_tensor_product_3_pow_n_binary_tree_d_pair_eq_d_l_times_d_r' &&
        r1.hilbert_space_structure === p1.hilbertSpaceStructure,
      'Hilbert space structure parity',
    )
    assert(p1.manyBody3PowNTensorProduct && r1.many_body_3_pow_n_tensor_product, 'Many-body 3^N flag must be true')
    assert(p1.allSuitesVerified && r1.all_suites_verified, 'All many-body TTN suites must verify')
    assert(p1.maxIsometryErrAll < 1e-12 && r1.max_isometry_err_all < 1e-12, 'Max isometry err < 1e-12')
    assert(
      p1.maxTreeVsFullConsistency < 1e-11 && r1.max_tree_vs_full_consistency < 1e-11,
      'Tree-vs-full 3^N contraction consistency < 1e-11',
    )
    assert(p1.suites.length === 4 && r1.suites.length === 4, 'Must run N = 4, 6, 8, 10')

    for (let sIdx = 0; sIdx < p1.suites.length; sIdx++) {
      const tsS = at(p1.suites, sIdx)
      const rsS = at(r1.suites, sIdx)
      assert(tsS.nSites === rsS.n_sites && tsS.hilbertDim === rsS.hilbert_dim, `Suite[${sIdx}] dims`)
      assert(
        tsS.edRes0 < 1e-11 && tsS.edRes1 < 1e-11,
        `N=${tsS.nSites} TS ED residuals < 1e-11 (res0=${tsS.edRes0}, res1=${tsS.edRes1})`,
      )
      assert(
        rsS.ed_res0 < 1e-11 && rsS.ed_res1 < 1e-11,
        `N=${tsS.nSites} Rust ED residuals < 1e-11 (res0=${rsS.ed_res0}, res1=${rsS.ed_res1})`,
      )
      assert(tsS.monotonicConvergence && rsS.monotonic_convergence, `N=${tsS.nSites} monotonic convergence`)
      assert(tsS.allVariationalBoundsHold && rsS.all_variational_bounds_hold, `N=${tsS.nSites} variational bounds`)
      assert(tsS.allTempleBoundsHold && rsS.all_temple_bounds_hold, `N=${tsS.nSites} Temple bounds`)
      assert(tsS.productChi1Control.schmidtEntropyCentral < 1e-14, `N=${tsS.nSites} chi=1 S_vN = 0`)
      assertClose(tsS.e0Exact, rsS.e0_exact, PARITY_TOL, `N=${tsS.nSites} e0_exact`)
      assertClose(tsS.e1Exact, rsS.e1_exact, PARITY_TOL, `N=${tsS.nSites} e1_exact`)
      checkTtnRunParity(tsS.productChi1Control, rsS.product_chi1_control, `N=${tsS.nSites} chi=1`)
      assert(tsS.runs.length === rsS.runs.length, `N=${tsS.nSites} runs length`)
      for (let i = 0; i < tsS.runs.length; i++) {
        checkTtnRunParity(at(tsS.runs, i), at(rsS.runs, i), `N=${tsS.nSites} run[${i}]`)
      }
    }

    const maxAllowedErr = ALLOW_SMOKE ? 1e-5 : 1e-6
    assert(p1.n10Chi18Err < maxAllowedErr, `N=10 best err ${p1.n10Chi18Err} >= ${maxAllowedErr}`)
    assert(p1.n10Chi18SchmidtEntropy > 0.15, `N=10 S_vN must be > 0.15, got ${p1.n10Chi18SchmidtEntropy}`)
    assert(p1.n10Chi1SchmidtEntropy < 1e-14, `N=10 chi=1 S_vN must be 0`)
    assert(p1.n10Chi12CompressionRatio > 15.0, `N=10 chi=12 compression must be > 15x`)

    recordGate(
      'MBTN-G2',
      'Part 1: Genuine 3^N tensor-product TTN (N=4,6,8,10), Temple bounds, S_vN & < 1e-9 parity',
      `N10_err=${p1.n10Chi18Err.toExponential(3)}, temple_w=${p1.n10Chi18TempleWidth.toExponential(3)}, S_vN=${p1.n10Chi18SchmidtEntropy.toFixed(6)} (chi1=0), comp_chi12=${p1.n10Chi12CompressionRatio.toFixed(2)}x`,
      t0,
    )
  }

  // Gate 3: Part 2 Full 3D D_4 Two-Electron RHF & FCI (H, He, H_2^+, H_2) & < 1e-9 Parity
  {
    const t0 = performance.now()
    const p2 = ts.part2
    const r2 = rust.part2_full_3d_atoms
    assert(
      p2.solverGeometry === 'full_3d_d4_periodic_lattice_two_electron_rhf_and_fci' &&
        r2.solver_geometry === p2.solverGeometry,
      'Part 2 full 3D D_4 solver geometry disclosure',
    )
    assertClose(p2.gCoulUnified, G_COUL_3D, 1e-12, 'Unified g_coul = 14.0')
    assert(p2.singletFciDim === 21 && p2.tripletFciDim === 15, 'M=6 FCI dims (21 singlet, 15 triplet)')
    assert(p2.d4GaussResidual < 1e-14 && p2.z3GaussResidual < 1e-14, '3D Gauss residuals < 1e-14')
    assert(
      p2.maxCoreResidual < 1e-11 && r2.max_core_residual < 1e-11,
      `Core 3D orbital residual < 1e-11 (ts=${p2.maxCoreResidual}, rs=${r2.max_core_residual})`,
    )
    assert(
      p2.maxAllOrbitalResidual < 1e-11 && r2.max_all_orbital_residual < 1e-11,
      `All-orbital 3D residual < 1e-11 (ts=${p2.maxAllOrbitalResidual}, rs=${r2.max_all_orbital_residual})`,
    )
    assert(
      p2.maxRhfCommutatorErr < 1e-11 && r2.max_rhf_commutator_err < 1e-11,
      `RHF Fock-density commutator ||[F,P]||_F < 1e-11 (ts=${p2.maxRhfCommutatorErr}, rs=${r2.max_rhf_commutator_err})`,
    )
    assert(
      p2.allRhfVariationalBoundsHold && r2.all_rhf_variational_bounds_hold,
      'All RHF variational bounds and orbital Hessian stability must hold',
    )
    const minPotGain = ALLOW_SMOKE ? 2.0 : 8.0
    assert(p2.d4PotIsotropyGainOverZ3 > minPotGain, `D_4 potential isotropy gain > ${minPotGain}x`)
    if (!ALLOW_SMOKE) {
      assert(p2.hD4E1s < p2.hD4E2s && p2.hD4E2s < p2.hD4E2p && p2.hD4E2p < 0.0, 'H 3D D_4 1s < 2s < 2p < 0')
    } else {
      assert(p2.hD4E1s < p2.hD4E2s && p2.hD4E2s < 0.0, 'H smoke 1s < 2s < 0')
    }

    assert(p2.heFci1s2SingletEnergy < p2.heRhf1s2Energy, 'He FCI strictly below RHF (E_corr < 0)')
    assert(p2.heFci1s2SingletEnergy < p2.hePlusE1s, 'He strictly bound below He^+')
    assert(p2.heFirstIonizationEnergy > p2.hD4IonizationEnergy, 'IE_1(He) > IE_1(H) in full 3D D_4')
    assert(p2.heCoulombRepulsionShift > 3.0, 'He live 3D e-e repulsion shift > 3.0')
    assert(p2.heHundOrthoParaSplit > 0.015, 'He 3D Hund ortho-para split > 0.015')
    assert(p2.heK12 > 0.01, 'He 3D exchange integral K_12 > 0.01')
    assert(p2.heSingletDoubleOcc > 0.5 && p2.heTripletDoubleOcc === 0.0, 'He singlet occ > 0.5, triplet = 0')

    assert(p2.h2PlusREq >= 1 && p2.h2PlusDissociationEnergy > 0.1, 'H_2^+ 3D D_4 bound well')
    assert(p2.h2PlusInnerWallBarrier > 0.15 && p2.h2PlusAntibondGapEq > 0.3, 'H_2^+ inner wall & gap')
    assert(p2.h2REq >= 1 && p2.h2SingletDissociationEnergy > 0.025, 'H_2 3D D_4 covalent singlet bound')
    assert(p2.h2SingletInnerWallBarrier > 0.03, 'H_2 repulsive inner wall at R = 0')
    assert(p2.h2TripletIsUnbound && r2.h2_triplet_is_unbound, 'H_2 Pauli triplet unbound at all finite R')
    assert(p2.h2SingletTripletSplitEq > 0.05, 'H_2 singlet-triplet exchange splitting > 0.05')
    assert(
      p2.h2RhfStaticCorrErrorFar > 1.0 && p2.h2RhfStaticCorrErrorFar < 2.5,
      `H_2 RHF static correlation error at large R must be in (1.0, 2.5), got ${p2.h2RhfStaticCorrErrorFar}`,
    )
    assert(p2.h2D4R3IsotropyGainOverZ3 > 20.0, 'H_2 |R|=3 D_4 rotational isotropy gain > 20x')
    assert(
      p2.h2D4AxialVsDiagBindDiff < p2.h2Z3AxialVsDiagBindDiff,
      'H_2 axial (1,0,0) vs diagonal (1,1,0) cleaner on D_4 than Z^3',
    )

    // < 1e-9 TS vs Rust parity
    assertClose(p2.d4PotIsotropyGainOverZ3, r2.d4_pot_isotropy_gain_over_z3, PARITY_TOL, 'pot iso gain')
    assertClose(p2.hD4E1s, r2.h_d4_e_1s, PARITY_TOL, 'H 1s')
    assertClose(p2.hD4E2s, r2.h_d4_e_2s, PARITY_TOL, 'H 2s')
    assertClose(p2.hD4E2p, r2.h_d4_e_2p, PARITY_TOL, 'H 2p')
    assertClose(p2.hePlusE1s, r2.he_plus_e_1s, PARITY_TOL, 'He+ 1s')
    assertClose(p2.heRhf1s2Energy, r2.he_rhf_1s2_energy, PARITY_TOL, 'He RHF')
    assertClose(p2.heFci1s2SingletEnergy, r2.he_fci_1s2_singlet_energy, PARITY_TOL, 'He FCI ^1S')
    assertClose(p2.heFci1s2sTripletEnergy, r2.he_fci_1s2s_triplet_energy, PARITY_TOL, 'He FCI ^3S')
    assertClose(p2.heFci1s2sSingletEnergy, r2.he_fci_1s2s_singlet_energy, PARITY_TOL, 'He FCI 1s2s ^1S')
    assertClose(p2.heHundOrthoParaSplit, r2.he_hund_ortho_para_split, PARITY_TOL, 'He Hund split')
    assertClose(p2.heK12, r2.he_k_12, PARITY_TOL, 'He K12')
    assertClose(p2.h2PlusDissociationEnergy, r2.h2_plus_dissociation_energy, PARITY_TOL, 'H2+ De')
    assertClose(p2.h2SingletDissociationEnergy, r2.h2_singlet_dissociation_energy, PARITY_TOL, 'H2 De')
    assertClose(p2.h2D4R3IsotropyGainOverZ3, r2.h2_d4_r3_isotropy_gain_over_z3, 1e-6, 'H2 R=3 iso gain')
    assert(p2.curve.length === r2.curve.length, 'curve length parity')
    for (let i = 0; i < p2.curve.length; i++) {
      const tc = at(p2.curve, i)
      const rc = at(r2.curve, i)
      assert(tc.r === rc.r && tc.h2TripletDoubleOcc === 0.0, `curve[${i}]`)
      assert(
        tc.eH2Rhf <= tc.eH2RhfBare + 1e-12 && rc.e_h2_rhf <= rc.e_h2_rhf_bare + 1e-12,
        `curve[${i}] R=${tc.r} RHF variational bound E_RHF <= E_bare`,
      )
      assert(
        tc.eH2FciSinglet <= tc.eH2Rhf + 1e-12 && rc.e_h2_fci_singlet <= rc.e_h2_rhf + 1e-12,
        `curve[${i}] R=${tc.r} FCI <= RHF variational bound`,
      )
      assert(
        tc.h2RhfCommutatorErr < 1e-11 && rc.h2_rhf_commutator_err < 1e-11,
        `curve[${i}] R=${tc.r} RHF commutator ||[F,P]||_F < 1e-11`,
      )
      assertClose(tc.eH2PlusBonding, rc.e_h2_plus_bonding, PARITY_TOL, `curve[${i}] H2+`)
      assertClose(tc.eH2Rhf, rc.e_h2_rhf, PARITY_TOL, `curve[${i}] H2 RHF`)
      assertClose(tc.eH2RhfBare, rc.e_h2_rhf_bare, PARITY_TOL, `curve[${i}] H2 RHF bare`)
      assertClose(tc.eH2FciSinglet, rc.e_h2_fci_singlet, PARITY_TOL, `curve[${i}] H2 FCI S`)
      assertClose(tc.eH2FciTriplet, rc.e_h2_fci_triplet, PARITY_TOL, `curve[${i}] H2 FCI T`)
    }
    assert(p2.orientations.length === r2.orientations.length, 'orientations length parity')
    for (let i = 0; i < p2.orientations.length; i++) {
      const to = at(p2.orientations, i)
      const ro = at(r2.orientations, i)
      assert(to.label === ro.label, `orient[${i}] label`)
      assertClose(to.eD4Singlet, ro.e_d4_singlet, PARITY_TOL, `orient[${i}] D4`)
      assertClose(to.eZ3Singlet, ro.e_z3_singlet, PARITY_TOL, `orient[${i}] Z3`)
    }

    recordGate(
      'MBTN-G3',
      'Part 2: Full 3D D_4 two-electron RHF/FCI (H, He, H_2^+, H_2), Hund, isotropy & < 1e-9 parity',
      `L=${p2.latticeSide}, IE1(He)=${p2.heFirstIonizationEnergy.toFixed(4)}>${p2.hD4IonizationEnergy.toFixed(4)}, Hund=${p2.heHundOrthoParaSplit.toFixed(5)}, H2_De=${p2.h2SingletDissociationEnergy.toFixed(5)}, D4_R3_gain=${p2.h2D4R3IsotropyGainOverZ3.toFixed(2)}x`,
      t0,
    )
  }

  // Gate 4: Constructive Lean 4.35.0 & Rust Static Source Integrity
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean file: ${LEAN_PATH}`)
    const leanSrc = readFileSync(LEAN_PATH, 'utf8')
    const leanLines = leanSrc.split('\n')
    assert(leanLines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
    const head58 = leanLines.slice(0, 58).join('\n')
    assert(head58.includes('Scope:') && head58.includes('Does not prove:'), 'Lean top 58 lines need Scope:/Does not prove:')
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
      'thm_mbtn_exponential_hilbert_vs_ttn_parameter_separation',
      'thm_mbtn_variational_rayleigh_ritz_and_temple_weinstein_lower_bound',
      'thm_mbtn_schmidt_entanglement_positivity_and_product_zero',
      'thm_mbtn_two_electron_fci_dimensions_and_hund_exchange_splitting',
      'thm_mbtn_3d_d4_isotropy_invariance_of_coulomb_and_two_electron_integrals',
    ]
    assert(
      pubThms.length === 5 && expectedThms.every((n) => pubThms.includes(n)),
      `Expected exact 5 public thm_mbtn_* theorems, found: ${pubThms.join(', ')}`,
    )

    assert(existsSync(RUST_SRC_PATH), `Missing Rust src: ${RUST_SRC_PATH}`)
    const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
    const rustCode = rustSrc.replace(/\/\/[^\n]*/g, '')
    assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust missing #![forbid(unsafe_code)]')
    assert(rustSrc.includes('#![deny(warnings)]'), 'Rust missing #![deny(warnings)]')
    assert(!/\bHashMap\b|\bHashSet\b/.test(rustCode), 'Rust must not use HashMap or HashSet')

    recordGate(
      'MBTN-G4',
      'Constructive Lean 4.35.0 (5 thm_mbtn_*) & Rust source integrity',
      'module line 1, 5/5 thm_mbtn_* clean, 0 banned tokens, Rust forbid(unsafe_code)+deny(warnings)+BTreeMap',
      t0,
    )
  }

  // Gate 5: Dossier Prose Hygiene, Verbatim Sync Gate, & 0 Private Leaks across all 8 owned files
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

    const f1 = rustFull.part1_many_body_ttn
    const f2 = rustFull.part2_full_3d_atoms
    const syncTokens = [
      f1.n10_chi12_compression_ratio.toFixed(6),
      f1.n10_chi18_schmidt_entropy.toFixed(6),
      f2.d4_pot_isotropy_gain_over_z3.toFixed(6),
      Math.abs(f2.h_d4_e_1s).toFixed(6),
      Math.abs(f2.he_plus_e_1s).toFixed(6),
      Math.abs(f2.he_fci_1s2_singlet_energy).toFixed(6),
      Math.abs(f2.he_rhf_1s2_energy).toFixed(6),
      f2.he_first_ionization_energy.toFixed(6),
      f2.he_hund_ortho_para_split.toFixed(6),
      f2.he_k_12.toFixed(6),
      f2.h2_plus_dissociation_energy.toFixed(6),
      f2.h2_singlet_dissociation_energy.toFixed(6),
      f2.h2_singlet_inner_wall_barrier.toFixed(6),
      Math.abs(f2.h2_rhf_e_eq).toFixed(6),
      f2.h2_rhf_static_corr_error_far.toFixed(6),
      f2.h2_d4_r3_isotropy_gain_over_z3.toFixed(6),
      'thm_mbtn_exponential_hilbert_vs_ttn_parameter_separation',
      'thm_mbtn_variational_rayleigh_ritz_and_temple_weinstein_lower_bound',
      'thm_mbtn_schmidt_entanglement_positivity_and_product_zero',
      'thm_mbtn_two_electron_fci_dimensions_and_hund_exchange_splitting',
      'thm_mbtn_3d_d4_isotropy_invariance_of_coulomb_and_two_electron_integrals',
    ]
    for (const tok of syncTokens) {
      assert(dossier.includes(tok), `Dossier verbatim sync missing token: ${tok}`)
    }

    const ownedFiles = [
      'code/proof/Vibe/ManyBodyTensorProductTTNAnd3DAtoms.lean',
      'code/compute/physics/many-body-ttn-3d-atoms-rust/Cargo.toml',
      'code/compute/physics/many-body-ttn-3d-atoms-rust/src/main.rs',
      'code/compute/physics/many-body-ttn-3d-atoms-rust/results-smoke.json',
      'code/compute/physics/many-body-ttn-3d-atoms-rust/results-full.json',
      'code/physics/many-body-tensor-product-ttn-and-3d-atoms.ts',
      'test/verify/many-body-tensor-product-ttn-and-3d-atoms.ts',
      'note/many-body-tensor-product-ttn-and-3d-atoms.md',
    ]
    const leaks = scanOwnedFilesForPrivateLeaks(REPO_ROOT, ownedFiles)
    assert(leaks.length === 0, `Private-path leak(s) detected: ${leaks.join(', ')}`)

    recordGate(
      'MBTN-G5',
      'Dossier prose hygiene, verbatim sync gate, & 0 private leaks across 8 owned files',
      `0 em-dashes, 0 semicolons, 0 comma-headings, ${syncTokens.length}/${syncTokens.length} sync tokens, 0 leaks`,
      t0,
    )
  }

  // Gate 6: 10/10 Live Perturbed-Computation Mutants Killed (0 survivors)
  {
    const t0 = performance.now()
    const baseN6E0 = at(ts.part1.suites, 1).e0Exact

    const mutants: MutantCase[] = [
      {
        id: 'M01',
        name: 'non-unitary-ttn-isometry-scaling',
        description: 'Scaling internal TTN isometries W by 1.05x breaks W^T W = I and state norm',
        run: () => {
          const m1 = runPart1ManyBodyTtn(true, { scaleIsometryNonUnit: true, sizesOverride: [6] })
          assertMutantRejected(
            () => m1.maxIsometryErrAll < 1e-12 && at(m1.suites, 0).runs.every((r) => r.stateNormErr < 1e-12),
            'M01-non-unitary-isometry',
          )
        },
      },
      {
        id: 'M02',
        name: 'admix-excited-non-eigenstate-into-ttn-root',
        description: 'Unitary 0.45 rad rotation of converged TTN root into orthogonal excited subspace blows up live energy variance and Kato-Temple width while preserving ||psi|| = 1',
        run: () => {
          const m1 = runPart1ManyBodyTtn(true, { admixExcitedRootState: true, sizesOverride: [6] })
          const s = at(m1.suites, 0)
          const best = at(s.runs, s.runs.length - 1)
          assert(best.stateNormErr < 1e-12 && best.treeVsFullConsistency < 1e-11, 'M02 must remain normalized TTN state')
          assertMutantRejected(
            () =>
              best.e0TtnFullEval - best.templeLowerBound < 1e-3 &&
              best.energyVariance < 1e-3 &&
              best.e0Err < 1e-4,
            'M02-admix-excited-non-eigenstate',
          )
        },
      },
      {
        id: 'M03',
        name: 'clamp-ttn-bond-dim-to-product-chi1',
        description: 'Clamping chi = 1 eliminates central-cut entanglement S_vN = 0 and creates macroscopic energy error',
        run: () => {
          const m1 = runPart1ManyBodyTtn(true, { clampChiTo1: true, sizesOverride: [6] })
          const s = at(m1.suites, 0)
          const best = at(s.runs, s.runs.length - 1)
          assertMutantRejected(
            () => best.schmidtEntropyCentral > 0.05 && best.e0Err < 1e-4,
            'M03-product-chi1-clamp',
          )
        },
      },
      {
        id: 'M04',
        name: 'flip-transverse-clock-field-sign',
        description: 'Flipping transverse Z_3 clock field sign destroys ground energy and spectral gap parity',
        run: () => {
          const m1 = runPart1ManyBodyTtn(true, { flipTransverseFieldSign: true, sizesOverride: [6] })
          assertMutantRejected(() => Math.abs(at(m1.suites, 0).e0Exact - baseN6E0) < 1e-3, 'M04-flip-h-sign')
        },
      },
      {
        id: 'M05',
        name: 'zero-chiral-z3-coupling',
        description: 'Zeroing chiral clock phase g_chiral = 0 shifts exact N=6 ground energy away from chiral reference',
        run: () => {
          const m1 = runPart1ManyBodyTtn(true, { zeroChiralCoupling: true, sizesOverride: [6] })
          assertMutantRejected(
            () => Math.abs(at(m1.suites, 0).e0Exact - baseN6E0) < 1e-3,
            'M05-zero-chiral-phase',
          )
        },
      },
      {
        id: 'M06',
        name: 'corrupt-3d-d4-gauss-poisson-kernel',
        description: 'Perturbing V_{D4}(0) by +0.05 violates discrete 3D Gauss-law Poisson residual < 1e-14',
        run: () => {
          const m2 = runPart2Full3DAtoms(true, { corruptGaussPoisson: true })
          assertMutantRejected(() => m2.d4GaussResidual < 1e-14, 'M06-corrupt-gauss-poisson')
        },
      },
      {
        id: 'M07',
        name: 'disable-3d-two-electron-coulomb-repulsion',
        description: 'Setting (pq|rs) = 0 kills Helium repulsion shift, Hund ortho-para splitting, and K_12',
        run: () => {
          const m2 = runPart2Full3DAtoms(true, { disableTwoElectronRepulsion: true })
          assertMutantRejected(
            () => m2.heCoulombRepulsionShift > 1.0 && m2.heHundOrthoParaSplit > 0.01 && m2.heK12 > 0.005,
            'M07-disable-ee-repulsion',
          )
        },
      },
      {
        id: 'M08',
        name: 'zero-h2-nuclear-repulsion',
        description: 'Removing +g_coul V_{D4}(R) collapses H_2 equilibrium to R_eq = 0 with no inner wall',
        run: () => {
          const m2 = runPart2Full3DAtoms(true, { zeroNuclearRepulsion: true })
          assertMutantRejected(
            () => m2.h2REq >= 1 && m2.h2SingletInnerWallBarrier > 0.02,
            'M08-zero-nuclear-repulsion',
          )
        },
      },
      {
        id: 'M09',
        name: 'downgrade-3d-d4-stencil-to-cubic-z3',
        description: 'Replacing 3D D_4 18-neighbor stencil with cubic Z^3 destroys potential and H_2 isotropy gains',
        run: () => {
          const m2 = runPart2Full3DAtoms(true, { downgradeD4ToZ3: true })
          assertMutantRejected(
            () => m2.d4PotIsotropyGainOverZ3 > 1.5 && m2.h2D4R3IsotropyGainOverZ3 > 5.0,
            'M09-downgrade-d4-to-z3',
          )
        },
      },
      {
        id: 'M10',
        name: 'flip-triplet-fci-exchange-sign',
        description: 'Flipping antisymmetric triplet exchange (-K -> +K) destroys He triplet energy and H_2 singlet-triplet splitting',
        run: () => {
          const m2 = runPart2Full3DAtoms(true, { flipTripletExchangeSign: true })
          assertMutantRejected(
            () => m2.heHundOrthoParaSplit > 0.015 && m2.h2SingletTripletSplitEq < 0.5,
            'M10-flip-triplet-exchange',
          )
        },
      },
    ]

    const summary = await runMutantSuite(mutants)
    const survivors = summary.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.name}): ${r.reason}`)
    assert(
      summary.killed === 10 && summary.survived === 0,
      `Mutant suite failed: ${summary.killed}/${summary.total} killed, ${summary.survived} survived: ${survivors.join(' | ')}`,
    )
    recordGate(
      'MBTN-G6',
      '10/10 live perturbed-computation negative-control mutants KILLED (0 survivors)',
      summary.results.map((r) => `${r.id}:${r.killed ? 'KILLED' : 'SURVIVED'}`).join(', '),
      t0,
    )
  }

  // Gate 7: Runtime & Memory Budget
  {
    const t0 = performance.now()
    const wallMs = performance.now() - START_MS
    const rssBytes = process.memoryUsage().rss
    const rssMb = rssBytes / (1024 * 1024)
    assert(wallMs <= MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms > ${MAX_WALL_MS} ms`)
    assert(rssBytes <= MAX_RSS_BYTES, `RSS budget exceeded: ${rssMb.toFixed(1)} MB > 240 MB`)
    recordGate(
      'MBTN-G7',
      'Deterministic wall-time (< 4.5 s) & RSS (< 240 MB) budget',
      `wall=${wallMs.toFixed(1)} ms, rss=${rssMb.toFixed(1)} MB, mode=${ALLOW_SMOKE ? 'smoke' : 'full'}`,
      t0,
    )
  }

  console.log(
    `[ALL PASS] many-body-tensor-product-ttn-and-3d-atoms (${ALLOW_SMOKE ? 'smoke' : 'full'}): 7/7 gates, 10/10 mutants KILLED`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
