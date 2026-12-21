// =================================================================================================
// VERIFIER: LOOPY 4D D_4 HOROSPHERE SU(2) MC, FULL GAUGED N = 8/16/32 D_4 Spin(7) SMG FSS,
// AND MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP U(1)_Y PFAFFIAN PHASE AUDIT
// =================================================================================================
//
// Zero external dependencies. Strict TypeScript (--strict --noUncheckedIndexedAccess).
// Strictly deterministic: zero ambient random generator calls, zero wall-clock output on stdout
// so back-to-back runs are 100% bit-identical.
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning --tsconfig tsconfig.json test/verify/loopy-d4-horosphere-gauged-smg-and-overlap-pfaffian-lab.ts
// =================================================================================================

import {
  ISOMETRIC_WARP_FACTOR_W,
} from '../../code/physics/isometric-branching-gauge-and-thermodynamic-d4-smg-lab'
import {
  LANDAU_GAUGE_GRADIENT_TOLERANCE,
  runLoopyD4HorosphereGaugedSmgAndOverlapPfaffianLab,
} from '../../code/physics/loopy-d4-horosphere-gauged-smg-and-overlap-pfaffian-lab'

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

function collectNonFinitePaths(
  value: unknown,
  location: string,
  allowedInfinityKeys: ReadonlySet<string>,
  outPaths: string[],
): void {
  if (typeof value === 'number') {
    const key = location.slice(location.lastIndexOf('.') + 1)
    if (allowedInfinityKeys.has(key) && value === Infinity) return
    if (!Number.isFinite(value)) {
      outPaths.push(`${location}=${String(value)}`)
    }
    return
  }
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      collectNonFinitePaths(value[index], `${location}[${index}]`, allowedInfinityKeys, outPaths)
    }
    return
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      collectNonFinitePaths(entry, `${location}.${key}`, allowedInfinityKeys, outPaths)
    }
  }
}

function formatFixed(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return value > 0 ? 'Inf' : '-Inf'
  return value.toFixed(digits)
}

function formatScientific(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return value > 0 ? 'Inf' : '-Inf'
  return value.toExponential(digits)
}

function main(): void {
  const startWall = performance.now()
  const result = runLoopyD4HorosphereGaugedSmgAndOverlapPfaffianLab()
  const elapsedSeconds = (performance.now() - startWall) / 1000
  // Emit wall timing only to stderr so stdout is 100% bit-identical across back-to-back runs
  console.error(`[timing] wall runtime = ${elapsedSeconds.toFixed(3)} s`)

  const { disclosure, partA, partB, partC } = result

  console.log(
    '========================================================================================================',
  )
  console.log(
    'LOOPY 4D D_4 HOROSPHERE SU(2) MC, FULL GAUGED N=8/16/32 D_4 Spin(7) SMG & MASSLESS OVERLAP PFAFFIAN LAB',
  )
  console.log(
    '========================================================================================================',
  )

  // -----------------------------------------------------------------------------------------------
  // PARAMETER & REGULATOR DISCLOSURE
  // -----------------------------------------------------------------------------------------------
  console.log('\n--- PARAMETER & REGULATOR DISCLOSURE ---')
  console.log(
    `Fitted empirical parameters: k_continuous = ${disclosure.fittedContinuousParameterCount}, k_discrete = ${disclosure.fittedDiscreteChoiceCount} (zero empirical curve fitting)`,
  )
  console.log(`Deterministic PRNG: ${disclosure.deterministicPrngSpecification}`)
  for (const item of disclosure.modelContinuousControlParameters) {
    console.log(`  [continuous control] ${item}`)
  }
  for (const item of disclosure.modelDiscreteControlChoices) {
    console.log(`  [discrete control]   ${item}`)
  }
  for (const item of disclosure.regulatorsAndTolerances) {
    console.log(`  [regulator/tol]      ${item}`)
  }

  // -----------------------------------------------------------------------------------------------
  // PART A OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART A1: LOOPY 4D D_4 (z_h = 24) HOROSPHERE STRIP COMPLEX TOPOLOGY & GAUGE INVARIANCE AUDIT ---',
  )
  console.log(
    `beta_UV = ${formatFixed(partA.betaUv, 2)} | w = phi^-2 = ${formatFixed(ISOMETRIC_WARP_FACTOR_W, 12)} | L_5 = ${partA.slabDepthL5} | beta_horiz,c^BP(D_4) = ${formatFixed(partA.bethePeierlsCriticalBetaD4Z24, 6)} | exact (1-u_5)_Bess = ${formatFixed(partA.exactFreeLeafRadialDisorderIr5, 6)} | overrelax dS = ${formatScientific(partA.overrelaxationActionConservationError, 2)}`,
  )
  for (const topo of partA.topologyAudit) {
    console.log(
      `  ${topo.label.padEnd(47)} | N=${String(topo.siteCount).padStart(3)} | strips=${String(topo.horizontalEdgeCount).padStart(4)} | sEdges=${String(topo.simpleEdgeCount).padStart(4)} | 2cyc=${String(topo.parallelTwoCycleCount).padStart(3)} | dNbr=${String(topo.distinctNeighborCountPerSite).padStart(2)} | rootTri=${String(topo.totalTriangleCount).padStart(4)} | simpTri=${String(topo.simpleVertexTriangleCount).padStart(4)} | gaugeInv=${formatScientific(topo.localGaugeInvarianceError, 2)}`,
    )
  }

  console.log(
    '\n--- PART A2: LOOPY D_4 HOROSPHERE MC SCAN (N = 16, 32, 64, 128; U_4 +/- SE) ---',
  )
  console.log(
    'beta_h   | u_h(128) | |m|(16) | |m|(32) | |m|(64) | |m|(128)| U4(16)+/-SE   | U4(32)+/-SE   | U4(64)+/-SE   | U4(128)+/-SE  | (1-u5)_D4(128)',
  )
  for (let i = 0; i < partA.betaHorizGrid.length; i += 1) {
    const r16 = partA.d4Volume16Rows[i]!
    const r32 = partA.d4Volume32Rows[i]!
    const r64 = partA.d4Volume64Rows[i]!
    const r128 = partA.d4Volume128Rows[i]!
    console.log(
      `${formatFixed(partA.betaHorizGrid[i]!, 6).padStart(8)} | ${formatFixed(r128.horizontalPlaquetteU, 4).padStart(8)} | ${formatFixed(r16.absHolonomyM, 4).padStart(7)} | ${formatFixed(r32.absHolonomyM, 4).padStart(7)} | ${formatFixed(r64.absHolonomyM, 4).padStart(7)} | ${formatFixed(r128.absHolonomyM, 4).padStart(7)} | ${formatFixed(r16.binderCumulantU4, 3).padStart(6)}+/${formatFixed(r16.binderCumulantU4StandardError, 3)} | ${formatFixed(r32.binderCumulantU4, 3).padStart(6)}+/${formatFixed(r32.binderCumulantU4StandardError, 3)} | ${formatFixed(r64.binderCumulantU4, 3).padStart(6)}+/${formatFixed(r64.binderCumulantU4StandardError, 3)} | ${formatFixed(r128.binderCumulantU4, 3).padStart(6)}+/${formatFixed(r128.binderCumulantU4StandardError, 3)} | ${formatFixed(r128.irRadialDisorder1MinusU5, 5)} +/- ${formatFixed(r128.irRadialDisorderStandardError, 5)}`,
    )
  }
  console.log(
    '\n--- PART A3: STRICTLY SIMPLE 2-CYCLE-FREE D_4 (N = 128, 4096 SIMPLE TRI) VS SIMPLE RANDOM BIPARTITE (N = 128, 0 TRI) ---',
  )
  console.log(
    'beta_h   | u_h(D4) | u_h(Rnd)| |m|(D4)+/-SE   | |m|(Rnd)+/-SE  | U4(D4)+/-SE   | U4(Rnd)+/-SE  | hotCold(D4) | hotCold(Rnd)',
  )
  for (let i = 0; i < partA.betaHorizGrid.length; i += 1) {
    const r128 = partA.d4Volume128Rows[i]!
    const rr = partA.randomRegularControl128Rows[i]!
    console.log(
      `${formatFixed(partA.betaHorizGrid[i]!, 6).padStart(8)} | ${formatFixed(r128.horizontalPlaquetteU, 4).padStart(7)} | ${formatFixed(rr.horizontalPlaquetteU, 4).padStart(7)} | ${formatFixed(r128.absHolonomyM, 4).padStart(6)}+/${formatFixed(r128.absHolonomyMStandardError, 4)} | ${formatFixed(rr.absHolonomyM, 4).padStart(6)}+/${formatFixed(rr.absHolonomyMStandardError, 4)} | ${formatFixed(r128.binderCumulantU4, 3).padStart(6)}+/${formatFixed(r128.binderCumulantU4StandardError, 3)} | ${formatFixed(rr.binderCumulantU4, 3).padStart(6)}+/${formatFixed(rr.binderCumulantU4StandardError, 3)} | ${formatFixed(r128.hotVsColdAbsHolonomyDiff, 4).padStart(11)} | ${formatFixed(rr.hotVsColdAbsHolonomyDiff, 4).padStart(12)}`,
    )
  }
  console.log('ALL C(4,2) = 6 Loopy D_4 Binder cumulant crossings (candid, with propagated SE):')
  for (const cross of partA.allBinderCrossings) {
    if (cross.bracketFound && cross.crossingBeta !== null && cross.crossingStandardError !== null && cross.deltaBetaVsBethePeierls !== null) {
      console.log(
        `  U4(${cross.pairLabel.padEnd(7)}): beta_c = ${formatFixed(cross.crossingBeta, 4)} +/- ${formatFixed(cross.crossingStandardError, 4)} | Delta beta_c vs BP = ${cross.deltaBetaVsBethePeierls >= 0 ? '+' : ''}${formatFixed(cross.deltaBetaVsBethePeierls, 4)}`,
      )
    } else {
      console.log(`  U4(${cross.pairLabel.padEnd(7)}): no sign-change crossing inside [0.82, 2.5]`)
    }
  }
  console.log(
    `Simple N=128 D_4 vs simple N=128 bipartite at BP (0.859335): Delta|m| = ${partA.simpleD4VsBipartite128AtBpDiffM >= 0 ? '+' : ''}${formatFixed(partA.simpleD4VsBipartite128AtBpDiffM, 4)} | Delta U4 = ${partA.simpleD4VsBipartite128AtBpDiffU4 >= 0 ? '+' : ''}${formatFixed(partA.simpleD4VsBipartite128AtBpDiffU4, 4)} | max hot-cold near-crit diff = ${formatFixed(partA.maxHotVsColdNearCriticalDiff, 4)}`,
  )
  console.log(
    `Triangle-free z_h=24 simple random bipartite control (N=128) U4=0.35 bracket: [${formatFixed(partA.randomRegularControlCriticalBracket[0], 4)}, ${formatFixed(partA.randomRegularControlCriticalBracket[1], 4)}] | max free-leaf beta_horiz=0 Bessel residual = ${formatFixed(partA.freeLeafZeroHorizBesselResidualMax, 5)}`,
  )
  console.log(
    `Congruent unwarped D_4 N=16 control (beta_cell=${formatFixed(partA.congruentUnwarpedD4Control16.betaCell, 2)}, beta_horiz=${formatFixed(partA.congruentUnwarpedD4Control16.betaHoriz, 2)}): gaugeInv=${formatScientific(partA.congruentUnwarpedD4Control16.localGaugeInvarianceError, 2)} | u_h=${formatFixed(partA.congruentUnwarpedD4Control16.horizontalPlaquetteU, 4)} | |m|=${formatFixed(partA.congruentUnwarpedD4Control16.absHolonomyM, 4)} | 1-u_rad(5)=${formatFixed(partA.congruentUnwarpedD4Control16.irRadialDisorder1MinusU5, 5)} +/- ${formatFixed(partA.congruentUnwarpedD4Control16.irRadialDisorderStandardError, 5)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // PART B OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART B1: ROOT-TRIANGLE-WEIGHTED N = 8, 16, 32 PERIODIC 4D D_4 LOCAL SU(2)_L GAUGE INVARIANCE & GRIBOV AUDIT ---',
  )
  for (const audit of partB.volumeGaugeInvarianceAudits) {
    console.log(
      `  ${audit.label.padEnd(40)} | N=${String(audit.siteCount).padStart(2)} | edges=${String(audit.simpleEdgeCount).padStart(3)} | sTri=${String(audit.triangleCount).padStart(3)} | rTri=${String(audit.totalRootTriangles).padStart(4)} | actErr=${formatScientific(audit.actionError, 2)} | LhErr=${formatScientific(audit.linkOverlapError, 2)} | PtriErr=${formatScientific(audit.plaquetteError, 2)} | chiErr=${formatScientific(audit.chiGaugeError, 2)} | stagErr=${formatScientific(audit.chiStagGaugeError, 2)}`,
    )
  }
  console.log(
    `Exact beta_gauge = 0 analytical single-link dual-method cross-check across all N in {8, 16, 32}: max |MC - exact| = ${formatFixed(partB.maxZeroBetaGaugeAbsResidual, 5)} | max Z = ${formatFixed(partB.maxZeroBetaGaugeZScore, 2)} | max Landau grad residual (all runs) = ${formatScientific(partB.maxLandauGradientResidualAllRuns, 2)}`,
  )
  console.log('Converged overrelaxed Landau random-gauge-orbit Gribov-copy stability audit (5 gauge copies each):')
  for (const orb of partB.landauGribovOrbitAudits) {
    console.log(
      `  ${orb.label.padEnd(40)} | b_g=${formatFixed(orb.betaGauge, 1)} | maxGrad=${formatScientific(orb.maxLandauGradientResidual, 2)} | maxSw=${String(orb.maxLandauSweepsUsed).padStart(3)} | spread(chi_L)=${formatScientific(orb.chiLandauOrbitSpread, 2)} | spread(stag_L)=${formatScientific(orb.chiStagLandauOrbitSpread, 2)} | strictGaugeInvDiff=${formatScientific(orb.strictGaugeInvariantChiMaxDiff, 2)}`,
    )
  }

  console.log(
    '\n--- PART B2: FULL GAUGED FINITE-SIZE SCALING (N = 8 -> 16 -> 32; ROOT-TRIANGLE-WEIGHTED WILSON ACTION) ---',
  )
  console.log(
    'Regime                               | b_g  | P_tri(32) | L_H(32)  | chi_g (8/16/32)      | stag_g (8/16/32)     | chi_L (8/16/32)+/-SE32   | a_L   | stag_L (8/16/32)+/-SE32  | a_sL  | Verdict',
  )
  for (const row of partB.gaugedFssRows) {
    console.log(
      `${row.regimeLabel.padEnd(36)} | ${formatFixed(row.betaGauge, 1).padStart(4)} | ${formatFixed(row.volume32.meanWilsonTrianglePlaquette, 4).padStart(9)} | ${formatFixed(row.volume32.linkHiggsOverlap, 4).padStart(8)} | ${formatFixed(row.volume8.chiGauge, 2).padStart(5)}/${formatFixed(row.volume16.chiGauge, 2).padStart(5)}/${formatFixed(row.volume32.chiGauge, 2).padStart(5)} | ${formatFixed(row.volume8.chiStagGauge, 2).padStart(5)}/${formatFixed(row.volume16.chiStagGauge, 2).padStart(5)}/${formatFixed(row.volume32.chiStagGauge, 2).padStart(5)} | ${formatFixed(row.volume8.chiLandau, 2).padStart(5)}/${formatFixed(row.volume16.chiLandau, 2).padStart(5)}/${formatFixed(row.volume32.chiLandau, 2).padStart(5)}+/${formatFixed(row.volume32.chiLandauStandardError, 2)} | ${formatFixed(row.alphaChiLandau8To32, 2).padStart(5)} | ${formatFixed(row.volume8.chiStagLandau, 2).padStart(5)}/${formatFixed(row.volume16.chiStagLandau, 2).padStart(5)}/${formatFixed(row.volume32.chiStagLandau, 2).padStart(5)}+/${formatFixed(row.volume32.chiStagLandauStandardError, 2)} | ${formatFixed(row.alphaChiStagLandau8To32, 2).padStart(5)} | ${row.gaugedPhaseVerdict}`,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // PART C OUTPUT
  // -----------------------------------------------------------------------------------------------
  console.log(
    '\n--- PART C1: MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP OPERATOR & LUSCHER MEASURE AUDIT ---',
  )
  console.log(
    `Lattice: ${partC.latticeShape} | m_ov = ${formatFixed(partC.supercriticalMassMov, 2)} | r = ${formatFixed(partC.wilsonParameterR, 2)} | samples/slice = ${partC.samplesPerEnsemble}`,
  )
  console.log(
    `Exact identities (Frobenius norm): GW = ${formatScientific(partC.maxGwIdentityFrobeniusError, 2)} | gamma_hat_5^2-I = ${formatScientific(partC.maxGammaHat5SquaredFrobeniusError, 2)} | D_ov P_hat_L - P_R D_ov = ${formatScientific(partC.maxModifiedChiralSymmetryFrobeniusError, 2)} | V(U)^dag V(U)-I = ${formatScientific(partC.maxVFrameOrthonormalityError, 2)}`,
  )
  console.log(
    `Reference frame V_0: orthoErr = ${formatScientific(partC.v0OrthonormalityError, 2)} | projErr = ${formatScientific(partC.v0ProjectorError, 2)} | KramersErr = ${formatScientific(partC.v0KramersSymmetryError, 2)}`,
  )
  console.log(
    `Dual Pfaffian vs LU/QR: max |2 ln|Pf| - ln|det_LU|| = ${formatScientific(partC.maximumPfaffianSquaredVsLuLogError, 2)} | max phaseErr(Pf^2, LU) = ${formatScientific(partC.maximumPfaffianSquaredVsLuPhaseError, 2)} | Parlett-Reid recon = ${formatScientific(partC.maximumParlettReidReconstructionResidual, 2)} | QR spot err = ${formatScientific(partC.qrDeterminantSpotCheckError, 2)}`,
  )
  console.log(
    `Symmetry checks: doublet(I)-2*singlet = ${formatScientific(partC.doubletVsTwiceSingletAtIdentityError, 2)} | odd(-Y)+(+Y) = ${formatScientific(partC.chargeConjugationOddPhaseError, 2)} | SU(2) doublet Y=0 chiral Kramers max|sin arg| = ${formatScientific(partC.luscherGaugeAudit.su2DoubletZeroHyperchargeKramersMaxSinArg, 2)}`,
  )
  const maj = partC.gaugeCovariantMajoranaAudit
  console.log(
    `Gauge-covariant 2n=32 SU(2)_L doublet (Y=0) Majorana K_C(U): antisym=${formatScientific(maj.su2DoubletZeroHyperchargeAntisymmetryError, 2)} | gaugeInv(ln|Pf|)=${formatScientific(maj.su2DoubletZeroHyperchargeGaugeLogModError, 2)} | gaugeInv(arg)=${formatScientific(maj.su2DoubletZeroHyperchargeGaugePhaseError, 2)} | QR=${formatScientific(maj.su2DoubletZeroHyperchargeQrSpotError, 2)} | max|sin arg|=${formatScientific(maj.su2DoubletZeroHyperchargeKramersMaxSinArg, 2)} | <cos>=${formatFixed(maj.su2DoubletZeroHyperchargeMeanCosTheta, 12)} | Var=${formatScientific(maj.su2DoubletZeroHyperchargePhaseVariance, 2)}`,
  )
  console.log(
    `Gauge-covariant 2n=32 vector-like U_+ (+) U_+^* K_VL(U):   antisym=${formatScientific(maj.vectorLikePairAntisymmetryError, 2)} | gaugeInv(ln|Pf|)=${formatScientific(maj.vectorLikePairGaugeLogModError, 2)} | gaugeInv(arg)=${formatScientific(maj.vectorLikePairGaugePhaseError, 2)} | QR=${formatScientific(maj.vectorLikePairQrSpotError, 2)} | max|sin arg|=${formatScientific(maj.vectorLikePairKramersMaxSinArg, 2)} | <cos>=${formatFixed(maj.vectorLikePairMeanCosTheta, 12)} | Var=${formatScientific(maj.vectorLikePairPhaseVariance, 2)}`,
  )
  console.log(
    `Luscher gauge-transformation cocycle: |ln|det(U^g)| - ln|det(U)|| = ${formatScientific(partC.luscherGaugeAudit.modulusGaugeInvarianceError, 2)} | |arg det(U^g) - arg det(U) - Phi_basis| = ${formatScientific(partC.luscherGaugeAudit.basisGaugePhaseCocycleError, 2)}`,
  )
  console.log(
    `Flat pure-gauge I^g (sum alpha = ${formatFixed(partC.luscherGaugeAudit.flatPureGaugeAlphaSum, 2)} != 0, scale=0.05, q=6): arg det(g_R) = ${formatFixed(partC.luscherGaugeAudit.flatPureGaugeSingleDetGrPhase, 4)} rad | arg det(Omega) = ${formatFixed(partC.luscherGaugeAudit.flatPureGaugeSingleDetOmegaPhase, 4)} rad | SM16 = ${formatScientific(partC.luscherGaugeAudit.flatPureGaugeSm16Phase, 2)} | CubicAnom = ${formatScientific(partC.luscherGaugeAudit.flatPureGaugeCubicAnomPhase, 2)} | LinAnom = ${formatScientific(partC.luscherGaugeAudit.flatPureGaugeLinearAnomPhase, 2)}`,
  )
  console.log(
    `Curved U -> U^g gauge-variation anomaly scaling on [2,2,1,1] (s=0.03 -> 0.08): SM16 = ${formatScientific(partC.luscherGaugeAudit.curvedGaugeVarSmallScaleSm16Phase, 2)} (exp ${formatFixed(partC.luscherGaugeAudit.curvedGaugeVarSm16ScalingExponent, 2)}) | CubicAnom = ${formatScientific(partC.luscherGaugeAudit.curvedGaugeVarSmallScaleCubicAnomPhase, 2)} (exp ${formatFixed(partC.luscherGaugeAudit.curvedGaugeVarCubicAnomScalingExponent, 2)}) | LinAnom = ${formatScientific(partC.luscherGaugeAudit.curvedGaugeVarSmallScaleLinearAnomPhase, 2)} (exp ${formatFixed(partC.luscherGaugeAudit.curvedGaugeVarLinearAnomScalingExponent, 2)})`,
  )

  for (const [title, rows] of [
    ['PART C2: MASSLESS OVERLAP PURE U(1)_Y ENSEMBLE (U_SU(2) = I_2)', partC.pureU1Rows],
    [
      'PART C3: MASSLESS OVERLAP REALISTIC SU(2)_L x U(1)_Y ENSEMBLE (SU(2)_L width = 0.25)',
      partC.realisticSu2U1Rows,
    ],
  ] as const) {
    console.log(`\n--- ${title} ---`)
    console.log(
      'Coupling          | rej | min|H_W| | minG   | SM16 <cos> | SM16 RMS   | CubicAnom RMS | LinAnom RMS | VecLike <cos> | VecLike RMS',
    )
    for (const row of rows) {
      console.log(
        `${row.couplingLabel.padEnd(17)} | ${String(row.rejectedTopologicalOrNodalDraws).padStart(3)} | ${formatFixed(row.minAbsHwEigenvalueSeen, 4).padStart(8)} | ${formatFixed(row.minFrameOverlapEigenvalueSeen, 4).padStart(6)} | ${formatFixed(row.sm16MeanCosTheta, 6).padStart(10)} | ${formatScientific(row.sm16RmsPhase, 2).padStart(10)} | ${formatScientific(row.anomalousCubicOnlyRmsPhase, 2).padStart(13)} | ${formatScientific(row.anomalousLinearCubicRmsPhase, 2).padStart(11)} | ${formatFixed(row.vectorLikePairMeanCosTheta, 6).padStart(13)} | ${formatScientific(row.vectorLikePairRmsPhase, 2).padStart(11)}`,
      )
    }
  }
  console.log(
    `Massless overlap [2,2,1,1] small-g_1 (0.03 -> 0.08) RMS scaling: pure U(1) SM 16_L = ${formatFixed(partC.pureU1Sm16ScalingExponentSmallG1, 2)} | cubic-only = ${formatFixed(partC.pureU1CubicAnomalousScalingExponentSmallG1, 2)} | linear+cubic = ${formatFixed(partC.pureU1LinearAnomalousScalingExponentSmallG1, 2)} | realistic SU(2)xU(1) SM 16_L = ${formatFixed(partC.realisticSu2U1Sm16ScalingExponentSmallG1, 2)}`,
  )
  const sp = partC.full4D3311SpotCheck
  console.log(
    `\n--- PART C4: 4D [3,3,1,1] (36x36 SINGLETS, k_0,k_1 != -k, F_{02}F_{13} != 0) OVERLAP ANOMALY SPOT CHECK ---`,
  )
  console.log(
    `Lattice: ${sp.latticeShape} | GW err = ${formatScientific(sp.gwIdentityFrobeniusError, 2)}`,
  )
  console.log(
    `Smooth g_1 = 0.03 -> 0.08 RMS: SM16 ${formatScientific(sp.smoothG03Sm16Rms, 2)} -> ${formatScientific(sp.smoothG08Sm16Rms, 2)} (exp ${formatFixed(sp.sm16ScalingExponent, 2)}) | CubicAnom ${formatScientific(sp.smoothG03CubicAnomRms, 2)} -> ${formatScientific(sp.smoothG08CubicAnomRms, 2)} (exp ${formatFixed(sp.cubicAnomScalingExponent, 2)}) | LinAnom ${formatScientific(sp.smoothG03LinearAnomRms, 2)} -> ${formatScientific(sp.smoothG08LinearAnomRms, 2)} (exp ${formatFixed(sp.linearAnomScalingExponent, 2)})`,
  )
  console.log(
    `Curved U -> U^g gauge variation on [3,3,1,1] (s = 0.03 -> 0.08): SM16 ${formatScientific(sp.curvedGaugeVarG03Sm16, 2)} (exp ${formatFixed(sp.curvedGaugeVarSm16Exponent, 2)}) | CubicAnom ${formatScientific(sp.curvedGaugeVarG03CubicAnom, 2)} (exp ${formatFixed(sp.curvedGaugeVarCubicAnomExponent, 2)}) | LinAnom ${formatScientific(sp.curvedGaugeVarG03LinearAnom, 2)} (exp ${formatFixed(sp.curvedGaugeVarLinearAnomExponent, 2)})`,
  )
  console.log(
    `Rough Haar U(1) on [3,3,1,1] (${sp.roughHaarSamples} valid Q_top=0 samples, ${sp.roughHaarRejectedTopologicalOrNodal} rejected Q_top!=0/nodal): SM16 <cos theta> = ${formatFixed(sp.roughHaarSm16MeanCosTheta, 6)} | SM16 RMS = ${formatScientific(sp.roughHaarSm16Rms, 2)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // SUBSTANTIVE FAIL-CLOSED ASSERTIONS
  // -----------------------------------------------------------------------------------------------

  const nonFinitePaths: string[] = []
  collectNonFinitePaths(result, 'result', new Set(['betaGauge']), nonFinitePaths)
  assertCondition(
    nonFinitePaths.length === 0,
    `All reported lab outputs finite (found ${nonFinitePaths.length}: ${nonFinitePaths.slice(0, 5).join(', ')})`,
  )
  assertCondition(
    elapsedSeconds < 120.0,
    'Total wall runtime stays inside 120.0 s budget',
  )
  assertCondition(
    disclosure.fittedContinuousParameterCount === 0 && disclosure.fittedDiscreteChoiceCount === 0,
    'Zero empirically fitted continuous or discrete parameters',
  )

  // Part A assertions
  const topo128 = partA.topologyAudit.find((t) => t.kind === 'LOOPY_D4' && t.siteCount === 128)!
  const topoRnd128 = partA.topologyAudit.find(
    (t) => t.kind === 'RANDOM_REGULAR_BIPARTITE_CONTROL' && t.siteCount === 128,
  )!
  assertCondition(
    partA.topologyAudit.length === 6 &&
      partA.topologyAudit.every((t) => t.coordination === 24 && t.localGaugeInvarianceError < 1e-13) &&
      partA.overrelaxationActionConservationError < 1e-13,
    'Part A all 6 horosphere complexes have exact z_h = 24, local SU(2) gauge invariance < 1e-13, and microcanonical overrelaxation action conservation < 1e-13',
  )
  assertCondition(
    topo128.distinctNeighborCountPerSite === 24 &&
      topo128.parallelTwoCycleCount === 0 &&
      topo128.simpleEdgeCount === 1536 &&
      topo128.totalTriangleCount === 4096 &&
      topo128.simpleVertexTriangleCount === 4096 &&
      topoRnd128.distinctNeighborCountPerSite === 24 &&
      topoRnd128.parallelTwoCycleCount === 0 &&
      topoRnd128.simpleEdgeCount === 1536 &&
      topoRnd128.totalTriangleCount === 0 &&
      topoRnd128.simpleVertexTriangleCount === 0,
    'Part A strictly simple 2-cycle-free N=128 [4,4,4,4] D_4 (4,096 simple triangles = 32/site, 0 2-cycles) vs N=128 simple random bipartite (0 triangles, 0 2-cycles) verified',
  )
  assertCondition(
    partA.freeLeafZeroHorizBesselResidualMax < 0.025,
    `Part A beta_horiz = 0 free-leaf control matches exact analytical Bessel limit (max residual ${partA.freeLeafZeroHorizBesselResidualMax.toFixed(5)} < 0.025)`,
  )
  const d4_128_low = partA.d4Volume128Rows.find((r) => r.betaHoriz === 0.82)!
  const d4_128_high = partA.d4Volume128Rows.find((r) => r.betaHoriz === 2.5)!
  assertCondition(
    d4_128_low.binderCumulantU4 < 0.25 &&
      d4_128_high.binderCumulantU4 > 0.65 &&
      d4_128_high.absHolonomyM > 0.90 &&
      partA.maxHotVsColdNearCriticalDiff < 0.035,
    `Part A simple N=128 D_4 horosphere exhibits sharp Z_2 ordering transition with converged hot/cold thermalization (max hot-cold near-crit diff = ${partA.maxHotVsColdNearCriticalDiff.toFixed(4)} < 0.035)`,
  )
  const cross16v32 = partA.allBinderCrossings.find((c) => c.pairLabel === '16v32')!
  const cross16v64 = partA.allBinderCrossings.find((c) => c.pairLabel === '16v64')!
  assertCondition(
    partA.allBinderCrossings.length === 6 &&
      cross16v32.bracketFound &&
      cross16v32.crossingBeta !== null &&
      cross16v32.crossingBeta > partA.bethePeierlsCriticalBetaD4Z24 &&
      cross16v64.bracketFound &&
      cross16v64.crossingBeta !== null &&
      cross16v64.crossingBeta > partA.bethePeierlsCriticalBetaD4Z24 &&
      partA.randomRegularControlCriticalBracket[0] >= 0.80 &&
      partA.randomRegularControlCriticalBracket[1] <= 0.96,
    'Part A reports all C(4,2)=6 Binder crossings candidly with SEs, confirms upward shift on period-2 quotients (16v32, 16v64 > BP) while isolating 2-cycle-free N=128 D_4 vs N=128 simple bipartite around BP',
  )
  assertCondition(
    partA.d4Volume128Rows[partA.d4Volume128Rows.length - 1]!.irRadialDisorder1MinusU5 > 0.94 &&
      partA.congruentUnwarpedD4Control16.irRadialDisorder1MinusU5 < 0.2 &&
      partA.congruentUnwarpedD4Control16.localGaugeInvarianceError < 1e-13,
    'Part A warped radial plaquettes remain > 0.94 disordered even on ordered simple N=128 D_4 horospheres while congruent unwarped cells achieve < 0.20 disorder',
  )

  // Part B assertions
  assertCondition(
    partB.volumeGaugeInvarianceAudits.length === 3 &&
      partB.volumeGaugeInvarianceAudits.every(
        (a) =>
          a.totalRootTriangles === 32 * a.siteCount &&
          a.actionError < 1e-13 &&
          a.linkOverlapError < 1e-13 &&
          a.plaquetteError < 1e-13 &&
          a.chiGaugeError < 1e-13 &&
          a.chiStagGaugeError < 1e-13,
      ),
    'Part B exact root-triangle census (32 N) and local SU(2)_L gauge invariance < 1e-13 verified for all 5 gauge-invariant observables on N = 8, 16, 32',
  )
  assertCondition(
    partB.maxLandauGradientResidualAllRuns < LANDAU_GAUGE_GRADIENT_TOLERANCE &&
      partB.landauGribovOrbitAudits.length === 6 &&
      partB.landauGribovOrbitAudits.every(
        (o) =>
          o.maxLandauGradientResidual < LANDAU_GAUGE_GRADIENT_TOLERANCE &&
          o.strictGaugeInvariantChiMaxDiff < 1e-13,
      ),
    `Part B converged overrelaxed Landau gauge fixing (< ${LANDAU_GAUGE_GRADIENT_TOLERANCE}) verified across all runs (max residual ${partB.maxLandauGradientResidualAllRuns.toExponential(2)}) and 6 Gribov-orbit audits`,
  )
  assertCondition(
    partB.maxZeroBetaGaugeAbsResidual < 0.03 && partB.maxZeroBetaGaugeZScore < 4.5,
    `Part B exact beta_gauge = 0 analytical single-link dual-method cross-check passed across all volumes (max residual ${partB.maxZeroBetaGaugeAbsResidual.toFixed(5)}, max Z ${partB.maxZeroBetaGaugeZScore.toFixed(2)})`,
  )
  const higgsWeak = partB.gaugedFssRows.find(
    (r) => r.betaRotor === 0.5 && r.fourFermionCoupling === 0.0 && r.betaGauge === 6.0,
  )!
  const smgWeak = partB.gaugedFssRows.find(
    (r) => r.betaRotor === 0.0 && r.fourFermionCoupling === 1.0 && r.betaGauge === 6.0,
  )!
  const smgFrustWeak = partB.gaugedFssRows.find(
    (r) => r.betaRotor === -0.5 && r.fourFermionCoupling === 1.0 && r.betaGauge === 6.0,
  )!
  const afWeak = partB.gaugedFssRows.find(
    (r) => r.betaRotor === -4.0 && r.fourFermionCoupling === 2.0 && r.betaGauge === 6.0,
  )!
  const smitSwiftWeak = partB.gaugedFssRows.find(
    (r) => r.betaRotor === 0.0 && r.fourFermionCoupling === 0.0 && r.betaGauge === 6.0,
  )!
  const allSmgRows = partB.gaugedFssRows.filter(
    (r) => r.fourFermionCoupling >= 1.0 && r.betaRotor >= -1.0,
  )
  assertCondition(
    higgsWeak.gaugedPhaseVerdict === 'GAUGED_ORDERED_HIGGS_GROWING' &&
      higgsWeak.alphaChiLandau8To32 > 0.35 &&
      smitSwiftWeak.volume32.linkHiggsOverlap > 0.035 &&
      smitSwiftWeak.volume32.linkHiggsOverlap > 4 * Math.abs(smgWeak.volume32.linkHiggsOverlap),
    'Part B gauged FSS cleanly separates ordered Higgs FM growth and Smit-Swift Higgs-link alignment from paramagnetic SMG at dynamical beta_gauge = 6.0',
  )
  assertCondition(
    allSmgRows.length === 18 &&
      allSmgRows.every((r) => r.gaugedPhaseVerdict === 'GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED') &&
      Math.abs(smgWeak.alphaChiLandau8To32) < 0.15 &&
      Math.abs(smgFrustWeak.alphaChiStagLandau8To32) < 0.15,
    'Part B all 18 dynamical SU(2)_L gauged SMG rows across beta_gauge in {0, 0.5, 1.5, 3, 6, Inf} stay O(1) paramagnetic bounded across N = 8 -> 16 -> 32',
  )
  assertCondition(
    afWeak.gaugedPhaseVerdict === 'GAUGED_AF_NEEL_GROWING' &&
      afWeak.alphaChiStagLandau8To32 > 0.35 &&
      afWeak.volume32.chiStagLandau > 2.8,
    'Part B dynamical SU(2)_L gauged AF Neel control (-4.0, 2.0) grows strongly in chi_stag,Landau across N = 8 -> 16 -> 32 at weak dynamical gauge coupling',
  )

  // Part C assertions
  assertCondition(
    partC.maxGwIdentityFrobeniusError < 1e-13 &&
      partC.maxGammaHat5SquaredFrobeniusError < 1e-13 &&
      partC.maxModifiedChiralSymmetryFrobeniusError < 1e-13 &&
      partC.maxVFrameOrthonormalityError < 1e-13 &&
      partC.v0OrthonormalityError < 1e-13 &&
      partC.v0ProjectorError < 1e-13 &&
      partC.v0KramersSymmetryError < 1e-13,
    'Part C exact Ginsparg-Wilson identity, gamma_hat_5^2 = I, D_ov P_hat_L = P_R D_ov, and orthonormal Kramers frame V(U) all verified to < 1e-13',
  )
  assertCondition(
    partC.maximumPfaffianSquaredVsLuLogError < 1e-12 &&
      partC.maximumPfaffianSquaredVsLuPhaseError < 1e-12 &&
      partC.maximumParlettReidReconstructionResidual < 1e-12 &&
      partC.qrDeterminantSpotCheckError < 1e-12,
    'Part C every overlap Parlett-Reid Pfaffian matches complex LU & QR determinants (|Pf|^2 = |det|) and LTL^T reconstruction to < 1e-12',
  )
  assertCondition(
    partC.doubletVsTwiceSingletAtIdentityError < 1e-13 &&
      partC.chargeConjugationOddPhaseError < 1e-13 &&
      partC.luscherGaugeAudit.su2DoubletZeroHyperchargeKramersMaxSinArg < 1e-13 &&
      partC.luscherGaugeAudit.modulusGaugeInvarianceError < 1e-13 &&
      partC.luscherGaugeAudit.basisGaugePhaseCocycleError < 1e-13,
    'Part C exact overlap charge-conjugation oddness, SU(2) doublet Y=0 Kramers reality, modulus gauge invariance, and Luscher basis-gauge phase cocycle law all verified to < 1e-13',
  )
  assertCondition(
    maj.su2DoubletZeroHyperchargeAntisymmetryError < 1e-13 &&
      maj.su2DoubletZeroHyperchargeGaugeLogModError < 1e-13 &&
      maj.su2DoubletZeroHyperchargeGaugePhaseError < 1e-13 &&
      maj.su2DoubletZeroHyperchargeQrSpotError < 1e-12 &&
      maj.su2DoubletZeroHyperchargeKramersMaxSinArg < 1e-13 &&
      Math.abs(maj.su2DoubletZeroHyperchargeMeanCosTheta - 1) < 1e-13 &&
      maj.su2DoubletZeroHyperchargePhaseVariance < 1e-26 &&
      maj.vectorLikePairAntisymmetryError < 1e-13 &&
      maj.vectorLikePairGaugeLogModError < 1e-13 &&
      maj.vectorLikePairGaugePhaseError < 1e-13 &&
      maj.vectorLikePairQrSpotError < 1e-12 &&
      maj.vectorLikePairKramersMaxSinArg < 1e-13 &&
      Math.abs(maj.vectorLikePairMeanCosTheta - 1) < 1e-13 &&
      maj.vectorLikePairPhaseVariance < 1e-26,
    'Part C genuinely locally gauge-invariant 2n=32 overlap Majorana skew matrices K_C(U) (Y=0 SU(2)_L doublet) and K_VL(U_+, U_-) (vector-like pair) satisfy antisymmetry, local gauge invariance, Parlett-Reid vs LU/QR, and exact Kramers reality to < 1e-13',
  )
  assertCondition(
    Math.abs(partC.luscherGaugeAudit.flatPureGaugeAlphaSum) > 0.5 &&
      Math.abs(partC.luscherGaugeAudit.flatPureGaugeSingleDetGrPhase) > 0.5 &&
      Math.abs(
        partC.luscherGaugeAudit.flatPureGaugeSingleDetGrPhase +
          partC.luscherGaugeAudit.flatPureGaugeSingleDetOmegaPhase,
      ) < 1e-13 &&
      partC.luscherGaugeAudit.flatPureGaugeSm16Phase < 1e-13 &&
      partC.luscherGaugeAudit.flatPureGaugeCubicAnomPhase < 1e-13 &&
      partC.luscherGaugeAudit.flatPureGaugeLinearAnomPhase < 1e-13 &&
      partC.pureU1Sm16ScalingExponentSmallG1 > 4.2 &&
      partC.realisticSu2U1Sm16ScalingExponentSmallG1 > 2.5 &&
      partC.realisticSu2U1Sm16ScalingExponentSmallG1 < 3.4,
    'Part C nonzero-sum flat pure-gauge control verifies nontrivial det(g_R) != 1 canceling det(Omega) to < 1e-13 (zero O(alpha) tadpoles), pure U(1) >= O(g_1^4.2), and realistic SU(2)xU(1) O(g_1^3) scaling',
  )
  assertCondition(
    sp.gwIdentityFrobeniusError < 1e-13 &&
      sp.sm16ScalingExponent > 4.4 &&
      sp.cubicAnomScalingExponent < 3.6 &&
      sp.linearAnomScalingExponent < 3.6 &&
      sp.curvedGaugeVarSm16Exponent > 4.4 &&
      sp.curvedGaugeVarCubicAnomExponent < 3.6 &&
      sp.curvedGaugeVarLinearAnomExponent < 3.6,
    'Part C 4D [3,3,1,1] overlap spot check (k_0,k_1 != -k, F_{02}F_{13} != 0) cleanly separates anomaly-free SM 16_L (~O(g_1^5)) from cubic-anomalous multiplets (~O(g_1^3)) in both phase RMS and curved U -> U^g Luscher anomaly gauge variation',
  )
  assertCondition(
    partC.pureU1Rows.every((r) => r.vectorLikePairRmsPhase < 1e-12) &&
      partC.realisticSu2U1Rows.every((r) => r.vectorLikePairRmsPhase < 1e-12) &&
      partC.pureU1Rows[partC.pureU1Rows.length - 1]!.sm16RmsPhase > 0.03 &&
      sp.roughHaarSm16Rms > partC.pureU1Rows[partC.pureU1Rows.length - 1]!.sm16RmsPhase,
    'Part C vector-like U(1)_Y control stays identically real (< 1e-12) across all couplings while chiral SM 16_L rough Haar U(1) dispersion grows with volume V = 4 -> 9',
  )

  console.log(
    '\n========================================================================================================',
  )
  console.log(
    `VERIFICATION SUMMARY: ${passedAssertionCount} PASSED, ${failedAssertionCount} FAILED`,
  )
  console.log(
    '========================================================================================================',
  )

  if (failedAssertionCount > 0) {
    process.exitCode = 1
  }
}

main()
