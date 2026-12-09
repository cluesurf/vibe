// =================================================================================================
// 3-LEVEL 3D D_4 WAVELET AMR & NUCLEAR-CUSP ATOMS: FAIL-CLOSED VERIFIER
// =================================================================================================
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript,
// zero cwd dependence (import.meta.url), fast (< 4.5 s, < 240 MB RSS), supports full & --allow-smoke.
//
// Verifies:
//   - Live TS 3-part engine `code/physics/multiscale-d4-wavelet-amr-and-cusp-atoms.ts`
//   - Zero-dep Rust crate `code/compute/physics/multiscale-d4-wavelet-amr-rust/` (< 1e-9 parity)
//   - Constructive Lean 4.35.0 hygiene of `code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean`
//   - Dossier prose hygiene, private-path scan across all 8 owned files, & verbatim dossier sync gate
//   - 10/10 live perturbed-computation mutants KILLED (`runMutantSuite`, 0 survivors)
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  buildAmrGraphWithBdy,
  buildAmrHierarchy,
  computeD4Greens31,
  computeShellFluxes,
  findAmrLeaf,
  G_COULOMB,
  HALF_L,
  L_PHYS,
  runMultiscaleD4WaveletAmrPipeline,
  solveAmrPcg,
  solveNonRefluxedControl,
  solveVariationalAmrSector,
  wavelet3dFwd,
  wavelet3dInv,
  Z_EFF_ORBITAL,
} from '../../code/physics/multiscale-d4-wavelet-amr-and-cusp-atoms'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean')
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/multiscale-d4-wavelet-amr-rust/src/main.rs',
)
const RUST_CARGO_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/multiscale-d4-wavelet-amr-rust/Cargo.toml',
)
const DOSSIER_PATH = resolve(REPO_ROOT, 'note/multiscale-d4-wavelet-amr-and-cusp-atoms.md')
const RUST_FULL_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/multiscale-d4-wavelet-amr-rust/results-full.json',
)
const RUST_JSON_PATH = resolve(
  REPO_ROOT,
  ALLOW_SMOKE
    ? 'code/compute/physics/multiscale-d4-wavelet-amr-rust/results-smoke.json'
    : 'code/compute/physics/multiscale-d4-wavelet-amr-rust/results-full.json',
)

const START_MS = performance.now()
const MAX_WALL_MS = 4_500
const MAX_RSS_BYTES = 240 * 1024 * 1024
const PARITY_TOL = 1e-9

const PRIVATE_PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: 'home-path', re: new RegExp('/(Users|home)/[A-Za-z0-9._-]+/') },
  {
    name: 'local-hostname',
    re: new RegExp('\\b[A-Za-z0-9][A-Za-z0-9-]*-[A-Za-z0-9-]*\\.loc' + 'al\\b'),
  },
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

interface RustRate {
  readonly keep_fraction: number
  readonly retained_count: number
  readonly haar_l2_err: number
  readonly haar_parseval_identity_err: number
  readonly dd22_l2_err: number
  readonly dd22_energy_err: number
  readonly dd22_energy_rel_err: number
}

interface RustOrbital {
  readonly name: string
  readonly exact_energy: number
  readonly haar_inv_linf_err: number
  readonly haar_parseval_norm_err: number
  readonly dd22_inv_linf_err: number
  readonly cusp_concentration_5pct: number
  readonly rates: readonly RustRate[]
}

interface RustH2pPoint {
  readonly r: number
  readonly amr_dofs: number
  readonly v_nn: number
  readonly e_sigma_g_amr: number
  readonly e_sigma_u_amr: number
  readonly e_sigma_g_coarse: number
  readonly e_sigma_u_coarse: number
  readonly splitting_amr: number
}

interface RustJson {
  readonly mode: string
  readonly wall_ms: number
  readonly epistemic_ledger: {
    readonly tier_a_exact_berger_colella_flux_conservation: boolean
    readonly tier_a_reversible_wavelet_lifting_bijection: boolean
    readonly tier_a_variational_rayleigh_ritz_monotonicity: boolean
    readonly tier_b_live_3d_d4_amr_coulomb_and_atoms: boolean
    readonly tier_c_continuum_singular_limit_closed_in_lean: boolean
    readonly tier_c_many_electron_ci_complete: boolean
  }
  readonly part1_amr_gauss_poisson: {
    readonly amr_active_dofs: number
    readonly amr_l0_dofs: number
    readonly amr_l1_dofs: number
    readonly amr_l2_dofs: number
    readonly uniform_fine_dofs: number
    readonly dof_compression_ratio: number
    readonly four_level_amr_dofs: number
    readonly four_level_uniform_dofs: number
    readonly four_level_compression_ratio: number
    readonly q_total: number
    readonly d4_cg_iters: number
    readonly d4_cg_rel_residual: number
    readonly d4_flux_l2: number
    readonly d4_flux_l1: number
    readonly d4_flux_l0: number
    readonly d4_flux_err_l2: number
    readonly d4_flux_err_l1: number
    readonly d4_flux_err_l0: number
    readonly z3_flux_err_l2: number
    readonly z3_flux_err_l1: number
    readonly z3_flux_err_l0: number
    readonly non_refluxed_flux_l2: number
    readonly non_refluxed_flux_l1: number
    readonly non_refluxed_flux_l0: number
    readonly non_refluxed_err_l2: number
    readonly non_refluxed_err_l1: number
    readonly non_refluxed_err_l0: number
    readonly uniform_fine_d4_gauss_residual: number
    readonly uniform_fine_z3_gauss_residual: number
    readonly core_phi_uniform_fine: number
    readonly core_phi_amr: number
    readonly core_phi_coarse_8: number
    readonly core_rel_err_amr: number
    readonly core_rel_err_coarse_8: number
    readonly core_error_reduction_factor: number
    readonly l1_shell_rel_err_amr: number
    readonly l0_shell_rel_err_amr: number
    readonly iso_l2_d4_spread: number
    readonly iso_l2_z3_spread: number
    readonly iso_l2_d4_advantage: number
    readonly iso_l1_d4_spread: number
    readonly iso_l1_z3_spread: number
    readonly iso_l1_d4_advantage: number
    readonly iso_l0_d4_spread: number
    readonly iso_l0_z3_spread: number
    readonly iso_l0_d4_advantage: number
    readonly iso_unif32_r26_d4_spread: number
    readonly iso_unif32_r26_z3_spread: number
    readonly iso_unif32_r26_d4_advantage: number
    readonly iso_scale_h2_d4_spread: number
    readonly iso_scale_h2_z3_spread: number
    readonly iso_scale_h2_d4_advantage: number
    readonly iso_scale_h4_d4_spread: number
    readonly iso_scale_h4_z3_spread: number
    readonly iso_scale_h4_d4_advantage: number
  }
  readonly part2_wavelet_lifting: {
    readonly grid_n: number
    readonly total_sites: number
    readonly octaves: number
    readonly max_haar_inv_linf_err: number
    readonly max_dd22_inv_linf_err: number
    readonly max_haar_parseval_err: number
    readonly orbitals: readonly RustOrbital[]
  }
  readonly part3_variational_amr_atoms: {
    readonly uniform_fine_dofs: number
    readonly coarse_dofs: number
    readonly amr_2l_dofs: number
    readonly amr_3l_dofs: number
    readonly amr_3l_dof_compression: number
    readonly greens_31_gauss_residual: number
    readonly h_1s_fine: number
    readonly h_1s_amr_3l: number
    readonly h_1s_amr_2l: number
    readonly h_1s_coarse: number
    readonly h_2s_fine: number
    readonly h_2s_amr_3l: number
    readonly h_2s_amr_2l: number
    readonly h_2s_coarse: number
    readonly h_2p_fine: number
    readonly h_2p_amr_3l: number
    readonly h_2p_amr_2l: number
    readonly h_2p_coarse: number
    readonly h_1s_err_coarse: number
    readonly h_1s_err_amr_3l: number
    readonly h_1s_cusp_error_reduction: number
    readonly h_fine_a1g_full_residual: number
    readonly h_fine_t1u_full_residual: number
    readonly max_amr_rayleigh_lift_err: number
    readonly variational_ordering_satisfied: boolean
    readonly h2p_r_eq: number
    readonly h2p_d_e_amr: number
    readonly h2p_inner_barrier_amr: number
    readonly h2p_req_e_sigma_g_fine: number
    readonly h2p_req_e_sigma_u_fine: number
    readonly h2p_req_variational_satisfied: boolean
    readonly h2p_curve: readonly RustH2pPoint[]
  }
}

async function main(): Promise<void> {
  const modeLabel = ALLOW_SMOKE ? 'smoke' : 'full'
  console.log(
    `=== 3-LEVEL 3D D_4 WAVELET AMR & CUSP ATOMS VERIFIER (${modeLabel.toUpperCase()}) ===`,
  )

  const tRun = performance.now()
  const ts = runMultiscaleD4WaveletAmrPipeline(ALLOW_SMOKE)

  // G1: Part 1 Conservative 3-Level AMR Gauss-Poisson & Isotropy
  const p1 = ts.part1
  assert(p1.amrActiveDofs === 1408, `Expected 1408 active AMR DOFs, got ${p1.amrActiveDofs}`)
  assert(p1.amrL0Dofs === 448 && p1.amrL1Dofs === 448 && p1.amrL2Dofs === 512, 'Level DOF split')
  assert(p1.uniformFineDofs === 32768, 'Uniform 32^3 DOFs')
  assert(p1.dofCompressionRatio > 23.2, `Expected >23.2x compression, got ${p1.dofCompressionRatio}`)
  assert(p1.fourLevelCompressionRatio > 141.0, '4-level compression > 141x')
  assert(p1.d4FluxErrL2 < 1e-13, `L2 flux err ${p1.d4FluxErrL2}`)
  assert(p1.d4FluxErrL1 < 1e-13, `L1 flux err ${p1.d4FluxErrL1}`)
  assert(p1.d4FluxErrL0 < 1e-13, `L0 flux err ${p1.d4FluxErrL0}`)
  assert(p1.z3FluxErrL2 < 1e-13 && p1.z3FluxErrL1 < 1e-13 && p1.z3FluxErrL0 < 1e-13, 'Z3 flux err')
  assert(p1.nonRefluxedErrL2 > 0.25 && p1.nonRefluxedErrL1 > 0.25, 'Non-refluxed breaks Gauss >25%')
  assert(p1.uniformFineD4GaussResidual < 1e-13, 'Uniform 32^3 D4 residual')
  assert(p1.coreRelErrAmr < 0.015, `Core rel err AMR ${p1.coreRelErrAmr}`)
  assert(p1.coreErrorReductionFactor > 50.0, `Core error reduction ${p1.coreErrorReductionFactor}`)
  assert(p1.isoL2D4Advantage > 15.0, `L2 D4 isotropy advantage ${p1.isoL2D4Advantage}`)
  assert(p1.isoUnif32R26D4Advantage > 150.0, `Unif32 D4 isotropy advantage ${p1.isoUnif32R26D4Advantage}`)
  assert(p1.isoScaleH2D4Advantage > 100.0 && p1.isoScaleH4D4Advantage > 100.0, 'h=2,4 D4 isotropy')
  recordGate(
    'G1',
    'Part 1 Conservative 3-Level 3D D_4 AMR Gauss-Poisson & Isotropy',
    `dofs=${p1.amrActiveDofs}/${p1.uniformFineDofs} (${p1.dofCompressionRatio.toFixed(2)}x), flux_err=(${p1.d4FluxErrL2.toExponential(2)}, ${p1.d4FluxErrL1.toExponential(2)}, ${p1.d4FluxErrL0.toExponential(2)}), nonreflux=${(p1.nonRefluxedErrL2 * 100).toFixed(1)}%, core_red=${p1.coreErrorReductionFactor.toFixed(2)}x, D4_iso_L2=${p1.isoL2D4Advantage.toFixed(2)}x`,
    tRun,
  )

  // G2: Part 2 Reversible 3D Wavelet Lifting Compression
  const t2 = performance.now()
  const p2 = ts.part2
  assert(p2.maxHaarInvLinfErr < 1e-14, `Haar inv err ${p2.maxHaarInvLinfErr}`)
  assert(p2.maxDd22InvLinfErr < 1e-14, `DD22 inv err ${p2.maxDd22InvLinfErr}`)
  assert(p2.maxHaarParsevalErr < 1e-13, `Haar Parseval err ${p2.maxHaarParsevalErr}`)
  assert(p2.orbitals.length === 4, 'Expected 4 orbitals')
  for (const orb of p2.orbitals) {
    assert(orb.exactEnergy < 0, `Orbital ${orb.name} must be bound: E=${orb.exactEnergy}`)
    assert(orb.rates.length === 3, 'Expected 3 retention rates')
    for (const r of orb.rates) {
      assert(r.haarParsevalIdentityErr < 1e-13, `Parseval id err ${orb.name}: ${r.haarParsevalIdentityErr}`)
    }
    const r5 = at(orb.rates, 0)
    const r10 = at(orb.rates, 1)
    const r20 = at(orb.rates, 2)
    assert(r20.haarL2Err < r10.haarL2Err && r10.haarL2Err < r5.haarL2Err, `Haar L2 monotonic ${orb.name}`)
    assert(r20.dd22L2Err < r10.dd22L2Err && r10.dd22L2Err < r5.dd22L2Err, `DD22 L2 monotonic ${orb.name}`)
    assert(r20.dd22EnergyErr < r5.dd22EnergyErr, `DD22 energy improves 5%->20% for ${orb.name}`)
  }
  const orb1s = at(p2.orbitals, 0)
  if (!ALLOW_SMOKE) {
    assert(at(orb1s.rates, 0).dd22EnergyErr < 1e-4, '1s 5% energy err < 1e-4')
    assert(at(orb1s.rates, 2).dd22EnergyErr < 1e-6, '1s 20% energy err < 1e-6')
  }
  recordGate(
    'G2',
    'Part 2 Reversible 3D Wavelet Lifting Compression (Haar + CDF 2,2)',
    `N=${p2.gridN}^3, inv_err=(${p2.maxHaarInvLinfErr.toExponential(2)}, ${p2.maxDd22InvLinfErr.toExponential(2)}), parseval=${p2.maxHaarParsevalErr.toExponential(2)}, 1s_dE=(${at(orb1s.rates, 0).dd22EnergyErr.toExponential(2)}, ${at(orb1s.rates, 1).dd22EnergyErr.toExponential(2)}, ${at(orb1s.rates, 2).dd22EnergyErr.toExponential(2)})`,
    t2,
  )

  // G3: Part 3 Variational 3-Level Q_1 D_4 AMR Atomic Eigenproblem
  const t3 = performance.now()
  const p3 = ts.part3
  assert(p3.uniformFineDofs === 29791 && p3.amr3lDofs === 975, 'Part 3 DOF counts')
  assert(p3.amr3lDofCompression > 30.5, 'Part 3 >30.5x compression')
  assert(p3.greens31GaussResidual < 1e-13, '31^3 Green residual')
  assert(p3.variationalOrderingSatisfied, 'Rayleigh-Ritz variational ordering satisfied')
  assert(p3.h1sFine < 0 && p3.h2sFine < 0 && p3.h2pFine < 0, 'All H 1s/2s/2p strictly bound')
  assert(p3.h1sCuspErrorReduction > 1000.0, `1s cusp error reduction ${p3.h1sCuspErrorReduction}`)
  assert(p3.hFineA1gFullResidual < 1e-11 && p3.hFineT1uFullResidual < 1e-11, 'Full 31^3 residuals')
  assert(p3.maxAmrRayleighLiftErr < 1e-12, `Lifted AMR Rayleigh err ${p3.maxAmrRayleighLiftErr}`)
  assert(p3.h2pREq === 2 && p3.h2pDEAmr > 0.04 && p3.h2pInnerBarrierAmr > 0.1, 'H2+ bonding well')
  assert(p3.h2pReqVariationalSatisfied, 'H2+ variational bracketing at R_eq')
  for (const pt of p3.h2pCurve) {
    assert(pt.splittingAmr > 0, `Positive splitting at R=${pt.r}`)
    assert(pt.eSigmaGAmr <= pt.eSigmaGCoarse + 1e-11, `H2+ AMR <= coarse at R=${pt.r}`)
  }
  recordGate(
    'G3',
    'Part 3 Variational 3-Level 3D D_4 AMR Atomic Eigenproblem (H & H_2^+)',
    `dofs=${p3.amr3lDofs}/${p3.uniformFineDofs} (${p3.amr3lDofCompression.toFixed(2)}x), 1s_cusp_red=${p3.h1sCuspErrorReduction.toFixed(1)}x, H2+_Req=${p3.h2pREq}, De=${p3.h2pDEAmr.toFixed(5)}`,
    t3,
  )

  // G4: Strict < 1e-9 TS-vs-Rust Parity
  const t4 = performance.now()
  assert(existsSync(RUST_JSON_PATH), `Missing Rust JSON: ${RUST_JSON_PATH}`)
  const rs = JSON.parse(readFileSync(RUST_JSON_PATH, 'utf8')) as RustJson
  assert(rs.mode === modeLabel, `Rust JSON mode mismatch: ${rs.mode} vs ${modeLabel}`)
  assert(
    rs.epistemic_ledger.tier_a_exact_berger_colella_flux_conservation &&
      rs.epistemic_ledger.tier_a_reversible_wavelet_lifting_bijection &&
      rs.epistemic_ledger.tier_a_variational_rayleigh_ritz_monotonicity &&
      rs.epistemic_ledger.tier_b_live_3d_d4_amr_coulomb_and_atoms &&
      !rs.epistemic_ledger.tier_c_continuum_singular_limit_closed_in_lean &&
      !rs.epistemic_ledger.tier_c_many_electron_ci_complete,
    'Epistemic ledger flags',
  )

  const rp1 = rs.part1_amr_gauss_poisson
  assert(p1.amrActiveDofs === rp1.amr_active_dofs, 'P1 amr_active_dofs parity')
  assertClose(p1.dofCompressionRatio, rp1.dof_compression_ratio, PARITY_TOL, 'P1 compression')
  assertClose(p1.d4FluxL2, rp1.d4_flux_l2, PARITY_TOL, 'P1 d4_flux_l2')
  assertClose(p1.d4FluxL1, rp1.d4_flux_l1, PARITY_TOL, 'P1 d4_flux_l1')
  assertClose(p1.d4FluxL0, rp1.d4_flux_l0, PARITY_TOL, 'P1 d4_flux_l0')
  assertClose(p1.nonRefluxedFluxL2, rp1.non_refluxed_flux_l2, PARITY_TOL, 'P1 nonreflux L2')
  assertClose(p1.nonRefluxedFluxL1, rp1.non_refluxed_flux_l1, PARITY_TOL, 'P1 nonreflux L1')
  assertClose(p1.corePhiUniformFine, rp1.core_phi_uniform_fine, PARITY_TOL, 'P1 core_phi_unif')
  assertClose(p1.corePhiAmr, rp1.core_phi_amr, PARITY_TOL, 'P1 core_phi_amr')
  assertClose(p1.corePhiCoarse8, rp1.core_phi_coarse_8, PARITY_TOL, 'P1 core_phi_c8')
  assertClose(p1.coreErrorReductionFactor, rp1.core_error_reduction_factor, PARITY_TOL, 'P1 core_red')
  assertClose(p1.l1ShellRelErrAmr, rp1.l1_shell_rel_err_amr, PARITY_TOL, 'P1 l1_shell_err')
  assertClose(p1.l0ShellRelErrAmr, rp1.l0_shell_rel_err_amr, PARITY_TOL, 'P1 l0_shell_err')
  assertClose(p1.isoL2D4Spread, rp1.iso_l2_d4_spread, PARITY_TOL, 'P1 iso_l2_d4')
  assertClose(p1.isoL2Z3Spread, rp1.iso_l2_z3_spread, PARITY_TOL, 'P1 iso_l2_z3')
  assertClose(p1.isoUnif32R26D4Advantage, rp1.iso_unif32_r26_d4_advantage, PARITY_TOL, 'P1 iso_u32')
  assertClose(p1.isoScaleH2D4Advantage, rp1.iso_scale_h2_d4_advantage, PARITY_TOL, 'P1 iso_h2')
  assertClose(p1.isoScaleH4D4Advantage, rp1.iso_scale_h4_d4_advantage, PARITY_TOL, 'P1 iso_h4')

  const rp2 = rs.part2_wavelet_lifting
  assert(p2.gridN === rp2.grid_n && p2.orbitals.length === rp2.orbitals.length, 'P2 grid parity')
  for (let i = 0; i < p2.orbitals.length; i++) {
    const to = at(p2.orbitals, i)
    const ro = at(rp2.orbitals, i)
    assert(to.name === ro.name, `P2 orbital name ${i}`)
    assertClose(to.exactEnergy, ro.exact_energy, PARITY_TOL, `P2 ${to.name} exact_energy`)
    assertClose(to.cuspConcentration5pct, ro.cusp_concentration_5pct, PARITY_TOL, `P2 ${to.name} cusp`)
    for (let j = 0; j < to.rates.length; j++) {
      const tr = at(to.rates, j)
      const rr = at(ro.rates, j)
      assert(tr.retainedCount === rr.retained_count, `P2 ${to.name} retained ${j}`)
      assertClose(tr.haarL2Err, rr.haar_l2_err, PARITY_TOL, `P2 ${to.name} haar_l2[${j}]`)
      assertClose(tr.dd22L2Err, rr.dd22_l2_err, PARITY_TOL, `P2 ${to.name} dd22_l2[${j}]`)
      assertClose(tr.dd22EnergyErr, rr.dd22_energy_err, PARITY_TOL, `P2 ${to.name} dd22_dE[${j}]`)
    }
  }

  const rp3 = rs.part3_variational_amr_atoms
  assert(p3.amr3lDofs === rp3.amr_3l_dofs && p3.h2pREq === rp3.h2p_r_eq, 'P3 DOF/Req parity')
  assertClose(p3.h1sFine, rp3.h_1s_fine, PARITY_TOL, 'P3 h_1s_fine')
  assertClose(p3.h1sAmr3l, rp3.h_1s_amr_3l, PARITY_TOL, 'P3 h_1s_amr_3l')
  assertClose(p3.h1sAmr2l, rp3.h_1s_amr_2l, PARITY_TOL, 'P3 h_1s_amr_2l')
  assertClose(p3.h1sCoarse, rp3.h_1s_coarse, PARITY_TOL, 'P3 h_1s_coarse')
  assertClose(p3.h2sFine, rp3.h_2s_fine, PARITY_TOL, 'P3 h_2s_fine')
  assertClose(p3.h2sAmr3l, rp3.h_2s_amr_3l, PARITY_TOL, 'P3 h_2s_amr_3l')
  assertClose(p3.h2pFine, rp3.h_2p_fine, PARITY_TOL, 'P3 h_2p_fine')
  assertClose(p3.h2pAmr3l, rp3.h_2p_amr_3l, PARITY_TOL, 'P3 h_2p_amr_3l')
  assertClose(p3.h1sCuspErrorReduction, rp3.h_1s_cusp_error_reduction, PARITY_TOL, 'P3 1s_red')
  assertClose(p3.h2pDEAmr, rp3.h2p_d_e_amr, PARITY_TOL, 'P3 h2p_d_e')
  assertClose(p3.h2pInnerBarrierAmr, rp3.h2p_inner_barrier_amr, PARITY_TOL, 'P3 h2p_barrier')
  assertClose(p3.h2pReqESigmaGFine, rp3.h2p_req_e_sigma_g_fine, PARITY_TOL, 'P3 h2p_req_sg_fine')
  assertClose(p3.h2pReqESigmaUFine, rp3.h2p_req_e_sigma_u_fine, PARITY_TOL, 'P3 h2p_req_su_fine')
  assert(p3.h2pCurve.length === rp3.h2p_curve.length, 'P3 h2p_curve length')
  for (let i = 0; i < p3.h2pCurve.length; i++) {
    const tp = at(p3.h2pCurve, i)
    const rp = at(rp3.h2p_curve, i)
    assert(tp.r === rp.r && tp.amrDofs === rp.amr_dofs, `P3 curve[${i}] R/DOFs`)
    assertClose(tp.eSigmaGAmr, rp.e_sigma_g_amr, PARITY_TOL, `P3 curve[${i}] sg_amr`)
    assertClose(tp.eSigmaUAmr, rp.e_sigma_u_amr, PARITY_TOL, `P3 curve[${i}] su_amr`)
    assertClose(tp.eSigmaGCoarse, rp.e_sigma_g_coarse, PARITY_TOL, `P3 curve[${i}] sg_coarse`)
  }
  recordGate(
    'G4',
    'Strict < 1e-9 TS-vs-Rust JSON Parity & Epistemic Ledger',
    `All Part 1, Part 2, Part 3 observables match ${modeLabel} Rust JSON within < 1e-9`,
    t4,
  )

  // G5: Constructive Lean 4.35.0 & Zero-Dep Rust Crate Hygiene
  const t5 = performance.now()
  const leanSrc = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanSrc.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 must be `module`')
  const docCloseLine = leanLines.findIndex((l) => l.trim() === '-/') + 1
  assert(docCloseLine > 0 && docCloseLine < 58, `Lean docstring closes at line ${docCloseLine} >= 58`)
  assert(leanSrc.includes('Scope:') && leanSrc.includes('Does not prove:'), 'Lean Scope/Does not prove')
  assert(
    leanSrc.includes('namespace Vibe') &&
      leanSrc.includes('namespace MultiscaleD4WaveletAMRAndCuspAtoms'),
    'Nested Vibe namespaces',
  )
  const expectedThms = [
    'thm_mdwa_berger_colella_gauss_flux_conservation',
    'thm_mdwa_reversible_lifting_bijection',
    'thm_mdwa_parseval_wavelet_truncation_bound',
    'thm_mdwa_nested_amr_dof_compression_scaling',
    'thm_mdwa_variational_rayleigh_ritz_amr_monotonicity',
  ]
  for (const thm of expectedThms) {
    assert(leanSrc.includes(`theorem ${thm}`), `Missing Lean headline theorem ${thm}`)
  }
  for (const banned of [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\blemma\b/,
    /\bopen\s+Classical\b/,
  ]) {
    assert(!banned.test(leanSrc), `Banned Lean token matched: ${banned}`)
  }
  const rustSrc = readFileSync(RUST_SRC_PATH, 'utf8')
  const cargoSrc = readFileSync(RUST_CARGO_PATH, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust forbid(unsafe_code)')
  assert(rustSrc.includes('#![deny(warnings)]'), 'Rust deny(warnings)')
  assert(rustSrc.includes('BTreeMap'), 'Rust deterministic BTreeMap')
  const depSection = cargoSrc.split('[dependencies]')[1]?.split('[')[0] ?? ''
  assert(depSection.trim() === '', `Rust crate must have zero external deps, found: ${depSection}`)
  recordGate(
    'G5',
    'Constructive Lean 4.35.0 & Zero-Dep Rust Crate Hygiene',
    `5/5 thm_mdwa_* theorems, docstring closes line ${docCloseLine}, 0 banned tokens, 0 Rust deps`,
    t5,
  )

  // G6: Dossier Prose Hygiene, Private-Path Scan, & Verbatim Sync Gate
  const t6 = performance.now()
  const dossier = readFileSync(DOSSIER_PATH, 'utf8')
  assert(!dossier.includes('\u2014'), 'Dossier must contain zero em-dashes')
  const proseNoCode = dossier.replace(/`[^`]*`/g, '')
  assert(!proseNoCode.includes(';'), 'Dossier prose must contain zero semicolons')
  const ownedFiles = [
    'code/proof/Vibe/MultiscaleD4WaveletAMRAndCuspAtoms.lean',
    'code/compute/physics/multiscale-d4-wavelet-amr-rust/Cargo.toml',
    'code/compute/physics/multiscale-d4-wavelet-amr-rust/src/main.rs',
    'code/compute/physics/multiscale-d4-wavelet-amr-rust/results-full.json',
    'code/compute/physics/multiscale-d4-wavelet-amr-rust/results-smoke.json',
    'code/physics/multiscale-d4-wavelet-amr-and-cusp-atoms.ts',
    'test/verify/multiscale-d4-wavelet-amr-and-cusp-atoms.ts',
    'note/multiscale-d4-wavelet-amr-and-cusp-atoms.md',
  ]
  const leaks = scanOwnedFilesForPrivateLeaks(REPO_ROOT, ownedFiles)
  assert(leaks.length === 0, `Private-path leaks found: ${leaks.join(', ')}`)

  const rsFull = JSON.parse(readFileSync(RUST_FULL_JSON_PATH, 'utf8')) as RustJson
  const syncNeedles = [
    rsFull.part1_amr_gauss_poisson.dof_compression_ratio.toFixed(6),
    rsFull.part1_amr_gauss_poisson.core_error_reduction_factor.toFixed(6),
    rsFull.part1_amr_gauss_poisson.iso_l2_d4_advantage.toFixed(6),
    rsFull.part3_variational_amr_atoms.amr_3l_dof_compression.toFixed(6),
    rsFull.part3_variational_amr_atoms.h_1s_cusp_error_reduction.toFixed(6),
    Math.abs(rsFull.part3_variational_amr_atoms.h_1s_amr_3l).toFixed(6),
    rsFull.part3_variational_amr_atoms.h2p_d_e_amr.toFixed(6),
  ]
  const dossierCompact = dossier.replace(/(\d),(?=\d{3})/g, '$1')
  for (const needle of syncNeedles) {
    assert(dossierCompact.includes(needle), `Dossier missing verbatim full-run figure: ${needle}`)
  }
  recordGate(
    'G6',
    'Dossier Prose Hygiene, Private-Path Scan, & Verbatim Sync Gate',
    `0 em-dashes, 0 prose semicolons, 0 private leaks across ${ownedFiles.length} owned files, ${syncNeedles.length}/${syncNeedles.length} verbatim figures synced`,
    t6,
  )

  // G7: 10/10 Live Perturbed-Computation Mutants Killed
  const t7 = performance.now()
  const amr = buildAmrHierarchy()
  const { graph: gD4 } = buildAmrGraphWithBdy(amr, true, false)
  const qAmr = new Float64Array(amr.cells.length)
  for (const sx of [-0.5, 0.5]) {
    for (const sy of [-0.5, 0.5]) {
      for (const sz of [-0.5, 0.5]) qAmr[findAmrLeaf(amr, sx, sy, sz)] = 0.125
    }
  }
  const { g31 } = computeD4Greens31()
  const vH = new Float64Array(g31.length)
  for (let i = 0; i < g31.length; i++) vH[i] = -G_COULOMB * (g31[i] ?? 0)

  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'non_refluxed_gauss_violation',
      description: 'Naive non-refluxed ghost interpolation breaks Level 2 Gauss conservation',
      run: () => {
        const phiNaive = solveNonRefluxedControl(amr, true)
        const f = computeShellFluxes(amr, gD4, phiNaive)
        assertNumericMutantRejected(f.fluxL2, 1.0, 1e-13, 'M01 non-refluxed L2 flux')
      },
    },
    {
      id: 'M02',
      name: 'asymmetric_interface_flux_leak',
      description: 'Breaking symmetric conductance on one coarse-fine edge violates Gauss telescoping',
      run: () => {
        const { graph: gBad } = buildAmrGraphWithBdy(amr, true, false)
        // Corrupt coarse-to-fine edge weights asymmetrically without changing diagonal
        for (let u = 0; u < amr.cells.length; u++) {
          if (at(amr.cells, u).level === 2) {
            const idxs = at(gBad.adjIdx, u)
            const vals = at(gBad.adjVal, u)
            for (let k = 0; k < idxs.length; k++) {
              const v = idxs[k] ?? 0
              if (at(amr.cells, v).level === 1) vals[k] = (vals[k] ?? 0) * 1.25
            }
          }
        }
        const sol = solveAmrPcg(gD4, qAmr, 1e-14, 2000)
        const fBad = computeShellFluxes(amr, gBad, sol.phi)
        assertNumericMutantRejected(fBad.fluxL2, 1.0, 1e-13, 'M02 asymmetric flux leak')
      },
    },
    {
      id: 'M03',
      name: 'wrong_harmonic_cf_conductance',
      description: 'Replacing harmonic (2/3) coarse-fine conductance with 1.0 degrades core potential accuracy',
      run: () => {
        const { graph: gWrong } = buildAmrGraphWithBdy(amr, true, false, 1.0)
        const solW = solveAmrPcg(gWrong, qAmr, 1e-14, 2000)
        const corePhiW = solW.phi[findAmrLeaf(amr, 0.5, 0.5, 0.5)] ?? 0
        const relErrW = Math.abs(corePhiW - p1.corePhiUniformFine) / Math.abs(p1.corePhiUniformFine)
        assertMutantRejected(() => relErrW < p1.coreRelErrAmr, 'M03 wrong harmonic cf scale')
      },
    },
    {
      id: 'M04',
      name: 'cubic_z3_loses_d4_isotropy',
      description: 'Cubic Z^3 stencil fails the < 0.005 Level 2 rotational isotropy threshold achieved by D_4',
      run: () => {
        assertMutantRejected(() => p1.isoL2Z3Spread < 0.005, 'M04 Z^3 isotropy failure')
      },
    },
    {
      id: 'M05',
      name: 'corrupted_dd22_inverse_sign',
      description: 'Flipping the Sweldens update sign (+0.25) breaks reversible lifting bijectivity',
      run: () => {
        const n = 16
        const psi = new Float64Array(n * n * n)
        const h = L_PHYS / n
        for (let x = 0; x < n; x++) {
          const rx = -HALF_L + (x + 0.5) * h
          for (let y = 0; y < n; y++) {
            const ry = -HALF_L + (y + 0.5) * h
            for (let z = 0; z < n; z++) {
              const rz = -HALF_L + (z + 0.5) * h
              psi[(x * n + y) * n + z] = Math.exp(-Z_EFF_ORBITAL * Math.sqrt(rx * rx + ry * ry + rz * rz))
            }
          }
        }
        const c = wavelet3dFwd(psi, n, 3, true)
        const badRec = wavelet3dInv(c, n, 3, true, true)
        let maxErr = 0.0
        for (let i = 0; i < psi.length; i++) {
          maxErr = Math.max(maxErr, Math.abs((psi[i] ?? 0) - (badRec[i] ?? 0)))
        }
        assertNumericMutantRejected(maxErr, 0.0, 1e-12, 'M05 DD22 sign bug')
      },
    },
    {
      id: 'M06',
      name: 'non_orthogonal_haar_scaling_breaks_parseval',
      description: 'Scaling Haar detail subband by 1.15 breaks Parseval L^2 norm conservation',
      run: () => {
        const n = 16
        const total = n * n * n
        const psi = new Float64Array(total)
        let nsq = 0.0
        for (let i = 0; i < total; i++) {
          const v = Math.exp(-0.002 * i)
          psi[i] = v
          nsq += v * v
        }
        const invN = 1.0 / Math.sqrt(nsq)
        for (let i = 0; i < total; i++) psi[i] = (psi[i] ?? 0) * invN
        const c = wavelet3dFwd(psi, n, 3, false)
        for (let i = total >> 1; i < total; i++) c[i] = (c[i] ?? 0) * 1.15
        let cSq = 0.0
        for (let i = 0; i < total; i++) cSq += (c[i] ?? 0) * (c[i] ?? 0)
        assertNumericMutantRejected(cSq, 1.0, 1e-12, 'M06 broken Parseval norm')
      },
    },
    {
      id: 'M07',
      name: 'naive_tail_only_wavelet_truncation',
      description: 'Dropping the top 5% nuclear-cusp coefficients destroys L^2 orbital fidelity',
      run: () => {
        const n = 16
        const total = n * n * n
        const h = L_PHYS / n
        const psi = new Float64Array(total)
        let nsq = 0.0
        for (let x = 0; x < n; x++) {
          const rx = -HALF_L + (x + 0.5) * h
          for (let y = 0; y < n; y++) {
            const ry = -HALF_L + (y + 0.5) * h
            for (let z = 0; z < n; z++) {
              const rz = -HALF_L + (z + 0.5) * h
              const v = Math.exp(-Z_EFF_ORBITAL * Math.sqrt(rx * rx + ry * ry + rz * rz))
              psi[(x * n + y) * n + z] = v
              nsq += v * v
            }
          }
        }
        const invN = 1.0 / Math.sqrt(nsq)
        for (let i = 0; i < total; i++) psi[i] = (psi[i] ?? 0) * invN
        const c = wavelet3dFwd(psi, n, 3, false)
        const order = Array.from({ length: total }, (_, i) => i)
        order.sort((a, b) => Math.abs(c[b] ?? 0) - Math.abs(c[a] ?? 0))
        // Keep ONLY the smallest 5% (drop the nuclear cusp)
        const badC = new Float64Array(total)
        const k5 = Math.round(0.05 * total)
        for (let j = total - k5; j < total; j++) {
          const idx = at(order, j)
          badC[idx] = c[idx] ?? 0
        }
        const badPsi = wavelet3dInv(badC, n, 3, false)
        let errSq = 0.0
        for (let i = 0; i < total; i++) {
          const d = (psi[i] ?? 0) - (badPsi[i] ?? 0)
          errSq += d * d
        }
        assertMutantRejected(() => Math.sqrt(errSq) < 0.1, 'M07 cusp-dropped truncation')
      },
    },
    {
      id: 'M08',
      name: 'corrupted_kinetic_offdiag_sign',
      description: 'Flipping the D_4 kinetic off-diagonal sign breaks full-grid Rayleigh lift identity',
      run: () => {
        const bad = solveVariationalAmrSector('OhA1g', 1, null, vH, 1, true)
        assertNumericMutantRejected(bad.rayleighLiftErr, 0.0, 1e-10, 'M08 kinetic sign bug')
      },
    },
    {
      id: 'M09',
      name: 'coarse_grid_misses_nuclear_cusp',
      description: 'Uniform coarse 7^3 grid cannot meet the < 0.01 1s nuclear-cusp accuracy bar met by 3L AMR',
      run: () => {
        assertMutantRejected(() => p3.h1sErrCoarse < 0.01, 'M09 coarse 1s cusp failure')
      },
    },
    {
      id: 'M10',
      name: 'missing_nuclear_repulsion_collapses_h2plus',
      description: 'Omitting nuclear-nuclear repulsion V_nn collapses the H_2^+ minimum to R = 0',
      run: () => {
        const e0NoVnn = at(p3.h2pCurve, 0).eSigmaGAmr - at(p3.h2pCurve, 0).vNn
        const e2NoVnn = at(p3.h2pCurve, 1).eSigmaGAmr - at(p3.h2pCurve, 1).vNn
        // Without V_nn, united-atom R = 0 is deeper than R = 2 (no repulsive inner wall)
        assertMutantRejected(() => e0NoVnn > e2NoVnn, 'M10 missing V_nn inner wall')
      },
    },
  ]

  const mSummary = await runMutantSuite(mutants)
  assert(
    mSummary.killed === 10 && mSummary.survived === 0,
    `Expected 10/10 mutants killed, got ${mSummary.killed}/${mSummary.total}`,
  )
  recordGate(
    'G7',
    '10/10 Live Perturbed-Computation Mutants Killed',
    `${mSummary.killed}/${mSummary.total} killed, ${mSummary.survived} survived`,
    t7,
  )

  // G8: Runtime & RSS Budget Gate
  const t8 = performance.now()
  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${rssMb.toFixed(1)} MB >= ${MAX_RSS_BYTES / (1024 * 1024)} MB`)
  recordGate(
    'G8',
    'Runtime & RSS Resource Budget',
    `wall=${wallMs.toFixed(1)} ms (< ${MAX_WALL_MS} ms), rss=${rssMb.toFixed(1)} MB (< 240 MB)`,
    t8,
  )

  console.log(
    `\nALL 8 GATES PASSED (${modeLabel.toUpperCase()}) | wall=${wallMs.toFixed(1)} ms | rss=${rssMb.toFixed(1)} MB | mutants=10/10`,
  )
}

void main().catch((err) => {
  console.error(err)
  process.exit(1)
})
