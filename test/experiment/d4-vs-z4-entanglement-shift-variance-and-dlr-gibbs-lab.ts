// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: D_4 VS Z^4 FREE-FERMION ENTANGLEMENT SHIFT-VARIANCE,
// WIDOM DIRECTIONAL ISOTROPY, DLR GIBBS DOBRUSHIN UNIQUENESS, AND NON-AMENABLE {3, 4, 3, 4} SWAPS
// =================================================================================================
//
// Run directly:
//   npx tsx --no-warnings=ExperimentalWarning test/experiment/d4-vs-z4-entanglement-shift-variance-and-dlr-gibbs-lab.ts
// =================================================================================================

import { runD4VsZ4EntanglementAndDlrGibbsLab } from '../../code/physics/d4-vs-z4-entanglement-shift-variance-and-dlr-gibbs-lab'

function assertCondition(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function main(): void {
  const startedMilliseconds = performance.now()
  const report = runD4VsZ4EntanglementAndDlrGibbsLab()
  const elapsedSeconds = (performance.now() - startedMilliseconds) / 1000

  const part1 = report.part1EntanglementAndWidom
  const part2 = report.part2DlrGibbsDobrushin
  const part3 = report.part3NonAmenableSwapBreakdown

  console.log(
    '=================================================================================================',
  )
  console.log(
    'D_4 VS Z^4 ENTANGLEMENT SHIFT-VARIANCE, WIDOM ISOTROPY, DLR GIBBS DOBRUSHIN, & {3,4,3,4} SWAPS',
  )
  console.log(
    '=================================================================================================',
  )
  console.log(`Elapsed: ${elapsedSeconds.toFixed(2)} s`)
  console.log('')

  // --- PART 1 ---
  console.log('--- PART 1A: UNIT-COVOLUME ROOT LATTICE GEOMETRIES AND QUARTIC ISOTROPY ---')
  console.log(
    `  Bessel recurrence max error = ${part1.besselRecurrenceMaximumError.toExponential(3)}, Gauss-Legendre check error = ${part1.quadratureNormalizationMaximumError.toExponential(3)}`,
  )
  for (const geometry of part1.latticeGeometries) {
    console.log(
      `  ${geometry.latticeName.padEnd(4)} (d=${geometry.dimension}, z=${String(geometry.coordinationNumber).padStart(2)}): a=${geometry.nearestNeighborLengthAtUnitCovolume.toFixed(4)}, |G_min|/(2pi)=${(geometry.dualShortestVectorLengthAtUnitCovolume / (2 * Math.PI)).toFixed(4)}, r_BZ=${geometry.brillouinZoneInradiusAtUnitCovolume.toFixed(4)}, d_max=${geometry.maximumInterplanarSpacingAtUnitCovolume.toFixed(4)}, d_root=${geometry.rootHyperplaneSpacingAtUnitCovolume.toFixed(4)}, quarticAniso=${geometry.quarticIsotropyMaximumDeviation.toExponential(3)}`,
    )
  }
  console.log('')

  console.log('--- PART 1B: EXACT FREE-FERMION ENTANGLEMENT SHIFT-VARIANCE (SPHERICAL FERMI SEA) ---')
  for (const summary of part1.shiftVarianceSummaries) {
    console.log(
      `  ${summary.latticeName.padEnd(4)} | ${summary.cutName.padEnd(30)} | sites=${summary.meanSiteCount.toFixed(1)} [${summary.minimumSiteCount}..${summary.maximumSiteCount}] | S_1=${summary.meanVonNeumannEntropy.toFixed(3)} +- ${summary.standardDeviationVonNeumannEntropy.toFixed(3)} (${(100 * summary.relativeStandardDeviationVonNeumannEntropy).toFixed(2)}%, range=${summary.rangeVonNeumannEntropy.toFixed(3)}) | S_2=${summary.meanRenyiTwoEntropy.toFixed(3)} (${(100 * summary.relativeStandardDeviationRenyiTwoEntropy).toFixed(2)}%, range=${summary.rangeRenyiTwoEntropy.toFixed(3)}) | S_3=${summary.meanRenyiThreeEntropy.toFixed(3)} (${(100 * summary.relativeStandardDeviationRenyiThreeEntropy).toFixed(2)}%) | eigErr=${summary.maximumEigenvalueViolation.toExponential(1)}`,
    )
  }
  console.log('--- PART 1B-2: MULTI-RADIUS SPHERICAL BALL SHIFT-VARIANCE SWEEP (5 RADII) ---')
  for (const multiBall of part1.multiRadiusBallSummaries) {
    const perRadiusText = multiBall.radii
      .map(
        (radius, index) =>
          `R=${radius.toFixed(2)}:${(100 * multiBall.perRadiusRelativeStandardDeviation[index]!).toFixed(2)}%`,
      )
      .join('  ')
    console.log(
      `  ${multiBall.latticeName.padEnd(4)} (d=${multiBall.dimension}): meanRelStd=${(100 * multiBall.meanRelativeStandardDeviationAcrossRadii).toFixed(2)}%, meanRange=${multiBall.meanRangeAcrossRadii.toFixed(3)} | ${perRadiusText}`,
    )
  }
  console.log(
    `  4D 5-radius ball mean rel-std ratio (D_4 / Z^4)       = ${part1.d4OverZ4MultiRadiusBallShiftVarianceRatio.toFixed(4)}`,
  )
  console.log(
    `  4D Voronoi polytope rel-std ratio (24-cell / cube)    = ${part1.d4OverZ4VoronoiPolytopeShiftVarianceRatio.toFixed(4)}`,
  )
  console.log(
    `  4D aligned minimal-dual slab range ratio (D_4 / Z^4)  = ${part1.d4OverZ4AlignedSlabRangeRatio.toFixed(4)}`,
  )
  console.log('')

  console.log('--- PART 1C: DIRECTIONAL WIDOM AREA-LAW ISOTROPY (TIGHT-BINDING FERMI SURFACE) ---')
  for (const scaling of part1.widomScalingSummaries) {
    const pointSummary = scaling.points
      .map(
        (point) =>
          `k=${point.fermiWavevector.toFixed(1)}:${point.relativeAnisotropy.toExponential(2)}`,
      )
      .join('  ')
    const maximumSphereError = Math.max(
      ...scaling.points.map((point) => point.sphericalBenchmarkRelativeError),
    )
    const maximumSymmetryError = Math.max(
      ...scaling.points.map((point) => point.symmetryPairMaximumDifference),
    )
    console.log(
      `  ${scaling.latticeName.padEnd(4)} (d=${scaling.dimension}): slope=${scaling.fittedAnisotropyExponent.toFixed(3)} | sphereErr=${maximumSphereError.toExponential(1)} | symErr=${maximumSymmetryError.toExponential(1)} | ${pointSummary}`,
    )
  }
  console.log(
    `  D_4 over Z^4 Widom directional anisotropy suppression at k_F = 0.4: ${part1.d4OverZ4WidomAnisotropySuppressionAtSmallFermiWavevector.toFixed(1)}x`,
  )
  console.log('')

  console.log('--- PART 1D: TIGHT-BINDING FINITE-TORUS SHIFT-VARIANCE CROSS-CHECK ---')
  for (const crossCheck of part1.tightBindingCrossChecks) {
    console.log(
      `  ${crossCheck.latticeName.padEnd(4)} (d=${crossCheck.dimension}, L=${crossCheck.gridSizePerAxis}): filling=${crossCheck.fillingFraction.toFixed(4)}, ballRelStd=${(100 * crossCheck.ballShiftRelativeStandardDeviation).toFixed(2)}%, alignedSlabRelStd=${(100 * crossCheck.alignedSlabShiftRelativeStandardDeviation).toFixed(2)}%, eigErr=${crossCheck.maximumEigenvalueViolation.toExponential(1)}`,
    )
  }
  console.log('')

  // --- PART 2 ---
  console.log('--- PART 2A: EXACT 4D WILSON GAUGE COMBINATORICS (D_4 VS Z^4) ---')
  for (const combinatorics of [part2.combinatoricsD4, part2.combinatoricsZ4]) {
    console.log(
      `  ${combinatorics.latticeName.padEnd(4)}: roots=${combinatorics.nearestNeighborRootsCount}, plaqEdges=${combinatorics.plaquetteEdgesCount}, plaq/link=${combinatorics.plaquettesPerLink}, ungaugedNeighbors=${combinatorics.ungaugedNeighborLinksPerLink}, axialMatrix=[[${combinatorics.axialClassUNeighborsFromClassU},${combinatorics.axialClassUNeighborsFromClassR}],[${combinatorics.axialClassRNeighborsFromClassU},${combinatorics.axialClassRNeighborsFromClassR}]], axialPerron=${combinatorics.axialPerronEigenvalue.toFixed(6)}, maxSharedPlaq=${combinatorics.maximumSharedPlaquettesBetweenDistinctLinks}`,
    )
  }
  console.log(
    `  SU(2) Bessel variance monotone=${part2.su2BesselVarianceMonotonicityVerified}, maxVarPerp=${part2.su2BesselMaximumPerpendicularVariance.toFixed(6)}, maxVarPar=${part2.su2BesselMaximumParallelVariance.toFixed(6)}, Weyl L^1 max=${part2.su2WeylL1MaximumOverBackgrounds.toFixed(6)} (exact 4/(3pi)=${part2.su2HaarExactL1Coefficient.toFixed(6)}), directTvErr=${part2.su2DirectFiniteJumpTotalVariationCheckError.toExponential(2)}`,
  )
  console.log(
    `  SU(3) Weyl normErr=${part2.su3WeylNormalizationError.toExponential(2)}, varErr=${part2.su3WeylHaarVarianceError.toExponential(2)}, HaarL1=${part2.su3HaarExactL1Coefficient.toFixed(6)}, u_10(0.5)=${part2.su3FundamentalCharacterAtBeta05.toFixed(6)}, u_11(0.5)=${part2.su3AdjointCharacterAtBeta05.toFixed(6)}, u_20(0.5)=${part2.su3SymmetricCharacterAtBeta05.toFixed(6)}`,
  )
  console.log('')

  console.log('--- PART 2B: SINGLE-LINK DOBRUSHIN UNIQUENESS THRESHOLDS (alpha_D < 1) ---')
  for (const row of part2.thresholds) {
    console.log(
      `  ${row.gaugeGroup} | ${row.latticeName.padEnd(4)} | ${row.gaugeFixing.padEnd(8)} | ${row.metricType.padEnd(15)} | ${row.methodName.padEnd(32)} | beta_D=${row.certifiedBetaThreshold.toFixed(4)} | alpha=${row.dobrushinAlphaAtThreshold.toFixed(4)} | ||(I-C)^-1||<=${row.neumannOperatorNormBoundAtThreshold.toFixed(1)} | m_D(0.5 beta_D)>=${row.massGapLowerBoundAtHalfThreshold.toFixed(4)}`,
    )
  }
  console.log('')

  console.log('--- PART 2C: MULTI-LINK BLOCK DOBRUSHIN PROGRESSION ON D_4 VS B_17 ---')
  for (const block of part2.blockComparisons) {
    console.log(
      `  ${block.gaugeGroup} | ${block.metricType.padEnd(15)} | arms=${block.integratedArmsCount} (intLinks=${String(block.internalLinksCount).padStart(2)}) | beta_D=${block.certifiedBetaThreshold.toFixed(4)} | rho=${block.spectralRadiusAtThreshold.toFixed(6)} | m_D>=${block.massGapLowerBoundAtThreshold.toFixed(6)} | ${block.blockLabel}`,
    )
  }
  console.log(
    `  Ungauged single-link D_4 / Z^4 gain = ${part2.d4OverZ4UngaugedSingleLinkGainRatio.toFixed(4)} (+${(100 * (part2.d4OverZ4UngaugedSingleLinkGainRatio - 1)).toFixed(1)}%) | Open crossover windows: SU(2) [${part2.openCrossoverWindowSu2[0]}, ${part2.openCrossoverWindowSu2[1]}], SU(3) [${part2.openCrossoverWindowSu3[0]}, ${part2.openCrossoverWindowSu3[1]}]`,
  )
  console.log('')

  // --- PART 3 ---
  console.log('--- PART 3A: AMENABLE (Z^4, D_4) VS NON-AMENABLE ({3, 4, 3, 4}) SWAP-PENALTY SCALING ---')
  console.log(
    `  Steinberg dominant branching root lambda = ${part3.steinbergDominantBranchingRoot.toFixed(6)}`,
  )
  for (const scaling of [part3.z4Scaling, part3.d4Scaling, part3.honeycomb3434Scaling]) {
    console.log(
      `  ${scaling.latticeName.padEnd(12)} (deg=${scaling.localDegree}, amenable=${scaling.amenable}, bfsVerifiedToR=${scaling.bfsMatchesClosedFormUpToRadius}, floor_V=${scaling.uniformVertexRatioFloor.toFixed(6)}, floor_E=${scaling.uniformEdgeRatioFloor.toFixed(6)}, asym_E=${scaling.asymptoticEdgeBoundaryOverVolume.toFixed(6)}):`,
    )
    for (const row of scaling.rows) {
      if (row.radius === 0 || row.radius === 1 || row.radius === 2 || row.radius === 3 || row.radius === 5 || row.radius === 10 || row.radius === 20 || row.radius === 100) {
        console.log(
          `    R=${String(row.radius).padStart(3)}: |B_R|=${row.vertexVolume.padStart(26)} | |d_V B_R|/|B_R|=${row.vertexBoundaryOverVolume.toFixed(6)} | |d_E B_R|/|B_R|=${row.edgeBoundaryOverVolume.toFixed(6)} | swapPenalty/(J|B_R|)=${row.twoReplicaSwapPenaltyPerSiteAtUnitCoupling.toFixed(4)}`,
        )
      }
    }
  }
  console.log(
    `  Swap-penalty ratio at R = 10: {3,4,3,4} / D_4 = ${part3.honeycombOverD4SwapPenaltyRatioAtRadius10.toFixed(2)}x, {3,4,3,4} / Z^4 = ${part3.honeycombOverZ4SwapPenaltyRatioAtRadius10.toFixed(2)}x`,
  )
  console.log('')

  console.log('--- PART 3B: HYPERBOLIC ISING WIRED-PLUS VS WIRED-MINUS VS FREE BOUNDARY WITNESSES ---')
  for (const witness of part3.hyperbolicIsingWitnesses) {
    console.log(
      `  ${witness.branchingLabel.padEnd(16)} (b=${witness.branchingRate.toFixed(3)}, beta=${witness.inverseTemperature.toFixed(3)}, h=${witness.externalField.toFixed(2)}, R=${witness.depth}): |f+ - f_free|=${witness.freeEnergySplitPlusMinusFree.toFixed(4)} (swapUB=${witness.swapUpperBoundOnFreeEnergySplit.toFixed(4)}) | m_free=${witness.originMagnetizationFreeBoundary.toFixed(4)}, m+=${witness.originMagnetizationWiredPlusBoundary.toFixed(4)}, m-=${witness.originMagnetizationWiredMinusBoundary.toFixed(4)}, Delta_m=${witness.nonzeroFieldMagnetizationJump.toFixed(4)}`,
    )
  }
  console.log(
    `  Nonzero-field coexistence ceiling at beta = 0.10: Bethe(b=23) h_c = ${part3.bethe23CriticalFieldAtBeta010.toFixed(4)}, Steinberg(lambda=18.279) h_c = ${part3.steinbergCriticalFieldAtBeta010.toFixed(4)}`,
  )
  console.log('')

  // ===============================================================================================
  // FAIL-CLOSED VERIFICATION ASSERTIONS
  // ===============================================================================================

  // Part 1 assertions
  assertCondition(
    part1.besselRecurrenceMaximumError < 1e-13,
    `Bessel recurrence error too large: ${part1.besselRecurrenceMaximumError}`,
  )
  assertCondition(
    part1.quadratureNormalizationMaximumError < 1e-14,
    `Gauss-Legendre normalization error too large: ${part1.quadratureNormalizationMaximumError}`,
  )

  const d4Geometry = part1.latticeGeometries.find((entry) => entry.latticeName === 'D_4')!
  const a2Geometry = part1.latticeGeometries.find((entry) => entry.latticeName === 'A_2')!
  const z4Geometry = part1.latticeGeometries.find((entry) => entry.latticeName === 'Z^4')!
  const d3Geometry = part1.latticeGeometries.find((entry) => entry.latticeName === 'D_3')!
  assertCondition(
    d4Geometry.quarticIsotropyMaximumDeviation < 1e-14,
    `D_4 must be an exact spherical 5-design with zero quartic deviation, got ${d4Geometry.quarticIsotropyMaximumDeviation}`,
  )
  assertCondition(
    a2Geometry.quarticIsotropyMaximumDeviation < 1e-14,
    `A_2 must be an exact 2D 5-design with zero quartic deviation, got ${a2Geometry.quarticIsotropyMaximumDeviation}`,
  )
  assertCondition(
    z4Geometry.quarticIsotropyMaximumDeviation > 0.5,
    `Z^4 must have strong O(k^4) quartic anisotropy, got ${z4Geometry.quarticIsotropyMaximumDeviation}`,
  )
  assertCondition(
    d3Geometry.quarticIsotropyMaximumDeviation > 0.1,
    `D_3 (FCC) is only a 3-design and must retain nonzero quartic anisotropy, got ${d3Geometry.quarticIsotropyMaximumDeviation}`,
  )
  assertCondition(
    Math.abs(d4Geometry.maximumInterplanarSpacingAtUnitCovolume - Math.pow(2, -0.25)) < 1e-12,
    `D_4 unit-covolume maximum interplanar spacing must be 2^(-1/4)`,
  )

  for (const summary of part1.shiftVarianceSummaries) {
    assertCondition(
      summary.maximumEigenvalueViolation < 1e-10,
      `Correlation eigenvalue out of [0, 1] for ${summary.latticeName} ${summary.cutName}: ${summary.maximumEigenvalueViolation}`,
    )
    assertCondition(
      summary.maximumTraceError < 1e-10,
      `Correlation trace conservation error for ${summary.latticeName} ${summary.cutName}: ${summary.maximumTraceError}`,
    )
  }

  // Honest check: rational-normal aligned slabs STILL retain macroscopic jumps on BOTH Z^4 and D_4!
  const d4AlignedSlab = part1.shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'D_4' && entry.cutName === 'aligned_minimal_dual_slab',
  )!
  const d4RootSlab = part1.shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'D_4' && entry.cutName === 'aligned_root_hyperplane_slab',
  )!
  const d4IrrationalSlab = part1.shiftVarianceSummaries.find(
    (entry) => entry.latticeName === 'D_4' && entry.cutName === 'irrational_rotated_slab',
  )!
  assertCondition(
    d4AlignedSlab.rangeVonNeumannEntropy > 1.0,
    `D_4 aligned minimal-dual slab must still exhibit macroscopic rational-normal shift jump, got ${d4AlignedSlab.rangeVonNeumannEntropy}`,
  )
  assertCondition(
    d4RootSlab.rangeVonNeumannEntropy > 0.5,
    `D_4 aligned root-hyperplane slab must still exhibit rational-normal shift jump, got ${d4RootSlab.rangeVonNeumannEntropy}`,
  )
  assertCondition(
    d4IrrationalSlab.relativeStandardDeviationVonNeumannEntropy <
      d4AlignedSlab.relativeStandardDeviationVonNeumannEntropy,
    `Irrational rotated slab must reduce shift variance below aligned rational-normal slab on D_4`,
  )

  // Widom directional isotropy scaling assertions
  const z2Widom = part1.widomScalingSummaries.find((entry) => entry.latticeName === 'Z^2')!
  const a2Widom = part1.widomScalingSummaries.find((entry) => entry.latticeName === 'A_2')!
  const z3Widom = part1.widomScalingSummaries.find((entry) => entry.latticeName === 'Z^3')!
  const d3Widom = part1.widomScalingSummaries.find((entry) => entry.latticeName === 'D_3')!
  const z4Widom = part1.widomScalingSummaries.find((entry) => entry.latticeName === 'Z^4')!
  const d4Widom = part1.widomScalingSummaries.find((entry) => entry.latticeName === 'D_4')!

  assertCondition(
    Math.abs(z2Widom.fittedAnisotropyExponent - 2.0) < 0.15,
    `Z^2 Widom anisotropy must scale as O(k_F^2), got slope ${z2Widom.fittedAnisotropyExponent}`,
  )
  assertCondition(
    Math.abs(a2Widom.fittedAnisotropyExponent - 4.0) < 0.25,
    `A_2 Widom anisotropy must scale as O(k_F^4), got slope ${a2Widom.fittedAnisotropyExponent}`,
  )
  assertCondition(
    Math.abs(z3Widom.fittedAnisotropyExponent - 2.0) < 0.15,
    `Z^3 Widom anisotropy must scale as O(k_F^2), got slope ${z3Widom.fittedAnisotropyExponent}`,
  )
  assertCondition(
    Math.abs(d3Widom.fittedAnisotropyExponent - 2.0) < 0.15,
    `D_3 Widom anisotropy must scale as O(k_F^2), got slope ${d3Widom.fittedAnisotropyExponent}`,
  )
  assertCondition(
    Math.abs(z4Widom.fittedAnisotropyExponent - 2.0) < 0.15,
    `Z^4 Widom anisotropy must scale as O(k_F^2), got slope ${z4Widom.fittedAnisotropyExponent}`,
  )
  assertCondition(
    Math.abs(d4Widom.fittedAnisotropyExponent - 4.0) < 0.25,
    `D_4 Widom anisotropy must scale as O(k_F^4) via W(F_4) 5-design, got slope ${d4Widom.fittedAnisotropyExponent}`,
  )
  assertCondition(
    part1.d4OverZ4WidomAnisotropySuppressionAtSmallFermiWavevector > 50,
    `D_4 must suppress Widom anisotropy by > 50x at k_F = 0.4, got ${part1.d4OverZ4WidomAnisotropySuppressionAtSmallFermiWavevector}`,
  )
  for (const scaling of part1.widomScalingSummaries) {
    for (const point of scaling.points) {
      assertCondition(
        point.sphericalBenchmarkRelativeError < 1e-11,
        `Householder spherical Widom benchmark error too large for ${scaling.latticeName}: ${point.sphericalBenchmarkRelativeError}`,
      )
      assertCondition(
        point.symmetryPairMaximumDifference < 1e-11,
        `Weyl symmetry pair mismatch for ${scaling.latticeName}: ${point.symmetryPairMaximumDifference}`,
      )
    }
  }
  for (const crossCheck of part1.tightBindingCrossChecks) {
    assertCondition(
      crossCheck.maximumEigenvalueViolation < 1e-10,
      `Tight-binding torus eigenvalue violation for ${crossCheck.latticeName}: ${crossCheck.maximumEigenvalueViolation}`,
    )
  }

  // Part 2 assertions
  assertCondition(
    part2.combinatoricsD4.plaquettesPerLink === 8 &&
      part2.combinatoricsD4.ungaugedNeighborLinksPerLink === 16 &&
      part2.combinatoricsD4.maximumSharedPlaquettesBetweenDistinctLinks === 1,
    'D_4 must have 8 equilateral triangular plaquettes per link and 16 distinct ungauged neighbor links',
  )
  assertCondition(
    part2.combinatoricsZ4.plaquettesPerLink === 6 &&
      part2.combinatoricsZ4.ungaugedNeighborLinksPerLink === 18 &&
      part2.combinatoricsZ4.maximumSharedPlaquettesBetweenDistinctLinks === 1,
    'Z^4 must have 6 square plaquettes per link and 18 distinct ungauged neighbor links',
  )
  assertCondition(
    Math.abs(part2.combinatoricsD4.axialPerronEigenvalue - (4 + 4 * Math.sqrt(7))) < 1e-12,
    'D_4 1D-axial Perron eigenvalue must equal 4 + 4 sqrt(7)',
  )
  assertCondition(
    part2.su2BesselVarianceMonotonicityVerified &&
      Math.abs(part2.su2BesselMaximumPerpendicularVariance - 0.25) < 1e-12,
    'SU(2) Bessel variance ceiling must equal 1/4',
  )
  assertCondition(
    Math.abs(part2.su2WeylL1MaximumOverBackgrounds - part2.su2HaarExactL1Coefficient) < 1e-4,
    'SU(2) Weyl L^1 supremum must match exact Haar value 4/(3 pi)',
  )
  assertCondition(
    part2.su2DirectFiniteJumpTotalVariationCheckError < 1e-5,
    'SU(2) direct antipodal TV must match 4/(3 pi) beta at small beta',
  )
  assertCondition(
    part2.su3WeylNormalizationError < 1e-12 && part2.su3WeylHaarVarianceError < 1e-12,
    'SU(3) 2D Weyl maximal-torus quadrature must match exact Haar normalization and variance to 1e-12',
  )
  for (const row of part2.thresholds) {
    assertCondition(
      row.dobrushinAlphaAtThreshold < 1.0 && row.massGapLowerBoundAtHalfThreshold > 0,
      `Dobrushin threshold failed strict contraction for ${row.gaugeGroup} ${row.latticeName} ${row.methodName}`,
    )
  }
  const su2TvD4 = part2.thresholds.find(
    (entry) =>
      entry.gaugeGroup === 'SU(2)' &&
      entry.latticeName === 'D_4' &&
      entry.methodName === 'exact_weyl_l1_tv' &&
      entry.gaugeFixing === 'ungauged',
  )!
  const su2TvZ4 = part2.thresholds.find(
    (entry) =>
      entry.gaugeGroup === 'SU(2)' &&
      entry.latticeName === 'Z^4' &&
      entry.methodName === 'exact_weyl_l1_tv' &&
      entry.gaugeFixing === 'ungauged',
  )!
  assertCondition(
    su2TvD4.certifiedBetaThreshold > su2TvZ4.certifiedBetaThreshold * 1.12,
    'Ungauged D_4 must beat Z^4 by 12.5% in SU(2) TV Dobrushin threshold',
  )
  const su2B3W1 = part2.blockComparisons.find(
    (entry) => entry.blockLabel === 'B_3 Haar-integrated 2-link arm block (W_1, 1D-axial)',
  )!
  const su2B5W1 = part2.blockComparisons.find(
    (entry) => entry.blockLabel === 'B_5 Haar-integrated 4-link two-arm block (W_1, 1D-axial)',
  )!
  const su2B9W1 = part2.blockComparisons.find(
    (entry) => entry.blockLabel === 'B_9 Haar-integrated 8-link four-arm block (W_1, 1D-axial)',
  )!
  assertCondition(
    su2B3W1.certifiedBetaThreshold < su2B5W1.certifiedBetaThreshold &&
      su2B5W1.certifiedBetaThreshold < su2B9W1.certifiedBetaThreshold &&
      su2B9W1.certifiedBetaThreshold <= part2.certifiedB17ReferenceSu2Beta,
    'Multi-link integrated-arm thresholds must increase monotonically B_3 < B_5 < B_9 <= B_17',
  )

  // Part 3 assertions
  assertCondition(
    Math.abs(part3.steinbergDominantBranchingRoot - 18.278708257) < 1e-6,
    `Steinberg dominant root mismatch: ${part3.steinbergDominantBranchingRoot}`,
  )
  assertCondition(
    part3.honeycomb3434Scaling.uniformVertexRatioFloor > 17 / 18,
    `{3,4,3,4} vertex boundary/volume floor must exceed 17/18, got ${part3.honeycomb3434Scaling.uniformVertexRatioFloor}`,
  )
  assertCondition(
    part3.honeycomb3434Scaling.uniformEdgeRatioFloor > 21.5,
    `{3,4,3,4} edge boundary/volume floor must exceed 21.5, got ${part3.honeycomb3434Scaling.uniformEdgeRatioFloor}`,
  )
  const z4R100 = part3.z4Scaling.rows.find((row) => row.radius === 100)!
  const d4R100 = part3.d4Scaling.rows.find((row) => row.radius === 100)!
  assertCondition(
    z4R100.vertexBoundaryOverVolume < 0.05 && d4R100.vertexBoundaryOverVolume < 0.05,
    'Euclidean Z^4 and D_4 boundary-to-volume ratios must decay to O(1/R)',
  )
  const disorderedWitness = part3.hyperbolicIsingWitnesses[0]!
  const betheNonzeroFieldWitness = part3.hyperbolicIsingWitnesses[2]!
  const steinbergNonzeroFieldWitness = part3.hyperbolicIsingWitnesses[4]!
  assertCondition(
    Math.abs(disorderedWitness.nonzeroFieldMagnetizationJump) < 1e-3,
    `Disordered phase beta = 0.025 < beta_u must have vanishing boundary magnetization split, got ${disorderedWitness.nonzeroFieldMagnetizationJump}`,
  )
  assertCondition(
    betheNonzeroFieldWitness.freeEnergySplitPlusMinusFree > 1.0 &&
      betheNonzeroFieldWitness.freeEnergySplitPlusMinusFree <=
        betheNonzeroFieldWitness.swapUpperBoundOnFreeEnergySplit &&
      betheNonzeroFieldWitness.nonzeroFieldMagnetizationJump > 1.5,
    'Bethe b = 23 at beta = 0.10, h = +0.10 must witness O(1) free-energy split and > 1.5 nonzero-field magnetization jump',
  )
  assertCondition(
    steinbergNonzeroFieldWitness.freeEnergySplitPlusMinusFree > 1.0 &&
      steinbergNonzeroFieldWitness.nonzeroFieldMagnetizationJump > 1.5,
    'Steinberg lambda = 18.279 at beta = 0.10, h = +0.10 must witness O(1) free-energy split and > 1.5 nonzero-field magnetization jump',
  )
  assertCondition(
    part3.bethe23CriticalFieldAtBeta010 > 0.4 && part3.steinbergCriticalFieldAtBeta010 > 0.2,
    'Nonzero-field coexistence ceiling h_c(beta = 0.10) must be macroscopic on hyperbolic branching trees',
  )
  assertCondition(
    elapsedSeconds < 15,
    `Total runtime exceeded 15 s runtime budget: ${elapsedSeconds.toFixed(2)} s`,
  )

  console.log('ALL ASSERTIONS PASSED (0 failures).')
}

main()
