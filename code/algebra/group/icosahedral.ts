// The icosahedral rotation group A5 (order 60), its binary icosahedral double cover
// 2I = SL(2,5) (order 120), and the decomposition of the 12-direction permutation
// representation of the {5,3,4} dodecahedron faces (= 12 icosahedron vertices).
//
// Group-representation distinction:
//   - A5 (order 60) has five LINEAR (integer-spin, -1 |-> +I) irreducible
//     representations: dimensions 1, 3, 3', 4, 5 (1^2 + 3^2 + 3^2 + 4^2 + 5^2 = 60).
//     The 4-dimensional irrep '4' of A5 is a LINEAR representation, NOT a spinor.
//   - Faithful half-integer-spin (spinor, -1 |-> -I) representations exist only in
//     the binary icosahedral double cover 2I = SL(2,5) (order 120): four faithful
//     spinor irreps of dimensions 2, 2', 4s, 6 (2^2 + 2^2 + 4^2 + 6^2 = 60).
//
// Because the 12-direction permutation representation factors linearly through
// A5 subset SO(3), the central 2*pi rotation -1 in 2I acts as +I. Its character
// decomposes completely into the A5 linear irreps 1 + 3 + 3' + 5 (dimension 12,
// with m_4 = 0), and its inner product against every faithful spinor irrep
// (2, 2', 4s, 6) of 2I is identically zero.

import { icosahedronVertexDirections } from '@/code/algebra/group/root-system'
import { rotationMatrixAxisAngle } from '@/code/algebra/group/rotation'

const PHI = (1 + Math.sqrt(5)) / 2

type Matrix3 = number[][]

function matmul3(a: Matrix3, b: Matrix3): Matrix3 {
  const c: Matrix3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      c[i]![j] =
        a[i]![0]! * b[0]![j]! +
        a[i]![1]! * b[1]![j]! +
        a[i]![2]! * b[2]![j]!
    }
  }

  return c
}

const apply3 = (a: Matrix3, v: number[]): number[] =>
  [0, 1, 2].map(
    i => a[i]![0]! * v[0]! + a[i]![1]! * v[1]! + a[i]![2]! * v[2]!,
  )

const identity3 = (): Matrix3 => [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

const close3 = (a: Matrix3, b: Matrix3): boolean =>
  a.every((r, i) => r.every((x, j) => Math.abs(x - b[i]![j]!) < 1e-5))

const key3 = (a: Matrix3): string =>
  a
    .flat()
    .map(x => Math.round(x * 1e4))
    .join(',')

const rot3 = (axis: number[], angle: number): Matrix3 =>
  rotationMatrixAxisAngle({ axis, angle })

function assertIntegralMultiplicity(raw: number, name: string): number {
  const rounded = Math.round(raw)

  if (!Number.isFinite(raw) || Math.abs(raw - rounded) > 1e-9) {
    throw new Error(
      `icosahedral: non-integral multiplicity ${raw} for irrep ${name}`,
    )
  }

  return rounded === 0 ? 0 : rounded
}

// Build the order-60 icosahedral rotation group A5 from a 5-fold and a 2-fold
// generator, decompose the 12-vertex permutation representation against both the
// A5 linear character table (1, 3, 3', 4, 5) and the faithful spinor irreps
// (2, 2', 4s, 6) of the binary icosahedral double cover 2I = SL(2,5) (order 120).
export function icosahedralFacePermutationDecomposition(): {
  multiplicities: Record<string, number>
  spinorMultiplicities: Record<string, number>
  groupOrder: number
  doubleCoverOrder: number
  noSpinor: boolean
} {
  const vertices = icosahedronVertexDirections() // the 12 directions
  const permutation = (matrix: Matrix3): number[] =>
    vertices.map(v => {
      const w = apply3(matrix, v)

      let best = 0,
        bestDistance = Infinity

      vertices.forEach((u, j) => {
        const d =
          (u[0]! - w[0]!) ** 2 +
          (u[1]! - w[1]!) ** 2 +
          (u[2]! - w[2]!) ** 2

        if (d < bestDistance) {
          bestDistance = d
          best = j
        }
      })

      return best
    })

  const generators = [
    rot3(vertices[0]!, (2 * Math.PI) / 5),
    rot3([0, 0, 1], Math.PI),
  ]

  const group: Matrix3[] = [identity3()]
  const seen = new Set([key3(identity3())])

  for (const element of group) {
    for (const g of generators) {
      const m = matmul3(g, element)
      const k = key3(m)

      if (!seen.has(k)) {
        seen.add(k)
        group.push(m)
      }
    }
  }

  const elementOrder = (m: Matrix3): number => {
    let p = m

    for (let o = 1; o <= 10; o++) {
      if (close3(p, identity3())) {
        return o
      }

      p = matmul3(m, p)
    }

    return -1
  }

  // Verify fixed-point counts across ALL 60 elements grouped by rotation order
  // (e, 2, 3, 5) and check that order-class sizes match A5: 1 + 15 + 20 + 24 = 60.
  const fixByOrder: Record<number, number> = {}
  const countByOrder: Record<number, number> = {}

  for (const m of group) {
    const o = elementOrder(m)
    const p = permutation(m)
    const fixed = p.filter((pj, j) => pj === j).length

    countByOrder[o] = (countByOrder[o] ?? 0) + 1

    if (!(o in fixByOrder)) {
      fixByOrder[o] = fixed
    } else if (fixByOrder[o] !== fixed) {
      throw new Error(
        `icosahedral: inconsistent fixed-point count for order ${o}`,
      )
    }
  }

  if (
    group.length !== 60 ||
    countByOrder[1] !== 1 ||
    countByOrder[2] !== 15 ||
    countByOrder[3] !== 20 ||
    countByOrder[5] !== 24
  ) {
    throw new Error(
      `icosahedral: generated group does not match A5 order-class census`,
    )
  }

  // A5 conjugacy-class sizes (1a, 5a, 5b, 2a, 3a) and its 5 linear irreps.
  // Because a permutation character is integer-valued, it takes equal values on
  // the Galois-conjugate order-5 classes 5a and 5b.
  const sizesA5 = [1, 12, 12, 15, 20]
  const charactersA5: Record<string, number[]> = {
    '1': [1, 1, 1, 1, 1],
    '3': [3, PHI, 1 - PHI, -1, 0],
    "3'": [3, 1 - PHI, PHI, -1, 0],
    '4': [4, -1, -1, 0, 1],
    '5': [5, 0, 0, 1, -1],
  }

  const permCharacterA5 = [
    fixByOrder[1] ?? 0,
    fixByOrder[5] ?? 0,
    fixByOrder[5] ?? 0,
    fixByOrder[2] ?? 0,
    fixByOrder[3] ?? 0,
  ]

  const multiplicities: Record<string, number> = {}

  for (const [name, character] of Object.entries(charactersA5)) {
    const raw =
      sizesA5.reduce(
        (s, sz, k) => s + sz * permCharacterA5[k]! * character[k]!,
        0,
      ) / group.length

    multiplicities[name] = assertIntegralMultiplicity(raw, `A5:${name}`)
  }

  // Binary icosahedral double cover 2I = SL(2,5) (order 120):
  // Conjugacy classes [1a (+I), 2a (-I), 4a, 3a, 6a, 5a, 10a, 5b, 10b],
  // sizes [1, 1, 30, 20, 20, 12, 12, 12, 12] (sum = 120).
  // The lifted 12-vertex permutation representation factors through A5 = 2I/{+-1},
  // so the central 2*pi rotation -I acts as +I and chi(-g) = chi(g) on every class.
  const doubleCoverOrder = 120
  const sizes2I = [1, 1, 30, 20, 20, 12, 12, 12, 12]
  const liftedPermCharacter2I = [
    fixByOrder[1] ?? 0, // 1a (+I)
    fixByOrder[1] ?? 0, // 2a (-I, central 2*pi acts as +I on linear rep)
    fixByOrder[2] ?? 0, // 4a (lifts of order-2 rotations)
    fixByOrder[3] ?? 0, // 3a (lifts of order-3 rotations)
    fixByOrder[3] ?? 0, // 6a (-1 times 3a)
    fixByOrder[5] ?? 0, // 5a (lifts of 2*pi/5)
    fixByOrder[5] ?? 0, // 10a (-1 times 5a)
    fixByOrder[5] ?? 0, // 5b (lifts of 4*pi/5)
    fixByOrder[5] ?? 0, // 10b (-1 times 5b)
  ]

  // The four faithful spinor irreps of 2I (where -I acts as -I, so chi(-g) = -chi(g)):
  // 2 (spin-1/2), 2' (Galois conjugate), 4s (spin-3/2), 6 (2' tensor 3).
  const spinorCharacters2I: Record<string, number[]> = {
    '2': [2, -2, 0, -1, 1, -PHI, PHI, PHI - 1, 1 - PHI],
    "2'": [2, -2, 0, -1, 1, PHI - 1, 1 - PHI, -PHI, PHI],
    '4s': [4, -4, 0, 1, -1, -1, 1, -1, 1],
    '6': [6, -6, 0, 0, 0, 1, -1, 1, -1],
  }

  const spinorMultiplicities: Record<string, number> = {}

  for (const [name, character] of Object.entries(spinorCharacters2I)) {
    const raw =
      sizes2I.reduce(
        (s, sz, k) => s + sz * liftedPermCharacter2I[k]! * character[k]!,
        0,
      ) / doubleCoverOrder

    spinorMultiplicities[name] = assertIntegralMultiplicity(
      raw,
      `2I:${name}`,
    )
  }

  const linearDimSum = Object.entries(charactersA5).reduce(
    (sum, [name, character]) => sum + (multiplicities[name] ?? 0) * character[0]!,
    0,
  )
  const allSpinorsZero = Object.values(spinorMultiplicities).every(
    m => m === 0,
  )

  // No spinor copy appears in the 12-direction permutation rep: every faithful
  // spinor irrep of 2I (2, 2', 4s, 6) has multiplicity 0, and the linear A5 irreps
  // account for the entire dimension 12. (Note: A5's '4' is linear, not a spinor.)
  const noSpinor = allSpinorsZero && linearDimSum === vertices.length

  return {
    multiplicities,
    spinorMultiplicities,
    groupOrder: group.length,
    doubleCoverOrder,
    noSpinor,
  }
}
