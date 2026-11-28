// The three 8-dimensional representations of SO(8) realized on the 24-cell / D4
// coordinates, and the outer automorphisms of Out(D4) = S3 that permute them. The
// vector rep 8v is the 8 signed coordinate axes; the two spinor reps 8s and 8c are
// the 16 half-integer vectors (+-1/2, +-1/2, +-1/2, +-1/2) split by the parity of
// the number of minus signs (even = 8s, odd = 8c, the two chiralities).
//
// Out(D4) = S3 contains both order-2 involutions (transpositions swapping two
// octets and fixing the third) and genuine order-3 triality cycles:
//   - applyTriality (Hadamard/2, H^2 = 4I): exact order-2 orthogonal involution
//     swapping 8v <-> 8s and fixing 8c setwise.
//   - applyTrialityCycle (left multiplication by Hurwitz unit omega-bar): genuine
//     order-3 SO(4) triality automorphism (T^3 = I, det = +1) cycling
//     8v -> 8s -> 8c -> 8v while preserving the D4 root system.

// 8v: the 8 signed coordinate axes (+-e_i) in 4 dimensions.
export function vectorRep8(): number[][] {
  return [0, 1, 2, 3].flatMap(i =>
    [1, -1].map(s => [0, 1, 2, 3].map(j => (j === i ? s : 0))),
  )
}

// the 16 half-integer vectors (+-1/2)^4, before the chirality split.
function halfInteger16(): number[][] {
  const half: number[][] = []

  for (const a of [0.5, -0.5]) {
    for (const b of [0.5, -0.5]) {
      for (const c of [0.5, -0.5]) {
        for (const d of [0.5, -0.5]) {
          half.push([a, b, c, d])
        }
      }
    }
  }

  return half
}

// 8s: the half-integer vectors with an EVEN number of minus signs (one chirality).
export function spinorRepEven8(): number[][] {
  return halfInteger16().filter(
    v => v.filter(x => x < 0).length % 2 === 0,
  )
}

// 8c: the half-integer vectors with an ODD number of minus signs (the other chirality).
export function spinorRepOdd8(): number[][] {
  return halfInteger16().filter(
    v => v.filter(x => x < 0).length % 2 === 1,
  )
}

// Order-2 triality involution: the order-4 Hadamard matrix divided by 2.
// Because H is symmetric and H^2 = 4 I, (H/2)^2 = I and det(H/2) = +1.
// In Out(D4) = S3 this is a transposition (order 2, NOT order 3): it swaps
// 8v <-> 8s and fixes 8c setwise.
const HADAMARD_HALF = [
  [1, 1, 1, 1],
  [1, -1, 1, -1],
  [1, 1, -1, -1],
  [1, -1, -1, 1],
].map(row => row.map(x => x / 2))

// Genuine order-3 triality automorphism in SO(4) subset W(F4): left
// multiplication by the unit Hurwitz quaternion omega-bar = (-1 - i - j - k)/2.
// Satisfies T^T T = I, det(T) = +1, T^3 = I (with T != I and T^2 != I),
// preserves the D4 root system, and cycles 8v -> 8s -> 8c -> 8v.
const TRIALITY_CYCLE = [
  [-1, 1, 1, 1],
  [-1, -1, 1, -1],
  [-1, -1, -1, 1],
  [-1, 1, -1, -1],
].map(row => row.map(x => x / 2))

function applyMatrix4(
  matrix: readonly (readonly number[])[],
  vectors: number[][],
): number[][] {
  return vectors.map(v =>
    [0, 1, 2, 3].map(i =>
      matrix[i]!.reduce((s, entry, k) => s + entry * v[k]!, 0),
    ),
  )
}

// Apply the order-2 Hadamard/2 triality involution (swaps 8v <-> 8s, fixes 8c).
export function applyTriality(vectors: number[][]): number[][] {
  return applyMatrix4(HADAMARD_HALF, vectors)
}

// Apply the genuine order-3 SO(8) triality cycle (8v -> 8s -> 8c -> 8v, T^3 = I).
export function applyTrialityCycle(vectors: number[][]): number[][] {
  return applyMatrix4(TRIALITY_CYCLE, vectors)
}

// A rounded-coordinate set key for comparing two direction sets up to order.
export function vectorSetKey(vectors: number[][]): Set<string> {
  return new Set(
    vectors.map(v => v.map(x => Math.round(x * 1e4)).join(',')),
  )
}

// Equality of two 4-vector sets (as unordered sets, by rounded coordinates).
export function vectorSetsEqual(
  left: number[][],
  right: number[][],
): boolean {
  const a = vectorSetKey(left)
  const b = vectorSetKey(right)

  return a.size === b.size && [...a].every(x => b.has(x))
}
