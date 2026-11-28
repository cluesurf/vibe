// The covariant Kahler-Dirac operator: the same d + delta block structure as
// kahlerDirac, with exact unitary U(1) link variables e^{\pm i charge * phase}
// on the vertex <-> edge (grade 0 <-> 1) hopping block.
//
// For each oriented edge e = (tail -> head) with link phase theta = A_e, the
// covariant exterior derivative acts as (d_A psi)(e) = e^{+i q theta} psi(head)
// - psi(tail), so delta_A = d_A^\dagger multiplies the head incidence by
// e^{-i q theta} and the covariant 0-form Laplacian delta_A d_A is exactly
// U(1) gauge-invariant. To keep the output a real symmetric SparseMatrix for
// real Lanczos eigensolvers (diracSpectrum / lowestEigenvalues), we emit the
// exact 2N x 2N Hermitian realification [[Re(H), -Im(H)], [Im(H), Re(H)]],
// whose eigenvalues match those of the complex Hermitian operator H exactly
// (each with doubled real multiplicity). Higher-grade (k >= 2) coboundaries
// remain untwisted real incidence blocks.

import { CellComplex } from '@/code/operator/dirac'
import { GaugeField, linkPhase } from '@/code/tool/gauge-field'
import {
  SparseMatrix,
  Triplet,
  sparseFromTriplets,
} from '@/code/algebra/linear/sparse'

function pushHermitianRealification(
  triplets: Triplet[],
  n: number,
  row: number,
  col: number,
  re: number,
  im: number,
): void {
  if (re !== 0) {
    triplets.push({ row, col, value: re })
    triplets.push({ row: row + n, col: col + n, value: re })
  }

  if (im !== 0) {
    triplets.push({ row, col: col + n, value: -im })
    triplets.push({ row: row + n, col, value: im })
  }
}

export function covariantKahlerDirac(input: {
  complex: CellComplex
  field: GaugeField
  charge: number
}): SparseMatrix {
  const cellCount = input.complex.cellCount
  const grades = cellCount.length

  // Offsets of each grade block within the stacked N-dimensional complex vector.
  const offset: number[] = new Array<number>(grades + 1)

  offset[0] = 0

  for (let k = 0; k < grades; k++) {
    offset[k + 1] = (offset[k] ?? 0) + (cellCount[k] ?? 0)
  }

  const total = offset[grades] ?? 0

  // Invert boundary[1] into a per-edge {tail, head} table (+1 at head, -1 at tail).
  const boundary1 = input.complex.boundary[1]
  const edgeTail: number[] = new Array<number>(cellCount[1] ?? 0).fill(
    -1,
  )

  const edgeHead: number[] = new Array<number>(cellCount[1] ?? 0).fill(
    -1,
  )

  if (boundary1) {
    for (let r = 0; r < boundary1.rows; r++) {
      const start = boundary1.rowPtr[r] ?? 0
      const end = boundary1.rowPtr[r + 1] ?? 0

      for (let p = start; p < end; p++) {
        const edge = boundary1.colIdx[p] ?? 0
        const value = boundary1.value[p] ?? 0

        if (value > 0) {
          edgeHead[edge] = r
        } else {
          edgeTail[edge] = r
        }
      }
    }
  }

  const triplets: Triplet[] = []

  for (let k = 1; k < grades; k++) {
    const b = input.complex.boundary[k]

    if (!b) {
      continue
    }

    const lowOffset = offset[k - 1] ?? 0
    const highOffset = offset[k] ?? 0
    const isVertexEdge = k === 1

    for (let r = 0; r < b.rows; r++) {
      const start = b.rowPtr[r] ?? 0
      const end = b.rowPtr[r + 1] ?? 0

      for (let p = start; p < end; p++) {
        const c = b.colIdx[p] ?? 0
        const value = b.value[p] ?? 0

        let reDelta = value
        let imDelta = 0

        if (isVertexEdge && value > 0) {
          // Parallel-transport the head incidence by e^{-i q theta} in delta_A
          // (and its conjugate e^{+i q theta} in d_A = delta_A^\dagger).
          const tail = edgeTail[c] ?? -1
          const head = edgeHead[c] ?? -1

          if (tail >= 0 && head >= 0) {
            const angle =
              input.charge *
              linkPhase(input.field, {
                from: tail,
                to: head,
              })

            reDelta = value * Math.cos(angle)
            imDelta = -value * Math.sin(angle)
          }
        }

        // delta block (high -> low): H_{low, high} = reDelta + i imDelta
        pushHermitianRealification(
          triplets,
          total,
          lowOffset + r,
          highOffset + c,
          reDelta,
          imDelta,
        )

        // d block = delta^\dagger (low -> high): H_{high, low} = reDelta - i imDelta
        pushHermitianRealification(
          triplets,
          total,
          highOffset + c,
          lowOffset + r,
          reDelta,
          -imDelta,
        )
      }
    }
  }

  return sparseFromTriplets({
    rows: 2 * total,
    cols: 2 * total,
    triplets,
  })
}
