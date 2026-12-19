// =================================================================================================
// EXECUTABLE LABORATORY RUNNER: NON-PERTURBATIVE 5D SU(3) MONTE CARLO ON D_4 x [0, 5] VS Z^4 x [0, 5]
// =================================================================================================
//
// Run directly with zero external dependencies:
//   node --experimental-strip-types test/experiment/five-d-su3-d4-monte-carlo-lab.ts
// =================================================================================================

import {
  computeContinuumMatchedCouplings,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  runFastSanitySu3MonteCarloLab,
  type HysteresisPairRow,
} from '../../code/physics/five-d-su3-d4-monte-carlo-lab.ts'

function assertExact(condition: boolean, message: string): asserts condition {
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

function formatPairRow(label: string, row: HysteresisPairRow): string {
  const sigCold = row.cold.physicalStringTensionA4Sq !== null ? row.cold.physicalStringTensionA4Sq.toFixed(3) : 'noise'
  const sigHot = row.hot.physicalStringTensionA4Sq !== null ? row.hot.physicalStringTensionA4Sq.toFixed(3) : 'noise'
  return [
    padRight(label, 28),
    padLeft(row.g5Squared.toFixed(4), 7),
    padLeft(row.anisotropyGamma.toFixed(2), 5),
    padLeft(row.beta4D.toFixed(3), 6),
    padLeft(row.beta5D.toFixed(3), 6),
    padLeft(`${row.cold.plaquette4D.mean.toFixed(4)}/${row.hot.plaquette4D.mean.toFixed(4)}`, 14),
    padLeft(`${row.cold.plaquette5D.mean.toFixed(4)}/${row.hot.plaquette5D.mean.toFixed(4)}`, 14),
    padLeft(`${row.cold.polyakovLoop4DAbs.mean.toFixed(3)}/${row.hot.polyakovLoop4DAbs.mean.toFixed(3)}`, 12),
    padLeft(`${sigCold}/${sigHot}`, 12),
    padRight(row.phaseClassification, 20),
  ].join('  ')
}

function main(): void {
  const startedMs = performance.now()
  const report = runFastSanitySu3MonteCarloLab()
  const elapsedSec = (performance.now() - startedMs) / 1000

  const v = report.verification
  const cD4 = computeContinuumMatchedCouplings('D4', PHYSICAL_UNIFICATION_G5_SQUARED, 1.0)
  const cZ4 = computeContinuumMatchedCouplings('Z4', PHYSICAL_UNIFICATION_G5_SQUARED, 1.0)

  // ===============================================================================================
  // 1. EXACT CONTINUUM ACTION MATCHING & ENGINE INTEGRITY ASSERTIONS
  // ===============================================================================================

  assertExact(
    Math.abs(cD4.beta4D / cZ4.beta4D - 0.5) < 1e-14 &&
      Math.abs(cD4.beta5D / cZ4.beta5D - 1 / 6) < 1e-14 &&
      Math.abs(cD4.beta4D - 3 / PHYSICAL_UNIFICATION_G5_SQUARED) < 1e-14 &&
      Math.abs(cD4.beta5D - 1 / PHYSICAL_UNIFICATION_G5_SQUARED) < 1e-14,
    `Exact continuum coupling ratios failed: beta4 ratio=${cD4.beta4D / cZ4.beta4D}, beta5 ratio=${cD4.beta5D / cZ4.beta5D}`,
  )

  assertExact(
    v.maxAbelianContinuumRelErrorAt1eMinus4 < 1e-9 &&
      v.maxAbelianContinuumRelErrorAt1eMinus3 < 3e-8 &&
      v.maxNonAbelianTorusRelError < 1e-6,
    `Continuum F_{MN}^2 action matching failed: ab1e-4=${v.maxAbelianContinuumRelErrorAt1eMinus4}, ab1e-3=${v.maxAbelianContinuumRelErrorAt1eMinus3}, nonAb=${v.maxNonAbelianTorusRelError}`,
  )

  assertExact(
    v.maxUnitarityError < 1e-13 &&
      v.maxDeterminantError < 1e-13 &&
      v.maxGaugeInvarianceActionError < 1e-10 &&
      v.maxGaugeInvarianceObservableError < 1e-12 &&
      v.maxStapleIdentityError < 1e-10 &&
      v.maxOverRelaxationActionDrift < 1e-9,
    `SU(3) algebra / gauge / staple / OR invariants failed: unit=${v.maxUnitarityError}, det=${v.maxDeterminantError}, gaugeS=${v.maxGaugeInvarianceActionError}, gaugeObs=${v.maxGaugeInvarianceObservableError}, staple=${v.maxStapleIdentityError}, orDrift=${v.maxOverRelaxationActionDrift}`,
  )

  assertExact(
    v.besselHeatbathMaxZScore < 4.5 &&
      Math.abs(v.weakCouplingEquipartitionD4Ratio - 1) < 0.04 &&
      Math.abs(v.weakCouplingEquipartitionZ4Ratio - 1) < 0.04 &&
      Math.abs(v.strongCouplingD4Plaquette4Ratio - 1) < 0.15 &&
      Math.abs(v.strongCouplingD4Plaquette5Ratio - 1) < 0.15,
    `Statistical heatbath / equipartition / strong-coupling checks failed: besselZ=${v.besselHeatbathMaxZScore}, eqD4=${v.weakCouplingEquipartitionD4Ratio}, eqZ4=${v.weakCouplingEquipartitionZ4Ratio}, strongP4=${v.strongCouplingD4Plaquette4Ratio}, strongP5=${v.strongCouplingD4Plaquette5Ratio}`,
  )

  // ===============================================================================================
  // 2. FAST L = 4 x 5 MONTE CARLO PHASE VERDICT ASSERTIONS
  // ===============================================================================================

  const [d4Weak, d4Phys, d4Strong] = report.d4OpenL4Rows
  const [z4Weak, z4Phys, z4Strong] = report.z4OpenL4Rows
  const d4Aniso = report.d4OpenL4AnisoFixedAlpha4Row

  assertExact(
    d4Weak !== undefined &&
      d4Phys !== undefined &&
      d4Strong !== undefined &&
      z4Weak !== undefined &&
      z4Phys !== undefined &&
      z4Strong !== undefined,
    'Missing expected Monte Carlo sanity rows',
  )

  // Weak coupling g_5^2 = 0.50: both D_4 and Z^4 in 5D Coulomb phase
  assertExact(
    d4Weak.phaseClassification === 'COULOMB_DECONFINED' &&
      d4Weak.cold.plaquette4D.mean > 0.72 &&
      d4Weak.cold.plaquette5D.mean > 0.58 &&
      d4Weak.cold.polyakovLoop4DAbs.mean > 0.15 &&
      d4Weak.cold.physicalStringTensionA4Sq !== null &&
      d4Weak.cold.physicalStringTensionA4Sq < 0.10 &&
      z4Weak.phaseClassification === 'COULOMB_DECONFINED' &&
      z4Weak.cold.plaquette4D.mean > 0.82 &&
      z4Weak.cold.polyakovLoop4DAbs.mean > 0.40 &&
      z4Weak.cold.physicalStringTensionA4Sq !== null &&
      z4Weak.cold.physicalStringTensionA4Sq < 0.06,
    `Weak coupling g_5^2 = 0.50 Coulomb check failed: D4=${d4Weak.phaseClassification}, Z4=${z4Weak.phaseClassification}`,
  )

  // Physical L_5 = 5 unification point g_5^2 = 1.39224 (isotropic gamma = 1):
  // BOTH D_4 x [0, 5] open and Z^4 x [0, 5] open sit strictly in the CONFINED phase!
  assertExact(
    d4Phys.phaseClassification === 'CONFINED' &&
      d4Phys.cold.plaquette4D.mean > 0.14 &&
      d4Phys.cold.plaquette4D.mean < 0.17 &&
      d4Phys.cold.plaquette5D.mean < 0.06 &&
      d4Phys.hysteresisGapP4 < 0.01 &&
      d4Phys.cold.polyakovLoop4DAbs.mean < 0.05 &&
      z4Phys.phaseClassification === 'CONFINED' &&
      z4Phys.cold.plaquette4D.mean > 0.31 &&
      z4Phys.cold.plaquette4D.mean < 0.36 &&
      z4Phys.cold.polyakovLoop4DAbs.mean < 0.05,
    `Physical g_5^2 = 1.39224 isotropic open-slab verdict mismatch: D4=${d4Phys.phaseClassification} (P4=${d4Phys.cold.plaquette4D.mean}), Z4=${z4Phys.phaseClassification} (P4=${z4Phys.cold.plaquette4D.mean})`,
  )

  // Strong coupling g_5^2 = 3.50: deeply confined on both lattices
  assertExact(
    d4Strong.phaseClassification === 'CONFINED' &&
      d4Strong.cold.plaquette4D.mean < 0.06 &&
      z4Strong.phaseClassification === 'CONFINED' &&
      z4Strong.cold.plaquette4D.mean < 0.12,
    `Strong coupling g_5^2 = 3.50 check failed`,
  )

  // Anisotropic fixed-alpha_GUT^-1 = 45.13 check at L_5 = 5 (beta_tri = 2.155 fixed, gamma = 3.5):
  // Locking the 5 layers restores the deconfined Coulomb phase on D_4 x [0, 5]!
  assertExact(
    Math.abs(d4Aniso.beta4D - 3 / PHYSICAL_UNIFICATION_G5_SQUARED) < 1e-12 &&
      d4Aniso.phaseClassification === 'COULOMB_DECONFINED' &&
      d4Aniso.cold.plaquette4D.mean > 0.50 &&
      d4Aniso.cold.plaquette5D.mean > 0.70 &&
      d4Aniso.cold.polyakovLoop4DAbs.mean > 0.10 &&
      d4Aniso.cold.physicalStringTensionA4Sq !== null &&
      d4Aniso.cold.physicalStringTensionA4Sq < 0.12,
    `Anisotropic fixed-alpha_GUT^-1 = 45.13 deconfinement check failed: phase=${d4Aniso.phaseClassification}, P4=${d4Aniso.cold.plaquette4D.mean}, P5=${d4Aniso.cold.plaquette5D.mean}`,
  )

  // ===============================================================================================
  // 3. STRUCTURED CONSOLE REPORT
  // ===============================================================================================

  console.log('=========================================================================================================')
  console.log('5D SU(3) LATTICE MONTE CARLO ON D_4 x [0, 5] VS Z^4 x [0, 5] — ALL FAIL-CLOSED VERIFICATION CHECKS PASS')
  console.log('=========================================================================================================')
  console.log('')
  console.log('--- 1. EXACT CONTINUUM ACTION MATCHING & ENGINE INTEGRITY ---')
  console.log(`Exact ratios (a_4=a_5=1)    : beta_tri(D_4) = 3/g_5^2 = (1/2) beta_sq(Z^4) | beta_rect(D_4) = 1/g_5^2 = (1/6) beta_rect(Z^4)`)
  console.log(`At g_5^2 = 1.39224 (L_5=5)  : D_4 (beta_tri=${cD4.beta4D.toFixed(4)}, beta_rect=${cD4.beta5D.toFixed(4)}) vs Z^4 (beta_sq=beta_rect=${cZ4.beta4D.toFixed(4)})`)
  console.log(`Continuum rel errors        : Abelian eps=1e-4 max=${v.maxAbelianContinuumRelErrorAt1eMinus4.toExponential(2)} | eps=1e-3 max=${v.maxAbelianContinuumRelErrorAt1eMinus3.toExponential(2)} | Non-Abelian torus max=${v.maxNonAbelianTorusRelError.toExponential(2)}`)
  console.log(`SU(3) & gauge invariants    : ||U^dag U-I||=${v.maxUnitarityError.toExponential(2)} | |det U-1|=${v.maxDeterminantError.toExponential(2)} | gauge dS=${v.maxGaugeInvarianceActionError.toExponential(2)} | gauge dObs=${v.maxGaugeInvarianceObservableError.toExponential(2)}`)
  console.log(`Staple & over-relaxation    : max staple err=${v.maxStapleIdentityError.toExponential(2)} | max OR action drift=${v.maxOverRelaxationActionDrift.toExponential(2)}`)
  console.log(`Heatbath & analytic limits  : SU(2) Bessel max Z=${v.besselHeatbathMaxZScore.toFixed(2)} | weak equipartition D_4=${v.weakCouplingEquipartitionD4Ratio.toFixed(4)}, Z^4=${v.weakCouplingEquipartitionZ4Ratio.toFixed(4)} | strong D_4 P4/P5=${v.strongCouplingD4Plaquette4Ratio.toFixed(3)}/${v.strongCouplingD4Plaquette5Ratio.toFixed(3)}`)
  console.log('')
  console.log('--- 2. FAST L = 4 x 5 OPEN-SLAB MONTE CARLO SANITY TABLE (COLD / HOT STARTS) ---')
  console.log(
    [
      padRight('Ensemble', 28),
      padLeft('g_5^2', 7),
      padLeft('gam', 5),
      padLeft('b_4D', 6),
      padLeft('b_5D', 6),
      padLeft('P_4 (c/h)', 14),
      padLeft('P_5 (c/h)', 14),
      padLeft('|L_4| (c/h)', 12),
      padLeft('sig (c/h)', 12),
      padRight('Phase', 20),
    ].join('  '),
  )
  console.log(formatPairRow('D_4 x [0,5] open (weak)', d4Weak))
  console.log(formatPairRow('D_4 x [0,5] open (g5=1.392)', d4Phys))
  console.log(formatPairRow('D_4 x [0,5] open (strong)', d4Strong))
  console.log(formatPairRow('Z^4 x [0,5] open (weak)', z4Weak))
  console.log(formatPairRow('Z^4 x [0,5] open (g5=1.392)', z4Phys))
  console.log(formatPairRow('Z^4 x [0,5] open (strong)', z4Strong))
  console.log(formatPairRow('D_4 x [0,5] fixed a_GUT^-1', d4Aniso))
  console.log('')
  console.log(`Completed all fail-closed 5D SU(3) Monte Carlo checks in ${elapsedSec.toFixed(2)} s (0 failures).`)
}

main()
