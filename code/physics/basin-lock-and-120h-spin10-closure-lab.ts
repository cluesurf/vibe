// =================================================================================================
// DYNAMICAL MODULAR BASIN LOCK, CANONICAL 120_H SPIN(10) CLOSURE, & D_4 THETA ORIGIN LABORATORY
//   Test 1 — Zero-Continuous-Parameter SL(2, Z) Dynamical Basin Lock for 17-Obs Spin(10) Vacua
//   Test 2 — Canonical Spin(10) Antisymmetric 120_H + Native phi^{-2} Bulk Warp on All 17 Obs
//   Test 3 — Microscopic Origin of W = S P(u) / eta^6 from D_4 / F_4 (24-Cell) Theta Geometry
// =================================================================================================
//
// Strictly deterministic (zero Math.random / PRNGs), zero external npm deps, strict TypeScript.
// =================================================================================================

import {
  FLAVOR_ANCHORS,
  IMAGINARY_I,
  OMEGA_C,
  ONE_C,
  ZERO_C,
  absC,
  addC,
  addComplexScaledMat3,
  addMat3,
  applyKahlerAndGoldenWarp,
  argC,
  buildUnified16AntisymmetricMatrix,
  buildUnified16SymmetricMatrix,
  certifyGlobalInteriorVacua,
  clampO1,
  complex,
  computeRunningTargets,
  divC,
  evaluateComplete2TForms,
  evaluateLeptonFromMajorana,
  evaluateModularBaseForms,
  evaluateQuarkObservables,
  expC,
  invMat3,
  mulC,
  mulMat3,
  negC,
  nelderMead,
  normSqC,
  o1Penalty,
  polarC,
  powIntC,
  relativeDiffMat3,
  scaleC,
  scaleRealMat3,
  subC,
  svd3x3RightUnitary,
  transposeMat3,
  type Complete2TModularForms,
  type ComplexNumber,
  type LeptonObservables6,
  type Matrix3C,
  type ModularBaseForms,
  type QuarkObservables8,
  type RunningFlavorTargets,
} from './wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts'

export type { ComplexNumber, RunningFlavorTargets }

// Target 17-obs Spin(10) basins identified in wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts
export const TARGET_BASIN_A3_17_3: ComplexNumber = complex(-0.45232, 1.18621)
export const TARGET_BASIN_A3_17_9: ComplexNumber = complex(-0.49500, 1.11684)

const IDENTITY_MAT3: Matrix3C = [
  [ONE_C, ZERO_C, ZERO_C],
  [ZERO_C, ONE_C, ZERO_C],
  [ZERO_C, ZERO_C, ONE_C],
]

function sqrtPrincipalC(value: ComplexNumber): ComplexNumber {
  const radius = absC(value)
  const halfAngle = 0.5 * argC(value)
  const rootMag = Math.sqrt(radius)
  return complex(rootMag * Math.cos(halfAngle), rootMag * Math.sin(halfAngle))
}

function isInsideFundamentalDomain(tau: ComplexNumber, margin = 1e-6): boolean {
  if (tau.imaginary <= 0.865) return false
  if (tau.real < -0.5 - margin || tau.real > 0.5 + margin) return false
  if (tau.real * tau.real + tau.imaginary * tau.imaginary < 1 - margin) return false
  return true
}

function numericHessian2x2(
  tau: ComplexNumber,
  potentialFn: (point: ComplexNumber) => number,
): {
  readonly hxx: number
  readonly hyy: number
  readonly hxy: number
  readonly minEigenvalue: number
  readonly maxEigenvalue: number
  readonly positiveDefinite: boolean
} {
  const step = 1e-5
  const v0 = potentialFn(tau)
  const hxx =
    (potentialFn(complex(tau.real + step, tau.imaginary)) -
      2 * v0 +
      potentialFn(complex(tau.real - step, tau.imaginary))) /
    (step * step)
  const hyy =
    (potentialFn(complex(tau.real, tau.imaginary + step)) -
      2 * v0 +
      potentialFn(complex(tau.real, tau.imaginary - step))) /
    (step * step)
  const hxy =
    (potentialFn(complex(tau.real + step, tau.imaginary + step)) -
      potentialFn(complex(tau.real + step, tau.imaginary - step)) -
      potentialFn(complex(tau.real - step, tau.imaginary + step)) +
      potentialFn(complex(tau.real - step, tau.imaginary - step))) /
    (4 * step * step)
  const trace = hxx + hyy
  const det = hxx * hyy - hxy * hxy
  const disc = Math.sqrt(Math.max(0, trace * trace - 4 * det))
  const minEigenvalue = 0.5 * (trace - disc)
  const maxEigenvalue = 0.5 * (trace + disc)
  return {
    hxx,
    hyy,
    hxy,
    minEigenvalue,
    maxEigenvalue,
    positiveDefinite: Number.isFinite(minEigenvalue) && minEigenvalue > 0 && det > 0,
  }
}

// =================================================================================================
// TEST 1: ZERO-CONTINUOUS-PARAMETER SL(2, Z) DYNAMICAL BASIN LOCK
// =================================================================================================

interface PrecomputedDomainSample {
  readonly tau: ComplexNumber
  readonly mf: ModularBaseForms
  readonly u: ComplexNumber
  readonly du: ComplexNumber
  readonly dE4: ComplexNumber
  readonly dE6: ComplexNumber
  readonly etaInv2: ComplexNumber
  readonly eK: number
  readonly kT: ComplexNumber
  readonly kTTInv: number
  readonly isInterior: boolean
}

function buildFundamentalDomainGrid(): readonly PrecomputedDomainSample[] {
  const samples: PrecomputedDomainSample[] = []
  const reCount = 32
  const imValues: number[] = []
  for (let i = 0; i <= 36; i += 1) {
    imValues.push(0.8660254 + (1.75 - 0.8660254) * (i / 36))
  }
  for (let i = 1; i <= 10; i += 1) {
    imValues.push(1.75 + (3.5 - 1.75) * (i / 10))
  }

  const pushSample = (tau: ComplexNumber): void => {
    const mf = evaluateModularBaseForms(tau)
    const { e2, e4, e6, eta } = mf
    const dE4 = scaleC(subC(mulC(e2, e4), e6), 1 / 3)
    const dE6 = scaleC(subC(mulC(e2, e6), mulC(e4, e4)), 0.5)
    const inv1728Eta24 = divC(ONE_C, scaleC(powIntC(eta, 24), 1728))
    const e4Sq = mulC(e4, e4)
    const u = mulC(mulC(e4Sq, e4), inv1728Eta24)
    const du = mulC(negC(mulC(e6, e4Sq)), inv1728Eta24)
    const etaInv2 = divC(ONE_C, mulC(eta, eta))
    const twoY = 2 * tau.imaginary
    const eK = Math.pow(twoY, -3)
    const kT = complex(0, 3 / twoY)
    const kTTInv = (twoY * twoY) / 3
    const radiusSq = tau.real * tau.real + tau.imaginary * tau.imaginary
    const isInterior = Math.abs(tau.real) > 0.015 && Math.abs(tau.real) < 0.492 && radiusSq > 1.008 && tau.imaginary < 3.0
    samples.push({ tau, mf, u, du, dE4, dE6, etaInv2, eK, kT, kTTInv, isInterior })
  }

  pushSample(IMAGINARY_I)
  pushSample(OMEGA_C)
  pushSample(complex(0.5, 0.5 * Math.sqrt(3)))
  for (let k = 1; k < 12; k += 1) {
    const angle = Math.PI / 3 + ((Math.PI / 3) * k) / 12
    pushSample(complex(Math.cos(angle), Math.sin(angle)))
  }

  for (const im of imValues) {
    for (let rIdx = 0; rIdx <= reCount; rIdx += 1) {
      const re = -0.5 + rIdx / reCount
      if (re * re + im * im < 1 - 1e-9) continue
      pushSample(complex(re, im))
    }
  }

  return samples
}

export function evaluateStabilizerPolyPotential(
  tau: ComplexNumber,
  coeffs: readonly number[],
): number {
  const mf = evaluateModularBaseForms(tau)
  const u = scaleC(mf.jFromEta, 1 / 1728)
  let poly = ZERO_C
  let uPow = ONE_C
  for (let k = 0; k < coeffs.length; k += 1) {
    if (coeffs[k]! !== 0) poly = addC(poly, scaleC(uPow, coeffs[k]!))
    uPow = mulC(uPow, u)
  }
  const eta12Sq = Math.pow(normSqC(mf.eta), 6)
  const eK = Math.pow(2 * tau.imaginary, -3)
  return (eK * normSqC(poly)) / eta12Sq
}

export function evaluateSugraModularPotential(
  tau: ComplexNumber,
  mPower: number,
  nPower: number,
  polyCoeffs: readonly number[],
): number {
  const mf = evaluateModularBaseForms(tau)
  const { e2, e4, e6, eta } = mf
  const dE4 = scaleC(subC(mulC(e2, e4), e6), 1 / 3)
  const dE6 = scaleC(subC(mulC(e2, e6), mulC(e4, e4)), 0.5)
  const inv1728Eta24 = divC(ONE_C, scaleC(powIntC(eta, 24), 1728))
  const e4Sq = mulC(e4, e4)
  const u = mulC(mulC(e4Sq, e4), inv1728Eta24)
  const du = mulC(negC(mulC(e6, e4Sq)), inv1728Eta24)
  return evaluateSugraModularPotentialFromSample(
    {
      tau,
      mf,
      u,
      du,
      dE4,
      dE6,
      etaInv2: divC(ONE_C, mulC(eta, eta)),
      eK: Math.pow(2 * tau.imaginary, -3),
      kT: complex(0, 3 / (2 * tau.imaginary)),
      kTTInv: (4 * tau.imaginary * tau.imaginary) / 3,
      isInterior: true,
    },
    mPower,
    nPower,
    polyCoeffs,
  )
}

function evaluateSugraModularPotentialFromSample(
  sample: PrecomputedDomainSample,
  mPower: number,
  nPower: number,
  polyCoeffs: readonly number[],
): number {
  const { mf, u, du, dE4, dE6, etaInv2, eK, kT, kTTInv } = sample
  const { e2, e4, e6 } = mf
  const pEta = 6 + 12 * mPower + 8 * nPower
  const etaInvP = powIntC(etaInv2, pEta / 2)
  const e6m = powIntC(e6, mPower)
  const e4n = powIntC(e4, nPower)
  const hBase = mulC(e6m, e4n)

  const dE6m = mPower > 0 ? scaleC(mulC(powIntC(e6, mPower - 1), dE6), mPower) : ZERO_C
  const dE4n = nPower > 0 ? scaleC(mulC(powIntC(e4, nPower - 1), dE4), nPower) : ZERO_C
  const dHBase = addC(mulC(dE6m, e4n), mulC(e6m, dE4n))

  let poly = ZERO_C
  let dPolyDu = ZERO_C
  let uPow = ONE_C
  for (let k = 0; k < polyCoeffs.length; k += 1) {
    const ck = polyCoeffs[k]!
    if (ck !== 0) {
      poly = addC(poly, scaleC(uPow, ck))
      if (k >= 1) {
        const uPowPrev = k === 1 ? ONE_C : powIntC(u, k - 1)
        dPolyDu = addC(dPolyDu, scaleC(uPowPrev, k * ck))
      }
    }
    uPow = mulC(uPow, u)
  }
  const dPoly = mulC(dPolyDu, du)

  const h = mulC(hBase, poly)
  const dH = addC(mulC(dHBase, poly), mulC(hBase, dPoly))
  const alpha = pEta / 24
  const w = mulC(h, etaInvP)
  const dW = mulC(subC(dH, scaleC(mulC(h, e2), alpha)), etaInvP)
  const wTau = mulC(complex(0, 2 * Math.PI), dW)
  const covariantDW = addC(wTau, mulC(kT, w))
  return eK * (kTTInv * normSqC(covariantDW) - 3 * normSqC(w))
}

export function evaluateEisensteinCombPotential(
  tau: ComplexNumber,
  aCoeff: number,
  bCoeff: number,
  cCoeff: number,
  etaPower: number,
): number {
  const mf = evaluateModularBaseForms(tau)
  const { e2, e4, e6, eta } = mf
  const dE4 = scaleC(subC(mulC(e2, e4), e6), 1 / 3)
  const dE6 = scaleC(subC(mulC(e2, e6), mulC(e4, e4)), 0.5)

  const e4Sq = mulC(e4, e4)
  const e4Cubed = mulC(e4Sq, e4)
  const e6Sq = mulC(e6, e6)

  let h = addC(scaleC(e4Cubed, aCoeff), scaleC(e6Sq, bCoeff))
  let dH = addC(scaleC(mulC(e4Sq, dE4), 3 * aCoeff), scaleC(mulC(e6, dE6), 2 * bCoeff))

  if (cCoeff !== 0) {
    const e4Half = sqrtPrincipalC(e4)
    const e4ThreeHalves = mulC(e4, e4Half)
    const termC = mulC(e4ThreeHalves, e6)
    const dE4ThreeHalves = scaleC(mulC(e4Half, dE4), 1.5)
    const dTermC = addC(mulC(dE4ThreeHalves, e6), mulC(e4ThreeHalves, dE6))
    h = addC(h, scaleC(termC, cCoeff))
    dH = addC(dH, scaleC(dTermC, cCoeff))
  }

  const etaInvP = divC(ONE_C, powIntC(eta, etaPower))
  const alpha = etaPower / 24
  const w = mulC(h, etaInvP)
  const dW = mulC(subC(dH, scaleC(mulC(h, e2), alpha)), etaInvP)
  const wTau = mulC(complex(0, 2 * Math.PI), dW)
  const twoY = 2 * tau.imaginary
  const eK = Math.pow(twoY, -3)
  const kT = complex(0, 3 / twoY)
  const kTTInv = (twoY * twoY) / 3
  const covariantDW = addC(wTau, mulC(kT, w))
  return eK * (kTTInv * normSqC(covariantDW) - 3 * normSqC(w))
}

export function evaluateRacetrackPotential(
  tau: ComplexNumber,
  coeffA: number,
  dualCoxeter1: number,
  coeffB: number,
  dualCoxeter2: number,
): number {
  const mf = evaluateModularBaseForms(tau)
  const { e2, eta } = mf
  const twoPiI = complex(0, 2 * Math.PI)
  const exp1 = expC(scaleC(mulC(twoPiI, tau), 1 / dualCoxeter1))
  const exp2 = expC(scaleC(mulC(twoPiI, tau), 1 / dualCoxeter2))
  const term1 = scaleC(exp1, coeffA)
  const term2 = scaleC(exp2, coeffB)
  const numerator = addC(term1, term2)
  const dNumeratorDtau = mulC(
    twoPiI,
    addC(scaleC(term1, 1 / dualCoxeter1), scaleC(term2, 1 / dualCoxeter2)),
  )
  const etaInv6 = divC(ONE_C, powIntC(eta, 6))
  const w = mulC(numerator, etaInv6)
  const dEtaInv6Dtau = mulC(complex(0, -0.5 * Math.PI), mulC(e2, etaInv6))
  const wTau = addC(mulC(dNumeratorDtau, etaInv6), mulC(numerator, dEtaInv6Dtau))
  const twoY = 2 * tau.imaginary
  const eK = Math.pow(twoY, -3)
  const kT = complex(0, 3 / twoY)
  const kTTInv = (twoY * twoY) / 3
  const covariantDW = addC(wTau, mulC(kT, w))
  return eK * (kTTInv * normSqC(covariantDW) - 3 * normSqC(w))
}

function solveTauFromTargetU(targetU: ComplexNumber, initialTau: ComplexNumber): ComplexNumber | null {
  let tau = initialTau
  for (let iter = 0; iter < 25; iter += 1) {
    if (!Number.isFinite(tau.real) || !Number.isFinite(tau.imaginary) || tau.imaginary < 0.7) return null
    const mf = evaluateModularBaseForms(tau)
    const u = scaleC(mf.jFromEta, 1 / 1728)
    const diff = subC(u, targetU)
    if (absC(diff) < 1e-14) break
    const duDtau = mulC(complex(0, -2 * Math.PI), mulC(divC(mf.e6, mf.e4), u))
    if (absC(duDtau) < 1e-18) return null
    const step = divC(diff, duDtau)
    const stepMag = absC(step)
    const damped = stepMag > 0.15 ? scaleC(step, 0.15 / stepMag) : step
    tau = subC(tau, damped)
  }
  for (let guard = 0; guard < 12; guard += 1) {
    while (tau.real < -0.5) tau = complex(tau.real + 1, tau.imaginary)
    while (tau.real > 0.5) tau = complex(tau.real - 1, tau.imaginary)
    const r2 = tau.real * tau.real + tau.imaginary * tau.imaginary
    if (r2 < 1 - 1e-12) {
      tau = divC(negC(ONE_C), tau)
    } else {
      break
    }
  }
  const finalU = scaleC(evaluateModularBaseForms(tau).jFromEta, 1 / 1728)
  if (absC(subC(finalU, targetU)) > 1e-10) return null
  return tau
}

function measureSl2zPotentialError(
  potentialFn: (tau: ComplexNumber) => number,
  probe: ComplexNumber = complex(0.27, 1.31),
): { readonly errS: number; readonly errT: number; readonly maxErr: number } {
  const v0 = potentialFn(probe)
  const vS = potentialFn(divC(negC(ONE_C), probe))
  const vT = potentialFn(addC(probe, ONE_C))
  const denom = Math.max(Math.abs(v0), 1e-12)
  const errS = Math.abs(vS - v0) / denom
  const errT = Math.abs(vT - v0) / denom
  return { errS, errT, maxErr: Math.max(errS, errT) }
}

export interface StabilizerMinkowskiVacuumRow {
  readonly formula: string
  readonly coeffs: readonly number[]
  readonly degree: number
  readonly hasCompetingBoundaryRoot: boolean
  readonly tauRe: number
  readonly tauIm: number
  readonly uRe: number
  readonly uIm: number
  readonly distToA3173: number
  readonly distToA3179: number
  readonly vAtMin: number
  readonly vAtI: number
  readonly vAtOmega: number
  readonly domainGridMinOutsideBall: number
  readonly hessianMinEig: number
  readonly positiveDefinite: boolean
  readonly strictGlobalMin: boolean
  readonly sl2zErr: number
}

export interface SugraGlobalVacuumRow {
  readonly formula: string
  readonly mPower: number
  readonly nPower: number
  readonly polyCoeffs: readonly number[]
  readonly vacuumClass: 'MINKOWSKI' | 'DE_SITTER' | 'ADS_GLOBAL_INTERIOR' | 'BOUNDARY_OR_LOCAL'
  readonly tauRe: number
  readonly tauIm: number
  readonly uRe: number
  readonly uIm: number
  readonly distToA3173: number
  readonly distToA3179: number
  readonly vAtMin: number
  readonly vAtI: number
  readonly vAtOmega: number
  readonly vAtCusp: number
  readonly vDomainGridMin: number
  readonly hessianMinEig: number
  readonly positiveDefinite: boolean
  readonly strictGlobalMin: boolean
  readonly sl2zErr: number
  readonly upliftedTauRe: number | null
  readonly upliftedTauIm: number | null
  readonly upliftedDsV: number | null
}

export interface EisensteinWeightAuditRow {
  readonly label: string
  readonly formula: string
  readonly modularWeight: number
  readonly errS: number
  readonly errT: number
  readonly monodromyAroundOmegaErr: number
  readonly validSl2zWeightMinus3: boolean
  readonly globalMinLocation: string
  readonly globalMinV: number
  readonly verdict: string
}

export interface RacetrackAuditRow {
  readonly label: string
  readonly dualCoxeter1: number
  readonly dualCoxeter2: number
  readonly coeffA: number
  readonly coeffB: number
  readonly errS: number
  readonly errT: number
  readonly congruenceShiftLcm: number
  readonly errCongruenceT: number
  readonly localMinTauRe: number
  readonly localMinTauIm: number
  readonly localMinV: number
  readonly hessianMinEig: number
  readonly verdict: string
}

export interface Test1BasinLockResult {
  readonly targetA3173U: ComplexNumber
  readonly targetA3179U: ComplexNumber
  readonly domainSampleCount: number
  readonly stabilizerQuadraticsScanned: number
  readonly stabilizerCubicsScanned: number
  readonly topStabilizerVacua: readonly StabilizerMinkowskiVacuumRow[]
  readonly closestStabilizerForA3173: StabilizerMinkowskiVacuumRow
  readonly cleanestStabilizerForA3173: StabilizerMinkowskiVacuumRow
  readonly bestStabilizerForA3179: StabilizerMinkowskiVacuumRow
  readonly tauMinkowskiControl: StabilizerMinkowskiVacuumRow
  readonly sugraCandidatesScanned: number
  readonly topSugraGlobalVacua: readonly SugraGlobalVacuumRow[]
  readonly bestSugraGlobalForA3173: SugraGlobalVacuumRow
  readonly refinedPureSugraGlobalDsOrMinkowskiCount: number
  readonly eisensteinWeightAudit: readonly EisensteinWeightAuditRow[]
  readonly racetrackAudit: readonly RacetrackAuditRow[]
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const r = x % y
    x = y
    y = r
  }
  return x
}

function lcmInt(a: number, b: number): number {
  return Math.abs(a * b) / gcdInt(a, b)
}

function formatPolyU(coeffs: readonly number[]): string {
  const parts: string[] = []
  for (let k = 0; k < coeffs.length; k += 1) {
    const c = coeffs[k]!
    if (c === 0) continue
    const absCVal = Math.abs(c)
    const sign = c < 0 ? (parts.length === 0 ? '-' : ' - ') : parts.length === 0 ? '' : ' + '
    const varPart = k === 0 ? '' : k === 1 ? 'u' : `u^${k}`
    const coeffPart = k === 0 || absCVal !== 1 ? `${absCVal}` : ''
    parts.push(`${sign}${coeffPart}${varPart}`)
  }
  return parts.length > 0 ? parts.join('') : '0'
}

export function runTest1BasinLockScan(): Test1BasinLockResult {
  const domainGrid = buildFundamentalDomainGrid()
  const targetA3173U = scaleC(evaluateModularBaseForms(TARGET_BASIN_A3_17_3).jFromEta, 1 / 1728)
  const targetA3179U = scaleC(evaluateModularBaseForms(TARGET_BASIN_A3_17_9).jFromEta, 1 / 1728)

  // -----------------------------------------------------------------------------------------------
  // 1A: Stabilizer Minkowski Family W = S * (a + b u + c u^2 + d u^3) / eta(tau)^6
  // -----------------------------------------------------------------------------------------------
  const rawQuadCands: {
    readonly coeffs: readonly number[]
    readonly rootU: ComplexNumber
    readonly uDist3: number
    readonly uDist9: number
  }[] = []
  let stabilizerQuadraticsScanned = 0

  for (let a = 1; a <= 6; a += 1) {
    for (let c = 1; c <= 12; c += 1) {
      for (let b = -6; b <= 10; b += 1) {
        if (gcdInt(gcdInt(a, b), c) !== 1) continue
        stabilizerQuadraticsScanned += 1
        const disc = b * b - 4 * a * c
        if (disc >= 0) continue
        const rootU = complex(-b / (2 * c), Math.sqrt(-disc) / (2 * c))
        const uDist3 = absC(subC(rootU, targetA3173U))
        const uDist9 = absC(subC(rootU, targetA3179U))
        const isControl = a === 1 && b === 0 && c === 4
        if (isControl || uDist3 < 0.25 || uDist9 < 0.14) {
          rawQuadCands.push({ coeffs: [a, b, c], rootU, uDist3, uDist9 })
        }
      }
    }
  }

  const certifyStabilizerCandidate = (
    coeffs: readonly number[],
    rootU: ComplexNumber,
    hasCompetingBoundaryRoot: boolean,
  ): StabilizerMinkowskiVacuumRow | null => {
    const seedCandidates = [
      TARGET_BASIN_A3_17_3,
      TARGET_BASIN_A3_17_9,
      complex(-0.342, 1.126),
      complex(-0.42, 1.09),
      complex(-0.25, 1.35),
      complex(-0.48, 0.95),
    ]
    let tauStar: ComplexNumber | null = null
    for (const s of seedCandidates) {
      const solved = solveTauFromTargetU(rootU, s)
      if (solved && solved.real <= 1e-6 && isInsideFundamentalDomain(solved)) {
        tauStar = solved
        break
      }
    }
    if (!tauStar) return null

    const pot = (t: ComplexNumber) => evaluateStabilizerPolyPotential(t, coeffs)
    const vAtMin = pot(tauStar)
    const vAtI = pot(IMAGINARY_I)
    const vAtOmega = pot(OMEGA_C)
    const hess = numericHessian2x2(tauStar, pot)
    const sl2z = measureSl2zPotentialError(pot)

    let domainGridMinOutsideBall = Number.POSITIVE_INFINITY
    for (const sample of domainGrid) {
      const dPhys = absC(subC(sample.tau, tauStar))
      const dConj = absC(subC(sample.tau, complex(-tauStar.real, tauStar.imaginary)))
      if (dPhys < 0.05 || dConj < 0.05) continue
      const u = sample.u
      let poly = ZERO_C
      let uPow = ONE_C
      for (let k = 0; k < coeffs.length; k += 1) {
        if (coeffs[k]! !== 0) poly = addC(poly, scaleC(uPow, coeffs[k]!))
        uPow = mulC(uPow, u)
      }
      const val = (sample.eK * normSqC(poly)) / Math.pow(normSqC(sample.mf.eta), 6)
      if (val < domainGridMinOutsideBall) domainGridMinOutsideBall = val
    }

    const strictGlobalMin =
      vAtMin < 1e-22 &&
      hess.positiveDefinite &&
      (!hasCompetingBoundaryRoot ? domainGridMinOutsideBall > 1e-4 : true) &&
      sl2z.maxErr < 1e-11

    return {
      formula: `W = S (${formatPolyU(coeffs)}) / eta^6`,
      coeffs,
      degree: coeffs.length - 1,
      hasCompetingBoundaryRoot,
      tauRe: tauStar.real,
      tauIm: tauStar.imaginary,
      uRe: rootU.real,
      uIm: rootU.imaginary,
      distToA3173: absC(subC(tauStar, TARGET_BASIN_A3_17_3)),
      distToA3179: absC(subC(tauStar, TARGET_BASIN_A3_17_9)),
      vAtMin,
      vAtI,
      vAtOmega,
      domainGridMinOutsideBall,
      hessianMinEig: hess.minEigenvalue,
      positiveDefinite: hess.positiveDefinite,
      strictGlobalMin,
      sl2zErr: sl2z.maxErr,
    }
  }

  const certifiedQuads: StabilizerMinkowskiVacuumRow[] = []
  for (const cand of rawQuadCands) {
    const row = certifyStabilizerCandidate(cand.coeffs, cand.rootU, false)
    if (row) certifiedQuads.push(row)
  }

  let stabilizerCubicsScanned = 0
  const certifiedCubics: StabilizerMinkowskiVacuumRow[] = []
  for (let a = 1; a <= 3; a += 1) {
    for (let d = 1; d <= 3; d += 1) {
      for (let b = -2; b <= 5; b += 1) {
        for (let c = -2; c <= 5; c += 1) {
          if (gcdInt(gcdInt(a, b), gcdInt(c, d)) !== 1) continue
          stabilizerCubicsScanned += 1
          const fReal = (x: number) => a + x * (b + x * (c + x * d))
          const dfReal = (x: number) => b + x * (2 * c + 3 * d * x)
          let r = -1.0
          for (let it = 0; it < 30; it += 1) {
            const fv = fReal(r)
            const dfv = dfReal(r)
            if (Math.abs(dfv) < 1e-12) {
              r -= 0.1
              continue
            }
            r -= fv / dfv
            if (Math.abs(fv) < 1e-13) break
          }
          if (Math.abs(fReal(r)) > 1e-9) continue
          const q2 = d
          const q1 = c + d * r
          const q0 = b + c * r + d * r * r
          const disc = q1 * q1 - 4 * q2 * q0
          if (disc >= 0) continue
          const rootU = complex(-q1 / (2 * q2), Math.sqrt(-disc) / (2 * q2))
          if (absC(subC(rootU, targetA3173U)) < 0.08) {
            const row = certifyStabilizerCandidate([a, b, c, d], rootU, true)
            if (row && certifiedCubics.length < 2) certifiedCubics.push(row)
          }
        }
      }
    }
  }

  const tauMinkowskiControl = certifiedQuads.find(
    (r) => r.coeffs.length === 3 && r.coeffs[0] === 1 && r.coeffs[1] === 0 && r.coeffs[2] === 4,
  )!

  const quadsByA3173 = [...certifiedQuads].sort((x, y) => x.distToA3173 - y.distToA3173)
  const quadsByA3179 = [...certifiedQuads].sort((x, y) => x.distToA3179 - y.distToA3179)

  const closestStabilizerForA3173 = quadsByA3173[0]!
  const cleanestStabilizerForA3173 =
    certifiedQuads.find((r) => r.coeffs.length === 3 && r.coeffs[0] === 1 && r.coeffs[1] === 3 && r.coeffs[2] === 3) ??
    quadsByA3173[0]!
  const bestStabilizerForA3179 = quadsByA3179[0]!

  const topStabilizerMap = new Map<string, StabilizerMinkowskiVacuumRow>()
  for (const r of [
    tauMinkowskiControl,
    closestStabilizerForA3173,
    cleanestStabilizerForA3173,
    ...quadsByA3173.slice(0, 6),
    bestStabilizerForA3179,
    ...quadsByA3179.slice(0, 2),
    ...certifiedCubics,
  ]) {
    topStabilizerMap.set(r.formula, r)
  }
  const topStabilizerVacua = [...topStabilizerMap.values()].sort((x, y) => x.distToA3173 - y.distToA3173)

  // -----------------------------------------------------------------------------------------------
  // 1B: Pure Single-Modulus SUGRA W = (j-1728)^{m/2} j^{n/3} (a + b u + c u^2) / eta^6
  // -----------------------------------------------------------------------------------------------
  const mnPairs: readonly [number, number][] = [
    [1, 1],
    [1, 2],
    [2, 1],
    [1, 0],
    [0, 1],
    [2, 2],
  ]
  let sugraCandidatesScanned = 0
  let refinedPureSugraGlobalDsOrMinkowskiCount = 0
  const sugraInteriorSeeds: {
    readonly m: number
    readonly n: number
    readonly coeffs: readonly number[]
    readonly seedTau: ComplexNumber
    readonly gridMinV: number
    readonly dist3: number
  }[] = []

  const aGrid = [1, 2]
  const bGrid = [-2, -1, 0, 1, 2, 3, 4, 5, 6]
  const cGrid = [0, 1, 2, 3, 4, 5, 6, 8]

  for (const [m, n] of mnPairs) {
    for (const a of aGrid) {
      if (a > 1 && !(m === 1 && n === 1)) continue
      for (const b of bGrid) {
        for (const c of cGrid) {
          if (a > 1 && gcdInt(gcdInt(a, b), c) !== 1) continue
          const coeffs = c === 0 ? (b === 0 ? [a] : [a, b]) : [a, b, c]
          sugraCandidatesScanned += 1

          let bestGridV = Number.POSITIVE_INFINITY
          let bestSample = domainGrid[0]!
          for (const sample of domainGrid) {
            const val = evaluateSugraModularPotentialFromSample(sample, m, n, coeffs)
            if (val < bestGridV) {
              bestGridV = val
              bestSample = sample
            }
          }
          // If coarse grid min was non-negative in interior, refine with Nelder-Mead to check whether a sharp AdS well hides inside!
          if (bestGridV >= -1e-12 && bestSample.isInterior) {
            const pot = (t: ComplexNumber) => evaluateSugraModularPotential(t, m, n, coeffs)
            const rCheck = nelderMead([bestSample.tau.real, bestSample.tau.imaginary], [0.015, 0.015], 250, (p) => {
              const t = complex(p[0]!, p[1]!)
              return isInsideFundamentalDomain(t, 1e-4) ? pot(t) : 1e30
            })
            if (rCheck.value >= -1e-9) {
              refinedPureSugraGlobalDsOrMinkowskiCount += 1
            }
          }
          if (bestSample.isInterior) {
            const physTau = bestSample.tau.real > 0 ? complex(-bestSample.tau.real, bestSample.tau.imaginary) : bestSample.tau
            const dist3 = absC(subC(physTau, TARGET_BASIN_A3_17_3))
            if (
              dist3 < 0.22 ||
              (m === 1 && n === 1 && a === 1 && b === 0 && c === 6) ||
              (m === 1 && n === 2 && a === 1 && b === 2 && c === 4)
            ) {
              sugraInteriorSeeds.push({ m, n, coeffs, seedTau: physTau, gridMinV: bestGridV, dist3 })
            }
          }
        }
      }
    }
  }

  sugraInteriorSeeds.sort((x, y) => x.dist3 - y.dist3)
  const chosenSugraSeeds = sugraInteriorSeeds.slice(0, 10)
  for (const ref of [
    { m: 1, n: 1, coeffs: [1, 0, 6] as readonly number[], seedTau: complex(-0.388, 1.031) },
    { m: 1, n: 2, coeffs: [1, 2, 4] as readonly number[], seedTau: complex(-0.421, 1.090) },
  ]) {
    if (!chosenSugraSeeds.some((s) => s.m === ref.m && s.n === ref.n && s.coeffs.join(',') === ref.coeffs.join(','))) {
      chosenSugraSeeds.push({ ...ref, gridMinV: 0, dist3: absC(subC(ref.seedTau, TARGET_BASIN_A3_17_3)) })
    }
  }

  const topSugraGlobalVacua: SugraGlobalVacuumRow[] = []
  for (const cand of chosenSugraSeeds) {
    const pot = (t: ComplexNumber) => evaluateSugraModularPotential(t, cand.m, cand.n, cand.coeffs)
    const r1 = nelderMead([cand.seedTau.real, cand.seedTau.imaginary], [0.015, 0.015], 700, (p) => {
      const t = complex(p[0]!, p[1]!)
      if (!isInsideFundamentalDomain(t, 1e-4)) return 1e30
      return pot(t)
    })
    const r2 = nelderMead(r1.x, [0.001, 0.001], 600, (p) => {
      const t = complex(p[0]!, p[1]!)
      if (!isInsideFundamentalDomain(t, 1e-4)) return 1e30
      return pot(t)
    })
    let tauMin = complex(r2.x[0]!, r2.x[1]!)
    if (tauMin.real > 0) tauMin = complex(-tauMin.real, tauMin.imaginary)
    const vAtMin = pot(tauMin)
    const vAtI = pot(IMAGINARY_I)
    const vAtOmega = pot(OMEGA_C)
    const vAtCusp = pot(complex(-0.35, 3.5))
    const hess = numericHessian2x2(tauMin, pot)
    const sl2z = measureSl2zPotentialError(pot)

    let vDomainGridMin = Number.POSITIVE_INFINITY
    for (const sample of domainGrid) {
      const val = evaluateSugraModularPotentialFromSample(sample, cand.m, cand.n, cand.coeffs)
      if (val < vDomainGridMin) vDomainGridMin = val
    }

    const isInteriorStrict =
      tauMin.real < -0.02 &&
      tauMin.real > -0.495 &&
      tauMin.real * tauMin.real + tauMin.imaginary * tauMin.imaginary > 1.005
    const strictGlobalMin =
      isInteriorStrict &&
      hess.positiveDefinite &&
      vAtMin <= vDomainGridMin + 1e-6 * Math.abs(vAtMin) + 1e-9 &&
      vAtMin < vAtI &&
      vAtMin < vAtOmega &&
      vAtMin < vAtCusp &&
      sl2z.maxErr < 1e-11

    let upliftedTauRe: number | null = null
    let upliftedTauIm: number | null = null
    let upliftedDsV: number | null = null
    if (strictGlobalMin && vAtMin < 0 && topSugraGlobalVacua.length < 4) {
      const evalUp = (t: ComplexNumber, cUp: number): number => {
        const mf = evaluateModularBaseForms(t)
        const f = divC(mf.e4, powIntC(mf.eta, 8))
        return pot(t) + cUp * (1 + (0.005 / 144) * normSqC(f))
      }
      let lo = 0.5 * Math.abs(vAtMin)
      let hi = 1.5 * Math.abs(vAtMin)
      let tauUp = tauMin
      for (let it = 0; it < 32; it += 1) {
        const mid = 0.5 * (lo + hi)
        const rUp = nelderMead([tauUp.real, tauUp.imaginary], [0.002, 0.002], 180, (p) =>
          evalUp(complex(p[0]!, p[1]!), mid),
        )
        tauUp = complex(rUp.x[0]!, rUp.x[1]!)
        if (evalUp(tauUp, mid) < 1e-6 * Math.abs(vAtMin)) lo = mid
        else hi = mid
      }
      const cUp = 0.5 * (lo + hi)
      upliftedTauRe = tauUp.real
      upliftedTauIm = tauUp.imaginary
      upliftedDsV = evalUp(tauUp, cUp)
    }

    const uMin = scaleC(evaluateModularBaseForms(tauMin).jFromEta, 1 / 1728)
    const vacuumClass: SugraGlobalVacuumRow['vacuumClass'] = !strictGlobalMin
      ? 'BOUNDARY_OR_LOCAL'
      : vAtMin > 1e-9
        ? 'DE_SITTER'
        : Math.abs(vAtMin) <= 1e-9
          ? 'MINKOWSKI'
          : 'ADS_GLOBAL_INTERIOR'

    topSugraGlobalVacua.push({
      formula: `W = (j-1728)^(${cand.m}/2) j^(${cand.n}/3) (${formatPolyU(cand.coeffs)}) / eta^6`,
      mPower: cand.m,
      nPower: cand.n,
      polyCoeffs: cand.coeffs,
      vacuumClass,
      tauRe: tauMin.real,
      tauIm: tauMin.imaginary,
      uRe: uMin.real,
      uIm: uMin.imaginary,
      distToA3173: absC(subC(tauMin, TARGET_BASIN_A3_17_3)),
      distToA3179: absC(subC(tauMin, TARGET_BASIN_A3_17_9)),
      vAtMin,
      vAtI,
      vAtOmega,
      vAtCusp,
      vDomainGridMin,
      hessianMinEig: hess.minEigenvalue,
      positiveDefinite: hess.positiveDefinite,
      strictGlobalMin,
      sl2zErr: sl2z.maxErr,
      upliftedTauRe,
      upliftedTauIm,
      upliftedDsV,
    })
  }

  topSugraGlobalVacua.sort((x, y) => {
    if (x.strictGlobalMin !== y.strictGlobalMin) return x.strictGlobalMin ? -1 : 1
    return x.distToA3173 - y.distToA3173
  })
  const bestSugraGlobalForA3173 = topSugraGlobalVacua[0]!

  // -----------------------------------------------------------------------------------------------
  // 1B-ii: Eisenstein Combination Weight Audit (a E_4^3 + b E_6^2 + c E_4^{3/2} E_6) / eta^{18 vs 30}
  // -----------------------------------------------------------------------------------------------
  const eisensteinSpecs: readonly {
    readonly label: string
    readonly formula: string
    readonly a: number
    readonly b: number
    readonly c: number
    readonly etaPower: number
    readonly weight: number
  }[] = [
    {
      label: 'Weight +3 Control (eta^18)',
      formula: '(E_4^3 - 2 E_6^2) / eta^18',
      a: 1,
      b: -2,
      c: 0,
      etaPower: 18,
      weight: 3,
    },
    {
      label: 'Exact Weight -3 Linear (E_4^3 + E_6^2)/eta^30',
      formula: '(E_4^3 + E_6^2) / eta^30 = 1728(2u - 1) / eta^6',
      a: 1,
      b: 1,
      c: 0,
      etaPower: 30,
      weight: -3,
    },
    {
      label: 'Exact Weight -3 Linear (E_4^3 - 2 E_6^2)/eta^30',
      formula: '(E_4^3 - 2 E_6^2) / eta^30 = 1728(2 - u) / eta^6',
      a: 1,
      b: -2,
      c: 0,
      etaPower: 30,
      weight: -3,
    },
    {
      label: 'Exact Weight -3 Half-Power E_4^{3/2} E_6 / eta^30',
      formula: '(E_4^3 + E_6^2 + E_4^{3/2} E_6) / eta^30',
      a: 1,
      b: 1,
      c: 1,
      etaPower: 30,
      weight: -3,
    },
  ]

  const eisensteinWeightAudit: EisensteinWeightAuditRow[] = eisensteinSpecs.map((spec) => {
    const pot = (t: ComplexNumber) => evaluateEisensteinCombPotential(t, spec.a, spec.b, spec.c, spec.etaPower)
    const sl2z = measureSl2zPotentialError(pot)

    let monodromyAroundOmegaErr = 0
    if (spec.c !== 0) {
      const rLoop = 0.02
      const nSteps = 120
      let prevHalf = sqrtPrincipalC(evaluateModularBaseForms(complex(OMEGA_C.real + rLoop, OMEGA_C.imaginary)).e4)
      const startHalf = prevHalf
      for (let k = 1; k <= nSteps; k += 1) {
        const angle = (2 * Math.PI * k) / nSteps
        const t = complex(OMEGA_C.real + rLoop * Math.cos(angle), OMEGA_C.imaginary + rLoop * Math.sin(angle))
        const rawHalf = sqrtPrincipalC(evaluateModularBaseForms(t).e4)
        const posDist = absC(subC(rawHalf, prevHalf))
        const negDist = absC(addC(rawHalf, prevHalf))
        prevHalf = negDist < posDist ? negC(rawHalf) : rawHalf
      }
      monodromyAroundOmegaErr = absC(subC(prevHalf, startHalf)) / Math.max(absC(startHalf), 1e-12)
    }

    let bestV = Number.POSITIVE_INFINITY
    let bestTau = domainGrid[0]!.tau
    for (const sample of domainGrid) {
      const v = pot(sample.tau)
      if (v < bestV) {
        bestV = v
        bestTau = sample.tau
      }
    }
    const validSl2zWeightMinus3 = sl2z.maxErr < 1e-10 && monodromyAroundOmegaErr < 1e-10
    let verdict = 'EXACT SL(2,Z) WEIGHT -3 (BOUNDARY MIN ONLY: LINEAR REAL P(u))'
    if (spec.weight !== -3) {
      verdict = 'ILLEGAL WEIGHT +3 (BREAKS S-INVARIANCE BY |tau|^12; REQUIRES eta^30)'
    } else if (monodromyAroundOmegaErr > 1.0) {
      verdict = 'MULTI-VALUED BRANCH CUT AT tau=omega (E_4^{3/2} MONODROMY = -1)'
    }
    return {
      label: spec.label,
      formula: spec.formula,
      modularWeight: spec.weight,
      errS: sl2z.errS,
      errT: sl2z.errT,
      monodromyAroundOmegaErr,
      validSl2zWeightMinus3,
      globalMinLocation: `${bestTau.real.toFixed(4)} + ${bestTau.imaginary.toFixed(4)}i`,
      globalMinV: bestV,
      verdict,
    }
  })

  // -----------------------------------------------------------------------------------------------
  // 1C: Gaugino-Condensate Racetrack W = (A e^{2pi i tau / N1} + B e^{2pi i tau / N2}) / eta^6
  // -----------------------------------------------------------------------------------------------
  const racetrackSpecs: readonly {
    readonly label: string
    readonly n1: number
    readonly n2: number
    readonly a: number
    readonly b: number
  }[] = [
    { label: 'Spin(10) [8] + SU(4)_C [4]', n1: 8, n2: 4, a: 8, b: -4 },
    { label: 'Spin(10) [8] + Spin(8) [6]', n1: 8, n2: 6, a: 8, b: -6 },
    { label: 'Spin(12) [10] + Spin(10) [8]', n1: 10, n2: 8, a: 10, b: -8 },
    { label: 'E_6 [12] + Spin(10) [8]', n1: 12, n2: 8, a: 12, b: -8 },
    { label: 'SU(4) [4] + SU(3) [3]', n1: 4, n2: 3, a: 4, b: -3 },
    { label: 'SU(3) [3] + SU(2) [2]', n1: 3, n2: 2, a: 3, b: -2 },
  ]

  const racetrackAudit: RacetrackAuditRow[] = racetrackSpecs.map((spec) => {
    const pot = (t: ComplexNumber) => evaluateRacetrackPotential(t, spec.a, spec.n1, spec.b, spec.n2)
    const probe = complex(0.27, 1.31)
    const sl2z = measureSl2zPotentialError(pot, probe)
    const shiftLcm = lcmInt(spec.n1, spec.n2)
    const v0 = pot(probe)
    const vShift = pot(complex(probe.real + shiftLcm, probe.imaginary))
    const errCongruenceT = Math.abs(vShift - v0) / Math.max(Math.abs(v0), 1e-12)

    let bestGridV = Number.POSITIVE_INFINITY
    let bestSeed = complex(-0.4, 1.2)
    for (const sample of domainGrid) {
      const val = pot(sample.tau)
      if (val < bestGridV) {
        bestGridV = val
        bestSeed = sample.tau
      }
    }
    const rMin = nelderMead([bestSeed.real, bestSeed.imaginary], [0.02, 0.02], 350, (p) => {
      const t = complex(p[0]!, p[1]!)
      if (!isInsideFundamentalDomain(t, 1e-4) || t.imaginary > 4.0) return 1e30
      return pot(t)
    })
    const tauMin = complex(rMin.x[0]!, rMin.x[1]!)
    const hess = numericHessian2x2(tauMin, pot)
    return {
      label: spec.label,
      dualCoxeter1: spec.n1,
      dualCoxeter2: spec.n2,
      coeffA: spec.a,
      coeffB: spec.b,
      errS: sl2z.errS,
      errT: sl2z.errT,
      congruenceShiftLcm: shiftLcm,
      errCongruenceT,
      localMinTauRe: tauMin.real,
      localMinTauIm: tauMin.imaginary,
      localMinV: pot(tauMin),
      hessianMinEig: hess.minEigenvalue,
      verdict: `BREAKS SL(2,Z) (S-err=${sl2z.errS.toExponential(1)}, T-err=${sl2z.errT.toExponential(1)}; only tau -> tau+${shiftLcm} survives)`,
    }
  })

  return {
    targetA3173U,
    targetA3179U,
    domainSampleCount: domainGrid.length,
    stabilizerQuadraticsScanned,
    stabilizerCubicsScanned,
    topStabilizerVacua,
    closestStabilizerForA3173,
    cleanestStabilizerForA3173,
    bestStabilizerForA3179,
    tauMinkowskiControl,
    sugraCandidatesScanned,
    topSugraGlobalVacua,
    bestSugraGlobalForA3173,
    refinedPureSugraGlobalDsOrMinkowskiCount,
    eisensteinWeightAudit,
    racetrackAudit,
  }
}

// =================================================================================================
// TEST 2: CANONICAL SPIN(10) ANTISYMMETRIC 120_H + NATIVE phi^{-2} BULK WARP ON ALL 17 OBSERVABLES
// =================================================================================================

export interface Clebsch120Audit {
  readonly antisymmetryErr: number
  readonly covarianceErrRep0K0S: number
  readonly covarianceErrRep0K0T: number
  readonly covarianceErrRep2K0S: number
  readonly covarianceErrRep2K0T: number
  readonly mixedWeightKm2SBreakErr: number
  readonly equalWeightK0SMatchErr: number
  readonly su5FiveBarTransposeErr: number
  readonly su5FortyFiveBarTransposeErr: number
  readonly su5FortyFiveZeroNuErr: number
  readonly su5FiveZeroUpErr: number
}

export function auditCanonical120HClebschAndCovariance(tau: ComplexNumber): Clebsch120Audit {
  const f = evaluateComplete2TForms(tau)
  const y120Rep0K0 = buildUnified16AntisymmetricMatrix(f, 0, 0, 5, 0, 0, 1.3, [0.9])
  const y120Rep2K0 = buildUnified16AntisymmetricMatrix(f, 2, 0, 5, 0, 0, 1.3, [0.9])
  const antisymmetryErr = Math.max(
    relativeDiffMat3(addMat3(y120Rep0K0, transposeMat3(y120Rep0K0)), [
      [ZERO_C, ZERO_C, ZERO_C],
      [ZERO_C, ZERO_C, ZERO_C],
      [ZERO_C, ZERO_C, ZERO_C],
    ]),
    relativeDiffMat3(addMat3(y120Rep2K0, transposeMat3(y120Rep2K0)), [
      [ZERO_C, ZERO_C, ZERO_C],
      [ZERO_C, ZERO_C, ZERO_C],
      [ZERO_C, ZERO_C, ZERO_C],
    ]),
  )

  const checkCov = (repD: 0 | 1 | 2, kH: number): { readonly errS: number; readonly errT: number } => {
    const evalSv = (t: ComplexNumber) => {
      const fm = evaluateComplete2TForms(t)
      const hol = buildUnified16AntisymmetricMatrix(fm, repD, 0, 5, 0, kH, 1.3, [0.9])
      const phys = applyKahlerAndGoldenWarp(hol, t, 5, 0, 5, 0, 3, 0, 3, 0, kH)
      return svd3x3RightUnitary(phys).singularValues
    }
    const s0 = evalSv(tau)
    const sS = evalSv(divC(negC(ONE_C), tau))
    const sT = evalSv(addC(tau, ONE_C))
    return {
      errS: Math.max(
        Math.abs(sS[1] - s0[1]) / Math.max(s0[1], 1e-12),
        Math.abs(sS[2] - s0[2]) / Math.max(s0[2], 1e-12),
      ),
      errT: Math.max(
        Math.abs(sT[1] - s0[1]) / Math.max(s0[1], 1e-12),
        Math.abs(sT[2] - s0[2]) / Math.max(s0[2], 1e-12),
      ),
    }
  }
  const covRep0 = checkCov(0, 0)
  const covRep2 = checkCov(2, 0)

  const evalSumSv = (t: ComplexNumber, k120: 0 | -2) => {
    const fm = evaluateComplete2TForms(t)
    const m10 = applyKahlerAndGoldenWarp(
      buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, [1.1, -0.6, 0.9], [0.8], 1.0),
      t,
      5,
      0,
      5,
      0,
      3,
      0,
      5,
      0,
      0,
    )
    const m120 = applyKahlerAndGoldenWarp(
      buildUnified16AntisymmetricMatrix(fm, 0, 0, 5, 0, k120, 0.7, [0.5]),
      t,
      5,
      0,
      5,
      0,
      3,
      0,
      5,
      0,
      k120,
    )
    return svd3x3RightUnitary(addMat3(m10, m120)).singularValues
  }
  const svM0 = evalSumSv(tau, -2)
  const svMS = evalSumSv(divC(negC(ONE_C), tau), -2)
  const mixedWeightKm2SBreakErr = Math.max(
    Math.abs(svMS[0] - svM0[0]) / Math.max(svM0[0], 1e-12),
    Math.abs(svMS[1] - svM0[1]) / Math.max(svM0[1], 1e-12),
    Math.abs(svMS[2] - svM0[2]) / Math.max(svM0[2], 1e-12),
  )
  const svE0 = evalSumSv(tau, 0)
  const svES = evalSumSv(divC(negC(ONE_C), tau), 0)
  const equalWeightK0SMatchErr = Math.max(
    Math.abs(svES[0] - svE0[0]) / Math.max(svE0[0], 1e-12),
    Math.abs(svES[1] - svE0[1]) / Math.max(svE0[1], 1e-12),
    Math.abs(svES[2] - svE0[2]) / Math.max(svE0[2], 1e-12),
  )

  const buildFromPsVevs = (t1d: number, t15d: number, t1u: number, t15u: number) => {
    const mU = scaleRealMat3(applyKahlerAndGoldenWarp(y120Rep2K0, tau, 5, 0, 5, 0, 5, 0, 5, 0, 0), t1u + t15u)
    const mD = scaleRealMat3(applyKahlerAndGoldenWarp(y120Rep2K0, tau, 5, 0, 5, 0, 3, 0, 5, 0, 0), t1d + t15d)
    const mE = scaleRealMat3(applyKahlerAndGoldenWarp(y120Rep2K0, tau, 5, 0, 5, 0, 5, 0, 3, 0, 0), t1d - 3 * t15d)
    const mNu = scaleRealMat3(applyKahlerAndGoldenWarp(y120Rep2K0, tau, 5, 0, 5, 0, 3, 0, 3, 0, 0), t1u - 3 * t15u)
    return { mU, mD, mE, mNu }
  }
  const fBar5 = buildFromPsVevs(0.5, 0.5, 0, 0)
  const su5FiveBarTransposeErr = relativeDiffMat3(fBar5.mE, transposeMat3(fBar5.mD))
  const fBar45 = buildFromPsVevs(1.5, -0.5, 0, 0)
  const su5FortyFiveBarTransposeErr = relativeDiffMat3(fBar45.mE, scaleRealMat3(transposeMat3(fBar45.mD), -3))
  const f45 = buildFromPsVevs(0, 0, 0.75, 0.25)
  const su5FortyFiveZeroNuErr = Math.max(absC(f45.mNu[0][1]), absC(f45.mNu[0][2]), absC(f45.mNu[1][2]))
  const f5 = buildFromPsVevs(0, 0, 0.25, -0.25)
  const su5FiveZeroUpErr = Math.max(absC(f5.mU[0][1]), absC(f5.mU[0][2]), absC(f5.mU[1][2]))

  return {
    antisymmetryErr,
    covarianceErrRep0K0S: covRep0.errS,
    covarianceErrRep0K0T: covRep0.errT,
    covarianceErrRep2K0S: covRep2.errS,
    covarianceErrRep2K0T: covRep2.errT,
    mixedWeightKm2SBreakErr,
    equalWeightK0SMatchErr,
    su5FiveBarTransposeErr,
    su5FortyFiveBarTransposeErr,
    su5FortyFiveZeroNuErr,
    su5FiveZeroUpErr,
  }
}

interface Spin10Eval17 {
  readonly qO: QuarkObservables8
  readonly lO: LeptonObservables6
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly rmsSeventeenPct: number
  readonly rmsFifteenIndepPct: number
  readonly chi2Seventeen: number
  readonly chi2FifteenIndep: number
}

function evaluateSpin10Matrices17(
  yu: Matrix3C,
  yd: Matrix3C,
  ye: Matrix3C,
  yD: Matrix3C,
  mR: Matrix3C,
  targets: RunningFlavorTargets,
): Spin10Eval17 | null {
  const invR = invMat3(mR)
  if (!invR) return null
  const mrRes = relativeDiffMat3(mulMat3(mR, invR), IDENTITY_MAT3)
  if (!Number.isFinite(mrRes) || mrRes > 1e-6) return null
  const mNu = scaleRealMat3(mulMat3(mulMat3(transposeMat3(yD), invR), yD), -1)
  const qO = evaluateQuarkObservables(yu, yd, targets)
  const lO = evaluateLeptonFromMajorana(ye, mNu, mrRes, targets)
  if (!qO || !lO) return null

  const sd = svd3x3RightUnitary(yd).singularValues
  const se = svd3x3RightUnitary(ye).singularValues
  const bottomOverTau = sd[2] / se[2]
  const muonOverStrange = se[1] / sd[1]
  const downOverElectron = sd[0] / se[0]
  const rBT = (bottomOverTau - targets.mBottomOverTau) / targets.mBottomOverTau
  const rMS = (muonOverStrange - targets.mMuonOverStrange) / targets.mMuonOverStrange
  const rDE = (downOverElectron - targets.mDownOverElectron) / targets.mDownOverElectron

  const cChi2Three = (rBT / 0.05) ** 2 + (rMS / 0.08) ** 2 + (rDE / 0.10) ** 2
  const cChi2One = (rBT / 0.05) ** 2
  const chi2Seventeen = qO.chi2EightObs + lO.chi2SixObs + cChi2Three
  const chi2FifteenIndep = qO.chi2EightObs + lO.chi2SixObs + cChi2One
  const rmsSeventeenPct =
    Math.sqrt(
      (8 * (qO.rmsEightObsPct / 100) ** 2 +
        6 * (lO.rmsSixObsPct / 100) ** 2 +
        rBT * rBT +
        rMS * rMS +
        rDE * rDE) /
        17,
    ) * 100
  const rmsFifteenIndepPct =
    Math.sqrt((8 * (qO.rmsEightObsPct / 100) ** 2 + 6 * (lO.rmsSixObsPct / 100) ** 2 + rBT * rBT) / 15) * 100

  return {
    qO,
    lO,
    bottomOverTau,
    muonOverStrange,
    downOverElectron,
    rmsSeventeenPct,
    rmsFifteenIndepPct,
    chi2Seventeen,
    chi2FifteenIndep,
  }
}

export type Spin10Higgs120Mode =
  | 'PURE_10_126'
  | 'PLUS_120_PS15'
  | 'PLUS_120_PS1'
  | 'PLUS_120_DOWN_PS1_PS15'
  | 'PLUS_120_PS1_AND_PS15'

export interface Spin10Closure17Row {
  readonly benchmarkId: string
  readonly label: string
  readonly targetScale: 'SM' | 'MSSM'
  readonly tauLabel: string
  readonly tauRe: number
  readonly tauIm: number
  readonly bulkMode: 'UNSPLIT_16_L' | 'SU5_SPLIT'
  readonly bulkLayers: string
  readonly repD: 0 | 2
  readonly higgsMode: Spin10Higgs120Mode
  readonly phaseSpec: string
  readonly parameterCount: number
  readonly dof17: number
  readonly dof15Indep: number
  readonly strictlyO1: boolean
  readonly yukawaSpread: number
  readonly rmsSeventeenPct: number
  readonly rmsFifteenIndepPct: number
  readonly chi2Seventeen: number
  readonly chi2PerDof17: number
  readonly chi2FifteenIndep: number
  readonly chi2PerDof15: number
  readonly quarkRmsPct: number
  readonly leptonRmsPct: number
  readonly deltaCkmDegrees: number
  readonly vTd: number
  readonly physicalJckmPositive: boolean
  readonly deltaPmnsDegrees: number
  readonly sumMnuMeV: number
  readonly mBetaBetaMeV: number
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly bgMuOverMc: number
  readonly bgExclMuMc: number
  readonly bgAll: number
  readonly takagiResidual: number
  readonly mrInvResidual: number
  readonly sl2zObsErr: number
  readonly vevSummary: string
  readonly observableSummary: string
}

interface Spin10ClosureConfig {
  readonly benchmarkId: string
  readonly label: string
  readonly targets: RunningFlavorTargets
  readonly targetScale: 'SM' | 'MSSM'
  readonly tau: ComplexNumber
  readonly tauLabel: string
  readonly n10D: number
  readonly n5barD: number
  readonly n1D: number
  readonly repD: 0 | 2
  readonly higgsMode: Spin10Higgs120Mode
  readonly alphaDRad: number // discrete Z[zeta_72] phase for s_d
  readonly alphaURad: number // discrete Z[zeta_72] phase for s_u
  readonly alpha120Ps1DRad: number // discrete Z[zeta_72] phase for (1,2,2)_120 down/lepton
  readonly alpha120Ps1URad: number // discrete Z[zeta_72] phase for (1,2,2)_120 up/neutrino
  readonly alpha120Ps15DRad: number // discrete Z[zeta_72] phase for (15,2,2)_120 down/lepton
  readonly alpha120Ps15URad: number // discrete Z[zeta_72] phase for (15,2,2)_120 up/neutrino
  readonly phaseLabel: string
  readonly tieA3ToA1?: boolean
  readonly tieMrAnti?: boolean
  readonly strictO1?: boolean
  readonly seedBudget?: number
  readonly deepPolish?: boolean
  readonly warmStartParams?: readonly {
    readonly idxMap: '10_126' | '10_126_15' | '10_126_d115'
    readonly vec: readonly number[]
  }[]
}

interface LockedTauBasis {
  readonly symU: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symD: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symE: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symNu: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly antiU: readonly [Matrix3C, Matrix3C]
  readonly antiD: readonly [Matrix3C, Matrix3C]
  readonly antiE: readonly [Matrix3C, Matrix3C]
  readonly antiNu: readonly [Matrix3C, Matrix3C]
  readonly mrBasis: readonly [Matrix3C, Matrix3C, Matrix3C]
  readonly hasNonzeroAnti22: boolean
}

function buildLockedTauBasisK0(
  tau: ComplexNumber,
  repD: 0 | 2,
  n10D: number,
  n5barD: number,
  n1D: number,
): LockedTauBasis {
  const f: Complete2TModularForms = evaluateComplete2TForms(tau)
  const symHols: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C] = [
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [1, 0, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [0, 1, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [0, 0, 1], [0], 0),
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [0, 0, 0], [1], 0),
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [0, 0, 0], [0], 1),
  ]
  const antiHols: readonly [Matrix3C, Matrix3C] = [
    buildUnified16AntisymmetricMatrix(f, repD, 0, 5, 0, 0, 1, [0]),
    buildUnified16AntisymmetricMatrix(f, repD, 0, 5, 0, 0, 0, [1]),
  ]
  const mrHols: readonly [Matrix3C, Matrix3C, Matrix3C] = [
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [1, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [0, 1], [0], 0),
    buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [0, 0], [1], 0),
  ]

  const warpSym = (nR: number, nL: number) =>
    symHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, nR, 0, nL, 0, 0)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
      Matrix3C,
      Matrix3C,
      Matrix3C,
    ]
  const warpAnti = (nR: number, nL: number) =>
    antiHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, nR, 0, nL, 0, 0)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
    ]

  return {
    symU: warpSym(n10D, n10D),
    symD: warpSym(n5barD, n10D),
    symE: warpSym(n10D, n5barD),
    symNu: warpSym(n1D, n5barD),
    antiU: warpAnti(n10D, n10D),
    antiD: warpAnti(n5barD, n10D),
    antiE: warpAnti(n10D, n5barD),
    antiNu: warpAnti(n1D, n5barD),
    mrBasis: mrHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, n1D, 0, n1D, 0, -2)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
      Matrix3C,
    ],
    hasNonzeroAnti22: repD === 2,
  }
}

function linearCombSym(
  basis: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C],
  c0: number,
  c1: number,
  c2: number,
  c3: number,
): Matrix3C {
  const out: Matrix3C = [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
  const [b0, b1, b2, b3, b4] = basis
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const m0 = b0[r]![c]!
      const m1 = b1[r]![c]!
      const m2 = b2[r]![c]!
      const m3 = b3[r]![c]!
      const m4 = b4[r]![c]!
      out[r]![c] = {
        real: c0 * m0.real + c1 * m1.real + c2 * m2.real + c3 * m3.real + m4.real,
        imaginary: c0 * m0.imaginary + c1 * m1.imaginary + c2 * m2.imaginary + c3 * m3.imaginary + m4.imaginary,
      }
    }
  }
  return out
}

function linearCombAnti(basis: readonly [Matrix3C, Matrix3C], cAnti22: number, cDbl: number): Matrix3C {
  const out: Matrix3C = [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
  const [b0, b1] = basis
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const m0 = b0[r]![c]!
      const m1 = b1[r]![c]!
      out[r]![c] = {
        real: cAnti22 * m0.real + cDbl * m1.real,
        imaginary: cAnti22 * m0.imaginary + cDbl * m1.imaginary,
      }
    }
  }
  return out
}

function linearCombMr(basis: readonly [Matrix3C, Matrix3C, Matrix3C], m1: number, m2: number): Matrix3C {
  const out: Matrix3C = [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
  const [b0, b1, b2] = basis
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const x0 = b0[r]![c]!
      const x1 = b1[r]![c]!
      const x2 = b2[r]![c]!
      out[r]![c] = {
        real: m1 * x0.real + m2 * x1.real + x2.real,
        imaginary: m1 * x0.imaginary + m2 * x1.imaginary + x2.imaginary,
      }
    }
  }
  return out
}

function runSpin10Closure17Fit(cfg: Spin10ClosureConfig): {
  readonly row: Spin10Closure17Row
  readonly bestVector: readonly number[]
} {
  const strictO1 = cfg.strictO1 ?? true
  const tieA3ToA1 = cfg.tieA3ToA1 ?? false
  const tieMrAnti = cfg.tieMrAnti ?? false
  const basis = buildLockedTauBasisK0(cfg.tau, cfg.repD, cfg.n10D, cfg.n5barD, cfg.n1D)

  const vevIndices = new Set<number>()
  let cursor = 0
  const idxA1 = cursor++
  const idxA2 = cursor++
  const idxA3 = tieA3ToA1 ? idxA1 : cursor++
  const idxA4 = cursor++
  const idxB1 = cursor++
  const idxB2 = cursor++
  const idxB3 = cursor++
  const idxB4 = cursor++
  const idxSd = cursor++
  vevIndices.add(idxSd)
  const idxR = cursor++
  vevIndices.add(idxR)

  let idxC120 = -1
  let idxT1d = -1
  let idxT15d = -1
  let idxT1u = -1
  let idxT15u = -1
  if (cfg.higgsMode !== 'PURE_10_126') {
    if (basis.hasNonzeroAnti22) idxC120 = cursor++
    if (cfg.higgsMode === 'PLUS_120_PS15') {
      idxT15d = cursor++
      vevIndices.add(idxT15d)
      idxT15u = cursor++
      vevIndices.add(idxT15u)
    } else if (cfg.higgsMode === 'PLUS_120_PS1') {
      idxT1d = cursor++
      vevIndices.add(idxT1d)
      idxT1u = cursor++
      vevIndices.add(idxT1u)
    } else if (cfg.higgsMode === 'PLUS_120_DOWN_PS1_PS15') {
      idxT1d = cursor++
      vevIndices.add(idxT1d)
      idxT15d = cursor++
      vevIndices.add(idxT15d)
    } else if (cfg.higgsMode === 'PLUS_120_PS1_AND_PS15') {
      idxT1d = cursor++
      vevIndices.add(idxT1d)
      idxT15d = cursor++
      vevIndices.add(idxT15d)
      idxT1u = cursor++
      vevIndices.add(idxT1u)
      idxT15u = cursor++
      vevIndices.add(idxT15u)
    }
  }

  const idxMr1 = cursor++
  const idxMr2 = tieMrAnti ? -1 : cursor++
  const pCount = cursor

  const phaseD = polarC(1, cfg.alphaDRad)
  const phaseU = polarC(1, cfg.alphaURad)
  const phase120Ps1D = polarC(1, cfg.alpha120Ps1DRad)
  const phase120Ps1U = polarC(1, cfg.alpha120Ps1URad)
  const phase120Ps15D = polarC(1, cfg.alpha120Ps15DRad)
  const phase120Ps15U = polarC(1, cfg.alpha120Ps15URad)

  const assembleMatricesFromBasis = (b: LockedTauBasis, p: readonly number[]) => {
    const a1 = p[idxA1]!
    const a2 = p[idxA2]!
    const a3 = p[idxA3]!
    const a4 = p[idxA4]!
    const b1 = p[idxB1]!
    const b2 = p[idxB2]!
    const b3 = p[idxB3]!
    const b4 = p[idxB4]!
    const sdVal = p[idxSd]!
    const rVal = p[idxR]!
    const sD = scaleC(phaseD, sdVal)
    const sU = scaleC(phaseU, rVal * sdVal)

    const y10U = linearCombSym(b.symU, a1, a2, a3, a4)
    const y10D = linearCombSym(b.symD, a1, a2, a3, a4)
    const y10E = linearCombSym(b.symE, a1, a2, a3, a4)
    const y10Nu = linearCombSym(b.symNu, a1, a2, a3, a4)

    const y126U = linearCombSym(b.symU, b1, b2, b3, b4)
    const y126D = linearCombSym(b.symD, b1, b2, b3, b4)
    const y126E = linearCombSym(b.symE, b1, b2, b3, b4)
    const y126Nu = linearCombSym(b.symNu, b1, b2, b3, b4)

    let yu = addComplexScaledMat3(y10U, y126U, sU)
    let yd = addComplexScaledMat3(y10D, y126D, sD)
    let ye = addComplexScaledMat3(y10E, y126E, scaleC(sD, -3))
    let yD = addComplexScaledMat3(y10Nu, y126Nu, scaleC(sU, -3))

    if (cfg.higgsMode !== 'PURE_10_126') {
      const cAnti = idxC120 >= 0 ? p[idxC120]! : 0
      const t1d = idxT1d >= 0 ? p[idxT1d]! : 0
      const t15d = idxT15d >= 0 ? p[idxT15d]! : 0
      const t1u = idxT1u >= 0 ? p[idxT1u]! : 0
      const t15u = idxT15u >= 0 ? p[idxT15u]! : 0

      // Exact Pati-Salam (1,2,2)_120 -> (+1,+1,+1,+1) and (15,2,2)_120 -> (+1,+1,-3,-3)
      // Each Higgs bidoublet VEV carries a discrete Z[zeta_72] phase (0 continuous phase parameters)
      const cD = addC(scaleC(phase120Ps1D, t1d), scaleC(phase120Ps15D, t15d))
      const cE = addC(scaleC(phase120Ps1D, t1d), scaleC(phase120Ps15D, -3 * t15d))
      const cU = addC(scaleC(phase120Ps1U, t1u), scaleC(phase120Ps15U, t15u))
      const cNu = addC(scaleC(phase120Ps1U, t1u), scaleC(phase120Ps15U, -3 * t15u))

      const y120U = linearCombAnti(b.antiU, cAnti, 1.0)
      const y120D = linearCombAnti(b.antiD, cAnti, 1.0)
      const y120E = linearCombAnti(b.antiE, cAnti, 1.0)
      const y120Nu = linearCombAnti(b.antiNu, cAnti, 1.0)

      yu = addComplexScaledMat3(yu, y120U, cU)
      yd = addComplexScaledMat3(yd, y120D, cD)
      ye = addComplexScaledMat3(ye, y120E, cE)
      yD = addComplexScaledMat3(yD, y120Nu, cNu)
    }

    const m1 = p[idxMr1]!
    const m2 = tieMrAnti ? -m1 : p[idxMr2]!
    const mR = linearCombMr(b.mrBasis, m1, m2)
    return { yu, yd, ye, yD, mR }
  }

  const evalFast = (p: readonly number[]): Spin10Eval17 | null => {
    const { yu, yd, ye, yD, mR } = assembleMatricesFromBasis(basis, p)
    return evaluateSpin10Matrices17(yu, yd, ye, yD, mR, cfg.targets)
  }

  const evalChargedFast = (p: readonly number[]): number => {
    const { yu, yd, ye } = assembleMatricesFromBasis(basis, p)
    const qO = evaluateQuarkObservables(yu, yd, cfg.targets)
    if (!qO) return 1e9
    const sd = svd3x3RightUnitary(yd).singularValues
    const se = svd3x3RightUnitary(ye).singularValues
    if (se[1] <= 1e-30 || se[2] <= 1e-30 || sd[0] <= 1e-30 || sd[1] <= 1e-30 || sd[2] <= 1e-30) return 1e9
    const eMu = se[0] / se[1]
    const muTau = se[1] / se[2]
    const bT = sd[2] / se[2]
    const mS = se[1] / sd[1]
    const dE = sd[0] / se[0]
    const cLep =
      ((eMu - cfg.targets.mElectronOverMuon) / (0.01 * cfg.targets.mElectronOverMuon)) ** 2 +
      ((muTau - cfg.targets.mMuonOverTau) / (0.01 * cfg.targets.mMuonOverTau)) ** 2 +
      ((bT - cfg.targets.mBottomOverTau) / (0.05 * cfg.targets.mBottomOverTau)) ** 2 +
      ((mS - cfg.targets.mMuonOverStrange) / (0.08 * cfg.targets.mMuonOverStrange)) ** 2 +
      ((dE - cfg.targets.mDownOverElectron) / (0.10 * cfg.targets.mDownOverElectron)) ** 2
    const jSignPen = qO.jarlskogSigned <= 0 ? 180 : 0
    return qO.chi2EightObs + cLep + jSignPen
  }

  const clampParams = (raw: readonly number[]): number[] =>
    raw.map((val, idx) => {
      if (vevIndices.has(idx)) {
        const sgn = val < 0 ? -1 : 1
        const mag = Math.min(12.0, Math.max(0.0005, Math.abs(val)))
        return sgn * mag
      }
      return strictO1 ? clampO1(val, 0.25, 4.0) : val
    })

  const paramPenalty = (raw: readonly number[]): number => {
    let pen = 0
    for (let i = 0; i < raw.length; i += 1) {
      const mag = Math.abs(raw[i]!)
      if (vevIndices.has(i)) {
        if (mag > 12.0) pen += 1e5 * (mag - 12.0) * (mag - 12.0)
        if (mag < 0.0005) pen += 1e5 * (0.0005 - mag) * (0.0005 - mag)
        continue
      }
      if (!strictO1) continue
      if (mag > 4.0) pen += 1e7 * (mag - 4.0) * (mag - 4.0)
      if (mag < 0.25) pen += 1e7 * (0.25 - mag) * (0.25 - mag)
    }
    return pen
  }

  const optimizeMr = (baseP: readonly number[]): number[] => {
    if (tieMrAnti) {
      const grid = [-3.5, -2.2, -1.3, -0.75, -0.4, 0.4, 0.75, 1.3, 2.2, 3.5]
      let bestM = grid[0]!
      let bestSc = Number.POSITIVE_INFINITY
      for (const m1 of grid) {
        const cand = [...baseP]
        cand[idxMr1] = m1
        const ev = evalFast(cand)
        if (ev && ev.chi2Seventeen < bestSc) {
          bestSc = ev.chi2Seventeen
          bestM = m1
        }
      }
      const r1 = nelderMead([bestM], [0.3], 400, (v) => {
        const cand = [...baseP]
        cand[idxMr1] = strictO1 ? clampO1(v[0]!, 0.25, 4.0) : v[0]!
        const ev = evalFast(cand)
        return ev ? ev.chi2Seventeen + (strictO1 ? o1Penalty(v, 0.25, 4.0) : 0) : 1e9
      })
      const out = [...baseP]
      out[idxMr1] = strictO1 ? clampO1(r1.x[0]!, 0.25, 4.0) : r1.x[0]!
      return out
    }
    const grid = [-3.2, -1.7, -0.85, -0.4, 0.4, 0.85, 1.7, 3.2]
    const top: { readonly m1: number; readonly m2: number; readonly sc: number }[] = []
    for (const m1 of grid) {
      for (const m2 of grid) {
        const cand = [...baseP]
        cand[idxMr1] = m1
        cand[idxMr2] = m2
        const ev = evalFast(cand)
        top.push({ m1, m2, sc: ev ? ev.lO.chi2SixObs : 1e9 })
      }
    }
    top.sort((x, y) => x.sc - y.sc)
    let bestP = [...baseP]
    let bestSc = Number.POSITIVE_INFINITY
    for (let k = 0; k < Math.min(2, top.length); k += 1) {
      const r2 = nelderMead([top[k]!.m1, top[k]!.m2], [0.35, 0.35], 500, (mv) => {
        const cand = [...baseP]
        cand[idxMr1] = strictO1 ? clampO1(mv[0]!, 0.25, 4.0) : mv[0]!
        cand[idxMr2] = strictO1 ? clampO1(mv[1]!, 0.25, 4.0) : mv[1]!
        const ev = evalFast(cand)
        return ev ? ev.chi2Seventeen + (strictO1 ? o1Penalty(mv, 0.25, 4.0) : 0) : 1e9
      })
      const cand = [...baseP]
      cand[idxMr1] = strictO1 ? clampO1(r2.x[0]!, 0.25, 4.0) : r2.x[0]!
      cand[idxMr2] = strictO1 ? clampO1(r2.x[1]!, 0.25, 4.0) : r2.x[1]!
      const ev = evalFast(cand)
      if (ev && ev.chi2Seventeen < bestSc) {
        bestSc = ev.chi2Seventeen
        bestP = cand
      }
    }
    return bestP
  }

  const baseBlocks: readonly (readonly number[])[] =
    cfg.n10D >= 4
      ? [
          [0.85, -0.42, 0.92, -0.75, 2.20, -1.35, 1.85, -1.40, 0.29, -0.44],
          [1.15, -0.58, 1.25, 0.85, -1.80, 1.10, -1.95, 1.25, 0.25, -0.60],
          [0.72, -0.38, 0.80, -0.58, -2.20, 1.35, -1.65, 1.25, 0.30, -0.38],
          [1.40, -0.70, 1.48, -0.88, 1.90, -1.15, 2.05, -1.05, 0.22, -0.55],
          [1.65, -0.84, 1.72, -0.98, 1.10, -0.65, 1.45, -1.40, -0.18, 0.85],
          [0.95, -0.48, 1.02, -0.64, 1.95, -1.15, 2.10, -1.25, -0.15, -0.85],
        ]
      : [
          [1.32, -0.68, 1.38, -0.86, 1.85, -1.25, 1.95, -1.10, -0.11, 1.15],
          [1.10, -0.58, 1.18, -0.78, -1.60, 0.95, -1.80, 0.90, 0.14, -1.25],
          [0.88, -0.46, 0.96, -0.66, 2.40, -1.55, 2.10, -0.85, -0.09, 1.80],
          [1.65, -0.84, 1.72, -0.98, 1.10, -0.65, 1.45, -1.40, -0.16, -0.85],
          [0.72, -0.38, 0.80, -0.58, -2.20, 1.35, -1.65, 1.25, 0.22, -0.55],
        ]

  const seeds: { readonly vec: number[]; readonly directFull: boolean; readonly isWarmStart: boolean }[] = []

  // Optional warm-start from converged 10+126 or 10+126+120 solution (guarantees monotonic improvement)
  if (cfg.warmStartParams) {
    for (const ws of cfg.warmStartParams) {
      if (ws.idxMap === '10_126' && ws.vec.length >= 12) {
        for (const perturb of [0.001, 0.04, -0.04]) {
          const vec = new Array<number>(pCount).fill(0)
          vec[idxA1] = ws.vec[0]!
          vec[idxA2] = ws.vec[1]!
          if (!tieA3ToA1) vec[idxA3] = ws.vec[2]!
          vec[idxA4] = ws.vec[3]!
          vec[idxB1] = ws.vec[4]!
          vec[idxB2] = ws.vec[5]!
          vec[idxB3] = ws.vec[6]!
          vec[idxB4] = ws.vec[7]!
          vec[idxSd] = ws.vec[8]!
          vec[idxR] = ws.vec[9]!
          if (idxC120 >= 0) vec[idxC120] = perturb >= 0 ? 0.8 : -0.8
          if (idxT1d >= 0) vec[idxT1d] = perturb
          if (idxT15d >= 0) vec[idxT15d] = -perturb
          if (idxT1u >= 0) vec[idxT1u] = perturb * 0.8
          if (idxT15u >= 0) vec[idxT15u] = -perturb * 0.8
          vec[idxMr1] = ws.vec[10]!
          if (idxMr2 >= 0) vec[idxMr2] = ws.vec[11]!
          seeds.push({ vec, directFull: true, isWarmStart: true })
        }
      } else if (ws.idxMap === '10_126_15' && ws.vec.length >= 14) {
        for (const perturb of [0.0008, 0.035, -0.035]) {
          const vec = new Array<number>(pCount).fill(0)
          vec[idxA1] = ws.vec[0]!
          vec[idxA2] = ws.vec[1]!
          if (!tieA3ToA1) vec[idxA3] = ws.vec[2]!
          vec[idxA4] = ws.vec[3]!
          vec[idxB1] = ws.vec[4]!
          vec[idxB2] = ws.vec[5]!
          vec[idxB3] = ws.vec[6]!
          vec[idxB4] = ws.vec[7]!
          vec[idxSd] = ws.vec[8]!
          vec[idxR] = ws.vec[9]!
          if (idxT15d >= 0) vec[idxT15d] = ws.vec[10]!
          if (idxT15u >= 0) vec[idxT15u] = ws.vec[11]!
          if (idxT1d >= 0) vec[idxT1d] = perturb
          if (idxT1u >= 0) vec[idxT1u] = -perturb * 0.8
          vec[idxMr1] = ws.vec[12]!
          if (idxMr2 >= 0) vec[idxMr2] = ws.vec[13]!
          seeds.push({ vec, directFull: true, isWarmStart: true })
        }
      } else if (ws.idxMap === '10_126_d115' && ws.vec.length >= 14) {
        for (const perturb of [0.0008, 0.03, -0.03]) {
          const vec = new Array<number>(pCount).fill(0)
          vec[idxA1] = ws.vec[0]!
          vec[idxA2] = ws.vec[1]!
          if (!tieA3ToA1) vec[idxA3] = ws.vec[2]!
          vec[idxA4] = ws.vec[3]!
          vec[idxB1] = ws.vec[4]!
          vec[idxB2] = ws.vec[5]!
          vec[idxB3] = ws.vec[6]!
          vec[idxB4] = ws.vec[7]!
          vec[idxSd] = ws.vec[8]!
          vec[idxR] = ws.vec[9]!
          if (idxT1d >= 0) vec[idxT1d] = ws.vec[10]!
          if (idxT15d >= 0) vec[idxT15d] = ws.vec[11]!
          if (idxT1u >= 0) vec[idxT1u] = perturb
          if (idxT15u >= 0) vec[idxT15u] = -perturb
          vec[idxMr1] = ws.vec[12]!
          if (idxMr2 >= 0) vec[idxMr2] = ws.vec[13]!
          seeds.push({ vec, directFull: true, isWarmStart: true })
        }
      }
    }
  }

  const seedCount = Math.min(cfg.seedBudget ?? 5, baseBlocks.length)
  for (let sIdx = 0; sIdx < seedCount; sIdx += 1) {
    const b = baseBlocks[sIdx]!
    const vec = new Array<number>(pCount).fill(0)
    vec[idxA1] = b[0]!
    vec[idxA2] = b[1]!
    if (!tieA3ToA1) vec[idxA3] = b[2]!
    vec[idxA4] = b[3]!
    vec[idxB1] = b[4]!
    vec[idxB2] = b[5]!
    vec[idxB3] = b[6]!
    vec[idxB4] = b[7]!
    vec[idxSd] = b[8]!
    vec[idxR] = b[9]!
    const sgn = sIdx % 2 === 0 ? 1 : -1
    if (idxC120 >= 0) vec[idxC120] = sgn * (0.65 + 0.3 * (sIdx % 3))
    if (idxT1d >= 0) vec[idxT1d] = sgn * (0.06 + 0.04 * (sIdx % 3))
    if (idxT15d >= 0) vec[idxT15d] = -sgn * (0.05 + 0.03 * (sIdx % 3))
    if (idxT1u >= 0) vec[idxT1u] = sgn * (0.06 + 0.04 * (sIdx % 2))
    if (idxT15u >= 0) vec[idxT15u] = -sgn * (0.04 + 0.03 * (sIdx % 2))
    vec[idxMr1] = -0.85 * sgn
    if (idxMr2 >= 0) vec[idxMr2] = 0.85 * sgn
    seeds.push({ vec, directFull: sIdx === 0 || sIdx === 2, isWarmStart: false })
  }

  const objCharged = (raw: readonly number[]): number => evalChargedFast(clampParams(raw)) + paramPenalty(raw)
  const objFull = (raw: readonly number[]): number => {
    const ev = evalFast(clampParams(raw))
    if (!ev) return 1e9 + paramPenalty(raw)
    const jSignPen = ev.qO.jarlskogSigned <= 0 ? 180 : 0
    return ev.chi2Seventeen + jSignPen + paramPenalty(raw)
  }

  const stage1: { readonly p: number[]; readonly sc: number }[] = []
  for (const { vec, directFull, isWarmStart } of seeds) {
    if (isWarmStart) {
      const pInit = clampParams(vec)
      const evInit = evalFast(pInit)
      if (evInit) {
        const scInit = evInit.chi2Seventeen + (evInit.qO.jarlskogSigned <= 0 ? 180 : 0)
        stage1.push({ p: pInit, sc: scInit })
      }
    }
    const step1 = vec.map((z, i) =>
      isWarmStart
        ? vevIndices.has(i)
          ? Math.max(Math.abs(z) * 0.12, 0.025)
          : Math.max(Math.abs(z) * 0.06, 0.04)
        : vevIndices.has(i)
          ? 0.14
          : 0.34,
    )
    const stage1Objective = directFull ? objFull : objCharged
    const r1 = nelderMead(vec, step1, 2200, stage1Objective)
    const r1b = nelderMead(
      r1.x,
      r1.x.map((z, i) => (vevIndices.has(i) ? Math.max(Math.abs(z) * 0.12, 0.01) : Math.max(Math.abs(z) * 0.1, 0.01))),
      1600,
      stage1Objective,
    )
    let p1 = clampParams(r1b.x)
    p1 = optimizeMr(p1)
    const ev1 = evalFast(p1)
    const sc1 = ev1 ? ev1.chi2Seventeen + (ev1.qO.jarlskogSigned <= 0 ? 180 : 0) : 1e9
    stage1.push({ p: p1, sc: sc1 })
  }
  stage1.sort((x, y) => x.sc - y.sc)

  let bestP = stage1[0]!.p
  let bestEval = evalFast(bestP)!
  let bestObj = bestEval.chi2Seventeen + (bestEval.qO.jarlskogSigned <= 0 ? 180 : 0)
  const polishCycles = cfg.deepPolish ? [0.11, 0.045, 0.018, 0.006, 0.002] : [0.09, 0.028, 0.007]
  const polishIters = cfg.deepPolish ? 3600 : 2400
  const polishTopCount = cfg.deepPolish ? 3 : 2
  for (let cIdx = 0; cIdx < Math.min(polishTopCount, stage1.length); cIdx += 1) {
    let cur = stage1[cIdx]!.p
    for (let cyc = 0; cyc < polishCycles.length; cyc += 1) {
      const sc = polishCycles[cyc]!
      const rJ = nelderMead(
        cur,
        cur.map((z, i) => (vevIndices.has(i) ? Math.max(Math.abs(z) * sc * 1.4, 0.0015) : Math.max(Math.abs(z) * sc, 0.0015))),
        polishIters,
        objFull,
      )
      cur = clampParams(rJ.x)
      if (cyc < polishCycles.length - 1) cur = optimizeMr(cur)
    }
    const ev = evalFast(cur)
    if (ev) {
      const scObj = ev.chi2Seventeen + (ev.qO.jarlskogSigned <= 0 ? 180 : 0)
      if (scObj < bestObj) {
        bestObj = scObj
        bestP = cur
        bestEval = ev
      }
    }
  }

  // Exact uncached SL(2, Z) invariance verification at tau, -1/tau, and tau + 1
  const evalAtFreshTau = (t: ComplexNumber): Spin10Eval17 | null => {
    const freshBasis = buildLockedTauBasisK0(t, cfg.repD, cfg.n10D, cfg.n5barD, cfg.n1D)
    const { yu, yd, ye, yD, mR } = assembleMatricesFromBasis(freshBasis, bestP)
    return evaluateSpin10Matrices17(yu, yd, ye, yD, mR, cfg.targets)
  }
  const ev0 = evalAtFreshTau(cfg.tau)!
  const evS = evalAtFreshTau(divC(negC(ONE_C), cfg.tau))!
  const evT = evalAtFreshTau(addC(cfg.tau, ONE_C))!
  const sl2zObsErr = Math.max(
    Math.abs(evS.qO.vUs - ev0.qO.vUs) / Math.max(ev0.qO.vUs, 1e-6),
    Math.abs(evT.qO.vUs - ev0.qO.vUs) / Math.max(ev0.qO.vUs, 1e-6),
    Math.abs(evS.qO.mUpOverCharm - ev0.qO.mUpOverCharm) / Math.max(ev0.qO.mUpOverCharm, 1e-6),
    Math.abs(evT.qO.mUpOverCharm - ev0.qO.mUpOverCharm) / Math.max(ev0.qO.mUpOverCharm, 1e-6),
    Math.abs(evS.qO.jarlskogAbs - ev0.qO.jarlskogAbs) / Math.max(ev0.qO.jarlskogAbs, 1e-6),
    Math.abs(evT.qO.jarlskogAbs - ev0.qO.jarlskogAbs) / Math.max(ev0.qO.jarlskogAbs, 1e-6),
    Math.abs(evS.lO.sinSq12 - ev0.lO.sinSq12),
    Math.abs(evT.lO.sinSq12 - ev0.lO.sinSq12),
    Math.abs(evS.lO.rNu - ev0.lO.rNu) / Math.max(ev0.lO.rNu, 1e-6),
    Math.abs(evT.lO.rNu - ev0.lO.rNu) / Math.max(ev0.lO.rNu, 1e-6),
    Math.abs(evS.bottomOverTau - ev0.bottomOverTau) / Math.max(ev0.bottomOverTau, 1e-6),
    Math.abs(evT.bottomOverTau - ev0.bottomOverTau) / Math.max(ev0.bottomOverTau, 1e-6),
  )

  // Barbieri-Giudice fine-tuning measure across all parameters
  let bgAll = 0
  let bgMuOverMc = 0
  let bgExclMuMc = 0
  const eps = 1e-5
  for (let i = 0; i < bestP.length; i += 1) {
    if (Math.abs(bestP[i]!) < 1e-12) continue
    const pp = [...bestP]
    const pm = [...bestP]
    pp[i] = bestP[i]! * (1 + eps)
    pm[i] = bestP[i]! * (1 - eps)
    const op = evalFast(pp)
    const om = evalFast(pm)
    if (!op || !om) continue
    const obsChecks: readonly [string, number, number, number][] = [
      ['m_u/m_c', op.qO.mUpOverCharm, om.qO.mUpOverCharm, bestEval.qO.mUpOverCharm],
      ['m_c/m_t', op.qO.mCharmOverTop, om.qO.mCharmOverTop, bestEval.qO.mCharmOverTop],
      ['m_d/m_s', op.qO.mDownOverStrange, om.qO.mDownOverStrange, bestEval.qO.mDownOverStrange],
      ['m_s/m_b', op.qO.mStrangeOverBottom, om.qO.mStrangeOverBottom, bestEval.qO.mStrangeOverBottom],
      ['|V_us|', op.qO.vUs, om.qO.vUs, bestEval.qO.vUs],
      ['|V_cb|', op.qO.vCb, om.qO.vCb, bestEval.qO.vCb],
      ['|V_ub|', op.qO.vUb, om.qO.vUb, bestEval.qO.vUb],
      ['delta_CKM', op.qO.deltaCkmDegrees, om.qO.deltaCkmDegrees, bestEval.qO.deltaCkmDegrees],
      ['m_e/m_mu', op.lO.electronOverMuon, om.lO.electronOverMuon, bestEval.lO.electronOverMuon],
      ['m_mu/m_tau', op.lO.muonOverTau, om.lO.muonOverTau, bestEval.lO.muonOverTau],
      ['r_nu', op.lO.rNu, om.lO.rNu, bestEval.lO.rNu],
      ['sin2_12', op.lO.sinSq12, om.lO.sinSq12, bestEval.lO.sinSq12],
      ['sin2_13', op.lO.sinSq13, om.lO.sinSq13, bestEval.lO.sinSq13],
      ['sin2_23', op.lO.sinSq23, om.lO.sinSq23, bestEval.lO.sinSq23],
      ['m_b/m_tau', op.bottomOverTau, om.bottomOverTau, bestEval.bottomOverTau],
      ['m_mu/m_s', op.muonOverStrange, om.muonOverStrange, bestEval.muonOverStrange],
      ['m_d/m_e', op.downOverElectron, om.downOverElectron, bestEval.downOverElectron],
    ]
    for (const [name, vp, vm, v0] of obsChecks) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
      if (bg > bgAll) bgAll = bg
      if (name === 'm_u/m_c' && bg > bgMuOverMc) bgMuOverMc = bg
      if (name !== 'm_u/m_c' && bg > bgExclMuMc) bgExclMuMc = bg
    }
  }

  const yukMags = [1]
  for (let i = 0; i < bestP.length; i += 1) {
    if (!vevIndices.has(i)) yukMags.push(Math.abs(bestP[i]!))
  }
  const minYuk = Math.min(...yukMags)
  const maxYuk = Math.max(...yukMags)
  const strictlyO1Val = maxYuk <= 4.001 && minYuk >= 0.249
  const yukawaSpread = maxYuk / Math.max(minYuk, 1e-12)

  const vevParts = [`s_d=${bestP[idxSd]!.toFixed(3)}`, `r=${bestP[idxR]!.toFixed(3)}`]
  if (idxT1d >= 0) vevParts.push(`t1d=${bestP[idxT1d]!.toFixed(3)}`)
  if (idxT15d >= 0) vevParts.push(`t15d=${bestP[idxT15d]!.toFixed(3)}`)
  if (idxT1u >= 0) vevParts.push(`t1u=${bestP[idxT1u]!.toFixed(3)}`)
  if (idxT15u >= 0) vevParts.push(`t15u=${bestP[idxT15u]!.toFixed(3)}`)

  const fmtRel = (name: string, val: number, tgt: number): string => {
    const pct = ((val - tgt) / Math.max(Math.abs(tgt), 1e-12)) * 100
    const sgn = pct >= 0 ? '+' : ''
    return `${name}=${sgn}${pct.toFixed(1)}%`
  }
  const observableSummary = [
    fmtRel('u/c', bestEval.qO.mUpOverCharm, cfg.targets.mUpOverCharm),
    fmtRel('c/t', bestEval.qO.mCharmOverTop, cfg.targets.mCharmOverTop),
    fmtRel('d/s', bestEval.qO.mDownOverStrange, cfg.targets.mDownOverStrange),
    fmtRel('s/b', bestEval.qO.mStrangeOverBottom, cfg.targets.mStrangeOverBottom),
    fmtRel('Vus', bestEval.qO.vUs, cfg.targets.vUs),
    fmtRel('Vcb', bestEval.qO.vCb, cfg.targets.vCb),
    fmtRel('Vub', bestEval.qO.vUb, cfg.targets.vUb),
    fmtRel('dCKM', bestEval.qO.deltaCkmDegrees, cfg.targets.deltaCkmDegrees),
    fmtRel('e/mu', bestEval.lO.electronOverMuon, cfg.targets.mElectronOverMuon),
    fmtRel('mu/tau', bestEval.lO.muonOverTau, cfg.targets.mMuonOverTau),
    fmtRel('rNu', bestEval.lO.rNu, FLAVOR_ANCHORS.leptonTargets.rNuNormal),
    fmtRel('s12', bestEval.lO.sinSq12, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta12),
    fmtRel('s13', bestEval.lO.sinSq13, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta13),
    fmtRel('s23', bestEval.lO.sinSq23, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta23),
    fmtRel('b/tau', bestEval.bottomOverTau, cfg.targets.mBottomOverTau),
    fmtRel('mu/s', bestEval.muonOverStrange, cfg.targets.mMuonOverStrange),
    fmtRel('d/e', bestEval.downOverElectron, cfg.targets.mDownOverElectron),
  ].join(' ')

  const dof17 = 17 - pCount
  const dof15Indep = 15 - pCount
  const isUnsplit = cfg.n10D === cfg.n5barD && cfg.n5barD === cfg.n1D

  const row: Spin10Closure17Row = {
    benchmarkId: cfg.benchmarkId,
    label: cfg.label,
    targetScale: cfg.targetScale,
    tauLabel: cfg.tauLabel,
    tauRe: cfg.tau.real,
    tauIm: cfg.tau.imaginary,
    bulkMode: isUnsplit ? 'UNSPLIT_16_L' : 'SU5_SPLIT',
    bulkLayers: `(${cfg.n10D},${cfg.n5barD},${cfg.n1D})`,
    repD: cfg.repD,
    higgsMode: cfg.higgsMode,
    phaseSpec: cfg.phaseLabel,
    parameterCount: pCount,
    dof17,
    dof15Indep,
    strictlyO1: strictlyO1Val,
    yukawaSpread,
    rmsSeventeenPct: bestEval.rmsSeventeenPct,
    rmsFifteenIndepPct: bestEval.rmsFifteenIndepPct,
    chi2Seventeen: bestEval.chi2Seventeen,
    chi2PerDof17: bestEval.chi2Seventeen / Math.max(1, dof17),
    chi2FifteenIndep: bestEval.chi2FifteenIndep,
    chi2PerDof15: bestEval.chi2FifteenIndep / Math.max(1, dof15Indep),
    quarkRmsPct: bestEval.qO.rmsEightObsPct,
    leptonRmsPct: bestEval.lO.rmsSixObsPct,
    deltaCkmDegrees: bestEval.qO.deltaCkmDegrees,
    vTd: bestEval.qO.vTd,
    physicalJckmPositive: bestEval.qO.jarlskogSigned > 0,
    deltaPmnsDegrees: bestEval.lO.deltaCpDegrees,
    sumMnuMeV: bestEval.lO.sumMnuMeV,
    mBetaBetaMeV: bestEval.lO.mBetaBetaMeV,
    bottomOverTau: bestEval.bottomOverTau,
    muonOverStrange: bestEval.muonOverStrange,
    downOverElectron: bestEval.downOverElectron,
    bgMuOverMc,
    bgExclMuMc,
    bgAll,
    takagiResidual: bestEval.lO.takagiResidual,
    mrInvResidual: bestEval.lO.mrInvResidual,
    sl2zObsErr,
    vevSummary: vevParts.join(', '),
    observableSummary,
  }
  return { row, bestVector: bestP }
}

export interface Test2Spin10ClosureResult {
  readonly clebschAudit: Clebsch120Audit
  readonly unsplit16Rows: readonly Spin10Closure17Row[]
  readonly lockedBasin10And126Rows: readonly Spin10Closure17Row[]
  readonly canonical120HClosureRows: readonly Spin10Closure17Row[]
  readonly bestOverallRow: Spin10Closure17Row
  readonly bestUnsplitRow: Spin10Closure17Row
}

export function runTest2Canonical120HClosure(
  smTargets: RunningFlavorTargets,
  mssmTargets: RunningFlavorTargets,
  tauM: ComplexNumber,
  tauLockClosest: ComplexNumber,
  tauLockClosestLabel: string,
  tauLock133: ComplexNumber,
  tauLock133Label: string,
  tauLockA3179: ComplexNumber,
  tauLockA3179Label: string,
  tauLockSugra: ComplexNumber,
  tauLockSugraLabel: string,
): Test2Spin10ClosureResult {
  const clebschAudit = auditCanonical120HClebschAndCovariance(tauLockClosest)
  // Exact CP-conjugate global Minkowski minimum (+Re tau, +Im tau) of real-integer W = S(1+6u+10u^2)/eta^6
  // Conjugating tau -> -conj(tau) and alpha -> -alpha preserves V = 0 identically and flips J_CKM -> -J_CKM > 0.
  const tauLockA3179Cp = complex(-tauLockA3179.real, tauLockA3179.imaginary)

  // 2A: Pure Unsplit 16_L (ZERO SU(5) bulk splitting!) with exact SL(2,Z)-covariant k_120 = 0
  const unsplit16Rows: Spin10Closure17Row[] = [
    runSpin10Closure17Fit({
      benchmarkId: 'U1',
      label: 'Unsplit 16_L n=0, tau_M, repD=0, 10+126+120(15)',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tau: tauM,
      tauLabel: 'locked tau_M (j=+864i)',
      n10D: 0,
      n5barD: 0,
      n1D: 0,
      repD: 0,
      higgsMode: 'PLUS_120_PS15',
      alphaDRad: Math.PI / 2,
      alphaURad: -Math.PI / 6,
      alpha120Ps1DRad: 0,
      alpha120Ps1URad: 0,
      alpha120Ps15DRad: Math.PI / 2,
      alpha120Ps15URad: Math.PI / 2,
      phaseLabel: 'Z[z72] (pi/2,-pi/6,15:i,i)',
      seedBudget: 4,
    }).row,
    runSpin10Closure17Fit({
      benchmarkId: 'U2',
      label: 'Unsplit 16_L n=0, tau_398, repD=0, 10+126+120(15)',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tau: tauLockClosest,
      tauLabel: tauLockClosestLabel,
      n10D: 0,
      n5barD: 0,
      n1D: 0,
      repD: 0,
      higgsMode: 'PLUS_120_PS15',
      alphaDRad: Math.PI / 2,
      alphaURad: -Math.PI / 6,
      alpha120Ps1DRad: 0,
      alpha120Ps1URad: 0,
      alpha120Ps15DRad: Math.PI / 2,
      alpha120Ps15URad: Math.PI / 2,
      phaseLabel: 'Z[z72] (pi/2,-pi/6,15:i,i)',
      seedBudget: 4,
    }).row,
    runSpin10Closure17Fit({
      benchmarkId: 'U3',
      label: 'Unsplit 16_L n=0, tau_398, 120_down(1+15) p=14',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tau: tauLockClosest,
      tauLabel: tauLockClosestLabel,
      n10D: 0,
      n5barD: 0,
      n1D: 0,
      repD: 0,
      higgsMode: 'PLUS_120_DOWN_PS1_PS15',
      alphaDRad: Math.PI / 2,
      alphaURad: -Math.PI / 6,
      alpha120Ps1DRad: 0,
      alpha120Ps1URad: 0,
      alpha120Ps15DRad: Math.PI / 2,
      alpha120Ps15URad: 0,
      phaseLabel: 'Z[z72] (pi/2,-pi/6,d1:0,d15:i)',
      seedBudget: 5,
    }).row,
    runSpin10Closure17Fit({
      benchmarkId: 'U4',
      label: 'Unsplit 16_L n=4, tau_398, repD=0, 10+126+120(15)',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tau: tauLockClosest,
      tauLabel: tauLockClosestLabel,
      n10D: 4,
      n5barD: 4,
      n1D: 4,
      repD: 0,
      higgsMode: 'PLUS_120_PS15',
      alphaDRad: Math.PI / 2,
      alphaURad: -Math.PI / 6,
      alpha120Ps1DRad: 0,
      alpha120Ps1URad: 0,
      alpha120Ps15DRad: Math.PI / 2,
      alpha120Ps15URad: Math.PI / 2,
      phaseLabel: 'Z[z72] (pi/2,-pi/6,15:i,i)',
      seedBudget: 4,
    }).row,
    runSpin10Closure17Fit({
      benchmarkId: 'U5',
      label: 'Unsplit 16_L n=4, tau_398, repD=2, 10+126+120(15)',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tau: tauLockClosest,
      tauLabel: tauLockClosestLabel,
      n10D: 4,
      n5barD: 4,
      n1D: 4,
      repD: 2,
      higgsMode: 'PLUS_120_PS15',
      alphaDRad: Math.PI / 2,
      alphaURad: -Math.PI / 6,
      alpha120Ps1DRad: 0,
      alpha120Ps1URad: 0,
      alpha120Ps15DRad: Math.PI / 2,
      alpha120Ps15URad: Math.PI / 2,
      phaseLabel: 'Z[z72] (pi/2,-pi/6,15:i,i)',
      tieMrAnti: true,
      seedBudget: 4,
    }).row,
  ]

  // 2B: Dynamically Locking Round-5 A3-17-3 & A3-17-9 (pure 10_H + 126_H, p = 12, DoF_17 = 5, DoF_15 = 3!)
  const fitL1 = runSpin10Closure17Fit({
    benchmarkId: 'L1',
    label: 'Locked tau_398 (10+126 only, MSSM (5,3,3), p=12!)',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockClosest,
    tauLabel: tauLockClosestLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PURE_10_126',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (+pi/2, -pi/6)',
    seedBudget: 5,
  })
  const fitL2 = runSpin10Closure17Fit({
    benchmarkId: 'L2',
    label: 'Locked tau_133 (10+126 only, MSSM (5,3,3), p=12!)',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLock133,
    tauLabel: tauLock133Label,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PURE_10_126',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (+pi/2, -pi/6)',
    seedBudget: 5,
  })
  const fitL3 = runSpin10Closure17Fit({
    benchmarkId: 'L3',
    label: 'Locked +tau_A3179 (10+126 only, SM (5,2,2), p=12!)',
    targets: smTargets,
    targetScale: 'SM',
    tau: tauLockA3179Cp,
    tauLabel: `${tauLockA3179Label} [CP+]`,
    n10D: 5,
    n5barD: 2,
    n1D: 2,
    repD: 0,
    higgsMode: 'PURE_10_126',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (-pi/6, -pi/9)',
    seedBudget: 5,
  })
  const fitL4 = runSpin10Closure17Fit({
    benchmarkId: 'L4',
    label: 'Locked tau_SUGRA (10+126 only, MSSM (5,3,3), p=12)',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockSugra,
    tauLabel: tauLockSugraLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PURE_10_126',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (+pi/2, -pi/6)',
    seedBudget: 4,
  })
  const lockedBasin10And126Rows: Spin10Closure17Row[] = [fitL1.row, fitL2.row, fitL3.row, fitL4.row]

  // 2C: Canonical Spin(10) 10_H + 126_H + 120_H (EXACT k_120 = 0!) at locked vacua (0 free phases!)
  const fitC1 = runSpin10Closure17Fit({
    benchmarkId: 'C1',
    label: 'tau_398 + 120(15,2,2), MSSM (5,3,3), p=14 DoF15=1',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockClosest,
    tauLabel: tauLockClosestLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_PS15',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: Math.PI / 2,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,15:i,i)',
    warmStartParams: [{ idxMap: '10_126', vec: fitL1.bestVector }],
    seedBudget: 4,
  })
  const fitC2 = runSpin10Closure17Fit({
    benchmarkId: 'C2',
    label: 'tau_398 + 120_down(1+15), MSSM (5,3,3), p=14 DoF15=1',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockClosest,
    tauLabel: tauLockClosestLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_DOWN_PS1_PS15',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,d1:0,d15:i)',
    warmStartParams: [{ idxMap: '10_126', vec: fitL1.bestVector }],
    seedBudget: 5,
    deepPolish: true,
  })
  const fitC3 = runSpin10Closure17Fit({
    benchmarkId: 'C3',
    label: 'tau_398 + 120(1,2,2), MSSM (5,3,3), p=14 DoF15=1',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockClosest,
    tauLabel: tauLockClosestLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_PS1',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: Math.PI / 2,
    alpha120Ps1URad: Math.PI / 2,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,1:i,i)',
    warmStartParams: [{ idxMap: '10_126', vec: fitL1.bestVector }],
    seedBudget: 4,
  })
  const fitC4 = runSpin10Closure17Fit({
    benchmarkId: 'C4',
    label: 'tau_398 + 120(1+15), MSSM (5,3,3), p=16 DoF17=1',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockClosest,
    tauLabel: tauLockClosestLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_PS1_AND_PS15',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: -Math.PI / 6,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: Math.PI / 2,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,1:0,-pi/6,15:i,i)',
    warmStartParams: [
      { idxMap: '10_126_15', vec: fitC1.bestVector },
      { idxMap: '10_126_d115', vec: fitC2.bestVector },
    ],
    seedBudget: 4,
    deepPolish: true,
  })
  const fitC5 = runSpin10Closure17Fit({
    benchmarkId: 'C5',
    label: 'tau_133 + 120_down(1+15), MSSM (5,3,3), p=14 DoF15=1',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLock133,
    tauLabel: tauLock133Label,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_DOWN_PS1_PS15',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,d1:0,d15:i)',
    warmStartParams: [{ idxMap: '10_126', vec: fitL2.bestVector }],
    seedBudget: 4,
  })
  const fitC6 = runSpin10Closure17Fit({
    benchmarkId: 'C6',
    label: '+tau_A3179 + 120_down(1+15), SM (5,2,2), p=14 DoF15=1',
    targets: smTargets,
    targetScale: 'SM',
    tau: tauLockA3179Cp,
    tauLabel: `${tauLockA3179Label} [CP+]`,
    n10D: 5,
    n5barD: 2,
    n1D: 2,
    repD: 0,
    higgsMode: 'PLUS_120_DOWN_PS1_PS15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (-pi/6,-pi/9,d1:0,d15:-i)',
    warmStartParams: [{ idxMap: '10_126', vec: fitL3.bestVector }],
    seedBudget: 5,
    deepPolish: true,
  })
  const fitC7 = runSpin10Closure17Fit({
    benchmarkId: 'C7',
    label: '+tau_A3179 + 120(1+15), SM (5,2,2), p=16 DoF17=1',
    targets: smTargets,
    targetScale: 'SM',
    tau: tauLockA3179Cp,
    tauLabel: `${tauLockA3179Label} [CP+]`,
    n10D: 5,
    n5barD: 2,
    n1D: 2,
    repD: 0,
    higgsMode: 'PLUS_120_PS1_AND_PS15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: Math.PI / 6,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: -Math.PI / 2,
    phaseLabel: 'Z[z72] (-pi/6,-pi/9,1:0,+pi/6,15:-i,-i)',
    warmStartParams: [{ idxMap: '10_126_d115', vec: fitC6.bestVector }],
    seedBudget: 4,
    deepPolish: true,
  })
  const fitC8 = runSpin10Closure17Fit({
    benchmarkId: 'C8',
    label: 'tau_M + 120_down(1+15), MSSM (5,3,3), p=14 DoF15=1',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauM,
    tauLabel: 'locked tau_M (j=+864i)',
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_DOWN_PS1_PS15',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,d1:0,d15:i)',
    seedBudget: 4,
  })
  const fitC9 = runSpin10Closure17Fit({
    benchmarkId: 'C9',
    label: 'tau_SUGRA + 120_down(1+15), MSSM (5,3,3), p=14',
    targets: mssmTargets,
    targetScale: 'MSSM',
    tau: tauLockSugra,
    tauLabel: tauLockSugraLabel,
    n10D: 5,
    n5barD: 3,
    n1D: 3,
    repD: 0,
    higgsMode: 'PLUS_120_DOWN_PS1_PS15',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: 0,
    phaseLabel: 'Z[z72] (pi/2,-pi/6,d1:0,d15:i)',
    warmStartParams: [{ idxMap: '10_126', vec: fitL4.bestVector }],
    seedBudget: 4,
  })

  const canonical120HClosureRows: Spin10Closure17Row[] = [
    fitC1.row,
    fitC2.row,
    fitC3.row,
    fitC4.row,
    fitC5.row,
    fitC6.row,
    fitC7.row,
    fitC8.row,
    fitC9.row,
  ]

  const allRows = [...unsplit16Rows, ...lockedBasin10And126Rows, ...canonical120HClosureRows]
  const bestOverallRow = [...allRows].sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)[0]!
  const bestUnsplitRow = [...unsplit16Rows].sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)[0]!

  return {
    clebschAudit,
    unsplit16Rows,
    lockedBasin10And126Rows,
    canonical120HClosureRows,
    bestOverallRow,
    bestUnsplitRow,
  }
}

// =================================================================================================
// TEST 3: MICROSCOPIC ORIGIN OF W = S P(u) / eta^6 FROM D_4 / F_4 (24-CELL) THETA SERIES
// =================================================================================================

export interface JacobiThetaPack {
  readonly theta2: ComplexNumber
  readonly theta3: ComplexNumber
  readonly theta4: ComplexNumber
  readonly theta2Pow4: ComplexNumber
  readonly theta3Pow4: ComplexNumber
  readonly theta4Pow4: ComplexNumber
  readonly thetaD4Root: ComplexNumber
  readonly thetaD4Spinor: ComplexNumber
  readonly thetaD4DualF4: ComplexNumber
  readonly rho24Cell: ComplexNumber
}

export function evaluateJacobiThetasAndD4(tau: ComplexNumber): JacobiThetaPack {
  const qHalf = expC(mulC(complex(0, Math.PI), tau))

  let t2Sum = ZERO_C
  for (let n = 0; n <= 24; n += 1) {
    const term = expC(mulC(complex(0, Math.PI * (n + 0.5) * (n + 0.5)), tau))
    t2Sum = addC(t2Sum, term)
    if (absC(term) < 1e-18) break
  }
  const theta2 = scaleC(t2Sum, 2)

  let t3Sum = ONE_C
  let t4Sum = ONE_C
  for (let n = 1; n <= 28; n += 1) {
    const qN2 = powIntC(qHalf, n * n)
    const twoQN2 = scaleC(qN2, 2)
    t3Sum = addC(t3Sum, twoQN2)
    t4Sum = n % 2 === 0 ? addC(t4Sum, twoQN2) : subC(t4Sum, twoQN2)
    if (absC(qN2) < 1e-18) break
  }
  const theta3 = t3Sum
  const theta4 = t4Sum

  const theta2Pow4 = powIntC(theta2, 4)
  const theta3Pow4 = powIntC(theta3, 4)
  const theta4Pow4 = powIntC(theta4, 4)

  const thetaD4Root = scaleC(addC(theta3Pow4, theta4Pow4), 0.5)
  const thetaD4Spinor = scaleC(theta2Pow4, 0.5)
  const thetaD4DualF4 = subC(scaleC(theta3Pow4, 2), theta4Pow4)
  const rho24Cell = divC(thetaD4Spinor, thetaD4Root)

  return {
    theta2,
    theta3,
    theta4,
    theta2Pow4,
    theta3Pow4,
    theta4Pow4,
    thetaD4Root,
    thetaD4Spinor,
    thetaD4DualF4,
    rho24Cell,
  }
}

export interface D4LatticeShellCounts {
  readonly normSq0: number
  readonly normSq2: number
  readonly normSq4: number
  readonly normSq6: number
  readonly normSq8: number
  readonly thetaSeriesMatchErr: number
}

export interface D4MicroscopicIdentityRow {
  readonly label: string
  readonly tauRe: number
  readonly tauIm: number
  readonly rhoRe: number
  readonly rhoIm: number
  readonly jacobiAbstruseErr: number
  readonly etaTripleProductErr: number
  readonly d4DualScalingErr: number
  readonly d4Gamma02TransformErr: number
  readonly d4PoissonSInvErr: number
  readonly e4FromThetaErr: number
  readonly e4FromD4GlueErr: number
  readonly e6FromThetaPlusSignErr: number
  readonly e6FromD4PolyErr: number
  readonly eta24FromD4Err: number
  readonly uFromRhoErr: number
  readonly uMinus1FromRhoErr: number
  readonly sCubedFromRhoErr: number
  readonly kahlerGWeightMinus3Err: number
  readonly wrongWeightMinus2BreakErr: number
}

export interface Test3D4ThetaOriginResult {
  readonly d4ShellCounts: D4LatticeShellCounts
  readonly identityRows: readonly D4MicroscopicIdentityRow[]
  readonly maxIdentityErrAcrossAllPoints: number
  readonly rhoAtIExactErr: number
  readonly rhoAtOmegaExactErr: number
  readonly fluxQuantaDisclosure: string
}

export function runTest3D4MicroscopicOrigin(
  tauM: ComplexNumber,
  tauLockStab: ComplexNumber,
): Test3D4ThetaOriginResult {
  const counts = new Map<number, number>()
  for (let x1 = -3; x1 <= 3; x1 += 1) {
    for (let x2 = -3; x2 <= 3; x2 += 1) {
      for (let x3 = -3; x3 <= 3; x3 += 1) {
        for (let x4 = -3; x4 <= 3; x4 += 1) {
          if (((x1 + x2 + x3 + x4) & 1) !== 0) continue
          const n2 = x1 * x1 + x2 * x2 + x3 * x3 + x4 * x4
          if (n2 <= 8) counts.set(n2, (counts.get(n2) ?? 0) + 1)
        }
      }
    }
  }
  const tauCheck = complex(0, 1.5)
  const qCheck = expC(mulC(complex(0, 2 * Math.PI), tauCheck))
  let shellSum = ZERO_C
  for (let n = 0; n <= 4; n += 1) {
    shellSum = addC(shellSum, scaleC(powIntC(qCheck, n), counts.get(2 * n) ?? 0))
  }
  const exactD4AtCheck = evaluateJacobiThetasAndD4(tauCheck).thetaD4Root
  const thetaSeriesMatchErr = absC(subC(shellSum, exactD4AtCheck)) / absC(exactD4AtCheck)
  const d4ShellCounts: D4LatticeShellCounts = {
    normSq0: counts.get(0) ?? 0,
    normSq2: counts.get(2) ?? 0,
    normSq4: counts.get(4) ?? 0,
    normSq6: counts.get(6) ?? 0,
    normSq8: counts.get(8) ?? 0,
    thetaSeriesMatchErr,
  }

  const testPoints: readonly { readonly label: string; readonly tau: ComplexNumber }[] = [
    { label: 'Elliptic tau = i', tau: IMAGINARY_I },
    { label: 'Elliptic tau = omega', tau: OMEGA_C },
    { label: 'Global Minkowski tau_M', tau: tauM },
    { label: 'Basin-Lock tau_lock', tau: tauLockStab },
    { label: 'Generic interior A', tau: complex(-0.23, 1.27) },
    { label: 'Generic interior B', tau: complex(0.31, 1.53) },
  ]

  const relErr = (a: ComplexNumber, b: ComplexNumber): number =>
    absC(subC(a, b)) / Math.max(absC(a), absC(b), 1)

  const identityRows: D4MicroscopicIdentityRow[] = testPoints.map(({ label, tau }) => {
    const th = evaluateJacobiThetasAndD4(tau)
    const mf = evaluateModularBaseForms(tau)

    const jacobiAbstruseErr = relErr(th.theta3Pow4, addC(th.theta2Pow4, th.theta4Pow4))
    const etaCubed = powIntC(mf.eta, 3)
    const rhsTriple = scaleC(mulC(mulC(th.theta2, th.theta3), th.theta4), 0.5)
    const etaTripleProductErr = relErr(etaCubed, rhsTriple)

    const thetaHalf = evaluateJacobiThetasAndD4(scaleC(tau, 0.5)).thetaD4Root
    const d4DualScalingErr = relErr(th.thetaD4DualF4, thetaHalf)

    const twoTauPlus1 = addC(scaleC(tau, 2), ONE_C)
    const tauG02 = divC(tau, twoTauPlus1)
    const lhsG02 = evaluateJacobiThetasAndD4(tauG02).thetaD4Root
    const rhsG02 = mulC(mulC(twoTauPlus1, twoTauPlus1), th.thetaD4Root)
    const d4Gamma02TransformErr = relErr(lhsG02, rhsG02)

    const lhsPoisson = evaluateJacobiThetasAndD4(divC(negC(ONE_C), tau)).thetaD4Root
    const iTauSq = negC(mulC(tau, tau))
    const rhsPoisson = scaleC(mulC(iTauSq, th.thetaD4DualF4), 0.5)
    const d4PoissonSInvErr = relErr(lhsPoisson, rhsPoisson)

    const e4FromTheta = scaleC(
      addC(
        addC(mulC(th.theta2Pow4, th.theta2Pow4), mulC(th.theta3Pow4, th.theta3Pow4)),
        mulC(th.theta4Pow4, th.theta4Pow4),
      ),
      0.5,
    )
    const e4FromThetaErr = relErr(mf.e4, e4FromTheta)

    const a = th.thetaD4Root
    const b = th.thetaD4Spinor
    const a2 = mulC(a, a)
    const b2 = mulC(b, b)
    const e4FromD4Glue = addC(a2, scaleC(b2, 3))
    const e4FromD4GlueErr = relErr(mf.e4, e4FromD4Glue)

    const f1 = addC(th.theta3Pow4, th.theta4Pow4)
    const f2 = subC(th.theta4Pow4, th.theta2Pow4)
    const f3 = addC(th.theta2Pow4, th.theta3Pow4)
    const e6FromTheta = scaleC(mulC(mulC(f1, f2), f3), 0.5)
    const e6FromThetaPlusSignErr = relErr(mf.e6, e6FromTheta)

    const e6FromD4Poly = mulC(a, subC(a2, scaleC(b2, 9)))
    const e6FromD4PolyErr = relErr(mf.e6, e6FromD4Poly)

    const a2MinusB2 = subC(a2, b2)
    const eta24FromD4 = scaleC(mulC(b2, mulC(a2MinusB2, a2MinusB2)), 1 / 64)
    const eta24Direct = powIntC(mf.eta, 24)
    const eta24FromD4Err = relErr(eta24Direct, eta24FromD4)

    const rho = th.rho24Cell
    const rho2 = mulC(rho, rho)
    const oneMinusRho2 = subC(ONE_C, rho2)
    const denomU = scaleC(mulC(rho2, mulC(oneMinusRho2, oneMinusRho2)), 27)
    const uDirect = scaleC(mf.jFromEta, 1 / 1728)
    const uFromRho = divC(powIntC(addC(ONE_C, scaleC(rho2, 3)), 3), denomU)
    const uFromRhoErr = relErr(uDirect, uFromRho)

    const uMinus1Direct = subC(uDirect, ONE_C)
    const uMinus1FromRho = divC(powIntC(subC(ONE_C, scaleC(rho2, 9)), 2), denomU)
    const uMinus1FromRhoErr = relErr(uMinus1Direct, uMinus1FromRho)

    const sDirect = divC(mulC(mf.e6, mf.e4), powIntC(mf.eta, 20))
    const sCubedDirect = powIntC(sDirect, 3)
    const sCubedNum = scaleC(
      mulC(powIntC(subC(ONE_C, scaleC(rho2, 9)), 3), powIntC(addC(ONE_C, scaleC(rho2, 3)), 3)),
      32768,
    )
    const sCubedDen = mulC(powIntC(rho, 5), powIntC(oneMinusRho2, 5))
    const sCubedFromRho = divC(sCubedNum, sCubedDen)
    const sCubedFromRhoErr = relErr(sCubedDirect, sCubedFromRho)

    const evalG = (t: ComplexNumber, etaExp: number): number => {
      const m = evaluateModularBaseForms(t)
      const u = scaleC(m.jFromEta, 1 / 1728)
      const wPoly = addC(addC(ONE_C, u), mulC(u, u))
      const wVal = divC(wPoly, powIntC(m.eta, etaExp))
      const magSq = Math.max(normSqC(wVal), 1e-300)
      return -3 * Math.log(2 * t.imaginary) + Math.log(magSq)
    }
    const g0 = evalG(tau, 6)
    const gS = evalG(divC(negC(ONE_C), tau), 6)
    const gT = evalG(addC(tau, ONE_C), 6)
    const kahlerGWeightMinus3Err = Math.max(Math.abs(gS - g0), Math.abs(gT - g0))

    const gWrong0 = evalG(tau, 4)
    const gWrongS = evalG(divC(negC(ONE_C), tau), 4)
    const wrongWeightMinus2BreakErr = Math.abs(gWrongS - gWrong0)

    return {
      label,
      tauRe: tau.real,
      tauIm: tau.imaginary,
      rhoRe: rho.real,
      rhoIm: rho.imaginary,
      jacobiAbstruseErr,
      etaTripleProductErr,
      d4DualScalingErr,
      d4Gamma02TransformErr,
      d4PoissonSInvErr,
      e4FromThetaErr,
      e4FromD4GlueErr,
      e6FromThetaPlusSignErr,
      e6FromD4PolyErr,
      eta24FromD4Err,
      uFromRhoErr,
      uMinus1FromRhoErr,
      sCubedFromRhoErr,
      kahlerGWeightMinus3Err,
      wrongWeightMinus2BreakErr,
    }
  })

  let maxIdentityErrAcrossAllPoints = 0
  for (const r of identityRows) {
    maxIdentityErrAcrossAllPoints = Math.max(
      maxIdentityErrAcrossAllPoints,
      r.jacobiAbstruseErr,
      r.etaTripleProductErr,
      r.d4DualScalingErr,
      r.d4Gamma02TransformErr,
      r.d4PoissonSInvErr,
      r.e4FromThetaErr,
      r.e4FromD4GlueErr,
      r.e6FromThetaPlusSignErr,
      r.e6FromD4PolyErr,
      r.eta24FromD4Err,
      r.uFromRhoErr,
      r.uMinus1FromRhoErr,
      r.sCubedFromRhoErr,
      r.kahlerGWeightMinus3Err,
    )
  }

  const rhoI = evaluateJacobiThetasAndD4(IMAGINARY_I).rho24Cell
  const rhoW = evaluateJacobiThetasAndD4(OMEGA_C).rho24Cell
  const rhoAtIExactErr = absC(subC(rhoI, complex(1 / 3, 0)))
  const rhoAtOmegaExactErr = absC(addC(mulC(rhoW, rhoW), complex(1 / 3, 0)))

  const fluxQuantaDisclosure =
    'Exact SL(2, Z) invariance of G = -3 ln(2 Im tau) + ln|W|^2 plus 24-cell D_4/E_8 theta geometry uniquely fixes the functional building blocks eta(tau)^{-6} and u(tau) = (1 + 3 rho^2)^3 / (27 rho^2 (1 - rho^2)^2). However, the specific small integer coefficients (a, b, c) of P(u) = a + b u + c u^2 are NOT uniquely forced by modular invariance alone: they represent discrete quantized 3-form/4-form flux integers on the {3,3,3,4,3} 5-orthoplex cusp cycles (a discrete vacuum-selection input, with zero continuous tuning).'

  return {
    d4ShellCounts,
    identityRows,
    maxIdentityErrAcrossAllPoints,
    rhoAtIExactErr,
    rhoAtOmegaExactErr,
    fluxQuantaDisclosure,
  }
}

// =================================================================================================
// FULL LABORATORY ORCHESTRATOR
// =================================================================================================

export interface BasinLockAnd120HClosureReport {
  readonly runningTargets: {
    readonly smAtMgut: RunningFlavorTargets
    readonly mssmAtMgut: RunningFlavorTargets
  }
  readonly tauMinkowskiControl: ComplexNumber
  readonly test1BasinLock: Test1BasinLockResult
  readonly test2Spin10Closure: Test2Spin10ClosureResult
  readonly test3D4Origin: Test3D4ThetaOriginResult
  readonly elapsedSeconds: number
}

export function runBasinLockAnd120HClosureLab(): BasinLockAnd120HClosureReport {
  const t0 = performance.now()
  const runningTargets = computeRunningTargets()
  const prevVacua = certifyGlobalInteriorVacua()
  const test1BasinLock = runTest1BasinLockScan()

  const tauLockClosest = complex(
    test1BasinLock.closestStabilizerForA3173.tauRe,
    test1BasinLock.closestStabilizerForA3173.tauIm,
  )
  const tauLockClosestLabel = `locked ${test1BasinLock.closestStabilizerForA3173.formula}`

  const tauLock133 = complex(
    test1BasinLock.cleanestStabilizerForA3173.tauRe,
    test1BasinLock.cleanestStabilizerForA3173.tauIm,
  )
  const tauLock133Label = `locked ${test1BasinLock.cleanestStabilizerForA3173.formula}`

  const tauLockA3179 = complex(
    test1BasinLock.bestStabilizerForA3179.tauRe,
    test1BasinLock.bestStabilizerForA3179.tauIm,
  )
  const tauLockA3179Label = `locked ${test1BasinLock.bestStabilizerForA3179.formula}`

  const tauLockSugra = complex(
    test1BasinLock.bestSugraGlobalForA3173.tauRe,
    test1BasinLock.bestSugraGlobalForA3173.tauIm,
  )
  const tauLockSugraLabel = `locked ${test1BasinLock.bestSugraGlobalForA3173.formula}`

  const test2Spin10Closure = runTest2Canonical120HClosure(
    runningTargets.smAtMgut,
    runningTargets.mssmAtMgut,
    prevVacua.tauMinkowski,
    tauLockClosest,
    tauLockClosestLabel,
    tauLock133,
    tauLock133Label,
    tauLockA3179,
    tauLockA3179Label,
    tauLockSugra,
    tauLockSugraLabel,
  )

  const test3D4Origin = runTest3D4MicroscopicOrigin(prevVacua.tauMinkowski, tauLock133)
  const elapsedSeconds = (performance.now() - t0) / 1000

  return {
    runningTargets,
    tauMinkowskiControl: prevVacua.tauMinkowski,
    test1BasinLock,
    test2Spin10Closure,
    test3D4Origin,
    elapsedSeconds,
  }
}
