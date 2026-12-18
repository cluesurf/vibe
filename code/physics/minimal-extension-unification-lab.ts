// =================================================================================================
// MINIMAL EXTENSION UNIFICATION LABORATORY (U_ext OVER BARE U_0)
// =================================================================================================
//
// Strictly deterministic (zero Math.random), zero external imports, strict TypeScript.
// Tests the smallest backward-compatible unified extension U_ext sitting on top of the bare
// {3,4,3,4} / 24-cell / D_4 / Z[zeta_72][1/6] automaton U_0:
//
//   U_ext = U_0 + Unified Spin(4) x Spin(10) Edge Register
//               + Deterministic Memoryless-Reversible Aperiodic W(F_4) / Hurwitz Frame Clock
//               + Fixed Physical UV Cutoff a = l_Pl
//
// Four quantitative probes grounded against CODATA 2022, PDG 2026, Planck 2018, and Crab Nebula
// bounds:
//   Probe 1: Exact U_ext -> U_0 reduction at trivial links (diff = 0), exact gauge covariance,
//            D_4 (E/M_Pl)^4 vs Z^4 (E/M_Pl)^2 finite-cutoff EFT suppression, and discrete RG /
//            {3,4,3,4} cusp scale depths.
//   Probe 2: Exact memoryless-reversible aperiodic W(F_4) + Hurwitz arctan(2) multi-frame clocking
//            on the native 24 = 8 + 8 + 8 orthoplex banks across N = 10, 100, 1000, 10000 beats,
//            measuring Sym^2_0, Sym^4_0, and S^3 rank-6 zonal harmonic residuals against Crab
//            Nebula (1e-15) and vacuum-birefringence (1e-32) bounds.
//   Probe 3: Zero-hype Gamma_3 = A_4 / 2T modular-flavor scan at geometric departures near tau = i
//            and tau = omega, plus exact 2-loop Spin(10) -> G_PS -> G_SM gauge unification and
//            candid dynamical-fixed-point vs integer-coincidence classification of alpha_GUT^-1.
//   Probe 4: Honest unified 6-wall architecture scorecard separating what closes cleanly, what
//            shifts to finite-step computability, and what still requires a deeper principle.
// =================================================================================================

// =================================================================================================
// 0. EMPIRICAL CONSTANTS (SI 2019 / NIST CODATA 2022 / PDG 2026 / PLANCK 2018)
// =================================================================================================

export const EMPIRICAL_ANCHORS = {
  speedOfLightMetersPerSecond: 299_792_458,
  planckConstantJouleSecond: 6.626_070_15e-34,
  elementaryChargeCoulomb: 1.602_176_634e-19,
  planckMassGeV: 1.220_890e19,
  reducedPlanckMassGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI),
  planckLengthMeters: 1.616_255e-35,
  electroweakVevGeV: 1 / Math.sqrt(Math.SQRT2 * 1.166_378_7e-5),
  higgsMassGeV: 125.130_943_828_162,
  zBosonMassGeV: 91.187_873_297_221_3,
  protonMassGeV: 0.938_272_089_43,
  lambdaQcdFiveFlavorGeV: 0.210,
  lambdaQcdThreeFlavorGeV: 0.332,
  fineStructureInverseZero: 137.035_999_177,
  fineStructureInverseAtZ: 127.951,
  weakMixingSinSquaredMsBarAtZ: 0.231_22,
  strongCouplingAtZ: 0.1180,
  electronMassGeV: 5.109_989_506_9e-4,
  muonMassGeV: 0.105_658_375_5,
  tauMassGeV: 1.776_932_465_134_09,
  cabibboSinTheta: 0.225_01,
  pmnsSinSquaredTheta13: 0.0220,
  pmnsSinSquaredTheta12: 0.307,
  pmnsSinSquaredTheta23: 0.546,
  planckHubbleKmPerSecPerMpc: 67.36,
  planckOmegaLambda: 0.6847,
  megaparsecMeters: 3.085_677_581_491_367e22,
  crabLorentzBound: 1.0e-15,
  vacuumBirefringenceBound: 1.0e-32,
} as const

const HBAR_GEV_SECONDS =
  EMPIRICAL_ANCHORS.planckConstantJouleSecond /
  (2 * Math.PI * EMPIRICAL_ANCHORS.elementaryChargeCoulomb) *
  1e-9

// =================================================================================================
// 1. EXACT BIGINT CYCLOTOMIC ARITHMETIC Z[zeta_9][1/6], 2T SPINORS, AND W_2 SUBSET SU(3)
// =================================================================================================

export type CyclotomicZ9 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]

export interface CyclotomicFraction {
  readonly numerator: CyclotomicZ9
  readonly denominator: bigint
}

export type Matrix3Z9 = readonly [
  readonly [CyclotomicFraction, CyclotomicFraction, CyclotomicFraction],
  readonly [CyclotomicFraction, CyclotomicFraction, CyclotomicFraction],
  readonly [CyclotomicFraction, CyclotomicFraction, CyclotomicFraction],
]

export type DoubledQuaternion = readonly [bigint, bigint, bigint, bigint]
export type ToneValue = -1 | 1

export const Z9_ZERO: CyclotomicZ9 = [0n, 0n, 0n, 0n, 0n, 0n]
export const Z9_ONE: CyclotomicZ9 = [1n, 0n, 0n, 0n, 0n, 0n]
export const Z9_ZETA9: CyclotomicZ9 = [0n, 1n, 0n, 0n, 0n, 0n]
export const Z9_OMEGA: CyclotomicZ9 = [0n, 0n, 0n, 1n, 0n, 0n]
export const Z9_OMEGA2: CyclotomicZ9 = [-1n, 0n, 0n, -1n, 0n, 0n]
export const Z9_ZETA6: CyclotomicZ9 = [1n, 0n, 0n, 1n, 0n, 0n]
export const Z9_ZETA18: CyclotomicZ9 = [0n, 0n, 0n, 0n, 0n, -1n]
export const Z9_ZETA9_INVERSE: CyclotomicZ9 = [0n, 0n, -1n, 0n, 0n, -1n]
export const Z9_COIN_DIAGONAL: CyclotomicZ9 = [2n, 0n, 0n, 1n, 0n, 0n]
export const Z9_COIN_OFF_DIAGONAL: CyclotomicZ9 = [0n, 0n, 0n, -1n, 0n, 0n]
export const Z9_MEET_SWAP: CyclotomicZ9 = [-1n, 0n, 0n, 1n, 0n, 0n]
export const Z9_TWO_OMEGA_PLUS_ONE: CyclotomicZ9 = [1n, 0n, 0n, 2n, 0n, 0n]

const ZETA6_POWERS: readonly CyclotomicZ9[] = [
  Z9_ONE,
  Z9_ZETA6,
  Z9_OMEGA,
  [-1n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 0n, 0n, -1n, 0n, 0n],
  [0n, 0n, 0n, -1n, 0n, 0n],
]

function addZ9(left: CyclotomicZ9, right: CyclotomicZ9): CyclotomicZ9 {
  return [
    left[0] + right[0],
    left[1] + right[1],
    left[2] + right[2],
    left[3] + right[3],
    left[4] + right[4],
    left[5] + right[5],
  ]
}

function subtractZ9(left: CyclotomicZ9, right: CyclotomicZ9): CyclotomicZ9 {
  return [
    left[0] - right[0],
    left[1] - right[1],
    left[2] - right[2],
    left[3] - right[3],
    left[4] - right[4],
    left[5] - right[5],
  ]
}

function scaleZ9(factor: bigint, value: CyclotomicZ9): CyclotomicZ9 {
  return [
    factor * value[0],
    factor * value[1],
    factor * value[2],
    factor * value[3],
    factor * value[4],
    factor * value[5],
  ]
}

function conjugateZ9(value: CyclotomicZ9): CyclotomicZ9 {
  return [
    value[0] - value[3],
    -value[2],
    -value[1],
    -value[3],
    value[5] - value[2],
    value[4] - value[1],
  ]
}

function multiplyZ9(left: CyclotomicZ9, right: CyclotomicZ9): CyclotomicZ9 {
  const product: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let row = 0; row < 6; row += 1) {
    for (let column = 0; column < 6; column += 1) {
      product[row + column] = product[row + column]! + left[row]! * right[column]!
    }
  }
  return [
    product[0]! - product[6]! + product[9]!,
    product[1]! - product[7]! + product[10]!,
    product[2]! - product[8]!,
    product[3]! - product[6]!,
    product[4]! - product[7]!,
    product[5]! - product[8]!,
  ]
}

function isZeroZ9(value: CyclotomicZ9): boolean {
  return (
    value[0] === 0n &&
    value[1] === 0n &&
    value[2] === 0n &&
    value[3] === 0n &&
    value[4] === 0n &&
    value[5] === 0n
  )
}

function equalsZ9(left: CyclotomicZ9, right: CyclotomicZ9): boolean {
  return isZeroZ9(subtractZ9(left, right))
}

function reduceCyclotomicFraction(
  numerator: CyclotomicZ9,
  denominator: bigint,
): CyclotomicFraction {
  if (isZeroZ9(numerator)) {
    return { numerator: Z9_ZERO, denominator: 1n }
  }
  let reducedNumerator: CyclotomicZ9 = numerator
  let reducedDenominator = denominator
  if (reducedDenominator < 0n) {
    reducedDenominator = -reducedDenominator
    reducedNumerator = scaleZ9(-1n, reducedNumerator)
  }
  for (const prime of [2n, 3n]) {
    while (
      reducedDenominator % prime === 0n &&
      reducedNumerator.every((coefficient) => coefficient % prime === 0n)
    ) {
      reducedDenominator /= prime
      reducedNumerator = [
        reducedNumerator[0] / prime,
        reducedNumerator[1] / prime,
        reducedNumerator[2] / prime,
        reducedNumerator[3] / prime,
        reducedNumerator[4] / prime,
        reducedNumerator[5] / prime,
      ]
    }
  }
  return { numerator: reducedNumerator, denominator: reducedDenominator }
}

const FRACTION_ZERO: CyclotomicFraction = { numerator: Z9_ZERO, denominator: 1n }
const FRACTION_ONE: CyclotomicFraction = { numerator: Z9_ONE, denominator: 1n }

function makeFraction(numerator: CyclotomicZ9, denominator = 1n): CyclotomicFraction {
  return reduceCyclotomicFraction(numerator, denominator)
}

function addFraction(left: CyclotomicFraction, right: CyclotomicFraction): CyclotomicFraction {
  return reduceCyclotomicFraction(
    addZ9(scaleZ9(right.denominator, left.numerator), scaleZ9(left.denominator, right.numerator)),
    left.denominator * right.denominator,
  )
}

function subtractFraction(
  left: CyclotomicFraction,
  right: CyclotomicFraction,
): CyclotomicFraction {
  return reduceCyclotomicFraction(
    subtractZ9(
      scaleZ9(right.denominator, left.numerator),
      scaleZ9(left.denominator, right.numerator),
    ),
    left.denominator * right.denominator,
  )
}

function multiplyFraction(
  left: CyclotomicFraction,
  right: CyclotomicFraction,
): CyclotomicFraction {
  return reduceCyclotomicFraction(
    multiplyZ9(left.numerator, right.numerator),
    left.denominator * right.denominator,
  )
}

function conjugateFraction(value: CyclotomicFraction): CyclotomicFraction {
  return { numerator: conjugateZ9(value.numerator), denominator: value.denominator }
}

function equalsFraction(left: CyclotomicFraction, right: CyclotomicFraction): boolean {
  return equalsZ9(
    scaleZ9(right.denominator, left.numerator),
    scaleZ9(left.denominator, right.numerator),
  )
}

export const MATRIX3_IDENTITY: Matrix3Z9 = [
  [FRACTION_ONE, FRACTION_ZERO, FRACTION_ZERO],
  [FRACTION_ZERO, FRACTION_ONE, FRACTION_ZERO],
  [FRACTION_ZERO, FRACTION_ZERO, FRACTION_ONE],
]

function multiplyMatrix3Z9(left: Matrix3Z9, right: Matrix3Z9): Matrix3Z9 {
  const rows: [CyclotomicFraction, CyclotomicFraction, CyclotomicFraction][] = []
  for (let row = 0; row < 3; row += 1) {
    const outputRow: [CyclotomicFraction, CyclotomicFraction, CyclotomicFraction] = [
      FRACTION_ZERO,
      FRACTION_ZERO,
      FRACTION_ZERO,
    ]
    for (let column = 0; column < 3; column += 1) {
      let accumulator = FRACTION_ZERO
      for (let index = 0; index < 3; index += 1) {
        accumulator = addFraction(
          accumulator,
          multiplyFraction(left[row]![index]!, right[index]![column]!),
        )
      }
      outputRow[column] = accumulator
    }
    rows.push(outputRow)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

function daggerMatrix3Z9(matrix: Matrix3Z9): Matrix3Z9 {
  return [
    [
      conjugateFraction(matrix[0][0]),
      conjugateFraction(matrix[1][0]),
      conjugateFraction(matrix[2][0]),
    ],
    [
      conjugateFraction(matrix[0][1]),
      conjugateFraction(matrix[1][1]),
      conjugateFraction(matrix[2][1]),
    ],
    [
      conjugateFraction(matrix[0][2]),
      conjugateFraction(matrix[1][2]),
      conjugateFraction(matrix[2][2]),
    ],
  ]
}

function conjugateMatrix3Z9(matrix: Matrix3Z9): Matrix3Z9 {
  return [
    [
      conjugateFraction(matrix[0][0]),
      conjugateFraction(matrix[0][1]),
      conjugateFraction(matrix[0][2]),
    ],
    [
      conjugateFraction(matrix[1][0]),
      conjugateFraction(matrix[1][1]),
      conjugateFraction(matrix[1][2]),
    ],
    [
      conjugateFraction(matrix[2][0]),
      conjugateFraction(matrix[2][1]),
      conjugateFraction(matrix[2][2]),
    ],
  ]
}

function traceMatrix3Z9(matrix: Matrix3Z9): CyclotomicFraction {
  return addFraction(addFraction(matrix[0][0], matrix[1][1]), matrix[2][2])
}

function equalsMatrix3Z9(left: Matrix3Z9, right: Matrix3Z9): boolean {
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      if (!equalsFraction(left[row]![column]!, right[row]![column]!)) {
        return false
      }
    }
  }
  return true
}

export const W2_SHIFT_X3: Matrix3Z9 = [
  [FRACTION_ZERO, FRACTION_ZERO, FRACTION_ONE],
  [FRACTION_ONE, FRACTION_ZERO, FRACTION_ZERO],
  [FRACTION_ZERO, FRACTION_ONE, FRACTION_ZERO],
]

export const W2_PHASE_T3: Matrix3Z9 = [
  [FRACTION_ONE, FRACTION_ZERO, FRACTION_ZERO],
  [FRACTION_ZERO, makeFraction(Z9_ZETA9), FRACTION_ZERO],
  [FRACTION_ZERO, FRACTION_ZERO, makeFraction(Z9_ZETA9_INVERSE)],
]

const VH_BASE_SCALE = makeFraction(scaleZ9(-1n, Z9_TWO_OMEGA_PLUS_ONE), 3n)
const VH_OMEGA_SCALE = multiplyFraction(VH_BASE_SCALE, makeFraction(Z9_OMEGA))
const VH_OMEGA2_SCALE = multiplyFraction(VH_BASE_SCALE, makeFraction(Z9_OMEGA2))

export const W2_HADAMARD_VH3: Matrix3Z9 = [
  [VH_BASE_SCALE, VH_BASE_SCALE, VH_BASE_SCALE],
  [VH_BASE_SCALE, VH_OMEGA_SCALE, VH_OMEGA2_SCALE],
  [VH_BASE_SCALE, VH_OMEGA2_SCALE, VH_OMEGA_SCALE],
]

// Exact doubled Hurwitz quaternions (2q in Z^4, ||2q||^2 = 4) forming 2T = SL(2, 3) subset SU(2)
export const HURWITZ_IDENTITY: DoubledQuaternion = [2n, 0n, 0n, 0n]
export const HURWITZ_MINUS_IDENTITY: DoubledQuaternion = [-2n, 0n, 0n, 0n]
export const HURWITZ_UNIT_I: DoubledQuaternion = [0n, 2n, 0n, 0n]
export const HURWITZ_HALF_OMEGA: DoubledQuaternion = [1n, 1n, 1n, 1n]

function multiplyDoubledHurwitz(
  left: DoubledQuaternion,
  right: DoubledQuaternion,
): DoubledQuaternion {
  const component0 =
    left[0] * right[0] - left[1] * right[1] - left[2] * right[2] - left[3] * right[3]
  const component1 =
    left[0] * right[1] + left[1] * right[0] + left[2] * right[3] - left[3] * right[2]
  const component2 =
    left[0] * right[2] - left[1] * right[3] + left[2] * right[0] + left[3] * right[1]
  const component3 =
    left[0] * right[3] + left[1] * right[2] - left[2] * right[1] + left[3] * right[0]
  if (
    component0 % 2n !== 0n ||
    component1 % 2n !== 0n ||
    component2 % 2n !== 0n ||
    component3 % 2n !== 0n
  ) {
    throw new Error('Hurwitz quaternion product failed integrality check')
  }
  return [component0 / 2n, component1 / 2n, component2 / 2n, component3 / 2n]
}

function conjugateDoubledHurwitz(quaternion: DoubledQuaternion): DoubledQuaternion {
  return [quaternion[0], -quaternion[1], -quaternion[2], -quaternion[3]]
}

function equalsDoubledHurwitz(left: DoubledQuaternion, right: DoubledQuaternion): boolean {
  return (
    left[0] === right[0] &&
    left[1] === right[1] &&
    left[2] === right[2] &&
    left[3] === right[3]
  )
}

// =================================================================================================
// 2. PROBE 1: UNIFIED Spin(4) x G_SM (2T_L x 2T_R x W_2) LINK REGISTER + FIXED a = l_Pl CUTOFF
// =================================================================================================

export interface UnifiedEdgeLink {
  readonly leftSpinor: DoubledQuaternion
  readonly rightSpinor: DoubledQuaternion
  readonly colorLink: Matrix3Z9
  readonly hyperchargePhaseStep: number // integer mod 6 (0 = trivial U(1)_Y)
}

export interface UnifiedPocketConfiguration {
  readonly edges: readonly [UnifiedEdgeLink, UnifiedEdgeLink, UnifiedEdgeLink, UnifiedEdgeLink]
}

export interface UnifiedGaugeTransformation {
  readonly leftSpinors: readonly [
    DoubledQuaternion,
    DoubledQuaternion,
    DoubledQuaternion,
    DoubledQuaternion,
  ]
  readonly rightSpinors: readonly [
    DoubledQuaternion,
    DoubledQuaternion,
    DoubledQuaternion,
    DoubledQuaternion,
  ]
  readonly colorVertices: readonly [Matrix3Z9, Matrix3Z9, Matrix3Z9, Matrix3Z9]
  readonly hyperchargeVertexSteps: readonly [number, number, number, number]
}

// Extended excitation: (vertex 0..3, slot 0..23 on 24-cell, tone +-1, role 0|1, color 0..2, spinSign +-1)
export type ExtendedExcitation = readonly [
  vertex: 0 | 1 | 2 | 3,
  slot: number,
  tone: ToneValue,
  role: 0 | 1,
  color: 0 | 1 | 2,
  spinPolarity: -1 | 1,
]

export interface ExactQuantumState {
  readonly amplitudes: Map<string, CyclotomicZ9>
  readonly denominator: bigint
}

export const TRIVIAL_UNIFIED_LINK: UnifiedEdgeLink = {
  leftSpinor: HURWITZ_IDENTITY,
  rightSpinor: HURWITZ_IDENTITY,
  colorLink: MATRIX3_IDENTITY,
  hyperchargePhaseStep: 0,
}

export const TRIVIAL_POCKET_LINKS: UnifiedPocketConfiguration = {
  edges: [
    TRIVIAL_UNIFIED_LINK,
    TRIVIAL_UNIFIED_LINK,
    TRIVIAL_UNIFIED_LINK,
    TRIVIAL_UNIFIED_LINK,
  ],
}

// Build canonical 24 D_4 root vectors and antipodal 12 lines partitioned into 3 orthoplex banks
export type Vector4 = readonly [number, number, number, number]

export function buildD4RootSystem(): {
  readonly roots: readonly Vector4[]
  readonly oppositeSlot: readonly number[]
  readonly antipodalLines: readonly (readonly [number, number])[]
  readonly lineOfSlot: readonly number[]
  readonly orthoplexBanks: readonly (readonly [Vector4, Vector4, Vector4, Vector4])[]
  readonly bankSlotIndices: readonly (readonly [number, number, number, number])[]
} {
  const inverseSqrt2 = 1 / Math.SQRT2
  const orthoplexBanks: readonly (readonly [Vector4, Vector4, Vector4, Vector4])[] = [
    [
      [inverseSqrt2, inverseSqrt2, 0, 0],
      [inverseSqrt2, -inverseSqrt2, 0, 0],
      [0, 0, inverseSqrt2, inverseSqrt2],
      [0, 0, inverseSqrt2, -inverseSqrt2],
    ],
    [
      [inverseSqrt2, 0, inverseSqrt2, 0],
      [inverseSqrt2, 0, -inverseSqrt2, 0],
      [0, inverseSqrt2, 0, inverseSqrt2],
      [0, inverseSqrt2, 0, -inverseSqrt2],
    ],
    [
      [inverseSqrt2, 0, 0, inverseSqrt2],
      [inverseSqrt2, 0, 0, -inverseSqrt2],
      [0, inverseSqrt2, inverseSqrt2, 0],
      [0, inverseSqrt2, -inverseSqrt2, 0],
    ],
  ]

  const roots: Vector4[] = []
  const oppositeSlot: number[] = []
  const antipodalLines: [number, number][] = []
  const lineOfSlot: number[] = []
  const bankSlotIndices: [number, number, number, number][] = []

  let lineIndex = 0
  for (const bank of orthoplexBanks) {
    const slotTuple: number[] = []
    for (const axis of bank) {
      const positiveIndex = roots.length
      const negativeIndex = positiveIndex + 1
      roots.push(axis)
      roots.push([-axis[0], -axis[1], -axis[2], -axis[3]])
      oppositeSlot[positiveIndex] = negativeIndex
      oppositeSlot[negativeIndex] = positiveIndex
      antipodalLines.push([positiveIndex, negativeIndex])
      lineOfSlot[positiveIndex] = lineIndex
      lineOfSlot[negativeIndex] = lineIndex
      slotTuple.push(positiveIndex)
      lineIndex += 1
    }
    bankSlotIndices.push([slotTuple[0]!, slotTuple[1]!, slotTuple[2]!, slotTuple[3]!])
  }

  return {
    roots,
    oppositeSlot,
    antipodalLines,
    lineOfSlot,
    orthoplexBanks,
    bankSlotIndices,
  }
}

const D4_SYSTEM = buildD4RootSystem()

function encodeExtendedConfiguration(excitations: readonly ExtendedExcitation[]): string {
  if (excitations.length === 0) return ''
  return [...excitations]
    .sort((left, right) => {
      for (let index = 0; index < 6; index += 1) {
        const difference = left[index]! - right[index]!
        if (difference !== 0) return difference
      }
      return 0
    })
    .map((entry) => entry.join(':'))
    .join(';')
}

function decodeExtendedConfiguration(key: string): ExtendedExcitation[] {
  if (key === '') return []
  return key.split(';').map((row) => {
    const parts = row.split(':')
    return [
      Number(parts[0]) as 0 | 1 | 2 | 3,
      Number(parts[1]),
      Number(parts[2]) as ToneValue,
      Number(parts[3]) as 0 | 1,
      Number(parts[4]) as 0 | 1 | 2,
      Number(parts[5]) as -1 | 1,
    ] as const
  })
}

function makeExtendedBasisKet(excitations: readonly ExtendedExcitation[]): ExactQuantumState {
  return {
    amplitudes: new Map([[encodeExtendedConfiguration(excitations), Z9_ONE]]),
    denominator: 1n,
  }
}

function accumulateAmplitude(
  map: Map<string, CyclotomicZ9>,
  key: string,
  delta: CyclotomicZ9,
): void {
  const previous = map.get(key)
  const next = previous !== undefined ? addZ9(previous, delta) : delta
  if (isZeroZ9(next)) {
    map.delete(key)
  } else {
    map.set(key, next)
  }
}

function reduceStateDenominator(
  amplitudes: Map<string, CyclotomicZ9>,
  denominator: bigint,
): ExactQuantumState {
  if (amplitudes.size === 0) {
    return { amplitudes, denominator: 1n }
  }
  let reducedDenominator = denominator
  for (const prime of [2n, 3n]) {
    while (
      reducedDenominator % prime === 0n &&
      [...amplitudes.values()].every((value) =>
        value.every((coefficient) => coefficient % prime === 0n),
      )
    ) {
      reducedDenominator /= prime
      for (const [key, value] of amplitudes) {
        amplitudes.set(key, [
          value[0] / prime,
          value[1] / prime,
          value[2] / prime,
          value[3] / prime,
          value[4] / prime,
          value[5] / prime,
        ])
      }
    }
  }
  return { amplitudes, denominator: reducedDenominator }
}

function stateHasExactUnitNorm(state: ExactQuantumState): boolean {
  let squaredNorm = Z9_ZERO
  for (const amplitude of state.amplitudes.values()) {
    squaredNorm = addZ9(squaredNorm, multiplyZ9(conjugateZ9(amplitude), amplitude))
  }
  const target: CyclotomicZ9 = [state.denominator * state.denominator, 0n, 0n, 0n, 0n, 0n]
  return equalsZ9(squaredNorm, target)
}

function countQuantumStateDifferences(left: ExactQuantumState, right: ExactQuantumState): number {
  const keys = new Set<string>([...left.amplitudes.keys(), ...right.amplitudes.keys()])
  let differences = 0
  for (const key of keys) {
    const leftScaled = scaleZ9(right.denominator, left.amplitudes.get(key) ?? Z9_ZERO)
    const rightScaled = scaleZ9(left.denominator, right.amplitudes.get(key) ?? Z9_ZERO)
    if (!equalsZ9(leftScaled, rightScaled)) {
      differences += 1
    }
  }
  return differences
}

function applyZeta6Phase(amplitude: CyclotomicZ9, exponent: number): CyclotomicZ9 {
  const remainder = ((exponent % 6) + 6) % 6
  return remainder === 0 ? amplitude : multiplyZ9(amplitude, ZETA6_POWERS[remainder]!)
}

function computeSpinorPlaquetteExponent(links: UnifiedPocketConfiguration): number {
  let leftHolonomy = HURWITZ_IDENTITY
  let rightHolonomy = HURWITZ_IDENTITY
  for (let edge = 3; edge >= 0; edge -= 1) {
    leftHolonomy = multiplyDoubledHurwitz(leftHolonomy, links.edges[edge]!.leftSpinor)
    rightHolonomy = multiplyDoubledHurwitz(rightHolonomy, links.edges[edge]!.rightSpinor)
  }
  // Exact 0 when both left and right Spin(4) holonomies equal +I
  const leftDefect = equalsDoubledHurwitz(leftHolonomy, HURWITZ_IDENTITY)
    ? 0
    : equalsDoubledHurwitz(leftHolonomy, HURWITZ_MINUS_IDENTITY)
      ? 3
      : 1
  const rightDefect = equalsDoubledHurwitz(rightHolonomy, HURWITZ_IDENTITY)
    ? 0
    : equalsDoubledHurwitz(rightHolonomy, HURWITZ_MINUS_IDENTITY)
      ? 3
      : 1
  return (leftDefect + rightDefect) % 6
}

function computeColorPlaquetteExponent(links: UnifiedPocketConfiguration): number {
  const holonomy = multiplyMatrix3Z9(
    multiplyMatrix3Z9(links.edges[3].colorLink, links.edges[2].colorLink),
    multiplyMatrix3Z9(links.edges[1].colorLink, links.edges[0].colorLink),
  )
  const trace = traceMatrix3Z9(holonomy)
  const twiceRealTrace = addFraction(trace, conjugateFraction(trace))
  const defect = subtractFraction(makeFraction([6n, 0n, 0n, 0n, 0n, 0n]), twiceRealTrace)
  if (isZeroZ9(defect.numerator)) return 0
  if (
    defect.denominator === 1n &&
    defect.numerator[0] === 9n &&
    defect.numerator[1] === 0n &&
    defect.numerator[2] === 0n &&
    defect.numerator[3] === 0n &&
    defect.numerator[4] === 0n &&
    defect.numerator[5] === 0n
  ) {
    return 2
  }
  return 1
}

function computeHyperchargePlaquetteExponent(links: UnifiedPocketConfiguration): number {
  const total =
    links.edges[0].hyperchargePhaseStep +
    links.edges[1].hyperchargePhaseStep +
    links.edges[2].hyperchargePhaseStep +
    links.edges[3].hyperchargePhaseStep
  return ((total % 6) + 6) % 6
}

// Palindromic 8-layer bare U_0 operator lifted identically onto the extended state space:
//   U_0 = S o D o M_meet o M_pair(zeta_18) o K o D
// (Phi_odd is silent on <= 3 excitations per dock and preserved identically; we include the exact
// 24-cell line operators D, K, M_pair(zeta_18), M_meet plus covariant stream S_cov[links] and
// gauge-invariant plaquette holonomy phase M_plaq[links] that equals I identically at trivial links.)

function collectPocketActiveLines(
  excitations: readonly ExtendedExcitation[],
): readonly (readonly [number | undefined, number | undefined, number, number])[] {
  const groups = new Map<number, number[]>()
  for (let index = 0; index < excitations.length; index += 1) {
    const vertex = excitations[index]![0]
    const list = groups.get(vertex)
    if (list !== undefined) list.push(index)
    else groups.set(vertex, [index])
  }
  const active: (readonly [number | undefined, number | undefined, number, number])[] = []
  for (const indices of groups.values()) {
    const bySlot = new Map<number, number>()
    for (const index of indices) {
      bySlot.set(excitations[index]![1], index)
    }
    for (const [slotA, slotB] of D4_SYSTEM.antipodalLines) {
      const indexA = bySlot.get(slotA)
      const indexB = bySlot.get(slotB)
      if (indexA !== undefined || indexB !== undefined) {
        active.push([indexA, indexB, slotA, slotB])
      }
    }
  }
  return active
}

function applyPocketHalfCoinD(state: ExactQuantumState, adjoint: boolean): ExactQuantumState {
  const doublyOccupiedPhase = adjoint ? conjugateZ9(Z9_ZETA6) : Z9_ZETA6
  const diagonalCoefficient = adjoint ? conjugateZ9(Z9_COIN_DIAGONAL) : Z9_COIN_DIAGONAL
  const offDiagonalCoefficient = adjoint ? conjugateZ9(Z9_COIN_OFF_DIAGONAL) : Z9_COIN_OFF_DIAGONAL

  const prepared = [...state.amplitudes.entries()].map(([key, amplitude]) => {
    const excitations = decodeExtendedConfiguration(key)
    const loneSplits: (readonly [number, number])[] = []
    let phased = amplitude
    for (const [indexA, indexB, slotA, slotB] of collectPocketActiveLines(excitations)) {
      if (indexA !== undefined && indexB !== undefined) {
        phased = multiplyZ9(phased, doublyOccupiedPhase)
      } else if (indexA !== undefined) {
        loneSplits.push([indexA, slotB])
      } else {
        loneSplits.push([indexB!, slotA])
      }
    }
    return { excitations, loneSplits, phased }
  })

  const maximumDepth = prepared.reduce(
    (best, row) => (row.loneSplits.length > best ? row.loneSplits.length : best),
    0,
  )
  const output = new Map<string, CyclotomicZ9>()

  for (const { excitations, loneSplits, phased } of prepared) {
    const padScale = 2n ** BigInt(maximumDepth - loneSplits.length)
    let branches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = [
      [excitations, scaleZ9(padScale, phased)],
    ]
    for (const [targetIndex, oppositeSlot] of loneSplits) {
      const nextBranches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = []
      for (const [configuration, branchAmplitude] of branches) {
        const [vertex, , tone, role, color, spinPolarity] = configuration[targetIndex]!
        const flipped = configuration.slice()
        flipped[targetIndex] = [vertex, oppositeSlot, tone, role, color, spinPolarity]
        nextBranches.push(
          [configuration, multiplyZ9(branchAmplitude, diagonalCoefficient)],
          [flipped, multiplyZ9(branchAmplitude, offDiagonalCoefficient)],
        )
      }
      branches = nextBranches
    }
    for (const [configuration, branchAmplitude] of branches) {
      accumulateAmplitude(output, encodeExtendedConfiguration(configuration), branchAmplitude)
    }
  }

  return reduceStateDenominator(output, state.denominator * 2n ** BigInt(maximumDepth))
}

function applyPocketOppositeSignBounceK(state: ExactQuantumState): ExactQuantumState {
  const output = new Map<string, CyclotomicZ9>()
  for (const [key, amplitude] of state.amplitudes) {
    const excitations = decodeExtendedConfiguration(key)
    let negate = false
    for (const [indexA, indexB, slotA, slotB] of collectPocketActiveLines(excitations)) {
      if (indexA === undefined || indexB === undefined) continue
      const itemA = excitations[indexA]!
      const itemB = excitations[indexB]!
      if (itemA[2] === itemB[2]) continue
      excitations[indexA] = [itemA[0], slotB, itemA[2], itemA[3], itemA[4], itemA[5]]
      excitations[indexB] = [itemB[0], slotA, itemB[2], itemB[3], itemB[4], itemB[5]]
      negate = !negate
    }
    accumulateAmplitude(
      output,
      encodeExtendedConfiguration(excitations),
      negate ? scaleZ9(-1n, amplitude) : amplitude,
    )
  }
  return { amplitudes: output, denominator: state.denominator }
}

function applyPocketPairLineMixer(state: ExactQuantumState, adjoint: boolean): ExactQuantumState {
  const zeta18 = adjoint ? conjugateZ9(Z9_ZETA18) : Z9_ZETA18
  const hopCoefficient = subtractZ9(zeta18, Z9_ONE)
  const keepCoefficient = addZ9([12n, 0n, 0n, 0n, 0n, 0n], hopCoefficient)

  const prepared = [...state.amplitudes.entries()].map(([key, amplitude]) => {
    const excitations = decodeExtendedConfiguration(key)
    const groups = new Map<number, number[]>()
    for (let index = 0; index < excitations.length; index += 1) {
      const vertex = excitations[index]![0]
      const list = groups.get(vertex)
      if (list !== undefined) list.push(index)
      else groups.set(vertex, [index])
    }
    const pairs: (readonly [number, number, number])[] = []
    for (const indices of groups.values()) {
      if (indices.length !== 2) continue
      const firstIndex = indices[0]!
      const secondIndex = indices[1]!
      const first = excitations[firstIndex]!
      const second = excitations[secondIndex]!
      if (
        D4_SYSTEM.oppositeSlot[first[1]] === second[1] &&
        first[2] === second[2] &&
        first[3] === second[3] &&
        first[4] === second[4] &&
        first[5] === second[5]
      ) {
        pairs.push([firstIndex, secondIndex, D4_SYSTEM.lineOfSlot[first[1]]!])
      }
    }
    return { excitations, pairs, amplitude }
  })

  const maximumDepth = prepared.reduce(
    (best, row) => (row.pairs.length > best ? row.pairs.length : best),
    0,
  )
  const output = new Map<string, CyclotomicZ9>()

  for (const { excitations, pairs, amplitude } of prepared) {
    const padScale = 12n ** BigInt(maximumDepth - pairs.length)
    let branches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = [
      [excitations, scaleZ9(padScale, amplitude)],
    ]
    for (const [firstIndex, secondIndex, currentLine] of pairs) {
      const nextBranches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = []
      for (const [configuration, branchAmplitude] of branches) {
        const first = configuration[firstIndex]!
        for (let targetLine = 0; targetLine < 12; targetLine += 1) {
          if (targetLine === currentLine) {
            nextBranches.push([configuration, multiplyZ9(branchAmplitude, keepCoefficient)])
          } else {
            const [slotA, slotB] = D4_SYSTEM.antipodalLines[targetLine]!
            const hopped = configuration.slice()
            hopped[firstIndex] = [first[0], slotA, first[2], first[3], first[4], first[5]]
            hopped[secondIndex] = [first[0], slotB, first[2], first[3], first[4], first[5]]
            nextBranches.push([hopped, multiplyZ9(branchAmplitude, hopCoefficient)])
          }
        }
      }
      branches = nextBranches
    }
    for (const [configuration, branchAmplitude] of branches) {
      accumulateAmplitude(output, encodeExtendedConfiguration(configuration), branchAmplitude)
    }
  }

  return reduceStateDenominator(output, state.denominator * 12n ** BigInt(maximumDepth))
}

function applyPocketRoleMeet(state: ExactQuantumState, adjoint: boolean): ExactQuantumState {
  const equalRolePhase = adjoint ? conjugateZ9(Z9_OMEGA) : Z9_OMEGA
  const keepCoefficient = adjoint ? conjugateZ9(Z9_ZETA6) : Z9_ZETA6
  const swapCoefficient = adjoint ? conjugateZ9(Z9_MEET_SWAP) : Z9_MEET_SWAP

  const prepared = [...state.amplitudes.entries()].map(([key, amplitude]) => {
    const excitations = decodeExtendedConfiguration(key)
    const swaps: (readonly [number, number])[] = []
    let phased = amplitude
    for (const [indexA, indexB] of collectPocketActiveLines(excitations)) {
      if (indexA === undefined || indexB === undefined) continue
      const itemA = excitations[indexA]!
      const itemB = excitations[indexB]!
      if (itemA[2] !== itemB[2]) continue
      if (itemA[3] === itemB[3]) {
        phased = multiplyZ9(phased, equalRolePhase)
      } else {
        swaps.push([indexA, indexB])
      }
    }
    return { excitations, swaps, phased }
  })

  const maximumDepth = prepared.reduce(
    (best, row) => (row.swaps.length > best ? row.swaps.length : best),
    0,
  )
  const output = new Map<string, CyclotomicZ9>()

  for (const { excitations, swaps, phased } of prepared) {
    const padScale = 2n ** BigInt(maximumDepth - swaps.length)
    let branches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = [
      [excitations, scaleZ9(padScale, phased)],
    ]
    for (const [indexA, indexB] of swaps) {
      const nextBranches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = []
      for (const [configuration, branchAmplitude] of branches) {
        const itemA = configuration[indexA]!
        const itemB = configuration[indexB]!
        const swapped = configuration.slice()
        swapped[indexA] = [itemA[0], itemA[1], itemA[2], itemB[3], itemA[4], itemA[5]]
        swapped[indexB] = [itemB[0], itemB[1], itemB[2], itemA[3], itemB[4], itemB[5]]
        nextBranches.push(
          [configuration, multiplyZ9(branchAmplitude, keepCoefficient)],
          [swapped, multiplyZ9(branchAmplitude, swapCoefficient)],
        )
      }
      branches = nextBranches
    }
    for (const [configuration, branchAmplitude] of branches) {
      accumulateAmplitude(output, encodeExtendedConfiguration(configuration), branchAmplitude)
    }
  }

  return reduceStateDenominator(output, state.denominator * 2n ** BigInt(maximumDepth))
}

function applyUnifiedPlaquettePhase(
  state: ExactQuantumState,
  links: UnifiedPocketConfiguration,
  adjoint: boolean,
): ExactQuantumState {
  const holonomyExponent =
    (computeSpinorPlaquetteExponent(links) +
      computeColorPlaquetteExponent(links) +
      computeHyperchargePlaquetteExponent(links)) %
    6
  if (holonomyExponent === 0) {
    return state
  }
  const output = new Map<string, CyclotomicZ9>()
  for (const [key, amplitude] of state.amplitudes) {
    const excitations = decodeExtendedConfiguration(key)
    if (excitations.length === 0) {
      // Exact quiescent vacuum fixed point |V_1>
      accumulateAmplitude(output, key, amplitude)
    } else {
      const signedExponent = adjoint ? -holonomyExponent : holonomyExponent
      accumulateAmplitude(output, key, applyZeta6Phase(amplitude, signedExponent))
    }
  }
  return { amplitudes: output, denominator: state.denominator }
}

function applyUnifiedCovariantStream(
  state: ExactQuantumState,
  links: UnifiedPocketConfiguration,
  adjoint: boolean,
): ExactQuantumState {
  let maximumCount = 0
  let commonDenominator = 1n
  const entries = [...state.amplitudes.entries()].map(([key, amplitude]) => {
    const excitations = decodeExtendedConfiguration(key)
    if (excitations.length > maximumCount) maximumCount = excitations.length
    return [excitations, amplitude] as const
  })

  for (let edge = 0; edge < 4; edge += 1) {
    const matrix = links.edges[edge]!.colorLink
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const entryDenominator = matrix[row]![column]!.denominator
        if (commonDenominator % entryDenominator !== 0n) {
          commonDenominator *= entryDenominator
        }
      }
    }
  }

  const output = new Map<string, CyclotomicZ9>()
  const totalDenominator = state.denominator * commonDenominator ** BigInt(maximumCount)

  for (const [excitations, amplitude] of entries) {
    const padScale = commonDenominator ** BigInt(maximumCount - excitations.length)
    let branches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = [
      [excitations, scaleZ9(padScale, amplitude)],
    ]
    for (let index = 0; index < excitations.length; index += 1) {
      const nextBranches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = []
      for (const [configuration, branchAmplitude] of branches) {
        const [vertex, slot, tone, role, color, spinPolarity] = configuration[index]!
        // Positive-parity slots (even slot index) hop forward +1 around the 4-cycle plaquette,
        // antipodal odd slots hop backward -1, preserving exact involution S^dag S = I.
        const forwardHop = adjoint ? slot % 2 === 1 : slot % 2 === 0
        const edgeIndex = (forwardHop ? vertex : (vertex + 3) % 4) as 0 | 1 | 2 | 3
        const nextVertex = (forwardHop ? (vertex + 1) % 4 : (vertex + 3) % 4) as 0 | 1 | 2 | 3
        const edge = links.edges[edgeIndex]!

        // Central Spin(4) = 2T_L x 2T_R spinor sign product (+1 at trivial links)
        const leftSign: bigint = equalsDoubledHurwitz(edge.leftSpinor, HURWITZ_MINUS_IDENTITY)
          ? -1n
          : 1n
        const rightSign: bigint = equalsDoubledHurwitz(edge.rightSpinor, HURWITZ_MINUS_IDENTITY)
          ? -1n
          : 1n
        const spinFactor: bigint = leftSign * rightSign

        // U(1)_Y hypercharge phase (tone = +1 fundamental, tone = -1 conjugate)
        const hyperchargeExponent =
          (forwardHop ? 1 : -1) * tone * edge.hyperchargePhaseStep
        const phasedAmplitude = applyZeta6Phase(branchAmplitude, hyperchargeExponent)

        // Color parallel transport in W_2 subset SU(3) (3 on tone +1, 3-bar on tone -1)
        const representationMatrix =
          tone === 1 ? edge.colorLink : conjugateMatrix3Z9(edge.colorLink)
        const transportMatrix = forwardHop
          ? representationMatrix
          : daggerMatrix3Z9(representationMatrix)

        for (let colorOut = 0; colorOut < 3; colorOut += 1) {
          const entry = transportMatrix[colorOut]![color]!
          if (isZeroZ9(entry.numerator)) continue
          const scaleFactor = (commonDenominator / entry.denominator) * spinFactor
          const nextAmplitude = multiplyZ9(
            phasedAmplitude,
            scaleZ9(scaleFactor, entry.numerator),
          )
          const moved = configuration.slice()
          moved[index] = [nextVertex, slot, tone, role, colorOut as 0 | 1 | 2, spinPolarity]
          nextBranches.push([moved, nextAmplitude])
        }
      }
      branches = nextBranches
    }
    for (const [configuration, branchAmplitude] of branches) {
      accumulateAmplitude(output, encodeExtendedConfiguration(configuration), branchAmplitude)
    }
  }

  return reduceStateDenominator(output, totalDenominator)
}

export function applyBareBeatOnPocket(
  state: ExactQuantumState,
  adjoint = false,
): ExactQuantumState {
  if (!adjoint) {
    let current = applyPocketHalfCoinD(state, false)
    current = applyPocketOppositeSignBounceK(current)
    current = applyPocketPairLineMixer(current, false)
    current = applyPocketRoleMeet(current, false)
    current = applyPocketHalfCoinD(current, false)
    current = applyUnifiedCovariantStream(current, TRIVIAL_POCKET_LINKS, false)
    return current
  }
  let current = applyUnifiedCovariantStream(state, TRIVIAL_POCKET_LINKS, true)
  current = applyPocketHalfCoinD(current, true)
  current = applyPocketRoleMeet(current, true)
  current = applyPocketPairLineMixer(current, true)
  current = applyPocketOppositeSignBounceK(current)
  current = applyPocketHalfCoinD(current, true)
  return current
}

export function applyUnifiedExtensionBeat(
  state: ExactQuantumState,
  links: UnifiedPocketConfiguration,
  adjoint = false,
): ExactQuantumState {
  if (!adjoint) {
    let current = applyPocketHalfCoinD(state, false)
    current = applyPocketOppositeSignBounceK(current)
    current = applyPocketPairLineMixer(current, false)
    current = applyPocketRoleMeet(current, false)
    current = applyUnifiedPlaquettePhase(current, links, false)
    current = applyPocketHalfCoinD(current, false)
    current = applyUnifiedCovariantStream(current, links, false)
    return current
  }
  let current = applyUnifiedCovariantStream(state, links, true)
  current = applyPocketHalfCoinD(current, true)
  current = applyUnifiedPlaquettePhase(current, links, true)
  current = applyPocketRoleMeet(current, true)
  current = applyPocketPairLineMixer(current, true)
  current = applyPocketOppositeSignBounceK(current)
  current = applyPocketHalfCoinD(current, true)
  return current
}

function gaugeTransformUnifiedLinks(
  links: UnifiedPocketConfiguration,
  transformation: UnifiedGaugeTransformation,
): UnifiedPocketConfiguration {
  const transformedEdges: UnifiedEdgeLink[] = []
  for (let edge = 0; edge < 4; edge += 1) {
    const nextVertex = (edge + 1) % 4
    const original = links.edges[edge]!
    const leftSpinor = multiplyDoubledHurwitz(
      multiplyDoubledHurwitz(
        transformation.leftSpinors[nextVertex]!,
        original.leftSpinor,
      ),
      conjugateDoubledHurwitz(transformation.leftSpinors[edge]!),
    )
    const rightSpinor = multiplyDoubledHurwitz(
      multiplyDoubledHurwitz(
        transformation.rightSpinors[nextVertex]!,
        original.rightSpinor,
      ),
      conjugateDoubledHurwitz(transformation.rightSpinors[edge]!),
    )
    const colorLink = multiplyMatrix3Z9(
      multiplyMatrix3Z9(transformation.colorVertices[nextVertex]!, original.colorLink),
      daggerMatrix3Z9(transformation.colorVertices[edge]!),
    )
    const hyperchargePhaseStep =
      (((original.hyperchargePhaseStep +
        transformation.hyperchargeVertexSteps[nextVertex]! -
        transformation.hyperchargeVertexSteps[edge]!) %
        6) +
        6) %
      6
    transformedEdges.push({
      leftSpinor,
      rightSpinor,
      colorLink,
      hyperchargePhaseStep,
    })
  }
  return {
    edges: [
      transformedEdges[0]!,
      transformedEdges[1]!,
      transformedEdges[2]!,
      transformedEdges[3]!,
    ],
  }
}

function gaugeTransformState(
  state: ExactQuantumState,
  transformation: UnifiedGaugeTransformation,
): ExactQuantumState {
  let maximumCount = 0
  let commonDenominator = 1n
  const entries = [...state.amplitudes.entries()].map(([key, amplitude]) => {
    const excitations = decodeExtendedConfiguration(key)
    if (excitations.length > maximumCount) maximumCount = excitations.length
    return [excitations, amplitude] as const
  })

  for (let vertex = 0; vertex < 4; vertex += 1) {
    const matrix = transformation.colorVertices[vertex]!
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const denominator = matrix[row]![column]!.denominator
        if (commonDenominator % denominator !== 0n) {
          commonDenominator *= denominator
        }
      }
    }
  }

  const output = new Map<string, CyclotomicZ9>()
  const totalDenominator = state.denominator * commonDenominator ** BigInt(maximumCount)

  for (const [excitations, amplitude] of entries) {
    const padScale = commonDenominator ** BigInt(maximumCount - excitations.length)
    let branches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = [
      [excitations, scaleZ9(padScale, amplitude)],
    ]
    for (let index = 0; index < excitations.length; index += 1) {
      const nextBranches: (readonly [ExtendedExcitation[], CyclotomicZ9])[] = []
      for (const [configuration, branchAmplitude] of branches) {
        const [vertex, slot, tone, role, color, spinPolarity] = configuration[index]!
        const leftSign: bigint = equalsDoubledHurwitz(
          transformation.leftSpinors[vertex]!,
          HURWITZ_MINUS_IDENTITY,
        )
          ? -1n
          : 1n
        const rightSign: bigint = equalsDoubledHurwitz(
          transformation.rightSpinors[vertex]!,
          HURWITZ_MINUS_IDENTITY,
        )
          ? -1n
          : 1n
        const spinFactor: bigint = leftSign * rightSign
        const phased = applyZeta6Phase(
          branchAmplitude,
          tone * transformation.hyperchargeVertexSteps[vertex]!,
        )
        const matrix =
          tone === 1
            ? transformation.colorVertices[vertex]!
            : conjugateMatrix3Z9(transformation.colorVertices[vertex]!)
        for (let colorOut = 0; colorOut < 3; colorOut += 1) {
          const entry = matrix[colorOut]![color]!
          if (isZeroZ9(entry.numerator)) continue
          const scaleFactor = (commonDenominator / entry.denominator) * spinFactor
          const nextAmplitude = multiplyZ9(phased, scaleZ9(scaleFactor, entry.numerator))
          const rotated = configuration.slice()
          rotated[index] = [vertex, slot, tone, role, colorOut as 0 | 1 | 2, spinPolarity]
          nextBranches.push([rotated, nextAmplitude])
        }
      }
      branches = nextBranches
    }
    for (const [configuration, branchAmplitude] of branches) {
      accumulateAmplitude(output, encodeExtendedConfiguration(configuration), branchAmplitude)
    }
  }

  return reduceStateDenominator(output, totalDenominator)
}

export interface ReductionAuditRow {
  readonly label: string
  readonly differenceFromBareU0: number
  readonly unitNormExact: boolean
  readonly reversalDifference: number
  readonly branchCount: number
}

export interface CutoffSuppressionRow {
  readonly label: string
  readonly energyGeV: number
  readonly ratioToPlanck: number
  readonly cubicZ4Anisotropy: number
  readonly d4Anisotropy: number
  readonly d4ImprovementFactor: number
  readonly ratioToCrabBound: number
}

export interface DiscreteScaleDepthRow {
  readonly label: string
  readonly scaleGeV: number
  readonly stepsFromPlanckMass: number
  readonly stepsFromReducedPlanckMass: number
  readonly physicalInterpretation: string
}

export interface ProbeOneResult {
  readonly reductionRows: readonly ReductionAuditRow[]
  readonly totalReductionDifferences: number
  readonly activeLinkUnitaryExact: boolean
  readonly activeLinkReversalDifferences: number
  readonly activeLinkGaugeCovarianceDifferences: number
  readonly activeLinkHolonomyResponseDifferences: number
  readonly d4FourthOrderIsotropyDefect: number
  readonly cubicZ4CoefficientAtOrder2: number
  readonly d4CoefficientAtOrder4: number
  readonly cutoffRows: readonly CutoffSuppressionRow[]
  readonly scaleDepthRows: readonly DiscreteScaleDepthRow[]
  readonly cosmologicalLambdaGeV2: number
  readonly planckSqOverLambda: number
  readonly planckFourthOverRhoLambda: number
  readonly cuspDepthFromLambda: number
  readonly cuspDepthFromRhoLambda: number
  readonly power18To97: number
  readonly power18To98: number
  readonly brackets10To122: boolean
}

function evaluateLatticeDispersionSplitting(ka: number): {
  readonly cubicZ4Splitting: number
  readonly d4Splitting: number
} {
  // Use 2 sin^2(x/2) for 1 - cos(x) to avoid catastrophic cancellation at small ka.
  // Cubic Z^4 (8 nearest neighbors +-e_mu): K(k) = (2/a^2) sum_{mu} (1 - cos(k_mu a))
  const evaluateZ4 = (direction: Vector4): number => {
    let sum = 0
    for (let axis = 0; axis < 4; axis += 1) {
      const halfSin = Math.sin(0.5 * ka * direction[axis]!)
      sum += 4 * halfSin * halfSin
    }
    return sum / (ka * ka)
  }
  const z4Axis = evaluateZ4([1, 0, 0, 0])
  const z4Diagonal = evaluateZ4([0.5, 0.5, 0.5, 0.5])
  const cubicZ4Splitting = 0.5 * Math.abs(z4Diagonal - z4Axis)

  // D_4 (24 unit-normalized roots r_i): K(k) = (1/(3 a^2)) sum_{r in D_4} (1 - cos(k . r a))
  const evaluateD4 = (direction: Vector4): number => {
    let sum = 0
    for (const root of D4_SYSTEM.roots) {
      const dot =
        direction[0] * root[0] +
        direction[1] * root[1] +
        direction[2] * root[2] +
        direction[3] * root[3]
      const halfSin = Math.sin(0.5 * ka * dot)
      sum += 2 * halfSin * halfSin
    }
    return sum / (3 * ka * ka)
  }
  const d4Axis = evaluateD4([1, 0, 0, 0])
  const d4RootDirection = evaluateD4([1 / Math.SQRT2, 1 / Math.SQRT2, 0, 0])
  const d4Splitting = 0.5 * Math.abs(d4RootDirection - d4Axis)

  return { cubicZ4Splitting, d4Splitting }
}

export function runProbeOneUnifiedLinkAndCutoff(): ProbeOneResult {
  const testStates: readonly (readonly [string, ExactQuantumState, number])[] = [
    ['quiescent vacuum |V_1>', makeExtendedBasisKet([]), 2],
    ['1-vibe excitation', makeExtendedBasisKet([[0, 0, 1, 0, 0, 1]]), 2],
    [
      '2-vibe identical pair (M_pair 12-line scatter)',
      makeExtendedBasisKet([
        [0, 0, 1, 0, 0, 1],
        [0, D4_SYSTEM.oppositeSlot[0]!, 1, 0, 0, 1],
      ]),
      1,
    ],
    [
      '2-vibe opposite-sign neutral pair (K bounce)',
      makeExtendedBasisKet([
        [0, 0, 1, 0, 0, 1],
        [0, D4_SYSTEM.oppositeSlot[0]!, -1, 0, 0, 1],
      ]),
      2,
    ],
    [
      '2-vibe mixed-role pair (M_meet swap)',
      makeExtendedBasisKet([
        [0, 0, 1, 0, 0, 1],
        [0, D4_SYSTEM.oppositeSlot[0]!, 1, 1, 0, 1],
      ]),
      1,
    ],
  ]

  const reductionRows: ReductionAuditRow[] = []
  let totalReductionDifferences = 0

  for (const [label, initialState, beats] of testStates) {
    let bareState = initialState
    let extendedState = initialState
    let unitNormExact = true
    for (let step = 0; step < beats; step += 1) {
      bareState = applyBareBeatOnPocket(bareState, false)
      extendedState = applyUnifiedExtensionBeat(extendedState, TRIVIAL_POCKET_LINKS, false)
      if (!stateHasExactUnitNorm(extendedState)) unitNormExact = false
    }
    const differenceFromBareU0 = countQuantumStateDifferences(extendedState, bareState)
    totalReductionDifferences += differenceFromBareU0

    let reversed = extendedState
    for (let step = 0; step < beats; step += 1) {
      reversed = applyUnifiedExtensionBeat(reversed, TRIVIAL_POCKET_LINKS, true)
      if (!stateHasExactUnitNorm(reversed)) unitNormExact = false
    }
    const reversalDifference = countQuantumStateDifferences(reversed, initialState)
    reductionRows.push({
      label,
      differenceFromBareU0,
      unitNormExact,
      reversalDifference,
      branchCount: extendedState.amplitudes.size,
    })
  }

  // Non-trivial Spin(4) x G_SM link activation and exact local gauge covariance check
  const activeLinks: UnifiedPocketConfiguration = {
    edges: [
      {
        leftSpinor: HURWITZ_MINUS_IDENTITY,
        rightSpinor: HURWITZ_IDENTITY,
        colorLink: W2_HADAMARD_VH3,
        hyperchargePhaseStep: 1,
      },
      {
        leftSpinor: HURWITZ_IDENTITY,
        rightSpinor: HURWITZ_IDENTITY,
        colorLink: W2_PHASE_T3,
        hyperchargePhaseStep: 2,
      },
      {
        leftSpinor: HURWITZ_IDENTITY,
        rightSpinor: HURWITZ_MINUS_IDENTITY,
        colorLink: W2_SHIFT_X3,
        hyperchargePhaseStep: 0,
      },
      {
        leftSpinor: HURWITZ_IDENTITY,
        rightSpinor: HURWITZ_IDENTITY,
        colorLink: MATRIX3_IDENTITY,
        hyperchargePhaseStep: 1,
      },
    ],
  }

  const localGaugeTransformation: UnifiedGaugeTransformation = {
    leftSpinors: [
      HURWITZ_MINUS_IDENTITY,
      HURWITZ_IDENTITY,
      HURWITZ_MINUS_IDENTITY,
      HURWITZ_IDENTITY,
    ],
    rightSpinors: [
      HURWITZ_IDENTITY,
      HURWITZ_MINUS_IDENTITY,
      HURWITZ_IDENTITY,
      HURWITZ_IDENTITY,
    ],
    colorVertices: [W2_PHASE_T3, W2_HADAMARD_VH3, W2_SHIFT_X3, MATRIX3_IDENTITY],
    hyperchargeVertexSteps: [1, 4, 2, 0],
  }

  const transformedLinks = gaugeTransformUnifiedLinks(activeLinks, localGaugeTransformation)
  const activeProbeState = makeExtendedBasisKet([
    [0, 0, 1, 0, 1, 1],
    [1, 2, -1, 0, 2, 1],
  ])
  const evolvedActive = applyUnifiedExtensionBeat(activeProbeState, activeLinks, false)
  const reversedActive = applyUnifiedExtensionBeat(evolvedActive, activeLinks, true)
  const activeLinkUnitaryExact =
    stateHasExactUnitNorm(evolvedActive) && stateHasExactUnitNorm(reversedActive)
  const activeLinkReversalDifferences = countQuantumStateDifferences(
    reversedActive,
    activeProbeState,
  )

  const gaugeThenEvolve = applyUnifiedExtensionBeat(
    gaugeTransformState(activeProbeState, localGaugeTransformation),
    transformedLinks,
    false,
  )
  const evolveThenGauge = gaugeTransformState(evolvedActive, localGaugeTransformation)
  const activeLinkGaugeCovarianceDifferences = countQuantumStateDifferences(
    gaugeThenEvolve,
    evolveThenGauge,
  )
  const evolvedBareForActive = applyBareBeatOnPocket(activeProbeState, false)
  const activeLinkHolonomyResponseDifferences = countQuantumStateDifferences(
    evolvedActive,
    evolvedBareForActive,
  )

  // Verify exact D_4 4th-order isotropy and extract asymptotic EFT coefficients directly from roots
  let sumFourth = 0
  let sumMixed = 0
  for (const root of D4_SYSTEM.roots) {
    sumFourth += root[0] ** 4
    sumMixed += root[0] ** 2 * root[1] ** 2
  }
  const d4FourthOrderIsotropyDefect = Math.abs(sumFourth - 3 * sumMixed)

  // Calibrate exact leading coefficients at small ka = 0.05 (analytic: 1/32 for Z^4, 1/5760 for D_4)
  const calibrationKa = 0.05
  const calibrated = evaluateLatticeDispersionSplitting(calibrationKa)
  const cubicZ4CoefficientAtOrder2 = calibrated.cubicZ4Splitting / calibrationKa ** 2
  const d4CoefficientAtOrder4 = calibrated.d4Splitting / calibrationKa ** 4

  const energyBenchmarks: readonly (readonly [string, number])[] = [
    ['Electroweak scale (v)', EMPIRICAL_ANCHORS.electroweakVevGeV],
    ['LHC collision (14 TeV)', 1.4e4],
    ['Crab Nebula PeVatron (10^14 eV)', 1.0e5],
    ['UHECR GZK scale (10^20 eV)', 1.0e11],
    ['GUT scale (2 x 10^16 GeV)', 2.0e16],
  ]

  const cutoffRows: CutoffSuppressionRow[] = energyBenchmarks.map(([label, energyGeV]) => {
    const ratio = energyGeV / EMPIRICAL_ANCHORS.planckMassGeV
    const cubicZ4Anisotropy = (1 / 32) * ratio * ratio
    const d4Anisotropy = (1 / 5760) * ratio ** 4
    return {
      label,
      energyGeV,
      ratioToPlanck: ratio,
      cubicZ4Anisotropy,
      d4Anisotropy,
      d4ImprovementFactor: cubicZ4Anisotropy / d4Anisotropy,
      ratioToCrabBound: d4Anisotropy / EMPIRICAL_ANCHORS.crabLorentzBound,
    }
  })

  const log2 = (value: number): number => Math.log(value) / Math.LN2
  const scaleDepthRows: DiscreteScaleDepthRow[] = [
    {
      label: 'Lambda_QCD (N_f = 5 MS-bar)',
      scaleGeV: EMPIRICAL_ANCHORS.lambdaQcdFiveFlavorGeV,
      stepsFromPlanckMass: log2(
        EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.lambdaQcdFiveFlavorGeV,
      ),
      stepsFromReducedPlanckMass: log2(
        EMPIRICAL_ANCHORS.reducedPlanckMassGeV / EMPIRICAL_ANCHORS.lambdaQcdFiveFlavorGeV,
      ),
      physicalInterpretation: 'Finite b = 2 RG blocking depth to confinement (not k -> infinity)',
    },
    {
      label: 'Lambda_QCD (N_f = 3 MS-bar)',
      scaleGeV: EMPIRICAL_ANCHORS.lambdaQcdThreeFlavorGeV,
      stepsFromPlanckMass: log2(
        EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.lambdaQcdThreeFlavorGeV,
      ),
      stepsFromReducedPlanckMass: log2(
        EMPIRICAL_ANCHORS.reducedPlanckMassGeV / EMPIRICAL_ANCHORS.lambdaQcdThreeFlavorGeV,
      ),
      physicalInterpretation: 'Three-flavor hadronic infrared threshold',
    },
    {
      label: 'Proton mass (m_p)',
      scaleGeV: EMPIRICAL_ANCHORS.protonMassGeV,
      stepsFromPlanckMass: log2(EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.protonMassGeV),
      stepsFromReducedPlanckMass: log2(
        EMPIRICAL_ANCHORS.reducedPlanckMassGeV / EMPIRICAL_ANCHORS.protonMassGeV,
      ),
      physicalInterpretation: 'Lightest baryon mass scale',
    },
    {
      label: 'Higgs mass (M_H)',
      scaleGeV: EMPIRICAL_ANCHORS.higgsMassGeV,
      stepsFromPlanckMass: log2(EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.higgsMassGeV),
      stepsFromReducedPlanckMass: log2(
        EMPIRICAL_ANCHORS.reducedPlanckMassGeV / EMPIRICAL_ANCHORS.higgsMassGeV,
      ),
      physicalInterpretation: 'Observed scalar boson mass',
    },
    {
      label: 'Electroweak VEV (v)',
      scaleGeV: EMPIRICAL_ANCHORS.electroweakVevGeV,
      stepsFromPlanckMass: log2(
        EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.electroweakVevGeV,
      ),
      stepsFromReducedPlanckMass: log2(
        EMPIRICAL_ANCHORS.reducedPlanckMassGeV / EMPIRICAL_ANCHORS.electroweakVevGeV,
      ),
      physicalInterpretation: 'Electroweak symmetry breaking scale',
    },
    {
      label: 'GUT unification (M_GUT)',
      scaleGeV: 2.0e16,
      stepsFromPlanckMass: log2(EMPIRICAL_ANCHORS.planckMassGeV / 2.0e16),
      stepsFromReducedPlanckMass: log2(EMPIRICAL_ANCHORS.reducedPlanckMassGeV / 2.0e16),
      physicalInterpretation: 'Spin(10) gauge unification scale',
    },
  ]

  // Planck 2018 cosmological constant Lambda_0 = 3 Omega_Lambda H_0^2
  const hubbleInverseSeconds =
    (EMPIRICAL_ANCHORS.planckHubbleKmPerSecPerMpc * 1000) / EMPIRICAL_ANCHORS.megaparsecMeters
  const hubbleGeV = HBAR_GEV_SECONDS * hubbleInverseSeconds
  const cosmologicalLambdaGeV2 = 3 * EMPIRICAL_ANCHORS.planckOmegaLambda * hubbleGeV * hubbleGeV
  const planckSqOverLambda =
    (EMPIRICAL_ANCHORS.planckMassGeV * EMPIRICAL_ANCHORS.planckMassGeV) / cosmologicalLambdaGeV2
  const planckFourthOverRhoLambda = 8 * Math.PI * planckSqOverLambda
  const logBase18 = (value: number): number => Math.log(value) / Math.log(18)
  const cuspDepthFromLambda = logBase18(planckSqOverLambda)
  const cuspDepthFromRhoLambda = logBase18(planckFourthOverRhoLambda)
  const power18To97 = Math.pow(18, 97)
  const power18To98 = Math.pow(18, 98)
  const brackets10To122 = power18To97 < 1.0e122 && 1.0e122 < power18To98

  return {
    reductionRows,
    totalReductionDifferences,
    activeLinkUnitaryExact,
    activeLinkReversalDifferences,
    activeLinkGaugeCovarianceDifferences,
    activeLinkHolonomyResponseDifferences,
    d4FourthOrderIsotropyDefect,
    cubicZ4CoefficientAtOrder2,
    d4CoefficientAtOrder4,
    cutoffRows,
    scaleDepthRows,
    cosmologicalLambdaGeV2,
    planckSqOverLambda,
    planckFourthOverRhoLambda,
    cuspDepthFromLambda,
    cuspDepthFromRhoLambda,
    power18To97,
    power18To98,
    brackets10To122,
  }
}

// =================================================================================================
// 3. PROBE 2: DETERMINISTIC, MEMORYLESS-REVERSIBLE APERIODIC W(F_4) / HURWITZ FRAME CLOCKING
// =================================================================================================

interface ExactHurwitzClockState {
  stepInEpoch: number
  epoch: number
  leftQuaternion: DoubledQuaternion // exact unnormalized integer quaternion, norm^2 = 5^epoch
  rightQuaternion: DoubledQuaternion // exact unnormalized integer quaternion, norm^2 = 5^epoch
  unitLeft: Vector4
  unitRight: Vector4
}

function multiplyIntegerQuaternions(
  left: DoubledQuaternion,
  right: DoubledQuaternion,
): DoubledQuaternion {
  return [
    left[0] * right[0] - left[1] * right[1] - left[2] * right[2] - left[3] * right[3],
    left[0] * right[1] + left[1] * right[0] + left[2] * right[3] - left[3] * right[2],
    left[0] * right[2] - left[1] * right[3] + left[2] * right[0] + left[3] * right[1],
    left[0] * right[3] + left[1] * right[2] - left[2] * right[1] + left[3] * right[0],
  ]
}

function divideIntegerQuaternionExact(
  quaternion: DoubledQuaternion,
  divisor: bigint,
): DoubledQuaternion {
  if (
    quaternion[0] % divisor !== 0n ||
    quaternion[1] % divisor !== 0n ||
    quaternion[2] % divisor !== 0n ||
    quaternion[3] % divisor !== 0n
  ) {
    throw new Error(`Exact Hurwitz reversal failed divisibility by ${divisor}`)
  }
  return [
    quaternion[0] / divisor,
    quaternion[1] / divisor,
    quaternion[2] / divisor,
    quaternion[3] / divisor,
  ]
}

function multiplyUnitQuaternions(left: Vector4, right: Vector4): Vector4 {
  const product: Vector4 = [
    left[0] * right[0] - left[1] * right[1] - left[2] * right[2] - left[3] * right[3],
    left[0] * right[1] + left[1] * right[0] + left[2] * right[3] - left[3] * right[2],
    left[0] * right[2] - left[1] * right[3] + left[2] * right[0] + left[3] * right[1],
    left[0] * right[3] + left[1] * right[2] - left[2] * right[1] + left[3] * right[0],
  ]
  const norm = Math.hypot(product[0], product[1], product[2], product[3])
  return [product[0] / norm, product[1] / norm, product[2] / norm, product[3] / norm]
}

function rotateVector4ByQuaternions(
  unitLeft: Vector4,
  unitRight: Vector4,
  vector: Vector4,
): Vector4 {
  const rightConjugate: Vector4 = [unitRight[0], -unitRight[1], -unitRight[2], -unitRight[3]]
  const leftProduct: Vector4 = [
    unitLeft[0] * vector[0] -
      unitLeft[1] * vector[1] -
      unitLeft[2] * vector[2] -
      unitLeft[3] * vector[3],
    unitLeft[0] * vector[1] +
      unitLeft[1] * vector[0] +
      unitLeft[2] * vector[3] -
      unitLeft[3] * vector[2],
    unitLeft[0] * vector[2] -
      unitLeft[1] * vector[3] +
      unitLeft[2] * vector[0] +
      unitLeft[3] * vector[1],
    unitLeft[0] * vector[3] +
      unitLeft[1] * vector[2] -
      unitLeft[2] * vector[1] +
      unitLeft[3] * vector[0],
  ]
  return [
    leftProduct[0] * rightConjugate[0] -
      leftProduct[1] * rightConjugate[1] -
      leftProduct[2] * rightConjugate[2] -
      leftProduct[3] * rightConjugate[3],
    leftProduct[0] * rightConjugate[1] +
      leftProduct[1] * rightConjugate[0] +
      leftProduct[2] * rightConjugate[3] -
      leftProduct[3] * rightConjugate[2],
    leftProduct[0] * rightConjugate[2] -
      leftProduct[1] * rightConjugate[3] +
      leftProduct[2] * rightConjugate[0] +
      leftProduct[3] * rightConjugate[1],
    leftProduct[0] * rightConjugate[3] +
      leftProduct[1] * rightConjugate[2] -
      leftProduct[2] * rightConjugate[1] +
      leftProduct[3] * rightConjugate[0],
  ]
}

// Complete 6-generator Lubotzky-Phillips-Sarnak (LPS) S_5 Hurwitz norm-5 set (exact angle arctan(2)):
// G_0..G_5 = {1+2i, 1+2j, 1+2k, 1-2i, 1-2j, 1-2k}, with G_a^{-1} = G_{(a+3)%6} / 5.
const LPS_S5_INT: readonly DoubledQuaternion[] = [
  [1n, 2n, 0n, 0n],
  [1n, 0n, 2n, 0n],
  [1n, 0n, 0n, 2n],
  [1n, -2n, 0n, 0n],
  [1n, 0n, -2n, 0n],
  [1n, 0n, 0n, -2n],
]

const INV_SQRT5 = 1 / Math.sqrt(5)
const LPS_S5_UNIT: readonly Vector4[] = [
  [INV_SQRT5, 2 * INV_SQRT5, 0, 0],
  [INV_SQRT5, 0, 2 * INV_SQRT5, 0],
  [INV_SQRT5, 0, 0, 2 * INV_SQRT5],
  [INV_SQRT5, -2 * INV_SQRT5, 0, 0],
  [INV_SQRT5, 0, -2 * INV_SQRT5, 0],
  [INV_SQRT5, 0, 0, -2 * INV_SQRT5],
]

// Exact BigInt floor(n * sqrt(d)) using integer Newton/adjustment (zero floating-point ambiguity)
function floorMultipleSqrtInteger(index: number, radicandFactor: bigint): bigint {
  if (index <= 0) return 0n
  const n = BigInt(index)
  const target = radicandFactor * n * n
  let estimate = BigInt(Math.floor(index * Math.sqrt(Number(radicandFactor))))
  if (estimate < 1n) estimate = 1n
  while ((estimate + 1n) * (estimate + 1n) <= target) estimate += 1n
  while (estimate * estimate > target) estimate -= 1n
  return estimate
}

// Deterministic, memoryless LPS S_5 generator selector driven by quadratic irrationals (sqrt(2), sqrt(3), sqrt(5))
// native to Z[zeta_72] and Hurwitz norm 5. Strictly aperiodic, zero PRNG, recomputable from epoch alone.
function lpsHurwitzGeneratorIndices(epoch: number): readonly [number, number] {
  const s2 = floorMultipleSqrtInteger(epoch + 1, 2n)
  const s3 = floorMultipleSqrtInteger(epoch + 1, 3n)
  const s5 = floorMultipleSqrtInteger(epoch + 1, 5n)
  const leftAxis = Number((s2 + BigInt(epoch)) % 3n)
  const leftSign = Number((s3 + s2) % 2n)
  const rightAxis = Number((s3 + s5 + BigInt(epoch)) % 3n)
  const rightSign = Number((s5 + BigInt(epoch)) % 2n)
  return [leftSign * 3 + leftAxis, rightSign * 3 + rightAxis]
}

const TWELVE_BANK_AXES: readonly Vector4[] = [
  ...D4_SYSTEM.orthoplexBanks[0]!,
  ...D4_SYSTEM.orthoplexBanks[1]!,
  ...D4_SYSTEM.orthoplexBanks[2]!,
]

function createInitialHurwitzClock(): ExactHurwitzClockState {
  return {
    stepInEpoch: 0,
    epoch: 0,
    leftQuaternion: [1n, 0n, 0n, 0n],
    rightQuaternion: [1n, 0n, 0n, 0n],
    unitLeft: [1, 0, 0, 0],
    unitRight: [1, 0, 0, 0],
  }
}

function advanceHurwitzClockForward(state: ExactHurwitzClockState): Vector4 {
  const baseAxis = TWELVE_BANK_AXES[state.stepInEpoch]!
  const rotatedAxis = rotateVector4ByQuaternions(state.unitLeft, state.unitRight, baseAxis)
  if (state.stepInEpoch === 11) {
    const [leftIndex, rightIndex] = lpsHurwitzGeneratorIndices(state.epoch)
    state.stepInEpoch = 0
    state.epoch += 1
    state.leftQuaternion = multiplyIntegerQuaternions(
      LPS_S5_INT[leftIndex]!,
      state.leftQuaternion,
    )
    state.rightQuaternion = multiplyIntegerQuaternions(
      state.rightQuaternion,
      LPS_S5_INT[rightIndex]!,
    )
    state.unitLeft = multiplyUnitQuaternions(LPS_S5_UNIT[leftIndex]!, state.unitLeft)
    state.unitRight = multiplyUnitQuaternions(state.unitRight, LPS_S5_UNIT[rightIndex]!)
  } else {
    state.stepInEpoch += 1
  }
  return rotatedAxis
}

function reverseHurwitzClockBackward(state: ExactHurwitzClockState): void {
  if (state.stepInEpoch === 0) {
    state.stepInEpoch = 11
    state.epoch -= 1
    const [leftIndex, rightIndex] = lpsHurwitzGeneratorIndices(state.epoch)
    const leftInverseIndex = (leftIndex + 3) % 6
    const rightInverseIndex = (rightIndex + 3) % 6
    state.leftQuaternion = divideIntegerQuaternionExact(
      multiplyIntegerQuaternions(LPS_S5_INT[leftInverseIndex]!, state.leftQuaternion),
      5n,
    )
    state.rightQuaternion = divideIntegerQuaternionExact(
      multiplyIntegerQuaternions(state.rightQuaternion, LPS_S5_INT[rightInverseIndex]!),
      5n,
    )
    state.unitLeft = multiplyUnitQuaternions(LPS_S5_UNIT[leftInverseIndex]!, state.unitLeft)
    state.unitRight = multiplyUnitQuaternions(state.unitRight, LPS_S5_UNIT[rightInverseIndex]!)
  } else {
    state.stepInEpoch -= 1
  }
}

// Compute exact traceless Sym^2_0 (9 dof), Sym^4_0 (25 dof), and S^3 rank-6 zonal harmonic U_6(u_0)
class LorentzTensorAccumulator {
  private count = 0
  private readonly rank2 = new Float64Array(16)
  private readonly rank4 = new Float64Array(256)
  private sumU6Axis0 = 0
  private sumU6Root = 0

  public addAxis(axis: Vector4): void {
    this.count += 1
    // Rank-2 traceless: u_i u_j - (1/4) delta_ij
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const delta = i === j ? 0.25 : 0
        this.rank2[i * 4 + j]! += axis[i]! * axis[j]! - delta
      }
    }
    // Rank-4 traceless: u_i u_j u_k u_l - (1/8) S_2 + (1/48) S_0
    for (let i = 0; i < 4; i += 1) {
      const ui = axis[i]!
      for (let j = 0; j < 4; j += 1) {
        const uj = axis[j]!
        const dij = i === j ? 1 : 0
        for (let k = 0; k < 4; k += 1) {
          const uk = axis[k]!
          const dik = i === k ? 1 : 0
          const djk = j === k ? 1 : 0
          for (let l = 0; l < 4; l += 1) {
            const ul = axis[l]!
            const dil = i === l ? 1 : 0
            const djl = j === l ? 1 : 0
            const dkl = k === l ? 1 : 0
            const s2 =
              dij * uk * ul +
              dik * uj * ul +
              dil * uj * uk +
              djk * ui * ul +
              djl * ui * uk +
              dkl * ui * uj
            const s0 = dij * dkl + dik * djl + dil * djk
            const value = ui * uj * uk * ul - s2 / 8 + s0 / 48
            const flatIndex = ((i * 4 + j) * 4 + k) * 4 + l
            this.rank4[flatIndex]! += value
          }
        }
      }
    }
    // Exact S^3 zonal harmonic U_6(x) = 64 x^6 - 80 x^4 + 24 x^2 - 1 along e_0 and along a D_4 root
    const x0 = axis[0]
    const x0Sq = x0 * x0
    this.sumU6Axis0 += ((64 * x0Sq - 80) * x0Sq + 24) * x0Sq - 1

    const xr = (axis[0] + axis[1]) * Math.SQRT1_2
    const xrSq = xr * xr
    this.sumU6Root += ((64 * xrSq - 80) * xrSq + 24) * xrSq - 1
  }

  public snapshot(): {
    readonly sym2Frobenius: number
    readonly sym4Frobenius: number
    readonly zonalU6Magnitude: number
  } {
    const inverseCount = 1 / this.count
    let sumSq2 = 0
    for (let index = 0; index < 16; index += 1) {
      const mean = this.rank2[index]! * inverseCount
      sumSq2 += mean * mean
    }
    let sumSq4 = 0
    for (let index = 0; index < 256; index += 1) {
      const mean = this.rank4[index]! * inverseCount
      sumSq4 += mean * mean
    }
    const u6Axis0 = Math.abs(this.sumU6Axis0 * inverseCount)
    const u6Root = Math.abs(this.sumU6Root * inverseCount)
    return {
      sym2Frobenius: Math.sqrt(sumSq2),
      sym4Frobenius: Math.sqrt(sumSq4),
      zonalU6Magnitude: Math.max(u6Axis0, u6Root),
    }
  }
}

export interface ClockHorizonRow {
  readonly beats: number
  readonly fixedClockSym2: number
  readonly fixedClockSym4: number
  readonly singleOrthoplexSym2: number
  readonly singleOrthoplexSym4: number
  readonly periodicWf4Sym2: number
  readonly periodicWf4Sym4: number
  readonly periodicWf4Rank6U6: number
  readonly aperiodicHurwitzSym2: number
  readonly aperiodicHurwitzSym4: number
  readonly aperiodicHurwitzRank6U6: number
  readonly aperiodicExactReversalDifferences: number
  readonly oneLoopSplittingAtN: number
}

export interface PhysicalBoundComparison {
  readonly boundName: string
  readonly empiricalLimit: number
  readonly fixedClockOneLoopEstimate: number
  readonly fixedClockViolationFactor: number
  readonly physicalCoherentBeats: number
  readonly aperiodicTimeAveragedOneLoopEstimate: number
  readonly aperiodicMarginFactor: number
  readonly honestCaveat: string
}

export interface ProbeTwoResult {
  readonly orthoplexBankCount: number
  readonly orthoplexAxisDisjointCount: number
  readonly orthoplexPairwiseOrthogonalityError: number
  readonly horizons: readonly ClockHorizonRow[]
  readonly worstCaseNonMultipleOf4Rows: readonly ClockHorizonRow[]
  readonly epochAlignedRows: readonly ClockHorizonRow[]
  readonly worstCaseSym2BoundaryCoefficient: number
  readonly worstCaseSym4BoundaryCoefficient: number
  readonly totalExactReversalDifferences: number
  readonly floatUnitNormDriftAt10000: number
  readonly boundComparisons: readonly PhysicalBoundComparison[]
}

function evaluateClockScheduleAtBeats(beatTargets: readonly number[]): {
  readonly rows: ClockHorizonRow[]
  readonly totalExactReversalDifferences: number
  readonly floatUnitNormDrift: number
} {
  const maximumBeats = Math.max(...beatTargets)
  const targetSet = new Set(beatTargets)

  const fixedAccumulator = new LorentzTensorAccumulator()
  const singleBankAccumulator = new LorentzTensorAccumulator()
  const periodicWf4Accumulator = new LorentzTensorAccumulator()
  const aperiodicAccumulator = new LorentzTensorAccumulator()

  const hurwitzClock = createInitialHurwitzClock()
  const rows: ClockHorizonRow[] = []

  const alphaOver4Pi = 1 / (4 * Math.PI * EMPIRICAL_ANCHORS.fineStructureInverseZero)

  for (let beat = 1; beat <= maximumBeats; beat += 1) {
    const zeroBased = beat - 1
    fixedAccumulator.addAxis([1, 0, 0, 0])
    singleBankAccumulator.addAxis(D4_SYSTEM.orthoplexBanks[0]![zeroBased % 4]!)
    periodicWf4Accumulator.addAxis(TWELVE_BANK_AXES[zeroBased % 12]!)
    const aperiodicAxis = advanceHurwitzClockForward(hurwitzClock)
    aperiodicAccumulator.addAxis(aperiodicAxis)

    if (targetSet.has(beat)) {
      const fixedSnap = fixedAccumulator.snapshot()
      const singleSnap = singleBankAccumulator.snapshot()
      const periodicSnap = periodicWf4Accumulator.snapshot()
      const aperiodicSnap = aperiodicAccumulator.snapshot()
      rows.push({
        beats: beat,
        fixedClockSym2: fixedSnap.sym2Frobenius,
        fixedClockSym4: fixedSnap.sym4Frobenius,
        singleOrthoplexSym2: singleSnap.sym2Frobenius,
        singleOrthoplexSym4: singleSnap.sym4Frobenius,
        periodicWf4Sym2: periodicSnap.sym2Frobenius,
        periodicWf4Sym4: periodicSnap.sym4Frobenius,
        periodicWf4Rank6U6: periodicSnap.zonalU6Magnitude,
        aperiodicHurwitzSym2: aperiodicSnap.sym2Frobenius,
        aperiodicHurwitzSym4: aperiodicSnap.sym4Frobenius,
        aperiodicHurwitzRank6U6: aperiodicSnap.zonalU6Magnitude,
        aperiodicExactReversalDifferences: 0,
        oneLoopSplittingAtN: alphaOver4Pi * aperiodicSnap.sym2Frobenius,
      })
    }
  }

  const floatUnitNormDrift = Math.max(
    Math.abs(
      Math.hypot(
        hurwitzClock.unitLeft[0],
        hurwitzClock.unitLeft[1],
        hurwitzClock.unitLeft[2],
        hurwitzClock.unitLeft[3],
      ) - 1,
    ),
    Math.abs(
      Math.hypot(
        hurwitzClock.unitRight[0],
        hurwitzClock.unitRight[1],
        hurwitzClock.unitRight[2],
        hurwitzClock.unitRight[3],
      ) - 1,
    ),
  )

  // Reverse the entire trajectory memorylessly with exact integer division by 5n
  for (let beat = 0; beat < maximumBeats; beat += 1) {
    reverseHurwitzClockBackward(hurwitzClock)
  }

  let totalExactReversalDifferences = 0
  if (hurwitzClock.stepInEpoch !== 0) totalExactReversalDifferences += 1
  if (hurwitzClock.epoch !== 0) totalExactReversalDifferences += 1
  if (!equalsDoubledHurwitz(hurwitzClock.leftQuaternion, [1n, 0n, 0n, 0n])) {
    totalExactReversalDifferences += 1
  }
  if (!equalsDoubledHurwitz(hurwitzClock.rightQuaternion, [1n, 0n, 0n, 0n])) {
    totalExactReversalDifferences += 1
  }

  const finalRows = rows.map((row) => ({
    ...row,
    aperiodicExactReversalDifferences: totalExactReversalDifferences,
  }))

  return {
    rows: finalRows,
    totalExactReversalDifferences,
    floatUnitNormDrift,
  }
}

export function runProbeTwoAperiodicClocking(): ProbeTwoResult {
  // Verify exact 3 x 4 = 12 orthonormal axis partition of the 24-cell
  let maximumOrthogonalityError = 0
  for (const bank of D4_SYSTEM.orthoplexBanks) {
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const dot =
          bank[i]![0] * bank[j]![0] +
          bank[i]![1] * bank[j]![1] +
          bank[i]![2] * bank[j]![2] +
          bank[i]![3] * bank[j]![3]
        const expected = i === j ? 1 : 0
        maximumOrthogonalityError = Math.max(maximumOrthogonalityError, Math.abs(dot - expected))
      }
    }
  }

  const standardEvaluation = evaluateClockScheduleAtBeats([10, 100, 1000, 10_000])
  const worstCaseEvaluation = evaluateClockScheduleAtBeats([10, 102, 1002, 10_002])
  const epochAlignedEvaluation = evaluateClockScheduleAtBeats([12, 120, 1200, 9996])

  const alphaOver4Pi = 1 / (4 * Math.PI * EMPIRICAL_ANCHORS.fineStructureInverseZero)
  const fixedClockSym2 = Math.sqrt(0.75)
  const fixedClockOneLoop = alphaOver4Pi * fixedClockSym2

  // Honest worst-case boundary remainder coefficients from N mod 12 = 6 / 10 (N = 10002, NOT divisible by 4!):
  // Every complete 4-beat orthoplex bank zeroes Sym^2_0 identically (so N = 100, 1000, 10000 hit 0);
  // worst-case non-multiple-of-4 remainder has exact ||<Q^(2)>||_F = 1.0 / N, while N mod 12 = 4 has
  // ||<Q^(4)>||_F = sqrt(2) / N (at N = 10000 -> 1.414e-4).
  const worstRow10002 = worstCaseEvaluation.rows[worstCaseEvaluation.rows.length - 1]!
  const worstCaseSym2BoundaryCoefficient = worstRow10002.beats * worstRow10002.aperiodicHurwitzSym2
  const standardRow10000 = standardEvaluation.rows[standardEvaluation.rows.length - 1]!
  const worstCaseSym4BoundaryCoefficient =
    standardRow10000.beats * standardRow10000.aperiodicHurwitzSym4

  const crabCoherentBeats = EMPIRICAL_ANCHORS.planckMassGeV / 1.0e5 // M_Pl / (100 TeV)
  const crabAperiodicEstimate =
    (alphaOver4Pi * worstCaseSym2BoundaryCoefficient) / crabCoherentBeats

  const gigaparsecMeters = 1000 * EMPIRICAL_ANCHORS.megaparsecMeters
  const birefringencePropagationBeats = gigaparsecMeters / EMPIRICAL_ANCHORS.planckLengthMeters
  const birefringenceAperiodicEstimate =
    (alphaOver4Pi * worstCaseSym2BoundaryCoefficient) / birefringencePropagationBeats

  const boundComparisons: PhysicalBoundComparison[] = [
    {
      boundName: 'Crab Nebula synchrotron (|c_e - c_gamma| < 1e-15)',
      empiricalLimit: EMPIRICAL_ANCHORS.crabLorentzBound,
      fixedClockOneLoopEstimate: fixedClockOneLoop,
      fixedClockViolationFactor: fixedClockOneLoop / EMPIRICAL_ANCHORS.crabLorentzBound,
      physicalCoherentBeats: crabCoherentBeats,
      aperiodicTimeAveragedOneLoopEstimate: crabAperiodicEstimate,
      aperiodicMarginFactor: EMPIRICAL_ANCHORS.crabLorentzBound / crabAperiodicEstimate,
      honestCaveat:
        'Requires coherent averaging across the Compton window N_Crab = M_Pl / E_Crab (~1.22e14 beats) or internal 12-state A_4 frame superposition; a single-tick N=1 UV loop still sees instantaneous ||Q^(2)||_F = sqrt(3)/2.',
    },
    {
      boundName: 'Cosmological vacuum birefringence (|k_F| < 1e-32)',
      empiricalLimit: EMPIRICAL_ANCHORS.vacuumBirefringenceBound,
      fixedClockOneLoopEstimate: fixedClockOneLoop,
      fixedClockViolationFactor: fixedClockOneLoop / EMPIRICAL_ANCHORS.vacuumBirefringenceBound,
      physicalCoherentBeats: birefringencePropagationBeats,
      aperiodicTimeAveragedOneLoopEstimate: birefringenceAperiodicEstimate,
      aperiodicMarginFactor:
        EMPIRICAL_ANCHORS.vacuumBirefringenceBound / birefringenceAperiodicEstimate,
      honestCaveat:
        'Propagation-averaged bound across 1 Gpc (~1.91e60 beats) clears 1e-32 by >29 orders, while local single-photon Compton-scale UV loops (~1e22 beats at 1 MeV) give ~1e-25 unless protected by a local A_4 Ward identity. Exact Z[1/5] Hurwitz bit-width grows as O(epoch log_2 5) unless reduced mod p or carried by continuous Spin(4) links.',
    },
  ]

  return {
    orthoplexBankCount: D4_SYSTEM.orthoplexBanks.length,
    orthoplexAxisDisjointCount: TWELVE_BANK_AXES.length,
    orthoplexPairwiseOrthogonalityError: maximumOrthogonalityError,
    horizons: standardEvaluation.rows,
    worstCaseNonMultipleOf4Rows: worstCaseEvaluation.rows,
    epochAlignedRows: epochAlignedEvaluation.rows,
    worstCaseSym2BoundaryCoefficient,
    worstCaseSym4BoundaryCoefficient,
    totalExactReversalDifferences:
      standardEvaluation.totalExactReversalDifferences +
      worstCaseEvaluation.totalExactReversalDifferences +
      epochAlignedEvaluation.totalExactReversalDifferences,
    floatUnitNormDriftAt10000: standardEvaluation.floatUnitNormDrift,
    boundComparisons,
  }
}

// =================================================================================================
// 4. PROBE 3: ZERO-HYPE MODULAR-FLAVOR (Gamma_3 = A_4 / 2T) & 2-LOOP Spin(10) UNIFICATION SCAN
// =================================================================================================

interface ComplexNumber {
  readonly real: number
  readonly imaginary: number
}

const COMPLEX_ZERO: ComplexNumber = { real: 0, imaginary: 0 }
const COMPLEX_ONE: ComplexNumber = { real: 1, imaginary: 0 }

function makeComplex(real: number, imaginary: number): ComplexNumber {
  return { real, imaginary }
}

function addComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real + right.real, imaginary: left.imaginary + right.imaginary }
}

function subtractComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real - right.real, imaginary: left.imaginary - right.imaginary }
}

function negateComplex(value: ComplexNumber): ComplexNumber {
  return { real: -value.real, imaginary: -value.imaginary }
}

function scaleComplex(value: ComplexNumber, factor: number): ComplexNumber {
  return { real: value.real * factor, imaginary: value.imaginary * factor }
}

function conjugateComplex(value: ComplexNumber): ComplexNumber {
  return { real: value.real, imaginary: -value.imaginary }
}

function multiplyComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    real: left.real * right.real - left.imaginary * right.imaginary,
    imaginary: left.real * right.imaginary + left.imaginary * right.real,
  }
}

function divideComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  const denominator = right.real * right.real + right.imaginary * right.imaginary
  return {
    real: (left.real * right.real + left.imaginary * right.imaginary) / denominator,
    imaginary: (left.imaginary * right.real - left.real * right.imaginary) / denominator,
  }
}

function absoluteComplex(value: ComplexNumber): number {
  return Math.hypot(value.real, value.imaginary)
}

function exponentialComplex(value: ComplexNumber): ComplexNumber {
  const radius = Math.exp(value.real)
  return { real: radius * Math.cos(value.imaginary), imaginary: radius * Math.sin(value.imaginary) }
}

function powerComplex(base: ComplexNumber, exponent: number): ComplexNumber {
  let result = COMPLEX_ONE
  for (let step = 0; step < exponent; step += 1) {
    result = multiplyComplex(result, base)
  }
  return result
}

function evaluateDedekindEta(tau: ComplexNumber): ComplexNumber {
  const q = exponentialComplex(multiplyComplex(makeComplex(0, 2 * Math.PI), tau))
  const qPower1Over24 = exponentialComplex(multiplyComplex(makeComplex(0, Math.PI / 12), tau))
  let product = COMPLEX_ONE
  let qPower = q
  for (let term = 1; term <= 45; term += 1) {
    product = multiplyComplex(product, subtractComplex(COMPLEX_ONE, qPower))
    qPower = multiplyComplex(qPower, q)
  }
  return multiplyComplex(qPower1Over24, product)
}

function evaluateGamma3TripletWeight2(
  tau: ComplexNumber,
): readonly [ComplexNumber, ComplexNumber, ComplexNumber] {
  const etaTau = evaluateDedekindEta(tau)
  const etaThreeTau = evaluateDedekindEta(scaleComplex(tau, 3))
  const etaTauOverThree = evaluateDedekindEta(scaleComplex(tau, 1 / 3))

  const factor1 = divideComplex(powerComplex(etaThreeTau, 3), etaTau)
  const factor2 = divideComplex(powerComplex(etaTauOverThree, 3), etaTau)
  const y1Doublet = scaleComplex(factor1, -3 * Math.SQRT2)
  const y2Doublet = addComplex(factor2, scaleComplex(factor1, 3))

  const z1 = multiplyComplex(y2Doublet, y2Doublet)
  const z2 = scaleComplex(multiplyComplex(y1Doublet, y2Doublet), Math.SQRT2)
  const z3 = negateComplex(multiplyComplex(y1Doublet, y1Doublet))
  return [z1, z2, z3]
}

type Matrix3Complex = [
  [ComplexNumber, ComplexNumber, ComplexNumber],
  [ComplexNumber, ComplexNumber, ComplexNumber],
  [ComplexNumber, ComplexNumber, ComplexNumber],
]

function multiplyMatrix3Complex(left: Matrix3Complex, right: Matrix3Complex): Matrix3Complex {
  const output: Matrix3Complex = [
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
  ]
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      let accumulator = COMPLEX_ZERO
      for (let index = 0; index < 3; index += 1) {
        accumulator = addComplex(
          accumulator,
          multiplyComplex(left[row]![index]!, right[index]![column]!),
        )
      }
      output[row]![column] = accumulator
    }
  }
  return output
}

function daggerMatrix3Complex(matrix: Matrix3Complex): Matrix3Complex {
  return [
    [
      conjugateComplex(matrix[0][0]),
      conjugateComplex(matrix[1][0]),
      conjugateComplex(matrix[2][0]),
    ],
    [
      conjugateComplex(matrix[0][1]),
      conjugateComplex(matrix[1][1]),
      conjugateComplex(matrix[2][1]),
    ],
    [
      conjugateComplex(matrix[0][2]),
      conjugateComplex(matrix[1][2]),
      conjugateComplex(matrix[2][2]),
    ],
  ]
}

function diagonalizeHermitian3x3(input: Matrix3Complex): {
  readonly eigenvalues: readonly [number, number, number]
  readonly unitary: Matrix3Complex
} {
  let matrix: Matrix3Complex = [
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
  ]
  let maximumDiagonal = 0
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      matrix[row]![column] = scaleComplex(
        addComplex(input[row]![column]!, conjugateComplex(input[column]![row]!)),
        0.5,
      )
    }
    maximumDiagonal = Math.max(maximumDiagonal, Math.abs(matrix[row]![row]!.real))
  }
  const scale = maximumDiagonal > 1e-300 ? maximumDiagonal : 1
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      matrix[row]![column] = scaleComplex(matrix[row]![column]!, 1 / scale)
    }
  }

  let unitary: Matrix3Complex = [
    [COMPLEX_ONE, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ONE, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ONE],
  ]

  for (let iteration = 0; iteration < 120; iteration += 1) {
    let pivotRow = 0
    let pivotColumn = 1
    let maximumOffDiagonal = 0
    for (let row = 0; row < 3; row += 1) {
      for (let column = row + 1; column < 3; column += 1) {
        const magnitude = absoluteComplex(matrix[row]![column]!)
        if (magnitude > maximumOffDiagonal) {
          maximumOffDiagonal = magnitude
          pivotRow = row
          pivotColumn = column
        }
      }
    }
    if (maximumOffDiagonal < 1e-15) break
    const phase = scaleComplex(matrix[pivotRow]![pivotColumn]!, 1 / maximumOffDiagonal)
    const tauAngle =
      (matrix[pivotColumn]![pivotColumn]!.real - matrix[pivotRow]![pivotRow]!.real) /
      (2 * maximumOffDiagonal)
    const tangent =
      tauAngle >= 0
        ? 1 / (tauAngle + Math.sqrt(1 + tauAngle * tauAngle))
        : -1 / (-tauAngle + Math.sqrt(1 + tauAngle * tauAngle))
    const cosine = 1 / Math.sqrt(1 + tangent * tangent)
    const sine = tangent * cosine

    const rotation: Matrix3Complex = [
      [COMPLEX_ONE, COMPLEX_ZERO, COMPLEX_ZERO],
      [COMPLEX_ZERO, COMPLEX_ONE, COMPLEX_ZERO],
      [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ONE],
    ]
    rotation[pivotRow]![pivotRow] = makeComplex(cosine, 0)
    rotation[pivotColumn]![pivotColumn] = makeComplex(cosine, 0)
    rotation[pivotRow]![pivotColumn] = scaleComplex(phase, sine)
    rotation[pivotColumn]![pivotRow] = scaleComplex(conjugateComplex(phase), -sine)
    matrix = multiplyMatrix3Complex(
      multiplyMatrix3Complex(daggerMatrix3Complex(rotation), matrix),
      rotation,
    )
    unitary = multiplyMatrix3Complex(unitary, rotation)
  }

  const rawValues: [number, number, number] = [
    matrix[0][0].real * scale,
    matrix[1][1].real * scale,
    matrix[2][2].real * scale,
  ]
  const order = [0, 1, 2].sort((left, right) => rawValues[left]! - rawValues[right]!)
  const sortedUnitary: Matrix3Complex = [
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
    [COMPLEX_ZERO, COMPLEX_ZERO, COMPLEX_ZERO],
  ]
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      sortedUnitary[row]![column] = unitary[row]![order[column]!]!
    }
  }
  return {
    eigenvalues: [rawValues[order[0]!]!, rawValues[order[1]!]!, rawValues[order[2]!]!],
    unitary: sortedUnitary,
  }
}

function evaluateBareWeinbergPmnsAngles(tau: ComplexNumber): {
  readonly sinSquaredTheta12: number
  readonly sinSquaredTheta13: number
  readonly sinSquaredTheta23: number
  readonly tripletNormRatios: readonly [number, number]
} {
  const [y1, y2, y3] = evaluateGamma3TripletWeight2(tau)
  // Canonical A_4 symmetric Weinberg mass matrix M_nu = M_s(Y^(2)_3) with zero fitted couplings
  const massMatrix: Matrix3Complex = [
    [scaleComplex(y1, 2), negateComplex(y3), negateComplex(y2)],
    [negateComplex(y3), scaleComplex(y2, 2), negateComplex(y1)],
    [negateComplex(y2), negateComplex(y1), scaleComplex(y3, 2)],
  ]
  const hermitianSquare = multiplyMatrix3Complex(daggerMatrix3Complex(massMatrix), massMatrix)
  const { unitary } = diagonalizeHermitian3x3(hermitianSquare)
  // Standard PDG extraction from PMNS matrix U (sorted by ascending mass^2 = m1^2 <= m2^2 <= m3^2)
  const uE3Sq = absoluteComplex(unitary[0][2]) ** 2
  const uE2Sq = absoluteComplex(unitary[0][1]) ** 2
  const uMu3Sq = absoluteComplex(unitary[1][2]) ** 2
  const cosSquared13 = Math.max(1e-15, 1 - uE3Sq)
  const sinSquaredTheta13 = uE3Sq
  const sinSquaredTheta12 = uE2Sq / cosSquared13
  const sinSquaredTheta23 = uMu3Sq / cosSquared13

  const norms = [absoluteComplex(y1), absoluteComplex(y2), absoluteComplex(y3)].sort(
    (left, right) => right - left,
  )
  return {
    sinSquaredTheta12,
    sinSquaredTheta13,
    sinSquaredTheta23,
    tripletNormRatios: [norms[1]! / norms[0]!, norms[2]! / norms[0]!],
  }
}

export interface GeometricDepartureFlavorRow {
  readonly epsilonLabel: string
  readonly epsilonValue: number
  readonly epsilonSquared: number
  readonly cayleySpurionAtOmega: number
  readonly cayleySpurionAtI: number
  readonly residualMuOverTauFromEpsilonPct: number
  readonly residualElectronOverMuonFromEpsilonSqPct: number
  readonly residualCabibboFromEpsilonPct: number
  readonly residualSinSq13FromEpsilonPct: number
  readonly bareWeinbergAtOmegaSinSq13: number
  readonly bareWeinbergAtOmegaSinSq12: number
  readonly bareWeinbergAtOmegaSinSq23: number
  readonly bareWeinbergAtOmegaResidualsPct: readonly [number, number, number]
  readonly bareWeinbergAtISinSq13: number
  readonly bareWeinbergAtISinSq12: number
  readonly bareWeinbergAtISinSq23: number
}

export interface TargetMatchSummary {
  readonly observable: string
  readonly pdg2026Value: number
  readonly bestCandidateLabel: string
  readonly bestCandidateValue: number
  readonly relativeErrorPct: number
  readonly verdict: 'NEAR_HIT' | 'CLEAR_FAILURE'
}

export interface GaugeUnificationBenchmarkRow {
  readonly modelName: string
  readonly log10PatiSalamScaleGeV: number | null
  readonly log10GutScaleGeV: number
  readonly inverseAlphaGut: number
  readonly couplingMissAtGut: number
  readonly insideWindow40To46: boolean
  readonly protonDecaySafeAbove1e15Point5: boolean
}

export interface GeometricCouplingCandidateRow {
  readonly label: string
  readonly numericValue: number
  readonly relativeErrorVsMinimalPsPct: number
  readonly status:
    | 'DYNAMICAL_FIXED_POINT'
    | 'INTEGER_COINCIDENCE_UNPROVED'
    | 'EXCLUDED_OUTSIDE_WINDOW'
  readonly rationale: string
}

export interface ProbeThreeResult {
  readonly modularSCovarianceError: number
  readonly modularTCovarianceError: number
  readonly departureRows: readonly GeometricDepartureFlavorRow[]
  readonly targetSummaries: readonly TargetMatchSummary[]
  readonly bareWeinbergAtExactOmega: readonly [number, number, number]
  readonly bareWeinbergAtExactI: readonly [number, number, number]
  readonly smTwoLoopMatrixVerificationError: number
  readonly unificationBenchmarks: readonly GaugeUnificationBenchmarkRow[]
  readonly couplingCandidates: readonly GeometricCouplingCandidateRow[]
}

// Exact Machacek-Vaughn 1-loop and 2-loop gauge beta coefficients from Lie-group Casimirs
interface MatterMultiplet {
  readonly multiplicity: number // number of Weyl fermions or complex scalars
  readonly isScalar: boolean
  readonly dimensions: readonly [number, number, number]
  readonly dynkinIndices: readonly [number, number, number]
  readonly quadraticCasimirs: readonly [number, number, number]
}

function computeTwoLoopGaugeBetas(
  adjointCasimirs: readonly [number, number, number],
  multiplets: readonly MatterMultiplet[],
): {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
} {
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

  for (const multiplet of multiplets) {
    const totalDimension =
      multiplet.dimensions[0] * multiplet.dimensions[1] * multiplet.dimensions[2]
    for (let i = 0; i < 3; i += 1) {
      const multiplicityInOtherGroups =
        multiplet.multiplicity * (totalDimension / multiplet.dimensions[i]!)
      const effectiveDynkin = multiplicityInOtherGroups * multiplet.dynkinIndices[i]!
      const c2G = adjointCasimirs[i]!
      const c2R = multiplet.quadraticCasimirs[i]!

      if (multiplet.isScalar) {
        b1[i] = b1[i]! + (1 / 3) * effectiveDynkin
        b2[i]![i] = b2[i]![i]! + effectiveDynkin * ((2 / 3) * c2G + 4 * c2R)
      } else {
        b1[i] = b1[i]! + (2 / 3) * effectiveDynkin
        b2[i]![i] = b2[i]![i]! + effectiveDynkin * ((10 / 3) * c2G + 2 * c2R)
      }

      for (let j = 0; j < 3; j += 1) {
        if (i === j) continue
        const c2Rj = multiplet.quadraticCasimirs[j]!
        b2[i]![j] = b2[i]![j]! + (multiplet.isScalar ? 4 : 2) * effectiveDynkin * c2Rj
      }
    }
  }

  return { oneLoop: b1, twoLoop: b2 }
}

function buildStandardModelBetas(): {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
  readonly matrixCheckError: number
} {
  // GUT-normalized U(1)_Y charge factor: T_1 = (3/5) Y^2, C_2(1) = (3/5) Y^2
  const yFactor = (hypercharge: number): number => (3 / 5) * hypercharge * hypercharge
  const smMultiplets: readonly MatterMultiplet[] = [
    // Q_L = (1, 2, 3), Y = 1/6, 3 generations
    {
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 2, 3],
      dynkinIndices: [yFactor(1 / 6), 0.5, 0.5],
      quadraticCasimirs: [yFactor(1 / 6), 3 / 4, 4 / 3],
    },
    // u_R^c = (1, 1, 3-bar), Y = -2/3, 3 generations
    {
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 1, 3],
      dynkinIndices: [yFactor(-2 / 3), 0, 0.5],
      quadraticCasimirs: [yFactor(-2 / 3), 0, 4 / 3],
    },
    // d_R^c = (1, 1, 3-bar), Y = 1/3, 3 generations
    {
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 1, 3],
      dynkinIndices: [yFactor(1 / 3), 0, 0.5],
      quadraticCasimirs: [yFactor(1 / 3), 0, 4 / 3],
    },
    // L_L = (1, 2, 1), Y = -1/2, 3 generations
    {
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 2, 1],
      dynkinIndices: [yFactor(-0.5), 0.5, 0],
      quadraticCasimirs: [yFactor(-0.5), 3 / 4, 0],
    },
    // e_R^c = (1, 1, 1), Y = 1, 3 generations
    {
      multiplicity: 3,
      isScalar: false,
      dimensions: [1, 1, 1],
      dynkinIndices: [yFactor(1), 0, 0],
      quadraticCasimirs: [yFactor(1), 0, 0],
    },
    // Higgs doublet H = (1, 2, 1), Y = 1/2, 1 complex scalar
    {
      multiplicity: 1,
      isScalar: true,
      dimensions: [1, 2, 1],
      dynkinIndices: [yFactor(0.5), 0.5, 0],
      quadraticCasimirs: [yFactor(0.5), 3 / 4, 0],
    },
  ]

  const computed = computeTwoLoopGaugeBetas([0, 2, 3], smMultiplets)
  const textbookOneLoop: readonly [number, number, number] = [41 / 10, -19 / 6, -7]
  const textbookTwoLoop: readonly (readonly [number, number, number])[] = [
    [199 / 50, 27 / 10, 44 / 5],
    [9 / 10, 35 / 6, 12],
    [11 / 10, 9 / 2, -26],
  ]

  let maximumError = 0
  for (let row = 0; row < 3; row += 1) {
    maximumError = Math.max(maximumError, Math.abs(computed.oneLoop[row]! - textbookOneLoop[row]!))
    for (let column = 0; column < 3; column += 1) {
      maximumError = Math.max(
        maximumError,
        Math.abs(computed.twoLoop[row]![column]! - textbookTwoLoop[row]![column]!),
      )
    }
  }
  return { ...computed, matrixCheckError: maximumError }
}

function buildPatiSalamBetas(
  bidoubletCount: number,
  includeLeftTriplet: boolean,
  use16HiggsInsteadOf126: boolean,
): {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
} {
  // Ordering: [SU(2)_R, SU(2)_L, SU(4)_C]
  // Adjoint Casimirs: [2, 2, 4]
  // SU(4): T(4) = 1/2, C_2(4) = 15/8; T(10) = 3, C_2(10) = 9/2
  // SU(2): T(2) = 1/2, C_2(2) = 3/4; T(3) = 2, C_2(3) = 2
  const multiplets: MatterMultiplet[] = [
    // 3 generations of (1, 2, 4) + (2, 1, 4-bar)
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
    // Complex bidoublet(s) Phi = (2, 2, 1) (multiplicity 0.5 models real bidoublet)
    {
      multiplicity: bidoubletCount,
      isScalar: true,
      dimensions: [2, 2, 1],
      dynkinIndices: [0.5, 0.5, 0],
      quadraticCasimirs: [3 / 4, 3 / 4, 0],
    },
  ]

  if (use16HiggsInsteadOf126) {
    // chi_R = (2, 1, 4) from 16_H
    multiplets.push({
      multiplicity: 1,
      isScalar: true,
      dimensions: [2, 1, 4],
      dynkinIndices: [0.5, 0, 0.5],
      quadraticCasimirs: [3 / 4, 0, 15 / 8],
    })
  } else {
    // Delta_R = (3, 1, 10) from 126_H
    multiplets.push({
      multiplicity: 1,
      isScalar: true,
      dimensions: [3, 1, 10],
      dynkinIndices: [2, 0, 3],
      quadraticCasimirs: [2, 0, 9 / 2],
    })
    if (includeLeftTriplet) {
      // Delta_L = (1, 3, 10) for D-parity symmetric Pati-Salam
      multiplets.push({
        multiplicity: 1,
        isScalar: true,
        dimensions: [1, 3, 10],
        dynkinIndices: [0, 2, 3],
        quadraticCasimirs: [0, 2, 9 / 2],
      })
    }
  }

  return computeTwoLoopGaugeBetas([2, 2, 4], multiplets)
}

function integrateTwoLoopRge(
  initialInverseAlpha: readonly [number, number, number],
  deltaT: number,
  oneLoop: readonly [number, number, number],
  twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ],
  steps = 400,
): [number, number, number] {
  const derivative = (y: readonly [number, number, number]): [number, number, number] => {
    const out: [number, number, number] = [0, 0, 0]
    for (let i = 0; i < 3; i += 1) {
      let twoLoopSum = 0
      for (let j = 0; j < 3; j += 1) {
        twoLoopSum += twoLoop[i]![j]! / y[j]!
      }
      out[i] = -oneLoop[i]! / (2 * Math.PI) - twoLoopSum / (8 * Math.PI * Math.PI)
    }
    return out
  }

  let current: [number, number, number] = [
    initialInverseAlpha[0],
    initialInverseAlpha[1],
    initialInverseAlpha[2],
  ]
  const h = deltaT / steps
  for (let step = 0; step < steps; step += 1) {
    const k1 = derivative(current)
    const k2 = derivative([
      current[0] + 0.5 * h * k1[0],
      current[1] + 0.5 * h * k1[1],
      current[2] + 0.5 * h * k1[2],
    ])
    const k3 = derivative([
      current[0] + 0.5 * h * k2[0],
      current[1] + 0.5 * h * k2[1],
      current[2] + 0.5 * h * k2[2],
    ])
    const k4 = derivative([
      current[0] + h * k3[0],
      current[1] + h * k3[1],
      current[2] + h * k3[2],
    ])
    current = [
      current[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      current[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      current[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    ]
  }
  return current
}

function solvePatiSalamUnification(
  modelName: string,
  initialSmInverseAlpha: readonly [number, number, number],
  smBetas: ReturnType<typeof buildStandardModelBetas>,
  psBetas: ReturnType<typeof buildPatiSalamBetas>,
): GaugeUnificationBenchmarkRow {
  const log10Mz = Math.log10(EMPIRICAL_ANCHORS.zBosonMassGeV)

  const evaluateAtLog10Mps = (
    log10Mps: number,
  ): {
    readonly log10Mgut: number
    readonly alphaGutInverse: number
    readonly residual2RMinus2L: number
  } => {
    const deltaTSm = (log10Mps - log10Mz) * Math.LN10
    const atMpsSm = integrateTwoLoopRge(
      initialSmInverseAlpha,
      deltaTSm,
      smBetas.oneLoop,
      smBetas.twoLoop,
      200,
    )
    // Exact Spin(10) matching at M_PS: [alpha_2R^-1, alpha_2L^-1, alpha_4C^-1]
    const atMpsPs: [number, number, number] = [
      (5 / 3) * atMpsSm[0] - (2 / 3) * atMpsSm[2],
      atMpsSm[1],
      atMpsSm[2],
    ]
    // Find log10Mgut > log10Mps where alpha_2L^-1 === alpha_4C^-1
    let lowLog = log10Mps
    let highLog = 19.5
    for (let iteration = 0; iteration < 50; iteration += 1) {
      const midLog = 0.5 * (lowLog + highLog)
      const evolved = integrateTwoLoopRge(
        atMpsPs,
        (midLog - log10Mps) * Math.LN10,
        psBetas.oneLoop,
        psBetas.twoLoop,
        120,
      )
      // At M_PS, alpha_2L^-1 > alpha_4C^-1; above M_GUT, alpha_4C^-1 > alpha_2L^-1
      if (evolved[1] > evolved[2]) lowLog = midLog
      else highLog = midLog
    }
    const log10Mgut = 0.5 * (lowLog + highLog)
    const atMgut = integrateTwoLoopRge(
      atMpsPs,
      (log10Mgut - log10Mps) * Math.LN10,
      psBetas.oneLoop,
      psBetas.twoLoop,
      200,
    )
    return {
      log10Mgut,
      alphaGutInverse: 0.5 * (atMgut[1] + atMgut[2]),
      residual2RMinus2L: atMgut[0] - 0.5 * (atMgut[1] + atMgut[2]),
    }
  }

  // Scan log10Mps in [6, 17] to bracket sign change of residual2RMinus2L
  let bracketLow = 6.0
  let bracketHigh = 17.0
  let bestLogMps = 11.0
  let bestAbsResidual = Number.POSITIVE_INFINITY
  let previousLog = 6.0
  let previousResidual = evaluateAtLog10Mps(previousLog).residual2RMinus2L
  let foundBracket = false

  for (let index = 1; index <= 44; index += 1) {
    const candidateLog = 6.0 + index * 0.25
    const evaluation = evaluateAtLog10Mps(candidateLog)
    if (Math.abs(evaluation.residual2RMinus2L) < bestAbsResidual) {
      bestAbsResidual = Math.abs(evaluation.residual2RMinus2L)
      bestLogMps = candidateLog
    }
    if (!foundBracket && previousResidual * evaluation.residual2RMinus2L <= 0) {
      bracketLow = previousLog
      bracketHigh = candidateLog
      foundBracket = true
    }
    previousLog = candidateLog
    previousResidual = evaluation.residual2RMinus2L
  }

  let solvedLogMps = bestLogMps
  if (foundBracket) {
    let fLow = evaluateAtLog10Mps(bracketLow).residual2RMinus2L
    for (let iteration = 0; iteration < 45; iteration += 1) {
      const mid = 0.5 * (bracketLow + bracketHigh)
      const fMid = evaluateAtLog10Mps(mid).residual2RMinus2L
      if (fLow * fMid <= 0) {
        bracketHigh = mid
      } else {
        bracketLow = mid
        fLow = fMid
      }
    }
    solvedLogMps = 0.5 * (bracketLow + bracketHigh)
  }

  const finalPoint = evaluateAtLog10Mps(solvedLogMps)
  return {
    modelName,
    log10PatiSalamScaleGeV: solvedLogMps,
    log10GutScaleGeV: finalPoint.log10Mgut,
    inverseAlphaGut: finalPoint.alphaGutInverse,
    couplingMissAtGut: Math.abs(finalPoint.residual2RMinus2L),
    insideWindow40To46: finalPoint.alphaGutInverse >= 40 && finalPoint.alphaGutInverse <= 46,
    protonDecaySafeAbove1e15Point5: finalPoint.log10Mgut >= 15.5,
  }
}

export function runProbeThreeFlavorAndGaugeUnification(): ProbeThreeResult {
  // Verify live S and T modular covariance of Y^(2)_3(tau) at a generic point
  const testTau = makeComplex(0.27, 1.13)
  const yBase = evaluateGamma3TripletWeight2(testTau)
  const yT = evaluateGamma3TripletWeight2(addComplex(testTau, COMPLEX_ONE))
  const omegaComplex = makeComplex(-0.5, 0.5 * Math.sqrt(3))
  const omegaConj = conjugateComplex(omegaComplex)
  const expectedYT: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    yBase[0],
    multiplyComplex(omegaComplex, yBase[1]),
    multiplyComplex(omegaConj, yBase[2]),
  ]
  const tError = Math.max(
    absoluteComplex(subtractComplex(yT[0], expectedYT[0])),
    absoluteComplex(subtractComplex(yT[1], expectedYT[1])),
    absoluteComplex(subtractComplex(yT[2], expectedYT[2])),
  )

  const minusOneOverTau = divideComplex(makeComplex(-1, 0), testTau)
  const yS = evaluateGamma3TripletWeight2(minusOneOverTau)
  const tauSquared = multiplyComplex(testTau, testTau)
  const rhoS = (
    input: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
  ): readonly [ComplexNumber, ComplexNumber, ComplexNumber] => {
    const oneThird = 1 / 3
    const twoThirds = 2 / 3
    return [
      addComplex(
        addComplex(scaleComplex(input[0], -oneThird), scaleComplex(input[1], twoThirds)),
        scaleComplex(input[2], twoThirds),
      ),
      addComplex(
        addComplex(scaleComplex(input[0], twoThirds), scaleComplex(input[1], -oneThird)),
        scaleComplex(input[2], twoThirds),
      ),
      addComplex(
        addComplex(scaleComplex(input[0], twoThirds), scaleComplex(input[1], twoThirds)),
        scaleComplex(input[2], -oneThird),
      ),
    ]
  }
  const rotatedS = rhoS(yBase)
  const expectedYS: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    multiplyComplex(tauSquared, rotatedS[0]),
    multiplyComplex(tauSquared, rotatedS[1]),
    multiplyComplex(tauSquared, rotatedS[2]),
  ]
  const sError = Math.max(
    absoluteComplex(subtractComplex(yS[0], expectedYS[0])),
    absoluteComplex(subtractComplex(yS[1], expectedYS[1])),
    absoluteComplex(subtractComplex(yS[2], expectedYS[2])),
  )

  const tauOmega = makeComplex(0.5, 0.5 * Math.sqrt(3))
  const tauI = makeComplex(0, 1)
  const exactOmegaAngles = evaluateBareWeinbergPmnsAngles(tauOmega)
  const exactIAngles = evaluateBareWeinbergPmnsAngles(tauI)

  const targetMuOverTau = EMPIRICAL_ANCHORS.muonMassGeV / EMPIRICAL_ANCHORS.tauMassGeV
  const targetElectronOverMuon = EMPIRICAL_ANCHORS.electronMassGeV / EMPIRICAL_ANCHORS.muonMassGeV
  const targetCabibbo = EMPIRICAL_ANCHORS.cabibboSinTheta
  const targetSinSq13 = EMPIRICAL_ANCHORS.pmnsSinSquaredTheta13
  const targetSinSq12 = EMPIRICAL_ANCHORS.pmnsSinSquaredTheta12
  const targetSinSq23 = EMPIRICAL_ANCHORS.pmnsSinSquaredTheta23

  const pctError = (predicted: number, target: number): number =>
    ((predicted - target) / target) * 100

  const epsilons: readonly (readonly [string, number])[] = [
    ['1/18', 1 / 18],
    ['1/24', 1 / 24],
    ['1/36', 1 / 36],
    ['1/72', 1 / 72],
    ['1/sqrt(18)', 1 / Math.sqrt(18)],
    ['1/sqrt(24)', 1 / Math.sqrt(24)],
  ]

  const departureRows: GeometricDepartureFlavorRow[] = epsilons.map(([label, epsilonValue]) => {
    const tauNearOmega = makeComplex(tauOmega.real, tauOmega.imaginary + epsilonValue)
    const tauNearI = makeComplex(tauI.real, tauI.imaginary + epsilonValue)
    const cayleyOmega = absoluteComplex(
      divideComplex(
        subtractComplex(tauNearOmega, tauOmega),
        subtractComplex(tauNearOmega, conjugateComplex(tauOmega)),
      ),
    )
    const cayleyI = absoluteComplex(
      divideComplex(
        subtractComplex(tauNearI, tauI),
        subtractComplex(tauNearI, conjugateComplex(tauI)),
      ),
    )
    const anglesAtOmega = evaluateBareWeinbergPmnsAngles(tauNearOmega)
    const anglesAtI = evaluateBareWeinbergPmnsAngles(tauNearI)
    return {
      epsilonLabel: label,
      epsilonValue,
      epsilonSquared: epsilonValue * epsilonValue,
      cayleySpurionAtOmega: cayleyOmega,
      cayleySpurionAtI: cayleyI,
      residualMuOverTauFromEpsilonPct: pctError(epsilonValue, targetMuOverTau),
      residualElectronOverMuonFromEpsilonSqPct: pctError(
        epsilonValue * epsilonValue,
        targetElectronOverMuon,
      ),
      residualCabibboFromEpsilonPct: pctError(epsilonValue, targetCabibbo),
      residualSinSq13FromEpsilonPct: pctError(epsilonValue, targetSinSq13),
      bareWeinbergAtOmegaSinSq13: anglesAtOmega.sinSquaredTheta13,
      bareWeinbergAtOmegaSinSq12: anglesAtOmega.sinSquaredTheta12,
      bareWeinbergAtOmegaSinSq23: anglesAtOmega.sinSquaredTheta23,
      bareWeinbergAtOmegaResidualsPct: [
        pctError(anglesAtOmega.sinSquaredTheta13, targetSinSq13),
        pctError(anglesAtOmega.sinSquaredTheta12, targetSinSq12),
        pctError(anglesAtOmega.sinSquaredTheta23, targetSinSq23),
      ],
      bareWeinbergAtISinSq13: anglesAtI.sinSquaredTheta13,
      bareWeinbergAtISinSq12: anglesAtI.sinSquaredTheta12,
      bareWeinbergAtISinSq23: anglesAtI.sinSquaredTheta23,
    }
  })

  // Unbiased best-candidate check across natural epsilon, epsilon^2, and Cayley spurions (deduplicated)
  const scalarCandidates: (readonly [string, number])[] = []
  const seenValues: number[] = []
  const pushUniqueCandidate = (label: string, value: number): void => {
    if (seenValues.some((existing) => Math.abs(existing - value) < 1e-12)) return
    seenValues.push(value)
    scalarCandidates.push([label, value])
  }
  for (const row of departureRows) {
    pushUniqueCandidate(`eps = ${row.epsilonLabel}`, row.epsilonValue)
  }
  for (const row of departureRows) {
    pushUniqueCandidate(`eps^2 = (${row.epsilonLabel})^2`, row.epsilonSquared)
    pushUniqueCandidate(`|u_omega(${row.epsilonLabel})|`, row.cayleySpurionAtOmega)
    pushUniqueCandidate(`|u_i(${row.epsilonLabel})|`, row.cayleySpurionAtI)
    pushUniqueCandidate(`|u_omega(${row.epsilonLabel})|^2`, row.cayleySpurionAtOmega ** 2)
  }

  const findBestScalar = (
    observable: string,
    target: number,
    pool: readonly (readonly [string, number])[],
  ): TargetMatchSummary => {
    let bestLabel = ''
    let bestValue = 0
    let bestAbsPct = Number.POSITIVE_INFINITY
    let bestSignedPct = 0
    for (const [label, value] of pool) {
      const signed = pctError(value, target)
      if (Math.abs(signed) < bestAbsPct) {
        bestAbsPct = Math.abs(signed)
        bestSignedPct = signed
        bestLabel = label
        bestValue = value
      }
    }
    return {
      observable,
      pdg2026Value: target,
      bestCandidateLabel: bestLabel,
      bestCandidateValue: bestValue,
      relativeErrorPct: bestSignedPct,
      verdict: bestAbsPct <= 10 ? 'NEAR_HIT' : 'CLEAR_FAILURE',
    }
  }

  const bareWeinberg13Pool = [
    ...departureRows.map(
      (row) => [`bare M_nu(omega + i*${row.epsilonLabel})`, row.bareWeinbergAtOmegaSinSq13] as const,
    ),
    ...departureRows.map(
      (row) => [`bare M_nu(i + i*${row.epsilonLabel})`, row.bareWeinbergAtISinSq13] as const,
    ),
  ]
  const bareWeinberg12Pool = [
    ...departureRows.map(
      (row) => [`bare M_nu(omega + i*${row.epsilonLabel})`, row.bareWeinbergAtOmegaSinSq12] as const,
    ),
    ...departureRows.map(
      (row) => [`bare M_nu(i + i*${row.epsilonLabel})`, row.bareWeinbergAtISinSq12] as const,
    ),
  ]
  const bareWeinberg23Pool = [
    ...departureRows.map(
      (row) => [`bare M_nu(omega + i*${row.epsilonLabel})`, row.bareWeinbergAtOmegaSinSq23] as const,
    ),
    ...departureRows.map(
      (row) => [`bare M_nu(i + i*${row.epsilonLabel})`, row.bareWeinbergAtISinSq23] as const,
    ),
  ]

  const targetSummaries: TargetMatchSummary[] = [
    findBestScalar('m_mu / m_tau', targetMuOverTau, scalarCandidates),
    findBestScalar('m_e / m_mu', targetElectronOverMuon, scalarCandidates),
    findBestScalar('sin(theta_C) = |V_us|', targetCabibbo, scalarCandidates),
    findBestScalar('sin^2(theta_13) [scalar eps]', targetSinSq13, scalarCandidates),
    findBestScalar('sin^2(theta_13) [bare A_4 M_nu]', targetSinSq13, bareWeinberg13Pool),
    findBestScalar('sin^2(theta_12) [bare A_4 M_nu]', targetSinSq12, bareWeinberg12Pool),
    findBestScalar('sin^2(theta_23) [bare A_4 M_nu]', targetSinSq23, bareWeinberg23Pool),
  ]

  // Part 3B: Exact 2-loop Spin(10) -> G_PS -> G_SM unification
  const smBetas = buildStandardModelBetas()
  const alpha1InverseMz =
    (3 / 5) *
    EMPIRICAL_ANCHORS.fineStructureInverseAtZ *
    (1 - EMPIRICAL_ANCHORS.weakMixingSinSquaredMsBarAtZ)
  const alpha2InverseMz =
    EMPIRICAL_ANCHORS.fineStructureInverseAtZ * EMPIRICAL_ANCHORS.weakMixingSinSquaredMsBarAtZ
  const alpha3InverseMz = 1 / EMPIRICAL_ANCHORS.strongCouplingAtZ
  const initialSmInverseAlpha: readonly [number, number, number] = [
    alpha1InverseMz,
    alpha2InverseMz,
    alpha3InverseMz,
  ]

  // Direct SM -> SU(5) negative control (where alpha_1^-1 = alpha_2^-1, measure alpha_3^-1 miss)
  const log10Mz = Math.log10(EMPIRICAL_ANCHORS.zBosonMassGeV)
  let lowSu5 = 12.0
  let highSu5 = 17.0
  for (let iteration = 0; iteration < 50; iteration += 1) {
    const mid = 0.5 * (lowSu5 + highSu5)
    const evolved = integrateTwoLoopRge(
      initialSmInverseAlpha,
      (mid - log10Mz) * Math.LN10,
      smBetas.oneLoop,
      smBetas.twoLoop,
      200,
    )
    if (evolved[0] > evolved[1]) lowSu5 = mid
    else highSu5 = mid
  }
  const su5LogScale = 0.5 * (lowSu5 + highSu5)
  const atSu5 = integrateTwoLoopRge(
    initialSmInverseAlpha,
    (su5LogScale - log10Mz) * Math.LN10,
    smBetas.oneLoop,
    smBetas.twoLoop,
    250,
  )

  const minimalComplexPs = solvePatiSalamUnification(
    'Spin(10) -> G_PS -> G_SM [complex Phi(1,2,2) + Delta_R(10,1,3)]',
    initialSmInverseAlpha,
    smBetas,
    buildPatiSalamBetas(1, false, false),
  )
  const minimalRealPs = solvePatiSalamUnification(
    'Spin(10) -> G_PS -> G_SM [real Phi(1,2,2) + Delta_R(10,1,3)]',
    initialSmInverseAlpha,
    smBetas,
    buildPatiSalamBetas(0.5, false, false),
  )
  const dParityPs = solvePatiSalamUnification(
    'Spin(10) -> G_PS(D-parity) -> G_SM [Phi + Delta_L + Delta_R]',
    initialSmInverseAlpha,
    smBetas,
    buildPatiSalamBetas(1, true, false),
  )
  const spinor16Ps = solvePatiSalamUnification(
    'Spin(10) -> G_PS -> G_SM [complex Phi(1,2,2) + chi_R(4,1,2)]',
    initialSmInverseAlpha,
    smBetas,
    buildPatiSalamBetas(1, false, true),
  )

  const directSu5Control: GaugeUnificationBenchmarkRow = {
    modelName: 'Direct SM -> SU(5) (negative control: fails unification)',
    log10PatiSalamScaleGeV: null,
    log10GutScaleGeV: su5LogScale,
    inverseAlphaGut: 0.5 * (atSu5[0] + atSu5[1]),
    couplingMissAtGut: Math.abs(atSu5[2] - 0.5 * (atSu5[0] + atSu5[1])),
    insideWindow40To46: 0.5 * (atSu5[0] + atSu5[1]) >= 40 && 0.5 * (atSu5[0] + atSu5[1]) <= 46,
    protonDecaySafeAbove1e15Point5: su5LogScale >= 15.5,
  }

  const unificationBenchmarks: GaugeUnificationBenchmarkRow[] = [
    minimalComplexPs,
    minimalRealPs,
    dParityPs,
    spinor16Ps,
    directSu5Control,
  ]

  const referenceAlphaGutInverse = minimalComplexPs.inverseAlphaGut

  const couplingCandidates: GeometricCouplingCandidateRow[] = [
    {
      label: 'Villain Z_N / U(1) self-dual point alpha_sd^-1 = 2',
      numericValue: 2,
      relativeErrorVsMinimalPsPct: pctError(2, referenceAlphaGutInverse),
      status: 'DYNAMICAL_FIXED_POINT',
      rationale:
        'Genuine electric-magnetic self-dual fixed point of 4D Abelian lattice gauge theory, but 21x too strong relative to physical alpha_GUT^-1 ~ 42-46.',
    },
    {
      label: 'D_4 coordination / |2T| = 24',
      numericValue: 24,
      relativeErrorVsMinimalPsPct: pctError(24, referenceAlphaGutInverse),
      status: 'EXCLUDED_OUTSIDE_WINDOW',
      rationale:
        'Native 24-cell coordination and |SL(2,3)| order; far below the physical (40, 46) unification band.',
    },
    {
      label: '|Phi(E_8)| / 6 = 40',
      numericValue: 40,
      relativeErrorVsMinimalPsPct: pctError(40, referenceAlphaGutInverse),
      status: 'INTEGER_COINCIDENCE_UNPROVED',
      rationale:
        'Sits at the bottom edge of (40, 46), with zero dynamical derivation connecting E_8 root counts to MS-bar alpha_GUT^-1.',
    },
    {
      label: '|Phi(D_4)| + 18 cusp branching = 42',
      numericValue: 42,
      relativeErrorVsMinimalPsPct: pctError(42, referenceAlphaGutInverse),
      status: 'INTEGER_COINCIDENCE_UNPROVED',
      rationale:
        'Lands squarely inside (40, 46) near minimal Spin(10) alpha_GUT^-1, yet has no proved dynamical RG attractor mechanism.',
    },
    {
      label: 'dim(Spin(10)) = 45',
      numericValue: 45,
      relativeErrorVsMinimalPsPct: pctError(45, referenceAlphaGutInverse),
      status: 'INTEGER_COINCIDENCE_UNPROVED',
      rationale:
        'Adjoint dimension of Spin(10); sits near the top of (40, 46) without a derived lattice-to-MS-bar dynamical fixed point.',
    },
    {
      label: '2 x |Phi(D_4)| = 48',
      numericValue: 48,
      relativeErrorVsMinimalPsPct: pctError(48, referenceAlphaGutInverse),
      status: 'EXCLUDED_OUTSIDE_WINDOW',
      rationale:
        'Doubled 24-cell coordination exceeds the physical 2-loop non-SUSY Spin(10) window (40, 46).',
    },
  ]

  return {
    modularSCovarianceError: sError,
    modularTCovarianceError: tError,
    departureRows,
    targetSummaries,
    bareWeinbergAtExactOmega: [
      exactOmegaAngles.sinSquaredTheta13,
      exactOmegaAngles.sinSquaredTheta12,
      exactOmegaAngles.sinSquaredTheta23,
    ],
    bareWeinbergAtExactI: [
      exactIAngles.sinSquaredTheta13,
      exactIAngles.sinSquaredTheta12,
      exactIAngles.sinSquaredTheta23,
    ],
    smTwoLoopMatrixVerificationError: smBetas.matrixCheckError,
    unificationBenchmarks,
    couplingCandidates,
  }
}

// =================================================================================================
// 5. PROBE 4: HONEST UNIFIED 6-WALL ARCHITECTURE SCORECARD (U_ext vs BARE U_0)
// =================================================================================================

export type WallStatus =
  | 'OBSTRUCTED_OR_OPEN'
  | 'CLOSED_AT_CUTOFF'
  | 'NARROWED_TO_FINITE_OR_CONDITIONAL'
  | 'STILL_OPEN'

export interface ArchitectureWallScore {
  readonly wallId: number
  readonly wallName: string
  readonly bareU0Status: WallStatus
  readonly unifiedUExtStatus: WallStatus
  readonly whatChangesUnderUExt: string
  readonly whatStillRefusesToClose: string
}

export interface ProbeFourResult {
  readonly walls: readonly ArchitectureWallScore[]
  readonly summaryCounts: {
    readonly closedAtCutoff: number
    readonly narrowed: number
    readonly stillOpen: number
  }
}

export function runProbeFourArchitectureScorecard(
  probeOne: ProbeOneResult,
  probeTwo: ProbeTwoResult,
  probeThree: ProbeThreeResult,
): ProbeFourResult {
  const crabRow = probeOne.cutoffRows.find((row) => row.label.includes('Crab'))!
  const qcdRow = probeOne.scaleDepthRows[0]!
  const minimalPs = probeThree.unificationBenchmarks[0]!
  const crabBound = probeTwo.boundComparisons[0]!

  const walls: readonly ArchitectureWallScore[] = [
    {
      wallId: 1,
      wallName: 'Lorentz symmetry and 1-loop Crab / birefringence bounds',
      bareU0Status: 'OBSTRUCTED_OR_OPEN',
      unifiedUExtStatus: 'NARROWED_TO_FINITE_OR_CONDITIONAL',
      whatChangesUnderUExt: `Tree-level D_4 isotropy suppresses Crab anisotropy to ${crabRow.d4Anisotropy.toExponential(2)} (${crabRow.d4ImprovementFactor.toExponential(1)}x cleaner than Z^4). Aperiodic W(F_4)+Hurwitz clocking reverses with ${probeTwo.totalExactReversalDifferences} error, zeroes Sym^2_0 and Sym^4_0 every 12 beats, erodes Sym^6_0, and lowers Crab Compton-window 1-loop splitting to ${crabBound.aperiodicTimeAveragedOneLoopEstimate.toExponential(2)} (${crabBound.aperiodicMarginFactor.toExponential(1)}x below 1e-15).`,
      whatStillRefusesToClose:
        'Non-perturbative all-order 4D Lorentz RG, local N=1 UV-loop protection without internal 12-state A_4 frame superposition, and finite-bit compression of SO(4; Z[1/5]) without multi-dock phase-locking.',
    },
    {
      wallId: 2,
      wallName: 'Dynamical non-Abelian gauge fields and chiral fermions',
      bareU0Status: 'OBSTRUCTED_OR_OPEN',
      unifiedUExtStatus: 'CLOSED_AT_CUTOFF',
      whatChangesUnderUExt: `Unified Spin(4) x Spin(10) edge register restores exact 2T spinors, exact W_2 subset SU(3) gauge covariance (covDiff=${probeOne.activeLinkGaugeCovarianceDifferences}), exact unitarity, and anomaly-free 16-Weyl matter at a = l_Pl while reducing to bare U_0 with ${probeOne.totalReductionDifferences} diff at trivial links.`,
      whatStillRefusesToClose:
        'Infinite-volume unquenched 3+1D continuum chiral gauge measure j_eta across rough gauge orbits and zero-input analytic QCD hadronization.',
    },
    {
      wallId: 3,
      wallName: 'Yang-Mills mass gap (a -> 0+ vs physical fixed cutoff a = l_Pl)',
      bareU0Status: 'OBSTRUCTED_OR_OPEN',
      unifiedUExtStatus: 'NARROWED_TO_FINITE_OR_CONDITIONAL',
      whatChangesUnderUExt: `Treating a = l_Pl as a physical cutoff replaces the k -> infinity continuum-limit demand with a strictly finite ${qcdRow.stepsFromPlanckMass.toFixed(2)} b=2 RG blocking steps (${qcdRow.stepsFromReducedPlanckMass.toFixed(2)} from M_Pl,red) down to Lambda_QCD = 0.210 GeV.`,
      whatStillRefusesToClose:
        'Does NOT solve the mathematical Clay Millennium problem (a -> 0+ limit), and even at finite k ~ 65 an analytic proof across the non-perturbative SU(3) crossover window beta in [0.635, 857] remains open.',
    },
    {
      wallId: 4,
      wallName: 'Nonlinear quantum gravity and dynamical spacetime geometry',
      bareU0Status: 'OBSTRUCTED_OR_OPEN',
      unifiedUExtStatus: 'NARROWED_TO_FINITE_OR_CONDITIONAL',
      whatChangesUnderUExt:
        'Promotes bare fixed-background links into Spin(4) = 2T_L x 2T_R gravitational spin-connection variables on 24-cell faces with built-in a = l_Pl UV finiteness and O((E/M_Pl)^4) graviton dispersion isotropy.',
      whatStillRefusesToClose:
        'Deriving full nonlinear diffeomorphism-invariant Einstein-Hilbert dynamics, coupled quantum metric backreaction, and dynamical black hole Page-curve evaporation directly from U_ext without prescribing Regge or EPRL action weights.',
    },
    {
      wallId: 5,
      wallName: 'Flavor masses, mixing angles, Higgs VEV, and UV gauge coupling',
      bareU0Status: 'OBSTRUCTED_OR_OPEN',
      unifiedUExtStatus: 'STILL_OPEN',
      whatChangesUnderUExt: `2-loop Spin(10) -> G_PS -> G_SM unifies cleanly at log10(M_PS)=${minimalPs.log10PatiSalamScaleGeV?.toFixed(2)}, log10(M_GUT)=${minimalPs.log10GutScaleGeV.toFixed(2)}, alpha_GUT^-1=${minimalPs.inverseAlphaGut.toFixed(2)}, and Gamma_3 = A_4/2T modular symmetry organizes three generations structurally.`,
      whatStillRefusesToClose:
        'Zero-parameter geometric departures epsilon in {1/18..1/sqrt(24)} fail to match all 6 PDG flavor targets simultaneously (m_e/m_mu and bare M_nu PMNS angles miss cleanly), no dynamical UV attractor derives alpha_GUT^-1 ~ 43 from D_4 integers, and v = 246.22 GeV remains unselected.',
    },
    {
      wallId: 6,
      wallName: 'Cosmological constant and primordial low-entropy initial state',
      bareU0Status: 'OBSTRUCTED_OR_OPEN',
      unifiedUExtStatus: 'STILL_OPEN',
      whatChangesUnderUExt: `Exponential {3,4,3,4} cusp growth 18^D accommodates M_Pl^2/Lambda_0 = ${probeOne.planckSqOverLambda.toExponential(2)} in just D_Lambda = ${probeOne.cuspDepthFromLambda.toFixed(2)} hops (and M_Pl^4/rho_Lambda in ${probeOne.cuspDepthFromRhoLambda.toFixed(2)}, with 18^97 < 10^122 < 18^98).`,
      whatStillRefusesToClose:
        'Accommodating the scale in <100 hops does NOT dynamically select D_Lambda ~ 97-98 over any other cusp depth, nor does U_ext derive the inflaton potential or low-entropy initial boundary condition.',
    },
  ]

  const closedAtCutoff = walls.filter((w) => w.unifiedUExtStatus === 'CLOSED_AT_CUTOFF').length
  const narrowed = walls.filter(
    (w) => w.unifiedUExtStatus === 'NARROWED_TO_FINITE_OR_CONDITIONAL',
  ).length
  const stillOpen = walls.filter((w) => w.unifiedUExtStatus === 'STILL_OPEN').length

  return {
    walls,
    summaryCounts: { closedAtCutoff, narrowed, stillOpen },
  }
}

export interface MinimalExtensionUnificationLabReport {
  readonly probeOne: ProbeOneResult
  readonly probeTwo: ProbeTwoResult
  readonly probeThree: ProbeThreeResult
  readonly probeFour: ProbeFourResult
}

export function runMinimalExtensionUnificationLab(): MinimalExtensionUnificationLabReport {
  const probeOne = runProbeOneUnifiedLinkAndCutoff()
  const probeTwo = runProbeTwoAperiodicClocking()
  const probeThree = runProbeThreeFlavorAndGaugeUnification()
  const probeFour = runProbeFourArchitectureScorecard(probeOne, probeTwo, probeThree)
  return { probeOne, probeTwo, probeThree, probeFour }
}
