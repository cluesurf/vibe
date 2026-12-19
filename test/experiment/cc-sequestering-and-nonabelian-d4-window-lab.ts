// =================================================================================================
// EXECUTABLE QUANTITATIVE LABORATORY RUNNER: CC SEQUESTERING & NON-ABELIAN D_4 WINDOW AUDIT
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/cc-sequestering-and-nonabelian-d4-window-lab.ts
// =================================================================================================

import {
  COSMOLOGY_AND_GAUGE_ANCHORS,
  runCompleteCcAndNonAbelianD4Lab,
} from '../../code/physics/cc-sequestering-and-nonabelian-d4-window-lab.ts'

function assertExact(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`FAIL: ${message}`)
  }
}

function padRight(text: string, width: number): string {
  return text.length >= width ? text : text + ' '.repeat(width - text.length)
}

function padLeft(text: string, width: number): string {
  return text.length >= width ? text : ' '.repeat(width - text.length) + text
}

function fmtNum(val: number | null, digits = 4): string {
  if (val === null) return 'n/a'
  if (!Number.isFinite(val)) return 'Inf'
  return val.toFixed(digits)
}

function main(): void {
  const startedMs = performance.now()
  const { part1, part2 } = runCompleteCcAndNonAbelianD4Lab()

  // ===============================================================================================
  // PART 1 FAIL-CLOSED INVARIANT ASSERTIONS
  // ===============================================================================================

  assertExact(
    Math.abs(part1.shiftFor632xFactorExact - Math.log((8 * Math.PI) ** 2) / (2 * Math.PI)) < 1e-14 &&
      Math.abs(part1.shiftFor632xFactorExact - 1.026285) < 1e-4,
    `632x prefactor shift mismatch: ${part1.shiftFor632xFactorExact}`,
  )
  assertExact(
    Math.abs(part1.alphaSensitivityPerUnitFactor - Math.exp(2 * Math.PI)) < 1e-10,
    `e^{2pi} sensitivity check failed: ${part1.alphaSensitivityPerUnitFactor}`,
  )
  assertExact(
    part1.lambdaCdmRecoveryMaxError < 1e-4,
    `LambdaCDM recovery as f -> infinity failed: err=${part1.lambdaCdmRecoveryMaxError}`,
  )
  const reachableTrajectories = part1.calibratedTrajectories.filter((r) => r.canReachObservedOmegaLambda)
  const unreachableTrajectories = part1.calibratedTrajectories.filter((r) => !r.canReachObservedOmegaLambda)
  assertExact(
    reachableTrajectories.length >= 9 &&
      unreachableTrajectories.length >= 4 &&
      reachableTrajectories.every(
        (r) =>
          Math.abs(r.omegaPhiToday - COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday) < 2e-3 &&
          r.passesPlanckCmbBound &&
          r.omegaPhiAtCmbZ1100 < 1e-6 &&
          r.maxEnergyConservationResidual < 1e-3,
      ) &&
      unreachableTrajectories.every(
        (r) =>
          r.omegaPhiToday < COSMOLOGY_AND_GAUGE_ANCHORS.omegaLambdaToday &&
          r.passesPlanckCmbBound &&
          r.maxEnergyConservationResidual < 2e-2,
      ),
    'Calibrated BPST quintessence trajectories failed Omega_Lambda(0), CMB bound, or energy conservation',
  )
  assertExact(
    part1.wgcAudit.genericAngleFailsDarkEnergy &&
      part1.wgcAudit.requiredHilltopTuningLog10 < -50 &&
      part1.wgcAudit.sharpenedWgcCaveatApplies,
    `WGC audit failed expected sub-Planckian behavior: w=${part1.wgcAudit.genericAngleWToday}, log10_delta=${part1.wgcAudit.requiredHilltopTuningLog10}`,
  )

  // Verify Global Sequestering <V(phi)> -> 0 theorem:
  // At f = 0.5 and 1.0 M_Pl,red, by T = 100 t_0, the sequestered offset drops well below 5% of V(t_0),
  // while UV/EW/QCD constant shifts cancel identically (0.0 residual).
  const f05At100 = part1.globalSequesteringFutureRows.find(
    (r) => Math.abs(r.fOverMPlRed - 0.5) < 1e-6 && r.futureCutoffTOverT0 === 100,
  )!
  const f10At100 = part1.globalSequesteringFutureRows.find(
    (r) => Math.abs(r.fOverMPlRed - 1.0) < 1e-6 && r.futureCutoffTOverT0 === 100,
  )!
  assertExact(
    f05At100.totalSequesteredOffsetOverV0 < 0.01 &&
      f05At100.survivingPositiveFractionToday > 0.99 &&
      f10At100.totalSequesteredOffsetOverV0 < 0.05 &&
      f10At100.survivingPositiveFractionToday > 0.95 &&
      part1.globalSequesteringFutureRows.every((r) => r.uvEwQcdShiftCancellationResidual === 0),
    `Global sequestering <V(phi)> -> 0 check failed: f05=${f05At100.totalSequesteredOffsetOverV0}, f10=${f10At100.totalSequesteredOffsetOverV0}`,
  )

  // Verify Local Two-4-Form Sequestering (Mechanism 1B)
  assertExact(
    part1.localTwoFourFormRows.every(
      (r) =>
        r.strictlyPositiveAcceleration &&
        r.exactEquationOfStateW === -1.0 &&
        r.radiativeShiftCancellationResidual === 0 &&
        Math.abs(r.resultingRhoLambdaEffGeV4 - COSMOLOGY_AND_GAUGE_ANCHORS.observedDarkEnergyDensityGeV4) <
          1e-55,
    ),
    'Local two-4-form Kaloper-Padilla sequestering check failed',
  )

  // Verify Unimodular Frozen-Horizon (Mechanism 1C)
  assertExact(
    part1.unimodularFrozenHorizon.edsAnalyticVolumeError < 1e-9 &&
      part1.unimodularFrozenHorizon.exactEquationOfStateW === -1.0 &&
      part1.unimodularFrozenHorizon.rawOmegaLambdaAtCmbZ1100 < 1e-8 &&
      part1.unimodularFrozenHorizon.safetyFactorBelowPlanckCmbBound > 1e6,
    `Unimodular frozen-horizon check failed: edsErr=${part1.unimodularFrozenHorizon.edsAnalyticVolumeError}, cmb=${part1.unimodularFrozenHorizon.rawOmegaLambdaAtCmbZ1100}`,
  )

  // ===============================================================================================
  // PART 2 FAIL-CLOSED INVARIANT ASSERTIONS
  // ===============================================================================================

  assertExact(
    Math.abs(part2.g5SqDeltaD5MinimalPs - 1.39224) < 1e-4 &&
      Math.abs(part2.g5SqDeltaD16MinimalPs - 4.45517) < 1e-4,
    `Physical g_5^2 anchor mismatch: d5=${part2.g5SqDeltaD5MinimalPs}, d16=${part2.g5SqDeltaD16MinimalPs}`,
  )
  assertExact(
    part2.su2Spinor4Audit.maxSu2CommutatorError < 1e-14 &&
      part2.su2Spinor4Audit.maxLinkCovarianceError < 1e-14 &&
      part2.su2Spinor4Audit.electricGapIsZero &&
      part2.su2Spinor4Audit.isolatedTriangleGaussSingletDim === 0 &&
      part2.su2Spinor4Audit.isolatedSquareGaussSingletDim === 2 &&
      part2.su2Spinor4Audit.squareGaussSingletFlipsExact,
    `SU(2) 4-state spinor algebra/Gauss-law check failed: comm=${part2.su2Spinor4Audit.maxSu2CommutatorError}, triG=${part2.su2Spinor4Audit.isolatedTriangleGaussSingletDim}, sqG=${part2.su2Spinor4Audit.isolatedSquareGaussSingletDim}`,
  )
  assertExact(
    part2.so5HigherRepAudit.dim10AdjointCommError < 1e-13 &&
      part2.so5HigherRepAudit.dim10AdjointLinkError < 1e-13 &&
      part2.so5HigherRepAudit.dim14Sym2CommError < 1e-13 &&
      part2.so5HigherRepAudit.dim14Sym2LinkError < 1e-13 &&
      part2.so5HigherRepAudit.dim14Sym2ELeftEqualsERightError < 1e-13 &&
      part2.so5HigherRepAudit.dim14Sym2ExactVsTridiagonalError < 1e-12,
    `SO(5) 10-adj / 14-Sym^2_0 audit failed: err14=${part2.so5HigherRepAudit.dim14Sym2ExactVsTridiagonalError}`,
  )
  assertExact(
    part2.su3Nr2Audit.projector175IdempotencyError < 1e-13 &&
      Math.abs(part2.su3Nr2Audit.projector175TraceExact - 175) < 1e-10 &&
      part2.su3Nr2Audit.nr2MaxSu3CommutatorError < 1e-12 &&
      part2.su3Nr2Audit.nr2MaxLinkCovarianceError < 1e-12 &&
      part2.su3Nr2Audit.nr2ELeftEqualsERightError < 1e-12 &&
      part2.su3Nr2Audit.nr2CasimirMultiplicities['0'] === 3 &&
      part2.su3Nr2Audit.nr2CasimirMultiplicities['4/3'] === 36 &&
      part2.su3Nr2Audit.nr2CasimirMultiplicities['3'] === 64 &&
      part2.su3Nr2Audit.nr2CasimirMultiplicities['10/3'] === 72 &&
      Math.abs(part2.su3Nr2Audit.nr2RawUMax - 1.0) < 1e-10 &&
      part2.su3Nr2Audit.nr2Exact175VsAnalytic10SingletMaxError < 1e-10,
    `SU(3) n_r=2 175-state audit failed: idemp=${part2.su3Nr2Audit.projector175IdempotencyError}, tr=${part2.su3Nr2Audit.projector175TraceExact}, comm=${part2.su3Nr2Audit.nr2MaxSu3CommutatorError}, link=${part2.su3Nr2Audit.nr2MaxLinkCovarianceError}, eLR=${part2.su3Nr2Audit.nr2ELeftEqualsERightError}, mults=${JSON.stringify(part2.su3Nr2Audit.nr2CasimirMultiplicities)}, uMax=${part2.su3Nr2Audit.nr2RawUMax}, err10=${part2.su3Nr2Audit.nr2Exact175VsAnalytic10SingletMaxError}`,
  )
  assertExact(
    part2.spin10Audit.so20VectorMaxSo10CommutatorError < 1e-13 &&
      part2.spin10Audit.so20VectorMaxLinkCovarianceError < 1e-13 &&
      part2.spin10Audit.so20VectorElectricGapIsZero &&
      part2.spin10Audit.so20Sym2BranchingCheckSum === 209 &&
      part2.spin10Audit.spin20FaithfulChiralSpinorDim === 512 &&
      part2.spin10Audit.su20RishonNr1Dim === 184_756,
    `Spin(10)/SO(20) audit failed: comm=${part2.spin10Audit.so20VectorMaxSo10CommutatorError}, link=${part2.spin10Audit.so20VectorMaxLinkCovarianceError}`,
  )
  assertExact(
    part2.cbInvarianceMaxErrorAcrossNewReps < 1e-14 &&
      part2.d4IsotropyAudit.d4OrderK4AnisotropyExact < 1e-14 &&
      Math.abs(part2.d4IsotropyAudit.z4FourthMomentBodyDiag - 0.25) < 1e-14 &&
      Math.abs(part2.d4IsotropyAudit.z4OrderK4SpeedAnisotropyCoeff - 1 / 16) < 1e-14 &&
      Math.abs(part2.d4IsotropyAudit.d4OrderK6SpeedAnisotropyCoeff - 1 / 2880) < 1e-14,
    `c_B-invariance or D_4 isotropy check failed: cbErr=${part2.cbInvarianceMaxErrorAcrossNewReps}, d4K4=${part2.d4IsotropyAudit.d4OrderK4AnisotropyExact}`,
  )

  // ===============================================================================================
  // STRUCTURED REPORT OUTPUT
  // ===============================================================================================

  console.log('=================================================================================================')
  console.log('PART 1: COSMOLOGICAL CONSTANT — SEQUESTERED BPST QUINTESSENCE, LOCAL 4-FORM, & UNIMODULAR AUDIT')
  console.log('=================================================================================================')
  console.log(
    `rho_crit(0) = ${part1.rhoCritTodayGeV4.toExponential(4)} GeV^4 | rho_Lambda_obs = ${COSMOLOGY_AND_GAUGE_ANCHORS.observedDarkEnergyDensityGeV4.toExponential(3)} GeV^4`,
  )
  console.log(
    `631.655x prefactor shift (M_Pl,full^4 / M_Pl,red^4) => Delta(a_GUT^-1) = ${part1.shiftFor632xFactorExact.toFixed(6)} | Sensitivity per +-1 in a_GUT^-1 = ${part1.alphaSensitivityPerUnitFactor.toFixed(2)}x`,
  )
  console.log(`LambdaCDM recovery check (f = 1e4 M_Pl,red): maxErr = ${part1.lambdaCdmRecoveryMaxError.toExponential(2)}`)
  console.log('')

  console.log('--- 1A-1. BPST Instanton Prefactor Scale & alpha_GUT^-1 Matching ---')
  console.log(
    `${padRight('Prefactor Scale', 48)} | ${padLeft('a_req^-1', 8)} | ${padLeft('d(a^-1)', 8)} | ${padLeft('Lam4@45.13', 10)} | ${padLeft('Ratio@45', 8)} | ${padLeft('th0/pi', 6)} | ${padLeft('Ratio@39.39', 11)}`,
  )
  for (const r of part1.bpstScaleRows) {
    console.log(
      `${padRight(r.prefactorLabel, 48)} | ${padLeft(r.exactInverseAlphaGutRequired.toFixed(3), 8)} | ${padLeft(r.deltaInverseAlphaFromMPlFull.toFixed(3), 8)} | ${padLeft(r.lambdaInstFourthAt4513GeV4.toExponential(2), 10)} | ${padLeft(r.ratioAt4513ToObservedRhoLambda.toExponential(2), 8)} | ${padLeft(r.exactMisalignmentTheta0At4513Rad !== null ? (r.exactMisalignmentTheta0At4513Rad / Math.PI).toFixed(3) : 'none', 6)} | ${padLeft(r.ratioAt3939ToObservedRhoLambda.toExponential(2), 11)}`,
    )
  }

  console.log('\n--- 1A-2. Coupled Friedmann + Klein-Gordon RK4 Trajectories (z = 10,000 -> 1,100 -> 0) ---')
  console.log(
    `${padRight('Scenario', 58)} | ${padLeft('a^-1', 6)} | ${padLeft('m/H0', 6)} | ${padLeft('Om_phi0', 7)} | ${padLeft('Om(1100)', 9)} | ${padLeft('w(0)', 7)} | ${padLeft('CPL w0', 7)} | ${padLeft('CPL wa', 7)} | ${padLeft('DESI?', 5)}`,
  )
  for (const r of [...part1.calibratedTrajectories, ...part1.bareUnfixedAlphaTrajectories]) {
    console.log(
      `${padRight(r.scenarioLabel, 58)} | ${padLeft(r.inverseAlphaGut.toFixed(2), 6)} | ${padLeft(r.axionMassOverH0.toFixed(2), 6)} | ${padLeft(r.omegaPhiToday.toFixed(4), 7)} | ${padLeft(r.omegaPhiAtCmbZ1100.toExponential(2), 9)} | ${padLeft(r.wAtToday.toFixed(4), 7)} | ${padLeft(r.cplW0FitZ0To2.toFixed(4), 7)} | ${padLeft(r.cplWaFitZ0To2.toFixed(4), 7)} | ${padLeft(String(r.insideDesiThawingBand), 5)}`,
    )
  }

  console.log('\n--- 1A-3. BRUTALLY HONEST Weak Gravity Conjecture (WGC) Sub-Planckian f Audit ---')
  console.log(
    `S_BPST = ${part1.wgcAudit.bpstActionS.toFixed(3)} => f_WGC = M_Pl,red / S_BPST = ${part1.wgcAudit.wgcMaxDecayConstantOverMPlRed.toExponential(4)} M_Pl,red`,
  )
  console.log(
    `Generic theta_0 = pi/2 at f_WGC: m_phi/H_0 = ${part1.wgcAudit.genericAngleAxionMassOverH0.toFixed(2)}, Omega_phi(0) = ${part1.wgcAudit.genericAngleOmegaPhiToday.toExponential(3)}, <w(0)> = ${part1.wgcAudit.genericAngleWToday.toFixed(4)} (FAILS dark energy = ${part1.wgcAudit.genericAngleFailsDarkEnergy})`,
  )
  console.log(
    `Hilltop theta_0 = pi - delta: ln(delta_today/delta_0) = ${part1.wgcAudit.hilltopHalfEfoldGrowthFactor.toFixed(2)}, required log10(pi - theta_0) <= ${part1.wgcAudit.requiredHilltopTuningLog10.toFixed(2)} (EXPONENTIAL fine-tuning!)`,
  )
  console.log(
    `Alignment/Clockwork lift to f_eff ~ M_Pl,red: q=3 needs K = ${part1.wgcAudit.clockworkSitesQ3ForF1} sites (3^5=243 at K=6 matches Delta_D=5), q=2 needs K = ${part1.wgcAudit.clockworkSitesQ2ForF1} sites, unaligned N-flation needs N = ${part1.wgcAudit.unalignedNAxionCountForF1} axions (sharpened WGC caveat = true)`,
  )

  console.log('\n--- 1A-4. Global Kaloper-Padilla Sequestering <V(phi)> -> 0 Future-Integral Theorem (t = 0..100 t_0) ---')
  console.log(
    `${padLeft('f/M_Pl', 6)} | ${padLeft('T/t_0', 5)} | ${padLeft('a(T)', 10)} | ${padLeft('th(T)', 7)} | ${padLeft('<rho_m>/V0', 10)} | ${padLeft('<V>/V0', 10)} | ${padLeft('<-T_phi>/4V0', 12)} | ${padLeft('|offset|/V0', 11)} | ${padLeft('Surviving%', 10)}`,
  )
  for (const r of part1.globalSequesteringFutureRows) {
    console.log(
      `${padLeft(r.fOverMPlRed.toFixed(1), 6)} | ${padLeft(String(r.futureCutoffTOverT0), 5)} | ${padLeft(r.scaleFactorAtT > 1e4 ? r.scaleFactorAtT.toExponential(2) : r.scaleFactorAtT.toFixed(2), 10)} | ${padLeft(r.thetaAtT.toFixed(3), 7)} | ${padLeft(r.avgMatterDensityOverV0.toExponential(2), 10)} | ${padLeft(r.avgScalarPotentialOverV0.toExponential(2), 10)} | ${padLeft(r.avgScalarTraceOver4V0.toExponential(2), 12)} | ${padLeft(r.totalSequesteredOffsetOverV0.toExponential(2), 11)} | ${padLeft((100 * r.survivingPositiveFractionToday).toFixed(3) + '%', 10)}`,
    )
  }

  console.log('\n--- 1B. Exact Local Two-4-Form Kaloper-Padilla Sequestering (PRL 116, 051302) ---')
  for (const r of part1.localTwoFourFormRows) {
    console.log(
      `t_turn/t_0 = ${padLeft(Number.isFinite(r.turnaroundAgeRatioTturnOverT0) ? r.turnaroundAgeRatioTturnOverT0.toFixed(1) : 'Inf', 4)} | <rho_m> = ${r.avgMatterDensityGeV4.toExponential(3)} | DeltaLambda_flux = ${r.requiredDeltaLambdaFluxGeV4.toExponential(4)} | rho_{L,eff} = +${r.resultingRhoLambdaEffGeV4.toExponential(3)} GeV^4 | w = ${r.exactEquationOfStateW.toFixed(3)} | radRes = ${r.radiativeShiftCancellationResidual}`,
    )
  }

  console.log('\n--- 1C. Exact Unimodular Frozen-Horizon (N_{4,tot} = const, w = -1.000) ---')
  const u1c = part1.unimodularFrozenHorizon
  console.log(
    `EdS check err = ${u1c.edsAnalyticVolumeError.toExponential(2)} | N_4(0) = ${u1c.exactN4TodayCells.toExponential(4)} | 1/(8pi sqrt(N_4)) = ${u1c.rawOneOver8PiSqrtN4.toExponential(4)} (${u1c.rawRatioToObserved.toFixed(3)}x obs)`,
  )
  console.log(
    `w(z) = ${u1c.exactEquationOfStateW.toFixed(3)} | Omega_Lambda(1100): calibrated = ${u1c.calibratedOmegaLambdaAtCmbZ1100.toExponential(3)}, raw = ${u1c.rawOmegaLambdaAtCmbZ1100.toExponential(3)} (${u1c.safetyFactorBelowPlanckCmbBound.toExponential(2)}x below Planck < 0.009) | D_Lambda = ${u1c.requiresGlobalBoundaryConditionDLambda}`,
  )

  console.log('\n=================================================================================================')
  console.log('PART 2: NON-ABELIAN FINITE-STATE QUANTUM LINKS ON D_4 — PHYSICAL WINDOW MATCHING AUDIT')
  console.log('=================================================================================================')
  console.log(
    `Physical unified targets: Delta_D = 5 minimal PS g_5^2 = ${part2.g5SqDeltaD5MinimalPs.toFixed(4)} | Delta_D = 5 orbifold PS g_5^2 = ${part2.g5SqDeltaD5OrbifoldPs.toFixed(4)} | Delta_D = 16 minimal PS g_5^2 = ${part2.g5SqDeltaD16MinimalPs.toFixed(4)}`,
  )
  console.log(
    `Exact algebra checks: SU(2) 4-spinor comm=${part2.su2Spinor4Audit.maxSu2CommutatorError.toExponential(1)}, 10-adj comm=${part2.so5HigherRepAudit.dim10AdjointCommError.toExponential(1)}, 14-Sym2 comm=${part2.so5HigherRepAudit.dim14Sym2CommError.toExponential(1)}, 14-vs-tridiag=${part2.so5HigherRepAudit.dim14Sym2ExactVsTridiagonalError.toExponential(1)}`,
  )
  console.log(
    `SU(3) n_r=2 175-state: P_175 idemp=${part2.su3Nr2Audit.projector175IdempotencyError.toExponential(1)}, Tr=${part2.su3Nr2Audit.projector175TraceExact.toFixed(6)}, comm=${part2.su3Nr2Audit.nr2MaxSu3CommutatorError.toExponential(1)}, link=${part2.su3Nr2Audit.nr2MaxLinkCovarianceError.toExponential(1)}, eLR=${part2.su3Nr2Audit.nr2ELeftEqualsERightError.toExponential(1)}, Casimirs=${JSON.stringify(part2.su3Nr2Audit.nr2CasimirMultiplicities)}, uMax=${part2.su3Nr2Audit.nr2RawUMax.toFixed(6)}, 175-vs-10=${part2.su3Nr2Audit.nr2Exact175VsAnalytic10SingletMaxError.toExponential(1)}`,
  )
  console.log(
    `SU(2) 4-state spinor Gauss-law & Cluster Audit: isolated tri singlets = ${part2.su2Spinor4Audit.isolatedTriangleGaussSingletDim} (odd-cycle parity!), isolated sq singlets = ${part2.su2Spinor4Audit.isolatedSquareGaussSingletDim} (flips=${part2.su2Spinor4Audit.squareGaussSingletFlipsExact}), maxEv(tri64)=${part2.su2Spinor4Audit.triangle64PlaquetteMaxEigenvalue.toFixed(4)}, maxEv(sq256)=${part2.su2Spinor4Audit.square256PlaquetteMaxEigenvalue.toFixed(4)} | max(u_out - u): D_3=${part2.su2Spinor4Audit.d3Triangle64MaxGapUOutMinusU.toFixed(4)}, D_4=${part2.su2Spinor4Audit.d4Triangle64MaxGapUOutMinusU.toFixed(4)} (u*=${part2.su2Spinor4Audit.d4Triangle64FixedPointU.toFixed(4)}), Z^3=${part2.su2Spinor4Audit.z3Square256MaxGapUOutMinusU.toFixed(4)} (confines=${part2.su2Spinor4Audit.confinesOnZ3Square256}), Z^4=${part2.su2Spinor4Audit.z4Square256MaxGapUOutMinusU.toFixed(4)} (u*=${part2.su2Spinor4Audit.z4Square256FixedPointU.toFixed(4)})`,
  )
  console.log(
    `Spin(10)/SO(20) Audit: 20-vec (gap=0, comm=${part2.spin10Audit.so20VectorMaxSo10CommutatorError.toExponential(1)}, link=${part2.spin10Audit.so20VectorMaxLinkCovarianceError.toExponential(1)}), 190-adj, 209-Sym^2_0 (gap=${part2.spin10Audit.so20Sym2ElectricGapGutNorm}, g_c^2(D_4)=${part2.spin10Audit.so20Sym2D4CriticalGSqB2.toFixed(4)}, Z^4=${part2.spin10Audit.so20Sym2Z4CriticalGSqB2.toFixed(4)}), Spin(20) chiral spinor=${part2.spin10Audit.spin20FaithfulChiralSpinorDim}, SU(20) rishon=${part2.spin10Audit.su20RishonNr1Dim}`,
  )
  console.log(`c_B-invariance max error across new reps on D_4 = ${part2.cbInvarianceMaxErrorAcrossNewReps.toExponential(2)}`)
  console.log('')

  console.log('--- 2A. Complete D_4 vs Z^4 B^2-Matched 5D Coulomb Window Table ---')
  console.log(
    `${padRight('Finite-State Quantum Link Model', 60)} | ${padLeft('Dim', 4)} | ${padLeft('D4 Raw', 7)} | ${padLeft('D4 B^2', 7)} | ${padLeft('Z4 B^2', 7)} | ${padLeft('D4/Z4', 6)} | ${padLeft('1.392?', 6)} | ${padLeft('1.595?', 6)} | ${padLeft('4.455?', 6)} | ${padLeft('L5_max', 6)}`,
  )
  for (const r of part2.d4WindowRows) {
    console.log(
      `${padRight(r.modelLabel, 60)} | ${padLeft(String(r.hilbertDim), 4)} | ${padLeft(fmtNum(r.d4CriticalGSqRaw, 3), 7)} | ${padLeft(fmtNum(r.d4CriticalGSqB2Matched, 3), 7)} | ${padLeft(fmtNum(r.z4CriticalGSqB2Matched, 3), 7)} | ${padLeft(fmtNum(r.ratioD4OverZ4B2, 3), 6)} | ${padLeft(String(r.containsDeltaD5GSq1392), 6)} | ${padLeft(String(r.containsOrbifoldDeltaD5GSq1595), 6)} | ${padLeft(String(r.containsDeltaD16GSq4455), 6)} | ${padLeft(fmtNum(r.maxL5ForLambdaQcd2LoopAtBoundary, 2), 6)}`,
    )
  }

  console.log('\n--- 2B. Physical Unified Matching & 2-Loop SU(N) D-Theory Layer Count (M_Pl / Lambda_QCD = 5.81e19) ---')
  console.log(
    `${padRight('Coupling Benchmark', 54)} | ${padLeft('g5^2', 6)} | ${padLeft('SU2 2L', 6)} | ${padLeft('SU3 2L', 6)} | ${padLeft('SU2-5?', 6)} | ${padLeft('SU3-20?', 7)} | ${padLeft('SU3-175?', 8)} | ${padLeft('SO10-209?', 9)}`,
  )
  for (const r of part2.unifiedMatchingLayerRows) {
    console.log(
      `${padRight(r.benchmarkLabel, 54)} | ${padLeft(r.g5Squared.toFixed(3), 6)} | ${padLeft(r.su2LayersForLambdaQcd2Loop.toFixed(2), 6)} | ${padLeft(r.su3LayersForLambdaQcd2Loop.toFixed(2), 6)} | ${padLeft(String(r.insideSu2Vector5D4Cluster), 6)} | ${padLeft(String(r.insideSu3Rishon20D4Cluster), 7)} | ${padLeft(String(r.insideSu3Rishon175D4SingleLink), 8)} | ${padLeft(String(r.insideSo10Sym209D4SingleLink), 9)}`,
    )
  }

  console.log('\n--- 2C. Exact O(a^2) SO(4) Rotational-Symmetry Advantage of D_4 Over Z^4 ---')
  const iso = part2.d4IsotropyAudit
  console.log(
    `D_4 4th moments (axial, face, body) = (${iso.d4FourthMomentAxial.toFixed(4)}, ${iso.d4FourthMomentFaceDiag.toFixed(4)}, ${iso.d4FourthMomentBodyDiag.toFixed(4)}) => O(k^4) anisotropy = ${iso.d4OrderK4AnisotropyExact.toExponential(2)} (EXACT ZERO!)`,
  )
  console.log(
    `Z^4 4th moments (axial, body) = (${iso.z4FourthMomentAxial.toFixed(4)}, ${iso.z4FourthMomentBodyDiag.toFixed(4)}) => O(k^4) speed anisotropy = ${iso.z4OrderK4SpeedAnisotropyCoeff.toFixed(4)} (a k)^2 vs D_4 O(k^6) = ${iso.d4OrderK6SpeedAnisotropyCoeff.toExponential(3)} (a k)^4`,
  )
  console.log(
    `Lorentz-breaking suppression of D_4 over Z^4: at M_GUT = ${iso.suppressionFactorAtMgut.toExponential(2)}x | at 100 TeV = ${iso.suppressionFactorAt100TeV.toExponential(2)}x`,
  )

  const elapsedMs = performance.now() - startedMs
  console.log(`\nALL FAIL-CLOSED INVARIANTS PASSED (0 failures) in ${(elapsedMs / 1000).toFixed(2)} s.`)
}

main()
