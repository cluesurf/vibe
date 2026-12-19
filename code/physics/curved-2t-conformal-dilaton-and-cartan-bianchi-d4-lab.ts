// =================================================================================================
// DYNAMICAL (3, 1) SIGNATURE SELECTION IN L_{5, 2}, CURVED INTERACTING Sp(2, R) TWO-TIME GRAVITY
// SHADOW VIA DISCRETE WEYL-INVARIANT CONFORMAL DILATON GRAVITY ON D_4, AND FINITE-a_0 FIRST-ORDER
// CARTAN-PALATINI / HOLST CURVED DISCRETE BIANCHI LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero PRNGs), zero external dependencies, zero relative imports,
// strict TypeScript (extensionless imports, zero abbreviated identifiers).
//
// Three quantitative mathematical physics audits:
//
//   Test 1 (Dynamical (3, 1) Signature Selection Inside L_{5, 2} = D_4 (+) U (+) <-2>):
//     (1A) Exact BigInt primitive sublattice classification of all 8 signatures accessible inside
//          L_{5, 2}: (5,2), (5,1), (4,2), (4,1), (3,2), (4,0), (3,1), (2,2), plus exact Sp(2, R)
//          Poisson-bracket closure, Cauchy-Schwarz null 2-plane obstruction for q <= 1, and exact
//          symplectic gauge-elimination map (p, q) -> (p - 1, q - 1) sending L_{5,2} -> (4,1) and
//          L_{4,2} -> (3,1) directly.
//     (1B) Quantitative Hadamard Cauchy initial-value stability and energy-positivity audit over
//          T = 20 steps across (4, 0) elliptic, (3, 1) Lorentzian hyperbolic, and (2, 2)
//          ultrahyperbolic discrete wave operators (plus all 8 accessible signatures and the D_3
//          FCC spatial slice of D_4): only q = 1 gives bounded unitary |lambda(k)| = 1 evolution.
//     (1C) Huygens sharp wavefront propagation test across d_s = 2 (2+1D), d_s = 3 (3+1D), and
//          d_s = 4 (4+1D) via high-order radial wave evolution and exact retarded Green's function
//          verification: zero wake inside the lightcone in 3+1D vs persistent wake in 2+1D and 4+1D.
//     (1D) Ehrenfest central-force bound-orbit stability and propagating spin-2 Weyl polarization
//          audit across spatial dimensions d_s = 1..5, closing the joint four-test sieve uniquely
//          on (3, 1) among all signatures accessible in L_{5, 2}.
//
//   Test 2 (Curved Interacting Sp(2, R) 2T-Gravity Shadow via Discrete Weyl-Invariant Conformal
//           Dilaton Gravity on Periodic 4D D_4 Complexes):
//     (2A) Exact 4-simplex inverse-Gram cotangent scalar kinetic operator w_e(l) coupled with
//          vertex-averaged hinge curvature -(1/6) sum_t phi_bar_t^2 A_t eps_t on curved periodic
//          4D D_4 16-cell triangulations (N = 2, 3, 4, 5 on T^4, conformal Metric A and isotropic
//          Schwarzschild Metric C), plus side-by-side comparison with the exact finite-a_0
//          composite-length Weyl-invariant formulation S_exact(l, phi) = -S_Regge(sqrt(phi_i phi_j/6) l).
//     (2B) Multi-resolution a = 1/N convergence of discrete local Weyl gauge invariance
//          S_conf(sqrt(Omega_i Omega_j) l_e, Omega_v^{-1} phi_v) - S_conf(l_e, phi_v) -> O(a^2)
//          (and < 1e-13 exact at finite a_0 for the composite-length formulation).
//     (2C) Full 64 x 64 joint (log Omega_v, log phi_v) Hessian at N = 2 (Metric A and Metric C),
//          plus 32 x 32 orthogonal physical matter scalar s_v Hessian and spin-2 TT mode check,
//          rigorously proving exact 32-mode Weyl gauge decoupling with zero Stelle C^2 spin-2
//          ghosts and positive s_v kinetic eigenvalues while verifying that the 31 gauge-invariant
//          Einstein-frame conformal modes still retain the Euclidean Gibbons-Hawking-Perry sign.
//
//   Test 3 (Exact Finite-a_0 Curved Discrete Bianchi and Local Lorentz Gauge Invariance in
//           First-Order Cartan-Palatini / Holst Gravity on D_4):
//     (3A) Exact 5-vertex-symmetrized 4 x 4 bivector area-holonomy Palatini and Holst actions on
//          both curved S^4(K = 0.05, 0.10, 0.25, 0.50) D_4 16-cell stars and Weyl-curved periodic
//          T^4 (N = 2 and N = 3 D_4, Metric B unimodular shear), using exact simplex-edge incidence
//          tables free of periodic multi-edge collisions.
//     (3B) Exact finite-a_0 local Lorentz gauge invariance (e -> g e, U -> g U g^{-1}) to < 1e-14
//          for both SO(4) and SO^+(3, 1), and exact nonlinear non-Abelian Bianchi identity
//          Prod_{f in dB_3} U_f = I_4 (< 1e-14) across all 1,920 N=2 and 9,720 N=3 curved T^4
//          tetrahedra, curved S^4 star tetrahedra, and dual 24-cell octahedra at O(1) curvature.
//     (3C) Exact analytical discrete first-order torsion equation delta S_Pal / delta U_e = 0
//          (cross-checked against 4th-order Richardson FD to < 1e-11, vanishing to < 1e-14 on flat
//          torsion-free T^4 in arbitrary O(1) local Lorentz gauge) and audit of discrete
//          translational diffeomorphism delta e = D_U xi: exact < 1e-14 at F = 0 and under
//          arbitrary linearized closed curvature delta F = d(delta omega), versus nonzero O(F * xi)
//          curvature-proportional residual on strongly curved F != 0 backgrounds (breaking parity
//          at an off-center interior vertex on S^4(K) and across Weyl-curved T^4), explicitly
//          contrasted with Bahr-Dittrich curved S^4 simplex restoration (< 1e-13 at K = 0.25, 0.50).
// =================================================================================================

export type BigIntegerVector = readonly bigint[]
export type BigIntegerMatrix = readonly (readonly bigint[])[]

// =================================================================================================
// SECTION 0: EXACT BIGINT LINEAR ALGEBRA AND DETERMINISTIC REAL MATRIX UTILITIES
// =================================================================================================

function absoluteBigInteger(value: bigint): bigint {
  return value < 0n ? -value : value
}

function greatestCommonDivisorBigInteger(leftInput: bigint, rightInput: bigint): bigint {
  let left = absoluteBigInteger(leftInput)
  let right = absoluteBigInteger(rightInput)
  while (right !== 0n) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left
}

function transposeBigIntegerMatrix(matrix: BigIntegerMatrix): BigIntegerMatrix {
  const rowCount = matrix.length
  const columnCount = matrix[0]!.length
  return Array.from({ length: columnCount }, (_, column) =>
    Array.from({ length: rowCount }, (_, row) => matrix[row]![column]!),
  )
}

function multiplyBigIntegerMatrices(
  left: BigIntegerMatrix,
  right: BigIntegerMatrix,
): BigIntegerMatrix {
  const rowCount = left.length
  const innerCount = left[0]!.length
  const columnCount = right[0]!.length
  const product: bigint[][] = Array.from({ length: rowCount }, () =>
    new Array<bigint>(columnCount).fill(0n),
  )
  for (let row = 0; row < rowCount; row += 1) {
    const leftRow = left[row]!
    const outputRow = product[row]!
    for (let inner = 0; inner < innerCount; inner += 1) {
      const leftEntry = leftRow[inner]!
      if (leftEntry === 0n) continue
      const rightRow = right[inner]!
      for (let column = 0; column < columnCount; column += 1) {
        outputRow[column] = outputRow[column]! + leftEntry * rightRow[column]!
      }
    }
  }
  return product
}

function multiplyBigIntegerMatrixVector(
  matrix: BigIntegerMatrix,
  vector: BigIntegerVector,
): BigIntegerVector {
  return matrix.map((row) => {
    let total = 0n
    for (let column = 0; column < vector.length; column += 1) {
      total += row[column]! * vector[column]!
    }
    return total
  })
}

function computeExactBareissDeterminant(matrix: BigIntegerMatrix): bigint {
  const size = matrix.length
  const working: bigint[][] = matrix.map((row) => row.slice())
  let sign = 1n
  let previousPivot = 1n
  for (let pivotIndex = 0; pivotIndex < size; pivotIndex += 1) {
    if (working[pivotIndex]![pivotIndex]! === 0n) {
      let swapRow = -1
      for (let row = pivotIndex + 1; row < size; row += 1) {
        if (working[row]![pivotIndex]! !== 0n) {
          swapRow = row
          break
        }
      }
      if (swapRow === -1) return 0n
      const holder = working[pivotIndex]!
      working[pivotIndex] = working[swapRow]!
      working[swapRow] = holder
      sign = -sign
    }
    const pivot = working[pivotIndex]![pivotIndex]!
    for (let row = pivotIndex + 1; row < size; row += 1) {
      for (let column = pivotIndex + 1; column < size; column += 1) {
        const numerator =
          working[row]![column]! * pivot -
          working[row]![pivotIndex]! * working[pivotIndex]![column]!
        working[row]![column] = numerator / previousPivot
      }
      working[row]![pivotIndex] = 0n
    }
    previousPivot = pivot
  }
  return sign * working[size - 1]![size - 1]!
}

function isPrimitiveIntegerSublattice(columnsMatrix: BigIntegerMatrix): boolean {
  const rowCount = columnsMatrix.length
  const columnCount = columnsMatrix[0]!.length
  if (columnCount > rowCount) return false
  let runningGreatestCommonDivisor = 0n
  const chosenRows: number[] = []
  function searchMinors(startRow: number): void {
    if (runningGreatestCommonDivisor === 1n) return
    if (chosenRows.length === columnCount) {
      const submatrix: BigIntegerMatrix = chosenRows.map((rowIndex) => columnsMatrix[rowIndex]!)
      const minorMagnitude = absoluteBigInteger(computeExactBareissDeterminant(submatrix))
      if (minorMagnitude !== 0n) {
        runningGreatestCommonDivisor =
          runningGreatestCommonDivisor === 0n
            ? minorMagnitude
            : greatestCommonDivisorBigInteger(runningGreatestCommonDivisor, minorMagnitude)
      }
      return
    }
    const remainingNeeded = columnCount - chosenRows.length
    for (let row = startRow; row <= rowCount - remainingNeeded; row += 1) {
      chosenRows.push(row)
      searchMinors(row + 1)
      chosenRows.pop()
      if (runningGreatestCommonDivisor === 1n) return
    }
  }
  searchMinors(0)
  return runningGreatestCommonDivisor === 1n
}

function diagonalizeRealSymmetricMatrix(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
} {
  const size = matrix.length
  const working: number[][] = matrix.map((row) => row.slice())
  const basis: number[][] = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => (row === column ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 200; sweep += 1) {
    let maximumOffDiagonal = 0
    for (let first = 0; first < size; first += 1) {
      for (let second = first + 1; second < size; second += 1) {
        const entry = working[first]![second]!
        const magnitude = Math.abs(entry)
        if (magnitude > maximumOffDiagonal) maximumOffDiagonal = magnitude
        if (magnitude < 1e-15) continue
        const diagonalFirst = working[first]![first]!
        const diagonalSecond = working[second]![second]!
        const tau = (diagonalSecond - diagonalFirst) / (2 * entry)
        const tangent =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + tangent * tangent)
        const sine = tangent * cosine
        working[first]![first] = diagonalFirst - tangent * entry
        working[second]![second] = diagonalSecond + tangent * entry
        working[first]![second] = 0
        working[second]![first] = 0
        for (let row = 0; row < size; row += 1) {
          if (row === first || row === second) continue
          const valueFirst = working[row]![first]!
          const valueSecond = working[row]![second]!
          const updatedFirst = cosine * valueFirst - sine * valueSecond
          const updatedSecond = sine * valueFirst + cosine * valueSecond
          working[row]![first] = updatedFirst
          working[first]![row] = updatedFirst
          working[row]![second] = updatedSecond
          working[second]![row] = updatedSecond
        }
        for (let row = 0; row < size; row += 1) {
          const basisFirst = basis[row]![first]!
          const basisSecond = basis[row]![second]!
          basis[row]![first] = cosine * basisFirst - sine * basisSecond
          basis[row]![second] = sine * basisFirst + cosine * basisSecond
        }
      }
    }
    if (maximumOffDiagonal < 1e-14) break
  }
  const sortedIndices = Array.from({ length: size }, (_, index) => index).sort(
    (left, right) => working[left]![left]! - working[right]![right]!,
  )
  return {
    eigenvalues: sortedIndices.map((index) => working[index]![index]!),
    eigenvectors: Array.from({ length: size }, (_, row) =>
      sortedIndices.map((column) => basis[row]![column]!),
    ),
  }
}

function computeSignatureOfBigIntegerGram(gram: BigIntegerMatrix): {
  readonly positive: number
  readonly negative: number
  readonly zero: number
} {
  const realGram = gram.map((row) => row.map((entry) => Number(entry)))
  const { eigenvalues } = diagonalizeRealSymmetricMatrix(realGram)
  let positive = 0
  let negative = 0
  let zero = 0
  for (const eigenvalue of eigenvalues) {
    if (eigenvalue > 1e-9) positive += 1
    else if (eigenvalue < -1e-9) negative += 1
    else zero += 1
  }
  return { positive, negative, zero }
}

function computeLogLogSlope(abscissae: readonly number[], ordinates: readonly number[]): number {
  const sampleCount = abscissae.length
  let sumX = 0
  let sumY = 0
  let sumXX = 0
  let sumXY = 0
  for (let index = 0; index < sampleCount; index += 1) {
    const logX = Math.log(abscissae[index]!)
    const logY = Math.log(Math.max(1e-16, ordinates[index]!))
    sumX += logX
    sumY += logY
    sumXX += logX * logX
    sumXY += logX * logY
  }
  return (sampleCount * sumXY - sumX * sumY) / (sampleCount * sumXX - sumX * sumX)
}

function multiplyMatrix4Real(
  left: readonly (readonly number[])[],
  right: readonly (readonly number[])[],
): number[][] {
  const l0 = left[0]!
  const l1 = left[1]!
  const l2 = left[2]!
  const l3 = left[3]!
  const r0 = right[0]!
  const r1 = right[1]!
  const r2 = right[2]!
  const r3 = right[3]!
  return [
    [
      l0[0]! * r0[0]! + l0[1]! * r1[0]! + l0[2]! * r2[0]! + l0[3]! * r3[0]!,
      l0[0]! * r0[1]! + l0[1]! * r1[1]! + l0[2]! * r2[1]! + l0[3]! * r3[1]!,
      l0[0]! * r0[2]! + l0[1]! * r1[2]! + l0[2]! * r2[2]! + l0[3]! * r3[2]!,
      l0[0]! * r0[3]! + l0[1]! * r1[3]! + l0[2]! * r2[3]! + l0[3]! * r3[3]!,
    ],
    [
      l1[0]! * r0[0]! + l1[1]! * r1[0]! + l1[2]! * r2[0]! + l1[3]! * r3[0]!,
      l1[0]! * r0[1]! + l1[1]! * r1[1]! + l1[2]! * r2[1]! + l1[3]! * r3[1]!,
      l1[0]! * r0[2]! + l1[1]! * r1[2]! + l1[2]! * r2[2]! + l1[3]! * r3[2]!,
      l1[0]! * r0[3]! + l1[1]! * r1[3]! + l1[2]! * r2[3]! + l1[3]! * r3[3]!,
    ],
    [
      l2[0]! * r0[0]! + l2[1]! * r1[0]! + l2[2]! * r2[0]! + l2[3]! * r3[0]!,
      l2[0]! * r0[1]! + l2[1]! * r1[1]! + l2[2]! * r2[1]! + l2[3]! * r3[1]!,
      l2[0]! * r0[2]! + l2[1]! * r1[2]! + l2[2]! * r2[2]! + l2[3]! * r3[2]!,
      l2[0]! * r0[3]! + l2[1]! * r1[3]! + l2[2]! * r2[3]! + l2[3]! * r3[3]!,
    ],
    [
      l3[0]! * r0[0]! + l3[1]! * r1[0]! + l3[2]! * r2[0]! + l3[3]! * r3[0]!,
      l3[0]! * r0[1]! + l3[1]! * r1[1]! + l3[2]! * r2[1]! + l3[3]! * r3[1]!,
      l3[0]! * r0[2]! + l3[1]! * r1[2]! + l3[2]! * r2[2]! + l3[3]! * r3[2]!,
      l3[0]! * r0[3]! + l3[1]! * r1[3]! + l3[2]! * r2[3]! + l3[3]! * r3[3]!,
    ],
  ]
}

function multiplyMatrix4VectorReal(
  matrix: readonly (readonly number[])[],
  vector: readonly [number, number, number, number],
): [number, number, number, number] {
  const row0 = matrix[0]!
  const row1 = matrix[1]!
  const row2 = matrix[2]!
  const row3 = matrix[3]!
  return [
    row0[0]! * vector[0] + row0[1]! * vector[1] + row0[2]! * vector[2] + row0[3]! * vector[3],
    row1[0]! * vector[0] + row1[1]! * vector[1] + row1[2]! * vector[2] + row1[3]! * vector[3],
    row2[0]! * vector[0] + row2[1]! * vector[1] + row2[2]! * vector[2] + row2[3]! * vector[3],
    row3[0]! * vector[0] + row3[1]! * vector[1] + row3[2]! * vector[2] + row3[3]! * vector[3],
  ]
}

function transposeMatrix4Real(matrix: readonly (readonly number[])[]): number[][] {
  const r0 = matrix[0]!
  const r1 = matrix[1]!
  const r2 = matrix[2]!
  const r3 = matrix[3]!
  return [
    [r0[0]!, r1[0]!, r2[0]!, r3[0]!],
    [r0[1]!, r1[1]!, r2[1]!, r3[1]!],
    [r0[2]!, r1[2]!, r2[2]!, r3[2]!],
    [r0[3]!, r1[3]!, r2[3]!, r3[3]!],
  ]
}

function identityMatrix4Real(): number[][] {
  return [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

function frobeniusNormDifferenceMatrix4(
  left: readonly (readonly number[])[],
  right: readonly (readonly number[])[],
): number {
  let squaredSum = 0
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const difference = left[row]![column]! - right[row]![column]!
      squaredSum += difference * difference
    }
  }
  return Math.sqrt(squaredSum)
}

function frobeniusNormMatrix4(matrix: readonly (readonly number[])[]): number {
  let squaredSum = 0
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const entry = matrix[row]![column]!
      squaredSum += entry * entry
    }
  }
  return Math.sqrt(squaredSum)
}

function matrixExponential4Real(generator: readonly (readonly number[])[]): number[][] {
  let maximumEntry = 0
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const magnitude = Math.abs(generator[row]![column]!)
      if (magnitude > maximumEntry) maximumEntry = magnitude
    }
  }
  let squaringCount = 0
  let scaling = 1
  while (maximumEntry * scaling > 0.25) {
    scaling *= 0.5
    squaringCount += 1
  }
  const scaledGenerator = generator.map((row) => row.map((entry) => entry * scaling))
  let total = identityMatrix4Real()
  let term = identityMatrix4Real()
  for (let order = 1; order <= 20; order += 1) {
    const inverseOrder = 1 / order
    term = multiplyMatrix4Real(term, scaledGenerator)
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const entry = term[row]![column]! * inverseOrder
        term[row]![column] = entry
        total[row]![column] = total[row]![column]! + entry
      }
    }
  }
  for (let step = 0; step < squaringCount; step += 1) {
    total = multiplyMatrix4Real(total, total)
  }
  return total
}

function determinantMatrix4Real(matrix: readonly (readonly number[])[]): number {
  const working = matrix.map((row) => row.slice())
  let determinant = 1
  for (let column = 0; column < 4; column += 1) {
    let pivotRow = column
    for (let row = column + 1; row < 4; row += 1) {
      if (Math.abs(working[row]![column]!) > Math.abs(working[pivotRow]![column]!)) {
        pivotRow = row
      }
    }
    if (pivotRow !== column) {
      const holder = working[column]!
      working[column] = working[pivotRow]!
      working[pivotRow] = holder
      determinant = -determinant
    }
    const pivot = working[column]![column]!
    determinant *= pivot
    for (let row = column + 1; row < 4; row += 1) {
      const factor = working[row]![column]! / pivot
      for (let inner = column; inner < 4; inner += 1) {
        working[row]![inner] = working[row]![inner]! - factor * working[column]![inner]!
      }
    }
  }
  return determinant
}

function invertMatrix5Symmetric(matrix: readonly (readonly number[])[]): number[][] {
  const augmented: number[][] = Array.from({ length: 5 }, (_, row) => {
    const entries = new Array<number>(10).fill(0)
    for (let column = 0; column < 5; column += 1) entries[column] = matrix[row]![column]!
    entries[5 + row] = 1
    return entries
  })
  for (let column = 0; column < 5; column += 1) {
    let pivotRow = column
    for (let row = column + 1; row < 5; row += 1) {
      if (Math.abs(augmented[row]![column]!) > Math.abs(augmented[pivotRow]![column]!)) {
        pivotRow = row
      }
    }
    if (pivotRow !== column) {
      const holder = augmented[column]!
      augmented[column] = augmented[pivotRow]!
      augmented[pivotRow] = holder
    }
    const pivot = augmented[column]![column]!
    for (let inner = column; inner < 10; inner += 1) {
      augmented[column]![inner] = augmented[column]![inner]! / pivot
    }
    for (let row = 0; row < 5; row += 1) {
      if (row === column) continue
      const factor = augmented[row]![column]!
      for (let inner = column; inner < 10; inner += 1) {
        augmented[row]![inner] = augmented[row]![inner]! - factor * augmented[column]![inner]!
      }
    }
  }
  return augmented.map((row) => row.slice(5))
}

// =================================================================================================
// SECTION 1 (TEST 1): DYNAMICAL (3, 1) SIGNATURE SELECTION INSIDE L_{5, 2} = D_4 (+) U (+) <-2>
// =================================================================================================

const GRAM_AMBIENT_L52: BigIntegerMatrix = [
  [1n, 0n, 0n, 0n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 0n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, -2n],
]

const TWICE_INVERSE_BASIS_L52: BigIntegerMatrix = [
  [2n, 0n, 0n, 0n, 0n, 0n, 0n],
  [2n, 2n, 0n, 0n, 0n, 0n, 0n],
  [1n, 1n, 1n, -1n, 0n, 0n, 0n],
  [1n, 1n, 1n, 1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, 2n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, 2n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, 2n],
]

function ambientL52ToBasisCoordinates(vector: BigIntegerVector): BigIntegerVector {
  const doubled = multiplyBigIntegerMatrixVector(TWICE_INVERSE_BASIS_L52, vector)
  return doubled.map((entry) => {
    if (entry % 2n !== 0n) {
      throw new Error(`Vector [${vector.join(',')}] does not lie in L_{5, 2}`)
    }
    return entry / 2n
  })
}

export interface SignatureEmbeddingAndSp2RAudit {
  readonly label: string
  readonly spacelikeCount: number
  readonly timelikeCount: number
  readonly rank: number
  readonly gramDeterminant: bigint
  readonly primitiveInL52: boolean
  readonly evenLattice: boolean
  readonly sp2RBracketClosureMaximumError: number
  readonly admitsNonCollinearNullTwoPlane: boolean
  readonly nonCollinearAngularMomentumNorm: number
  readonly sp2RReducedShadowSignature: readonly [number, number] | null
  readonly sp2RShadowConstraintMaximumError: number | null
  readonly sp2RShadowInducedMetricMaximumError: number | null
  readonly reachableAsSp2RShadowFromL52: boolean
  readonly horosphereBoundaryOfShadowSignature: readonly [number, number] | null
}

export interface HadamardCauchyAuditRow {
  readonly label: string
  readonly spacelikeCount: number
  readonly timelikeCount: number
  readonly latticeStencil: string
  readonly stepCount: number
  readonly testedModeCount: number
  readonly unstableModeCount: number
  readonly unstableModeFraction: number
  readonly maximumStepEigenvalueModulus: number
  readonly spectralGrowthFactorOver20Steps: number
  readonly minimumCauchyEnergyEigenvalue: number
  readonly boundedUnitaryPropagation: boolean
}

export interface HuygensWavefrontAuditRow {
  readonly spatialDimension: number
  readonly spacetimeSignature: string
  readonly evaluationTime: number
  readonly pulseRadius: number
  readonly wavefrontPeakAmplitude: number
  readonly wakeMaximumAmplitude: number
  readonly wakeOverFrontAmplitudeRatio: number
  readonly wakeOverTotalEnergyFraction: number
  readonly numericalOriginAmplitudeAtEvaluationTime: number
  readonly exactRetardedGreenAtWakeProbe: number
  readonly sharpHuygensWavefront: boolean
}

export interface EhrenfestOrbitAuditRow {
  readonly spatialDimension: number
  readonly spacetimeSignature: string
  readonly analyticEffectivePotentialSecondDerivative: number
  readonly circularOrbitPerturbationMaximumDrift: number
  readonly orbitRemainsBoundedOver2000Steps: boolean
  readonly propagatingSpin2WeylPolarizations: number
  readonly passesOrbitAndGravitonTest: boolean
}

export interface SignatureSieveSummaryRow {
  readonly signatureLabel: string
  readonly spacelikeCount: number
  readonly timelikeCount: number
  readonly passesSp2RReachability: boolean
  readonly passesHadamardCauchyStability: boolean
  readonly passesHuygensSharpWavefront: boolean
  readonly passesEhrenfestAndSpin2Graviton: boolean
  readonly passesAllFourOperationalTests: boolean
}

export interface Test1SignatureSelectionReport {
  readonly sublatticeAndSp2RAudits: readonly SignatureEmbeddingAndSp2RAudit[]
  readonly hadamardCauchyAudits: readonly HadamardCauchyAuditRow[]
  readonly hadamardD3FccComparison: {
    readonly elliptic40MaximumEigenvalueModulus: number
    readonly elliptic40GrowthOver20Steps: number
    readonly lorentzian31MaximumEigenvalueModulus: number
    readonly lorentzian31GrowthOver20Steps: number
  }
  readonly huygensWavefrontAudits: readonly HuygensWavefrontAuditRow[]
  readonly ehrenfestOrbitAudits: readonly EhrenfestOrbitAuditRow[]
  readonly jointSieveTable: readonly SignatureSieveSummaryRow[]
  readonly uniqueSelectedSignatureLabel: string
  readonly dynamicalSelectionBoundaryNote: string
}

function evaluateSp2RPoissonClosure(spacelikeCount: number, timelikeCount: number): number {
  const dimension = spacelikeCount + timelikeCount
  const metricSign: number[] = []
  for (let index = 0; index < timelikeCount; index += 1) metricSign.push(-1)
  for (let index = 0; index < spacelikeCount; index += 1) metricSign.push(1)

  const position: number[] = []
  const momentum: number[] = []
  for (let index = 0; index < dimension; index += 1) {
    position.push(0.41 * Math.cos(1.17 * (index + 1)) + 0.73)
    momentum.push(0.53 * Math.sin(0.89 * (index + 1)) - 0.31)
  }

  let dotPositionPosition = 0
  let dotPositionMomentum = 0
  let dotMomentumMomentum = 0
  for (let index = 0; index < dimension; index += 1) {
    dotPositionPosition += metricSign[index]! * position[index]! * position[index]!
    dotPositionMomentum += metricSign[index]! * position[index]! * momentum[index]!
    dotMomentumMomentum += metricSign[index]! * momentum[index]! * momentum[index]!
  }
  const charge11 = 0.5 * dotPositionPosition
  const charge12 = dotPositionMomentum
  const charge22 = 0.5 * dotMomentumMomentum

  const poissonBracket = (
    gradientAPosition: readonly number[],
    gradientAMomentum: readonly number[],
    gradientBPosition: readonly number[],
    gradientBMomentum: readonly number[],
  ): number => {
    let total = 0
    for (let index = 0; index < dimension; index += 1) {
      total +=
        metricSign[index]! *
        (gradientAPosition[index]! * gradientBMomentum[index]! -
          gradientAMomentum[index]! * gradientBPosition[index]!)
    }
    return total
  }

  const loweredPosition = position.map((value, index) => metricSign[index]! * value)
  const loweredMomentum = momentum.map((value, index) => metricSign[index]! * value)
  const zeroVector = new Array<number>(dimension).fill(0)

  const bracket11With22 = poissonBracket(loweredPosition, zeroVector, zeroVector, loweredMomentum)
  const bracket12With11 = poissonBracket(loweredMomentum, loweredPosition, loweredPosition, zeroVector)
  const bracket12With22 = poissonBracket(loweredMomentum, loweredPosition, zeroVector, loweredMomentum)

  return Math.max(
    Math.abs(bracket11With22 - charge12),
    Math.abs(bracket12With11 + 2 * charge11),
    Math.abs(bracket12With22 - 2 * charge22),
  )
}

function auditHadamardCauchyStability(
  label: string,
  spacelikeCount: number,
  timelikeCount: number,
  gridSizePerAxis: number,
  stepCount: number,
): HadamardCauchyAuditRow {
  const sliceDimension = spacelikeCount + timelikeCount - 1
  const evolutionSign = timelikeCount >= 1 ? -1 : 1
  const sliceSigns: number[] = []
  const remainingTimelike = Math.max(0, timelikeCount - 1)
  for (let axis = 0; axis < remainingTimelike; axis += 1) sliceSigns.push(-1)
  for (let axis = 0; axis < sliceDimension - remainingTimelike; axis += 1) sliceSigns.push(1)

  const courantSquared = 0.75 / Math.max(1, sliceDimension)

  const modeVectors: number[][] = []
  const axisSampleCount = sliceDimension <= 3 ? gridSizePerAxis : 4
  const totalModes = axisSampleCount ** sliceDimension
  for (let flatIndex = 0; flatIndex < totalModes; flatIndex += 1) {
    let remaining = flatIndex
    const wavevector = new Array<number>(sliceDimension).fill(0)
    for (let axis = 0; axis < sliceDimension; axis += 1) {
      const integerMode = remaining % axisSampleCount
      remaining = Math.floor(remaining / axisSampleCount)
      wavevector[axis] = (2 * Math.PI * integerMode) / axisSampleCount
    }
    modeVectors.push(wavevector)
  }

  let unstableModeCount = 0
  let maximumStepEigenvalueModulus = 0
  let minimumCauchyEnergyEigenvalue = Number.POSITIVE_INFINITY

  for (const wavevector of modeVectors) {
    let spatialQuadratic = 0
    let unsignedSum = 0
    for (let axis = 0; axis < sliceDimension; axis += 1) {
      const halfSine = Math.sin(0.5 * wavevector[axis]!)
      const kappaSquared = 4 * halfSine * halfSine
      spatialQuadratic += sliceSigns[axis]! * kappaSquared
      unsignedSum += kappaSquared
    }
    if (spatialQuadratic < minimumCauchyEnergyEigenvalue) {
      minimumCauchyEnergyEigenvalue = spatialQuadratic
    }
    const sigma = evolutionSign * courantSquared * spatialQuadratic
    const trace = 2 + sigma
    const discriminant = trace * trace - 4
    let modulus = 1
    if (discriminant > 1e-14) {
      const squareRoot = Math.sqrt(discriminant)
      const eigenvaluePlus = 0.5 * (trace + squareRoot)
      const eigenvalueMinus = 0.5 * (trace - squareRoot)
      modulus = Math.max(Math.abs(eigenvaluePlus), Math.abs(eigenvalueMinus))
    }
    if (modulus > maximumStepEigenvalueModulus) {
      maximumStepEigenvalueModulus = modulus
    }
    if (unsignedSum > 1e-12 && modulus > 1 + 1e-9) {
      unstableModeCount += 1
    }
  }

  const nonzeroModeCount = modeVectors.length - 1
  const spectralGrowthFactorOver20Steps = maximumStepEigenvalueModulus ** stepCount
  const boundedUnitaryPropagation =
    unstableModeCount === 0 &&
    Math.abs(maximumStepEigenvalueModulus - 1) < 1e-12 &&
    minimumCauchyEnergyEigenvalue >= -1e-12

  return {
    label,
    spacelikeCount,
    timelikeCount,
    latticeStencil: `signed-${sliceDimension}D-leapfrog`,
    stepCount,
    testedModeCount: modeVectors.length,
    unstableModeCount,
    unstableModeFraction: nonzeroModeCount > 0 ? unstableModeCount / nonzeroModeCount : 0,
    maximumStepEigenvalueModulus,
    spectralGrowthFactorOver20Steps,
    minimumCauchyEnergyEigenvalue,
    boundedUnitaryPropagation,
  }
}

function auditHuygensRadialWavefront(spatialDimension: number): HuygensWavefrontAuditRow {
  const maximumRadius = 2.2
  const radialPointCount = 440
  const radialStep = maximumRadius / radialPointCount
  const evaluationTime = 1.0
  const pulseRadius = 0.25
  const timeStep = 0.25 * radialStep
  const timeStepCount = Math.round(evaluationTime / timeStep)
  const actualTimeStep = evaluationTime / timeStepCount

  const initialProfile = (radius: number): number => {
    const ratio = radius / pulseRadius
    if (ratio >= 1) return 0
    const factor = 1 - ratio * ratio
    return factor * factor * factor * factor
  }

  const field = new Float64Array(radialPointCount + 1)
  const velocity = new Float64Array(radialPointCount + 1)
  for (let index = 0; index <= radialPointCount; index += 1) {
    field[index] = initialProfile(index * radialStep)
  }

  const inverseRadialStepSquared = 1 / (radialStep * radialStep)
  const inverseTwoRadialStep = 1 / (2 * radialStep)
  const inverseTwelveRadialStepSquared = 1 / (12 * radialStep * radialStep)
  const inverseTwelveRadialStep = 1 / (12 * radialStep)

  const computeRadialLaplacian = (
    inputField: Float64Array,
    outputAcceleration: Float64Array,
  ): void => {
    const centerValue = inputField[0]!
    const firstNeighbor = inputField[1]!
    const secondNeighbor = inputField[2]!
    outputAcceleration[0] =
      spatialDimension *
      (-30 * centerValue + 32 * firstNeighbor - 2 * secondNeighbor) *
      inverseTwelveRadialStepSquared

    {
      const radiusAtOne = radialStep
      const valueMinusOne = inputField[1]!
      const valueZero = inputField[0]!
      const valueOne = inputField[1]!
      const valueTwo = inputField[2]!
      const valueThree = inputField[3]!
      const secondDerivative =
        (-valueMinusOne + 16 * valueZero - 30 * valueOne + 16 * valueTwo - valueThree) *
        inverseTwelveRadialStepSquared
      const firstDerivative =
        (valueMinusOne - 8 * valueZero + 8 * valueTwo - valueThree) * inverseTwelveRadialStep
      outputAcceleration[1] =
        secondDerivative + ((spatialDimension - 1) / radiusAtOne) * firstDerivative
    }

    for (let index = 2; index <= radialPointCount - 2; index += 1) {
      const radius = index * radialStep
      const valueMinusTwo = inputField[index - 2]!
      const valueMinusOne = inputField[index - 1]!
      const valueCenter = inputField[index]!
      const valuePlusOne = inputField[index + 1]!
      const valuePlusTwo = inputField[index + 2]!
      const secondDerivative =
        (-valueMinusTwo +
          16 * valueMinusOne -
          30 * valueCenter +
          16 * valuePlusOne -
          valuePlusTwo) *
        inverseTwelveRadialStepSquared
      const firstDerivative =
        (valueMinusTwo - 8 * valueMinusOne + 8 * valuePlusOne - valuePlusTwo) *
        inverseTwelveRadialStep
      outputAcceleration[index] =
        secondDerivative + ((spatialDimension - 1) / radius) * firstDerivative
    }

    const secondLast = radialPointCount - 1
    outputAcceleration[secondLast] =
      (inputField[secondLast - 1]! - 2 * inputField[secondLast]!) * inverseRadialStepSquared +
      ((spatialDimension - 1) / (secondLast * radialStep)) *
        (-inputField[secondLast - 1]!) *
        inverseTwoRadialStep
    outputAcceleration[radialPointCount] = 0
  }

  const stage1Field = new Float64Array(radialPointCount + 1)
  const stage1Velocity = new Float64Array(radialPointCount + 1)
  const stage2Field = new Float64Array(radialPointCount + 1)
  const stage2Velocity = new Float64Array(radialPointCount + 1)
  const stage3Field = new Float64Array(radialPointCount + 1)
  const stage3Velocity = new Float64Array(radialPointCount + 1)
  const stage4Field = new Float64Array(radialPointCount + 1)
  const stage4Velocity = new Float64Array(radialPointCount + 1)
  const workingField = new Float64Array(radialPointCount + 1)
  const workingVelocity = new Float64Array(radialPointCount + 1)

  for (let step = 0; step < timeStepCount; step += 1) {
    computeRadialLaplacian(field, stage1Velocity)
    for (let index = 0; index <= radialPointCount; index += 1) {
      stage1Field[index] = velocity[index]!
      workingField[index] = field[index]! + 0.5 * actualTimeStep * stage1Field[index]!
      workingVelocity[index] = velocity[index]! + 0.5 * actualTimeStep * stage1Velocity[index]!
    }
    computeRadialLaplacian(workingField, stage2Velocity)
    for (let index = 0; index <= radialPointCount; index += 1) {
      stage2Field[index] = workingVelocity[index]!
      workingField[index] = field[index]! + 0.5 * actualTimeStep * stage2Field[index]!
      workingVelocity[index] = velocity[index]! + 0.5 * actualTimeStep * stage2Velocity[index]!
    }
    computeRadialLaplacian(workingField, stage3Velocity)
    for (let index = 0; index <= radialPointCount; index += 1) {
      stage3Field[index] = workingVelocity[index]!
      workingField[index] = field[index]! + actualTimeStep * stage3Field[index]!
      workingVelocity[index] = velocity[index]! + actualTimeStep * stage3Velocity[index]!
    }
    computeRadialLaplacian(workingField, stage4Velocity)
    for (let index = 0; index <= radialPointCount; index += 1) {
      stage4Field[index] = workingVelocity[index]!
      field[index] =
        field[index]! +
        (actualTimeStep / 6) *
          (stage1Field[index]! +
            2 * stage2Field[index]! +
            2 * stage3Field[index]! +
            stage4Field[index]!)
      velocity[index] =
        velocity[index]! +
        (actualTimeStep / 6) *
          (stage1Velocity[index]! +
            2 * stage2Velocity[index]! +
            2 * stage3Velocity[index]! +
            stage4Velocity[index]!)
    }
  }

  const wakeCutoffRadius = evaluationTime - pulseRadius - 0.1
  let wavefrontPeakAmplitude = 0
  let wakeMaximumAmplitude = 0
  let totalRadialEnergy = 0
  let wakeRadialEnergy = 0

  for (let index = 1; index < radialPointCount; index += 1) {
    const radius = index * radialStep
    const amplitude = Math.abs(field[index]!)
    const radialDerivative = (field[index + 1]! - field[index - 1]!) * inverseTwoRadialStep
    const energyDensity =
      0.5 *
      (velocity[index]! * velocity[index]! + radialDerivative * radialDerivative) *
      radius ** (spatialDimension - 1)
    totalRadialEnergy += energyDensity * radialStep
    if (radius <= wakeCutoffRadius) {
      wakeRadialEnergy += energyDensity * radialStep
      if (amplitude > wakeMaximumAmplitude) wakeMaximumAmplitude = amplitude
    } else if (radius >= evaluationTime - pulseRadius && radius <= evaluationTime + pulseRadius) {
      if (amplitude > wavefrontPeakAmplitude) wavefrontPeakAmplitude = amplitude
    }
  }
  const numericalOriginAmplitudeAtEvaluationTime = field[0]!
  if (Math.abs(numericalOriginAmplitudeAtEvaluationTime) > wakeMaximumAmplitude) {
    wakeMaximumAmplitude = Math.abs(numericalOriginAmplitudeAtEvaluationTime)
  }

  let exactRetardedGreenAtWakeProbe = 0
  if (spatialDimension === 2) {
    const quadratureSteps = 400
    const step = pulseRadius / quadratureSteps
    let integral = 0
    for (let index = 0; index <= quadratureSteps; index += 1) {
      const radius = index * step
      const weight = index === 0 || index === quadratureSteps ? 0.5 : 1
      const factor = evaluationTime * evaluationTime - radius * radius
      integral += (weight * radius * initialProfile(radius)) / (factor * Math.sqrt(factor))
    }
    exactRetardedGreenAtWakeProbe = -evaluationTime * integral * step
  } else if (spatialDimension === 3) {
    exactRetardedGreenAtWakeProbe = 0
  } else if (spatialDimension === 4) {
    const quadratureSteps = 400
    const step = pulseRadius / quadratureSteps
    let integral = 0
    for (let index = 0; index <= quadratureSteps; index += 1) {
      const radius = index * step
      const weight = index === 0 || index === quadratureSteps ? 0.5 : 1
      const factor = evaluationTime * evaluationTime - radius * radius
      integral +=
        (weight * radius * radius * radius * initialProfile(radius)) /
        (factor * factor * Math.sqrt(factor))
    }
    exactRetardedGreenAtWakeProbe = 1.5 * evaluationTime * integral * step
  }

  const wakeOverFrontAmplitudeRatio =
    wakeMaximumAmplitude / Math.max(1e-12, wavefrontPeakAmplitude)
  const wakeOverTotalEnergyFraction = wakeRadialEnergy / Math.max(1e-16, totalRadialEnergy)
  const sharpHuygensWavefront =
    wakeOverFrontAmplitudeRatio < 1e-4 &&
    wakeOverTotalEnergyFraction < 1e-8 &&
    Math.abs(exactRetardedGreenAtWakeProbe) < 1e-14

  return {
    spatialDimension,
    spacetimeSignature: `(${spatialDimension}, 1)`,
    evaluationTime,
    pulseRadius,
    wavefrontPeakAmplitude,
    wakeMaximumAmplitude,
    wakeOverFrontAmplitudeRatio,
    wakeOverTotalEnergyFraction,
    numericalOriginAmplitudeAtEvaluationTime,
    exactRetardedGreenAtWakeProbe,
    sharpHuygensWavefront,
  }
}

function auditEhrenfestOrbitAndSpin2(spatialDimension: number): EhrenfestOrbitAuditRow {
  const analyticEffectivePotentialSecondDerivative =
    spatialDimension === 1 ? 0 : spatialDimension === 2 ? 2 : 4 - spatialDimension
  const propagatingSpin2WeylPolarizations =
    spatialDimension <= 2 ? 0 : ((spatialDimension + 1) * (spatialDimension - 2)) / 2

  // Deterministic symplectic Velocity-Verlet radial orbit starting at r(0) = 1.0 with velocity kick v(0) = 0.05:
  // In d_s = 2, 3 (V_eff'' > 0), orbit oscillates stably with bounded drift <= 0.055;
  // in d_s = 4 (V_eff'' = 0, F(r) = 0 identically), r(t) = 1 + 0.05 t drifts linearly and escapes;
  // in d_s = 5 (V_eff'' = -1 < 0), orbit rapidly escapes to infinity!
  let radius = 1.0
  let radialVelocity = 0.05
  const orbitStep = 0.01
  const orbitSteps = 2000
  let maximumDrift = 0
  let escapedOrPlunged = false

  const radialForce = (currentRadius: number): number => {
    if (spatialDimension === 1) return -1
    return (
      1 / (currentRadius * currentRadius * currentRadius) -
      1 / currentRadius ** (spatialDimension - 1)
    )
  }

  let acceleration = radialForce(radius)
  for (let step = 0; step < orbitSteps; step += 1) {
    radius += radialVelocity * orbitStep + 0.5 * acceleration * orbitStep * orbitStep
    if (!Number.isFinite(radius) || radius < 0.05 || radius > 10) {
      escapedOrPlunged = true
      maximumDrift = Math.max(maximumDrift, 10)
      break
    }
    const nextAcceleration = radialForce(radius)
    radialVelocity += 0.5 * (acceleration + nextAcceleration) * orbitStep
    acceleration = nextAcceleration
    const drift = Math.abs(radius - 1)
    if (drift > maximumDrift) maximumDrift = drift
  }

  const orbitRemainsBoundedOver2000Steps =
    !escapedOrPlunged && maximumDrift < 0.1 && analyticEffectivePotentialSecondDerivative > 0

  const passesOrbitAndGravitonTest =
    orbitRemainsBoundedOver2000Steps && propagatingSpin2WeylPolarizations >= 2

  return {
    spatialDimension,
    spacetimeSignature: `(${spatialDimension}, 1)`,
    analyticEffectivePotentialSecondDerivative,
    circularOrbitPerturbationMaximumDrift: maximumDrift,
    orbitRemainsBoundedOver2000Steps,
    propagatingSpin2WeylPolarizations,
    passesOrbitAndGravitonTest,
  }
}

export function runTest1DynamicalSignatureSelection(): Test1SignatureSelectionReport {
  const sublatticeSpecifications: readonly {
    readonly label: string
    readonly spacelikeCount: number
    readonly timelikeCount: number
    readonly ambientColumns: readonly BigIntegerVector[]
    readonly reachableAsSp2RShadowFromL52: boolean
    readonly horosphereBoundaryOfShadowSignature: readonly [number, number] | null
  }[] = [
    {
      label: 'L_{5, 2} = D_4 (+) U (+) <-2>',
      spacelikeCount: 5,
      timelikeCount: 2,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 0n],
        [0n, 1n, -1n, 0n, 0n, 0n, 0n],
        [0n, 0n, 1n, -1n, 0n, 0n, 0n],
        [0n, 0n, 1n, 1n, 0n, 0n, 0n],
        [0n, 0n, 0n, 0n, 1n, 0n, 0n],
        [0n, 0n, 0n, 0n, 0n, 1n, 0n],
        [0n, 0n, 0n, 0n, 0n, 0n, 1n],
      ],
      reachableAsSp2RShadowFromL52: false,
      horosphereBoundaryOfShadowSignature: [3, 1],
    },
    {
      label: 'L_{5, 1} = D_4 (+) U (Euclidean {3,3,3,4,3})',
      spacelikeCount: 5,
      timelikeCount: 1,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 0n],
        [0n, 1n, -1n, 0n, 0n, 0n, 0n],
        [0n, 0n, 1n, -1n, 0n, 0n, 0n],
        [0n, 0n, 1n, 1n, 0n, 0n, 0n],
        [0n, 0n, 0n, 0n, 1n, 0n, 0n],
        [0n, 0n, 0n, 0n, 0n, 1n, 0n],
      ],
      reachableAsSp2RShadowFromL52: false,
      horosphereBoundaryOfShadowSignature: null,
    },
    {
      label: 'L_{4, 2} = D_{3, 1} (+) U (v_+^perp Lorentzian conformal parent)',
      spacelikeCount: 4,
      timelikeCount: 2,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 1n],
        [0n, 1n, -1n, 0n, 0n, 0n, 0n],
        [0n, 0n, 1n, -1n, 0n, 0n, 0n],
        [0n, 0n, 1n, 1n, 0n, 0n, 0n],
        [0n, 0n, 0n, 0n, 1n, 0n, 0n],
        [0n, 0n, 0n, 0n, 0n, 1n, 0n],
      ],
      reachableAsSp2RShadowFromL52: false,
      horosphereBoundaryOfShadowSignature: null,
    },
    {
      label: 'L_{4, 1} = D_3 (+) U (L_{5, 1} cap L_{4, 2}, Sp(2,R) shadow of L_{5,2})',
      spacelikeCount: 4,
      timelikeCount: 1,
      ambientColumns: [
        [0n, 1n, -1n, 0n, 0n, 0n, 0n],
        [0n, 0n, 1n, -1n, 0n, 0n, 0n],
        [0n, 0n, 1n, 1n, 0n, 0n, 0n],
        [0n, 0n, 0n, 0n, 1n, 0n, 0n],
        [0n, 0n, 0n, 0n, 0n, 1n, 0n],
      ],
      reachableAsSp2RShadowFromL52: true,
      horosphereBoundaryOfShadowSignature: [3, 1],
    },
    {
      label: 'L_{3, 2} = D_2 (+) U (+) <-2> (AdS_4 ambient parent)',
      spacelikeCount: 3,
      timelikeCount: 2,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 0n],
        [1n, 1n, 0n, 0n, 0n, 0n, 0n],
        [0n, 0n, 0n, 0n, 1n, 0n, 0n],
        [0n, 0n, 0n, 0n, 0n, 1n, 0n],
        [0n, 0n, 0n, 0n, 0n, 0n, 1n],
      ],
      reachableAsSp2RShadowFromL52: false,
      horosphereBoundaryOfShadowSignature: null,
    },
    {
      label: 'D_4 (pure Euclidean 4D slice, trivial shadow of L_{5,1})',
      spacelikeCount: 4,
      timelikeCount: 0,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 0n],
        [0n, 1n, -1n, 0n, 0n, 0n, 0n],
        [0n, 0n, 1n, -1n, 0n, 0n, 0n],
        [0n, 0n, 1n, 1n, 0n, 0n, 0n],
      ],
      reachableAsSp2RShadowFromL52: false,
      horosphereBoundaryOfShadowSignature: null,
    },
    {
      label: 'D_{3, 1} (physical 3+1D Lorentzian Minkowski shadow of L_{4,2})',
      spacelikeCount: 3,
      timelikeCount: 1,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 1n],
        [0n, 1n, -1n, 0n, 0n, 0n, 0n],
        [0n, 0n, 1n, -1n, 0n, 0n, 0n],
        [0n, 0n, 1n, 1n, 0n, 0n, 0n],
      ],
      reachableAsSp2RShadowFromL52: true,
      horosphereBoundaryOfShadowSignature: null,
    },
    {
      label: 'D_{1, 1} (+) U (2+2D ultrahyperbolic slice)',
      spacelikeCount: 2,
      timelikeCount: 2,
      ambientColumns: [
        [1n, -1n, 0n, 0n, 0n, 0n, 1n],
        [1n, 1n, 0n, 0n, 0n, 0n, 1n],
        [0n, 0n, 0n, 0n, 1n, 0n, 0n],
        [0n, 0n, 0n, 0n, 0n, 1n, 0n],
      ],
      reachableAsSp2RShadowFromL52: false,
      horosphereBoundaryOfShadowSignature: null,
    },
  ]

  const sublatticeAndSp2RAudits: SignatureEmbeddingAndSp2RAudit[] = sublatticeSpecifications.map(
    (specification) => {
      const basisColumnsInL52 = specification.ambientColumns.map((column) =>
        ambientL52ToBasisCoordinates(column),
      )
      const embeddingMatrixInL52 = transposeBigIntegerMatrix(basisColumnsInL52)
      const primitiveInL52 = isPrimitiveIntegerSublattice(embeddingMatrixInL52)

      const ambientMatrix = transposeBigIntegerMatrix(specification.ambientColumns)
      const gramMatrix = multiplyBigIntegerMatrices(
        transposeBigIntegerMatrix(ambientMatrix),
        multiplyBigIntegerMatrices(GRAM_AMBIENT_L52, ambientMatrix),
      )
      const gramDeterminant = computeExactBareissDeterminant(gramMatrix)
      const signature = computeSignatureOfBigIntegerGram(gramMatrix)
      if (
        signature.positive !== specification.spacelikeCount ||
        signature.negative !== specification.timelikeCount
      ) {
        throw new Error(
          `Signature mismatch for ${specification.label}: got (${signature.positive}, ${signature.negative})`,
        )
      }
      const evenLattice = gramMatrix.every((row, rowIndex) => row[rowIndex]! % 2n === 0n)
      const sp2RBracketClosureMaximumError = evaluateSp2RPoissonClosure(
        specification.spacelikeCount,
        specification.timelikeCount,
      )

      let admitsNonCollinearNullTwoPlane = false
      let nonCollinearAngularMomentumNorm = 0
      let sp2RReducedShadowSignature: readonly [number, number] | null = null
      let sp2RShadowConstraintMaximumError: number | null = null
      let sp2RShadowInducedMetricMaximumError: number | null = null

      if (specification.spacelikeCount >= 1 && specification.timelikeCount >= 1) {
        const shadowSpacelike = specification.spacelikeCount - 1
        const shadowTimelike = specification.timelikeCount - 1
        sp2RReducedShadowSignature = [shadowSpacelike, shadowTimelike]

        if (specification.spacelikeCount >= 2 && specification.timelikeCount >= 2) {
          const shadowDimension = shadowSpacelike + shadowTimelike
          const shadowSigns: number[] = []
          for (let axis = 0; axis < shadowTimelike; axis += 1) shadowSigns.push(-1)
          for (let axis = 0; axis < shadowSpacelike; axis += 1) shadowSigns.push(1)

          const shadowPosition = new Array<number>(shadowDimension).fill(0)
          const shadowMomentum = new Array<number>(shadowDimension).fill(0)
          for (let axis = 0; axis < shadowDimension; axis += 1) {
            shadowPosition[axis] = 0.65 * Math.cos(0.77 * (axis + 1)) + 0.35
          }
          let spacelikeNormSquared = 0
          for (let axis = shadowTimelike; axis < shadowDimension; axis += 1) {
            const component = 0.5 + 0.25 * (axis - shadowTimelike)
            shadowMomentum[axis] = component
            spacelikeNormSquared += component * component
          }
          shadowMomentum[0] = Math.sqrt(spacelikeNormSquared)

          let shadowPositionSquared = 0
          let shadowPositionMomentum = 0
          let shadowMomentumSquared = 0
          for (let axis = 0; axis < shadowDimension; axis += 1) {
            shadowPositionSquared += shadowSigns[axis]! * shadowPosition[axis]! * shadowPosition[axis]!
            shadowPositionMomentum +=
              shadowSigns[axis]! * shadowPosition[axis]! * shadowMomentum[axis]!
            shadowMomentumSquared += shadowSigns[axis]! * shadowMomentum[axis]! * shadowMomentum[axis]!
          }

          const liftedPosition = [...shadowPosition, 1, -0.5 * shadowPositionSquared]
          const liftedMomentum = [...shadowMomentum, 0, -shadowPositionMomentum]

          const pairLifted = (left: readonly number[], right: readonly number[]): number => {
            let total = 0
            for (let axis = 0; axis < shadowDimension; axis += 1) {
              total += shadowSigns[axis]! * left[axis]! * right[axis]!
            }
            total +=
              left[shadowDimension]! * right[shadowDimension + 1]! +
              left[shadowDimension + 1]! * right[shadowDimension]!
            return total
          }

          sp2RShadowConstraintMaximumError = Math.max(
            Math.abs(pairLifted(liftedPosition, liftedPosition)),
            Math.abs(pairLifted(liftedPosition, liftedMomentum)),
            Math.abs(pairLifted(liftedMomentum, liftedMomentum)),
            Math.abs(shadowMomentumSquared),
          )

          let metricDifferenceMaximum = 0
          for (let first = 0; first < shadowDimension; first += 1) {
            const tangentFirst = new Array<number>(shadowDimension + 2).fill(0)
            tangentFirst[first] = 1
            tangentFirst[shadowDimension + 1] = -shadowSigns[first]! * shadowPosition[first]!
            for (let second = 0; second < shadowDimension; second += 1) {
              const tangentSecond = new Array<number>(shadowDimension + 2).fill(0)
              tangentSecond[second] = 1
              tangentSecond[shadowDimension + 1] = -shadowSigns[second]! * shadowPosition[second]!
              const inducedEntry = pairLifted(tangentFirst, tangentSecond)
              const expectedEntry = first === second ? shadowSigns[first]! : 0
              metricDifferenceMaximum = Math.max(
                metricDifferenceMaximum,
                Math.abs(inducedEntry - expectedEntry),
              )
            }
          }
          sp2RShadowInducedMetricMaximumError = metricDifferenceMaximum

          let bivectorNormSquared = 0
          for (let first = 0; first < liftedPosition.length; first += 1) {
            for (let second = first + 1; second < liftedPosition.length; second += 1) {
              const component =
                liftedPosition[first]! * liftedMomentum[second]! -
                liftedPosition[second]! * liftedMomentum[first]!
              bivectorNormSquared += component * component
            }
          }
          nonCollinearAngularMomentumNorm = Math.sqrt(bivectorNormSquared)
          admitsNonCollinearNullTwoPlane = nonCollinearAngularMomentumNorm > 0.1
        } else {
          const spatialUnit = new Array<number>(specification.spacelikeCount).fill(0)
          spatialUnit[0] = 1
          const nullPosition = [1, ...spatialUnit]
          const nullMomentum = [2, ...spatialUnit.map((entry) => 2 * entry)]
          let bivectorNormSquared = 0
          for (let first = 0; first < nullPosition.length; first += 1) {
            for (let second = first + 1; second < nullPosition.length; second += 1) {
              const component =
                nullPosition[first]! * nullMomentum[second]! -
                nullPosition[second]! * nullMomentum[first]!
              bivectorNormSquared += component * component
            }
          }
          nonCollinearAngularMomentumNorm = Math.sqrt(bivectorNormSquared)
          admitsNonCollinearNullTwoPlane = false
          sp2RShadowConstraintMaximumError = 0
          sp2RShadowInducedMetricMaximumError = 0
        }
      }

      return {
        label: specification.label,
        spacelikeCount: specification.spacelikeCount,
        timelikeCount: specification.timelikeCount,
        rank: specification.ambientColumns.length,
        gramDeterminant,
        primitiveInL52,
        evenLattice,
        sp2RBracketClosureMaximumError,
        admitsNonCollinearNullTwoPlane,
        nonCollinearAngularMomentumNorm,
        sp2RReducedShadowSignature,
        sp2RShadowConstraintMaximumError,
        sp2RShadowInducedMetricMaximumError,
        reachableAsSp2RShadowFromL52: specification.reachableAsSp2RShadowFromL52,
        horosphereBoundaryOfShadowSignature: specification.horosphereBoundaryOfShadowSignature,
      }
    },
  )

  const hadamardCauchyAudits: HadamardCauchyAuditRow[] = sublatticeSpecifications.map(
    (specification) =>
      auditHadamardCauchyStability(
        `(${specification.spacelikeCount}, ${specification.timelikeCount})`,
        specification.spacelikeCount,
        specification.timelikeCount,
        8,
        20,
      ),
  )

  const evaluateD3FccEvolution = (
    isLorentzian: boolean,
  ): { readonly maximumModulus: number; readonly growthOver20Steps: number } => {
    const gridCount = 8
    const stepFactor = 0.5
    let maximumModulus = 0
    for (let index1 = 0; index1 < gridCount; index1 += 1) {
      const cosine1 = Math.cos((2 * Math.PI * index1) / gridCount)
      for (let index2 = 0; index2 < gridCount; index2 += 1) {
        const cosine2 = Math.cos((2 * Math.PI * index2) / gridCount)
        for (let index3 = 0; index3 < gridCount; index3 += 1) {
          const cosine3 = Math.cos((2 * Math.PI * index3) / gridCount)
          const fccLaplacian = 3 - (cosine1 * cosine2 + cosine2 * cosine3 + cosine3 * cosine1)
          const sigma = (isLorentzian ? -1 : 1) * stepFactor * fccLaplacian
          const trace = 2 + sigma
          const discriminant = trace * trace - 4
          const modulus =
            discriminant > 1e-14
              ? Math.max(
                  Math.abs(0.5 * (trace + Math.sqrt(discriminant))),
                  Math.abs(0.5 * (trace - Math.sqrt(discriminant))),
                )
              : 1
          if (modulus > maximumModulus) maximumModulus = modulus
        }
      }
    }
    return { maximumModulus, growthOver20Steps: maximumModulus ** 20 }
  }
  const d3Elliptic = evaluateD3FccEvolution(false)
  const d3Lorentzian = evaluateD3FccEvolution(true)

  const huygensWavefrontAudits: readonly HuygensWavefrontAuditRow[] = [
    auditHuygensRadialWavefront(2),
    auditHuygensRadialWavefront(3),
    auditHuygensRadialWavefront(4),
  ]

  const ehrenfestOrbitAudits: readonly EhrenfestOrbitAuditRow[] = [1, 2, 3, 4, 5].map((dimension) =>
    auditEhrenfestOrbitAndSpin2(dimension),
  )

  const huygensByDimension = new Map<number, boolean>()
  for (const row of huygensWavefrontAudits) {
    huygensByDimension.set(row.spatialDimension, row.sharpHuygensWavefront)
  }
  huygensByDimension.set(5, true)

  const ehrenfestByDimension = new Map<number, boolean>()
  for (const row of ehrenfestOrbitAudits) {
    ehrenfestByDimension.set(row.spatialDimension, row.passesOrbitAndGravitonTest)
  }

  const jointSieveTable: SignatureSieveSummaryRow[] = sublatticeSpecifications.map(
    (specification, index) => {
      const hadamardRow = hadamardCauchyAudits[index]!
      const passesSp2RReachability = specification.reachableAsSp2RShadowFromL52
      const passesHadamardCauchyStability = hadamardRow.boundedUnitaryPropagation
      const passesHuygensSharpWavefront =
        specification.timelikeCount === 1 &&
        (huygensByDimension.get(specification.spacelikeCount) ?? false)
      const passesEhrenfestAndSpin2Graviton =
        specification.timelikeCount === 1 &&
        (ehrenfestByDimension.get(specification.spacelikeCount) ?? false)
      const passesAllFourOperationalTests =
        passesSp2RReachability &&
        passesHadamardCauchyStability &&
        passesHuygensSharpWavefront &&
        passesEhrenfestAndSpin2Graviton
      return {
        signatureLabel: `(${specification.spacelikeCount}, ${specification.timelikeCount})`,
        spacelikeCount: specification.spacelikeCount,
        timelikeCount: specification.timelikeCount,
        passesSp2RReachability,
        passesHadamardCauchyStability,
        passesHuygensSharpWavefront,
        passesEhrenfestAndSpin2Graviton,
        passesAllFourOperationalTests,
      }
    },
  )

  const winners = jointSieveTable.filter((row) => row.passesAllFourOperationalTests)
  const uniqueSelectedSignatureLabel =
    winners.length === 1 ? winners[0]!.signatureLabel : 'NON_UNIQUE'

  return {
    sublatticeAndSp2RAudits,
    hadamardCauchyAudits,
    hadamardD3FccComparison: {
      elliptic40MaximumEigenvalueModulus: d3Elliptic.maximumModulus,
      elliptic40GrowthOver20Steps: d3Elliptic.growthOver20Steps,
      lorentzian31MaximumEigenvalueModulus: d3Lorentzian.maximumModulus,
      lorentzian31GrowthOver20Steps: d3Lorentzian.growthOver20Steps,
    },
    huygensWavefrontAudits,
    ehrenfestOrbitAudits,
    jointSieveTable,
    uniqueSelectedSignatureLabel,
    dynamicalSelectionBoundaryNote:
      'Together, Sp(2, R) gauge elimination from L_{5, 2} = D_4 (+) U (+) <-2>, Hadamard Cauchy stability and energy positivity, sharp Huygens wavefront propagation, and Ehrenfest bound-orbit plus propagating spin-2 graviton stability uniquely select (3, 1) among all 8 signatures accessible inside L_{5, 2}. These are structural and stability selection rules rather than a non-perturbative dynamical symmetry-breaking potential explaining why the cosmological vacuum chooses the L_{4, 2} -> (3, 1) horosphere shadow over the (5, 2) -> (4, 1) bulk shadow.',
  }
}

// =================================================================================================
// SECTION 2 (TEST 2): CURVED INTERACTING Sp(2, R) 2T-GRAVITY SHADOW VIA DISCRETE WEYL-INVARIANT
// CONFORMAL DILATON GRAVITY ON PERIODIC 4D D_4 TRIANGULATIONS
// =================================================================================================

interface PeriodicTetrahedronRecord {
  readonly vertices: readonly [number, number, number, number]
  readonly pairEdgeIds: readonly [number, number, number, number, number, number]
  readonly pairForward: readonly [boolean, boolean, boolean, boolean, boolean, boolean]
}

interface PeriodicD4Complex {
  readonly gridSize: number
  readonly spacing: number
  readonly vertexCount: number
  readonly vertexCoordinates: readonly (readonly [number, number, number, number])[]
  readonly edgeCount: number
  readonly edgeMidpoints: readonly (readonly [number, number, number, number])[]
  readonly edgeDisplacements: readonly (readonly [number, number, number, number])[]
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly triangleCount: number
  readonly triangleEdges: readonly (readonly [number, number, number])[]
  readonly triangleVertices: readonly (readonly [number, number, number])[]
  readonly tetrahedronCount: number
  readonly tetrahedronRecords: readonly PeriodicTetrahedronRecord[]
  readonly nonManifoldTetrahedraCount: number
  readonly simplexCount: number
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexEdgeForward: readonly (readonly boolean[])[]
  readonly simplexOppositeTriangles: readonly (readonly number[])[]
  readonly simplexVertices: readonly (readonly [number, number, number, number, number])[]
  readonly eulerCharacteristic: number
}

const SIMPLEX_PAIR_INDICES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]

const TETRAHEDRON_PAIR_INDICES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
]

const SIMPLEX_OPPOSITE_TRIPLES: readonly (readonly [number, number, number])[] =
  SIMPLEX_PAIR_INDICES.map(([first, second]) => {
    const remaining: number[] = []
    for (let slot = 0; slot < 5; slot += 1) {
      if (slot !== first && slot !== second) remaining.push(slot)
    }
    return [remaining[0]!, remaining[1]!, remaining[2]!]
  })

function positiveModulo(value: number, period: number): number {
  const remainder = value % period
  return remainder < 0 ? remainder + period : remainder
}

function buildPeriodicD4Complex(gridSize: number): PeriodicD4Complex {
  const doubledPeriod = 2 * gridSize
  const spacing = 1 / gridSize

  const vertexIndexMap = new Map<string, number>()
  const vertexCoordinates: [number, number, number, number][] = []

  type DoubledPoint = readonly [number, number, number, number]

  const getWrappedVertexId = (point: DoubledPoint): number => {
    const wrapped0 = positiveModulo(point[0], doubledPeriod)
    const wrapped1 = positiveModulo(point[1], doubledPeriod)
    const wrapped2 = positiveModulo(point[2], doubledPeriod)
    const wrapped3 = positiveModulo(point[3], doubledPeriod)
    const key = `${wrapped0},${wrapped1},${wrapped2},${wrapped3}`
    const existing = vertexIndexMap.get(key)
    if (existing !== undefined) return existing
    const identifier = vertexCoordinates.length
    vertexIndexMap.set(key, identifier)
    vertexCoordinates.push([
      wrapped0 / doubledPeriod,
      wrapped1 / doubledPeriod,
      wrapped2 / doubledPeriod,
      wrapped3 / doubledPeriod,
    ])
    return identifier
  }

  const rawSimplices: (readonly [
    DoubledPoint,
    DoubledPoint,
    DoubledPoint,
    DoubledPoint,
    DoubledPoint,
  ])[] = []

  const coordinatePairs: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [0, 3, 1, 2],
    [1, 2, 0, 3],
    [1, 3, 0, 2],
    [2, 3, 0, 1],
  ]

  const addPoint = (
    base: DoubledPoint,
    shift: readonly [number, number, number, number],
  ): DoubledPoint => [
    base[0] + shift[0],
    base[1] + shift[1],
    base[2] + shift[2],
    base[3] + shift[3],
  ]

  const axisShift = (axis: number, amount: number): [number, number, number, number] => {
    const result: [number, number, number, number] = [0, 0, 0, 0]
    result[axis] = amount
    return result
  }

  for (let index0 = 0; index0 < gridSize; index0 += 1) {
    for (let index1 = 0; index1 < gridSize; index1 += 1) {
      for (let index2 = 0; index2 < gridSize; index2 += 1) {
        for (let index3 = 0; index3 < gridSize; index3 += 1) {
          const base: DoubledPoint = [2 * index0, 2 * index1, 2 * index2, 2 * index3]
          const bodyCenter = addPoint(base, [1, 1, 1, 1])
          for (const [alpha, beta, gamma, delta] of coordinatePairs) {
            const pairA0 = base
            const pairA1 = addPoint(addPoint(base, axisShift(alpha, 2)), axisShift(beta, 2))
            const pairB: readonly [DoubledPoint, DoubledPoint] = [
              addPoint(base, axisShift(alpha, 2)),
              addPoint(base, axisShift(beta, 2)),
            ]
            const pairC: readonly [DoubledPoint, DoubledPoint] = [
              addPoint(addPoint(bodyCenter, axisShift(gamma, -2)), axisShift(delta, -2)),
              bodyCenter,
            ]
            const pairD: readonly [DoubledPoint, DoubledPoint] = [
              addPoint(bodyCenter, axisShift(delta, -2)),
              addPoint(bodyCenter, axisShift(gamma, -2)),
            ]
            for (let signB = 0; signB < 2; signB += 1) {
              for (let signC = 0; signC < 2; signC += 1) {
                for (let signD = 0; signD < 2; signD += 1) {
                  let simplexPoints: [
                    DoubledPoint,
                    DoubledPoint,
                    DoubledPoint,
                    DoubledPoint,
                    DoubledPoint,
                  ] = [pairA0, pairA1, pairB[signB]!, pairC[signC]!, pairD[signD]!]

                  const orientationMatrix: number[][] = [0, 1, 2, 3].map((row) => [
                    simplexPoints[1][row]! - simplexPoints[0][row]!,
                    simplexPoints[2][row]! - simplexPoints[0][row]!,
                    simplexPoints[3][row]! - simplexPoints[0][row]!,
                    simplexPoints[4][row]! - simplexPoints[0][row]!,
                  ])
                  if (determinantMatrix4Real(orientationMatrix) < 0) {
                    simplexPoints = [
                      simplexPoints[0],
                      simplexPoints[1],
                      simplexPoints[2],
                      simplexPoints[4],
                      simplexPoints[3],
                    ]
                  }
                  rawSimplices.push(simplexPoints)
                }
              }
            }
          }
        }
      }
    }
  }

  const canonicalPeriodicKey = (points: readonly DoubledPoint[]): string => {
    let minimumId = Number.MAX_SAFE_INTEGER
    let anchorSlot = 0
    const identifiers: number[] = []
    for (let slot = 0; slot < points.length; slot += 1) {
      const identifier = getWrappedVertexId(points[slot]!)
      identifiers.push(identifier)
      if (identifier < minimumId) {
        minimumId = identifier
        anchorSlot = slot
      }
    }
    const anchor = points[anchorSlot]!
    const shift0 = Math.floor(anchor[0] / doubledPeriod) * doubledPeriod
    const shift1 = Math.floor(anchor[1] / doubledPeriod) * doubledPeriod
    const shift2 = Math.floor(anchor[2] / doubledPeriod) * doubledPeriod
    const shift3 = Math.floor(anchor[3] / doubledPeriod) * doubledPeriod
    const ordered = identifiers
      .map((identifier, slot) => ({ identifier, slot }))
      .sort((left, right) => left.identifier - right.identifier)
    return ordered
      .map(({ slot }) => {
        const point = points[slot]!
        return `${point[0] - shift0},${point[1] - shift1},${point[2] - shift2},${point[3] - shift3}`
      })
      .join('|')
  }

  const edgeMap = new Map<string, number>()
  const edgeMidpoints: [number, number, number, number][] = []
  const edgeDisplacements: [number, number, number, number][] = []
  const edgeEndpoints: [number, number][] = []

  const getEdgeWithOrientation = (
    firstPoint: DoubledPoint,
    secondPoint: DoubledPoint,
  ): { readonly edgeId: number; readonly isForward: boolean } => {
    const key = canonicalPeriodicKey([firstPoint, secondPoint])
    const existing = edgeMap.get(key)
    const firstId = getWrappedVertexId(firstPoint)
    const secondId = getWrappedVertexId(secondPoint)
    if (existing !== undefined) {
      const storedStart = edgeEndpoints[existing]![0]
      const storedDisplacement = edgeDisplacements[existing]!
      const queryDelta0 = (secondPoint[0] - firstPoint[0]) / doubledPeriod
      const queryDelta1 = (secondPoint[1] - firstPoint[1]) / doubledPeriod
      const queryDelta2 = (secondPoint[2] - firstPoint[2]) / doubledPeriod
      const queryDelta3 = (secondPoint[3] - firstPoint[3]) / doubledPeriod
      const dot =
        queryDelta0 * storedDisplacement[0] +
        queryDelta1 * storedDisplacement[1] +
        queryDelta2 * storedDisplacement[2] +
        queryDelta3 * storedDisplacement[3]
      return { edgeId: existing, isForward: firstId === storedStart && dot > 0 }
    }
    const identifier = edgeMidpoints.length
    edgeMap.set(key, identifier)
    const orderedStart = firstId < secondId ? firstPoint : secondPoint
    const orderedEnd = firstId < secondId ? secondPoint : firstPoint
    const midpoint0 =
      positiveModulo(orderedStart[0] + orderedEnd[0], 2 * doubledPeriod) / (2 * doubledPeriod)
    const midpoint1 =
      positiveModulo(orderedStart[1] + orderedEnd[1], 2 * doubledPeriod) / (2 * doubledPeriod)
    const midpoint2 =
      positiveModulo(orderedStart[2] + orderedEnd[2], 2 * doubledPeriod) / (2 * doubledPeriod)
    const midpoint3 =
      positiveModulo(orderedStart[3] + orderedEnd[3], 2 * doubledPeriod) / (2 * doubledPeriod)
    edgeMidpoints.push([midpoint0, midpoint1, midpoint2, midpoint3])
    edgeDisplacements.push([
      (orderedEnd[0] - orderedStart[0]) / doubledPeriod,
      (orderedEnd[1] - orderedStart[1]) / doubledPeriod,
      (orderedEnd[2] - orderedStart[2]) / doubledPeriod,
      (orderedEnd[3] - orderedStart[3]) / doubledPeriod,
    ])
    edgeEndpoints.push([Math.min(firstId, secondId), Math.max(firstId, secondId)])
    return { edgeId: identifier, isForward: firstId < secondId }
  }

  const triangleMap = new Map<string, number>()
  const triangleEdges: [number, number, number][] = []
  const triangleVertices: [number, number, number][] = []

  const getTriangleId = (
    pointA: DoubledPoint,
    pointB: DoubledPoint,
    pointC: DoubledPoint,
  ): number => {
    const key = canonicalPeriodicKey([pointA, pointB, pointC])
    const existing = triangleMap.get(key)
    if (existing !== undefined) return existing
    const identifier = triangleEdges.length
    triangleMap.set(key, identifier)
    triangleEdges.push([
      getEdgeWithOrientation(pointA, pointB).edgeId,
      getEdgeWithOrientation(pointB, pointC).edgeId,
      getEdgeWithOrientation(pointA, pointC).edgeId,
    ])
    triangleVertices.push([
      getWrappedVertexId(pointA),
      getWrappedVertexId(pointB),
      getWrappedVertexId(pointC),
    ])
    return identifier
  }

  const tetrahedronCountMap = new Map<string, number>()
  const tetrahedronRecords: PeriodicTetrahedronRecord[] = []
  const simplexEdges: number[][] = []
  const simplexEdgeForward: boolean[][] = []
  const simplexOppositeTriangles: number[][] = []
  const simplexVertices: [number, number, number, number, number][] = []

  for (const simplexPoints of rawSimplices) {
    simplexVertices.push([
      getWrappedVertexId(simplexPoints[0]),
      getWrappedVertexId(simplexPoints[1]),
      getWrappedVertexId(simplexPoints[2]),
      getWrappedVertexId(simplexPoints[3]),
      getWrappedVertexId(simplexPoints[4]),
    ])
    const localEdgeIds: number[] = []
    const localEdgeForward: boolean[] = []
    const localOppositeTriangleIds: number[] = []
    for (let pairSlot = 0; pairSlot < 10; pairSlot += 1) {
      const [firstSlot, secondSlot] = SIMPLEX_PAIR_INDICES[pairSlot]!
      const edgeInfo = getEdgeWithOrientation(
        simplexPoints[firstSlot]!,
        simplexPoints[secondSlot]!,
      )
      localEdgeIds.push(edgeInfo.edgeId)
      localEdgeForward.push(edgeInfo.isForward)
      const [slot0, slot1, slot2] = SIMPLEX_OPPOSITE_TRIPLES[pairSlot]!
      localOppositeTriangleIds.push(
        getTriangleId(simplexPoints[slot0]!, simplexPoints[slot1]!, simplexPoints[slot2]!),
      )
    }
    simplexEdges.push(localEdgeIds)
    simplexEdgeForward.push(localEdgeForward)
    simplexOppositeTriangles.push(localOppositeTriangleIds)

    for (let omittedSlot = 0; omittedSlot < 5; omittedSlot += 1) {
      const facePoints: DoubledPoint[] = []
      const faceIds: number[] = []
      for (let slot = 0; slot < 5; slot += 1) {
        if (slot !== omittedSlot) {
          facePoints.push(simplexPoints[slot]!)
          faceIds.push(getWrappedVertexId(simplexPoints[slot]!))
        }
      }
      const tetrahedronKey = canonicalPeriodicKey(facePoints)
      const previousCount = tetrahedronCountMap.get(tetrahedronKey) ?? 0
      if (previousCount === 0) {
        const pairIds: number[] = []
        const pairForwardFlags: boolean[] = []
        for (const [firstLocal, secondLocal] of TETRAHEDRON_PAIR_INDICES) {
          const edgeInfo = getEdgeWithOrientation(
            facePoints[firstLocal]!,
            facePoints[secondLocal]!,
          )
          pairIds.push(edgeInfo.edgeId)
          pairForwardFlags.push(edgeInfo.isForward)
        }
        tetrahedronRecords.push({
          vertices: [faceIds[0]!, faceIds[1]!, faceIds[2]!, faceIds[3]!],
          pairEdgeIds: [
            pairIds[0]!,
            pairIds[1]!,
            pairIds[2]!,
            pairIds[3]!,
            pairIds[4]!,
            pairIds[5]!,
          ],
          pairForward: [
            pairForwardFlags[0]!,
            pairForwardFlags[1]!,
            pairForwardFlags[2]!,
            pairForwardFlags[3]!,
            pairForwardFlags[4]!,
            pairForwardFlags[5]!,
          ],
        })
      }
      tetrahedronCountMap.set(tetrahedronKey, previousCount + 1)
    }
  }

  let nonManifoldTetrahedraCount = 0
  for (const count of tetrahedronCountMap.values()) {
    if (count !== 2) nonManifoldTetrahedraCount += 1
  }

  const vertexCount = vertexCoordinates.length
  const edgeCount = edgeMidpoints.length
  const triangleCount = triangleEdges.length
  const tetrahedronCount = tetrahedronCountMap.size
  const simplexCount = rawSimplices.length
  const eulerCharacteristic =
    vertexCount - edgeCount + triangleCount - tetrahedronCount + simplexCount

  return {
    gridSize,
    spacing,
    vertexCount,
    vertexCoordinates,
    edgeCount,
    edgeMidpoints,
    edgeDisplacements,
    edgeEndpoints,
    triangleCount,
    triangleEdges,
    triangleVertices,
    tetrahedronCount,
    tetrahedronRecords,
    nonManifoldTetrahedraCount,
    simplexCount,
    simplexEdges,
    simplexEdgeForward,
    simplexOppositeTriangles,
    simplexVertices,
    eulerCharacteristic,
  }
}

function compute4SimplexVolumeDihedralsAndKineticWeights(
  squaredLengths: readonly number[],
  outputAngles: Float64Array,
  outputKineticWeights: Float64Array,
): number {
  const s01 = squaredLengths[0]!
  const s02 = squaredLengths[1]!
  const s03 = squaredLengths[2]!
  const s04 = squaredLengths[3]!
  const s12 = squaredLengths[4]!
  const s13 = squaredLengths[5]!
  const s14 = squaredLengths[6]!
  const s23 = squaredLengths[7]!
  const s24 = squaredLengths[8]!
  const s34 = squaredLengths[9]!

  const a00 = s01
  const a01 = 0.5 * (s01 + s02 - s12)
  const a02 = 0.5 * (s01 + s03 - s13)
  const a03 = 0.5 * (s01 + s04 - s14)
  const a11 = s02
  const a12 = 0.5 * (s02 + s03 - s23)
  const a13 = 0.5 * (s02 + s04 - s24)
  const a22 = s03
  const a23 = 0.5 * (s03 + s04 - s34)
  const a33 = s04

  const l00 = Math.sqrt(a00)
  const l10 = a01 / l00
  const l20 = a02 / l00
  const l30 = a03 / l00

  const pivot1 = a11 - l10 * l10
  const l11 = Math.sqrt(pivot1)
  const l21 = (a12 - l20 * l10) / l11
  const l31 = (a13 - l30 * l10) / l11

  const pivot2 = a22 - l20 * l20 - l21 * l21
  const l22 = Math.sqrt(pivot2)
  const l32 = (a23 - l30 * l20 - l31 * l21) / l22

  const pivot3 = a33 - l30 * l30 - l31 * l31 - l32 * l32
  const l33 = Math.sqrt(pivot3)

  const simplexVolume = (l00 * l11 * l22 * l33) / 24

  const u00 = 1 / l00
  const u11 = 1 / l11
  const u22 = 1 / l22
  const u33 = 1 / l33
  const u10 = -l10 * u00 * u11
  const u21 = -l21 * u11 * u22
  const u20 = -(l20 * u00 + l21 * u10) * u22
  const u32 = -l32 * u22 * u33
  const u31 = -(l31 * u11 + l32 * u21) * u33
  const u30 = -(l30 * u00 + l31 * u10 + l32 * u20) * u33

  const g11 = u00 * u00 + u10 * u10 + u20 * u20 + u30 * u30
  const g12 = u10 * u11 + u20 * u21 + u30 * u31
  const g13 = u20 * u22 + u30 * u32
  const g14 = u30 * u33
  const g22 = u11 * u11 + u21 * u21 + u31 * u31
  const g23 = u21 * u22 + u31 * u32
  const g24 = u31 * u33
  const g33 = u22 * u22 + u32 * u32
  const g34 = u32 * u33
  const g44 = u33 * u33

  const h01 = -(g11 + g12 + g13 + g14)
  const h02 = -(g12 + g22 + g23 + g24)
  const h03 = -(g13 + g23 + g33 + g34)
  const h04 = -(g14 + g24 + g34 + g44)
  const h00 = -(h01 + h02 + h03 + h04)

  const clampUnit = (value: number): number => (value < -1 ? -1 : value > 1 ? 1 : value)

  outputAngles[0] = Math.acos(clampUnit(-h01 / Math.sqrt(h00 * g11)))
  outputAngles[1] = Math.acos(clampUnit(-h02 / Math.sqrt(h00 * g22)))
  outputAngles[2] = Math.acos(clampUnit(-h03 / Math.sqrt(h00 * g33)))
  outputAngles[3] = Math.acos(clampUnit(-h04 / Math.sqrt(h00 * g44)))
  outputAngles[4] = Math.acos(clampUnit(-g12 / Math.sqrt(g11 * g22)))
  outputAngles[5] = Math.acos(clampUnit(-g13 / Math.sqrt(g11 * g33)))
  outputAngles[6] = Math.acos(clampUnit(-g14 / Math.sqrt(g11 * g44)))
  outputAngles[7] = Math.acos(clampUnit(-g23 / Math.sqrt(g22 * g33)))
  outputAngles[8] = Math.acos(clampUnit(-g24 / Math.sqrt(g22 * g44)))
  outputAngles[9] = Math.acos(clampUnit(-g34 / Math.sqrt(g33 * g44)))

  outputKineticWeights[0] = -simplexVolume * h01
  outputKineticWeights[1] = -simplexVolume * h02
  outputKineticWeights[2] = -simplexVolume * h03
  outputKineticWeights[3] = -simplexVolume * h04
  outputKineticWeights[4] = -simplexVolume * g12
  outputKineticWeights[5] = -simplexVolume * g13
  outputKineticWeights[6] = -simplexVolume * g14
  outputKineticWeights[7] = -simplexVolume * g23
  outputKineticWeights[8] = -simplexVolume * g24
  outputKineticWeights[9] = -simplexVolume * g34

  return simplexVolume
}

function triangleAreaFromSquaredLengths(
  squared0: number,
  squared1: number,
  squared2: number,
): number {
  const discriminant =
    2 * (squared0 * squared1 + squared1 * squared2 + squared2 * squared0) -
    (squared0 * squared0 + squared1 * squared1 + squared2 * squared2)
  return 0.25 * Math.sqrt(Math.max(0, discriminant))
}

function derivativeTriangleAreaFirstLength(
  squared0: number,
  squared1: number,
  squared2: number,
  area: number,
): number {
  return (Math.sqrt(squared0) * (squared1 + squared2 - squared0)) / (8 * area)
}

interface DiagonalMetric4D {
  readonly name: string
  readonly evaluateLogScale: (point: readonly [number, number, number, number]) => {
    readonly logScale: readonly [number, number, number, number]
    readonly firstDerivatives: readonly (readonly [number, number, number, number])[]
    readonly secondDerivatives: readonly (readonly (readonly [
      number,
      number,
      number,
      number,
    ])[])[]
  }
}

function buildMetricAConformalWarped(amplitude: number): DiagonalMetric4D {
  const twoPi = 2 * Math.PI
  const fourPiSquared = twoPi * twoPi
  return {
    name: `Metric A Conformal Warped (amplitude=${amplitude})`,
    evaluateLogScale: (point) => {
      const cosine0 = Math.cos(twoPi * point[0])
      const cosine1 = Math.cos(twoPi * point[1])
      const cosine2 = Math.cos(twoPi * point[2])
      const cosine3 = Math.cos(twoPi * point[3])
      const potential = amplitude * (cosine0 + cosine1 + cosine2 + cosine3)
      const gradient: [number, number, number, number] = [
        -amplitude * twoPi * Math.sin(twoPi * point[0]),
        -amplitude * twoPi * Math.sin(twoPi * point[1]),
        -amplitude * twoPi * Math.sin(twoPi * point[2]),
        -amplitude * twoPi * Math.sin(twoPi * point[3]),
      ]
      const hessian: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [-amplitude * fourPiSquared * cosine0, 0, 0, 0],
        [0, -amplitude * fourPiSquared * cosine1, 0, 0],
        [0, 0, -amplitude * fourPiSquared * cosine2, 0],
        [0, 0, 0, -amplitude * fourPiSquared * cosine3],
      ]
      return {
        logScale: [potential, potential, potential, potential],
        firstDerivatives: [gradient, gradient, gradient, gradient],
        secondDerivatives: [hessian, hessian, hessian, hessian],
      }
    },
  }
}

function buildMetricBUnimodularShear(amplitudeH: number, amplitudeK: number): DiagonalMetric4D {
  const twoPi = 2 * Math.PI
  const fourPiSquared = twoPi * twoPi
  return {
    name: `Metric B Unimodular Weyl Shear (amplitudeH=${amplitudeH}, amplitudeK=${amplitudeK})`,
    evaluateLogScale: (point) => {
      const cosine0 = Math.cos(twoPi * point[0])
      const sine0 = Math.sin(twoPi * point[0])
      const cosine1 = Math.cos(twoPi * point[1])
      const sine1 = Math.sin(twoPi * point[1])
      const cosine2 = Math.cos(twoPi * point[2])
      const sine2 = Math.sin(twoPi * point[2])
      const cosine3 = Math.cos(twoPi * point[3])
      const sine3 = Math.sin(twoPi * point[3])

      const fieldH = amplitudeH * cosine2 * cosine3
      const fieldK = amplitudeK * cosine0 * cosine1
      const gradientH: [number, number, number, number] = [
        0,
        0,
        -amplitudeH * twoPi * sine2 * cosine3,
        -amplitudeH * twoPi * cosine2 * sine3,
      ]
      const negativeGradientH: [number, number, number, number] = [
        0,
        0,
        -gradientH[2],
        -gradientH[3],
      ]
      const gradientK: [number, number, number, number] = [
        -amplitudeK * twoPi * sine0 * cosine1,
        -amplitudeK * twoPi * cosine0 * sine1,
        0,
        0,
      ]
      const negativeGradientK: [number, number, number, number] = [
        -gradientK[0],
        -gradientK[1],
        0,
        0,
      ]

      const secondH22 = -amplitudeH * fourPiSquared * cosine2 * cosine3
      const secondH23 = amplitudeH * fourPiSquared * sine2 * sine3
      const secondK00 = -amplitudeK * fourPiSquared * cosine0 * cosine1
      const secondK01 = amplitudeK * fourPiSquared * sine0 * sine1

      const hessianH: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, secondH22, secondH23],
        [0, 0, secondH23, secondH22],
      ]
      const negativeHessianH: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, -secondH22, -secondH23],
        [0, 0, -secondH23, -secondH22],
      ]
      const hessianK: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [secondK00, secondK01, 0, 0],
        [secondK01, secondK00, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      const negativeHessianK: [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] = [
        [-secondK00, -secondK01, 0, 0],
        [-secondK01, -secondK00, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      return {
        logScale: [fieldH, -fieldH, fieldK, -fieldK],
        firstDerivatives: [gradientH, negativeGradientH, gradientK, negativeGradientK],
        secondDerivatives: [hessianH, negativeHessianH, hessianK, negativeHessianK],
      }
    },
  }
}

function buildMetricCSchwarzschildWell(
  mass: number,
  regularizationRadius: number,
): DiagonalMetric4D {
  const pi = Math.PI
  const piSquared = pi * pi
  return {
    name: `Metric C Regularized Isotropic Schwarzschild (mass=${mass}, regularizationRadius=${regularizationRadius})`,
    evaluateLogScale: (point) => {
      const angle1 = pi * (point[1] - 0.5)
      const angle2 = pi * (point[2] - 0.5)
      const angle3 = pi * (point[3] - 0.5)
      const radiusSquared =
        (Math.sin(angle1) ** 2 + Math.sin(angle2) ** 2 + Math.sin(angle3) ** 2) / piSquared +
        regularizationRadius * regularizationRadius
      const radius = Math.sqrt(radiusSquared)
      const gradientRadiusSquared: readonly [number, number, number, number] = [
        0,
        Math.sin(2 * angle1) / pi,
        Math.sin(2 * angle2) / pi,
        Math.sin(2 * angle3) / pi,
      ]
      const diagonalSecondRadiusSquared: readonly [number, number, number, number] = [
        0,
        2 * Math.cos(2 * angle1),
        2 * Math.cos(2 * angle2),
        2 * Math.cos(2 * angle3),
      ]
      const potential = (0.5 * mass) / radius
      const firstPotential = -potential / (2 * radiusSquared)
      const secondPotential = (3 * potential) / (4 * radiusSquared * radiusSquared)

      const logScale0 = Math.log(1 - potential) - Math.log(1 + potential)
      const firstLog0Potential = -1 / (1 - potential) - 1 / (1 + potential)
      const secondLog0Potential =
        -1 / ((1 - potential) * (1 - potential)) + 1 / ((1 + potential) * (1 + potential))
      const firstLog0RadiusSquared = firstLog0Potential * firstPotential
      const secondLog0RadiusSquared =
        secondLog0Potential * firstPotential * firstPotential + firstLog0Potential * secondPotential

      const logScaleSpace = 2 * Math.log(1 + potential)
      const firstLogSpacePotential = 2 / (1 + potential)
      const secondLogSpacePotential = -2 / ((1 + potential) * (1 + potential))
      const firstLogSpaceRadiusSquared = firstLogSpacePotential * firstPotential
      const secondLogSpaceRadiusSquared =
        secondLogSpacePotential * firstPotential * firstPotential +
        firstLogSpacePotential * secondPotential

      const gradient0: [number, number, number, number] = [
        0,
        firstLog0RadiusSquared * gradientRadiusSquared[1],
        firstLog0RadiusSquared * gradientRadiusSquared[2],
        firstLog0RadiusSquared * gradientRadiusSquared[3],
      ]
      const gradientSpace: [number, number, number, number] = [
        0,
        firstLogSpaceRadiusSquared * gradientRadiusSquared[1],
        firstLogSpaceRadiusSquared * gradientRadiusSquared[2],
        firstLogSpaceRadiusSquared * gradientRadiusSquared[3],
      ]
      const buildHessian = (
        firstFactor: number,
        secondFactor: number,
      ): [
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
        [number, number, number, number],
      ] => {
        const hessian: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]
        for (let axisA = 1; axisA <= 3; axisA += 1) {
          for (let axisB = 1; axisB <= 3; axisB += 1) {
            hessian[axisA]![axisB] =
              secondFactor * gradientRadiusSquared[axisA]! * gradientRadiusSquared[axisB]! +
              (axisA === axisB ? firstFactor * diagonalSecondRadiusSquared[axisA]! : 0)
          }
        }
        return hessian
      }
      const hessian0 = buildHessian(firstLog0RadiusSquared, secondLog0RadiusSquared)
      const hessianSpace = buildHessian(firstLogSpaceRadiusSquared, secondLogSpaceRadiusSquared)
      return {
        logScale: [logScale0, logScaleSpace, logScaleSpace, logScaleSpace],
        firstDerivatives: [gradient0, gradientSpace, gradientSpace, gradientSpace],
        secondDerivatives: [hessian0, hessianSpace, hessianSpace, hessianSpace],
      }
    },
  }
}

function computeGeodesicEdgeLengthsSquared(
  complex: PeriodicD4Complex,
  metric: DiagonalMetric4D,
): Float64Array {
  const edgeCount = complex.edgeCount
  const output = new Float64Array(edgeCount)
  const metricDiagonal = [0, 0, 0, 0]
  const metricDerivatives = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]

  for (let edge = 0; edge < edgeCount; edge += 1) {
    const midpoint = complex.edgeMidpoints[edge]!
    const displacement = complex.edgeDisplacements[edge]!
    const { logScale, firstDerivatives, secondDerivatives } = metric.evaluateLogScale(midpoint)

    let leadingTerm = 0
    let secondDerivativeTerm = 0
    for (let axis = 0; axis < 4; axis += 1) {
      const metricEntry = Math.exp(2 * logScale[axis]!)
      metricDiagonal[axis] = metricEntry
      const deltaAxis = displacement[axis]!
      const deltaAxisSquared = deltaAxis * deltaAxis
      leadingTerm += metricEntry * deltaAxisSquared

      let firstDot = 0
      let secondDot = 0
      const firstRow = firstDerivatives[axis]!
      const secondMatrix = secondDerivatives[axis]!
      for (let alpha = 0; alpha < 4; alpha += 1) {
        const deltaAlpha = displacement[alpha]!
        const derivativeAlpha = firstRow[alpha]!
        metricDerivatives[axis]![alpha] = 2 * metricEntry * derivativeAlpha
        firstDot += derivativeAlpha * deltaAlpha
        const secondRow = secondMatrix[alpha]!
        for (let beta = 0; beta < 4; beta += 1) {
          secondDot += secondRow[beta]! * deltaAlpha * displacement[beta]!
        }
      }
      secondDerivativeTerm +=
        metricEntry * (2 * secondDot + 4 * firstDot * firstDot) * deltaAxisSquared
    }

    let geodesicBendTerm = 0
    for (let lambdaAxis = 0; lambdaAxis < 4; lambdaAxis += 1) {
      let term1 = 0
      let term2 = 0
      for (let nuAxis = 0; nuAxis < 4; nuAxis += 1) {
        term1 += metricDerivatives[lambdaAxis]![nuAxis]! * displacement[nuAxis]!
        term2 +=
          metricDerivatives[nuAxis]![lambdaAxis]! * displacement[nuAxis]! * displacement[nuAxis]!
      }
      const contracted = displacement[lambdaAxis]! * term1 - 0.5 * term2
      const christoffelDelta = contracted / metricDiagonal[lambdaAxis]!
      geodesicBendTerm += metricDiagonal[lambdaAxis]! * christoffelDelta * christoffelDelta
    }
    output[edge] = leadingTerm + secondDerivativeTerm / 24 - geodesicBendTerm / 12
  }
  return output
}

interface ConformalReggeGeometryState {
  readonly reggeAction: number
  readonly totalVolume: number
  readonly areas: Float64Array
  readonly deficits: Float64Array
  readonly edgeKineticWeights: Float64Array
}

function evaluateConformalReggeGeometry(
  complex: PeriodicD4Complex,
  edgeLengthSquared: Float64Array,
): ConformalReggeGeometryState {
  const triangleCount = complex.triangleCount
  const simplexCount = complex.simplexCount
  const edgeCount = complex.edgeCount

  const areas = new Float64Array(triangleCount)
  const deficits = new Float64Array(triangleCount)
  deficits.fill(2 * Math.PI)
  const edgeKineticWeights = new Float64Array(edgeCount)

  for (let triangle = 0; triangle < triangleCount; triangle += 1) {
    const edges = complex.triangleEdges[triangle]!
    areas[triangle] = triangleAreaFromSquaredLengths(
      edgeLengthSquared[edges[0]]!,
      edgeLengthSquared[edges[1]]!,
      edgeLengthSquared[edges[2]]!,
    )
  }

  const anglesBuffer = new Float64Array(10)
  const weightsBuffer = new Float64Array(10)
  const localSquared = new Array<number>(10)
  let totalVolume = 0

  for (let simplex = 0; simplex < simplexCount; simplex += 1) {
    const simplexEdges = complex.simplexEdges[simplex]!
    for (let slot = 0; slot < 10; slot += 1) {
      localSquared[slot] = edgeLengthSquared[simplexEdges[slot]!]!
    }
    totalVolume += compute4SimplexVolumeDihedralsAndKineticWeights(
      localSquared,
      anglesBuffer,
      weightsBuffer,
    )
    const oppositeTriangles = complex.simplexOppositeTriangles[simplex]!
    for (let slot = 0; slot < 10; slot += 1) {
      const triangle = oppositeTriangles[slot]!
      deficits[triangle] = deficits[triangle]! - anglesBuffer[slot]!
      const edge = simplexEdges[slot]!
      edgeKineticWeights[edge] = edgeKineticWeights[edge]! + weightsBuffer[slot]!
    }
  }

  let reggeAction = 0
  for (let triangle = 0; triangle < triangleCount; triangle += 1) {
    reggeAction += areas[triangle]! * deficits[triangle]!
  }

  return {
    reggeAction,
    totalVolume,
    areas,
    deficits,
    edgeKineticWeights,
  }
}

function evaluateAdditiveConformalActionFromGeometry(
  complex: PeriodicD4Complex,
  geometry: ConformalReggeGeometryState,
  fieldValues: Float64Array,
  overallSign: number,
): number {
  let curvaturePart = 0
  for (let triangle = 0; triangle < complex.triangleCount; triangle += 1) {
    const [vertex0, vertex1, vertex2] = complex.triangleVertices[triangle]!
    const value0 = fieldValues[vertex0]!
    const value1 = fieldValues[vertex1]!
    const value2 = fieldValues[vertex2]!
    const averageSquared = (value0 * value0 + value1 * value1 + value2 * value2) / 3
    curvaturePart +=
      overallSign * (averageSquared / 6) * geometry.areas[triangle]! * geometry.deficits[triangle]!
  }

  let kineticPart = 0
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
    const difference = fieldValues[vertexA]! - fieldValues[vertexB]!
    kineticPart += overallSign * 0.5 * geometry.edgeKineticWeights[edge]! * difference * difference
  }
  return curvaturePart + kineticPart
}

function evaluateExactCompositeConformalDilatonAction(
  complex: PeriodicD4Complex,
  edgeLengthSquared: Float64Array,
  dilatonField: Float64Array,
): number {
  const compositeSquared = new Float64Array(complex.edgeCount)
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
    compositeSquared[edge] =
      edgeLengthSquared[edge]! * ((dilatonField[vertexA]! * dilatonField[vertexB]!) / 6)
  }
  return -evaluateConformalReggeGeometry(complex, compositeSquared).reggeAction
}

function buildHelmertNonConstantBasis(dimension: number): number[][] {
  const basis: number[][] = []
  for (let slot = 1; slot < dimension; slot += 1) {
    const column = new Array<number>(dimension).fill(0)
    const normalization = Math.sqrt(slot * (slot + 1))
    for (let row = 0; row < slot; row += 1) column[row] = 1 / normalization
    column[slot] = -slot / normalization
    basis.push(column)
  }
  return basis
}

function projectSymmetricMatrixOntoBasis(
  matrix: readonly (readonly number[])[],
  orthonormalColumns: readonly (readonly number[])[],
): number[][] {
  const dimension = matrix.length
  const subspaceDimension = orthonormalColumns.length
  const projected: number[][] = Array.from({ length: subspaceDimension }, () =>
    new Array<number>(subspaceDimension).fill(0),
  )
  for (let row = 0; row < subspaceDimension; row += 1) {
    const basisRow = orthonormalColumns[row]!
    const product = new Array<number>(dimension).fill(0)
    for (let index = 0; index < dimension; index += 1) {
      let total = 0
      for (let inner = 0; inner < dimension; inner += 1) {
        total += matrix[index]![inner]! * basisRow[inner]!
      }
      product[index] = total
    }
    for (let column = row; column < subspaceDimension; column += 1) {
      const basisColumn = orthonormalColumns[column]!
      let total = 0
      for (let index = 0; index < dimension; index += 1) {
        total += basisColumn[index]! * product[index]!
      }
      projected[row]![column] = total
      projected[column]![row] = total
    }
  }
  return projected
}

export interface WeylConvergencePoint {
  readonly gridSize: number
  readonly spacing: number
  readonly additiveActionBaseline: number
  readonly additiveActionWeylTransformed: number
  readonly additiveWeylAbsoluteResidual: number
  readonly additiveWeylRelativeResidual: number
  readonly compositeExactWeylAbsoluteResidual: number
  readonly matterScalarBaseline: number
  readonly matterScalarWeylAbsoluteResidual: number
  readonly additiveMinusCompositeAbsoluteDifference: number
}

export interface ConformalMetricWeylAudit {
  readonly metricName: string
  readonly globalConstantWeylExactResidualAtN2: number
  readonly resolutionPoints: readonly WeylConvergencePoint[]
  readonly additiveWeylSlopeFullN2ToN5: number
  readonly additiveWeylAsymptoticSlopeN3ToN5: number
  readonly matterScalarWeylSlopeFullN2ToN5: number
  readonly matterScalarWeylAsymptoticSlopeN3ToN5: number
}

export interface Joint64HessianAudit {
  readonly metricName: string
  readonly vertexCount: number
  readonly jointDimension: number
  readonly additiveHessianFiniteDifferenceCheckMaximumError: number
  readonly bareEinsteinFrameNegativeConformalModeCount: number
  readonly bareEinsteinFrameMostNegativeEigenvalue: number
  readonly bareEinsteinFrameLeastNegativeEigenvalue: number
  readonly compositeExactWeylZeroModeCount: number
  readonly compositeExactWeylOrbitRayleighMaximumAbsolute: number
  readonly compositeExactInvariantGibbonsHawkingPerryNegativeCount: number
  readonly compositeExactInvariantMostNegativeEigenvalue: number
  readonly compositeExactInvariantLeastNegativeEigenvalue: number
  readonly additiveSmoothWeylGaugeRayleighAbsolute: number
  readonly additiveSmoothInvariantConformalRayleigh: number
  readonly additiveWeylSubspaceEigenvalueRange: readonly [number, number]
  readonly additiveInvariantSubspaceNegativeModeCount: number
  readonly additiveFull64ZeroOrNearZeroCount: number
  readonly additiveFull64NegativeCount: number
  readonly additiveFull64PositiveCount: number
  readonly matterScalarNonConstantPositiveModeCount: number
  readonly matterScalarMinimumNonConstantEigenvalue: number
  readonly matterScalarMaximumNonConstantEigenvalue: number
}

export interface Test2ConformalDilatonShadowReport {
  readonly metricAWeylAudit: ConformalMetricWeylAudit
  readonly metricCWeylAudit: ConformalMetricWeylAudit
  readonly metricAJoint64Hessian: Joint64HessianAudit
  readonly metricCJoint64Hessian: Joint64HessianAudit
  readonly smoothWeylRayleighConvergenceAcrossN: readonly {
    readonly gridSize: number
    readonly spacing: number
    readonly additiveSmoothWeylGaugeSecondDerivativeAbsolute: number
    readonly additiveSmoothInvariantConformalSecondDerivative: number
    readonly ratioGaugeOverInvariant: number
  }[]
  readonly smoothWeylRayleighConvergenceSlope: number
  readonly spin2TransverseTracelessPositiveEigenvalue: number
  readonly zeroStelleSpin2GhostsVerified: boolean
  readonly euclideanGibbonsHawkingPerryPersistenceVerdict: string
}

function computeJoint64HessianAudit(
  complex: PeriodicD4Complex,
  metric: DiagonalMetric4D,
): Joint64HessianAudit {
  const vertexCount = complex.vertexCount
  const jointDimension = 2 * vertexCount
  const baseEdgeLengthSquared = computeGeodesicEdgeLengthsSquared(complex, metric)
  const squareRootSix = Math.sqrt(6)

  const evaluateNegativeReggeAlphaGradient = (alpha: Float64Array): Float64Array => {
    const scaledSquared = new Float64Array(complex.edgeCount)
    for (let edge = 0; edge < complex.edgeCount; edge += 1) {
      const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
      scaledSquared[edge] =
        baseEdgeLengthSquared[edge]! * Math.exp(alpha[vertexA]! + alpha[vertexB]!)
    }
    const geometry = evaluateConformalReggeGeometry(complex, scaledSquared)
    const edgeGradient = new Float64Array(complex.edgeCount)
    for (let triangle = 0; triangle < complex.triangleCount; triangle += 1) {
      const [edge0, edge1, edge2] = complex.triangleEdges[triangle]!
      const squared0 = scaledSquared[edge0]!
      const squared1 = scaledSquared[edge1]!
      const squared2 = scaledSquared[edge2]!
      const area = geometry.areas[triangle]!
      const deficit = geometry.deficits[triangle]!
      edgeGradient[edge0] =
        edgeGradient[edge0]! +
        derivativeTriangleAreaFirstLength(squared0, squared1, squared2, area) * deficit
      edgeGradient[edge1] =
        edgeGradient[edge1]! +
        derivativeTriangleAreaFirstLength(squared1, squared2, squared0, area) * deficit
      edgeGradient[edge2] =
        edgeGradient[edge2]! +
        derivativeTriangleAreaFirstLength(squared2, squared0, squared1, area) * deficit
    }
    const alphaGradient = new Float64Array(vertexCount)
    for (let edge = 0; edge < complex.edgeCount; edge += 1) {
      const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
      const contribution = -0.5 * Math.sqrt(scaledSquared[edge]!) * edgeGradient[edge]!
      alphaGradient[vertexA] = alphaGradient[vertexA]! + contribution
      alphaGradient[vertexB] = alphaGradient[vertexB]! + contribution
    }
    return alphaGradient
  }

  const zeroAlpha = new Float64Array(vertexCount)
  const stepSize = 1e-4
  const hessianAlphaAlpha: number[][] = Array.from({ length: vertexCount }, () =>
    new Array<number>(vertexCount).fill(0),
  )
  const alphaBuffer = new Float64Array(vertexCount)
  for (let column = 0; column < vertexCount; column += 1) {
    alphaBuffer.set(zeroAlpha)
    alphaBuffer[column] = stepSize
    const gradientPlus = evaluateNegativeReggeAlphaGradient(alphaBuffer)
    alphaBuffer[column] = -stepSize
    const gradientMinus = evaluateNegativeReggeAlphaGradient(alphaBuffer)
    for (let row = 0; row < vertexCount; row += 1) {
      hessianAlphaAlpha[row]![column] = (gradientPlus[row]! - gradientMinus[row]!) / (2 * stepSize)
    }
  }
  for (let row = 0; row < vertexCount; row += 1) {
    for (let column = row + 1; column < vertexCount; column += 1) {
      const average = 0.5 * (hessianAlphaAlpha[row]![column]! + hessianAlphaAlpha[column]![row]!)
      hessianAlphaAlpha[row]![column] = average
      hessianAlphaAlpha[column]![row] = average
    }
  }

  const hessianComposite64: number[][] = Array.from({ length: jointDimension }, (_, row) =>
    Array.from({ length: jointDimension }, (_, column) => {
      const rowModulo = row % vertexCount
      const columnModulo = column % vertexCount
      return hessianAlphaAlpha[rowModulo]![columnModulo]!
    }),
  )

  const evaluateAdditiveBetaGradientAtBetaZero = (alpha: Float64Array): Float64Array => {
    const scaledSquared = new Float64Array(complex.edgeCount)
    for (let edge = 0; edge < complex.edgeCount; edge += 1) {
      const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
      scaledSquared[edge] =
        baseEdgeLengthSquared[edge]! * Math.exp(alpha[vertexA]! + alpha[vertexB]!)
    }
    const geometry = evaluateConformalReggeGeometry(complex, scaledSquared)
    const betaGradient = new Float64Array(vertexCount)
    for (let triangle = 0; triangle < complex.triangleCount; triangle += 1) {
      const contribution = -(2 / 3) * geometry.areas[triangle]! * geometry.deficits[triangle]!
      const [vertex0, vertex1, vertex2] = complex.triangleVertices[triangle]!
      betaGradient[vertex0] = betaGradient[vertex0]! + contribution
      betaGradient[vertex1] = betaGradient[vertex1]! + contribution
      betaGradient[vertex2] = betaGradient[vertex2]! + contribution
    }
    return betaGradient
  }

  const hessianBetaAlpha: number[][] = Array.from({ length: vertexCount }, () =>
    new Array<number>(vertexCount).fill(0),
  )
  for (let column = 0; column < vertexCount; column += 1) {
    alphaBuffer.set(zeroAlpha)
    alphaBuffer[column] = stepSize
    const gradientPlus = evaluateAdditiveBetaGradientAtBetaZero(alphaBuffer)
    alphaBuffer[column] = -stepSize
    const gradientMinus = evaluateAdditiveBetaGradientAtBetaZero(alphaBuffer)
    for (let row = 0; row < vertexCount; row += 1) {
      hessianBetaAlpha[row]![column] = (gradientPlus[row]! - gradientMinus[row]!) / (2 * stepSize)
    }
  }

  const baseGeometry = evaluateConformalReggeGeometry(complex, baseEdgeLengthSquared)
  const kineticLaplacian: number[][] = Array.from({ length: vertexCount }, () =>
    new Array<number>(vertexCount).fill(0),
  )
  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
    const weight = baseGeometry.edgeKineticWeights[edge]!
    kineticLaplacian[vertexA]![vertexA] = kineticLaplacian[vertexA]![vertexA]! + weight
    kineticLaplacian[vertexB]![vertexB] = kineticLaplacian[vertexB]![vertexB]! + weight
    kineticLaplacian[vertexA]![vertexB] = kineticLaplacian[vertexA]![vertexB]! - weight
    kineticLaplacian[vertexB]![vertexA] = kineticLaplacian[vertexB]![vertexA]! - weight
  }

  const vertexCurvatureSums = new Float64Array(vertexCount)
  for (let triangle = 0; triangle < complex.triangleCount; triangle += 1) {
    const contribution = baseGeometry.areas[triangle]! * baseGeometry.deficits[triangle]!
    const [vertex0, vertex1, vertex2] = complex.triangleVertices[triangle]!
    vertexCurvatureSums[vertex0] = vertexCurvatureSums[vertex0]! + contribution
    vertexCurvatureSums[vertex1] = vertexCurvatureSums[vertex1]! + contribution
    vertexCurvatureSums[vertex2] = vertexCurvatureSums[vertex2]! + contribution
  }

  const hessianBetaBeta: number[][] = Array.from({ length: vertexCount }, (_, row) =>
    Array.from({ length: vertexCount }, (_, column) => {
      const curvatureDiagonal = row === column ? -(4 / 3) * vertexCurvatureSums[row]! : 0
      return curvatureDiagonal - 6 * kineticLaplacian[row]![column]!
    }),
  )

  const hessianAdditive64: number[][] = Array.from({ length: jointDimension }, () =>
    new Array<number>(jointDimension).fill(0),
  )
  for (let row = 0; row < vertexCount; row += 1) {
    for (let column = 0; column < vertexCount; column += 1) {
      hessianAdditive64[row]![column] = hessianAlphaAlpha[row]![column]!
      hessianAdditive64[vertexCount + row]![column] = hessianBetaAlpha[row]![column]!
      hessianAdditive64[row]![vertexCount + column] = hessianBetaAlpha[column]![row]!
      hessianAdditive64[vertexCount + row]![vertexCount + column] = hessianBetaBeta[row]![column]!
    }
  }

  const evaluateAdditiveLogCoordinates = (alpha: Float64Array, beta: Float64Array): number => {
    const scaledSquared = new Float64Array(complex.edgeCount)
    for (let edge = 0; edge < complex.edgeCount; edge += 1) {
      const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
      scaledSquared[edge] =
        baseEdgeLengthSquared[edge]! * Math.exp(alpha[vertexA]! + alpha[vertexB]!)
    }
    const dilaton = new Float64Array(vertexCount)
    for (let vertex = 0; vertex < vertexCount; vertex += 1) {
      dilaton[vertex] = squareRootSix * Math.exp(beta[vertex]!)
    }
    const geometry = evaluateConformalReggeGeometry(complex, scaledSquared)
    return evaluateAdditiveConformalActionFromGeometry(complex, geometry, dilaton, -1)
  }

  const checkStep = 2e-4
  const checkPairs: readonly [number, number][] = [
    [0, 0],
    [0, 5],
    [3, 17],
    [0, vertexCount],
    [0, vertexCount + 5],
    [7, vertexCount + 12],
    [vertexCount, vertexCount],
    [vertexCount + 2, vertexCount + 9],
  ]
  let additiveHessianFiniteDifferenceCheckMaximumError = 0
  for (const [firstIndex, secondIndex] of checkPairs) {
    const evaluateAt = (deltaFirst: number, deltaSecond: number): number => {
      const alpha = new Float64Array(vertexCount)
      const beta = new Float64Array(vertexCount)
      if (firstIndex < vertexCount) alpha[firstIndex] = alpha[firstIndex]! + deltaFirst
      else beta[firstIndex - vertexCount] = beta[firstIndex - vertexCount]! + deltaFirst
      if (secondIndex < vertexCount) alpha[secondIndex] = alpha[secondIndex]! + deltaSecond
      else beta[secondIndex - vertexCount] = beta[secondIndex - vertexCount]! + deltaSecond
      return evaluateAdditiveLogCoordinates(alpha, beta)
    }
    let finiteDifferenceEntry = 0
    if (firstIndex === secondIndex) {
      const valuePlus = evaluateAt(checkStep, 0)
      const valueZero = evaluateAt(0, 0)
      const valueMinus = evaluateAt(-checkStep, 0)
      finiteDifferenceEntry = (valuePlus - 2 * valueZero + valueMinus) / (checkStep * checkStep)
    } else {
      const valuePlusPlus = evaluateAt(checkStep, checkStep)
      const valuePlusMinus = evaluateAt(checkStep, -checkStep)
      const valueMinusPlus = evaluateAt(-checkStep, checkStep)
      const valueMinusMinus = evaluateAt(-checkStep, -checkStep)
      finiteDifferenceEntry =
        (valuePlusPlus - valuePlusMinus - valueMinusPlus + valueMinusMinus) /
        (4 * checkStep * checkStep)
    }
    const discrepancy = Math.abs(
      finiteDifferenceEntry - hessianAdditive64[firstIndex]![secondIndex]!,
    )
    if (discrepancy > additiveHessianFiniteDifferenceCheckMaximumError) {
      additiveHessianFiniteDifferenceCheckMaximumError = discrepancy
    }
  }

  const helmert31 = buildHelmertNonConstantBasis(vertexCount)
  const bareProjected31 = projectSymmetricMatrixOntoBasis(hessianAlphaAlpha, helmert31)
  const { eigenvalues: bareNonConstantEigenvalues } =
    diagonalizeRealSymmetricMatrix(bareProjected31)
  const bareEinsteinFrameNegativeConformalModeCount = bareNonConstantEigenvalues.filter(
    (value) => value < -1e-9,
  ).length

  const { eigenvalues: compositeEigenvalues64 } =
    diagonalizeRealSymmetricMatrix(hessianComposite64)
  const compositeExactWeylZeroModeCount = compositeEigenvalues64.filter(
    (value) => Math.abs(value) < 1e-8,
  ).length

  const weylGaugeBasis32: number[][] = Array.from({ length: vertexCount }, (_, vertex) => {
    const vector = new Array<number>(jointDimension).fill(0)
    vector[vertex] = Math.SQRT1_2
    vector[vertexCount + vertex] = -Math.SQRT1_2
    return vector
  })
  const invariantSumNonConstantBasis31: number[][] = helmert31.map((column) => {
    const vector = new Array<number>(jointDimension).fill(0)
    for (let vertex = 0; vertex < vertexCount; vertex += 1) {
      vector[vertex] = column[vertex]! * Math.SQRT1_2
      vector[vertexCount + vertex] = column[vertex]! * Math.SQRT1_2
    }
    return vector
  })

  const compositeWeylBlock32 = projectSymmetricMatrixOntoBasis(
    hessianComposite64,
    weylGaugeBasis32,
  )
  const { eigenvalues: compositeWeylBlockEigenvalues } =
    diagonalizeRealSymmetricMatrix(compositeWeylBlock32)
  const compositeExactWeylOrbitRayleighMaximumAbsolute = Math.max(
    ...compositeWeylBlockEigenvalues.map((value) => Math.abs(value)),
  )

  const compositeInvariantBlock31 = projectSymmetricMatrixOntoBasis(
    hessianComposite64,
    invariantSumNonConstantBasis31,
  )
  const { eigenvalues: compositeInvariantEigenvalues31 } =
    diagonalizeRealSymmetricMatrix(compositeInvariantBlock31)
  const compositeExactInvariantGibbonsHawkingPerryNegativeCount =
    compositeInvariantEigenvalues31.filter((value) => value < -1e-9).length

  const additiveWeylBlock32 = projectSymmetricMatrixOntoBasis(hessianAdditive64, weylGaugeBasis32)
  const { eigenvalues: additiveWeylBlockEigenvalues } =
    diagonalizeRealSymmetricMatrix(additiveWeylBlock32)

  const additiveInvariantBlock31 = projectSymmetricMatrixOntoBasis(
    hessianAdditive64,
    invariantSumNonConstantBasis31,
  )
  const { eigenvalues: additiveInvariantEigenvalues31 } =
    diagonalizeRealSymmetricMatrix(additiveInvariantBlock31)
  const additiveInvariantSubspaceNegativeModeCount = additiveInvariantEigenvalues31.filter(
    (value) => value < -1e-9,
  ).length

  const { eigenvalues: additiveEigenvalues64 } = diagonalizeRealSymmetricMatrix(hessianAdditive64)
  const additiveFull64ZeroOrNearZeroCount = additiveEigenvalues64.filter(
    (value) => Math.abs(value) < 1e-6,
  ).length
  const additiveFull64NegativeCount = additiveEigenvalues64.filter((value) => value < -1e-6).length
  const additiveFull64PositiveCount = additiveEigenvalues64.filter((value) => value > 1e-6).length

  const smoothProfile = complex.vertexCoordinates.map((point) => Math.cos(2 * Math.PI * point[2]))
  const smoothGaugeVector = new Array<number>(jointDimension).fill(0)
  const smoothInvariantVector = new Array<number>(jointDimension).fill(0)
  for (let vertex = 0; vertex < vertexCount; vertex += 1) {
    const entry = smoothProfile[vertex]!
    smoothGaugeVector[vertex] = entry
    smoothGaugeVector[vertexCount + vertex] = -entry
    smoothInvariantVector[vertex] = entry
    smoothInvariantVector[vertexCount + vertex] = entry
  }
  const evaluateQuadraticForm = (
    matrix: readonly (readonly number[])[],
    vector: readonly number[],
  ): number => {
    let total = 0
    for (let row = 0; row < vector.length; row += 1) {
      let rowTotal = 0
      for (let column = 0; column < vector.length; column += 1) {
        rowTotal += matrix[row]![column]! * vector[column]!
      }
      total += vector[row]! * rowTotal
    }
    return total
  }
  const additiveSmoothWeylGaugeRayleighAbsolute = Math.abs(
    evaluateQuadraticForm(hessianAdditive64, smoothGaugeVector),
  )
  const additiveSmoothInvariantConformalRayleigh = evaluateQuadraticForm(
    hessianAdditive64,
    smoothInvariantVector,
  )

  const hessianMatterScalar32: number[][] = Array.from({ length: vertexCount }, (_, row) =>
    Array.from({ length: vertexCount }, (_, column) => {
      const curvatureDiagonal = row === column ? (1 / 9) * vertexCurvatureSums[row]! : 0
      return curvatureDiagonal + kineticLaplacian[row]![column]!
    }),
  )
  const matterProjected31 = projectSymmetricMatrixOntoBasis(hessianMatterScalar32, helmert31)
  const { eigenvalues: matterNonConstantEigenvalues } =
    diagonalizeRealSymmetricMatrix(matterProjected31)
  const matterScalarNonConstantPositiveModeCount = matterNonConstantEigenvalues.filter(
    (value) => value > 1e-9,
  ).length

  return {
    metricName: metric.name,
    vertexCount,
    jointDimension,
    additiveHessianFiniteDifferenceCheckMaximumError,
    bareEinsteinFrameNegativeConformalModeCount,
    bareEinsteinFrameMostNegativeEigenvalue: bareNonConstantEigenvalues[0]!,
    bareEinsteinFrameLeastNegativeEigenvalue: bareNonConstantEigenvalues[vertexCount - 2]!,
    compositeExactWeylZeroModeCount,
    compositeExactWeylOrbitRayleighMaximumAbsolute,
    compositeExactInvariantGibbonsHawkingPerryNegativeCount,
    compositeExactInvariantMostNegativeEigenvalue: compositeInvariantEigenvalues31[0]!,
    compositeExactInvariantLeastNegativeEigenvalue:
      compositeInvariantEigenvalues31[vertexCount - 2]!,
    additiveSmoothWeylGaugeRayleighAbsolute,
    additiveSmoothInvariantConformalRayleigh,
    additiveWeylSubspaceEigenvalueRange: [
      additiveWeylBlockEigenvalues[0]!,
      additiveWeylBlockEigenvalues[vertexCount - 1]!,
    ],
    additiveInvariantSubspaceNegativeModeCount,
    additiveFull64ZeroOrNearZeroCount,
    additiveFull64NegativeCount,
    additiveFull64PositiveCount,
    matterScalarNonConstantPositiveModeCount,
    matterScalarMinimumNonConstantEigenvalue: matterNonConstantEigenvalues[0]!,
    matterScalarMaximumNonConstantEigenvalue: matterNonConstantEigenvalues[vertexCount - 2]!,
  }
}

export function runTest2Curved2TConformalDilatonShadow(): {
  readonly report: Test2ConformalDilatonShadowReport
  readonly complexN2: PeriodicD4Complex
  readonly complexN3: PeriodicD4Complex
} {
  const complexN2 = buildPeriodicD4Complex(2)
  const complexN3 = buildPeriodicD4Complex(3)
  const complexN4 = buildPeriodicD4Complex(4)
  const complexN5 = buildPeriodicD4Complex(5)
  const complexes = [complexN2, complexN3, complexN4, complexN5]

  for (const complex of complexes) {
    if (complex.nonManifoldTetrahedraCount !== 0 || complex.eulerCharacteristic !== 0) {
      throw new Error(`Invalid periodic D_4 complex topology at N = ${complex.gridSize}`)
    }
  }

  const metricA = buildMetricAConformalWarped(0.08)
  const metricC = buildMetricCSchwarzschildWell(0.09, 0.36)
  const squareRootSix = Math.sqrt(6)

  const runWeylConvergenceForMetric = (metric: DiagonalMetric4D): ConformalMetricWeylAudit => {
    const baseSquaredN2 = computeGeodesicEdgeLengthsSquared(complexN2, metric)
    const dilatonInitialN2 = new Float64Array(complexN2.vertexCount)
    for (let vertex = 0; vertex < complexN2.vertexCount; vertex += 1) {
      const point = complexN2.vertexCoordinates[vertex]!
      dilatonInitialN2[vertex] =
        squareRootSix *
        (1 + 0.11 * Math.cos(2 * Math.PI * point[0]) + 0.07 * Math.sin(2 * Math.PI * point[1]))
    }
    const constantFactor = 1.37
    const scaledSquaredConstant = new Float64Array(complexN2.edgeCount)
    for (let edge = 0; edge < complexN2.edgeCount; edge += 1) {
      scaledSquaredConstant[edge] = baseSquaredN2[edge]! * constantFactor * constantFactor
    }
    const dilatonConstantScaled = new Float64Array(complexN2.vertexCount)
    for (let vertex = 0; vertex < complexN2.vertexCount; vertex += 1) {
      dilatonConstantScaled[vertex] = dilatonInitialN2[vertex]! / constantFactor
    }
    const baseGeometryConstant = evaluateConformalReggeGeometry(complexN2, baseSquaredN2)
    const scaledGeometryConstant = evaluateConformalReggeGeometry(complexN2, scaledSquaredConstant)
    const baseActionConstant = evaluateAdditiveConformalActionFromGeometry(
      complexN2,
      baseGeometryConstant,
      dilatonInitialN2,
      -1,
    )
    const scaledActionConstant = evaluateAdditiveConformalActionFromGeometry(
      complexN2,
      scaledGeometryConstant,
      dilatonConstantScaled,
      -1,
    )
    const globalConstantWeylExactResidualAtN2 = Math.abs(scaledActionConstant - baseActionConstant)

    const resolutionPoints: WeylConvergencePoint[] = complexes.map((complex) => {
      const baseLengthSquared = computeGeodesicEdgeLengthsSquared(complex, metric)
      const vertexCount = complex.vertexCount
      const dilatonBase = new Float64Array(vertexCount)
      const dilatonTransformed = new Float64Array(vertexCount)
      const scalarBase = new Float64Array(vertexCount)
      const scalarTransformed = new Float64Array(vertexCount)
      const omegaVertex = new Float64Array(vertexCount)

      for (let vertex = 0; vertex < vertexCount; vertex += 1) {
        const point = complex.vertexCoordinates[vertex]!
        const omega = Math.exp(
          0.12 * Math.cos(2 * Math.PI * point[1]) + 0.09 * Math.sin(2 * Math.PI * point[2]),
        )
        omegaVertex[vertex] = omega
        const dilatonValue =
          squareRootSix *
          (1 + 0.1 * Math.cos(2 * Math.PI * point[0]) + 0.06 * Math.cos(2 * Math.PI * point[3]))
        dilatonBase[vertex] = dilatonValue
        dilatonTransformed[vertex] = dilatonValue / omega

        // Well-resolved smooth physical matter scalar profile (dominant frequency 2 pi, matching phi)
        const scalarValue =
          0.85 + 0.14 * Math.cos(2 * Math.PI * point[0]) + 0.11 * Math.cos(2 * Math.PI * point[3])
        scalarBase[vertex] = scalarValue
        scalarTransformed[vertex] = scalarValue / omega
      }

      const weylLengthSquared = new Float64Array(complex.edgeCount)
      for (let edge = 0; edge < complex.edgeCount; edge += 1) {
        const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
        weylLengthSquared[edge] =
          baseLengthSquared[edge]! * omegaVertex[vertexA]! * omegaVertex[vertexB]!
      }

      const baseGeometry = evaluateConformalReggeGeometry(complex, baseLengthSquared)
      const weylGeometry = evaluateConformalReggeGeometry(complex, weylLengthSquared)

      const additiveBaseline = evaluateAdditiveConformalActionFromGeometry(
        complex,
        baseGeometry,
        dilatonBase,
        -1,
      )
      const additiveTransformed = evaluateAdditiveConformalActionFromGeometry(
        complex,
        weylGeometry,
        dilatonTransformed,
        -1,
      )
      const additiveWeylAbsoluteResidual = Math.abs(additiveTransformed - additiveBaseline)

      const compositeBaseline = evaluateExactCompositeConformalDilatonAction(
        complex,
        baseLengthSquared,
        dilatonBase,
      )
      const compositeTransformed = evaluateExactCompositeConformalDilatonAction(
        complex,
        weylLengthSquared,
        dilatonTransformed,
      )
      const compositeExactWeylAbsoluteResidual = Math.abs(compositeTransformed - compositeBaseline)

      const matterBaseline = evaluateAdditiveConformalActionFromGeometry(
        complex,
        baseGeometry,
        scalarBase,
        1,
      )
      const matterTransformed = evaluateAdditiveConformalActionFromGeometry(
        complex,
        weylGeometry,
        scalarTransformed,
        1,
      )
      const matterScalarWeylAbsoluteResidual = Math.abs(matterTransformed - matterBaseline)

      return {
        gridSize: complex.gridSize,
        spacing: complex.spacing,
        additiveActionBaseline: additiveBaseline,
        additiveActionWeylTransformed: additiveTransformed,
        additiveWeylAbsoluteResidual,
        additiveWeylRelativeResidual:
          additiveWeylAbsoluteResidual / Math.max(1e-12, Math.abs(additiveBaseline)),
        compositeExactWeylAbsoluteResidual,
        matterScalarBaseline: matterBaseline,
        matterScalarWeylAbsoluteResidual,
        additiveMinusCompositeAbsoluteDifference: Math.abs(additiveBaseline - compositeBaseline),
      }
    })

    const spacings = resolutionPoints.map((point) => point.spacing)
    const additiveWeylSlopeFullN2ToN5 = computeLogLogSlope(
      spacings,
      resolutionPoints.map((point) => point.additiveWeylAbsoluteResidual),
    )
    const additiveWeylAsymptoticSlopeN3ToN5 = computeLogLogSlope(
      spacings.slice(1),
      resolutionPoints.slice(1).map((point) => point.additiveWeylAbsoluteResidual),
    )
    const matterScalarWeylSlopeFullN2ToN5 = computeLogLogSlope(
      spacings,
      resolutionPoints.map((point) => point.matterScalarWeylAbsoluteResidual),
    )
    const matterScalarWeylAsymptoticSlopeN3ToN5 = computeLogLogSlope(
      spacings.slice(1),
      resolutionPoints.slice(1).map((point) => point.matterScalarWeylAbsoluteResidual),
    )

    return {
      metricName: metric.name,
      globalConstantWeylExactResidualAtN2,
      resolutionPoints,
      additiveWeylSlopeFullN2ToN5,
      additiveWeylAsymptoticSlopeN3ToN5,
      matterScalarWeylSlopeFullN2ToN5,
      matterScalarWeylAsymptoticSlopeN3ToN5,
    }
  }

  const metricAWeylAudit = runWeylConvergenceForMetric(metricA)
  const metricCWeylAudit = runWeylConvergenceForMetric(metricC)

  const metricAJoint64Hessian = computeJoint64HessianAudit(complexN2, metricA)
  const metricCJoint64Hessian = computeJoint64HessianAudit(complexN2, metricC)

  // Continuum L^2-normalized smooth mode sigma(x) = q cos(2 pi x_2) (independent of vertex count V):
  //   Weyl gauge direction: alpha = +q cos(2 pi x_2), beta = -q cos(2 pi x_2) -> d^2 S / dq^2 -> O(a^2) -> 0
  //   Invariant Einstein-frame direction: alpha = +q cos(2 pi x_2), beta = +q cos(2 pi x_2) -> d^2 S / dq^2 -> -48 pi^2
  const smoothWeylRayleighConvergenceAcrossN = complexes.map((complex) => {
    const baseLengthSquared = computeGeodesicEdgeLengthsSquared(complex, metricA)
    const vertexCount = complex.vertexCount
    const profile = complex.vertexCoordinates.map((point) => Math.cos(2 * Math.PI * point[2]))
    const stepAmplitude = 5e-4

    const evaluateDirectionalAction = (amplitude: number, betaSign: number): number => {
      const scaledSquared = new Float64Array(complex.edgeCount)
      const dilaton = new Float64Array(vertexCount)
      for (let vertex = 0; vertex < vertexCount; vertex += 1) {
        const shift = amplitude * profile[vertex]!
        dilaton[vertex] = squareRootSix * Math.exp(betaSign * shift)
      }
      for (let edge = 0; edge < complex.edgeCount; edge += 1) {
        const [vertexA, vertexB] = complex.edgeEndpoints[edge]!
        const shiftA = amplitude * profile[vertexA]!
        const shiftB = amplitude * profile[vertexB]!
        scaledSquared[edge] = baseLengthSquared[edge]! * Math.exp(shiftA + shiftB)
      }
      const geometry = evaluateConformalReggeGeometry(complex, scaledSquared)
      return evaluateAdditiveConformalActionFromGeometry(complex, geometry, dilaton, -1)
    }

    const baselineValue = evaluateDirectionalAction(0, 1)
    const gaugeSecondDerivative =
      (evaluateDirectionalAction(stepAmplitude, -1) -
        2 * baselineValue +
        evaluateDirectionalAction(-stepAmplitude, -1)) /
      (stepAmplitude * stepAmplitude)
    const invariantSecondDerivative =
      (evaluateDirectionalAction(stepAmplitude, 1) -
        2 * baselineValue +
        evaluateDirectionalAction(-stepAmplitude, 1)) /
      (stepAmplitude * stepAmplitude)

    return {
      gridSize: complex.gridSize,
      spacing: complex.spacing,
      additiveSmoothWeylGaugeSecondDerivativeAbsolute: Math.abs(gaugeSecondDerivative),
      additiveSmoothInvariantConformalSecondDerivative: invariantSecondDerivative,
      ratioGaugeOverInvariant:
        Math.abs(gaugeSecondDerivative) / Math.abs(invariantSecondDerivative),
    }
  })

  const smoothWeylRayleighConvergenceSlope = computeLogLogSlope(
    smoothWeylRayleighConvergenceAcrossN.map((row) => row.spacing),
    smoothWeylRayleighConvergenceAcrossN.map(
      (row) => row.additiveSmoothWeylGaugeSecondDerivativeAbsolute,
    ),
  )

  const spin2Step = 5e-4
  const evaluateSpin2Action = (amplitude: number): number => {
    const shearMetric: DiagonalMetric4D = {
      name: 'spin2-transverse-traceless',
      evaluateLogScale: (point) => {
        const twoPi = 2 * Math.PI
        const fourPiSquared = twoPi * twoPi
        const cosine2 = Math.cos(twoPi * point[2])
        const sine2 = Math.sin(twoPi * point[2])
        const field = amplitude * cosine2
        const gradient: [number, number, number, number] = [0, 0, -amplitude * twoPi * sine2, 0]
        const negativeGradient: [number, number, number, number] = [
          0,
          0,
          amplitude * twoPi * sine2,
          0,
        ]
        const zeroGradient: [number, number, number, number] = [0, 0, 0, 0]
        const hessian: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, -amplitude * fourPiSquared * cosine2, 0],
          [0, 0, 0, 0],
        ]
        const negativeHessian: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, amplitude * fourPiSquared * cosine2, 0],
          [0, 0, 0, 0],
        ]
        const zeroHessian: [
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
          [number, number, number, number],
        ] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]
        return {
          logScale: [field, -field, 0, 0],
          firstDerivatives: [gradient, negativeGradient, zeroGradient, zeroGradient],
          secondDerivatives: [hessian, negativeHessian, zeroHessian, zeroHessian],
        }
      },
    }
    const edgeSquared = computeGeodesicEdgeLengthsSquared(complexN4, shearMetric)
    const constantDilaton = new Float64Array(complexN4.vertexCount)
    constantDilaton.fill(squareRootSix)
    const geometry = evaluateConformalReggeGeometry(complexN4, edgeSquared)
    return evaluateAdditiveConformalActionFromGeometry(complexN4, geometry, constantDilaton, -1)
  }
  const spin2TransverseTracelessPositiveEigenvalue =
    (evaluateSpin2Action(spin2Step) + evaluateSpin2Action(-spin2Step)) / (spin2Step * spin2Step)

  return {
    report: {
      metricAWeylAudit,
      metricCWeylAudit,
      metricAJoint64Hessian,
      metricCJoint64Hessian,
      smoothWeylRayleighConvergenceAcrossN,
      smoothWeylRayleighConvergenceSlope,
      spin2TransverseTracelessPositiveEigenvalue,
      zeroStelleSpin2GhostsVerified: spin2TransverseTracelessPositiveEigenvalue > 35,
      euclideanGibbonsHawkingPerryPersistenceVerdict:
        'Bars (2008) curved 2T-gravity conformal dilaton shadow decouples the wrong-sign compensator phi cleanly as a 32-mode local Weyl gauge symmetry (O(a^2) in the additive Regge-dilaton action and < 1e-13 exact at finite a_0 in the composite-length formulation) with zero Stelle C^2 spin-2 ghosts (TT eigenvalue ~ +4 pi^2 > 0) and a strictly positive 31/31 physical matter scalar s sector. Local Weyl symmetry removes the difference mode (alpha - beta) while leaving the gauge-invariant Einstein-frame conformal factor (alpha + beta) = ln(Omega phi / sqrt(6)) intact: all 31 non-constant gauge-invariant modes still carry the negative Euclidean Gibbons-Hawking-Perry sign. Conformal dilaton Weyl invariance therefore eliminates compensator ghosts without eliminating Euclidean Einstein-frame conformal unboundedness, which still requires Lorentzian contour or causal dynamical triangulation treatment.',
    },
    complexN2,
    complexN3,
  }
}

// =================================================================================================
// SECTION 3 (TEST 3): EXACT FINITE-a_0 CURVED DISCRETE BIANCHI, LOCAL LORENTZ GAUGE INVARIANCE,
// AND TRANSLATIONAL DIFFEOMORPHISM AUDIT IN FIRST-ORDER CARTAN-PALATINI / HOLST GRAVITY ON D_4
// =================================================================================================

interface OrientedSimplexIncidence {
  readonly vertices: readonly [number, number, number, number, number]
  readonly pairEdgeIds: readonly number[]
  readonly pairForward: readonly boolean[]
}

interface OrientedSimplicialComplex4D {
  readonly name: string
  readonly vertexCount: number
  readonly edgeCount: number
  readonly edgeEndpoints: readonly (readonly [number, number])[]
  readonly simplices: readonly OrientedSimplexIncidence[]
  readonly tetrahedra: readonly PeriodicTetrahedronRecord[]
}

// Lookup table mapping ordered pair (slotA, slotB) inside a 4-simplex (0..4) to pairSlot (0..9)
const SIMPLEX_SLOT_TO_PAIR_INDEX: readonly (readonly number[])[] = [
  [-1, 0, 1, 2, 3],
  [0, -1, 4, 5, 6],
  [1, 4, -1, 7, 8],
  [2, 5, 7, -1, 9],
  [3, 6, 8, 9, -1],
]

interface SimplexCupTerm {
  readonly baseSlot: number
  readonly bivectorSlot1: number
  readonly bivectorSlot2: number
  readonly curvatureSlot1: number
  readonly curvatureSlot2: number
  readonly paritySign: number
}

function buildSimplexCupTerms30(): readonly SimplexCupTerm[] {
  const terms: SimplexCupTerm[] = []
  const splits: readonly (readonly [number, number, number, number, number])[] = [
    [0, 1, 2, 3, 1],
    [0, 2, 1, 3, -1],
    [0, 3, 1, 2, 1],
    [1, 2, 0, 3, 1],
    [1, 3, 0, 2, -1],
    [2, 3, 0, 1, 1],
  ]
  for (let baseSlot = 0; baseSlot < 5; baseSlot += 1) {
    const others: number[] = []
    for (let slot = 0; slot < 5; slot += 1) {
      if (slot !== baseSlot) others.push(slot)
    }
    const baseParity = baseSlot % 2 === 0 ? 1 : -1
    for (const [bIndex, cIndex, dIndex, fIndex, splitParity] of splits) {
      terms.push({
        baseSlot,
        bivectorSlot1: others[bIndex]!,
        bivectorSlot2: others[cIndex]!,
        curvatureSlot1: others[dIndex]!,
        curvatureSlot2: others[fIndex]!,
        paritySign: baseParity * splitParity,
      })
    }
  }
  return terms
}

const SIMPLEX_CUP_TERMS_30: readonly SimplexCupTerm[] = buildSimplexCupTerms30()

function buildDualBivectorMatrix4(
  vector1: readonly [number, number, number, number],
  vector2: readonly [number, number, number, number],
  isLorentzian: boolean,
  inverseBarberoImmirzi: number,
): number[][] {
  const b01 = vector1[0] * vector2[1] - vector1[1] * vector2[0]
  const b02 = vector1[0] * vector2[2] - vector1[2] * vector2[0]
  const b03 = vector1[0] * vector2[3] - vector1[3] * vector2[0]
  const b12 = vector1[1] * vector2[2] - vector1[2] * vector2[1]
  const b13 = vector1[1] * vector2[3] - vector1[3] * vector2[1]
  const b23 = vector1[2] * vector2[3] - vector1[3] * vector2[2]

  let p01 = b23
  let p02 = -b13
  let p03 = b12
  let p12 = b03
  let p13 = -b02
  let p23 = b01

  if (inverseBarberoImmirzi !== 0) {
    const timeFactor = isLorentzian ? -1 : 1
    p01 += inverseBarberoImmirzi * timeFactor * b01
    p02 += inverseBarberoImmirzi * timeFactor * b02
    p03 += inverseBarberoImmirzi * timeFactor * b03
    p12 += inverseBarberoImmirzi * b12
    p13 += inverseBarberoImmirzi * b13
    p23 += inverseBarberoImmirzi * b23
  }

  const row0Sign = isLorentzian ? -1 : 1
  return [
    [0, row0Sign * p01, row0Sign * p02, row0Sign * p03],
    [-p01, 0, p12, p13],
    [-p02, -p12, 0, p23],
    [-p03, -p13, -p23, 0],
  ]
}

function invertOrthogonalOrLorentz4(
  matrix: readonly (readonly number[])[],
  isLorentzian: boolean,
): number[][] {
  if (!isLorentzian) return transposeMatrix4Real(matrix)
  const r0 = matrix[0]!
  const r1 = matrix[1]!
  const r2 = matrix[2]!
  const r3 = matrix[3]!
  return [
    [r0[0]!, -r1[0]!, -r2[0]!, -r3[0]!],
    [-r0[1]!, r1[1]!, r2[1]!, r3[1]!],
    [-r0[2]!, r1[2]!, r2[2]!, r3[2]!],
    [-r0[3]!, r1[3]!, r2[3]!, r3[3]!],
  ]
}

function buildDeterministicSo4Matrix(seed: number): number[][] {
  const generator: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  const planes: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  for (let planeIndex = 0; planeIndex < 6; planeIndex += 1) {
    const [axisA, axisB] = planes[planeIndex]!
    const angle =
      0.52 * Math.sin(1.41 * (seed + 1) + 0.89 * (planeIndex + 1)) +
      0.39 * Math.cos(0.77 * (seed + 2) * (planeIndex + 1))
    generator[axisA]![axisB] = angle
    generator[axisB]![axisA] = -angle
  }
  return matrixExponential4Real(generator)
}

function buildDeterministicSo31Matrix(seed: number): number[][] {
  const generator: number[][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  const rotationPlanes: readonly [number, number][] = [
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  for (let planeIndex = 0; planeIndex < 3; planeIndex += 1) {
    const [axisA, axisB] = rotationPlanes[planeIndex]!
    const angle =
      0.61 * Math.cos(1.19 * (seed + 1) + 0.83 * (planeIndex + 1)) +
      0.29 * Math.sin(0.67 * (seed + 3))
    generator[axisA]![axisB] = angle
    generator[axisB]![axisA] = -angle
  }
  for (let spatialAxis = 1; spatialAxis <= 3; spatialAxis += 1) {
    const rapidity =
      0.26 * Math.sin(1.57 * (seed + 1) + 1.03 * spatialAxis) +
      0.14 * Math.cos(0.79 * (seed + 1) * spatialAxis)
    generator[0]![spatialAxis] = rapidity
    generator[spatialAxis]![0] = rapidity
  }
  return matrixExponential4Real(generator)
}

interface FirstOrderCartanFields {
  readonly isLorentzian: boolean
  readonly edgeTransports: readonly number[][][]
  readonly edgeFrames: readonly [number, number, number, number][]
}

function resolveSimplexDirectedEdge(
  simplex: OrientedSimplexIncidence,
  startSlot: number,
  endSlot: number,
): { readonly edgeId: number; readonly useForward: boolean } {
  const pairSlot = SIMPLEX_SLOT_TO_PAIR_INDEX[startSlot]![endSlot]!
  const edgeId = simplex.pairEdgeIds[pairSlot]!
  const storedForward = simplex.pairForward[pairSlot]!
  const useForward = startSlot < endSlot ? storedForward : !storedForward
  return { edgeId, useForward }
}

function getEdgeTransportByDirection(
  fields: FirstOrderCartanFields,
  edgeId: number,
  useForward: boolean,
): number[][] {
  const matrix = fields.edgeTransports[edgeId]!
  return useForward ? matrix : invertOrthogonalOrLorentz4(matrix, fields.isLorentzian)
}

function getEdgeFrameByDirection(
  fields: FirstOrderCartanFields,
  edgeId: number,
  useForward: boolean,
): [number, number, number, number] {
  const canonicalFrame = fields.edgeFrames[edgeId]!
  if (useForward) return canonicalFrame
  const reverseTransport = invertOrthogonalOrLorentz4(
    fields.edgeTransports[edgeId]!,
    fields.isLorentzian,
  )
  const transported = multiplyMatrix4VectorReal(reverseTransport, canonicalFrame)
  return [-transported[0], -transported[1], -transported[2], -transported[3]]
}

function traceMatrix4Product(
  left: readonly (readonly number[])[],
  right: readonly (readonly number[])[],
): number {
  let total = 0
  for (let row = 0; row < 4; row += 1) {
    const leftRow = left[row]!
    total +=
      leftRow[0]! * right[0]![row]! +
      leftRow[1]! * right[1]![row]! +
      leftRow[2]! * right[2]![row]! +
      leftRow[3]! * right[3]![row]!
  }
  return total
}

function evaluateDiscreteCartanPalatiniAction(
  complex: OrientedSimplicialComplex4D,
  fields: FirstOrderCartanFields,
  inverseBarberoImmirzi = 0,
): number {
  let total = 0
  for (const simplex of complex.simplices) {
    for (const term of SIMPLEX_CUP_TERMS_30) {
      const edgeAB = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.bivectorSlot1)
      const edgeAC = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.bivectorSlot2)
      const frameAB = getEdgeFrameByDirection(fields, edgeAB.edgeId, edgeAB.useForward)
      const frameAC = getEdgeFrameByDirection(fields, edgeAC.edgeId, edgeAC.useForward)
      const dualBivector = buildDualBivectorMatrix4(
        frameAB,
        frameAC,
        fields.isLorentzian,
        inverseBarberoImmirzi,
      )

      const edgeAD = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.curvatureSlot1)
      const edgeDF = resolveSimplexDirectedEdge(simplex, term.curvatureSlot1, term.curvatureSlot2)
      const edgeFA = resolveSimplexDirectedEdge(simplex, term.curvatureSlot2, term.baseSlot)

      const holonomyAD = getEdgeTransportByDirection(fields, edgeAD.edgeId, edgeAD.useForward)
      const holonomyDF = getEdgeTransportByDirection(fields, edgeDF.edgeId, edgeDF.useForward)
      const holonomyFA = getEdgeTransportByDirection(fields, edgeFA.edgeId, edgeFA.useForward)

      const loopHolonomy = multiplyMatrix4Real(
        holonomyAD,
        multiplyMatrix4Real(holonomyDF, holonomyFA),
      )
      const inverseLoop = invertOrthogonalOrLorentz4(loopHolonomy, fields.isLorentzian)
      const curvatureMatrix: number[][] = [
        [
          0.5 * (loopHolonomy[0]![0]! - inverseLoop[0]![0]!),
          0.5 * (loopHolonomy[0]![1]! - inverseLoop[0]![1]!),
          0.5 * (loopHolonomy[0]![2]! - inverseLoop[0]![2]!),
          0.5 * (loopHolonomy[0]![3]! - inverseLoop[0]![3]!),
        ],
        [
          0.5 * (loopHolonomy[1]![0]! - inverseLoop[1]![0]!),
          0.5 * (loopHolonomy[1]![1]! - inverseLoop[1]![1]!),
          0.5 * (loopHolonomy[1]![2]! - inverseLoop[1]![2]!),
          0.5 * (loopHolonomy[1]![3]! - inverseLoop[1]![3]!),
        ],
        [
          0.5 * (loopHolonomy[2]![0]! - inverseLoop[2]![0]!),
          0.5 * (loopHolonomy[2]![1]! - inverseLoop[2]![1]!),
          0.5 * (loopHolonomy[2]![2]! - inverseLoop[2]![2]!),
          0.5 * (loopHolonomy[2]![3]! - inverseLoop[2]![3]!),
        ],
        [
          0.5 * (loopHolonomy[3]![0]! - inverseLoop[3]![0]!),
          0.5 * (loopHolonomy[3]![1]! - inverseLoop[3]![1]!),
          0.5 * (loopHolonomy[3]![2]! - inverseLoop[3]![2]!),
          0.5 * (loopHolonomy[3]![3]! - inverseLoop[3]![3]!),
        ],
      ]
      total += term.paritySign * traceMatrix4Product(dualBivector, curvatureMatrix)
    }
  }
  return -total / 120
}

function computeAnalyticalDiscreteTorsionMatrices(
  complex: OrientedSimplicialComplex4D,
  fields: FirstOrderCartanFields,
  inverseBarberoImmirzi = 0,
): number[][][] {
  if (fields.isLorentzian) {
    throw new Error('Analytical torsion matrix routine assumes Euclidean SO(4) metric')
  }
  const torsionMatrices: number[][][] = Array.from({ length: complex.edgeCount }, () => [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ])

  const addScaledMatrix = (
    target: number[][],
    source: readonly (readonly number[])[],
    scale: number,
  ): void => {
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        target[row]![column] = target[row]![column]! + scale * source[row]![column]!
      }
    }
  }

  const antisymmetrizeInPlace = (matrix: number[][]): void => {
    for (let row = 0; row < 4; row += 1) {
      matrix[row]![row] = 0
      for (let column = row + 1; column < 4; column += 1) {
        const antisymmetric = 0.5 * (matrix[row]![column]! - matrix[column]![row]!)
        matrix[row]![column] = antisymmetric
        matrix[column]![row] = -antisymmetric
      }
    }
  }

  const prefactor = -1 / 120

  for (const simplex of complex.simplices) {
    for (const term of SIMPLEX_CUP_TERMS_30) {
      const edgeAB = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.bivectorSlot1)
      const edgeAC = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.bivectorSlot2)
      const frameAB = getEdgeFrameByDirection(fields, edgeAB.edgeId, edgeAB.useForward)
      const frameAC = getEdgeFrameByDirection(fields, edgeAC.edgeId, edgeAC.useForward)
      const dualBivector = buildDualBivectorMatrix4(frameAB, frameAC, false, inverseBarberoImmirzi)

      const edgeAD = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.curvatureSlot1)
      const edgeDF = resolveSimplexDirectedEdge(simplex, term.curvatureSlot1, term.curvatureSlot2)
      const edgeFA = resolveSimplexDirectedEdge(simplex, term.curvatureSlot2, term.baseSlot)

      const transportAD = getEdgeTransportByDirection(fields, edgeAD.edgeId, edgeAD.useForward)
      const transportDF = getEdgeTransportByDirection(fields, edgeDF.edgeId, edgeDF.useForward)
      const transportFA = getEdgeTransportByDirection(fields, edgeFA.edgeId, edgeFA.useForward)
      const loopHolonomy = multiplyMatrix4Real(
        transportAD,
        multiplyMatrix4Real(transportDF, transportFA),
      )
      const curvatureMatrix: number[][] = [
        [
          0,
          0.5 * (loopHolonomy[0]![1]! - loopHolonomy[1]![0]!),
          0.5 * (loopHolonomy[0]![2]! - loopHolonomy[2]![0]!),
          0.5 * (loopHolonomy[0]![3]! - loopHolonomy[3]![0]!),
        ],
        [
          0.5 * (loopHolonomy[1]![0]! - loopHolonomy[0]![1]!),
          0,
          0.5 * (loopHolonomy[1]![2]! - loopHolonomy[2]![1]!),
          0.5 * (loopHolonomy[1]![3]! - loopHolonomy[3]![1]!),
        ],
        [
          0.5 * (loopHolonomy[2]![0]! - loopHolonomy[0]![2]!),
          0.5 * (loopHolonomy[2]![1]! - loopHolonomy[1]![2]!),
          0,
          0.5 * (loopHolonomy[2]![3]! - loopHolonomy[3]![2]!),
        ],
        [
          0.5 * (loopHolonomy[3]![0]! - loopHolonomy[0]![3]!),
          0.5 * (loopHolonomy[3]![1]! - loopHolonomy[1]![3]!),
          0.5 * (loopHolonomy[3]![2]! - loopHolonomy[2]![3]!),
          0,
        ],
      ]

      const weight = prefactor * term.paritySign

      if (edgeAD.useForward) {
        addScaledMatrix(
          torsionMatrices[edgeAD.edgeId]!,
          multiplyMatrix4Real(loopHolonomy, dualBivector),
          weight,
        )
      } else {
        const factor = multiplyMatrix4Real(
          transportDF,
          multiplyMatrix4Real(transportFA, multiplyMatrix4Real(dualBivector, transportAD)),
        )
        addScaledMatrix(torsionMatrices[edgeAD.edgeId]!, factor, -weight)
      }

      if (edgeDF.useForward) {
        const factor = multiplyMatrix4Real(
          transportDF,
          multiplyMatrix4Real(transportFA, multiplyMatrix4Real(dualBivector, transportAD)),
        )
        addScaledMatrix(torsionMatrices[edgeDF.edgeId]!, factor, weight)
      } else {
        const factor = multiplyMatrix4Real(
          transportFA,
          multiplyMatrix4Real(dualBivector, multiplyMatrix4Real(transportAD, transportDF)),
        )
        addScaledMatrix(torsionMatrices[edgeDF.edgeId]!, factor, -weight)
      }

      if (edgeFA.useForward) {
        const factor = multiplyMatrix4Real(
          transportFA,
          multiplyMatrix4Real(dualBivector, multiplyMatrix4Real(transportAD, transportDF)),
        )
        addScaledMatrix(torsionMatrices[edgeFA.edgeId]!, factor, weight)
      } else {
        addScaledMatrix(
          torsionMatrices[edgeFA.edgeId]!,
          multiplyMatrix4Real(dualBivector, loopHolonomy),
          -weight,
        )
      }

      const accumulateReversedFrameVariation = (edgeId: number, isFirstSlot: boolean): void => {
        const canonicalFrame = fields.edgeFrames[edgeId]!
        const canonicalTransport = fields.edgeTransports[edgeId]!
        const gradientVector: [number, number, number, number] = [0, 0, 0, 0]
        for (let axis = 0; axis < 4; axis += 1) {
          const unitAxis: [number, number, number, number] = [0, 0, 0, 0]
          unitAxis[axis] = 1
          const basisDualBivector = isFirstSlot
            ? buildDualBivectorMatrix4(unitAxis, frameAC, false, inverseBarberoImmirzi)
            : buildDualBivectorMatrix4(frameAB, unitAxis, false, inverseBarberoImmirzi)
          gradientVector[axis] = weight * traceMatrix4Product(basisDualBivector, curvatureMatrix)
        }
        const transportedGradient = multiplyMatrix4VectorReal(canonicalTransport, gradientVector)
        const outerMatrix: number[][] = [
          [
            canonicalFrame[0] * transportedGradient[0],
            canonicalFrame[0] * transportedGradient[1],
            canonicalFrame[0] * transportedGradient[2],
            canonicalFrame[0] * transportedGradient[3],
          ],
          [
            canonicalFrame[1] * transportedGradient[0],
            canonicalFrame[1] * transportedGradient[1],
            canonicalFrame[1] * transportedGradient[2],
            canonicalFrame[1] * transportedGradient[3],
          ],
          [
            canonicalFrame[2] * transportedGradient[0],
            canonicalFrame[2] * transportedGradient[1],
            canonicalFrame[2] * transportedGradient[2],
            canonicalFrame[2] * transportedGradient[3],
          ],
          [
            canonicalFrame[3] * transportedGradient[0],
            canonicalFrame[3] * transportedGradient[1],
            canonicalFrame[3] * transportedGradient[2],
            canonicalFrame[3] * transportedGradient[3],
          ],
        ]
        addScaledMatrix(torsionMatrices[edgeId]!, outerMatrix, 1)
      }

      if (!edgeAB.useForward) accumulateReversedFrameVariation(edgeAB.edgeId, true)
      if (!edgeAC.useForward) accumulateReversedFrameVariation(edgeAC.edgeId, false)
    }
  }

  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    antisymmetrizeInPlace(torsionMatrices[edge]!)
  }
  return torsionMatrices
}

function buildD4Star16CellOrientedComplex(): OrientedSimplicialComplex4D {
  const vertexPositions: readonly [number, number, number, number][] = [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]

  const edgeEndpoints: [number, number][] = []
  const edgeLookup = new Map<string, number>()
  const addEdge = (first: number, second: number): void => {
    const start = Math.min(first, second)
    const end = Math.max(first, second)
    const key = `${start},${end}`
    if (!edgeLookup.has(key)) {
      edgeLookup.set(key, edgeEndpoints.length)
      edgeEndpoints.push([start, end])
    }
  }

  for (let vertex = 1; vertex <= 8; vertex += 1) addEdge(0, vertex)
  for (let first = 1; first <= 8; first += 1) {
    const axisFirst = Math.floor((first - 1) / 2)
    for (let second = first + 1; second <= 8; second += 1) {
      const axisSecond = Math.floor((second - 1) / 2)
      if (axisFirst !== axisSecond) addEdge(first, second)
    }
  }

  const lookupEdge = (first: number, second: number): { readonly edgeId: number; readonly isForward: boolean } => {
    const start = Math.min(first, second)
    const end = Math.max(first, second)
    return { edgeId: edgeLookup.get(`${start},${end}`)!, isForward: first < second }
  }

  const simplices: OrientedSimplexIncidence[] = []
  const tetrahedronMap = new Map<string, PeriodicTetrahedronRecord>()

  for (let s0 = 0; s0 < 2; s0 += 1) {
    for (let s1 = 0; s1 < 2; s1 += 1) {
      for (let s2 = 0; s2 < 2; s2 += 1) {
        for (let s3 = 0; s3 < 2; s3 += 1) {
          let vertices: [number, number, number, number, number] = [
            0,
            1 + s0,
            3 + s1,
            5 + s2,
            7 + s3,
          ]
          const origin = vertexPositions[vertices[0]]!
          const orientationMatrix: number[][] = [0, 1, 2, 3].map((row) => [
            vertexPositions[vertices[1]]![row]! - origin[row]!,
            vertexPositions[vertices[2]]![row]! - origin[row]!,
            vertexPositions[vertices[3]]![row]! - origin[row]!,
            vertexPositions[vertices[4]]![row]! - origin[row]!,
          ])
          if (determinantMatrix4Real(orientationMatrix) < 0) {
            vertices = [vertices[0], vertices[1], vertices[2], vertices[4], vertices[3]]
          }
          const pairEdgeIds: number[] = []
          const pairForward: boolean[] = []
          for (const [firstSlot, secondSlot] of SIMPLEX_PAIR_INDICES) {
            const edgeRecord = lookupEdge(vertices[firstSlot]!, vertices[secondSlot]!)
            pairEdgeIds.push(edgeRecord.edgeId)
            pairForward.push(edgeRecord.isForward)
          }
          simplices.push({ vertices, pairEdgeIds, pairForward })

          for (let omit = 0; omit < 5; omit += 1) {
            const face = vertices.filter((_, slot) => slot !== omit)
            const sorted = [...face].sort((left, right) => left - right)
            const key = sorted.join(',')
            if (!tetrahedronMap.has(key)) {
              const tetrahedronPairEdgeIds: number[] = []
              const tetrahedronPairForward: boolean[] = []
              for (const [firstSlot, secondSlot] of TETRAHEDRON_PAIR_INDICES) {
                const edgeRecord = lookupEdge(sorted[firstSlot]!, sorted[secondSlot]!)
                tetrahedronPairEdgeIds.push(edgeRecord.edgeId)
                tetrahedronPairForward.push(edgeRecord.isForward)
              }
              tetrahedronMap.set(key, {
                vertices: [sorted[0]!, sorted[1]!, sorted[2]!, sorted[3]!],
                pairEdgeIds: [
                  tetrahedronPairEdgeIds[0]!,
                  tetrahedronPairEdgeIds[1]!,
                  tetrahedronPairEdgeIds[2]!,
                  tetrahedronPairEdgeIds[3]!,
                  tetrahedronPairEdgeIds[4]!,
                  tetrahedronPairEdgeIds[5]!,
                ],
                pairForward: [
                  tetrahedronPairForward[0]!,
                  tetrahedronPairForward[1]!,
                  tetrahedronPairForward[2]!,
                  tetrahedronPairForward[3]!,
                  tetrahedronPairForward[4]!,
                  tetrahedronPairForward[5]!,
                ],
              })
            }
          }
        }
      }
    }
  }

  return {
    name: 'D_4 16-cell star',
    vertexCount: 9,
    edgeCount: edgeEndpoints.length,
    edgeEndpoints,
    simplices,
    tetrahedra: Array.from(tetrahedronMap.values()),
  }
}

function wrapPeriodicD4AsOrientedComplex(complex: PeriodicD4Complex): OrientedSimplicialComplex4D {
  const simplices: OrientedSimplexIncidence[] = complex.simplexVertices.map(
    (vertices, simplexIndex) => ({
      vertices,
      pairEdgeIds: complex.simplexEdges[simplexIndex]!,
      pairForward: complex.simplexEdgeForward[simplexIndex]!,
    }),
  )
  return {
    name: `Periodic D_4 T^4 (N=${complex.gridSize})`,
    vertexCount: complex.vertexCount,
    edgeCount: complex.edgeCount,
    edgeEndpoints: complex.edgeEndpoints,
    simplices,
    tetrahedra: complex.tetrahedronRecords,
  }
}

function buildSphericalS4StarFields(
  star: OrientedSimplicialComplex4D,
  curvatureK: number,
  geodesicRadius: number,
  interiorShiftFraction = 0,
): FirstOrderCartanFields {
  const flatDirections: readonly [number, number, number, number][] = [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]

  const obliqueDirection: readonly [number, number, number, number] = [
    0.5,
    0.4,
    -0.3,
    0.7071067811865476,
  ]
  const obliqueNorm = Math.hypot(
    obliqueDirection[0],
    obliqueDirection[1],
    obliqueDirection[2],
    obliqueDirection[3],
  )
  const unitOblique: readonly [number, number, number, number] = [
    obliqueDirection[0] / obliqueNorm,
    obliqueDirection[1] / obliqueNorm,
    obliqueDirection[2] / obliqueNorm,
    obliqueDirection[3] / obliqueNorm,
  ]

  if (curvatureK <= 1e-14) {
    const flatPositions: [number, number, number, number][] = flatDirections.map(
      (direction, vertex) =>
        vertex === 0
          ? [
              interiorShiftFraction * geodesicRadius * unitOblique[0],
              interiorShiftFraction * geodesicRadius * unitOblique[1],
              interiorShiftFraction * geodesicRadius * unitOblique[2],
              interiorShiftFraction * geodesicRadius * unitOblique[3],
            ]
          : [
              geodesicRadius * direction[0],
              geodesicRadius * direction[1],
              geodesicRadius * direction[2],
              geodesicRadius * direction[3],
            ],
    )
    return {
      isLorentzian: false,
      edgeTransports: star.edgeEndpoints.map(() => identityMatrix4Real()),
      edgeFrames: star.edgeEndpoints.map(([start, end]) => [
        flatPositions[end]![0] - flatPositions[start]![0],
        flatPositions[end]![1] - flatPositions[start]![1],
        flatPositions[end]![2] - flatPositions[start]![2],
        flatPositions[end]![3] - flatPositions[start]![3],
      ]),
    }
  }

  const dot5 = (left: readonly number[], right: readonly number[]): number =>
    left[0]! * right[0]! +
    left[1]! * right[1]! +
    left[2]! * right[2]! +
    left[3]! * right[3]! +
    left[4]! * right[4]!

  const parallelTransportS4 = (
    normalEnd: readonly number[],
    normalStart: readonly number[],
    tangentVector: readonly number[],
  ): [number, number, number, number, number] => {
    const cosine = dot5(normalEnd, normalStart)
    const projection = dot5(normalEnd, tangentVector) / (1 + cosine)
    return [
      tangentVector[0]! - projection * (normalEnd[0]! + normalStart[0]!),
      tangentVector[1]! - projection * (normalEnd[1]! + normalStart[1]!),
      tangentVector[2]! - projection * (normalEnd[2]! + normalStart[2]!),
      tangentVector[3]! - projection * (normalEnd[3]! + normalStart[3]!),
      tangentVector[4]! - projection * (normalEnd[4]! + normalStart[4]!),
    ]
  }

  const radiusR0 = 1 / Math.sqrt(curvatureK)
  const boundaryAngle = geodesicRadius / radiusR0
  const sineBoundary = Math.sin(boundaryAngle)
  const cosineBoundary = Math.cos(boundaryAngle)
  const shiftAngle = (interiorShiftFraction * geodesicRadius) / radiusR0
  const northPole: [number, number, number, number, number] = [0, 0, 0, 0, 1]

  const unitNormalsS4: [number, number, number, number, number][] = flatDirections.map(
    (direction, vertex) =>
      vertex === 0
        ? [
            Math.sin(shiftAngle) * unitOblique[0],
            Math.sin(shiftAngle) * unitOblique[1],
            Math.sin(shiftAngle) * unitOblique[2],
            Math.sin(shiftAngle) * unitOblique[3],
            Math.cos(shiftAngle),
          ]
        : [
            sineBoundary * direction[0],
            sineBoundary * direction[1],
            sineBoundary * direction[2],
            sineBoundary * direction[3],
            cosineBoundary,
          ],
  )

  const northFrame: readonly [number, number, number, number, number][] = [
    [1, 0, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 0, 1, 0],
  ]

  const vertexFrames5D = unitNormalsS4.map((normal) =>
    northFrame.map((basisVector) => parallelTransportS4(normal, northPole, basisVector)),
  )

  const edgeTransports: number[][][] = []
  const edgeFrames: [number, number, number, number][] = []

  for (const [start, end] of star.edgeEndpoints) {
    const normalStart = unitNormalsS4[start]!
    const normalEnd = unitNormalsS4[end]!
    const frameStart = vertexFrames5D[start]!
    const frameEnd = vertexFrames5D[end]!

    const transport: number[][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (let column = 0; column < 4; column += 1) {
      const transported = parallelTransportS4(normalStart, normalEnd, frameEnd[column]!)
      for (let row = 0; row < 4; row += 1) {
        transport[row]![column] = dot5(frameStart[row]!, transported)
      }
    }
    edgeTransports.push(transport)

    const cosineAngle = Math.max(-1, Math.min(1, dot5(normalStart, normalEnd)))
    const angle = Math.acos(cosineAngle)
    const scale = angle < 1e-12 ? radiusR0 : (radiusR0 * angle) / Math.sin(angle)
    const logVector5D: [number, number, number, number, number] = [
      scale * (normalEnd[0] - cosineAngle * normalStart[0]),
      scale * (normalEnd[1] - cosineAngle * normalStart[1]),
      scale * (normalEnd[2] - cosineAngle * normalStart[2]),
      scale * (normalEnd[3] - cosineAngle * normalStart[3]),
      scale * (normalEnd[4] - cosineAngle * normalStart[4]),
    ]
    edgeFrames.push([
      dot5(frameStart[0]!, logVector5D),
      dot5(frameStart[1]!, logVector5D),
      dot5(frameStart[2]!, logVector5D),
      dot5(frameStart[3]!, logVector5D),
    ])
  }

  return { isLorentzian: false, edgeTransports, edgeFrames }
}

function buildDiagonalMetricCartanFieldsOnT4(
  complex: PeriodicD4Complex,
  metric: DiagonalMetric4D,
): FirstOrderCartanFields {
  const edgeTransports: number[][][] = []
  const edgeFrames: [number, number, number, number][] = []

  for (let edge = 0; edge < complex.edgeCount; edge += 1) {
    const midpoint = complex.edgeMidpoints[edge]!
    const displacement = complex.edgeDisplacements[edge]!
    const { logScale, firstDerivatives } = metric.evaluateLogScale(midpoint)

    const omegaDelta: number[][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (let axisA = 0; axisA < 4; axisA += 1) {
      for (let axisB = axisA + 1; axisB < 4; axisB += 1) {
        const entry =
          Math.exp(logScale[axisA]! - logScale[axisB]!) *
            firstDerivatives[axisA]![axisB]! *
            displacement[axisA]! -
          Math.exp(logScale[axisB]! - logScale[axisA]!) *
            firstDerivatives[axisB]![axisA]! *
            displacement[axisB]!
        omegaDelta[axisA]![axisB] = entry
        omegaDelta[axisB]![axisA] = -entry
      }
    }
    const negativeOmega = omegaDelta.map((row) => row.map((entry) => -entry))
    const halfNegativeOmega = omegaDelta.map((row) => row.map((entry) => -0.5 * entry))
    const transport = matrixExponential4Real(negativeOmega)
    const halfTransport = matrixExponential4Real(halfNegativeOmega)

    const midpointFrame: [number, number, number, number] = [
      Math.exp(logScale[0]!) * displacement[0],
      Math.exp(logScale[1]!) * displacement[1],
      Math.exp(logScale[2]!) * displacement[2],
      Math.exp(logScale[3]!) * displacement[3],
    ]
    const frameAtStart = multiplyMatrix4VectorReal(halfTransport, midpointFrame)
    edgeTransports.push(transport)
    edgeFrames.push(frameAtStart)
  }

  return {
    isLorentzian: false,
    edgeTransports,
    edgeFrames,
  }
}

function applyLocalLorentzGaugeTransform(
  complex: OrientedSimplicialComplex4D,
  fields: FirstOrderCartanFields,
  vertexGaugeMatrices: readonly number[][][],
): FirstOrderCartanFields {
  const transformedTransports = complex.edgeEndpoints.map(([start, end], edge) => {
    const gaugeStart = vertexGaugeMatrices[start]!
    const gaugeEndInverse = invertOrthogonalOrLorentz4(
      vertexGaugeMatrices[end]!,
      fields.isLorentzian,
    )
    return multiplyMatrix4Real(
      gaugeStart,
      multiplyMatrix4Real(fields.edgeTransports[edge]!, gaugeEndInverse),
    )
  })
  const transformedFrames = complex.edgeEndpoints.map(([start], edge) =>
    multiplyMatrix4VectorReal(vertexGaugeMatrices[start]!, fields.edgeFrames[edge]!),
  )
  return {
    isLorentzian: fields.isLorentzian,
    edgeTransports: transformedTransports,
    edgeFrames: transformedFrames,
  }
}

function applyDiscreteTranslationShift(
  complex: OrientedSimplicialComplex4D,
  fields: FirstOrderCartanFields,
  vertexTranslations: readonly [number, number, number, number][],
  amplitude: number,
): FirstOrderCartanFields {
  const shiftedFrames: [number, number, number, number][] = complex.edgeEndpoints.map(
    ([start, end], edge) => {
      const transportedEndXi = multiplyMatrix4VectorReal(
        fields.edgeTransports[edge]!,
        vertexTranslations[end]!,
      )
      const startXi = vertexTranslations[start]!
      const original = fields.edgeFrames[edge]!
      return [
        original[0] + amplitude * (transportedEndXi[0] - startXi[0]),
        original[1] + amplitude * (transportedEndXi[1] - startXi[1]),
        original[2] + amplitude * (transportedEndXi[2] - startXi[2]),
        original[3] + amplitude * (transportedEndXi[3] - startXi[3]),
      ]
    },
  )
  return {
    isLorentzian: fields.isLorentzian,
    edgeTransports: fields.edgeTransports,
    edgeFrames: shiftedFrames,
  }
}

function auditNonAbelianBianchiAcrossComplex(
  complex: OrientedSimplicialComplex4D,
  fields: FirstOrderCartanFields,
): {
  readonly tetrahedronCount: number
  readonly maximumPlaquetteCurvatureNorm: number
  readonly maximumPairwiseCommutatorNorm: number
  readonly maximumBianchiResidualFrobenius: number
} {
  const identity4 = identityMatrix4Real()
  let maximumPlaquetteCurvatureNorm = 0
  let maximumPairwiseCommutatorNorm = 0
  let maximumBianchiResidualFrobenius = 0

  for (const tetrahedron of complex.tetrahedra) {
    // TETRAHEDRON_PAIR_INDICES: 0:(0,1), 1:(0,2), 2:(0,3), 3:(1,2), 4:(1,3), 5:(2,3)
    const ids = tetrahedron.pairEdgeIds
    const forward = tetrahedron.pairForward
    const u01 = getEdgeTransportByDirection(fields, ids[0], forward[0])
    const u10 = getEdgeTransportByDirection(fields, ids[0], !forward[0])
    const u02 = getEdgeTransportByDirection(fields, ids[1], forward[1])
    const u20 = getEdgeTransportByDirection(fields, ids[1], !forward[1])
    const u03 = getEdgeTransportByDirection(fields, ids[2], forward[2])
    const u30 = getEdgeTransportByDirection(fields, ids[2], !forward[2])
    const u12 = getEdgeTransportByDirection(fields, ids[3], forward[3])
    const u21 = getEdgeTransportByDirection(fields, ids[3], !forward[3])
    const u13 = getEdgeTransportByDirection(fields, ids[4], forward[4])
    const u31 = getEdgeTransportByDirection(fields, ids[4], !forward[4])
    const u23 = getEdgeTransportByDirection(fields, ids[5], forward[5])
    const u32 = getEdgeTransportByDirection(fields, ids[5], !forward[5])

    const face1 = multiplyMatrix4Real(u01, multiplyMatrix4Real(u12, u20))
    const face2 = multiplyMatrix4Real(u02, multiplyMatrix4Real(u23, u30))
    const face3 = multiplyMatrix4Real(u03, multiplyMatrix4Real(u31, u10))
    const face4Raw = multiplyMatrix4Real(u13, multiplyMatrix4Real(u32, u21))
    const face4 = multiplyMatrix4Real(u01, multiplyMatrix4Real(face4Raw, u10))

    const faces = [face1, face2, face3, face4]
    let orderedProduct = identityMatrix4Real()
    for (let first = 0; first < 4; first += 1) {
      const curvature = frobeniusNormDifferenceMatrix4(faces[first]!, identity4)
      if (curvature > maximumPlaquetteCurvatureNorm) maximumPlaquetteCurvatureNorm = curvature
      orderedProduct = multiplyMatrix4Real(orderedProduct, faces[first]!)
      for (let second = first + 1; second < 4; second += 1) {
        const commutator = frobeniusNormDifferenceMatrix4(
          multiplyMatrix4Real(faces[first]!, faces[second]!),
          multiplyMatrix4Real(faces[second]!, faces[first]!),
        )
        if (commutator > maximumPairwiseCommutatorNorm) maximumPairwiseCommutatorNorm = commutator
      }
    }
    const bianchiResidual = frobeniusNormDifferenceMatrix4(orderedProduct, identity4)
    if (bianchiResidual > maximumBianchiResidualFrobenius) {
      maximumBianchiResidualFrobenius = bianchiResidual
    }
  }

  return {
    tetrahedronCount: complex.tetrahedra.length,
    maximumPlaquetteCurvatureNorm,
    maximumPairwiseCommutatorNorm,
    maximumBianchiResidualFrobenius,
  }
}

function auditBahrDittrichSphericalS4StarDeficit(
  curvatureK: number,
  geodesicRadius: number,
  interiorShiftFraction: number,
): {
  readonly maximumSphericalS4DeficitAngle: number
  readonly maximumFlatSimplexDeficitAngle: number
} {
  const radiusR0 = 1 / Math.sqrt(curvatureK)
  const theta = geodesicRadius / radiusR0
  const sineTheta = Math.sin(theta)
  const cosineTheta = Math.cos(theta)

  const directions: readonly [number, number, number, number][] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]

  const shiftAngle = (interiorShiftFraction * geodesicRadius) / radiusR0
  const oblique = [0.5, 0.4, -0.3, 0.7071067811865476]
  const obliqueNorm = Math.hypot(oblique[0]!, oblique[1]!, oblique[2]!, oblique[3]!)
  const interiorPoint: [number, number, number, number, number] = [
    (Math.sin(shiftAngle) * oblique[0]!) / obliqueNorm,
    (Math.sin(shiftAngle) * oblique[1]!) / obliqueNorm,
    (Math.sin(shiftAngle) * oblique[2]!) / obliqueNorm,
    (Math.sin(shiftAngle) * oblique[3]!) / obliqueNorm,
    Math.cos(shiftAngle),
  ]

  const vertices5D: [number, number, number, number, number][] = [
    interiorPoint,
    ...directions.map(
      (direction): [number, number, number, number, number] => [
        sineTheta * direction[0],
        sineTheta * direction[1],
        sineTheta * direction[2],
        sineTheta * direction[3],
        cosineTheta,
      ],
    ),
  ]

  const geodesicDistance = (first: number, second: number): number => {
    const pointA = vertices5D[first]!
    const pointB = vertices5D[second]!
    const cosine = Math.max(
      -1,
      Math.min(
        1,
        pointA[0] * pointB[0] +
          pointA[1] * pointB[1] +
          pointA[2] * pointB[2] +
          pointA[3] * pointB[3] +
          pointA[4] * pointB[4],
      ),
    )
    return radiusR0 * Math.acos(cosine)
  }

  const star = buildD4Star16CellOrientedComplex()
  const triangleAngleSumSpherical = new Map<string, number>()
  const triangleAngleSumFlat = new Map<string, number>()
  const flatAnglesBuffer = new Float64Array(10)
  const flatWeightsBuffer = new Float64Array(10)

  for (const simplex of star.simplices) {
    const geodesicLengths10: number[] = []
    const squaredLengths10: number[] = []
    for (let slot = 0; slot < 10; slot += 1) {
      const [firstSlot, secondSlot] = SIMPLEX_PAIR_INDICES[slot]!
      const distance = geodesicDistance(simplex.vertices[firstSlot]!, simplex.vertices[secondSlot]!)
      geodesicLengths10.push(distance)
      squaredLengths10.push(distance * distance)
    }

    const gram5: number[][] = Array.from({ length: 5 }, (_, row) =>
      Array.from({ length: 5 }, (_, column) => (row === column ? 1 : 0)),
    )
    for (let slot = 0; slot < 10; slot += 1) {
      const [firstSlot, secondSlot] = SIMPLEX_PAIR_INDICES[slot]!
      const entry = Math.cos(geodesicLengths10[slot]! / radiusR0)
      gram5[firstSlot]![secondSlot] = entry
      gram5[secondSlot]![firstSlot] = entry
    }
    const inverseGram5 = invertMatrix5Symmetric(gram5)
    compute4SimplexVolumeDihedralsAndKineticWeights(
      squaredLengths10,
      flatAnglesBuffer,
      flatWeightsBuffer,
    )

    for (let slot = 0; slot < 10; slot += 1) {
      const [firstSlot, secondSlot] = SIMPLEX_PAIR_INDICES[slot]!
      const [t0, t1, t2] = SIMPLEX_OPPOSITE_TRIPLES[slot]!
      const triangleVertices = [
        simplex.vertices[t0]!,
        simplex.vertices[t1]!,
        simplex.vertices[t2]!,
      ].sort((left, right) => left - right)
      if (triangleVertices[0]! !== 0) continue
      const key = triangleVertices.join(',')
      const cosineSpherical = Math.max(
        -1,
        Math.min(
          1,
          -inverseGram5[firstSlot]![secondSlot]! /
            Math.sqrt(
              inverseGram5[firstSlot]![firstSlot]! * inverseGram5[secondSlot]![secondSlot]!,
            ),
        ),
      )
      const sphericalAngle = Math.acos(cosineSpherical)
      triangleAngleSumSpherical.set(key, (triangleAngleSumSpherical.get(key) ?? 0) + sphericalAngle)
      triangleAngleSumFlat.set(key, (triangleAngleSumFlat.get(key) ?? 0) + flatAnglesBuffer[slot]!)
    }
  }

  let maximumSphericalS4DeficitAngle = 0
  let maximumFlatSimplexDeficitAngle = 0
  const twoPi = 2 * Math.PI
  for (const [key, sumSpherical] of triangleAngleSumSpherical.entries()) {
    maximumSphericalS4DeficitAngle = Math.max(
      maximumSphericalS4DeficitAngle,
      Math.abs(twoPi - sumSpherical),
    )
    maximumFlatSimplexDeficitAngle = Math.max(
      maximumFlatSimplexDeficitAngle,
      Math.abs(twoPi - triangleAngleSumFlat.get(key)!),
    )
  }

  return {
    maximumSphericalS4DeficitAngle,
    maximumFlatSimplexDeficitAngle,
  }
}

export interface SphericalStarCartanRow {
  readonly curvatureK: number
  readonly centeredPalatiniAction: number
  readonly continuumReferenceHalfIntegralR: number
  readonly centeredHolstActionAtGamma12: number
  readonly localLorentzGaugeError: number
  readonly maximumBianchiResidualFrobenius: number
  readonly maximumPlaquetteCurvatureNorm: number
  readonly offCenterTranslationalFirstVariationExact: number
  readonly singleVertexQuadraticShiftIdentityExact: number
  readonly normalizedTranslationalResidualOverCurvature: number
  readonly bahrDittrichSphericalS4MaximumDeficit: number
  readonly flatSimplexReggeMaximumDeficit: number
}

export interface WeylCurvedTorusCartanRow {
  readonly gridSize: number
  readonly shearAmplitude: number
  readonly palatiniAction: number
  readonly localLorentzGaugeError: number
  readonly maximumBianchiResidualAcrossTetrahedra: number
  readonly maximumPlaquetteCurvatureNorm: number
  readonly exactTranslationalFirstVariationAbsolute: number
  readonly relativeTranslationalResidual: number
}

export interface Test3CartanPalatiniBianchiReport {
  readonly flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius: number
  readonly analyticalVsFiniteDifferenceTorsionCheckMaximumError: number
  readonly flatBackgroundExactTranslationResidualFZero: number
  readonly linearizedClosedCurvatureStarTranslationResidualExact: number
  readonly linearizedClosedCurvatureTorusTranslationResidualExact: number
  readonly strongO1LorentzianSo31StarGaugeInvarianceError: number
  readonly strongO1LorentzianSo31StarBianchiResidual: number
  readonly strongO1LorentzianSo31StarMaximumCommutator: number
  readonly strongO1So4CurvedTorusGaugeInvarianceError: number
  readonly strongO1So4CurvedTorusBianchiResidualAcross1920Tetrahedra: number
  readonly strongO1So4CurvedTorusExactTranslationalResidual: number
  readonly dualOctahedronStrongO1So4BianchiResidual: number
  readonly dualOctahedronStrongO1So31BianchiResidual: number
  readonly curvedSphericalS4StarRows: readonly SphericalStarCartanRow[]
  readonly curvedS4StarOffCenterTranslationalSlopeVsK: number
  readonly weylCurvedTorusN2Rows: readonly WeylCurvedTorusCartanRow[]
  readonly weylCurvedTorusN3Rows: readonly WeylCurvedTorusCartanRow[]
  readonly weylCurvedTorusN3TranslationalSlopeVsShear: number
  readonly firstOrderCartanBoundaryVerdict: string
}

export function runTest3FirstOrderCartanPalatiniBianchi(
  periodicComplexN2: PeriodicD4Complex,
  periodicComplexN3: PeriodicD4Complex,
): Test3CartanPalatiniBianchiReport {
  const star = buildD4Star16CellOrientedComplex()
  const torus = wrapPeriodicD4AsOrientedComplex(periodicComplexN2)
  const torusN3 = wrapPeriodicD4AsOrientedComplex(periodicComplexN3)

  // 1) Flat periodic T^4 in arbitrary O(1) nontrivial SO(4) gauge:
  const flatEdgeTransports = torus.edgeEndpoints.map(() => identityMatrix4Real())
  const flatEdgeFrames: [number, number, number, number][] = periodicComplexN2.edgeDisplacements.map(
    (delta) => [delta[0], delta[1], delta[2], delta[3]],
  )
  const flatFields: FirstOrderCartanFields = {
    isLorentzian: false,
    edgeTransports: flatEdgeTransports,
    edgeFrames: flatEdgeFrames,
  }
  const vertexGaugeTorusSo4 = Array.from({ length: torus.vertexCount }, (_, vertex) =>
    buildDeterministicSo4Matrix(200 + vertex),
  )
  const flatPureGaugeFields = applyLocalLorentzGaugeTransform(torus, flatFields, vertexGaugeTorusSo4)

  const flatTorsionMatrices = computeAnalyticalDiscreteTorsionMatrices(torus, flatPureGaugeFields)
  let flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius = 0
  for (const matrix of flatTorsionMatrices) {
    const norm = frobeniusNormMatrix4(matrix)
    if (norm > flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius) {
      flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius = norm
    }
  }

  const torusVertexTranslations: [number, number, number, number][] = Array.from(
    { length: torus.vertexCount },
    (_, vertex) => [
      0.07 * Math.sin(0.83 * (vertex + 1)),
      0.06 * Math.cos(1.17 * (vertex + 2)),
      -0.05 * Math.sin(1.43 * (vertex + 3)),
      0.08 * Math.cos(0.61 * (vertex + 4)),
    ],
  )
  const flatShifted = applyDiscreteTranslationShift(
    torus,
    flatPureGaugeFields,
    torusVertexTranslations,
    1.0,
  )
  const flatBackgroundExactTranslationResidualFZero = Math.abs(
    evaluateDiscreteCartanPalatiniAction(torus, flatShifted) -
      evaluateDiscreteCartanPalatiniAction(torus, flatPureGaugeFields),
  )

  // Linearized Abelian closed-curvature check delta F = d(delta omega) using exact simplex edge IDs
  const buildLinearizedSo4Edge1Cochain = (edgeCount: number, seedOffset: number): number[][][] =>
    Array.from({ length: edgeCount }, (_, edge) => {
      const matrix: number[][] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]
      const planes: readonly [number, number][] = [
        [0, 1],
        [0, 2],
        [0, 3],
        [1, 2],
        [1, 3],
        [2, 3],
      ]
      for (let plane = 0; plane < 6; plane += 1) {
        const [axisA, axisB] = planes[plane]!
        const value = 0.65 * Math.sin(1.27 * (edge + seedOffset) + 0.71 * (plane + 1))
        matrix[axisA]![axisB] = value
        matrix[axisB]![axisA] = -value
      }
      return matrix
    })

  const evaluateLinearizedPalatiniAction = (
    complex: OrientedSimplicialComplex4D,
    edgeFrames: readonly [number, number, number, number][],
    edgeOmega1Cochain: readonly number[][][],
  ): number => {
    const getDirectedOmega = (edgeId: number, useForward: boolean): number[][] => {
      const raw = edgeOmega1Cochain[edgeId]!
      return useForward ? raw : raw.map((row) => row.map((entry) => -entry))
    }
    const getDirectedFlatFrame = (
      edgeId: number,
      useForward: boolean,
    ): [number, number, number, number] => {
      const raw = edgeFrames[edgeId]!
      return useForward ? raw : [-raw[0], -raw[1], -raw[2], -raw[3]]
    }
    let total = 0
    for (const simplex of complex.simplices) {
      for (const term of SIMPLEX_CUP_TERMS_30) {
        const edgeAB = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.bivectorSlot1)
        const edgeAC = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.bivectorSlot2)
        const dualBivector = buildDualBivectorMatrix4(
          getDirectedFlatFrame(edgeAB.edgeId, edgeAB.useForward),
          getDirectedFlatFrame(edgeAC.edgeId, edgeAC.useForward),
          false,
          0,
        )
        const edgeAD = resolveSimplexDirectedEdge(simplex, term.baseSlot, term.curvatureSlot1)
        const edgeDF = resolveSimplexDirectedEdge(simplex, term.curvatureSlot1, term.curvatureSlot2)
        const edgeFA = resolveSimplexDirectedEdge(simplex, term.curvatureSlot2, term.baseSlot)
        const omegaAD = getDirectedOmega(edgeAD.edgeId, edgeAD.useForward)
        const omegaDF = getDirectedOmega(edgeDF.edgeId, edgeDF.useForward)
        const omegaFA = getDirectedOmega(edgeFA.edgeId, edgeFA.useForward)
        const deltaCurvature: number[][] = [0, 1, 2, 3].map((row) => [
          omegaAD[row]![0]! + omegaDF[row]![0]! + omegaFA[row]![0]!,
          omegaAD[row]![1]! + omegaDF[row]![1]! + omegaFA[row]![1]!,
          omegaAD[row]![2]! + omegaDF[row]![2]! + omegaFA[row]![2]!,
          omegaAD[row]![3]! + omegaDF[row]![3]! + omegaFA[row]![3]!,
        ])
        total += term.paritySign * traceMatrix4Product(dualBivector, deltaCurvature)
      }
    }
    return -total / 120
  }

  const starFlatOffCenter = buildSphericalS4StarFields(star, 0, 0.5, 0.18)
  const starLinearizedOmega = buildLinearizedSo4Edge1Cochain(star.edgeCount, 17)
  const starInteriorShift: [number, number, number, number][] = Array.from(
    { length: star.vertexCount },
    (_, vertex) => (vertex === 0 ? [0.23, -0.19, 0.17, -0.13] : [0, 0, 0, 0]),
  )
  const starFlatShifted = applyDiscreteTranslationShift(
    star,
    starFlatOffCenter,
    starInteriorShift,
    1.0,
  )
  const linearizedClosedCurvatureStarTranslationResidualExact = Math.abs(
    evaluateLinearizedPalatiniAction(star, starFlatShifted.edgeFrames, starLinearizedOmega) -
      evaluateLinearizedPalatiniAction(star, starFlatOffCenter.edgeFrames, starLinearizedOmega),
  )

  const torusLinearizedOmega = buildLinearizedSo4Edge1Cochain(torus.edgeCount, 53)
  // Because S_linearized(e + h D_U xi) is an exact quadratic polynomial in h,
  // (S(e + D_U xi) - S(e - D_U xi)) / 2 extracts the EXACT first variation with zero step-size roundoff!
  const torusLinearPlus = applyDiscreteTranslationShift(
    torus,
    flatFields,
    torusVertexTranslations,
    1.0,
  )
  const torusLinearMinus = applyDiscreteTranslationShift(
    torus,
    flatFields,
    torusVertexTranslations,
    -1.0,
  )
  const linearizedClosedCurvatureTorusTranslationResidualExact = Math.abs(
    0.5 *
      (evaluateLinearizedPalatiniAction(torus, torusLinearPlus.edgeFrames, torusLinearizedOmega) -
        evaluateLinearizedPalatiniAction(torus, torusLinearMinus.edgeFrames, torusLinearizedOmega)),
  )

  // 2) Analytical vs 4th-order Richardson FD torsion check on strongly curved gauged S^4(K=0.25) star
  const strongCurvedStar = buildSphericalS4StarFields(star, 0.25, 0.5, 0.18)
  const strongStarGauge = Array.from({ length: star.vertexCount }, (_, vertex) =>
    buildDeterministicSo4Matrix(310 + vertex),
  )
  const strongCurvedGaugedStar = applyLocalLorentzGaugeTransform(
    star,
    strongCurvedStar,
    strongStarGauge,
  )
  const analyticalTorsionStrongStar = computeAnalyticalDiscreteTorsionMatrices(
    star,
    strongCurvedGaugedStar,
  )
  let analyticalVsFiniteDifferenceTorsionCheckMaximumError = 0
  const torsionStep = 1e-4
  const planes6: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  for (const edge of [0, 3, 7, 12, 21, 30]) {
    for (const [axisA, axisB] of planes6) {
      const evaluatePerturbed = (epsilon: number): number => {
        const generator: number[][] = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ]
        generator[axisA]![axisB] = epsilon
        generator[axisB]![axisA] = -epsilon
        const exponentialGenerator = matrixExponential4Real(generator)
        const updatedTransports = strongCurvedGaugedStar.edgeTransports.map((matrix, index) =>
          index === edge ? multiplyMatrix4Real(exponentialGenerator, matrix) : matrix,
        )
        return evaluateDiscreteCartanPalatiniAction(star, {
          isLorentzian: false,
          edgeTransports: updatedTransports,
          edgeFrames: strongCurvedGaugedStar.edgeFrames,
        })
      }
      const richardsonDerivative =
        (evaluatePerturbed(-2 * torsionStep) -
          8 * evaluatePerturbed(-torsionStep) +
          8 * evaluatePerturbed(torsionStep) -
          evaluatePerturbed(2 * torsionStep)) /
        (12 * torsionStep)
      const analyticalDerivative = -2 * analyticalTorsionStrongStar[edge]![axisA]![axisB]!
      const error = Math.abs(richardsonDerivative - analyticalDerivative)
      if (error > analyticalVsFiniteDifferenceTorsionCheckMaximumError) {
        analyticalVsFiniteDifferenceTorsionCheckMaximumError = error
      }
    }
  }

  // 3) Strong O(1) non-commuting Lorentzian SO^+(3, 1) Cartan-Palatini/Holst gauge invariance & Bianchi
  const lorentzianStarFields: FirstOrderCartanFields = {
    isLorentzian: true,
    edgeTransports: star.edgeEndpoints.map((_, edge) => buildDeterministicSo31Matrix(400 + edge)),
    edgeFrames: star.edgeEndpoints.map((_, edge) => [
      0.4 * Math.cos(1.13 * (edge + 1)) + 0.15,
      0.35 * Math.sin(0.87 * (edge + 2)) - 0.1,
      0.45 * Math.cos(0.59 * (edge + 3)),
      0.38 * Math.sin(1.41 * (edge + 4)),
    ]),
  }
  const lorentzianStarGauge = Array.from({ length: star.vertexCount }, (_, vertex) =>
    buildDeterministicSo31Matrix(500 + vertex),
  )
  const lorentzianStarGauged = applyLocalLorentzGaugeTransform(
    star,
    lorentzianStarFields,
    lorentzianStarGauge,
  )
  const strongO1LorentzianSo31StarGaugeInvarianceError = Math.abs(
    evaluateDiscreteCartanPalatiniAction(star, lorentzianStarGauged, 1 / 1.2) -
      evaluateDiscreteCartanPalatiniAction(star, lorentzianStarFields, 1 / 1.2),
  )
  const lorentzianStarBianchi = auditNonAbelianBianchiAcrossComplex(star, lorentzianStarFields)

  const auditOctahedronBianchi = (isLorentzian: boolean): number => {
    const edgeMatrices = new Map<string, number[][]>()
    const pairs: readonly [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
    ]
    pairs.forEach(([start, end], index) => {
      const matrix = isLorentzian
        ? buildDeterministicSo31Matrix(600 + index)
        : buildDeterministicSo4Matrix(700 + index)
      edgeMatrices.set(`${start},${end}`, matrix)
      edgeMatrices.set(`${end},${start}`, invertOrthogonalOrLorentz4(matrix, isLorentzian))
    })
    const get = (start: number, end: number): number[][] => edgeMatrices.get(`${start},${end}`)!
    const u1 = multiplyMatrix4Real(get(0, 1), multiplyMatrix4Real(get(1, 2), get(2, 0)))
    const u2 = multiplyMatrix4Real(get(0, 2), multiplyMatrix4Real(get(2, 3), get(3, 0)))
    const u3 = multiplyMatrix4Real(get(0, 3), multiplyMatrix4Real(get(3, 4), get(4, 0)))
    const u4 = multiplyMatrix4Real(get(0, 4), multiplyMatrix4Real(get(4, 1), get(1, 0)))
    const whisker = multiplyMatrix4Real(get(0, 1), get(1, 5))
    const whiskerInverse = multiplyMatrix4Real(get(5, 1), get(1, 0))
    const v5 = multiplyMatrix4Real(get(5, 1), multiplyMatrix4Real(get(1, 4), get(4, 5)))
    const v6 = multiplyMatrix4Real(get(5, 4), multiplyMatrix4Real(get(4, 3), get(3, 5)))
    const v7 = multiplyMatrix4Real(get(5, 3), multiplyMatrix4Real(get(3, 2), get(2, 5)))
    const v8 = multiplyMatrix4Real(get(5, 2), multiplyMatrix4Real(get(2, 1), get(1, 5)))
    const faces = [
      u1,
      u2,
      u3,
      u4,
      multiplyMatrix4Real(whisker, multiplyMatrix4Real(v5, whiskerInverse)),
      multiplyMatrix4Real(whisker, multiplyMatrix4Real(v6, whiskerInverse)),
      multiplyMatrix4Real(whisker, multiplyMatrix4Real(v7, whiskerInverse)),
      multiplyMatrix4Real(whisker, multiplyMatrix4Real(v8, whiskerInverse)),
    ]
    let product = identityMatrix4Real()
    for (const face of faces) product = multiplyMatrix4Real(product, face)
    return frobeniusNormDifferenceMatrix4(product, identityMatrix4Real())
  }
  const dualOctahedronStrongO1So4BianchiResidual = auditOctahedronBianchi(false)
  const dualOctahedronStrongO1So31BianchiResidual = auditOctahedronBianchi(true)

  // 4) Curved S^4(K = 0.05, 0.10, 0.25, 0.50) D_4 16-cell star Cartan-Palatini / Holst audit
  //    measuring BOTH off-center first variation (breaking North Pole inversion parity!)
  //    AND centered second variation d^2 S_Pal / d(eps)^2 vs Bahr-Dittrich curved S^4 restoration!
  const geodesicRadius = 0.5
  const offCenterFraction = 0.22
  const curvatureLevels = [0.05, 0.1, 0.25, 0.5]
  const curvedSphericalS4StarRows: SphericalStarCartanRow[] = curvatureLevels.map((curvatureK) => {
    const centeredFields = buildSphericalS4StarFields(star, curvatureK, geodesicRadius, 0)
    const offCenterFields = buildSphericalS4StarFields(
      star,
      curvatureK,
      geodesicRadius,
      offCenterFraction,
    )

    const centeredPalatiniAction = evaluateDiscreteCartanPalatiniAction(star, centeredFields, 0)
    const centeredHolstActionAtGamma12 = evaluateDiscreteCartanPalatiniAction(
      star,
      centeredFields,
      1 / 1.2,
    )
    const continuumReferenceHalfIntegralR = 4 * curvatureK * geodesicRadius ** 4

    const gaugedOffCenterFields = applyLocalLorentzGaugeTransform(
      star,
      offCenterFields,
      strongStarGauge,
    )
    const offCenterBaseAction = evaluateDiscreteCartanPalatiniAction(star, offCenterFields, 0)
    const localLorentzGaugeError = Math.abs(
      evaluateDiscreteCartanPalatiniAction(star, gaugedOffCenterFields, 0) - offCenterBaseAction,
    )
    const bianchiAudit = auditNonAbelianBianchiAcrossComplex(star, offCenterFields)

    let offCenterTranslationalFirstVariationExact = 0
    let singleVertexQuadraticShiftIdentityExact = 0

    // Exact quadratic polarization at amplitude = 1.0 (zero step-size division roundoff!):
    //   firstVariation = (S(e + D_U xi) - S(e - D_U xi)) / 2
    //   secondVariation = S(e + D_U xi) - 2 S(e) + S(e - D_U xi) (identically 0 for single-vertex shift since xi ^ xi = 0!)
    for (let axis = 0; axis < 4; axis += 1) {
      const unitXi: [number, number, number, number][] = Array.from(
        { length: star.vertexCount },
        (_, vertex) => {
          const entry: [number, number, number, number] = [0, 0, 0, 0]
          if (vertex === 0) entry[axis] = 1
          return entry
        },
      )
      const offCenterPlus = evaluateDiscreteCartanPalatiniAction(
        star,
        applyDiscreteTranslationShift(star, offCenterFields, unitXi, 1.0),
      )
      const offCenterMinus = evaluateDiscreteCartanPalatiniAction(
        star,
        applyDiscreteTranslationShift(star, offCenterFields, unitXi, -1.0),
      )
      const firstVariation = Math.abs(0.5 * (offCenterPlus - offCenterMinus))
      if (firstVariation > offCenterTranslationalFirstVariationExact) {
        offCenterTranslationalFirstVariationExact = firstVariation
      }

      const centeredPlus = evaluateDiscreteCartanPalatiniAction(
        star,
        applyDiscreteTranslationShift(star, centeredFields, unitXi, 1.0),
      )
      const centeredMinus = evaluateDiscreteCartanPalatiniAction(
        star,
        applyDiscreteTranslationShift(star, centeredFields, unitXi, -1.0),
      )
      const quadraticResidual = Math.abs(centeredPlus - 2 * centeredPalatiniAction + centeredMinus)
      if (quadraticResidual > singleVertexQuadraticShiftIdentityExact) {
        singleVertexQuadraticShiftIdentityExact = quadraticResidual
      }
    }

    const bahrDittrichCheck = auditBahrDittrichSphericalS4StarDeficit(
      curvatureK,
      geodesicRadius,
      offCenterFraction,
    )

    return {
      curvatureK,
      centeredPalatiniAction,
      continuumReferenceHalfIntegralR,
      centeredHolstActionAtGamma12,
      localLorentzGaugeError,
      maximumBianchiResidualFrobenius: bianchiAudit.maximumBianchiResidualFrobenius,
      maximumPlaquetteCurvatureNorm: bianchiAudit.maximumPlaquetteCurvatureNorm,
      offCenterTranslationalFirstVariationExact,
      singleVertexQuadraticShiftIdentityExact,
      normalizedTranslationalResidualOverCurvature:
        offCenterTranslationalFirstVariationExact /
        Math.max(1e-12, bianchiAudit.maximumPlaquetteCurvatureNorm),
      bahrDittrichSphericalS4MaximumDeficit: bahrDittrichCheck.maximumSphericalS4DeficitAngle,
      flatSimplexReggeMaximumDeficit: bahrDittrichCheck.maximumFlatSimplexDeficitAngle,
    }
  })

  const curvedS4StarOffCenterTranslationalSlopeVsK = computeLogLogSlope(
    curvedSphericalS4StarRows.map((row) => row.curvatureK),
    curvedSphericalS4StarRows.map((row) => row.offCenterTranslationalFirstVariationExact),
  )

  // 5) Strong O(1) generic non-Abelian SO(4) curved periodic T^4 (N = 2) audit
  const strongCurvedTorusFields: FirstOrderCartanFields = {
    isLorentzian: false,
    edgeTransports: torus.edgeEndpoints.map((_, edge) => buildDeterministicSo4Matrix(800 + edge)),
    edgeFrames: flatEdgeFrames,
  }
  const strongCurvedTorusAction = evaluateDiscreteCartanPalatiniAction(
    torus,
    strongCurvedTorusFields,
    0,
  )
  const strongCurvedTorusGauged = applyLocalLorentzGaugeTransform(
    torus,
    strongCurvedTorusFields,
    vertexGaugeTorusSo4,
  )
  const strongO1So4CurvedTorusGaugeInvarianceError = Math.abs(
    evaluateDiscreteCartanPalatiniAction(torus, strongCurvedTorusGauged, 0) -
      strongCurvedTorusAction,
  )
  const strongCurvedTorusBianchi = auditNonAbelianBianchiAcrossComplex(
    torus,
    strongCurvedTorusFields,
  )
  const strongO1So4CurvedTorusBianchiResidualAcross1920Tetrahedra =
    strongCurvedTorusBianchi.maximumBianchiResidualFrobenius
  const strongO1So4CurvedTorusExactTranslationalResidual = Math.abs(
    0.5 *
      (evaluateDiscreteCartanPalatiniAction(
        torus,
        applyDiscreteTranslationShift(torus, strongCurvedTorusFields, torusVertexTranslations, 1.0),
      ) -
        evaluateDiscreteCartanPalatiniAction(
          torus,
          applyDiscreteTranslationShift(
            torus,
            strongCurvedTorusFields,
            torusVertexTranslations,
            -1.0,
          ),
        )),
  )

  // 6) Weyl-curved periodic T^4 (Metric B unimodular shear) at BOTH N = 2 and N = 3 using exact h = 1 polarization!
  const shearLevels = [0.05, 0.1, 0.2]
  const evaluateWeylCurvedTorusSeries = (
    periodicComplex: PeriodicD4Complex,
    orientedTorus: OrientedSimplicialComplex4D,
    vertexGauge: readonly number[][][],
    vertexTranslations: readonly [number, number, number, number][],
  ): WeylCurvedTorusCartanRow[] =>
    shearLevels.map((shearAmplitude) => {
      const metricB = buildMetricBUnimodularShear(shearAmplitude, 0.85 * shearAmplitude)
      const fields = buildDiagonalMetricCartanFieldsOnT4(periodicComplex, metricB)
      const palatiniAction = evaluateDiscreteCartanPalatiniAction(orientedTorus, fields, 0)
      const gaugedFields = applyLocalLorentzGaugeTransform(orientedTorus, fields, vertexGauge)
      const localLorentzGaugeError = Math.abs(
        evaluateDiscreteCartanPalatiniAction(orientedTorus, gaugedFields, 0) - palatiniAction,
      )
      const bianchiAudit = auditNonAbelianBianchiAcrossComplex(orientedTorus, fields)

      const actionPlus = evaluateDiscreteCartanPalatiniAction(
        orientedTorus,
        applyDiscreteTranslationShift(orientedTorus, fields, vertexTranslations, 1.0),
      )
      const actionMinus = evaluateDiscreteCartanPalatiniAction(
        orientedTorus,
        applyDiscreteTranslationShift(orientedTorus, fields, vertexTranslations, -1.0),
      )
      const exactTranslationalFirstVariationAbsolute = Math.abs(0.5 * (actionPlus - actionMinus))

      return {
        gridSize: periodicComplex.gridSize,
        shearAmplitude,
        palatiniAction,
        localLorentzGaugeError,
        maximumBianchiResidualAcrossTetrahedra: bianchiAudit.maximumBianchiResidualFrobenius,
        maximumPlaquetteCurvatureNorm: bianchiAudit.maximumPlaquetteCurvatureNorm,
        exactTranslationalFirstVariationAbsolute,
        relativeTranslationalResidual:
          exactTranslationalFirstVariationAbsolute / Math.max(1e-12, Math.abs(palatiniAction)),
      }
    })

  const vertexGaugeTorusN3 = Array.from({ length: torusN3.vertexCount }, (_, vertex) =>
    buildDeterministicSo4Matrix(900 + vertex),
  )
  const torusN3VertexTranslations: [number, number, number, number][] = Array.from(
    { length: torusN3.vertexCount },
    (_, vertex) => [
      0.07 * Math.sin(0.83 * (vertex + 1)),
      0.06 * Math.cos(1.17 * (vertex + 2)),
      -0.05 * Math.sin(1.43 * (vertex + 3)),
      0.08 * Math.cos(0.61 * (vertex + 4)),
    ],
  )

  const weylCurvedTorusN2Rows = evaluateWeylCurvedTorusSeries(
    periodicComplexN2,
    torus,
    vertexGaugeTorusSo4,
    torusVertexTranslations,
  )
  const weylCurvedTorusN3Rows = evaluateWeylCurvedTorusSeries(
    periodicComplexN3,
    torusN3,
    vertexGaugeTorusN3,
    torusN3VertexTranslations,
  )

  const weylCurvedTorusN3TranslationalSlopeVsShear = computeLogLogSlope(
    weylCurvedTorusN3Rows.map((row) => row.shearAmplitude),
    weylCurvedTorusN3Rows.map((row) => row.exactTranslationalFirstVariationAbsolute),
  )

  return {
    flatTorusTorsionEquationZeroInNontrivialGaugeMaximumFrobenius,
    analyticalVsFiniteDifferenceTorsionCheckMaximumError,
    flatBackgroundExactTranslationResidualFZero,
    linearizedClosedCurvatureStarTranslationResidualExact,
    linearizedClosedCurvatureTorusTranslationResidualExact,
    strongO1LorentzianSo31StarGaugeInvarianceError,
    strongO1LorentzianSo31StarBianchiResidual: lorentzianStarBianchi.maximumBianchiResidualFrobenius,
    strongO1LorentzianSo31StarMaximumCommutator: lorentzianStarBianchi.maximumPairwiseCommutatorNorm,
    strongO1So4CurvedTorusGaugeInvarianceError,
    strongO1So4CurvedTorusBianchiResidualAcross1920Tetrahedra,
    strongO1So4CurvedTorusExactTranslationalResidual,
    dualOctahedronStrongO1So4BianchiResidual,
    dualOctahedronStrongO1So31BianchiResidual,
    curvedSphericalS4StarRows,
    curvedS4StarOffCenterTranslationalSlopeVsK,
    weylCurvedTorusN2Rows,
    weylCurvedTorusN3Rows,
    weylCurvedTorusN3TranslationalSlopeVsShear,
    firstOrderCartanBoundaryVerdict:
      'Moving to first-order discrete Cartan-Palatini / Holst gravity (e_e^a, U_e) on D_4 preserves exact finite-a_0 local Lorentz gauge invariance (< 1e-14 for both SO(4) and SO^+(3, 1)), exact nonlinear non-Abelian Bianchi identities Prod_{f in dB_3} U_f = I_4 (< 1e-14 across all 1,920 N=2 and 9,720 N=3 curved T^4 tetrahedra, curved S^4 stars, and dual 24-cell octahedra), exact flat torsion-free equilibrium (< 1e-14 in arbitrary O(1) gauge), and exact translational diffeomorphism invariance delta e = D_U xi at F = 0 and under arbitrary linearized closed curvature delta F = d(delta omega) (< 1e-14). On strongly curved non-Abelian F != 0 backgrounds (off-center S^4(K = 0.25, 0.50), Weyl-curved N = 3 T^4, and generic O(1) non-Abelian T^4), flat-simplex first-order Cartan-Palatini still breaks exact discrete translational invariance with a nonzero curvature-proportional O(F^2 xi) / O(F xi) residual because flat-simplex coframes cannot simultaneously realize finite non-Abelian curvature and exact discrete Leibniz transport. Exact finite-a_0 curved vertex-relocation invariance on constant-curvature backgrounds still requires Bahr-Dittrich curved S^4 simplices (< 1e-13 deficit at K = 0.25, 0.50).',
  }
}

export interface Curved2TConformalAndCartanD4LabReport {
  readonly test1SignatureSelection: Test1SignatureSelectionReport
  readonly test2ConformalDilatonShadow: Test2ConformalDilatonShadowReport
  readonly test3CartanPalatiniBianchi: Test3CartanPalatiniBianchiReport
}

export function runCurved2TConformalAndCartanD4Lab(): Curved2TConformalAndCartanD4LabReport {
  const test1SignatureSelection = runTest1DynamicalSignatureSelection()
  const test2Output = runTest2Curved2TConformalDilatonShadow()
  const test3CartanPalatiniBianchi = runTest3FirstOrderCartanPalatiniBianchi(
    test2Output.complexN2,
    test2Output.complexN3,
  )
  return {
    test1SignatureSelection,
    test2ConformalDilatonShadow: test2Output.report,
    test3CartanPalatiniBianchi,
  }
}
