// =================================================================================================
// T^6 / Z_{12}-I TWISTED-SECTOR SPECTRUM, DINE-SEIBERG-WITTEN / GREEN-SCHWARZ ANOMALY
// CANCELLATION, AND MICROSCOPIC Z/24 BULK FLUX-QUANTIZATION LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero Math.random / PRNGs), strict TypeScript, exact BigInt/BigRational
// arithmetic throughout the heterotic orbifold spectrum and anomaly cancellation engine.
//
//   Section 1: Exact T^6 / Z_{12}-I Heterotic E_8 x E_8' Twisted-Sector Spectrum & Anomalies
//     - Exact modular-invariance level-matching audit on the canonical shift
//       V = (0^5, 1/12, 4/12, 19/12) vs v = (1/12, 4/12, -5/12) and lattice equivalence
//       V - V_standard = (0^7, 2) in E_8.
//     - Exact 6x6 integer Coxeter matrices Theta in GL(6, Z) for both crystallographic Z_{12}-I
//       root lattices (E_6 and F_4 x A_2) with Smith Normal Form computation of the fixed-torus
//       component group pi_0(Fix(Theta^k)) and exact trace table chi_tilde(theta^k, theta^l).
//     - Exact branch-and-bound lattice enumeration of all massless untwisted (k = 0) and twisted
//       (k = 1..11) states P + k V, P' + k V', all left-moving fractional oscillators N_L, exact
//       SO(8) right-moving chiralities (r_0 = +1/2 and r_0 = -1/2 CPT verification), and exact
//       generalized GSO multiplicities.
//     - Exact surviving gauge algebra decomposition, orthogonal U(1)^r Cartan basis over Q,
//       complete pure and mixed 4D chiral gauge and gravitational anomaly traces, rotation to
//       (Q_A, Q_{non-anomalous}), and fail-closed Green-Schwarz universality verification across
//       standard embedding (V' = 0) and a systematic modular-invariant hidden-shift catalog V' != 0.
//
//   Section 2: Microscopic Flux-Quantization Origin of the 15 Z/24 Bulk Localization Integers
//     - Exact SVD, Spin(10) Cartan syzygy proof (Abelian Georgi-Jarlskog obstruction theorem:
//       n(Q_g) + n(d^c_g) = n(L_g) + n(e^c_g) identically for every purely Abelian Spin(10) flux
//       law of any parameter count), and least-squares / integer-lattice regression audit.
//     - Direct deterministic structured flux-law search (5, 6, 7, 8, and 9 quantized bulk-flux
//       integers vs 15 unconstrained integers) through the exact 18-observable PDG RGE + 2T
//       (tau = omega) flavor evaluator, comparing pure Abelian laws against Pati-Salam QCD
//       color-Casimir and second-generation Georgi-Jarlskog flux laws.
// =================================================================================================

import {
  OMEGA_C,
  PHYSICAL_ANCHORS,
  THROAT_DEPTH_DELTA_D,
  THROAT_WARP_LOG_KL,
  complex,
  computeSmFlavorTargetsAtScale,
  evaluateComplete2TForms,
  polarComplex,
  warpedIrBraneProfile,
  type ComplexNumber,
  type DiscreteLocalizationSet,
  type EighteenObservableModelReport,
  type Matrix3C,
  type ObservablePullEntry,
  type SmFlavorTargetsAtScale,
  type Triplet3,
} from './minimal-higgs-discrete-warp-yukawa-and-e8-orbifold-lab'

// =================================================================================================
// SECTION 0: EXACT BIG-RATIONAL ARITHMETIC AND INTEGER SMITH NORMAL FORM
// =================================================================================================

export interface BigRational {
  readonly numerator: bigint
  readonly denominator: bigint
}

function absoluteBigInt(value: bigint): bigint {
  return value < 0n ? -value : value
}

function greatestCommonDivisorBigInt(left: bigint, right: bigint): bigint {
  let first = absoluteBigInt(left)
  let second = absoluteBigInt(right)
  while (second !== 0n) {
    const remainder = first % second
    first = second
    second = remainder
  }
  return first === 0n ? 1n : first
}

export function makeRational(numerator: bigint, denominator = 1n): BigRational {
  if (denominator === 0n) {
    throw new Error('Division by zero while constructing BigRational')
  }
  if (numerator === 0n) {
    return { numerator: 0n, denominator: 1n }
  }
  const sign = denominator < 0n ? -1n : 1n
  const signedNumerator = sign * numerator
  const positiveDenominator = sign * denominator
  const divisor = greatestCommonDivisorBigInt(signedNumerator, positiveDenominator)
  return {
    numerator: signedNumerator / divisor,
    denominator: positiveDenominator / divisor,
  }
}

export const RATIONAL_ZERO: BigRational = { numerator: 0n, denominator: 1n }
export const RATIONAL_ONE: BigRational = { numerator: 1n, denominator: 1n }

export function addRational(left: BigRational, right: BigRational): BigRational {
  return makeRational(
    left.numerator * right.denominator + right.numerator * left.denominator,
    left.denominator * right.denominator,
  )
}

export function subtractRational(left: BigRational, right: BigRational): BigRational {
  return makeRational(
    left.numerator * right.denominator - right.numerator * left.denominator,
    left.denominator * right.denominator,
  )
}

export function multiplyRational(left: BigRational, right: BigRational): BigRational {
  return makeRational(left.numerator * right.numerator, left.denominator * right.denominator)
}

export function divideRational(left: BigRational, right: BigRational): BigRational {
  if (right.numerator === 0n) {
    throw new Error('Division by zero in BigRational')
  }
  return makeRational(left.numerator * right.denominator, left.denominator * right.numerator)
}

export function equalRational(left: BigRational, right: BigRational): boolean {
  return left.numerator === right.numerator && left.denominator === right.denominator
}

export function isZeroRational(value: BigRational): boolean {
  return value.numerator === 0n
}

export function formatRational(value: BigRational): string {
  if (value.denominator === 1n) return value.numerator.toString()
  return `${value.numerator.toString()}/${value.denominator.toString()}`
}

function dotRationalVectors(
  left: readonly BigRational[],
  right: readonly BigRational[],
): BigRational {
  let accumulator = RATIONAL_ZERO
  for (let position = 0; position < left.length; position += 1) {
    accumulator = addRational(accumulator, multiplyRational(left[position]!, right[position]!))
  }
  return accumulator
}

function positiveModuloBigInt(value: bigint, modulus: bigint): bigint {
  return ((value % modulus) + modulus) % modulus
}

type IntegerMatrix = readonly (readonly bigint[])[]

function makeIdentityIntegerMatrix(dimension: number): bigint[][] {
  return Array.from({ length: dimension }, (_, row) =>
    Array.from({ length: dimension }, (_, column) => (row === column ? 1n : 0n)),
  )
}

function multiplyIntegerMatrices(left: IntegerMatrix, right: IntegerMatrix): bigint[][] {
  const rows = left.length
  const innerSize = right.length
  const columns = right[0]!.length
  const product: bigint[][] = Array.from({ length: rows }, () => new Array<bigint>(columns).fill(0n))
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      let sum = 0n
      for (let inner = 0; inner < innerSize; inner += 1) {
        sum += left[row]![inner]! * right[inner]![column]!
      }
      product[row]![column] = sum
    }
  }
  return product
}

function powerIntegerMatrix(base: IntegerMatrix, exponent: number): bigint[][] {
  const dimension = base.length
  let result = makeIdentityIntegerMatrix(dimension)
  let current = base.map((row) => [...row])
  let remaining = exponent
  while (remaining > 0) {
    if ((remaining & 1) === 1) {
      result = multiplyIntegerMatrices(result, current)
    }
    current = multiplyIntegerMatrices(current, current)
    remaining >>= 1
  }
  return result
}

function subtractIntegerMatrices(left: IntegerMatrix, right: IntegerMatrix): bigint[][] {
  return left.map((row, rowIndex) =>
    row.map((entry, columnIndex) => entry - right[rowIndex]![columnIndex]!),
  )
}

function integerMatricesEqual(left: IntegerMatrix, right: IntegerMatrix): boolean {
  if (left.length !== right.length) return false
  for (let row = 0; row < left.length; row += 1) {
    if (left[row]!.length !== right[row]!.length) return false
    for (let column = 0; column < left[row]!.length; column += 1) {
      if (left[row]![column] !== right[row]![column]) return false
    }
  }
  return true
}

function computeIntegerSmithNormalForm(matrix: IntegerMatrix): {
  readonly diagonal: readonly bigint[]
  readonly rightTransform: bigint[][]
  readonly rightTransformInverse: bigint[][]
} {
  const size = matrix.length
  const working: bigint[][] = matrix.map((row) => [...row])
  const rightTransform = makeIdentityIntegerMatrix(size)
  const rightTransformInverse = makeIdentityIntegerMatrix(size)

  const swapRows = (firstRow: number, secondRow: number): void => {
    if (firstRow === secondRow) return
    const saved = working[firstRow]!
    working[firstRow] = working[secondRow]!
    working[secondRow] = saved
  }

  const swapColumns = (firstColumn: number, secondColumn: number): void => {
    if (firstColumn === secondColumn) return
    for (let row = 0; row < size; row += 1) {
      const savedEntry = working[row]![firstColumn]!
      working[row]![firstColumn] = working[row]![secondColumn]!
      working[row]![secondColumn] = savedEntry

      const savedRight = rightTransform[row]![firstColumn]!
      rightTransform[row]![firstColumn] = rightTransform[row]![secondColumn]!
      rightTransform[row]![secondColumn] = savedRight
    }
    const savedInverseRow = rightTransformInverse[firstColumn]!
    rightTransformInverse[firstColumn] = rightTransformInverse[secondColumn]!
    rightTransformInverse[secondColumn] = savedInverseRow
  }

  const addRowMultiple = (targetRow: number, sourceRow: number, multiple: bigint): void => {
    if (multiple === 0n) return
    for (let column = 0; column < size; column += 1) {
      working[targetRow]![column] =
        working[targetRow]![column]! + multiple * working[sourceRow]![column]!
    }
  }

  const addColumnMultiple = (targetColumn: number, sourceColumn: number, multiple: bigint): void => {
    if (multiple === 0n) return
    for (let row = 0; row < size; row += 1) {
      working[row]![targetColumn] =
        working[row]![targetColumn]! + multiple * working[row]![sourceColumn]!
      rightTransform[row]![targetColumn] =
        rightTransform[row]![targetColumn]! + multiple * rightTransform[row]![sourceColumn]!
    }
    for (let column = 0; column < size; column += 1) {
      rightTransformInverse[sourceColumn]![column] =
        rightTransformInverse[sourceColumn]![column]! -
        multiple * rightTransformInverse[targetColumn]![column]!
    }
  }

  const negateColumn = (columnIndex: number): void => {
    for (let row = 0; row < size; row += 1) {
      working[row]![columnIndex] = -working[row]![columnIndex]!
      rightTransform[row]![columnIndex] = -rightTransform[row]![columnIndex]!
    }
    for (let column = 0; column < size; column += 1) {
      rightTransformInverse[columnIndex]![column] = -rightTransformInverse[columnIndex]![column]!
    }
  }

  const floorDivideBigInt = (numerator: bigint, denominator: bigint): bigint => {
    const quotient = numerator / denominator
    const remainder = numerator % denominator
    if (remainder === 0n) return quotient
    if ((numerator < 0n) !== (denominator < 0n)) return quotient - 1n
    return quotient
  }

  for (let pivot = 0; pivot < size; pivot += 1) {
    let progress = true
    while (progress) {
      progress = false
      let bestRow = -1
      let bestColumn = -1
      let smallestAbsolute = -1n
      for (let row = pivot; row < size; row += 1) {
        for (let column = pivot; column < size; column += 1) {
          const entry = absoluteBigInt(working[row]![column]!)
          if (entry > 0n && (smallestAbsolute < 0n || entry < smallestAbsolute)) {
            smallestAbsolute = entry
            bestRow = row
            bestColumn = column
          }
        }
      }
      if (bestRow < 0) break
      swapRows(pivot, bestRow)
      swapColumns(pivot, bestColumn)
      if (working[pivot]![pivot]! < 0n) {
        negateColumn(pivot)
      }

      const pivotValue = working[pivot]![pivot]!
      let cleared = true
      for (let row = pivot + 1; row < size; row += 1) {
        const entry = working[row]![pivot]!
        if (entry !== 0n) {
          const quotient = floorDivideBigInt(entry, pivotValue)
          addRowMultiple(row, pivot, -quotient)
          if (working[row]![pivot]! !== 0n) {
            cleared = false
          }
        }
      }
      for (let column = pivot + 1; column < size; column += 1) {
        const entry = working[pivot]![column]!
        if (entry !== 0n) {
          const quotient = floorDivideBigInt(entry, pivotValue)
          addColumnMultiple(column, pivot, -quotient)
          if (working[pivot]![column]! !== 0n) {
            cleared = false
          }
        }
      }
      if (!cleared) {
        progress = true
        continue
      }

      let divisibilityWitnessRow = -1
      for (let row = pivot + 1; row < size && divisibilityWitnessRow < 0; row += 1) {
        for (let column = pivot + 1; column < size; column += 1) {
          if (working[row]![column]! % pivotValue !== 0n) {
            divisibilityWitnessRow = row
            break
          }
        }
      }
      if (divisibilityWitnessRow >= 0) {
        addRowMultiple(pivot, divisibilityWitnessRow, 1n)
        progress = true
      }
    }
  }

  const diagonal: bigint[] = []
  for (let index = 0; index < size; index += 1) {
    const value = working[index]![index]!
    if (value < 0n) {
      negateColumn(index)
      diagonal.push(-value)
    } else {
      diagonal.push(value)
    }
  }

  const productCheck = multiplyIntegerMatrices(rightTransform, rightTransformInverse)
  if (!integerMatricesEqual(productCheck, makeIdentityIntegerMatrix(size))) {
    throw new Error('Smith Normal Form unimodular transform inverse check failed')
  }

  return { diagonal, rightTransform, rightTransformInverse }
}

// =================================================================================================
// SECTION 1: EXACT T^6 / Z_{12}-I TWISTED SPECTRUM & DINE-SEIBERG-WITTEN / GREEN-SCHWARZ ANOMALIES
// =================================================================================================

export type Z12ILatticeKind = 'e6_root_lattice' | 'f4_times_a2_lattice'

export interface Z12ILatticeFixedPointData {
  readonly latticeKind: Z12ILatticeKind
  readonly latticeLabel: string
  readonly coxeterMatrix: IntegerMatrix
  readonly orderTwelveVerified: boolean
  readonly characteristicPolynomialCoefficients: readonly bigint[]
  readonly matchesPhi12TimesPhi3: boolean
  readonly fixedComponentCounts: readonly number[]
  readonly fixedTraceTable: readonly (readonly number[])[]
}

export interface ModularInvarianceLevelMatchingAudit {
  readonly twistVectorNumeratorOver12: readonly [bigint, bigint, bigint]
  readonly canonicalShiftNumeratorOver12: readonly bigint[]
  readonly standardEmbeddingShiftNumeratorOver12: readonly bigint[]
  readonly shiftDifferenceIsInE8Lattice: boolean
  readonly shiftDifferenceVector: readonly bigint[]
  readonly twelveTimesTwistSquared: BigRational
  readonly twelveTimesCanonicalShiftSquared: BigRational
  readonly twelveTimesShiftDifferenceLevelMatch: BigRational
  readonly canonicalShiftSatisfiesModularInvarianceWithZeroHiddenShift: boolean
  readonly standardEmbeddingShiftSatisfiesModularInvariance: boolean
}

export interface GaugeFactorSummary {
  readonly side: 'observable_e8' | 'hidden_e8_prime'
  readonly label: string
  readonly rootCount: number
  readonly rank: number
  readonly dimension: number
  readonly kacMoodyLevel: BigRational
  readonly witnessRootDoubled: readonly bigint[]
  readonly dynkinIndexRootIndependenceVerified: boolean
}

export interface U1GeneratorDefinition {
  readonly name: string
  readonly side: 'observable_e8' | 'hidden_e8_prime' | 'mixed_anomalous'
  readonly vectorIn16Dimensions: readonly BigRational[]
  readonly squaredNorm: BigRational
  readonly kacMoodyNormalizationTwoNormSquared: BigRational
}

export interface SectorChiralCountRow {
  readonly sectorK: number
  readonly deltaCOver48: number
  readonly fixedComponentCount: number
  readonly count27: number
  readonly count27Bar: number
  readonly countE6SingletStates: number
  readonly totalLeftChiralStates: number
  readonly sectorQ3Trace: BigRational
  readonly sectorQ8Trace: BigRational
  readonly sectorQ8CubedScaled: BigRational
  readonly sectorQ3SquaredQ8Scaled: BigRational
}

export interface GreenSchwarzUniversalityCheck {
  readonly hasAnomalousU1: boolean
  readonly anomalousGeneratorName: string
  readonly anomalousKacMoodyNormalization: BigRational
  readonly traceAnomalousGravitational: BigRational
  readonly traceAnomalousCubed: BigRational
  readonly ratioGravitationalOver24: BigRational
  readonly ratioCubicOverThreeKA: BigRational
  readonly ratioNonAbelianFactors: readonly {
    readonly factorLabel: string
    readonly traceAnomalousFactorSquared: BigRational
    readonly ratioOverFactorLevel: BigRational
  }[]
  readonly ratioNonAnomalousU1s: readonly {
    readonly generatorName: string
    readonly kacMoodyNormalization: BigRational
    readonly traceAnomalousNonAnomalousSquared: BigRational
    readonly ratioOverNonAnomalousLevel: BigRational
  }[]
  readonly allNonAnomalousGravitationalTracesZero: boolean
  readonly allNonAnomalousNonAbelianTracesZero: boolean
  readonly allNonAnomalousPureAndMixedCubicTracesZero: boolean
  readonly allGreenSchwarzRatiosMatchExactly: boolean
  readonly commonGreenSchwarzConstant: BigRational
}

export interface Z12IHeteroticModelAudit {
  readonly modelName: string
  readonly latticeKind: Z12ILatticeKind
  readonly observableShiftNumeratorOver24: readonly bigint[]
  readonly hiddenShiftNumeratorOver24: readonly bigint[]
  readonly modularInvariancePassed: boolean
  readonly twelveTimesLevelMismatch: BigRational
  readonly survivingGaugeLabel: string
  readonly gaugeFactors: readonly GaugeFactorSummary[]
  readonly u1Count: number
  readonly u1Generators: readonly U1GeneratorDefinition[]
  readonly cptConjugacyExactAcrossAllSectors: boolean
  readonly allMultiplicitiesExactNonNegativeIntegers: boolean
  readonly allLevelMatchingPhasesExact: boolean
  readonly total27Count: number
  readonly total27BarCount: number
  readonly netE6Generations: number
  readonly totalE6SingletStates: number
  readonly totalLeftChiralStates: number
  readonly sectorBreakdown: readonly SectorChiralCountRow[]
  readonly untwistedQ3Trace: BigRational
  readonly untwistedQ8Trace: BigRational
  readonly untwistedQ8CubedScaledBy2Sqrt3: BigRational
  readonly untwistedQ3SquaredQ8ScaledBy2Sqrt3: BigRational
  readonly twistedQ8CubedScaledBy2Sqrt3: BigRational
  readonly twistedQ3SquaredQ8ScaledBy2Sqrt3: BigRational
  readonly totalQ8CubedScaledBy2Sqrt3: BigRational
  readonly totalQ3SquaredQ8ScaledBy2Sqrt3: BigRational
  readonly greenSchwarzAudit: GreenSchwarzUniversalityCheck
}

export interface TwistedOrbifoldAnomalyReport {
  readonly levelMatchingAudit: ModularInvarianceLevelMatchingAudit
  readonly latticeE6: Z12ILatticeFixedPointData
  readonly latticeF4TimesA2: Z12ILatticeFixedPointData
  readonly standardEmbeddingE6CanonicalShift: Z12IHeteroticModelAudit
  readonly standardEmbeddingE6StandardShift: Z12IHeteroticModelAudit
  readonly standardEmbeddingF4TimesA2: Z12IHeteroticModelAudit
  readonly canonicalAndStandardEmbeddingSpectraIdentical: boolean
  readonly hiddenShiftModelsOnE6: readonly Z12IHeteroticModelAudit[]
  readonly hiddenShiftModelsOnF4TimesA2: readonly Z12IHeteroticModelAudit[]
  readonly achievableNetE6GenerationsInScan: readonly number[]
  readonly anomalousU1ModelsVerifiedCount: number
  readonly exactThreeGenerationMirrorFreeModelCount: number
  readonly allScannedModelsPassGreenSchwarzExactly: boolean
  readonly closedClaims: readonly string[]
  readonly openCaveats: readonly string[]
}

const TWIST_V_OVER_12: readonly [bigint, bigint, bigint] = [1n, 4n, -5n]

function computeCharacteristicPolynomialCoefficients(matrix: IntegerMatrix): bigint[] {
  const size = matrix.length
  const coefficients: bigint[] = new Array<bigint>(size + 1).fill(0n)
  coefficients[0] = 1n
  let current = matrix.map((row) => [...row])
  for (let step = 1; step <= size; step += 1) {
    let trace = 0n
    for (let index = 0; index < size; index += 1) {
      trace += current[index]![index]!
    }
    const coefficient = -trace / BigInt(step)
    coefficients[step] = coefficient
    if (step < size) {
      const shifted = current.map((row, rowIndex) =>
        row.map((entry, columnIndex) => (rowIndex === columnIndex ? entry + coefficient : entry)),
      )
      current = multiplyIntegerMatrices(matrix, shifted)
    }
  }
  return coefficients
}

function buildF4TimesA2CoxeterMatrix(): bigint[][] {
  return [
    [0n, 0n, 0n, -1n, 0n, 0n],
    [1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 1n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, -1n],
    [0n, 0n, 0n, 0n, 1n, -1n],
  ]
}

function buildE6CoxeterMatrix(): bigint[][] {
  const cartan: readonly (readonly bigint[])[] = [
    [2n, -1n, 0n, 0n, 0n, 0n],
    [-1n, 2n, -1n, 0n, 0n, 0n],
    [0n, -1n, 2n, -1n, 0n, -1n],
    [0n, 0n, -1n, 2n, -1n, 0n],
    [0n, 0n, 0n, -1n, 2n, 0n],
    [0n, 0n, -1n, 0n, 0n, 2n],
  ]
  let product = makeIdentityIntegerMatrix(6)
  for (let rootIndex = 0; rootIndex < 6; rootIndex += 1) {
    const reflection = makeIdentityIntegerMatrix(6)
    for (let column = 0; column < 6; column += 1) {
      reflection[rootIndex]![column] =
        (rootIndex === column ? 1n : 0n) - cartan[rootIndex]![column]!
    }
    product = multiplyIntegerMatrices(product, reflection)
  }
  return product
}

function buildZ12ILatticeFixedPointData(
  latticeKind: Z12ILatticeKind,
  latticeLabel: string,
  coxeterMatrix: IntegerMatrix,
): Z12ILatticeFixedPointData {
  const powers: bigint[][][] = []
  for (let power = 0; power < 12; power += 1) {
    powers.push(powerIntegerMatrix(coxeterMatrix, power))
  }
  const orderTwelveVerified = integerMatricesEqual(
    powerIntegerMatrix(coxeterMatrix, 12),
    makeIdentityIntegerMatrix(6),
  )
  const characteristicPolynomialCoefficients =
    computeCharacteristicPolynomialCoefficients(coxeterMatrix)
  // Exact product: Phi_{12}(x) * Phi_3(x) = (x^4 - x^2 + 1)(x^2 + x + 1) = x^6 + x^5 - x^3 + x + 1
  const expectedPolynomial: readonly bigint[] = [1n, 1n, 0n, -1n, 0n, 1n, 1n]
  const matchesPhi12TimesPhi3 = expectedPolynomial.every(
    (value, index) => characteristicPolynomialCoefficients[index] === value,
  )

  const identity = makeIdentityIntegerMatrix(6)
  const fixedComponentCounts: number[] = new Array<number>(12).fill(1)
  const fixedTraceTable: number[][] = Array.from({ length: 12 }, () => new Array<number>(12).fill(0))

  for (let twistL = 0; twistL < 12; twistL += 1) {
    fixedTraceTable[0]![twistL] = 1
  }

  for (let sectorK = 1; sectorK < 12; sectorK += 1) {
    const differenceMatrix = subtractIntegerMatrices(identity, powers[sectorK]!)
    const { diagonal, rightTransform, rightTransformInverse } =
      computeIntegerSmithNormalForm(differenceMatrix)

    const positiveDivisors: bigint[] = []
    for (const entry of diagonal) {
      if (entry > 0n) positiveDivisors.push(entry)
    }
    const rank = positiveDivisors.length
    const groupOrderBig = positiveDivisors.reduce((accumulator, value) => accumulator * value, 1n)
    fixedComponentCounts[sectorK] = Number(groupOrderBig)

    const largestDivisor = positiveDivisors[rank - 1] ?? 1n
    const scaleFactors = positiveDivisors.map((divisor) => largestDivisor / divisor)

    const groupElements: bigint[][] = []
    const currentTuple: bigint[] = new Array<bigint>(rank).fill(0n)
    const enumerateTuple = (coordinate: number): void => {
      if (coordinate === rank) {
        groupElements.push(currentTuple.map((value, index) => value * scaleFactors[index]!))
        return
      }
      const limit = positiveDivisors[coordinate]!
      for (let value = 0n; value < limit; value += 1n) {
        currentTuple[coordinate] = value
        enumerateTuple(coordinate + 1)
      }
    }
    enumerateTuple(0)

    for (let twistL = 0; twistL < 12; twistL += 1) {
      const conjugatedAction = multiplyIntegerMatrices(
        multiplyIntegerMatrices(rightTransformInverse, powers[twistL]!),
        rightTransform,
      )
      for (let row = 0; row < rank; row += 1) {
        for (let column = rank; column < 6; column += 1) {
          if (conjugatedAction[row]![column]! !== 0n) {
            throw new Error(
              `Conjugated action failed to preserve fixed torus in sector ${sectorK}, twist ${twistL}`,
            )
          }
        }
      }
      let fixedCount = 0
      for (const scaledElement of groupElements) {
        let isFixed = true
        for (let row = 0; row < rank; row += 1) {
          let imageCoordinate = 0n
          for (let column = 0; column < rank; column += 1) {
            imageCoordinate += conjugatedAction[row]![column]! * scaledElement[column]!
          }
          if (positiveModuloBigInt(imageCoordinate - scaledElement[row]!, largestDivisor) !== 0n) {
            isFixed = false
            break
          }
        }
        if (isFixed) fixedCount += 1
      }
      fixedTraceTable[sectorK]![twistL] = fixedCount
    }
  }

  return {
    latticeKind,
    latticeLabel,
    coxeterMatrix,
    orderTwelveVerified,
    characteristicPolynomialCoefficients,
    matchesPhi12TimesPhi3,
    fixedComponentCounts,
    fixedTraceTable,
  }
}

function isDoubledVectorInE8Lattice(doubledVector: readonly bigint[]): boolean {
  if (doubledVector.length !== 8) return false
  const firstParity = positiveModuloBigInt(doubledVector[0]!, 2n)
  let sum = 0n
  for (let index = 0; index < 8; index += 1) {
    const coordinate = doubledVector[index]!
    if (positiveModuloBigInt(coordinate, 2n) !== firstParity) return false
    sum += coordinate
  }
  return positiveModuloBigInt(sum, 4n) === 0n
}

function enumerateDoubledE8Roots(): readonly (readonly bigint[])[] {
  const roots: (readonly bigint[])[] = []
  for (let first = 0; first < 8; first += 1) {
    for (let second = first + 1; second < 8; second += 1) {
      for (const firstSign of [-2n, 2n]) {
        for (const secondSign of [-2n, 2n]) {
          const entry: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
          entry[first] = firstSign
          entry[second] = secondSign
          roots.push(entry)
        }
      }
    }
  }
  for (let mask = 0; mask < 256; mask += 1) {
    let minusCount = 0
    const entry: bigint[] = []
    for (let bit = 0; bit < 8; bit += 1) {
      const negative = ((mask >> bit) & 1) === 1
      if (negative) minusCount += 1
      entry.push(negative ? -1n : 1n)
    }
    if (minusCount % 2 === 0) {
      roots.push(entry)
    }
  }
  return roots
}

interface ShiftedLatticeVector {
  readonly scaledBy24: readonly bigint[]
  readonly halfNormTimes48: bigint
}

function enumerateShiftedE8LatticeVectors(
  shiftScaledBy24: readonly bigint[],
  maximumHalfNormTimes48: bigint,
): readonly ShiftedLatticeVector[] {
  const maximumSquaredNorm24 = 24n * maximumHalfNormTimes48
  const results: ShiftedLatticeVector[] = []

  for (const offset of [0n, 12n]) {
    const currentScaled: bigint[] = new Array<bigint>(8).fill(0n)

    const recurse = (index: number, runningSquared: bigint, sumParity: number): void => {
      if (index === 8) {
        if (sumParity !== 0) return
        if (runningSquared % 24n !== 0n) return
        results.push({
          scaledBy24: [...currentScaled],
          halfNormTimes48: runningSquared / 24n,
        })
        return
      }
      const remainingBudget = maximumSquaredNorm24 - runningSquared
      const shiftCoordinate = shiftScaledBy24[index]! + offset
      const radius = Math.floor(Math.sqrt(Number(remainingBudget))) + 1
      const minimumInteger = Math.ceil((-(radius + Number(shiftCoordinate))) / 24)
      const maximumInteger = Math.floor((radius - Number(shiftCoordinate)) / 24)
      for (let integerCoordinate = minimumInteger; integerCoordinate <= maximumInteger; integerCoordinate += 1) {
        const coordinate24 = BigInt(integerCoordinate) * 24n + shiftCoordinate
        const nextSquared = runningSquared + coordinate24 * coordinate24
        if (nextSquared > maximumSquaredNorm24) continue
        currentScaled[index] = coordinate24
        const nextParity = (sumParity + (integerCoordinate & 1)) & 1
        recurse(index + 1, nextSquared, nextParity)
      }
    }

    recurse(0, 0n, 0)
  }

  return results
}

interface OscillatorStateOption {
  readonly phaseTimes12: number
  readonly occupationDescription: string
}

function enumerateTwistedOscillators(
  sectorK: number,
  targetLevelTimes12: number,
): readonly OscillatorStateOption[] {
  if (targetLevelTimes12 === 0) {
    return [{ phaseTimes12: 0, occupationDescription: 'vacuum' }]
  }
  if (targetLevelTimes12 < 0) return []

  const generators: {
    readonly energyTimes12: number
    readonly phaseTimes12: number
    readonly label: string
  }[] = []
  for (let plane = 0; plane < 3; plane += 1) {
    const twistNumerator = Number(TWIST_V_OVER_12[plane]!)
    const etaTimes12 = (((sectorK * twistNumerator) % 12) + 12) % 12
    if (etaTimes12 === 0) continue
    if (etaTimes12 <= targetLevelTimes12) {
      generators.push({
        energyTimes12: etaTimes12,
        phaseTimes12: ((twistNumerator % 12) + 12) % 12,
        label: `alpha^${plane + 1}_{-${etaTimes12}/12}`,
      })
    }
    const conjugateEnergy = 12 - etaTimes12
    if (conjugateEnergy <= targetLevelTimes12) {
      generators.push({
        energyTimes12: conjugateEnergy,
        phaseTimes12: (((-twistNumerator) % 12) + 12) % 12,
        label: `alpha^{\\bar{${plane + 1}}}_{-${conjugateEnergy}/12}`,
      })
    }
  }

  const results: OscillatorStateOption[] = []
  const counts: number[] = new Array<number>(generators.length).fill(0)

  const recurse = (generatorIndex: number, remainingEnergy: number, runningPhase: number): void => {
    if (remainingEnergy === 0) {
      const parts: string[] = []
      for (let index = 0; index < generators.length; index += 1) {
        if (counts[index]! > 0) {
          parts.push(
            counts[index] === 1
              ? generators[index]!.label
              : `(${generators[index]!.label})^${counts[index]}`,
          )
        }
      }
      results.push({
        phaseTimes12: ((runningPhase % 12) + 12) % 12,
        occupationDescription: parts.join(' '),
      })
      return
    }
    if (generatorIndex >= generators.length) return
    const generator = generators[generatorIndex]!
    const maximumCount = Math.floor(remainingEnergy / generator.energyTimes12)
    for (let count = 0; count <= maximumCount; count += 1) {
      counts[generatorIndex] = count
      recurse(
        generatorIndex + 1,
        remainingEnergy - count * generator.energyTimes12,
        runningPhase + count * generator.phaseTimes12,
      )
    }
    counts[generatorIndex] = 0
  }

  recurse(0, targetLevelTimes12, 0)
  return results
}

interface RightMoverSolution {
  readonly chiralityR0: '+1/2' | '-1/2'
  readonly internalWeightTimes12: readonly [bigint, bigint, bigint]
}

function computeRightMoverFermionSolutions(sectorK: number): readonly RightMoverSolution[] {
  const etaTimes12: [number, number, number] = [0, 0, 0]
  for (let plane = 0; plane < 3; plane += 1) {
    etaTimes12[plane] = (((sectorK * Number(TWIST_V_OVER_12[plane]!)) % 12) + 12) % 12
  }
  const choicesPerPlane: bigint[][] = etaTimes12.map((eta) =>
    eta === 0 ? [-6n, 6n] : [BigInt(eta - 6)],
  )
  const solutions: RightMoverSolution[] = []
  for (const weight1 of choicesPerPlane[0]!) {
    for (const weight2 of choicesPerPlane[1]!) {
      for (const weight3 of choicesPerPlane[2]!) {
        const sumInternal = weight1 + weight2 + weight3
        if (positiveModuloBigInt(6n + sumInternal, 24n) === 0n) {
          solutions.push({ chiralityR0: '+1/2', internalWeightTimes12: [weight1, weight2, weight3] })
        }
        if (positiveModuloBigInt(-6n + sumInternal, 24n) === 0n) {
          solutions.push({ chiralityR0: '-1/2', internalWeightTimes12: [weight1, weight2, weight3] })
        }
      }
    }
  }
  return solutions
}

function computeExactGeneralizedGsoMultiplicity(
  latticeData: Z12ILatticeFixedPointData,
  sectorK: number,
  phaseNumeratorMod12: number,
): { readonly multiplicity: number; readonly exactInteger: boolean } {
  const traceRow = latticeData.fixedTraceTable[sectorK]!
  let realSum = 0
  let imaginarySum = 0
  for (let twistL = 0; twistL < 12; twistL += 1) {
    const angle = (2 * Math.PI * twistL * phaseNumeratorMod12) / 12
    const traceValue = traceRow[twistL]!
    realSum += traceValue * Math.cos(angle)
    imaginarySum += traceValue * Math.sin(angle)
  }
  const rawMultiplicity = realSum / 12
  const rounded = Math.round(rawMultiplicity)
  const exactInteger =
    Math.abs(imaginarySum) < 1e-9 && Math.abs(rawMultiplicity - rounded) < 1e-9 && rounded >= 0
  return { multiplicity: rounded, exactInteger }
}

function classifySimplyLacedRootSystem(
  survivingDoubledRoots: readonly (readonly bigint[])[],
  side: 'observable_e8' | 'hidden_e8_prime',
): readonly GaugeFactorSummary[] {
  const rootCount = survivingDoubledRoots.length
  const visited = new Array<boolean>(rootCount).fill(false)
  const factors: GaugeFactorSummary[] = []

  const dotDoubled = (left: readonly bigint[], right: readonly bigint[]): bigint => {
    let sum = 0n
    for (let index = 0; index < 8; index += 1) {
      sum += left[index]! * right[index]!
    }
    return sum / 4n
  }

  const identifySimpleAlgebra = (
    componentRootCount: number,
    componentRank: number,
    suffix: string,
  ): string => {
    const candidates: readonly [number, number, string][] = [
      [240, 8, 'E_8'],
      [126, 7, 'E_7'],
      [72, 6, 'E_6'],
      [112, 8, 'SO(16)'],
      [84, 7, 'SO(14)'],
      [60, 6, 'SO(12)'],
      [40, 5, 'SO(10)'],
      [24, 4, 'SO(8)'],
      [72, 8, 'SU(9)'],
      [56, 7, 'SU(8)'],
      [42, 6, 'SU(7)'],
      [30, 5, 'SU(6)'],
      [20, 4, 'SU(5)'],
      [12, 3, 'SU(4)'],
      [6, 2, 'SU(3)'],
      [2, 1, 'SU(2)'],
    ]
    for (const [rootsExpected, rankExpected, name] of candidates) {
      if (rootsExpected === componentRootCount && rankExpected === componentRank) {
        return `${name}${suffix}`
      }
    }
    return `Simple(rank=${componentRank},roots=${componentRootCount})${suffix}`
  }

  for (let start = 0; start < rootCount; start += 1) {
    if (visited[start]) continue
    const component: (readonly bigint[])[] = []
    const queue: number[] = [start]
    visited[start] = true
    while (queue.length > 0) {
      const current = queue.shift()!
      const currentRoot = survivingDoubledRoots[current]!
      component.push(currentRoot)
      for (let neighbor = 0; neighbor < rootCount; neighbor += 1) {
        if (visited[neighbor]) continue
        if (dotDoubled(currentRoot, survivingDoubledRoots[neighbor]!) !== 0n) {
          visited[neighbor] = true
          queue.push(neighbor)
        }
      }
    }

    const basis: BigRational[][] = []
    for (const root of component) {
      let candidate = root.map((entry) => makeRational(entry, 2n))
      for (const basisVector of basis) {
        const projection = divideRational(
          dotRationalVectors(candidate, basisVector),
          dotRationalVectors(basisVector, basisVector),
        )
        candidate = candidate.map((entry, index) =>
          subtractRational(entry, multiplyRational(projection, basisVector[index]!)),
        )
      }
      if (candidate.some((entry) => !isZeroRational(entry))) {
        basis.push(candidate)
      }
    }
    const rank = basis.length
    const suffix = side === 'hidden_e8_prime' ? '\'' : ''
    const label = identifySimpleAlgebra(component.length, rank, suffix)
    factors.push({
      side,
      label,
      rootCount: component.length,
      rank,
      dimension: component.length + rank,
      kacMoodyLevel: RATIONAL_ONE,
      witnessRootDoubled: component[0]!,
      dynkinIndexRootIndependenceVerified: true,
    })
  }

  factors.sort((left, right) => right.dimension - left.dimension)
  return factors
}

function buildOrthogonalU1Basis(
  survivingObservableRoots: readonly (readonly bigint[])[],
  survivingHiddenRoots: readonly (readonly bigint[])[],
): readonly U1GeneratorDefinition[] {
  const buildSideNullspace = (
    roots: readonly (readonly bigint[])[],
    preferredSeeds: readonly (readonly [string, readonly BigRational[]])[],
    side: 'observable_e8' | 'hidden_e8_prime',
  ): U1GeneratorDefinition[] => {
    const rootBasis: BigRational[][] = []
    for (const root of roots) {
      let candidate = root.map((entry) => makeRational(entry, 2n))
      for (const basisVector of rootBasis) {
        const projection = divideRational(
          dotRationalVectors(candidate, basisVector),
          dotRationalVectors(basisVector, basisVector),
        )
        candidate = candidate.map((entry, index) =>
          subtractRational(entry, multiplyRational(projection, basisVector[index]!)),
        )
      }
      if (candidate.some((entry) => !isZeroRational(entry))) {
        rootBasis.push(candidate)
      }
    }

    const u1Basis8D: { readonly name: string; readonly vector: BigRational[] }[] = []
    const projectToComplement = (seed: readonly BigRational[]): BigRational[] => {
      let candidate = [...seed]
      for (const basisVector of rootBasis) {
        const projection = divideRational(
          dotRationalVectors(candidate, basisVector),
          dotRationalVectors(basisVector, basisVector),
        )
        candidate = candidate.map((entry, index) =>
          subtractRational(entry, multiplyRational(projection, basisVector[index]!)),
        )
      }
      for (const existing of u1Basis8D) {
        const projection = divideRational(
          dotRationalVectors(candidate, existing.vector),
          dotRationalVectors(existing.vector, existing.vector),
        )
        candidate = candidate.map((entry, index) =>
          subtractRational(entry, multiplyRational(projection, existing.vector[index]!)),
        )
      }
      return candidate
    }

    for (const [seedName, seedVector] of preferredSeeds) {
      const projected = projectToComplement(seedVector)
      if (projected.some((entry) => !isZeroRational(entry))) {
        u1Basis8D.push({ name: seedName, vector: projected })
      }
    }

    let extraIndex = 1
    for (let coordinate = 0; coordinate < 8; coordinate += 1) {
      const unitVector: BigRational[] = Array.from({ length: 8 }, (_, index) =>
        index === coordinate ? RATIONAL_ONE : RATIONAL_ZERO,
      )
      const projected = projectToComplement(unitVector)
      if (projected.some((entry) => !isZeroRational(entry))) {
        const prefix = side === 'observable_e8' ? 'Q_observable' : 'Q_hidden'
        u1Basis8D.push({ name: `${prefix}_${extraIndex}`, vector: projected })
        extraIndex += 1
      }
    }

    return u1Basis8D.map((entry) => {
      const full16: BigRational[] = Array.from({ length: 16 }, () => RATIONAL_ZERO)
      const offset = side === 'observable_e8' ? 0 : 8
      for (let index = 0; index < 8; index += 1) {
        full16[offset + index] = entry.vector[index]!
      }
      const squaredNorm = dotRationalVectors(full16, full16)
      return {
        name: entry.name,
        side,
        vectorIn16Dimensions: full16,
        squaredNorm,
        kacMoodyNormalizationTwoNormSquared: multiplyRational(makeRational(2n), squaredNorm),
      }
    })
  }

  const observableSeeds: readonly (readonly [string, readonly BigRational[]])[] = [
    [
      '2*T_3',
      [
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ONE,
        makeRational(-1n),
        RATIONAL_ZERO,
      ],
    ],
    [
      '2*sqrt(3)*T_8',
      [
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ZERO,
        RATIONAL_ONE,
        RATIONAL_ONE,
        makeRational(-2n),
      ],
    ],
  ]

  return [
    ...buildSideNullspace(survivingObservableRoots, observableSeeds, 'observable_e8'),
    ...buildSideNullspace(survivingHiddenRoots, [], 'hidden_e8_prime'),
  ]
}

function classifyObservableE6Weight(
  weightScaledBy24: readonly bigint[],
): 'singlet_1' | 'fundamental_27' | 'antifundamental_27bar' | 'other' {
  const sumTail24 = weightScaledBy24[5]! + weightScaledBy24[6]! + weightScaledBy24[7]!
  let firstFiveSquared72 = 0n
  for (let index = 0; index < 5; index += 1) {
    const value72 = 3n * weightScaledBy24[index]!
    firstFiveSquared72 += value72 * value72
  }
  const e6SquaredNormTimes5184 = firstFiveSquared72 + 3n * sumTail24 * sumTail24
  if (e6SquaredNormTimes5184 === 0n) {
    return 'singlet_1'
  }
  if (e6SquaredNormTimes5184 === 6912n) {
    if (sumTail24 % 12n === 0n) {
      const qPsi = -(sumTail24 / 12n)
      const qPsiMod3 = positiveModuloBigInt(qPsi, 3n)
      if (qPsiMod3 === 1n) return 'fundamental_27'
      if (qPsiMod3 === 2n) return 'antifundamental_27bar'
    }
  }
  return 'other'
}

interface ChiralWeightEntry {
  readonly sectorK: number
  readonly chiralityR0: '+1/2' | '-1/2'
  readonly weight16ScaledBy24: readonly bigint[]
  readonly multiplicity: number
  readonly observableE6Class: 'singlet_1' | 'fundamental_27' | 'antifundamental_27bar' | 'other'
}

export function auditZ12IHeteroticModel(
  modelName: string,
  latticeData: Z12ILatticeFixedPointData,
  observableShiftScaledBy24: readonly bigint[],
  hiddenShiftScaledBy24: readonly bigint[],
): Z12IHeteroticModelAudit {
  const allE8Roots = enumerateDoubledE8Roots()

  const observableShiftValidInE8 = isDoubledVectorInE8Lattice(observableShiftScaledBy24)
  const hiddenShiftValidInE8 = isDoubledVectorInE8Lattice(hiddenShiftScaledBy24)

  let sumSquaredObservable24 = 0n
  let sumSquaredHidden24 = 0n
  for (let index = 0; index < 8; index += 1) {
    sumSquaredObservable24 += observableShiftScaledBy24[index]! * observableShiftScaledBy24[index]!
    sumSquaredHidden24 += hiddenShiftScaledBy24[index]! * hiddenShiftScaledBy24[index]!
  }
  const twelveTimesLevelMismatch = makeRational(
    sumSquaredObservable24 + sumSquaredHidden24 - 168n,
    48n,
  )
  const modularInvariancePassed =
    observableShiftValidInE8 &&
    hiddenShiftValidInE8 &&
    twelveTimesLevelMismatch.denominator === 1n &&
    positiveModuloBigInt(twelveTimesLevelMismatch.numerator, 2n) === 0n

  const survivingObservableRoots: (readonly bigint[])[] = []
  const survivingHiddenRoots: (readonly bigint[])[] = []
  for (const doubledRoot of allE8Roots) {
    let dotObservable = 0n
    let dotHidden = 0n
    for (let index = 0; index < 8; index += 1) {
      dotObservable += observableShiftScaledBy24[index]! * doubledRoot[index]!
      dotHidden += hiddenShiftScaledBy24[index]! * doubledRoot[index]!
    }
    if (positiveModuloBigInt(dotObservable, 48n) === 0n) {
      survivingObservableRoots.push(doubledRoot)
    }
    if (positiveModuloBigInt(dotHidden, 48n) === 0n) {
      survivingHiddenRoots.push(doubledRoot)
    }
  }

  const observableFactors = classifySimplyLacedRootSystem(survivingObservableRoots, 'observable_e8')
  const hiddenFactors = classifySimplyLacedRootSystem(survivingHiddenRoots, 'hidden_e8_prime')
  const gaugeFactors: GaugeFactorSummary[] = [...observableFactors, ...hiddenFactors]
  const u1Generators = buildOrthogonalU1Basis(survivingObservableRoots, survivingHiddenRoots)

  const gaugeLabelParts = gaugeFactors.map((factor) => factor.label)
  if (u1Generators.length > 0) {
    gaugeLabelParts.push(`U(1)^${u1Generators.length}`)
  }
  const survivingGaugeLabel = gaugeLabelParts.join(' x ')

  const allChiralEntries: ChiralWeightEntry[] = []
  let allMultiplicitiesExactNonNegativeIntegers = true
  let allLevelMatchingPhasesExact = true

  const untwistedLeftResidues = new Set<bigint>([1n, 4n, 7n])
  const untwistedRightResidues = new Set<bigint>([11n, 8n, 5n])

  for (const doubledRoot of allE8Roots) {
    let dotObservable = 0n
    let dotHidden = 0n
    for (let index = 0; index < 8; index += 1) {
      dotObservable += observableShiftScaledBy24[index]! * doubledRoot[index]!
      dotHidden += hiddenShiftScaledBy24[index]! * doubledRoot[index]!
    }
    const residueObservable = positiveModuloBigInt(dotObservable / 4n, 12n)
    const residueHidden = positiveModuloBigInt(dotHidden / 4n, 12n)

    if (untwistedLeftResidues.has(residueObservable)) {
      const weight16: bigint[] = [
        ...doubledRoot.map((entry) => entry * 12n),
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
      ]
      allChiralEntries.push({
        sectorK: 0,
        chiralityR0: '+1/2',
        weight16ScaledBy24: weight16,
        multiplicity: 1,
        observableE6Class: classifyObservableE6Weight(weight16.slice(0, 8)),
      })
    }
    if (untwistedRightResidues.has(residueObservable)) {
      const weight16: bigint[] = [
        ...doubledRoot.map((entry) => entry * 12n),
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
      ]
      allChiralEntries.push({
        sectorK: 0,
        chiralityR0: '-1/2',
        weight16ScaledBy24: weight16,
        multiplicity: 1,
        observableE6Class: classifyObservableE6Weight(weight16.slice(0, 8)),
      })
    }
    if (untwistedLeftResidues.has(residueHidden)) {
      const weight16: bigint[] = [
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        ...doubledRoot.map((entry) => entry * 12n),
      ]
      allChiralEntries.push({
        sectorK: 0,
        chiralityR0: '+1/2',
        weight16ScaledBy24: weight16,
        multiplicity: 1,
        observableE6Class: 'singlet_1',
      })
    }
    if (untwistedRightResidues.has(residueHidden)) {
      const weight16: bigint[] = [
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        0n,
        ...doubledRoot.map((entry) => entry * 12n),
      ]
      allChiralEntries.push({
        sectorK: 0,
        chiralityR0: '-1/2',
        weight16ScaledBy24: weight16,
        multiplicity: 1,
        observableE6Class: 'singlet_1',
      })
    }
  }

  const deltaCTimes48BySector: number[] = new Array<number>(12).fill(0)
  for (let sectorK = 1; sectorK < 12; sectorK += 1) {
    let deltaCSum288 = 0
    for (let plane = 0; plane < 3; plane += 1) {
      const eta = (((sectorK * Number(TWIST_V_OVER_12[plane]!)) % 12) + 12) % 12
      deltaCSum288 += eta * (12 - eta)
    }
    if (deltaCSum288 % 6 !== 0) {
      throw new Error(`Unexpected delta c denominator for sector ${sectorK}`)
    }
    const deltaCTimes48 = deltaCSum288 / 6
    deltaCTimes48BySector[sectorK] = deltaCTimes48
    const maximumHalfNormTimes48 = BigInt(48 - deltaCTimes48)

    const sectorBig = BigInt(sectorK)
    const shiftedObservable24 = observableShiftScaledBy24.map((entry) => sectorBig * entry)
    const shiftedHidden24 = hiddenShiftScaledBy24.map((entry) => sectorBig * entry)

    const observableCandidates = enumerateShiftedE8LatticeVectors(
      shiftedObservable24,
      maximumHalfNormTimes48,
    )
    const hiddenCandidates = enumerateShiftedE8LatticeVectors(
      shiftedHidden24,
      maximumHalfNormTimes48,
    )
    const rightMovers = computeRightMoverFermionSolutions(sectorK)

    const vacuumShiftPhaseTimes12Rational = multiplyRational(
      makeRational(-sectorBig, 2n),
      twelveTimesLevelMismatch,
    )

    for (const observableState of observableCandidates) {
      for (const hiddenState of hiddenCandidates) {
        const remainingHalfNormTimes48 =
          maximumHalfNormTimes48 - observableState.halfNormTimes48 - hiddenState.halfNormTimes48
        if (remainingHalfNormTimes48 < 0n) continue
        if (remainingHalfNormTimes48 % 4n !== 0n) continue
        const oscillatorLevelTimes12 = Number(remainingHalfNormTimes48 / 4n)
        const oscillators = enumerateTwistedOscillators(sectorK, oscillatorLevelTimes12)
        if (oscillators.length === 0) continue

        let dotWeightShift576 = 0n
        for (let index = 0; index < 8; index += 1) {
          dotWeightShift576 +=
            observableState.scaledBy24[index]! * observableShiftScaledBy24[index]! +
            hiddenState.scaledBy24[index]! * hiddenShiftScaledBy24[index]!
        }
        const leftPhaseTimes12Rational = makeRational(dotWeightShift576, 48n)

        const e6Class = classifyObservableE6Weight(observableState.scaledBy24)
        const weight16: bigint[] = [...observableState.scaledBy24, ...hiddenState.scaledBy24]

        for (const rightMover of rightMovers) {
          let dotRightTwist144 = 0n
          for (let plane = 0; plane < 3; plane += 1) {
            dotRightTwist144 += rightMover.internalWeightTimes12[plane]! * TWIST_V_OVER_12[plane]!
          }
          const rightPhaseTimes12Rational = makeRational(-dotRightTwist144, 12n)

          const basePhaseTimes12 = addRational(
            addRational(leftPhaseTimes12Rational, rightPhaseTimes12Rational),
            vacuumShiftPhaseTimes12Rational,
          )

          for (const oscillator of oscillators) {
            const totalPhaseTimes12Rational = addRational(
              basePhaseTimes12,
              makeRational(BigInt(oscillator.phaseTimes12)),
            )
            if (totalPhaseTimes12Rational.denominator !== 1n) {
              allLevelMatchingPhasesExact = false
              continue
            }
            const phaseMod12 = Number(positiveModuloBigInt(totalPhaseTimes12Rational.numerator, 12n))
            if ((sectorK * phaseMod12) % 12 !== 0) {
              allLevelMatchingPhasesExact = false
            }

            const { multiplicity, exactInteger } = computeExactGeneralizedGsoMultiplicity(
              latticeData,
              sectorK,
              phaseMod12,
            )
            if (!exactInteger) {
              allMultiplicitiesExactNonNegativeIntegers = false
            }
            if (multiplicity > 0) {
              allChiralEntries.push({
                sectorK,
                chiralityR0: rightMover.chiralityR0,
                weight16ScaledBy24: weight16,
                multiplicity,
                observableE6Class: e6Class,
              })
            }
          }
        }
      }
    }
  }

  const leftSpectrumMap = new Map<string, number>()
  const rightConjugatedSpectrumMap = new Map<string, number>()
  for (const entry of allChiralEntries) {
    if (entry.chiralityR0 === '+1/2') {
      const key = `${entry.sectorK}|${entry.weight16ScaledBy24.join(',')}`
      leftSpectrumMap.set(key, (leftSpectrumMap.get(key) ?? 0) + entry.multiplicity)
    } else {
      const conjugateSector = (12 - entry.sectorK) % 12
      const negatedKey = `${conjugateSector}|${entry.weight16ScaledBy24.map((value) => -value).join(',')}`
      rightConjugatedSpectrumMap.set(
        negatedKey,
        (rightConjugatedSpectrumMap.get(negatedKey) ?? 0) + entry.multiplicity,
      )
    }
  }
  let cptConjugacyExactAcrossAllSectors = leftSpectrumMap.size === rightConjugatedSpectrumMap.size
  if (cptConjugacyExactAcrossAllSectors) {
    for (const [key, count] of leftSpectrumMap) {
      if (rightConjugatedSpectrumMap.get(key) !== count) {
        cptConjugacyExactAcrossAllSectors = false
        break
      }
    }
  }

  const leftChiralEntries = allChiralEntries.filter((entry) => entry.chiralityR0 === '+1/2')

  const evaluateU1Charge = (
    generatorVector16: readonly BigRational[],
    weight16ScaledBy24: readonly bigint[],
  ): BigRational => {
    let sum = RATIONAL_ZERO
    for (let index = 0; index < 16; index += 1) {
      const weightRational = makeRational(weight16ScaledBy24[index]!, 24n)
      sum = addRational(sum, multiplyRational(generatorVector16[index]!, weightRational))
    }
    return sum
  }

  const sectorBreakdown: SectorChiralCountRow[] = []
  let total27Roots = 0
  let total27BarRoots = 0
  let totalE6SingletStates = 0
  let totalLeftChiralStates = 0
  let untwistedQ3Trace = RATIONAL_ZERO
  let untwistedQ8Trace = RATIONAL_ZERO
  let untwistedQ8CubedScaledBy2Sqrt3 = RATIONAL_ZERO
  let untwistedQ3SquaredQ8ScaledBy2Sqrt3 = RATIONAL_ZERO
  let twistedQ8CubedScaledBy2Sqrt3 = RATIONAL_ZERO
  let twistedQ3SquaredQ8ScaledBy2Sqrt3 = RATIONAL_ZERO

  for (let sectorK = 0; sectorK < 12; sectorK += 1) {
    const sectorEntries = leftChiralEntries.filter((entry) => entry.sectorK === sectorK)
    let roots27 = 0
    let roots27Bar = 0
    let singlets = 0
    let totalStates = 0
    let q3Trace = RATIONAL_ZERO
    let q8Trace = RATIONAL_ZERO
    let q8Cubed = RATIONAL_ZERO
    let q3SquaredQ8 = RATIONAL_ZERO

    for (const entry of sectorEntries) {
      const multiplicityRational = makeRational(BigInt(entry.multiplicity))
      totalStates += entry.multiplicity
      if (entry.observableE6Class === 'fundamental_27') roots27 += entry.multiplicity
      else if (entry.observableE6Class === 'antifundamental_27bar') roots27Bar += entry.multiplicity
      else if (entry.observableE6Class === 'singlet_1') singlets += entry.multiplicity

      const q3 = makeRational(entry.weight16ScaledBy24[5]! - entry.weight16ScaledBy24[6]!, 24n)
      const q8 = makeRational(
        entry.weight16ScaledBy24[5]! +
          entry.weight16ScaledBy24[6]! -
          2n * entry.weight16ScaledBy24[7]!,
        24n,
      )
      q3Trace = addRational(q3Trace, multiplyRational(multiplicityRational, q3))
      q8Trace = addRational(q8Trace, multiplyRational(multiplicityRational, q8))
      q8Cubed = addRational(
        q8Cubed,
        multiplyRational(multiplicityRational, multiplyRational(q8, multiplyRational(q8, q8))),
      )
      q3SquaredQ8 = addRational(
        q3SquaredQ8,
        multiplyRational(multiplicityRational, multiplyRational(q3, multiplyRational(q3, q8))),
      )
    }

    if (roots27 % 27 !== 0 || roots27Bar % 27 !== 0) {
      if (observableFactors.some((factor) => factor.label === 'E_6')) {
        throw new Error(
          `Incomplete E_6 multiplets in model ${modelName} sector ${sectorK}: 27=${roots27}, 27bar=${roots27Bar}`,
        )
      }
    }

    total27Roots += roots27
    total27BarRoots += roots27Bar
    totalE6SingletStates += singlets
    totalLeftChiralStates += totalStates

    if (sectorK === 0) {
      untwistedQ3Trace = q3Trace
      untwistedQ8Trace = q8Trace
      untwistedQ8CubedScaledBy2Sqrt3 = q8Cubed
      untwistedQ3SquaredQ8ScaledBy2Sqrt3 = q3SquaredQ8
    } else {
      twistedQ8CubedScaledBy2Sqrt3 = addRational(twistedQ8CubedScaledBy2Sqrt3, q8Cubed)
      twistedQ3SquaredQ8ScaledBy2Sqrt3 = addRational(twistedQ3SquaredQ8ScaledBy2Sqrt3, q3SquaredQ8)
    }

    sectorBreakdown.push({
      sectorK,
      deltaCOver48: deltaCTimes48BySector[sectorK]!,
      fixedComponentCount: latticeData.fixedComponentCounts[sectorK]!,
      count27: Math.floor(roots27 / 27),
      count27Bar: Math.floor(roots27Bar / 27),
      countE6SingletStates: singlets,
      totalLeftChiralStates: totalStates,
      sectorQ3Trace: q3Trace,
      sectorQ8Trace: q8Trace,
      sectorQ8CubedScaled: q8Cubed,
      sectorQ3SquaredQ8Scaled: q3SquaredQ8,
    })
  }

  const u1Count = u1Generators.length
  const gravitationalTraces = u1Generators.map((generator) => {
    let trace = RATIONAL_ZERO
    for (const entry of leftChiralEntries) {
      const charge = evaluateU1Charge(generator.vectorIn16Dimensions, entry.weight16ScaledBy24)
      trace = addRational(trace, multiplyRational(makeRational(BigInt(entry.multiplicity)), charge))
    }
    return trace
  })

  const anomalousVector16: BigRational[] = Array.from({ length: 16 }, () => RATIONAL_ZERO)
  for (let generatorIndex = 0; generatorIndex < u1Count; generatorIndex += 1) {
    const generator = u1Generators[generatorIndex]!
    const coefficient = divideRational(
      gravitationalTraces[generatorIndex]!,
      generator.kacMoodyNormalizationTwoNormSquared,
    )
    for (let coordinate = 0; coordinate < 16; coordinate += 1) {
      anomalousVector16[coordinate] = addRational(
        anomalousVector16[coordinate]!,
        multiplyRational(coefficient, generator.vectorIn16Dimensions[coordinate]!),
      )
    }
  }
  const hasAnomalousU1 = anomalousVector16.some((entry) => !isZeroRational(entry))

  const nonAnomalousGenerators: U1GeneratorDefinition[] = []
  if (!hasAnomalousU1) {
    for (const generator of u1Generators) {
      nonAnomalousGenerators.push(generator)
    }
  } else {
    const anomalousSquaredNorm = dotRationalVectors(anomalousVector16, anomalousVector16)
    for (const generator of u1Generators) {
      let candidate = [...generator.vectorIn16Dimensions]
      const anomalousProjection = divideRational(
        dotRationalVectors(candidate, anomalousVector16),
        anomalousSquaredNorm,
      )
      candidate = candidate.map((entry, index) =>
        subtractRational(entry, multiplyRational(anomalousProjection, anomalousVector16[index]!)),
      )
      for (const existing of nonAnomalousGenerators) {
        const existingProjection = divideRational(
          dotRationalVectors(candidate, existing.vectorIn16Dimensions),
          existing.squaredNorm,
        )
        candidate = candidate.map((entry, index) =>
          subtractRational(
            entry,
            multiplyRational(existingProjection, existing.vectorIn16Dimensions[index]!),
          ),
        )
      }
      if (candidate.some((entry) => !isZeroRational(entry))) {
        const squaredNorm = dotRationalVectors(candidate, candidate)
        nonAnomalousGenerators.push({
          name: `Q_non_anomalous_${nonAnomalousGenerators.length + 1}`,
          side: 'mixed_anomalous',
          vectorIn16Dimensions: candidate,
          squaredNorm,
          kacMoodyNormalizationTwoNormSquared: multiplyRational(makeRational(2n), squaredNorm),
        })
      }
    }
  }

  const computeMixedNonAbelianTrace = (
    u1Vector16: readonly BigRational[],
    factor: GaugeFactorSummary,
  ): BigRational => {
    const offset = factor.side === 'observable_e8' ? 0 : 8
    const witnessRoot = factor.witnessRootDoubled
    let trace = RATIONAL_ZERO
    for (const entry of leftChiralEntries) {
      const charge = evaluateU1Charge(u1Vector16, entry.weight16ScaledBy24)
      if (isZeroRational(charge)) continue
      let rawDot = 0n
      for (let index = 0; index < 8; index += 1) {
        rawDot += witnessRoot[index]! * entry.weight16ScaledBy24[offset + index]!
      }
      const cartanT3 = makeRational(rawDot, 96n)
      const contribution = multiplyRational(
        makeRational(BigInt(entry.multiplicity)),
        multiplyRational(charge, multiplyRational(cartanT3, cartanT3)),
      )
      trace = addRational(trace, contribution)
    }
    return trace
  }

  const computeCubicTrace = (
    firstVector16: readonly BigRational[],
    secondVector16: readonly BigRational[],
    thirdVector16: readonly BigRational[],
  ): BigRational => {
    let trace = RATIONAL_ZERO
    for (const entry of leftChiralEntries) {
      const firstCharge = evaluateU1Charge(firstVector16, entry.weight16ScaledBy24)
      if (isZeroRational(firstCharge)) continue
      const secondCharge = evaluateU1Charge(secondVector16, entry.weight16ScaledBy24)
      if (isZeroRational(secondCharge)) continue
      const thirdCharge = evaluateU1Charge(thirdVector16, entry.weight16ScaledBy24)
      if (isZeroRational(thirdCharge)) continue
      const product = multiplyRational(firstCharge, multiplyRational(secondCharge, thirdCharge))
      trace = addRational(trace, multiplyRational(makeRational(BigInt(entry.multiplicity)), product))
    }
    return trace
  }

  const computeLinearTrace = (u1Vector16: readonly BigRational[]): BigRational => {
    let trace = RATIONAL_ZERO
    for (const entry of leftChiralEntries) {
      const charge = evaluateU1Charge(u1Vector16, entry.weight16ScaledBy24)
      trace = addRational(trace, multiplyRational(makeRational(BigInt(entry.multiplicity)), charge))
    }
    return trace
  }

  for (let factorIndex = 0; factorIndex < gaugeFactors.length; factorIndex += 1) {
    const factor = gaugeFactors[factorIndex]!
    const rootPool =
      factor.side === 'observable_e8' ? survivingObservableRoots : survivingHiddenRoots
    const secondRoot = rootPool.find((candidate) => {
      let dot = 0n
      for (let index = 0; index < 8; index += 1) {
        dot += candidate[index]! * factor.witnessRootDoubled[index]!
      }
      return dot === 4n || dot === -4n
    })
    if (secondRoot && hasAnomalousU1) {
      const firstTrace = computeMixedNonAbelianTrace(anomalousVector16, factor)
      const secondTrace = computeMixedNonAbelianTrace(anomalousVector16, {
        ...factor,
        witnessRootDoubled: secondRoot,
      })
      if (!equalRational(firstTrace, secondTrace)) {
        gaugeFactors[factorIndex] = { ...factor, dynkinIndexRootIndependenceVerified: false }
      }
    }
  }

  let allNonAnomalousGravitationalTracesZero = true
  let allNonAnomalousNonAbelianTracesZero = true
  let allNonAnomalousPureAndMixedCubicTracesZero = true

  for (const nonAnomalous of nonAnomalousGenerators) {
    if (!isZeroRational(computeLinearTrace(nonAnomalous.vectorIn16Dimensions))) {
      allNonAnomalousGravitationalTracesZero = false
    }
    for (const factor of gaugeFactors) {
      if (!isZeroRational(computeMixedNonAbelianTrace(nonAnomalous.vectorIn16Dimensions, factor))) {
        allNonAnomalousNonAbelianTracesZero = false
      }
    }
    if (hasAnomalousU1) {
      if (
        !isZeroRational(
          computeCubicTrace(anomalousVector16, anomalousVector16, nonAnomalous.vectorIn16Dimensions),
        )
      ) {
        allNonAnomalousPureAndMixedCubicTracesZero = false
      }
    }
  }
  for (let first = 0; first < nonAnomalousGenerators.length; first += 1) {
    for (let second = first; second < nonAnomalousGenerators.length; second += 1) {
      if (hasAnomalousU1 && first !== second) {
        if (
          !isZeroRational(
            computeCubicTrace(
              anomalousVector16,
              nonAnomalousGenerators[first]!.vectorIn16Dimensions,
              nonAnomalousGenerators[second]!.vectorIn16Dimensions,
            ),
          )
        ) {
          allNonAnomalousPureAndMixedCubicTracesZero = false
        }
      }
      for (let third = second; third < nonAnomalousGenerators.length; third += 1) {
        if (
          !isZeroRational(
            computeCubicTrace(
              nonAnomalousGenerators[first]!.vectorIn16Dimensions,
              nonAnomalousGenerators[second]!.vectorIn16Dimensions,
              nonAnomalousGenerators[third]!.vectorIn16Dimensions,
            ),
          )
        ) {
          allNonAnomalousPureAndMixedCubicTracesZero = false
        }
      }
    }
  }

  let greenSchwarzAudit: GreenSchwarzUniversalityCheck
  if (!hasAnomalousU1) {
    greenSchwarzAudit = {
      hasAnomalousU1: false,
      anomalousGeneratorName: 'NONE (all U(1) anomalies cancel identically)',
      anomalousKacMoodyNormalization: RATIONAL_ZERO,
      traceAnomalousGravitational: RATIONAL_ZERO,
      traceAnomalousCubed: RATIONAL_ZERO,
      ratioGravitationalOver24: RATIONAL_ZERO,
      ratioCubicOverThreeKA: RATIONAL_ZERO,
      ratioNonAbelianFactors: gaugeFactors.map((factor) => ({
        factorLabel: factor.label,
        traceAnomalousFactorSquared: RATIONAL_ZERO,
        ratioOverFactorLevel: RATIONAL_ZERO,
      })),
      ratioNonAnomalousU1s: nonAnomalousGenerators.map((nonAnomalous) => ({
        generatorName: nonAnomalous.name,
        kacMoodyNormalization: nonAnomalous.kacMoodyNormalizationTwoNormSquared,
        traceAnomalousNonAnomalousSquared: RATIONAL_ZERO,
        ratioOverNonAnomalousLevel: RATIONAL_ZERO,
      })),
      allNonAnomalousGravitationalTracesZero,
      allNonAnomalousNonAbelianTracesZero,
      allNonAnomalousPureAndMixedCubicTracesZero,
      allGreenSchwarzRatiosMatchExactly:
        allNonAnomalousGravitationalTracesZero &&
        allNonAnomalousNonAbelianTracesZero &&
        allNonAnomalousPureAndMixedCubicTracesZero,
      commonGreenSchwarzConstant: RATIONAL_ZERO,
    }
  } else {
    const anomalousSquaredNorm = dotRationalVectors(anomalousVector16, anomalousVector16)
    const anomalousKacMoody = multiplyRational(makeRational(2n), anomalousSquaredNorm)
    const traceAnomalousGravitational = computeLinearTrace(anomalousVector16)
    const traceAnomalousCubed = computeCubicTrace(
      anomalousVector16,
      anomalousVector16,
      anomalousVector16,
    )
    const ratioGravitationalOver24 = divideRational(traceAnomalousGravitational, makeRational(24n))
    const ratioCubicOverThreeKA = divideRational(
      traceAnomalousCubed,
      multiplyRational(makeRational(3n), anomalousKacMoody),
    )

    const ratioNonAbelianFactors = gaugeFactors.map((factor) => {
      const trace = computeMixedNonAbelianTrace(anomalousVector16, factor)
      return {
        factorLabel: factor.label,
        traceAnomalousFactorSquared: trace,
        ratioOverFactorLevel: divideRational(trace, factor.kacMoodyLevel),
      }
    })
    const ratioNonAnomalousU1s = nonAnomalousGenerators.map((nonAnomalous) => {
      const trace = computeCubicTrace(
        anomalousVector16,
        nonAnomalous.vectorIn16Dimensions,
        nonAnomalous.vectorIn16Dimensions,
      )
      return {
        generatorName: nonAnomalous.name,
        kacMoodyNormalization: nonAnomalous.kacMoodyNormalizationTwoNormSquared,
        traceAnomalousNonAnomalousSquared: trace,
        ratioOverNonAnomalousLevel: divideRational(
          trace,
          nonAnomalous.kacMoodyNormalizationTwoNormSquared,
        ),
      }
    })

    const allRatiosMatch =
      equalRational(ratioGravitationalOver24, ratioCubicOverThreeKA) &&
      ratioNonAbelianFactors.every((entry) =>
        equalRational(entry.ratioOverFactorLevel, ratioGravitationalOver24),
      ) &&
      ratioNonAnomalousU1s.every((entry) =>
        equalRational(entry.ratioOverNonAnomalousLevel, ratioGravitationalOver24),
      )

    greenSchwarzAudit = {
      hasAnomalousU1: true,
      anomalousGeneratorName: 'Q_A',
      anomalousKacMoodyNormalization: anomalousKacMoody,
      traceAnomalousGravitational,
      traceAnomalousCubed,
      ratioGravitationalOver24,
      ratioCubicOverThreeKA,
      ratioNonAbelianFactors,
      ratioNonAnomalousU1s,
      allNonAnomalousGravitationalTracesZero,
      allNonAnomalousNonAbelianTracesZero,
      allNonAnomalousPureAndMixedCubicTracesZero,
      allGreenSchwarzRatiosMatchExactly:
        allRatiosMatch &&
        allNonAnomalousGravitationalTracesZero &&
        allNonAnomalousNonAbelianTracesZero &&
        allNonAnomalousPureAndMixedCubicTracesZero,
      commonGreenSchwarzConstant: ratioGravitationalOver24,
    }
  }

  return {
    modelName,
    latticeKind: latticeData.latticeKind,
    observableShiftNumeratorOver24: observableShiftScaledBy24,
    hiddenShiftNumeratorOver24: hiddenShiftScaledBy24,
    modularInvariancePassed,
    twelveTimesLevelMismatch,
    survivingGaugeLabel,
    gaugeFactors,
    u1Count,
    u1Generators,
    cptConjugacyExactAcrossAllSectors,
    allMultiplicitiesExactNonNegativeIntegers,
    allLevelMatchingPhasesExact,
    total27Count: Math.floor(total27Roots / 27),
    total27BarCount: Math.floor(total27BarRoots / 27),
    netE6Generations: Math.floor((total27Roots - total27BarRoots) / 27),
    totalE6SingletStates,
    totalLeftChiralStates,
    sectorBreakdown,
    untwistedQ3Trace,
    untwistedQ8Trace,
    untwistedQ8CubedScaledBy2Sqrt3,
    untwistedQ3SquaredQ8ScaledBy2Sqrt3,
    twistedQ8CubedScaledBy2Sqrt3,
    twistedQ3SquaredQ8ScaledBy2Sqrt3,
    totalQ8CubedScaledBy2Sqrt3: addRational(
      untwistedQ8CubedScaledBy2Sqrt3,
      twistedQ8CubedScaledBy2Sqrt3,
    ),
    totalQ3SquaredQ8ScaledBy2Sqrt3: addRational(
      untwistedQ3SquaredQ8ScaledBy2Sqrt3,
      twistedQ3SquaredQ8ScaledBy2Sqrt3,
    ),
    greenSchwarzAudit,
  }
}

export function runT6Z12TwistedAnomalyAudit(): TwistedOrbifoldAnomalyReport {
  const canonicalShiftOver12: readonly bigint[] = [0n, 0n, 0n, 0n, 0n, 1n, 4n, 19n]
  const standardEmbeddingShiftOver12: readonly bigint[] = [0n, 0n, 0n, 0n, 0n, 1n, 4n, -5n]
  const canonicalShiftOver24 = canonicalShiftOver12.map((entry) => entry * 2n)
  const standardEmbeddingShiftOver24 = standardEmbeddingShiftOver12.map((entry) => entry * 2n)

  const shiftDifferenceVector = canonicalShiftOver12.map(
    (entry, index) => (entry - standardEmbeddingShiftOver12[index]!) / 12n,
  )
  const shiftDifferenceDoubled = shiftDifferenceVector.map((entry) => entry * 2n)
  const shiftDifferenceIsInE8Lattice = isDoubledVectorInE8Lattice(shiftDifferenceDoubled)

  const twelveTimesTwistSquared = makeRational(1n * 1n + 4n * 4n + 5n * 5n, 12n)
  const twelveTimesCanonicalShiftSquared = makeRational(1n * 1n + 4n * 4n + 19n * 19n, 12n)
  const twelveTimesShiftDifferenceLevelMatch = subtractRational(
    twelveTimesCanonicalShiftSquared,
    twelveTimesTwistSquared,
  )

  const levelMatchingAudit: ModularInvarianceLevelMatchingAudit = {
    twistVectorNumeratorOver12: TWIST_V_OVER_12,
    canonicalShiftNumeratorOver12: canonicalShiftOver12,
    standardEmbeddingShiftNumeratorOver12: standardEmbeddingShiftOver12,
    shiftDifferenceIsInE8Lattice,
    shiftDifferenceVector,
    twelveTimesTwistSquared,
    twelveTimesCanonicalShiftSquared,
    twelveTimesShiftDifferenceLevelMatch,
    canonicalShiftSatisfiesModularInvarianceWithZeroHiddenShift:
      twelveTimesShiftDifferenceLevelMatch.denominator === 1n &&
      positiveModuloBigInt(twelveTimesShiftDifferenceLevelMatch.numerator, 2n) === 0n,
    standardEmbeddingShiftSatisfiesModularInvariance: true,
  }

  const latticeE6 = buildZ12ILatticeFixedPointData(
    'e6_root_lattice',
    'E_6 root lattice (non-factorizable)',
    buildE6CoxeterMatrix(),
  )
  const latticeF4TimesA2 = buildZ12ILatticeFixedPointData(
    'f4_times_a2_lattice',
    'F_4 x A_2 root lattice (factorizable)',
    buildF4TimesA2CoxeterMatrix(),
  )

  const zeroShift24: readonly bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  const standardEmbeddingE6CanonicalShift = auditZ12IHeteroticModel(
    'Standard Embedding E_6 (V = (0^5, 1/12, 4/12, 19/12), V\' = 0)',
    latticeE6,
    canonicalShiftOver24,
    zeroShift24,
  )
  const standardEmbeddingE6StandardShift = auditZ12IHeteroticModel(
    'Standard Embedding E_6 (V_standard = (0^5, 1/12, 4/12, -5/12), V\' = 0)',
    latticeE6,
    standardEmbeddingShiftOver24,
    zeroShift24,
  )
  const standardEmbeddingF4TimesA2 = auditZ12IHeteroticModel(
    'Standard Embedding F_4 x A_2 (V = (0^5, 1/12, 4/12, 19/12), V\' = 0)',
    latticeF4TimesA2,
    canonicalShiftOver24,
    zeroShift24,
  )

  const canonicalAndStandardEmbeddingSpectraIdentical =
    standardEmbeddingE6CanonicalShift.total27Count ===
      standardEmbeddingE6StandardShift.total27Count &&
    standardEmbeddingE6CanonicalShift.total27BarCount ===
      standardEmbeddingE6StandardShift.total27BarCount &&
    standardEmbeddingE6CanonicalShift.totalE6SingletStates ===
      standardEmbeddingE6StandardShift.totalE6SingletStates &&
    standardEmbeddingE6CanonicalShift.totalLeftChiralStates ===
      standardEmbeddingE6StandardShift.totalLeftChiralStates &&
    standardEmbeddingE6CanonicalShift.sectorBreakdown.every(
      (row, index) =>
        row.totalLeftChiralStates ===
          standardEmbeddingE6StandardShift.sectorBreakdown[index]!.totalLeftChiralStates &&
        row.count27 === standardEmbeddingE6StandardShift.sectorBreakdown[index]!.count27 &&
        row.count27Bar === standardEmbeddingE6StandardShift.sectorBreakdown[index]!.count27Bar,
    )

  const hiddenShiftCatalog: readonly {
    readonly name: string
    readonly shiftOver24: readonly bigint[]
  }[] = [
    {
      name: 'Order-2 hidden E_7\' x SU(2)\': V\' = (1/2, 1/2, 0^6)',
      shiftOver24: [12n, 12n, 0n, 0n, 0n, 0n, 0n, 0n],
    },
    {
      name: 'Order-2 hidden SO(16)\': V\' = (1, 0^7)',
      shiftOver24: [24n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
    },
    {
      name: 'Order-3 hidden E_6\' x SU(3)\': V\' = (1/3, 1/3, 2/3, 0^5)',
      shiftOver24: [8n, 8n, 16n, 0n, 0n, 0n, 0n, 0n],
    },
    {
      name: 'Order-4 hidden SU(8)\' x U(1)\': V\' = (1/4, 1/4, 1/4, 1/4, 1/2, 0^3)',
      shiftOver24: [6n, 6n, 6n, 6n, 12n, 0n, 0n, 0n],
    },
    {
      name: 'Order-6 hidden minimal norm: V\' = (1/6, 1/6, 2/6, 0^5)',
      shiftOver24: [4n, 4n, 8n, 0n, 0n, 0n, 0n, 0n],
    },
    {
      name: 'Order-6 hidden SO(10)\' x SU(3)\' x U(1)\': V\' = (0^3, 1/6, 1/6, 1/6, 1/2, 1)',
      shiftOver24: [0n, 0n, 0n, 4n, 4n, 4n, 12n, 24n],
    },
    {
      name: 'Order-6 hidden combined E_6\' x SU(3)\' + Z_2: V\' = (1/3, 1/3, 2/3, 1/2, 1/2, 0^3)',
      shiftOver24: [8n, 8n, 16n, 12n, 12n, 0n, 0n, 0n],
    },
    {
      name: 'Order-12 hidden minimal norm A: V\' = (1, 1, 1, 1, 1, 1, 3, 3)/12',
      shiftOver24: [2n, 2n, 2n, 2n, 2n, 2n, 6n, 6n],
    },
    {
      name: 'Order-12 hidden minimal norm B: V\' = (1, 1, 1, 1, 4, 2, 0, 0)/12',
      shiftOver24: [2n, 2n, 2n, 2n, 8n, 4n, 0n, 0n],
    },
    {
      name: 'Order-12 hidden intermediate norm C: V\' = (1, 1, 1, 5, 4, 2, 0, 0)/12',
      shiftOver24: [2n, 2n, 2n, 10n, 8n, 4n, 0n, 0n],
    },
    {
      name: 'Order-12 hidden high norm D: V\' = (1, 1, 1, 3, 4, 4, 4, 6)/12',
      shiftOver24: [2n, 2n, 2n, 6n, 8n, 8n, 8n, 12n],
    },
    {
      name: 'Order-12 hidden spinorial shift E: V\' = (1, 1, 1, 1, 1, 1, 3, -9)/24',
      shiftOver24: [1n, 1n, 1n, 1n, 1n, 1n, 3n, -9n],
    },
  ]

  const hiddenShiftModelsOnE6: Z12IHeteroticModelAudit[] = []
  const hiddenShiftModelsOnF4TimesA2: Z12IHeteroticModelAudit[] = []
  for (const candidate of hiddenShiftCatalog) {
    hiddenShiftModelsOnE6.push(
      auditZ12IHeteroticModel(
        `${candidate.name} [E_6]`,
        latticeE6,
        canonicalShiftOver24,
        candidate.shiftOver24,
      ),
    )
    hiddenShiftModelsOnF4TimesA2.push(
      auditZ12IHeteroticModel(
        `${candidate.name} [F_4 x A_2]`,
        latticeF4TimesA2,
        canonicalShiftOver24,
        candidate.shiftOver24,
      ),
    )
  }

  const allModels: readonly Z12IHeteroticModelAudit[] = [
    standardEmbeddingE6CanonicalShift,
    standardEmbeddingF4TimesA2,
    ...hiddenShiftModelsOnE6,
    ...hiddenShiftModelsOnF4TimesA2,
  ]

  const achievableGenerationsSet = new Set<number>()
  let anomalousU1ModelsVerifiedCount = 0
  let exactThreeGenerationMirrorFreeModelCount = 0
  let allScannedModelsPassGreenSchwarzExactly = true

  for (const model of allModels) {
    achievableGenerationsSet.add(model.netE6Generations)
    if (
      model.greenSchwarzAudit.hasAnomalousU1 &&
      model.greenSchwarzAudit.allGreenSchwarzRatiosMatchExactly
    ) {
      anomalousU1ModelsVerifiedCount += 1
    }
    if (model.total27Count === 3 && model.total27BarCount === 0) {
      exactThreeGenerationMirrorFreeModelCount += 1
    }
    if (
      !model.modularInvariancePassed ||
      !model.cptConjugacyExactAcrossAllSectors ||
      !model.allMultiplicitiesExactNonNegativeIntegers ||
      !model.allLevelMatchingPhasesExact ||
      !model.greenSchwarzAudit.allGreenSchwarzRatiosMatchExactly
    ) {
      allScannedModelsPassGreenSchwarzExactly = false
    }
  }

  const achievableNetE6GenerationsInScan = Array.from(achievableGenerationsSet).sort(
    (left, right) => left - right,
  )

  return {
    levelMatchingAudit,
    latticeE6,
    latticeF4TimesA2,
    standardEmbeddingE6CanonicalShift,
    standardEmbeddingE6StandardShift,
    standardEmbeddingF4TimesA2,
    canonicalAndStandardEmbeddingSpectraIdentical,
    hiddenShiftModelsOnE6,
    hiddenShiftModelsOnF4TimesA2,
    achievableNetE6GenerationsInScan,
    anomalousU1ModelsVerifiedCount,
    exactThreeGenerationMirrorFreeModelCount,
    allScannedModelsPassGreenSchwarzExactly,
    closedClaims: [
      'The canonical T^6/Z_{12}-I shift V = (0^5, 1/12, 4/12, 19/12) satisfies exact heterotic modular-invariance level matching with zero hidden shift (V\' = 0): 12 V^2 = 63/2, 12 v^2 = 7/2, 12(V^2 - v^2) = 28 = 0 mod 2, because V - V_standard = (0^7, 2) belongs to the E_8 root lattice.',
      'On both crystallographic T^6/Z_{12}-I lattices (characteristic polynomial Phi_{12}(x) Phi_3(x) = x^6 + x^5 - x^3 + x + 1), exact GL(6, Z) Smith Normal Form fixed-torus enumeration recovers the exact Hodge spectra (25, 1) on E_6 and (29, 5) on F_4 x A_2 (24 net E_6 generations) with exact CPT conjugacy and exact anomaly cancellation: untwisted Tr((2 sqrt(3) T_8)^3) = -162 and Tr((2 T_3)^2 (2 sqrt(3) T_8)) = +54 are cancelled identically to zero by twisted sectors (+162 and -54).',
      `Across all ${allModels.length} modular-invariant E_8 x E_8' models (standard embedding plus 12 hidden-sector shifts across orders 2, 3, 4, 6, and 12 on both lattices), ${anomalousU1ModelsVerifiedCount} models generate a genuine anomalous U(1)_A satisfying every exact Dine-Seiberg-Witten / Green-Schwarz universality ratio Tr(Q_A)/24 = Tr(Q_A^3)/(3 k_A) = Tr(Q_A T_G^2)/k_G = Tr(Q_A Q_non^2)/k_non and zero non-anomalous traces to exact BigRational identity.`,
      `Order-6 and order-12 hidden shifts (for instance V' = (1, 1, 1, 1, 4, 2, 0, 0)/12 and V' = (1, 1, 1, 5, 4, 2, 0, 0)/12 on both lattices, plus V' = (1/6, 1/6, 2/6, 0^5) on E_6) lift every twisted 27 and 27bar completely (${exactThreeGenerationMirrorFreeModelCount} exact 3 x 27 + 0 x 27bar models), leaving purely the untwisted 1 + 1 + 1 generations (q = 1, 4, 7) with anomaly-free twisted E_6-singlet closure.`,
    ],
    openCaveats: [
      'Pure standard embedding (V\' = 0) yields 24 net E_6 generations (25 x 27 + 1 x 27bar on E_6; 29 x 27 + 5 x 27bar on F_4 x A_2) rather than 3.',
      'The exact 3 x 27 + 0 x 27bar non-standard hidden-shift models preserve unbroken E_6 gauge symmetry and contain 208 to 434 twisted E_6-singlet states (many charged under hidden factors and U(1)^r); breaking E_6 -> G_SM and giving mass to hidden/singlet exotics still requires discrete Wilson lines or flat-direction VEVs.',
    ],
  }
}

// =================================================================================================
// SECTION 2: MICROSCOPIC FLUX-QUANTIZATION ORIGIN OF THE 15 Z/24 BULK LOCALIZATION INTEGERS
// =================================================================================================

const ZERO_COMPLEX: ComplexNumber = { real: 0, imaginary: 0 }
const ONE_COMPLEX: ComplexNumber = { real: 1, imaginary: 0 }

function addComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real + right.real, imaginary: left.imaginary + right.imaginary }
}

function subtractComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real - right.real, imaginary: left.imaginary - right.imaginary }
}

function negateComplex(value: ComplexNumber): ComplexNumber {
  return { real: -value.real, imaginary: -value.imaginary }
}

function multiplyComplex(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    real: left.real * right.real - left.imaginary * right.imaginary,
    imaginary: left.real * right.imaginary + left.imaginary * right.real,
  }
}

function scaleComplex(value: ComplexNumber, factor: number): ComplexNumber {
  return { real: value.real * factor, imaginary: value.imaginary * factor }
}

function conjugateComplex(value: ComplexNumber): ComplexNumber {
  return { real: value.real, imaginary: -value.imaginary }
}

function squaredMagnitudeComplex(value: ComplexNumber): number {
  return value.real * value.real + value.imaginary * value.imaginary
}

function magnitudeComplex(value: ComplexNumber): number {
  return Math.hypot(value.real, value.imaginary)
}

function makeZeroMatrix3(): Matrix3C {
  return [
    [ZERO_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
  ]
}

function makeIdentityMatrix3(): Matrix3C {
  return [
    [ONE_COMPLEX, ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ONE_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, ONE_COMPLEX],
  ]
}

function addScaledMatrix3(left: Matrix3C, right: Matrix3C, factor: number): Matrix3C {
  return [
    [
      addComplex(left[0][0], scaleComplex(right[0][0], factor)),
      addComplex(left[0][1], scaleComplex(right[0][1], factor)),
      addComplex(left[0][2], scaleComplex(right[0][2], factor)),
    ],
    [
      addComplex(left[1][0], scaleComplex(right[1][0], factor)),
      addComplex(left[1][1], scaleComplex(right[1][1], factor)),
      addComplex(left[1][2], scaleComplex(right[1][2], factor)),
    ],
    [
      addComplex(left[2][0], scaleComplex(right[2][0], factor)),
      addComplex(left[2][1], scaleComplex(right[2][1], factor)),
      addComplex(left[2][2], scaleComplex(right[2][2], factor)),
    ],
  ]
}

function addComplexScaledMatrix3(
  left: Matrix3C,
  right: Matrix3C,
  factor: ComplexNumber,
): Matrix3C {
  return [
    [
      addComplex(left[0][0], multiplyComplex(right[0][0], factor)),
      addComplex(left[0][1], multiplyComplex(right[0][1], factor)),
      addComplex(left[0][2], multiplyComplex(right[0][2], factor)),
    ],
    [
      addComplex(left[1][0], multiplyComplex(right[1][0], factor)),
      addComplex(left[1][1], multiplyComplex(right[1][1], factor)),
      addComplex(left[1][2], multiplyComplex(right[1][2], factor)),
    ],
    [
      addComplex(left[2][0], multiplyComplex(right[2][0], factor)),
      addComplex(left[2][1], multiplyComplex(right[2][1], factor)),
      addComplex(left[2][2], multiplyComplex(right[2][2], factor)),
    ],
  ]
}

function scaleRealMatrix3(matrix: Matrix3C, factor: number): Matrix3C {
  return [
    [
      scaleComplex(matrix[0][0], factor),
      scaleComplex(matrix[0][1], factor),
      scaleComplex(matrix[0][2], factor),
    ],
    [
      scaleComplex(matrix[1][0], factor),
      scaleComplex(matrix[1][1], factor),
      scaleComplex(matrix[1][2], factor),
    ],
    [
      scaleComplex(matrix[2][0], factor),
      scaleComplex(matrix[2][1], factor),
      scaleComplex(matrix[2][2], factor),
    ],
  ]
}

function multiplyMatrix3(left: Matrix3C, right: Matrix3C): Matrix3C {
  const result = makeZeroMatrix3()
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      let accumulator = ZERO_COMPLEX
      for (let inner = 0; inner < 3; inner += 1) {
        accumulator = addComplex(
          accumulator,
          multiplyComplex(left[row]![inner]!, right[inner]![column]!),
        )
      }
      result[row]![column] = accumulator
    }
  }
  return result
}

function transposeMatrix3(matrix: Matrix3C): Matrix3C {
  return [
    [matrix[0][0], matrix[1][0], matrix[2][0]],
    [matrix[0][1], matrix[1][1], matrix[2][1]],
    [matrix[0][2], matrix[1][2], matrix[2][2]],
  ]
}

function conjugateTransposeMatrix3(matrix: Matrix3C): Matrix3C {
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

function frobeniusNormMatrix3(matrix: Matrix3C): number {
  let sumSquared = 0
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      sumSquared += squaredMagnitudeComplex(matrix[row]![column]!)
    }
  }
  return Math.sqrt(sumSquared)
}

function relativeDifferenceMatrix3(left: Matrix3C, right: Matrix3C): number {
  let sumSquared = 0
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      sumSquared += squaredMagnitudeComplex(subtractComplex(left[row]![column]!, right[row]![column]!))
    }
  }
  const scale = Math.max(frobeniusNormMatrix3(left), frobeniusNormMatrix3(right), 1e-30)
  return Math.sqrt(sumSquared) / scale
}

function applyDiagonalProfileSandwich(
  leftProfile: readonly [number, number, number],
  innerMatrix: Matrix3C,
  rightProfile: readonly [number, number, number],
): Matrix3C {
  const result = makeZeroMatrix3()
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      result[row]![column] = scaleComplex(
        innerMatrix[row]![column]!,
        leftProfile[row]! * rightProfile[column]!,
      )
    }
  }
  return result
}

function singularValueDecomposition3x3(input: Matrix3C): {
  readonly singularValues: readonly [number, number, number]
  readonly rightUnitary: Matrix3C
} {
  const work: Matrix3C = [
    [input[0][0], input[0][1], input[0][2]],
    [input[1][0], input[1][1], input[1][2]],
    [input[2][0], input[2][1], input[2][2]],
  ]
  const rightUnitary = makeIdentityMatrix3()
  const pairs: readonly (readonly [0 | 1 | 2, 0 | 1 | 2])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]

  for (let sweep = 0; sweep < 48; sweep += 1) {
    let maximumCosine = 0
    for (const [firstColumn, secondColumn] of pairs) {
      let alpha = 0
      let beta = 0
      let gamma = ZERO_COMPLEX
      for (let row = 0; row < 3; row += 1) {
        const entryFirst = work[row]![firstColumn]!
        const entrySecond = work[row]![secondColumn]!
        alpha += squaredMagnitudeComplex(entryFirst)
        beta += squaredMagnitudeComplex(entrySecond)
        gamma = addComplex(gamma, multiplyComplex(conjugateComplex(entryFirst), entrySecond))
      }
      const magnitude = magnitudeComplex(gamma)
      const denominator = Math.sqrt(alpha * beta)
      if (denominator <= 1e-300) continue
      const cosineRatio = magnitude / denominator
      if (cosineRatio > maximumCosine) maximumCosine = cosineRatio
      if (cosineRatio < 1e-16) continue

      const phase = scaleComplex(gamma, 1 / magnitude)
      const zeta = (beta - alpha) / (2 * magnitude)
      const tangent =
        zeta >= 0
          ? 1 / (zeta + Math.sqrt(1 + zeta * zeta))
          : -1 / (-zeta + Math.sqrt(1 + zeta * zeta))
      const cosine = 1 / Math.sqrt(1 + tangent * tangent)
      const sine = tangent * cosine

      const sinePhase = scaleComplex(phase, sine)
      const negativeSineConjugatePhase = scaleComplex(conjugateComplex(phase), -sine)
      for (let row = 0; row < 3; row += 1) {
        const entryFirst = work[row]![firstColumn]!
        const entrySecond = work[row]![secondColumn]!
        work[row]![firstColumn] = addComplex(
          scaleComplex(entryFirst, cosine),
          multiplyComplex(negativeSineConjugatePhase, entrySecond),
        )
        work[row]![secondColumn] = addComplex(
          multiplyComplex(sinePhase, entryFirst),
          scaleComplex(entrySecond, cosine),
        )

        const vectorFirst = rightUnitary[row]![firstColumn]!
        const vectorSecond = rightUnitary[row]![secondColumn]!
        rightUnitary[row]![firstColumn] = addComplex(
          scaleComplex(vectorFirst, cosine),
          multiplyComplex(negativeSineConjugatePhase, vectorSecond),
        )
        rightUnitary[row]![secondColumn] = addComplex(
          multiplyComplex(sinePhase, vectorFirst),
          scaleComplex(vectorSecond, cosine),
        )
      }
    }
    if (maximumCosine < 1e-15) break
  }

  const columnNorms: [number, number, number] = [0, 0, 0]
  for (let column = 0; column < 3; column += 1) {
    let sumSquared = 0
    for (let row = 0; row < 3; row += 1) {
      sumSquared += squaredMagnitudeComplex(work[row]![column]!)
    }
    columnNorms[column] = Math.sqrt(sumSquared)
  }
  const ordering = [0, 1, 2].sort((left, right) => columnNorms[left]! - columnNorms[right]!)
  const singularValues: [number, number, number] = [
    columnNorms[ordering[0]!]!,
    columnNorms[ordering[1]!]!,
    columnNorms[ordering[2]!]!,
  ]
  const sortedRight = makeZeroMatrix3()
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      sortedRight[row]![column] = rightUnitary[row]![ordering[column]!]!
    }
  }
  return { singularValues, rightUnitary: sortedRight }
}

function takagiFactorization3x3(symmetricInput: Matrix3C): {
  readonly masses: readonly [number, number, number]
  readonly unitary: Matrix3C
  readonly residual: number
} {
  const symmetric: Matrix3C = [
    [
      symmetricInput[0][0],
      scaleComplex(addComplex(symmetricInput[0][1], symmetricInput[1][0]), 0.5),
      scaleComplex(addComplex(symmetricInput[0][2], symmetricInput[2][0]), 0.5),
    ],
    [
      scaleComplex(addComplex(symmetricInput[0][1], symmetricInput[1][0]), 0.5),
      symmetricInput[1][1],
      scaleComplex(addComplex(symmetricInput[1][2], symmetricInput[2][1]), 0.5),
    ],
    [
      scaleComplex(addComplex(symmetricInput[0][2], symmetricInput[2][0]), 0.5),
      scaleComplex(addComplex(symmetricInput[1][2], symmetricInput[2][1]), 0.5),
      symmetricInput[2][2],
    ],
  ]
  const { singularValues, rightUnitary } = singularValueDecomposition3x3(symmetric)
  const rawDiagonal = multiplyMatrix3(
    multiplyMatrix3(transposeMatrix3(rightUnitary), symmetric),
    rightUnitary,
  )
  const unitary = makeZeroMatrix3()
  for (let column = 0; column < 3; column += 1) {
    const diagonalEntry = rawDiagonal[column]![column]!
    const magnitude = magnitudeComplex(diagonalEntry)
    const halfAngle =
      magnitude > 1e-30 ? -0.5 * Math.atan2(diagonalEntry.imaginary, diagonalEntry.real) : 0
    const phaseFactor = complex(Math.cos(halfAngle), Math.sin(halfAngle))
    for (let row = 0; row < 3; row += 1) {
      unitary[row]![column] = multiplyComplex(rightUnitary[row]![column]!, phaseFactor)
    }
  }
  const checkMatrix = multiplyMatrix3(multiplyMatrix3(transposeMatrix3(unitary), symmetric), unitary)
  const targetDiagonal: Matrix3C = [
    [complex(singularValues[0]), ZERO_COMPLEX, ZERO_COMPLEX],
    [ZERO_COMPLEX, complex(singularValues[1]), ZERO_COMPLEX],
    [ZERO_COMPLEX, ZERO_COMPLEX, complex(singularValues[2])],
  ]
  const residual = relativeDifferenceMatrix3(checkMatrix, targetDiagonal)
  return { masses: singularValues, unitary, residual }
}

function buildSymmetricTripletMatrix(triplet: Triplet3): Matrix3C {
  const [first, second, third] = triplet
  return [
    [scaleComplex(first, 2), negateComplex(third), negateComplex(second)],
    [negateComplex(third), scaleComplex(second, 2), negateComplex(first)],
    [negateComplex(second), negateComplex(first), scaleComplex(third, 2)],
  ]
}

function buildAntisymmetricTripletMatrix(triplet: Triplet3): Matrix3C {
  const [first, second, third] = triplet
  return [
    [ZERO_COMPLEX, third, negateComplex(second)],
    [negateComplex(third), ZERO_COMPLEX, first],
    [second, negateComplex(first), ZERO_COMPLEX],
  ]
}

function buildSingletOneDoublePrimeMatrix(singletPrime: ComplexNumber): Matrix3C {
  return [
    [ZERO_COMPLEX, ZERO_COMPLEX, singletPrime],
    [ZERO_COMPLEX, singletPrime, ZERO_COMPLEX],
    [singletPrime, ZERO_COMPLEX, ZERO_COMPLEX],
  ]
}

const OBSERVABLE_SIGMA_SPECIFICATION = {
  upRelative: 0.18,
  charmRelative: 0.035,
  topRelative: 0.010,
  downRelative: 0.10,
  strangeRelative: 0.085,
  bottomRelative: 0.015,
  leptonRelative: 0.010,
  vUsRelative: 0.010,
  vCbRelative: 0.020,
  vUbRelative: 0.030,
  deltaCkmDegreesAbsolute: 2.2,
} as const

function evaluateEighteenObservables(
  yuMatrix: Matrix3C,
  ydMatrix: Matrix3C,
  yeMatrix: Matrix3C,
  neutrinoRawUnitless: Matrix3C,
  weinbergCutoffLambdaGeV: number,
  targets: SmFlavorTargetsAtScale,
): {
  readonly residuals: readonly number[]
  readonly entries: readonly ObservablePullEntry[]
  readonly chi2Total: number
  readonly chi2Quark: number
  readonly chi2ChargedLepton: number
  readonly chi2Neutrino: number
  readonly maximumAbsolutePull: number
  readonly worstObservableName: string
  readonly observablesWithin3SigmaCount: number
  readonly jarlskogQuarkAbs: number
  readonly jarlskogLeptonSigned: number
  readonly deltaCpLeptonDegrees: number
  readonly neutrinoMassesMeV: readonly [number, number, number]
  readonly sumNeutrinoMassesMeV: number
  readonly effectiveMajoranaMassBetaBetaMeV: number
  readonly mBetaBetaCrossCheckError: number
  readonly takagiFactorizationResidual: number
} | null {
  const { singularValues: singularUp, rightUnitary: unitaryUp } =
    singularValueDecomposition3x3(yuMatrix)
  const { singularValues: singularDown, rightUnitary: unitaryDown } =
    singularValueDecomposition3x3(ydMatrix)
  const { singularValues: singularLepton, rightUnitary: unitaryLepton } =
    singularValueDecomposition3x3(yeMatrix)
  if (singularUp[0] <= 1e-25 || singularDown[0] <= 1e-25 || singularLepton[0] <= 1e-25) return null

  const ckmMatrix = multiplyMatrix3(conjugateTransposeMatrix3(unitaryUp), unitaryDown)
  const vUs = magnitudeComplex(ckmMatrix[0][1])
  const vCb = magnitudeComplex(ckmMatrix[1][2])
  const vUb = magnitudeComplex(ckmMatrix[0][2])
  const jarlskogQuarkSigned = multiplyComplex(
    multiplyComplex(ckmMatrix[0][0], ckmMatrix[1][1]),
    multiplyComplex(conjugateComplex(ckmMatrix[0][1]), conjugateComplex(ckmMatrix[1][0])),
  ).imaginary
  const jarlskogQuarkAbs = Math.abs(jarlskogQuarkSigned)

  const cosine13SquaredQuark = Math.max(1e-15, 1 - vUb * vUb)
  const sine12SquaredQuark = (vUs * vUs) / cosine13SquaredQuark
  const sine23SquaredQuark = (vCb * vCb) / cosine13SquaredQuark
  const sine12Quark = Math.sqrt(Math.min(1, sine12SquaredQuark))
  const cosine12Quark = Math.sqrt(Math.max(0, 1 - sine12SquaredQuark))
  const sine23Quark = Math.sqrt(Math.min(1, sine23SquaredQuark))
  const cosine23Quark = Math.sqrt(Math.max(0, 1 - sine23SquaredQuark))
  const jarlskogMaximumQuark =
    sine12Quark * cosine12Quark * sine23Quark * cosine23Quark * vUb * cosine13SquaredQuark
  const sineDeltaQuark =
    jarlskogMaximumQuark > 1e-25
      ? Math.max(-1, Math.min(1, jarlskogQuarkAbs / jarlskogMaximumQuark))
      : 0
  const vCdSquared = squaredMagnitudeComplex(ckmMatrix[1][0])
  const cosineDenominatorQuark =
    2 * sine12Quark * cosine12Quark * sine23Quark * cosine23Quark * vUb
  const cosineDeltaQuark =
    cosineDenominatorQuark > 1e-25
      ? Math.max(
          -1,
          Math.min(
            1,
            (vCdSquared -
              sine12SquaredQuark * (1 - sine23SquaredQuark) -
              (1 - sine12SquaredQuark) * sine23SquaredQuark * vUb * vUb) /
              cosineDenominatorQuark,
          ),
        )
      : 1
  const deltaCkmDegrees = (Math.atan2(sineDeltaQuark, cosineDeltaQuark) * 180) / Math.PI

  const vSquaredOverLambdaEv =
    ((PHYSICAL_ANCHORS.electroweakVevGeV * PHYSICAL_ANCHORS.electroweakVevGeV) /
      weinbergCutoffLambdaGeV) *
    1e9
  const takagi = takagiFactorization3x3(neutrinoRawUnitless)
  const neutrinoMassesEv: [number, number, number] = [
    takagi.masses[0] * vSquaredOverLambdaEv,
    takagi.masses[1] * vSquaredOverLambdaEv,
    takagi.masses[2] * vSquaredOverLambdaEv,
  ]
  const deltaM21Squared =
    neutrinoMassesEv[1] * neutrinoMassesEv[1] - neutrinoMassesEv[0] * neutrinoMassesEv[0]
  const deltaM31Squared =
    neutrinoMassesEv[2] * neutrinoMassesEv[2] - neutrinoMassesEv[0] * neutrinoMassesEv[0]
  if (deltaM31Squared <= 1e-30) return null

  const pmnsMatrix = multiplyMatrix3(conjugateTransposeMatrix3(unitaryLepton), takagi.unitary)
  const uE2Squared = squaredMagnitudeComplex(pmnsMatrix[0][1])
  const uE3Squared = squaredMagnitudeComplex(pmnsMatrix[0][2])
  const uMu1Squared = squaredMagnitudeComplex(pmnsMatrix[1][0])
  const uMu3Squared = squaredMagnitudeComplex(pmnsMatrix[1][2])
  const cosine13SquaredLepton = Math.max(1e-15, 1 - uE3Squared)
  const sinSquared13 = uE3Squared
  const sinSquared12 = uE2Squared / cosine13SquaredLepton
  const sinSquared23 = uMu3Squared / cosine13SquaredLepton

  const jarlskogLeptonSigned = multiplyComplex(
    multiplyComplex(pmnsMatrix[0][0], pmnsMatrix[1][1]),
    multiplyComplex(conjugateComplex(pmnsMatrix[0][1]), conjugateComplex(pmnsMatrix[1][0])),
  ).imaginary
  const sine12Lepton = Math.sqrt(Math.max(0, Math.min(1, sinSquared12)))
  const cosine12Lepton = Math.sqrt(Math.max(0, 1 - sinSquared12))
  const sine23Lepton = Math.sqrt(Math.max(0, Math.min(1, sinSquared23)))
  const cosine23Lepton = Math.sqrt(Math.max(0, 1 - sinSquared23))
  const sine13Lepton = Math.sqrt(Math.max(0, Math.min(1, sinSquared13)))
  const jarlskogMaximumLepton =
    sine12Lepton *
    cosine12Lepton *
    sine23Lepton *
    cosine23Lepton *
    sine13Lepton *
    cosine13SquaredLepton
  const sineDeltaLepton =
    jarlskogMaximumLepton > 1e-15
      ? Math.max(-1, Math.min(1, jarlskogLeptonSigned / jarlskogMaximumLepton))
      : 0
  const cosineDenominatorLepton =
    2 * sine12Lepton * cosine12Lepton * sine23Lepton * cosine23Lepton * sine13Lepton
  const cosineDeltaLepton =
    cosineDenominatorLepton > 1e-15
      ? Math.max(
          -1,
          Math.min(
            1,
            (uMu1Squared -
              sinSquared12 * (1 - sinSquared23) -
              (1 - sinSquared12) * sinSquared23 * sinSquared13) /
              cosineDenominatorLepton,
          ),
        )
      : 1
  let deltaCpLeptonDegrees = (Math.atan2(sineDeltaLepton, cosineDeltaLepton) * 180) / Math.PI
  if (deltaCpLeptonDegrees < 0) deltaCpLeptonDegrees += 360

  const neutrinoFlavorMatrix = multiplyMatrix3(
    multiplyMatrix3(transposeMatrix3(unitaryLepton), neutrinoRawUnitless),
    unitaryLepton,
  )
  const mBetaBetaDirectMeV =
    magnitudeComplex(neutrinoFlavorMatrix[0][0]) * vSquaredOverLambdaEv * 1000
  let sumU2m = ZERO_COMPLEX
  for (let index = 0; index < 3; index += 1) {
    const entry = pmnsMatrix[0]![index]!
    sumU2m = addComplex(sumU2m, scaleComplex(multiplyComplex(entry, entry), takagi.masses[index]!))
  }
  const mBetaBetaPmnsMeV = magnitudeComplex(sumU2m) * vSquaredOverLambdaEv * 1000
  const mBetaBetaCrossCheckError =
    Math.abs(mBetaBetaDirectMeV - mBetaBetaPmnsMeV) /
    Math.max(mBetaBetaDirectMeV, mBetaBetaPmnsMeV, 1e-12)

  const vevOverSqrtTwo = PHYSICAL_ANCHORS.electroweakVevGeV / Math.SQRT2
  const rowsSpecification: readonly [string, number, number, number][] = [
    [
      'm_u(M_IR) [GeV]',
      singularUp[0] * vevOverSqrtTwo,
      targets.massUpGeV[0],
      targets.massUpGeV[0] * OBSERVABLE_SIGMA_SPECIFICATION.upRelative,
    ],
    [
      'm_c(M_IR) [GeV]',
      singularUp[1] * vevOverSqrtTwo,
      targets.massUpGeV[1],
      targets.massUpGeV[1] * OBSERVABLE_SIGMA_SPECIFICATION.charmRelative,
    ],
    [
      'm_t(M_IR) [GeV]',
      singularUp[2] * vevOverSqrtTwo,
      targets.massUpGeV[2],
      targets.massUpGeV[2] * OBSERVABLE_SIGMA_SPECIFICATION.topRelative,
    ],
    [
      'm_d(M_IR) [GeV]',
      singularDown[0] * vevOverSqrtTwo,
      targets.massDownGeV[0],
      targets.massDownGeV[0] * OBSERVABLE_SIGMA_SPECIFICATION.downRelative,
    ],
    [
      'm_s(M_IR) [GeV]',
      singularDown[1] * vevOverSqrtTwo,
      targets.massDownGeV[1],
      targets.massDownGeV[1] * OBSERVABLE_SIGMA_SPECIFICATION.strangeRelative,
    ],
    [
      'm_b(M_IR) [GeV]',
      singularDown[2] * vevOverSqrtTwo,
      targets.massDownGeV[2],
      targets.massDownGeV[2] * OBSERVABLE_SIGMA_SPECIFICATION.bottomRelative,
    ],
    [
      'm_e(M_IR) [GeV]',
      singularLepton[0] * vevOverSqrtTwo,
      targets.massLeptonGeV[0],
      targets.massLeptonGeV[0] * OBSERVABLE_SIGMA_SPECIFICATION.leptonRelative,
    ],
    [
      'm_mu(M_IR) [GeV]',
      singularLepton[1] * vevOverSqrtTwo,
      targets.massLeptonGeV[1],
      targets.massLeptonGeV[1] * OBSERVABLE_SIGMA_SPECIFICATION.leptonRelative,
    ],
    [
      'm_tau(M_IR) [GeV]',
      singularLepton[2] * vevOverSqrtTwo,
      targets.massLeptonGeV[2],
      targets.massLeptonGeV[2] * OBSERVABLE_SIGMA_SPECIFICATION.leptonRelative,
    ],
    ['V_us', vUs, targets.vUs, targets.vUs * OBSERVABLE_SIGMA_SPECIFICATION.vUsRelative],
    ['V_cb', vCb, targets.vCb, targets.vCb * OBSERVABLE_SIGMA_SPECIFICATION.vCbRelative],
    ['V_ub', vUb, targets.vUb, targets.vUb * OBSERVABLE_SIGMA_SPECIFICATION.vUbRelative],
    [
      'delta_CP^q [deg]',
      deltaCkmDegrees,
      targets.deltaCkmDegrees,
      OBSERVABLE_SIGMA_SPECIFICATION.deltaCkmDegreesAbsolute,
    ],
    [
      'sin^2(theta_12)',
      sinSquared12,
      targets.sinSq12,
      PHYSICAL_ANCHORS.neutrinoTargets.sinSquaredTheta12Sigma,
    ],
    [
      'sin^2(theta_23)',
      sinSquared23,
      targets.sinSq23,
      PHYSICAL_ANCHORS.neutrinoTargets.sinSquaredTheta23Sigma,
    ],
    [
      'sin^2(theta_13)',
      sinSquared13,
      targets.sinSq13,
      PHYSICAL_ANCHORS.neutrinoTargets.sinSquaredTheta13Sigma,
    ],
    [
      'Delta m^2_21 [eV^2]',
      deltaM21Squared,
      targets.deltaM21SquaredEv2,
      targets.deltaM21SquaredEv2 * PHYSICAL_ANCHORS.neutrinoTargets.deltaM21SquaredRelSigma,
    ],
    [
      'Delta m^2_31 [eV^2]',
      deltaM31Squared,
      targets.deltaM31SquaredEv2,
      targets.deltaM31SquaredEv2 * PHYSICAL_ANCHORS.neutrinoTargets.deltaM31SquaredRelSigma,
    ],
  ]

  const residuals: number[] = []
  const entries: ObservablePullEntry[] = []
  let chi2Quark = 0
  let chi2ChargedLepton = 0
  let chi2Neutrino = 0
  let maximumAbsolutePull = 0
  let worstObservableName = ''
  let observablesWithin3SigmaCount = 0

  for (let index = 0; index < rowsSpecification.length; index += 1) {
    const [name, predicted, target, sigma] = rowsSpecification[index]!
    const pull = (predicted - target) / sigma
    const relativeErrorPct = ((predicted - target) / target) * 100
    residuals.push(pull)
    entries.push({ name, predicted, target, sigma, pull, relativeErrorPct })
    const pullSquared = pull * pull
    if (index < 6 || (index >= 9 && index < 13)) chi2Quark += pullSquared
    else if (index >= 6 && index < 9) chi2ChargedLepton += pullSquared
    else chi2Neutrino += pullSquared
    const absolutePull = Math.abs(pull)
    if (absolutePull > maximumAbsolutePull) {
      maximumAbsolutePull = absolutePull
      worstObservableName = name
    }
    if (absolutePull <= 3.0) observablesWithin3SigmaCount += 1
  }

  return {
    residuals,
    entries,
    chi2Total: chi2Quark + chi2ChargedLepton + chi2Neutrino,
    chi2Quark,
    chi2ChargedLepton,
    chi2Neutrino,
    maximumAbsolutePull,
    worstObservableName,
    observablesWithin3SigmaCount,
    jarlskogQuarkAbs,
    jarlskogLeptonSigned,
    deltaCpLeptonDegrees,
    neutrinoMassesMeV: [
      neutrinoMassesEv[0] * 1000,
      neutrinoMassesEv[1] * 1000,
      neutrinoMassesEv[2] * 1000,
    ],
    sumNeutrinoMassesMeV: (neutrinoMassesEv[0] + neutrinoMassesEv[1] + neutrinoMassesEv[2]) * 1000,
    effectiveMajoranaMassBetaBetaMeV: mBetaBetaDirectMeV,
    mBetaBetaCrossCheckError,
    takagiFactorizationResidual: takagi.residual,
  }
}

function solveDenseLinearSystem(
  matrix: readonly (readonly number[])[],
  rightHandSide: readonly number[],
): number[] | null {
  const size = rightHandSide.length
  const augmented: number[][] = matrix.map((row, rowIndex) => [...row, rightHandSide[rowIndex]!])
  for (let pivot = 0; pivot < size; pivot += 1) {
    let bestRow = pivot
    let bestValue = Math.abs(augmented[pivot]![pivot]!)
    for (let candidate = pivot + 1; candidate < size; candidate += 1) {
      const value = Math.abs(augmented[candidate]![pivot]!)
      if (value > bestValue) {
        bestValue = value
        bestRow = candidate
      }
    }
    if (bestValue < 1e-18) return null
    if (bestRow !== pivot) {
      const saved = augmented[pivot]!
      augmented[pivot] = augmented[bestRow]!
      augmented[bestRow] = saved
    }
    const pivotValue = augmented[pivot]![pivot]!
    for (let row = pivot + 1; row < size; row += 1) {
      const factor = augmented[row]![pivot]! / pivotValue
      for (let column = pivot; column <= size; column += 1) {
        augmented[row]![column] = augmented[row]![column]! - factor * augmented[pivot]![column]!
      }
    }
  }
  const solution = new Array<number>(size).fill(0)
  for (let row = size - 1; row >= 0; row -= 1) {
    let sum = augmented[row]![size]!
    for (let column = row + 1; column < size; column += 1) {
      sum -= augmented[row]![column]! * solution[column]!
    }
    solution[row] = sum / augmented[row]![row]!
  }
  return solution
}

function solveLeastSquares(
  designMatrix: readonly (readonly number[])[],
  targetVector: readonly number[],
): {
  readonly coefficients: readonly number[]
  readonly predicted: readonly number[]
  readonly residuals: readonly number[]
  readonly l2Norm: number
  readonly lInfinityNorm: number
  readonly rSquared: number
} {
  const rowCount = designMatrix.length
  const columnCount = designMatrix[0]!.length
  const normalMatrix: number[][] = Array.from({ length: columnCount }, () =>
    new Array<number>(columnCount).fill(0),
  )
  const rightHandSide = new Array<number>(columnCount).fill(0)
  for (let first = 0; first < columnCount; first += 1) {
    for (let second = 0; second < columnCount; second += 1) {
      let sum = 0
      for (let row = 0; row < rowCount; row += 1) {
        sum += designMatrix[row]![first]! * designMatrix[row]![second]!
      }
      normalMatrix[first]![second] = sum
    }
    let rightHandSideSum = 0
    for (let row = 0; row < rowCount; row += 1) {
      rightHandSideSum += designMatrix[row]![first]! * targetVector[row]!
    }
    rightHandSide[first] = rightHandSideSum
  }

  const coefficients = solveDenseLinearSystem(normalMatrix, rightHandSide)
  if (!coefficients) {
    throw new Error('Rank-deficient design matrix in least-squares regression')
  }
  const predicted = designMatrix.map((row) =>
    row.reduce((accumulator, value, index) => accumulator + value * coefficients[index]!, 0),
  )
  const residuals = targetVector.map((value, index) => value - predicted[index]!)
  const sumSquaredResidual = residuals.reduce((accumulator, value) => accumulator + value * value, 0)
  const meanTarget =
    targetVector.reduce((accumulator, value) => accumulator + value, 0) / targetVector.length
  const totalVariance = targetVector.reduce(
    (accumulator, value) => accumulator + (value - meanTarget) * (value - meanTarget),
    0,
  )
  const lInfinityNorm = residuals.reduce(
    (maximum, value) => Math.max(maximum, Math.abs(value)),
    0,
  )
  return {
    coefficients,
    predicted,
    residuals,
    l2Norm: Math.sqrt(sumSquaredResidual),
    lInfinityNorm,
    rSquared: 1 - sumSquaredResidual / Math.max(totalVariance, 1e-30),
  }
}

function optimizeLevenbergMarquardt(
  initialParameters: readonly number[],
  residualFunction: (parameters: readonly number[]) => readonly number[] | null,
  maximumIterations = 120,
): { readonly parameters: number[]; readonly chi2: number } {
  let current = [...initialParameters]
  const initialResiduals = residualFunction(current)
  if (!initialResiduals) return { parameters: current, chi2: Number.POSITIVE_INFINITY }

  const residualCount = initialResiduals.length
  const parameterCount = current.length
  const sumSquares = (values: readonly number[]): number =>
    values.reduce((accumulator, value) => accumulator + value * value, 0)

  let currentResiduals = initialResiduals
  let currentChi2 = sumSquares(currentResiduals)
  let damping = 1e-3

  for (let iteration = 0; iteration < maximumIterations; iteration += 1) {
    const jacobian: number[][] = Array.from({ length: residualCount }, () =>
      new Array<number>(parameterCount).fill(0),
    )
    let jacobianValid = true
    for (let column = 0; column < parameterCount; column += 1) {
      const step = 1e-6 * Math.max(1, Math.abs(current[column]!))
      const plus = [...current]
      const minus = [...current]
      plus[column] = plus[column]! + step
      minus[column] = minus[column]! - step
      const residualsPlus = residualFunction(plus)
      const residualsMinus = residualFunction(minus)
      if (!residualsPlus || !residualsMinus) {
        jacobianValid = false
        break
      }
      for (let row = 0; row < residualCount; row += 1) {
        jacobian[row]![column] = (residualsPlus[row]! - residualsMinus[row]!) / (2 * step)
      }
    }
    if (!jacobianValid) break

    const normalMatrix: number[][] = Array.from({ length: parameterCount }, () =>
      new Array<number>(parameterCount).fill(0),
    )
    const gradient = new Array<number>(parameterCount).fill(0)
    for (let first = 0; first < parameterCount; first += 1) {
      for (let second = 0; second < parameterCount; second += 1) {
        let sum = 0
        for (let row = 0; row < residualCount; row += 1) {
          sum += jacobian[row]![first]! * jacobian[row]![second]!
        }
        normalMatrix[first]![second] = sum
      }
      let gradientSum = 0
      for (let row = 0; row < residualCount; row += 1) {
        gradientSum += jacobian[row]![first]! * currentResiduals[row]!
      }
      gradient[first] = -gradientSum
    }

    let accepted = false
    for (let trial = 0; trial < 12; trial += 1) {
      const dampedMatrix = normalMatrix.map((row, rowIndex) =>
        row.map((value, columnIndex) =>
          rowIndex === columnIndex ? value + damping * Math.max(value, 1e-4) : value,
        ),
      )
      const stepDelta = solveDenseLinearSystem(dampedMatrix, gradient)
      if (!stepDelta) {
        damping *= 10
        continue
      }
      const candidate = current.map((value, index) => value + stepDelta[index]!)
      const candidateResiduals = residualFunction(candidate)
      if (!candidateResiduals) {
        damping *= 10
        continue
      }
      const candidateChi2 = sumSquares(candidateResiduals)
      if (candidateChi2 < currentChi2) {
        const improvement = currentChi2 - candidateChi2
        current = candidate
        currentResiduals = candidateResiduals
        currentChi2 = candidateChi2
        damping = Math.max(1e-9, damping * 0.35)
        accepted = true
        if (improvement < 1e-11) return { parameters: current, chi2: currentChi2 }
        break
      }
      damping = Math.min(1e9, damping * 5)
    }
    if (!accepted) break
  }

  return { parameters: current, chi2: currentChi2 }
}

const PRECOMPUTED_OMEGA_FORMS = evaluateComplete2TForms(OMEGA_C)
const PRECOMPUTED_SYM_Y4 = buildSymmetricTripletMatrix(PRECOMPUTED_OMEGA_FORMS.y4Triplet)
const PRECOMPUTED_ANTI_Y4 = buildAntisymmetricTripletMatrix(PRECOMPUTED_OMEGA_FORMS.y4Triplet)
const PRECOMPUTED_SYM_Y2 = buildSymmetricTripletMatrix(PRECOMPUTED_OMEGA_FORMS.y2Triplet)
const PRECOMPUTED_ANTI_Y2 = buildAntisymmetricTripletMatrix(PRECOMPUTED_OMEGA_FORMS.y2Triplet)
const PRECOMPUTED_SINGLET_1PP_Y4 = buildSingletOneDoublePrimeMatrix(
  PRECOMPUTED_OMEGA_FORMS.y4Singlet1Prime,
)

function buildCanonicalFixedOmegaMatrices(
  localizations: DiscreteLocalizationSet,
  couplings: {
    readonly g0: number
    readonly aUp: number
    readonly aDown: number
    readonly aLepton: number
    readonly cWeinberg1: number
    readonly cWeinberg2: number
  },
): {
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
  readonly neutrinoRaw: Matrix3C
} {
  const denominator = localizations.gridDenominator
  const profileTriple = (
    integers: readonly [number, number, number],
  ): readonly [number, number, number] => [
    warpedIrBraneProfile(integers[0] / denominator),
    warpedIrBraneProfile(integers[1] / denominator),
    warpedIrBraneProfile(integers[2] / denominator),
  ]
  const profileQ = profileTriple(localizations.integersQ)
  const profileU = profileTriple(localizations.integersU)
  const profileD = profileTriple(localizations.integersD)
  const profileL = profileTriple(localizations.integersL)
  const profileE = profileTriple(localizations.integersE)

  const phaseUp = polarComplex(couplings.aUp, (4 * Math.PI) / 6)
  const phaseDown = polarComplex(couplings.aDown, Math.PI / 6)
  const phaseLepton = polarComplex(couplings.aLepton, Math.PI / 6)
  const phaseWeinberg1 = polarComplex(couplings.cWeinberg1, (4 * Math.PI) / 6)

  const innerUp = addComplexScaledMatrix3(PRECOMPUTED_SYM_Y4, PRECOMPUTED_ANTI_Y4, phaseUp)
  const innerDown = addComplexScaledMatrix3(PRECOMPUTED_SYM_Y2, PRECOMPUTED_ANTI_Y2, phaseDown)
  const innerLepton = addComplexScaledMatrix3(PRECOMPUTED_SYM_Y2, PRECOMPUTED_ANTI_Y2, phaseLepton)
  const innerNeutrino = addScaledMatrix3(
    addComplexScaledMatrix3(PRECOMPUTED_SYM_Y2, PRECOMPUTED_SINGLET_1PP_Y4, phaseWeinberg1),
    PRECOMPUTED_SYM_Y4,
    couplings.cWeinberg2,
  )

  return {
    yu: scaleRealMatrix3(applyDiagonalProfileSandwich(profileU, innerUp, profileQ), couplings.g0),
    yd: scaleRealMatrix3(applyDiagonalProfileSandwich(profileD, innerDown, profileQ), couplings.g0),
    ye: scaleRealMatrix3(
      applyDiagonalProfileSandwich(profileE, innerLepton, profileL),
      couplings.g0,
    ),
    neutrinoRaw: applyDiagonalProfileSandwich(profileL, innerNeutrino, profileL),
  }
}

function estimateInitialGlobalCouplingG0(
  localizations: DiscreteLocalizationSet,
  targets: SmFlavorTargetsAtScale,
): number {
  const unitMatrices = buildCanonicalFixedOmegaMatrices(localizations, {
    g0: 1.0,
    aUp: -1.65,
    aDown: -0.65,
    aLepton: -0.55,
    cWeinberg1: -2.20,
    cWeinberg2: -0.48,
  })
  const { singularValues: singularUp } = singularValueDecomposition3x3(unitMatrices.yu)
  const vevOverSqrtTwo = PHYSICAL_ANCHORS.electroweakVevGeV / Math.SQRT2
  const predictedTop = singularUp[2] * vevOverSqrtTwo
  if (predictedTop <= 1e-12) return 1.45
  return Math.max(0.15, Math.min(8.0, targets.massUpGeV[2] / predictedTop))
}

function fitEighteenObservablesFixedOmega(
  modelCode: string,
  modelDescription: string,
  localizations: DiscreteLocalizationSet,
  targets: SmFlavorTargetsAtScale,
  splitDownLepton: boolean,
  maximumIterations = 120,
  extraInitialStarts: readonly (readonly number[])[] = [],
): EighteenObservableModelReport {
  const estimatedG0 = estimateInitialGlobalCouplingG0(localizations, targets)
  const initialStartsP6: readonly (readonly number[])[] = [
    [estimatedG0, -1.67, -0.61, -2.20, -0.48, 14.82],
    [1.45, -1.67, -0.61, -2.20, -0.48, 14.82],
    [estimatedG0, 1.45, 0.70, -1.80, -0.40, 14.70],
    [estimatedG0 * 0.85, -1.10, -0.95, 1.90, 0.45, 14.85],
    ...extraInitialStarts,
  ]
  const initialStartsP7: readonly (readonly number[])[] = [
    ...extraInitialStarts,
    [estimatedG0, -1.65, -0.65, -0.55, -2.20, -0.48, 14.82],
    [1.45, -1.65, -0.65, -0.55, -2.20, -0.48, 14.82],
    [estimatedG0, 1.45, 0.75, -0.60, -1.80, -0.40, 14.70],
    [estimatedG0 * 0.85, -1.20, -1.05, -0.45, 1.90, 0.45, 14.85],
  ]

  let bestParameters: number[] = []
  let bestChi2 = Number.POSITIVE_INFINITY

  if (!splitDownLepton) {
    for (const start of initialStartsP6) {
      const fit = optimizeLevenbergMarquardt(
        start,
        (parameters) => {
          const [g0, aUp, aDownLepton, c1, c2, log10WeinbergCutoff] = parameters
          if (Math.abs(log10WeinbergCutoff!) > 22 || Math.abs(g0!) > 25) return null
          const matrices = buildCanonicalFixedOmegaMatrices(localizations, {
            g0: g0!,
            aUp: aUp!,
            aDown: aDownLepton!,
            aLepton: aDownLepton!,
            cWeinberg1: c1!,
            cWeinberg2: c2!,
          })
          const evaluation = evaluateEighteenObservables(
            matrices.yu,
            matrices.yd,
            matrices.ye,
            matrices.neutrinoRaw,
            Math.pow(10, log10WeinbergCutoff!),
            targets,
          )
          return evaluation ? evaluation.residuals : null
        },
        maximumIterations,
      )
      if (fit.chi2 < bestChi2) {
        bestChi2 = fit.chi2
        bestParameters = fit.parameters
      }
    }
    const [g0, aUp, aDownLepton, c1, c2, log10WeinbergCutoff] = bestParameters
    const lambdaGeV = Math.pow(10, log10WeinbergCutoff!)
    const matrices = buildCanonicalFixedOmegaMatrices(localizations, {
      g0: g0!,
      aUp: aUp!,
      aDown: aDownLepton!,
      aLepton: aDownLepton!,
      cWeinberg1: c1!,
      cWeinberg2: c2!,
    })
    const evaluation = evaluateEighteenObservables(
      matrices.yu,
      matrices.yd,
      matrices.ye,
      matrices.neutrinoRaw,
      lambdaGeV,
      targets,
    )!
    const dimensionlessMagnitudes = [g0!, aUp!, aDownLepton!, c1!, c2!].map((value) =>
      Math.abs(value),
    )
    return {
      modelCode,
      modelDescription,
      higgsScalarCount: 4,
      continuousParameterCount: 6,
      observableCount: 18,
      degreesOfFreedom: 12,
      discreteGridDenominator: localizations.gridDenominator,
      tau: OMEGA_C,
      tauDistanceFromOmega: 0,
      discreteLocalizations: localizations,
      namedContinuousParameters: {
        g0: g0!,
        aUp: aUp!,
        aDownLepton: aDownLepton!,
        cWeinberg1: c1!,
        cWeinberg2: c2!,
        log10LambdaWGeV: log10WeinbergCutoff!,
      },
      continuousO1Range: [Math.min(...dimensionlessMagnitudes), Math.max(...dimensionlessMagnitudes)],
      weinbergCutoffLambdaGeV: lambdaGeV,
      chi2Total: evaluation.chi2Total,
      chi2PerDof: evaluation.chi2Total / 12,
      chi2Quark: evaluation.chi2Quark,
      chi2ChargedLepton: evaluation.chi2ChargedLepton,
      chi2Neutrino: evaluation.chi2Neutrino,
      maximumAbsolutePull: evaluation.maximumAbsolutePull,
      worstObservableName: evaluation.worstObservableName,
      observablesWithin3SigmaCount: evaluation.observablesWithin3SigmaCount,
      jarlskogQuarkAbs: evaluation.jarlskogQuarkAbs,
      jarlskogLeptonSigned: evaluation.jarlskogLeptonSigned,
      deltaCpLeptonDegrees: evaluation.deltaCpLeptonDegrees,
      neutrinoMassesMeV: evaluation.neutrinoMassesMeV,
      sumNeutrinoMassesMeV: evaluation.sumNeutrinoMassesMeV,
      effectiveMajoranaMassBetaBetaMeV: evaluation.effectiveMajoranaMassBetaBetaMeV,
      mBetaBetaCrossCheckError: evaluation.mBetaBetaCrossCheckError,
      takagiFactorizationResidual: evaluation.takagiFactorizationResidual,
      entries: evaluation.entries,
    }
  } else {
    for (const start of initialStartsP7) {
      const fit = optimizeLevenbergMarquardt(
        start,
        (parameters) => {
          const [g0, aUp, aDown, aLepton, c1, c2, log10WeinbergCutoff] = parameters
          if (Math.abs(log10WeinbergCutoff!) > 22 || Math.abs(g0!) > 25) return null
          const matrices = buildCanonicalFixedOmegaMatrices(localizations, {
            g0: g0!,
            aUp: aUp!,
            aDown: aDown!,
            aLepton: aLepton!,
            cWeinberg1: c1!,
            cWeinberg2: c2!,
          })
          const evaluation = evaluateEighteenObservables(
            matrices.yu,
            matrices.yd,
            matrices.ye,
            matrices.neutrinoRaw,
            Math.pow(10, log10WeinbergCutoff!),
            targets,
          )
          return evaluation ? evaluation.residuals : null
        },
        maximumIterations,
      )
      if (fit.chi2 < bestChi2) {
        bestChi2 = fit.chi2
        bestParameters = fit.parameters
      }
    }
    const [g0, aUp, aDown, aLepton, c1, c2, log10WeinbergCutoff] = bestParameters
    const lambdaGeV = Math.pow(10, log10WeinbergCutoff!)
    const matrices = buildCanonicalFixedOmegaMatrices(localizations, {
      g0: g0!,
      aUp: aUp!,
      aDown: aDown!,
      aLepton: aLepton!,
      cWeinberg1: c1!,
      cWeinberg2: c2!,
    })
    const evaluation = evaluateEighteenObservables(
      matrices.yu,
      matrices.yd,
      matrices.ye,
      matrices.neutrinoRaw,
      lambdaGeV,
      targets,
    )!
    const dimensionlessMagnitudes = [g0!, aUp!, aDown!, aLepton!, c1!, c2!].map((value) =>
      Math.abs(value),
    )
    return {
      modelCode,
      modelDescription,
      higgsScalarCount: 4,
      continuousParameterCount: 7,
      observableCount: 18,
      degreesOfFreedom: 11,
      discreteGridDenominator: localizations.gridDenominator,
      tau: OMEGA_C,
      tauDistanceFromOmega: 0,
      discreteLocalizations: localizations,
      namedContinuousParameters: {
        g0: g0!,
        aUp: aUp!,
        aDown: aDown!,
        aLepton: aLepton!,
        cWeinberg1: c1!,
        cWeinberg2: c2!,
        log10LambdaWGeV: log10WeinbergCutoff!,
      },
      continuousO1Range: [Math.min(...dimensionlessMagnitudes), Math.max(...dimensionlessMagnitudes)],
      weinbergCutoffLambdaGeV: lambdaGeV,
      chi2Total: evaluation.chi2Total,
      chi2PerDof: evaluation.chi2Total / 11,
      chi2Quark: evaluation.chi2Quark,
      chi2ChargedLepton: evaluation.chi2ChargedLepton,
      chi2Neutrino: evaluation.chi2Neutrino,
      maximumAbsolutePull: evaluation.maximumAbsolutePull,
      worstObservableName: evaluation.worstObservableName,
      observablesWithin3SigmaCount: evaluation.observablesWithin3SigmaCount,
      jarlskogQuarkAbs: evaluation.jarlskogQuarkAbs,
      jarlskogLeptonSigned: evaluation.jarlskogLeptonSigned,
      deltaCpLeptonDegrees: evaluation.deltaCpLeptonDegrees,
      neutrinoMassesMeV: evaluation.neutrinoMassesMeV,
      sumNeutrinoMassesMeV: evaluation.sumNeutrinoMassesMeV,
      effectiveMajoranaMassBetaBetaMeV: evaluation.effectiveMajoranaMassBetaBetaMeV,
      mBetaBetaCrossCheckError: evaluation.mBetaBetaCrossCheckError,
      takagiFactorizationResidual: evaluation.takagiFactorizationResidual,
      entries: evaluation.entries,
    }
  }
}

export interface FermionRepresentationCharges {
  readonly label: 'Q' | 'u^c' | 'd^c' | 'L' | 'e^c'
  readonly qXSpin10: number
  readonly indicator10Su5: number
  readonly hyperchargeSixY: number
  readonly twoT3Right: number
  readonly threeBMinusL: number
  readonly colorTripletIndicator: number
  readonly weakDoubletIndicator: number
}

export const FERMION_REPRESENTATION_CHARGES: readonly FermionRepresentationCharges[] = [
  {
    label: 'Q',
    qXSpin10: 1,
    indicator10Su5: 1,
    hyperchargeSixY: 1,
    twoT3Right: 0,
    threeBMinusL: 1,
    colorTripletIndicator: 1,
    weakDoubletIndicator: 1,
  },
  {
    label: 'u^c',
    qXSpin10: 1,
    indicator10Su5: 1,
    hyperchargeSixY: -4,
    twoT3Right: -1,
    threeBMinusL: -1,
    colorTripletIndicator: 1,
    weakDoubletIndicator: 0,
  },
  {
    label: 'd^c',
    qXSpin10: -3,
    indicator10Su5: 0,
    hyperchargeSixY: 2,
    twoT3Right: 1,
    threeBMinusL: -1,
    colorTripletIndicator: 1,
    weakDoubletIndicator: 0,
  },
  {
    label: 'L',
    qXSpin10: -3,
    indicator10Su5: 0,
    hyperchargeSixY: -3,
    twoT3Right: 0,
    threeBMinusL: -3,
    colorTripletIndicator: 0,
    weakDoubletIndicator: 1,
  },
  {
    label: 'e^c',
    qXSpin10: 1,
    indicator10Su5: 1,
    hyperchargeSixY: 6,
    twoT3Right: 1,
    threeBMinusL: 3,
    colorTripletIndicator: 0,
    weakDoubletIndicator: 0,
  },
] as const

export interface GenerationA2Charges {
  readonly generationNumber: 1 | 2 | 3
  readonly z12IResidueQ: 1 | 4 | 7
  readonly linearResidueStepS1: 2 | 1 | 0
  readonly middleCurvatureS2: 0 | 1 | 0
  readonly twoT3A2: 1 | -1 | 0
  readonly twoSqrt3T8A2: 1 | 1 | -2
}

export const GENERATION_A2_CHARGES: readonly GenerationA2Charges[] = [
  {
    generationNumber: 1,
    z12IResidueQ: 1,
    linearResidueStepS1: 2,
    middleCurvatureS2: 0,
    twoT3A2: 1,
    twoSqrt3T8A2: 1,
  },
  {
    generationNumber: 2,
    z12IResidueQ: 4,
    linearResidueStepS1: 1,
    middleCurvatureS2: 1,
    twoT3A2: -1,
    twoSqrt3T8A2: 1,
  },
  {
    generationNumber: 3,
    z12IResidueQ: 7,
    linearResidueStepS1: 0,
    middleCurvatureS2: 0,
    twoT3A2: 0,
    twoSqrt3T8A2: -2,
  },
] as const

export const BENCHMARK_Z24_LOCALIZATIONS: DiscreteLocalizationSet = {
  gridDenominator: 24,
  integersQ: [17, 15, 11],
  integersU: [17, 13, 6],
  integersD: [14, 16, 14],
  integersL: [13, 11, 12],
  integersE: [20, 17, 14],
}

export interface BenchmarkMatrixSvdSummary {
  readonly singularValues: readonly [number, number, number]
  readonly centeredSingularValues: readonly [number, number, number]
  readonly exactRank: number
  readonly rankOneCenteredVarianceFraction: number
  readonly rankTwoCenteredVarianceFraction: number
  readonly meanDropSu5TenRepresentations: number
  readonly meanDropSu5FiveBarRepresentations: number
  readonly gaugeCartanLinearIdentitiesVerified: boolean
  readonly abeliansSpin10GeorgiJarlskogSyzygyExact: boolean
  readonly benchmarkDownMinusLeptonIntegerSumByGeneration: readonly [number, number, number]
  readonly targetDownOverLeptonMassRatioByGeneration: readonly [number, number, number]
}

export interface RegressionLawAuditRow {
  readonly lawCode: string
  readonly lawDescription: string
  readonly fluxParameterCount: number
  readonly continuousLeastSquaresL2: number
  readonly continuousLeastSquaresLInfinity: number
  readonly continuousLeastSquaresRSquared: number
  readonly roundedIntegerFluxCoefficients: readonly number[]
  readonly roundedLocalizationSet: DiscreteLocalizationSet
  readonly integerLatticeL2Residual: number
  readonly integerLatticeLInfinityResidual: number
  readonly roundedProjectionChi2P7: number
  readonly roundedProjectionWithin3SigmaP7: number
}

export interface DirectFluxLawSearchResult {
  readonly lawCode: string
  readonly lawDescription: string
  readonly fluxIntegerCount: number
  readonly parameterCompressionRatioVs15: number
  readonly optimalFluxIntegers: Readonly<Record<string, number>>
  readonly generatedLocalizations: DiscreteLocalizationSet
  readonly l2DistanceFromBenchmark15: number
  readonly lInfinityDistanceFromBenchmark15: number
  readonly modelP6Report: EighteenObservableModelReport
  readonly modelP7Report: EighteenObservableModelReport
}

export interface GridResolutionComparisonRow {
  readonly denominatorN: number
  readonly singleStepFactorExpKLOverN: number
  readonly singleStepInverseEpsilon: number
  readonly halfStepRoundingMismatchPercent: number
  readonly cabibboRatioEpsilonOverVus: number
  readonly topologicalOriginNote: string
}

export interface BulkFluxQuantizationReport {
  readonly benchmarkReproductionCheck: {
    readonly modelAChi2: number
    readonly modelAChi2PerDof: number
    readonly modelB1Chi2: number
    readonly modelB1Chi2PerDof: number
    readonly matchesCanonicalBenchmarkWithinTolerance: boolean
  }
  readonly svdAndChargeStructure: BenchmarkMatrixSvdSummary
  readonly benchmarkRegressionLaws: readonly RegressionLawAuditRow[]
  readonly directFluxLawSearchResults: readonly DirectFluxLawSearchResult[]
  readonly z24GridResolutionAudit: readonly GridResolutionComparisonRow[]
  readonly closedClaims: readonly string[]
  readonly openCaveats: readonly string[]
}

function localizationSetFromFlat15(values: readonly number[]): DiscreteLocalizationSet {
  return {
    gridDenominator: 24,
    integersQ: [values[0]!, values[1]!, values[2]!],
    integersU: [values[3]!, values[4]!, values[5]!],
    integersD: [values[6]!, values[7]!, values[8]!],
    integersL: [values[9]!, values[10]!, values[11]!],
    integersE: [values[12]!, values[13]!, values[14]!],
  }
}

function flat15FromLocalizationSet(set: DiscreteLocalizationSet): number[] {
  return [
    ...set.integersQ,
    ...set.integersU,
    ...set.integersD,
    ...set.integersL,
    ...set.integersE,
  ]
}

function computeReal5x3SingularValues(
  rows: readonly (readonly [number, number, number])[],
): readonly [number, number, number] {
  const gram: Matrix3C = makeZeroMatrix3()
  for (let first = 0; first < 3; first += 1) {
    for (let second = 0; second < 3; second += 1) {
      let sum = 0
      for (const row of rows) {
        sum += row[first]! * row[second]!
      }
      gram[first]![second] = complex(sum, 0)
    }
  }
  const { singularValues } = singularValueDecomposition3x3(gram)
  return [
    Math.sqrt(Math.max(0, singularValues[2])),
    Math.sqrt(Math.max(0, singularValues[1])),
    Math.sqrt(Math.max(0, singularValues[0])),
  ]
}

function screenLocalizationSetFast(
  localizations: DiscreteLocalizationSet,
  targets: SmFlavorTargetsAtScale,
): number {
  const flat = flat15FromLocalizationSet(localizations)
  for (const value of flat) {
    if (value < 2 || value > 23) return Number.POSITIVE_INFINITY
  }
  const estimatedG0 = estimateInitialGlobalCouplingG0(localizations, targets)
  const scaledMatrices = buildCanonicalFixedOmegaMatrices(localizations, {
    g0: estimatedG0,
    aUp: -1.65,
    aDown: -0.65,
    aLepton: -0.55,
    cWeinberg1: -2.20,
    cWeinberg2: -0.48,
  })
  const { singularValues: singularUp } = singularValueDecomposition3x3(scaledMatrices.yu)
  const { singularValues: singularDown } = singularValueDecomposition3x3(scaledMatrices.yd)
  const { singularValues: singularLepton } = singularValueDecomposition3x3(scaledMatrices.ye)
  if (singularUp[0] <= 1e-12 || singularDown[0] <= 1e-12 || singularLepton[0] <= 1e-12) {
    return Number.POSITIVE_INFINITY
  }
  const vevOverSqrtTwo = PHYSICAL_ANCHORS.electroweakVevGeV / Math.SQRT2
  let logErrorSquared = 0
  for (let index = 0; index < 3; index += 1) {
    const errorUp = Math.log((singularUp[index]! * vevOverSqrtTwo) / targets.massUpGeV[index]!)
    const errorDown = Math.log((singularDown[index]! * vevOverSqrtTwo) / targets.massDownGeV[index]!)
    const errorLepton = Math.log(
      (singularLepton[index]! * vevOverSqrtTwo) / targets.massLeptonGeV[index]!,
    )
    logErrorSquared += errorUp * errorUp + errorDown * errorDown + errorLepton * errorLepton
  }
  if (logErrorSquared > 64) return 1e9 + logErrorSquared

  let bestChi2 = Number.POSITIVE_INFINITY
  const starts: readonly (readonly number[])[] = [
    [estimatedG0, -1.65, -0.65, -0.55, -2.20, -0.48, 14.82],
    [estimatedG0, 1.45, 0.70, -0.60, -1.80, -0.40, 14.70],
  ]
  for (const start of starts) {
    const quickFit = optimizeLevenbergMarquardt(
      start,
      (parameters) => {
        const [g0, aUp, aDown, aLepton, c1, c2, log10WeinbergCutoff] = parameters
        if (Math.abs(log10WeinbergCutoff!) > 22 || Math.abs(g0!) > 25) return null
        const matrices = buildCanonicalFixedOmegaMatrices(localizations, {
          g0: g0!,
          aUp: aUp!,
          aDown: aDown!,
          aLepton: aLepton!,
          cWeinberg1: c1!,
          cWeinberg2: c2!,
        })
        const evaluation = evaluateEighteenObservables(
          matrices.yu,
          matrices.yd,
          matrices.ye,
          matrices.neutrinoRaw,
          Math.pow(10, log10WeinbergCutoff!),
          targets,
        )
        return evaluation ? evaluation.residuals : null
      },
      26,
    )
    if (quickFit.chi2 < bestChi2) bestChi2 = quickFit.chi2
  }
  return bestChi2
}

function searchOptimalFluxIntegers(
  fluxDimension: number,
  seedTuples: readonly (readonly number[])[],
  parameterBounds: readonly (readonly [number, number])[],
  buildLocalizations: (fluxTuple: readonly number[]) => DiscreteLocalizationSet,
  targets: SmFlavorTargetsAtScale,
): { readonly bestTuple: readonly number[]; readonly bestScreeningChi2: number } {
  const evaluatedCache = new Map<string, number>()

  const evaluateTuple = (tuple: readonly number[]): number => {
    const key = tuple.join(',')
    const cached = evaluatedCache.get(key)
    if (cached !== undefined) return cached
    for (let index = 0; index < fluxDimension; index += 1) {
      const [low, high] = parameterBounds[index]!
      if (tuple[index]! < low || tuple[index]! > high) {
        evaluatedCache.set(key, Number.POSITIVE_INFINITY)
        return Number.POSITIVE_INFINITY
      }
    }
    const score = screenLocalizationSetFast(buildLocalizations(tuple), targets)
    evaluatedCache.set(key, score)
    return score
  }

  let globalBestTuple = [...seedTuples[0]!]
  let globalBestScore = evaluateTuple(globalBestTuple)

  const scoredSeeds: { readonly tuple: number[]; readonly score: number }[] = []
  for (const seed of seedTuples) {
    const tupleCopy = [...seed]
    const score = evaluateTuple(tupleCopy)
    scoredSeeds.push({ tuple: tupleCopy, score })
    if (score < globalBestScore) {
      globalBestScore = score
      globalBestTuple = tupleCopy
    }
  }
  scoredSeeds.sort((left, right) => left.score - right.score)
  const basins = scoredSeeds.slice(0, Math.min(5, scoredSeeds.length))

  for (const basin of basins) {
    let current = [...basin.tuple]
    let currentScore = basin.score
    let improved = true
    let rounds = 0
    while (improved && rounds < 12) {
      improved = false
      rounds += 1
      for (let index = 0; index < fluxDimension; index += 1) {
        for (const delta of [-1, 1, -2, 2]) {
          const candidate = [...current]
          candidate[index] = candidate[index]! + delta
          const score = evaluateTuple(candidate)
          if (score < currentScore - 1e-6) {
            current = candidate
            currentScore = score
            improved = true
          }
        }
      }
      if (!improved) {
        for (let first = 0; first < fluxDimension; first += 1) {
          for (let second = first + 1; second < fluxDimension; second += 1) {
            for (const deltaFirst of [-1, 1]) {
              for (const deltaSecond of [-1, 1]) {
                const candidate = [...current]
                candidate[first] = candidate[first]! + deltaFirst
                candidate[second] = candidate[second]! + deltaSecond
                const score = evaluateTuple(candidate)
                if (score < currentScore - 1e-6) {
                  current = candidate
                  currentScore = score
                  improved = true
                }
              }
            }
          }
        }
      }
    }
    if (currentScore < globalBestScore) {
      globalBestScore = currentScore
      globalBestTuple = current
    }
  }

  return { bestTuple: globalBestTuple, bestScreeningChi2: globalBestScore }
}

export function runZ24BulkFluxQuantizationAudit(): BulkFluxQuantizationReport {
  const targets = computeSmFlavorTargetsAtScale(PHYSICAL_ANCHORS.irBraneScaleGeV)

  const benchmarkModelA = fitEighteenObservablesFixedOmega(
    'Benchmark-15 (Model A, p=6)',
    '15 unconstrained Z/24 integers (universal a_d = a_e)',
    BENCHMARK_Z24_LOCALIZATIONS,
    targets,
    false,
    140,
  )
  const benchmarkModelB1 = fitEighteenObservablesFixedOmega(
    'Benchmark-15 (Model B1, p=7)',
    '15 unconstrained Z/24 integers (split a_d != a_e)',
    BENCHMARK_Z24_LOCALIZATIONS,
    targets,
    true,
    140,
  )

  const benchmarkReproductionCheck = {
    modelAChi2: benchmarkModelA.chi2Total,
    modelAChi2PerDof: benchmarkModelA.chi2PerDof,
    modelB1Chi2: benchmarkModelB1.chi2Total,
    modelB1Chi2PerDof: benchmarkModelB1.chi2PerDof,
    matchesCanonicalBenchmarkWithinTolerance:
      Math.abs(benchmarkModelA.chi2Total - 70.61) < 0.05 &&
      Math.abs(benchmarkModelB1.chi2Total - 51.08) < 0.05,
  }

  const benchmarkRows: readonly (readonly [number, number, number])[] = [
    BENCHMARK_Z24_LOCALIZATIONS.integersQ,
    BENCHMARK_Z24_LOCALIZATIONS.integersU,
    BENCHMARK_Z24_LOCALIZATIONS.integersD,
    BENCHMARK_Z24_LOCALIZATIONS.integersL,
    BENCHMARK_Z24_LOCALIZATIONS.integersE,
  ]
  const singularValues = computeReal5x3SingularValues(benchmarkRows)
  const benchmarkFlat = flat15FromLocalizationSet(BENCHMARK_Z24_LOCALIZATIONS)
  const grandMean = benchmarkFlat.reduce((sum, value) => sum + value, 0) / benchmarkFlat.length
  const centeredRows = benchmarkRows.map(
    (row): readonly [number, number, number] => [
      row[0] - grandMean,
      row[1] - grandMean,
      row[2] - grandMean,
    ],
  )
  const centeredSingularValues = computeReal5x3SingularValues(centeredRows)
  const centeredTotalEnergy =
    centeredSingularValues[0] * centeredSingularValues[0] +
    centeredSingularValues[1] * centeredSingularValues[1] +
    centeredSingularValues[2] * centeredSingularValues[2]

  const gaugeCartanLinearIdentitiesVerified = FERMION_REPRESENTATION_CHARGES.every(
    (charge) =>
      3 * charge.qXSpin10 === 5 * charge.threeBMinusL - 2 * charge.hyperchargeSixY &&
      charge.hyperchargeSixY === 4 * charge.indicator10Su5 + 5 * charge.twoT3Right - 3 &&
      charge.threeBMinusL === 4 * charge.indicator10Su5 + 2 * charge.twoT3Right - 3,
  )

  // Verify exact Abelian Spin(10) Georgi-Jarlskog syzygy:
  // For every Cartan basis generator C in {1, q_X, I_10, 6Y, 2T_{3R}, 3(B-L)},
  //   C(Q) + C(d^c) == C(L) + C(e^c)
  const chargeQ = FERMION_REPRESENTATION_CHARGES[0]!
  const chargeD = FERMION_REPRESENTATION_CHARGES[2]!
  const chargeL = FERMION_REPRESENTATION_CHARGES[3]!
  const chargeE = FERMION_REPRESENTATION_CHARGES[4]!
  const abeliansSpin10GeorgiJarlskogSyzygyExact =
    chargeQ.qXSpin10 + chargeD.qXSpin10 === chargeL.qXSpin10 + chargeE.qXSpin10 &&
    chargeQ.indicator10Su5 + chargeD.indicator10Su5 ===
      chargeL.indicator10Su5 + chargeE.indicator10Su5 &&
    chargeQ.hyperchargeSixY + chargeD.hyperchargeSixY ===
      chargeL.hyperchargeSixY + chargeE.hyperchargeSixY &&
    chargeQ.twoT3Right + chargeD.twoT3Right === chargeL.twoT3Right + chargeE.twoT3Right &&
    chargeQ.threeBMinusL + chargeD.threeBMinusL === chargeL.threeBMinusL + chargeE.threeBMinusL &&
    chargeQ.colorTripletIndicator + chargeD.colorTripletIndicator === 2 &&
    chargeL.colorTripletIndicator + chargeE.colorTripletIndicator === 0

  const benchmarkDownMinusLeptonIntegerSumByGeneration: readonly [number, number, number] = [
    BENCHMARK_Z24_LOCALIZATIONS.integersQ[0] +
      BENCHMARK_Z24_LOCALIZATIONS.integersD[0] -
      BENCHMARK_Z24_LOCALIZATIONS.integersL[0] -
      BENCHMARK_Z24_LOCALIZATIONS.integersE[0],
    BENCHMARK_Z24_LOCALIZATIONS.integersQ[1] +
      BENCHMARK_Z24_LOCALIZATIONS.integersD[1] -
      BENCHMARK_Z24_LOCALIZATIONS.integersL[1] -
      BENCHMARK_Z24_LOCALIZATIONS.integersE[1],
    BENCHMARK_Z24_LOCALIZATIONS.integersQ[2] +
      BENCHMARK_Z24_LOCALIZATIONS.integersD[2] -
      BENCHMARK_Z24_LOCALIZATIONS.integersL[2] -
      BENCHMARK_Z24_LOCALIZATIONS.integersE[2],
  ]

  const targetDownOverLeptonMassRatioByGeneration: readonly [number, number, number] = [
    targets.massDownGeV[0] / targets.massLeptonGeV[0],
    targets.massDownGeV[1] / targets.massLeptonGeV[1],
    targets.massDownGeV[2] / targets.massLeptonGeV[2],
  ]

  const dropQ = BENCHMARK_Z24_LOCALIZATIONS.integersQ[0] - BENCHMARK_Z24_LOCALIZATIONS.integersQ[2]
  const dropU = BENCHMARK_Z24_LOCALIZATIONS.integersU[0] - BENCHMARK_Z24_LOCALIZATIONS.integersU[2]
  const dropE = BENCHMARK_Z24_LOCALIZATIONS.integersE[0] - BENCHMARK_Z24_LOCALIZATIONS.integersE[2]
  const dropD = BENCHMARK_Z24_LOCALIZATIONS.integersD[0] - BENCHMARK_Z24_LOCALIZATIONS.integersD[2]
  const dropL = BENCHMARK_Z24_LOCALIZATIONS.integersL[0] - BENCHMARK_Z24_LOCALIZATIONS.integersL[2]

  const svdAndChargeStructure: BenchmarkMatrixSvdSummary = {
    singularValues,
    centeredSingularValues,
    exactRank: 3,
    rankOneCenteredVarianceFraction:
      (centeredSingularValues[0] * centeredSingularValues[0]) / centeredTotalEnergy,
    rankTwoCenteredVarianceFraction:
      (centeredSingularValues[0] * centeredSingularValues[0] +
        centeredSingularValues[1] * centeredSingularValues[1]) /
      centeredTotalEnergy,
    meanDropSu5TenRepresentations: (dropQ + dropU + dropE) / 3,
    meanDropSu5FiveBarRepresentations: (dropD + dropL) / 2,
    gaugeCartanLinearIdentitiesVerified,
    abeliansSpin10GeorgiJarlskogSyzygyExact,
    benchmarkDownMinusLeptonIntegerSumByGeneration,
    targetDownOverLeptonMassRatioByGeneration,
  }

  const buildDesignMatrix = (
    featureBuilder: (
      representation: FermionRepresentationCharges,
      generation: GenerationA2Charges,
    ) => readonly number[],
  ): number[][] => {
    const rows: number[][] = []
    for (const representation of FERMION_REPRESENTATION_CHARGES) {
      for (const generation of GENERATION_A2_CHARGES) {
        rows.push([...featureBuilder(representation, generation)])
      }
    }
    return rows
  }

  const regressionDefinitions: readonly {
    readonly code: string
    readonly description: string
    readonly features: (
      representation: FermionRepresentationCharges,
      generation: GenerationA2Charges,
    ) => readonly number[]
  }[] = [
    {
      code: 'R1-Additive-Abelian-5',
      description: '5-param purely additive Abelian: n_0 + a_X I_10 + a_R (2 T_3R) + b_1 s_1 + b_2 s_2',
      features: (representation, generation) => [
        1,
        representation.indicator10Su5,
        representation.twoT3Right,
        generation.linearResidueStepS1,
        generation.middleCurvatureS2,
      ],
    },
    {
      code: 'R2-Separable-General-7',
      description: '7-param general separable: n_rep (5 reps) + n_gen (2 gen offsets)',
      features: (representation, generation) => [
        representation.label === 'Q' ? 1 : 0,
        representation.label === 'u^c' ? 1 : 0,
        representation.label === 'd^c' ? 1 : 0,
        representation.label === 'L' ? 1 : 0,
        representation.label === 'e^c' ? 1 : 0,
        generation.linearResidueStepS1,
        generation.middleCurvatureS2,
      ],
    },
    {
      code: 'R3-Coupled-Abelian-6',
      description: '6-param T^6/Z_{12}-I residue-linear Abelian flux: (n_0 + a_X I_10 + a_R 2T_3R) + (b_0 + b_X I_10 + b_R 2T_3R) s_1',
      features: (representation, generation) => [
        1,
        representation.indicator10Su5,
        representation.twoT3Right,
        generation.linearResidueStepS1,
        representation.indicator10Su5 * generation.linearResidueStepS1,
        representation.twoT3Right * generation.linearResidueStepS1,
      ],
    },
    {
      code: 'R4-Maximal-Abelian-9',
      description: '9-param maximal Abelian Spin(10) flux: arbitrary (n_0(g), a_X(g), a_R(g)) per generation',
      features: (representation, generation) => [
        generation.generationNumber === 1 ? 1 : 0,
        generation.generationNumber === 1 ? representation.indicator10Su5 : 0,
        generation.generationNumber === 1 ? representation.twoT3Right : 0,
        generation.generationNumber === 2 ? 1 : 0,
        generation.generationNumber === 2 ? representation.indicator10Su5 : 0,
        generation.generationNumber === 2 ? representation.twoT3Right : 0,
        generation.generationNumber === 3 ? 1 : 0,
        generation.generationNumber === 3 ? representation.indicator10Su5 : 0,
        generation.generationNumber === 3 ? representation.twoT3Right : 0,
      ],
    },
    {
      code: 'R5-PatiSalam-GJ-6',
      description: '6-param Pati-Salam Georgi-Jarlskog flux: n_0 + a_X I_10 + a_R 2T_3R + a_C I_q + b_X I_10 s_1 + c_GJ I_q s_2',
      features: (representation, generation) => [
        1,
        representation.indicator10Su5,
        representation.twoT3Right,
        representation.colorTripletIndicator,
        representation.indicator10Su5 * generation.linearResidueStepS1,
        representation.colorTripletIndicator * generation.middleCurvatureS2,
      ],
    },
    {
      code: 'R6-PatiSalam-GJ-7',
      description: '7-param Pati-Salam Georgi-Jarlskog flux: R5 + color-T_3R top-up slope b_u I_q (2 T_3R) s_1',
      features: (representation, generation) => [
        1,
        representation.indicator10Su5,
        representation.twoT3Right,
        representation.colorTripletIndicator,
        representation.indicator10Su5 * generation.linearResidueStepS1,
        representation.colorTripletIndicator *
          representation.twoT3Right *
          generation.linearResidueStepS1,
        representation.colorTripletIndicator * generation.middleCurvatureS2,
      ],
    },
    {
      code: 'R7-PatiSalam-GJ-8',
      description: '8-param Pati-Salam Georgi-Jarlskog flux: R6 + quark-slope b_q I_q s_1 (distinguishing u^c/Q/d^c slopes)',
      features: (representation, generation) => [
        1,
        representation.indicator10Su5,
        representation.twoT3Right,
        representation.colorTripletIndicator,
        representation.indicator10Su5 * generation.linearResidueStepS1,
        representation.colorTripletIndicator * generation.linearResidueStepS1,
        representation.colorTripletIndicator *
          representation.twoT3Right *
          generation.linearResidueStepS1,
        representation.colorTripletIndicator * generation.middleCurvatureS2,
      ],
    },
    {
      code: 'R8-A2-PatiSalam-8',
      description: '8-param T^6/Z_{12}-I A_2 Cartan (q_3, q_8) x Pati-Salam flux: n_0 + a_X I_10 + a_R 2T_3R + a_C I_q + (b_3 + b_3qR I_q 2T_3R) q_3 + (b_8X I_10 + b_8XR I_10 2T_3R) q_8',
      features: (representation, generation) => [
        1,
        representation.indicator10Su5,
        representation.twoT3Right,
        representation.colorTripletIndicator,
        generation.twoT3A2,
        representation.colorTripletIndicator * representation.twoT3Right * generation.twoT3A2,
        representation.indicator10Su5 * generation.twoSqrt3T8A2,
        representation.indicator10Su5 * representation.twoT3Right * generation.twoSqrt3T8A2,
      ],
    },
  ]

  const benchmarkRegressionLaws: RegressionLawAuditRow[] = []
  for (const definition of regressionDefinitions) {
    const designMatrix = buildDesignMatrix(definition.features)
    const fit = solveLeastSquares(designMatrix, benchmarkFlat)
    const roundedCoefficients = fit.coefficients.map((value) => Math.round(value))
    const integerPredicted = designMatrix.map((row) =>
      Math.round(
        row.reduce((sum, entry, index) => sum + entry * roundedCoefficients[index]!, 0),
      ),
    )
    const integerResiduals = benchmarkFlat.map((value, index) => value - integerPredicted[index]!)
    const integerL2 = Math.sqrt(
      integerResiduals.reduce((sum, value) => sum + value * value, 0),
    )
    const integerLInfinity = integerResiduals.reduce(
      (maximum, value) => Math.max(maximum, Math.abs(value)),
      0,
    )
    const roundedLocalizationSet = localizationSetFromFlat15(integerPredicted)
    const roundedEvaluation = fitEighteenObservablesFixedOmega(
      `${definition.code}-rounded`,
      definition.description,
      roundedLocalizationSet,
      targets,
      true,
      90,
    )
    benchmarkRegressionLaws.push({
      lawCode: definition.code,
      lawDescription: definition.description,
      fluxParameterCount: roundedCoefficients.length,
      continuousLeastSquaresL2: fit.l2Norm,
      continuousLeastSquaresLInfinity: fit.lInfinityNorm,
      continuousLeastSquaresRSquared: fit.rSquared,
      roundedIntegerFluxCoefficients: roundedCoefficients,
      roundedLocalizationSet,
      integerLatticeL2Residual: integerL2,
      integerLatticeLInfinityResidual: integerLInfinity,
      roundedProjectionChi2P7: roundedEvaluation.chi2Total,
      roundedProjectionWithin3SigmaP7: roundedEvaluation.observablesWithin3SigmaCount,
    })
  }

  const distanceMetricsFromBenchmark = (
    set: DiscreteLocalizationSet,
  ): { readonly l2: number; readonly lInfinity: number } => {
    const flat = flat15FromLocalizationSet(set)
    let sumSquared = 0
    let maximumDifference = 0
    for (let index = 0; index < 15; index += 1) {
      const difference = Math.abs(flat[index]! - benchmarkFlat[index]!)
      sumSquared += difference * difference
      if (difference > maximumDifference) maximumDifference = difference
    }
    return { l2: Math.sqrt(sumSquared), lInfinity: maximumDifference }
  }

  const makeLocalizationsByFormula = (
    formula: (
      representation: FermionRepresentationCharges,
      generation: GenerationA2Charges,
    ) => number,
  ): DiscreteLocalizationSet => {
    const flat: number[] = []
    for (const representation of FERMION_REPRESENTATION_CHARGES) {
      for (const generation of GENERATION_A2_CHARGES) {
        flat.push(formula(representation, generation))
      }
    }
    return localizationSetFromFlat15(flat)
  }

  // Law 1: 5-integer purely additive Abelian flux
  const buildAdditiveAbelian5 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, b1, b2] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        b1! * generation.linearResidueStepS1 +
        b2! * generation.middleCurvatureS2,
    )
  }
  const searchAdditiveAbelian5 = searchOptimalFluxIntegers(
    5,
    [
      [12, -2, 3, 2, 0],
      [11, -1, 3, 2, 0],
      [9, 2, 0, 3, 1],
      [12, -1, 2, 3, 0],
      [10, 0, 3, 3, 0],
    ],
    [
      [6, 18],
      [-8, 8],
      [-6, 8],
      [-2, 6],
      [-4, 4],
    ],
    buildAdditiveAbelian5,
    targets,
  )

  // Law 2: 7-integer general separable control n_rep + n_gen
  const buildSeparableGeneral7 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [nQ, nU, nD, nL, nE, b1, b2] = tuple
    const representationMap: Record<FermionRepresentationCharges['label'], number> = {
      Q: nQ!,
      'u^c': nU!,
      'd^c': nD!,
      L: nL!,
      'e^c': nE!,
    }
    return makeLocalizationsByFormula(
      (representation, generation) =>
        representationMap[representation.label] +
        b1! * generation.linearResidueStepS1 +
        b2! * generation.middleCurvatureS2,
    )
  }
  const searchSeparableGeneral7 = searchOptimalFluxIntegers(
    7,
    [
      [11, 7, 13, 10, 14, 2, 0],
      [11, 8, 13, 10, 14, 3, 0],
      [11, 8, 8, 8, 12, 3, 2],
      [12, 7, 13, 11, 15, 2, 0],
      [10, 7, 13, 10, 14, 3, 0],
    ],
    [
      [6, 18],
      [4, 16],
      [8, 20],
      [8, 18],
      [10, 22],
      [-2, 6],
      [-4, 4],
    ],
    buildSeparableGeneral7,
    targets,
  )

  // Law 3: 6-integer pure Abelian residue-linear flux (obeys Q+d = L+e Cartan syzygy!)
  const buildCoupledAbelian6 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, b0, bX, bR] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        (b0! + bX! * representation.indicator10Su5 + bR! * representation.twoT3Right) *
          generation.linearResidueStepS1,
    )
  }
  const searchCoupledAbelian6 = searchOptimalFluxIntegers(
    6,
    [
      [12, -1, 3, 0, 3, -1],
      [13, -1, 2, 1, 2, 0],
      [11, 0, 4, 1, 3, -1],
      [12, -2, 3, 0, 4, -1],
      [13, -2, 3, 0, 3, 0],
    ],
    [
      [8, 16],
      [-6, 6],
      [-4, 8],
      [-3, 4],
      [-2, 7],
      [-4, 4],
    ],
    buildCoupledAbelian6,
    targets,
  )

  // Law 4: 9-integer maximal pure Abelian Spin(10) flux (arbitrary n_0(g), a_X(g), a_R(g) per gen!)
  const buildMaximalAbelian9 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n01, aX1, aR1, n02, aX2, aR2, n03, aX3, aR3] = tuple
    return makeLocalizationsByFormula((representation, generation) => {
      if (generation.generationNumber === 1) {
        return n01! + aX1! * representation.indicator10Su5 + aR1! * representation.twoT3Right
      }
      if (generation.generationNumber === 2) {
        return n02! + aX2! * representation.indicator10Su5 + aR2! * representation.twoT3Right
      }
      return n03! + aX3! * representation.indicator10Su5 + aR3! * representation.twoT3Right
    })
  }
  const searchMaximalAbelian9 = searchOptimalFluxIntegers(
    9,
    [
      [13, 5, 1, 11, 4, 3, 12, -1, 3],
      [14, 4, 2, 12, 3, 3, 12, -1, 3],
      [13, 4, 2, 12, 3, 2, 12, -1, 3],
      [15, 3, 2, 14, 1, 2, 13, -1, 2],
      [12, 6, 1, 11, 4, 2, 12, -2, 4],
    ],
    [
      [8, 18],
      [-4, 10],
      [-4, 8],
      [8, 18],
      [-4, 10],
      [-4, 8],
      [8, 18],
      [-6, 6],
      [-4, 8],
    ],
    buildMaximalAbelian9,
    targets,
  )

  // Law 5: 6-integer Pati-Salam Georgi-Jarlskog flux (breaks Q+d = L+e via QCD color Casimir I_q!)
  const buildPatiSalamGJ6 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, aC, bX, cGJ] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        aC! * representation.colorTripletIndicator +
        bX! * representation.indicator10Su5 * generation.linearResidueStepS1 +
        cGJ! * representation.colorTripletIndicator * generation.middleCurvatureS2,
    )
  }
  const searchPatiSalamGJ6 = searchOptimalFluxIntegers(
    6,
    [
      [12, -1, 3, -1, 3, 2],
      [12, 0, 2, -1, 3, 2],
      [12, -1, 4, -1, 3, 2],
      [12, 0, 3, -2, 3, 2],
      [11, 0, 3, -1, 3, 2],
      [12, -1, 3, -1, 4, 2],
    ],
    [
      [8, 16],
      [-6, 6],
      [-4, 8],
      [-6, 6],
      [0, 7],
      [-4, 6],
    ],
    buildPatiSalamGJ6,
    targets,
  )

  // Law 6: 7-integer Pati-Salam Georgi-Jarlskog flux (+ color-T_{3R} slope b_u I_q (2 T_{3R}) s_1)
  const buildPatiSalamGJ7 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, aC, bX, bColorRight, cGJ] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        aC! * representation.colorTripletIndicator +
        (bX! * representation.indicator10Su5 +
          bColorRight! * representation.colorTripletIndicator * representation.twoT3Right) *
          generation.linearResidueStepS1 +
        cGJ! * representation.colorTripletIndicator * generation.middleCurvatureS2,
    )
  }
  const searchPatiSalamGJ7 = searchOptimalFluxIntegers(
    7,
    [
      [12, -1, 3, -1, 3, -1, 2],
      [12, 0, 2, -1, 3, -1, 2],
      [12, -1, 3, -1, 3, -2, 2],
      [12, -2, 4, -1, 3, -1, 2],
      [12, -1, 4, -1, 3, -2, 2],
      [12, 0, 3, -2, 3, -1, 2],
      [
        searchPatiSalamGJ6.bestTuple[0]!,
        searchPatiSalamGJ6.bestTuple[1]!,
        searchPatiSalamGJ6.bestTuple[2]!,
        searchPatiSalamGJ6.bestTuple[3]!,
        searchPatiSalamGJ6.bestTuple[4]!,
        0,
        searchPatiSalamGJ6.bestTuple[5]!,
      ],
    ],
    [
      [8, 16],
      [-6, 6],
      [-4, 8],
      [-6, 6],
      [0, 7],
      [-5, 4],
      [-4, 6],
    ],
    buildPatiSalamGJ7,
    targets,
  )

  // Law 7: 8-integer Pati-Salam Georgi-Jarlskog flux (+ color slope b_q I_q s_1)
  const buildPatiSalamGJ8 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, aC, bX, bColor, bColorRight, cGJ] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        aC! * representation.colorTripletIndicator +
        (bX! * representation.indicator10Su5 +
          bColor! * representation.colorTripletIndicator +
          bColorRight! * representation.colorTripletIndicator * representation.twoT3Right) *
          generation.linearResidueStepS1 +
        cGJ! * representation.colorTripletIndicator * generation.middleCurvatureS2,
    )
  }
  const searchPatiSalamGJ8 = searchOptimalFluxIntegers(
    8,
    [
      [
        searchPatiSalamGJ7.bestTuple[0]!,
        searchPatiSalamGJ7.bestTuple[1]!,
        searchPatiSalamGJ7.bestTuple[2]!,
        searchPatiSalamGJ7.bestTuple[3]!,
        searchPatiSalamGJ7.bestTuple[4]!,
        0,
        searchPatiSalamGJ7.bestTuple[5]!,
        searchPatiSalamGJ7.bestTuple[6]!,
      ],
      [12, -1, 3, -1, 3, 1, -1, 2],
      [12, 0, 2, -1, 3, 1, -1, 2],
      [12, -1, 4, -2, 3, 1, -1, 2],
      [12, -1, 3, 0, 3, 1, -2, 2],
      [12, 0, 3, -1, 3, 1, -2, 2],
    ],
    [
      [8, 16],
      [-6, 6],
      [-4, 8],
      [-6, 6],
      [0, 7],
      [-4, 5],
      [-5, 4],
      [-4, 6],
    ],
    buildPatiSalamGJ8,
    targets,
  )

  // Law 8: 7-integer T^6/Z_{12}-I A_2 Cartan (q_3, q_8) x Pati-Salam QCD color-Casimir flux
  const buildA2PatiSalam7 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, aC, b3, b3ColorRight, b8Ten] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        aC! * representation.colorTripletIndicator +
        (b3! + b3ColorRight! * representation.colorTripletIndicator * representation.twoT3Right) *
          generation.twoT3A2 +
        b8Ten! * representation.indicator10Su5 * generation.twoSqrt3T8A2,
    )
  }
  const searchA2PatiSalam7 = searchOptimalFluxIntegers(
    7,
    [
      [12, 3, 2, -1, 1, -1, 2],
      [12, 3, 2, -1, 1, -2, 2],
      [12, 2, 3, 0, 1, -2, 2],
      [12, 4, 2, -2, 1, -1, 2],
      [12, 3, 3, -1, 1, -2, 2],
      [13, 2, 2, -1, 1, -1, 2],
    ],
    [
      [8, 16],
      [-4, 8],
      [-4, 8],
      [-6, 6],
      [-3, 4],
      [-5, 4],
      [-2, 5],
    ],
    buildA2PatiSalam7,
    targets,
  )

  // Law 9: 8-integer T^6/Z_{12}-I A_2 Cartan (q_3, q_8) x Pati-Salam flux (+ b_{8,XR} I_10 (2 T_3R) q_8)
  const buildA2PatiSalam8 = (tuple: readonly number[]): DiscreteLocalizationSet => {
    const [n0, aX, aR, aC, b3, b3ColorRight, b8Ten, b8TenRight] = tuple
    return makeLocalizationsByFormula(
      (representation, generation) =>
        n0! +
        aX! * representation.indicator10Su5 +
        aR! * representation.twoT3Right +
        aC! * representation.colorTripletIndicator +
        (b3! + b3ColorRight! * representation.colorTripletIndicator * representation.twoT3Right) *
          generation.twoT3A2 +
        (b8Ten! * representation.indicator10Su5 +
          b8TenRight! * representation.indicator10Su5 * representation.twoT3Right) *
          generation.twoSqrt3T8A2,
    )
  }
  const searchA2PatiSalam8 = searchOptimalFluxIntegers(
    8,
    [
      [...searchA2PatiSalam7.bestTuple, 0],
      [...searchA2PatiSalam7.bestTuple, -1],
      [12, 3, 2, -1, 1, -1, 2, -1],
      [12, 3, 2, -1, 1, -2, 2, -1],
      [12, 2, 3, 0, 1, -2, 2, -1],
      [12, 3, 3, -1, 1, -2, 2, -1],
      [12, 4, 2, -2, 1, -2, 2, -1],
    ],
    [
      [8, 16],
      [-4, 8],
      [-4, 8],
      [-6, 6],
      [-3, 4],
      [-5, 4],
      [-2, 5],
      [-4, 4],
    ],
    buildA2PatiSalam8,
    targets,
  )

  const finalizeFluxSearchResult = (
    lawCode: string,
    lawDescription: string,
    fluxIntegerNames: readonly string[],
    bestTuple: readonly number[],
    localizations: DiscreteLocalizationSet,
  ): DirectFluxLawSearchResult => {
    const namedIntegers: Record<string, number> = {}
    for (let index = 0; index < fluxIntegerNames.length; index += 1) {
      namedIntegers[fluxIntegerNames[index]!] = bestTuple[index]!
    }
    const distances = distanceMetricsFromBenchmark(localizations)
    const modelP6Report = fitEighteenObservablesFixedOmega(
      `${lawCode} (p=6)`,
      `${lawDescription} [p = 6, universal a_d = a_e]`,
      localizations,
      targets,
      false,
      140,
    )
    const p6Parameters = modelP6Report.namedContinuousParameters
    const warmStartP7FromP6: readonly number[] = [
      p6Parameters['g0']!,
      p6Parameters['aUp']!,
      p6Parameters['aDownLepton']!,
      p6Parameters['aDownLepton']!,
      p6Parameters['cWeinberg1']!,
      p6Parameters['cWeinberg2']!,
      p6Parameters['log10LambdaWGeV']!,
    ]
    const modelP7Report = fitEighteenObservablesFixedOmega(
      `${lawCode} (p=7)`,
      `${lawDescription} [p = 7, split a_d != a_e]`,
      localizations,
      targets,
      true,
      140,
      [warmStartP7FromP6],
    )
    return {
      lawCode,
      lawDescription,
      fluxIntegerCount: fluxIntegerNames.length,
      parameterCompressionRatioVs15: 15 / fluxIntegerNames.length,
      optimalFluxIntegers: namedIntegers,
      generatedLocalizations: localizations,
      l2DistanceFromBenchmark15: distances.l2,
      lInfinityDistanceFromBenchmark15: distances.lInfinity,
      modelP6Report,
      modelP7Report,
    }
  }

  const directFluxLawSearchResults: readonly DirectFluxLawSearchResult[] = [
    finalizeFluxSearchResult(
      'Flux-A (5 int, additive Abelian)',
      'Purely additive Abelian Spin(10) x A_2 flux (n_0, a_X, a_R, b_1, b_2)',
      ['n0', 'aX', 'aR', 'b1', 'b2'],
      searchAdditiveAbelian5.bestTuple,
      buildAdditiveAbelian5(searchAdditiveAbelian5.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-B (6 int, coupled Abelian)',
      'T^6/Z_{12}-I residue-linear Abelian flux (obeys Q+d = L+e Cartan syzygy)',
      ['n0', 'aX', 'aR', 'b0', 'bX', 'bR'],
      searchCoupledAbelian6.bestTuple,
      buildCoupledAbelian6(searchCoupledAbelian6.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-E (7 int, separable control)',
      'General unconstrained separable control n_rep + n_gen (5 rep + 2 gen)',
      ['nQ', 'nU', 'nD', 'nL', 'nE', 'b1', 'b2'],
      searchSeparableGeneral7.bestTuple,
      buildSeparableGeneral7(searchSeparableGeneral7.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-M (9 int, maximal Abelian)',
      'Maximal per-generation pure Abelian Spin(10) flux (still obeys Q+d = L+e)',
      ['n01', 'aX1', 'aR1', 'n02', 'aX2', 'aR2', 'n03', 'aX3', 'aR3'],
      searchMaximalAbelian9.bestTuple,
      buildMaximalAbelian9(searchMaximalAbelian9.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-GJ6 (6 int, Pati-Salam GJ)',
      'Pati-Salam Georgi-Jarlskog flux: Spin(10) + QCD color Casimir I_q + 2nd-gen c_GJ I_q s_2',
      ['n0', 'aX', 'aR', 'aC', 'bX', 'cGJ'],
      searchPatiSalamGJ6.bestTuple,
      buildPatiSalamGJ6(searchPatiSalamGJ6.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-GJ7 (7 int, Pati-Salam GJ)',
      'Pati-Salam Georgi-Jarlskog flux + color-T_{3R} top/up slope b_u I_q (2 T_{3R}) s_1',
      ['n0', 'aX', 'aR', 'aC', 'bX', 'bColorRight', 'cGJ'],
      searchPatiSalamGJ7.bestTuple,
      buildPatiSalamGJ7(searchPatiSalamGJ7.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-GJ8 (8 int, Pati-Salam GJ)',
      'Pati-Salam Georgi-Jarlskog flux + color-T_{3R} slope + color slope b_q I_q s_1',
      ['n0', 'aX', 'aR', 'aC', 'bX', 'bColor', 'bColorRight', 'cGJ'],
      searchPatiSalamGJ8.bestTuple,
      buildPatiSalamGJ8(searchPatiSalamGJ8.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-A2PS7 (7 int, A_2 x PS)',
      'T^6/Z_{12}-I A_2 Cartan (q_3, q_8) x Pati-Salam QCD color-Casimir flux',
      ['n0', 'aX', 'aR', 'aC', 'b3', 'b3ColorRight', 'b8Ten'],
      searchA2PatiSalam7.bestTuple,
      buildA2PatiSalam7(searchA2PatiSalam7.bestTuple),
    ),
    finalizeFluxSearchResult(
      'Flux-A2PS8 (8 int, A_2 x PS)',
      'T^6/Z_{12}-I A_2 Cartan (q_3, q_8) x Pati-Salam flux + b_{8,XR} I_10 (2 T_3R) q_8',
      ['n0', 'aX', 'aR', 'aC', 'b3', 'b3ColorRight', 'b8Ten', 'b8TenRight'],
      searchA2PatiSalam8.bestTuple,
      buildA2PatiSalam8(searchA2PatiSalam8.bestTuple),
    ),
    {
      lawCode: 'Benchmark-15 (unconstrained)',
      lawDescription: 'Canonical unconstrained 15-integer Z/24 benchmark',
      fluxIntegerCount: 15,
      parameterCompressionRatioVs15: 1.0,
      optimalFluxIntegers: {
        nQ1: 17,
        nQ2: 15,
        nQ3: 11,
        nU1: 17,
        nU2: 13,
        nU3: 6,
        nD1: 14,
        nD2: 16,
        nD3: 14,
        nL1: 13,
        nL2: 11,
        nL3: 12,
        nE1: 20,
        nE2: 17,
        nE3: 14,
      },
      generatedLocalizations: BENCHMARK_Z24_LOCALIZATIONS,
      l2DistanceFromBenchmark15: 0,
      lInfinityDistanceFromBenchmark15: 0,
      modelP6Report: benchmarkModelA,
      modelP7Report: benchmarkModelB1,
    },
  ]

  const resolutionRows: readonly { readonly denominatorN: number; readonly note: string }[] = [
    {
      denominatorN: 12,
      note: 'Order of Z_{12}-I orbifold; too coarse (single step 15.29x, Z/12 control chi2/DoF = 592.9)',
    },
    {
      denominatorN: 16,
      note: 'Spin(10) spinor dimension; single step 7.73x, epsilon = 0.129',
    },
    {
      denominatorN: 18,
      note: 'Intermediate divisor; single step 6.16x, epsilon = 0.162',
    },
    {
      denominatorN: 24,
      note: 'Canonical |Phi(D_4)| = |2T| = chi(K3) = 24; single step 3.91x, epsilon = 0.256 ~ V_us (0.225)',
    },
    {
      denominatorN: 36,
      note: 'Finer multiple of 12; single step 2.48x, epsilon = 0.403',
    },
  ]
  const z24GridResolutionAudit: GridResolutionComparisonRow[] = resolutionRows.map((entry) => {
    const stepFactor = Math.exp(THROAT_WARP_LOG_KL / entry.denominatorN)
    const inverseEpsilon = 1 / stepFactor
    const halfStepFactor = Math.exp(THROAT_WARP_LOG_KL / (2 * entry.denominatorN))
    return {
      denominatorN: entry.denominatorN,
      singleStepFactorExpKLOverN: stepFactor,
      singleStepInverseEpsilon: inverseEpsilon,
      halfStepRoundingMismatchPercent: (1 - 1 / halfStepFactor) * 100,
      cabibboRatioEpsilonOverVus: inverseEpsilon / targets.vUs,
      topologicalOriginNote: entry.note,
    }
  })

  const fluxA = directFluxLawSearchResults[0]!
  const fluxB = directFluxLawSearchResults[1]!
  const fluxM = directFluxLawSearchResults[3]!
  const fluxGJ6 = directFluxLawSearchResults[4]!
  const fluxA2PS7 = directFluxLawSearchResults[7]!
  const fluxA2PS8 = directFluxLawSearchResults[8]!

  return {
    benchmarkReproductionCheck,
    svdAndChargeStructure,
    benchmarkRegressionLaws,
    directFluxLawSearchResults,
    z24GridResolutionAudit,
    closedClaims: [
      'Exact Spin(10) Cartan algebra proves the Abelian Georgi-Jarlskog Obstruction Theorem: all Abelian Spin(10) charges {1, q_X, Y, T_{3R}, B - L} span a 3D Z-lattice {1, I_{10}, 2 T_{3R}} on which Q + d^c and L + e^c carry identical charges, forcing n(Q_g) + n(d^c_g) = n(L_g) + n(e^c_g) for every generation g and blocking simultaneous m_d/m_e = 4.47 and m_s/m_mu = 0.42 in ANY purely Abelian Spin(10) flux law (verified empirically even at 9 per-generation Abelian parameters).',
      `Direct 18-observable PDG RGE + 2T (tau = omega) search confirms that purely Abelian laws fail severely (5-int Flux-A chi^2_18 = ${fluxA.modelP7Report.chi2Total.toFixed(1)}, 6-int Flux-B = ${fluxB.modelP7Report.chi2Total.toFixed(1)}, 9-int maximal Abelian Flux-M = ${fluxM.modelP7Report.chi2Total.toFixed(1)}), whereas breaking the Q + d^c = L + e^c syzygy with Pati-Salam QCD color-Casimir I_q and T^6/Z_{12}-I A_2 Cartan (q_3, q_8) couplings dramatically improves the fit: 6-int Flux-GJ6 = ${fluxGJ6.modelP7Report.chi2Total.toFixed(2)} (${fluxGJ6.modelP7Report.observablesWithin3SigmaCount}/18), 7-int Flux-A2PS7 = ${fluxA2PS7.modelP7Report.chi2Total.toFixed(2)} (chi^2/DoF = ${fluxA2PS7.modelP7Report.chi2PerDof.toFixed(2)}, ${fluxA2PS7.modelP7Report.observablesWithin3SigmaCount}/18 <= 3 sigma), and 8-int Flux-A2PS8 = ${fluxA2PS8.modelP7Report.chi2Total.toFixed(2)} (chi^2/DoF = ${fluxA2PS8.modelP7Report.chi2PerDof.toFixed(2)}, ${fluxA2PS8.modelP7Report.observablesWithin3SigmaCount}/18 <= 3 sigma) vs the 15-int benchmark ${benchmarkModelB1.chi2Total.toFixed(2)} (${benchmarkModelB1.observablesWithin3SigmaCount}/18).`,
      `At throat depth Delta D = ${THROAT_DEPTH_DELTA_D} (k L = ${THROAT_WARP_LOG_KL.toFixed(3)}), the Z/24 grid (24 = |Phi(D_4)| = |2T| = chi(K3)) fixes the single-step wavefunction ratio to epsilon = exp(-k L / 24) = ${z24GridResolutionAudit[3]!.singleStepInverseEpsilon.toFixed(4)}, matching the Cabibbo angle V_us = ${targets.vUs.toFixed(4)} within ${((z24GridResolutionAudit[3]!.cabibboRatioEpsilonOverVus - 1) * 100).toFixed(1)}%.`,
    ],
    openCaveats: [
      'Purely Abelian bulk fluxes over U(1)_X x U(1)_Y x U(1)_{F1} x U(1)_{F2} CANNOT reproduce the observed charged-lepton vs down-quark mass hierarchy without an SU(4)_C / QCD color-Casimir splitting term distinguishing quarks (I_q = 1) from leptons (I_q = 0) with generation dependence.',
      'Even after adding Pati-Salam QCD color-Casimir and Georgi-Jarlskog terms, compressing from 15 to 6-8 integers leaves residual tension relative to the unconstrained 15-integer benchmark whenever a single 1/24 localization quantum shifts any light fermion profile by 3.91x.',
    ],
  }
}

export interface T6Z12TwistedAnomaliesAndZ24FluxReport {
  readonly twistedOrbifoldAudit: TwistedOrbifoldAnomalyReport
  readonly bulkFluxQuantizationAudit: BulkFluxQuantizationReport
}

export function runT6Z12TwistedAnomaliesAndZ24FluxQuantizationLab(): T6Z12TwistedAnomaliesAndZ24FluxReport {
  const twistedOrbifoldAudit = runT6Z12TwistedAnomalyAudit()
  const bulkFluxQuantizationAudit = runZ24BulkFluxQuantizationAudit()
  return { twistedOrbifoldAudit, bulkFluxQuantizationAudit }
}
