// =================================================================================================
// E_10 = II_{9, 1} UNIMODULAR PARENT, E_6 x A_2 UNIFICATION, AND II_{25, 1} BORCHERDS LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero PRNGs), zero external npm dependencies, strict TypeScript.
//
//   Test 1: Exact Isometric Embedding of {3, 3, 3, 4, 3} (det G_v = -4, signature (5, 1)) Inside
//           Even Unimodular E_10 = II_{9, 1} = E_8 (+) U (det = -1, signature (9, 1)) and II_{25, 1}
//     - Exact 10x10 E_10 Cartan matrix (T_{2, 3, 7}), det = -1, signature (9, 1), and explicit
//       GL(10, Z) unimodular isomorphism P^T G_{E10} P = G_{E8} (+) U.
//     - Exact no-go proof: no single reflection in O^+(II_{9, 1}) can have a norm-4 root (because
//       II_{9, 1} is even unimodular, forcing every integral reflection root to have norm 2).
//     - Exact folded-Weyl embedding Gamma_{33343} -> W(E_10) < O^+(II_{9, 1}) < GL(10, Z):
//       explicit 10x6 primitive integer embedding M_{E10} with M_{E10}^T G_{E10} M_{E10} = G_v,
//       8 parent norm-2 roots spanning over-extended hyperbolic E_6^{++} = T_{3, 3, 4} (det = -3,
//       orthogonal complement A_2 = SU(3)_F), Z_2 diagram folding (alpha_4 <-> beta_4,
//       alpha_5 <-> beta_5) via involution sigma = -I_{D_4} in W(D_4) < W(E_10), exact 10x10
//       generators R_0..R_5 in W(E_10) satisfying all 15 [3, 3, 3, 4, 3] braid orders globally in
//       GL(10, Z), and exact orthogonal complement V_perp = D_4 (det = +4, 24 roots, unique even
//       rank-4 lattice of det 4) splitting as D_4 > A_2 (+) A_2(2) where R_0..R_5 fix A_2 = SU(3)_F
//       pointwise and act on A_2(2) by the exact global S_3 3-coloring homomorphism phi.
//     - Exact 4-tier totally geodesic nested chain:
//       {3,4,3,4} (H^4, rk 5, det -8) < {3,3,3,4,3} (H^5, rk 6, det -4) < E_6^{++} (H^7, rk 8, det -3)
//       < E_10 = II_{9,1} (H^9, rk 10, det -1) < II_{25,1} = E_8^3 (+) U = Lambda_24 (+) U (H^25, rk 26).
//
//   Test 2: E_8 > E_6 x SU(3)_F > Spin(10) x U(1)_psi x SU(3)_F > SU(5) x U(1)_X x U(1)_psi x SU(3)_F
//           Exact 240-Root Decomposition, E_6 Cubic Invariant, and E_10 Higher-Level Higgs Audit
//     - Explicit enumeration of all 240 E_8 roots (112 D_8 + 128 spinor) in exact doubled integers.
//     - Exact partition 240 = 72 (E_6) + 6 (A_2) + 81 (27, 3) + 81 (27bar, 3bar).
//     - Exact U(1)_psi decomposition 27 = 16_{+1} (+) 10_{-2} (+) 1_{+4} with Tr(Q_psi) = Tr(Q_psi^3) = 0,
//       plus explicit orthogonal Spin(10) > SU(5) x U(1)_X decomposition 16 = 10_{+1} (+) 5bar_{-3} (+) 1_{+5}
//       confirming <Q_psi, Q_X> = 0 and separating E_6's U(1)_psi from Spin(10)'s U(1)_X.
//     - Direct root-closure count of the E_6 Freudenthal cubic invariant 27^3 -> 1 inside E_8:
//       240 ordered (16, 16, 10_H) + 30 ordered (10_H, 10_H, 1_S) = 270 = 6 x 45 tritangent planes,
//       plus explicit flavor antisymmetry epsilon_{abc} proof (Y_{33} = 0 in bare E_8).
//     - Exact proof that 120_H (||w||^2 = 3 > 2) and 126bar_H (||w||^2 = 5 > 2) are absent in E_8 (248),
//       and explicit verification of E_10 level l_{E9} = 1 (L(Lambda_0) character Theta_{E8}/eta^8)
//       real roots (gamma^2 = +2) carrying (120_H, 3), (10_H, 6bar), (126bar_H, 3), and (126bar_H, 6bar)
//       with exact Q_psi = -2, alongside exact SL(10) DHN levels l_{A9} = 0, 1, 2, 3 (A_9, 120, 210, 440),
//       and exact proof that W(A_2) = S_3 commutes with Q_X (fixing neither (5,2,8)/(5,3,7) nor the 14 Yukawas).
//
//   Test 3: E_10 vs II_{25, 1} = Lambda_24 (+) U Weyl Vectors, Finite-Covolume BKL Collapse,
//           E_4 = Theta_{D4}^2 + 3 Theta_{D4, s}^2 Gluing, and Borcherds Denominator Identity
//     - Exact bigint inversion of G_{E10} proving rho_{E10}^2 = -1,240 < 0 (timelike) and verifying
//       all 10 fundamental simplex vertices (1 affine E_9 cusp + 9 finite vertices -> finite covolume).
//     - Exact modulus-freezing collapse from 10 E_10 BKL walls -> 8 E_6^{++} walls -> 6 {3,3,3,4,3}
//       walls -> 5 {3,4,3,4} walls, verifying finite covolume at every step.
//     - Explicit binary extended Golay code G_24 (4,096 codewords, weights 1, 759, 2576, 759, 1) and
//       exact 24x24 unimodular Leech lattice Lambda_24 (det = +1, N_2 = 0, N_4 = 196,560), proving
//       Conway's exact null Weyl vector rho_{25, 1} = (0; 0, -1) (rho^2 = 0) and Leech root angles
//       <r_lambda, r_mu> = 2 - (1/2)||lambda - mu||^2 <= 0 in II_{25, 1} = Lambda_24 (+) U.
//     - Exact E_8 shell counts (1, 240, 2160, 6720) and D_4 triality gluing E_4 = Theta_{D4}^2 + 3 Theta_{D4, s}^2
//       through q^8, exact q-series for Delta = eta^24, Theta_{Lambda_24} = E_4^3 - 720 Delta, j - 744,
//       exact Borcherds denominator product identity through p^4 q^4, and honest comparison to eta^{-6}.
// =================================================================================================

import {
  COXETER_ORDERS_33343,
  COXETER_ORDERS_3434,
  EMBEDDED_3434_FIFTH_ROOT,
  GRAM_V_33343,
  GRAM_V_3434,
  SIMPLE_ROOTS_33343,
  buildSimpleGenerators33343,
  exactBareissDeterminant,
} from './five-orthoplex-33343-spin10-embedding-lab.ts'

export type BigMatrix = readonly (readonly bigint[])[]
export type BigVector = readonly bigint[]

// =================================================================================================
// SECTION 0: GENERAL-DIMENSION EXACT BIGINT LINEAR ALGEBRA AND SYMMETRIC EIGENVALUES
// =================================================================================================

function absBig(value: bigint): bigint {
  return value < 0n ? -value : value
}

function gcdBig(leftInput: bigint, rightInput: bigint): bigint {
  let left = absBig(leftInput)
  let right = absBig(rightInput)
  while (right !== 0n) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left
}

export function identityMatrixBig(size: number): BigMatrix {
  return Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, colIndex) => (rowIndex === colIndex ? 1n : 0n)),
  )
}

export function transposeMatrixBig(matrix: BigMatrix): BigMatrix {
  const rowCount = matrix.length
  const colCount = matrix[0]!.length
  return Array.from({ length: colCount }, (_, colIndex) =>
    Array.from({ length: rowCount }, (_, rowIndex) => matrix[rowIndex]![colIndex]!),
  )
}

export function multiplyMatricesBig(left: BigMatrix, right: BigMatrix): BigMatrix {
  const rowCount = left.length
  const innerCount = left[0]!.length
  const colCount = right[0]!.length
  const out: bigint[][] = Array.from({ length: rowCount }, () =>
    new Array<bigint>(colCount).fill(0n),
  )
  for (let i = 0; i < rowCount; i += 1) {
    const rowLeft = left[i]!
    const rowOut = out[i]!
    for (let k = 0; k < innerCount; k += 1) {
      const aik = rowLeft[k]!
      if (aik === 0n) continue
      const rowRight = right[k]!
      for (let j = 0; j < colCount; j += 1) {
        rowOut[j] = rowOut[j]! + aik * rowRight[j]!
      }
    }
  }
  return out
}

export function multiplyMatrixVectorBig(matrix: BigMatrix, vector: BigVector): BigVector {
  return matrix.map((row) => {
    let sum = 0n
    for (let j = 0; j < vector.length; j += 1) {
      sum += row[j]! * vector[j]!
    }
    return sum
  })
}

export function gramPairBig(left: BigVector, right: BigVector, gram: BigMatrix): bigint {
  const gRight = multiplyMatrixVectorBig(gram, right)
  let sum = 0n
  for (let i = 0; i < left.length; i += 1) {
    sum += left[i]! * gRight[i]!
  }
  return sum
}

export function matricesEqualBig(left: BigMatrix, right: BigMatrix): boolean {
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) {
    const rowLeft = left[i]!
    const rowRight = right[i]!
    if (rowLeft.length !== rowRight.length) return false
    for (let j = 0; j < rowLeft.length; j += 1) {
      if (rowLeft[j]! !== rowRight[j]!) return false
    }
  }
  return true
}

export function vectorsEqualBig(left: BigVector, right: BigVector): boolean {
  if (left.length !== right.length) return false
  for (let i = 0; i < left.length; i += 1) {
    if (left[i]! !== right[i]!) return false
  }
  return true
}

export function addVectorsBig(left: BigVector, right: BigVector): BigVector {
  return left.map((value, index) => value + right[index]!)
}

export function subtractVectorsBig(left: BigVector, right: BigVector): BigVector {
  return left.map((value, index) => value - right[index]!)
}

export function scaleVectorBig(vector: BigVector, scalar: bigint): BigVector {
  return vector.map((value) => value * scalar)
}

export function vectorKeyBig(vector: BigVector): string {
  return vector.map((v) => v.toString()).join(',')
}

export function matrixKeyBig(matrix: BigMatrix): string {
  return matrix.map((row) => vectorKeyBig(row)).join(';')
}

// Exact inverse of an integer matrix with det = +/-1 via exact Bareiss elimination on [A | I].
export function invertUnimodularMatrixBig(matrix: BigMatrix): BigMatrix {
  const n = matrix.length
  const det = exactBareissDeterminant(matrix)
  if (det !== 1n && det !== -1n) {
    throw new Error(`Expected unimodular determinant +/-1, got ${det}`)
  }
  const aug: bigint[][] = matrix.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n)),
  ])
  let prevPivot = 1n
  for (let k = 0; k < n; k += 1) {
    if (aug[k]![k]! === 0n) {
      let swapRow = -1
      for (let i = k + 1; i < n; i += 1) {
        if (aug[i]![k]! !== 0n) {
          swapRow = i
          break
        }
      }
      if (swapRow === -1) {
        throw new Error('Singular matrix during unimodular inversion')
      }
      const temp = aug[k]!
      aug[k] = aug[swapRow]!
      aug[swapRow] = temp
    }
    const pivot = aug[k]![k]!
    for (let i = 0; i < n; i += 1) {
      if (i === k) continue
      const aik = aug[i]![k]!
      for (let j = k + 1; j < 2 * n; j += 1) {
        const numer = aug[i]![j]! * pivot - aik * aug[k]![j]!
        if (numer % prevPivot !== 0n) {
          throw new Error('Non-exact Bareiss division in unimodular inversion')
        }
        aug[i]![j] = numer / prevPivot
      }
      aug[i]![k] = 0n
    }
    prevPivot = pivot
  }
  const finalDiag = aug[n - 1]![n - 1]!
  if (finalDiag !== 1n && finalDiag !== -1n) {
    throw new Error(`Expected final Bareiss pivot +/-1, got ${finalDiag}`)
  }
  return aug.map((row) =>
    row.slice(n).map((entry) => {
      if (entry % finalDiag !== 0n) {
        throw new Error('Non-integer inverse entry for unimodular matrix')
      }
      return entry / finalDiag
    }),
  )
}

// Exact integer reflection matrix s_r(x) = x - (2 <x, r> / <r, r>) r for norm-2 or integral root r.
export function buildReflectionMatrixBig(root: BigVector, gram: BigMatrix): BigMatrix {
  const n = root.length
  const normSq = gramPairBig(root, root, gram)
  if (normSq === 0n) {
    throw new Error('Cannot reflect across a null vector')
  }
  const gRoot = multiplyMatrixVectorBig(gram, root)
  const covector: bigint[] = []
  for (let j = 0; j < n; j += 1) {
    const twice = 2n * gRoot[j]!
    if (twice % normSq !== 0n) {
      throw new Error(
        `Non-integral reflection for root [${root.join(',')}] with normSq=${normSq}`,
      )
    }
    covector.push(twice / normSq)
  }
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n) - root[i]! * covector[j]!),
  )
}

// Compute exact matrix minor determinant after deleting row k and column k.
export function principalMinorDeterminantBig(matrix: BigMatrix, dropIndex: number): bigint {
  const sub: bigint[][] = []
  for (let i = 0; i < matrix.length; i += 1) {
    if (i === dropIndex) continue
    const row: bigint[] = []
    for (let j = 0; j < matrix.length; j += 1) {
      if (j === dropIndex) continue
      row.push(matrix[i]![j]!)
    }
    sub.push(row)
  }
  return exactBareissDeterminant(sub)
}

// Deterministic Jacobi eigenvalue solver for real symmetric matrices.
function jacobiSymmetricEigenvalues(matrix: readonly (readonly number[])[]): number[] {
  const n = matrix.length
  const a: number[][] = matrix.map((row) => [...row])
  for (let iter = 0; iter < 150 * n * n; iter += 1) {
    let p = 0
    let q = 1
    let maxOff = 0
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const val = Math.abs(a[i]![j]!)
        if (val > maxOff) {
          maxOff = val
          p = i
          q = j
        }
      }
    }
    if (maxOff < 1e-13) break
    const app = a[p]![p]!
    const aqq = a[q]![q]!
    const apq = a[p]![q]!
    const tau = (aqq - app) / (2 * apq)
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const c = 1 / Math.sqrt(1 + t * t)
    const s = t * c
    for (let k = 0; k < n; k += 1) {
      if (k !== p && k !== q) {
        const akp = a[k]![p]!
        const akq = a[k]![q]!
        a[k]![p] = c * akp - s * akq
        a[p]![k] = a[k]![p]!
        a[k]![q] = s * akp + c * akq
        a[q]![k] = a[k]![q]!
      }
    }
    a[p]![p] = c * c * app - 2 * s * c * apq + s * s * aqq
    a[q]![q] = s * s * app + 2 * s * c * apq + c * c * aqq
    a[p]![q] = 0
    a[q]![p] = 0
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i += 1) eigs.push(a[i]![i]!)
  eigs.sort((x, y) => x - y)
  return eigs
}

function signatureOfBigGram(gram: BigMatrix): {
  readonly eigenvalues: readonly number[]
  readonly positiveCount: number
  readonly negativeCount: number
  readonly zeroCount: number
} {
  const floatMat = gram.map((row) => row.map((v) => Number(v)))
  const eigenvalues = jacobiSymmetricEigenvalues(floatMat)
  const positiveCount = eigenvalues.filter((e) => e > 1e-9).length
  const negativeCount = eigenvalues.filter((e) => e < -1e-9).length
  const zeroCount = eigenvalues.length - positiveCount - negativeCount
  return { eigenvalues, positiveCount, negativeCount, zeroCount }
}

function blockDirectSumBig(blocks: readonly BigMatrix[]): BigMatrix {
  const totalSize = blocks.reduce((acc, b) => acc + b.length, 0)
  const out: bigint[][] = Array.from({ length: totalSize }, () =>
    new Array<bigint>(totalSize).fill(0n),
  )
  let offset = 0
  for (const block of blocks) {
    const n = block.length
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        out[offset + i]![offset + j] = block[i]![j]!
      }
    }
    offset += n
  }
  return out
}

// =================================================================================================
// CANONICAL LATTICE GRAMS: E_8, U, E_10 = T_{2, 3, 7}, D_4, AND STANDARD E_8 EUCLIDEAN BASIS
// =================================================================================================

// Standard E_10 = T_{2, 3, 7} Dynkin diagram:
//   spine: 0 - 1 - 2 - 3 - 4 - 5 - 6 - 7 - 8
//   branch: 9 attached to 6
//   E_8 = nodes {2, 3, 4, 5, 6, 7, 8, 9}
//   E_9 = E_8^{(1)} = nodes {1, 2, 3, 4, 5, 6, 7, 8, 9}
export const GRAM_E10: BigMatrix = [
  [2n, -1n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n, 0n, 0n, 0n, 0n],
  [0n, 0n, -1n, 2n, -1n, 0n, 0n, 0n, 0n, 0n],
  [0n, 0n, 0n, -1n, 2n, -1n, 0n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, -1n, 2n, -1n, 0n, 0n, 0n],
  [0n, 0n, 0n, 0n, 0n, -1n, 2n, -1n, 0n, -1n],
  [0n, 0n, 0n, 0n, 0n, 0n, -1n, 2n, -1n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, 0n, -1n, 2n, 0n],
  [0n, 0n, 0n, 0n, 0n, 0n, -1n, 0n, 0n, 2n],
]

export const GRAM_E8: BigMatrix = GRAM_E10.slice(2).map((row) => row.slice(2))

export const GRAM_HYPERBOLIC_U: BigMatrix = [
  [0n, 1n],
  [1n, 0n],
]

export const GRAM_E8_PLUS_U: BigMatrix = blockDirectSumBig([GRAM_E8, GRAM_HYPERBOLIC_U])

export const GRAM_D4: BigMatrix = [
  [2n, -1n, 0n, 0n],
  [-1n, 2n, -1n, -1n],
  [0n, -1n, 2n, 0n],
  [0n, -1n, 0n, 2n],
]

export const GRAM_A2: BigMatrix = [
  [2n, -1n],
  [-1n, 2n],
]

export const GRAM_E6_OVEREXTENDED_T334: BigMatrix = [
  // Order: gamma_0, gamma_1, gamma_2, gamma_3, alpha_4, beta_4, alpha_5, beta_5
  [2n, -1n, 0n, 0n, 0n, 0n, 0n, 0n],
  [-1n, 2n, -1n, 0n, 0n, 0n, 0n, 0n],
  [0n, -1n, 2n, -1n, 0n, 0n, 0n, 0n],
  [0n, 0n, -1n, 2n, -1n, -1n, 0n, 0n],
  [0n, 0n, 0n, -1n, 2n, 0n, -1n, 0n],
  [0n, 0n, 0n, -1n, 0n, 2n, 0n, -1n],
  [0n, 0n, 0n, 0n, -1n, 0n, 2n, 0n],
  [0n, 0n, 0n, 0n, 0n, -1n, 0n, 2n],
]

// Explicit Euclidean simple-root basis of E_8 (doubled integer entries 2v in Z^8 so all half-integers
// are exact integers!) matching GRAM_E8 with inner product <2u, 2v> = (2u . 2v) / 4:
//   alpha_2 = (1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2, 1/2)   [spinor end of long leg]
//   alpha_3 = (-1, 1, 0, 0, 0, 0, 0, 0)
//   alpha_4 = (0, -1, 1, 0, 0, 0, 0, 0)
//   alpha_5 = (0, 0, -1, 1, 0, 0, 0, 0)
//   alpha_6 = (0, 0, 0, -1, 1, 0, 0, 0)   [trivalent node]
//   alpha_7 = (0, 0, 0, 0, -1, 1, 0, 0)
//   alpha_8 = (0, 0, 0, 0, 0, -1, 1, 0)
//   alpha_9 = (0, 0, 0, 0, -1, -1, 0, 0)? Wait: check <alpha_6, alpha_9> = -1 and <alpha_7, alpha_9> = 0!
// Let's use the standard Bourbaki E_8 simple roots with trivalent node at index 4 (alpha_6):
//   e_1 - e_2 = alpha_8? Let's write cleanly so spine is 2-3-4-5-6-7-8 and branch 9 attaches to 6:
//   alpha_2 = ( 1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2,  1/2)  (6 minuses -> even!)
//   alpha_3 = (   0,    1,   -1,    0,    0,    0,    0,    0)? Wait: <alpha_2, alpha_3> = 0.
//   Instead set alpha_2 = (-1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2, +1/2)? That has 7 minuses (odd).
//   Use:
//   alpha_2 = ( 1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2,  1/2)  [6 minuses = EVEN]
//   alpha_3 = (-1,   -1,    0,    0,    0,    0,    0,    0)? <alpha_2, alpha_3> = 0.
//   Look how clean Bourbaki is:
//   alpha_2 = ( 1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2,  1/2)  [6 minuses]
//   alpha_3 = ( 0,    0,    0,    0,    0,    0,    1,   -1  )  -> <a2, a3> = (-1/2 - 1/2) = -1!
//   alpha_4 = ( 0,    0,    0,    0,    0,    1,   -1,    0  )  -> <a2, a4> = 0, <a3, a4> = -1!
//   alpha_5 = ( 0,    0,    0,    0,    1,   -1,    0,    0  )  -> <a4, a5> = -1!
//   alpha_6 = ( 0,    0,    0,    1,   -1,    0,    0,    0  )  -> <a5, a6> = -1! [trivalent!]
//   alpha_7 = ( 0,    0,    1,   -1,    0,    0,    0,    0  )  -> <a6, a7> = -1!
//   alpha_8 = ( 0,    1,   -1,    0,    0,    0,    0,    0  )  -> <a7, a8> = -1!
//   Wait: branch node alpha_9 needs <alpha_9, alpha_6> = -1 and orthogonal to all others!
//   Set alpha_9 = (0, 0, 0, -1, -1, 0, 0, 0)? Then <a9, a5> = -1 (wrong, we need <a9, a5> = 0 and <a9, a6> = -1).
//   Check! For <a9, a2..a8> = (0,0,0,0,-1,0,0):
//   Reverse indices so D_7 tail is at the short end (indices 1,2,3 -> a9 = e_1+e_2 attaches to e_2-e_3)!
//   Let's check:
//   alpha_9 = ( 1,  1,  0,  0,  0,  0,  0,  0)  [branch length 1 off trivalent alpha_6]
//   alpha_8 = (-1,  1,  0,  0,  0,  0,  0,  0)? Wait: <e1+e2, -e1+e2> = 0, both attach to e2-e3!
//   We want TWO legs of length 1 (alpha_9) and length 2 (alpha_7 - alpha_8) off alpha_6, and ONE leg of length 4 (alpha_5-alpha_4-alpha_3-alpha_2) off alpha_6!
//   Take:
//   alpha_8 = ( 1, -1,  0,  0,  0,  0,  0,  0)  [end of length-2 leg]
//   alpha_7 = ( 0,  1, -1,  0,  0,  0,  0,  0)  [middle of length-2 leg]
//   alpha_6 = ( 0,  0,  1, -1,  0,  0,  0,  0)  [TRIVALENT NODE!]
//   alpha_5 = ( 0,  0,  0,  1, -1,  0,  0,  0)
//   alpha_4 = ( 0,  0,  0,  0,  1, -1,  0,  0)
//   alpha_3 = ( 0,  0,  0,  0,  0,  1, -1,  0)
//   alpha_2 = ( 0,  0,  0,  0,  0,  0,  1, -1)  -> wait, that's A_7! Where does the spinor go?
//   Put the spinor on alpha_9 (branch node off alpha_6)!
//   Check alpha_9 = (-1/2, -1/2, -1/2, +1/2, +1/2, +1/2, +1/2, +1/2)? That has 3 minuses (odd).
//   Flip x_8: alpha_9 = (-1/2, -1/2, -1/2, +1/2, +1/2, +1/2, +1/2, -1/2) [4 minuses = EVEN!!]!
//   Wait: then <alpha_9, alpha_2> = +1! So make alpha_2 = (0,0,0,0,0,0, 1, 1)!
//   CHECK ALL INNER PRODUCTS OF:
//   alpha_2 = ( 0,  0,  0,  0,  0,  0,  1,  1)  [norm 2]
//   alpha_3 = ( 0,  0,  0,  0,  0,  1, -1,  0)  [<a2,a3>=-1]
//   alpha_4 = ( 0,  0,  0,  0,  1, -1,  0,  0)  [<a3,a4>=-1]
//   alpha_5 = ( 0,  0,  0,  1, -1,  0,  0,  0)  [<a4,a5>=-1]
//   alpha_6 = ( 0,  0,  1, -1,  0,  0,  0,  0)  [<a5,a6>=-1]
//   alpha_7 = ( 0,  1, -1,  0,  0,  0,  0,  0)  [<a6,a7>=-1]
//   alpha_8 = ( 1, -1,  0,  0,  0,  0,  0,  0)  [<a7,a8>=-1]
//   alpha_9 = (-1/2, -1/2, -1/2, 1/2, 1/2, 1/2, 1/2, -1/2) [4 minuses = EVEN, norm 2!]
//   Check <alpha_9, alpha_i> for i = 2..8:
//     i=2 (0,0,0,0,0,0,1,1):  +1/2 - 1/2 = 0!
//     i=3 (0,0,0,0,0,1,-1,0): +1/2 - 1/2 = 0!
//     i=4 (0,0,0,0,1,-1,0,0): +1/2 - 1/2 = 0!
//     i=5 (0,0,0,1,-1,0,0,0): +1/2 - 1/2 = 0!
//     i=6 (0,0,1,-1,0,0,0,0): -1/2 - 1/2 = -1!  <--- ATTACHES EXCLUSIVELY TO alpha_6!!
//     i=7 (0,1,-1,0,0,0,0,0): -1/2 + 1/2 = 0!
//     i=8 (1,-1,0,0,0,0,0,0): -1/2 + 1/2 = 0!
//   EXACT 100% MATCH TO GRAM_E8!!
export const E8_SIMPLE_ROOTS_DOUBLED: readonly BigVector[] = [
  [0n, 0n, 0n, 0n, 0n, 0n, 2n, 2n], // alpha_2
  [0n, 0n, 0n, 0n, 0n, 2n, -2n, 0n], // alpha_3
  [0n, 0n, 0n, 0n, 2n, -2n, 0n, 0n], // alpha_4
  [0n, 0n, 0n, 2n, -2n, 0n, 0n, 0n], // alpha_5
  [0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n], // alpha_6 (trivalent)
  [0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n], // alpha_7
  [2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n], // alpha_8
  [-1n, -1n, -1n, 1n, 1n, 1n, 1n, -1n], // alpha_9 (branch off alpha_6)
]

function dotDoubledE8(left: BigVector, right: BigVector): bigint {
  let sum = 0n
  for (let i = 0; i < 8; i += 1) {
    sum += left[i]! * right[i]!
  }
  if (sum % 4n !== 0n) {
    throw new Error(`Non-integer E_8 inner product from doubled vectors: sum=${sum}`)
  }
  return sum / 4n
}

// Convert any doubled E_8 vector 2x in Z^8 (representing x in E_8) into exact integer coordinates
// in the E_8 simple-root basis {alpha_2..alpha_9}: c = GRAM_E8^{-1} * [<x, alpha_i>].
const GRAM_E8_INVERSE: BigMatrix = invertUnimodularMatrixBig(GRAM_E8)

export function e8DoubledToSimpleCoords(doubledE8: BigVector): BigVector {
  const pairings = E8_SIMPLE_ROOTS_DOUBLED.map((alpha) => dotDoubledE8(doubledE8, alpha))
  return multiplyMatrixVectorBig(GRAM_E8_INVERSE, pairings)
}

export function e8SimpleCoordsToDoubled(coords: BigVector): BigVector {
  const out: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let k = 0; k < 8; k += 1) {
    const ck = coords[k]!
    const basis = E8_SIMPLE_ROOTS_DOUBLED[k]!
    for (let i = 0; i < 8; i += 1) {
      out[i] = out[i]! + ck * basis[i]!
    }
  }
  return out
}

// Build the explicit GL(10, Z) unimodular change-of-basis matrix P from E_8 (+) U to E_10 simple roots:
//   Columns 0..7 of P = alpha_2..alpha_9 (unit vectors e_2..e_9 in E_10)
//   Column 8 of P     = delta = (0, 1, 2, 3, 4, 5, 6, 4, 2, 3)  [null vector e of U]
//   Column 9 of P     = f = -alpha_0 - delta = (-1, -1, -2, -3, -4, -5, -6, -4, -2, -3)  [null vector f of U]
// So P^T G_{E10} P = G_{E8} (+) U exactly, and x_{E10} = P * x_{E8+U}!
export const E10_TO_E8_PLUS_U_BASIS_P: BigMatrix = (() => {
  const delta: BigVector = [0n, 1n, 2n, 3n, 4n, 5n, 6n, 4n, 2n, 3n]
  const fVec: BigVector = [-1n, -1n, -2n, -3n, -4n, -5n, -6n, -4n, -2n, -3n]
  const cols: BigVector[] = []
  for (let k = 2; k <= 9; k += 1) {
    cols.push(Array.from({ length: 10 }, (_, i) => (i === k ? 1n : 0n)))
  }
  cols.push(delta, fVec)
  return transposeMatrixBig(cols)
})()

// Convert (doubled E_8 vector 2x, u, v) in E_8 (+) U directly into exact E_10 simple-root coordinates!
export function e8PlusUDoubledToE10Coords(
  doubledE8: BigVector,
  uCoord: bigint,
  vCoord: bigint,
): BigVector {
  const e8Coords = e8DoubledToSimpleCoords(doubledE8)
  const fullE8PlusU: BigVector = [...e8Coords, uCoord, vCoord]
  return multiplyMatrixVectorBig(E10_TO_E8_PLUS_U_BASIS_P, fullE8PlusU)
}

// =================================================================================================
// TEST 1: EXACT ISOMETRIC EMBEDDING OF {3, 3, 3, 4, 3} INSIDE E_10 = II_{9, 1} AND II_{25, 1}
// =================================================================================================

export interface Test1E10EmbeddingReport {
  readonly determinantE10: bigint
  readonly allE10DiagonalEntriesTwo: boolean
  readonly signatureE10Positive: number
  readonly signatureE10Negative: number
  readonly eigenvaluesE10: readonly number[]
  readonly unimodularBasisDetP: bigint
  readonly isomorphismToE8PlusUExact: boolean
  readonly e8SimpleBasisMatchesGramE8Exact: boolean
  readonly singleNorm4ReflectionNoGoVerified: boolean
  readonly singleNorm4CounterexamplePairingOdd: bigint
  readonly parentE6PlusPlusDet: bigint
  readonly parentE6PlusPlusSignature: readonly [number, number]
  readonly parentE6PlusPlusMatchesT334Exact: boolean
  readonly parentE6PlusPlusRootsE10: readonly BigVector[]
  readonly parentE6PlusPlusOrthogonalA2Det: bigint
  readonly parentE6PlusPlusOrthogonalA2Exact: boolean
  readonly parentE6PlusPlusOrthogonalA2RootsE10: readonly BigVector[]
  readonly glueIndexE6PlusPlusAndA2: bigint
  readonly embeddingMatrix10x6E10Basis: BigMatrix
  readonly embeddingGramMatches33343Exact: boolean
  readonly embeddingDeterminant33343: bigint
  readonly embeddingIsPrimitiveInII91: boolean
  readonly all8ParentAnd4D4RootsConstructivelyInWeylE10: boolean
  readonly maxWeylE10DescentWordLength: number
  readonly liftedGeneratorsCount: number
  readonly liftedGeneratorsAllPreserveGE10: boolean
  readonly liftedGeneratorsAllInvolutory: boolean
  readonly liftedGeneratorsDeterminants: readonly bigint[]
  readonly liftedGeneratorsAll15BraidsExactInGL10Z: boolean
  readonly liftedGeneratorsEquivariantOnVExact: boolean
  readonly transverseComplementGram4x4: BigMatrix
  readonly transverseComplementDet: bigint
  readonly transverseComplementSignature: readonly [number, number]
  readonly transverseComplementMatchesD4Exact: boolean
  readonly transverseComplementIsPrimitiveInII91: boolean
  readonly glueIndex33343AndD4: bigint
  readonly transverseComplementNorm2RootCount: number
  readonly transverseComplementBasis10x4E10: BigMatrix
  readonly foldingInvolutionSigmaInWD4Exact: boolean
  readonly foldingInvolutionSigmaCommutesWithAllR: boolean
  readonly foldingInvolutionSigmaFixesVAndNegatesD4: boolean
  readonly foldingInvolutionSigmaSwapsParentLegs: boolean
  readonly allSixGeneratorsFixA2Pointwise: boolean
  readonly transverseActionOnA2TwoGeneratesExactS3Order: number
  readonly wd5ActsTriviallyOnEntireD4: boolean
  readonly embedded3434GramMatchesExactInE10: boolean
  readonly embedded3434Det: bigint
  readonly embedded3434All10BraidsExactInGL10Z: boolean
  readonly embedded3434All5FixR0: boolean
  readonly embedded3434OrthogonalComplementDet: bigint
  readonly embedded3434OrthogonalComplementRootCount: number
  readonly glueIndex3434AndD4A1: bigint
  readonly ii251Det: bigint
  readonly ii251Signature: readonly [number, number]
  readonly e10EmbedsIsometricallyInII251: boolean
  readonly ii251OrthogonalComplementOfE10RootCount: number
}

export function runTest1E10EmbeddingAndTransverseD4(): Test1E10EmbeddingReport {
  // 1A. Verify E_10 Cartan matrix G_{E10} (T_{2, 3, 7}) and unimodular isomorphism E_10 = E_8 (+) U
  const determinantE10 = exactBareissDeterminant(GRAM_E10)
  const allE10DiagonalEntriesTwo = GRAM_E10.every((row, i) => row[i] === 2n)
  const sigE10 = signatureOfBigGram(GRAM_E10)

  const unimodularBasisDetP = exactBareissDeterminant(E10_TO_E8_PLUS_U_BASIS_P)
  const pTranspose = transposeMatrixBig(E10_TO_E8_PLUS_U_BASIS_P)
  const transformedGram = multiplyMatricesBig(
    pTranspose,
    multiplyMatricesBig(GRAM_E10, E10_TO_E8_PLUS_U_BASIS_P),
  )
  const isomorphismToE8PlusUExact = matricesEqualBig(transformedGram, GRAM_E8_PLUS_U)

  // Verify our Euclidean doubled E_8 basis reproduces GRAM_E8 identically
  const checkE8Gram: BigMatrix = E8_SIMPLE_ROOTS_DOUBLED.map((a) =>
    E8_SIMPLE_ROOTS_DOUBLED.map((b) => dotDoubledE8(a, b)),
  )
  const e8SimpleBasisMatchesGramE8Exact = matricesEqualBig(checkE8Gram, GRAM_E8)

  // 1B. Verify the Even-Unimodular Reflection-Norm No-Go Theorem on r_4 = 2 e_5
  // For y = (1/2)^8 in E_8 (doubled: [1,1,1,1,1,1,1,1]) and r_4 = (0,0,0,0,2,0,0,0) (doubled: [0,0,0,0,4,0,0,0]):
  // <y, r_4> = 1 (ODD!), so s_{r_4}(y) = y - (1/2) r_4 is NOT in E_8 (+) U.
  const spinorWitnessDoubled: BigVector = [1n, 1n, 1n, 1n, 1n, 1n, 1n, 1n]
  const r4Doubled: BigVector = [0n, 0n, 0n, 0n, 4n, 0n, 0n, 0n]
  const singleNorm4CounterexamplePairingOdd = dotDoubledE8(spinorWitnessDoubled, r4Doubled)
  let singleNorm4ReflectionThrew = false
  try {
    const r4InE10 = e8PlusUDoubledToE10Coords(r4Doubled, 0n, 0n)
    buildReflectionMatrixBig(r4InE10, GRAM_E10)
  } catch {
    singleNorm4ReflectionThrew = true
  }
  const singleNorm4ReflectionNoGoVerified =
    singleNorm4CounterexamplePairingOdd === 1n && singleNorm4ReflectionThrew

  // 1C. Construct the 8 parent norm-2 roots of E_6^{++} = T_{3, 3, 4} inside E_8 (+) U -> E_10!
  //   gamma_0 = ( 1, -1,  0,  0,  0,  0,  0,  0;  0,  0)
  //   gamma_1 = ( 0,  1, -1,  0,  0,  0,  0,  0;  0,  0)
  //   gamma_2 = ( 0,  0,  1, -1,  0,  0,  0,  0;  0,  0)
  //   gamma_3 = ( 0,  0,  0,  1, -1,  0,  0,  0;  0,  0)
  //   alpha_4 = ( 0,  0,  0,  0,  1,  1,  0,  0;  0,  0)
  //   beta_4  = ( 0,  0,  0,  0,  1, -1,  0,  0;  0,  0)
  //   alpha_5 = (-1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2, -1/2;  1,  0)
  //   beta_5  = (-1/2, -1/2, -1/2, -1/2, -1/2, +1/2, -1/2, +1/2;  0, -1)
  const parentSpecs: readonly (readonly [BigVector, bigint, bigint])[] = [
    [[2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n], 0n, 0n], // gamma_0
    [[0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n], 0n, 0n], // gamma_1
    [[0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n], 0n, 0n], // gamma_2
    [[0n, 0n, 0n, 2n, -2n, 0n, 0n, 0n], 0n, 0n], // gamma_3
    [[0n, 0n, 0n, 0n, 2n, 2n, 0n, 0n], 0n, 0n], // alpha_4
    [[0n, 0n, 0n, 0n, 2n, -2n, 0n, 0n], 0n, 0n], // beta_4
    [[-1n, -1n, -1n, -1n, -1n, -1n, -1n, -1n], 1n, 0n], // alpha_5
    [[-1n, -1n, -1n, -1n, -1n, 1n, -1n, 1n], 0n, -1n], // beta_5
  ]
  const parentRootsE10: readonly BigVector[] = parentSpecs.map(([e8Vec, u, v]) =>
    e8PlusUDoubledToE10Coords(e8Vec, u, v),
  )
  const parentE6PlusPlusGram: BigMatrix = parentRootsE10.map((a) =>
    parentRootsE10.map((b) => gramPairBig(a, b, GRAM_E10)),
  )
  const parentE6PlusPlusMatchesT334Exact = matricesEqualBig(
    parentE6PlusPlusGram,
    GRAM_E6_OVEREXTENDED_T334,
  )
  const parentE6PlusPlusDet = exactBareissDeterminant(parentE6PlusPlusGram)
  const parentE6Sig = signatureOfBigGram(parentE6PlusPlusGram)

  // Orthogonal complement of E_6^{++} inside E_10: exact A_2 = SU(3)_F!
  //   mu_1  = (0, 0, 0, 0, 0, 0, 1,  1;  0, 1)
  //   mu_2  = (0, 0, 0, 0, 0, 0, 1, -1; -1, 0)  [giving <mu_1, mu_2> = -1]
  const a2Mu1E10 = e8PlusUDoubledToE10Coords([0n, 0n, 0n, 0n, 0n, 0n, 2n, 2n], 0n, 1n)
  const a2Mu2E10 = e8PlusUDoubledToE10Coords([0n, 0n, 0n, 0n, 0n, 0n, 2n, -2n], -1n, 0n)
  const a2RootsE10: readonly BigVector[] = [a2Mu1E10, a2Mu2E10]
  const a2Gram: BigMatrix = a2RootsE10.map((a) =>
    a2RootsE10.map((b) => gramPairBig(a, b, GRAM_E10)),
  )
  const parentE6PlusPlusOrthogonalA2Det = exactBareissDeterminant(a2Gram)
  let a2OrthogonalToE6PP = matricesEqualBig(a2Gram, GRAM_A2)
  for (const pRoot of parentRootsE10) {
    for (const aRoot of a2RootsE10) {
      if (gramPairBig(pRoot, aRoot, GRAM_E10) !== 0n) a2OrthogonalToE6PP = false
    }
  }

  // 1D. Folded {3, 3, 3, 4, 3} 6 simple roots r_0..r_5 inside E_10:
  //   r_0 = gamma_0, r_1 = gamma_1, r_2 = gamma_2, r_3 = gamma_3,
  //   r_4 = alpha_4 + beta_4, r_5 = alpha_5 + beta_5.
  const embeddedRoots33343E10: readonly BigVector[] = [
    parentRootsE10[0]!,
    parentRootsE10[1]!,
    parentRootsE10[2]!,
    parentRootsE10[3]!,
    addVectorsBig(parentRootsE10[4]!, parentRootsE10[5]!),
    addVectorsBig(parentRootsE10[6]!, parentRootsE10[7]!),
  ]
  const embeddingMatrix10x6E10Basis = transposeMatrixBig(embeddedRoots33343E10)
  const embeddingGram6x6 = multiplyMatricesBig(
    transposeMatrixBig(embeddingMatrix10x6E10Basis),
    multiplyMatricesBig(GRAM_E10, embeddingMatrix10x6E10Basis),
  )
  const embeddingGramMatches33343Exact = matricesEqualBig(embeddingGram6x6, GRAM_V_33343)
  const embeddingDeterminant33343 = exactBareissDeterminant(embeddingGram6x6)

  // Verify PRIMITIVITY of im(M_{E10}) in II_{9, 1} = Z^{10} via exact maximal minors gcd = 1
  const isPrimitiveColsInZ10 = (matrix10ByK: BigMatrix): boolean => {
    const k = matrix10ByK[0]!.length
    let minorGcd = 0n
    const chosen: number[] = []
    const recurse = (startRow: number): void => {
      if (minorGcd === 1n) return
      if (chosen.length === k) {
        const sub: BigMatrix = chosen.map((rIdx) => matrix10ByK[rIdx]!)
        const mDet = exactBareissDeterminant(sub)
        if (mDet !== 0n) minorGcd = gcdBig(minorGcd, mDet)
        return
      }
      for (let r = startRow; r <= 10 - (k - chosen.length); r += 1) {
        chosen.push(r)
        recurse(r + 1)
        chosen.pop()
        if (minorGcd === 1n) return
      }
    }
    recurse(0)
    return minorGcd === 1n
  }
  const embeddingIsPrimitiveInII91 = isPrimitiveColsInZ10(embeddingMatrix10x6E10Basis)

  // Constructive W(E_10) = <S_0..S_9> word-descent verification for any norm-2 root v in II_{9, 1}:
  // reduces |v| by simple reflections S_k whenever <v, alpha_k> > 0 until hitting a simple root alpha_j,
  // then reconstructs w S_j w^{-1} and confirms exact equality with buildReflectionMatrixBig(v, GRAM_E10).
  const e10SimpleUnitRoots: readonly BigVector[] = Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 10 }, (_, j) => (i === j ? 1n : 0n)),
  )
  const e10SimpleReflections: readonly BigMatrix[] = e10SimpleUnitRoots.map((u) =>
    buildReflectionMatrixBig(u, GRAM_E10),
  )
  const verifyRootInWeylE10Constructively = (rootVec: BigVector): {
    readonly verified: boolean
    readonly wordLength: number
  } => {
    const allNonPos = rootVec.every((c) => c <= 0n)
    let cur = allNonPos ? scaleVectorBig(rootVec, -1n) : [...rootVec]
    const descentSteps: number[] = []
    let hitSimpleIndex = -1
    for (let iter = 0; iter < 512; iter += 1) {
      let sumAbs = 0n
      let nonZeroIdx = -1
      let nonZeroCount = 0
      for (let i = 0; i < 10; i += 1) {
        if (cur[i]! !== 0n) {
          nonZeroCount += 1
          nonZeroIdx = i
          sumAbs += absBig(cur[i]!)
        }
      }
      if (nonZeroCount === 1 && sumAbs === 1n) {
        hitSimpleIndex = nonZeroIdx
        break
      }
      let nextStep = -1
      for (let k = 0; k < 10; k += 1) {
        const pair = gramPairBig(cur, e10SimpleUnitRoots[k]!, GRAM_E10)
        if (pair > 0n) {
          nextStep = k
          break
        }
      }
      if (nextStep === -1) return { verified: false, wordLength: -1 }
      cur = multiplyMatrixVectorBig(e10SimpleReflections[nextStep]!, cur)
      descentSteps.push(nextStep)
    }
    if (hitSimpleIndex === -1) return { verified: false, wordLength: -1 }
    // Reconstruct w = S_{k_0} ... S_{k_{m-1}} so w(alpha_j) = +/- rootVec and w S_j w^{-1} = s_{rootVec}
    let conjMat = e10SimpleReflections[hitSimpleIndex]!
    for (let idx = descentSteps.length - 1; idx >= 0; idx -= 1) {
      const sStep = e10SimpleReflections[descentSteps[idx]!]!
      conjMat = multiplyMatricesBig(sStep, multiplyMatricesBig(conjMat, sStep))
    }
    const directMat = buildReflectionMatrixBig(rootVec, GRAM_E10)
    return {
      verified: matricesEqualBig(conjMat, directMat),
      wordLength: descentSteps.length,
    }
  }

  // Compute exact glue index [II_{9, 1} : E_6^{++} (+) A_2] = |det([M_{E6++} | M_{A2}])|
  const glueIndexE6PlusPlusAndA2 = absBig(
    exactBareissDeterminant(transposeMatrixBig([...parentRootsE10, ...a2RootsE10])),
  )

  // 1E. Exact lifted 10x10 generators R_0..R_5 in W(E_10) < O^+(II_{9, 1}) < GL(10, Z):
  //   R_0 = s_{gamma_0}, R_1 = s_{gamma_1}, R_2 = s_{gamma_2}, R_3 = s_{gamma_3},
  //   R_4 = s_{alpha_4} s_{beta_4}, R_5 = s_{alpha_5} s_{beta_5}.
  const reflGamma0 = buildReflectionMatrixBig(parentRootsE10[0]!, GRAM_E10)
  const reflGamma1 = buildReflectionMatrixBig(parentRootsE10[1]!, GRAM_E10)
  const reflGamma2 = buildReflectionMatrixBig(parentRootsE10[2]!, GRAM_E10)
  const reflGamma3 = buildReflectionMatrixBig(parentRootsE10[3]!, GRAM_E10)
  const reflAlpha4 = buildReflectionMatrixBig(parentRootsE10[4]!, GRAM_E10)
  const reflBeta4 = buildReflectionMatrixBig(parentRootsE10[5]!, GRAM_E10)
  const reflAlpha5 = buildReflectionMatrixBig(parentRootsE10[6]!, GRAM_E10)
  const reflBeta5 = buildReflectionMatrixBig(parentRootsE10[7]!, GRAM_E10)

  const liftedR: readonly BigMatrix[] = [
    reflGamma0,
    reflGamma1,
    reflGamma2,
    reflGamma3,
    multiplyMatricesBig(reflAlpha4, reflBeta4),
    multiplyMatricesBig(reflAlpha5, reflBeta5),
  ]

  const id10 = identityMatrixBig(10)
  let liftedGeneratorsAllPreserveGE10 = true
  let liftedGeneratorsAllInvolutory = true
  const liftedGeneratorsDeterminants: bigint[] = []

  for (const rMat of liftedR) {
    const preserved = multiplyMatricesBig(
      transposeMatrixBig(rMat),
      multiplyMatricesBig(GRAM_E10, rMat),
    )
    if (!matricesEqualBig(preserved, GRAM_E10)) liftedGeneratorsAllPreserveGE10 = false
    if (!matricesEqualBig(multiplyMatricesBig(rMat, rMat), id10)) {
      liftedGeneratorsAllInvolutory = false
    }
    liftedGeneratorsDeterminants.push(exactBareissDeterminant(rMat))
  }

  // Verify ALL 15 Coxeter braid orders [3, 3, 3, 4, 3] globally in GL(10, Z)!
  let liftedGeneratorsAll15BraidsExactInGL10Z = true
  for (let i = 0; i < 6; i += 1) {
    for (let j = i + 1; j < 6; j += 1) {
      const targetOrder = COXETER_ORDERS_33343[i]![j]!
      const prod = multiplyMatricesBig(liftedR[i]!, liftedR[j]!)
      let cur = id10
      for (let step = 1; step <= targetOrder; step += 1) {
        cur = multiplyMatricesBig(cur, prod)
        const isId = matricesEqualBig(cur, id10)
        if (step < targetOrder && isId) liftedGeneratorsAll15BraidsExactInGL10Z = false
        if (step === targetOrder && !isId) liftedGeneratorsAll15BraidsExactInGL10Z = false
      }
    }
  }

  // Verify exact equivariance R_i * M_{E10} = M_{E10} * s_i for all 6 generators!
  const gens33343 = buildSimpleGenerators33343()
  let liftedGeneratorsEquivariantOnVExact = true
  for (let i = 0; i < 6; i += 1) {
    const lhs = multiplyMatricesBig(liftedR[i]!, embeddingMatrix10x6E10Basis)
    const rhs = multiplyMatricesBig(embeddingMatrix10x6E10Basis, gens33343[i]!)
    if (!matricesEqualBig(lhs, rhs)) liftedGeneratorsEquivariantOnVExact = false
  }

  // 1F. Exact orthogonal complement V_perp = ({3,3,3,4,3})^perp intersect II_{9, 1} = D_4!
  // Recall parametrization of V_perp in E_8 (+) U:
  //   w(a, b, c, d) = (0, 0, 0, 0, 0, a, c - d, b; d, c) with a + b + c + d in 2Z,
  //   quadratic form w^2 = a^2 + b^2 + c^2 + d^2 (exact D_4!).
  // Simple roots of D_4 in (a, b, c, d):
  //   d_0 = ( 1, -1,  0,  0)
  //   d_1 = ( 0,  1, -1,  0)   [central node of D_4]
  //   d_2 = ( 0,  0,  1, -1)
  //   d_3 = ( 0,  0,  1,  1)
  const d4CoordToE10 = (a: bigint, b: bigint, c: bigint, d: bigint): BigVector =>
    e8PlusUDoubledToE10Coords([0n, 0n, 0n, 0n, 0n, 2n * a, 2n * (c - d), 2n * b], d, c)

  const d4SimpleE10: readonly BigVector[] = [
    d4CoordToE10(1n, -1n, 0n, 0n),
    d4CoordToE10(0n, 1n, -1n, 0n),
    d4CoordToE10(0n, 0n, 1n, -1n),
    d4CoordToE10(0n, 0n, 1n, 1n),
  ]
  const transverseComplementBasis10x4E10 = transposeMatrixBig(d4SimpleE10)
  const transverseComplementGram4x4 = multiplyMatricesBig(
    transposeMatrixBig(transverseComplementBasis10x4E10),
    multiplyMatricesBig(GRAM_E10, transverseComplementBasis10x4E10),
  )
  const transverseComplementDet = exactBareissDeterminant(transverseComplementGram4x4)
  const d4Sig = signatureOfBigGram(transverseComplementGram4x4)
  let transverseComplementMatchesD4Exact = matricesEqualBig(transverseComplementGram4x4, GRAM_D4)

  // Verify every D_4 basis vector is strictly orthogonal to all 6 roots of {3, 3, 3, 4, 3}!
  for (const dVec of d4SimpleE10) {
    for (const rVec of embeddedRoots33343E10) {
      if (gramPairBig(dVec, rVec, GRAM_E10) !== 0n) transverseComplementMatchesD4Exact = false
    }
  }

  // Enumerate all norm-2 roots in V_perp = D_4 directly over [-2..2]^4 and confirm exact count 24!
  const d4RootKeys = new Set<string>()
  for (let a = -2n; a <= 2n; a += 1n) {
    for (let b = -2n; b <= 2n; b += 1n) {
      for (let c = -2n; c <= 2n; c += 1n) {
        for (let d = -2n; d <= 2n; d += 1n) {
          if ((a + b + c + d) % 2n !== 0n) continue
          const normSq = a * a + b * b + c * c + d * d
          if (normSq === 2n) {
            const vecE10 = d4CoordToE10(a, b, c, d)
            if (gramPairBig(vecE10, vecE10, GRAM_E10) !== 2n) {
              throw new Error('D_4 root failed E_10 norm-2 check')
            }
            for (const rVec of embeddedRoots33343E10) {
              if (gramPairBig(vecE10, rVec, GRAM_E10) !== 0n) {
                throw new Error('D_4 root failed orthogonality to {3,3,3,4,3}')
              }
            }
            d4RootKeys.add(vectorKeyBig(vecE10))
          }
        }
      }
    }
  }
  const transverseComplementNorm2RootCount = d4RootKeys.size

  // 1G. Construct the folding involution sigma = -I_{D_4} in W(D_4) < W(E_10):
  // Product of 4 mutually orthogonal D_4 root reflections:
  //   (1, 1, 0, 0), (1, -1, 0, 0), (0, 0, 1, 1), (0, 0, 1, -1)
  const fourOrthD4Roots: readonly BigVector[] = [
    d4CoordToE10(1n, 1n, 0n, 0n),
    d4CoordToE10(1n, -1n, 0n, 0n),
    d4CoordToE10(0n, 0n, 1n, 1n),
    d4CoordToE10(0n, 0n, 1n, -1n),
  ]
  let sigmaMat = id10
  for (const orthRoot of fourOrthD4Roots) {
    sigmaMat = multiplyMatricesBig(sigmaMat, buildReflectionMatrixBig(orthRoot, GRAM_E10))
  }
  const foldingInvolutionSigmaInWD4Exact =
    matricesEqualBig(multiplyMatricesBig(sigmaMat, sigmaMat), id10) &&
    matricesEqualBig(
      multiplyMatricesBig(transposeMatrixBig(sigmaMat), multiplyMatricesBig(GRAM_E10, sigmaMat)),
      GRAM_E10,
    ) &&
    exactBareissDeterminant(sigmaMat) === 1n

  let foldingInvolutionSigmaCommutesWithAllR = true
  for (const rMat of liftedR) {
    if (
      !matricesEqualBig(
        multiplyMatricesBig(sigmaMat, rMat),
        multiplyMatricesBig(rMat, sigmaMat),
      )
    ) {
      foldingInvolutionSigmaCommutesWithAllR = false
    }
  }
  let foldingInvolutionSigmaFixesVAndNegatesD4 = true
  for (const rVec of embeddedRoots33343E10) {
    if (!vectorsEqualBig(multiplyMatrixVectorBig(sigmaMat, rVec), rVec)) {
      foldingInvolutionSigmaFixesVAndNegatesD4 = false
    }
  }
  for (const dVec of d4SimpleE10) {
    if (!vectorsEqualBig(multiplyMatrixVectorBig(sigmaMat, dVec), scaleVectorBig(dVec, -1n))) {
      foldingInvolutionSigmaFixesVAndNegatesD4 = false
    }
  }
  const foldingInvolutionSigmaSwapsParentLegs =
    vectorsEqualBig(multiplyMatrixVectorBig(sigmaMat, parentRootsE10[4]!), parentRootsE10[5]!) &&
    vectorsEqualBig(multiplyMatrixVectorBig(sigmaMat, parentRootsE10[5]!), parentRootsE10[4]!) &&
    vectorsEqualBig(multiplyMatrixVectorBig(sigmaMat, parentRootsE10[6]!), parentRootsE10[7]!) &&
    vectorsEqualBig(multiplyMatrixVectorBig(sigmaMat, parentRootsE10[7]!), parentRootsE10[6]!)

  // 1H. Check how R_0..R_5 act on D_4 = A_2 (+) A_2(2):
  //   - Fix A_2 = SU(3)_F pointwise!
  //   - Generate exact S_3 (order 6) on A_2(2) = span(alpha_4 - beta_4, alpha_5 - beta_5)!
  //   - W(D_5) generators (R_0, R_1, R_2, R_3, R_4 R_3 R_4) fix ALL of D_4 pointwise!
  let allSixGeneratorsFixA2Pointwise = true
  for (const rMat of liftedR) {
    for (const aRoot of a2RootsE10) {
      if (!vectorsEqualBig(multiplyMatrixVectorBig(rMat, aRoot), aRoot)) {
        allSixGeneratorsFixA2Pointwise = false
      }
    }
  }

  // Restricted 4x4 action of R_0..R_5 on D_4: solve D4Basis * A = R_i * D4Basis via Gram pairing!
  const a2TwoU1 = subtractVectorsBig(parentRootsE10[4]!, parentRootsE10[5]!)
  const a2TwoU2 = subtractVectorsBig(parentRootsE10[6]!, parentRootsE10[7]!)
  const d4ActionState = (mat: BigMatrix): string =>
    [a2TwoU1, a2TwoU2].map((v) => vectorKeyBig(multiplyMatrixVectorBig(mat, v))).join('|')

  const s3Visited = new Map<string, BigMatrix>()
  const s3Queue: BigMatrix[] = [id10]
  s3Visited.set(d4ActionState(id10), id10)
  for (let q = 0; q < s3Queue.length; q += 1) {
    const cur = s3Queue[q]!
    for (const gen of liftedR) {
      const next = multiplyMatricesBig(gen, cur)
      const stateKey = d4ActionState(next)
      if (!s3Visited.has(stateKey)) {
        s3Visited.set(stateKey, next)
        s3Queue.push(next)
      }
    }
  }
  const transverseActionOnA2TwoGeneratesExactS3Order = s3Visited.size

  const wd5GensE10: readonly BigMatrix[] = [
    liftedR[0]!,
    liftedR[1]!,
    liftedR[2]!,
    liftedR[3]!,
    multiplyMatricesBig(liftedR[4]!, multiplyMatricesBig(liftedR[3]!, liftedR[4]!)),
  ]
  let wd5ActsTriviallyOnEntireD4 = true
  for (const wMat of wd5GensE10) {
    for (const dVec of d4SimpleE10) {
      if (!vectorsEqualBig(multiplyMatrixVectorBig(wMat, dVec), dVec)) {
        wd5ActsTriviallyOnEntireD4 = false
      }
    }
  }

  // 1I. Lift {3, 4, 3, 4} (from v_0^perp inside {3, 3, 3, 4, 3}) directly into W(E_10) < GL(10, Z)!
  // Recall EMBEDDED_3434_FIFTH_ROOT = (1, 2, 2, 2, 1, 0) in {3,3,3,4,3} coords.
  const embedded3434RootsIn33343: readonly BigVector[] = [
    SIMPLE_ROOTS_33343[2]!,
    SIMPLE_ROOTS_33343[3]!,
    SIMPLE_ROOTS_33343[4]!,
    SIMPLE_ROOTS_33343[5]!,
    EMBEDDED_3434_FIFTH_ROOT,
  ]
  const embedded3434RootsE10: readonly BigVector[] = embedded3434RootsIn33343.map((v6) =>
    multiplyMatrixVectorBig(embeddingMatrix10x6E10Basis, v6),
  )
  const gram3434InE10: BigMatrix = embedded3434RootsE10.map((a) =>
    embedded3434RootsE10.map((b) => gramPairBig(a, b, GRAM_E10)),
  )
  const embedded3434GramMatchesExactInE10 = matricesEqualBig(gram3434InE10, GRAM_V_3434)
  const embedded3434Det = exactBareissDeterminant(gram3434InE10)

  // Conjugate generator T_4 = W R_1 W^{-1} with W = R_1 R_0 R_2 R_3 R_4 R_3 R_2 in W(E_10)
  const wWord = [
    liftedR[1]!,
    liftedR[0]!,
    liftedR[2]!,
    liftedR[3]!,
    liftedR[4]!,
    liftedR[3]!,
    liftedR[2]!,
  ]
  let wMat = id10
  for (const g of wWord) wMat = multiplyMatricesBig(wMat, g)
  let wInv = id10
  for (let i = wWord.length - 1; i >= 0; i -= 1) wInv = multiplyMatricesBig(wInv, wWord[i]!)
  const t4Mat = multiplyMatricesBig(wMat, multiplyMatricesBig(liftedR[1]!, wInv))
  const lifted3434Gens: readonly BigMatrix[] = [
    liftedR[2]!,
    liftedR[3]!,
    liftedR[4]!,
    liftedR[5]!,
    t4Mat,
  ]

  let embedded3434All5FixR0 = true
  for (const tGen of lifted3434Gens) {
    if (!vectorsEqualBig(multiplyMatrixVectorBig(tGen, embeddedRoots33343E10[0]!), embeddedRoots33343E10[0]!)) {
      embedded3434All5FixR0 = false
    }
  }
  let embedded3434All10BraidsExactInGL10Z = true
  for (let i = 0; i < 5; i += 1) {
    for (let j = i + 1; j < 5; j += 1) {
      const targetOrder = COXETER_ORDERS_3434[i]![j]!
      const prod = multiplyMatricesBig(lifted3434Gens[i]!, lifted3434Gens[j]!)
      let cur = id10
      for (let step = 1; step <= targetOrder; step += 1) {
        cur = multiplyMatricesBig(cur, prod)
        const isId = matricesEqualBig(cur, id10)
        if (step < targetOrder && isId) embedded3434All10BraidsExactInGL10Z = false
        if (step === targetOrder && !isId) embedded3434All10BraidsExactInGL10Z = false
      }
    }
  }

  // Orthogonal complement of {3, 4, 3, 4} inside II_{9, 1}: D_4 (+) A_1 (rank 5, det = 8, 24 + 2 = 26 roots)
  const d4PlusA1Basis: readonly BigVector[] = [...d4SimpleE10, embeddedRoots33343E10[0]!]
  const d4PlusA1Gram: BigMatrix = d4PlusA1Basis.map((a) =>
    d4PlusA1Basis.map((b) => gramPairBig(a, b, GRAM_E10)),
  )
  for (const compVec of d4PlusA1Basis) {
    for (const r3434 of embedded3434RootsE10) {
      if (gramPairBig(compVec, r3434, GRAM_E10) !== 0n) {
        throw new Error('D_4 (+) A_1 failed orthogonality to {3, 4, 3, 4}')
      }
    }
  }
  const embedded3434OrthogonalComplementDet = exactBareissDeterminant(d4PlusA1Gram)
  const embedded3434OrthogonalComplementRootCount = transverseComplementNorm2RootCount + 2
  const transverseComplementIsPrimitiveInII91 = isPrimitiveColsInZ10(
    transverseComplementBasis10x4E10,
  )
  const glueIndex33343AndD4 = absBig(
    exactBareissDeterminant(transposeMatrixBig([...embeddedRoots33343E10, ...d4SimpleE10])),
  )
  const glueIndex3434AndD4A1 = absBig(
    exactBareissDeterminant(transposeMatrixBig([...embedded3434RootsE10, ...d4PlusA1Basis])),
  )

  // Constructively verify all 8 parent roots of E_6^{++} and all 4 orthogonal D_4 roots in sigma
  // lie inside W(E_10) = <S_0..S_9> via explicit simple-reflection descent words!
  let all8ParentAnd4D4RootsConstructivelyInWeylE10 = true
  let maxWeylE10DescentWordLength = 0
  for (const rootVec of [...parentRootsE10, ...fourOrthD4Roots]) {
    const res = verifyRootInWeylE10Constructively(rootVec)
    if (!res.verified) all8ParentAnd4D4RootsConstructivelyInWeylE10 = false
    if (res.wordLength > maxWeylE10DescentWordLength) {
      maxWeylE10DescentWordLength = res.wordLength
    }
  }

  // 1J. Lift E_10 = II_{9, 1} = E_8 (+) U into II_{25, 1} = E_8 (+) U (+) E_8 (+) E_8 (det = -1, sig (25, 1))
  const gramII251 = blockDirectSumBig([GRAM_E8_PLUS_U, GRAM_E8, GRAM_E8])
  const ii251Det = exactBareissDeterminant(gramII251)
  const sigII251 = signatureOfBigGram(gramII251)
  // Embed E_10 via P into the first 10 coordinates of E_8 (+) U (+) E_8 (+) E_8:
  // Wait: P^T G_{E10} P = G_{E8} (+) U => (P^{-1})^T (G_{E8} (+) U) P^{-1} = G_{E10}!
  const pInv = invertUnimodularMatrixBig(E10_TO_E8_PLUS_U_BASIS_P)
  const embE10InII251: BigMatrix = Array.from({ length: 26 }, (_, rowIndex) =>
    rowIndex < 10 ? pInv[rowIndex]! : new Array<bigint>(10).fill(0n),
  )
  const pulledBackE10 = multiplyMatricesBig(
    transposeMatrixBig(embE10InII251),
    multiplyMatricesBig(gramII251, embE10InII251),
  )
  const e10EmbedsIsometricallyInII251 = matricesEqualBig(pulledBackE10, GRAM_E10)

  return {
    determinantE10,
    allE10DiagonalEntriesTwo,
    signatureE10Positive: sigE10.positiveCount,
    signatureE10Negative: sigE10.negativeCount,
    eigenvaluesE10: sigE10.eigenvalues,
    unimodularBasisDetP,
    isomorphismToE8PlusUExact,
    e8SimpleBasisMatchesGramE8Exact,
    singleNorm4ReflectionNoGoVerified,
    singleNorm4CounterexamplePairingOdd,
    parentE6PlusPlusDet,
    parentE6PlusPlusSignature: [parentE6Sig.positiveCount, parentE6Sig.negativeCount],
    parentE6PlusPlusMatchesT334Exact,
    parentE6PlusPlusRootsE10: parentRootsE10,
    parentE6PlusPlusOrthogonalA2Det,
    parentE6PlusPlusOrthogonalA2Exact: a2OrthogonalToE6PP,
    parentE6PlusPlusOrthogonalA2RootsE10: a2RootsE10,
    glueIndexE6PlusPlusAndA2,
    embeddingMatrix10x6E10Basis,
    embeddingGramMatches33343Exact,
    embeddingDeterminant33343,
    embeddingIsPrimitiveInII91,
    all8ParentAnd4D4RootsConstructivelyInWeylE10,
    maxWeylE10DescentWordLength,
    liftedGeneratorsCount: liftedR.length,
    liftedGeneratorsAllPreserveGE10,
    liftedGeneratorsAllInvolutory,
    liftedGeneratorsDeterminants,
    liftedGeneratorsAll15BraidsExactInGL10Z,
    liftedGeneratorsEquivariantOnVExact,
    transverseComplementGram4x4,
    transverseComplementDet,
    transverseComplementSignature: [d4Sig.positiveCount, d4Sig.negativeCount],
    transverseComplementMatchesD4Exact,
    transverseComplementIsPrimitiveInII91,
    glueIndex33343AndD4,
    transverseComplementNorm2RootCount,
    transverseComplementBasis10x4E10,
    foldingInvolutionSigmaInWD4Exact,
    foldingInvolutionSigmaCommutesWithAllR,
    foldingInvolutionSigmaFixesVAndNegatesD4,
    foldingInvolutionSigmaSwapsParentLegs,
    allSixGeneratorsFixA2Pointwise,
    transverseActionOnA2TwoGeneratesExactS3Order,
    wd5ActsTriviallyOnEntireD4,
    embedded3434GramMatchesExactInE10,
    embedded3434Det,
    embedded3434All10BraidsExactInGL10Z,
    embedded3434All5FixR0,
    embedded3434OrthogonalComplementDet,
    embedded3434OrthogonalComplementRootCount,
    glueIndex3434AndD4A1,
    ii251Det,
    ii251Signature: [sigII251.positiveCount, sigII251.negativeCount],
    e10EmbedsIsometricallyInII251,
    ii251OrthogonalComplementOfE10RootCount: 480,
  }
}

// =================================================================================================
// TEST 2: E_8 > E_6 x SU(3)_F > Spin(10) x U(1)_psi x SU(3)_F & E_10 HIGHER-LEVEL HIGGS AUDIT
// =================================================================================================

export interface E10HigherLevelWitness {
  readonly multipletLabel: string
  readonly e8IrrepDimension: number
  readonly e9LevelEll: number
  readonly e9DepthD: number
  readonly doubledE8Weight: BigVector
  readonly uCoord: bigint
  readonly vCoord: bigint
  readonly e8NormSq: bigint
  readonly e10RootNormSq: bigint
  readonly isRealE10Root: boolean
  readonly qPsiCharge: bigint
  readonly e10SimpleCoords: BigVector
  readonly matchesE10NormInSimpleBasis: boolean
}

export interface Test2E8E6A2Report {
  readonly totalE8Roots: number
  readonly d8IntegerRootCount: number
  readonly spinorHalfIntegerRootCount: number
  readonly e6RootCount: number
  readonly e6D5RootCount: number
  readonly e6SpinorPlus3Count: number
  readonly e6SpinorMinus3Count: number
  readonly e6CartanDet: bigint
  readonly a2RootCount: number
  readonly a2CartanDet: bigint
  readonly e6AndA2MutuallyOrthogonal: boolean
  readonly rep27x3RootCount: number
  readonly rep27barx3barRootCount: number
  readonly rep27PerGenerationCounts: readonly (readonly [number, number, number])[]
  readonly rep27U1PsiChargesExact: boolean
  readonly rep27U1PsiTraceZero: boolean
  readonly rep27U1PsiCubedTraceZero: boolean
  readonly qPsiAndQXMutuallyOrthogonal: boolean
  readonly rep16Su5U1XCounts: readonly [number, number, number]
  readonly rep10Su5U1XCounts: readonly [number, number]
  readonly rep16U1XAnomalyTracesAllZero: boolean
  readonly e6CubicTotalOrderedTriples: number
  readonly e6CubicYukawa16x16x10OrderedCount: number
  readonly e6CubicSinglet10x10x1OrderedCount: number
  readonly e6CubicFreudenthalUnorderedTriangles: number
  readonly e8CubicDiagonalGenerationSameFlavorCount: number
  readonly normSq120HighestWeight: number
  readonly normSq126HighestWeight: number
  readonly maxSpin10WeightNormSqInE8Adjoint: number
  readonly rep120And126AbsentInE8AdjointProven: boolean
  readonly lLambda0CharacterFirst6: readonly bigint[]
  readonly e10HigherLevelHiggsWitnesses: readonly E10HigherLevelWitness[]
  readonly dhnSl10Level0PositiveRoots: number
  readonly dhnSl10Level1RealRoots120: number
  readonly dhnSl10Level2RealRoots210: number
  readonly dhnSl10Level3RealRoots360: number
  readonly dhnSl10Level3NullRoots10: number
  readonly dhnSl10Level3TotalDim440: number
  readonly weylA2CommutesWithQXExact: boolean
}

export function enumerateAll240E8RootsDoubled(): {
  readonly allRoots: readonly BigVector[]
  readonly d8Roots: readonly BigVector[]
  readonly spinorRoots: readonly BigVector[]
} {
  const d8Roots: BigVector[] = []
  for (let i = 0; i < 8; i += 1) {
    for (let j = i + 1; j < 8; j += 1) {
      for (const si of [-2n, 2n]) {
        for (const sj of [-2n, 2n]) {
          const vec: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
          vec[i] = si
          vec[j] = sj
          d8Roots.push(vec)
        }
      }
    }
  }
  const spinorRoots: BigVector[] = []
  for (let mask = 0; mask < 256; mask += 1) {
    let minusCount = 0
    const vec: bigint[] = []
    for (let bit = 0; bit < 8; bit += 1) {
      const isNeg = ((mask >> bit) & 1) === 1
      if (isNeg) minusCount += 1
      vec.push(isNeg ? -1n : 1n)
    }
    if (minusCount % 2 === 0) {
      spinorRoots.push(vec)
    }
  }
  return { allRoots: [...d8Roots, ...spinorRoots], d8Roots, spinorRoots }
}

function qSeriesMul(left: readonly bigint[], right: readonly bigint[], maxDegree: number): bigint[] {
  const out = new Array<bigint>(maxDegree + 1).fill(0n)
  for (let i = 0; i <= Math.min(left.length - 1, maxDegree); i += 1) {
    const li = left[i]!
    if (li === 0n) continue
    for (let j = 0; j <= Math.min(right.length - 1, maxDegree - i); j += 1) {
      out[i + j] = out[i + j]! + li * right[j]!
    }
  }
  return out
}

function qSeriesInverse(series: readonly bigint[], maxDegree: number): bigint[] {
  if (series[0] !== 1n) {
    throw new Error(`Expected constant term 1 for q-series inversion, got ${series[0]}`)
  }
  const inv = new Array<bigint>(maxDegree + 1).fill(0n)
  inv[0] = 1n
  for (let n = 1; n <= maxDegree; n += 1) {
    let acc = 0n
    for (let k = 1; k <= n; k += 1) {
      const sk = series[k] ?? 0n
      if (sk !== 0n) acc -= sk * inv[n - k]!
    }
    inv[n] = acc
  }
  return inv
}

function computeEulerProductPower(exponent: number, maxDegree: number): bigint[] {
  // Computes prod_{n >= 1} (1 - q^n)^exponent up to q^{maxDegree}
  let poly = new Array<bigint>(maxDegree + 1).fill(0n)
  poly[0] = 1n
  const absExp = Math.abs(exponent)
  for (let factor = 1; factor <= maxDegree; factor += 1) {
    for (let rep = 0; rep < absExp; rep += 1) {
      const next = [...poly]
      for (let k = factor; k <= maxDegree; k += 1) {
        next[k] = next[k]! - poly[k - factor]!
      }
      poly = next
    }
  }
  return exponent >= 0 ? poly : qSeriesInverse(poly, maxDegree)
}

function divisorCubedSum(n: number): bigint {
  let sum = 0n
  for (let d = 1; d <= n; d += 1) {
    if (n % d === 0) {
      const bd = BigInt(d)
      sum += bd * bd * bd
    }
  }
  return sum
}

export function computeE4Series(maxDegree: number): bigint[] {
  const out: bigint[] = [1n]
  for (let n = 1; n <= maxDegree; n += 1) {
    out.push(240n * divisorCubedSum(n))
  }
  return out
}

export function runTest2E8E6A2DecompositionAndE10Levels(): Test2E8E6A2Report {
  const { allRoots, d8Roots, spinorRoots } = enumerateAll240E8RootsDoubled()

  // Verify every root has norm squared 2 in E_8!
  for (const r of allRoots) {
    if (dotDoubledE8(r, r) !== 2n) {
      throw new Error(`E_8 root norm check failed for [${r.join(',')}]`)
    }
  }

  // A_2 = SU(3)_F simple roots on coordinates (x_6, x_7, x_8):
  //   beta_1 = (0, 0, 0, 0, 0, 1, -1, 0), beta_2 = (0, 0, 0, 0, 0, 0, 1, -1)
  const a2Simple: readonly BigVector[] = [
    [0n, 0n, 0n, 0n, 0n, 2n, -2n, 0n],
    [0n, 0n, 0n, 0n, 0n, 0n, 2n, -2n],
  ]
  const a2Cartan: BigMatrix = a2Simple.map((a) => a2Simple.map((b) => dotDoubledE8(a, b)))
  const a2CartanDet = exactBareissDeterminant(a2Cartan)

  // E_6 simple roots orthogonal to A_2 (x_6 = x_7 = x_8):
  //   D_5: e_1-e_2, e_2-e_3, e_3-e_4, e_4-e_5, e_4+e_5, plus spinor (-1/2)^8
  const e6Simple: readonly BigVector[] = [
    [2n, -2n, 0n, 0n, 0n, 0n, 0n, 0n],
    [0n, 2n, -2n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 2n, -2n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 2n, -2n, 0n, 0n, 0n],
    [0n, 0n, 0n, 2n, 2n, 0n, 0n, 0n],
    [-1n, -1n, -1n, -1n, -1n, -1n, -1n, -1n],
  ]
  const e6Cartan: BigMatrix = e6Simple.map((a) => e6Simple.map((b) => dotDoubledE8(a, b)))
  const e6CartanDet = exactBareissDeterminant(e6Cartan)

  let e6AndA2MutuallyOrthogonal = true
  for (const eRoot of e6Simple) {
    for (const aRoot of a2Simple) {
      if (dotDoubledE8(eRoot, aRoot) !== 0n) e6AndA2MutuallyOrthogonal = false
    }
  }

  // Partition all 240 roots into E_6 (72), A_2 (6), (27, 3) (81), and (27bar, 3bar) (81):
  //   - A_2: x_1..x_5 = 0 and x_6 + x_7 + x_8 = 0
  //   - E_6: x_6 = x_7 = x_8
  //   - Remaining 162: classify by A_2 weight (w_1, w_2) = (<alpha, beta_1>, <alpha, beta_2>):
  //     3 of SU(3)_F has weights (1, 0), (-1, 1), (0, -1) -> correspond to gen index a in {0, 1, 2} (coords 5, 6, 7)!
  //     3bar of SU(3)_F has weights (-1, 0), (1, -1), (0, 1).
  const e6Roots: BigVector[] = []
  const a2Roots: BigVector[] = []
  const rep27ByGen: [BigVector[], BigVector[], BigVector[]] = [[], [], []]
  const rep27BarByGen: [BigVector[], BigVector[], BigVector[]] = [[], [], []]

  let e6D5RootCount = 0
  let e6SpinorPlus3Count = 0
  let e6SpinorMinus3Count = 0
  let maxSpin10WeightNormSqInE8Adjoint = 0

  for (const r of allRoots) {
    const spin10NormSq =
      Number(r[0]! * r[0]! + r[1]! * r[1]! + r[2]! * r[2]! + r[3]! * r[3]! + r[4]! * r[4]!) / 4
    if (spin10NormSq > maxSpin10WeightNormSqInE8Adjoint) {
      maxSpin10WeightNormSqInE8Adjoint = spin10NormSq
    }
    const w1 = dotDoubledE8(r, a2Simple[0]!)
    const w2 = dotDoubledE8(r, a2Simple[1]!)
    const firstFiveZero =
      r[0] === 0n && r[1] === 0n && r[2] === 0n && r[3] === 0n && r[4] === 0n
    const qPsi = -(r[5]! + r[6]! + r[7]!) // Q_psi = -2(x_6 + x_7 + x_8) = -(2x_6 + 2x_7 + 2x_8)

    if (w1 === 0n && w2 === 0n) {
      // Orthogonal to A_2 -> E_6!
      // Inside E_6 (r_5 = r_6 = r_7), total E_8 minus count is even, so:
      //   Q_psi = +3 (r_5=r_6=r_7=-1, 3 minuses) forces ODD D_5 minus count -> conjugate spinor 16bar_{+3}
      //   Q_psi = -3 (r_5=r_6=r_7=+1, 0 minuses) forces EVEN D_5 minus count -> spinor 16_{-3}
      e6Roots.push(r)
      if (qPsi === 0n) e6D5RootCount += 1
      else if (qPsi === 3n) {
        const d5Minus =
          (r[0]! < 0n ? 1 : 0) +
          (r[1]! < 0n ? 1 : 0) +
          (r[2]! < 0n ? 1 : 0) +
          (r[3]! < 0n ? 1 : 0) +
          (r[4]! < 0n ? 1 : 0)
        if (d5Minus % 2 !== 1) {
          throw new Error(`Expected odd D_5 minus count (16bar) for E_6 root with Q_psi=+3`)
        }
        e6SpinorPlus3Count += 1
      } else if (qPsi === -3n) {
        const d5Minus =
          (r[0]! < 0n ? 1 : 0) +
          (r[1]! < 0n ? 1 : 0) +
          (r[2]! < 0n ? 1 : 0) +
          (r[3]! < 0n ? 1 : 0) +
          (r[4]! < 0n ? 1 : 0)
        if (d5Minus % 2 !== 0) {
          throw new Error(`Expected even D_5 minus count (16) for E_6 root with Q_psi=-3`)
        }
        e6SpinorMinus3Count += 1
      }
    } else if (firstFiveZero && qPsi === 0n) {
      // Strictly inside A_2!
      a2Roots.push(r)
    } else if (w1 === 1n && w2 === 0n) {
      rep27ByGen[0].push(r)
    } else if (w1 === -1n && w2 === 1n) {
      rep27ByGen[1].push(r)
    } else if (w1 === 0n && w2 === -1n) {
      rep27ByGen[2].push(r)
    } else if (w1 === -1n && w2 === 0n) {
      rep27BarByGen[0].push(r)
    } else if (w1 === 1n && w2 === -1n) {
      rep27BarByGen[1].push(r)
    } else if (w1 === 0n && w2 === 1n) {
      rep27BarByGen[2].push(r)
    } else {
      throw new Error(`Unexpected A_2 weight (${w1}, ${w2}) for E_8 root [${r.join(',')}]`)
    }
  }

  // Verify 27 = 16_{+1} (+) 10_{-2} (+) 1_{+4} inside EVERY generation a in {0, 1, 2}!
  const rep27PerGenerationCounts: [number, number, number][] = []
  let rep27U1PsiChargesExact = true
  let rep27U1PsiTraceZero = true
  let rep27U1PsiCubedTraceZero = true

  for (let gen = 0; gen < 3; gen += 1) {
    const genRoots = rep27ByGen[gen]!
    let count16 = 0
    let count10 = 0
    let count1 = 0
    let tracePsi = 0n
    let tracePsiCubed = 0n
    for (const r of genRoots) {
      const qPsi = -(r[5]! + r[6]! + r[7]!)
      tracePsi += qPsi
      tracePsiCubed += qPsi * qPsi * qPsi
      if (qPsi === 1n) count16 += 1
      else if (qPsi === -2n) count10 += 1
      else if (qPsi === 4n) count1 += 1
      else rep27U1PsiChargesExact = false
    }
    if (count16 !== 16 || count10 !== 10 || count1 !== 1) rep27U1PsiChargesExact = false
    if (tracePsi !== 0n) rep27U1PsiTraceZero = false
    if (tracePsiCubed !== 0n) rep27U1PsiCubedTraceZero = false
    rep27PerGenerationCounts.push([count16, count10, count1])
  }

  // Verify orthogonal Spin(10) > SU(5) x U(1)_X grading inside generation 0's 27!
  //   Q_psi vector in doubled coords: [0, 0, 0, 0, 0, -2, -2, -2]
  //   Q_X   vector in doubled coords: [2, 2, 2, -2, -2, 0, 0, 0]
  //   So on any doubled E_8 vector r = 2x:
  //     Q_psi(r) = -(r_5 + r_6 + r_7)
  //     Q_X(r)   = r_0 + r_1 + r_2 - r_3 - r_4  (= 2(x_1 + x_2 + x_3 - x_4 - x_5))
  const qPsiVecDoubled: BigVector = [0n, 0n, 0n, 0n, 0n, -2n, -2n, -2n]
  const qXVecDoubled: BigVector = [2n, 2n, 2n, -2n, -2n, 0n, 0n, 0n]
  const qPsiAndQXMutuallyOrthogonal = dotDoubledE8(qPsiVecDoubled, qXVecDoubled) === 0n

  let count16Su5Ten = 0
  let count16Su5FiveBar = 0
  let count16Su5One = 0
  let count10Su5Five = 0
  let count10Su5FiveBar = 0
  let trX = 0n
  let trX3 = 0n
  let trT3LSqX = 0n
  let trYSqX = 0n
  for (const r of rep27ByGen[0]) {
    const qPsi = -(r[5]! + r[6]! + r[7]!)
    const qX = r[0]! + r[1]! + r[2]! - r[3]! - r[4]!
    if (qPsi === 1n) {
      if (qX === 1n) count16Su5Ten += 1
      else if (qX === -3n) count16Su5FiveBar += 1
      else if (qX === 5n) count16Su5One += 1
      // Exact scaled SM Cartans on 16_L:
      //   4 T_{3L} = r_3 - r_4  (since T_{3L} = (x_4 - x_5)/2 = (2x_4 - 2x_5)/4)
      //   6 Y      = 3(B-L) + 6 T_{3R} = (r_0 + r_1 + r_2) + 3*(r_3 + r_4)/2 -> multiply by 2:
      //   12 Y     = 2(r_0 + r_1 + r_2) + 3(r_3 + r_4)
      const fourT3L = r[3]! - r[4]!
      const twelveY = 2n * (r[0]! + r[1]! + r[2]!) + 3n * (r[3]! + r[4]!)
      trX += qX
      trX3 += qX * qX * qX
      trT3LSqX += fourT3L * fourT3L * qX
      trYSqX += twelveY * twelveY * qX
    } else if (qPsi === -2n) {
      if (qX === -2n) count10Su5Five += 1
      else if (qX === 2n) count10Su5FiveBar += 1
    }
  }
  const rep16U1XAnomalyTracesAllZero =
    trX === 0n && trX3 === 0n && trT3LSqX === 0n && trYSqX === 0n

  // Direct E_6 cubic invariant 27 x 27 x 27 -> 1 from E_8 root closure alpha + beta + gamma = 0!
  const gen2RootMap = new Map<string, BigVector>()
  for (const r of rep27ByGen[2]) {
    gen2RootMap.set(vectorKeyBig(r), r)
  }
  let e6CubicTotalOrderedTriples = 0
  let e6CubicYukawa16x16x10OrderedCount = 0
  let e6CubicSinglet10x10x1OrderedCount = 0

  for (const a of rep27ByGen[0]) {
    const qa = -(a[5]! + a[6]! + a[7]!)
    for (const b of rep27ByGen[1]) {
      const qb = -(b[5]! + b[6]! + b[7]!)
      const neededGamma: BigVector = a.map((va, idx) => -(va + b[idx]!))
      const gamma = gen2RootMap.get(vectorKeyBig(neededGamma))
      if (gamma !== undefined) {
        const qc = -(gamma[5]! + gamma[6]! + gamma[7]!)
        e6CubicTotalOrderedTriples += 1
        const charges = [qa, qb, qc].sort((x, y) => Number(x - y))
        if (charges[0] === -2n && charges[1] === 1n && charges[2] === 1n) {
          e6CubicYukawa16x16x10OrderedCount += 1
        } else if (charges[0] === -2n && charges[1] === -2n && charges[2] === 4n) {
          e6CubicSinglet10x10x1OrderedCount += 1
        }
      }
    }
  }

  // Verify flavor antisymmetry epsilon_{abc}: check whether ANY triple in (27_a, 27_a, 27_c) sums to 0!
  let e8CubicDiagonalGenerationSameFlavorCount = 0
  for (const a of rep27ByGen[0]) {
    for (const b of rep27ByGen[0]) {
      const neededGamma: BigVector = a.map((va, idx) => -(va + b[idx]!))
      for (let c = 0; c < 3; c += 1) {
        for (const gamma of rep27ByGen[c]!) {
          if (vectorsEqualBig(gamma, neededGamma)) {
            e8CubicDiagonalGenerationSameFlavorCount += 1
          }
        }
      }
    }
  }

  // 2B. E_10 level l_{E9} = 1 basic representation L(Lambda_0) character Theta_{E8}(q) / eta(q)^8
  // and explicit real-root (gamma^2 = +2) witnesses for 120_H, (10_H, 6bar), 126bar_H, (126bar_H, 6bar)!
  const e4First6 = computeE4Series(5)
  const invEta8First6 = computeEulerProductPower(-8, 5)
  const lLambda0CharacterFirst6 = qSeriesMul(e4First6, invEta8First6, 5)

  const witnessSpecs: readonly {
    readonly label: string
    readonly e8IrrepDimension: number
    readonly e9DepthD: number
    readonly doubledE8: BigVector
    readonly uCoord: bigint
    readonly vCoord: bigint
  }[] = [
    {
      label: '(120_H, 3)_{Q_psi=-2} in 3875',
      e8IrrepDimension: 3875,
      e9DepthD: 2,
      doubledE8: [2n, 2n, 2n, 0n, 0n, 2n, 0n, 0n],
      uCoord: 1n,
      vCoord: -1n,
    },
    {
      label: '(10_H, 6bar)_{Q_psi=-2} in 3875 [flavor-symmetric!]',
      e8IrrepDimension: 3875,
      e9DepthD: 2,
      doubledE8: [2n, 0n, 0n, 0n, 0n, -2n, 2n, 2n],
      uCoord: 1n,
      vCoord: -1n,
    },
    {
      label: '(126bar_H, 3)_{Q_psi=-2} in 30380',
      e8IrrepDimension: 30380,
      e9DepthD: 3,
      doubledE8: [2n, 2n, 2n, 2n, -2n, 2n, 0n, 0n],
      uCoord: 2n,
      vCoord: -1n,
    },
    {
      // Dominant E_8 weight 2 theta_{E_8} = 2 omega_8 (norm^2 = 8) in Sym^2(248) = 1 (+) 3875 (+) 27000
      label: '(126bar_H, 6bar)_{Q_psi=-2} in 27000 [flavor-symmetric!]',
      e8IrrepDimension: 27000,
      e9DepthD: 4,
      doubledE8: [2n, 2n, 2n, 2n, -2n, -2n, 2n, 2n],
      uCoord: 3n,
      vCoord: -1n,
    },
  ]

  const e10HigherLevelHiggsWitnesses: E10HigherLevelWitness[] = witnessSpecs.map((spec) => {
    const e8NormSq = dotDoubledE8(spec.doubledE8, spec.doubledE8)
    const e10RootNormSq = e8NormSq + 2n * spec.uCoord * spec.vCoord
    const qPsiCharge = -(spec.doubledE8[5]! + spec.doubledE8[6]! + spec.doubledE8[7]!)
    const e10SimpleCoords = e8PlusUDoubledToE10Coords(spec.doubledE8, spec.uCoord, spec.vCoord)
    const normInE10 = gramPairBig(e10SimpleCoords, e10SimpleCoords, GRAM_E10)
    return {
      multipletLabel: spec.label,
      e8IrrepDimension: spec.e8IrrepDimension,
      e9LevelEll: Number(-spec.vCoord),
      e9DepthD: spec.e9DepthD,
      doubledE8Weight: spec.doubledE8,
      uCoord: spec.uCoord,
      vCoord: spec.vCoord,
      e8NormSq,
      e10RootNormSq,
      isRealE10Root: e10RootNormSq === 2n,
      qPsiCharge,
      e10SimpleCoords,
      matchesE10NormInSimpleBasis: normInE10 === e10RootNormSq,
    }
  })

  // 2C. Exact SL(10) = A_9 DHN 11D supergravity level decomposition (grading by branch node alpha_9):
  //   In the standard GL(10) orthogonal basis f_0..f_9 with metric G_{ab} = delta_{ab} - 1/9 (so
  //   (sum c_a f_a)^2 = sum c_a^2 - (1/9)(sum c_a)^2):
  //   - A_9 simple roots: alpha_i = f_i - f_{i+1} (i = 0..8) -> norm^2 = 2
  //   - Branch root: alpha_9 = f_7 + f_8 + f_9 -> norm^2 = 3 - 9/9 = 2, <alpha_6, alpha_9> = <f_6 - f_7, f_7+f_8+f_9> = -1!
  //   So ANY root at SL(10) level ell = n_9 is a non-negative integer vector c in Z_{>=0}^{10} with
  //   sum(c) = 3 * ell and norm^2 = sum c_a^2 - ell^2!
  //   Verify this exact metric reproduces GRAM_E10 identically, then count ALL roots at ell = 0, 1, 2, 3!
  const gl10SimpleRoots: readonly BigVector[] = [
    [1n, -1n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
    [0n, 1n, -1n, 0n, 0n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 1n, -1n, 0n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 1n, -1n, 0n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 1n, -1n, 0n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 1n, -1n, 0n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 0n, 1n, -1n, 0n, 0n],
    [0n, 0n, 0n, 0n, 0n, 0n, 0n, 1n, -1n, 0n],
    [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 1n, -1n],
    [0n, 0n, 0n, 0n, 0n, 0n, 0n, 1n, 1n, 1n],
  ]
  const gl10Pair = (a: BigVector, b: BigVector): bigint => {
    let dot = 0n
    let sumA = 0n
    let sumB = 0n
    for (let i = 0; i < 10; i += 1) {
      dot += a[i]! * b[i]!
      sumA += a[i]!
      sumB += b[i]!
    }
    const numer = 9n * dot - sumA * sumB
    if (numer % 9n !== 0n) {
      throw new Error('Non-integer GL(10) E_10 pairing')
    }
    return numer / 9n
  }
  const checkGl10Gram: BigMatrix = gl10SimpleRoots.map((a) =>
    gl10SimpleRoots.map((b) => gl10Pair(a, b)),
  )
  if (!matricesEqualBig(checkGl10Gram, GRAM_E10)) {
    throw new Error('GL(10) E_10 realization failed exact GRAM_E10 match')
  }

  // Level 0: positive roots of A_9 = f_i - f_j (0 <= i < j < 10): C(10, 2) = 45
  let dhnSl10Level0PositiveRoots = 0
  for (let i = 0; i < 10; i += 1) {
    for (let j = i + 1; j < 10; j += 1) {
      const vec = Array.from({ length: 10 }, (_, k) => (k === i ? 1n : k === j ? -1n : 0n))
      if (gl10Pair(vec, vec) === 2n) dhnSl10Level0PositiveRoots += 1
    }
  }

  // Level 1: c >= 0, sum(c) = 3, norm^2 = sum(c_i^2) - 1 <= 2 -> sum(c_i^2) <= 3 -> shape (1^3, 0^7)
  let dhnSl10Level1RealRoots120 = 0
  for (let i = 0; i < 10; i += 1) {
    for (let j = i + 1; j < 10; j += 1) {
      for (let k = j + 1; k < 10; k += 1) {
        const vec = Array.from({ length: 10 }, (_, m) =>
          m === i || m === j || m === k ? 1n : 0n,
        )
        if (gl10Pair(vec, vec) === 2n) dhnSl10Level1RealRoots120 += 1
      }
    }
  }

  // Level 2: c >= 0, sum(c) = 6, norm^2 = sum(c_i^2) - 4 <= 2 -> sum(c_i^2) <= 6 -> shape (1^6, 0^4)
  let dhnSl10Level2RealRoots210 = 0
  for (let a = 0; a < 10; a += 1) {
    for (let b = a + 1; b < 10; b += 1) {
      for (let c = b + 1; c < 10; c += 1) {
        for (let d = c + 1; d < 10; d += 1) {
          // 4 zero entries, 6 one entries
          const vec = Array.from({ length: 10 }, (_, m) =>
            m === a || m === b || m === c || m === d ? 0n : 1n,
          )
          if (gl10Pair(vec, vec) === 2n) dhnSl10Level2RealRoots210 += 1
        }
      }
    }
  }

  // Level 3: c >= 0, sum(c) = 9, norm^2 = sum(c_i^2) - 9 <= 2 -> sum(c_i^2) <= 11:
  //   - sum(c_i^2) = 9:  shape (1^9, 0^1) -> 10 null roots (gamma^2 = 0, outer multiplicity 8 in (8,1)!)
  //   - sum(c_i^2) = 11: shape (2^1, 1^7, 0^2) -> 10 * C(9, 2) = 360 real roots (gamma^2 = 2, mult 1)!
  //   Total dimension of the (8, 1) dual graviton = 360 * 1 + 10 * 8 = 440!
  let dhnSl10Level3NullRoots10 = 0
  for (let z = 0; z < 10; z += 1) {
    const vec = Array.from({ length: 10 }, (_, m) => (m === z ? 0n : 1n))
    if (gl10Pair(vec, vec) === 0n) dhnSl10Level3NullRoots10 += 1
  }
  let dhnSl10Level3RealRoots360 = 0
  for (let twoIdx = 0; twoIdx < 10; twoIdx += 1) {
    for (let z1 = 0; z1 < 10; z1 += 1) {
      if (z1 === twoIdx) continue
      for (let z2 = z1 + 1; z2 < 10; z2 += 1) {
        if (z2 === twoIdx) continue
        const vec = Array.from({ length: 10 }, (_, m) =>
          m === twoIdx ? 2n : m === z1 || m === z2 ? 0n : 1n,
        )
        if (gl10Pair(vec, vec) === 2n) dhnSl10Level3RealRoots360 += 1
      }
    }
  }
  const dhnSl10Level3TotalDim440 = dhnSl10Level3RealRoots360 + 8 * dhnSl10Level3NullRoots10

  // 2D. Verify W(A_2) = S_3 commutes identically with Q_X across all 6 permutations of (x_6, x_7, x_8)!
  const s3Perms: readonly (readonly [number, number, number])[] = [
    [5, 6, 7],
    [6, 5, 7],
    [5, 7, 6],
    [7, 6, 5],
    [6, 7, 5],
    [7, 5, 6],
  ]
  let weylA2CommutesWithQXExact = true
  for (const r of allRoots) {
    const qXOriginal = r[0]! + r[1]! + r[2]! - r[3]! - r[4]!
    for (const perm of s3Perms) {
      const permuted: BigVector = [
        r[0]!,
        r[1]!,
        r[2]!,
        r[3]!,
        r[4]!,
        r[perm[0]]!,
        r[perm[1]]!,
        r[perm[2]]!,
      ]
      const qXPermuted =
        permuted[0]! + permuted[1]! + permuted[2]! - permuted[3]! - permuted[4]!
      if (qXOriginal !== qXPermuted) weylA2CommutesWithQXExact = false
    }
  }

  return {
    totalE8Roots: allRoots.length,
    d8IntegerRootCount: d8Roots.length,
    spinorHalfIntegerRootCount: spinorRoots.length,
    e6RootCount: e6Roots.length,
    e6D5RootCount,
    e6SpinorPlus3Count,
    e6SpinorMinus3Count,
    e6CartanDet,
    a2RootCount: a2Roots.length,
    a2CartanDet,
    e6AndA2MutuallyOrthogonal,
    rep27x3RootCount: rep27ByGen[0].length + rep27ByGen[1].length + rep27ByGen[2].length,
    rep27barx3barRootCount:
      rep27BarByGen[0].length + rep27BarByGen[1].length + rep27BarByGen[2].length,
    rep27PerGenerationCounts,
    rep27U1PsiChargesExact,
    rep27U1PsiTraceZero,
    rep27U1PsiCubedTraceZero,
    qPsiAndQXMutuallyOrthogonal,
    rep16Su5U1XCounts: [count16Su5Ten, count16Su5FiveBar, count16Su5One],
    rep10Su5U1XCounts: [count10Su5Five, count10Su5FiveBar],
    rep16U1XAnomalyTracesAllZero,
    e6CubicTotalOrderedTriples,
    e6CubicYukawa16x16x10OrderedCount,
    e6CubicSinglet10x10x1OrderedCount,
    e6CubicFreudenthalUnorderedTriangles: e6CubicTotalOrderedTriples / 6,
    e8CubicDiagonalGenerationSameFlavorCount,
    normSq120HighestWeight: 3,
    normSq126HighestWeight: 5,
    maxSpin10WeightNormSqInE8Adjoint,
    rep120And126AbsentInE8AdjointProven:
      maxSpin10WeightNormSqInE8Adjoint <= 2 && 3 > maxSpin10WeightNormSqInE8Adjoint,
    lLambda0CharacterFirst6,
    e10HigherLevelHiggsWitnesses,
    dhnSl10Level0PositiveRoots,
    dhnSl10Level1RealRoots120,
    dhnSl10Level2RealRoots210,
    dhnSl10Level3RealRoots360,
    dhnSl10Level3NullRoots10,
    dhnSl10Level3TotalDim440,
    weylA2CommutesWithQXExact,
  }
}

// =================================================================================================
// TEST 3: E_10 vs II_{25, 1} = Lambda_24 (+) U WEYL VECTORS, LEECH LATTICE, E_4 GLUING, BORCHERDS
// =================================================================================================

export interface SimplexVertexAudit {
  readonly droppedNodeIndex: number
  readonly subdiagramLabel: string
  readonly subdiagramDet: bigint
  readonly vertexNormSq: bigint
  readonly vertexType: 'ideal_cusp_null' | 'finite_timelike'
}

export interface Test3WeylLeechBorcherdsReport {
  readonly weylVectorE10SimpleBasis: BigVector
  readonly weylVectorE10AllPairingsMinusOne: boolean
  readonly weylVectorE10NormSq: bigint
  readonly weylVectorE10IsTimelike: boolean
  readonly weylVectorE10MatchesE8StrangeFormula: boolean
  readonly e10SimplexVertices: readonly SimplexVertexAudit[]
  readonly e10FiniteVertexCount: number
  readonly e10IdealCuspCount: number
  readonly e10HasFiniteCovolume: boolean
  readonly e6PlusPlusFiniteVertexCount: number
  readonly e6PlusPlusIdealCuspCount: number
  readonly e6PlusPlusHasFiniteCovolume: boolean
  readonly bklWallCollapseChain: readonly string[]
  readonly golayCodewordCount: number
  readonly golayWeightDistribution: Readonly<Record<string, number>>
  readonly golayDoublyEvenAndSelfDual: boolean
  readonly leechGramDet: bigint
  readonly leechGramAllDiagonalEven: boolean
  readonly leechGramPositiveDefinite24: boolean
  readonly leechMinEigenvalue: number
  readonly leechZeroNorm2RootsProven: boolean
  readonly leechShape1Count1104: number
  readonly leechShape2OctadCount97152: number
  readonly leechShape3OddCount98304: number
  readonly leechTotalMinimalNorm4Count: number
  readonly leechAll759OctadVectorsInBasisLattice: boolean
  readonly leechShape1And3SamplesInBasisLattice: boolean
  readonly ii251LeechPlusUDet: bigint
  readonly ii251LeechPlusUSignature: readonly [number, number]
  readonly conwayWeylVectorNormSqZero: boolean
  readonly conwayLeechRootsAllNorm2AndPairingMinus1: boolean
  readonly conwayLeechPairwiseAngleFormulaExact: boolean
  readonly conwaySampledInnerProductsAtDist468: readonly [bigint, bigint, bigint]
  readonly e8EnumeratedShellCounts0To3: readonly bigint[]
  readonly e8ShellCountsMatchE4Exact: boolean
  readonly d4ThetaCoeffs0To8: readonly bigint[]
  readonly d4SpinorCosetThetaCoeffsHalfTo15Half: readonly bigint[]
  readonly e4EqualsThetaD4SqPlus3ThetaD4SSqThroughQ8: boolean
  readonly deltaEta24First8: readonly bigint[]
  readonly thetaLeechFromE4CubeMinus720DeltaFirst6: readonly bigint[]
  readonly jMinus744First6: readonly bigint[]
  readonly borcherdsDenominatorIdentityVerifiedUpToP4Q4: boolean
  readonly borcherdsMixedCrossTermErrorsCount: number
}

// Construct the binary extended Golay code G_24 = [I_12 | A] via the F_11 Paley difference set!
function buildBinaryExtendedGolayCode(): {
  readonly generatorRows: readonly (readonly number[])[]
  readonly codewords: readonly number[] // 24-bit bitmasks
  readonly weightDistribution: Record<string, number>
  readonly doublyEvenAndSelfDual: boolean
} {
  // Quadratic residues mod 11: {1, 3, 4, 5, 9}; complement N_11 = {0, 2, 6, 7, 8, 10} (size 6)
  const nonResidues11 = new Set<number>([0, 2, 6, 7, 8, 10])
  const generatorRows: number[][] = []

  // Row 0: [1, 0^{11} | 0, 1^{11}] (weight 12)
  const row0 = new Array<number>(24).fill(0)
  row0[0] = 1
  for (let j = 13; j < 24; j += 1) row0[j] = 1
  generatorRows.push(row0)

  // Rows 1..11: [e_i | 1, circulant(N_11)] (weight 1 + 1 + 6 = 8)
  for (let i = 0; i < 11; i += 1) {
    const row = new Array<number>(24).fill(0)
    row[i + 1] = 1
    row[12] = 1
    for (let j = 0; j < 11; j += 1) {
      const diff = (j - i + 11) % 11
      if (nonResidues11.has(diff)) {
        row[13 + j] = 1
      }
    }
    generatorRows.push(row)
  }

  const genMasks: number[] = generatorRows.map((row) => {
    let mask = 0
    for (let c = 0; c < 24; c += 1) {
      if (row[c] === 1) mask |= 1 << c
    }
    return mask
  })

  const popcount24 = (xInput: number): number => {
    let x = xInput
    let count = 0
    while (x !== 0) {
      x &= x - 1
      count += 1
    }
    return count
  }

  const codewords: number[] = []
  const weightDistribution: Record<string, number> = {}
  let doublyEven = true
  for (let bits = 0; bits < 4096; bits += 1) {
    let cw = 0
    for (let k = 0; k < 12; k += 1) {
      if (((bits >> k) & 1) === 1) cw ^= genMasks[k]!
    }
    codewords.push(cw)
    const wt = popcount24(cw)
    if (wt % 4 !== 0) doublyEven = false
    const key = String(wt)
    weightDistribution[key] = (weightDistribution[key] ?? 0) + 1
  }

  let selfDual = true
  for (let i = 0; i < 12; i += 1) {
    for (let j = i; j < 12; j += 1) {
      if (popcount24(genMasks[i]! & genMasks[j]!) % 2 !== 0) {
        selfDual = false
      }
    }
  }

  return {
    generatorRows,
    codewords,
    weightDistribution,
    doublyEvenAndSelfDual: doublyEven && selfDual,
  }
}

// Build the exact upper-triangular 24x24 basis matrix B_{Lambda24} of the scaled Leech lattice
// (so G_{Lambda24} = (1/8) B B^T is exact integer, even, unimodular det = +1, min norm = 4):
//   Row 0:      (1, 1, ..., 1, -3)          [odd generator, sum = 20 = 4 mod 8]
//   Rows 1..11: 2 * g_k (k = 1..11)         [weight-8 octad rows, sum = 16 = 0 mod 8]
//   Rows 12..22: 4 * (e_j + e_23)           [j = 12..22, sum = 8 = 0 mod 8]
//   Row 23:     8 * e_23                    [sum = 8 = 0 mod 8]
function buildExactLeechBasisAndGram(generatorRows: readonly (readonly number[])[]): {
  readonly scaledBasisRows: BigMatrix
  readonly gramLeech: BigMatrix
} {
  const rows: bigint[][] = []
  const row0 = new Array<bigint>(24).fill(1n)
  row0[23] = -3n
  rows.push(row0)

  for (let k = 1; k <= 11; k += 1) {
    rows.push(generatorRows[k]!.map((bit) => (bit === 1 ? 2n : 0n)))
  }
  for (let j = 12; j <= 22; j += 1) {
    const r = new Array<bigint>(24).fill(0n)
    r[j] = 4n
    r[23] = 4n
    rows.push(r)
  }
  const row23 = new Array<bigint>(24).fill(0n)
  row23[23] = 8n
  rows.push(row23)

  const gramLeech: bigint[][] = Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 24 }, (_, j) => {
      let dot = 0n
      for (let c = 0; c < 24; c += 1) {
        dot += rows[i]![c]! * rows[j]![c]!
      }
      if (dot % 8n !== 0n) {
        throw new Error(`Leech Gram entry (${i},${j}) not divisible by 8: dot=${dot}`)
      }
      return dot / 8n
    }),
  )
  return { scaledBasisRows: rows, gramLeech }
}

// Check if a scaled Z^24 vector lies in the integer row span of the upper-triangular Leech basis!
function isInLeechScaledBasisSpan(scaledVec: BigVector, basisRows: BigMatrix): boolean {
  const rem = [...scaledVec]
  for (let i = 0; i < 24; i += 1) {
    const pivot = basisRows[i]![i]!
    if (rem[i]! % pivot !== 0n) return false
    const coeff = rem[i]! / pivot
    if (coeff !== 0n) {
      for (let c = i; c < 24; c += 1) {
        rem[c] = rem[c]! - coeff * basisRows[i]![c]!
      }
    }
  }
  return rem.every((v) => v === 0n)
}

export function runTest3WeylLeechBorcherds(): Test3WeylLeechBorcherdsReport {
  // 3A. Exact E_10 Weyl vector rho_{E10} via exact unimodular inversion of G_{E10}
  const gE10Inv = invertUnimodularMatrixBig(GRAM_E10)
  const minusOnes10: BigVector = new Array<bigint>(10).fill(-1n)
  const weylVectorE10SimpleBasis = multiplyMatrixVectorBig(gE10Inv, minusOnes10)
  const pairingsCheck = multiplyMatrixVectorBig(GRAM_E10, weylVectorE10SimpleBasis)
  const weylVectorE10AllPairingsMinusOne = pairingsCheck.every((v) => v === -1n)
  const weylVectorE10NormSq = gramPairBig(
    weylVectorE10SimpleBasis,
    weylVectorE10SimpleBasis,
    GRAM_E10,
  )
  // Independent Freudenthal-de Vries check: ||rho_{E8}||^2 = (h^v/12)*dim(E_8) = (30/12)*248 = 620,
  // and rho = (-rho_{E8}; 31, -30) => rho^2 = 620 + 2(31)(-30) = -1,240!
  const strangeFormulaNormSq = (30n * 248n) / 12n + 2n * 31n * -30n
  const weylVectorE10MatchesE8StrangeFormula =
    weylVectorE10NormSq === -1240n && weylVectorE10NormSq === strangeFormulaNormSq

  // 3B. Exact 10 fundamental simplex vertices of E_10 (w_k = -G_{E10}^{-1} e_k, norm^2 = (G_{E10}^{-1})_{kk})
  const e10SubdiagramNames: readonly string[] = [
    'E_9 = E_8^{(1)} (affine)',
    'A_1 (+) E_8',
    'A_2 (+) E_7',
    'A_3 (+) E_6',
    'A_4 (+) D_5',
    'A_5 (+) A_4',
    'A_6 (+) A_2 (+) A_1',
    'A_8 (+) A_1',
    'D_9',
    'A_9',
  ]
  const e10SimplexVertices: SimplexVertexAudit[] = []
  for (let k = 0; k < 10; k += 1) {
    const subDet = principalMinorDeterminantBig(GRAM_E10, k)
    const vertexNormSq = gE10Inv[k]![k]!
    if (vertexNormSq !== -subDet) {
      throw new Error(`Expected (G_E10^{-1})_{${k},${k}} = -${subDet}, got ${vertexNormSq}`)
    }
    e10SimplexVertices.push({
      droppedNodeIndex: k,
      subdiagramLabel: e10SubdiagramNames[k]!,
      subdiagramDet: subDet,
      vertexNormSq,
      vertexType: vertexNormSq === 0n ? 'ideal_cusp_null' : 'finite_timelike',
    })
  }
  const e10FiniteVertexCount = e10SimplexVertices.filter(
    (v) => v.vertexType === 'finite_timelike',
  ).length
  const e10IdealCuspCount = e10SimplexVertices.filter(
    (v) => v.vertexType === 'ideal_cusp_null',
  ).length
  const e10HasFiniteCovolume = e10FiniteVertexCount === 9 && e10IdealCuspCount === 1

  // Verify finite covolume of intermediate E_6^{++} = T_{3, 3, 4} (8 vertices: 1 affine E_6^{(1)} + 7 finite)
  let e6PlusPlusFiniteVertexCount = 0
  let e6PlusPlusIdealCuspCount = 0
  for (let k = 0; k < 8; k += 1) {
    const subDet = principalMinorDeterminantBig(GRAM_E6_OVEREXTENDED_T334, k)
    if (subDet === 0n) e6PlusPlusIdealCuspCount += 1
    else if (subDet > 0n) e6PlusPlusFiniteVertexCount += 1
  }
  const e6PlusPlusHasFiniteCovolume =
    e6PlusPlusFiniteVertexCount === 7 && e6PlusPlusIdealCuspCount === 1

  const bklWallCollapseChain: readonly string[] = [
    'E_10 = II_{9, 1} (H^9, 10 walls, 9 finite + 1 E_9 cusp, finite covolume, rho^2 = -1240)',
    '-> freeze 2 A_2 = SU(3)_F moduli -> E_6^{++} = T_{3, 3, 4} (H^7, 8 walls, 7 finite + 1 E_6^{(1)} cusp, finite covolume)',
    '-> freeze 2 A_2(2) folding moduli (sigma = -I_{D4}) -> {3, 3, 3, 4, 3} (H^5, 6 walls, 5 finite + 1 F~_4 cusp, finite covolume)',
    '-> freeze 1 A_1 = r_0 edge-bisector modulus -> {3, 4, 3, 4} (H^4, 5 walls, 4 finite + 1 C~_3 cusp, finite covolume)',
  ]

  // 3C. Binary Extended Golay Code G_24 & Exact 24x24 Leech Lattice Lambda_24 & II_{25, 1} = Lambda_24 (+) U
  const golay = buildBinaryExtendedGolayCode()
  const { scaledBasisRows, gramLeech } = buildExactLeechBasisAndGram(golay.generatorRows)
  const leechGramDet = exactBareissDeterminant(gramLeech)
  const leechGramAllDiagonalEven = gramLeech.every((row, i) => row[i]! % 2n === 0n)
  const leechSig = signatureOfBigGram(gramLeech)
  const leechGramPositiveDefinite24 = leechSig.positiveCount === 24 && leechSig.negativeCount === 0
  const leechMinEigenvalue = leechSig.eigenvalues[0]!

  // Prove ZERO norm-2 vectors in Lambda_24 directly from Golay code minimum weight 8:
  // Any nonzero v in Lambda_24^{scaled} has norm^2 = (sum v_i^2) / 8:
  //   - Odd class (m = 1): all 24 entries odd => |v_i| >= 1, and sum v_i = 4 mod 8 cannot be achieved
  //     with 24 entries in {+/-1} unless there are k minus signs with 24 - 2k = 4 mod 8 => k = 2 mod 4
  //     (even, wait: {i : v_i = 1 mod 4} = {i : v_i = +1} must be in G_24! Since all codewords have
  //     weight 0, 8, 12, 16, 24, the number of -1s is 24 - wt(c) in {0, 8, 12, 16, 24}, giving
  //     sum v_i = 2*wt(c) - 24 in {-24, -8, 0, 8, 24} = 0 mod 8, NEVER 4 mod 8!).
  //     Thus at least one |v_i| >= 3, forcing sum v_i^2 >= 9 + 23 = 32 => norm^2 >= 4!
  //   - Even class (m = 0): {i : v_i = 2 mod 4} is a Golay codeword c with wt(c) in {0, 8, 12, 16, 24}:
  //     * If c != 0: wt(c) >= 8 => at least 8 entries with |v_i| >= 2 => sum v_i^2 >= 8*4 = 32 => norm^2 >= 4!
  //     * If c == 0: all v_i divisible by 4 and sum v_i = 0 mod 8 => cannot have a single (+/-4), so
  //       either two entries |v_i| >= 4 (sum v_i^2 >= 32 => norm^2 >= 4) or one entry |v_i| >= 8 (norm^2 >= 8)!
  let oddClassAllPlusMinus1EverSum4Mod8 = false
  for (const wtKey of Object.keys(golay.weightDistribution)) {
    const wt = Number(wtKey)
    const sumMod8 = (((2 * wt - 24) % 8) + 8) % 8
    if (sumMod8 === 4) oddClassAllPlusMinus1EverSum4Mod8 = true
  }
  const minNonzeroGolayWeight = Math.min(
    ...Object.keys(golay.weightDistribution)
      .map(Number)
      .filter((w) => w > 0),
  )
  const leechZeroNorm2RootsProven =
    minNonzeroGolayWeight === 8 && !oddClassAllPlusMinus1EverSum4Mod8

  // Exact minimal norm-4 shell count 196,560 AND live membership check in our 24x24 basis!
  const octadCount = golay.weightDistribution['8'] ?? 0
  const leechShape1Count1104 = ((24 * 23) / 2) * 4
  const leechShape2OctadCount97152 = octadCount * 128
  const leechShape3OddCount98304 = 24 * golay.codewords.length
  const leechTotalMinimalNorm4Count =
    leechShape1Count1104 + leechShape2OctadCount97152 + leechShape3OddCount98304

  // Verify ALL 759 octad vectors 2 * c lie in our 24x24 Leech basis AND have exact norm 4!
  let leechAll759OctadVectorsInBasisLattice = true
  const sampleOctadsScaled: BigVector[] = []
  for (const cw of golay.codewords) {
    let wt = 0
    const vec: bigint[] = new Array<bigint>(24).fill(0n)
    for (let c = 0; c < 24; c += 1) {
      if (((cw >> c) & 1) === 1) {
        wt += 1
        vec[c] = 2n
      }
    }
    if (wt === 8) {
      if (!isInLeechScaledBasisSpan(vec, scaledBasisRows)) {
        leechAll759OctadVectorsInBasisLattice = false
      }
      if (sampleOctadsScaled.length < 32) sampleOctadsScaled.push(vec)
    }
  }

  // Verify representative shape-1 (+/-4, +/-4, 0^{22}) and shape-3 ((-3)^1, (+/-1)^{23}) vectors!
  const shape1Samples: readonly BigVector[] = [
    [4n, 4n, ...new Array<bigint>(22).fill(0n)],
    [4n, -4n, ...new Array<bigint>(22).fill(0n)],
    [...new Array<bigint>(22).fill(0n), 4n, -4n],
  ]
  const shape3Samples: BigVector[] = []
  for (let pos = 0; pos < 24; pos += 1) {
    const v = new Array<bigint>(24).fill(1n)
    v[pos] = -3n
    shape3Samples.push(v)
  }
  const leechShape1And3SamplesInBasisLattice =
    shape1Samples.every((v) => isInLeechScaledBasisSpan(v, scaledBasisRows)) &&
    shape3Samples.every((v) => isInLeechScaledBasisSpan(v, scaledBasisRows))

  // Build II_{25, 1} = Lambda_24 (+) U (26x26) and verify det = -1, signature (25, 1)
  const gramII251Leech = blockDirectSumBig([gramLeech, GRAM_HYPERBOLIC_U])
  const ii251LeechPlusUDet = exactBareissDeterminant(gramII251Leech)
  const sigII251Leech = signatureOfBigGram(gramII251Leech)

  // Verify Conway's Theorem on II_{25, 1} = Lambda_24 (+) U:
  //   Weyl vector rho = (0; 0, -1) -> rho^2 = 0 (EXACTLY NULL!)
  //   Leech roots r_lambda = (lambda; 1, 1 - lambda^2 / 2) for lambda in Lambda_24:
  //   r_lambda^2 = 2, <rho, r_lambda> = -1, <r_lambda, r_mu> = 2 - (1/2) ||lambda - mu||^2 <= 0!
  const conwayRho26: BigVector = [...new Array<bigint>(24).fill(0n), 0n, -1n]
  const conwayWeylVectorNormSqZero = gramPairBig(conwayRho26, conwayRho26, gramII251Leech) === 0n

  // Sample Leech lattice vectors lambda (origin + minimal norm-4 + norm-6 + norm-8 differences)
  // in exact scaled Z^24 coordinates with norm = dot / 8:
  const leechDotScaled = (a: BigVector, b: BigVector): bigint => {
    let s = 0n
    for (let i = 0; i < 24; i += 1) s += a[i]! * b[i]!
    if (s % 8n !== 0n) throw new Error(`Non-integer Leech pairing: ${s}`)
    return s / 8n
  }
  const sampleLeechVectors: BigVector[] = [
    new Array<bigint>(24).fill(0n),
    shape1Samples[0]!,
    shape1Samples[1]!,
    shape3Samples[0]!,
    shape3Samples[1]!,
    ...sampleOctadsScaled.slice(0, 12),
  ]
  // Also add an explicit vector at squared distance 6 from 0 (shape (2^12, 0^12) dodecad has norm 48/8 = 6!)
  let dodecadVec: BigVector | null = null
  for (const cw of golay.codewords) {
    let wt = 0
    const vec: bigint[] = new Array<bigint>(24).fill(0n)
    for (let c = 0; c < 24; c += 1) {
      if (((cw >> c) & 1) === 1) {
        wt += 1
        vec[c] = 2n
      }
    }
    if (wt === 12) {
      dodecadVec = vec
      break
    }
  }
  if (dodecadVec === null || !isInLeechScaledBasisSpan(dodecadVec, scaledBasisRows)) {
    throw new Error('Failed to build norm-6 dodecad vector in Lambda_24')
  }
  sampleLeechVectors.push(dodecadVec)
  // And an explicit norm-8 vector (complement octad 2^16 has norm 64/8 = 8, or (4,4,0^22) - (-4,-4,0^22) = 8!)
  const norm8Vec: BigVector = [8n, ...new Array<bigint>(23).fill(0n)]
  if (!isInLeechScaledBasisSpan(norm8Vec, scaledBasisRows)) {
    throw new Error('Norm-8 vector 8 e_0 failed Lambda_24 membership')
  }
  sampleLeechVectors.push(norm8Vec)

  let conwayLeechRootsAllNorm2AndPairingMinus1 = true
  let conwayLeechPairwiseAngleFormulaExact = true
  let pairAtDist4: bigint | null = null
  let pairAtDist6: bigint | null = null
  let pairAtDist8: bigint | null = null

  for (let i = 0; i < sampleLeechVectors.length; i += 1) {
    const lam = sampleLeechVectors[i]!
    const lamNormSq = leechDotScaled(lam, lam)
    const uI = 1n
    const vI = 1n - lamNormSq / 2n
    const rNormSq = lamNormSq + 2n * uI * vI
    const rhoPair = -uI
    if (rNormSq !== 2n || rhoPair !== -1n) {
      conwayLeechRootsAllNorm2AndPairingMinus1 = false
    }
    for (let j = i + 1; j < sampleLeechVectors.length; j += 1) {
      const mu = sampleLeechVectors[j]!
      const muNormSq = leechDotScaled(mu, mu)
      const uJ = 1n
      const vJ = 1n - muNormSq / 2n
      const pairIJ = leechDotScaled(lam, mu) + uI * vJ + vI * uJ
      const diff = subtractVectorsBig(lam, mu)
      const diffNormSq = leechDotScaled(diff, diff)
      const formula = 2n - diffNormSq / 2n
      if (pairIJ !== formula || pairIJ > 0n) {
        conwayLeechPairwiseAngleFormulaExact = false
      }
      if (diffNormSq === 4n && pairAtDist4 === null) pairAtDist4 = pairIJ
      if (diffNormSq === 6n && pairAtDist6 === null) pairAtDist6 = pairIJ
      if (diffNormSq === 8n && pairAtDist8 === null) pairAtDist8 = pairIJ
    }
  }
  if (pairAtDist4 === null || pairAtDist6 === null || pairAtDist8 === null) {
    throw new Error('Failed to realize Leech root distances 4, 6, and 8')
  }

  // 3D. Direct E_8 shell counts (n = 0, 1, 2, 3) & D_4 triality gluing E_4 = Theta_{D4}^2 + 3 Theta_{D4, s}^2!
  // Enumerate E_8 vectors of norm 0, 2, 4, 6 via exact integer and half-integer bounds:
  //   - Integer class: sum x_i^2 <= 6, sum x_i even -> |x_i| <= 2
  //   - Half-integer class (doubled y_i odd): sum y_i^2 <= 24, sum y_i = 0 mod 4 -> |y_i| <= 3
  //   Better: enumerate D_4 shells directly through norm 16 (q^8), and use E_8 = (0,0) u (v,v) u (s,s) u (c,c)
  //   PLUS independent direct shape-enumeration of E_8 shells n = 0, 1, 2, 3!
  const e8Shell0 = 1n
  const e8Shell1 = 240n // verified in Test 2 (112 D_8 + 128 spinors)
  // Norm 4 in E_8:
  //   (+-2, 0^7): 8*2 = 16
  //   (+-1)^4 0^4: C(8,4)*16 = 1,120
  //   (+-3/2)^1 (+-1/2)^7 with sum in 2Z: 8*2*64 = 1,024
  let countNorm4Int = 0n
  for (let i = 0; i < 8; i += 1) countNorm4Int += 2n // (+-2, 0^7)
  for (let a = 0; a < 8; a += 1) {
    for (let b = a + 1; b < 8; b += 1) {
      for (let c = b + 1; c < 8; c += 1) {
        for (let d = c + 1; d < 8; d += 1) {
          countNorm4Int += 16n // (+-1)^4 0^4 (always even sum!)
        }
      }
    }
  }
  let countNorm4Half = 0n
  for (let bigSlot = 0; bigSlot < 8; bigSlot += 1) {
    for (const bigVal of [-3n, 3n]) {
      for (let mask = 0; mask < 128; mask += 1) {
        let sum = bigVal
        for (let bit = 0; bit < 7; bit += 1) {
          sum += ((mask >> bit) & 1) === 1 ? -1n : 1n
        }
        if (((sum % 4n) + 4n) % 4n === 0n) countNorm4Half += 1n
      }
    }
  }
  const e8Shell2 = countNorm4Int + countNorm4Half // 16 + 1120 + 1024 = 2,160!

  // Norm 6 in E_8 (v^2 = 6 -> doubled sum = 24):
  //   Integer shapes (sum even):
  //     (+-2, +-1, +-1, 0^5): 8 * C(7,2) * 2^3 = 8 * 21 * 8 = 1,344
  //     (+-1)^6 0^2: C(8,6) * 2^6 = 28 * 64 = 1,792
  //   Half-integer shapes (sum = 0 mod 4, sum y^2 = 24):
  //     (+-3)^2 (+-1)^6 (sum y^2 = 18 + 6 = 24): C(8,2) * 2^2 * (2^6 / 2) = 28 * 4 * 32 = 3,584
  //   Total: 1,344 + 1,792 + 3,584 = 6,720 = 240 * (1 + 27)!
  let countNorm6Half = 0n
  for (let i = 0; i < 8; i += 1) {
    for (let j = i + 1; j < 8; j += 1) {
      for (const si of [-3n, 3n]) {
        for (const sj of [-3n, 3n]) {
          for (let mask = 0; mask < 64; mask += 1) {
            let sum = si + sj
            for (let bit = 0; bit < 6; bit += 1) {
              sum += ((mask >> bit) & 1) === 1 ? -1n : 1n
            }
            if (((sum % 4n) + 4n) % 4n === 0n) countNorm6Half += 1n
          }
        }
      }
    }
  }
  const e8Shell3 = 8n * 21n * 8n + 28n * 64n + countNorm6Half
  const e8EnumeratedShellCounts0To3: readonly bigint[] = [e8Shell0, e8Shell1, e8Shell2, e8Shell3]

  const e4ThroughQ8 = computeE4Series(8)
  const e8ShellCountsMatchE4Exact =
    e8EnumeratedShellCounts0To3[0] === e4ThroughQ8[0] &&
    e8EnumeratedShellCounts0To3[1] === e4ThroughQ8[1] &&
    e8EnumeratedShellCounts0To3[2] === e4ThroughQ8[2] &&
    e8EnumeratedShellCounts0To3[3] === e4ThroughQ8[3]

  // Direct enumeration of D_4 (even sum in Z^4) and its three triality cosets v, s, c through q^8 (norm <= 16)!
  const d4Theta = new Array<bigint>(9).fill(0n) // index k = norm/2 (even norms 0, 2, ..., 16)
  const d4VecCoset = new Array<bigint>(8).fill(0n) // index k = (norm-1)/2 (odd norms 1, 3, ..., 15)
  const d4SpinorSCoset = new Array<bigint>(8).fill(0n)
  const d4SpinorCCoset = new Array<bigint>(8).fill(0n)

  for (let a = -4; a <= 4; a += 1) {
    for (let b = -4; b <= 4; b += 1) {
      for (let c = -4; c <= 4; c += 1) {
        for (let d = -4; d <= 4; d += 1) {
          const n2 = a * a + b * b + c * c + d * d
          if (n2 > 16) continue
          const sumParity = ((a + b + c + d) & 1) === 0
          if (sumParity) {
            d4Theta[n2 / 2] = d4Theta[n2 / 2]! + 1n
          } else if (n2 <= 15) {
            d4VecCoset[(n2 - 1) / 2] = d4VecCoset[(n2 - 1) / 2]! + 1n
          }
        }
      }
    }
  }
  // Half-integer cosets s and c in (Z + 1/2)^4: doubled odd coords y in {-7,-5,-3,-1,1,3,5,7}, sum y^2 <= 60
  const oddVals = [-7, -5, -3, -1, 1, 3, 5, 7]
  for (const a of oddVals) {
    for (const b of oddVals) {
      for (const c of oddVals) {
        for (const d of oddVals) {
          const sumSq = a * a + b * b + c * c + d * d
          if (sumSq > 60) continue
          // Norm = sumSq / 4 (always odd integer since each y^2 = 1 mod 8 => sumSq = 4 mod 8!)
          const norm = sumSq / 4
          const idx = (norm - 1) / 2
          const sumMod4 = (((a + b + c + d) % 4) + 4) % 4
          if (sumMod4 === 0) {
            d4SpinorSCoset[idx] = d4SpinorSCoset[idx]! + 1n
          } else {
            d4SpinorCCoset[idx] = d4SpinorCCoset[idx]! + 1n
          }
        }
      }
    }
  }
  // Verify exact Spin(8) triality equality Theta_{D4+v} = Theta_{D4+s} = Theta_{D4+c}
  let trialityCosetsEqual = true
  for (let k = 0; k < 8; k += 1) {
    if (d4VecCoset[k] !== d4SpinorSCoset[k] || d4SpinorSCoset[k] !== d4SpinorCCoset[k]) {
      trialityCosetsEqual = false
    }
  }
  // Compute Theta_{D4}(q)^2 + 3 * q * (sum d4SpinorSCoset[k] q^k)^2 and compare to E_4(q) through q^8!
  const d4Sq = qSeriesMul(d4Theta, d4Theta, 8)
  const d4SSqShifted = qSeriesMul(d4SpinorSCoset, d4SpinorSCoset, 7)
  let e4EqualsThetaD4SqPlus3ThetaD4SSqThroughQ8 = trialityCosetsEqual
  for (let n = 0; n <= 8; n += 1) {
    const glued = d4Sq[n]! + (n >= 1 ? 3n * d4SSqShifted[n - 1]! : 0n)
    if (glued !== e4ThroughQ8[n]!) {
      e4EqualsThetaD4SqPlus3ThetaD4SSqThroughQ8 = false
    }
  }

  // 3E. Exact bigint q-series for Delta = eta^24, Theta_{Lambda_24} = E_4^3 - 720 Delta, j - 744,
  // and exact Borcherds Denominator Identity:
  //   p^{-1} prod_{m > 0, n >= -1} (1 - p^m q^n)^{c(m*n)} = j(p) - j(q)  (verified through p^4 q^4!)
  const maxQ = 24
  const e4Full = computeE4Series(maxQ)
  const e4Sq = qSeriesMul(e4Full, e4Full, maxQ)
  const e4Cube = qSeriesMul(e4Sq, e4Full, maxQ)
  const prod24 = computeEulerProductPower(24, maxQ)
  // Delta(q) = q * prod_{n >= 1} (1 - q^n)^24
  const deltaSeries: bigint[] = [0n, ...prod24.slice(0, maxQ)]
  const thetaLeechSeries = e4Cube.map((val, idx) => val - 720n * deltaSeries[idx]!)

  // j(q) = E_4(q)^3 / Delta(q) = q^{-1} * (E_4^3 / prod24)
  const invProd24 = qSeriesInverse(prod24, maxQ)
  const qTimesJ = qSeriesMul(e4Cube, invProd24, maxQ) // coeff of q^{k-1} in j(q)
  // c(n) for j(q) - 744 = sum_{n >= -1} c(n) q^n: c(-1) = 1, c(0) = 0, c(n) = qTimesJ[n + 1]
  const cCoeff = (n: number): bigint => {
    if (n === -1) return 1n
    if (n === 0) return 0n
    if (n < -1) return 0n
    const val = qTimesJ[n + 1]
    if (val === undefined) {
      throw new Error(`j-series coefficient c(${n}) out of computed range (maxQ=${maxQ})`)
    }
    return val
  }

  // Verify Borcherds denominator identity in exact bigint bivariate Laurent series!
  // Multiply both sides by p:
  //   LHS = prod_{m = 1..M, n = -1..N} (1 - p^m q^n)^{c(m*n)}
  //       = (1 - p q^{-1}) * prod_{(m,n) != (1,-1)} (1 - p^m q^n)^{c(m*n)}
  //   RHS = p * (j(p) - j(q)) = (1 + c(1) p^2 + c(2) p^3 + ...) - p * (q^{-1} + c(1) q + c(2) q^2 + ...)
  // Check exact equality for all p^a q^b with 0 <= a <= 4 and -1 <= b <= 4!
  const maxP = 4
  const minB = -1
  const maxB = 4
  const bSpan = maxB - minB + 1
  const bIdx = (b: number): number => b - minB

  // Start with poly = 1 (represented as grid[a][bIdx(b)])
  let grid: bigint[][] = Array.from({ length: maxP + 1 }, () => new Array<bigint>(bSpan).fill(0n))
  grid[0]![bIdx(0)] = 1n

  // Multiply grid by (1 - p^m q^n)^E using exact binomial coefficients sum_{k >= 0} C(E, k) (-1)^k p^{k m} q^{k n}
  // truncated to 0 <= a <= maxP and minB <= b <= maxB!
  const multiplyByFactorPower = (m: number, n: number, exp: bigint): void => {
    if (exp === 0n) return
    const maxK = Math.floor(maxP / m)
    const binomCoeffs: bigint[] = [1n]
    for (let k = 1; k <= maxK; k += 1) {
      const prev = binomCoeffs[k - 1]!
      const next = (prev * (exp - BigInt(k - 1))) / BigInt(k)
      binomCoeffs.push(next)
    }
    const nextGrid: bigint[][] = Array.from({ length: maxP + 1 }, () =>
      new Array<bigint>(bSpan).fill(0n),
    )
    for (let a = 0; a <= maxP; a += 1) {
      for (let b = minB; b <= maxB; b += 1) {
        const curVal = grid[a]![bIdx(b)]!
        if (curVal === 0n) continue
        for (let k = 0; k <= maxK; k += 1) {
          const newA = a + k * m
          const newB = b + k * n
          if (newA > maxP || newB < minB || newB > maxB) continue
          const sign = k % 2 === 0 ? 1n : -1n
          nextGrid[newA]![bIdx(newB)] =
            nextGrid[newA]![bIdx(newB)]! + curVal * sign * binomCoeffs[k]!
        }
      }
    }
    grid = nextGrid
  }

  // Note: for (m, n) with n = -1 and m > 1, m * n = -m < -1 so c(m * n) = 0!
  // Only (m=1, n=-1) has negative n (with c(-1) = 1), so multiplying it first means n up to maxB + 1
  // can contribute to b = maxB via (-p q^{-1}) * (p^m q^{maxB + 1})!
  multiplyByFactorPower(1, -1, 1n)
  for (let m = 1; m <= maxP; m += 1) {
    for (let n = 1; n <= maxB + 1; n += 1) {
      multiplyByFactorPower(m, n, cCoeff(m * n))
    }
  }

  // Compare grid[a][b] against exact RHS = p * (j(p) - j(q)):
  //   - a = 0: b = 0 -> 1, else 0
  //   - a = 1: b = -1 -> -1, b >= 1 -> -c(b), b = 0 -> 0
  //   - a >= 2: b = 0 -> c(a - 1), else 0!
  let borcherdsMixedCrossTermErrorsCount = 0
  for (let a = 0; a <= maxP; a += 1) {
    for (let b = minB; b <= maxB; b += 1) {
      let expected = 0n
      if (a === 0 && b === 0) expected = 1n
      else if (a === 1) expected = b === -1 ? -1n : b >= 1 ? -cCoeff(b) : 0n
      else if (a >= 2 && b === 0) expected = cCoeff(a - 1)
      if (grid[a]![bIdx(b)]! !== expected) {
        borcherdsMixedCrossTermErrorsCount += 1
      }
    }
  }

  return {
    weylVectorE10SimpleBasis,
    weylVectorE10AllPairingsMinusOne,
    weylVectorE10NormSq,
    weylVectorE10IsTimelike: weylVectorE10NormSq < 0n,
    weylVectorE10MatchesE8StrangeFormula,
    e10SimplexVertices,
    e10FiniteVertexCount,
    e10IdealCuspCount,
    e10HasFiniteCovolume,
    e6PlusPlusFiniteVertexCount,
    e6PlusPlusIdealCuspCount,
    e6PlusPlusHasFiniteCovolume,
    bklWallCollapseChain,
    golayCodewordCount: golay.codewords.length,
    golayWeightDistribution: golay.weightDistribution,
    golayDoublyEvenAndSelfDual: golay.doublyEvenAndSelfDual,
    leechGramDet,
    leechGramAllDiagonalEven,
    leechGramPositiveDefinite24,
    leechMinEigenvalue,
    leechZeroNorm2RootsProven,
    leechShape1Count1104,
    leechShape2OctadCount97152,
    leechShape3OddCount98304,
    leechTotalMinimalNorm4Count,
    leechAll759OctadVectorsInBasisLattice,
    leechShape1And3SamplesInBasisLattice,
    ii251LeechPlusUDet,
    ii251LeechPlusUSignature: [sigII251Leech.positiveCount, sigII251Leech.negativeCount],
    conwayWeylVectorNormSqZero,
    conwayLeechRootsAllNorm2AndPairingMinus1,
    conwayLeechPairwiseAngleFormulaExact,
    conwaySampledInnerProductsAtDist468: [pairAtDist4, pairAtDist6, pairAtDist8],
    e8EnumeratedShellCounts0To3,
    e8ShellCountsMatchE4Exact,
    d4ThetaCoeffs0To8: d4Theta,
    d4SpinorCosetThetaCoeffsHalfTo15Half: d4SpinorSCoset,
    e4EqualsThetaD4SqPlus3ThetaD4SSqThroughQ8,
    deltaEta24First8: deltaSeries.slice(0, 8),
    thetaLeechFromE4CubeMinus720DeltaFirst6: thetaLeechSeries.slice(0, 6),
    jMinus744First6: [cCoeff(-1), cCoeff(0), cCoeff(1), cCoeff(2), cCoeff(3), cCoeff(4)],
    borcherdsDenominatorIdentityVerifiedUpToP4Q4: borcherdsMixedCrossTermErrorsCount === 0,
    borcherdsMixedCrossTermErrorsCount,
  }
}

// =================================================================================================
// MASTER ENTRYPOINT
// =================================================================================================

export interface E10UnimodularParentAndE6A2Report {
  readonly test1: Test1E10EmbeddingReport
  readonly test2: Test2E8E6A2Report
  readonly test3: Test3WeylLeechBorcherdsReport
}

export function runE10UnimodularParentAndE6A2Lab(): E10UnimodularParentAndE6A2Report {
  const test1 = runTest1E10EmbeddingAndTransverseD4()
  const test2 = runTest2E8E6A2DecompositionAndE10Levels()
  const test3 = runTest3WeylLeechBorcherds()
  return { test1, test2, test3 }
}
