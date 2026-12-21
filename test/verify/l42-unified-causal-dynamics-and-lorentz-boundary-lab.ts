// =================================================================================================
// FAIL-CLOSED VERIFIER: UNIFIED CAUSAL QUANTUM DYNAMICS ON D_{3,1} SUBSET L_{4,2}
// AND UNIVERSAL RADIATIVE LORENTZ BOUNDARY
// =================================================================================================
//
// Strictly deterministic (zero Math.random(), zero wall-clock seeds, bit-identical stdout across
// repeated runs), zero cwd dependence, fail-closed assertions on every gate, paired negative
// controls, dual-method cross-checks, 6/6 mutant suite, and Lean 4.35.0 static hygiene audit.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  CRAB_NEBULA_LV_BOUND,
  WARP_LAMBDA_CELL,
  type CMat,
  build2TGroup,
  buildDenseUnifiedRule,
  cMatDag,
  cMatEye,
  cMatFrobNorm,
  cMatMul,
  cMatSub,
  computeOneLoopRadiativeSplitting,
  gaugeTransformLinks,
  runPartAUnifiedRule,
  runPartBLorentzBoundary,
} from '../../code/physics/l42-unified-causal-dynamics-and-lorentz-boundary-lab'
import {
  type MutantCase,
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
} from '../../code/verify/mutant'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/L42UnifiedCausalDynamicsAndLorentzBoundary.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 120_000

let ASSERTION_COUNT = 0

function assert(cond: unknown, msg: string): asserts cond {
  ASSERTION_COUNT += 1
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} +/- ${tol} (|err|=${err.toExponential(3)})`,
  )
}

function fmtExp(x: number): string {
  return x.toExponential(6)
}

function fmtFix(x: number, digits = 6): string {
  return x.toFixed(digits)
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('D_{3,1} SUBSET L_{4,2} CAUSAL DYNAMICS & UNIVERSAL RADIATIVE LORENTZ BOUNDARY LAB')
  console.log('=================================================================================')
  console.log(
    'Parameter disclosure: Part A (k_continuous = 4 [g_plaq=0.65, eps_E=0.45, theta=0.55, g_int=1.15], ' +
      'k_discrete = 4 [6 rays, 12 D3 links, |2T|=24, dim_site=36]). ' +
      'Part B (k_continuous = 3 [m_IR=0.50, m_0=2.0, gamma_LV=15/17], ' +
      'k_discrete = 4 [shells R=1..3, N_grid=8..16, N_cs=200..2000, N_cells=41])',
  )
  console.log('')

  // -----------------------------------------------------------------------------------------------
  // GATE 1: PART A - D_{3,1} INCIDENCE, SINGLE-SPINOR 2T MONODROMY, AND 4 PART-A OPERATORS
  // -----------------------------------------------------------------------------------------------
  const partA = runPartAUnifiedRule()
  const inc = partA.incidence

  assert(inc.totalMinimalVectors === 24, `expected 24 minimal D4 vectors, got ${inc.totalMinimalVectors}`)
  assert(inc.futureNullCount === 6, `expected 6 future null rays, got ${inc.futureNullCount}`)
  assert(inc.spacelikeD3Count === 12, `expected 12 spacelike D3 links, got ${inc.spacelikeD3Count}`)
  assert(inc.pastNullCount === 6, `expected 6 past null rays, got ${inc.pastNullCount}`)
  assert(inc.orderedOrthogonalNullPairs === 24, `expected 24 ordered orthogonal pairs`)
  assert(
    inc.orthogonalPairDifferencesInD3 === 24,
    `expected all 24 orthogonal null-ray differences to be spacelike D3 links`,
  )
  assert(inc.octahedralCubicAnisotropy === 6, `expected octahedral 4th-moment anisotropy +6`)
  assert(inc.d3LinkCubicAnisotropy === -12, `expected D3 link 4th-moment anisotropy -12`)
  assert(inc.euclideanD4AnisotropyCancelSum === 0, `expected 2:1 Euclidean D4 cancellation sum = 0`)

  assert(partA.group2TOrder === 24, `expected |2T| = 24`)
  assert(partA.groupA4DistinctCount === 12, `expected |A_4| = 12`)
  assert(partA.group2TUnitarityMaxErr <= 1e-14, `2T unitarity err ${partA.group2TUnitarityMaxErr}`)
  assert(partA.group2TDetMaxErr <= 1e-14, `2T det err ${partA.group2TDetMaxErr}`)
  assert(partA.group2TClosureVerified, `2T closure failed`)

  // Single-spinor 2pi rotational double-cover monodromy (-1) vs A_4 boson control (+1)
  assertClose(partA.spinorMonodromy2PiOverlapRe, -1.0, 1e-14, '2T 2pi spinor monodromy Re')
  assertClose(partA.spinorMonodromy2PiOverlapIm, 0.0, 1e-14, '2T 2pi spinor monodromy Im')
  assertClose(partA.bosonA4Control2PiOverlapRe, 1.0, 1e-14, 'A4 2pi boson control Re')
  assertClose(partA.path2PiSpinorCosPhase, -1.0, 1e-13, '32-step SU(2) 2pi path cos(phi)')
  assertClose(partA.path2PiBosonCosPhase, 1.0, 1e-13, '32-step SO(3) 2pi path cos(phi)')

  // Operator 1: Dense 2x2x2 U_dagger (dim 288)
  assert(partA.latticeDim === 288, `expected 288-dim 2x2x2 unified lattice`)
  assert(partA.unitarityErr <= 1e-13, `U_dagger unitarity err ${partA.unitarityErr}`)
  assert(partA.gauge2TCovarianceErr <= 1e-13, `2T gauge covariance err ${partA.gauge2TCovarianceErr}`)
  assert(partA.gaugeSu2CovarianceErr <= 1e-13, `SU(2) gauge covariance err ${partA.gaugeSu2CovarianceErr}`)
  assert(
    partA.zeroLinkControlGaugeViolation > 5.0,
    `0-link B-23 negative control must fail gauge invariance strongly, got ${partA.zeroLinkControlGaugeViolation}`,
  )

  // Operator 2: Dynamical 2-site 2T quantum-link step U_E * U_hop (dim 96)
  assert(
    partA.dynamicalElectricUnitarityErr <= 1e-13,
    `electric link unitary err ${partA.dynamicalElectricUnitarityErr}`,
  )
  assert(
    partA.dynamicalGaussG0Err <= 1e-13,
    `dynamical Gauss [U_dyn, G_0] err ${partA.dynamicalGaussG0Err}`,
  )
  assert(
    partA.dynamicalGaussG1Err <= 1e-13,
    `dynamical Gauss [U_dyn, G_1] err ${partA.dynamicalGaussG1Err}`,
  )
  assert(
    partA.dynamicalElectricHopNonCommNorm > 1.0,
    `electric link step must not commute with hopping (non-static), got ${partA.dynamicalElectricHopNonCommNorm}`,
  )
  assert(
    partA.dynamicalZeroLinkGaussViolation > 1.0,
    `0-link frozen hopping must fail G_0 Gauss commutation, got ${partA.dynamicalZeroLinkGaussViolation}`,
  )

  // Operator 3: 7x7x7 sparse SU(2)-linked 3D light-cone walk (dim 4,116)
  assert(partA.spacelikeMaxCommutatorT1 === 0, `spacelike leakage at t=1: ${partA.spacelikeMaxCommutatorT1}`)
  assert(partA.spacelikeMaxCommutatorT2 === 0, `spacelike leakage at t=2: ${partA.spacelikeMaxCommutatorT2}`)
  assert(partA.lightconeMinSignalT1 > 0.1, `null shell signal too small at t=1`)
  assert(partA.lightconeMinSignalT2 > 0.01, `null shell signal too small at t=2`)
  assert(partA.lightconeStateNormErrT2 <= 1e-14, `3D SU(2) walk norm drift: ${partA.lightconeStateNormErrT2}`)

  // Operator 4: 1D channel 2-wavepacket interacting scattering
  assert(partA.twoBodyUnitarityErr <= 1e-13, `2-body unitary err ${partA.twoBodyUnitarityErr}`)
  for (const row of partA.scatteringResults) {
    assert(row.sUnitarityErr <= 1e-13, `S unitarity err at k=${row.k}: ${row.sUnitarityErr}`)
    assert(row.sNontrivialNorm > 0.5, `S must be nontrivial at k=${row.k}, got ${row.sNontrivialNorm}`)
    assert(row.freeControlNorm <= 1e-13, `free control S-I must vanish at k=${row.k}, got ${row.freeControlNorm}`)
    assert(row.opticalTheoremErr <= 1e-13, `optical theorem err at k=${row.k}: ${row.opticalTheoremErr}`)
    assert(
      row.liveWavepacketAgreementErr < 0.025,
      `live wavepacket vs exact S mismatch at k=${row.k}: ${row.liveWavepacketAgreementErr}`,
    )
  }

  console.log('[PASS] GATE-A1: D_{3,1} Incidence & Single-Spinor 2T Double-Cover 2pi Monodromy')
  console.log(
    `  minimal_D4=${inc.totalMinimalVectors} (6_future_null=${inc.futureNullCount}, ` +
      `12_D3_links=${inc.spacelikeD3Count}, 6_past_null=${inc.pastNullCount}), ` +
      `orth_pairs_in_D3=${inc.orthogonalPairDifferencesInD3}/${inc.orderedOrthogonalNullPairs}`,
  )
  console.log(
    `  cubic_4th_anisotropy: octahedron=+${inc.octahedralCubicAnisotropy}, ` +
      `D3_links=${inc.d3LinkCubicAnisotropy}, 2:1_Euclidean_D4_sum=${inc.euclideanD4AnisotropyCancelSum}`,
  )
  console.log(
    `  |2T|=${partA.group2TOrder}, |A_4|=${partA.groupA4DistinctCount}, ` +
      `unitarity_err=${fmtExp(partA.group2TUnitarityMaxErr)}, det_err=${fmtExp(partA.group2TDetMaxErr)}`,
  )
  console.log(
    `  single_spinor_2pi_monodromy: 2T_square=${fmtFix(partA.spinorMonodromy2PiOverlapRe, 12)} ` +
      `(32step_SU2_path=${fmtFix(partA.path2PiSpinorCosPhase, 12)}), ` +
      `A4_boson_control=${fmtFix(partA.bosonA4Control2PiOverlapRe, 12)} ` +
      `(32step_SO3_path=${fmtFix(partA.path2PiBosonCosPhase, 12)})`,
  )
  console.log('')

  console.log('[PASS] GATE-A2: Fixed-Clock D_{3,1} Gauge Covariance (B-23), Non-Static Quantum Link, & 3D Lightcone')
  console.log(
    `  op1_dense_2x2x2_dim=${partA.latticeDim}: ||U^dag U - I||_F=${fmtExp(partA.unitarityErr)}, ` +
      `2T_cov_err=${fmtExp(partA.gauge2TCovarianceErr)}, SU2_cov_err=${fmtExp(partA.gaugeSu2CovarianceErr)}, ` +
      `zero_link_violation=${fmtFix(partA.zeroLinkControlGaugeViolation, 6)}`,
  )
  console.log(
    `  op2_qlink_dim=96: ||U_E^dag U_E - I||_F=${fmtExp(partA.dynamicalElectricUnitarityErr)}, ` +
      `||[U_dyn,G_0]||_F=${fmtExp(partA.dynamicalGaussG0Err)}, ||[U_dyn,G_1]||_F=${fmtExp(partA.dynamicalGaussG1Err)}, ` +
      `||[U_E,U_hop]||_F=${fmtFix(partA.dynamicalElectricHopNonCommNorm, 6)}, ` +
      `zero_link_G0_violation=${fmtFix(partA.dynamicalZeroLinkGaussViolation, 6)}`,
  )
  console.log(
    `  op3_3D_SU2_lightcone_7x7x7 (dim=4116): spacelike_t1=${fmtExp(partA.spacelikeMaxCommutatorT1)}, ` +
      `spacelike_t2=${fmtExp(partA.spacelikeMaxCommutatorT2)}, ` +
      `null_shell_min_t1=${fmtFix(partA.lightconeMinSignalT1, 6)}, ` +
      `null_shell_min_t2=${fmtFix(partA.lightconeMinSignalT2, 6)}, ` +
      `norm_err_t2=${fmtExp(partA.lightconeStateNormErrT2)}`,
  )
  console.log('')

  console.log('[PASS] GATE-A3: Op4 1D-Channel Live 2-Wavepacket Interacting Scattering & Optical Theorem')
  console.log(`  two_body_ring_unitarity_err=${fmtExp(partA.twoBodyUnitarityErr)}`)
  for (const row of partA.scatteringResults) {
    console.log(
      `  k=${fmtFix(row.k, 2)}: ||S^dag S - I||=${fmtExp(row.sUnitarityErr)}, ` +
        `||S - I||=${fmtFix(row.sNontrivialNorm, 6)} (free_ctrl=${fmtExp(row.freeControlNorm)}), ` +
        `optical_err=${fmtExp(row.opticalTheoremErr)}, ` +
        `live_packet_err=${fmtExp(row.liveWavepacketAgreementErr)}`,
    )
  }
  console.log('')

  // -----------------------------------------------------------------------------------------------
  // GATE 2: PART B - UNIVERSAL RADIATIVE LORENTZ FLOOR VS CAUSAL-SET ESCAPE & WARPED 5D IR-RG
  // -----------------------------------------------------------------------------------------------
  const partB = runPartBLorentzBoundary()

  // B1: Exact BigInt traceless rank-2 tensor invariant dimension + live O_h residue + boost conjugation
  assert(partB.rank2Rigidity.dimOhOnly === 1, `O_h-only traceless rank-2 dim must be 1`)
  assert(partB.rank2Rigidity.dimOhPlusBoost === 0, `O_h + Lambda_xy traceless rank-2 dim must be 0`)
  assert(partB.rank2Rigidity.lvTensorOhResidue === 0, `live O_h commutator residue must be 0`)
  assert(partB.rank2Rigidity.lvTensorBoostNorm > 3.0, `LV tensor must fail Lambda_xy invariance`)
  assert(
    partB.rank2Rigidity.boostRatioFormulaErr <= 1e-13,
    `rank-2 boost matrix conjugation ratio mismatch: ${partB.rank2Rigidity.boostRatioFormulaErr}`,
  )

  // B2: Wick-rotated Euclidean 1-loop radiative splitting across single-species and coupled models
  const z4Ctrl = partB.oneLoopComparisons[0]!
  const octD3 = partB.oneLoopComparisons[1]!
  const octWeyl = partB.oneLoopComparisons[2]!
  const r1Single = partB.oneLoopComparisons[3]!
  const r1Coupled = partB.oneLoopComparisons[4]!
  const r2 = partB.oneLoopComparisons[5]!
  const r3 = partB.oneLoopComparisons[6]!

  assert(
    Math.abs(z4Ctrl.deltaCOverG2Analytic) <= 1e-14,
    `Z4 Euclidean control must have zero radiative splitting, got ${z4Ctrl.deltaCOverG2Analytic}`,
  )
  assert(
    Math.abs(r1Single.deltaCOverG2Analytic) <= 1e-14,
    `single-species R=1 D31 shell has accidental W(F_4) symmetry and must cancel to <= 1e-14, got ${r1Single.deltaCOverG2Analytic}`,
  )
  for (const row of partB.oneLoopComparisons) {
    assert(
      row.dualMethodDiff < 2e-5,
      `dual-method analytic vs FD mismatch for ${row.kind}: ${row.dualMethodDiff}`,
    )
  }
  assert(Math.abs(octD3.deltaCOverG2Analytic) > 1e-4, `octahedral D3 splitting must be nonzero`)
  assert(Math.abs(octWeyl.deltaCOverG2Analytic) > 1e-3, `octahedral 6-ray Weyl splitting must be nonzero`)
  assert(Math.abs(r1Coupled.deltaCOverG2Analytic) > 1e-4, `coupled R=1 x D3 splitting must be nonzero`)
  assert(Math.abs(r2.deltaCOverG2Analytic) > 1e-5, `single-species R=2 splitting must be nonzero`)
  assert(Math.abs(r3.deltaCOverG2Analytic) > 1e-5, `single-species R=3 splitting must be nonzero`)

  const gc = partB.gridConvergenceOctahedral
  const convDiff1216 = Math.abs(gc[3]!.deltaCOverG2Analytic - gc[2]!.deltaCOverG2Analytic)
  const convDiff0810 = Math.abs(gc[1]!.deltaCOverG2Analytic - gc[0]!.deltaCOverG2Analytic)
  assert(convDiff1216 < convDiff0810, `grid refinement must converge: ${convDiff1216} vs ${convDiff0810}`)
  assert(convDiff1216 < 1e-4, `N=12 vs N=16 convergence error too large: ${convDiff1216}`)

  for (const sh of partB.shellGeometry) {
    assert(sh.ohPreservedCount === sh.vectorCount, `R=${sh.rMax} shell must preserve all 5 O_h generators`)
    assert(sh.boostXYEscapeCount > 0, `R=${sh.rMax} shell must break Lambda_xy`)
    assert(sh.boostXYMaxNormSq > 2 * sh.rMax, `R=${sh.rMax} shell must escape norm bound under Lambda_xy`)
  }
  assert(partB.shellGeometry[0]!.vectorCount === 24, `R=1 D31 shell has 24 vectors`)
  assert(partB.shellGeometry[1]!.vectorCount === 48, `R=2 D31 shell has 48 vectors`)
  assert(partB.shellGeometry[2]!.vectorCount === 144, `R=3 D31 shell has 144 vectors`)

  // B3: Foliation-free Poisson-sprinkled causal sets with intrinsic Johnston poset observable
  for (const row of partB.causalSet.rows) {
    assert(
      row.exactBoostXYMatrixDiffCount === 0,
      `N=${row.nEvents} exact Lambda_xy causal matrix diffs=${row.exactBoostXYMatrixDiffCount}`,
    )
    assert(
      row.exactBoost111MatrixDiffCount === 0,
      `N=${row.nEvents} exact Lambda_111 causal matrix diffs=${row.exactBoost111MatrixDiffCount}`,
    )
    assert(
      row.exactBoostXYJohnstonDiff <= 1e-13,
      `N=${row.nEvents} exact Lambda_xy Johnston diff=${row.exactBoostXYJohnstonDiff}`,
    )
    assert(
      row.exactBoost111JohnstonDiff <= 1e-13,
      `N=${row.nEvents} exact Lambda_111 Johnston diff=${row.exactBoost111JohnstonDiff}`,
    )
    assert(
      row.maxJohnstonResidual <= 1e-13,
      `N=${row.nEvents} Johnston linear-solve residual=${row.maxJohnstonResidual}`,
    )
    assert(
      row.meanMyrheimMeyerDim > 3.7 && row.meanMyrheimMeyerDim < 4.3,
      `N=${row.nEvents} Myrheim-Meyer dimension=${row.meanMyrheimMeyerDim}`,
    )
    // Preferred-frame biased negative control MUST shift strongly between rest and gamma=3 frames
    assert(
      row.biasedBoostDiscrepancy > 0.25,
      `N=${row.nEvents} preferred-frame biased control must shift >25% under Lambda_xy, got ${row.biasedBoostDiscrepancy}`,
    )
  }
  const cs2000 = partB.causalSet.rows[partB.causalSet.rows.length - 1]!
  assert(cs2000.sysBiasGamma3 < 0.05, `N=2000 native gamma=3 bias too large: ${cs2000.sysBiasGamma3}`)
  assert(cs2000.sysBiasGamma7 < 0.05, `N=2000 native gamma=7 bias too large: ${cs2000.sysBiasGamma7}`)
  assert(
    partB.causalSet.fittedRmsExponent < -0.35 && partB.causalSet.fittedRmsExponent > -0.75,
    `causal-set RMS scaling exponent should be ~ -0.5, got ${partB.causalSet.fittedRmsExponent}`,
  )

  // B4: Warped 5D {3,3,3,4,3} horosphere IR-RG suppression dichotomy
  const w5 = partB.warped5D
  assertClose(w5.warpLambdaCell, WARP_LAMBDA_CELL, 1e-14, 'warp lambda = phi^2')
  assert(w5.warpScaleAt41Cells > 1e17, `41 cells must exceed 10^17`)
  const rg075 = w5.rgRows[0]!
  const rg1517 = w5.rgRows[1]!
  assert(!rg075.passesCrabBound, `gamma_LV=0.75 must NOT beat Crab Nebula bound at 17.14 decades`)
  assert(rg1517.passesCrabBound, `gamma_LV=15/17 MUST beat Crab Nebula bound at 41 cells`)
  assert(rg1517.irSplitting < 1e-16, `gamma_LV=15/17 IR splitting must be < 1e-16, got ${rg1517.irSplitting}`)
  for (const m of w5.modeRows) {
    if (m.regime === 'UV_localized') {
      assert(m.uvOverlapCont >= m.uvFloorBound, `UV overlap must meet 2c-1 floor at c=${m.cLoc}`)
      if (m.cLoc < 0.7) {
        assert(m.uvOverlapCont > m.uvFloorBound, `UV overlap must strictly exceed 2c-1 at c=${m.cLoc}`)
      }
      assert(!m.passesCrabBound, `UV-localized mode c=${m.cLoc} must remain exposed above Crab bound`)
    }
    if (m.cLoc <= 1 / 17 + 1e-12) {
      assert(m.passesCrabBound, `deep IR-localized mode c=${m.cLoc} must pass Crab bound`)
    }
  }

  console.log('[PASS] GATE-B1: Exact BigInt Rank-2 Traceless Tensor Rigidity & Stencil Escape')
  console.log(
    `  traceless_rank2_dim: O_h_only=${partB.rank2Rigidity.dimOhOnly} (span{diag(-3/4,1/4,1/4,1/4)}), ` +
      `O_h+Lambda_xy=${partB.rank2Rigidity.dimOhPlusBoost}, ` +
      `live_Oh_residue=${fmtExp(partB.rank2Rigidity.lvTensorOhResidue)}, ` +
      `||[Lambda_xy, lvTensor]||_F=${fmtFix(partB.rank2Rigidity.lvTensorBoostNorm, 6)}`,
  )
  console.log(
    `  rank2_matrix_conjugation_ratio: T'_00/T_00(g=3)=${fmtFix(partB.rank2Rigidity.boostRatioGamma3Matrix, 6)}, ` +
      `T'_00/T_00(g=7)=${fmtFix(partB.rank2Rigidity.boostRatioGamma7Matrix, 6)}, ` +
      `formula_err=${fmtExp(partB.rank2Rigidity.boostRatioFormulaErr)}`,
  )
  for (const sh of partB.shellGeometry) {
    console.log(
      `  D31_shell_R=${sh.rMax}: vectors=${sh.vectorCount}, ` +
        `all_5_Oh_preserved=${sh.ohPreservedCount}/${sh.vectorCount}, ` +
        `Lambda_xy_escaped=${sh.boostXYEscapeCount}/${sh.vectorCount}, ` +
        `max_boosted_normSq=${sh.boostXYMaxNormSq}`,
    )
  }
  console.log('')

  console.log('[PASS] GATE-B2: Wick-Rotated Euclidean 1-Loop Speed Splitting & Rank-2 Tensor Projection')
  for (const row of partB.oneLoopComparisons) {
    console.log(
      `  ${row.kind.padEnd(26)} N=${row.nGrid}: Delta_c/g^2=${fmtExp(row.deltaCOverG2Analytic)}, ` +
        `FD=${fmtExp(row.deltaCOverG2FiniteDiff)}, |diff|=${fmtExp(row.dualMethodDiff)}, ` +
        `proj(g=3)=${fmtExp(row.rank2ProjGamma3)}, proj(g=7)=${fmtExp(row.rank2ProjGamma7)}`,
    )
  }
  console.log(
    `  octahedral_D3_grid_convergence (N=8,10,12,16): ` +
      gc.map((r) => `${r.nGrid}:${fmtExp(r.deltaCOverG2Analytic)}`).join(', '),
  )
  console.log('')

  console.log('[PASS] GATE-B3: Foliation-Free Causal-Set Intrinsic Johnston Poset Escape (gamma = 1, 3, 7)')
  for (const row of partB.causalSet.rows) {
    console.log(
      `  N=${String(row.nEvents).padStart(4)}: exact_C_diff(g3,g7)=(${row.exactBoostXYMatrixDiffCount},${row.exactBoost111MatrixDiffCount}), ` +
        `exact_K_R_diff(g3,g7)=(${fmtExp(row.exactBoostXYJohnstonDiff)},${fmtExp(row.exactBoost111JohnstonDiff)}), ` +
        `res=${fmtExp(row.maxJohnstonResidual)}, d_MM=${fmtFix(row.meanMyrheimMeyerDim, 3)}, ` +
        `R3=${fmtFix(row.meanThreeChainRest, 5)}, rms=${fmtExp(row.rmsFluctuationRest)}, ` +
        `native_bias(g3,g7)=(${fmtFix(100 * row.sysBiasGamma3, 2)}%,${fmtFix(100 * row.sysBiasGamma7, 2)}%), ` +
        `biased_frame_shift(g1->g3)=${fmtFix(100 * row.biasedBoostDiscrepancy, 2)}%`,
    )
  }
  console.log(
    `  fitted_RMS_scaling_exponent=${fmtFix(partB.causalSet.fittedRmsExponent, 4)} (theory = -0.5000)`,
  )
  console.log('')

  console.log('[PASS] GATE-B4: Coupled 5D {3,3,3,4,3} Warped Horosphere IR-RG Suppression Dichotomy')
  console.log(
    `  lambda_cell=phi^2=${fmtFix(w5.warpLambdaCell, 12)}, N_cells=${w5.nCells17Decades}, ` +
      `z_IR=${fmtExp(w5.warpScaleAt41Cells)} (${fmtFix(Math.log10(w5.warpScaleAt41Cells), 2)} decades), ` +
      `uv_input=${fmtExp(w5.uvInputSplitting)}`,
  )
  for (const r of w5.rgRows) {
    console.log(
      `  RG_flow gamma_LV=${fmtFix(r.gammaLv, 6)}: |Delta_c_IR|=${fmtExp(r.irSplitting)} ` +
        `(Crab_1e-15: ${r.passesCrabBound ? 'PASS' : 'EXPOSED'})`,
    )
  }
  for (const m of w5.modeRows) {
    console.log(
      `  mode c=${fmtFix(m.cLoc, 4).padStart(7)} [${m.regime.padEnd(13)}]: ` +
        `F_UV_cont=${fmtExp(m.uvOverlapCont)}, F_UV_disc=${fmtExp(m.uvOverlapDisc)}, ` +
        `floor=${fmtFix(m.uvFloorBound, 3)}, |Delta_c_IR(cont)|=${fmtExp(m.deltaCIrFromContOverlap)}, ` +
        `|Delta_c_IR(disc)|=${fmtExp(m.deltaCIrFromDiscOverlap)} (${m.passesCrabBound ? 'PASS' : 'EXPOSED'})`,
    )
  }
  console.log('')

  // -----------------------------------------------------------------------------------------------
  // GATE 3: LEAN 4.35.0 STATIC HYGIENE AUDIT (3 HEADLINE THEOREMS, 0 BANNED TOKENS)
  // -----------------------------------------------------------------------------------------------
  assert(existsSync(LEAN_MODULE_PATH), `Lean module missing: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const requiredTheorems = [
    'thm_l42_unified_spinor_link_gauss_and_monodromy',
    'thm_l42_universal_finite_degree_lorentz_tensor_floor',
    'thm_l42_warped_ir_lorentz_suppression_dichotomy',
  ]
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `missing Lean headline theorem ${thm}`)
  }
  assert(leanSrc.startsWith('module\n'), `Lean file must start with module`)
  assert(leanSrc.includes('set_option autoImplicit false'), `missing set_option autoImplicit false`)
  assert(leanSrc.includes('Scope:'), `missing Scope: docstring`)
  assert(leanSrc.includes('Does not prove:'), `missing Does not prove: docstring`)

  const stripped = leanSrc.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
  const bannedPatterns: readonly [string, RegExp][] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /\baxiom\b/],
    ['native_decide', /\bnative_decide\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
    ['open Classical', /\bopen\s+Classical\b/],
  ]
  for (const [label, re] of bannedPatterns) {
    assert(!re.test(stripped), `Lean module contains banned token: ${label}`)
  }
  console.log(
    `[PASS] GATE-C1: Lean 4.35.0 Static Audit (${requiredTheorems.length}/3 headline theorems, 0 banned tokens)`,
  )
  console.log('')

  // -----------------------------------------------------------------------------------------------
  // GATE 4: NEGATIVE-CONTROL MUTANT SUITE (6/6 MUTANTS KILLED)
  // -----------------------------------------------------------------------------------------------
  const mutants: readonly MutantCase[] = [
    {
      id: 'M1',
      name: 'zero-link-gauge-violation',
      description: 'Freezing link holonomies to I_2 breaks local 2T gauge covariance (B-23)',
      run: () => {
        assertNumericMutantRejected(partA.zeroLinkControlGaugeViolation, 0, 1e-9, 'M1')
      },
    },
    {
      id: 'M2',
      name: 'boson-a4-lacks-spinor-sign',
      description: 'A_4 vector representation yields +1 instead of -1 under 2pi rotation',
      run: () => {
        assertNumericMutantRejected(partA.bosonA4Control2PiOverlapRe, -1.0, 1e-6, 'M2')
      },
    },
    {
      id: 'M3',
      name: 'corrupted-link-breaks-dense-u-dagger',
      description: 'Injecting a non-unitary link into buildDenseUnifiedRule breaks unitarity and gauge covariance',
      run: () => {
        const { su2 } = build2TGroup()
        const nSites = 8
        const nullLinks: CMat[][] = Array.from({ length: nSites }, (_, s) =>
          Array.from({ length: 6 }, (_, r) => su2[(s * 5 + r * 3 + 2) % 24]!),
        )
        const d3Links: CMat[][] = Array.from({ length: nSites }, (_, s) =>
          Array.from({ length: 12 }, (_, j) => su2[(s * 7 + j * 5 + 9) % 24]!),
        )
        const q = nullLinks[0]![0]!
        nullLinks[0]![0] = [
          [q[0]![0]!, { re: q[0]![1]!.re + 0.15, im: q[0]![1]!.im }],
          [q[1]![0]!, q[1]![1]!],
        ]
        const uBad = buildDenseUnifiedRule(2, 2, 2, nullLinks, d3Links, 0.65)
        const badUnitErr = cMatFrobNorm(
          cMatSub(cMatMul(cMatDag(uBad), uBad), cMatEye(uBad.length)),
        )
        assertNumericMutantRejected(badUnitErr, 0, 1e-6, 'M3-unitarity')

        // Also corrupt only the untransformed gauge check via mismatched omega
        const omega2T: CMat[] = Array.from({ length: nSites }, (_, s) => su2[(s * 11 + 8) % 24]!)
        const trBad = gaugeTransformLinks(2, 2, 2, nullLinks, d3Links, omega2T)
        const uBadPrime = buildDenseUnifiedRule(2, 2, 2, nullLinks, trBad.d3Prime, 0.65)
        const badCovErr = cMatFrobNorm(
          cMatSub(cMatMul(uBadPrime, trBad.omegaGlobal), cMatMul(trBad.omegaGlobal, uBad)),
        )
        assertNumericMutantRejected(badCovErr, 0, 1e-6, 'M3-covariance')
      },
    },
    {
      id: 'M4',
      name: 'fixed-clock-lorentz-splitting-nonzero',
      description: 'Fixed-clock octahedral D3 1-loop splitting violates zero-LV hypothesis',
      run: () => {
        const res = computeOneLoopRadiativeSplitting('octahedral_d3_fixed_clock', 8, 0.5)
        assertNumericMutantRejected(res.deltaCOverG2Analytic, 0, 1e-4, 'M4')
      },
    },
    {
      id: 'M5',
      name: 'preferred-frame-density-breaks-boost-invariance',
      description: 'Same preferred-frame density exp(-1.5 t^2) shifts intrinsic Johnston observable >25% under Lambda_xy',
      run: () => {
        assertNumericMutantRejected(cs2000.biasedBoostDiscrepancy, 0, 0.1, 'M5')
      },
    },
    {
      id: 'M6',
      name: 'uv-localized-mode-fails-crab-bound',
      description: 'UV-localized mode c=0.75 remains exposed orders of magnitude above 1e-15',
      run: () => {
        const uvMode = w5.modeRows.find((m) => Math.abs(m.cLoc - 0.75) < 1e-9)!
        assertMutantRejected(() => uvMode.deltaCIrFromContOverlap < CRAB_NEBULA_LV_BOUND, 'M6')
      },
    },
  ]

  const mutantSummary = await runMutantSuite(mutants)
  assert(
    mutantSummary.killed === mutantSummary.total && mutantSummary.survived === 0,
    `mutants survived: ${mutantSummary.survived}/${mutantSummary.total}`,
  )
  console.log(
    `[PASS] GATE-D1: Negative-Control Mutant Suite (${mutantSummary.killed}/${mutantSummary.total} killed, 0 survived)`,
  )
  for (const r of mutantSummary.results) {
    console.log(`  [${r.id}] ${r.name}: ${r.killed ? 'KILLED' : 'SURVIVED'}`)
  }
  console.log('')

  const elapsedMs = performance.now() - START_MS
  assert(elapsedMs < MAX_WALL_MS, `wall-clock budget exceeded: ${elapsedMs.toFixed(1)} ms`)
  console.log(`ALL GATES PASSED (${ASSERTION_COUNT} fail-closed assertions, 0 failures)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
