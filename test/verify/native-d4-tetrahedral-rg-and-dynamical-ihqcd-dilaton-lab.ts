// =================================================================================================
// VERIFIER: NATIVE 4D D_4 TRIANGULAR-PLAQUETTE / TETRAHEDRAL RG BLOCKING VS Z^4 SQUARE MK PROXY
//           AND DYNAMICAL 5D EINSTEIN-DILATON (IHQCD / GKN) GLUEBALL SPECTROSCOPY ON {3,3,3,4,3}
// =================================================================================================
//
// Standalone, 100% deterministic (zero Math.random, zero Date.now in output, zero PRNGs),
// strict TypeScript clean, fast (< 12 s runtime budget), fail-closed across every mathematical,
// dual-method, step-convergence, and paired negative-control gate.
//
// Usage:
//   npx tsx --tsconfig tsconfig.json test/verify/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab.ts
// =================================================================================================

import { createHash } from 'node:crypto'
import {
  D4_FP_STRONG_COUPLING_BALLS,
  EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS,
  PURE_SU3_TWO_LOOP_BETA_RATIOS,
  runNativeD4TetrahedralRgAndDynamicalIhqcdLab,
} from '../../code/physics/native-d4-tetrahedral-rg-and-dynamical-ihqcd-dilaton-lab'
import { CERTIFIED_D4_WINDOW_BENCHMARKS } from '../../code/physics/softwall-dilaton-glueballs-and-fp-polymer-bridge-lab'

let passedAssertionCount = 0
let failedAssertionCount = 0

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL: ${message}`)
    failedAssertionCount += 1
    return
  }
  passedAssertionCount += 1
}

function collectNonFinitePaths(value: unknown, location: string, out: string[]): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) out.push(`${location}=${String(value)}`)
    return
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectNonFinitePaths(value[i], `${location}[${i}]`, out)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      collectNonFinitePaths(entry, `${location}.${key}`, out)
    }
  }
}

function fmt(value: number, digits = 4): string {
  return value.toFixed(digits)
}

function sci(value: number, digits = 2): string {
  return value.toExponential(digits)
}

function main(): void {
  const t0 = performance.now()
  const result = runNativeD4TetrahedralRgAndDynamicalIhqcdLab()
  const elapsedSeconds = (performance.now() - t0) / 1000
  const digest = createHash('sha256').update(JSON.stringify(result)).digest('hex')

  const { partA, partB, disclosure } = result

  console.log(
    '====================================================================================================',
  )
  console.log(
    'NATIVE 4D D_4 TETRAHEDRAL RG BLOCKING & DYNAMICAL 5D EINSTEIN-DILATON (IHQCD) GLUEBALL LAB',
  )
  console.log(
    '====================================================================================================',
  )
  console.log(`Deterministic payload SHA-256: ${digest}`)
  console.log(
    `Geometry: phi=${fmt(result.geometryConstantsCheck.phi, 12)} | w=${fmt(result.geometryConstantsCheck.warpContractionW, 12)} | d_cell=${fmt(result.geometryConstantsCheck.cellStepD, 12)} | cosh(d_cell)=${fmt(result.geometryConstantsCheck.coshCellStepD, 12)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART A OUTPUT
  // -----------------------------------------------------------------------------------------------
  const norm = partA.treeLevelNormalization
  console.log('\n--- PART A1: EXACT TREE-LEVEL WEAK-COUPLING NORMALIZATION (D_4 VS Z^4) ---')
  console.log(
    `D_4: ${norm.d4MinimalRootsCount} minimal roots (|v|^2=2), ${norm.d4TrianglesAtOriginCount} triangles/vertex, ${norm.d4TrianglesPerSite} triangles/site, covolume=${norm.d4IntegerCovolume}, A_tri^2(int)=${fmt(norm.d4IntegerTriangleAreaSquared, 6)}, A_tri^2(unit-cov)=${fmt(norm.d4UnitCovolumeTriangleAreaSquared, 6)}`,
  )
  console.log(
    `Gram matrix isotropy: max|G^(D_4) - 2 I_6|=${sci(norm.d4MaxGramDeviationFromTwoIdentity, 2)} | max|G^(Z^4) - I_6|=${sci(norm.z4MaxGramDeviationFromIdentity, 2)}`,
  )
  console.log(
    `Exact tree-level ratio beta^(Z^4)/beta^(D_4): Gram=${fmt(norm.exactBetaZ4OverBetaD4FromGram, 15)} | Analytic=${fmt(norm.analyticBetaZ4OverBetaD4, 15)} | diff=${sci(norm.dualMethodNormalizationError, 2)}`,
  )

  const sub = partA.subdivisionAndDecomposition
  console.log('\n--- PART A2: NATIVE 2 D_4 SUBDIVISION, 4D TRANSVERSE HEXAGON & 4-FAMILY A_2 COVER ---')
  console.log(
    `Sublattice 2 D_4 subset D_4 (b=${sub.scalingFactorB}): index=${sub.sublatticeIndex2D4InD4} | planar q_tri=${sub.planarSubdivisionFineTrianglesQTri} (areaRatio=${fmt(sub.coarseToFineAreaRatio, 6)}, interiorLinks=${sub.interiorLinksIntegratedOut}, allValid=${sub.allFineSubTrianglesValidEquilateralD4})`,
  )
  console.log(
    `4D transverse cells on coarse triangle: ${sub.coarseTetrahedraContainingCoarseTriangle} coarse tetrahedra (4 corner tets + 1 central octahedron edgesVerified=${sub.centralRegularOctahedronEdgesVerified}, faces=${sub.centralRegularOctahedronEquilateralFacesPerOctahedron} facesVerified=${sub.centralRegularOctahedronFacesVerified}) + ${sub.oppositeNormalFineTetrahedraOnCenterTriangle} opposite fine tetrahedra = ${sub.totalTransverse4DCellsInNormalHexagon} hexagonal cells in Pi^perp (r^2=${fmt(sub.transverseHexagonRadiusSqInPiPerp, 6)}, step=${sub.transverseHexagonAngleStepDegrees} deg, symErr=${sci(sub.transverseHexagonSymmetryMaxError, 2)})`,
  )
  console.log(
    `Transverse cosets: planar A_2 index=${sub.planarCosetIndexInA2} => zeta_{D_4}=${sub.nativeD4TransverseBondMovingZeta} (Z^4 proxy: q_sq=${sub.z4ReferencePlanarQSq}, zeta_{Z^4}=${sub.z4ReferenceTransverseZeta}, q*zeta=16 exact=${sub.volumeFactorPreservedExact})`,
  )
  console.log(
    `Exact D_4 A_2-plane partition: ${sub.totalA2PlanesInD4} A_2 planes = ${sub.exactLinkDisjointA2FamiliesCount} families x ${sub.a2PlanesPerFamily} link-disjoint planes (${sub.trianglesPerSitePerFamily} tri/site/family, eta_{D_4}=${fmt(sub.familyPlaquetteFractionEtaD4, 4)}, complete=${sub.allFourFamiliesVerifiedLinkDisjointAndComplete})`,
  )
  const su2PerBetaSummary = sub.su2PlanarQ4PerBetaAudits.map(
    (b) =>
      `beta=${fmt(b.beta, 1)} (pt=${sci(b.pointwiseMaxRelError, 2)}, chi_j[0..6]=${sci(b.characterProjectionJ0To6MaxError, 2)})`,
  ).join(' | ')
  console.log(
    `Dual-method planar q_tri=4 SU(2) 2-stage convolution vs Peter-Weyl: maxPointwise=${sci(sub.su2PlanarQ4GroupConvolutionVsPeterWeylMaxError, 2)} | maxCharProj(j=0..6)=${sci(sub.su2PlanarQ4CharacterProjectionJ0To6MaxError, 2)} | ${su2PerBetaSummary}`,
  )

  console.log('\n--- PART A3: WEAK-COUPLING DECIMATION DROP Delta beta_{D_4} & BALABAN-TO-FP STEPS ---')
  console.log(
    'Group | Casimir N^2/8 | Quad(bLow) | Quad(bHigh) | Cartan(2e6) | SymRelErr | KadRelErr | MigRelErr | D_4 Floor->FP Steps | Z^4 Matched Steps',
  )
  for (const row of partA.weakCouplingDropAudits) {
    console.log(
      `${row.groupLabel.padEnd(5)} | ${fmt(row.analyticSymmetrizedDropN2Over8, 6).padStart(13)} | ${fmt(row.directQuadratureDropAtBetaLow, 5).padStart(10)} | ${fmt(row.directQuadratureDropAtBetaHigh, 5).padStart(11)} | ${fmt(row.exactCartanTorusMeasuredSymmetrizedDrop, 6).padStart(11)} | ${sci(row.dualMethodSymmetrizedRelativeError, 2).padStart(9)} | ${sci(row.dualMethodKadanoffRelativeError, 2).padStart(9)} | ${sci(row.dualMethodMigdalRelativeError, 2).padStart(9)} | ${String(row.d4MatchedBalabanToFpSteps).padStart(19)} | ${String(row.z4TreeLevelMatchedBalabanToFpSteps).padStart(17)}`,
    )
  }

  console.log('\n--- PART A4: NATIVE D_4 VS Z^4 TOMBOULIS SPREAD RATIO Delta f / sigma_dec ---')
  console.log(
    'Grp | b_D4 | b_Z4 | D4_df/plq | Z4_df(same) | D4/Z4(same) | D4_sigma  | D4_df/sig | Z4_df(2b) | D4/Z4(2b plq) | D4/Z4(2b vol) | Z4_df/sig(2b)',
  )
  for (const row of partA.tomboulisSpreadComparison) {
    console.log(
      `${row.groupName.toUpperCase().padEnd(3)} | ${fmt(row.betaD4, 1).padStart(4)} | ${fmt(row.betaMatchedZ4, 1).padStart(4)} | ${fmt(row.d4SpreadPerPlaquette, 5).padStart(9)} | ${fmt(row.z4SameBareBetaSpreadPerPlaquette, 5).padStart(11)} | ${fmt(row.ratioD4OverZ4SameBareBetaSpread, 4).padStart(11)} | ${sci(row.d4DecimationStringTension, 2).padStart(9)} | ${sci(row.d4SpreadOverSigmaDec, 2).padStart(9)} | ${fmt(row.z4MatchedBetaSpreadPerPlaquette, 5).padStart(9)} | ${fmt(row.ratioD4OverZ4MatchedBetaPerPlaquetteSpread, 4).padStart(13)} | ${fmt(row.ratioD4OverZ4MatchedBetaPerUnitVolumeSpread, 4).padStart(13)} | ${sci(row.z4MatchedBetaSpreadOverSigmaDec, 2).padStart(13)}`,
    )
  }

  const ncA = partA.negativeControls
  console.log('\n--- PART A5: PAIRED NEGATIVE CONTROLS & OPEN CROSSOVER WINDOWS ---')
  console.log(
    `U(1) Abelian D_4 control: conf(0.8)=${ncA.u1D4ConfiningAtBeta08} (sigma=${sci(ncA.u1D4StringTensionAtBeta08, 2)}), deconf(2.0)=${ncA.u1D4DeconfiningAtBeta20} (sigma=${sci(ncA.u1D4StringTensionAtBeta20, 2)}), deconf(6.0)=${ncA.u1D4DeconfiningAtBeta60}, beta_c in [${fmt(ncA.u1D4CriticalBetaBracket[0], 4)}, ${fmt(ncA.u1D4CriticalBetaBracket[1], 4)}]`,
  )
  console.log(
    `5D zeta=8 non-confining controls: SU(2) beta_c in [${fmt(ncA.fiveDZeta8Su2CriticalBetaBracket[0], 4)}, ${fmt(ncA.fiveDZeta8Su2CriticalBetaBracket[1], 4)}] | SU(3) beta_c in [${fmt(ncA.fiveDZeta8Su3CriticalBetaBracket[0], 4)}, ${fmt(ncA.fiveDZeta8Su3CriticalBetaBracket[1], 4)}]`,
  )
  console.log(
    `Open unconditional 4D D_4 Wilson windows: SU(2) [${fmt(partA.openRigorousWindows.su2D4WilsonWindow[0], 5)}, ${fmt(partA.openRigorousWindows.su2D4WilsonWindow[1], 1)}] | SU(3) [${fmt(partA.openRigorousWindows.su3D4WilsonWindow[0], 5)}, ${fmt(partA.openRigorousWindows.su3D4WilsonWindow[1], 1)}] | Delta f / sigma_dec strictly diverges: ${partA.openRigorousWindows.spreadOverSigmaMonotonicallyDivergesWithBeta}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART B OUTPUT
  // -----------------------------------------------------------------------------------------------
  const rk = partB.rk4ConvergenceAudit
  console.log('\n--- PART B1: DYNAMICAL 5D EINSTEIN-DILATON RK4 CONVERGENCE & CONSTRAINT AUDIT ---')
  console.log(
    `RK4 step-doubling (N=${rk.intervalsCoarse}/${rk.intervalsMedium}/${rk.intervalsFine}): diffA=${sci(rk.diffCoarseVsMediumA, 2)} -> ${sci(rk.diffMediumVsFineA, 2)} (ratio=${fmt(rk.richardsonOrderRatioA, 3)}, O(h^4)=16) | diffPhi=${sci(rk.diffCoarseVsMediumPhi, 2)} -> ${sci(rk.diffMediumVsFinePhi, 2)} (ratio=${fmt(rk.richardsonOrderRatioPhi, 3)})`,
  )
  console.log(
    `5D Einstein first-integral constraint residual=${sci(rk.maxEinsteinConstraintResidualFine, 2)} | 2nd-order vs 1st-order diff=${sci(rk.maxSecondOrderVsFirstOrderDiffFine, 2)} | V_Phi/V_PhiPhi FD relErr=${sci(rk.potentialFirstDerivMaxRelErr, 2)} / ${sci(rk.potentialSecondDerivMaxRelErr, 2)}`,
  )
  console.log(
    `UV 2-loop pure SU(3) ratio bbar_1/bbar_0^2: measured=${fmt(rk.uvMeasuredTwoLoopRatioMuSquared, 8)} vs exact 102/121=${fmt(rk.exactPureSu3TwoLoopRatioMuSquared, 8)} (relErr=${sci(rk.uvTwoLoopRatioRelativeError, 2)}) | IR quadratic Phi(z)~c z^2 fit R^2=${fmt(rk.irQuadraticPhiRSquared, 6)}`,
  )
  console.log(
    `Schrodinger FD O(h^2) convergence (2++ canonical 120/240/480 vs Numerov): FD(240) relErr=${sci(rk.schrodingerFd240RelErrVsNumerov, 2)} -> FD(480) relErr=${sci(rk.schrodingerFd480RelErrVsNumerov, 2)} (Richardson ratio=${fmt(rk.schrodingerFdConvergenceRatio, 3)}, O(h^2)=4)`,
  )

  console.log('\n--- PART B2: DYNAMICAL IHQCD GLUEBALL SPECTRUM VS LATTICE QCD & EXTERNAL KKSS ---')
  console.log(
    'Model                                                  | (kc,kd) | 2++/0++ | 0++*/0++ | 0-+/0++ | 1+-/0++ | 1--(D6) | 1--(D8) | R^2(0++) | R^2(2++) | FD/NumErr | ConstrRes',
  )
  for (const row of partB.modelComparisonTable) {
    console.log(
      `${row.modelName.padEnd(54)} | (${row.kContinuous},${row.kDiscrete})   | ${fmt(row.ratioTensor2ppOverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioExcited0ppOverScalar0pp, 4).padStart(8)} | ${fmt(row.ratioPseudoscalar0mpOverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioAxial1pmOverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioOdderonDelta6OverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioOdderonDelta8OverScalar0pp, 4).padStart(7)} | ${fmt(row.scalarReggeLinearRSquared, 6).padStart(8)} | ${fmt(row.tensorReggeLinearRSquared, 6).padStart(8)} | ${sci(row.maxFdVsNumerovRelativeError, 2).padStart(9)} | ${sci(row.maxEinsteinConstraintResidual, 2).padStart(9)}`,
    )
    console.log(
      `   sMax=${fmt(row.irCutoffSMax, 1)} (zMax=${fmt(row.irCutoffZMax, 3)}) | 0++ tower m_n^2 (n=0..4) = [${row.scalarReggeEigenvalues.map((v) => fmt(v, 4)).join(', ')}] | slope(0++)=${fmt(row.scalarReggeSlope, 4)} vs slope(2++)=${fmt(row.tensorReggeSlope, 4)}`,
    )
  }
  console.log(
    `Quenched SU(3) lattice QCD (Morningstar-Peardon 1999):   2++/0++ in [${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.tensor2ppOverScalar0ppMin}, ${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.tensor2ppOverScalar0ppMax}] | 0++*/0++ in [${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.excited0ppOverScalar0ppMin}, ${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.excited0ppOverScalar0ppMax}] | 0-+/0++ = ${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.pseudoscalar0mpOverScalar0ppReference} | 1+-/0++ = ${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.axial1pmOverScalar0ppReference} | 1--/0++ = ${EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.odderon1mmOverScalar0ppReference}`,
  )
  const kk = partB.kkssReferenceComparison
  console.log(
    `External KKSS comparison: minimal KKSS (0,0) 2++/0++=${fmt(kk.minimalKkssTensorOverScalar, 4)}, 0++*/0++=${fmt(kk.minimalKkssExcitedOverScalar, 4)} | split KKSS 2++/0++=${fmt(kk.splitKkssTensorOverScalar, 4)}, 0++*/0++=${fmt(kk.splitKkssExcitedOverScalar, 4)} | dynamical IHQCD (0,0) 2++/0++=${fmt(kk.dynamicalZeroParamTensorOverScalar, 4)}, 0++*/0++=${fmt(kk.dynamicalZeroParamExcitedOverScalar, 4)}, 0-+/0++=${fmt(kk.dynamicalZeroParamPseudoscalarOverScalar, 4)}`,
  )

  console.log('\n--- PART B3: {3, 3, 3, 4, 3} DISCRETE CELL METRIC MODULATION STABILITY (eps_cell) ---')
  console.log(
    'Baseline                  | kc | eps_cell | 2++/0++ | 0++*/0++ | 0-+/0++ | 1+-/0++ | 1--(D6) | 1--(D8) | R^2(0++) | FD/NumErr',
  )
  for (const row of partB.cellModulationStabilityTable) {
    console.log(
      `${row.baselineLabel.padEnd(25)} | ${String(row.kContinuous).padStart(2)} | ${fmt(row.epsilonCell, 2).padStart(8)} | ${fmt(row.ratioTensor2ppOverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioExcited0ppOverScalar0pp, 4).padStart(8)} | ${fmt(row.ratioPseudoscalar0mpOverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioAxial1pmOverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioOdderonDelta6OverScalar0pp, 4).padStart(7)} | ${fmt(row.ratioOdderonDelta8OverScalar0pp, 4).padStart(7)} | ${fmt(row.scalarReggeRSquared, 6).padStart(8)} | ${sci(row.maxFdVsNumerovRelativeError, 2).padStart(9)}`,
    )
  }

  const ncB = partB.negativeControls
  console.log('\n--- PART B4: PART B PAIRED NEGATIVE CONTROLS ---')
  console.log(
    `Control (a) Pure AdS V=12 hard-wall z_IR=1: j_{2,1}=${fmt(ncB.pureAdsVConst.j2FirstComputed, 5)} (exact ${fmt(ncB.pureAdsVConst.j2FirstExact, 5)}, err=${sci(ncB.pureAdsVConst.j2FirstRelErr, 2)}) | j_{4,1}=${fmt(ncB.pureAdsVConst.j4FirstComputed, 5)} (err=${sci(ncB.pureAdsVConst.j4FirstRelErr, 2)}) | max|Delta^2 m^2|=${fmt(ncB.pureAdsVConst.maxSecondDifference, 4)} | R^2=${fmt(ncB.pureAdsVConst.reggeRSquared, 6)}`,
  )
  console.log(
    `Control (b) Sub-critical 2Q=${fmt(ncB.subCriticalPowerTwoQLessThanFourThirds.exponentTwoQ, 2)} < 4/3: V_T(z=6)=${sci(ncB.subCriticalPowerTwoQLessThanFourThirds.potentialAtZ6, 2)} -> V_T(z=12)=${sci(ncB.subCriticalPowerTwoQLessThanFourThirds.potentialAtZ12, 2)} | E_0(z=6)=${fmt(ncB.subCriticalPowerTwoQLessThanFourThirds.tensorGroundMassSqBoxZ6, 4)} -> E_0(z=12)=${fmt(ncB.subCriticalPowerTwoQLessThanFourThirds.tensorGroundMassSqBoxZ12, 4)} (collapse=${fmt(ncB.subCriticalPowerTwoQLessThanFourThirds.boxGroundStateCollapseRatio, 4)}) | R^2(box)=${fmt(ncB.subCriticalPowerTwoQLessThanFourThirds.reggeRSquaredBoxZ6, 6)}`,
  )
  console.log(
    `Control (c) Critical 2Q=4/3, P=0 gapped continuum: V_T(z=8)=${fmt(ncB.criticalPowerZeroLogGappedContinuum.asymptoticPotentialPlateauZ8, 4)} -> V_T(z=16)=${fmt(ncB.criticalPowerZeroLogGappedContinuum.asymptoticPotentialPlateauZ16, 4)} | gap m_1^2-m_0^2: z=8 -> ${fmt(ncB.criticalPowerZeroLogGappedContinuum.tensorFirstGapZ8, 4)}, z=16 -> ${fmt(ncB.criticalPowerZeroLogGappedContinuum.tensorFirstGapZ16, 4)} (ratio=${fmt(ncB.criticalPowerZeroLogGappedContinuum.gapCollapseRatioZ16OverZ8, 4)})`,
  )

  console.log('\n--- REGULATOR AND PARAMETER-COUNT (k_continuous, k_discrete) DISCLOSURE ---')
  for (const line of disclosure.regulatorsAndTolerances) {
    console.log(`  Regulator: ${line}`)
  }
  for (const entry of disclosure.parameterCounts) {
    console.log(
      `  ${entry.component}: k_continuous=${entry.kContinuous}, k_discrete=${entry.kDiscrete}, observables=${entry.independentObservables} | ${entry.note}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // SUBSTANTIVE FAIL-CLOSED ASSERTIONS (1 aggregate finiteness check + ~42 substantive assertions)
  // -----------------------------------------------------------------------------------------------
  const nonFinitePaths: string[] = []
  collectNonFinitePaths(result, 'result', nonFinitePaths)
  assertCondition(
    nonFinitePaths.length === 0,
    `Aggregate finiteness check failed (${nonFinitePaths.length} non-finite values: ${nonFinitePaths.slice(0, 5).join(', ')})`,
  )

  // Geometry identity
  assertCondition(
    Math.abs(result.geometryConstantsCheck.coshCellStepD - 1.5) < 1e-14,
    `cosh(d_cell) must equal 3/2 to < 1e-14`,
  )

  // Part A1: Exact tree-level normalization beta^(Z^4) = 2 beta^(D_4) (< 1e-14)
  assertCondition(
    norm.d4MinimalRootsCount === 24 && norm.d4TrianglesPerSite === 32 && norm.z4SquaresPerSite === 6,
    `Exact lattice counts must be 24 D_4 roots, 32 triangles/site, 6 Z^4 squares/site`,
  )
  assertCondition(
    norm.d4MaxGramDeviationFromTwoIdentity < 1e-14 && norm.z4MaxGramDeviationFromIdentity < 1e-14,
    `Quadratic Yang-Mills Gram matrix must verify O(4) isotropy to < 1e-14 (D4=${norm.d4MaxGramDeviationFromTwoIdentity}, Z4=${norm.z4MaxGramDeviationFromIdentity})`,
  )
  assertCondition(
    Math.abs(norm.exactBetaZ4OverBetaD4FromGram - 2.0) < 1e-14 &&
      norm.dualMethodNormalizationError < 1e-14,
    `Tree-level ratio beta^(Z^4)/beta^(D_4) must equal 2.0 to < 1e-14 by both methods`,
  )

  // Part A2: Native 2 D_4 subdivision, transverse hexagon, and exact 4-family A_2 cover
  assertCondition(
    sub.sublatticeIndex2D4InD4 === 16 &&
      sub.planarSubdivisionFineTrianglesQTri === 4 &&
      Math.abs(sub.coarseToFineAreaRatio - 4.0) < 1e-14 &&
      sub.allFineSubTrianglesValidEquilateralD4,
    `Coarse 2 D_4 triangle must subdivide into 4 valid fine D_4 triangles with area ratio 4 and index 16`,
  )
  assertCondition(
    sub.coarseTetrahedraContainingCoarseTriangle === 3 &&
      sub.centralRegularOctahedronEdgesVerified &&
      sub.centralRegularOctahedronFacesVerified &&
      sub.centralRegularOctahedronEquilateralFacesPerOctahedron === 8 &&
      sub.oppositeNormalFineTetrahedraOnCenterTriangle === 3 &&
      sub.totalTransverse4DCellsInNormalHexagon === 6 &&
      sub.transverseHexagonSymmetryMaxError < 1e-14,
    `4D transverse neighborhood must form exact 6-cell regular hexagon (3 coarse tets + central octahedra with 12 edges & 8 equilateral faces + 3 opposite tets) in Pi^perp`,
  )
  assertCondition(
    sub.nativeD4TransverseBondMovingZeta === 4 &&
      sub.z4ReferenceTransverseZeta === 4 &&
      sub.volumeFactorPreservedExact,
    `Native D_4 transverse bond-moving multiplicity must be zeta_{D_4}=4 matching q_tri*zeta=16=b^4`,
  )
  assertCondition(
    sub.totalA2PlanesInD4 === 16 &&
      sub.exactLinkDisjointA2FamiliesCount === 4 &&
      sub.allFourFamiliesVerifiedLinkDisjointAndComplete,
    `All 16 A_2 planes of D_4 must partition into 4 exact link-disjoint 4-plane covers (8 tri/site each)`,
  )
  assertCondition(
    sub.su2PlanarQ4PerBetaAudits.length === 3 &&
      sub.su2PlanarQ4GroupConvolutionVsPeterWeylMaxError < 1e-12 &&
      sub.su2PlanarQ4CharacterProjectionJ0To6MaxError < 1e-12,
    `SU(2) direct 2-stage group convolution for q_tri=4 across beta in {1.0, 2.5, 4.0} must match Peter-Weyl pointwise (j=0..24) and by individual character projection (j=0..6) to < 1e-12 (pt=${sub.su2PlanarQ4GroupConvolutionVsPeterWeylMaxError}, charProj=${sub.su2PlanarQ4CharacterProjectionJ0To6MaxError})`,
  )

  // Part A3: Dual-method steady-state weak-coupling decimation drop (< 1e-6) & Balaban-to-FP steps
  for (const row of partA.weakCouplingDropAudits) {
    assertCondition(
      row.dualMethodSymmetrizedRelativeError < 1e-6 &&
        row.dualMethodKadanoffRelativeError < 1e-6 &&
        row.dualMethodMigdalRelativeError < 1e-6,
      `${row.groupLabel} dual-method weak-coupling drop vs Casimir formula must agree to < 1e-6 (sym=${row.dualMethodSymmetrizedRelativeError}, kad=${row.dualMethodKadanoffRelativeError}, mig=${row.dualMethodMigdalRelativeError})`,
    )
    assertCondition(
      row.directQuadratureDropAtBetaHigh > 0.98 * row.analyticSymmetrizedDropN2Over8 &&
        row.directQuadratureDropAtBetaHigh < row.directQuadratureDropAtBetaLow,
      `${row.groupLabel} finite-beta compact-group quadrature drop must approach N^2/8 monotonically from above`,
    )
    assertCondition(
      row.d4BalabanFloorOnePercent ===
        (row.groupName === 'su2'
          ? CERTIFIED_D4_WINDOW_BENCHMARKS.su2BalabanWeakFloorOnePercent
          : CERTIFIED_D4_WINDOW_BENCHMARKS.su3BalabanWeakFloorOnePercent) &&
        row.d4FpStrongCouplingBall ===
          (row.groupName === 'su2'
            ? D4_FP_STRONG_COUPLING_BALLS.su2WilsonMultiPlaquetteFp
            : D4_FP_STRONG_COUPLING_BALLS.su3WilsonMultiPlaquetteFp),
      `${row.groupLabel} Balaban floor and FP ball must match single-source D_4 benchmarks`,
    )
  }
  const su2Drop = partA.weakCouplingDropAudits.find((r) => r.groupName === 'su2')!
  const su3Drop = partA.weakCouplingDropAudits.find((r) => r.groupName === 'su3')!
  assertCondition(
    su3Drop.d4MatchedBalabanToFpSteps < su2Drop.d4MatchedBalabanToFpSteps &&
      su2Drop.z4TreeLevelMatchedBalabanToFpSteps > 1.8 * su2Drop.d4MatchedBalabanToFpSteps &&
      su3Drop.z4TreeLevelMatchedBalabanToFpSteps > 1.8 * su3Drop.d4MatchedBalabanToFpSteps,
    `Balaban-to-FP steps must preserve SU(3) < SU(2) ordering and ~2x Z^4/D_4 tree-level ratio`,
  )

  // Part A4: Native D_4 vs Z^4 Tomboulis bounds & spread ratio
  for (const grp of ['su2', 'su3'] as const) {
    const rows = partA.tomboulisSpreadComparison.filter((r) => r.groupName === grp)
    assertCondition(
      rows.length === 5 &&
        rows.every(
          (r) =>
            r.d4UpperBoundFourFamilyJensen > r.d4SharpestLowerBound &&
            r.z4SameBareBetaSharpestUpper > r.z4SameBareBetaSharpestLower &&
            r.d4SpreadPerPlaquette > 0 &&
            r.d4DecimationStringTension > 0,
        ),
      `${grp.toUpperCase()} Tomboulis bounds must satisfy strict upper > lower and positive sigma_dec at all 5 betas`,
    )
    const rowAt12 = rows[rows.length - 1]!
    assertCondition(
      rowAt12.ratioD4OverZ4SameBareBetaSpread > 1.05 &&
        rowAt12.ratioD4OverZ4SameBareBetaSpread < 1.25 &&
        rowAt12.ratioD4OverZ4MatchedBetaPerPlaquetteSpread < 0.7 &&
        rowAt12.ratioD4OverZ4MatchedBetaPerUnitVolumeSpread > 2.5,
      `${grp.toUpperCase()} at beta=12 must reflect exact 4-family vs 3-family spread geometry (same-beta ~1.125, matched-plq ~0.56, matched-vol ~3.0)`,
    )
  }
  assertCondition(
    partA.openRigorousWindows.spreadOverSigmaMonotonicallyDivergesWithBeta,
    `Native D_4 Tomboulis spread/sigma_dec must strictly diverge with beta (confirming open a->0 crossover window)`,
  )

  // Part A5: Paired negative controls (U(1) deconfinement & 5D zeta=8 non-confining fixed point)
  assertCondition(
    ncA.u1D4ConfiningAtBeta08 &&
      ncA.u1D4DeconfiningAtBeta20 &&
      ncA.u1D4DeconfiningAtBeta60 &&
      ncA.u1D4CriticalBetaBracket[0] > 1.2 &&
      ncA.u1D4CriticalBetaBracket[1] < 1.5,
    `U(1) Abelian negative control on D_4 must deconfine cleanly above symmetrized MK beta_c ~ 1.325`,
  )
  assertCondition(
    ncA.fiveDZeta8Su2ConfiningAtBeta06 &&
      ncA.fiveDZeta8Su2DeconfiningAtBeta25 &&
      ncA.fiveDZeta8Su3ConfiningAtBeta15 &&
      ncA.fiveDZeta8Su3DeconfiningAtBeta40,
    `5D zeta=8 negative controls must exhibit finite deconfining transitions for both SU(2) and SU(3)`,
  )

  // Part B1: 5D Einstein-dilaton RK4 convergence (< 1e-10) & first-integral constraint (< 1e-12)
  assertCondition(
    rk.diffMediumVsFineA < 1e-10 && rk.diffMediumVsFinePhi < 1e-10,
    `RK4 step-doubling convergence error must be < 1e-10 (diffA=${rk.diffMediumVsFineA}, diffPhi=${rk.diffMediumVsFinePhi})`,
  )
  assertCondition(
    rk.richardsonOrderRatioA > 14.5 &&
      rk.richardsonOrderRatioA < 17.5 &&
      rk.richardsonOrderRatioPhi > 14.5 &&
      rk.richardsonOrderRatioPhi < 17.5,
    `RK4 step-doubling Richardson order ratio must match 2^4=16 (got A=${rk.richardsonOrderRatioA}, Phi=${rk.richardsonOrderRatioPhi})`,
  )
  assertCondition(
    rk.maxEinsteinConstraintResidualFine < 1e-12,
    `5D Einstein first-integral constraint residual must be < 1e-12, got ${rk.maxEinsteinConstraintResidualFine}`,
  )
  assertCondition(
    rk.maxSecondOrderVsFirstOrderDiffFine < 1e-10,
    `Full 2nd-order nonlinear 5D Einstein-dilaton ODEs must agree with 1st-order superpotential flow to < 1e-10, got ${rk.maxSecondOrderVsFirstOrderDiffFine}`,
  )
  assertCondition(
    rk.potentialFirstDerivMaxRelErr < 1e-10 && rk.potentialSecondDerivMaxRelErr < 1e-8,
    `Analytic V_Phi and V_PhiPhi must agree with 4th-order finite differences`,
  )
  assertCondition(
    rk.uvTwoLoopRatioRelativeError < 1e-4 &&
      Math.abs(rk.exactPureSu3TwoLoopRatioMuSquared - PURE_SU3_TWO_LOOP_BETA_RATIOS.muSquaredRatio) <
        1e-15,
    `UV running must reproduce exact pure SU(3) 2-loop ratio 102/121 (relErr=${rk.uvTwoLoopRatioRelativeError})`,
  )
  assertCondition(
    rk.irQuadraticPhiRSquared > 0.999 &&
      rk.schrodingerFdConvergenceRatio > 3.8 &&
      rk.schrodingerFdConvergenceRatio < 4.2,
    `IR confining potential must generate quadratic Phi(z)~c z^2 (R^2=${rk.irQuadraticPhiRSquared}) and FD(240->480) must exhibit O(h^2) ratio ~4 (got ${rk.schrodingerFdConvergenceRatio})`,
  )

  // Part B2: Dynamical IHQCD glueball spectra, dual-method FD vs Numerov agreement, linear Regge & splitting
  for (const row of partB.modelComparisonTable) {
    assertCondition(
      row.maxFdVsNumerovRelativeError < 2e-3 &&
        row.maxFdEigenvectorResidual < 1e-10 &&
        row.maxNumerovWronskianMismatch < 1e-8 &&
        row.maxEinsteinConstraintResidual < 1e-12,
      `Dynamical IHQCD model "${row.modelName}" must pass FD vs Numerov dual-method check, residuals, and constraint (<1e-12, got ${row.maxEinsteinConstraintResidual})`,
    )
    assertCondition(
      row.scalarReggeLinearRSquared > 0.998 && row.tensorReggeLinearRSquared > 0.998,
      `Dynamical IHQCD model "${row.modelName}" must dynamically generate linear Regge trajectories (R^2 > 0.998, got 0++=${row.scalarReggeLinearRSquared}, 2++=${row.tensorReggeLinearRSquared})`,
    )
    assertCondition(
      row.ratioTensor2ppOverScalar0pp > 1.05 &&
        row.ratioExcited0ppOverScalar0pp > 1.24 &&
        row.ratioPseudoscalar0mpOverScalar0pp > 1.15 &&
        row.ratioOdderonDelta8OverScalar0pp > row.ratioOdderonDelta6OverScalar0pp,
      `Dynamical IHQCD model "${row.modelName}" must dynamically lift 2++/0++ degeneracy and preserve physical glueball ordering`,
    )
  }

  // Verify dynamical IHQCD lifts minimal KKSS 0++/2++ degeneracy at (0,0) and lands lattice targets at (1,0)
  const steepRow = partB.modelComparisonTable[1]!
  const latticeRow = partB.modelComparisonTable[2]!
  assertCondition(
    kk.dynamicalZeroParamTensorOverScalar > kk.minimalKkssTensorOverScalar + 0.05 &&
      kk.dynamicalZeroParamExcitedOverScalar > kk.minimalKkssExcitedOverScalar + 0.015,
    `Zero-parameter dynamical IHQCD must dynamically break minimal KKSS 0++/2++ degeneracy and raise 0++*/0++`,
  )
  assertCondition(
    steepRow.ratioExcited0ppOverScalar0pp >=
      EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.excited0ppOverScalar0ppMin &&
      steepRow.ratioExcited0ppOverScalar0pp <=
        EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.excited0ppOverScalar0ppMax &&
      latticeRow.ratioTensor2ppOverScalar0pp >=
        EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.tensor2ppOverScalar0ppMin &&
      latticeRow.ratioTensor2ppOverScalar0pp <=
        EXTENDED_MORNINGSTAR_PEARDON_BENCHMARKS.tensor2ppOverScalar0ppMax,
    `1-parameter dynamical IHQCD must span Morningstar-Peardon 0++*/0++ [1.54, 1.66] (c1=6 -> ${steepRow.ratioExcited0ppOverScalar0pp}) and 2++/0++ [1.39, 1.48] (c1=18 -> ${latticeRow.ratioTensor2ppOverScalar0pp})`,
  )

  // Part B3: {3, 3, 3, 4, 3} discrete cell metric modulation stability (both canonical & lattice-matched)
  const modCanon0 = partB.cellModulationStabilityTable[0]!
  const modCanon03 = partB.cellModulationStabilityTable[2]!
  const modLat0 = partB.cellModulationStabilityTable[3]!
  const modLat03 = partB.cellModulationStabilityTable[5]!
  assertCondition(
    modCanon0.kContinuous === 0 &&
      modCanon03.kContinuous === 1 &&
      modLat0.kContinuous === 1 &&
      modLat03.kContinuous === 2 &&
      partB.cellModulationStabilityTable.every(
        (r) => r.scalarReggeRSquared > 0.998 && r.maxFdVsNumerovRelativeError < 2e-3,
      ) &&
      Math.abs(modCanon03.ratioTensor2ppOverScalar0pp - modCanon0.ratioTensor2ppOverScalar0pp) /
        modCanon0.ratioTensor2ppOverScalar0pp <
        0.05 &&
      Math.abs(modLat03.ratioTensor2ppOverScalar0pp - modLat0.ratioTensor2ppOverScalar0pp) /
        modLat0.ratioTensor2ppOverScalar0pp <
        0.05,
    `Discrete {3,3,3,4,3} cell modulation eps_cell <= 0.3 must report exact k_continuous (0->1 canonical, 1->2 lattice-matched), preserve linear Regge (R^2 > 0.998), FD/Numerov match, and <5% shift in 2++/0++ across both baselines`,
  )

  // Part B4: Paired negative controls (Pure AdS, sub-critical 2Q < 4/3, critical zero-log P = 0)
  assertCondition(
    ncB.pureAdsVConst.j2FirstRelErr < 1e-4 &&
      ncB.pureAdsVConst.j4FirstRelErr < 1e-4 &&
      ncB.pureAdsVConst.maxSecondDifference > 18.0 &&
      ncB.pureAdsVConst.reggeRSquared < 0.985 &&
      ncB.pureAdsVConst.maxEinsteinConstraintResidual < 1e-12,
    `Pure AdS V=12 control must recover Bessel zeros j_{2,1}, j_{4,1}, quadratic m_n^2 ~ n^2 (R^2 < 0.985), and constraint < 1e-12`,
  )
  assertCondition(
    ncB.subCriticalPowerTwoQLessThanFourThirds.potentialAtZ12 <
      0.35 * ncB.subCriticalPowerTwoQLessThanFourThirds.potentialAtZ6 &&
      ncB.subCriticalPowerTwoQLessThanFourThirds.boxGroundStateCollapseRatio < 0.35 &&
      ncB.subCriticalPowerTwoQLessThanFourThirds.reggeRSquaredBoxZ6 < 0.985 &&
      ncB.subCriticalPowerTwoQLessThanFourThirds.maxEinsteinConstraintResidual < 1e-12,
    `Sub-critical 2Q=1.0 < 4/3 control must show decaying V_T(z) -> 0, collapsing ground mode under box doubling, and non-linear Regge`,
  )
  assertCondition(
    ncB.criticalPowerZeroLogGappedContinuum.asymptoticPotentialPlateauZ16 > 0.25 &&
      Math.abs(
        ncB.criticalPowerZeroLogGappedContinuum.asymptoticPotentialPlateauZ16 -
          ncB.criticalPowerZeroLogGappedContinuum.asymptoticPotentialPlateauZ8,
      ) /
        ncB.criticalPowerZeroLogGappedContinuum.asymptoticPotentialPlateauZ16 <
        0.1 &&
      ncB.criticalPowerZeroLogGappedContinuum.gapCollapseRatioZ16OverZ8 < 0.35 &&
      ncB.criticalPowerZeroLogGappedContinuum.maxEinsteinConstraintResidual < 1e-12,
    `Critical zero-log 2Q=4/3, P=0 control must approach positive plateau V_T -> const with collapsing discrete spacing (gapped continuum)`,
  )

  // Runtime budget gate (< 12.0 s)
  assertCondition(
    elapsedSeconds < 12.0,
    `Runtime exceeded 12.0 s budget: ${elapsedSeconds.toFixed(3)} s`,
  )

  console.log(
    '\n====================================================================================================',
  )
  console.log(
    `SUMMARY: ${failedAssertionCount === 0 ? 'ALL ASSERTIONS PASSED' : `${failedAssertionCount} FAILURES`} (${passedAssertionCount} passed, ${failedAssertionCount} failed) | wall runtime = ${fmt(elapsedSeconds, 3)} s (< 12.0 s budget)`,
  )
  console.log(
    '====================================================================================================',
  )

  if (failedAssertionCount > 0) {
    process.exitCode = 1
  }
}

main()

export {}
