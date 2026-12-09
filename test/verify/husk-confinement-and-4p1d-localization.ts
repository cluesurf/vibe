// =================================================================================================
// FAIL-CLOSED MUTATED VERIFICATION SUITE: HUSK CONFINEMENT AND 4+1D LOCALIZATION ON {3,4,3,4}
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero PRNGs), strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero cwd dependence (import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed,
// supporting standard (full + smoke) and --allow-smoke modes.
//
// Gates:
//   HCL-1: Part 1 frequency-selective 24 = 6 + 18 impedance mismatch (bound matter trapped
//          P_husk(T) > 0.995, UV radiation drains P_husk(T) < 0.05 with zero late revival,
//          un-gapped m_bulk = 0 negative control leaks < 0.20, real-space 3D husk flux conservation,
//          finite-barrier exponential tunneling T_tun(D_b) ~ exp(-2 kappa D_b) & proton bounds).
//   HCL-2: Part 2A/2B discrete Rubakov-Shaposhnikov domain-wall Dirac chiral zero mode vs anti-kink
//          and constant-mass negative controls, and Randall-Sundrum warped {3,4,3,4} Sturm-Liouville
//          KK operator (lambda_0 = 0, completeness sum |phi_n(0)|^2 = 1, O(1) gap vs flat control).
//   HCL-3: Part 2C static 3D-husk Green's-function 1/r^3 -> 1/r^2 Newton force crossover across
//          r * m_{KK,1} in [0.05, 50] and 50 um torsion-balance audit (10 meV & k_EW = 19 TeV KK
//          vs un-warped 1 mm negative control).
//   HCL-4: Part 3 algebraic spatial O+(4,1) vs spacetime SO+(3,1) signature/stabilizer separation
//          and live trapped 3D husk dispersion (D4 O(k^4) vs cubic O(k^2), massive KK branch).
//   HCL-5: Zero-dependency Rust crate hygiene + < 1e-9 TS <-> Rust cross-parity.
//   HCL-6: Constructive Lean 4.35.0 Grade-A static hygiene (exact 5 public thm_hcl_* headlines)
//          + open-source private-leak scan + zero Math.random + dossier punctuation check.
//   HCL-7: 10/10 live perturbed-computation negative-control mutants killed via runMutantSuite.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  computeFiniteBarrierTunneling,
  cubicSymbol,
  d4ProjectedSymbol,
  runConstantMassFermionControl,
  runDomainWallFermionCase,
  runFullHuskConfinementAnd4p1DLocalizationSuite,
  runPart3SymmetryAndDispersion,
  runRadialConfinementEvolution,
  runWarpedSturmLiouville,
  type DomainWallFermionReport,
  type HuskConfinementAnd4p1DLocalizationSuite,
  type RadialEvolutionReport,
  type WarpedSturmLiouvilleReport,
} from '../../code/physics/husk-confinement-and-4p1d-localization'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 5_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const ALLOW_SMOKE = process.argv.includes('--allow-smoke')

const THIS_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_PATH), '../..')
const TS_ENGINE_PATH = resolve(REPO_ROOT, 'code/physics/husk-confinement-and-4p1d-localization.ts')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/husk-confinement-4p1d-rust')
const RUST_CARGO = resolve(RUST_DIR, 'Cargo.toml')
const RUST_MAIN = resolve(RUST_DIR, 'src/main.rs')
const RUST_SMOKE_JSON = resolve(RUST_DIR, 'results-smoke.json')
const RUST_FULL_JSON = resolve(RUST_DIR, 'results-full.json')
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/HuskConfinementAnd4p1DLocalization.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/husk-confinement-and-4p1d-localization.md')

let checks = 0
function assert(cond: unknown, msg: string): asserts cond {
  checks++
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION [${checks}] FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: expected ${expected} +/- ${tol}, got ${actual} (err=${err.toExponential(3)})`,
  )
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function logGate(id: string, title: string, detail: string, t0: number): void {
  const ms = (performance.now() - t0).toFixed(1)
  console.log(`[PASS] ${id} (${ms} ms): ${title}`)
  console.log(`       ${detail}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLineComment = false
  let inString = false
  while (i < src.length) {
    const c = src[i]!
    const next = src[i + 1] ?? ''
    if (inLineComment) {
      if (c === '\n') {
        inLineComment = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (c === '/' && next === '-') {
        blockDepth++
        i += 2
      } else if (c === '-' && next === '/') {
        blockDepth--
        i += 2
      } else {
        if (c === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      out += c
      if (c === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (c === '"') inString = false
      i++
      continue
    }
    if (c === '"') {
      inString = true
      out += c
      i++
    } else if (c === '-' && next === '-') {
      inLineComment = true
      i += 2
    } else if (c === '/' && next === '-') {
      blockDepth = 1
      i += 2
    } else {
      out += c
      i++
    }
  }
  return out
}

interface RustJson extends HuskConfinementAnd4p1DLocalizationSuite {
  readonly elapsedMs: number
}

function assertRadialParity(
  ts: RadialEvolutionReport,
  rs: RadialEvolutionReport,
  tol: number,
  label: string,
): void {
  assert(ts.dMax === rs.dMax && ts.ticksT === rs.ticksT, `${label} grid match`)
  assertClose(ts.huskEnergy, rs.huskEnergy, tol, `${label} huskEnergy`)
  assertClose(ts.exactKappa, rs.exactKappa, tol, `${label} exactKappa`)
  assertClose(ts.finalPHusk, rs.finalPHusk, tol, `${label} finalPHusk`)
  assertClose(ts.minPHusk, rs.minPHusk, tol, `${label} minPHusk`)
  assertClose(ts.maxLateRevival, rs.maxLateRevival, tol, `${label} maxLateRevival`)
  assertClose(ts.fittedTailKappa, rs.fittedTailKappa, tol, `${label} fittedTailKappa`)
  assert(ts.tailMonotonic === rs.tailMonotonic, `${label} tailMonotonic`)
  assert(
    ts.boundTailProbabilities.length === rs.boundTailProbabilities.length,
    `${label} tail length`,
  )
  for (let i = 0; i < ts.boundTailProbabilities.length; i++) {
    assertClose(
      at(ts.boundTailProbabilities, i),
      at(rs.boundTailProbabilities, i),
      tol,
      `${label} boundTail[${i}]`,
    )
  }
}

function assertFermionParity(
  ts: DomainWallFermionReport,
  rs: DomainWallFermionReport,
  tol: number,
  label: string,
): void {
  assert(ts.dMax === rs.dMax && ts.matrixDim === rs.matrixDim, `${label} dims`)
  assert(ts.boundModePresent === rs.boundModePresent, `${label} boundModePresent`)
  assertClose(ts.zeroModeEnergyAbs, rs.zeroModeEnergyAbs, tol, `${label} zeroModeEnergyAbs`)
  assertClose(ts.zeroModeChirality, rs.zeroModeChirality, tol, `${label} zeroModeChirality`)
  assertClose(
    ts.zeroModeHuskFractionLe3,
    rs.zeroModeHuskFractionLe3,
    tol,
    `${label} zeroModeHuskFractionLe3`,
  )
  assertClose(ts.firstKkMass, rs.firstKkMass, tol, `${label} firstKkMass`)
}

function assertSturmLiouvilleParity(
  ts: WarpedSturmLiouvilleReport,
  rs: WarpedSturmLiouvilleReport,
  tol: number,
  label: string,
): void {
  assert(ts.gridPoints === rs.gridPoints, `${label} gridPoints`)
  assertClose(ts.lambda0Abs, rs.lambda0Abs, tol, `${label} lambda0Abs`)
  assertClose(ts.phi0BraneWeight, rs.phi0BraneWeight, tol, `${label} phi0BraneWeight`)
  assertClose(ts.completenessErr, rs.completenessErr, tol, `${label} completenessErr`)
  assertClose(ts.firstKkMass, rs.firstKkMass, tol, `${label} firstKkMass`)
  assertClose(ts.discreteGeometricSum, rs.discreteGeometricSum, tol, `${label} discreteGeometricSum`)
  assert(ts.kkMassesFirst6.length === rs.kkMassesFirst6.length, `${label} kkFirst6 len`)
  for (let i = 0; i < ts.kkMassesFirst6.length; i++) {
    assertClose(at(ts.kkMassesFirst6, i), at(rs.kkMassesFirst6, i), tol, `${label} kk[${i + 1}]`)
  }
}

async function main(): Promise<void> {
  const activeMode: 'smoke' | 'full' = ALLOW_SMOKE ? 'smoke' : 'full'
  const suite = runFullHuskConfinementAnd4p1DLocalizationSuite(activeMode)

  // ===============================================================================================
  // GATE 1: PART 1 — 24 = 6 + 18 FREQUENCY-SELECTIVE IMPEDANCE MISMATCH & TUNNELING
  // ===============================================================================================
  const t1 = performance.now()
  const p1 = suite.part1
  assert(p1.cuspBranchingGe18, '{3,4,3,4} cusp shell branching N_{D+1} >= 18 N_D')
  assert(
    at(p1.exactInitialCuspShells, 0) === 1 &&
      at(p1.exactInitialCuspShells, 1) === 18 &&
      at(p1.exactInitialCuspShells, 2) === 330 &&
      at(p1.exactInitialCuspShells, 3) === 6034,
    'Exact cusp shells [1, 18, 330, 6034, ...]',
  )

  const bm = p1.boundMatter
  assert(bm.isSubGap, 'Bound matter sits strictly below bulk gap')
  assert(bm.unitaryErr < 1e-13, `Bound matter unitaryErr=${bm.unitaryErr}`)
  assert(bm.maxNormDrift < 1e-13, `Bound matter maxNormDrift=${bm.maxNormDrift}`)
  assert(bm.finalPHusk > 0.995, `Bound matter trapped P_husk(T)=${bm.finalPHusk} > 0.995`)
  assert(bm.minPHusk > 0.995, `Bound matter min P_husk=${bm.minPHusk} > 0.995`)
  assert(bm.tailMonotonic, 'Bound eigenstate bulk tail monotonically suppressed')
  assertClose(bm.fittedTailKappa, bm.exactKappa, 5e-3, 'Bound bulk tail kappa matches exact kappa')

  const uv = p1.uvRadiation
  assert(!uv.isSubGap && uv.huskEnergy >= uv.bulkBandMin && uv.huskEnergy <= uv.bulkBandMax, 'UV mode inside bulk continuum band')
  assert(uv.unitaryErr < 1e-13, `UV radiation unitaryErr=${uv.unitaryErr}`)
  assert(uv.maxNormDrift < 1e-13, `UV radiation maxNormDrift=${uv.maxNormDrift}`)
  assert(uv.finalPHusk < 0.05, `UV radiation drains P_husk(T)=${uv.finalPHusk} < 0.05`)
  assert(uv.maxLateRevival <= 1e-15, `UV radiation zero late Poincare revival (${uv.maxLateRevival})`)

  const ug = p1.ungappedControl
  assert(ug.mBulk === 0 && !ug.isSubGap, 'Un-gapped negative control has m_bulk = 0')
  assert(ug.unitaryErr < 1e-13, `Un-gapped control unitaryErr=${ug.unitaryErr}`)
  assert(ug.maxNormDrift < 1e-13, `Un-gapped control maxNormDrift=${ug.maxNormDrift}`)
  assert(ug.finalPHusk < 0.20, `Un-gapped control collapses P_husk(T)=${ug.finalPHusk} < 0.20`)

  const rs3 = p1.realSpace3DHusk
  assert(rs3.sites === 64, 'Real-space 4x4x4 {4,3,4} husk has 64 sites')
  assert(rs3.lowEnergyFinalPHusk > 0.995, `Real-space low-E P_husk=${rs3.lowEnergyFinalPHusk}`)
  assert(rs3.uvFinalPHusk < 0.05, `Real-space UV P_husk=${rs3.uvFinalPHusk}`)
  assert(rs3.fluxConservationErr < 1e-13, `Real-space flux err=${rs3.fluxConservationErr}`)

  assert(p1.tunnelingPoints.length === 5, '5 finite barrier depths {2, 4, 6, 8, 12}')
  for (let i = 0; i < p1.tunnelingPoints.length; i++) {
    const pt = at(p1.tunnelingPoints, i)
    assert(pt.stepDetProductErr < 1e-13, `Tunneling D_b=${pt.barrierDepthDb} stepDetErr=${pt.stepDetProductErr}`)
    assert(pt.scatteringFluxErr < 1e-13, `Tunneling D_b=${pt.barrierDepthDb} fluxErr=${pt.scatteringFluxErr}`)
    if (i > 0) {
      assert(
        pt.transmission < at(p1.tunnelingPoints, i - 1).transmission,
        `Tunneling strictly suppressed at D_b=${pt.barrierDepthDb}`,
      )
    }
  }
  assert(p1.tunnelingKappaRelErr < 1e-3, `Tunneling kappa relErr=${p1.tunnelingKappaRelErr}`)
  assert(p1.protonStability.minKappaDbNuclear > 70 && p1.protonStability.minKappaDbPlanck > 95, 'Candid proton-lifetime kappa*D_b bounds')

  logGate(
    'HCL-1',
    '24 = 6 + 18 Frequency-Selective Impedance Mismatch, UV Drainage, Un-Gapped Control, and Tunneling',
    `bound P_husk=${bm.finalPHusk.toFixed(5)}, UV P_husk=${uv.finalPHusk.toFixed(5)} (revival=${uv.maxLateRevival}), ungapped P_husk=${ug.finalPHusk.toFixed(5)}, kappa=${bm.exactKappa.toFixed(4)} (tun relErr=${p1.tunnelingKappaRelErr.toExponential(2)}), T(12)=${at(p1.tunnelingPoints, 4).transmission.toExponential(3)}`,
    t1,
  )

  // ===============================================================================================
  // GATE 2: PART 2A & 2B — DOMAIN-WALL FERMION & WARPED {3,4,3,4} STURM-LIOUVILLE KK TOWER
  // ===============================================================================================
  const t2 = performance.now()
  const p2 = suite.part2
  const kf = p2.kinkFermion
  assert(kf.eigenResidual < 1e-12 && kf.orthogonalityError < 1e-12, 'Kink Dirac eigensolver hygiene')
  assert(kf.boundModePresent, 'Kink fermion binds exact chiral zero mode')
  assert(kf.zeroModeEnergyAbs < 1e-11, `Kink |E_0|=${kf.zeroModeEnergyAbs} < 1e-11`)
  assert(kf.zeroModeHuskFractionLe3 > 0.99, `Kink |z|<=3 norm=${kf.zeroModeHuskFractionLe3} > 0.99`)
  assertClose(kf.zeroModeChirality, 1.0, 1e-12, 'Kink zero mode strictly chiral gamma_5 = +1')
  assert(kf.firstKkMass > 1.0, `Kink finite KK gap m_{KK,1}=${kf.firstKkMass}`)

  assert(!p2.antiKinkControl.boundModePresent, 'Anti-kink negative control binds no husk zero mode')
  assert(
    p2.antiKinkControl.zeroModeHuskFractionLe3 < 1e-10,
    `Anti-kink husk norm=${p2.antiKinkControl.zeroModeHuskFractionLe3}`,
  )
  assert(
    p2.constantMassControl.openBoundaryHuskFractionLe3 < 1e-10,
    `Constant-mass open husk norm=${p2.constantMassControl.openBoundaryHuskFractionLe3}`,
  )
  assertClose(
    p2.constantMassControl.periodicMinAbsEnergy,
    p2.constantMassControl.periodicExactGap,
    1e-11,
    'Periodic constant-mass exact gap 2 sinh(m_0/2)',
  )

  const wc = p2.warpedCellOperator
  const fc = p2.flatCellControl
  const rw = p2.resolvedWarpedOperator
  for (const op of [wc, fc, rw]) {
    assert(op.eigenResidual < 1e-12, `${op.name} eigenResidual=${op.eigenResidual}`)
    assert(op.orthogonalityError < 1e-12, `${op.name} orthErr=${op.orthogonalityError}`)
    assert(op.lambda0Abs < 1e-12, `${op.name} |lambda_0|=${op.lambda0Abs} < 1e-12`)
    assert(op.completenessErr < 1e-12, `${op.name} completenessErr=${op.completenessErr} < 1e-12`)
  }
  assert(wc.firstKkMass > 1.9, `Warped cell O(1) KK gap=${wc.firstKkMass}`)
  assert(fc.firstKkMass < 0.25, `Flat control KK gap collapses to ${fc.firstKkMass}`)
  assertClose(wc.discreteGeometricSum, wc.theoreticalGeometricSum, 1e-12, 'Warped cell geometric sum')

  logGate(
    'HCL-2',
    '4+1D Domain-Wall Chiral Fermion Zero Mode and Warped {3,4,3,4} Sturm-Liouville KK Tower',
    `fermion |E_0|=${kf.zeroModeEnergyAbs.toExponential(2)} norm(|z|<=3)=${(100 * kf.zeroModeHuskFractionLe3).toFixed(4)}% gamma5=${kf.zeroModeChirality.toFixed(6)} m_KK1=${kf.firstKkMass.toFixed(4)}; warped SL |lam0|=${rw.lambda0Abs.toExponential(2)} m_KK1(cell)=${wc.firstKkMass.toFixed(4)} vs flat=${fc.firstKkMass.toFixed(4)}`,
    t2,
  )

  // ===============================================================================================
  // GATE 3: PART 2C — 1/r^3 TO 1/r^2 NEWTON GRAVITY CROSSOVER & 50 um TORSION-BALANCE AUDIT
  // ===============================================================================================
  const t3 = performance.now()
  assert(p2.gravityCrossover.length === 10, '10 radial points across r * m_{KK,1} in [0.05, 50]')
  assert(
    p2.uvPeak4DBulkForceSlope < -2.85,
    `UV 4D-bulk 1/r^3 peak force slope=${p2.uvPeak4DBulkForceSlope} < -2.85`,
  )
  assert(
    p2.uvShortDistanceForceSlope < -2.50,
    `UV short-distance force slope at 0.05=${p2.uvShortDistanceForceSlope} < -2.50`,
  )
  assertClose(p2.irMacroForceSlope, -2.0, 0.005, 'Macroscopic 3D Newton 1/r^2 force slope')
  assertClose(p2.irMacroPotentialSlope, -1.0, 0.005, 'Macroscopic 3D Newton 1/r potential slope')

  const tb = p2.torsionBalance
  assert(tb.deltaYuk10meV < 0.05, `10 meV KK clears 50 um torsion balance (delta=${tb.deltaYuk10meV})`)
  assert(tb.mKk1TeV > 6.5 && tb.mKk1TeV < 7.5, `k_EW=19 KK mass=${tb.mKk1TeV} TeV (~6.94 TeV)`)
  assert(
    tb.deltaYukAtKEw === 0 && tb.log10DeltaYukAtKEw < -1e14,
    `k_EW=19 gives zero observable deviation (< 1e-300, log10=${tb.log10DeltaYukAtKEw})`,
  )
  assert(
    tb.flat1mmControlDeltaYuk > 5.0,
    `Un-warped 1 mm control violates torsion balance (delta=${tb.flat1mmControlDeltaYuk})`,
  )

  logGate(
    'HCL-3',
    'Static 1/r^3 -> 1/r^2 Newton Gravity Crossover and 50 um Torsion-Balance Clearance',
    `UV peak slope=${p2.uvPeak4DBulkForceSlope.toFixed(4)} (r*m1=0.05: ${p2.uvShortDistanceForceSlope.toFixed(4)}) -> IR slope=${p2.irMacroForceSlope.toFixed(6)}; 50 um delta_Yuk: 10 meV=${tb.deltaYuk10meV.toFixed(5)}, k_EW=19 (${tb.mKk1TeV.toFixed(3)} TeV)=0 (10^${tb.log10DeltaYukAtKEw.toExponential(2)}), flat 1mm=${tb.flat1mmControlDeltaYuk.toFixed(2)}`,
    t3,
  )

  // ===============================================================================================
  // GATE 4: PART 3 — SPATIAL O+(4,1) VS SPACETIME SO+(3,1) SEPARATION & D4 HUSK DISPERSION
  // ===============================================================================================
  const t4 = performance.now()
  const p3 = suite.part3
  const sym = p3.symmetry
  assert(sym.eta41Trace === 3 && sym.eta13Trace === 2, 'Distinct metric traces 3 != 2')
  assert(sym.o41RadialWarpIsometryErr < 1e-13, `O+(4,1) radial warp err=${sym.o41RadialWarpIsometryErr}`)
  assertClose(sym.o41RadialWarpPositiveSheet, 3.0, 1e-13, 'O+(4,1) positive sheet cosh(ln lambda_R)=3')
  assert(sym.o41SpatialRotationIsometryErr < 1e-13, 'O+(4,1) spatial rotation isometry')
  assert(sym.o41ReflectionIsometryErr < 1e-13 && Math.abs(sym.o41ReflectionDet + 1) < 1e-13, 'O+(4,1) reflection det=-1')
  assert(sym.so31BoostIsometryErr < 1e-13, `SO+(3,1) boost err=${sym.so31BoostIsometryErr}`)
  assertClose(sym.so31BoostDet, 1.0, 1e-13, 'SO+(3,1) boost det=+1')
  assert(sym.so31BoostOrthochronous00 > 1.0, 'SO+(3,1) orthochronous Lambda_00 > 1')
  assert(sym.so31LightConeErr < 1e-13, `SO+(3,1) light-cone err=${sym.so31LightConeErr}`)
  assert(sym.so31FixesRadialError === 0, 'SO+(3,1) fixes radial bulk coordinate')
  assert(sym.crossMetricConflationErr > 10.0, `Metric conflation fails strongly (err=${sym.crossMetricConflationErr})`)
  assert(sym.kkMassShellInvarianceErr < 1e-13, `KK mass-shell Lorentz invariance err=${sym.kkMassShellInvarianceErr}`)

  assertClose(p3.d4AnisotropyScalingExp, 4.0, 0.05, 'D4-projected husk directional anisotropy O(k^4)')
  assertClose(p3.cubicAnisotropyScalingExp, 2.0, 0.05, 'Cubic control directional anisotropy O(k^2)')
  for (const row of p3.dispersionRows) {
    assert(row.omega1MassShellErr < 1e-13, `k=${row.kMag} KK mass shell err=${row.omega1MassShellErr}`)
    assert(row.omega1GroupVelAxis100 > 0 && row.omega1GroupVelAxis100 < 1, `k=${row.kMag} subluminal v_g=${row.omega1GroupVelAxis100}`)
    assert(row.d4AnisotropyRel < row.cubicAnisotropyRel, `k=${row.kMag} D4 strictly more isotropic than cubic`)
  }
  const row02 = at(p3.dispersionRows, 2)
  assert(row02.anisotropySuppressionRatio > 2000, `k=0.2 D4 suppression=${row02.anisotropySuppressionRatio}x`)

  logGate(
    'HCL-4',
    'Spatial O+(4,1) vs Spacetime SO+(3,1) Separation and Trapped 3D Husk Relativistic Dispersion',
    `traces 3!=2, O+(4,1) err=${sym.o41RadialWarpIsometryErr.toExponential(2)}, SO+(3,1) err=${sym.so31BoostIsometryErr.toExponential(2)}, conflation=${sym.crossMetricConflationErr.toFixed(2)}, D4 O(k^${p3.d4AnisotropyScalingExp.toFixed(3)}) vs cubic O(k^${p3.cubicAnisotropyScalingExp.toFixed(3)}) (${row02.anisotropySuppressionRatio.toFixed(0)}x at k=0.2)`,
    t4,
  )

  // ===============================================================================================
  // GATE 5: ZERO-DEPENDENCY RUST CRATE HYGIENE & < 1e-9 TS <-> RUST CROSS-PARITY
  // ===============================================================================================
  const t5 = performance.now()
  assert(existsSync(RUST_CARGO), 'Rust Cargo.toml exists')
  assert(existsSync(RUST_MAIN), 'Rust src/main.rs exists')
  assert(existsSync(RUST_SMOKE_JSON), 'Rust results-smoke.json exists')
  if (!ALLOW_SMOKE) {
    assert(existsSync(RUST_FULL_JSON), 'Rust results-full.json exists')
  }

  const cargoText = readFileSync(RUST_CARGO, 'utf8')
  const depsMatch = cargoText.match(/\[dependencies\]([\s\S]*?)(?:\n\[|$)/)
  assert(depsMatch !== null && depsMatch[1]!.trim() === '', 'Rust Cargo.toml has empty [dependencies]')
  const rustSrc = readFileSync(RUST_MAIN, 'utf8')
  assert(rustSrc.includes('#![forbid(unsafe_code)]'), 'Rust forbids unsafe_code')
  assert(!/\bunsafe\s*\{/.test(rustSrc), 'Rust contains 0 unsafe blocks')

  const primaryRustPath = ALLOW_SMOKE ? RUST_SMOKE_JSON : RUST_FULL_JSON
  const rustPrimary = JSON.parse(readFileSync(primaryRustPath, 'utf8')) as RustJson
  assert(rustPrimary.mode === activeMode, `Rust mode === ${activeMode}`)
  assert(rustPrimary.elapsedMs < 3000, `Rust elapsed ${rustPrimary.elapsedMs} ms < 3000 ms`)

  const PARITY_TOL = 1e-9
  assertRadialParity(p1.boundMatter, rustPrimary.part1.boundMatter, PARITY_TOL, 'boundMatter')
  assertRadialParity(p1.uvRadiation, rustPrimary.part1.uvRadiation, PARITY_TOL, 'uvRadiation')
  assertRadialParity(p1.ungappedControl, rustPrimary.part1.ungappedControl, PARITY_TOL, 'ungappedControl')
  assertClose(
    p1.realSpace3DHusk.lowEnergyFinalPHusk,
    rustPrimary.part1.realSpace3DHusk.lowEnergyFinalPHusk,
    PARITY_TOL,
    'realSpace3D lowEnergyFinalPHusk',
  )
  assertClose(
    p1.realSpace3DHusk.uvFinalPHusk,
    rustPrimary.part1.realSpace3DHusk.uvFinalPHusk,
    PARITY_TOL,
    'realSpace3D uvFinalPHusk',
  )
  assertClose(p1.tunnelingFittedKappa, rustPrimary.part1.tunnelingFittedKappa, PARITY_TOL, 'tunnelingFittedKappa')
  for (let i = 0; i < p1.tunnelingPoints.length; i++) {
    assertClose(
      at(p1.tunnelingPoints, i).logTransmission,
      at(rustPrimary.part1.tunnelingPoints, i).logTransmission,
      PARITY_TOL,
      `tunneling logT[${i}]`,
    )
  }

  assertFermionParity(p2.kinkFermion, rustPrimary.part2.kinkFermion, PARITY_TOL, 'kinkFermion')
  assertFermionParity(p2.antiKinkControl, rustPrimary.part2.antiKinkControl, PARITY_TOL, 'antiKinkControl')
  assertClose(
    p2.constantMassControl.periodicMinAbsEnergy,
    rustPrimary.part2.constantMassControl.periodicMinAbsEnergy,
    PARITY_TOL,
    'constantMass periodicMinAbsEnergy',
  )
  assertSturmLiouvilleParity(p2.warpedCellOperator, rustPrimary.part2.warpedCellOperator, PARITY_TOL, 'warpedCell')
  assertSturmLiouvilleParity(p2.flatCellControl, rustPrimary.part2.flatCellControl, PARITY_TOL, 'flatCell')
  assertSturmLiouvilleParity(
    p2.resolvedWarpedOperator,
    rustPrimary.part2.resolvedWarpedOperator,
    PARITY_TOL,
    'resolvedWarped',
  )
  assert(p2.gravityCrossover.length === rustPrimary.part2.gravityCrossover.length, 'gravityCrossover len')
  for (let i = 0; i < p2.gravityCrossover.length; i++) {
    const tg = at(p2.gravityCrossover, i)
    const rg = at(rustPrimary.part2.gravityCrossover, i)
    assertClose(tg.potentialSlope, rg.potentialSlope, PARITY_TOL, `grav[${i}] potentialSlope`)
    assertClose(tg.forceSlope, rg.forceSlope, PARITY_TOL, `grav[${i}] forceSlope`)
    assertClose(tg.yukawaRatio, rg.yukawaRatio, PARITY_TOL, `grav[${i}] yukawaRatio`)
  }
  assertClose(tb.deltaYuk10meV, rustPrimary.part2.torsionBalance.deltaYuk10meV, PARITY_TOL, 'deltaYuk10meV')
  assertClose(tb.mKk1TeV, rustPrimary.part2.torsionBalance.mKk1TeV, PARITY_TOL, 'mKk1TeV')
  assertClose(
    tb.flat1mmControlDeltaYuk,
    rustPrimary.part2.torsionBalance.flat1mmControlDeltaYuk,
    PARITY_TOL,
    'flat1mmControlDeltaYuk',
  )

  assertClose(sym.crossMetricConflationErr, rustPrimary.part3.symmetry.crossMetricConflationErr, PARITY_TOL, 'crossMetricConflationErr')
  assertClose(p3.d4AnisotropyScalingExp, rustPrimary.part3.d4AnisotropyScalingExp, PARITY_TOL, 'd4AnisotropyScalingExp')
  assertClose(p3.cubicAnisotropyScalingExp, rustPrimary.part3.cubicAnisotropyScalingExp, PARITY_TOL, 'cubicAnisotropyScalingExp')
  for (let i = 0; i < p3.dispersionRows.length; i++) {
    const td = at(p3.dispersionRows, i)
    const rd = at(rustPrimary.part3.dispersionRows, i)
    assertClose(td.d4AnisotropyRel, rd.d4AnisotropyRel, PARITY_TOL, `disp[${i}] d4AnisotropyRel`)
    assertClose(td.omega1Axis100, rd.omega1Axis100, PARITY_TOL, `disp[${i}] omega1Axis100`)
  }

  if (!ALLOW_SMOKE) {
    const rustSmoke = JSON.parse(readFileSync(RUST_SMOKE_JSON, 'utf8')) as RustJson
    assert(rustSmoke.mode === 'smoke' && rustSmoke.elapsedMs < 3000, 'Rust smoke JSON valid and fast')
    assert(rustSmoke.part1.boundMatter.finalPHusk > 0.995, 'Rust smoke bound matter trapped')
    assert(rustSmoke.part1.uvRadiation.finalPHusk < 0.05, 'Rust smoke UV radiation drained')
    assert(rustSmoke.part2.kinkFermion.boundModePresent, 'Rust smoke kink fermion bound')
  }

  logGate(
    'HCL-5',
    'Zero-Dependency Rust Crate Hygiene and < 1e-9 TS <-> Rust Cross-Parity',
    `mode=${activeMode}, Rust elapsed=${rustPrimary.elapsedMs.toFixed(2)} ms, 0 deps, 0 unsafe, exact parity across Parts 1 + 2 + 3`,
    t5,
  )

  // ===============================================================================================
  // GATE 6: CONSTRUCTIVE LEAN 4.35.0 GRADE-A HYGIENE & OPEN-SOURCE PRIVATE-LEAK SCAN
  // ===============================================================================================
  const t6 = performance.now()
  assert(existsSync(LEAN_PATH), 'Lean proof module exists')
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanLines = leanRaw.split('\n')
  assert(leanLines[0]?.trim() === 'module', 'Lean line 1 is `module`')
  const top60 = leanLines.slice(0, 60).join('\n')
  assert(top60.includes('Scope:'), 'Lean top 60 lines include Scope:')
  assert(top60.includes('Does not prove:'), 'Lean top 60 lines include Does not prove:')
  assert(leanRaw.includes('set_option autoImplicit false'), 'Lean sets autoImplicit false')
  assert(leanRaw.includes('@[expose] public section'), 'Lean uses @[expose] public section')

  const leanCode = stripLeanComments(leanRaw)
  for (const banned of [
    /\bsorry\b/,
    /\badmit\b/,
    /\baxiom\b/,
    /\bopaque\b/,
    /\bnative_decide\b/,
    /\bunsafe\b/,
    /\bimplemented_by\b/,
    /\bopen\s+Classical\b/,
    /^import\s+Mathlib\s*$/m,
    /^\s*(?:private\s+|protected\s+)?lemma\s+/m,
  ]) {
    assert(!banned.test(leanCode), `Lean hygiene bans ${banned.source}`)
  }

  const publicTheorems = [...leanCode.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1]!)
  const expectedTheorems = [
    'thm_hcl_evanescent_bulk_reflection_and_band_trichotomy',
    'thm_hcl_horosphere_port_split_and_selective_confinement',
    'thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability',
    'thm_hcl_yukawa_kk_tower_ir_newton_convergence',
    'thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation',
  ]
  assert(
    publicTheorems.length === 5 && expectedTheorems.every((t) => publicTheorems.includes(t)),
    `Lean declares exact 5 headline theorems (got ${publicTheorems.join(', ')})`,
  )

  const privateRules: readonly RegExp[] = [
    /\/(Us[e]rs|ho[m]e)\/[A-Za-z0-9._-]+\//,
    /\bno[t]e\/pro[j]ect\//,
    /\bba[s]e\/cr[e]w\//,
    /\b[A-Za-z0-9_-]+\.work[t]ree\//,
    /\blap[t]ops?\b/i,
    /\b[A-Za-z0-9-]+\.loc[a]l\b/,
  ]
  const filesToScan = [
    TS_ENGINE_PATH,
    RUST_CARGO,
    RUST_MAIN,
    LEAN_PATH,
    THIS_PATH,
    ...(existsSync(NOTE_PATH) ? [NOTE_PATH] : []),
  ]
  for (const fp of filesToScan) {
    const txt = readFileSync(fp, 'utf8')
    for (const rule of privateRules) {
      assert(!rule.test(txt), `Private leak rule ${rule.source} hit in ${fp}`)
    }
  }
  const tsEngineTxt = readFileSync(TS_ENGINE_PATH, 'utf8')
  assert(!/\bMath\.random\b/.test(tsEngineTxt), 'TS engine has zero Math.random calls')
  if (existsSync(NOTE_PATH)) {
    const noteTxt = readFileSync(NOTE_PATH, 'utf8')
    assert(!/[—–;]/.test(noteTxt), 'Dossier note contains zero em-dashes, en-dashes, or semicolons')
  }

  logGate(
    'HCL-6',
    'Constructive Lean 4.35.0 Grade-A Static Hygiene (5 Headlines) and Open-Source Leak Scan',
    `5/5 thm_hcl_* headlines, 0 forbidden tokens, 0 private leaks across ${filesToScan.length} files`,
    t6,
  )

  // ===============================================================================================
  // GATE 7: 10/10 LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANTS KILLED VIA runMutantSuite
  // ===============================================================================================
  const t7 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'HCL-M01',
      name: 'ungapped_bulk_destroys_matter_confinement',
      description: 'Turning off bulk impedance gap (m_bulk = 0) collapses low-energy P_husk < 0.05',
      run: () => {
        const bad = runRadialConfinementEvolution('mutant_ungapped', {
          dMax: 44,
          ticksT: 50,
          dt: 0.5,
          m0: 1.0,
          jLat: 0.5,
          jEff: 0.5,
          gCoup: 0.18,
          mBulk: 0.0,
          huskMomentum: [0, 0, 0],
        })
        assertMutantRejected(() => bad.finalPHusk > 0.995 && bad.isSubGap, 'HCL-M01')
      },
    },
    {
      id: 'HCL-M02',
      name: 'non_unitary_propagator_breaks_unitarity_and_norm',
      description: 'Damped propagator (0.96x) violates ||U^dag U - I|| < 1e-13 and norm conservation',
      run: () => {
        const bad = runRadialConfinementEvolution('mutant_nonunitary', {
          dMax: 32,
          ticksT: 30,
          dt: 0.5,
          m0: 1.0,
          jLat: 0.5,
          jEff: 0.5,
          gCoup: 0.18,
          mBulk: 6.0,
          huskMomentum: [0, 0, 0],
          corruptNonUnitary: true,
        })
        assertNumericMutantRejected(bad.unitaryErr, 0, 1e-4, 'HCL-M02-unitary')
        assertNumericMutantRejected(bad.maxNormDrift, 0, 1e-4, 'HCL-M02-norm')
      },
    },
    {
      id: 'HCL-M03',
      name: 'shallow_bulk_wall_triggers_uv_poincare_revival',
      description: 'Truncating bulk to shallow D_max = 8 triggers strong late UV Poincare revival',
      run: () => {
        const bad = runRadialConfinementEvolution('mutant_shallow_wall', {
          dMax: 8,
          ticksT: 60,
          dt: 0.5,
          m0: 1.0,
          jLat: 0.5,
          jEff: 0.5,
          gCoup: 0.18,
          mBulk: 6.0,
          huskMomentum: [Math.PI, Math.PI, Math.PI],
        })
        assertNumericMutantRejected(bad.maxLateRevival, 0, 1e-2, 'HCL-M03')
      },
    },
    {
      id: 'HCL-M04',
      name: 'zero_gap_barrier_destroys_tunneling_suppression',
      description: 'Setting barrier gap m_bulk = 0 gives resonant transmission T_tun(12) ~ 1 instead of < 1e-20',
      run: () => {
        const bad = computeFiniteBarrierTunneling([2, 4, 6, 8, 12], 1.0, 0.0, 0.5)
        assertMutantRejected(() => at(bad.points, 4).transmission < 1e-10, 'HCL-M04')
      },
    },
    {
      id: 'HCL-M05',
      name: 'wrong_sign_mass_eliminates_husk_fermion',
      description: 'Replacing kink with wrong-sign constant mass -m_0 pushes fermion off the 3D husk (norm < 1e-10)',
      run: () => {
        const bad = runDomainWallFermionCase('mutant_wrong_sign', 14, 2.0, 1.0, 'wrongSignConstant')
        assertMutantRejected(
          () => bad.boundModePresent && bad.zeroModeHuskFractionLe3 > 0.99,
          'HCL-M05',
        )
      },
    },
    {
      id: 'HCL-M06',
      name: 'constant_mass_no_kink_eliminates_husk_zero_mode',
      description: 'Removing domain-wall kink (constant m_0 = 2.0) eliminates husk localization and opens periodic gap',
      run: () => {
        const bad = runConstantMassFermionControl(14, 2.0)
        assertMutantRejected(
          () => bad.openBoundaryHuskFractionLe3 > 0.99 || bad.periodicMinAbsEnergy < 1e-3,
          'HCL-M06',
        )
      },
    },
    {
      id: 'HCL-M07',
      name: 'unwarped_flat_extra_dim_collapses_kk_gap',
      description: 'Setting lambda_warp = 1.0 collapses O(1) KK mass gap to pi / D_max and diverges geometric sum',
      run: () => {
        const bad = runWarpedSturmLiouville('mutant_flat', 24, 1.0, 1.0)
        assertMutantRejected(
          () => bad.report.firstKkMass > 1.5 && bad.report.discreteGeometricSum < 2.0,
          'HCL-M07',
        )
      },
    },
    {
      id: 'HCL-M08',
      name: 'large_flat_1mm_extra_dim_violates_torsion_balance',
      description: 'Un-warped 1 mm extra dimension produces delta_Yuk(50 um) > 10, violating torsion-balance bounds',
      run: () => {
        const flat = runWarpedSturmLiouville('mutant_1mm_flat', 14, 1.0, 1.0)
        const phi0Sq = at(flat.phiBraneSq, 0)
        const m1 = flat.report.firstKkMass
        let deltaYuk = 0
        for (let n = 1; n < flat.kkMasses.length; n++) {
          const rhoN = at(flat.kkMasses, n) / m1
          const alphaN = at(flat.phiBraneSq, n) / phi0Sq
          deltaYuk += alphaN * Math.exp(-rhoN * 0.05)
        }
        assertMutantRejected(() => deltaYuk < 0.1, 'HCL-M08')
      },
    },
    {
      id: 'HCL-M09',
      name: 'swapped_metric_signature_breaks_so31_boost',
      description: 'Applying SO+(3,1) boost to wrong-signature metric diag(+1,+1,+1,-1) fails isometry',
      run: () => {
        const bad = runPart3SymmetryAndDispersion(2.35, true)
        assertNumericMutantRejected(bad.symmetry.so31BoostIsometryErr, 0, 1e-3, 'HCL-M09')
      },
    },
    {
      id: 'HCL-M10',
      name: 'cubic_husk_fails_d4_quartic_lorentz_isotropy',
      description: 'Replacing D4-projected husk symbol with pure cubic symbol degrades anisotropy from O(k^4) to O(k^2)',
      run: () => {
        const k1 = 0.05
        const k2 = 0.2
        const s1 = k1 / Math.sqrt(3)
        const s2 = k2 / Math.sqrt(3)
        const aCub1 = Math.abs(Math.sqrt(cubicSymbol([k1, 0, 0])) - Math.sqrt(cubicSymbol([s1, s1, s1]))) / Math.sqrt(cubicSymbol([k1, 0, 0]))
        const aCub2 = Math.abs(Math.sqrt(cubicSymbol([k2, 0, 0])) - Math.sqrt(cubicSymbol([s2, s2, s2]))) / Math.sqrt(cubicSymbol([k2, 0, 0]))
        const cubExp = Math.log(aCub2 / aCub1) / Math.log(k2 / k1)
        const aD4 = Math.abs(Math.sqrt(d4ProjectedSymbol([k2, 0, 0])) - Math.sqrt(d4ProjectedSymbol([s2, s2, s2]))) / Math.sqrt(d4ProjectedSymbol([k2, 0, 0]))
        assertNumericMutantRejected(cubExp, 4.0, 0.5, 'HCL-M10-exp')
        assertMutantRejected(() => aCub2 <= 10 * aD4, 'HCL-M10-ratio')
      },
    },
  ]

  const mSummary = await runMutantSuite(mutants)
  assert(mSummary.total === 10, `Expected 10 mutants, got ${mSummary.total}`)
  assert(
    mSummary.killed === 10 && mSummary.survived === 0,
    `Mutants failed: killed=${mSummary.killed}/${mSummary.total} (${mSummary.results
      .filter((r) => !r.killed)
      .map((r) => `${r.id}: ${r.reason}`)
      .join(', ')})`,
  )
  logGate(
    'HCL-7',
    'Live Perturbed-Computation Negative-Control Mutant Suite',
    `${mSummary.killed}/${mSummary.total} live mutants killed (0 survived)`,
    t7,
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall budget exceeded: ${wallMs.toFixed(1)} ms >= ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS budget exceeded: ${(rssBytes / 1048576).toFixed(1)} MB`)

  console.log(
    `\nALL 7/7 GATES PASSED (mode=${activeMode}) | checks=${checks} | mutants=${mSummary.killed}/${mSummary.total} | wall=${wallMs.toFixed(1)} ms | rss=${(rssBytes / 1048576).toFixed(1)} MB`,
  )
}

await main()

export {}
