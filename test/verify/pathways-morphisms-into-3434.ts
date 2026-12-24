// Deterministic Verification Lab: Pathways and Exact Morphisms Into {3, 4, 3, 4}.
// Zero PRNGs, zero timestamps, zero silent clamps, exact BigInt algebraic arithmetic,
// dual-method cross-checks, step-convergence guards, and paired negative controls.

// ============================================================================
// Single-Source Conventions & Constants
// ============================================================================
// Metric on R^{4,1}: <(x0, x1, x2, x3, t), (y0, y1, y2, y3, s)> = sum(xi * yi) - t * s
// Signature: (4, 1) with metric diagonal (+1, +1, +1, +1, -1).
// Basepoint in H^4 = { x in R^{4,1} : <x, x> = -1, x_4 > 0 } is c0 = (0, 0, 0, 0, 1).
// Outward wall normal n_a(lambda) = (r_a, lambda) satisfies <n_a(lambda), c0> = -lambda <= 0.
// Interior dihedral angle theta between intersecting outward unit normals u_a, u_b satisfies:
//   cos(theta) = -<u_a, u_b> = -<n_a, n_b> / sqrt(<n_a, n_a> * <n_b, n_b>).
// When -<u_a, u_b> > 1, walls are ultra-parallel with hyperbolic distance arcosh(-<u_a, u_b>).

const METRIC_41: readonly [number, number, number, number, number] = [1, 1, 1, 1, -1]
const METRIC_41_BIGINT: readonly [bigint, bigint, bigint, bigint, bigint] = [1n, 1n, 1n, 1n, -1n]
const FLOAT_TOLERANCE = 1e-11
const DERIVATIVE_STEP = 1e-4
const GRID_COARSE = 200
const GRID_FINE = 400
const BFS_MAX_DEPTH = 3
const CHEBYSHEV_MAX_STEP = 10

type Vector4 = readonly [number, number, number, number]
type Vector5 = readonly [number, number, number, number, number]
type Matrix5 = readonly [Vector5, Vector5, Vector5, Vector5, Vector5]
type BigVector5 = readonly [bigint, bigint, bigint, bigint, bigint]
type BigMatrix = readonly (readonly bigint[])[]

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`)
  }
}

function getAt<T>(items: readonly T[], index: number, label: string): T {
  assert(index >= 0 && index < items.length, `${label}: index ${index} out of bounds [0, ${items.length})`)
  return items[index]!
}

function getCell<T>(matrix: readonly (readonly T[])[], row: number, column: number, label: string): T {
  return getAt(getAt(matrix, row, `${label}[row]`), column, `${label}[col]`)
}

// ============================================================================
// Exact BigInt Linear Algebra (Bareiss Det, Rational Inverse, Smith Normal Form)
// ============================================================================
function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value
}

function gcdBigInt(left: bigint, right: bigint): bigint {
  let a = absBigInt(left)
  let b = absBigInt(right)
  while (b !== 0n) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

function bareissDeterminant(matrix: BigMatrix): bigint {
  const dimension = matrix.length
  assert(dimension > 0, 'bareissDeterminant requires non-empty square matrix')
  const working: bigint[][] = matrix.map((row, rowIndex) => {
    assert(row.length === dimension, `bareissDeterminant row ${rowIndex} length mismatch`)
    return [...row]
  })
  let sign = 1n
  let previousPivot = 1n

  for (let k = 0; k < dimension - 1; k++) {
    let pivotRow = -1
    for (let row = k; row < dimension; row++) {
      if (getAt(getAt(working, row, 'bareiss'), k, 'bareiss') !== 0n) {
        pivotRow = row
        break
      }
    }
    if (pivotRow === -1) {
      return 0n
    }
    if (pivotRow !== k) {
      const tempRow = getAt(working, k, 'bareiss')
      working[k] = getAt(working, pivotRow, 'bareiss')
      working[pivotRow] = tempRow
      sign = -sign
    }
    const pivot = getAt(getAt(working, k, 'bareiss'), k, 'bareiss')
    for (let row = k + 1; row < dimension; row++) {
      const rowData = getAt(working, row, 'bareiss')
      const pivotRowData = getAt(working, k, 'bareiss')
      const factor = getAt(rowData, k, 'bareiss')
      for (let column = k + 1; column < dimension; column++) {
        const numerator = getAt(rowData, column, 'bareiss') * pivot - factor * getAt(pivotRowData, column, 'bareiss')
        assert(numerator % previousPivot === 0n, `Bareiss exact divisibility violated at (${k}, ${row}, ${column})`)
        rowData[column] = numerator / previousPivot
      }
      rowData[k] = 0n
    }
    previousPivot = pivot
  }
  return sign * getAt(getAt(working, dimension - 1, 'bareiss'), dimension - 1, 'bareiss')
}

interface ExactRational {
  readonly numerator: bigint
  readonly denominator: bigint
}

function makeRational(numerator: bigint, denominator = 1n): ExactRational {
  assert(denominator !== 0n, 'ExactRational zero denominator')
  if (numerator === 0n) {
    return { numerator: 0n, denominator: 1n }
  }
  const sign = denominator < 0n ? -1n : 1n
  const divisor = gcdBigInt(numerator, denominator)
  return {
    numerator: (sign * numerator) / divisor,
    denominator: (sign * denominator) / divisor,
  }
}

function rationalSub(left: ExactRational, right: ExactRational): ExactRational {
  return makeRational(
    left.numerator * right.denominator - right.numerator * left.denominator,
    left.denominator * right.denominator
  )
}

function rationalMul(left: ExactRational, right: ExactRational): ExactRational {
  return makeRational(left.numerator * right.numerator, left.denominator * right.denominator)
}

function rationalDiv(left: ExactRational, right: ExactRational): ExactRational {
  assert(right.numerator !== 0n, 'ExactRational division by zero')
  return makeRational(left.numerator * right.denominator, left.denominator * right.numerator)
}

function invertUnimodularBigMatrix(matrix: BigMatrix): bigint[][] {
  const dimension = matrix.length
  const augmented: ExactRational[][] = []
  for (let row = 0; row < dimension; row++) {
    const augRow: ExactRational[] = []
    for (let column = 0; column < dimension; column++) {
      augRow.push(makeRational(getCell(matrix, row, column, 'invert')))
    }
    for (let column = 0; column < dimension; column++) {
      augRow.push(makeRational(row === column ? 1n : 0n))
    }
    augmented.push(augRow)
  }

  for (let pivotColumn = 0; pivotColumn < dimension; pivotColumn++) {
    let pivotRow = -1
    for (let row = pivotColumn; row < dimension; row++) {
      if (getAt(getAt(augmented, row, 'inv'), pivotColumn, 'inv').numerator !== 0n) {
        pivotRow = row
        break
      }
    }
    assert(pivotRow !== -1, `invertUnimodularBigMatrix singular at column ${pivotColumn}`)
    if (pivotRow !== pivotColumn) {
      const temp = getAt(augmented, pivotColumn, 'inv')
      augmented[pivotColumn] = getAt(augmented, pivotRow, 'inv')
      augmented[pivotRow] = temp
    }
    const activeRow = getAt(augmented, pivotColumn, 'inv')
    const pivotValue = getAt(activeRow, pivotColumn, 'inv')
    for (let column = 0; column < 2 * dimension; column++) {
      activeRow[column] = rationalDiv(getAt(activeRow, column, 'inv'), pivotValue)
    }
    for (let row = 0; row < dimension; row++) {
      if (row === pivotColumn) continue
      const targetRow = getAt(augmented, row, 'inv')
      const factor = getAt(targetRow, pivotColumn, 'inv')
      if (factor.numerator === 0n) continue
      for (let column = 0; column < 2 * dimension; column++) {
        targetRow[column] = rationalSub(
          getAt(targetRow, column, 'inv'),
          rationalMul(factor, getAt(activeRow, column, 'inv'))
        )
      }
    }
  }

  const inverse: bigint[][] = []
  for (let row = 0; row < dimension; row++) {
    const invRow: bigint[] = []
    const augRow = getAt(augmented, row, 'inv')
    for (let column = 0; column < dimension; column++) {
      const entry = getAt(augRow, dimension + column, 'inv')
      assert(entry.denominator === 1n, `Unimodular inverse expected denominator 1, got ${entry.denominator}`)
      invRow.push(entry.numerator)
    }
    inverse.push(invRow)
  }
  return inverse
}

function multiplyBigMatrices(left: BigMatrix, right: BigMatrix): bigint[][] {
  const rows = left.length
  const inner = getAt(left, 0, 'mulLeft').length
  assert(right.length === inner, `multiplyBigMatrices inner mismatch ${inner} vs ${right.length}`)
  const columns = getAt(right, 0, 'mulRight').length
  const product: bigint[][] = []
  for (let row = 0; row < rows; row++) {
    const outRow: bigint[] = []
    const leftRow = getAt(left, row, 'mulLeft')
    for (let column = 0; column < columns; column++) {
      let sum = 0n
      for (let k = 0; k < inner; k++) {
        sum += getAt(leftRow, k, 'mulLeft') * getCell(right, k, column, 'mulRight')
      }
      outRow.push(sum)
    }
    product.push(outRow)
  }
  return product
}

function transposeBigMatrix(matrix: BigMatrix): bigint[][] {
  const rows = matrix.length
  const columns = getAt(matrix, 0, 'transpose').length
  const transposed: bigint[][] = []
  for (let column = 0; column < columns; column++) {
    const outRow: bigint[] = []
    for (let row = 0; row < rows; row++) {
      outRow.push(getCell(matrix, row, column, 'transpose'))
    }
    transposed.push(outRow)
  }
  return transposed
}

function identityBigMatrix(dimension: number): bigint[][] {
  const result: bigint[][] = []
  for (let row = 0; row < dimension; row++) {
    const outRow: bigint[] = []
    for (let column = 0; column < dimension; column++) {
      outRow.push(row === column ? 1n : 0n)
    }
    result.push(outRow)
  }
  return result
}

function bigMatricesEqual(left: BigMatrix, right: BigMatrix): boolean {
  if (left.length !== right.length) return false
  for (let row = 0; row < left.length; row++) {
    const leftRow = getAt(left, row, 'eqLeft')
    const rightRow = getAt(right, row, 'eqRight')
    if (leftRow.length !== rightRow.length) return false
    for (let column = 0; column < leftRow.length; column++) {
      if (getAt(leftRow, column, 'eqLeft') !== getAt(rightRow, column, 'eqRight')) {
        return false
      }
    }
  }
  return true
}

function blockDiagonalBigMatrices(blocks: readonly BigMatrix[]): bigint[][] {
  let totalDimension = 0
  for (const block of blocks) {
    totalDimension += block.length
  }
  const combined: bigint[][] = Array.from({ length: totalDimension }, () =>
    Array.from({ length: totalDimension }, () => 0n)
  )
  let offset = 0
  for (const block of blocks) {
    const size = block.length
    for (let row = 0; row < size; row++) {
      const targetRow = getAt(combined, offset + row, 'blockDiag')
      for (let column = 0; column < size; column++) {
        targetRow[offset + column] = getCell(block, row, column, 'blockDiag')
      }
    }
    offset += size
  }
  return combined
}

// Compute exact invariant factors of an integer matrix via Smith Normal Form.
// For a column-basis matrix B in Z^{ambient x rank}, the sublattice is primitive iff all invariant factors equal 1n.
function smithInvariantFactors(matrix: BigMatrix): bigint[] {
  const rowCount = matrix.length
  const colCount = getAt(matrix, 0, 'snf').length
  const working: bigint[][] = matrix.map((row) => [...row])
  const limit = Math.min(rowCount, colCount)
  const factors: bigint[] = []

  for (let k = 0; k < limit; k++) {
    let guardIterations = 0
    while (true) {
      guardIterations++
      assert(guardIterations < 5000, `Smith Normal Form exceeded iteration guard at step ${k}`)

      let bestRow = -1
      let bestCol = -1
      let bestAbs = -1n
      for (let row = k; row < rowCount; row++) {
        const rowData = getAt(working, row, 'snf')
        for (let col = k; col < colCount; col++) {
          const val = absBigInt(getAt(rowData, col, 'snf'))
          if (val !== 0n && (bestAbs === -1n || val < bestAbs)) {
            bestAbs = val
            bestRow = row
            bestCol = col
          }
        }
      }
      if (bestRow === -1) {
        return factors
      }
      if (bestRow !== k) {
        const tempRow = getAt(working, k, 'snf')
        working[k] = getAt(working, bestRow, 'snf')
        working[bestRow] = tempRow
      }
      if (bestCol !== k) {
        for (let row = 0; row < rowCount; row++) {
          const rowData = getAt(working, row, 'snf')
          const tempVal = getAt(rowData, k, 'snf')
          rowData[k] = getAt(rowData, bestCol, 'snf')
          rowData[bestCol] = tempVal
        }
      }
      const pivotRowData = getAt(working, k, 'snf')
      if (getAt(pivotRowData, k, 'snf') < 0n) {
        for (let col = k; col < colCount; col++) {
          pivotRowData[col] = -getAt(pivotRowData, col, 'snf')
        }
      }
      const pivot = getAt(pivotRowData, k, 'snf')
      assert(pivot > 0n, 'Smith Normal Form pivot must be positive')

      let cleared = true
      for (let row = k + 1; row < rowCount; row++) {
        const rowData = getAt(working, row, 'snf')
        const entry = getAt(rowData, k, 'snf')
        if (entry !== 0n) {
          const quotient = entry / pivot
          for (let col = k; col < colCount; col++) {
            rowData[col] = getAt(rowData, col, 'snf') - quotient * getAt(pivotRowData, col, 'snf')
          }
          if (getAt(rowData, k, 'snf') !== 0n) {
            cleared = false
          }
        }
      }
      for (let col = k + 1; col < colCount; col++) {
        const entry = getAt(pivotRowData, col, 'snf')
        if (entry !== 0n) {
          const quotient = entry / pivot
          for (let row = k; row < rowCount; row++) {
            const rowData = getAt(working, row, 'snf')
            rowData[col] = getAt(rowData, col, 'snf') - quotient * getAt(rowData, k, 'snf')
          }
          if (getAt(pivotRowData, col, 'snf') !== 0n) {
            cleared = false
          }
        }
      }
      if (!cleared) {
        continue
      }

      let indivisibleRow = -1
      for (let row = k + 1; row < rowCount && indivisibleRow === -1; row++) {
        const rowData = getAt(working, row, 'snf')
        for (let col = k + 1; col < colCount; col++) {
          if (getAt(rowData, col, 'snf') % pivot !== 0n) {
            indivisibleRow = row
            break
          }
        }
      }
      if (indivisibleRow !== -1) {
        const badRow = getAt(working, indivisibleRow, 'snf')
        for (let col = k; col < colCount; col++) {
          pivotRowData[col] = getAt(pivotRowData, col, 'snf') + getAt(badRow, col, 'snf')
        }
        continue
      }

      factors.push(pivot)
      break
    }
  }
  return factors
}

// Dual-method symmetric eigenvalue signature & determinant via cyclic Jacobi sweeps.
function symmetricEigenvaluesJacobi(gramMatrix: BigMatrix): number[] {
  const dimension = gramMatrix.length
  const mat: number[][] = gramMatrix.map((row) => row.map((entry) => Number(entry)))
  const maxSweeps = 40

  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let offDiagonalMax = 0
    for (let p = 0; p < dimension; p++) {
      for (let q = p + 1; q < dimension; q++) {
        const apq = getCell(mat, p, q, 'jacobi')
        if (Math.abs(apq) > offDiagonalMax) {
          offDiagonalMax = Math.abs(apq)
        }
      }
    }
    if (offDiagonalMax < 1e-13) {
      break
    }
    for (let p = 0; p < dimension; p++) {
      for (let q = p + 1; q < dimension; q++) {
        const apq = getCell(mat, p, q, 'jacobi')
        if (Math.abs(apq) < 1e-15) continue
        const app = getCell(mat, p, p, 'jacobi')
        const aqq = getCell(mat, q, q, 'jacobi')
        const tau = (aqq - app) / (2 * apq)
        const t = tau >= 0
          ? 1 / (tau + Math.sqrt(1 + tau * tau))
          : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const cosine = 1 / Math.sqrt(1 + t * t)
        const sine = t * cosine

        const rowP = getAt(mat, p, 'jacobi')
        const rowQ = getAt(mat, q, 'jacobi')
        rowP[p] = app - t * apq
        rowQ[q] = aqq + t * apq
        rowP[q] = 0
        rowQ[p] = 0

        for (let r = 0; r < dimension; r++) {
          if (r === p || r === q) continue
          const arp = getCell(mat, r, p, 'jacobi')
          const arq = getCell(mat, r, q, 'jacobi')
          const newArp = cosine * arp - sine * arq
          const newArq = sine * arp + cosine * arq
          const rowR = getAt(mat, r, 'jacobi')
          rowR[p] = newArp
          rowP[r] = newArp
          rowR[q] = newArq
          rowQ[r] = newArq
        }
      }
    }
  }

  let finalOffDiag = 0
  const eigenvalues: number[] = []
  for (let row = 0; row < dimension; row++) {
    eigenvalues.push(getCell(mat, row, row, 'jacobi'))
    for (let col = row + 1; col < dimension; col++) {
      finalOffDiag = Math.max(finalOffDiag, Math.abs(getCell(mat, row, col, 'jacobi')))
    }
  }
  assert(finalOffDiag < 1e-11, `Jacobi diagonalization did not converge (max off-diag ${finalOffDiag})`)
  return eigenvalues.sort((left, right) => right - left)
}

function verifySignatureAndDeterminant(
  gramMatrix: BigMatrix,
  expectedDeterminant: bigint,
  expectedPositive: number,
  expectedNegative: number,
  label: string
): { exactDeterminant: bigint; positiveCount: number; negativeCount: number; determinantRelError: number } {
  const exactDeterminant = bareissDeterminant(gramMatrix)
  assert(
    exactDeterminant === expectedDeterminant,
    `${label}: exact Bareiss determinant expected ${expectedDeterminant}, got ${exactDeterminant}`
  )
  const eigenvalues = symmetricEigenvaluesJacobi(gramMatrix)
  let positiveCount = 0
  let negativeCount = 0
  let eigenProduct = 1
  for (const eigenvalue of eigenvalues) {
    assert(Math.abs(eigenvalue) > 1e-9, `${label}: unexpected near-zero eigenvalue ${eigenvalue}`)
    if (eigenvalue > 0) positiveCount++
    else negativeCount++
    eigenProduct *= eigenvalue
  }
  assert(
    positiveCount === expectedPositive && negativeCount === expectedNegative,
    `${label}: signature expected (${expectedPositive}, ${expectedNegative}), got (${positiveCount}, ${negativeCount})`
  )
  const determinantRelError = Math.abs(eigenProduct - Number(exactDeterminant)) / Math.max(1, Math.abs(Number(exactDeterminant)))
  assert(
    determinantRelError < 1e-9,
    `${label}: Jacobi eigenvalue product ${eigenProduct} disagrees with exact det ${exactDeterminant} (relErr ${determinantRelError})`
  )
  return { exactDeterminant, positiveCount, negativeCount, determinantRelError }
}

// Exact bounded Fincke-Pohst Cholesky enumeration of all integer vectors with v^T G v = 2.
function countNormTwoRoots(positiveDefiniteGram: BigMatrix): number {
  const dimension = positiveDefiniteGram.length
  const lower: number[][] = Array.from({ length: dimension }, () => Array.from({ length: dimension }, () => 0))
  for (let i = 0; i < dimension; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = Number(getCell(positiveDefiniteGram, i, j, 'cholesky'))
      for (let k = 0; k < j; k++) {
        sum -= getCell(lower, i, k, 'cholesky') * getCell(lower, j, k, 'cholesky')
      }
      if (i === j) {
        assert(sum > 1e-12, `countNormTwoRoots: Gram matrix not positive-definite at diagonal ${i}`)
        getAt(lower, i, 'cholesky')[j] = Math.sqrt(sum)
      } else {
        getAt(lower, i, 'cholesky')[j] = sum / getCell(lower, j, j, 'cholesky')
      }
    }
  }
  // Upper triangular R = L^T so v^T G v = ||R v||^2.
  const upper: number[][] = Array.from({ length: dimension }, (_, row) =>
    Array.from({ length: dimension }, (_, col) => (col >= row ? getCell(lower, col, row, 'upper') : 0))
  )

  const coords: bigint[] = Array.from({ length: dimension }, () => 0n)
  let rootCount = 0

  function search(level: number, accumulatedSq: number): void {
    if (level < 0) {
      let exactNorm = 0n
      for (let row = 0; row < dimension; row++) {
        const cr = getAt(coords, row, 'root')
        if (cr === 0n) continue
        for (let col = 0; col < dimension; col++) {
          const cc = getAt(coords, col, 'root')
          if (cc === 0n) continue
          exactNorm += cr * cc * getCell(positiveDefiniteGram, row, col, 'root')
        }
      }
      if (exactNorm === 2n) {
        rootCount++
      }
      return
    }

    const remaining = 2.0 + 1e-7 - accumulatedSq
    if (remaining < 0) return
    const diag = getCell(upper, level, level, 'search')
    let shift = 0
    for (let col = level + 1; col < dimension; col++) {
      shift += getCell(upper, level, col, 'search') * Number(getAt(coords, col, 'search'))
    }
    const radius = Math.sqrt(remaining)
    const minInteger = Math.floor((-radius - shift) / diag) - 1
    const maxInteger = Math.ceil((radius - shift) / diag) + 1
    for (let value = minInteger; value <= maxInteger; value++) {
      const residual = diag * value + shift
      const nextSq = accumulatedSq + residual * residual
      if (nextSq <= 2.0 + 1e-6) {
        coords[level] = BigInt(value)
        search(level - 1, nextSq)
      }
    }
    coords[level] = 0n
  }

  search(dimension - 1, 0)
  return rootCount
}

// ============================================================================
// Floating-Point R^{4,1} Helpers (Section 1)
// ============================================================================
function generateD4Roots(): Vector4[] {
  const roots: Vector4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const signI of [1, -1]) {
        for (const signJ of [1, -1]) {
          const vec: [number, number, number, number] = [0, 0, 0, 0]
          vec[i] = signI
          vec[j] = signJ
          roots.push(vec)
        }
      }
    }
  }
  assert(roots.length === 24, `Expected 24 D4 roots, got ${roots.length}`)
  return roots
}

function generate24CellVertices(lambda: number): Vector4[] {
  const vertices: Vector4[] = []
  for (let i = 0; i < 4; i++) {
    for (const sign of [1, -1]) {
      const vec: [number, number, number, number] = [0, 0, 0, 0]
      vec[i] = sign * lambda
      vertices.push(vec)
    }
  }
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          vertices.push([0.5 * s0 * lambda, 0.5 * s1 * lambda, 0.5 * s2 * lambda, 0.5 * s3 * lambda])
        }
      }
    }
  }
  assert(vertices.length === 24, `Expected 24 24-cell vertices, got ${vertices.length}`)
  return vertices
}

function dot4(left: Vector4, right: Vector4): number {
  return left[0] * right[0] + left[1] * right[1] + left[2] * right[2] + left[3] * right[3]
}

function dot41(left: Vector5, right: Vector5): number {
  return left[0] * right[0] + left[1] * right[1] + left[2] * right[2] + left[3] * right[3] - left[4] * right[4]
}

function reflectionMatrix41(normal: Vector5): Matrix5 {
  const normSquared = dot41(normal, normal)
  assert(normSquared > 1e-12, `reflectionMatrix41 requires spacelike normal, got <n,n> = ${normSquared}`)
  const factor = 2 / normSquared
  const rows: Vector5[] = []
  for (let row = 0; row < 5; row++) {
    const outRow: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let col = 0; col < 5; col++) {
      const delta = row === col ? 1 : 0
      outRow[col] = delta - factor * normal[row]! * normal[col]! * METRIC_41[col]!
    }
    rows.push(outRow)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function multiplyMatrix5(left: Matrix5, right: Matrix5): Matrix5 {
  const rows: Vector5[] = []
  for (let row = 0; row < 5; row++) {
    const outRow: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    for (let col = 0; col < 5; col++) {
      let sum = 0
      for (let k = 0; k < 5; k++) {
        sum += left[row]![k]! * right[k]![col]!
      }
      outRow[col] = sum
    }
    rows.push(outRow)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!, rows[4]!]
}

function multiplyMatrix5Vector5(matrix: Matrix5, vector: Vector5): Vector5 {
  const out: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  for (let row = 0; row < 5; row++) {
    let sum = 0
    for (let col = 0; col < 5; col++) {
      sum += matrix[row]![col]! * vector[col]!
    }
    out[row] = sum
  }
  return out
}

function traceMatrix5(matrix: Matrix5): number {
  return matrix[0][0] + matrix[1][1] + matrix[2][2] + matrix[3][3] + matrix[4][4]
}

function frobeniusDistanceToIdentity5(matrix: Matrix5): number {
  let sumSq = 0
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const target = row === col ? 1 : 0
      const diff = matrix[row]![col]! - target
      sumSq += diff * diff
    }
  }
  return Math.sqrt(sumSq)
}

function matrix5Power(matrix: Matrix5, exponent: number): Matrix5 {
  assert(exponent >= 1 && Number.isInteger(exponent), `matrix5Power expects positive integer, got ${exponent}`)
  let current = matrix
  for (let step = 1; step < exponent; step++) {
    current = multiplyMatrix5(current, matrix)
  }
  return current
}

// ============================================================================
// SECTION 1: 1-Parameter Negative-Curvature Switch lambda in [0, sqrt(2))
// ============================================================================
interface SwitchBenchmarkRow {
  readonly lambda: number
  readonly normSquared: number
  readonly adjacentInner: number
  readonly gramRatio: number
  readonly vertexRadiusSquared: number
  readonly regime: string
  readonly dihedralDegrees: number | null
  readonly ridgeValence: number | null
  readonly ultraParallelDistance: number | null
  readonly distOrder2: number
  readonly distOrder3: number
}

function dihedralAngleAnalytic(lambda: number): number {
  const lambdaSq = lambda * lambda
  assert(lambda >= 0 && lambdaSq < 1.5, `dihedralAngleAnalytic domain requires 0 <= lambda < sqrt(3/2), got ${lambda}`)
  const cosTheta = (lambdaSq - 1) / (2 - lambdaSq)
  assert(cosTheta >= -1 && cosTheta <= 1, `cos(theta) out of [-1, 1]: ${cosTheta}`)
  return Math.acos(cosTheta)
}

function dihedralDerivativeAnalytic(lambda: number): number {
  const lambdaSq = lambda * lambda
  assert(lambda >= 0 && lambdaSq < 1.5, `dihedralDerivativeAnalytic domain requires 0 <= lambda < sqrt(3/2)`)
  return -(2 * lambda) / ((2 - lambdaSq) * Math.sqrt(3 - 2 * lambdaSq))
}

function runSection1CurvatureSwitch(): {
  readonly benchmarks: SwitchBenchmarkRow[]
  readonly minDistOrder2OnOpenInterval: number
  readonly minDistOrder3OnOpenInterval: number
  readonly maxTraceErrorOnGrid: number
  readonly maxDerivativeCrossCheckError: number
  readonly integralErrorCoarse: number
  readonly integralErrorFine: number
  readonly convergenceOrder: number
  readonly oppositeWarpFactorAnalytic: number
  readonly oppositeEigenvaluePowerIter: number
  readonly oppositeEigenvalueRelError: number
  readonly hypercubeIdealCosTheta: number
  readonly hypercubeIdealValence: number
  readonly hypercubeCompactLambda5: number
  readonly hypercubeCompactTheta5Degrees: number
  readonly hypercubeCompactDistOrder5: number
} {
  const roots = generateD4Roots()

  // Verify exact root counts and inner-product census across all 24 x 24 pairs.
  let adjacentOrderedCount = 0
  let orthogonalOrderedCount = 0
  let obtuseOrderedCount = 0
  let antipodalOrderedCount = 0
  let firstAdjA = -1
  let firstAdjB = -1
  for (let a = 0; a < 24; a++) {
    const ra = getAt(roots, a, 'd4')
    assert(dot4(ra, ra) === 2, `D4 root ${a} squared norm must equal 2`)
    for (let b = 0; b < 24; b++) {
      const rb = getAt(roots, b, 'd4')
      const ip = dot4(ra, rb)
      if (a === b) {
        assert(ip === 2, 'Self inner product must be 2')
      } else if (ip === 1) {
        adjacentOrderedCount++
        if (firstAdjA === -1) {
          firstAdjA = a
          firstAdjB = b
        }
      } else if (ip === 0) {
        orthogonalOrderedCount++
      } else if (ip === -1) {
        obtuseOrderedCount++
      } else if (ip === -2) {
        antipodalOrderedCount++
      } else {
        throw new Error(`Unexpected D4 root inner product ${ip}`)
      }
    }
  }
  assert(adjacentOrderedCount === 192, `Expected 192 ordered adjacent pairs, got ${adjacentOrderedCount}`)
  assert(orthogonalOrderedCount === 144, `Expected 144 ordered orthogonal pairs, got ${orthogonalOrderedCount}`)
  assert(obtuseOrderedCount === 192, `Expected 192 ordered obtuse pairs, got ${obtuseOrderedCount}`)
  assert(antipodalOrderedCount === 24, `Expected 24 ordered antipodal pairs, got ${antipodalOrderedCount}`)
  assert(firstAdjA >= 0 && firstAdjB >= 0, 'Must locate adjacent pair')

  const benchmarkLambdas = [0, 0.25, 0.5, 0.75, 0.95, 1.0, 1.1, 1.25] as const
  const benchmarks: SwitchBenchmarkRow[] = []

  for (const lambda of benchmarkLambdas) {
    const lambdaSq = lambda * lambda
    const expectedNormSq = 2 - lambdaSq
    const expectedAdjInner = 1 - lambdaSq
    const expectedGramRatio = (lambdaSq - 1) / (2 - lambdaSq)
    const normals: Vector5[] = roots.map((r) => [r[0], r[1], r[2], r[3], lambda])

    // Exhaustive check across ALL 24 x 24 wall normal pairs.
    for (let a = 0; a < 24; a++) {
      const na = getAt(normals, a, 'normal')
      assert(Math.abs(dot41(na, na) - expectedNormSq) < FLOAT_TOLERANCE, `Norm mismatch at lambda=${lambda}`)
      for (let b = 0; b < 24; b++) {
        const nb = getAt(normals, b, 'normal')
        const expectedPairInner = dot4(getAt(roots, a, 'r'), getAt(roots, b, 'r')) - lambdaSq
        assert(Math.abs(dot41(na, nb) - expectedPairInner) < FLOAT_TOLERANCE, `Pair inner mismatch at lambda=${lambda}`)
      }
    }

    // Verify all 24 Klein vertices satisfy r_a . v <= lambda with 6 active walls and ||v||^2 = lambda^2.
    const vertices = generate24CellVertices(lambda)
    for (let vIndex = 0; vIndex < 24; vIndex++) {
      const vertex = getAt(vertices, vIndex, 'vertex')
      const radiusSq = dot4(vertex, vertex)
      assert(Math.abs(radiusSq - lambdaSq) < FLOAT_TOLERANCE, `Vertex radius^2 mismatch at lambda=${lambda}`)
      if (lambda > 0) {
        let activeWalls = 0
        for (let a = 0; a < 24; a++) {
          const projection = dot4(getAt(roots, a, 'root'), vertex)
          assert(projection <= lambda + FLOAT_TOLERANCE, `Vertex ${vIndex} violates half-space ${a}`)
          if (Math.abs(projection - lambda) < FLOAT_TOLERANCE) {
            activeWalls++
          }
        }
        assert(activeWalls === 6, `Vertex ${vIndex} at lambda=${lambda} expected 6 active walls, got ${activeWalls}`)
      }
    }

    // Dual-method 5x5 Lorentzian reflection matrix composition on ALL 192 ordered adjacent pairs
    // (at lambda=0 and lambda=1) and canonical pair across all benchmarks.
    const refA = reflectionMatrix41(getAt(normals, firstAdjA, 'na'))
    const refB = reflectionMatrix41(getAt(normals, firstAdjB, 'nb'))
    const productAB = multiplyMatrix5(refA, refB)
    const expectedTrace = 1 + 4 * expectedGramRatio * expectedGramRatio
    assert(
      Math.abs(traceMatrix5(productAB) - expectedTrace) < FLOAT_TOLERANCE,
      `Trace of R_a R_b mismatch at lambda=${lambda}: ${traceMatrix5(productAB)} vs ${expectedTrace}`
    )
    const distOrder2 = frobeniusDistanceToIdentity5(matrix5Power(productAB, 2))
    const distOrder3 = frobeniusDistanceToIdentity5(matrix5Power(productAB, 3))

    if (lambda === 0 || lambda === 1) {
      const matrices = normals.map((normal) => reflectionMatrix41(normal))
      for (let a = 0; a < 24; a++) {
        const ra = getAt(matrices, a, 'mat')
        assert(frobeniusDistanceToIdentity5(matrix5Power(ra, 2)) < FLOAT_TOLERANCE, `R_${a}^2 != I at lambda=${lambda}`)
        for (let b = 0; b < 24; b++) {
          if (dot4(getAt(roots, a, 'r'), getAt(roots, b, 'r')) !== 1) continue
          const prod = multiplyMatrix5(ra, getAt(matrices, b, 'mat'))
          if (lambda === 0) {
            assert(frobeniusDistanceToIdentity5(matrix5Power(prod, 3)) < FLOAT_TOLERANCE, 'Order 3 failed at lambda=0')
            assert(frobeniusDistanceToIdentity5(matrix5Power(prod, 2)) > 1.0, 'Unexpected order 2 at lambda=0')
          } else {
            assert(frobeniusDistanceToIdentity5(matrix5Power(prod, 2)) < FLOAT_TOLERANCE, 'Order 2 failed at lambda=1')
            assert(frobeniusDistanceToIdentity5(matrix5Power(prod, 3)) > 1.0, 'Unexpected order 3 at lambda=1')
          }
        }
      }
    }

    let regime: string
    let dihedralDegrees: number | null = null
    let ridgeValence: number | null = null
    let ultraParallelDistance: number | null = null

    if (lambda === 0) {
      regime = 'euclidean-{3,4,3,3}'
      const theta = dihedralAngleAnalytic(lambda)
      dihedralDegrees = (theta * 180) / Math.PI
      ridgeValence = (2 * Math.PI) / theta
      assert(Math.abs(dihedralDegrees - 120) < FLOAT_TOLERANCE, 'lambda=0 dihedral must be 120 deg')
      assert(Math.abs(ridgeValence - 3) < FLOAT_TOLERANCE, 'lambda=0 valence must be 3')
    } else if (lambda < 1) {
      regime = 'compact-non-tiling'
      const theta = dihedralAngleAnalytic(lambda)
      dihedralDegrees = (theta * 180) / Math.PI
      ridgeValence = (2 * Math.PI) / theta
      assert(theta > Math.PI / 2 && theta < (2 * Math.PI) / 3, `lambda=${lambda} theta out of (90, 120) deg`)
      assert(ridgeValence > 3 && ridgeValence < 4, `lambda=${lambda} ridge valence out of (3, 4)`)
      assert(distOrder2 > 1e-6 && distOrder3 > 1e-6, `lambda=${lambda} unexpectedly closed at m=2 or m=3`)
    } else if (lambda === 1) {
      regime = 'ideal-right-angled-{3,4,3,4}'
      const theta = dihedralAngleAnalytic(lambda)
      dihedralDegrees = (theta * 180) / Math.PI
      ridgeValence = (2 * Math.PI) / theta
      assert(Math.abs(dihedralDegrees - 90) < FLOAT_TOLERANCE, 'lambda=1 dihedral must be 90 deg')
      assert(Math.abs(ridgeValence - 4) < FLOAT_TOLERANCE, 'lambda=1 valence must be 4')
      assert(Math.abs(expectedAdjInner) < FLOAT_TOLERANCE, 'lambda=1 adjacent inner must be 0')
    } else if (expectedGramRatio < 1) {
      regime = 'hyper-ideal-intersecting'
      const theta = dihedralAngleAnalytic(lambda)
      dihedralDegrees = (theta * 180) / Math.PI
      ridgeValence = (2 * Math.PI) / theta
      assert(lambdaSq > 1, 'hyper-ideal regime requires R_v^2 > 1')
      assert(theta > 0 && theta < Math.PI / 2, `hyper-ideal intersecting angle must be acute`)
    } else {
      assert(expectedGramRatio > 1, `Expected ultra-parallel ratio > 1 at lambda=${lambda}, got ${expectedGramRatio}`)
      regime = 'hyper-ideal-ultra-parallel'
      ultraParallelDistance = Math.acosh(expectedGramRatio)
      assert(Number.isFinite(ultraParallelDistance) && ultraParallelDistance > 0, 'Invalid ultra-parallel distance')
    }

    benchmarks.push({
      lambda,
      normSquared: expectedNormSq,
      adjacentInner: expectedAdjInner,
      gramRatio: expectedGramRatio,
      vertexRadiusSquared: lambdaSq,
      regime,
      dihedralDegrees,
      ridgeValence,
      ultraParallelDistance,
      distOrder2,
      distOrder3,
    })
  }

  // Deterministic grid sweep on (0, 1) at N = 200 and N = 400 + Richardson derivative cross-check
  // + composite midpoint integral convergence guard against exact theta(1) - theta(0) = -pi/6.
  let minDistOrder2OnOpenInterval = Number.POSITIVE_INFINITY
  let minDistOrder3OnOpenInterval = Number.POSITIVE_INFINITY
  let maxTraceErrorOnGrid = 0
  let maxDerivativeCrossCheckError = 0

  function sweepGridAndIntegrate(steps: number): number {
    const h = 1 / steps
    let midpointIntegral = 0
    for (let j = 0; j < steps; j++) {
      const lambdaMid = (j + 0.5) * h
      midpointIntegral += dihedralDerivativeAnalytic(lambdaMid) * h

      // Verify strict non-integer ridge valence and matrix trace at every midpoint.
      const theta = dihedralAngleAnalytic(lambdaMid)
      const valence = (2 * Math.PI) / theta
      assert(valence > 3 && valence < 4, `Grid valence ${valence} not strictly in (3, 4) at lambda=${lambdaMid}`)
      assert(dihedralDerivativeAnalytic(lambdaMid) < 0, `dihedralDerivative must be strictly negative at ${lambdaMid}`)

      const na: Vector5 = [
        getAt(roots, firstAdjA, 'r')[0],
        getAt(roots, firstAdjA, 'r')[1],
        getAt(roots, firstAdjA, 'r')[2],
        getAt(roots, firstAdjA, 'r')[3],
        lambdaMid,
      ]
      const nb: Vector5 = [
        getAt(roots, firstAdjB, 'r')[0],
        getAt(roots, firstAdjB, 'r')[1],
        getAt(roots, firstAdjB, 'r')[2],
        getAt(roots, firstAdjB, 'r')[3],
        lambdaMid,
      ]
      const prod = multiplyMatrix5(reflectionMatrix41(na), reflectionMatrix41(nb))
      const traceAnalytic = 3 + 2 * Math.cos(2 * theta)
      const traceError = Math.abs(traceMatrix5(prod) - traceAnalytic)
      if (traceError > maxTraceErrorOnGrid) maxTraceErrorOnGrid = traceError
      assert(traceError < FLOAT_TOLERANCE, `Grid trace error ${traceError} at lambda=${lambdaMid}`)

      const d2 = frobeniusDistanceToIdentity5(matrix5Power(prod, 2))
      const d3 = frobeniusDistanceToIdentity5(matrix5Power(prod, 3))
      const spectralLower2 = 2 * Math.abs(Math.sin(2 * theta))
      const spectralLower3 = 2 * Math.abs(Math.sin(3 * theta))
      if (d2 < minDistOrder2OnOpenInterval) minDistOrder2OnOpenInterval = d2
      if (d3 < minDistOrder3OnOpenInterval) minDistOrder3OnOpenInterval = d3
      assert(
        d2 >= spectralLower2 - FLOAT_TOLERANCE && d2 > 1e-8 && d3 >= spectralLower3 - FLOAT_TOLERANCE && d3 > 1e-8,
        `Unexpected premature closure at lambda=${lambdaMid}: d2=${d2} (lower ${spectralLower2}), d3=${d3} (lower ${spectralLower3})`
      )

      // 4th-order Richardson-extrapolated central difference cross-check for interior points away from boundary.
      if (lambdaMid > 2 * DERIVATIVE_STEP && lambdaMid < 1 - 2 * DERIVATIVE_STEP) {
        const dH = (dihedralAngleAnalytic(lambdaMid + DERIVATIVE_STEP) - dihedralAngleAnalytic(lambdaMid - DERIVATIVE_STEP)) / (2 * DERIVATIVE_STEP)
        const halfStep = DERIVATIVE_STEP / 2
        const dHalf = (dihedralAngleAnalytic(lambdaMid + halfStep) - dihedralAngleAnalytic(lambdaMid - halfStep)) / (2 * halfStep)
        const richardson = (4 * dHalf - dH) / 3
        const derivErr = Math.abs(richardson - dihedralDerivativeAnalytic(lambdaMid))
        if (derivErr > maxDerivativeCrossCheckError) maxDerivativeCrossCheckError = derivErr
        assert(derivErr < 1e-10, `Richardson derivative mismatch at lambda=${lambdaMid}: ${derivErr}`)
      }
    }
    return midpointIntegral
  }

  const exactIntegral = -Math.PI / 6
  const integralCoarse = sweepGridAndIntegrate(GRID_COARSE)
  const integralFine = sweepGridAndIntegrate(GRID_FINE)
  const integralErrorCoarse = Math.abs(integralCoarse - exactIntegral)
  const integralErrorFine = Math.abs(integralFine - exactIntegral)
  assert(integralErrorCoarse > 0 && integralErrorFine > 0, 'Midpoint quadrature error should be strictly positive')
  const convergenceOrder = Math.log2(integralErrorCoarse / integralErrorFine)
  assert(
    convergenceOrder > 1.99 && convergenceOrder < 2.01,
    `Midpoint convergence order expected ~2.00, got ${convergenceOrder}`
  )

  // Opposite walls at lambda = 1: <n_a(1), n_{-a}(1)> = -3, warp factor e^{arcosh(3)} = 3 + 2*sqrt(2),
  // and eigenvalues of R_{-a}(1) R_a(1) equal (3 +/- 2*sqrt(2))^2 = 17 +/- 12*sqrt(2).
  const rootZero = getAt(roots, 0, 'r0')
  const normalPlus: Vector5 = [rootZero[0], rootZero[1], rootZero[2], rootZero[3], 1]
  const normalMinus: Vector5 = [-rootZero[0], -rootZero[1], -rootZero[2], -rootZero[3], 1]
  assert(dot41(normalPlus, normalMinus) === -3, 'Opposite wall inner product at lambda=1 must equal -3')
  const oppositeDistance = Math.acosh(3)
  const oppositeWarpFactorAnalytic = 3 + 2 * Math.SQRT2
  assert(
    Math.abs(Math.exp(oppositeDistance) - oppositeWarpFactorAnalytic) < FLOAT_TOLERANCE,
    'e^{arcosh(3)} must equal 3 + 2*sqrt(2)'
  )
  const translationMatrix = multiplyMatrix5(reflectionMatrix41(normalMinus), reflectionMatrix41(normalPlus))
  const expectedDominantEigenvalue = 17 + 12 * Math.SQRT2
  const expectedReciprocalEigenvalue = 17 - 12 * Math.SQRT2
  assert(
    Math.abs(oppositeWarpFactorAnalytic * oppositeWarpFactorAnalytic - expectedDominantEigenvalue) < FLOAT_TOLERANCE,
    '(3 + 2*sqrt(2))^2 must equal 17 + 12*sqrt(2)'
  )
  assert(
    Math.abs(traceMatrix5(translationMatrix) - (3 + expectedDominantEigenvalue + expectedReciprocalEigenvalue)) < FLOAT_TOLERANCE,
    'Trace of R_{-a}(1) R_a(1) must equal 37'
  )

  // Dual-method 1: exact null eigenvectors v_- = (-r_a / sqrt(2), 1) and v_+ = (+r_a / sqrt(2), 1).
  const invSqrt2 = 1 / Math.SQRT2
  const eigenVecMax: Vector5 = [-rootZero[0] * invSqrt2, -rootZero[1] * invSqrt2, -rootZero[2] * invSqrt2, -rootZero[3] * invSqrt2, 1]
  const eigenVecMin: Vector5 = [rootZero[0] * invSqrt2, rootZero[1] * invSqrt2, rootZero[2] * invSqrt2, rootZero[3] * invSqrt2, 1]
  const mappedMax = multiplyMatrix5Vector5(translationMatrix, eigenVecMax)
  const mappedMin = multiplyMatrix5Vector5(translationMatrix, eigenVecMin)
  for (let i = 0; i < 5; i++) {
    assert(
      Math.abs(mappedMax[i]! - expectedDominantEigenvalue * eigenVecMax[i]!) < FLOAT_TOLERANCE,
      `Exact dominant eigenvector failed at index ${i}`
    )
    assert(
      Math.abs(mappedMin[i]! - expectedReciprocalEigenvalue * eigenVecMin[i]!) < FLOAT_TOLERANCE,
      `Exact reciprocal eigenvector failed at index ${i}`
    )
  }

  // Dual-method 2: normalized power iteration on 5x5 matrix from deterministic seed vector (0, 0, 0, 0, 1).
  let powerVec: Vector5 = [0, 0, 0, 0, 1]
  let oppositeEigenvaluePowerIter = 0
  for (let step = 0; step < 30; step++) {
    const nextVec = multiplyMatrix5Vector5(translationMatrix, powerVec)
    const euclideanNorm = Math.sqrt(
      nextVec[0] ** 2 + nextVec[1] ** 2 + nextVec[2] ** 2 + nextVec[3] ** 2 + nextVec[4] ** 2
    )
    const prevNorm = Math.sqrt(
      powerVec[0] ** 2 + powerVec[1] ** 2 + powerVec[2] ** 2 + powerVec[3] ** 2 + powerVec[4] ** 2
    )
    oppositeEigenvaluePowerIter = euclideanNorm / prevNorm
    powerVec = [
      nextVec[0] / euclideanNorm,
      nextVec[1] / euclideanNorm,
      nextVec[2] / euclideanNorm,
      nextVec[3] / euclideanNorm,
      nextVec[4] / euclideanNorm,
    ]
  }
  const oppositeEigenvalueRelError =
    Math.abs(oppositeEigenvaluePowerIter - expectedDominantEigenvalue) / expectedDominantEigenvalue
  assert(
    oppositeEigenvalueRelError < 1e-12,
    `Power iteration eigenvalue ${oppositeEigenvaluePowerIter} disagrees with 17+12*sqrt(2) (relErr ${oppositeEigenvalueRelError})`
  )

  // Paired Negative Control: 4D hypercube (8-cell), 8 wall normals e_a(lambda) = (+/- e_i, lambda), e_i . e_i = 1.
  const cubeRoots: Vector4[] = []
  for (let axis = 0; axis < 4; axis++) {
    for (const sign of [1, -1]) {
      const vec: [number, number, number, number] = [0, 0, 0, 0]
      vec[axis] = sign
      cubeRoots.push(vec)
    }
  }
  assert(cubeRoots.length === 8, 'Hypercube must have 8 wall normals')
  for (const cubeLambda of [0, 0.25, 0.5, 0.75]) {
    const cubeNormals: Vector5[] = cubeRoots.map((e) => [e[0], e[1], e[2], e[3], cubeLambda])
    let adjacentCubePairs = 0
    for (let a = 0; a < 8; a++) {
      const ea = getAt(cubeNormals, a, 'cube')
      assert(Math.abs(dot41(ea, ea) - (1 - cubeLambda * cubeLambda)) < FLOAT_TOLERANCE, 'Cube norm mismatch')
      for (let b = 0; b < 8; b++) {
        if (dot4(getAt(cubeRoots, a, 'cr'), getAt(cubeRoots, b, 'cr')) !== 0) continue
        adjacentCubePairs++
        const eb = getAt(cubeNormals, b, 'cube')
        assert(Math.abs(dot41(ea, eb) - -cubeLambda * cubeLambda) < FLOAT_TOLERANCE, 'Cube adjacent inner mismatch')
      }
    }
    assert(adjacentCubePairs === 48, `Expected 48 ordered adjacent cube pairs, got ${adjacentCubePairs}`)
    const cubeVertex: Vector4 = [cubeLambda, cubeLambda, cubeLambda, cubeLambda]
    assert(Math.abs(dot4(cubeVertex, cubeVertex) - 4 * cubeLambda * cubeLambda) < FLOAT_TOLERANCE, 'Cube R_v^2 = 4*lambda^2')
    if (cubeLambda > 0) {
      // For ALL lambda > 0, <e_a, e_b> = -lambda^2 < 0: never right-angled in H^4.
      assert(-cubeLambda * cubeLambda < 0, 'Hypercube adjacent inner must be strictly negative for lambda > 0')
    }
  }
  // Compact non-right-angled {4,3,3,5} (theta = 72 deg) DOES exist strictly inside the compact interval (0, 1/2)
  // at lambda = sqrt(sqrt(5) - 2) ~ 0.485868, where cos(72 deg) = (sqrt(5) - 1)/4 = lambda^2 / (1 - lambda^2),
  // sharpening the contrast with the 24-cell whose open interval (0, 1) contains NO tiling at all.
  const hypercubeCompactLambda5 = Math.sqrt(Math.sqrt(5) - 2)
  const hypercubeCompactLambda5Sq = hypercubeCompactLambda5 * hypercubeCompactLambda5
  const hypercubeCompactCosTheta5 = hypercubeCompactLambda5Sq / (1 - hypercubeCompactLambda5Sq)
  const expectedCos72 = (Math.sqrt(5) - 1) / 4
  assert(
    hypercubeCompactLambda5 > 0 && hypercubeCompactLambda5 < 0.5,
    'Hypercube {4,3,3,5} lambda must lie strictly in (0, 1/2)'
  )
  assert(4 * hypercubeCompactLambda5Sq < 1, 'Hypercube {4,3,3,5} vertices must be strictly compact (R_v^2 < 1)')
  assert(
    Math.abs(hypercubeCompactCosTheta5 - expectedCos72) < FLOAT_TOLERANCE,
    `Hypercube {4,3,3,5} cos(theta) mismatch: ${hypercubeCompactCosTheta5} vs ${expectedCos72}`
  )
  const hypercubeCompactTheta5Degrees = (Math.acos(hypercubeCompactCosTheta5) * 180) / Math.PI
  assert(
    Math.abs(hypercubeCompactTheta5Degrees - 72) < FLOAT_TOLERANCE,
    `Hypercube {4,3,3,5} dihedral expected 72 deg, got ${hypercubeCompactTheta5Degrees}`
  )
  const cubeNormalA5: Vector5 = [1, 0, 0, 0, hypercubeCompactLambda5]
  const cubeNormalB5: Vector5 = [0, 1, 0, 0, hypercubeCompactLambda5]
  const cubeProduct5 = multiplyMatrix5(reflectionMatrix41(cubeNormalA5), reflectionMatrix41(cubeNormalB5))
  const hypercubeCompactDistOrder5 = frobeniusDistanceToIdentity5(matrix5Power(cubeProduct5, 5))
  assert(
    hypercubeCompactDistOrder5 < FLOAT_TOLERANCE,
    `Hypercube {4,3,3,5} (R_a R_b)^5 != I_5: ${hypercubeCompactDistOrder5}`
  )
  assert(
    frobeniusDistanceToIdentity5(matrix5Power(cubeProduct5, 2)) > 1.0,
    'Hypercube {4,3,3,5} must NOT be right-angled'
  )

  // At ideal vertex threshold lambda = 1/2 (R_v^2 = 1): <e_a, e_b> = -1/4 < 0, cos(theta) = 1/3, 2*pi/theta not integer.
  const hypercubeIdealCosTheta = 0.25 / 0.75
  const hypercubeIdealValence = (2 * Math.PI) / Math.acos(hypercubeIdealCosTheta)
  assert(Math.abs(hypercubeIdealCosTheta - 1 / 3) < FLOAT_TOLERANCE, 'Ideal hypercube cos(theta) must be 1/3')
  assert(hypercubeIdealValence > 5.1 && hypercubeIdealValence < 5.11, 'Ideal hypercube valence must be ~5.1043 (non-integer)')
  // At lambda = 0.75 > 1/sqrt(2): ratio = (9/16)/(7/16) = 9/7 > 1 (ultra-parallel walls).
  assert((0.75 * 0.75) / (1 - 0.75 * 0.75) > 1, 'Hypercube at lambda=0.75 must have ultra-parallel adjacent walls')

  return {
    benchmarks,
    minDistOrder2OnOpenInterval,
    minDistOrder3OnOpenInterval,
    maxTraceErrorOnGrid,
    maxDerivativeCrossCheckError,
    integralErrorCoarse,
    integralErrorFine,
    convergenceOrder,
    oppositeWarpFactorAnalytic,
    oppositeEigenvaluePowerIter,
    oppositeEigenvalueRelError,
    hypercubeIdealCosTheta,
    hypercubeIdealValence,
    hypercubeCompactLambda5,
    hypercubeCompactTheta5Degrees,
    hypercubeCompactDistOrder5,
  }
}

// ============================================================================
// SECTION 2: Top-Down Exact Lattice Foldings (E_10, II_{25,1}, L_{5,2} -> D_4 + <-2>)
// ============================================================================
function buildD4Gram(): bigint[][] {
  return [
    [2n, -1n, 0n, 0n],
    [-1n, 2n, -1n, -1n],
    [0n, -1n, 2n, 0n],
    [0n, -1n, 0n, 2n],
  ]
}

function buildHyperbolicPlaneGram(): bigint[][] {
  return [
    [0n, 1n],
    [1n, 0n],
  ]
}

function runSection2LatticeFoldings(): {
  readonly e8RootCount: number
  readonly e10Det: bigint
  readonly e10IndexLPlusLMinus: bigint
  readonly e10ComplementRootCount: number
  readonly ii251Det: bigint
  readonly ii251ComplementRootCount: number
  readonly l52Det: bigint
  readonly l52ComplementADet: bigint
  readonly l52ComplementBDet: bigint
  readonly negControlD4OnlyRank: number
  readonly negControlD4OnlyDet: bigint
} {
  // Standard E_8 basis in 2 * R^8 (so all coordinates are integers and Gram = (1/4) E^T E).
  const e8BasisScaled2Cols: readonly (readonly bigint[])[] = [
    [2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n],
    [0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 2n, -2n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 2n, -2n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 2n, -2n, 0n],
    [0n, 0n, 0n, 0n, 0n, 2n, 2n, 0n],
    [-1n, -1n, -1n, -1n, -1n, -1n, -1n, -1n],
  ]
  // Matrix E in Z^{8x8} with columns = 2 * e_i.
  const e8BasisMatrix = transposeBigMatrix(e8BasisScaled2Cols)
  const e8EtE = multiplyBigMatrices(transposeBigMatrix(e8BasisMatrix), e8BasisMatrix)
  const gramE8: bigint[][] = e8EtE.map((row) =>
    row.map((entry) => {
      assert(entry % 4n === 0n, `E8 Gram entry ${entry} not divisible by 4`)
      return entry / 4n
    })
  )
  for (let i = 0; i < 8; i++) {
    assert(getCell(gramE8, i, i, 'gramE8') === 2n, `E8 diagonal ${i} must be 2`)
  }
  verifySignatureAndDeterminant(gramE8, 1n, 8, 0, 'E_8')
  const e8RootCount = countNormTwoRoots(gramE8)
  assert(e8RootCount === 240, `E_8 must have exactly 240 norm-2 roots, got ${e8RootCount}`)

  // Exact unimodular inverse of G_{E8} verified by round-trip G * G^{-1} = I_8.
  const gramE8Inverse = invertUnimodularBigMatrix(gramE8)
  assert(bigMatricesEqual(multiplyBigMatrices(gramE8, gramE8Inverse), identityBigMatrix(8)), 'G_E8 * G_E8^{-1} != I_8')

  // Involution J_8 = diag(+1,+1,+1,+1,-1,-1,-1,-1) in ambient R^8 expressed in the E_8 basis:
  // S_8 = (1/4) * G_{E8}^{-1} * E^T * J_8 * E.
  const ambientInvolution8: bigint[][] = Array.from({ length: 8 }, (_, row) =>
    Array.from({ length: 8 }, (_, col) => (row === col ? (row < 4 ? 1n : -1n) : 0n))
  )
  const sigma8Numerator = multiplyBigMatrices(
    gramE8Inverse,
    multiplyBigMatrices(transposeBigMatrix(e8BasisMatrix), multiplyBigMatrices(ambientInvolution8, e8BasisMatrix))
  )
  const sigma8: bigint[][] = sigma8Numerator.map((row) =>
    row.map((entry) => {
      assert(entry % 4n === 0n, `sigma_8 entry ${entry} not integral (mod 4 != 0)`)
      return entry / 4n
    })
  )
  assert(bigMatricesEqual(multiplyBigMatrices(sigma8, sigma8), identityBigMatrix(8)), 'sigma_8^2 != I_8')
  assert(
    bigMatricesEqual(multiplyBigMatrices(transposeBigMatrix(sigma8), multiplyBigMatrices(gramE8, sigma8)), gramE8),
    'sigma_8 is not an E_8 isometry'
  )

  // Explicit integral coordinate bases of D_4 (+) 0 and 0 (+) D_4 inside E_8.
  const d4FirstColsScaled2: readonly (readonly bigint[])[] = [
    [2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n],
    [0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n],
    [0n, 0n, 2n, 2n, 0n, 0n, 0n, 0n],
  ]
  const d4SecondColsScaled2: readonly (readonly bigint[])[] = [
    [0n, 0n, 0n, 0n, 2n, -2n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 2n, -2n, 0n],
    [0n, 0n, 0n, 0n, 0n, 0n, 2n, -2n],
    [0n, 0n, 0n, 0n, 0n, 0n, 2n, 2n],
  ]
  function expressInE8Basis(colsScaled2: readonly (readonly bigint[])[]): bigint[][] {
    const ambientMat = transposeBigMatrix(colsScaled2)
    const raw = multiplyBigMatrices(gramE8Inverse, multiplyBigMatrices(transposeBigMatrix(e8BasisMatrix), ambientMat))
    const coords = raw.map((row) =>
      row.map((entry) => {
        assert(entry % 4n === 0n, `Vector not integral in E_8 basis: ${entry}`)
        return entry / 4n
      })
    )
    // Round-trip verification: E * coords = ambientMat.
    assert(bigMatricesEqual(multiplyBigMatrices(e8BasisMatrix, coords), ambientMat), 'E_8 basis round-trip failed')
    return coords
  }

  const coordsD4First = expressInE8Basis(d4FirstColsScaled2)
  const coordsD4Second = expressInE8Basis(d4SecondColsScaled2)
  const gramD4 = buildD4Gram()
  assert(
    bigMatricesEqual(multiplyBigMatrices(transposeBigMatrix(coordsD4First), multiplyBigMatrices(gramE8, coordsD4First)), gramD4),
    'First D_4 Gram mismatch'
  )
  assert(
    bigMatricesEqual(multiplyBigMatrices(transposeBigMatrix(coordsD4Second), multiplyBigMatrices(gramE8, coordsD4Second)), gramD4),
    'Second D_4 Gram mismatch'
  )
  assert(bigMatricesEqual(multiplyBigMatrices(sigma8, coordsD4First), coordsD4First), 'sigma_8 must fix first D_4')
  const negCoordsD4Second = coordsD4Second.map((row) => row.map((entry) => -entry))
  assert(bigMatricesEqual(multiplyBigMatrices(sigma8, coordsD4Second), negCoordsD4Second), 'sigma_8 must negate second D_4')

  // Construct 10x10 E_10 = E_8 (+) II_{1,1} and integral involution sigma_10 = sigma_8 (+) [[0,-1],[-1,0]].
  const gramII11 = buildHyperbolicPlaneGram()
  const gramE10 = blockDiagonalBigMatrices([gramE8, gramII11])
  for (let i = 0; i < 10; i++) {
    assert(getCell(gramE10, i, i, 'gramE10') % 2n === 0n, `E_10 must be even at diagonal ${i}`)
  }
  const e10Sig = verifySignatureAndDeterminant(gramE10, -1n, 9, 1, 'E_10')

  const sigmaHyp: bigint[][] = [
    [0n, -1n],
    [-1n, 0n],
  ]
  const sigma10 = blockDiagonalBigMatrices([sigma8, sigmaHyp])
  assert(bigMatricesEqual(multiplyBigMatrices(sigma10, sigma10), identityBigMatrix(10)), 'sigma_10^2 != I_10')
  assert(
    bigMatricesEqual(multiplyBigMatrices(transposeBigMatrix(sigma10), multiplyBigMatrices(gramE10, sigma10)), gramE10),
    'sigma_10 is not an E_10 isometry'
  )

  // Basis of +1 eigenlattice L_+ = D_4 (+) <-2> (columns in Z^{10x5}) and -1 eigenlattice L_- = D_4 (+) A_1.
  const basisE10Plus: bigint[][] = Array.from({ length: 10 }, (_, row) => {
    if (row < 8) {
      return [...getAt(coordsD4First, row, 'plus'), 0n]
    }
    return [0n, 0n, 0n, 0n, row === 8 ? 1n : -1n] // e - f (norm -2)
  })
  const basisE10Minus: bigint[][] = Array.from({ length: 10 }, (_, row) => {
    if (row < 8) {
      return [...getAt(coordsD4Second, row, 'minus'), 0n]
    }
    return [0n, 0n, 0n, 0n, 1n] // e + f (norm +2)
  })

  const expectedSliceGram = blockDiagonalBigMatrices([gramD4, [[-2n]]])
  const expectedCompGram = blockDiagonalBigMatrices([gramD4, [[2n]]])
  const actualSliceGram = multiplyBigMatrices(transposeBigMatrix(basisE10Plus), multiplyBigMatrices(gramE10, basisE10Plus))
  const actualCompGram = multiplyBigMatrices(transposeBigMatrix(basisE10Minus), multiplyBigMatrices(gramE10, basisE10Minus))
  const crossGramE10 = multiplyBigMatrices(transposeBigMatrix(basisE10Plus), multiplyBigMatrices(gramE10, basisE10Minus))

  assert(bigMatricesEqual(actualSliceGram, expectedSliceGram), 'E_10 +1 eigenlattice must have Gram D_4 (+) <-2>')
  assert(bigMatricesEqual(actualCompGram, expectedCompGram), 'E_10 -1 eigenlattice must have Gram D_4 (+) A_1')
  assert(
    crossGramE10.every((row) => row.every((entry) => entry === 0n)),
    'E_10 eigenlattices L_+ and L_- must be strictly orthogonal'
  )
  assert(bigMatricesEqual(multiplyBigMatrices(sigma10, basisE10Plus), basisE10Plus), 'sigma_10 must fix L_+')
  assert(
    bigMatricesEqual(
      multiplyBigMatrices(sigma10, basisE10Minus),
      basisE10Minus.map((row) => row.map((entry) => -entry))
    ),
    'sigma_10 must negate L_-'
  )

  verifySignatureAndDeterminant(actualSliceGram, -8n, 4, 1, 'D_4 (+) <-2>')
  verifySignatureAndDeterminant(actualCompGram, 8n, 5, 0, 'D_4 (+) A_1')

  // Verify exact primitivity of both eigenlattices in E_10 via Smith Normal Form (all invariant factors = 1n).
  const snfPlus = smithInvariantFactors(basisE10Plus)
  const snfMinus = smithInvariantFactors(basisE10Minus)
  assert(snfPlus.length === 5 && snfPlus.every((factor) => factor === 1n), `L_+ not primitive in E_10: SNF=${snfPlus}`)
  assert(snfMinus.length === 5 && snfMinus.every((factor) => factor === 1n), `L_- not primitive in E_10: SNF=${snfMinus}`)

  // Index [E_10 : L_+ (+) L_-] = |det([B_+ | B_-])| = 8.
  const combinedBasisE10: bigint[][] = Array.from({ length: 10 }, (_, row) => [
    ...getAt(basisE10Plus, row, 'comb'),
    ...getAt(basisE10Minus, row, 'comb'),
  ])
  const e10IndexLPlusLMinus = absBigInt(bareissDeterminant(combinedBasisE10))
  assert(e10IndexLPlusLMinus === 8n, `Expected index [E_10 : L_+ (+) L_-] = 8, got ${e10IndexLPlusLMinus}`)

  // Exact norm-2 root count in D_4 (+) A_1 = 24 + 2 = 26.
  const e10ComplementRootCount = countNormTwoRoots(actualCompGram)
  assert(e10ComplementRootCount === 26, `Expected 26 norm-2 roots in D_4 (+) A_1, got ${e10ComplementRootCount}`)

  // Construct 26x26 II_{25,1} = E_10 (+) E_8 (+) E_8 and sigma_26 = sigma_10 (+) (-I_16).
  const gramII251 = blockDiagonalBigMatrices([gramE10, gramE8, gramE8])
  const ii251Sig = verifySignatureAndDeterminant(gramII251, -1n, 25, 1, 'II_{25,1}')
  const negI16: bigint[][] = identityBigMatrix(16).map((row) => row.map((entry) => -entry))
  const sigma26 = blockDiagonalBigMatrices([sigma10, negI16])
  assert(bigMatricesEqual(multiplyBigMatrices(sigma26, sigma26), identityBigMatrix(26)), 'sigma_26^2 != I_26')
  assert(
    bigMatricesEqual(multiplyBigMatrices(transposeBigMatrix(sigma26), multiplyBigMatrices(gramII251, sigma26)), gramII251),
    'sigma_26 is not a II_{25,1} isometry'
  )

  const basis26Plus: bigint[][] = Array.from({ length: 26 }, (_, row) =>
    row < 10 ? [...getAt(basisE10Plus, row, 'b26p')] : [0n, 0n, 0n, 0n, 0n]
  )
  const basis26Minus: bigint[][] = Array.from({ length: 26 }, (_, row) => {
    const out = Array.from({ length: 21 }, () => 0n)
    if (row < 10) {
      const mRow = getAt(basisE10Minus, row, 'b26m')
      for (let col = 0; col < 5; col++) out[col] = getAt(mRow, col, 'b26m')
    } else {
      out[5 + (row - 10)] = 1n
    }
    return out
  })
  const gram26Plus = multiplyBigMatrices(transposeBigMatrix(basis26Plus), multiplyBigMatrices(gramII251, basis26Plus))
  const gram26Minus = multiplyBigMatrices(transposeBigMatrix(basis26Minus), multiplyBigMatrices(gramII251, basis26Minus))
  const cross26 = multiplyBigMatrices(transposeBigMatrix(basis26Plus), multiplyBigMatrices(gramII251, basis26Minus))
  assert(bigMatricesEqual(gram26Plus, expectedSliceGram), 'II_{25,1} +1 eigenlattice Gram mismatch')
  assert(cross26.every((row) => row.every((entry) => entry === 0n)), 'II_{25,1} eigenlattices not orthogonal')
  assert(bigMatricesEqual(multiplyBigMatrices(sigma26, basis26Plus), basis26Plus), 'sigma_26 must fix D_4 (+) <-2>')
  assert(
    bigMatricesEqual(
      multiplyBigMatrices(sigma26, basis26Minus),
      basis26Minus.map((row) => row.map((entry) => -entry))
    ),
    'sigma_26 must negate rank-21 complement'
  )
  verifySignatureAndDeterminant(gram26Minus, 8n, 21, 0, 'II_{25,1} complement D_4 (+) A_1 (+) E_8^2')
  const snf26Plus = smithInvariantFactors(basis26Plus)
  assert(snf26Plus.length === 5 && snf26Plus.every((f) => f === 1n), 'D_4 (+) <-2> not primitive in II_{25,1}')
  // Since the rank-21 complement is an orthogonal direct sum of even positive-definite blocks (D_4 (+) A_1) (+) E_8 (+) E_8,
  // every norm-2 root lies strictly inside one summand: 26 + 240 + 240 = 506.
  const ii251ComplementRootCount = e10ComplementRootCount + e8RootCount + e8RootCount
  assert(ii251ComplementRootCount === 506, `Expected 506 norm-2 roots in II_{25,1} complement`)

  // Construct 7x7 rank-7 lattice L_{5,2} = D_4 (+) II_{1,1} (+) <-2> (det = +8, signature (5, 2)).
  const gramL52 = blockDiagonalBigMatrices([gramD4, gramII11, [[-2n]]])
  const l52Sig = verifySignatureAndDeterminant(gramL52, 8n, 5, 2, 'L_{5,2}')

  // Slicing (a): orthogonal to II_{1,1} (indices 4, 5).
  const compABasis: bigint[][] = [
    [0n, 0n],
    [0n, 0n],
    [0n, 0n],
    [0n, 0n],
    [1n, 0n],
    [0n, 1n],
    [0n, 0n],
  ]
  const sliceABasis: bigint[][] = [
    [1n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n],
  ]
  const gramCompA = multiplyBigMatrices(transposeBigMatrix(compABasis), multiplyBigMatrices(gramL52, compABasis))
  const gramSliceA = multiplyBigMatrices(transposeBigMatrix(sliceABasis), multiplyBigMatrices(gramL52, sliceABasis))
  const crossA = multiplyBigMatrices(transposeBigMatrix(sliceABasis), multiplyBigMatrices(gramL52, compABasis))
  assert(crossA.every((row) => row.every((entry) => entry === 0n)), 'L_{5,2} slicing (a) not orthogonal')
  assert(bigMatricesEqual(gramSliceA, expectedSliceGram), 'L_{5,2} slice (a) must equal D_4 (+) <-2>')
  const l52CompASig = verifySignatureAndDeterminant(gramCompA, -1n, 1, 1, 'L_{5,2} complement (a) = II_{1,1}')

  // Slicing (b): orthogonal to <e_T> (+) <e + f> (complement Gram diag(-2, +2), det = -4 != -1).
  const compBBasis: bigint[][] = [
    [0n, 0n],
    [0n, 0n],
    [0n, 0n],
    [0n, 0n],
    [0n, 1n],
    [0n, 1n],
    [1n, 0n],
  ]
  const sliceBBasis: bigint[][] = [
    [1n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 1n],
    [0n, 0n, 0n, 0n, -1n],
    [0n, 0n, 0n, 0n, 0n],
  ]
  const gramCompB = multiplyBigMatrices(transposeBigMatrix(compBBasis), multiplyBigMatrices(gramL52, compBBasis))
  const gramSliceB = multiplyBigMatrices(transposeBigMatrix(sliceBBasis), multiplyBigMatrices(gramL52, sliceBBasis))
  const crossB = multiplyBigMatrices(transposeBigMatrix(sliceBBasis), multiplyBigMatrices(gramL52, compBBasis))
  assert(crossB.every((row) => row.every((entry) => entry === 0n)), 'L_{5,2} slicing (b) not orthogonal')
  assert(bigMatricesEqual(gramSliceB, expectedSliceGram), 'L_{5,2} slice (b) must equal D_4 (+) <-2>')
  assert(bigMatricesEqual(gramSliceA, gramSliceB), 'Slices (a) and (b) must be isometric')
  const l52CompBSig = verifySignatureAndDeterminant(gramCompB, -4n, 1, 1, 'L_{5,2} complement (b) = <-2> (+) A_1')
  assert(
    l52CompASig.exactDeterminant !== l52CompBSig.exactDeterminant,
    'Non-isometric complements must have distinct integral determinants'
  )
  assert(
    smithInvariantFactors(sliceABasis).every((f) => f === 1n) &&
      smithInvariantFactors(sliceBBasis).every((f) => f === 1n),
    'Both L_{5,2} slices must be primitive'
  )

  // Paired Negative Control: slicing E_10 by ONLY one D_4 factor (0 (+) D_4, without A_1).
  // Orthogonal complement in E_10 is (D_4 (+) 0) (+) II_{1,1} of rank 6, det = -4, signature (5, 1) (5D {3,3,3,4,3}).
  const basisD4OnlySlice: bigint[][] = Array.from({ length: 10 }, (_, row) => {
    if (row < 8) {
      return [...getAt(coordsD4First, row, 'd4only'), 0n, 0n]
    }
    return [0n, 0n, 0n, 0n, row === 8 ? 1n : 0n, row === 9 ? 1n : 0n]
  })
  const basisSecondD4InE10: bigint[][] = Array.from({ length: 10 }, (_, row) =>
    row < 8 ? [...getAt(coordsD4Second, row, 'd4sec')] : [0n, 0n, 0n, 0n]
  )
  const crossD4Only = multiplyBigMatrices(
    transposeBigMatrix(basisD4OnlySlice),
    multiplyBigMatrices(gramE10, basisSecondD4InE10)
  )
  assert(crossD4Only.every((row) => row.every((entry) => entry === 0n)), 'D_4-only slice must be orthogonal to second D_4')
  const gramD4OnlySlice = multiplyBigMatrices(
    transposeBigMatrix(basisD4OnlySlice),
    multiplyBigMatrices(gramE10, basisD4OnlySlice)
  )
  const d4OnlySig = verifySignatureAndDeterminant(gramD4OnlySlice, -4n, 5, 1, 'Negative control: E_10 slice by D_4 alone')
  assert(gramD4OnlySlice.length === 6, 'D_4-only slice must have rank 6 (5D hyperbolic), not rank 5')

  return {
    e8RootCount,
    e10Det: e10Sig.exactDeterminant,
    e10IndexLPlusLMinus,
    e10ComplementRootCount,
    ii251Det: ii251Sig.exactDeterminant,
    ii251ComplementRootCount,
    l52Det: l52Sig.exactDeterminant,
    l52ComplementADet: l52CompASig.exactDeterminant,
    l52ComplementBDet: l52CompBSig.exactDeterminant,
    negControlD4OnlyRank: gramD4OnlySlice.length,
    negControlD4OnlyDet: d4OnlySig.exactDeterminant,
  }
}

// ============================================================================
// SECTION 3: Exact Bethe-Tree Quotient C_2^{*24} ->> W_{24} & Chebyshev Escape
// ============================================================================
function buildIntegerReflectionMatrix(root: Vector4): bigint[][] {
  const normal: BigVector5 = [BigInt(root[0]), BigInt(root[1]), BigInt(root[2]), BigInt(root[3]), 1n]
  const matrix: bigint[][] = []
  for (let row = 0; row < 5; row++) {
    const outRow: bigint[] = []
    for (let col = 0; col < 5; col++) {
      const delta = row === col ? 1n : 0n
      outRow.push(delta - 2n * normal[row]! * normal[col]! * METRIC_41_BIGINT[col]!)
    }
    matrix.push(outRow)
  }
  return matrix
}

function applyBigMatrix5(matrix: BigMatrix, vector: BigVector5): BigVector5 {
  const out: [bigint, bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n, 0n]
  for (let row = 0; row < 5; row++) {
    let sum = 0n
    const rowData = getAt(matrix, row, 'apply5')
    for (let col = 0; col < 5; col++) {
      sum += getAt(rowData, col, 'apply5') * vector[col]!
    }
    out[row] = sum
  }
  return out
}

function vector5Key(vector: BigVector5): string {
  return `${vector[0]},${vector[1]},${vector[2]},${vector[3]},${vector[4]}`
}

function matrix5Key(matrix: BigMatrix): string {
  const parts: string[] = []
  for (let row = 0; row < 5; row++) {
    const rowData = getAt(matrix, row, 'matKey')
    for (let col = 0; col < 5; col++) {
      parts.push(getAt(rowData, col, 'matKey').toString())
    }
  }
  return parts.join(',')
}

interface OrbitBijectionResult {
  readonly shells: number[]
  readonly totalElements: number
  readonly totalTransitionsChecked: number
  readonly revisitsVerified: number
}

function runOrbitBijectionBfs(
  generators: readonly BigMatrix[],
  baseCenter: BigVector5,
  maxDepth: number
): OrbitBijectionResult {
  const identity5 = identityBigMatrix(5)
  const identityKey = matrix5Key(identity5)
  const baseCenterKey = vector5Key(baseCenter)
  const visitedMatrices = new Set<string>([identityKey])
  const visitedCenters = new Set<string>([baseCenterKey])
  const centerToMatrix = new Map<string, string>([[baseCenterKey, identityKey]])
  let frontier: Array<{ matrix: bigint[][]; center: BigVector5 }> = [{ matrix: identity5, center: baseCenter }]
  const shells: number[] = [1]
  let totalTransitionsChecked = 0
  let revisitsVerified = 0

  for (let depth = 1; depth <= maxDepth; depth++) {
    const nextFrontier: Array<{ matrix: bigint[][]; center: BigVector5 }> = []
    for (const node of frontier) {
      for (let generatorIndex = 0; generatorIndex < generators.length; generatorIndex++) {
        const generator = getAt(generators, generatorIndex, 'bfsGenerator')
        totalTransitionsChecked++

        // Compute BOTH the full 5x5 matrix product and the orbit center g . c_0 on EVERY transition.
        const nextMatrix = multiplyBigMatrices(generator, node.matrix)
        const matrixKey = matrix5Key(nextMatrix)
        const nextCenter = applyBigMatrix5(nextMatrix, baseCenter)
        const centerKey = vector5Key(nextCenter)

        // Confirm incremental transition gen * (node.matrix * c_0) matches (gen * node.matrix) * c_0.
        const incrementalCenter = applyBigMatrix5(generator, node.center)
        assert(vector5Key(incrementalCenter) === centerKey, 'Matrix * c0 round-trip mismatch in BFS')

        // Fail-closed biconditional bijection check between group elements and cell centers.
        const matrixNew = !visitedMatrices.has(matrixKey)
        const centerNew = !visitedCenters.has(centerKey)
        assert(
          matrixNew === centerNew,
          `Non-trivial cell stabilizer detected: matrix/center novelty mismatch at depth ${depth}`
        )
        if (!centerNew) {
          assert(
            centerToMatrix.get(centerKey) === matrixKey,
            `Non-trivial cell stabilizer detected: distinct matrices map c_0 to the same center at depth ${depth}`
          )
          revisitsVerified++
          continue
        }

        visitedMatrices.add(matrixKey)
        visitedCenters.add(centerKey)
        centerToMatrix.set(centerKey, matrixKey)
        nextFrontier.push({ matrix: nextMatrix, center: nextCenter })
      }
    }
    assert(
      visitedMatrices.size === visitedCenters.size && centerToMatrix.size === visitedCenters.size,
      `Stabilizer non-triviality detected: ${visitedMatrices.size} matrices vs ${visitedCenters.size} centers`
    )
    shells.push(nextFrontier.length)
    frontier = nextFrontier
  }

  return {
    shells,
    totalElements: visitedMatrices.size,
    totalTransitionsChecked,
    revisitsVerified,
  }
}

function runSection3BetheQuotientAndChebyshev(): {
  readonly generators: bigint[][][]
  readonly roots: Vector4[]
  readonly w24Shells: number[]
  readonly betheShells: number[]
  readonly poincareShells: number[]
  readonly shell2Drop: number
  readonly plaquettesPerBlock: number
  readonly nerveCliques: readonly [number, number, number, number]
  readonly chebyshevValues: bigint[]
  readonly bfsTotalElements: number
  readonly bfsTotalTransitionsChecked: number
  readonly bfsRevisitsVerified: number
  readonly stabilizerControlCaught: boolean
} {
  const roots = generateD4Roots()
  const generators: bigint[][][] = roots.map((root) => buildIntegerReflectionMatrix(root))
  const identity5 = identityBigMatrix(5)
  const metricDiag5: bigint[][] = Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 5 }, (_, col) => (row === col ? METRIC_41_BIGINT[row]! : 0n))
  )

  // Verify R_a in O(4, 1; Z), R_a^2 = I_5, and exact commutation census across all 24 x 24 pairs.
  let commutingAdjacentOrdered = 0
  let nonAdjacentOrdered = 0
  for (let a = 0; a < 24; a++) {
    const ra = getAt(generators, a, 'gen')
    assert(
      bigMatricesEqual(multiplyBigMatrices(transposeBigMatrix(ra), multiplyBigMatrices(metricDiag5, ra)), metricDiag5),
      `Generator ${a} is not Lorentzian-orthogonal`
    )
    assert(bigMatricesEqual(multiplyBigMatrices(ra, ra), identity5), `Generator ${a} is not an involution`)
    for (let b = 0; b < 24; b++) {
      if (a === b) continue
      const rb = getAt(generators, b, 'gen')
      const prod = multiplyBigMatrices(ra, rb)
      const prodSq = multiplyBigMatrices(prod, prod)
      const isOrder2 = bigMatricesEqual(prodSq, identity5)
      const ip = dot4(getAt(roots, a, 'r'), getAt(roots, b, 'r'))
      if (ip === 1) {
        assert(isOrder2, `Adjacent pair (${a}, ${b}) must satisfy (R_a R_b)^2 = I_5`)
        commutingAdjacentOrdered++
      } else {
        assert(!isOrder2, `Non-adjacent pair (${a}, ${b}) with dot=${ip} must NOT satisfy (R_a R_b)^2 = I_5`)
        nonAdjacentOrdered++
      }
    }
  }
  assert(commutingAdjacentOrdered === 192, `Expected 192 ordered commuting pairs, got ${commutingAdjacentOrdered}`)
  assert(nonAdjacentOrdered === 360, `Expected 360 ordered non-commuting pairs, got ${nonAdjacentOrdered}`)

  // Compute exact clique vector (f_0, f_1, f_2, f_3) of the 24-cell commuting nerve.
  let edgeCount = 0
  let triangleCount = 0
  let fourCliqueCount = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (dot4(getAt(roots, a, 'r'), getAt(roots, b, 'r')) !== 1) continue
      edgeCount++
      for (let c = b + 1; c < 24; c++) {
        if (
          dot4(getAt(roots, a, 'r'), getAt(roots, c, 'r')) !== 1 ||
          dot4(getAt(roots, b, 'r'), getAt(roots, c, 'r')) !== 1
        ) {
          continue
        }
        triangleCount++
        for (let d = c + 1; d < 24; d++) {
          if (
            dot4(getAt(roots, a, 'r'), getAt(roots, d, 'r')) === 1 &&
            dot4(getAt(roots, b, 'r'), getAt(roots, d, 'r')) === 1 &&
            dot4(getAt(roots, c, 'r'), getAt(roots, d, 'r')) === 1
          ) {
            fourCliqueCount++
          }
        }
      }
    }
  }
  assert(edgeCount === 96 && triangleCount === 96 && fourCliqueCount === 0, 'Unexpected 24-cell nerve cliques')
  const nerveCliques: readonly [number, number, number, number] = [1, 24, edgeCount, triangleCount]

  // Dual-method analytical Poincare growth series for right-angled Coxeter group W_{24}:
  // 1 / W(t) = 1 - 24 t/(1+t) + 96 t^2/(1+t)^2 - 96 t^3/(1+t)^3
  //          = (1 - 21 t + 51 t^2 - 23 t^3) / (1 + t)^3.
  const numeratorCoeffs = [1, 3, 3, 1] as const
  const denominatorCoeffs = [1, -21, 51, -23] as const
  const poincareShells: number[] = []
  for (let n = 0; n <= BFS_MAX_DEPTH; n++) {
    let val = n < numeratorCoeffs.length ? getAt(numeratorCoeffs, n, 'num') : 0
    for (let k = 1; k < denominatorCoeffs.length && k <= n; k++) {
      val -= getAt(denominatorCoeffs, k, 'den') * getAt(poincareShells, n - k, 'poinc')
    }
    poincareShells.push(val)
  }

  // Exact BFS up to depth 3 computing BOTH full 5x5 matrices and cell centers g . c_0 on every transition,
  // enforcing matrixNew === centerNew and centerToMatrix.get(centerKey) === matrixKey on every revisit.
  const baseCenter: BigVector5 = [0n, 0n, 0n, 0n, 1n]
  const bfsResult = runOrbitBijectionBfs(generators, baseCenter, BFS_MAX_DEPTH)
  const w24Shells = bfsResult.shells

  // Paired Negative Control on the exact same bijection helper:
  // Z_2 = {I_5, diag(-1, 1, 1, 1, 1)} in O(4, 1; Z) fixes c_0 = (0, 0, 0, 0, 1), so the stabilizer detector MUST fire.
  const stabilizerControlGenerator: bigint[][] = [
    [-1n, 0n, 0n, 0n, 0n],
    [0n, 1n, 0n, 0n, 0n],
    [0n, 0n, 1n, 0n, 0n],
    [0n, 0n, 0n, 1n, 0n],
    [0n, 0n, 0n, 0n, 1n],
  ]
  assert(
    !bigMatricesEqual(stabilizerControlGenerator, identity5) &&
      bigMatricesEqual(
        multiplyBigMatrices(
          transposeBigMatrix(stabilizerControlGenerator),
          multiplyBigMatrices(metricDiag5, stabilizerControlGenerator)
        ),
        metricDiag5
      ) &&
      bigMatricesEqual(multiplyBigMatrices(stabilizerControlGenerator, stabilizerControlGenerator), identity5) &&
      vector5Key(applyBigMatrix5(stabilizerControlGenerator, baseCenter)) === vector5Key(baseCenter),
    'Invalid Z_2 stabilizer negative control generator'
  )
  let stabilizerControlCaught = false
  try {
    runOrbitBijectionBfs([stabilizerControlGenerator], baseCenter, 1)
  } catch (error) {
    stabilizerControlCaught =
      error instanceof Error && error.message.includes('Non-trivial cell stabilizer detected')
  }
  assert(
    stabilizerControlCaught,
    'Paired negative control failed: BFS stabilizer detector did not catch Z_2 stabilizer fixing c_0'
  )

  // Compare exact BFS against both expected numbers (1, 24, 456, 8376) and Poincare series.
  const expectedW24Shells = [1, 24, 456, 8376]
  const betheShells = [1, 24, 24 * 23, 24 * 23 * 23]
  for (let depth = 0; depth <= BFS_MAX_DEPTH; depth++) {
    assert(
      getAt(w24Shells, depth, 'w24') === getAt(expectedW24Shells, depth, 'exp'),
      `W_24 shell ${depth}: expected ${getAt(expectedW24Shells, depth, 'exp')}, got ${getAt(w24Shells, depth, 'w24')}`
    )
    assert(
      getAt(w24Shells, depth, 'w24') === getAt(poincareShells, depth, 'poinc'),
      `W_24 BFS shell ${depth} disagrees with Poincare growth series ${getAt(poincareShells, depth, 'poinc')}`
    )
  }
  const shell2Drop = getAt(betheShells, 2, 'bethe') - getAt(w24Shells, 2, 'w24')
  assert(shell2Drop === 96, `Expected shell-2 drop 552 - 456 = 96, got ${shell2Drop}`)
  assert(shell2Drop % 4 === 0, 'Shell-2 drop must be divisible by 4')
  const plaquettesPerBlock = shell2Drop / 4
  assert(plaquettesPerBlock === 24, `Expected 24 plaquettes per block, got ${plaquettesPerBlock}`)

  // Exact antipodal transfer (R_{-a} R_a)^k c_0 over BigInt for k = 0..10 across ALL 24 roots a,
  // verified against Chebyshev recurrence T_{k+1}(17) = 34 T_k(17) - T_{k-1}(17) and Pell equation.
  const chebyshevT: bigint[] = [1n, 17n]
  const chebyshevU: bigint[] = [1n, 34n]
  for (let k = 2; k <= CHEBYSHEV_MAX_STEP; k++) {
    chebyshevT.push(34n * getAt(chebyshevT, k - 1, 'T') - getAt(chebyshevT, k - 2, 'T'))
    chebyshevU.push(34n * getAt(chebyshevU, k - 1, 'U') - getAt(chebyshevU, k - 2, 'U'))
  }
  const expectedPrefix = [1n, 17n, 577n, 19601n, 665857n]
  for (let k = 0; k < expectedPrefix.length; k++) {
    assert(getAt(chebyshevT, k, 'T') === getAt(expectedPrefix, k, 'expT'), `T_${k}(17) mismatch`)
  }

  for (let a = 0; a < 24; a++) {
    const ra = getAt(roots, a, 'ra')
    const antipodalIndex = roots.findIndex(
      (candidate) =>
        candidate[0] === -ra[0] && candidate[1] === -ra[1] && candidate[2] === -ra[2] && candidate[3] === -ra[3]
    )
    assert(antipodalIndex >= 0, `Antipodal root missing for ${a}`)
    const stepMatrix = multiplyBigMatrices(getAt(generators, antipodalIndex, 'gAnt'), getAt(generators, a, 'gA'))
    let currentMatrix = identity5
    for (let k = 0; k <= CHEBYSHEV_MAX_STEP; k++) {
      const orbitVec = applyBigMatrix5(currentMatrix, baseCenter)
      const expectedTime = getAt(chebyshevT, k, 'T')
      assert(orbitVec[4] === expectedTime, `Antipodal orbit time coordinate mismatch at root=${a}, k=${k}`)
      if (k === 0) {
        assert(orbitVec[0] === 0n && orbitVec[1] === 0n && orbitVec[2] === 0n && orbitVec[3] === 0n, 'k=0 spatial != 0')
      } else {
        const spatialCoeff = -12n * getAt(chebyshevU, k - 1, 'U')
        assert(
          orbitVec[0] === spatialCoeff * BigInt(ra[0]) &&
            orbitVec[1] === spatialCoeff * BigInt(ra[1]) &&
            orbitVec[2] === spatialCoeff * BigInt(ra[2]) &&
            orbitVec[3] === spatialCoeff * BigInt(ra[3]),
          `Antipodal orbit spatial vector mismatch at root=${a}, k=${k}`
        )
        // Exact Pell invariant T_k(17)^2 - 288 * U_{k-1}(17)^2 = 1 (equivalent to <v_k, v_k> = -1).
        const uPrev = getAt(chebyshevU, k - 1, 'U')
        assert(expectedTime * expectedTime - 288n * uPrev * uPrev === 1n, `Pell invariant failed at k=${k}`)
      }
      currentMatrix = multiplyBigMatrices(stepMatrix, currentMatrix)
    }
  }

  return {
    generators,
    roots,
    w24Shells,
    betheShells,
    poincareShells,
    shell2Drop,
    plaquettesPerBlock,
    nerveCliques,
    chebyshevValues: chebyshevT,
    bfsTotalElements: bfsResult.totalElements,
    bfsTotalTransitionsChecked: bfsResult.totalTransitionsChecked,
    bfsRevisitsVerified: bfsResult.revisitsVerified,
    stabilizerControlCaught,
  }
}

// ============================================================================
// SECTION 4: Universal Cover Unwrapping (W_{24} -> W_{24} / Gamma_p)
// ============================================================================
function modPositive(value: bigint, modulus: bigint): bigint {
  const rem = value % modulus
  return rem < 0n ? rem + modulus : rem
}

function reduceMatrixMod(matrix: BigMatrix, modulus: bigint): bigint[][] {
  return matrix.map((row) => row.map((entry) => modPositive(entry, modulus)))
}

function multiplyMatricesMod(left: BigMatrix, right: BigMatrix, modulus: bigint): bigint[][] {
  const dimension = left.length
  const product: bigint[][] = []
  for (let row = 0; row < dimension; row++) {
    const outRow: bigint[] = []
    for (let col = 0; col < dimension; col++) {
      let sum = 0n
      for (let k = 0; k < dimension; k++) {
        sum += getCell(left, row, k, 'modMul') * getCell(right, k, col, 'modMul')
      }
      outRow.push(modPositive(sum, modulus))
    }
    product.push(outRow)
  }
  return product
}

function matrixOrderMod(matrixMod: BigMatrix, modulus: bigint, maxOrder: number): number {
  const idMod = identityBigMatrix(matrixMod.length)
  let current = matrixMod.map((row) => [...row])
  for (let k = 1; k <= maxOrder; k++) {
    if (bigMatricesEqual(current, idMod)) {
      return k
    }
    current = multiplyMatricesMod(current, matrixMod, modulus)
  }
  throw new Error(`matrixOrderMod exceeded cap ${maxOrder} for p=${modulus}`)
}

// Compute multiplicative order of companion matrix [[0, -1], [1, 34]] (representing x in F_p[x]/(x^2 - 34x + 1)),
// accounting for scalar collapse when A mod p is a scalar multiple of I_2.
function spectralOrderAntipodalMod(modulus: bigint): { readonly order: number; readonly eigenvalueKind: string } {
  const traceMod = modPositive(34n, modulus)
  const offDiagMod = modPositive(6n, modulus)
  // On span(n_a, n_{-a}), A = [[-1, 6], [-6, 35]].
  if (offDiagMod === 0n && modPositive(-1n, modulus) === modPositive(35n, modulus)) {
    const scalar = modPositive(-1n, modulus)
    assert(scalar !== 0n, 'Degenerate zero eigenvalue')
    let cur = scalar
    for (let k = 1; k <= Number(modulus); k++) {
      if (cur === 1n) {
        return { order: k, eigenvalueKind: `scalar (${scalar} * I_2 in F_${modulus})` }
      }
      cur = modPositive(cur * scalar, modulus)
    }
    throw new Error(`Scalar order failed mod ${modulus}`)
  }

  // Check if x^2 - traceMod * x + 1 splits over F_p.
  const rootsInFp: bigint[] = []
  for (let x = 0n; x < modulus; x++) {
    if (modPositive(x * x - traceMod * x + 1n, modulus) === 0n) {
      rootsInFp.push(x)
    }
  }
  // Compute order in the quotient ring F_p[x] / (x^2 - traceMod * x + 1) via polynomial multiplication.
  // Represent a + b*x as [a, b]. Start with x = [0, 1].
  let coeffA = 0n
  let coeffB = 1n
  const cap = Number(modulus * modulus)
  for (let k = 1; k <= cap; k++) {
    if (coeffA === 1n && coeffB === 0n) {
      const kind =
        rootsInFp.length === 2
          ? `split in F_${modulus} ({${rootsInFp[0]}, ${rootsInFp[1]}})`
          : rootsInFp.length === 1
            ? `repeated root in F_${modulus} ({${rootsInFp[0]}})`
            : `inert in F_${modulus}^2 (irreducible over F_${modulus})`
      return { order: k, eigenvalueKind: kind }
    }
    // Multiply (coeffA + coeffB*x) * x = coeffA*x + coeffB*(traceMod*x - 1) = (-coeffB) + (coeffA + traceMod*coeffB)*x.
    const nextA = modPositive(-coeffB, modulus)
    const nextB = modPositive(coeffA + traceMod * coeffB, modulus)
    coeffA = nextA
    coeffB = nextB
  }
  throw new Error(`spectralOrderAntipodalMod exceeded cap mod ${modulus}`)
}

interface QuotientPrimeResult {
  readonly prime: number
  readonly distinctNonIdentityGenerators: number
  readonly survivingAdjacentCommutators: number
  readonly antipodalMatrixOrder: number
  readonly chebyshevReturnOrder: number
  readonly spectralOrder: number
  readonly eigenvalueKind: string
  readonly orthogonalPairOrder: number
  readonly obtusePairOrder: number
}

function runSection4QuotientsModP(
  generators: readonly bigint[][][],
  roots: readonly Vector4[]
): {
  readonly oddPrimes: QuotientPrimeResult[]
  readonly negControlMod2DistinctNonId: number
  readonly negControlMod2AllIdentity: boolean
} {
  const identity5 = identityBigMatrix(5)
  const oddPrimes: QuotientPrimeResult[] = []

  // Locate canonical representatives for each inner-product class (0, -1, -2).
  const rootZero = getAt(roots, 0, 'r0')
  const indexOrth = roots.findIndex((r) => dot4(rootZero, r) === 0)
  const indexObtuse = roots.findIndex((r) => dot4(rootZero, r) === -1)
  const indexAntipodal = roots.findIndex((r) => dot4(rootZero, r) === -2)
  assert(indexOrth >= 0 && indexObtuse >= 0 && indexAntipodal >= 0, 'Missing pair class representative')

  const expectedAntipodalOrders: Record<number, number> = { 3: 2, 5: 3, 7: 3 }

  for (const prime of [3, 5, 7] as const) {
    const modulus = BigInt(prime)
    const modGenerators = generators.map((gen) => reduceMatrixMod(gen, modulus))
    const uniqueNonIdKeys = new Set<string>()
    for (let a = 0; a < 24; a++) {
      const ga = getAt(modGenerators, a, 'modGen')
      assert(!bigMatricesEqual(ga, identity5), `Generator ${a} collapsed to identity mod ${prime}`)
      assert(bigMatricesEqual(multiplyMatricesMod(ga, ga, modulus), identity5), `Involution failed mod ${prime}`)
      uniqueNonIdKeys.add(matrix5Key(ga))
    }
    assert(uniqueNonIdKeys.size === 24, `Expected 24 distinct non-identity generators mod ${prime}, got ${uniqueNonIdKeys.size}`)

    let survivingAdjacentCommutators = 0
    for (let a = 0; a < 24; a++) {
      for (let b = a + 1; b < 24; b++) {
        if (dot4(getAt(roots, a, 'r'), getAt(roots, b, 'r')) !== 1) continue
        const prod = multiplyMatricesMod(getAt(modGenerators, a, 'mg'), getAt(modGenerators, b, 'mg'), modulus)
        const prodSq = multiplyMatricesMod(prod, prod, modulus)
        assert(bigMatricesEqual(prodSq, identity5), `Local 4-cycle (${a}, ${b}) broke mod ${prime}`)
        survivingAdjacentCommutators++
      }
    }
    assert(survivingAdjacentCommutators === 96, `Expected 96 surviving 4-cycle commutators mod ${prime}`)

    // Method 1: exact 5x5 matrix order of R_{-a} R_a mod p (checked across ALL 12 antipodal pairs).
    const antipodalStep = multiplyMatricesMod(
      getAt(modGenerators, indexAntipodal, 'mgAnt'),
      getAt(modGenerators, 0, 'mg0'),
      modulus
    )
    const antipodalMatrixOrder = matrixOrderMod(antipodalStep, modulus, prime * prime + 2)
    assert(
      antipodalMatrixOrder === expectedAntipodalOrders[prime],
      `Antipodal order mod ${prime}: expected ${expectedAntipodalOrders[prime]}, got ${antipodalMatrixOrder}`
    )
    for (let a = 0; a < 24; a++) {
      const ra = getAt(roots, a, 'ra')
      const opp = roots.findIndex((r) => dot4(ra, r) === -2)
      const stepA = multiplyMatricesMod(getAt(modGenerators, opp, 'mgOpp'), getAt(modGenerators, a, 'mgA'), modulus)
      assert(
        matrixOrderMod(stepA, modulus, prime * prime + 2) === antipodalMatrixOrder,
        `Antipodal order not uniform across root ${a} mod ${prime}`
      )
    }

    // Method 2: Chebyshev orbit (12 * U_{k-1}(17) mod p, T_k(17) mod p) return period to (0, 1) mod p.
    let tPrev = 1n
    let tCurr = modPositive(17n, modulus)
    let uPrev = 0n
    let uCurr = 1n
    let chebyshevReturnOrder = -1
    for (let k = 1; k <= prime * prime + 2; k++) {
      if (tCurr === 1n && modPositive(12n * uCurr, modulus) === 0n) {
        chebyshevReturnOrder = k
        break
      }
      const tNext = modPositive(34n * tCurr - tPrev, modulus)
      const uNext = modPositive(34n * uCurr - uPrev, modulus)
      tPrev = tCurr
      tCurr = tNext
      uPrev = uCurr
      uCurr = uNext
    }
    assert(
      chebyshevReturnOrder === antipodalMatrixOrder,
      `Chebyshev return order ${chebyshevReturnOrder} != matrix order ${antipodalMatrixOrder} mod ${prime}`
    )

    // Method 3: Eigenvalue / minimal polynomial order in F_p[x] / (x^2 - 34x + 1).
    const spectral = spectralOrderAntipodalMod(modulus)
    assert(
      spectral.order === antipodalMatrixOrder,
      `Spectral order ${spectral.order} != matrix order ${antipodalMatrixOrder} mod ${prime}`
    )

    const orthogonalPairOrder = matrixOrderMod(
      multiplyMatricesMod(getAt(modGenerators, 0, 'm0'), getAt(modGenerators, indexOrth, 'mo'), modulus),
      modulus,
      prime * prime + 2
    )
    const obtusePairOrder = matrixOrderMod(
      multiplyMatricesMod(getAt(modGenerators, 0, 'm0'), getAt(modGenerators, indexObtuse, 'mob'), modulus),
      modulus,
      prime * prime + 2
    )

    oddPrimes.push({
      prime,
      distinctNonIdentityGenerators: uniqueNonIdKeys.size,
      survivingAdjacentCommutators,
      antipodalMatrixOrder,
      chebyshevReturnOrder,
      spectralOrder: spectral.order,
      eigenvalueKind: spectral.eigenvalueKind,
      orthogonalPairOrder,
      obtusePairOrder,
    })
  }

  // Paired Negative Control: modulo p = 2, every reflection collapses to I_5 (mod 2).
  let nonIdentityMod2Count = 0
  for (let a = 0; a < 24; a++) {
    const genMod2 = reduceMatrixMod(getAt(generators, a, 'gen2'), 2n)
    if (!bigMatricesEqual(genMod2, identity5)) {
      nonIdentityMod2Count++
    }
  }
  assert(nonIdentityMod2Count === 0, `Mod 2 negative control failed: expected 0 non-identity generators, got ${nonIdentityMod2Count}`)

  return {
    oddPrimes,
    negControlMod2DistinctNonId: nonIdentityMod2Count,
    negControlMod2AllIdentity: nonIdentityMod2Count === 0,
  }
}

// ============================================================================
// SECTION 5: Exact 24-Cell Cusp-Horosphere Shared-Wall Crossing Census
// ============================================================================
interface CuspCensusDistribution {
  readonly selfCount: number
  readonly nearestCount: number
  readonly orthogonalCount: number
  readonly obtuseCount: number
  readonly antipodalCount: number
  readonly incidenceSum: number
}

function runSection5CuspCrossingCensus(): {
  readonly distribution24Cell: CuspCensusDistribution
  readonly verifiedAll24Basepoints: boolean
  readonly hypercubeControlVerticesPerFacet: number
  readonly hypercubeControlDisjointCount: number
  readonly hypercubeControlIncidenceSum: number
} {
  const roots = generateD4Roots()
  // Scale all 24 ideal vertices by 2 so every coordinate is an exact integer in Z^4.
  // Cusp-wall incidence: r_a . c = 1  <=>  r_a . (2c) = 2.
  const cuspsScaled2: Vector4[] = []
  for (let axis = 0; axis < 4; axis++) {
    for (const sign of [2, -2]) {
      const vec: [number, number, number, number] = [0, 0, 0, 0]
      vec[axis] = sign
      cuspsScaled2.push(vec)
    }
  }
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          cuspsScaled2.push([s0, s1, s2, s3])
        }
      }
    }
  }
  assert(cuspsScaled2.length === 24, `Expected 24 cusps, got ${cuspsScaled2.length}`)

  // Build incident wall set L(c) = { a : r_a . (2c) = 2 } for every cusp c.
  const wallSets: Set<number>[] = cuspsScaled2.map((cusp2, index) => {
    assert(dot4(cusp2, cusp2) === 4, `Scaled cusp ${index} norm^2 must equal 4`)
    const incident = new Set<number>()
    for (let a = 0; a < 24; a++) {
      if (dot4(getAt(roots, a, 'r'), cusp2) === 2) {
        incident.add(a)
      }
    }
    assert(incident.size === 6, `Cusp ${index} must be incident to exactly 6 husk walls, got ${incident.size}`)
    return incident
  })

  // Dual-method facet-vertex incidence check: each of the 24 octahedral walls contains exactly 6 cusps.
  for (let a = 0; a < 24; a++) {
    let cuspsOnWall = 0
    for (let c = 0; c < 24; c++) {
      if (getAt(wallSets, c, 'ws').has(a)) cuspsOnWall++
    }
    assert(cuspsOnWall === 6, `Wall ${a} must contain exactly 6 cusps, got ${cuspsOnWall}`)
  }

  // Verify exact crossing census invariance across ALL 24 basepoints c_0 (including c_0 = (1, 0, 0, 0) at index 0).
  let canonicalDistribution: CuspCensusDistribution | null = null
  for (let baseIndex = 0; baseIndex < 24; baseIndex++) {
    const baseCusp2 = getAt(cuspsScaled2, baseIndex, 'baseCusp')
    const baseWalls = getAt(wallSets, baseIndex, 'baseWalls')
    let selfCount = 0
    let nearestCount = 0
    let orthogonalCount = 0
    let obtuseCount = 0
    let antipodalCount = 0
    let incidenceSum = 0

    for (let otherIndex = 0; otherIndex < 24; otherIndex++) {
      const otherCusp2 = getAt(cuspsScaled2, otherIndex, 'otherCusp')
      const otherWalls = getAt(wallSets, otherIndex, 'otherWalls')
      let sharedWalls = 0
      for (const wall of baseWalls) {
        if (otherWalls.has(wall)) sharedWalls++
      }
      incidenceSum += sharedWalls
      const scaledDot = dot4(baseCusp2, otherCusp2) // equals 4 * (c_0 . c)
      if (scaledDot === 4) {
        assert(sharedWalls === 6, `Self cusp must share 6 walls, got ${sharedWalls}`)
        selfCount++
      } else if (scaledDot === 2) {
        assert(sharedWalls === 3, `Nearest cusp (dot=+1/2) must share 3 walls, got ${sharedWalls}`)
        nearestCount++
      } else if (scaledDot === 0) {
        assert(sharedWalls === 1, `Orthogonal cusp (dot=0) must share 1 wall, got ${sharedWalls}`)
        orthogonalCount++
      } else if (scaledDot === -2) {
        assert(sharedWalls === 0, `Obtuse cusp (dot=-1/2) must share 0 walls, got ${sharedWalls}`)
        obtuseCount++
      } else if (scaledDot === -4) {
        assert(sharedWalls === 0, `Antipodal cusp (dot=-1) must share 0 walls, got ${sharedWalls}`)
        antipodalCount++
      } else {
        throw new Error(`Unexpected scaled cusp dot product ${scaledDot}`)
      }
    }

    assert(selfCount === 1, `Expected 1 self cusp, got ${selfCount}`)
    assert(nearestCount === 8, `Expected 8 nearest cusps, got ${nearestCount}`)
    assert(orthogonalCount === 6, `Expected 6 orthogonal cusps, got ${orthogonalCount}`)
    assert(obtuseCount === 8, `Expected 8 obtuse cusps, got ${obtuseCount}`)
    assert(antipodalCount === 1, `Expected 1 antipodal cusp, got ${antipodalCount}`)
    assert(obtuseCount + antipodalCount === 9, 'Zero-shared cusp count must be 8 + 1 = 9')
    assert(incidenceSum === 36, `Incidence double-counting sum expected 6*6 = 36, got ${incidenceSum}`)

    if (baseIndex === 0) {
      assert(
        baseCusp2[0] === 2 && baseCusp2[1] === 0 && baseCusp2[2] === 0 && baseCusp2[3] === 0,
        'Index 0 cusp must be c_0 = (1, 0, 0, 0)'
      )
      canonicalDistribution = {
        selfCount,
        nearestCount,
        orthogonalCount,
        obtuseCount,
        antipodalCount,
        incidenceSum,
      }
    }
  }
  assert(canonicalDistribution !== null, 'Canonical cusp distribution missing')

  // Paired Negative Control: 4D hypercube (16 vertices (+/-1)^4, 8 facets +/-e_i).
  const cubeVertices: Vector4[] = []
  for (const s0 of [1, -1]) {
    for (const s1 of [1, -1]) {
      for (const s2 of [1, -1]) {
        for (const s3 of [1, -1]) {
          cubeVertices.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const cubeFacetNormals: Vector4[] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
  ]
  const cubeWallSets = cubeVertices.map((vertex) => {
    const incident = new Set<number>()
    for (let f = 0; f < 8; f++) {
      if (dot4(getAt(cubeFacetNormals, f, 'cf'), vertex) === 1) incident.add(f)
    }
    assert(incident.size === 4, 'Hypercube vertex must lie on 4 facets')
    return incident
  })
  const cubeBaseWalls = getAt(cubeWallSets, 0, 'cbw')
  let cubeDisjointCount = 0
  let cubeIncidenceSum = 0
  for (let v = 0; v < 16; v++) {
    let shared = 0
    for (const wall of cubeBaseWalls) {
      if (getAt(cubeWallSets, v, 'cws').has(wall)) shared++
    }
    cubeIncidenceSum += shared
    if (shared === 0) cubeDisjointCount++
  }
  assert(cubeDisjointCount === 1, `Hypercube control expected 1 disjoint antipodal vertex, got ${cubeDisjointCount}`)
  assert(cubeIncidenceSum === 32, `Hypercube control expected incidence sum 4*8 = 32, got ${cubeIncidenceSum}`)

  return {
    distribution24Cell: canonicalDistribution,
    verifiedAll24Basepoints: true,
    hypercubeControlVerticesPerFacet: 8,
    hypercubeControlDisjointCount: cubeDisjointCount,
    hypercubeControlIncidenceSum: cubeIncidenceSum,
  }
}

// ============================================================================
// Execute All 5 Verification Tracks & Emit Deterministic Verbatim Report
// ============================================================================
const section1 = runSection1CurvatureSwitch()
const section2 = runSection2LatticeFoldings()
const section3 = runSection3BetheQuotientAndChebyshev()
const section4 = runSection4QuotientsModP(section3.generators, section3.roots)
const section5 = runSection5CuspCrossingCensus()

console.log('=== PATHWAYS AND EXACT MORPHISMS INTO {3, 4, 3, 4} (DETERMINISTIC LAB) ===')
console.log('Conventions: R^{4,1} signature (+1,+1,+1,+1,-1); c0=(0,0,0,0,1); outward normal n_a=(r_a,lambda); cos(theta)=-u_a.u_b')
console.log('')

console.log('--- 1. 1-PARAMETER NEGATIVE-CURVATURE SWITCH lambda in [0, sqrt(2)) ---')
console.log('lambda | <n,n>   | <na,nb> | ratio    | R_v^2   | theta(deg) | 2pi/theta | d_ultra  | ||(RaRb)^2-I|| | ||(RaRb)^3-I|| | regime')
console.log('-------+---------+---------+----------+---------+------------+-----------+----------+----------------+----------------+-----------------------------')
for (const row of section1.benchmarks) {
  const thetaStr = row.dihedralDegrees === null ? '   N/A    ' : row.dihedralDegrees.toFixed(4).padStart(10)
  const valenceStr = row.ridgeValence === null ? '   N/A   ' : row.ridgeValence.toFixed(5).padStart(9)
  const ultraStr = row.ultraParallelDistance === null ? '   N/A  ' : row.ultraParallelDistance.toFixed(5).padStart(8)
  console.log(
    `${row.lambda.toFixed(2).padStart(6)} | ` +
      `${row.normSquared.toFixed(4).padStart(7)} | ` +
      `${row.adjacentInner.toFixed(4).padStart(7)} | ` +
      `${row.gramRatio.toFixed(5).padStart(8)} | ` +
      `${row.vertexRadiusSquared.toFixed(4).padStart(7)} | ` +
      `${thetaStr} | ` +
      `${valenceStr} | ` +
      `${ultraStr} | ` +
      `${row.distOrder2.toExponential(4).padStart(14)} | ` +
      `${row.distOrder3.toExponential(4).padStart(14)} | ` +
      `${row.regime}`
  )
}
console.log(
  `Open-interval (0,1) grid sweep (N=${GRID_COARSE} & N=${GRID_FINE}): min ||(RaRb)^2-I||=${section1.minDistOrder2OnOpenInterval.toExponential(3)}, ` +
    `min ||(RaRb)^3-I||=${section1.minDistOrder3OnOpenInterval.toExponential(3)}, max trace err=${section1.maxTraceErrorOnGrid.toExponential(3)}`
)
console.log(
  `Dual-method derivative & quadrature convergence: max Richardson |dtheta'-dtheta|=${section1.maxDerivativeCrossCheckError.toExponential(3)}, ` +
    `midpoint err(200)=${section1.integralErrorCoarse.toExponential(4)}, err(400)=${section1.integralErrorFine.toExponential(4)}, ` +
    `observed order=${section1.convergenceOrder.toFixed(4)} (expected 2.0000)`
)
console.log(
  `Opposite walls at lambda=1: <n_a,n_{-a}>=-3, warp e^{arcosh(3)}=3+2sqrt(2)=${section1.oppositeWarpFactorAnalytic.toFixed(12)}, ` +
    `power-iter eig(R_{-a}R_a)=${section1.oppositeEigenvaluePowerIter.toFixed(12)} (17+12sqrt(2), relErr=${section1.oppositeEigenvalueRelError.toExponential(2)})`
)
console.log(
  `Negative control (4D hypercube 8-cell): <e_a,e_b>=-lambda^2 (<0 for all lambda>0, never right-angled in H^4); ` +
    `compact non-right-angled {4,3,3,5} (theta=${section1.hypercubeCompactTheta5Degrees.toFixed(4)} deg, cos(72 deg)=(sqrt(5)-1)/4=lambda^2/(1-lambda^2)) ` +
    `DOES exist at lambda=sqrt(sqrt(5)-2)=${section1.hypercubeCompactLambda5.toFixed(6)} < 1/2 (||(RaRb)^5-I||=${section1.hypercubeCompactDistOrder5.toExponential(2)}, ` +
    `contrasting with the 24-cell's completely empty open interval (0,1)); ` +
    `at ideal vertex threshold lambda=1/2 (R_v^2=1): <e_a,e_b>=-1/4, cos(theta)=${section1.hypercubeIdealCosTheta.toFixed(6)}, ` +
    `2pi/theta=${section1.hypercubeIdealValence.toFixed(6)} (non-integer, fails to tile); ultra-parallel for lambda>1/sqrt(2)`
)
console.log('')

console.log('--- 2. TOP-DOWN EXACT LATTICE FOLDINGS (-> D_4 (+) <-2>, det=-8, sig=(4,1)) ---')
console.log(
  `E_8: det=1, sig=(8,0), norm-2 roots=${section2.e8RootCount} (exact Cholesky+BigInt); integral involution sigma_8 in O(E_8) verified`
)
console.log(
  `E_10 = E_8 (+) II_{1,1}: det=${section2.e10Det}, sig=(9,1); integral sigma_10 in GL(10,Z) with sigma_10^2=I_10, ` +
    `+1 eigenlattice = D_4 (+) <-2> (det=-8, primitive SNF=[1,1,1,1,1]), ` +
    `-1 eigenlattice = D_4 (+) A_1 (det=+8, primitive SNF=[1,1,1,1,1], norm-2 roots=${section2.e10ComplementRootCount}), ` +
    `index [E_10 : L_+ (+) L_-]=${section2.e10IndexLPlusLMinus}`
)
console.log(
  `II_{25,1} = E_8^3 (+) II_{1,1}: det=${section2.ii251Det}, sig=(25,1); integral sigma_26 = sigma_10 (+) (-I_16) in GL(26,Z), ` +
    `+1 eigenlattice = D_4 (+) <-2> (primitive), -1 eigenlattice = D_4 (+) A_1 (+) E_8^2 (det=+8, sig=(21,0), norm-2 roots=${section2.ii251ComplementRootCount})`
)
console.log(
  `L_{5,2} = D_4 (+) II_{1,1} (+) <-2>: det=${section2.l52Det}, sig=(5,2); ` +
    `slicing (a) perp II_{1,1} (comp det=${section2.l52ComplementADet}) and slicing (b) perp <e_T> (+) <e+f> (comp det=${section2.l52ComplementBDet}) ` +
    `yield exact isometric primitive copies of D_4 (+) <-2> despite non-isometric complements (-1 != -4)`
)
console.log(
  `Negative control (slice E_10 by D_4 alone, omitting A_1): yields D_4 (+) II_{1,1} with rank=${section2.negControlD4OnlyRank}, ` +
    `det=${section2.negControlD4OnlyDet}, sig=(5,1) (5D {3,3,3,4,3}, NOT 4D {3,4,3,4})`
)
console.log('')

console.log('--- 3. BETHE-TREE QUOTIENT C_2^{*24} ->> W_{24} & CHEBYSHEV ANTIPODAL ESCAPE ---')
console.log(
  `Generators: 24 involutions in O(4,1;Z), 192 ordered (96 unordered) commuting pairs, 360 non-commuting pairs; ` +
    `nerve cliques (f0,f1,f2,f3)=(${section3.nerveCliques.join(',')})`
)
console.log(
  `Depth 0..3 shells: W_{24} BFS=[${section3.w24Shells.join(', ')}] == Poincare=[${section3.poincareShells.join(', ')}] ` +
    `vs Bethe C_2^{*24}=[${section3.betheShells.join(', ')}]`
)
console.log(
  `Cell-stabilizer bijection (depth 0..${BFS_MAX_DEPTH}): ${section3.bfsTotalElements} matrices <-> ${section3.bfsTotalElements} centers ` +
    `across all ${section3.bfsTotalTransitionsChecked} transitions (${section3.bfsRevisitsVerified} revisits verified by centerToMatrix exact match); ` +
    `negative control (Z_2={I,diag(-1,1,1,1,1)} fixing c_0): stabilizer collision caught=${section3.stabilizerControlCaught}`
)
console.log(
  `Shell-2 quotient drop: 552 - 456 = ${section3.shell2Drop} -> bulk 4-cycle density = ${section3.shell2Drop} / 4 = ${section3.plaquettesPerBlock} plaquettes/block`
)
console.log(
  `Antipodal escape (R_{-a}R_a)^k c_0 (k=0..${CHEBYSHEV_MAX_STEP}, all 24 roots, Pell invariant T_k^2 - 288 U_{k-1}^2 = 1): ` +
    `T_k(17)=[${section3.chebyshevValues.map((v) => v.toString()).join(', ')}]`
)
console.log('')

console.log('--- 4. UNIVERSAL COVER UNWRAPPING (W_{24} -> W_{24} / Gamma_p) ---')
console.log('prime | gens | 4-cyc | ord(R_{-a}R_a) | cheb_ord | spec_ord | orth_ord | obtuse_ord | eigenvalues in F_p / F_{p^2}')
console.log('------+------+-------+----------------+----------+----------+----------+------------+---------------------------------------')
for (const row of section4.oddPrimes) {
  console.log(
    `${String(row.prime).padStart(5)} | ` +
      `${String(row.distinctNonIdentityGenerators).padStart(4)} | ` +
      `${String(row.survivingAdjacentCommutators).padStart(5)} | ` +
      `${String(row.antipodalMatrixOrder).padStart(14)} | ` +
      `${String(row.chebyshevReturnOrder).padStart(8)} | ` +
      `${String(row.spectralOrder).padStart(8)} | ` +
      `${String(row.orthogonalPairOrder).padStart(8)} | ` +
      `${String(row.obtusePairOrder).padStart(10)} | ` +
      `${row.eigenvalueKind}`
  )
}
console.log(
  `Negative control (p=2): distinct non-identity generators=${section4.negControlMod2DistinctNonId} ` +
    `(all 24 generators satisfy R_a = I_5 mod 2: ${section4.negControlMod2AllIdentity}; trivial order-1 collapse)`
)
console.log('')

console.log('--- 5. 24-CELL CUSP-HOROSPHERE SHARED-WALL CROSSING CENSUS ---')
console.log(
  `24-cell cusp split (verified invariant across all 24 basepoints c_0, 6 husk walls/cusp, 6 cusps/wall): ` +
    `self(dot=+1)=${section5.distribution24Cell.selfCount}x6, ` +
    `nearest(dot=+1/2)=${section5.distribution24Cell.nearestCount}x3, ` +
    `orthogonal(dot=0)=${section5.distribution24Cell.orthogonalCount}x1, ` +
    `obtuse(dot=-1/2)=${section5.distribution24Cell.obtuseCount}x0, ` +
    `antipodal(dot=-1)=${section5.distribution24Cell.antipodalCount}x0 ` +
    `-> disjoint=${section5.distribution24Cell.obtuseCount + section5.distribution24Cell.antipodalCount}, ` +
    `double-count sum=${section5.distribution24Cell.incidenceSum} (= 6 x 6)`
)
console.log(
  `Negative control (4D hypercube): 4 facets/vertex, ${section5.hypercubeControlVerticesPerFacet} vertices/facet, ` +
    `disjoint vertices=${section5.hypercubeControlDisjointCount} (vs 9 in 24-cell), incidence sum=${section5.hypercubeControlIncidenceSum} (= 4 x 8)`
)
console.log('')

console.log('--- PARAMETER AND REGULATOR DISCLOSURE ---')
console.log('k_continuous = 0 (zero fitted continuous parameters; lambda in [0, sqrt(2)) is swept deterministically)')
console.log('k_discrete   = 0 (zero fitted discrete parameters; canonical lattices D_4, E_8, II_{1,1}, E_10, II_{25,1}, L_{5,2}, W_{24}, primes p in {2,3,5,7})')
console.log(
  `Regulators & numerical guards: open-interval grids N=${GRID_COARSE} & N=${GRID_FINE}, Richardson step h=${DERIVATIVE_STEP} (h/2=${DERIVATIVE_STEP / 2}), ` +
    `BFS cutoff depth=${BFS_MAX_DEPTH}, Chebyshev step horizon k=0..${CHEBYSHEV_MAX_STEP}, float tol=${FLOAT_TOLERANCE}, exact BigInt tol=0`
)
const totalVerifiedObservables =
  section1.benchmarks.length +
  2 +
  1 +
  4 +
  section3.w24Shells.length +
  section3.chebyshevValues.length +
  section4.oddPrimes.length +
  1 +
  5
console.log(
  `Independent verified observables: ${totalVerifiedObservables} ` +
    `(${section1.benchmarks.length} switch benchmarks + 2 grid convergence checks + 1 opposite-wall warp + 4 lattice foldings + ` +
    `${section3.w24Shells.length} BFS/Poincare shells + ${section3.chebyshevValues.length} Chebyshev/Pell steps + ` +
    `${section4.oddPrimes.length} mod-p prime quotients + 1 24-basepoint cusp census + 5 paired negative controls)`
)
console.log('')
console.log('PASS pathways-morphisms-into-3434: ALL CHECKS PASSED')

export {}
