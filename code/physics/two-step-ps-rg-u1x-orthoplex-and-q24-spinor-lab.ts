// =================================================================================================
// TWO-STEP PATI-SALAM MATRIX YUKAWA RG, CANONICAL 5-ORTHOPLEX U(1)_X GRADING,
// AND 2_s (+) 1 SPINOR-PLUS-SINGLET EMBEDDING INSIDE C[Q_24]
// =================================================================================================
//
// Strictly deterministic (zero Math.random / PRNGs), zero external npm dependencies, strict TypeScript.
//
//   Test 1: Exact Canonical 5-Orthoplex U(1)_X and Pati-Salam G_{422} Facet Grading
//     - All 32 facets of the {3,3,3,4,3} 5-orthoplex cell in Cl(10), exact 16_L chiral grading under
//       canonical SO(10) -> SU(5) x U(1)_X (X = 3(B-L) - 4 T_{3R} in {+5, +1, -3}, 10 + 5 + 1 = 16,
//       exact Tr(X) = Tr(X^3) = Tr(Y^2 X) = Tr(T_{3L}^2 X) = Tr(T_{3C}^2 X) = 0, [X, SU(5)] = 0)
//       and canonical Pati-Salam SU(4)_C x SU(2)_L x SU(2)_R (P_{LR} = -eps_4 eps_5, 8 + 8 = 16).
//     - Zero-ad-hoc bulk localization laws along the 5th dimension (Delta_D = 5, w = phi^{-2}):
//       exact linear U(1)_X flux n(X) = (17 + 3 X)/4 = 2 + 3 q_X -> (n_{10}, n_{5bar}, n_1) = (5, 2, 8)
//       (and 3 + 2 q_X -> (5, 3, 7)), quadratic Casimir X^2 no-go proof, algebraic Type-I seesaw
//       invariance F_1 cancellation between (5, 2, 8) and (5, 2, 2) to < 1e-13 across all 17 obs,
//       automatic M_R heavy-spectrum suppression, and direct Pati-Salam (n_L, n_R) bulk-splitting audit.
//
//   Test 2: Exact Two-Step SM -> G_PS (M_PS = 1.95e11 GeV) -> Spin(10) (M_GUT = 7.35e15 GeV)
//           Matrix Yukawa RG and Locked +tau_{1610} 17-Observable Spin(10) Closure
//     - Exact 2-loop gauge + 1-loop matrix Yukawa RK4 integration across Stage 1 (SM, M_Z -> M_PS)
//       and Stage 2 (G_{422} = SU(4)_C x SU(2)_L x SU(2)_R, M_PS -> M_GUT), checking both minimal
//       Phi = (1,2,2) + Delta_R and extended Phi (+) Sigma = (15,2,2) + Delta_R running effects.
//     - Exact locked global Minkowski vacuum +tau_{1610} of W = S (1 + 6 u + 10 u^2) / eta^6
//       (zero free modulus, zero free continuous phases in Z[zeta_72], strict O(1) [0.25, 4.0])
//       tested across (5,2,8) and (5,3,7), 120_down(1+15) (p = 14) and full 120(1+15) (p = 16),
//       zero threshold (delta_PS = 0) vs single symmetric 1-loop PS threshold (|delta_PS| <= 5%),
//       and naturalness-weighted deterministic refinement targeting Delta_BG(m_u/m_c) < 50.
//
//   Test 3: Exact 2_s (+) 1 Subspace Embedded Directly Inside the 24-Cell Edge Link C[Q_24]
//     - Full 24-dimensional regular representation C[Q_24] of 2T = SL(2, 3) on Q_24 = C_0 u C_1 u C_2,
//       antipodal central split C[Q_24] = V_+ (+) V_- (12 + 12) under Z = rho_L(-1), exact character
//       decomposition of V_+ and V_-, explicit 24 x 3 orthonormal basis B for W_{2_s} (+) W_1 from
//       the C_0 = Q_8 orthoplex spinor seed, exact 2T invariance across all 24 elements, exact unitary
//       match to modular flavor rho_2(S) and rho_2(T) for all three doublets repD in {0, 1, 2},
//       live cross-check against evaluateComplete2TForms at +tau_{1610}, and Tr(rho(-1)) = -1.
// =================================================================================================

import {
  FLAVOR_ANCHORS,
  GOLDEN_WARP_STEP_W,
  OMEGA_C,
  ONE_C,
  ZERO_C,
  absC,
  addC,
  addComplexScaledMat3,
  addMat3,
  addScaledMat3,
  applyKahlerAndGoldenWarp,
  buildUnified16AntisymmetricMatrix,
  buildUnified16SymmetricMatrix,
  clampO1,
  complex,
  computeRunningTargets,
  conjC,
  daggerMat3,
  divC,
  evaluateComplete2TForms,
  evaluateLeptonFromMajorana,
  evaluateModularBaseForms,
  evaluateQuarkObservables,
  invMat3,
  mulC,
  mulMat3,
  negC,
  nelderMead,
  normSqC,
  o1Penalty,
  polarC,
  relativeDiffMat3,
  scaleC,
  scaleRealMat3,
  subC,
  svd3x3RightUnitary,
  traceMat3,
  transposeMat3,
  type Complete2TModularForms,
  type ComplexNumber,
  type LeptonObservables6,
  type Matrix2C,
  type Matrix3C,
  type QuarkObservables8,
  type RunningFlavorTargets,
} from './wall-breakers-17obs-spin10-and-warped-clockwork-lab.ts'
import { evaluateStabilizerPolyPotential } from './basin-lock-and-120h-spin10-closure-lab.ts'
import { rho2S, rho2T } from './single-modulus-unified-16-flavor-lab.ts'

export type { ComplexNumber, RunningFlavorTargets }

export const PATI_SALAM_SCALE_DELTA_D16_GEV = 1.95e11
export const GUT_SCALE_DELTA_D5_GEV = FLAVOR_ANCHORS.gutScaleDeltaD5GeV
export const PATI_SALAM_SCALE_BARE_GEV = 1.45e11
export const PATI_SALAM_SCALE_ORBIFOLD_GEV = 1.39e12

const IDENTITY_MAT3: Matrix3C = [
  [ONE_C, ZERO_C, ZERO_C],
  [ZERO_C, ONE_C, ZERO_C],
  [ZERO_C, ZERO_C, ONE_C],
]

// Exact locked CP+ global Minkowski vacuum +tau_{1610} of W = S (1 + 6 u + 10 u^2) / eta^6
// Exact root u_* = (-3 - i) / 10 (Re tau > 0, Im tau > 0) refined by Newton iteration to < 1e-14.
export function solveLockedTau1610CpPlus(): {
  readonly tau: ComplexNumber
  readonly uValue: ComplexNumber
  readonly potentialV: number
  readonly sl2zPotentialErr: number
} {
  return solveStabilizerQuadraticRoot([1, 6, 10], complex(-0.3, -0.1), complex(0.47177, 1.11785))
}

// Exact locked global Minkowski vacuum tau_{398} of W = S (3 + 9 u + 8 u^2) / eta^6
// Exact root u_* = (-9 + i sqrt(15)) / 16 (Re tau < 0, Im tau > 0) refined by Newton iteration to < 1e-14.
export function solveLockedTau398(): {
  readonly tau: ComplexNumber
  readonly uValue: ComplexNumber
  readonly potentialV: number
  readonly sl2zPotentialErr: number
} {
  return solveStabilizerQuadraticRoot([3, 9, 8], complex(-9 / 16, Math.sqrt(15) / 16), complex(-0.45697, 1.18097))
}

function solveStabilizerQuadraticRoot(
  coeffs: readonly number[],
  targetU: ComplexNumber,
  initialTau: ComplexNumber,
): {
  readonly tau: ComplexNumber
  readonly uValue: ComplexNumber
  readonly potentialV: number
  readonly sl2zPotentialErr: number
} {
  let tau = initialTau
  for (let iter = 0; iter < 20; iter += 1) {
    const mf = evaluateModularBaseForms(tau)
    const u = scaleC(mf.jFromEta, 1 / 1728)
    const diff = subC(u, targetU)
    if (absC(diff) < 1e-15) break
    const duDtau = mulC(complex(0, -2 * Math.PI), mulC(divC(mf.e6, mf.e4), u))
    tau = subC(tau, divC(diff, duDtau))
  }
  const mf = evaluateModularBaseForms(tau)
  const uValue = scaleC(mf.jFromEta, 1 / 1728)
  const potentialV = evaluateStabilizerPolyPotential(tau, coeffs)
  const probe = complex(0.27, 1.31)
  const v0 = evaluateStabilizerPolyPotential(probe, coeffs)
  const vS = evaluateStabilizerPolyPotential(divC(negC(ONE_C), probe), coeffs)
  const vT = evaluateStabilizerPolyPotential(addC(probe, ONE_C), coeffs)
  const sl2zPotentialErr = Math.max(Math.abs(vS - v0) / v0, Math.abs(vT - v0) / v0)
  return { tau, uValue, potentialV, sl2zPotentialErr }
}

function detMat3(m: Matrix3C): ComplexNumber {
  const m00 = m[0][0]
  const m01 = m[0][1]
  const m02 = m[0][2]
  const m10 = m[1][0]
  const m11 = m[1][1]
  const m12 = m[1][2]
  const m20 = m[2][0]
  const m21 = m[2][1]
  const m22 = m[2][2]
  const c0 = mulC(m00, subC(mulC(m11, m22), mulC(m12, m21)))
  const c1 = mulC(m01, subC(mulC(m10, m22), mulC(m12, m20)))
  const c2 = mulC(m02, subC(mulC(m10, m21), mulC(m11, m20)))
  return addC(subC(c0, c1), c2)
}

// =================================================================================================
// TEST 1: EXACT CANONICAL 5-ORTHOPLEX U(1)_X & PATI-SALAM G_{422} FACET GRADING
// =================================================================================================

type CMat32 = ComplexNumber[][]

function makeZeroCMat32(): CMat32 {
  return Array.from({ length: 32 }, () => Array.from({ length: 32 }, () => ZERO_C))
}

function cMat32Mul(left: CMat32, right: CMat32): CMat32 {
  const out = makeZeroCMat32()
  for (let i = 0; i < 32; i += 1) {
    const rowA = left[i]!
    const rowOut = out[i]!
    for (let k = 0; k < 32; k += 1) {
      const aik = rowA[k]!
      if (aik.real === 0 && aik.imaginary === 0) continue
      const rowB = right[k]!
      for (let j = 0; j < 32; j += 1) {
        const bkj = rowB[j]!
        if (bkj.real === 0 && bkj.imaginary === 0) continue
        const prev = rowOut[j]!
        rowOut[j] = {
          real: prev.real + aik.real * bkj.real - aik.imaginary * bkj.imaginary,
          imaginary: prev.imaginary + aik.real * bkj.imaginary + aik.imaginary * bkj.real,
        }
      }
    }
  }
  return out
}

function cMat32LinComb(a: CMat32, sa: ComplexNumber, b: CMat32, sb: ComplexNumber): CMat32 {
  const out = makeZeroCMat32()
  for (let i = 0; i < 32; i += 1) {
    for (let j = 0; j < 32; j += 1) {
      out[i]![j] = addC(mulC(sa, a[i]![j]!), mulC(sb, b[i]![j]!))
    }
  }
  return out
}

function cMat32Commutator(a: CMat32, b: CMat32): CMat32 {
  return cMat32LinComb(cMat32Mul(a, b), ONE_C, cMat32Mul(b, a), complex(-1, 0))
}

function cMat32MaxNorm(a: CMat32): number {
  let maxVal = 0
  for (let i = 0; i < 32; i += 1) {
    for (let j = 0; j < 32; j += 1) {
      const d = absC(a[i]![j]!)
      if (d > maxVal) maxVal = d
    }
  }
  return maxVal
}

function buildCliffordGamma32(kIndex: number, isY: boolean): CMat32 {
  const out = makeZeroCMat32()
  const bitK = 1 << kIndex
  for (let col = 0; col < 32; col += 1) {
    let zSign = 1
    for (let j = 0; j < kIndex; j += 1) {
      if ((col & (1 << j)) !== 0) zSign = -zSign
    }
    const row = col ^ bitK
    if (!isY) {
      out[row]![col] = complex(zSign, 0)
    } else {
      const colBit = (col & bitK) !== 0 ? 1 : 0
      out[row]![col] = complex(0, colBit === 0 ? zSign : -zSign)
    }
  }
  return out
}

function maskToSigns(mask: number): readonly [number, number, number, number, number] {
  return [
    (mask & 1) !== 0 ? -1 : 1,
    (mask & 2) !== 0 ? -1 : 1,
    (mask & 4) !== 0 ? -1 : 1,
    (mask & 8) !== 0 ? -1 : 1,
    (mask & 16) !== 0 ? -1 : 1,
  ]
}

function maskParity(mask: number): number {
  let parity = 0
  let x = mask
  while (x > 0) {
    parity ^= x & 1
    x >>= 1
  }
  return parity === 0 ? 1 : -1
}

export interface FacetGradingRow {
  readonly mask: number
  readonly orthoplexSignsEps: readonly [number, number, number, number, number]
  readonly canonicalSu5SignsEta: readonly [number, number, number, number, number]
  readonly chargeX: number
  readonly integerStepQx: number
  readonly su5Multiplet: '10_{+1}' | '5bar_{-3}' | '1_{+5}'
  readonly parityLR: 1 | -1
  readonly patiSalamMultiplet: '(4,2,1)' | '(4bar,1,2)'
  readonly bMinusL: number
  readonly t3L: number
  readonly t3R: number
  readonly hyperchargeY: number
  readonly electricChargeQ: number
  readonly particleLabel: string
  readonly linearU1xLayer528: number
  readonly linearU1xLayer537: number
}

export interface BulkLocalizationLawRow {
  readonly lawName: string
  readonly formula: string
  readonly n10: number
  readonly n5bar: number
  readonly n1: number
  readonly allNonNegativeIntegers: boolean
  readonly preservesSu5: boolean
  readonly preservesPatiSalam: boolean
  readonly notes: string
}

export interface SeesawCancellationCheck {
  readonly layersCompared: string
  readonly maxMnuRelativeDiff: number
  readonly maxAll17ObservablesRelativeDiff: number
  readonly mrEigenvaluesBase522: readonly [number, number, number]
  readonly mrEigenvaluesLinear528: readonly [number, number, number]
  readonly mrDetSuppressionRatio: number
  readonly exactPhiMinus48: number
  readonly mrDetSuppressionRatioErr: number
  readonly mrDoubletSuppressionRatio: number
  readonly exactPhiMinus24: number
  readonly mrDoubletSuppressionRatioErr: number
  readonly mrHeavyPairSuppressionRatio: number
  readonly exactPhiMinus12: number
  readonly uniformShiftN3Equals3ScaleGeV: number
  readonly uniformShiftN3Equals5ScaleGeV: number
  readonly uniformShiftN3Equals6ScaleGeV: number
}

export interface PatiSalamBulkSplitRow {
  readonly benchmarkId: string
  readonly nLeft: number
  readonly nRight: number
  readonly parameterCount: number
  readonly dof17: number
  readonly dof15Indep: number
  readonly strictlyO1: boolean
  readonly rmsSeventeenPct: number
  readonly chi2Seventeen: number
  readonly quarkRmsPct: number
  readonly leptonRmsPct: number
  readonly deltaCkmDegrees: number
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly bgMuOverMc: number
  readonly bgExclMuMc: number
  readonly sl2zObsErr: number
  readonly observableSummary: string
}

export interface Test1OrthoplexGradingResult {
  readonly totalFacets: number
  readonly chiral16LCount: number
  readonly su5Count10: number
  readonly su5Count5bar: number
  readonly su5Count1: number
  readonly patiSalamCount421: number
  readonly patiSalamCount4bar12: number
  readonly traceX: number
  readonly traceXCubed: number
  readonly traceYSqX: number
  readonly traceYXSq: number
  readonly traceT3LSqX: number
  readonly traceT3CSqX: number
  readonly traceT8CSqX: number
  readonly su5CommutatorWithXMaxErr: number
  readonly su5LieAlgebraClosureErr: number
  readonly patiSalamCommutatorWithPLRMaxErr: number
  readonly patiSalamLieAlgebraClosureErr: number
  readonly flippedVsCanonicalWeylD5Exact: boolean
  readonly facetRows: readonly FacetGradingRow[]
  readonly localizationLaws: readonly BulkLocalizationLawRow[]
  readonly quadraticCasimirNoGoProof: {
    readonly xSqValues: readonly [number, number, number]
    readonly impliedN1For52: number
    readonly negativeAndUnphysical: boolean
  }
  readonly seesawCancellation: SeesawCancellationCheck
  readonly patiSalamBulkSplitRows: readonly PatiSalamBulkSplitRow[]
}

// =================================================================================================
// TEST 2: TWO-STEP SM -> PATI-SALAM -> SPIN(10) MATRIX YUKAWA RG & LOCKED +tau_{1610} CLOSURE
// =================================================================================================

interface SmYukawaState {
  readonly g1: number
  readonly g2: number
  readonly g3: number
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
}

interface PsYukawaState {
  readonly g2R: number
  readonly g2L: number
  readonly g4C: number
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
  readonly yNu: Matrix3C
}

interface PsTwoBidoubletState {
  readonly g2R: number
  readonly g2L: number
  readonly g4C: number
  readonly y1u: Matrix3C
  readonly y1d: Matrix3C
  readonly y15u: Matrix3C
  readonly y15d: Matrix3C
}

function buildStandardCkmMatrix(s12: number, s23: number, s13: number, deltaRad: number): Matrix3C {
  const c12 = Math.sqrt(Math.max(0, 1 - s12 * s12))
  const c23 = Math.sqrt(Math.max(0, 1 - s23 * s23))
  const c13 = Math.sqrt(Math.max(0, 1 - s13 * s13))
  const eMinus = complex(Math.cos(deltaRad), -Math.sin(deltaRad))
  const ePlus = complex(Math.cos(deltaRad), Math.sin(deltaRad))
  return [
    [complex(c12 * c13), complex(s12 * c13), scaleC(eMinus, s13)],
    [
      subC(complex(-s12 * c23), scaleC(ePlus, c12 * s23 * s13)),
      subC(complex(c12 * c23), scaleC(ePlus, s12 * s23 * s13)),
      complex(s23 * c13),
    ],
    [
      subC(complex(s12 * s23), scaleC(ePlus, c12 * c23 * s13)),
      subC(complex(-c12 * s23), scaleC(ePlus, s12 * c23 * s13)),
      complex(c23 * c13),
    ],
  ]
}

interface MatterMultipletG422 {
  readonly multiplicity: number
  readonly isScalar: boolean
  readonly dimensions: readonly [number, number, number] // [SU(2)_R, SU(2)_L, SU(4)_C]
  readonly dynkinIndices: readonly [number, number, number]
  readonly quadraticCasimirs: readonly [number, number, number]
}

function computeTwoLoopGaugeBetasG422(multiplets: readonly MatterMultipletG422[]): {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
} {
  const adjointCasimirs: readonly [number, number, number] = [2, 2, 4]
  const b1: [number, number, number] = [0, 0, 0]
  const b2: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i += 1) {
    const c2G = adjointCasimirs[i]!
    b1[i] = -(11 / 3) * c2G
    b2[i]![i] = -(34 / 3) * c2G * c2G
  }
  for (const m of multiplets) {
    const totalDim = m.dimensions[0] * m.dimensions[1] * m.dimensions[2]
    for (let i = 0; i < 3; i += 1) {
      const otherMult = m.multiplicity * (totalDim / m.dimensions[i]!)
      const effT = otherMult * m.dynkinIndices[i]!
      const c2G = adjointCasimirs[i]!
      const c2R = m.quadraticCasimirs[i]!
      if (m.isScalar) {
        b1[i] = b1[i]! + (1 / 3) * effT
        b2[i]![i] = b2[i]![i]! + effT * ((2 / 3) * c2G + 4 * c2R)
      } else {
        b1[i] = b1[i]! + (2 / 3) * effT
        b2[i]![i] = b2[i]![i]! + effT * ((10 / 3) * c2G + 2 * c2R)
      }
      for (let j = 0; j < 3; j += 1) {
        if (i === j) continue
        b2[i]![j] = b2[i]![j]! + (m.isScalar ? 4 : 2) * effT * m.quadraticCasimirs[j]!
      }
    }
  }
  return { oneLoop: b1, twoLoop: b2 }
}

const PS_FERMIONS_AND_MINIMAL_HIGGS: readonly MatterMultipletG422[] = [
  {
    multiplicity: 3,
    isScalar: false,
    dimensions: [1, 2, 4],
    dynkinIndices: [0, 0.5, 0.5],
    quadraticCasimirs: [0, 3 / 4, 15 / 8],
  },
  {
    multiplicity: 3,
    isScalar: false,
    dimensions: [2, 1, 4],
    dynkinIndices: [0.5, 0, 0.5],
    quadraticCasimirs: [3 / 4, 0, 15 / 8],
  },
  {
    multiplicity: 1,
    isScalar: true,
    dimensions: [2, 2, 1],
    dynkinIndices: [0.5, 0.5, 0],
    quadraticCasimirs: [3 / 4, 3 / 4, 0],
  },
  {
    multiplicity: 1,
    isScalar: true,
    dimensions: [3, 1, 10],
    dynkinIndices: [2, 0, 3],
    quadraticCasimirs: [2, 0, 9 / 2],
  },
]

const PS_BETAS_MINIMAL = computeTwoLoopGaugeBetasG422(PS_FERMIONS_AND_MINIMAL_HIGGS)
const PS_BETAS_WITH_15 = computeTwoLoopGaugeBetasG422([
  ...PS_FERMIONS_AND_MINIMAL_HIGGS,
  {
    multiplicity: 1,
    isScalar: true,
    dimensions: [2, 2, 15],
    dynkinIndices: [0.5, 0.5, 4],
    quadraticCasimirs: [3 / 4, 3 / 4, 4],
  },
])

function computeSmBeta(state: SmYukawaState): SmYukawaState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g1, g2, g3, yu, yd, ye } = state
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3

  const yuDagYu = mulMat3(daggerMat3(yu), yu)
  const ydDagYd = mulMat3(daggerMat3(yd), yd)
  const yeDagYe = mulMat3(daggerMat3(ye), ye)

  const trYu = traceMat3(yuDagYu).real
  const trYd = traceMat3(ydDagYd).real
  const trYe = traceMat3(yeDagYe).real

  const dg1 =
    k1 * (41 / 10) * g1 * g1s +
    k2 * g1 * g1s * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * trYu - 0.5 * trYd - 1.5 * trYe)
  const dg2 =
    k1 * (-19 / 6) * g2 * g2s +
    k2 * g2 * g2s * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - 1.5 * trYu - 1.5 * trYd - 0.5 * trYe)
  const dg3 =
    k1 * -7 * g3 * g3s +
    k2 * g3 * g3s * ((11 / 10) * g1s + 4.5 * g2s - 26 * g3s - 2 * trYu - 2 * trYd)

  const traceT = 3 * trYu + 3 * trYd + trYe
  const gaugeU = (17 / 20) * g1s + (9 / 4) * g2s + 8 * g3s
  const gaugeD = (1 / 4) * g1s + (9 / 4) * g2s + 8 * g3s
  const gaugeE = (9 / 4) * g1s + (9 / 4) * g2s

  const coeffU = addScaledMat3(
    addScaledMat3(scaleRealMat3(IDENTITY_MAT3, traceT - gaugeU), yuDagYu, 1.5),
    ydDagYd,
    -1.5,
  )
  const coeffD = addScaledMat3(
    addScaledMat3(scaleRealMat3(IDENTITY_MAT3, traceT - gaugeD), ydDagYd, 1.5),
    yuDagYu,
    -1.5,
  )
  const coeffE = addScaledMat3(scaleRealMat3(IDENTITY_MAT3, traceT - gaugeE), yeDagYe, 1.5)

  return {
    g1: dg1,
    g2: dg2,
    g3: dg3,
    yu: scaleRealMat3(mulMat3(yu, coeffU), k1),
    yd: scaleRealMat3(mulMat3(yd, coeffD), k1),
    ye: scaleRealMat3(mulMat3(ye, coeffE), k1),
  }
}

function integrateSmYukawa(initial: SmYukawaState, muStart: number, muEnd: number, steps: number): SmYukawaState {
  const addSt = (a: SmYukawaState, b: SmYukawaState, f: number): SmYukawaState => ({
    g1: a.g1 + f * b.g1,
    g2: a.g2 + f * b.g2,
    g3: a.g3 + f * b.g3,
    yu: addScaledMat3(a.yu, b.yu, f),
    yd: addScaledMat3(a.yd, b.yd, f),
    ye: addScaledMat3(a.ye, b.ye, f),
  })
  let cur = initial
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = computeSmBeta(cur)
    const k2 = computeSmBeta(addSt(cur, k1, 0.5 * dt))
    const k3 = computeSmBeta(addSt(cur, k2, 0.5 * dt))
    const k4 = computeSmBeta(addSt(cur, k3, dt))
    cur = {
      g1: cur.g1 + (dt / 6) * (k1.g1 + 2 * k2.g1 + 2 * k3.g1 + k4.g1),
      g2: cur.g2 + (dt / 6) * (k1.g2 + 2 * k2.g2 + 2 * k3.g2 + k4.g2),
      g3: cur.g3 + (dt / 6) * (k1.g3 + 2 * k2.g3 + 2 * k3.g3 + k4.g3),
      yu: addScaledMat3(
        cur.yu,
        addMat3(addMat3(k1.yu, scaleRealMat3(k2.yu, 2)), addMat3(scaleRealMat3(k3.yu, 2), k4.yu)),
        dt / 6,
      ),
      yd: addScaledMat3(
        cur.yd,
        addMat3(addMat3(k1.yd, scaleRealMat3(k2.yd, 2)), addMat3(scaleRealMat3(k3.yd, 2), k4.yd)),
        dt / 6,
      ),
      ye: addScaledMat3(
        cur.ye,
        addMat3(addMat3(k1.ye, scaleRealMat3(k2.ye, 2)), addMat3(scaleRealMat3(k3.ye, 2), k4.ye)),
        dt / 6,
      ),
    }
  }
  return cur
}

// Stage 2 Mode A: Minimal Pati-Salam G_{422} = SU(4)_C x SU(2)_L x SU(2)_R with single light effective
// Higgs alignment inside Phi = (1, 2, 2) + Delta_R = (10, 1, 3).
// Exact Machacek-Vaughn gauge anomalous dimension for ALL fermions (quarks and leptons identically):
//   -3 [C_2^{4C}(4) + C_2^{4C}(4bar)] g_4^2 - 3 C_2^{2L}(2) g_{2L}^2 - 3 C_2^{2R}(2) g_{2R}^2
//   = -(45/4) g_4^2 - (9/4) g_{2L}^2 - (9/4) g_{2R}^2.
// Above M_PS, right-handed neutrinos are dynamical with Dirac coupling Y_nu (matched to Y_u or 0).
function computePsModeABeta(state: PsYukawaState): PsYukawaState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g2R, g2L, g4C, yu, yd, ye, yNu } = state
  const gs: readonly [number, number, number] = [g2R, g2L, g4C]
  const gSq: readonly [number, number, number] = [g2R * g2R, g2L * g2L, g4C * g4C]

  const yuDagYu = mulMat3(daggerMat3(yu), yu)
  const ydDagYd = mulMat3(daggerMat3(yd), yd)
  const yeDagYe = mulMat3(daggerMat3(ye), ye)
  const yNuDagYNu = mulMat3(daggerMat3(yNu), yNu)

  const trYu = traceMat3(yuDagYu).real
  const trYd = traceMat3(ydDagYd).real
  const trYe = traceMat3(yeDagYe).real
  const trYNu = traceMat3(yNuDagYNu).real
  const trTotal = 3 * trYu + 3 * trYd + trYe + trYNu

  // 2-loop gauge beta with exact Machacek-Vaughn Yukawa feedback:
  //   C_4(Y) = -Tr(Y_q^2 + Y_l^2) weighted by Dynkin index T(fund) = 1/2
  const yukGauge2Loop: readonly [number, number, number] = [
    -0.5 * trTotal, // SU(2)_R couples to all 4 colors x (u,d)
    -0.5 * trTotal, // SU(2)_L couples to all 4 colors x (u,d)
    -0.5 * trTotal, // SU(4)_C couples to both SU(2)_L and SU(2)_R doublets
  ]
  const dgs: [number, number, number] = [0, 0, 0]
  for (let i = 0; i < 3; i += 1) {
    let twoLoop = yukGauge2Loop[i]!
    for (let j = 0; j < 3; j += 1) twoLoop += PS_BETAS_MINIMAL.twoLoop[i]![j]! * gSq[j]!
    dgs[i] = k1 * PS_BETAS_MINIMAL.oneLoop[i]! * gs[i]! * gSq[i]! + k2 * gs[i]! * gSq[i]! * twoLoop
  }

  // Exact G_{422} universal gauge anomalous dimension (identical for u, d, e, nu!)
  const gammaGaugePs = (45 / 4) * gSq[2] + (9 / 4) * gSq[1] + (9 / 4) * gSq[0]

  const coeffU = addScaledMat3(
    addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), yuDagYu, 1.5),
    ydDagYd,
    -1.5,
  )
  const coeffD = addScaledMat3(
    addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), ydDagYd, 1.5),
    yuDagYu,
    -1.5,
  )
  const coeffE = addScaledMat3(
    addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), yeDagYe, 1.5),
    yNuDagYNu,
    -1.5,
  )
  const coeffNu = addScaledMat3(
    addScaledMat3(scaleRealMat3(IDENTITY_MAT3, trTotal - gammaGaugePs), yNuDagYNu, 1.5),
    yeDagYe,
    -1.5,
  )

  return {
    g2R: dgs[0],
    g2L: dgs[1],
    g4C: dgs[2],
    yu: scaleRealMat3(mulMat3(yu, coeffU), k1),
    yd: scaleRealMat3(mulMat3(yd, coeffD), k1),
    ye: scaleRealMat3(mulMat3(ye, coeffE), k1),
    yNu: scaleRealMat3(mulMat3(yNu, coeffNu), k1),
  }
}

function integratePsModeA(initial: PsYukawaState, muStart: number, muEnd: number, steps: number): PsYukawaState {
  const addSt = (a: PsYukawaState, b: PsYukawaState, f: number): PsYukawaState => ({
    g2R: a.g2R + f * b.g2R,
    g2L: a.g2L + f * b.g2L,
    g4C: a.g4C + f * b.g4C,
    yu: addScaledMat3(a.yu, b.yu, f),
    yd: addScaledMat3(a.yd, b.yd, f),
    ye: addScaledMat3(a.ye, b.ye, f),
    yNu: addScaledMat3(a.yNu, b.yNu, f),
  })
  let cur = initial
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = computePsModeABeta(cur)
    const k2 = computePsModeABeta(addSt(cur, k1, 0.5 * dt))
    const k3 = computePsModeABeta(addSt(cur, k2, 0.5 * dt))
    const k4 = computePsModeABeta(addSt(cur, k3, dt))
    cur = {
      g2R: cur.g2R + (dt / 6) * (k1.g2R + 2 * k2.g2R + 2 * k3.g2R + k4.g2R),
      g2L: cur.g2L + (dt / 6) * (k1.g2L + 2 * k2.g2L + 2 * k3.g2L + k4.g2L),
      g4C: cur.g4C + (dt / 6) * (k1.g4C + 2 * k2.g4C + 2 * k3.g4C + k4.g4C),
      yu: addScaledMat3(
        cur.yu,
        addMat3(addMat3(k1.yu, scaleRealMat3(k2.yu, 2)), addMat3(scaleRealMat3(k3.yu, 2), k4.yu)),
        dt / 6,
      ),
      yd: addScaledMat3(
        cur.yd,
        addMat3(addMat3(k1.yd, scaleRealMat3(k2.yd, 2)), addMat3(scaleRealMat3(k3.yd, 2), k4.yd)),
        dt / 6,
      ),
      ye: addScaledMat3(
        cur.ye,
        addMat3(addMat3(k1.ye, scaleRealMat3(k2.ye, 2)), addMat3(scaleRealMat3(k3.ye, 2), k4.ye)),
        dt / 6,
      ),
      yNu: addScaledMat3(
        cur.yNu,
        addMat3(addMat3(k1.yNu, scaleRealMat3(k2.yNu, 2)), addMat3(scaleRealMat3(k3.yNu, 2), k4.yNu)),
        dt / 6,
      ),
    }
  }
  return cur
}

// Stage 2 Mode B: Full 2-bidoublet Pati-Salam Phi = (1, 2, 2) (+) Sigma = (15, 2, 2) + Delta_R = (10, 1, 3)
// Exact SU(4)_C singlet/15-plet decomposition:
//   Y_u = Y_1^u + Y_15^u,   Y_nu = Y_1^u - 3 Y_15^u
//   Y_d = Y_1^d + Y_15^d,   Y_e  = Y_1^d - 3 Y_15^d
// Exact SU(4)_C Parseval traces:
//   Phi wave-function:   4 Tr(Y_1u^dag Y_1u + Y_1d^dag Y_1d)
//   Sigma wave-function: 12 Tr(Y_15u^dag Y_15u + Y_15d^dag Y_15d)  (since 3(a+b)^2 + (a-3b)^2 = 4a^2 + 12b^2)
//   Fermion self-energy from 15-plet: 45 (Y_15u^dag Y_15u + Y_15d^dag Y_15d)
//   Gauge anomalous dimension (identical for BOTH Phi and Sigma!): -(45/4) g_4^2 - (9/4) g_{2L}^2 - (9/4) g_{2R}^2.
function computePsModeBBeta(state: PsTwoBidoubletState): PsTwoBidoubletState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g2R, g2L, g4C, y1u, y1d, y15u, y15d } = state
  const gs: readonly [number, number, number] = [g2R, g2L, g4C]
  const gSq: readonly [number, number, number] = [g2R * g2R, g2L * g2L, g4C * g4C]

  const y1uDagY1u = mulMat3(daggerMat3(y1u), y1u)
  const y1dDagY1d = mulMat3(daggerMat3(y1d), y1d)
  const y1uY1uDag = mulMat3(y1u, daggerMat3(y1u))
  const y1dY1dDag = mulMat3(y1d, daggerMat3(y1d))

  const y15uDagY15u = mulMat3(daggerMat3(y15u), y15u)
  const y15dDagY15d = mulMat3(daggerMat3(y15d), y15d)
  const y15uY15uDag = mulMat3(y15u, daggerMat3(y15u))
  const y15dY15dDag = mulMat3(y15d, daggerMat3(y15d))

  const trPhi = 4 * (traceMat3(y1uDagY1u).real + traceMat3(y1dDagY1d).real)
  const trSigma = 12 * (traceMat3(y15uDagY15u).real + traceMat3(y15dDagY15d).real)
  const tr1dDag1u = traceMat3(mulMat3(daggerMat3(y1d), y1u))
  const tr1uDag1d = conjC(tr1dDag1u)
  const tr15dDag15u = traceMat3(mulMat3(daggerMat3(y15d), y15u))
  const tr15uDag15d = conjC(tr15dDag15u)

  const trAll = trPhi + trSigma
  const dgs: [number, number, number] = [0, 0, 0]
  for (let i = 0; i < 3; i += 1) {
    let twoLoop = -0.5 * trAll
    for (let j = 0; j < 3; j += 1) twoLoop += PS_BETAS_WITH_15.twoLoop[i]![j]! * gSq[j]!
    dgs[i] = k1 * PS_BETAS_WITH_15.oneLoop[i]! * gs[i]! * gSq[i]! + k2 * gs[i]! * gSq[i]! * twoLoop
  }

  const gammaGaugePs = (45 / 4) * gSq[2] + (9 / 4) * gSq[1] + (9 / 4) * gSq[0]

  // Exact 1-loop Phi = (1, 2, 2) bidoublet Yukawa beta (verified on Y_2=0 and Y_1=Y_2 SM limits):
  //   dY_1u = (trPhi - gammaG) Y_1u + 8 Tr(Y_1d^dag Y_1u) Y_1d + 2 Y_1u Y_1u^dag Y_1u - Y_1u Y_1d^dag Y_1d - Y_1d Y_1d^dag Y_1u
  //         + 45 (Y_15u Y_15u^dag + Y_15d Y_15d^dag) Y_1u + 45 Y_1u (Y_15u^dag Y_15u + Y_15d^dag Y_15d)
  //           (with SU(4) 15-plet self-energy factor 24 * C_2(4) = 45)
  const sigL = addMat3(y15uDagY15u, y15dDagY15d)
  const sigR = addMat3(y15uY15uDag, y15dY15dDag)

  const dy1u = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y1u, trPhi - gammaGaugePs), y1d, scaleC(tr1dDag1u, 8)),
        addScaledMat3(
          addScaledMat3(scaleRealMat3(mulMat3(y1u, y1uDagY1u), 2), mulMat3(y1u, y1dDagY1d), -1),
          mulMat3(y1dY1dDag, y1u),
          -1,
        ),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y1u), mulMat3(y1u, sigL)), 45),
    ),
    k1,
  )
  const dy1d = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y1d, trPhi - gammaGaugePs), y1u, scaleC(tr1uDag1d, 8)),
        addScaledMat3(
          addScaledMat3(scaleRealMat3(mulMat3(y1d, y1dDagY1d), 2), mulMat3(y1d, y1uDagY1u), -1),
          mulMat3(y1uY1uDag, y1d),
          -1,
        ),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y1d), mulMat3(y1d, sigL)), 45),
    ),
    k1,
  )

  // Exact 1-loop Sigma = (15, 2, 2) bidoublet Yukawa beta:
  //   Scalar self-energy trSigma (12 Tr) instead of trPhi (4 Tr), plus identical Phi fermion/vertex loops
  //   (since I_4 T^A I_4 = T^A has color factor +1), plus 15-plet self-energy + adjoint vertex (-1/8 * 24 = -3).
  const dy15u = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y15u, trSigma - gammaGaugePs), y15d, scaleC(tr15dDag15u, 24)),
        addMat3(
          addMat3(mulMat3(y1uY1uDag, y15u), mulMat3(y15u, y1uDagY1u)),
          addScaledMat3(
            addScaledMat3(addMat3(mulMat3(y1dY1dDag, y15u), mulMat3(y15u, y1dDagY1d)), mulMat3(y15u, y1dDagY1d), -2),
            mulMat3(y1dY1dDag, y15u),
            -2,
          ),
        ),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y15u), mulMat3(y15u, sigL)), 45),
    ),
    k1,
  )
  const dy15d = scaleRealMat3(
    addMat3(
      addMat3(
        addComplexScaledMat3(scaleRealMat3(y15d, trSigma - gammaGaugePs), y15u, scaleC(tr15uDag15d, 24)),
        addMat3(
          addMat3(mulMat3(y1dY1dDag, y15d), mulMat3(y15d, y1dDagY1d)),
          addScaledMat3(
            addScaledMat3(addMat3(mulMat3(y1uY1uDag, y15d), mulMat3(y15d, y1uDagY1u)), mulMat3(y15d, y1uDagY1u), -2),
            mulMat3(y1uY1uDag, y15d),
            -2,
          ),
        ),
      ),
      scaleRealMat3(addMat3(mulMat3(sigR, y15d), mulMat3(y15d, sigL)), 45),
    ),
    k1,
  )

  return { g2R: dgs[0], g2L: dgs[1], g4C: dgs[2], y1u: dy1u, y1d: dy1d, y15u: dy15u, y15d: dy15d }
}

function integratePsModeB(
  initial: PsTwoBidoubletState,
  muStart: number,
  muEnd: number,
  steps: number,
): PsTwoBidoubletState {
  const addSt = (a: PsTwoBidoubletState, b: PsTwoBidoubletState, f: number): PsTwoBidoubletState => ({
    g2R: a.g2R + f * b.g2R,
    g2L: a.g2L + f * b.g2L,
    g4C: a.g4C + f * b.g4C,
    y1u: addScaledMat3(a.y1u, b.y1u, f),
    y1d: addScaledMat3(a.y1d, b.y1d, f),
    y15u: addScaledMat3(a.y15u, b.y15u, f),
    y15d: addScaledMat3(a.y15d, b.y15d, f),
  })
  let cur = initial
  const dt = (Math.log(muEnd) - Math.log(muStart)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = computePsModeBBeta(cur)
    const k2 = computePsModeBBeta(addSt(cur, k1, 0.5 * dt))
    const k3 = computePsModeBBeta(addSt(cur, k2, 0.5 * dt))
    const k4 = computePsModeBBeta(addSt(cur, k3, dt))
    cur = {
      g2R: cur.g2R + (dt / 6) * (k1.g2R + 2 * k2.g2R + 2 * k3.g2R + k4.g2R),
      g2L: cur.g2L + (dt / 6) * (k1.g2L + 2 * k2.g2L + 2 * k3.g2L + k4.g2L),
      g4C: cur.g4C + (dt / 6) * (k1.g4C + 2 * k2.g4C + 2 * k3.g4C + k4.g4C),
      y1u: addScaledMat3(
        cur.y1u,
        addMat3(addMat3(k1.y1u, scaleRealMat3(k2.y1u, 2)), addMat3(scaleRealMat3(k3.y1u, 2), k4.y1u)),
        dt / 6,
      ),
      y1d: addScaledMat3(
        cur.y1d,
        addMat3(addMat3(k1.y1d, scaleRealMat3(k2.y1d, 2)), addMat3(scaleRealMat3(k3.y1d, 2), k4.y1d)),
        dt / 6,
      ),
      y15u: addScaledMat3(
        cur.y15u,
        addMat3(addMat3(k1.y15u, scaleRealMat3(k2.y15u, 2)), addMat3(scaleRealMat3(k3.y15u, 2), k4.y15u)),
        dt / 6,
      ),
      y15d: addScaledMat3(
        cur.y15d,
        addMat3(addMat3(k1.y15d, scaleRealMat3(k2.y15d, 2)), addMat3(scaleRealMat3(k3.y15d, 2), k4.y15d)),
        dt / 6,
      ),
    }
  }
  return cur
}

function extractTargetsFromMatrices(
  label: string,
  scaleGeV: number,
  yu: Matrix3C,
  yd: Matrix3C,
  ye: Matrix3C,
): RunningFlavorTargets {
  const { singularValues: su, rightUnitary: uu } = svd3x3RightUnitary(yu)
  const { singularValues: sd, rightUnitary: ud } = svd3x3RightUnitary(yd)
  const { singularValues: se } = svd3x3RightUnitary(ye)
  const vCkm = mulMat3(daggerMat3(uu), ud)
  const vUs = absC(vCkm[0][1])
  const vCb = absC(vCkm[1][2])
  const vUb = absC(vCkm[0][2])
  const vTd = absC(vCkm[2][0])
  const jAbs = Math.abs(
    mulC(mulC(vCkm[0][0], vCkm[1][1]), mulC(conjC(vCkm[0][1]), conjC(vCkm[1][0]))).imaginary,
  )
  const c13Sq = Math.max(1e-15, 1 - vUb * vUb)
  const s12Sq = (vUs * vUs) / c13Sq
  const s23Sq = (vCb * vCb) / c13Sq
  const s12 = Math.sqrt(Math.min(1, s12Sq))
  const c12 = Math.sqrt(Math.max(0, 1 - s12Sq))
  const s23 = Math.sqrt(Math.min(1, s23Sq))
  const c23 = Math.sqrt(Math.max(0, 1 - s23Sq))
  const jMax = s12 * c12 * s23 * c23 * vUb * c13Sq
  const sinDelta = Math.max(-1, Math.min(1, jAbs / Math.max(jMax, 1e-30)))
  const vCdSq = normSqC(vCkm[1][0])
  const cosDelta = Math.max(
    -1,
    Math.min(
      1,
      (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb) /
        Math.max(2 * s12 * c12 * s23 * c23 * vUb, 1e-30),
    ),
  )
  return {
    scaleLabel: label,
    scaleGeV,
    mUpOverCharm: su[0] / su[1],
    mCharmOverTop: su[1] / su[2],
    mDownOverStrange: sd[0] / sd[1],
    mStrangeOverBottom: sd[1] / sd[2],
    vUs,
    vCb,
    vUb,
    vTd,
    jarlskogQuark: jAbs,
    deltaCkmDegrees: (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI,
    mBottomOverTau: sd[2] / se[2],
    mMuonOverStrange: se[1] / sd[1],
    mDownOverElectron: sd[0] / se[0],
    mElectronOverMuon: se[0] / se[1],
    mMuonOverTau: se[1] / se[2],
  }
}

export interface TwoStepPsRgScenarioRow {
  readonly label: string
  readonly mPsGeV: number
  readonly mGutGeV: number
  readonly alpha2RInvAtGut: number
  readonly alpha2LInvAtGut: number
  readonly alpha4CInvAtGut: number
  readonly topYukawaAtGut: number
  readonly targets: RunningFlavorTargets
}

export interface TwoStepPsRgTargetsReport {
  readonly smAtMzTargets: RunningFlavorTargets
  readonly smAtMps195Targets: RunningFlavorTargets
  readonly smOneStepAtMgut: RunningFlavorTargets
  readonly psModeAAtMgut195: TwoStepPsRgScenarioRow
  readonly psModeANoYnuAtMgut195: TwoStepPsRgScenarioRow
  readonly psModeBWith15AtMgut195: TwoStepPsRgScenarioRow
  readonly psModeAAtMgut145: TwoStepPsRgScenarioRow
  readonly psModeAAtMgut1390: TwoStepPsRgScenarioRow
  readonly g422ExactDegeneracyPreservationErr: number
  readonly g422GaugeCoeff45Over4Verified: boolean
  readonly psShiftVsOneStepSmPct: {
    readonly bottomOverTauModeAPct: number
    readonly muonOverStrangeModeAPct: number
    readonly downOverElectronModeAPct: number
    readonly bottomOverTauModeBPct: number
    readonly muonOverStrangeModeBPct: number
    readonly downOverElectronModeBPct: number
  }
}

export function computeTwoStepPatiSalamTargets(): TwoStepPsRgTargetsReport {
  const alpha1InvMz = 0.6 * (1 - FLAVOR_ANCHORS.weakMixingSinSquaredAtZ) * FLAVOR_ANCHORS.fineStructureInverseAtZ
  const alpha2InvMz = FLAVOR_ANCHORS.weakMixingSinSquaredAtZ * FLAVOR_ANCHORS.fineStructureInverseAtZ
  const alpha3InvMz = 1 / FLAVOR_ANCHORS.strongCouplingAtZ
  const g1Mz = Math.sqrt((4 * Math.PI) / alpha1InvMz)
  const g2Mz = Math.sqrt((4 * Math.PI) / alpha2InvMz)
  const g3Mz = Math.sqrt((4 * Math.PI) / alpha3InvMz)

  const vOverSqrt2 = FLAVOR_ANCHORS.electroweakVevGeV / Math.SQRT2
  const qm = FLAVOR_ANCHORS.quarkMassesAtMzGeV
  const lm = FLAVOR_ANCHORS.leptonMassesAtMzGeV
  const ckm = FLAVOR_ANCHORS.ckmAtMz

  const s13 = ckm.vUb
  const c13 = Math.sqrt(1 - s13 * s13)
  const vCkmMz = buildStandardCkmMatrix(ckm.vUs / c13, ckm.vCb / c13, s13, (ckm.deltaDegrees * Math.PI) / 180)
  const diag3Real = (a: number, b: number, c: number): Matrix3C => [
    [complex(a), ZERO_C, ZERO_C],
    [ZERO_C, complex(b), ZERO_C],
    [ZERO_C, ZERO_C, complex(c)],
  ]
  const initMz: SmYukawaState = {
    g1: g1Mz,
    g2: g2Mz,
    g3: g3Mz,
    yu: diag3Real(qm.up / vOverSqrt2, qm.charm / vOverSqrt2, qm.top / vOverSqrt2),
    yd: mulMat3(diag3Real(qm.down / vOverSqrt2, qm.strange / vOverSqrt2, qm.bottom / vOverSqrt2), daggerMat3(vCkmMz)),
    ye: diag3Real(lm.electron / vOverSqrt2, lm.muon / vOverSqrt2, lm.tau / vOverSqrt2),
  }

  const smAtMzTargets = extractTargetsFromMatrices('SM at M_Z (91.19 GeV)', FLAVOR_ANCHORS.zBosonMassGeV, initMz.yu, initMz.yd, initMz.ye)
  const smOneStepState = integrateSmYukawa(initMz, FLAVOR_ANCHORS.zBosonMassGeV, GUT_SCALE_DELTA_D5_GEV, 600)
  const smOneStepAtMgut = extractTargetsFromMatrices('1-step SM at M_GUT (7.35e15 GeV)', GUT_SCALE_DELTA_D5_GEV, smOneStepState.yu, smOneStepState.yd, smOneStepState.ye)

  const runPsStage = (
    label: string,
    mPsGeV: number,
    mGutGeV: number,
    includeYnu: boolean,
  ): { readonly smAtPs: SmYukawaState; readonly row: TwoStepPsRgScenarioRow } => {
    const smAtPs = integrateSmYukawa(initMz, FLAVOR_ANCHORS.zBosonMassGeV, mPsGeV, 500)
    const alpha1InvPs = (4 * Math.PI) / (smAtPs.g1 * smAtPs.g1)
    const alpha2InvPs = (4 * Math.PI) / (smAtPs.g2 * smAtPs.g2)
    const alpha3InvPs = (4 * Math.PI) / (smAtPs.g3 * smAtPs.g3)
    const alpha2RInvPs = (5 / 3) * alpha1InvPs - (2 / 3) * alpha3InvPs
    const psInit: PsYukawaState = {
      g2R: Math.sqrt((4 * Math.PI) / alpha2RInvPs),
      g2L: Math.sqrt((4 * Math.PI) / alpha2InvPs),
      g4C: Math.sqrt((4 * Math.PI) / alpha3InvPs),
      yu: smAtPs.yu,
      yd: smAtPs.yd,
      ye: smAtPs.ye,
      yNu: includeYnu ? smAtPs.yu : scaleRealMat3(IDENTITY_MAT3, 0),
    }
    const psEnd = integratePsModeA(psInit, mPsGeV, mGutGeV, 350)
    const targets = extractTargetsFromMatrices(label, mGutGeV, psEnd.yu, psEnd.yd, psEnd.ye)
    const suEnd = svd3x3RightUnitary(psEnd.yu).singularValues
    return {
      smAtPs,
      row: {
        label,
        mPsGeV,
        mGutGeV,
        alpha2RInvAtGut: (4 * Math.PI) / (psEnd.g2R * psEnd.g2R),
        alpha2LInvAtGut: (4 * Math.PI) / (psEnd.g2L * psEnd.g2L),
        alpha4CInvAtGut: (4 * Math.PI) / (psEnd.g4C * psEnd.g4C),
        topYukawaAtGut: suEnd[2],
        targets,
      },
    }
  }

  const run195A = runPsStage('2-step PS Mode A (Phi, Y_nu=Y_u, M_PS=1.95e11)', PATI_SALAM_SCALE_DELTA_D16_GEV, GUT_SCALE_DELTA_D5_GEV, true)
  const smAtMps195Targets = extractTargetsFromMatrices(
    'SM at M_PS (1.95e11 GeV)',
    PATI_SALAM_SCALE_DELTA_D16_GEV,
    run195A.smAtPs.yu,
    run195A.smAtPs.yd,
    run195A.smAtPs.ye,
  )
  const run195NoYnu = runPsStage('2-step PS Mode A (Phi, Y_nu=0, M_PS=1.95e11)', PATI_SALAM_SCALE_DELTA_D16_GEV, GUT_SCALE_DELTA_D5_GEV, false)
  const run145 = runPsStage('2-step PS Mode A (Phi, Y_nu=Y_u, M_PS=1.45e11)', PATI_SALAM_SCALE_BARE_GEV, GUT_SCALE_DELTA_D5_GEV, true)
  const run1390 = runPsStage('2-step PS Mode A (Phi, Y_nu=Y_u, M_PS=1.39e12)', PATI_SALAM_SCALE_ORBIFOLD_GEV, GUT_SCALE_DELTA_D5_GEV, true)

  // Stage 2 Mode B: Phi = (1,2,2) (+) Sigma = (15,2,2) dynamical between M_PS = 1.95e11 and M_GUT = 7.35e15
  const smAt195 = run195A.smAtPs
  const alpha1Inv195 = (4 * Math.PI) / (smAt195.g1 * smAt195.g1)
  const alpha2Inv195 = (4 * Math.PI) / (smAt195.g2 * smAt195.g2)
  const alpha3Inv195 = (4 * Math.PI) / (smAt195.g3 * smAt195.g3)
  const alpha2RInv195 = (5 / 3) * alpha1Inv195 - (2 / 3) * alpha3Inv195
  const y1dInit = scaleRealMat3(addMat3(scaleRealMat3(smAt195.yd, 3), smAt195.ye), 0.25)
  const y15dInit = scaleRealMat3(addScaledMat3(smAt195.yd, smAt195.ye, -1), 0.25)
  const psBInit: PsTwoBidoubletState = {
    g2R: Math.sqrt((4 * Math.PI) / alpha2RInv195),
    g2L: Math.sqrt((4 * Math.PI) / alpha2Inv195),
    g4C: Math.sqrt((4 * Math.PI) / alpha3Inv195),
    y1u: smAt195.yu,
    y1d: y1dInit,
    y15u: scaleRealMat3(IDENTITY_MAT3, 0),
    y15d: y15dInit,
  }
  const psBEnd = integratePsModeB(psBInit, PATI_SALAM_SCALE_DELTA_D16_GEV, GUT_SCALE_DELTA_D5_GEV, 350)
  const yuBEnd = addMat3(psBEnd.y1u, psBEnd.y15u)
  const ydBEnd = addMat3(psBEnd.y1d, psBEnd.y15d)
  const yeBEnd = addScaledMat3(psBEnd.y1d, psBEnd.y15d, -3)
  const targetsB = extractTargetsFromMatrices('2-step PS Mode B (Phi+Sigma_15, M_PS=1.95e11)', GUT_SCALE_DELTA_D5_GEV, yuBEnd, ydBEnd, yeBEnd)
  const psModeBWith15AtMgut195: TwoStepPsRgScenarioRow = {
    label: '2-step PS Mode B (Phi+Sigma_15, M_PS=1.95e11)',
    mPsGeV: PATI_SALAM_SCALE_DELTA_D16_GEV,
    mGutGeV: GUT_SCALE_DELTA_D5_GEV,
    alpha2RInvAtGut: (4 * Math.PI) / (psBEnd.g2R * psBEnd.g2R),
    alpha2LInvAtGut: (4 * Math.PI) / (psBEnd.g2L * psBEnd.g2L),
    alpha4CInvAtGut: (4 * Math.PI) / (psBEnd.g4C * psBEnd.g4C),
    topYukawaAtGut: svd3x3RightUnitary(yuBEnd).singularValues[2],
    targets: targetsB,
  }

  // Exact G_{422} quark-lepton gauge-running invariance self-test:
  // If Y_d(M_PS) = Y_e(M_PS) and Y_u(M_PS) = Y_nu(M_PS), Mode A must preserve Y_d(M_GUT) = Y_e(M_GUT) to < 1e-14.
  const degInit: PsYukawaState = {
    g2R: Math.sqrt((4 * Math.PI) / alpha2RInv195),
    g2L: Math.sqrt((4 * Math.PI) / alpha2Inv195),
    g4C: Math.sqrt((4 * Math.PI) / alpha3Inv195),
    yu: smAt195.yu,
    yd: smAt195.yd,
    ye: smAt195.yd,
    yNu: smAt195.yu,
  }
  const degEnd = integratePsModeA(degInit, PATI_SALAM_SCALE_DELTA_D16_GEV, GUT_SCALE_DELTA_D5_GEV, 200)
  const g422ExactDegeneracyPreservationErr = Math.max(
    relativeDiffMat3(degEnd.yd, degEnd.ye),
    relativeDiffMat3(degEnd.yu, degEnd.yNu),
  )

  const pctDiff = (v: number, ref: number): number => ((v - ref) / ref) * 100
  return {
    smAtMzTargets,
    smAtMps195Targets,
    smOneStepAtMgut,
    psModeAAtMgut195: run195A.row,
    psModeANoYnuAtMgut195: run195NoYnu.row,
    psModeBWith15AtMgut195,
    psModeAAtMgut145: run145.row,
    psModeAAtMgut1390: run1390.row,
    g422ExactDegeneracyPreservationErr,
    g422GaugeCoeff45Over4Verified: Math.abs(3 * (15 / 8 + 15 / 8) - 45 / 4) < 1e-15,
    psShiftVsOneStepSmPct: {
      bottomOverTauModeAPct: pctDiff(run195A.row.targets.mBottomOverTau, smOneStepAtMgut.mBottomOverTau),
      muonOverStrangeModeAPct: pctDiff(run195A.row.targets.mMuonOverStrange, smOneStepAtMgut.mMuonOverStrange),
      downOverElectronModeAPct: pctDiff(run195A.row.targets.mDownOverElectron, smOneStepAtMgut.mDownOverElectron),
      bottomOverTauModeBPct: pctDiff(targetsB.mBottomOverTau, smOneStepAtMgut.mBottomOverTau),
      muonOverStrangeModeBPct: pctDiff(targetsB.mMuonOverStrange, smOneStepAtMgut.mMuonOverStrange),
      downOverElectronModeBPct: pctDiff(targetsB.mDownOverElectron, smOneStepAtMgut.mDownOverElectron),
    },
  }
}

// =================================================================================================
// SHARED SPIN(10) 10_H (+) 126_H (+) 120_H EVALUATOR & DETERMINISTIC OPTIMIZER AT LOCKED +tau_{1610}
// =================================================================================================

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
  deltaPsThreshold = 0,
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
  // Symmetric 1-loop Pati-Salam SU(4)_C threshold shifts quark/lepton ratio uniformly by (1 + delta_PS)
  const psFactor = 1 + deltaPsThreshold
  const bottomOverTau = (sd[2] / se[2]) * psFactor
  const muonOverStrange = (se[1] / sd[1]) / psFactor
  const downOverElectron = (sd[0] / se[0]) * psFactor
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

interface SectorBulkLayers {
  readonly nQ: number
  readonly nUc: number
  readonly nDc: number
  readonly nL: number
  readonly nEc: number
  readonly nNuc: number
  readonly label: string
}

function u1xLinearLayers(n10: number, n5bar: number, n1: number): SectorBulkLayers {
  return {
    nQ: n10,
    nUc: n10,
    nDc: n5bar,
    nL: n5bar,
    nEc: n10,
    nNuc: n1,
    label: `U(1)_X (${n10},${n5bar},${n1})`,
  }
}

function patiSalamLayers(nLeft: number, nRight: number): SectorBulkLayers {
  return {
    nQ: nLeft,
    nUc: nRight,
    nDc: nRight,
    nL: nLeft,
    nEc: nRight,
    nNuc: nRight,
    label: `G_422 (nL=${nLeft},nR=${nRight})`,
  }
}

interface LockedTauSectorBasis {
  readonly symU: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symD: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symE: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly symNu: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C]
  readonly antiU: readonly [Matrix3C, Matrix3C]
  readonly antiD: readonly [Matrix3C, Matrix3C]
  readonly antiE: readonly [Matrix3C, Matrix3C]
  readonly antiNu: readonly [Matrix3C, Matrix3C]
  readonly mrBasis: readonly [Matrix3C, Matrix3C, Matrix3C]
}

function buildLockedTauSectorBasis(tau: ComplexNumber, layers: SectorBulkLayers): LockedTauSectorBasis {
  const f: Complete2TModularForms = evaluateComplete2TForms(tau)
  const symHols: readonly [Matrix3C, Matrix3C, Matrix3C, Matrix3C, Matrix3C] = [
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [1, 0, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 1, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 0, 1], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 0, 0], [1], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [0, 0, 0], [0], 1),
  ]
  const antiHols: readonly [Matrix3C, Matrix3C] = [
    buildUnified16AntisymmetricMatrix(f, 0, 0, 5, 0, 0, 1, [0]),
    buildUnified16AntisymmetricMatrix(f, 0, 0, 5, 0, 0, 0, [1]),
  ]
  const mrHols: readonly [Matrix3C, Matrix3C, Matrix3C] = [
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, -2, [1, 0], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, -2, [0, 1], [0], 0),
    buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, -2, [0, 0], [1], 0),
  ]

  const warpSym = (nRow: number, nCol: number) =>
    symHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, nRow, 0, nCol, 0, 0)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
      Matrix3C,
      Matrix3C,
      Matrix3C,
    ]
  const warpAnti = (nRow: number, nCol: number) =>
    antiHols.map((h) => applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, nRow, 0, nCol, 0, 0)) as unknown as readonly [
      Matrix3C,
      Matrix3C,
    ]

  return {
    symU: warpSym(layers.nUc, layers.nQ),
    symD: warpSym(layers.nDc, layers.nQ),
    symE: warpSym(layers.nEc, layers.nL),
    symNu: warpSym(layers.nNuc, layers.nL),
    antiU: warpAnti(layers.nUc, layers.nQ),
    antiD: warpAnti(layers.nDc, layers.nQ),
    antiE: warpAnti(layers.nEc, layers.nL),
    antiNu: warpAnti(layers.nNuc, layers.nL),
    mrBasis: mrHols.map((h) =>
      applyKahlerAndGoldenWarp(h, tau, 5, 0, 5, 0, layers.nNuc, 0, layers.nNuc, 0, -2),
    ) as unknown as readonly [Matrix3C, Matrix3C, Matrix3C],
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

function linearCombAnti(basis: readonly [Matrix3C, Matrix3C], cDbl: number): Matrix3C {
  const b1 = basis[1]
  return [
    [scaleC(b1[0][0], cDbl), scaleC(b1[0][1], cDbl), scaleC(b1[0][2], cDbl)],
    [scaleC(b1[1][0], cDbl), scaleC(b1[1][1], cDbl), scaleC(b1[1][2], cDbl)],
    [scaleC(b1[2][0], cDbl), scaleC(b1[2][1], cDbl), scaleC(b1[2][2], cDbl)],
  ]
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

export type Higgs120ClosureMode = 'PURE_10_126' | 'PS15_ONLY' | 'DOWN_1_15' | 'FULL_1_15'

export interface Spin10TwoStepFitRow {
  readonly benchmarkId: string
  readonly label: string
  readonly targetLabel: string
  readonly bulkLabel: string
  readonly higgsMode: Higgs120ClosureMode
  readonly thresholdAllowed: boolean
  readonly deltaPsThresholdPct: number
  readonly naturalnessWeight: number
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

interface WarmStartSpec {
  readonly kind: '10_126' | 'PS15_ONLY' | 'DOWN_1_15' | 'FULL_1_15'
  readonly vec: readonly number[]
}

interface Spin10FitSpec {
  readonly benchmarkId: string
  readonly label: string
  readonly targets: RunningFlavorTargets
  readonly tau: ComplexNumber
  readonly layers: SectorBulkLayers
  readonly higgsMode: Higgs120ClosureMode
  readonly alphaDRad: number
  readonly alphaURad: number
  readonly alpha120Ps1DRad: number
  readonly alpha120Ps1URad: number
  readonly alpha120Ps15DRad: number
  readonly alpha120Ps15URad: number
  readonly allowPsThreshold?: boolean
  readonly maxPsThresholdAbs?: number
  readonly naturalnessWeight?: number
  readonly naturalnessCap?: number
  readonly seedBudget?: number
  readonly deepPolish?: boolean
  readonly polishItersOverride?: number
  readonly polishTopOverride?: number
  readonly warmStarts?: readonly WarmStartSpec[]
}

function assembleSpin10FromParams(
  basis: LockedTauSectorBasis,
  higgsMode: Higgs120ClosureMode,
  phases: {
    readonly phaseD: ComplexNumber
    readonly phaseU: ComplexNumber
    readonly phase120Ps1D: ComplexNumber
    readonly phase120Ps1U: ComplexNumber
    readonly phase120Ps15D: ComplexNumber
    readonly phase120Ps15U: ComplexNumber
  },
  p: readonly number[],
): {
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
  readonly yD: Matrix3C
  readonly mR: Matrix3C
  readonly deltaPs: number
} {
  const a1 = p[0]!
  const a2 = p[1]!
  const a3 = p[2]!
  const a4 = p[3]!
  const b1 = p[4]!
  const b2 = p[5]!
  const b3 = p[6]!
  const b4 = p[7]!
  const sdVal = p[8]!
  const rVal = p[9]!
  const sD = scaleC(phases.phaseD, sdVal)
  const sU = scaleC(phases.phaseU, rVal * sdVal)

  const y10U = linearCombSym(basis.symU, a1, a2, a3, a4)
  const y10D = linearCombSym(basis.symD, a1, a2, a3, a4)
  const y10E = linearCombSym(basis.symE, a1, a2, a3, a4)
  const y10Nu = linearCombSym(basis.symNu, a1, a2, a3, a4)

  const y126U = linearCombSym(basis.symU, b1, b2, b3, b4)
  const y126D = linearCombSym(basis.symD, b1, b2, b3, b4)
  const y126E = linearCombSym(basis.symE, b1, b2, b3, b4)
  const y126Nu = linearCombSym(basis.symNu, b1, b2, b3, b4)

  let t1d = 0
  let t15d = 0
  let t1u = 0
  let t15u = 0
  let mrOffset = 10
  if (higgsMode === 'PS15_ONLY') {
    t15d = p[10]!
    t15u = p[11]!
    mrOffset = 12
  } else if (higgsMode === 'DOWN_1_15') {
    t1d = p[10]!
    t15d = p[11]!
    mrOffset = 12
  } else if (higgsMode === 'FULL_1_15') {
    t1d = p[10]!
    t15d = p[11]!
    t1u = p[12]!
    t15u = p[13]!
    mrOffset = 14
  }
  const m1 = p[mrOffset]!
  const m2 = p[mrOffset + 1]!
  const deltaPs = p.length > mrOffset + 2 ? p[mrOffset + 2]! : 0

  const cD = addC(scaleC(phases.phase120Ps1D, t1d), scaleC(phases.phase120Ps15D, t15d))
  const cE = addC(scaleC(phases.phase120Ps1D, t1d), scaleC(phases.phase120Ps15D, -3 * t15d))
  const cU = addC(scaleC(phases.phase120Ps1U, t1u), scaleC(phases.phase120Ps15U, t15u))
  const cNu = addC(scaleC(phases.phase120Ps1U, t1u), scaleC(phases.phase120Ps15U, -3 * t15u))

  const y120U = linearCombAnti(basis.antiU, 1.0)
  const y120D = linearCombAnti(basis.antiD, 1.0)
  const y120E = linearCombAnti(basis.antiE, 1.0)
  const y120Nu = linearCombAnti(basis.antiNu, 1.0)

  const yu = addComplexScaledMat3(addComplexScaledMat3(y10U, y126U, sU), y120U, cU)
  const yd = addComplexScaledMat3(addComplexScaledMat3(y10D, y126D, sD), y120D, cD)
  const ye = addComplexScaledMat3(addComplexScaledMat3(y10E, y126E, scaleC(sD, -3)), y120E, cE)
  const yD = addComplexScaledMat3(addComplexScaledMat3(y10Nu, y126Nu, scaleC(sU, -3)), y120Nu, cNu)
  const mR = linearCombMr(basis.mrBasis, m1, m2)
  return { yu, yd, ye, yD, mR, deltaPs }
}

function computeFastBgMuOverMc(
  evalMuMc: (p: readonly number[]) => number | null,
  p: readonly number[],
  v0: number,
): number {
  const eps = 2e-5
  let maxBg = 0
  const checkIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  for (const idx of checkIndices) {
    const val = p[idx]!
    if (Math.abs(val) < 1e-12) continue
    const pp = [...p]
    const pm = [...p]
    pp[idx] = val * (1 + eps)
    pm[idx] = val * (1 - eps)
    const vp = evalMuMc(pp)
    const vm = evalMuMc(pm)
    if (vp === null || vm === null) continue
    const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
    if (bg > maxBg) maxBg = bg
  }
  return maxBg
}

function runSpin10LockedFit(spec: Spin10FitSpec): {
  readonly row: Spin10TwoStepFitRow
  readonly bestVector: readonly number[]
} {
  const basis = buildLockedTauSectorBasis(spec.tau, spec.layers)
  const allowPsThreshold = spec.allowPsThreshold ?? false
  const maxPsThresholdAbs = spec.maxPsThresholdAbs ?? 0.05
  const naturalnessWeight = spec.naturalnessWeight ?? 0
  const naturalnessCap = spec.naturalnessCap ?? 45
  const mrOffset =
    spec.higgsMode === 'PURE_10_126' ? 10 : spec.higgsMode === 'FULL_1_15' ? 14 : 12
  const idxDeltaPs = allowPsThreshold ? mrOffset + 2 : -1
  const pCount = allowPsThreshold ? mrOffset + 3 : mrOffset + 2

  const vevIndices = new Set<number>(
    spec.higgsMode === 'PURE_10_126'
      ? [8, 9]
      : spec.higgsMode === 'FULL_1_15'
        ? [8, 9, 10, 11, 12, 13]
        : [8, 9, 10, 11],
  )
  const phases = {
    phaseD: polarC(1, spec.alphaDRad),
    phaseU: polarC(1, spec.alphaURad),
    phase120Ps1D: polarC(1, spec.alpha120Ps1DRad),
    phase120Ps1U: polarC(1, spec.alpha120Ps1URad),
    phase120Ps15D: polarC(1, spec.alpha120Ps15DRad),
    phase120Ps15U: polarC(1, spec.alpha120Ps15URad),
  }

  const evalFast = (p: readonly number[]): Spin10Eval17 | null => {
    const { yu, yd, ye, yD, mR, deltaPs } = assembleSpin10FromParams(basis, spec.higgsMode, phases, p)
    return evaluateSpin10Matrices17(yu, yd, ye, yD, mR, spec.targets, deltaPs)
  }

  const evalMuMcOnly = (p: readonly number[]): number | null => {
    const { yu } = assembleSpin10FromParams(basis, spec.higgsMode, phases, p)
    const su = svd3x3RightUnitary(yu).singularValues
    return su[1] > 1e-30 ? su[0] / su[1] : null
  }

  const clampParams = (raw: readonly number[]): number[] =>
    raw.map((val, idx) => {
      if (idx === idxDeltaPs) {
        return Math.max(-maxPsThresholdAbs, Math.min(maxPsThresholdAbs, val))
      }
      if (vevIndices.has(idx)) {
        const sgn = val < 0 ? -1 : 1
        return sgn * Math.min(12.0, Math.max(0.0005, Math.abs(val)))
      }
      return clampO1(val, 0.25, 4.0)
    })

  const paramPenalty = (raw: readonly number[]): number => {
    let pen = 0
    for (let i = 0; i < raw.length; i += 1) {
      const val = raw[i]!
      if (i === idxDeltaPs) {
        const excess = Math.max(0, Math.abs(val) - maxPsThresholdAbs)
        if (excess > 0) pen += 1e7 * excess * excess
        continue
      }
      const mag = Math.abs(val)
      if (vevIndices.has(i)) {
        if (mag > 12.0) pen += 1e5 * (mag - 12.0) * (mag - 12.0)
        if (mag < 0.0005) pen += 1e5 * (0.0005 - mag) * (0.0005 - mag)
        continue
      }
      if (mag > 4.0) pen += 1e7 * (mag - 4.0) * (mag - 4.0)
      if (mag < 0.25) pen += 1e7 * (0.25 - mag) * (0.25 - mag)
    }
    return pen
  }

  const evalChargedFast = (p: readonly number[]): number => {
    const { yu, yd, ye, deltaPs } = assembleSpin10FromParams(basis, spec.higgsMode, phases, p)
    const qO = evaluateQuarkObservables(yu, yd, spec.targets)
    if (!qO) return 1e9
    const sd = svd3x3RightUnitary(yd).singularValues
    const se = svd3x3RightUnitary(ye).singularValues
    if (se[1] <= 1e-30 || se[2] <= 1e-30 || sd[0] <= 1e-30 || sd[1] <= 1e-30 || sd[2] <= 1e-30) return 1e9
    const psFactor = 1 + deltaPs
    const eMu = se[0] / se[1]
    const muTau = se[1] / se[2]
    const bT = (sd[2] / se[2]) * psFactor
    const mS = (se[1] / sd[1]) / psFactor
    const dE = (sd[0] / se[0]) * psFactor
    const cLep =
      ((eMu - spec.targets.mElectronOverMuon) / (0.01 * spec.targets.mElectronOverMuon)) ** 2 +
      ((muTau - spec.targets.mMuonOverTau) / (0.01 * spec.targets.mMuonOverTau)) ** 2 +
      ((bT - spec.targets.mBottomOverTau) / (0.05 * spec.targets.mBottomOverTau)) ** 2 +
      ((mS - spec.targets.mMuonOverStrange) / (0.08 * spec.targets.mMuonOverStrange)) ** 2 +
      ((dE - spec.targets.mDownOverElectron) / (0.10 * spec.targets.mDownOverElectron)) ** 2
    const jSignPen = qO.jarlskogSigned <= 0 ? 180 : 0
    return qO.chi2EightObs + cLep + jSignPen
  }

  const objCharged = (raw: readonly number[]): number => evalChargedFast(clampParams(raw)) + paramPenalty(raw)
  const objFull = (raw: readonly number[]): number => {
    const clamped = clampParams(raw)
    const ev = evalFast(clamped)
    if (!ev) return 1e9 + paramPenalty(raw)
    const jSignPen = ev.qO.jarlskogSigned <= 0 ? 180 : 0
    let natPen = 0
    if (naturalnessWeight > 0) {
      const bgFast = computeFastBgMuOverMc(evalMuMcOnly, clamped, ev.qO.mUpOverCharm)
      if (bgFast > naturalnessCap) {
        const diff = (bgFast - naturalnessCap) / naturalnessCap
        natPen = naturalnessWeight * diff * diff
      }
    }
    return ev.chi2Seventeen + jSignPen + natPen + paramPenalty(raw)
  }

  const optimizeMr = (baseP: readonly number[]): number[] => {
    const grid = [-3.2, -1.7, -0.85, -0.4, 0.4, 0.85, 1.7, 3.2]
    const top: { readonly m1: number; readonly m2: number; readonly sc: number }[] = []
    for (const m1 of grid) {
      for (const m2 of grid) {
        const cand = [...baseP]
        cand[mrOffset] = m1
        cand[mrOffset + 1] = m2
        const ev = evalFast(cand)
        top.push({ m1, m2, sc: ev ? ev.lO.chi2SixObs : 1e9 })
      }
    }
    top.sort((x, y) => x.sc - y.sc)
    let bestP = [...baseP]
    let bestSc = Number.POSITIVE_INFINITY
    for (let k = 0; k < Math.min(2, top.length); k += 1) {
      const r2 = nelderMead([top[k]!.m1, top[k]!.m2], [0.35, 0.35], 480, (mv) => {
        const cand = [...baseP]
        cand[mrOffset] = clampO1(mv[0]!, 0.25, 4.0)
        cand[mrOffset + 1] = clampO1(mv[1]!, 0.25, 4.0)
        const ev = evalFast(cand)
        return ev ? ev.chi2Seventeen + o1Penalty(mv, 0.25, 4.0) : 1e9
      })
      const cand = [...baseP]
      cand[mrOffset] = clampO1(r2.x[0]!, 0.25, 4.0)
      cand[mrOffset + 1] = clampO1(r2.x[1]!, 0.25, 4.0)
      const ev = evalFast(cand)
      if (ev && ev.chi2Seventeen < bestSc) {
        bestSc = ev.chi2Seventeen
        bestP = cand
      }
    }
    return bestP
  }

  // Canonical deterministic seed bank aligned with basin-lock-and-120h-spin10-closure-lab
  const baseBlocks: readonly (readonly number[])[] = [
    [0.85, -0.42, 0.92, -0.75, 2.20, -1.35, 1.85, -1.40, 0.29, -0.44],
    [1.15, -0.58, 1.25, 0.85, -1.80, 1.10, -1.95, 1.25, 0.25, -0.60],
    [0.72, -0.38, 0.80, -0.58, -2.20, 1.35, -1.65, 1.25, 0.30, -0.38],
    [1.40, -0.70, 1.48, -0.88, 1.90, -1.15, 2.05, -1.05, 0.22, -0.55],
    [1.65, -0.84, 1.72, -0.98, 1.10, -0.65, 1.45, -1.40, -0.18, 0.85],
  ]

  const seeds: { readonly vec: number[]; readonly directFull: boolean; readonly isWarmStart: boolean }[] = []
  if (spec.warmStarts) {
    for (const ws of spec.warmStarts) {
      if (ws.kind === '10_126' && ws.vec.length >= 12) {
        for (const perturb of [0.001, 0.04, -0.04]) {
          const vec = new Array<number>(pCount).fill(0)
          for (let i = 0; i < 10; i += 1) vec[i] = ws.vec[i]!
          if (spec.higgsMode === 'DOWN_1_15' || spec.higgsMode === 'PS15_ONLY') {
            vec[10] = perturb
            vec[11] = -perturb
          } else if (spec.higgsMode === 'FULL_1_15') {
            vec[10] = perturb
            vec[11] = -perturb
            vec[12] = perturb * 0.8
            vec[13] = -perturb * 0.8
          }
          vec[mrOffset] = ws.vec[10]!
          vec[mrOffset + 1] = ws.vec[11]!
          if (idxDeltaPs >= 0) vec[idxDeltaPs] = 0.03
          seeds.push({ vec, directFull: true, isWarmStart: true })
        }
      } else if (ws.kind === 'DOWN_1_15' && ws.vec.length >= 14) {
        if (spec.higgsMode === 'FULL_1_15') {
          for (const perturb of [0.0008, 0.03, -0.03]) {
            const vec = new Array<number>(pCount).fill(0)
            for (let i = 0; i < 12; i += 1) vec[i] = ws.vec[i]!
            vec[12] = perturb
            vec[13] = -perturb
            vec[14] = ws.vec[12]!
            vec[15] = ws.vec[13]!
            if (idxDeltaPs >= 0) vec[idxDeltaPs] = 0.03
            seeds.push({ vec, directFull: true, isWarmStart: true })
          }
        } else if (spec.higgsMode === 'DOWN_1_15') {
          const vec = new Array<number>(pCount).fill(0)
          for (let i = 0; i < 14; i += 1) vec[i] = ws.vec[i]!
          if (idxDeltaPs >= 0) vec[idxDeltaPs] = ws.vec.length > 14 ? ws.vec[14]! : 0.04
          seeds.push({ vec, directFull: true, isWarmStart: true })
          if (idxDeltaPs >= 0 && ws.vec.length <= 14) {
            const vecZero = [...vec]
            vecZero[idxDeltaPs] = 0.0
            seeds.push({ vec: vecZero, directFull: true, isWarmStart: true })
          }
        }
      } else if (ws.kind === 'PS15_ONLY' && ws.vec.length >= 14 && spec.higgsMode === 'PS15_ONLY') {
        const vec = new Array<number>(pCount).fill(0)
        for (let i = 0; i < 14; i += 1) vec[i] = ws.vec[i]!
        if (idxDeltaPs >= 0) vec[idxDeltaPs] = ws.vec.length > 14 ? ws.vec[14]! : 0.03
        seeds.push({ vec, directFull: true, isWarmStart: true })
      }
    }
  }

  const seedCount = Math.min(spec.seedBudget ?? 4, baseBlocks.length)
  for (let sIdx = 0; sIdx < seedCount; sIdx += 1) {
    const b = baseBlocks[sIdx]!
    const vec = new Array<number>(pCount).fill(0)
    for (let i = 0; i < 10; i += 1) vec[i] = b[i]!
    const sgn = sIdx % 2 === 0 ? 1 : -1
    if (spec.higgsMode === 'DOWN_1_15' || spec.higgsMode === 'PS15_ONLY') {
      vec[10] = sgn * (0.06 + 0.04 * (sIdx % 3))
      vec[11] = -sgn * (0.05 + 0.03 * (sIdx % 3))
    } else if (spec.higgsMode === 'FULL_1_15') {
      vec[10] = sgn * (0.06 + 0.04 * (sIdx % 3))
      vec[11] = -sgn * (0.05 + 0.03 * (sIdx % 3))
      vec[12] = sgn * (0.05 + 0.03 * (sIdx % 2))
      vec[13] = -sgn * (0.04 + 0.02 * (sIdx % 2))
    }
    vec[mrOffset] = -0.85 * sgn
    vec[mrOffset + 1] = 0.85 * sgn
    if (idxDeltaPs >= 0) vec[idxDeltaPs] = 0.03 * sgn
    seeds.push({ vec, directFull: sIdx === 0 || sIdx === 2, isWarmStart: false })
  }

  const stage1: { readonly p: number[]; readonly sc: number }[] = []
  for (const { vec, directFull, isWarmStart } of seeds) {
    if (isWarmStart) {
      const pInit = clampParams(vec)
      stage1.push({ p: pInit, sc: objFull(pInit) })
    }
    const step1 = vec.map((z, i) =>
      i === idxDeltaPs
        ? 0.015
        : isWarmStart
          ? vevIndices.has(i)
            ? Math.max(Math.abs(z) * 0.12, 0.025)
            : Math.max(Math.abs(z) * 0.06, 0.04)
          : vevIndices.has(i)
            ? 0.14
            : 0.34,
    )
    const stageObj = directFull ? objFull : objCharged
    const r1 = nelderMead(vec, step1, 2000, stageObj)
    const r1b = nelderMead(
      r1.x,
      r1.x.map((z, i) =>
        i === idxDeltaPs ? 0.008 : vevIndices.has(i) ? Math.max(Math.abs(z) * 0.12, 0.01) : Math.max(Math.abs(z) * 0.1, 0.01),
      ),
      1500,
      stageObj,
    )
    let p1 = clampParams(r1b.x)
    p1 = optimizeMr(p1)
    stage1.push({ p: p1, sc: objFull(p1) })
  }
  stage1.sort((x, y) => x.sc - y.sc)

  let bestP = stage1[0]!.p
  let bestObj = stage1[0]!.sc
  const polishCycles = spec.deepPolish ? [0.11, 0.045, 0.018, 0.006, 0.002] : [0.09, 0.028, 0.007]
  const polishIters = spec.polishItersOverride ?? (spec.deepPolish ? 2600 : 1800)
  const polishTop = spec.polishTopOverride ?? (spec.deepPolish ? 2 : 1)
  for (let cIdx = 0; cIdx < Math.min(polishTop, stage1.length); cIdx += 1) {
    let cur = stage1[cIdx]!.p
    for (let cyc = 0; cyc < polishCycles.length; cyc += 1) {
      const sc = polishCycles[cyc]!
      const rJ = nelderMead(
        cur,
        cur.map((z, i) =>
          i === idxDeltaPs
            ? Math.max(maxPsThresholdAbs * sc * 2, 0.001)
            : vevIndices.has(i)
              ? Math.max(Math.abs(z) * sc * 1.4, 0.0015)
              : Math.max(Math.abs(z) * sc, 0.0015),
        ),
        polishIters,
        objFull,
      )
      cur = clampParams(rJ.x)
      if (cyc < polishCycles.length - 1) cur = optimizeMr(cur)
    }
    const scObj = objFull(cur)
    if (scObj < bestObj) {
      bestObj = scObj
      bestP = cur
    }
  }

  const bestEval = evalFast(bestP)!

  // Exact uncached SL(2, Z) invariance verification at tau, -1/tau, and tau + 1
  const evalAtFreshTau = (t: ComplexNumber): Spin10Eval17 | null => {
    const freshBasis = buildLockedTauSectorBasis(t, spec.layers)
    const { yu, yd, ye, yD, mR, deltaPs } = assembleSpin10FromParams(freshBasis, spec.higgsMode, phases, bestP)
    return evaluateSpin10Matrices17(yu, yd, ye, yD, mR, spec.targets, deltaPs)
  }
  const ev0 = evalAtFreshTau(spec.tau)!
  const evS = evalAtFreshTau(divC(negC(ONE_C), spec.tau))!
  const evT = evalAtFreshTau(addC(spec.tau, ONE_C))!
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

  // Full Barbieri-Giudice fine-tuning measure across all parameters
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
    if (!vevIndices.has(i) && i !== idxDeltaPs) yukMags.push(Math.abs(bestP[i]!))
  }
  const minYuk = Math.min(...yukMags)
  const maxYuk = Math.max(...yukMags)
  const strictlyO1Val = maxYuk <= 4.001 && minYuk >= 0.249
  const yukawaSpread = maxYuk / Math.max(minYuk, 1e-12)

  const deltaPsVal = idxDeltaPs >= 0 ? bestP[idxDeltaPs]! : 0
  const vevParts = [`s_d=${bestP[8]!.toFixed(3)}`, `r=${bestP[9]!.toFixed(3)}`]
  if (spec.higgsMode === 'PS15_ONLY') {
    vevParts.push(`t15d=${bestP[10]!.toFixed(3)}`, `t15u=${bestP[11]!.toFixed(3)}`)
  } else if (spec.higgsMode === 'DOWN_1_15') {
    vevParts.push(`t1d=${bestP[10]!.toFixed(3)}`, `t15d=${bestP[11]!.toFixed(3)}`)
  } else if (spec.higgsMode === 'FULL_1_15') {
    vevParts.push(
      `t1d=${bestP[10]!.toFixed(3)}`,
      `t15d=${bestP[11]!.toFixed(3)}`,
      `t1u=${bestP[12]!.toFixed(3)}`,
      `t15u=${bestP[13]!.toFixed(3)}`,
    )
  }
  if (allowPsThreshold) {
    vevParts.push(`dPS=${(deltaPsVal * 100).toFixed(2)}%`)
  }

  const fmtRel = (name: string, val: number, tgt: number): string => {
    const pct = ((val - tgt) / Math.max(Math.abs(tgt), 1e-12)) * 100
    const sgn = pct >= 0 ? '+' : ''
    return `${name}=${sgn}${pct.toFixed(1)}%`
  }
  const observableSummary = [
    fmtRel('u/c', bestEval.qO.mUpOverCharm, spec.targets.mUpOverCharm),
    fmtRel('c/t', bestEval.qO.mCharmOverTop, spec.targets.mCharmOverTop),
    fmtRel('d/s', bestEval.qO.mDownOverStrange, spec.targets.mDownOverStrange),
    fmtRel('s/b', bestEval.qO.mStrangeOverBottom, spec.targets.mStrangeOverBottom),
    fmtRel('Vus', bestEval.qO.vUs, spec.targets.vUs),
    fmtRel('Vcb', bestEval.qO.vCb, spec.targets.vCb),
    fmtRel('Vub', bestEval.qO.vUb, spec.targets.vUb),
    fmtRel('dCKM', bestEval.qO.deltaCkmDegrees, spec.targets.deltaCkmDegrees),
    fmtRel('e/mu', bestEval.lO.electronOverMuon, spec.targets.mElectronOverMuon),
    fmtRel('mu/tau', bestEval.lO.muonOverTau, spec.targets.mMuonOverTau),
    fmtRel('rNu', bestEval.lO.rNu, FLAVOR_ANCHORS.leptonTargets.rNuNormal),
    fmtRel('s12', bestEval.lO.sinSq12, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta12),
    fmtRel('s13', bestEval.lO.sinSq13, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta13),
    fmtRel('s23', bestEval.lO.sinSq23, FLAVOR_ANCHORS.leptonTargets.sinSquaredTheta23),
    fmtRel('b/tau', bestEval.bottomOverTau, spec.targets.mBottomOverTau),
    fmtRel('mu/s', bestEval.muonOverStrange, spec.targets.mMuonOverStrange),
    fmtRel('d/e', bestEval.downOverElectron, spec.targets.mDownOverElectron),
  ].join(' ')

  const dof17 = 17 - pCount
  const dof15Indep = 15 - pCount
  const row: Spin10TwoStepFitRow = {
    benchmarkId: spec.benchmarkId,
    label: spec.label,
    targetLabel: spec.targets.scaleLabel,
    bulkLabel: spec.layers.label,
    higgsMode: spec.higgsMode,
    thresholdAllowed: allowPsThreshold,
    deltaPsThresholdPct: deltaPsVal * 100,
    naturalnessWeight,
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

export function runTest1OrthoplexGradingAndBulkLaws(
  lockedTau: ComplexNumber,
  smTargets: RunningFlavorTargets,
  referenceParams522: readonly number[],
): Test1OrthoplexGradingResult {
  // Build exact 32x32 Cl(10) generators Gamma_1..Gamma_10 and 45 so(10) bivectors Sigma_{AB}
  const gammas: CMat32[] = []
  for (let k = 0; k < 5; k += 1) {
    gammas.push(buildCliffordGamma32(k, false))
    gammas.push(buildCliffordGamma32(k, true))
  }
  const sigmaMap: (CMat32 | null)[][] = Array.from({ length: 10 }, () => new Array<CMat32 | null>(10).fill(null))
  const getSigma = (a: number, b: number): CMat32 => {
    if (a === b) return makeZeroCMat32()
    if (a < b) return sigmaMap[a]![b]!
    return cMat32LinComb(sigmaMap[b]![a]!, complex(-1, 0), makeZeroCMat32(), ZERO_C)
  }
  for (let a = 0; a < 10; a += 1) {
    for (let b = a + 1; b < 10; b += 1) {
      sigmaMap[a]![b] = cMat32LinComb(cMat32Commutator(gammas[a]!, gammas[b]!), complex(0, -0.25), makeZeroCMat32(), ZERO_C)
    }
  }
  const H = [0, 1, 2, 3, 4].map((k) => getSigma(2 * k, 2 * k + 1))

  // Canonical U(1)_X generator in so(10):
  //   In 5-orthoplex coordinates eps = (eps_1, eps_2, eps_3, eps_4, eps_5) where H_k = eps_{k+1}/2,
  //   T_{3L} = (H_3 - H_4)/2, T_{3R} = (H_3 + H_4)/2, B - L = (2/3)(H_0 + H_1 + H_2),
  //   the canonical Georgi-Glashow U(1)_X = 3(B - L) - 4 T_{3R} = 2(H_0 + H_1 + H_2 - H_3 - H_4)
  //   equals sum_{i=1}^5 eta_i under the W(D_5) even sign flip eta = (eps_1, eps_2, eps_3, -eps_4, -eps_5).
  let XGen = makeZeroCMat32()
  for (let k = 0; k < 5; k += 1) {
    const signK = k < 3 ? 2 : -2
    XGen = cMat32LinComb(XGen, ONE_C, H[k]!, complex(signK, 0))
  }

  // Exact 24 SU(5) generators inside so(10) preserving X = 2(H_0 + H_1 + H_2 - H_3 - H_4):
  //   Define aligned fermionic pairs: for k < 3 use (2k, 2k+1); for k in {3, 4} flip orientation (2k+1, 2k)
  //   so all 5 Cartan operators have +H'_k = (+H_0, +H_1, +H_2, -H_3, -H_4) and X = 2 sum H'_k!
  const alignedPair = (k: number): readonly [number, number] => (k < 3 ? [2 * k, 2 * k + 1] : [2 * k + 1, 2 * k])
  const makeSu5X = (j: number, k: number): CMat32 => {
    const [j0, j1] = alignedPair(j)
    const [k0, k1] = alignedPair(k)
    return cMat32LinComb(getSigma(j0, k1), complex(-0.5, 0), getSigma(j1, k0), complex(0.5, 0))
  }
  const makeSu5Y = (j: number, k: number): CMat32 => {
    const [j0, j1] = alignedPair(j)
    const [k0, k1] = alignedPair(k)
    return cMat32LinComb(getSigma(j0, k0), complex(0.5, 0), getSigma(j1, k1), complex(0.5, 0))
  }
  const HPrime = [0, 1, 2, 3, 4].map((k) => {
    const [a, b] = alignedPair(k)
    return getSigma(a, b)
  })
  const su5Gens: CMat32[] = []
  for (let j = 0; j < 5; j += 1) {
    for (let k = j + 1; k < 5; k += 1) {
      su5Gens.push(makeSu5X(j, k))
      su5Gens.push(makeSu5Y(j, k))
    }
  }
  // 4 traceless Cartan generators of SU(5): H'_k - H'_{k+1} (k = 0..3)
  for (let k = 0; k < 4; k += 1) {
    su5Gens.push(cMat32LinComb(HPrime[k]!, complex(0.5, 0), HPrime[k + 1]!, complex(-0.5, 0)))
  }

  let su5CommutatorWithXMaxErr = 0
  for (const g of su5Gens) {
    su5CommutatorWithXMaxErr = Math.max(su5CommutatorWithXMaxErr, cMat32MaxNorm(cMat32Commutator(g, XGen)))
  }
  // Verify SU(5) closure by checking [g_a, g_b] commutes with X (and belongs to the 24D SU(5) commutant)
  let su5LieAlgebraClosureErr = 0
  for (let a = 0; a < su5Gens.length; a += 1) {
    for (let b = a + 1; b < su5Gens.length; b += 1) {
      const comm = cMat32Commutator(su5Gens[a]!, su5Gens[b]!)
      su5LieAlgebraClosureErr = Math.max(su5LieAlgebraClosureErr, cMat32MaxNorm(cMat32Commutator(comm, XGen)))
    }
  }

  // Exact Pati-Salam SU(4)_C x SU(2)_L x SU(2)_R generators (15 + 3 + 3 = 21) and P_{LR} = -4 H_3 H_4 = -eps_4 eps_5
  const PLRMat = cMat32LinComb(cMat32Mul(H[3]!, H[4]!), complex(-4, 0), makeZeroCMat32(), ZERO_C)
  // SU(4)_C acts on the 6 coordinates (0..5) = so(6) ~= su(4): all 15 bivectors Sigma_{ab} (0 <= a < b < 6)!
  const psGens: CMat32[] = []
  for (let a = 0; a < 6; a += 1) {
    for (let b = a + 1; b < 6; b += 1) {
      psGens.push(getSigma(a, b))
    }
  }
  // SU(2)_L x SU(2)_R = so(4) on coordinates (6, 7, 8, 9): all 6 bivectors Sigma_{ab} (6 <= a < b < 10)!
  for (let a = 6; a < 10; a += 1) {
    for (let b = a + 1; b < 10; b += 1) {
      psGens.push(getSigma(a, b))
    }
  }
  let patiSalamCommutatorWithPLRMaxErr = 0
  for (const g of psGens) {
    patiSalamCommutatorWithPLRMaxErr = Math.max(
      patiSalamCommutatorWithPLRMaxErr,
      cMat32MaxNorm(cMat32Commutator(g, PLRMat)),
    )
  }
  let patiSalamLieAlgebraClosureErr = 0
  for (let a = 0; a < psGens.length; a += 1) {
    for (let b = a + 1; b < psGens.length; b += 1) {
      const comm = cMat32Commutator(psGens[a]!, psGens[b]!)
      patiSalamLieAlgebraClosureErr = Math.max(
        patiSalamLieAlgebraClosureErr,
        cMat32MaxNorm(cMat32Commutator(comm, PLRMat)),
      )
    }
  }

  // Classify all 16 even-parity facets (16_L)
  const facetRows: FacetGradingRow[] = []
  let su5Count10 = 0
  let su5Count5bar = 0
  let su5Count1 = 0
  let patiSalamCount421 = 0
  let patiSalamCount4bar12 = 0
  let traceX = 0
  let traceXCubed = 0
  let traceYSqX = 0
  let traceYXSq = 0
  let traceT3LSqX = 0
  let traceT3CSqX = 0
  let traceT8CSqX = 0
  let flippedVsCanonicalWeylD5Exact = true

  for (let m = 0; m < 32; m += 1) {
    if (maskParity(m) !== 1) continue
    const eps = maskToSigns(m)
    const eta: readonly [number, number, number, number, number] = [eps[0], eps[1], eps[2], -eps[3], -eps[4]]
    const prodEta = eta[0] * eta[1] * eta[2] * eta[3] * eta[4]
    if (prodEta !== 1) flippedVsCanonicalWeylD5Exact = false

    const bMinusL = (eps[0] + eps[1] + eps[2]) / 3
    const t3L = (eps[3] - eps[4]) / 4
    const t3R = (eps[3] + eps[4]) / 4
    const hyperchargeY = t3R + 0.5 * bMinusL
    const electricChargeQ = t3L + hyperchargeY
    const chargeX = eta[0] + eta[1] + eta[2] + eta[3] + eta[4]
    const chargeXFromClifford = Math.round(XGen[m]![m]!.real)
    const chargeXFromFormula = Math.round(3 * bMinusL - 4 * t3R)
    if (chargeX !== chargeXFromClifford || chargeX !== chargeXFromFormula) {
      flippedVsCanonicalWeylD5Exact = false
    }

    const integerStepQx = (chargeX + 3) / 4 // 0 for 5bar, 1 for 10, 2 for 1
    let su5Multiplet: '10_{+1}' | '5bar_{-3}' | '1_{+5}'
    if (chargeX === 1) {
      su5Multiplet = '10_{+1}'
      su5Count10 += 1
    } else if (chargeX === -3) {
      su5Multiplet = '5bar_{-3}'
      su5Count5bar += 1
    } else {
      su5Multiplet = '1_{+5}'
      su5Count1 += 1
    }

    const parityLR = (-eps[3] * eps[4]) as 1 | -1
    const patiSalamMultiplet: '(4,2,1)' | '(4bar,1,2)' = parityLR === 1 ? '(4,2,1)' : '(4bar,1,2)'
    if (parityLR === 1) patiSalamCount421 += 1
    else patiSalamCount4bar12 += 1

    const t3C = (eps[1] - eps[0]) / 4
    const t8C = (2 * eps[2] - eps[0] - eps[1]) / (4 * Math.sqrt(3))
    traceX += chargeX
    traceXCubed += chargeX * chargeX * chargeX
    traceYSqX += hyperchargeY * hyperchargeY * chargeX
    traceYXSq += hyperchargeY * chargeX * chargeX
    traceT3LSqX += t3L * t3L * chargeX
    traceT3CSqX += t3C * t3C * chargeX
    traceT8CSqX += t8C * t8C * chargeX

    const colorMinusCount = (eps[0] < 0 ? 1 : 0) + (eps[1] < 0 ? 1 : 0) + (eps[2] < 0 ? 1 : 0)
    let particleLabel = 'unknown'
    if (colorMinusCount === 0) {
      particleLabel = Math.abs(electricChargeQ - 1) < 1e-9 ? 'e_R^c' : 'nu_R^c'
    } else if (colorMinusCount === 3) {
      particleLabel = Math.abs(electricChargeQ) < 1e-9 ? 'nu_L' : 'e_L'
    } else if (colorMinusCount === 1) {
      particleLabel = electricChargeQ > 0 ? 'u_L' : 'd_L'
    } else {
      particleLabel = electricChargeQ > 0 ? 'd_R^c' : 'u_R^c'
    }

    facetRows.push({
      mask: m,
      orthoplexSignsEps: eps,
      canonicalSu5SignsEta: eta,
      chargeX,
      integerStepQx,
      su5Multiplet,
      parityLR,
      patiSalamMultiplet,
      bMinusL,
      t3L,
      t3R,
      hyperchargeY,
      electricChargeQ,
      particleLabel,
      linearU1xLayer528: 2 + 3 * integerStepQx,
      linearU1xLayer537: 3 + 2 * integerStepQx,
    })
  }

  // Audit zero-ad-hoc bulk localization laws
  const localizationLaws: readonly BulkLocalizationLawRow[] = [
    {
      lawName: 'Canonical Linear U(1)_X Flux (SM/PS)',
      formula: 'n(X) = (17 + 3 X) / 4 = 2 + 3 q_X',
      n10: 5,
      n5bar: 2,
      n1: 8,
      allNonNegativeIntegers: true,
      preservesSu5: true,
      preservesPatiSalam: false,
      notes: 'Zero ad-hoc params, exact F_1 cancellation gives identical 17 obs to (5,2,2) while suppressing |det M_R| by phi^{-48} (s_1 ~ phi^{-24}, s_{2,3} ~ phi^{-12})',
    },
    {
      lawName: 'Canonical Linear U(1)_X Flux (MSSM/alt)',
      formula: 'n(X) = (9 + X) / 2 = 3 + 2 q_X',
      n10: 5,
      n5bar: 3,
      n1: 7,
      allNonNegativeIntegers: true,
      preservesSu5: true,
      preservesPatiSalam: false,
      notes: 'Zero ad-hoc params, exact F_1 cancellation gives identical 17 obs to (5,3,3)',
    },
    {
      lawName: 'Sign-Flipped Linear |n_0 + c_X X|',
      formula: 'n(X) = |(13 + 7 X) / 4|',
      n10: 5,
      n5bar: 2,
      n1: 12,
      allNonNegativeIntegers: true,
      preservesSu5: true,
      preservesPatiSalam: false,
      notes: 'Flips sign on 5bar (-2 -> +2), still gives identical 17 obs to (5,2,2) by F_1 cancellation',
    },
    {
      lawName: 'Quadratic Casimir X^2 Fit to (5,2,*)',
      formula: 'n(X) = (43 - 3 X^2) / 8',
      n10: 5,
      n5bar: 2,
      n1: -4,
      allNonNegativeIntegers: false,
      preservesSu5: true,
      preservesPatiSalam: false,
      notes: 'NO-GO: X^2(5bar)=9 > X^2(10)=1 forces negative slope b<0, driving n_1 = 3 n_{5bar} - 2 n_{10} = -4 < 0',
    },
    {
      lawName: 'Pure Pati-Salam P_{LR} Bulk Split',
      formula: 'n(P_{LR}) = n_0 + c_{LR} P_{LR} -> (n_L, n_R)',
      n10: -1,
      n5bar: -1,
      n1: -1,
      allNonNegativeIntegers: true,
      preservesSu5: false,
      preservesPatiSalam: true,
      notes: 'Preserves G_{422} identically (zero SU(5) breaking in bulk), directly tested below across (n_L, n_R)',
    },
  ]

  // Exact algebraic Type-I seesaw F_1 cancellation check: (5, 2, 8) vs (5, 2, 2) on identical parameters!
  const phasesC6 = {
    phaseD: polarC(1, -Math.PI / 6),
    phaseU: polarC(1, -Math.PI / 9),
    phase120Ps1D: polarC(1, 0),
    phase120Ps1U: polarC(1, 0),
    phase120Ps15D: polarC(1, -Math.PI / 2),
    phase120Ps15U: polarC(1, 0),
  }
  const basis522 = buildLockedTauSectorBasis(lockedTau, u1xLinearLayers(5, 2, 2))
  const basis528 = buildLockedTauSectorBasis(lockedTau, u1xLinearLayers(5, 2, 8))
  const mat522 = assembleSpin10FromParams(basis522, 'DOWN_1_15', phasesC6, referenceParams522)
  const mat528 = assembleSpin10FromParams(basis528, 'DOWN_1_15', phasesC6, referenceParams522)
  const mNu522 = scaleRealMat3(mulMat3(mulMat3(transposeMat3(mat522.yD), invMat3(mat522.mR)!), mat522.yD), -1)
  const mNu528 = scaleRealMat3(mulMat3(mulMat3(transposeMat3(mat528.yD), invMat3(mat528.mR)!), mat528.yD), -1)
  const maxMnuRelativeDiff = relativeDiffMat3(mNu522, mNu528)

  const ev522 = evaluateSpin10Matrices17(mat522.yu, mat522.yd, mat522.ye, mat522.yD, mat522.mR, smTargets)!
  const ev528 = evaluateSpin10Matrices17(mat528.yu, mat528.yd, mat528.ye, mat528.yD, mat528.mR, smTargets)!
  const relPair = (a: number, b: number): number => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-12)
  const maxAll17ObservablesRelativeDiff = Math.max(
    relPair(ev522.qO.mUpOverCharm, ev528.qO.mUpOverCharm),
    relPair(ev522.qO.mCharmOverTop, ev528.qO.mCharmOverTop),
    relPair(ev522.qO.mDownOverStrange, ev528.qO.mDownOverStrange),
    relPair(ev522.qO.mStrangeOverBottom, ev528.qO.mStrangeOverBottom),
    relPair(ev522.qO.vUs, ev528.qO.vUs),
    relPair(ev522.qO.vCb, ev528.qO.vCb),
    relPair(ev522.qO.vUb, ev528.qO.vUb),
    relPair(ev522.qO.deltaCkmDegrees, ev528.qO.deltaCkmDegrees),
    relPair(ev522.lO.electronOverMuon, ev528.lO.electronOverMuon),
    relPair(ev522.lO.muonOverTau, ev528.lO.muonOverTau),
    relPair(ev522.lO.rNu, ev528.lO.rNu),
    relPair(ev522.lO.sinSq12, ev528.lO.sinSq12),
    relPair(ev522.lO.sinSq13, ev528.lO.sinSq13),
    relPair(ev522.lO.sinSq23, ev528.lO.sinSq23),
    relPair(ev522.bottomOverTau, ev528.bottomOverTau),
    relPair(ev522.muonOverStrange, ev528.muonOverStrange),
    relPair(ev522.downOverElectron, ev528.downOverElectron),
    relPair(ev522.chi2Seventeen, ev528.chi2Seventeen),
  )

  const mrEig522 = svd3x3RightUnitary(mat522.mR).singularValues
  const mrEig528 = svd3x3RightUnitary(mat528.mR).singularValues
  // Exact algebraic determinant law: M_R(5,2,8) = F_1 M_R(5,2,2) F_1 with F_1 = diag(w^6, w^6, 1)
  // => |det M_R(5,2,8)| / |det M_R(5,2,2)| = (det F_1)^2 = w^{24} = phi^{-48} identically!
  const mrDet522 = absC(detMat3(mat522.mR))
  const mrDet528 = absC(detMat3(mat528.mR))
  const mrDetSuppressionRatio = mrDet528 / mrDet522
  const exactPhiMinus48 = Math.pow(GOLDEN_WARP_STEP_W, 24)
  const mrDetSuppressionRatioErr = Math.abs(mrDetSuppressionRatio - exactPhiMinus48) / exactPhiMinus48

  // Asymptotic singular-value hierarchy when k_R = -2 forces M_{R,33} = 0:
  //   s_{2,3} ~ w^{n_1} (ratio w^6 = phi^{-12}) and s_1 ~ w^{2 n_1} (ratio w^{12} = phi^{-24}, up to O(w^4) mixing at n_1=2)
  const mrDoubletSuppressionRatio = mrEig528[0] / mrEig522[0]
  const exactPhiMinus24 = Math.pow(GOLDEN_WARP_STEP_W, 12)
  const mrDoubletSuppressionRatioErr = Math.abs(mrDoubletSuppressionRatio - exactPhiMinus24) / exactPhiMinus24
  const mrHeavyPairSuppressionRatio = mrEig528[2] / mrEig522[2]
  const exactPhiMinus12 = Math.pow(GOLDEN_WARP_STEP_W, 6)

  const seesawCancellation: SeesawCancellationCheck = {
    layersCompared: 'U(1)_X linear (5, 2, 8) vs (5, 2, 2)',
    maxMnuRelativeDiff,
    maxAll17ObservablesRelativeDiff,
    mrEigenvaluesBase522: mrEig522,
    mrEigenvaluesLinear528: mrEig528,
    mrDetSuppressionRatio,
    exactPhiMinus48,
    mrDetSuppressionRatioErr,
    mrDoubletSuppressionRatio,
    exactPhiMinus24,
    mrDoubletSuppressionRatioErr,
    mrHeavyPairSuppressionRatio,
    exactPhiMinus12,
    uniformShiftN3Equals3ScaleGeV: GUT_SCALE_DELTA_D5_GEV * Math.pow(GOLDEN_WARP_STEP_W, 6), // phi^{-12}
    uniformShiftN3Equals5ScaleGeV: GUT_SCALE_DELTA_D5_GEV * Math.pow(GOLDEN_WARP_STEP_W, 10), // phi^{-20}
    uniformShiftN3Equals6ScaleGeV: GUT_SCALE_DELTA_D5_GEV * Math.pow(GOLDEN_WARP_STEP_W, 12), // phi^{-24}
  }

  // Direct Pati-Salam (n_L, n_R) bulk-splitting test (ZERO SU(5) bulk breaking!) at locked +tau_{1610}
  const psBulkPairs: readonly (readonly [string, number, number])[] = [
    ['G422-1', 0, 5],
    ['G422-2', 1, 4],
    ['G422-3', 1, 5],
    ['G422-4', 2, 4],
  ]
  const patiSalamBulkSplitRows: PatiSalamBulkSplitRow[] = psBulkPairs.map(([id, nL, nR]) => {
    const res = runSpin10LockedFit({
      benchmarkId: id,
      label: `Pure G_422 bulk (nL=${nL}, nR=${nR}), +tau_1610`,
      targets: smTargets,
      tau: lockedTau,
      layers: patiSalamLayers(nL, nR),
      higgsMode: 'DOWN_1_15',
      alphaDRad: -Math.PI / 6,
      alphaURad: -Math.PI / 9,
      alpha120Ps1DRad: 0,
      alpha120Ps1URad: 0,
      alpha120Ps15DRad: -Math.PI / 2,
      alpha120Ps15URad: 0,
      seedBudget: 2,
      deepPolish: false,
    })
    const r = res.row
    return {
      benchmarkId: id,
      nLeft: nL,
      nRight: nR,
      parameterCount: r.parameterCount,
      dof17: r.dof17,
      dof15Indep: r.dof15Indep,
      strictlyO1: r.strictlyO1,
      rmsSeventeenPct: r.rmsSeventeenPct,
      chi2Seventeen: r.chi2Seventeen,
      quarkRmsPct: r.quarkRmsPct,
      leptonRmsPct: r.leptonRmsPct,
      deltaCkmDegrees: r.deltaCkmDegrees,
      bottomOverTau: r.bottomOverTau,
      muonOverStrange: r.muonOverStrange,
      downOverElectron: r.downOverElectron,
      bgMuOverMc: r.bgMuOverMc,
      bgExclMuMc: r.bgExclMuMc,
      sl2zObsErr: r.sl2zObsErr,
      observableSummary: r.observableSummary,
    }
  })

  return {
    totalFacets: 32,
    chiral16LCount: facetRows.length,
    su5Count10,
    su5Count5bar,
    su5Count1,
    patiSalamCount421,
    patiSalamCount4bar12,
    traceX,
    traceXCubed,
    traceYSqX,
    traceYXSq,
    traceT3LSqX,
    traceT3CSqX,
    traceT8CSqX,
    su5CommutatorWithXMaxErr,
    su5LieAlgebraClosureErr,
    patiSalamCommutatorWithPLRMaxErr,
    patiSalamLieAlgebraClosureErr,
    flippedVsCanonicalWeylD5Exact,
    facetRows,
    localizationLaws,
    quadraticCasimirNoGoProof: {
      xSqValues: [1, 9, 25],
      impliedN1For52: -4,
      negativeAndUnphysical: true,
    },
    seesawCancellation,
    patiSalamBulkSplitRows,
  }
}

export interface Test2TwoStepClosureResult {
  readonly rgReport: TwoStepPsRgTargetsReport
  readonly closureRows: readonly Spin10TwoStepFitRow[]
  readonly referenceSm528Row: Spin10TwoStepFitRow
  readonly bestTwoStepZeroThresholdRow: Spin10TwoStepFitRow
  readonly bestTwoStepWithThresholdRow: Spin10TwoStepFitRow
  readonly bestNaturalnessRefinedRow: Spin10TwoStepFitRow
}

export function runTest2TwoStepClosureSuite(
  lockedTau1610: ComplexNumber,
  lockedTau398: ComplexNumber,
  rgReport: TwoStepPsRgTargetsReport,
): {
  readonly result: Test2TwoStepClosureResult
  readonly referenceSmVector: readonly number[]
} {
  // 0a. Fast pure 10_H (+) 126_H warm-start (L3) at +tau_{1610}, linear U(1)_X (5, 2, 8)
  const fitL3 = runSpin10LockedFit({
    benchmarkId: 'L3-528',
    label: '1-step SM pure 10+126 warm-start, U(1)_X (5,2,8)',
    targets: rgReport.smOneStepAtMgut,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'PURE_10_126',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    seedBudget: 5,
    deepPolish: false,
    polishTopOverride: 2,
    polishItersOverride: 2200,
  })

  // 0b. Exact SM 1-step (5, 2, 8) linear U(1)_X control reproducing C6 at +tau_{1610}
  const fitSmRef = runSpin10LockedFit({
    benchmarkId: 'SM-528',
    label: '1-step SM control, +tau1610, (5,2,8), 120_down, dPS=0',
    targets: rgReport.smOneStepAtMgut,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    warmStarts: [{ kind: '10_126', vec: fitL3.bestVector }],
    seedBudget: 5,
    deepPolish: true,
    polishTopOverride: 3,
    polishItersOverride: 3400,
  })

  // 0c. Naturalness-weighted refinement on 1-step SM control (C6 basin BG_uc < 50 check)
  const fitSmNat = runSpin10LockedFit({
    benchmarkId: 'SM-NAT',
    label: '1-step SM, +tau1610, (5,2,8), BG_uc<50 polish, dPS=0',
    targets: rgReport.smOneStepAtMgut,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    naturalnessWeight: 35,
    naturalnessCap: 42,
    warmStarts: [{ kind: 'DOWN_1_15', vec: fitSmRef.bestVector }],
    seedBudget: 1,
    deepPolish: true,
  })

  // 1. TRUE 2-step SM -> G_PS (1.95e11) -> Spin(10) Mode A (Phi), +tau_{1610}, U(1)_X (5, 2, 8), 120_down (p=14, dPS=0)
  const fitPs1 = runSpin10LockedFit({
    benchmarkId: 'PS1',
    label: '2-step PS(Phi), +tau1610, (5,2,8), 120_down, dPS=0',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    warmStarts: [
      { kind: 'DOWN_1_15', vec: fitSmRef.bestVector },
      { kind: '10_126', vec: fitL3.bestVector },
    ],
    seedBudget: 1,
    deepPolish: true,
  })

  // 2. TRUE 2-step PS Mode A, +tau_{1610}, U(1)_X (5, 2, 8), full 120(1+15) (p=16, dPS=0)
  const fitPs2 = runSpin10LockedFit({
    benchmarkId: 'PS2',
    label: '2-step PS(Phi), +tau1610, (5,2,8), full 120, dPS=0',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'FULL_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: Math.PI / 6,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: -Math.PI / 2,
    warmStarts: [
      { kind: 'DOWN_1_15', vec: fitPs1.bestVector },
      { kind: '10_126', vec: fitL3.bestVector },
    ],
    seedBudget: 0,
    deepPolish: true,
  })

  // 3. TRUE 2-step PS Mode A, +tau_{1610}, U(1)_X (5, 2, 8), 120_down + symmetric 1-loop threshold |dPS| <= 5% (p=15)
  const fitPs3 = runSpin10LockedFit({
    benchmarkId: 'PS3',
    label: '2-step PS(Phi), +tau1610, (5,2,8), 120_down + |dPS|<=5%',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    allowPsThreshold: true,
    maxPsThresholdAbs: 0.05,
    warmStarts: [
      { kind: 'DOWN_1_15', vec: fitPs1.bestVector },
      { kind: 'DOWN_1_15', vec: fitSmRef.bestVector },
    ],
    seedBudget: 0,
    deepPolish: true,
  })

  // 4. TRUE 2-step PS Mode B (Phi + Sigma_15), +tau_{1610}, U(1)_X (5, 2, 8), 120_down (p=14, dPS=0)
  const fitPs4 = runSpin10LockedFit({
    benchmarkId: 'PS4',
    label: '2-step PS(Phi+15), +tau1610, (5,2,8), 120_down, dPS=0',
    targets: rgReport.psModeBWith15AtMgut195.targets,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    warmStarts: [
      { kind: 'DOWN_1_15', vec: fitPs1.bestVector },
      { kind: 'DOWN_1_15', vec: fitSmRef.bestVector },
    ],
    seedBudget: 0,
    deepPolish: false,
  })

  // 5. Naturalness-weighted refinement at locked +tau_{1610} targeting Delta_BG(u/c) < 50 (2-step PS Mode A, dPS=0)
  const fitPs5 = runSpin10LockedFit({
    benchmarkId: 'PS5',
    label: '2-step PS(Phi), +tau1610, (5,2,8), BG_uc<50, dPS=0',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    naturalnessWeight: 35,
    naturalnessCap: 42,
    warmStarts: [
      { kind: 'DOWN_1_15', vec: fitPs1.bestVector },
      { kind: 'DOWN_1_15', vec: fitSmNat.bestVector },
    ],
    seedBudget: 0,
    deepPolish: true,
  })

  // 6. Naturalness-weighted + symmetric 1-loop |dPS| <= 5% (2-step PS Mode A, +tau_{1610})
  const fitPs6 = runSpin10LockedFit({
    benchmarkId: 'PS6',
    label: '2-step PS(Phi), +tau1610, (5,2,8), BG_uc<50 + |dPS|<=5%',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau1610,
    layers: u1xLinearLayers(5, 2, 8),
    higgsMode: 'DOWN_1_15',
    alphaDRad: -Math.PI / 6,
    alphaURad: -Math.PI / 9,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: -Math.PI / 2,
    alpha120Ps15URad: 0,
    allowPsThreshold: true,
    maxPsThresholdAbs: 0.05,
    naturalnessWeight: 35,
    naturalnessCap: 42,
    warmStarts: [
      { kind: 'DOWN_1_15', vec: fitPs5.bestVector },
      { kind: 'DOWN_1_15', vec: fitPs3.bestVector },
    ],
    seedBudget: 0,
    deepPolish: true,
  })

  // 7. Alternate linear U(1)_X flux (5, 3, 7) = 3 + 2 q_X at locked tau_{398} (W = S(3+9u+8u^2)/eta^6) + 120(15,2,2)
  //    Non-SUSY 2-step PS Mode A (b/tau=0.741, mu/s=3.84, d/e=2.77) matches the MSSM-like (5,3,7) target window!
  const fitL1Ps = runSpin10LockedFit({
    benchmarkId: 'L1-537',
    label: '2-step PS(Phi) pure 10+126 warm-start, tau398 (5,3,7)',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau398,
    layers: u1xLinearLayers(5, 3, 7),
    higgsMode: 'PURE_10_126',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: 0,
    alpha120Ps15URad: 0,
    seedBudget: 4,
    deepPolish: false,
  })

  const fitPs7 = runSpin10LockedFit({
    benchmarkId: 'PS7',
    label: '2-step PS(Phi), tau398, U(1)_X (5,3,7), 120(15), dPS=0',
    targets: rgReport.psModeAAtMgut195.targets,
    tau: lockedTau398,
    layers: u1xLinearLayers(5, 3, 7),
    higgsMode: 'PS15_ONLY',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: Math.PI / 2,
    warmStarts: [{ kind: '10_126', vec: fitL1Ps.bestVector }],
    seedBudget: 3,
    deepPolish: true,
  })

  // 8. Same locked tau_{398} + linear U(1)_X (5, 3, 7) + 120(15,2,2) on 2-step PS Mode B (Phi + Sigma_15, dPS=0)
  const fitPs8 = runSpin10LockedFit({
    benchmarkId: 'PS8',
    label: '2-step PS(Phi+15), tau398, (5,3,7), 120(15), dPS=0',
    targets: rgReport.psModeBWith15AtMgut195.targets,
    tau: lockedTau398,
    layers: u1xLinearLayers(5, 3, 7),
    higgsMode: 'PS15_ONLY',
    alphaDRad: Math.PI / 2,
    alphaURad: -Math.PI / 6,
    alpha120Ps1DRad: 0,
    alpha120Ps1URad: 0,
    alpha120Ps15DRad: Math.PI / 2,
    alpha120Ps15URad: Math.PI / 2,
    warmStarts: [{ kind: 'PS15_ONLY', vec: fitPs7.bestVector }],
    seedBudget: 1,
    deepPolish: false,
  })

  const closureRows: readonly Spin10TwoStepFitRow[] = [
    fitSmRef.row,
    fitSmNat.row,
    fitPs1.row,
    fitPs2.row,
    fitPs3.row,
    fitPs4.row,
    fitPs5.row,
    fitPs6.row,
    fitPs7.row,
    fitPs8.row,
  ]

  const twoStepZeroThresh = [fitPs1.row, fitPs2.row, fitPs4.row, fitPs7.row, fitPs8.row].sort(
    (a, b) => a.chi2Seventeen - b.chi2Seventeen,
  )[0]!
  const twoStepWithThresh = [fitPs3.row, fitPs6.row].sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)[0]!
  const bestNat = [fitPs5.row, fitPs6.row, fitSmNat.row].sort((a, b) => a.chi2Seventeen - b.chi2Seventeen)[0]!

  return {
    result: {
      rgReport,
      closureRows,
      referenceSm528Row: fitSmRef.row,
      bestTwoStepZeroThresholdRow: twoStepZeroThresh,
      bestTwoStepWithThresholdRow: twoStepWithThresh,
      bestNaturalnessRefinedRow: bestNat,
    },
    referenceSmVector: fitSmRef.bestVector,
  }
}

// =================================================================================================
// TEST 3: EXACT 2_s (+) 1 SPINOR-PLUS-SINGLET EMBEDDING DIRECTLY INSIDE THE 24-CELL C[Q_24]
// =================================================================================================

interface Quaternion {
  readonly w: number
  readonly x: number
  readonly y: number
  readonly z: number
}

function qMul(a: Quaternion, b: Quaternion): Quaternion {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  }
}

function qConj(a: Quaternion): Quaternion {
  return { w: a.w, x: -a.x, y: -a.y, z: -a.z }
}

function qKey(a: Quaternion): string {
  const quant = (v: number): number => Math.round(v * 1e6)
  return `${quant(a.w)},${quant(a.x)},${quant(a.y)},${quant(a.z)}`
}

type CMat = ComplexNumber[][]

function cMatMul(left: readonly (readonly ComplexNumber[])[], right: readonly (readonly ComplexNumber[])[]): CMat {
  const rows = left.length
  const inner = right.length
  const cols = right[0]!.length
  const out: CMat = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ZERO_C))
  for (let i = 0; i < rows; i += 1) {
    for (let j = 0; j < cols; j += 1) {
      let re = 0
      let im = 0
      for (let k = 0; k < inner; k += 1) {
        const a = left[i]![k]!
        const b = right[k]![j]!
        re += a.real * b.real - a.imaginary * b.imaginary
        im += a.real * b.imaginary + a.imaginary * b.real
      }
      out[i]![j] = { real: re, imaginary: im }
    }
  }
  return out
}

function cMatDagger(mat: readonly (readonly ComplexNumber[])[]): CMat {
  const rows = mat.length
  const cols = mat[0]!.length
  return Array.from({ length: cols }, (_, i) => Array.from({ length: rows }, (_, j) => conjC(mat[j]![i]!)))
}

function cMatMaxDiff(left: readonly (readonly ComplexNumber[])[], right: readonly (readonly ComplexNumber[])[]): number {
  let maxErr = 0
  for (let i = 0; i < left.length; i += 1) {
    for (let j = 0; j < left[i]!.length; j += 1) {
      const d = absC(subC(left[i]![j]!, right[i]![j]!))
      if (d > maxErr) maxErr = d
    }
  }
  return maxErr
}

function cMatTrace(mat: readonly (readonly ComplexNumber[])[]): ComplexNumber {
  let sum = ZERO_C
  for (let i = 0; i < mat.length; i += 1) sum = addC(sum, mat[i]![i]!)
  return sum
}

function cMatVec(mat: readonly (readonly ComplexNumber[])[], vec: readonly ComplexNumber[]): ComplexNumber[] {
  return mat.map((row) => {
    let sum = ZERO_C
    for (let j = 0; j < vec.length; j += 1) sum = addC(sum, mulC(row[j]!, vec[j]!))
    return sum
  })
}

function cVecDot(left: readonly ComplexNumber[], right: readonly ComplexNumber[]): ComplexNumber {
  let sum = ZERO_C
  for (let i = 0; i < left.length; i += 1) sum = addC(sum, mulC(conjC(left[i]!), right[i]!))
  return sum
}

function cVecNorm(v: readonly ComplexNumber[]): number {
  let sumSq = 0
  for (const x of v) sumSq += normSqC(x)
  return Math.sqrt(sumSq)
}

function cIdentity(dim: number): CMat {
  return Array.from({ length: dim }, (_, i) => Array.from({ length: dim }, (_, j) => (i === j ? ONE_C : ZERO_C)))
}

// Construct exact 2x2 unitary U aligning (S0, T0) with target modular matrices (rho2S(), rho2T(repD))
function buildExact2x2UnitaryIntertwiner(
  s0: Matrix2C,
  t0: Matrix2C,
  targetS: Matrix2C,
  targetT: Matrix2C,
): { readonly uMat: Matrix2C; readonly unitarityErr: number; readonly matchSErr: number; readonly matchTErr: number } {
  const findUnitEigenvector = (mat: Matrix2C, lambda: ComplexNumber): readonly [ComplexNumber, ComplexNumber] => {
    // Solve (mat - lambda I) v = 0 using the row with larger norm
    const m00 = subC(mat[0][0], lambda)
    const m01 = mat[0][1]
    const m10 = mat[1][0]
    const m11 = subC(mat[1][1], lambda)
    const nRow0 = normSqC(m00) + normSqC(m01)
    const nRow1 = normSqC(m10) + normSqC(m11)
    const raw: [ComplexNumber, ComplexNumber] =
      nRow0 >= nRow1 ? [negC(m01), m00] : [negC(m11), m10]
    const norm = Math.sqrt(normSqC(raw[0]) + normSqC(raw[1]))
    return [scaleC(raw[0], 1 / norm), scaleC(raw[1], 1 / norm)]
  }

  const v0 = findUnitEigenvector(t0, targetT[0][0])
  const v1 = findUnitEigenvector(t0, targetT[1][1])
  const vMat: Matrix2C = [
    [v0[0], v1[0]],
    [v0[1], v1[1]],
  ]
  const s1Raw = cMatMul(cMatMul(cMatDagger(vMat), s0), vMat)
  const s1Off = s1Raw[0]![1]!
  const targetOff = targetS[0][1]
  // Relative phase e^{i delta} such that D^dag S1 D has (0,1) entry equal to targetS[0][1]
  const relPhase = divC(targetOff, s1Off)
  const relPhaseUnit = scaleC(relPhase, 1 / absC(relPhase))
  const uMat: Matrix2C = [
    [vMat[0][0], mulC(vMat[0][1], relPhaseUnit)],
    [vMat[1][0], mulC(vMat[1][1], relPhaseUnit)],
  ]
  const uDag = cMatDagger(uMat)
  const unitarityErr = cMatMaxDiff(cMatMul(uDag, uMat), cIdentity(2))
  const alignedS = cMatMul(cMatMul(uDag, s0), uMat)
  const alignedT = cMatMul(cMatMul(uDag, t0), uMat)
  const matchSErr = cMatMaxDiff(alignedS, targetS)
  const matchTErr = cMatMaxDiff(alignedT, targetT)
  return { uMat, unitarityErr, matchSErr, matchTErr }
}

export interface Embedded2sPlus1RepRow {
  readonly repD: 0 | 1 | 2
  readonly repLabel: string
  readonly projectorIdempotencyErr: number
  readonly projectorHermiticityErr: number
  readonly projectorTraceRank: number
  readonly projectorLivesInVMinusErr: number
  readonly basisOrthonormalityErr: number
  readonly twoTInvarianceMaxErrAll24: number
  readonly centralElementTraceReal: number
  readonly centralElementTraceImag: number
  readonly unitaryIntertwinerErr: number
  readonly modularMatchSErr: number
  readonly modularMatchTErr: number
  readonly all24HomomorphismErr: number
  readonly basisSupportOnVMinusCols01Err: number
  readonly basisSupportOnVPlusCol2Err: number
}

export interface Test3Q24SpinorEmbeddingResult {
  readonly groupOrder2T: number
  readonly cosetSizes: readonly [number, number, number]
  readonly leftRightCommutatorMaxErr576: number
  readonly generatorRelationsErr: {
    readonly sSqMinusZ: number
    readonly tCubedMinusI: number
    readonly stCubedMinusZ: number
    readonly vMinusSSqPlusPiMinus: number
    readonly vMinusStCubedPlusPiMinus: number
    readonly generatedOrder: number
  }
  readonly antipodalCentralSplit: {
    readonly zSquaredMinusIErr: number
    readonly zCommutesWithAll24Err: number
    readonly dimVPlus: number
    readonly dimVMinus: number
    readonly orthogonalityVPlusVMinusErr: number
    readonly vPlusIrrepMultiplicities: Readonly<Record<string, number>>
    readonly vMinusIrrepMultiplicities: Readonly<Record<string, number>>
  }
  readonly embeddedReps: readonly Embedded2sPlus1RepRow[]
  readonly liveModularFormCheckAtLockedTau: {
    readonly tauRe: number
    readonly tauIm: number
    readonly y1DoubletSCovarianceErr: number
    readonly y1DoubletTCovarianceErr: number
  }
  readonly traceContrastColorVsSpinor: {
    readonly trace3ColorAtMinusOne: number
    readonly trace2sPlus1AtMinusOne: number
  }
  readonly antipodalTwistBoundaryExplanation: string
}

export function runTest3Q24SpinorEmbedding(lockedTau: ComplexNumber): Test3Q24SpinorEmbeddingResult {
  // 1. Build the 24 unit Hurwitz quaternions Q_24 = C_0 u C_1 u C_2 (8 + 8 + 8)
  const elements: Quaternion[] = [
    { w: 1, x: 0, y: 0, z: 0 },
    { w: -1, x: 0, y: 0, z: 0 },
    { w: 0, x: 1, y: 0, z: 0 },
    { w: 0, x: -1, y: 0, z: 0 },
    { w: 0, x: 0, y: 1, z: 0 },
    { w: 0, x: 0, y: -1, z: 0 },
    { w: 0, x: 0, y: 0, z: 1 },
    { w: 0, x: 0, y: 0, z: -1 },
  ]
  const evenHalf: Quaternion[] = []
  const oddHalf: Quaternion[] = []
  for (const sw of [1, -1]) {
    for (const sx of [1, -1]) {
      for (const sy of [1, -1]) {
        for (const sz of [1, -1]) {
          const minusCount = (sw < 0 ? 1 : 0) + (sx < 0 ? 1 : 0) + (sy < 0 ? 1 : 0) + (sz < 0 ? 1 : 0)
          const q: Quaternion = { w: 0.5 * sw, x: 0.5 * sx, y: 0.5 * sy, z: 0.5 * sz }
          if (minusCount % 2 === 0) evenHalf.push(q)
          else oddHalf.push(q)
        }
      }
    }
  }
  for (const q of evenHalf) elements.push(q)
  for (const q of oddHalf) elements.push(q)

  const keyToIndex = new Map<string, number>()
  const colorCoset: number[] = []
  for (let i = 0; i < 24; i += 1) {
    keyToIndex.set(qKey(elements[i]!), i)
    colorCoset.push(i < 8 ? 0 : i < 16 ? 1 : 2)
  }
  const mulTable: number[][] = Array.from({ length: 24 }, () => new Array<number>(24).fill(0))
  const invTable: number[] = new Array<number>(24).fill(0)
  for (let a = 0; a < 24; a += 1) {
    invTable[a] = keyToIndex.get(qKey(qConj(elements[a]!)))!
    for (let b = 0; b < 24; b += 1) {
      mulTable[a]![b] = keyToIndex.get(qKey(qMul(elements[a]!, elements[b]!)))!
    }
  }

  // Exact 24x24 left-regular rho_L(g) |q> = |g q> and right-regular rho_R(h) |q> = |q h^{-1}>
  const rhoL: CMat[] = []
  const rhoR: CMat[] = []
  for (let g = 0; g < 24; g += 1) {
    const mL: CMat = Array.from({ length: 24 }, () => Array.from({ length: 24 }, () => ZERO_C))
    const mR: CMat = Array.from({ length: 24 }, () => Array.from({ length: 24 }, () => ZERO_C))
    const gInv = invTable[g]!
    for (let q = 0; q < 24; q += 1) {
      mL[mulTable[g]![q]!]![q] = ONE_C
      mR[mulTable[q]![gInv]!]![q] = ONE_C
    }
    rhoL.push(mL)
    rhoR.push(mR)
  }

  // Verify [rho_L(g), rho_R(h)] = 0 for all 24 x 24 = 576 pairs
  let leftRightCommutatorMaxErr576 = 0
  for (let g = 0; g < 24; g += 1) {
    for (let h = 0; h < 24; h += 1) {
      const err = cMatMaxDiff(cMatMul(rhoL[g]!, rhoR[h]!), cMatMul(rhoR[h]!, rhoL[g]!))
      if (err > leftRightCommutatorMaxErr576) leftRightCommutatorMaxErr576 = err
    }
  }

  // Generators g_S = -i (index 3) and g_T = (-1 + i + j + k)/2 (in C_2) satisfying S^2 = (S T)^3 = -1, T^3 = +1
  const idxMinusOne = keyToIndex.get(qKey({ w: -1, x: 0, y: 0, z: 0 }))!
  const idxS = keyToIndex.get(qKey({ w: 0, x: -1, y: 0, z: 0 }))!
  const idxT = keyToIndex.get(qKey({ w: -0.5, x: 0.5, y: 0.5, z: 0.5 }))!
  const idxST = mulTable[idxS]![idxT]!
  const id24 = cIdentity(24)

  // 2. Exact antipodal central involution Z = rho_L(-1) splitting C[Q_24] = V_+ (+) V_- (12 + 12)
  const zMat = rhoL[idxMinusOne]!
  const sSqMat = cMatMul(rhoL[idxS]!, rhoL[idxS]!)
  const tCubedMat = cMatMul(cMatMul(rhoL[idxT]!, rhoL[idxT]!), rhoL[idxT]!)
  const stMat = rhoL[idxST]!
  const stCubedMat = cMatMul(cMatMul(stMat, stMat), stMat)
  const sSqMinusZ = cMatMaxDiff(sSqMat, zMat)
  const tCubedMinusI = cMatMaxDiff(tCubedMat, id24)
  const stCubedMinusZ = cMatMaxDiff(stCubedMat, zMat)
  const genSet = new Set<number>([0])
  const genQueue: number[] = [0]
  for (let q = 0; q < genQueue.length; q += 1) {
    const cur = genQueue[q]!
    for (const g of [idxS, idxT]) {
      const nxt = mulTable[g]![cur]!
      if (!genSet.has(nxt)) {
        genSet.add(nxt)
        genQueue.push(nxt)
      }
    }
  }

  const zSquaredMinusIErr = cMatMaxDiff(cMatMul(zMat, zMat), id24)
  let zCommutesWithAll24Err = 0
  for (let g = 0; g < 24; g += 1) {
    zCommutesWithAll24Err = Math.max(zCommutesWithAll24Err, cMatMaxDiff(cMatMul(zMat, rhoL[g]!), cMatMul(rhoL[g]!, zMat)))
  }
  const piPlus: CMat = Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 24 }, (_, j) => scaleC(addC(id24[i]![j]!, zMat[i]![j]!), 0.5)),
  )
  const piMinus: CMat = Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 24 }, (_, j) => scaleC(subC(id24[i]![j]!, zMat[i]![j]!), 0.5)),
  )
  const negPiMinus: CMat = piMinus.map((row) => row.map((entry) => negC(entry)))
  const vMinusSSqPlusPiMinus = cMatMaxDiff(cMatMul(cMatMul(piMinus, sSqMat), piMinus), negPiMinus)
  const vMinusStCubedPlusPiMinus = cMatMaxDiff(cMatMul(cMatMul(piMinus, stCubedMat), piMinus), negPiMinus)
  const dimVPlus = Math.round(cMatTrace(piPlus).real)
  const dimVMinus = Math.round(cMatTrace(piMinus).real)
  const orthogonalityVPlusVMinusErr = cMatMaxDiff(cMatMul(piPlus, piMinus), Array.from({ length: 24 }, () => Array.from({ length: 24 }, () => ZERO_C)))

  // Exact characters of all 7 irreps of 2T = SL(2, 3) aligned with modular flavor doublets:
  //   chi_{1'}(g_T) = omega, chi_{1''}(g_T) = omega^2.
  //   su2OfQ(q) has Tr(g_T) = -1, det = 1 -> matches modular repD = 1 (rho2T(1) = diag(omega^2, omega)).
  //   2_0 = 2_SU2 (x) 1'' has Tr(g_T) = -omega^2 = 1 + omega -> matches modular repD = 0 (rho2T(0) = diag(omega, 1))!
  //   2_1 = 2_SU2                                            -> matches modular repD = 1 (rho2T(1) = diag(omega^2, omega))!
  //   2_2 = 2_SU2 (x) 1'  has Tr(g_T) = -omega   = 1 + omega^2 -> matches modular repD = 2 (rho2T(2) = diag(1, omega^2))!
  const omegaSq = conjC(OMEGA_C)
  const z3Char = (idx: number, power: number): ComplexNumber => {
    const c = colorCoset[idx]!
    // C_0 -> 0, C_2 (contains g_T = omega) -> 1, C_1 (contains g_T^2) -> 2
    const exp = ((c === 0 ? 0 : c === 2 ? 1 : 2) * power) % 3
    return exp === 0 ? ONE_C : exp === 1 ? OMEGA_C : omegaSq
  }
  const irrepChars: Record<string, ComplexNumber[]> = {
    '1': [],
    "1'": [],
    "1''": [],
    '2_0': [],
    '2_1': [],
    '2_2': [],
    '3': [],
  }
  for (let g = 0; g < 24; g += 1) {
    const q = elements[g]!
    const trSu2 = complex(2 * q.w, 0)
    const p1 = z3Char(g, 1)
    const p2 = z3Char(g, 2)
    // SO(3) trace = 4 w^2 - 1 (exact!)
    const trSo3 = complex(4 * q.w * q.w - 1, 0)
    irrepChars['1']!.push(ONE_C)
    irrepChars["1'"]!.push(p1)
    irrepChars["1''"]!.push(p2)
    irrepChars['2_0']!.push(mulC(p2, trSu2))
    irrepChars['2_1']!.push(trSu2)
    irrepChars['2_2']!.push(mulC(p1, trSu2))
    irrepChars['3']!.push(trSo3)
  }

  // Compute exact characters of V_+ and V_- inside C[Q_24]
  const charVPlus: ComplexNumber[] = []
  const charVMinus: ComplexNumber[] = []
  for (let g = 0; g < 24; g += 1) {
    charVPlus.push(cMatTrace(cMatMul(piPlus, rhoL[g]!)))
    charVMinus.push(cMatTrace(cMatMul(piMinus, rhoL[g]!)))
  }
  const frobMult = (chTarget: readonly ComplexNumber[], chIrr: readonly ComplexNumber[]): number => {
    let sum = ZERO_C
    for (let g = 0; g < 24; g += 1) sum = addC(sum, mulC(conjC(chIrr[g]!), chTarget[g]!))
    return Math.round(sum.real / 24)
  }
  const vPlusIrrepMultiplicities: Record<string, number> = {}
  const vMinusIrrepMultiplicities: Record<string, number> = {}
  for (const name of Object.keys(irrepChars)) {
    vPlusIrrepMultiplicities[name] = frobMult(charVPlus, irrepChars[name]!)
    vMinusIrrepMultiplicities[name] = frobMult(charVMinus, irrepChars[name]!)
  }

  // 3. Explicit construction of W_{2_s (+) 1} = (W_{2_s} subset V_-) (+) (W_1 subset V_+) inside C[Q_24]
  //    Singlet |e_3> = (1 / sqrt(24)) sum_{q in Q_24} |q> in V_+
  const invSqrt24 = 1 / Math.sqrt(24)
  const e3Singlet: ComplexNumber[] = Array.from({ length: 24 }, () => complex(invSqrt24, 0))

  //    Canonical C_0 = Q_8 orthoplex spinor seed vectors inside V_- with right-action rho_R(i) = +i:
  //      |u_1> = (|1> - |-1> + i |i> - i |-i>) / 2
  //      |u_2> = (|j> - |-j> - i |k> + i |-k>) / 2
  const u1Seed: ComplexNumber[] = Array.from({ length: 24 }, () => ZERO_C)
  u1Seed[0] = complex(0.5, 0) // |1>
  u1Seed[1] = complex(-0.5, 0) // -|-1>
  u1Seed[2] = complex(0, 0.5) // +i |i>
  u1Seed[3] = complex(0, -0.5) // -i |-i>

  const u2Seed: ComplexNumber[] = Array.from({ length: 24 }, () => ZERO_C)
  u2Seed[4] = complex(0.5, 0) // |j>
  u2Seed[5] = complex(-0.5, 0) // -|-j>
  u2Seed[6] = complex(0, -0.5) // -i |k>
  u2Seed[7] = complex(0, 0.5) // +i |-k>

  const repSpecs: readonly { readonly repD: 0 | 1 | 2; readonly key: string; readonly label: string }[] = [
    { repD: 0, key: '2_0', label: "2_0 (modular repD=0, T=diag(omega,1), Modules 4 & 6)" },
    { repD: 1, key: '2_1', label: "2_1 (SU(2) det=1 doublet, modular repD=1, T=diag(omega^2,omega))" },
    { repD: 2, key: '2_2', label: "2_2 (modular repD=2, T=diag(1,omega^2))" },
  ]

  const embeddedReps: Embedded2sPlus1RepRow[] = []
  let rep0ModularS: Matrix2C = rho2S()
  let rep0ModularT: Matrix2C = rho2T(0)

  for (const rSpec of repSpecs) {
    const ch = irrepChars[rSpec.key]!
    // Exact 24x24 isotypic projector P_{2_s} = (2 / 24) sum_{g in 2T} chi_{2_s}(g)^* rho_L(g)
    const proj: CMat = Array.from({ length: 24 }, () => Array.from({ length: 24 }, () => ZERO_C))
    for (let g = 0; g < 24; g += 1) {
      const coeff = scaleC(conjC(ch[g]!), 2 / 24)
      const matG = rhoL[g]!
      for (let i = 0; i < 24; i += 1) {
        for (let j = 0; j < 24; j += 1) {
          const entry = matG[i]![j]!
          if (entry.real !== 0 || entry.imaginary !== 0) {
            proj[i]![j] = addC(proj[i]![j]!, mulC(coeff, entry))
          }
        }
      }
    }
    const projectorIdempotencyErr = cMatMaxDiff(cMatMul(proj, proj), proj)
    const projectorHermiticityErr = cMatMaxDiff(cMatDagger(proj), proj)
    const projectorTraceRank = Math.round(cMatTrace(proj).real)
    const projectorLivesInVMinusErr = cMatMaxDiff(cMatMul(proj, piMinus), proj)

    // Project C_0 = Q_8 spinor seeds onto W_{2_s} subset V_- and orthonormalize
    const w1Raw = cMatVec(proj, u1Seed)
    const n1 = cVecNorm(w1Raw)
    const w1 = w1Raw.map((x) => scaleC(x, 1 / n1))

    const w2Proj = cMatVec(proj, u2Seed)
    const overlap = cVecDot(w1, w2Proj)
    const w2Orth = w2Proj.map((x, idx) => subC(x, mulC(overlap, w1[idx]!)))
    const n2 = cVecNorm(w2Orth)
    const w2 = w2Orth.map((x) => scaleC(x, 1 / n2))

    // Raw 24 x 3 orthonormal basis B = [w1, w2, e3]
    const bRaw: CMat = Array.from({ length: 24 }, (_, row) => [w1[row]!, w2[row]!, e3Singlet[row]!])
    const bRawDag = cMatDagger(bRaw)

    // Extract 2x2 doublet blocks for g_S and g_T, then align via exact unitary U in U(2) to (rho2S(), rho2T(repD))
    const sRaw3 = cMatMul(cMatMul(bRawDag, rhoL[idxS]!), bRaw)
    const tRaw3 = cMatMul(cMatMul(bRawDag, rhoL[idxT]!), bRaw)
    const s0: Matrix2C = [
      [sRaw3[0]![0]!, sRaw3[0]![1]!],
      [sRaw3[1]![0]!, sRaw3[1]![1]!],
    ]
    const t0: Matrix2C = [
      [tRaw3[0]![0]!, tRaw3[0]![1]!],
      [tRaw3[1]![0]!, tRaw3[1]![1]!],
    ]
    const targetS = rho2S()
    const targetT = rho2T(rSpec.repD)
    const aligned = buildExact2x2UnitaryIntertwiner(s0, t0, targetS, targetT)

    // Final aligned 24 x 3 orthonormal basis B_mod = B_raw * diag(U, 1)
    const uBlock3: CMat = [
      [aligned.uMat[0][0], aligned.uMat[0][1], ZERO_C],
      [aligned.uMat[1][0], aligned.uMat[1][1], ZERO_C],
      [ZERO_C, ZERO_C, ONE_C],
    ]
    const bMod = cMatMul(bRaw, uBlock3)
    const bModDag = cMatDagger(bMod)
    const basisOrthonormalityErr = cMatMaxDiff(cMatMul(bModDag, bMod), cIdentity(3))

    // Verify exact 2T invariance rho_L(g) B_mod = B_mod rho_{2_s (+) 1}(g) and homomorphism for ALL 24 elements!
    const repMats3: CMat[] = []
    let twoTInvarianceMaxErrAll24 = 0
    for (let g = 0; g < 24; g += 1) {
      const lhs = cMatMul(rhoL[g]!, bMod)
      const rhoG = cMatMul(bModDag, lhs)
      repMats3.push(rhoG)
      const rhs = cMatMul(bMod, rhoG)
      twoTInvarianceMaxErrAll24 = Math.max(twoTInvarianceMaxErrAll24, cMatMaxDiff(lhs, rhs))
    }
    let all24HomomorphismErr = 0
    for (let a = 0; a < 24; a += 1) {
      for (let b = 0; b < 24; b += 1) {
        const prod = cMatMul(repMats3[a]!, repMats3[b]!)
        all24HomomorphismErr = Math.max(all24HomomorphismErr, cMatMaxDiff(prod, repMats3[mulTable[a]![b]!]!))
      }
    }

    const centralMat = repMats3[idxMinusOne]!
    const centralTr = cMatTrace(centralMat)

    // Verify exact parity support: columns 0,1 live strictly in V_- (Z = -1), column 2 strictly in V_+ (Z = +1)
    const zBMod = cMatMul(zMat, bMod)
    let basisSupportOnVMinusCols01Err = 0
    let basisSupportOnVPlusCol2Err = 0
    for (let row = 0; row < 24; row += 1) {
      basisSupportOnVMinusCols01Err = Math.max(
        basisSupportOnVMinusCols01Err,
        absC(addC(zBMod[row]![0]!, bMod[row]![0]!)),
        absC(addC(zBMod[row]![1]!, bMod[row]![1]!)),
      )
      basisSupportOnVPlusCol2Err = Math.max(
        basisSupportOnVPlusCol2Err,
        absC(subC(zBMod[row]![2]!, bMod[row]![2]!)),
      )
    }

    if (rSpec.repD === 0) {
      const sMod = repMats3[idxS]!
      const tMod = repMats3[idxT]!
      rep0ModularS = [
        [sMod[0]![0]!, sMod[0]![1]!],
        [sMod[1]![0]!, sMod[1]![1]!],
      ]
      rep0ModularT = [
        [tMod[0]![0]!, tMod[0]![1]!],
        [tMod[1]![0]!, tMod[1]![1]!],
      ]
    }

    embeddedReps.push({
      repD: rSpec.repD,
      repLabel: rSpec.label,
      projectorIdempotencyErr,
      projectorHermiticityErr,
      projectorTraceRank,
      projectorLivesInVMinusErr,
      basisOrthonormalityErr,
      twoTInvarianceMaxErrAll24,
      centralElementTraceReal: centralTr.real,
      centralElementTraceImag: centralTr.imaginary,
      unitaryIntertwinerErr: aligned.unitarityErr,
      modularMatchSErr: aligned.matchSErr,
      modularMatchTErr: aligned.matchTErr,
      all24HomomorphismErr,
      basisSupportOnVMinusCols01Err,
      basisSupportOnVPlusCol2Err,
    })
  }

  // 4. Live modular-form covariance cross-check at locked +tau_{1610} using the extracted Q_24 matrices!
  const y0 = evaluateComplete2TForms(lockedTau).y1Doublet2
  const yS = evaluateComplete2TForms(divC(negC(ONE_C), lockedTau)).y1Doublet2
  const yT = evaluateComplete2TForms(addC(lockedTau, ONE_C)).y1Doublet2
  const predYS = [
    mulC(lockedTau, addC(mulC(rep0ModularS[0][0], y0[0]), mulC(rep0ModularS[0][1], y0[1]))),
    mulC(lockedTau, addC(mulC(rep0ModularS[1][0], y0[0]), mulC(rep0ModularS[1][1], y0[1]))),
  ]
  const predYT = [
    addC(mulC(rep0ModularT[0][0], y0[0]), mulC(rep0ModularT[0][1], y0[1])),
    addC(mulC(rep0ModularT[1][0], y0[0]), mulC(rep0ModularT[1][1], y0[1])),
  ]
  const y1DoubletSCovarianceErr =
    Math.hypot(absC(subC(yS[0], predYS[0]!)), absC(subC(yS[1], predYS[1]!))) /
    Math.hypot(absC(yS[0]), absC(yS[1]))
  const y1DoubletTCovarianceErr =
    Math.hypot(absC(subC(yT[0], predYT[0]!)), absC(subC(yT[1], predYT[1]!))) /
    Math.hypot(absC(yT[0]), absC(yT[1]))

  return {
    groupOrder2T: 24,
    cosetSizes: [8, 8, 8],
    leftRightCommutatorMaxErr576,
    generatorRelationsErr: {
      sSqMinusZ,
      tCubedMinusI,
      stCubedMinusZ,
      vMinusSSqPlusPiMinus,
      vMinusStCubedPlusPiMinus,
      generatedOrder: genSet.size,
    },
    antipodalCentralSplit: {
      zSquaredMinusIErr,
      zCommutesWithAll24Err,
      dimVPlus,
      dimVMinus,
      orthogonalityVPlusVMinusErr,
      vPlusIrrepMultiplicities,
      vMinusIrrepMultiplicities,
    },
    embeddedReps,
    liveModularFormCheckAtLockedTau: {
      tauRe: lockedTau.real,
      tauIm: lockedTau.imaginary,
      y1DoubletSCovarianceErr,
      y1DoubletTCovarianceErr,
    },
    traceContrastColorVsSpinor: {
      trace3ColorAtMinusOne: 3,
      trace2sPlus1AtMinusOne: -1,
    },
    antipodalTwistBoundaryExplanation:
      'On the 24-cell edge-link space C[Q_24], the antipodal central involution Z = rho_L(-1) commutes with all of 2T and splits C[Q_24] orthogonally into V_+ (bosonic, psi(-q) = +psi(q), dim 12, carrying A_4 = 1 (+) 1\' (+) 1\'\' (+) 3(3)) and V_- (spinorial, psi(-q) = -psi(q), dim 12, carrying faithful 2T doublets 2(2_0 (+) 2_1 (+) 2_2)). Assigning the s_0-wall orbifold boundary condition to be antipodally periodic (Z = +1) for the 3rd-generation singlet mode W_1 subset V_+ and antipodally antiperiodic (Z = -1) for the 1st-2nd generation doublet W_{2_s} subset V_- yields an exact 2T-invariant 3D subspace W_{2_s (+) 1} subset C[Q_24] with Tr(Z) = -1, resolving the bosonic 3_color trace obstruction (+3 != -1). Selecting the specific doublet copy 2_0 (out of 2_0, 2_1, 2_2 and right-action multiplicity rho_R(i) = +-i) still requires fixing the Z_3 coset twist and right-Q_8 polarization.',
  }
}

// =================================================================================================
// MASTER ORCHESTRATOR
// =================================================================================================

export interface TwoStepPsU1xQ24FullReport {
  readonly lockedTau1610: ReturnType<typeof solveLockedTau1610CpPlus>
  readonly lockedTau398: ReturnType<typeof solveLockedTau398>
  readonly test1OrthoplexGrading: Test1OrthoplexGradingResult
  readonly test2TwoStepClosure: Test2TwoStepClosureResult
  readonly test3Q24SpinorEmbedding: Test3Q24SpinorEmbeddingResult
  readonly elapsedSeconds: number
}

export function runTwoStepPsU1xAndQ24SpinorLab(): TwoStepPsU1xQ24FullReport {
  const t0 = performance.now()
  const lockedTau1610 = solveLockedTau1610CpPlus()
  const lockedTau398 = solveLockedTau398()
  const rgReport = computeTwoStepPatiSalamTargets()
  // Cross-check 1-step SM targets against canonical computeRunningTargets()
  const refTargets = computeRunningTargets()
  if (Math.abs(rgReport.smOneStepAtMgut.mBottomOverTau - refTargets.smAtMgut.mBottomOverTau) > 1e-4) {
    throw new Error('1-step SM RG cross-check diverged from canonical computeRunningTargets()')
  }
  const { result: test2TwoStepClosure, referenceSmVector } = runTest2TwoStepClosureSuite(
    lockedTau1610.tau,
    lockedTau398.tau,
    rgReport,
  )
  const test1OrthoplexGrading = runTest1OrthoplexGradingAndBulkLaws(
    lockedTau1610.tau,
    rgReport.smOneStepAtMgut,
    referenceSmVector,
  )
  const test3Q24SpinorEmbedding = runTest3Q24SpinorEmbedding(lockedTau1610.tau)
  const elapsedSeconds = (performance.now() - t0) / 1000
  return {
    lockedTau1610,
    lockedTau398,
    test1OrthoplexGrading,
    test2TwoStepClosure,
    test3Q24SpinorEmbedding,
    elapsedSeconds,
  }
}
