// Sarkar embedding of a tree into the Poincare disk, and the same recursive placement in the Euclidean plane,
// for the tree-embedding-distortion data-structure experiment. Hyperbolic space embeds trees with distortion
// approaching 1, the Euclidean plane cannot, because hyperbolic circles have exponential circumference and so
// fit a node's children at large angular separation, where Euclidean circles crowd them. Reference, Sarkar
// 2011, "Low Distortion Delaunay Embedding of Trees in Hyperbolic Plane".

import {
  ComplexPair as Complex,
  pairAdd as cAdd,
  pairSub as cSub,
  pairMul as cMul,
  pairConj as cConj,
} from '@/code/algebra/linear/complex-pair'

const cAbs = (a: Complex): number => Math.hypot(a[0], a[1])

const cDiv = (a: Complex, b: Complex): Complex => {
  const d = b[0] * b[0] + b[1] * b[1]
  const n = cMul(a, cConj(b))

  return [n[0] / d, n[1] / d]
}

const cFromPolar = (radius: number, angle: number): Complex => [
  radius * Math.cos(angle),
  radius * Math.sin(angle),
]

// the Mobius map sending the point a to the origin (an isometry of the disk)
const mobiusToOrigin = (a: Complex, z: Complex): Complex =>
  cDiv(cSub(z, a), cSub([1, 0], cMul(cConj(a), z)))

// the inverse, sending the origin to a
const mobiusFromOrigin = (a: Complex, z: Complex): Complex =>
  cDiv(cAdd(z, a), cAdd([1, 0], cMul(cConj(a), z)))

// the hyperbolic distance between two Poincare disk points:
//   d(z, w) = 2 * asinh(|z - w| / sqrt((1 - |z|^2) * (1 - |w|^2)))
// Exact, manifestly symmetric, accurate both near z = w and near the disk boundary.
export function hyperbolicDistance(z: Complex, w: Complex): number {
  const rz2 = z[0] * z[0] + z[1] * z[1]
  const rw2 = w[0] * w[0] + w[1] * w[1]

  if (rz2 >= 1 || rw2 >= 1) {
    throw new Error(
      `tree-embedding: point outside open Poincare disk (|z|^2=${rz2}, |w|^2=${rw2})`,
    )
  }

  const diff = Math.hypot(z[0] - w[0], z[1] - w[1])

  return 2 * Math.asinh(diff / Math.sqrt((1 - rz2) * (1 - rw2)))
}

// A complete b-ary tree of the given depth: parents, children, and the tree (hop) distance between all pairs.
export function completeTree(input: {
  branching: number
  depth: number
}): {
  size: number
  parent: number[]
  children: number[][]
} {
  const parent: number[] = [-1]
  const children: number[][] = [[]]

  let frontier = [0]

  for (let level = 0; level < input.depth; level++) {
    const next: number[] = []

    for (const node of frontier) {
      for (let c = 0; c < input.branching; c++) {
        const id = parent.length

        parent.push(node)
        children.push([])
        children[node]!.push(id)
        next.push(id)
      }
    }

    frontier = next
  }

  return { size: parent.length, parent, children }
}

// the tree (hop) distance between two nodes, via their lowest common ancestor
export function treeDistance(
  parent: number[],
  depth: number[],
  u: number,
  v: number,
): number {
  let a = u
  let b = v
  let steps = 0

  while (depth[a]! > depth[b]!) {
    a = parent[a]!
    steps += 1
  }

  while (depth[b]! > depth[a]!) {
    b = parent[b]!
    steps += 1
  }

  while (a !== b) {
    a = parent[a]!
    b = parent[b]!
    steps += 2
  }

  return steps
}

// Embed the tree's nodes either in the Poincare disk (hyperbolic isometries) or in the Euclidean plane (the
// same recursive fan-out, but Euclidean translation), with a fixed edge length. Returns the node coordinates.
export function embedTree(input: {
  parent: number[]
  children: number[][]
  edge: number // hyperbolic edge length
  hyperbolic: boolean
}): { coords: Complex[]; depth: number[] } {
  const size = input.parent.length
  const coords: Complex[] = new Array<Complex>(size).fill([0, 0])
  const depth: number[] = new Array<number>(size).fill(0)
  const radius = Math.tanh(input.edge / 2) // Poincare radius of a point at hyperbolic distance `edge` from 0

  coords[0] = [0, 0]

  // place children of each node: the root spaces its n children evenly around the
  // full circle at angular step 2*pi/n, and an interior node (degree n + 1, with
  // its parent at parentDir in the node's local frame) spaces its n children evenly
  // at angular step 2*pi/(n + 1) starting from parentDir.
  const place = (node: number, parentDir: number | undefined): void => {
    const kids = input.children[node]!

    if (kids.length === 0) {
      return
    }

    const here = coords[node]!
    const n = kids.length

    kids.forEach((kid, index) => {
      const angle =
        parentDir === undefined
          ? (2 * Math.PI * index) / n
          : parentDir + (2 * Math.PI * (index + 1)) / (n + 1)

      const local = cFromPolar(radius, angle)

      coords[kid] = input.hyperbolic
        ? mobiusFromOrigin(here, local)
        : cAdd(here, cFromPolar(input.edge, angle))
      depth[kid] = depth[node]! + 1

      // In the Poincare disk, the Mobius frame at `kid` differs from the frame at
      // `here` by a hyperbolic holonomy (Thomas-Wigner) rotation, so the true
      // direction back to `here` in `kid`'s local frame is the argument of
      // mobiusToOrigin(coords[kid], here). In Euclidean space holonomy is zero.
      const childParentDir = input.hyperbolic
        ? (() => {
            const p = mobiusToOrigin(coords[kid]!, here)

            return Math.atan2(p[1], p[0])
          })()
        : angle + Math.PI

      place(kid, childParentDir)
    })
  }

  place(0, undefined)

  return { coords, depth }
}

// The worst-case distortion of an embedding versus the tree distances: the maximum over all pairs of the ratio
// of embedded distance to tree distance and its inverse, after the best uniform scale. 1 is perfect.
export function embeddingDistortion(input: {
  coords: Complex[]
  depth: number[]
  parent: number[]
  hyperbolic: boolean
}): number {
  const size = input.coords.length
  const pairs: { embedded: number; tree: number }[] = []

  for (let u = 0; u < size; u++) {
    for (let v = u + 1; v < size; v++) {
      const tree = treeDistance(input.parent, input.depth, u, v)
      const embedded = input.hyperbolic
        ? hyperbolicDistance(input.coords[u]!, input.coords[v]!)
        : cAbs(cSub(input.coords[u]!, input.coords[v]!))

      pairs.push({ embedded, tree })
    }
  }

  if (pairs.length === 0) {
    return 1
  }

  // Minimax (L-infinity optimal) uniform scale: minimizing
  //   max_p max((r_p / s), (s / r_p)) = max(rMax / s, s / rMin)
  // over s > 0 gives the geometric mean s* = sqrt(rMin * rMax) and worst distortion
  // sqrt(rMax / rMin) (Infinity if any distinct pair collapses to embedded distance 0).
  let minRatio = Infinity
  let maxRatio = 0

  for (const p of pairs) {
    const r = p.embedded / p.tree

    if (r < minRatio) {
      minRatio = r
    }

    if (r > maxRatio) {
      maxRatio = r
    }
  }

  if (minRatio <= 0) {
    return Infinity
  }

  const scale = Math.sqrt(minRatio * maxRatio)

  let worst = 1

  for (const p of pairs) {
    const scaled = p.embedded / scale
    const ratio = Math.max(scaled / p.tree, p.tree / scaled)

    if (ratio > worst) {
      worst = ratio
    }
  }

  return worst
}
