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
  type AmrGraph,
  type AmrHierarchy,
  buildAmrGraphWithBdy,
  buildAmrHierarchy,
  buildVariationalAmrBasis,
  computeCompositeDivErrors,
  computeD4Greens31,
  computeShellFluxes,
  D4_OFFSETS,
  findAmrLeaf,
  G_COULOMB,
  generalizedSymmetricEigen,
  HALF_FINE,
  HALF_L,
  L_PHYS,
  N_FINE,
  rayleighFull,
  runMultiscaleD4WaveletAmrPipeline,
  solveAmrPcg,
  solveNonRefluxedControl,
  solveUniformPoissonDst1,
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
    readonly refluxed_max_cell_div_err: number
    readonly non_refluxed_l1_div_l1_err: number
    readonly non_refluxed_l1_div_max_err: number
    readonly non_refluxed_l0_div_l1_err: number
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
    readonly iso_uniform_32_d4_spread: number
    readonly iso_uniform_32_z3_spread: number
    readonly iso_uniform_32_d4_advantage: number
    readonly iso_uniform_24_d4_spread: number
    readonly iso_uniform_24_z3_spread: number
    readonly iso_uniform_24_d4_advantage: number
    readonly iso_uniform_16_d4_spread: number
    readonly iso_uniform_16_z3_spread: number
    readonly iso_uniform_16_d4_advantage: number
  }
  readonly part2_wavelet_lifting: {
    readonly grid_n: number
    readonly total_sites: number
    readonly octaves: number
    readonly max_haar_inv_linf_err: number
    readonly max_dd22_inv_linf_err: number
    readonly max_haar_parseval_err: number
    readonly max_haar_parseval_trunc_err: number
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
  assert(p1.refluxedMaxCellDivErr < 1e-14, `Refluxed max cell div err ${p1.refluxedMaxCellDivErr}`)
  assert(p1.nonRefluxedL1DivL1Err > 0.05, `Non-refluxed L1 div L1 err ${p1.nonRefluxedL1DivL1Err}`)
  assert(p1.nonRefluxedL1DivMaxErr > 1e-3, `Non-refluxed L1 div max err ${p1.nonRefluxedL1DivMaxErr}`)
  assert(p1.nonRefluxedL0DivL1Err > 0.05, `Non-refluxed L0 div L1 err ${p1.nonRefluxedL0DivL1Err}`)
  assert(p1.uniformFineD4GaussResidual < 1e-13, 'Uniform 32^3 D4 residual')
  assert(p1.coreRelErrAmr < 0.015, `Core rel err AMR ${p1.coreRelErrAmr}`)
  assert(p1.coreErrorReductionFactor > 50.0, `Core error reduction ${p1.coreErrorReductionFactor}`)
  assert(p1.isoL2D4Advantage > 15.0, `L2 D4 isotropy advantage ${p1.isoL2D4Advantage}`)
  assert(p1.isoUniform32D4Advantage > 150.0, `Unif32 D4 isotropy advantage ${p1.isoUniform32D4Advantage}`)
  assert(p1.isoUniform24D4Advantage > 150.0, `Unif24 D4 isotropy advantage ${p1.isoUniform24D4Advantage}`)
  assert(p1.isoUniform16D4Advantage > 100.0, `Unif16 D4 isotropy advantage ${p1.isoUniform16D4Advantage}`)
  recordGate(
    'G1',
    'Part 1 Conservative 3-Level 3D D_4 AMR Gauss-Poisson & Isotropy',
    `dofs=${p1.amrActiveDofs}/${p1.uniformFineDofs} (${p1.dofCompressionRatio.toFixed(2)}x), flux_err=(${p1.d4FluxErrL2.toExponential(2)}, ${p1.d4FluxErrL1.toExponential(2)}, ${p1.d4FluxErrL0.toExponential(2)}), reflux_max=${p1.refluxedMaxCellDivErr.toExponential(2)}, nonreflux_div=(L1:${p1.nonRefluxedL1DivL1Err.toFixed(4)}, L0:${p1.nonRefluxedL0DivL1Err.toFixed(4)}), core_red=${p1.coreErrorReductionFactor.toFixed(2)}x, D4_iso_L2=${p1.isoL2D4Advantage.toFixed(2)}x`,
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
  assertClose(p1.refluxedMaxCellDivErr, rp1.refluxed_max_cell_div_err, PARITY_TOL, 'P1 refluxed_max_div')
  assertClose(p1.nonRefluxedL1DivL1Err, rp1.non_refluxed_l1_div_l1_err, PARITY_TOL, 'P1 nonreflux L1 div L1')
  assertClose(p1.nonRefluxedL1DivMaxErr, rp1.non_refluxed_l1_div_max_err, PARITY_TOL, 'P1 nonreflux L1 div max')
  assertClose(p1.nonRefluxedL0DivL1Err, rp1.non_refluxed_l0_div_l1_err, PARITY_TOL, 'P1 nonreflux L0 div L1')
  assertClose(p1.corePhiUniformFine, rp1.core_phi_uniform_fine, PARITY_TOL, 'P1 core_phi_unif')
  assertClose(p1.corePhiAmr, rp1.core_phi_amr, PARITY_TOL, 'P1 core_phi_amr')
  assertClose(p1.corePhiCoarse8, rp1.core_phi_coarse_8, PARITY_TOL, 'P1 core_phi_c8')
  assertClose(p1.coreErrorReductionFactor, rp1.core_error_reduction_factor, PARITY_TOL, 'P1 core_red')
  assertClose(p1.l1ShellRelErrAmr, rp1.l1_shell_rel_err_amr, PARITY_TOL, 'P1 l1_shell_err')
  assertClose(p1.l0ShellRelErrAmr, rp1.l0_shell_rel_err_amr, PARITY_TOL, 'P1 l0_shell_err')
  assertClose(p1.isoL2D4Spread, rp1.iso_l2_d4_spread, PARITY_TOL, 'P1 iso_l2_d4')
  assertClose(p1.isoL2Z3Spread, rp1.iso_l2_z3_spread, PARITY_TOL, 'P1 iso_l2_z3')
  assertClose(p1.isoL1D4Advantage, rp1.iso_l1_d4_advantage, PARITY_TOL, 'P1 iso_l1_adv')
  assertClose(p1.isoL0D4Advantage, rp1.iso_l0_d4_advantage, PARITY_TOL, 'P1 iso_l0_adv')
  assertClose(p1.isoUniform32D4Advantage, rp1.iso_uniform_32_d4_advantage, PARITY_TOL, 'P1 iso_u32')
  assertClose(p1.isoUniform24D4Advantage, rp1.iso_uniform_24_d4_advantage, PARITY_TOL, 'P1 iso_u24')
  assertClose(p1.isoUniform16D4Advantage, rp1.iso_uniform_16_d4_advantage, PARITY_TOL, 'P1 iso_u16')

  const rp2 = rs.part2_wavelet_lifting
  assert(p2.gridN === rp2.grid_n && p2.orbitals.length === rp2.orbitals.length, 'P2 grid parity')
  assertClose(p2.maxHaarParsevalTruncErr, rp2.max_haar_parseval_trunc_err, PARITY_TOL, 'P2 max_parseval_trunc')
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
  const formatSci3 = (x: number): string => {
    const expStr = x.toExponential(3)
    const parts = expStr.split('e')
    const mantissa = parts[0] ?? ''
    const exp = Number.parseInt(parts[1] ?? '0', 10)
    const supMap: Record<string, string> = {
      '-': '⁻',
      '0': '⁰',
      '1': '¹',
      '2': '²',
      '3': '³',
      '4': '⁴',
      '5': '⁵',
      '6': '⁶',
      '7': '⁷',
      '8': '⁸',
      '9': '⁹',
    }
    const expSup = String(exp)
      .split('')
      .map((ch) => supMap[ch] ?? ch)
      .join('')
    return `${mantissa} × 10${expSup}`
  }
  const syncNeedles = [
    rsFull.part1_amr_gauss_poisson.dof_compression_ratio.toFixed(6),
    rsFull.part1_amr_gauss_poisson.core_error_reduction_factor.toFixed(6),
    rsFull.part1_amr_gauss_poisson.non_refluxed_l1_div_l1_err.toFixed(6),
    rsFull.part1_amr_gauss_poisson.non_refluxed_l0_div_l1_err.toFixed(6),
    formatSci3(rsFull.part1_amr_gauss_poisson.non_refluxed_l1_div_max_err),
    formatSci3(rsFull.part1_amr_gauss_poisson.refluxed_max_cell_div_err),
    rsFull.part1_amr_gauss_poisson.iso_l2_d4_advantage.toFixed(6),
    rsFull.part1_amr_gauss_poisson.iso_l1_d4_advantage.toFixed(6),
    rsFull.part1_amr_gauss_poisson.iso_l0_d4_advantage.toFixed(6),
    rsFull.part1_amr_gauss_poisson.iso_uniform_32_d4_advantage.toFixed(6),
    rsFull.part1_amr_gauss_poisson.iso_uniform_24_d4_advantage.toFixed(6),
    rsFull.part1_amr_gauss_poisson.iso_uniform_16_d4_advantage.toFixed(6),
    formatSci3(rsFull.part2_wavelet_lifting.max_haar_parseval_trunc_err),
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

  // Dedicated perturbed-operator helpers (kept outside production module signatures)
  const applyAmr = (g: AmrGraph, x: Float64Array, out: Float64Array): void => {
    for (let u = 0; u < g.diag.length; u++) {
      let s = (g.diag[u] ?? 0) * (x[u] ?? 0)
      const idxs = at(g.adjIdx, u)
      const vals = at(g.adjVal, u)
      for (let k = 0; k < idxs.length; k++) s -= (vals[k] ?? 0) * (x[idxs[k] ?? 0] ?? 0)
      out[u] = s
    }
  }

  const solveNonSymBicgstab = (
    g: AmrGraph,
    rhs: Float64Array,
    tol: number,
    maxIter: number,
  ): { readonly phi: Float64Array; readonly relRes: number } => {
    const n = rhs.length
    const x = new Float64Array(n)
    const r = new Float64Array(rhs)
    const rHat = new Float64Array(rhs)
    const p = new Float64Array(n)
    const v = new Float64Array(n)
    const s = new Float64Array(n)
    const t = new Float64Array(n)
    const y = new Float64Array(n)
    const z = new Float64Array(n)
    let rhsSq = 0.0
    for (let i = 0; i < n; i++) rhsSq += (rhs[i] ?? 0) * (rhs[i] ?? 0)
    const rhsNorm = Math.max(Math.sqrt(rhsSq), 1e-30)
    let rhoPrev = 1.0
    let alpha = 1.0
    let omega = 1.0
    for (let it = 1; it <= maxIter; it++) {
      let rho = 0.0
      for (let i = 0; i < n; i++) rho += (rHat[i] ?? 0) * (r[i] ?? 0)
      if (Math.abs(rho) < 1e-30) break
      const beta = it === 1 ? 0.0 : (rho / rhoPrev) * (alpha / omega)
      for (let i = 0; i < n; i++) {
        p[i] = (r[i] ?? 0) + beta * ((p[i] ?? 0) - omega * (v[i] ?? 0))
        y[i] = (p[i] ?? 0) / (g.diag[i] ?? 1.0)
      }
      applyAmr(g, y, v)
      let rHatV = 0.0
      for (let i = 0; i < n; i++) rHatV += (rHat[i] ?? 0) * (v[i] ?? 0)
      alpha = rho / rHatV
      let sSq = 0.0
      for (let i = 0; i < n; i++) {
        const si = (r[i] ?? 0) - alpha * (v[i] ?? 0)
        s[i] = si
        sSq += si * si
      }
      if (Math.sqrt(sSq) / rhsNorm < tol) {
        for (let i = 0; i < n; i++) x[i] = (x[i] ?? 0) + alpha * (y[i] ?? 0)
        return { phi: x, relRes: Math.sqrt(sSq) / rhsNorm }
      }
      for (let i = 0; i < n; i++) z[i] = (s[i] ?? 0) / (g.diag[i] ?? 1.0)
      applyAmr(g, z, t)
      let ts = 0.0
      let tt = 0.0
      for (let i = 0; i < n; i++) {
        ts += (t[i] ?? 0) * (s[i] ?? 0)
        tt += (t[i] ?? 0) * (t[i] ?? 0)
      }
      omega = ts / Math.max(tt, 1e-30)
      let rSq = 0.0
      for (let i = 0; i < n; i++) {
        x[i] = (x[i] ?? 0) + alpha * (y[i] ?? 0) + omega * (z[i] ?? 0)
        const ri = (s[i] ?? 0) - omega * (t[i] ?? 0)
        r[i] = ri
        rSq += ri * ri
      }
      if (Math.sqrt(rSq) / rhsNorm < tol) return { phi: x, relRes: Math.sqrt(rSq) / rhsNorm }
      rhoPrev = rho
    }
    const ax = new Float64Array(n)
    applyAmr(g, x, ax)
    let eSq = 0.0
    for (let i = 0; i < n; i++) {
      const d = (ax[i] ?? 0) - (rhs[i] ?? 0)
      eSq += d * d
    }
    return { phi: x, relRes: Math.sqrt(eSq) / rhsNorm }
  }

  const buildAmrGraphWithCustomCfScale = (hAmr: AmrHierarchy, cfScale: number): AmrGraph => {
    const n = hAmr.cells.length
    const maps: Map<number, number>[] = Array.from({ length: n }, () => new Map<number, number>())
    const bdy = new Float64Array(n)
    for (let u = 0; u < n; u++) {
      const cell = at(hAmr.cells, u)
      for (const off of D4_OFFSETS) {
        const v = findAmrLeaf(
          hAmr,
          cell.cx + cell.h * off.dx,
          cell.cy + cell.h * off.dy,
          cell.cz + cell.h * off.dz,
        )
        if (v < 0) {
          bdy[u] = (bdy[u] ?? 0) + (cell.h / 2.5) * cell.h * off.w
        } else {
          const lv = at(hAmr.cells, v).level
          if (lv === cell.level) {
            const g = 0.5 * cell.h * off.w
            at(maps, u).set(v, (at(maps, u).get(v) ?? 0) + g)
            at(maps, v).set(u, (at(maps, v).get(u) ?? 0) + g)
          } else if (lv < cell.level) {
            const g = cfScale * cell.h * off.w
            at(maps, u).set(v, (at(maps, u).get(v) ?? 0) + g)
            at(maps, v).set(u, (at(maps, v).get(u) ?? 0) + g)
          }
        }
      }
    }
    const adjIdx: Int32Array[] = []
    const adjVal: Float64Array[] = []
    const diag = new Float64Array(n)
    for (let u = 0; u < n; u++) {
      const entries = Array.from(at(maps, u).entries()).sort((a, b) => a[0] - b[0])
      const idxs = new Int32Array(entries.length)
      const vals = new Float64Array(entries.length)
      let d = bdy[u] ?? 0
      for (let k = 0; k < entries.length; k++) {
        const e = at(entries, k)
        idxs[k] = e[0]
        vals[k] = e[1]
        d += e[1]
      }
      diag[u] = d
      adjIdx.push(idxs)
      adjVal.push(vals)
    }
    return { adjIdx, adjVal, bdy, diag }
  }

  const wavelet3dInvDd22FlippedSign = (
    coeffs: Float64Array,
    n: number,
    levels: number,
  ): Float64Array => {
    const out = new Float64Array(coeffs)
    const buf = new Float64Array(n)
    const s = new Float64Array(n)
    const d = new Float64Array(n)
    const e = new Float64Array(n)
    const o = new Float64Array(n)
    const step = (line: Float64Array, len: number): void => {
      const half = len >> 1
      for (let k = 0; k < half; k++) {
        s[k] = (line[k] ?? 0) / Math.SQRT2
        d[k] = (line[half + k] ?? 0) * Math.SQRT2
      }
      // Deliberate Sweldens update sign flip: +0.25 instead of -0.25
      for (let k = 0; k < half; k++) {
        const dPrev = k > 0 ? (d[k - 1] ?? 0) : (d[0] ?? 0)
        e[k] = (s[k] ?? 0) + 0.25 * (dPrev + (d[k] ?? 0))
      }
      for (let k = 0; k < half; k++) {
        const eNext = k + 1 < half ? (e[k + 1] ?? 0) : (e[k] ?? 0)
        o[k] = (d[k] ?? 0) + 0.5 * ((e[k] ?? 0) + eNext)
      }
      for (let k = 0; k < half; k++) {
        line[2 * k] = e[k] ?? 0
        line[2 * k + 1] = o[k] ?? 0
      }
    }
    const sizes: number[] = []
    let c = n
    for (let lv = 0; lv < levels; lv++) {
      sizes.push(c)
      c >>= 1
    }
    for (let si = sizes.length - 1; si >= 0; si--) {
      const cur = at(sizes, si)
      for (let y = 0; y < cur; y++) {
        for (let z = 0; z < cur; z++) {
          for (let x = 0; x < cur; x++) buf[x] = out[(x * n + y) * n + z] ?? 0
          step(buf, cur)
          for (let x = 0; x < cur; x++) out[(x * n + y) * n + z] = buf[x] ?? 0
        }
      }
      for (let x = 0; x < cur; x++) {
        for (let z = 0; z < cur; z++) {
          for (let y = 0; y < cur; y++) buf[y] = out[(x * n + y) * n + z] ?? 0
          step(buf, cur)
          for (let y = 0; y < cur; y++) out[(x * n + y) * n + z] = buf[y] ?? 0
        }
      }
      for (let x = 0; x < cur; x++) {
        for (let y = 0; y < cur; y++) {
          const base = (x * n + y) * n
          for (let z = 0; z < cur; z++) buf[z] = out[base + z] ?? 0
          step(buf, cur)
          for (let z = 0; z < cur; z++) out[base + z] = buf[z] ?? 0
        }
      }
    }
    return out
  }

  const haar3dFwdUnnormalized = (
    data: Float64Array,
    n: number,
    levels: number,
  ): Float64Array => {
    const out = new Float64Array(data)
    const buf = new Float64Array(n)
    const s = new Float64Array(n)
    const d = new Float64Array(n)
    // Deliberate omission of sqrt(2) / (1 / sqrt(2)) orthogonal lifting normalization
    const step = (line: Float64Array, len: number): void => {
      const half = len >> 1
      for (let k = 0; k < half; k++) {
        const a = line[2 * k] ?? 0
        const b = line[2 * k + 1] ?? 0
        const diff = b - a
        s[k] = a + 0.5 * diff
        d[k] = diff
      }
      for (let k = 0; k < half; k++) {
        line[k] = s[k] ?? 0
        line[half + k] = d[k] ?? 0
      }
    }
    let cur = n
    for (let lv = 0; lv < levels; lv++) {
      for (let x = 0; x < cur; x++) {
        for (let y = 0; y < cur; y++) {
          const base = (x * n + y) * n
          for (let z = 0; z < cur; z++) buf[z] = out[base + z] ?? 0
          step(buf, cur)
          for (let z = 0; z < cur; z++) out[base + z] = buf[z] ?? 0
        }
      }
      for (let x = 0; x < cur; x++) {
        for (let z = 0; z < cur; z++) {
          for (let y = 0; y < cur; y++) buf[y] = out[(x * n + y) * n + z] ?? 0
          step(buf, cur)
          for (let y = 0; y < cur; y++) out[(x * n + y) * n + z] = buf[y] ?? 0
        }
      }
      for (let y = 0; y < cur; y++) {
        for (let z = 0; z < cur; z++) {
          for (let x = 0; x < cur; x++) buf[x] = out[(x * n + y) * n + z] ?? 0
          step(buf, cur)
          for (let x = 0; x < cur; x++) out[(x * n + y) * n + z] = buf[x] ?? 0
        }
      }
      cur >>= 1
    }
    return out
  }

  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'non_refluxed_gauss_violation',
      description:
        'Live unconfounded non-refluxed control (consistent 2/3 harmonic conductance) violates composite L1 Gauss divergence conservation',
      run: () => {
        const phiNaive = solveNonRefluxedControl(amr, true)
        const divErr = computeCompositeDivErrors(amr, gD4, phiNaive, qAmr)
        assert(divErr.l1DivL1Err > 0.05, `Expected L1 div err > 0.05, got ${divErr.l1DivL1Err}`)
        assertNumericMutantRejected(
          divErr.l1DivL1Err,
          0.0,
          1e-12,
          'M01 unconfounded non-refluxed L1 divergence violation',
        )
      },
    },
    {
      id: 'M02',
      name: 'asymmetric_interface_flux_leak',
      description:
        'Live perturbed asymmetric conductance solve (G_{u,v} = 1.25 G_{v,u} on L2->L1 before solving) breaks outer Gauss flux conservation',
      run: () => {
        const { graph: gAsym } = buildAmrGraphWithBdy(amr, true, false)
        for (let u = 0; u < amr.cells.length; u++) {
          if (at(amr.cells, u).level === 2) {
            const idxs = at(gAsym.adjIdx, u)
            const vals = at(gAsym.adjVal, u)
            let d = gAsym.bdy[u] ?? 0
            for (let k = 0; k < idxs.length; k++) {
              const v = idxs[k] ?? 0
              if (at(amr.cells, v).level === 1) vals[k] = (vals[k] ?? 0) * 1.25
              d += vals[k] ?? 0
            }
            gAsym.diag[u] = d
          }
        }
        const solAsym = solveNonSymBicgstab(gAsym, qAmr, 1e-13, 1000)
        assert(solAsym.relRes < 1e-12, `M02 BiCGSTAB did not converge: ${solAsym.relRes}`)
        const fAsym = computeShellFluxes(amr, gAsym, solAsym.phi)
        assertNumericMutantRejected(
          fAsym.fluxL0,
          1.0,
          1e-12,
          'M02 live asymmetric conductance Gauss telescoping failure',
        )
      },
    },
    {
      id: 'M03',
      name: 'wrong_harmonic_cf_conductance',
      description: 'Live AMR PCG solve replacing harmonic (2/3) coarse-fine conductance with 1.0 degrades core potential accuracy',
      run: () => {
        const gWrong = buildAmrGraphWithCustomCfScale(amr, 1.0)
        const solW = solveAmrPcg(gWrong, qAmr, 1e-14, 2000)
        const corePhiW = solW.phi[findAmrLeaf(amr, 0.5, 0.5, 0.5)] ?? 0
        const relErrW = Math.abs(corePhiW - p1.corePhiUniformFine) / Math.abs(p1.corePhiUniformFine)
        assertMutantRejected(() => relErrW < p1.coreRelErrAmr, 'M03 wrong harmonic cf scale')
      },
    },
    {
      id: 'M04',
      name: 'cubic_z3_loses_d4_isotropy',
      description: 'Live 6-neighbor cubic Z^3 AMR PCG solve fails the < 0.005 Level 2 rotational isotropy gate achieved by D_4',
      run: () => {
        const { graph: gZ3Fs, bdyRhs: bdyZ3Fs } = buildAmrGraphWithBdy(amr, false, true)
        const rhsZ3Fs = new Float64Array(amr.cells.length)
        for (let i = 0; i < amr.cells.length; i++) rhsZ3Fs[i] = (qAmr[i] ?? 0) + (bdyZ3Fs[i] ?? 0)
        const solZ3 = solveAmrPcg(gZ3Fs, rhsZ3Fs, 1e-14, 2000)
        const a = solZ3.phi[findAmrLeaf(amr, 2.5, 0.5, 0.5)] ?? 0
        const b = solZ3.phi[findAmrLeaf(amr, 1.5, 1.5, 1.5)] ?? 0
        const spreadZ3 = Math.abs(a - b) / Math.max(Math.abs(0.5 * (a + b)), 1e-30)
        assertMutantRejected(() => spreadZ3 < 0.005, 'M04 live Z^3 isotropy failure')
      },
    },
    {
      id: 'M05',
      name: 'corrupted_dd22_inverse_sign',
      description: 'Live DD22 inverse lifting with flipped Sweldens update sign (+0.25) breaks reversible bijectivity',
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
        const badRec = wavelet3dInvDd22FlippedSign(c, n, 3)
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
      description:
        'Live unnormalized 3D Haar lifting (omitting 1/sqrt(2) scaling inside the lifting step) breaks Parseval L^2 energy conservation',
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
        const cUnnorm = haar3dFwdUnnormalized(psi, n, 3)
        let cSq = 0.0
        for (let i = 0; i < total; i++) cSq += (cUnnorm[i] ?? 0) * (cUnnorm[i] ?? 0)
        assertNumericMutantRejected(cSq, 1.0, 1e-12, 'M06 live unnormalized Haar breaks Parseval')
      },
    },
    {
      id: 'M07',
      name: 'naive_tail_only_wavelet_truncation',
      description: 'Live wavelet truncation dropping the top 5% nuclear-cusp coefficients destroys L^2 orbital fidelity',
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
      description: 'Live variational AMR assembly with flipped D_4 kinetic off-diagonal sign (+0.5 w) breaks full-grid Rayleigh lift identity',
      run: () => {
        const { basis } = buildVariationalAmrBasis('OhA1g', 1, null)
        const total = N_FINE * N_FINE * N_FINE
        const m = basis.length
        const workV = new Float64Array(total)
        const workHv = new Float64Array(total)
        const touchedHv: number[] = []
        const hSub = new Float64Array(m * m)
        const mSub = new Float64Array(m * m)
        for (let a = 0; a < m; a++) {
          const ba = at(basis, a)
          for (let i = 0; i < ba.idxs.length; i++) workV[ba.idxs[i] ?? 0] = ba.vals[i] ?? 0
          touchedHv.length = 0
          for (let i = 0; i < ba.idxs.length; i++) {
            const idx = ba.idxs[i] ?? 0
            const val = ba.vals[i] ?? 0
            const x = Math.floor(idx / (N_FINE * N_FINE))
            const y = Math.floor(idx / N_FINE) % N_FINE
            const z = idx % N_FINE
            if ((workHv[idx] ?? 0) === 0.0) touchedHv.push(idx)
            workHv[idx] = (workHv[idx] ?? 0) + (2.0 + (vH[idx] ?? 0)) * val
            for (const off of D4_OFFSETS) {
              const nx = x + off.dx
              const ny = y + off.dy
              const nz = z + off.dz
              if (nx >= 0 && nx < N_FINE && ny >= 0 && ny < N_FINE && nz >= 0 && nz < N_FINE) {
                const nidx = (nx * N_FINE + ny) * N_FINE + nz
                if ((workHv[nidx] ?? 0) === 0.0) touchedHv.push(nidx)
                workHv[nidx] = (workHv[nidx] ?? 0) + 0.5 * off.w * val
              }
            }
          }
          for (let b = a; b < m; b++) {
            const bb = at(basis, b)
            let mAb = 0.0
            let hAb = 0.0
            for (let i = 0; i < bb.idxs.length; i++) {
              const idx = bb.idxs[i] ?? 0
              const vb = bb.vals[i] ?? 0
              mAb += (workV[idx] ?? 0) * vb
              hAb += (workHv[idx] ?? 0) * vb
            }
            mSub[a * m + b] = mAb
            mSub[b * m + a] = mAb
            hSub[a * m + b] = hAb
            hSub[b * m + a] = hAb
          }
          for (let i = 0; i < ba.idxs.length; i++) workV[ba.idxs[i] ?? 0] = 0.0
          for (let i = 0; i < touchedHv.length; i++) workHv[at(touchedHv, i)] = 0.0
        }
        const { values, vectors } = generalizedSymmetricEigen(hSub, mSub, m)
        const psiFull = new Float64Array(total)
        for (let a = 0; a < m; a++) {
          const ca = vectors[a * m] ?? 0
          if (Math.abs(ca) > 1e-16) {
            const ba = at(basis, a)
            for (let i = 0; i < ba.idxs.length; i++) {
              const idx = ba.idxs[i] ?? 0
              psiFull[idx] = (psiFull[idx] ?? 0) + ca * (ba.vals[i] ?? 0)
            }
          }
        }
        const { e: eRayleigh } = rayleighFull(psiFull, vH)
        const liftErr = Math.abs(eRayleigh - (values[0] ?? 0))
        assertNumericMutantRejected(liftErr, 0.0, 1e-10, 'M08 live kinetic sign bug')
      },
    },
    {
      id: 'M09',
      name: 'coarse_grid_misses_nuclear_cusp',
      description: 'Live uniform coarse 7^3 variational solve fails the < 0.01 1s nuclear-cusp accuracy bar met by 3L AMR',
      run: () => {
        const coarseSol = solveVariationalAmrSector('OhA1g', 1, null, vH, 1)
        const errCoarse = Math.abs(at(coarseSol.vals, 0) - p3.h1sFine)
        assertMutantRejected(() => errCoarse < 0.01, 'M09 live coarse 7^3 1s cusp failure')
      },
    },
    {
      id: 'M10',
      name: 'missing_nuclear_repulsion_collapses_h2plus',
      description: 'Live H_2^+ variational solves at R = 0 and R = 2 with V_nn = 0 collapse equilibrium to R = 0',
      run: () => {
        const fineIndex = (x: number, y: number, z: number): number =>
          ((x + HALF_FINE) * N_FINE + (y + HALF_FINE)) * N_FINE + (z + HALF_FINE)
        const solveElectronicOnly = (r: number): number => {
          const zn = r >> 1
          const q2 = new Float64Array(N_FINE * N_FINE * N_FINE)
          const i1 = fineIndex(0, 0, -zn)
          const i2 = fineIndex(0, 0, zn)
          q2[i1] = (q2[i1] ?? 0) + 1.0
          q2[i2] = (q2[i2] ?? 0) + 1.0
          const phi2 = solveUniformPoissonDst1(q2, N_FINE, 1.0, true)
          const v2 = new Float64Array(phi2.length)
          for (let i = 0; i < phi2.length; i++) v2[i] = -G_COULOMB * (phi2[i] ?? 0)
          // Nuclear-nuclear repulsion V_nn deliberately omitted (= 0)
          const sol = solveVariationalAmrSector('D4hSigmaG', 3, zn, v2, 1)
          return at(sol.vals, 0)
        }
        const e0NoVnn = solveElectronicOnly(0)
        const e2NoVnn = solveElectronicOnly(2)
        assertMutantRejected(() => e0NoVnn > e2NoVnn, 'M10 live missing V_nn collapses R_eq to 0')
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
